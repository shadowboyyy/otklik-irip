"""Живые обновления через WebSocket.

Каждая лекция — комната. В комнате три вида подключений:
- преподаватель получает полную панель (график, топ, счётчики);
- студенты получают общий список вопросов без авторов;
- экран проектора получает QR и топ, если преподаватель его включил.

Изменения помечают комнату «грязной», а фоновый цикл раз в push_interval_s
рассылает свежие данные. Так 150 одновременных лайков не превращаются в 150 рассылок.
Для нескольких экземпляров сервера хаб нужно заменить на Redis pub/sub.
"""

from __future__ import annotations

import asyncio
import contextlib
import logging
from dataclasses import dataclass, field
from enum import StrEnum
from typing import TYPE_CHECKING, Any

from fastapi import WebSocket, WebSocketDisconnect
from sqlalchemy import update
from starlette.websockets import WebSocketState

from otklik import services
from otklik.models import Lecture, LectureStatus, Role

if TYPE_CHECKING:
    from otklik.config import Settings
    from otklik.db import Database

log = logging.getLogger(__name__)

MAX_CLIENTS_PER_ROOM = 1000
MAX_SCREENS_PER_ROOM = 5
SEND_TIMEOUT_S = 2


class Channel(StrEnum):
    """Вид подключения."""

    TEACHER = "teacher"
    STUDENT = "student"
    SCREEN = "screen"


@dataclass(eq=False)
class Client:
    """Одно подключение."""

    ws: WebSocket
    channel: Channel
    user_id: int | None


@dataclass
class Room:
    """Подключения одной лекции."""

    clients: set[Client] = field(default_factory=set)
    dirty: bool = False

    def online_students(self) -> int:
        return len({c.user_id for c in self.clients if c.channel == Channel.STUDENT})

    def has(self, channel: Channel) -> bool:
        return any(c.channel == channel for c in self.clients)


class Hub:
    """Комнаты лекций и рассылка обновлений."""

    def __init__(self, db: Database, settings: Settings) -> None:
        self.db = db
        self.settings = settings
        self.rooms: dict[int, Room] = {}
        self._task: asyncio.Task[None] | None = None
        self._lock = asyncio.Lock()

    # --- жизненный цикл ---

    def start(self) -> None:
        """Запускает фоновую рассылку."""
        if self._task is None:
            self._task = asyncio.create_task(self._loop())

    async def stop(self) -> None:
        """Останавливает фоновую рассылку."""
        if self._task is not None:
            self._task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._task
            self._task = None

    # --- подключения ---

    def has_room_for(self, lecture_id: int, channel: Channel) -> bool:
        """Ограничение числа подключений: защита от перегрузки одной лекции."""
        room = self.rooms.get(lecture_id)
        if room is None:
            return True
        if len(room.clients) >= MAX_CLIENTS_PER_ROOM:
            return False
        screens = sum(1 for c in room.clients if c.channel == Channel.SCREEN)
        return not (channel == Channel.SCREEN and screens >= MAX_SCREENS_PER_ROOM)

    def online(self, lecture_id: int) -> int:
        """Сколько студентов сейчас на странице лекции."""
        room = self.rooms.get(lecture_id)
        return room.online_students() if room else 0

    async def join(self, lecture_id: int, client: Client) -> None:
        """Добавляет подключение и сразу отправляет ему данные."""
        async with self._lock:
            room = self.rooms.setdefault(lecture_id, Room())
            room.clients.add(client)
            room.dirty = True
        await self._remember_peak(lecture_id)
        await self._send_to(lecture_id, [client])

    async def leave(self, lecture_id: int, client: Client) -> None:
        """Убирает подключение."""
        async with self._lock:
            room = self.rooms.get(lecture_id)
            if room is None:
                return
            room.clients.discard(client)
            room.dirty = True
            if not room.clients:
                del self.rooms[lecture_id]

    def touch(self, lecture_id: int) -> None:
        """Помечает, что в лекции что-то изменилось."""
        room = self.rooms.get(lecture_id)
        if room is not None:
            room.dirty = True

    # --- рассылка ---

    async def _loop(self) -> None:
        ticks_per_heartbeat = max(1, round(self.settings.heartbeat_interval_s / self.settings.push_interval_s))
        tick = 0
        while True:
            await asyncio.sleep(self.settings.push_interval_s)
            tick += 1
            heartbeat = tick % ticks_per_heartbeat == 0
            for lecture_id, room in list(self.rooms.items()):
                # Процент «Непонятно» меняется со временем сам, поэтому преподавателю
                # шлём обновление и без событий.
                if room.dirty or (heartbeat and room.has(Channel.TEACHER)):
                    room.dirty = False
                    try:
                        await self._send_to(lecture_id, list(room.clients))
                    except Exception:
                        log.exception("Не удалось разослать обновление лекции %s", lecture_id)

    async def flush(self, lecture_id: int) -> None:
        """Немедленно рассылает обновление (нужно в тестах)."""
        room = self.rooms.get(lecture_id)
        if room is not None:
            room.dirty = False
            await self._send_to(lecture_id, list(room.clients))

    async def _remember_peak(self, lecture_id: int) -> None:
        online = self.online(lecture_id)
        # Одним атомарным UPDATE: одновременные подключения не перезапишут пик меньшим числом.
        async with self.db.sessions() as session:
            await session.execute(
                update(Lecture)
                .where(Lecture.id == lecture_id, Lecture.status == LectureStatus.LIVE, Lecture.peak_online < online)
                .values(peak_online=online),
            )
            await session.commit()

    async def _send_to(self, lecture_id: int, clients: list[Client]) -> None:
        if not clients:
            return
        payloads: dict[Channel, dict[str, Any]] = {}
        async with self.db.sessions() as session:
            lecture = await session.get(Lecture, lecture_id)
            if lecture is None:
                return
            channels = {c.channel for c in clients}
            if Channel.TEACHER in channels:
                snap = await services.teacher_snapshot(session, lecture, self.online(lecture_id), self.settings)
                payloads[Channel.TEACHER] = {"type": "teacher", "data": snap.model_dump(mode="json")}
            if Channel.STUDENT in channels:
                questions = await services.visible_questions(session, lecture_id)
                payloads[Channel.STUDENT] = {
                    "type": "student",
                    "data": {
                        "lecture": services.lecture_public(lecture).model_dump(mode="json"),
                        "questions": [q.model_dump(mode="json") for q in questions],
                    },
                }
            if Channel.SCREEN in channels:
                screen = await services.screen_snapshot(session, lecture, self.settings)
                payloads[Channel.SCREEN] = {"type": "screen", "data": screen.model_dump(mode="json")}
        # Параллельно и с таймаутом: медленный клиент не задерживает остальных.
        await asyncio.gather(*(_safe_send(client.ws, payloads[client.channel]) for client in clients))


async def _safe_send(ws: WebSocket, payload: dict[str, Any]) -> None:
    if ws.client_state != WebSocketState.CONNECTED:
        return
    with contextlib.suppress(WebSocketDisconnect, RuntimeError, TimeoutError):
        await asyncio.wait_for(ws.send_json(payload), timeout=SEND_TIMEOUT_S)


def channel_for_role(role: str, requested: str) -> Channel | None:
    """Проверяет, может ли пользователь с этой ролью слушать канал."""
    if requested == Channel.TEACHER and role == Role.TEACHER:
        return Channel.TEACHER
    if requested == Channel.STUDENT and role == Role.STUDENT:
        return Channel.STUDENT
    return None

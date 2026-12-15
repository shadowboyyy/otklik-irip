"""WebSocket-подключение к лекции.

Токен передаётся первым сообщением, а не в адресе, чтобы он не попадал в логи прокси.
"""

from __future__ import annotations

import asyncio
import contextlib
from typing import Any

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, status

from otklik.models import Lecture
from otklik.realtime import Channel, Client, Hub, channel_for_role
from otklik.security import user_from_token
from otklik.services import is_participant

router = APIRouter()

_AUTH_TIMEOUT_S = 10


async def _authorize(ws: WebSocket, lecture_id: int, hello: dict[str, Any]) -> Client | None:
    state = ws.app.state
    requested = str(hello.get("channel", ""))
    async with state.db.sessions() as session:
        lecture = await session.get(Lecture, lecture_id)
        if lecture is None:
            return None
        if requested == Channel.SCREEN:
            if str(hello.get("code", "")).upper() != lecture.code:
                return None
            return Client(ws=ws, channel=Channel.SCREEN, user_id=None)
        user = await user_from_token(str(hello.get("token", "")), session, state.settings)
        if user is None:
            return None
        channel = channel_for_role(user.role, requested)
        if channel is None:
            return None
        if channel == Channel.TEACHER and lecture.teacher_id != user.id:
            return None
        if channel == Channel.STUDENT and not await is_participant(session, lecture.id, user.id):
            return None
        return Client(ws=ws, channel=channel, user_id=user.id)


@router.websocket("/ws/lectures/{lecture_id}")
async def lecture_socket(ws: WebSocket, lecture_id: int) -> None:
    """Живые обновления лекции."""
    await ws.accept()
    hub: Hub = ws.app.state.hub
    try:
        hello = await asyncio.wait_for(ws.receive_json(), timeout=_AUTH_TIMEOUT_S)
    except (TimeoutError, WebSocketDisconnect, ValueError):
        with contextlib.suppress(RuntimeError):
            await ws.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    client = await _authorize(ws, lecture_id, hello if isinstance(hello, dict) else {})
    if client is None:
        await ws.close(code=status.WS_1008_POLICY_VIOLATION, reason="unauthorized")
        return

    if not hub.has_room_for(lecture_id, client.channel):
        await ws.close(code=status.WS_1013_TRY_AGAIN_LATER, reason="room is full")
        return
    await hub.join(lecture_id, client)
    try:
        while True:
            # Клиент присылает только ping, чтобы соединение не закрыли прокси.
            message = await ws.receive_json()
            if isinstance(message, dict) and message.get("type") == "ping":
                await ws.send_json({"type": "pong"})
    except (WebSocketDisconnect, ValueError, RuntimeError, KeyError):
        pass
    finally:
        await hub.leave(lecture_id, client)

"""Бизнес-логика: лекции, сигналы «Непонятно», вопросы, модерация, отчёты."""

from __future__ import annotations

import asyncio
import math
import secrets
import unicodedata
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import TYPE_CHECKING

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from otklik import schemas
from otklik.db import utcnow
from otklik.models import (
    Block,
    Disclosure,
    Helpful,
    Lecture,
    LectureStatus,
    Participant,
    PulseSlot,
    Question,
    QuestionStatus,
    Signal,
    Topic,
    User,
    Vote,
    WrittenAnswer,
)
from otklik.moderation import check_text

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession

    from otklik.config import Settings

_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # без похожих символов 0/O, 1/I
_CODE_LEN = 6
_MAX_TIMELINE_MIN = 240  # график показывает не больше 4 часов

# Проверка лимита и запись должны идти без гонок: два одновременных запроса одного
# студента иначе оба пройдут проверку. Сервис работает одним процессом, поэтому
# хватает блокировки в памяти; для нескольких экземпляров — advisory lock в PostgreSQL.
_user_locks: defaultdict[tuple[int, int], asyncio.Lock] = defaultdict(asyncio.Lock)


@dataclass
class ServiceError(Exception):
    """Ошибка, понятная пользователю."""

    status: int
    message: str
    retry_after: int | None = None


# ---------- лекции ----------


def join_url(lecture: Lecture, settings: Settings) -> str:
    """Ссылка, которая зашивается в QR-код."""
    return f"{settings.public_base_url.rstrip('/')}/l/{lecture.code}"


def lecture_public(lecture: Lecture) -> schemas.LecturePublic:
    """Публичные сведения о лекции."""
    return schemas.LecturePublic(
        id=lecture.id,
        code=lecture.code,
        title=lecture.title,
        discipline=lecture.discipline,
        groups=lecture.group_list,
        teacher_name=lecture.teacher.full_name,
        status=lecture.status,
        questions_enabled=lecture.questions_enabled,
        show_top_on_screen=lecture.show_top_on_screen,
        started_at=lecture.started_at,
        ended_at=lecture.ended_at,
    )


async def _new_code(session: AsyncSession) -> str:
    while True:
        code = "".join(secrets.choice(_CODE_ALPHABET) for _ in range(_CODE_LEN))
        exists = await session.scalar(select(Lecture.id).where(Lecture.code == code))
        if exists is None:
            return code


async def create_lecture(
    session: AsyncSession, teacher: User, data: schemas.LectureCreate, *, pulse_slot: str | None = None
) -> Lecture:
    """Создаёт и сразу запускает лекцию."""
    groups = [g.strip()[:32] for g in data.groups if g.strip() and "," not in g]
    lecture = Lecture(
        code=await _new_code(session),
        title=data.title.strip(),
        discipline=data.discipline.strip(),
        groups=",".join(dict.fromkeys(groups)),
        teacher_id=teacher.id,
        teacher=teacher,
    )
    session.add(lecture)
    if pulse_slot:
        await session.flush()
        session.add(PulseSlot(slot=pulse_slot, lecture_id=lecture.id))
    await session.commit()
    return lecture


async def get_lecture(session: AsyncSession, lecture_id: int) -> Lecture:
    """Лекция по id или 404."""
    lecture = await session.get(Lecture, lecture_id)
    if lecture is None:
        raise ServiceError(404, "Лекция не найдена")
    return lecture


async def get_lecture_by_code(session: AsyncSession, code: str) -> Lecture:
    """Лекция по коду из QR или 404."""
    lecture = await session.scalar(select(Lecture).where(Lecture.code == code.strip().upper()))
    if lecture is None:
        raise ServiceError(404, "Лекция с таким кодом не найдена")
    return lecture


async def own_lecture(session: AsyncSession, teacher: User, lecture_id: int) -> Lecture:
    """Лекция, принадлежащая преподавателю."""
    lecture = await get_lecture(session, lecture_id)
    if lecture.teacher_id != teacher.id:
        raise ServiceError(403, "Это не ваша лекция")
    return lecture


def _ensure_live(lecture: Lecture) -> None:
    if lecture.status != LectureStatus.LIVE:
        raise ServiceError(409, "Лекция уже завершена")


async def finish_lecture(session: AsyncSession, lecture: Lecture) -> None:
    """Завершает лекцию."""
    if lecture.status == LectureStatus.LIVE:
        lecture.status = LectureStatus.FINISHED
        lecture.ended_at = utcnow()
        await session.commit()


async def update_settings(session: AsyncSession, lecture: Lecture, data: schemas.LectureSettingsIn) -> None:
    """Включает или выключает вопросы и вывод топа на экран."""
    if data.questions_enabled is not None:
        lecture.questions_enabled = data.questions_enabled
    if data.show_top_on_screen is not None:
        lecture.show_top_on_screen = data.show_top_on_screen
    await session.commit()


async def add_topic(session: AsyncSession, lecture: Lecture, title: str) -> Topic:
    """Отмечает начало новой темы."""
    _ensure_live(lecture)
    topic = Topic(lecture_id=lecture.id, title=title.strip())
    session.add(topic)
    await session.commit()
    return topic


async def topics_of(session: AsyncSession, lecture_id: int) -> list[Topic]:
    """Темы лекции по порядку."""
    rows = await session.scalars(select(Topic).where(Topic.lecture_id == lecture_id).order_by(Topic.created_at))
    return list(rows)


async def teacher_lectures(
    session: AsyncSession,
    teacher: User,
    settings: Settings,
) -> list[schemas.LectureListItem]:
    """Лекции преподавателя, новые сверху."""
    lectures = list(
        await session.scalars(
            select(Lecture).where(Lecture.teacher_id == teacher.id).order_by(Lecture.started_at.desc()),
        ),
    )
    ids = [lec.id for lec in lectures]
    q_counts: dict[int, int] = {}
    s_counts: dict[int, int] = {}
    if ids:
        q_counts = dict(
            (
                await session.execute(
                    select(Question.lecture_id, func.count())
                    .where(Question.lecture_id.in_(ids))
                    .group_by(Question.lecture_id),
                )
            ).all(),
        )
        s_counts = dict(
            (
                await session.execute(
                    select(Signal.lecture_id, func.count())
                    .where(Signal.lecture_id.in_(ids))
                    .group_by(Signal.lecture_id),
                )
            ).all(),
        )
    return [
        schemas.LectureListItem(
            **lecture_public(lec).model_dump(),
            join_url=join_url(lec, settings),
            questions_total=q_counts.get(lec.id, 0),
            signals_total=s_counts.get(lec.id, 0),
        )
        for lec in lectures
    ]


# ---------- участие в лекции ----------


async def join_lecture(session: AsyncSession, lecture: Lecture, student: User) -> None:
    """Подключает студента к лекции по коду из QR. Повторное подключение ничего не меняет."""
    exists = await session.scalar(
        select(Participant.id).where(Participant.lecture_id == lecture.id, Participant.user_id == student.id),
    )
    if exists is None:
        session.add(Participant(lecture_id=lecture.id, user_id=student.id))
        try:
            await session.commit()
        except IntegrityError:
            await session.rollback()


async def live_lectures_for(session: AsyncSession, student: User) -> list[Lecture]:
    """Идущие сейчас лекции группы студента, как занятия в расписании «Пульса»."""
    if not student.group_name:
        return []
    lectures = await session.scalars(
        select(Lecture).where(Lecture.status == LectureStatus.LIVE).order_by(Lecture.started_at.desc()),
    )
    return [lec for lec in lectures if student.group_name in lec.group_list]


async def join_own_group_lecture(session: AsyncSession, lecture: Lecture, student: User) -> None:
    """Вход без QR: только в лекцию своей группы. Чужие группы подключаются по коду."""
    if not student.group_name or student.group_name not in lecture.group_list:
        raise ServiceError(403, "Эта лекция не для вашей группы. Подключитесь по коду из QR")
    await join_lecture(session, lecture, student)


async def is_participant(session: AsyncSession, lecture_id: int, user_id: int) -> bool:
    """Подключался ли студент к лекции по коду."""
    found = await session.scalar(
        select(Participant.id).where(Participant.lecture_id == lecture_id, Participant.user_id == user_id),
    )
    return found is not None


async def ensure_participant(session: AsyncSession, lecture_id: int, user_id: int) -> None:
    """Без кода из QR к лекции не попасть, даже зная её номер."""
    if not await is_participant(session, lecture_id, user_id):
        raise ServiceError(403, "Сначала подключитесь к лекции по QR-коду или коду лекции")


# ---------- сигнал «Непонятно» ----------


def _wait_left(last: datetime | None, cooldown_s: int) -> int:
    if last is None:
        return 0
    left = (last + timedelta(seconds=cooldown_s) - utcnow()).total_seconds()
    return max(0, math.ceil(left))


async def _last_signal(session: AsyncSession, lecture_id: int, user_id: int) -> datetime | None:
    return await session.scalar(
        select(func.max(Signal.created_at)).where(Signal.lecture_id == lecture_id, Signal.user_id == user_id),
    )


async def add_signal(session: AsyncSession, lecture: Lecture, student: User, settings: Settings) -> None:
    """Принимает «Непонятно» не чаще одного раза в signal_cooldown_s секунд."""
    _ensure_live(lecture)
    await ensure_participant(session, lecture.id, student.id)
    async with _user_locks[(lecture.id, student.id)]:
        wait = _wait_left(await _last_signal(session, lecture.id, student.id), settings.signal_cooldown_s)
        if wait:
            raise ServiceError(429, "Подождите немного перед следующим нажатием", retry_after=wait)
        session.add(Signal(lecture_id=lecture.id, user_id=student.id))
        await session.commit()


async def confusion(session: AsyncSession, lecture_id: int, online: int, settings: Settings) -> schemas.Confusion:
    """Сколько студентов нажали «Непонятно» за последнее окно времени."""
    since = utcnow() - timedelta(seconds=settings.confusion_window_s)
    count = await session.scalar(
        select(func.count(func.distinct(Signal.user_id))).where(
            Signal.lecture_id == lecture_id,
            Signal.created_at >= since,
        ),
    )
    count = int(count or 0)
    base = max(online, count, 1)
    return schemas.Confusion(
        count=count,
        online=online,
        percent=round(100 * count / base),
        window_s=settings.confusion_window_s,
    )


async def _signals(session: AsyncSession, lecture_id: int) -> list[Signal]:
    rows = await session.scalars(select(Signal).where(Signal.lecture_id == lecture_id).order_by(Signal.created_at))
    return list(rows)


def _minute_of(lecture: Lecture, at: datetime) -> int:
    return max(0, int((at - lecture.started_at).total_seconds() // 60))


def _timeline(lecture: Lecture, signals: list[Signal]) -> list[schemas.TimelinePoint]:
    """Уникальные студенты с «Непонятно» по минутам от начала лекции."""
    end = lecture.ended_at or utcnow()
    last_minute = max(_minute_of(lecture, end), *(_minute_of(lecture, s.created_at) for s in signals), 0)
    first_minute = max(0, last_minute - _MAX_TIMELINE_MIN + 1)
    per_minute: dict[int, set[int]] = defaultdict(set)
    for s in signals:
        per_minute[_minute_of(lecture, s.created_at)].add(s.user_id)
    return [
        schemas.TimelinePoint(
            minute=m,
            at=lecture.started_at + timedelta(minutes=m),
            count=len(per_minute.get(m, ())),
        )
        for m in range(first_minute, last_minute + 1)
    ]


# ---------- вопросы ----------


async def _vote_counts(session: AsyncSession, question_ids: list[int]) -> dict[int, int]:
    if not question_ids:
        return {}
    rows = await session.execute(
        select(Vote.question_id, func.count()).where(Vote.question_id.in_(question_ids)).group_by(Vote.question_id),
    )
    return dict(rows.all())


async def visible_questions(session: AsyncSession, lecture_id: int) -> list[schemas.QuestionOut]:
    """Видимые вопросы: сначала по голосам, при равенстве — кто раньше спросил."""
    helpful = select(func.count()).select_from(Helpful).where(Helpful.question_id == Question.id).scalar_subquery()
    rows = (
        await session.execute(
            select(Question, WrittenAnswer, helpful)
            .outerjoin(WrittenAnswer, WrittenAnswer.question_id == Question.id)
            .where(Question.lecture_id == lecture_id, Question.status != QuestionStatus.HIDDEN)
        )
    ).all()
    votes = await _vote_counts(session, [q.id for q, _, _ in rows])
    result = [
        schemas.QuestionOut(
            id=q.id,
            text=q.text,
            votes=votes.get(q.id, 0),
            status=q.status,
            created_at=q.created_at,
            answer=answer.text if answer else None,
            faq_title=answer.faq_title if answer else None,
            helpful_count=count,
        )
        for q, answer, count in rows
    ]
    result.sort(key=lambda q: (-q.votes, q.created_at, q.id))
    return result


def top_open(questions: list[schemas.QuestionOut], size: int) -> list[schemas.QuestionOut]:
    """Топ открытых вопросов."""
    return [q for q in questions if q.status == QuestionStatus.OPEN][:size]


async def _is_blocked(session: AsyncSession, lecture_id: int, user_id: int) -> bool:
    found = await session.scalar(select(Block.id).where(Block.lecture_id == lecture_id, Block.user_id == user_id))
    return found is not None


async def _last_question(session: AsyncSession, lecture_id: int, user_id: int) -> datetime | None:
    return await session.scalar(
        select(func.max(Question.created_at)).where(Question.lecture_id == lecture_id, Question.author_id == user_id),
    )


async def add_question(
    session: AsyncSession,
    lecture: Lecture,
    student: User,
    text: str,
    settings: Settings,
) -> Question:
    """Создаёт вопрос после всех проверок."""
    _ensure_live(lecture)
    await ensure_participant(session, lecture.id, student.id)
    if not lecture.questions_enabled:
        raise ServiceError(403, "Преподаватель сейчас не принимает вопросы")
    # Невидимые символы (пробелы нулевой ширины, переворот текста) убираем до проверок:
    # ими разбивают слова в обход фильтра и делают текст на экране пустым.
    visible = "".join(c for c in text if unicodedata.category(c) != "Cf")
    clean = " ".join(visible.split())
    if len(clean) < settings.question_min_len:
        raise ServiceError(422, "Вопрос слишком короткий")
    if len(clean) > settings.question_max_len:
        raise ServiceError(422, f"Вопрос длиннее {settings.question_max_len} символов")
    verdict = check_text(clean)
    if not verdict.ok:
        raise ServiceError(422, verdict.reason or "Вопрос не прошёл проверку")
    async with _user_locks[(lecture.id, student.id)]:
        if await _is_blocked(session, lecture.id, student.id):
            raise ServiceError(403, "Вы не можете задавать вопросы до конца этой лекции")
        wait = _wait_left(await _last_question(session, lecture.id, student.id), settings.question_cooldown_s)
        if wait:
            raise ServiceError(429, "Следующий вопрос можно задать чуть позже", retry_after=wait)
        question = Question(lecture_id=lecture.id, author_id=student.id, text=clean)
        session.add(question)
        await session.commit()
    return question


async def _question_in_lecture(session: AsyncSession, question_id: int) -> tuple[Question, Lecture]:
    question = await session.get(Question, question_id)
    if question is None:
        raise ServiceError(404, "Вопрос не найден")
    return question, await get_lecture(session, question.lecture_id)


async def toggle_vote(session: AsyncSession, question_id: int, student: User) -> schemas.VoteOut:
    """Ставит или снимает голос."""
    question, lecture = await _question_in_lecture(session, question_id)
    _ensure_live(lecture)
    await ensure_participant(session, lecture.id, student.id)
    if question.status != QuestionStatus.OPEN:
        raise ServiceError(409, "За этот вопрос уже нельзя голосовать")
    if question.author_id == student.id:
        raise ServiceError(409, "Нельзя голосовать за свой вопрос")
    vote = await session.scalar(select(Vote).where(Vote.question_id == question_id, Vote.user_id == student.id))
    if vote is None:
        session.add(Vote(question_id=question_id, user_id=student.id))
        voted = True
    else:
        await session.delete(vote)
        voted = False
    try:
        await session.commit()
    except IntegrityError:
        # Двойной клик: второй запрос пришёл, пока первый ещё сохранял голос. Голос уже есть.
        await session.rollback()
        voted = True
    votes = (await _vote_counts(session, [question_id])).get(question_id, 0)
    return schemas.VoteOut(question_id=question_id, voted=voted, votes=votes)


async def teacher_question(session: AsyncSession, teacher: User, question_id: int) -> tuple[Question, Lecture]:
    """Вопрос из лекции этого преподавателя."""
    question, lecture = await _question_in_lecture(session, question_id)
    if lecture.teacher_id != teacher.id:
        raise ServiceError(403, "Это вопрос не из вашей лекции")
    return question, lecture


async def mark_answered(session: AsyncSession, question: Question) -> None:
    """Отмечает вопрос отвеченным."""
    if question.status == QuestionStatus.OPEN:
        question.status = QuestionStatus.ANSWERED
        question.answered_at = utcnow()
        await session.commit()


async def report_abuse(
    session: AsyncSession,
    teacher: User,
    question: Question,
    lecture: Lecture,
) -> schemas.AbuseOut:
    """Скрывает оскорбление, блокирует автора до конца лекции и раскрывает его имя.

    Раскрыть можно только открытый вопрос и только во время лекции: так нельзя
    задним числом «распознать» весь поток. Каждое раскрытие пишется в журнал.
    """
    if lecture.status != LectureStatus.LIVE:
        raise ServiceError(409, "Лекция завершена: раскрыть автора уже нельзя")
    if question.status != QuestionStatus.OPEN:
        raise ServiceError(409, "Раскрыть автора можно только у открытого вопроса")
    question.status = QuestionStatus.HIDDEN
    question.hidden_at = utcnow()
    if not await _is_blocked(session, question.lecture_id, question.author_id):
        session.add(Block(lecture_id=question.lecture_id, user_id=question.author_id, question_id=question.id))
    session.add(Disclosure(question_id=question.id, teacher_id=teacher.id, question_text=question.text))
    await session.commit()
    author = await session.get(User, question.author_id)
    if author is None:  # pragma: no cover - внешний ключ не даст этому случиться
        raise ServiceError(404, "Автор не найден")
    return schemas.AbuseOut(
        question_id=question.id,
        author=schemas.AuthorOut(full_name=author.full_name, group_name=author.group_name),
    )


# ---------- состояния для экранов ----------


async def counts(session: AsyncSession, lecture_id: int) -> schemas.QuestionCounts:
    """Сколько вопросов в каждом статусе."""
    rows = dict(
        (
            await session.execute(
                select(Question.status, func.count())
                .where(Question.lecture_id == lecture_id)
                .group_by(Question.status),
            )
        ).all(),
    )
    return schemas.QuestionCounts(
        open=rows.get(QuestionStatus.OPEN, 0),
        answered=rows.get(QuestionStatus.ANSWERED, 0),
        hidden=rows.get(QuestionStatus.HIDDEN, 0),
    )


async def teacher_snapshot(
    session: AsyncSession,
    lecture: Lecture,
    online: int,
    settings: Settings,
) -> schemas.TeacherSnapshot:
    """Всё, что видит преподаватель на панели лекции."""
    questions = await visible_questions(session, lecture.id)
    topics = await topics_of(session, lecture.id)
    return schemas.TeacherSnapshot(
        lecture=lecture_public(lecture),
        join_url=join_url(lecture, settings),
        online=online,
        confusion=await confusion(session, lecture.id, online, settings),
        timeline=_timeline(lecture, await _signals(session, lecture.id)),
        topics=[schemas.TopicOut.model_validate(t) for t in topics],
        top=top_open(questions, settings.top_size),
        counts=await counts(session, lecture.id),
    )


async def student_state(
    session: AsyncSession,
    lecture: Lecture,
    student: User,
    settings: Settings,
) -> schemas.StudentState:
    """Начальное состояние страницы студента."""
    questions = await visible_questions(session, lecture.id)
    ids = [q.id for q in questions]
    mine: set[int] = set()
    voted: set[int] = set()
    if ids:
        mine = set(
            await session.scalars(select(Question.id).where(Question.id.in_(ids), Question.author_id == student.id)),
        )
        voted = set(
            await session.scalars(
                select(Vote.question_id).where(Vote.question_id.in_(ids), Vote.user_id == student.id)
            ),
        )
    helpful = (
        set(
            await session.scalars(
                select(Helpful.question_id).where(Helpful.user_id == student.id, Helpful.question_id.in_(ids))
            )
        )
        if ids
        else set()
    )
    return schemas.StudentState(
        lecture=lecture_public(lecture),
        questions=[
            schemas.StudentQuestionOut(
                **q.model_dump(), mine=q.id in mine, voted=q.id in voted, helpful=q.id in helpful
            )
            for q in questions
        ],
        blocked=await _is_blocked(session, lecture.id, student.id),
        signal_cooldown_s=settings.signal_cooldown_s,
        question_cooldown_s=settings.question_cooldown_s,
        signal_wait_s=_wait_left(await _last_signal(session, lecture.id, student.id), settings.signal_cooldown_s),
        question_wait_s=_wait_left(
            await _last_question(session, lecture.id, student.id),
            settings.question_cooldown_s,
        ),
    )


async def screen_snapshot(session: AsyncSession, lecture: Lecture, settings: Settings) -> schemas.ScreenSnapshot:
    """Экран для проектора: QR и, если преподаватель включил, топ вопросов."""
    top: list[schemas.QuestionOut] = []
    if lecture.show_top_on_screen:
        top = top_open(await visible_questions(session, lecture.id), settings.top_size)
    return schemas.ScreenSnapshot(lecture=lecture_public(lecture), join_url=join_url(lecture, settings), top=top)


# ---------- отчёты ----------


def _topic_at(topics: list[Topic], at: datetime) -> Topic | None:
    current = None
    for topic in topics:
        if topic.created_at <= at:
            current = topic
        else:
            break
    return current


async def build_report(session: AsyncSession, lecture: Lecture) -> schemas.LectureReport:
    """Отчёт после лекции."""
    signals = await _signals(session, lecture.id)
    topics = await topics_of(session, lecture.id)
    questions = list(await session.scalars(select(Question).where(Question.lecture_id == lecture.id)))
    visible = await visible_questions(session, lecture.id)
    voters = set(
        await session.scalars(
            select(Vote.user_id)
            .join(Question, Vote.question_id == Question.id)
            .where(Question.lecture_id == lecture.id),
        ),
    )
    participants = {s.user_id for s in signals} | {q.author_id for q in questions} | voters

    timeline = _timeline(lecture, signals)
    peaks = sorted((p for p in timeline if p.count > 0), key=lambda p: (-p.count, p.minute))[:3]

    topic_rows: list[schemas.TopicReport] = []
    for index, topic in enumerate(topics):
        end = topics[index + 1].created_at if index + 1 < len(topics) else None
        inside = [s for s in signals if s.created_at >= topic.created_at and (end is None or s.created_at < end)]
        asked = [q for q in questions if q.created_at >= topic.created_at and (end is None or q.created_at < end)]
        topic_rows.append(
            schemas.TopicReport(
                title=topic.title,
                started_at=topic.created_at,
                signals=len(inside),
                students=len({s.user_id for s in inside}),
                questions=len(asked),
            ),
        )

    end = lecture.ended_at or utcnow()
    return schemas.LectureReport(
        lecture=lecture_public(lecture),
        duration_min=max(1, round((end - lecture.started_at).total_seconds() / 60)),
        peak_online=lecture.peak_online,
        participants=len(participants),
        signals_total=len(signals),
        timeline=timeline,
        peaks=[
            schemas.PeakOut(
                minute=p.minute,
                at=p.at,
                count=p.count,
                topic=(t.title if (t := _topic_at(topics, p.at + timedelta(seconds=59))) else None),
            )
            for p in peaks
        ],
        topics=topic_rows,
        unanswered=[q for q in visible if q.status == QuestionStatus.OPEN],
        answered_by_end=sum(
            1 for q in questions if q.status == QuestionStatus.ANSWERED and q.answered_at and q.answered_at <= end
        ),
        answered=[q for q in visible if q.status == QuestionStatus.ANSWERED],
        hidden_count=sum(1 for q in questions if q.status == QuestionStatus.HIDDEN),
        disclosures=int(
            await session.scalar(
                select(func.count())
                .select_from(Disclosure)
                .join(Question, Disclosure.question_id == Question.id)
                .where(Question.lecture_id == lecture.id),
            )
            or 0,
        ),
    )


async def course_overview(session: AsyncSession, teacher: User, discipline: str) -> schemas.CourseOut:
    """Сравнение лекций одной дисциплины: какие темы идут тяжело из пары в пару."""
    lectures = list(
        await session.scalars(
            select(Lecture)
            .where(Lecture.teacher_id == teacher.id, Lecture.discipline == discipline)
            .order_by(Lecture.started_at),
        ),
    )
    rows: list[schemas.CourseRow] = []
    for lecture in lectures:
        report = await build_report(session, lecture)
        confused = len(
            set(await session.scalars(select(Signal.user_id).where(Signal.lecture_id == lecture.id))),
        )
        base = max(lecture.peak_online, report.participants, 1)
        hardest = max(report.topics, key=lambda t: t.students, default=None)
        rows.append(
            schemas.CourseRow(
                lecture_id=lecture.id,
                title=lecture.title,
                started_at=lecture.started_at,
                peak_online=lecture.peak_online,
                students_confused=confused,
                confused_percent=round(100 * confused / base),
                questions=len(report.answered) + len(report.unanswered),
                unanswered=len(report.unanswered),
                hardest_topic=hardest.title if hardest and hardest.students > 0 else None,
            ),
        )
    return schemas.CourseOut(discipline=discipline, lectures=rows)


def most_common_disciplines(lectures: list[schemas.LectureListItem]) -> list[str]:
    """Дисциплины преподавателя, частые сначала."""
    return [d for d, _ in Counter(lec.discipline for lec in lectures).most_common()]


async def write_answer(session: AsyncSession, teacher: User, question_id: int, data: schemas.AnswerIn) -> None:
    question, lecture = await teacher_question(session, teacher, question_id)
    if lecture.status != LectureStatus.FINISHED or question.status == QuestionStatus.HIDDEN:
        raise ServiceError(409, "Письменный ответ доступен для видимых вопросов после лекции")
    await session.merge(WrittenAnswer(question_id=question_id, text=data.text, faq_title=data.faq_title))
    if question.status == QuestionStatus.OPEN:
        question.status = QuestionStatus.ANSWERED
        question.answered_at = utcnow()
    await session.commit()


async def set_helpful(session: AsyncSession, student: User, question_id: int, helpful: bool) -> int:
    question, lecture = await _question_in_lecture(session, question_id)
    await ensure_participant(session, lecture.id, student.id)
    if question.status != QuestionStatus.ANSWERED:
        raise ServiceError(409, "Оценить можно только разобранный вопрос")
    mark = await session.get(Helpful, (question_id, student.id))
    if helpful and mark is None:
        session.add(Helpful(question_id=question_id, user_id=student.id))
        try:
            await session.commit()
        except IntegrityError:
            await session.rollback()
    elif not helpful and mark:
        await session.delete(mark)
        await session.commit()
    return int(
        await session.scalar(select(func.count()).select_from(Helpful).where(Helpful.question_id == question_id)) or 0
    )


async def course_faq(session: AsyncSession, lecture: Lecture) -> list[schemas.FaqItem]:
    rows = await session.execute(
        select(WrittenAnswer.faq_title, WrittenAnswer.text)
        .join(Question, Question.id == WrittenAnswer.question_id)
        .join(Lecture, Lecture.id == Question.lecture_id)
        .where(
            Lecture.teacher_id == lecture.teacher_id,
            Lecture.discipline == lecture.discipline,
            Question.status == QuestionStatus.ANSWERED,
            WrittenAnswer.faq_title.is_not(None),
        )
        .order_by(Question.answered_at.desc(), Question.id.desc())
    )
    return [schemas.FaqItem(title=title, answer=text) for title, text in rows if title]

"""Локальное расписание для показа. Доступа к вузовским системам нет."""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter
from pydantic import BaseModel
from sqlalchemy import case, func, select
from sqlalchemy.exc import IntegrityError

from otklik import schemas, services
from otklik.deps import SessionDep
from otklik.models import Lecture, PulseSlot, Question, QuestionStatus, Role
from otklik.security import CurrentTeacher, CurrentUser
from otklik.seed import SAMPLE_TEACHERS

router = APIRouter(prefix="/api/pulse", tags=["Макет расписания"])
GROUPS = [f"ГР-{i:02d}-25" for i in range(1, 7)]
SUBJECTS = ("Системы искусственного интеллекта и большие данные", "Базы данных для индустриальных задач")


class Subject(BaseModel):
    title: str
    teacher: str
    owner: bool


class Discussion(BaseModel):
    slot: str
    lecture_id: int
    status: str
    total: int
    answered: int
    mine: int
    mine_answered: int


class Journal(BaseModel):
    today: str
    subjects: list[Subject]
    groups: list[str]
    discussions: list[Discussion]


def today() -> str:
    return datetime.now(timezone(timedelta(hours=3))).date().isoformat()


@router.get("/journal")
async def journal(user: CurrentUser, session: SessionDep) -> Journal:
    if user.role == Role.STUDENT and user.group_name not in GROUPS:
        raise services.ServiceError(403, "Ваша группа не входит в поток")
    answered = Question.status == QuestionStatus.ANSWERED
    mine = Question.author_id == user.id
    counts = (
        select(
            Question.lecture_id,
            func.count().label("total"),
            func.count(case((answered, 1))).label("answered"),
            func.count(case((mine, 1))).label("mine"),
            func.count(case((mine & answered, 1))).label("mine_answered"),
        )
        .where(Question.status != QuestionStatus.HIDDEN)
        .group_by(Question.lecture_id)
        .subquery()
    )
    query = (
        select(PulseSlot.slot, Lecture, counts.c.total, counts.c.answered, counts.c.mine, counts.c.mine_answered)
        .join(Lecture, Lecture.id == PulseSlot.lecture_id)
        .outerjoin(counts, counts.c.lecture_id == Lecture.id)
    )
    if user.role == Role.TEACHER:
        query = query.where(Lecture.teacher_id == user.id)
    rows = await session.execute(query)
    discussions = [
        Discussion(
            slot=slot,
            lecture_id=lecture.id,
            status=lecture.status,
            total=total or 0,
            answered=done or 0,
            mine=own or 0,
            mine_answered=own_done or 0,
        )
        for slot, lecture, total, done, own, own_done in rows
        if user.role == Role.TEACHER or user.group_name in lecture.group_list
    ]
    subjects = [
        Subject(title=title, teacher=name, owner=user.login == login)
        for title, (login, name) in zip(SUBJECTS, SAMPLE_TEACHERS, strict=True)
    ]
    return Journal(today=today(), subjects=subjects, groups=GROUPS, discussions=discussions)


@router.post("/start/{period}")
async def start(period: int, teacher: CurrentTeacher, session: SessionDep) -> schemas.LecturePublic:
    if not 1 <= period <= len(SUBJECTS) or teacher.login != SAMPLE_TEACHERS[period - 1][0]:
        raise services.ServiceError(403, "Это занятие ведёт другой преподаватель")
    slot = f"{today()}-{period}"
    existing = await session.get(PulseSlot, slot)
    if existing is None:
        title = SUBJECTS[period - 1]
        data = schemas.LectureCreate(title=title, discipline=title, groups=GROUPS)
        try:
            lecture = await services.create_lecture(session, teacher, data, pulse_slot=slot)
        except IntegrityError:
            await session.rollback()
            existing = await session.get(PulseSlot, slot)
            if existing is None:
                raise
        else:
            return services.lecture_public(lecture)
    lecture = await services.own_lecture(session, teacher, existing.lecture_id)
    return services.lecture_public(lecture)

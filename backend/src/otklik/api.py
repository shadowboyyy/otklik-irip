"""HTTP-маршруты API."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy import select

from otklik import schemas, services
from otklik.deps import SessionDep, SettingsDep, get_hub
from otklik.models import Lecture, LectureStatus, Participant, Question, Role, User
from otklik.realtime import Hub
from otklik.security import CurrentStudent, CurrentTeacher, CurrentUser, issue_token

HubDep = Annotated[Hub, Depends(get_hub)]

auth = APIRouter(prefix="/api/auth", tags=["Вход"])
teacher = APIRouter(prefix="/api/teacher", tags=["Преподаватель"])
student = APIRouter(prefix="/api", tags=["Студент"])
screen = APIRouter(prefix="/api/screen", tags=["Экран проектора"])


# ---------- вход ----------


@auth.get("/demo-users", include_in_schema=False)
@auth.get("/presentation-users")
async def presentation_users(session: SessionDep, settings: SettingsDep) -> list[schemas.UserOut]:
    """Профили стенда для входа без пароля. Только при OTKLIK_PRESENTATION_LOGIN=true."""
    if not settings.presentation_login:
        raise services.ServiceError(404, "Вход без пароля выключен")
    users = await session.scalars(select(User).order_by(User.role.desc(), User.login))
    return [schemas.UserOut.model_validate(u) for u in users]


@auth.post("/demo-login", include_in_schema=False)
@auth.post("/presentation-login")
async def presentation_login(
    data: schemas.PresentationLoginIn,
    session: SessionDep,
    settings: SettingsDep,
) -> schemas.TokenOut:
    """Вход по профилю стенда."""
    if not settings.presentation_login:
        raise services.ServiceError(404, "Вход без пароля выключен")
    user = await session.get(User, data.user_id)
    if user is None:
        raise services.ServiceError(404, "Пользователь не найден")
    return schemas.TokenOut(token=issue_token(user, settings), user=schemas.UserOut.model_validate(user))


@auth.get("/me")
async def me(user: CurrentUser) -> schemas.UserOut:
    """Текущий пользователь."""
    return schemas.UserOut.model_validate(user)


# ---------- преподаватель ----------


@teacher.get("/lectures")
async def list_lectures(
    user: CurrentTeacher,
    session: SessionDep,
    settings: SettingsDep,
) -> list[schemas.LectureListItem]:
    """Мои лекции."""
    return await services.teacher_lectures(session, user, settings)


@teacher.post("/lectures", status_code=status.HTTP_201_CREATED)
async def create_lecture(
    data: schemas.LectureCreate,
    user: CurrentTeacher,
    session: SessionDep,
    settings: SettingsDep,
) -> schemas.LectureListItem:
    """Начать новую лекцию."""
    lecture = await services.create_lecture(session, user, data)
    return schemas.LectureListItem(
        **services.lecture_public(lecture).model_dump(),
        join_url=services.join_url(lecture, settings),
        questions_total=0,
        signals_total=0,
    )


@teacher.get("/lectures/{lecture_id}")
async def lecture_panel(
    lecture_id: int,
    user: CurrentTeacher,
    session: SessionDep,
    settings: SettingsDep,
    hub: HubDep,
) -> schemas.TeacherSnapshot:
    """Панель лекции (то же, что приходит по WebSocket)."""
    lecture = await services.own_lecture(session, user, lecture_id)
    return await services.teacher_snapshot(session, lecture, hub.online(lecture_id), settings)


@teacher.post("/lectures/{lecture_id}/finish", status_code=status.HTTP_204_NO_CONTENT)
async def finish_lecture(lecture_id: int, user: CurrentTeacher, session: SessionDep, hub: HubDep) -> None:
    """Завершить лекцию."""
    lecture = await services.own_lecture(session, user, lecture_id)
    await services.finish_lecture(session, lecture)
    hub.touch(lecture_id)


@teacher.patch("/lectures/{lecture_id}/settings", status_code=status.HTTP_204_NO_CONTENT)
async def lecture_settings(
    lecture_id: int,
    data: schemas.LectureSettingsIn,
    user: CurrentTeacher,
    session: SessionDep,
    hub: HubDep,
) -> None:
    """Включить или выключить вопросы и вывод топа на проектор."""
    lecture = await services.own_lecture(session, user, lecture_id)
    await services.update_settings(session, lecture, data)
    hub.touch(lecture_id)


@teacher.post("/lectures/{lecture_id}/topics", status_code=status.HTTP_201_CREATED)
async def add_topic(
    lecture_id: int,
    data: schemas.TopicIn,
    user: CurrentTeacher,
    session: SessionDep,
    hub: HubDep,
) -> schemas.TopicOut:
    """Отметить начало новой темы."""
    lecture = await services.own_lecture(session, user, lecture_id)
    topic = await services.add_topic(session, lecture, data.title)
    hub.touch(lecture_id)
    return schemas.TopicOut.model_validate(topic)


@teacher.get("/lectures/{lecture_id}/questions")
async def all_questions(lecture_id: int, user: CurrentTeacher, session: SessionDep) -> list[schemas.QuestionOut]:
    """Все видимые вопросы лекции, без авторов."""
    await services.own_lecture(session, user, lecture_id)
    return await services.visible_questions(session, lecture_id)


@teacher.post("/questions/{question_id}/answered", status_code=status.HTTP_204_NO_CONTENT)
async def answered(question_id: int, user: CurrentTeacher, session: SessionDep, hub: HubDep) -> None:
    """Отметить вопрос отвеченным: в топ поднимется следующий."""
    question, _ = await services.teacher_question(session, user, question_id)
    await services.mark_answered(session, question)
    hub.touch(question.lecture_id)


@teacher.post("/questions/{question_id}/abuse")
async def abuse(question_id: int, user: CurrentTeacher, session: SessionDep, hub: HubDep) -> schemas.AbuseOut:
    """Пометить как оскорбление: скрыть, заблокировать автора до конца пары и показать его имя."""
    question, lecture = await services.teacher_question(session, user, question_id)
    result = await services.report_abuse(session, user, question, lecture)
    hub.touch(question.lecture_id)
    return result


@teacher.get("/lectures/{lecture_id}/report")
async def report(lecture_id: int, user: CurrentTeacher, session: SessionDep) -> schemas.LectureReport:
    """Отчёт после лекции."""
    lecture = await services.own_lecture(session, user, lecture_id)
    return await services.build_report(session, lecture)


@teacher.get("/courses")
async def course(discipline: str, user: CurrentTeacher, session: SessionDep) -> schemas.CourseOut:
    """Сравнение лекций одной дисциплины."""
    return await services.course_overview(session, user, discipline)


# ---------- студент ----------


@student.get("/lectures/by-code/{code}")
async def lecture_by_code(code: str, session: SessionDep) -> schemas.LecturePublic:
    """Лекция по коду из QR. Доступно без входа, чтобы показать, куда подключаешься."""
    return services.lecture_public(await services.get_lecture_by_code(session, code))


@student.post("/lectures/join")
async def join(data: schemas.JoinIn, user: CurrentStudent, session: SessionDep) -> schemas.LecturePublic:
    """Подключиться к лекции по коду из QR. Без этого остальные действия в лекции недоступны."""
    lecture = await services.get_lecture_by_code(session, data.code)
    await services.join_lecture(session, lecture, user)
    return services.lecture_public(lecture)


@student.get("/lectures/mine")
async def my_lectures(user: CurrentStudent, session: SessionDep) -> list[schemas.LecturePublic]:
    """Идущие сейчас лекции моей группы: в них можно войти без QR."""
    return [services.lecture_public(lec) for lec in await services.live_lectures_for(session, user)]


@student.post("/lectures/{lecture_id}/join")
async def join_by_id(lecture_id: int, user: CurrentStudent, session: SessionDep) -> schemas.LecturePublic:
    """Войти в лекцию своей группы из списка, без QR."""
    lecture = await services.get_lecture(session, lecture_id)
    await services.join_own_group_lecture(session, lecture, user)
    return services.lecture_public(lecture)


@student.get("/lectures/{lecture_id}/state")
async def state(
    lecture_id: int,
    user: CurrentStudent,
    session: SessionDep,
    settings: SettingsDep,
) -> schemas.StudentState:
    """Состояние страницы студента: вопросы, мои голоса, ограничения."""
    lecture = await services.get_lecture(session, lecture_id)
    await services.ensure_participant(session, lecture_id, user.id)
    return await services.student_state(session, lecture, user, settings)


@student.post("/lectures/{lecture_id}/signals", status_code=status.HTTP_201_CREATED)
async def signal(
    lecture_id: int,
    user: CurrentStudent,
    session: SessionDep,
    settings: SettingsDep,
    hub: HubDep,
) -> schemas.SignalOut:
    """Нажать «Непонятно»."""
    lecture = await services.get_lecture(session, lecture_id)
    await services.add_signal(session, lecture, user, settings)
    hub.touch(lecture_id)
    return schemas.SignalOut(cooldown_s=settings.signal_cooldown_s)


@student.post("/lectures/{lecture_id}/questions", status_code=status.HTTP_201_CREATED)
async def ask(
    lecture_id: int,
    data: schemas.QuestionIn,
    user: CurrentStudent,
    session: SessionDep,
    settings: SettingsDep,
    hub: HubDep,
) -> schemas.StudentQuestionOut:
    """Задать вопрос."""
    lecture = await services.get_lecture(session, lecture_id)
    question = await services.add_question(session, lecture, user, data.text, settings)
    hub.touch(lecture_id)
    return schemas.StudentQuestionOut(
        id=question.id,
        text=question.text,
        votes=0,
        status=question.status,
        created_at=question.created_at,
        mine=True,
        voted=False,
    )


@student.post("/questions/{question_id}/vote")
async def vote(question_id: int, user: CurrentStudent, session: SessionDep, hub: HubDep) -> schemas.VoteOut:
    """Поставить или снять голос."""
    result = await services.toggle_vote(session, question_id, user)
    question_lecture = await session.scalar(
        select(Question.lecture_id).where(Question.id == question_id),
    )
    if question_lecture is not None:
        hub.touch(question_lecture)
    return result


# ---------- экран проектора ----------


@screen.get("/{code}")
async def screen_state(code: str, session: SessionDep, settings: SettingsDep) -> schemas.ScreenSnapshot:
    """Экран для проектора."""
    lecture = await services.get_lecture_by_code(session, code)
    return await services.screen_snapshot(session, lecture, settings)


@teacher.post("/questions/{question_id}/answer", status_code=status.HTTP_204_NO_CONTENT)
async def answer(
    question_id: int, data: schemas.AnswerIn, user: CurrentTeacher, session: SessionDep, hub: HubDep
) -> None:
    await services.write_answer(session, user, question_id, data)
    question = await session.get(Question, question_id)
    if question:
        hub.touch(question.lecture_id)


@student.post("/questions/{question_id}/helpful")
async def helpful(
    question_id: int, data: schemas.HelpfulIn, user: CurrentStudent, session: SessionDep, hub: HubDep
) -> int:
    count = await services.set_helpful(session, user, question_id, data.helpful)
    question = await session.get(Question, question_id)
    if question:
        hub.touch(question.lecture_id)
    return count


@student.get("/lectures/history")
async def history(user: CurrentStudent, session: SessionDep) -> list[schemas.LecturePublic]:
    rows = await session.scalars(
        select(Lecture)
        .join(Participant, Participant.lecture_id == Lecture.id)
        .where(Participant.user_id == user.id, Lecture.status == LectureStatus.FINISHED)
        .order_by(Lecture.ended_at.desc())
    )
    return [services.lecture_public(row) for row in rows]


@student.get("/lectures/{lecture_id}/faq")
async def faq(lecture_id: int, user: CurrentUser, session: SessionDep) -> list[schemas.FaqItem]:
    if user.role == Role.TEACHER:
        lecture = await services.own_lecture(session, user, lecture_id)
    else:
        await services.ensure_participant(session, lecture_id, user.id)
        lecture = await services.get_lecture(session, lecture_id)
    return await services.course_faq(session, lecture)

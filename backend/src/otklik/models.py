"""Модели данных."""

from __future__ import annotations

from datetime import datetime  # noqa: TC003  # нужен SQLAlchemy во время выполнения
from enum import StrEnum

from sqlalchemy import Boolean, ForeignKey, Index, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from otklik.db import Base, UTCDateTime, utcnow


class Role(StrEnum):
    """Роль пользователя."""

    TEACHER = "teacher"
    STUDENT = "student"


class LectureStatus(StrEnum):
    """Состояние лекции."""

    LIVE = "live"
    FINISHED = "finished"


class QuestionStatus(StrEnum):
    """Состояние вопроса."""

    OPEN = "open"
    ANSWERED = "answered"
    HIDDEN = "hidden"


class User(Base):
    """Пользователь с ролью преподавателя или студента."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    login: Mapped[str] = mapped_column(String(64), unique=True)
    full_name: Mapped[str] = mapped_column(String(200))
    role: Mapped[str] = mapped_column(String(16))
    group_name: Mapped[str | None] = mapped_column(String(32), default=None)


class Lecture(Base):
    """Лекция, к которой студенты подключаются по QR-коду."""

    __tablename__ = "lectures"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(12), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(200))
    discipline: Mapped[str] = mapped_column(String(200), index=True)
    groups: Mapped[str] = mapped_column(String(400), default="")
    teacher_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    status: Mapped[str] = mapped_column(String(16), default=LectureStatus.LIVE)
    questions_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    show_top_on_screen: Mapped[bool] = mapped_column(Boolean, default=True)
    peak_online: Mapped[int] = mapped_column(Integer, default=0)
    started_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)
    ended_at: Mapped[datetime | None] = mapped_column(UTCDateTime, default=None)

    teacher: Mapped[User] = relationship(lazy="joined")

    @property
    def group_list(self) -> list[str]:
        """Группы списком."""
        return [g for g in self.groups.split(",") if g]


class Participant(Base):
    """Студент, подключившийся к лекции по коду из QR."""

    __tablename__ = "participants"
    __table_args__ = (UniqueConstraint("lecture_id", "user_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    lecture_id: Mapped[int] = mapped_column(ForeignKey("lectures.id"), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    joined_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)


class Topic(Base):
    """Отметка «Новая тема» от преподавателя."""

    __tablename__ = "topics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    lecture_id: Mapped[int] = mapped_column(ForeignKey("lectures.id"), index=True)
    title: Mapped[str] = mapped_column(String(120))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)


class Signal(Base):
    """Нажатие «Непонятно»."""

    __tablename__ = "signals"
    __table_args__ = (Index("ix_signals_lecture_time", "lecture_id", "created_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    lecture_id: Mapped[int] = mapped_column(ForeignKey("lectures.id"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)


class Question(Base):
    """Вопрос студента. Автор виден преподавателю только после пометки «Оскорбление»."""

    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    lecture_id: Mapped[int] = mapped_column(ForeignKey("lectures.id"), index=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    text: Mapped[str] = mapped_column(String(400))
    status: Mapped[str] = mapped_column(String(16), default=QuestionStatus.OPEN)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)
    answered_at: Mapped[datetime | None] = mapped_column(UTCDateTime, default=None)
    hidden_at: Mapped[datetime | None] = mapped_column(UTCDateTime, default=None)


class Vote(Base):
    """Голос за вопрос: один пользователь — один голос."""

    __tablename__ = "votes"
    __table_args__ = (UniqueConstraint("question_id", "user_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id"), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)


class Block(Base):
    """Запрет писать вопросы до конца лекции."""

    __tablename__ = "blocks"
    __table_args__ = (UniqueConstraint("lecture_id", "user_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    lecture_id: Mapped[int] = mapped_column(ForeignKey("lectures.id"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id"))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)


class Disclosure(Base):
    """Журнал раскрытий автора: кто, когда и по какому вопросу узнал имя."""

    __tablename__ = "disclosures"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id"), index=True)
    teacher_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    question_text: Mapped[str] = mapped_column(String(400))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)


class WrittenAnswer(Base):
    __tablename__ = "written_answers"

    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id"), primary_key=True)
    text: Mapped[str] = mapped_column(String(3000))
    faq_title: Mapped[str | None] = mapped_column(String(200), default=None)


class Helpful(Base):
    __tablename__ = "helpful_marks"

    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id"), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)


class PulseSlot(Base):
    """Связь конкретной пары с одним обсуждением для всего потока."""

    __tablename__ = "pulse_slots"
    slot: Mapped[str] = mapped_column(String(16), primary_key=True)
    lecture_id: Mapped[int] = mapped_column(ForeignKey("lectures.id"), unique=True)

"""Схемы запросов и ответов API."""

from __future__ import annotations

from datetime import datetime  # noqa: TC003  # нужен Pydantic во время выполнения

from pydantic import BaseModel, ConfigDict, Field


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    role: str
    group_name: str | None


class PresentationLoginIn(BaseModel):
    user_id: int


class TokenOut(BaseModel):
    token: str
    user: UserOut


class LectureCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    discipline: str = Field(min_length=1, max_length=200)
    groups: list[str] = Field(default_factory=list, max_length=12)


class LecturePublic(BaseModel):
    id: int
    code: str
    title: str
    discipline: str
    groups: list[str]
    teacher_name: str
    status: str
    questions_enabled: bool
    show_top_on_screen: bool
    started_at: datetime
    ended_at: datetime | None


class LectureListItem(LecturePublic):
    join_url: str
    questions_total: int
    signals_total: int


class TopicIn(BaseModel):
    title: str = Field(min_length=1, max_length=120)


class TopicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime


class LectureSettingsIn(BaseModel):
    questions_enabled: bool | None = None
    show_top_on_screen: bool | None = None


class AnswerIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    text: str = Field(min_length=1, max_length=3000)
    faq_title: str | None = Field(default=None, min_length=1, max_length=200)


class HelpfulIn(BaseModel):
    helpful: bool


class FaqItem(BaseModel):
    title: str
    answer: str


class QuestionOut(BaseModel):
    """Вопрос без автора. Так его видят все, включая преподавателя."""

    id: int
    text: str
    votes: int
    answer: str | None = None
    faq_title: str | None = None
    helpful_count: int = 0
    status: str
    created_at: datetime


class StudentQuestionOut(QuestionOut):
    helpful: bool = False
    mine: bool
    voted: bool


class JoinIn(BaseModel):
    code: str = Field(min_length=1, max_length=12)


class QuestionIn(BaseModel):
    text: str = Field(min_length=1, max_length=1000)


class SignalOut(BaseModel):
    cooldown_s: int


class VoteOut(BaseModel):
    question_id: int
    voted: bool
    votes: int


class AuthorOut(BaseModel):
    full_name: str
    group_name: str | None


class AbuseOut(BaseModel):
    question_id: int
    author: AuthorOut


class TimelinePoint(BaseModel):
    minute: int
    at: datetime
    count: int


class Confusion(BaseModel):
    count: int
    online: int
    percent: int
    window_s: int


class QuestionCounts(BaseModel):
    open: int
    answered: int
    hidden: int


class TeacherSnapshot(BaseModel):
    lecture: LecturePublic
    join_url: str
    online: int
    confusion: Confusion
    timeline: list[TimelinePoint]
    topics: list[TopicOut]
    top: list[QuestionOut]
    counts: QuestionCounts


class StudentState(BaseModel):
    lecture: LecturePublic
    questions: list[StudentQuestionOut]
    blocked: bool
    signal_cooldown_s: int
    question_cooldown_s: int
    signal_wait_s: int
    question_wait_s: int


class ScreenSnapshot(BaseModel):
    lecture: LecturePublic
    join_url: str
    top: list[QuestionOut]


class TopicReport(BaseModel):
    title: str
    started_at: datetime
    signals: int
    students: int
    questions: int


class PeakOut(BaseModel):
    minute: int
    at: datetime
    count: int
    topic: str | None


class LectureReport(BaseModel):
    lecture: LecturePublic
    duration_min: int
    peak_online: int
    participants: int
    signals_total: int
    timeline: list[TimelinePoint]
    peaks: list[PeakOut]
    topics: list[TopicReport]
    unanswered: list[QuestionOut]
    answered_by_end: int
    answered: list[QuestionOut]
    hidden_count: int
    disclosures: int


class CourseRow(BaseModel):
    lecture_id: int
    title: str
    started_at: datetime
    peak_online: int
    students_confused: int
    confused_percent: int
    questions: int
    unanswered: int
    hardest_topic: str | None


class CourseOut(BaseModel):
    discipline: str
    lectures: list[CourseRow]

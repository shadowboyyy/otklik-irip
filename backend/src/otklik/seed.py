"""Вымышленные профили для отдельного стенда."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import or_, select

from otklik.models import Lecture, Role, User

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession

SAMPLE_TEACHERS = (
    ("teacher1", "Преподаватель 1"),
    ("teacher2", "Преподаватель 2"),
)
SAMPLE_GROUPS = ("ГР-01-25", "ГР-02-25")
SAMPLE_STUDENTS_PER_GROUP = 15
LEGACY_GROUP_NAMES = {"ДЕМО-01-25": SAMPLE_GROUPS[0], "ДЕМО-02-25": SAMPLE_GROUPS[1]}


async def seed_sample_users(session: AsyncSession) -> None:
    """Заполняет пустую базу или обновляет подписи прежних вымышленных профилей."""
    if await session.scalar(select(User.id).limit(1)) is not None:
        await _update_sample_labels(session)
        return
    for login, name in SAMPLE_TEACHERS:
        session.add(User(login=login, full_name=name, role=Role.TEACHER))
    number = 1
    for group in SAMPLE_GROUPS:
        for _ in range(SAMPLE_STUDENTS_PER_GROUP):
            session.add(
                User(
                    login=f"student{number:02d}",
                    full_name=f"Студент {number:02d}",
                    role=Role.STUDENT,
                    group_name=group,
                ),
            )
            number += 1
    await session.commit()


async def _update_sample_labels(session: AsyncSession) -> None:
    teachers = dict(SAMPLE_TEACHERS)
    student_numbers = {
        f"student{number:02d}": number
        for number in range(1, len(SAMPLE_GROUPS) * SAMPLE_STUDENTS_PER_GROUP + 1)
    }
    users = await session.scalars(select(User).where(User.login.in_([*teachers, *student_numbers])))
    updated_groups: set[str] = set()
    for user in users:
        if user.role == Role.TEACHER and user.login in teachers:
            name = teachers[user.login]
            if user.full_name == name.replace("Преподаватель ", "Преподаватель Демо ", 1):
                user.full_name = name
        elif user.role == Role.STUDENT and user.login in student_numbers:
            number = student_numbers[user.login]
            if user.full_name == f"Тестовый Студент {number:02d}" and user.group_name in LEGACY_GROUP_NAMES:
                updated_groups.add(user.group_name)
                user.group_name = LEGACY_GROUP_NAMES[user.group_name]
                user.full_name = f"Студент {number:02d}"

    if updated_groups:
        lectures = await session.scalars(
            select(Lecture).where(or_(*(Lecture.groups.contains(group) for group in sorted(updated_groups)))),
        )
        for lecture in lectures:
            lecture.groups = ",".join(
                LEGACY_GROUP_NAMES[group] if group in updated_groups else group for group in lecture.group_list
            )
    await session.commit()

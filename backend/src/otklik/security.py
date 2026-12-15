"""Токены доступа и проверка ролей."""

from __future__ import annotations

from datetime import timedelta
from typing import TYPE_CHECKING, Annotated

import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession  # noqa: TC002  # нужен FastAPI во время выполнения

from otklik.db import utcnow
from otklik.models import Role, User

if TYPE_CHECKING:
    from otklik.config import Settings

_ALGORITHM = "HS256"
_bearer = HTTPBearer(auto_error=False)


def issue_token(user: User, settings: Settings) -> str:
    """Выдаёт подписанный токен пользователю."""
    now = utcnow()
    payload = {
        "sub": str(user.id),
        "role": user.role,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=settings.token_ttl_hours)).timestamp()),
    }
    return jwt.encode(payload, settings.secret_key, algorithm=_ALGORITHM)


def read_token(token: str, settings: Settings) -> int | None:
    """Возвращает id пользователя или None, если токен неверный или истёк."""
    try:
        payload = jwt.decode(
            token,
            settings.secret_key,
            algorithms=[_ALGORITHM],
            options={"require": ["exp", "sub"]},
        )
    except jwt.PyJWTError:
        return None
    sub = payload.get("sub")
    return int(sub) if isinstance(sub, str) and sub.isdigit() else None


async def user_from_token(token: str, session: AsyncSession, settings: Settings) -> User | None:
    """Находит пользователя по токену."""
    user_id = read_token(token, settings)
    if user_id is None:
        return None
    return await session.get(User, user_id)


async def current_user(
    request: Request,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> User:
    """Текущий пользователь по заголовку Authorization: Bearer."""
    if credentials is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Нужно войти")
    state = request.app.state
    async with state.db.sessions() as session:
        user = await user_from_token(credentials.credentials, session, state.settings)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Сессия истекла, войдите снова")
    return user


async def current_teacher(user: Annotated[User, Depends(current_user)]) -> User:
    """Только преподаватель."""
    if user.role != Role.TEACHER:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Доступно только преподавателю")
    return user


async def current_student(user: Annotated[User, Depends(current_user)]) -> User:
    """Только студент."""
    if user.role != Role.STUDENT:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Доступно только студенту")
    return user


CurrentUser = Annotated[User, Depends(current_user)]
CurrentTeacher = Annotated[User, Depends(current_teacher)]
CurrentStudent = Annotated[User, Depends(current_student)]

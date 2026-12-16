from __future__ import annotations

import asyncio
import os
from collections.abc import Callable, Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import create_async_engine

from otklik.app import create_app
from otklik.config import Settings
from otklik.db import Base

# По умолчанию тесты идут на SQLite. Чтобы проверить PostgreSQL:
# OTKLIK_TEST_DATABASE_URL=postgresql+asyncpg://user@127.0.0.1:5432/otklik_test uv run pytest
PG_URL = os.environ.get("OTKLIK_TEST_DATABASE_URL")


def _reset_postgres(url: str) -> None:
    async def reset() -> None:
        engine = create_async_engine(url)
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
        await engine.dispose()

    asyncio.run(reset())


def make_settings(tmp_path: Path, **overrides: object) -> Settings:
    if PG_URL:
        _reset_postgres(PG_URL)
    base: dict[str, object] = {
        "database_url": PG_URL or f"sqlite+aiosqlite:///{tmp_path / 'test.db'}",
        "secret_key": "test-secret-key-that-is-long-enough-123",
        "public_base_url": "http://front.test",
        "signal_cooldown_s": 30,
        "question_cooldown_s": 120,
        "push_interval_s": 0.05,
        "heartbeat_interval_s": 0.2,
        "presentation_login": True,
        "seed_sample_data": True,
    }
    base.update(overrides)
    return Settings(**base)  # type: ignore[arg-type]


@pytest.fixture
def settings(tmp_path: Path) -> Settings:
    return make_settings(tmp_path)


@pytest.fixture
def client(settings: Settings) -> Iterator[TestClient]:
    with TestClient(create_app(settings)) as c:
        yield c


class Api:
    """Помощник: вход по профилям стенда и короткие вызовы API."""

    def __init__(self, client: TestClient) -> None:
        self.client = client
        users = client.get("/api/auth/presentation-users").json()
        self.teachers = [u for u in users if u["role"] == "teacher"]
        self.students = [u for u in users if u["role"] == "student"]
        self.current_code: str | None = None

    def token(self, user: dict) -> dict[str, str]:
        token = self.client.post("/api/auth/presentation-login", json={"user_id": user["id"]}).json()["token"]
        return {"Authorization": f"Bearer {token}"}

    def teacher(self, n: int = 0) -> dict[str, str]:
        return self.token(self.teachers[n])

    def student(self, n: int = 0, *, join: bool = True) -> dict[str, str]:
        """Токен студента. По умолчанию он уже подключён к последней созданной лекции по коду."""
        headers = self.token(self.students[n])
        if join and self.current_code:
            r = self.client.post("/api/lectures/join", json={"code": self.current_code}, headers=headers)
            assert r.status_code == 200, r.text
        return headers

    def lecture(self, headers: dict[str, str] | None = None, **data: object) -> dict:
        body = {"title": "Лекция 5. Фильтры", "discipline": "Теория цепей", "groups": ["ГР-01-25"], **data}
        r = self.client.post("/api/teacher/lectures", json=body, headers=headers or self.teacher())
        assert r.status_code == 201, r.text
        self.current_code = r.json()["code"]
        return r.json()

    def ask(self, lecture_id: int, text: str, student: int = 0) -> dict:
        r = self.client.post(
            f"/api/lectures/{lecture_id}/questions",
            json={"text": text},
            headers=self.student(student),
        )
        assert r.status_code == 201, r.text
        return r.json()


@pytest.fixture
def api(client: TestClient) -> Api:
    return Api(client)


@pytest.fixture
def client_factory(tmp_path: Path) -> Callable[..., TestClient]:
    def factory(**overrides: object) -> TestClient:
        return TestClient(create_app(make_settings(tmp_path, **overrides)))

    return factory

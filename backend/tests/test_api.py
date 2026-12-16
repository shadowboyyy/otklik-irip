from __future__ import annotations

from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from otklik.db import Database, utcnow
from otklik.models import Lecture, Role, User
from otklik.seed import seed_sample_users
from tests.conftest import Api


def test_health(client: TestClient) -> None:
    assert client.get("/api/health").json() == {"status": "ok"}


def test_presentation_users_are_seeded_and_fake(api: Api) -> None:
    assert len(api.teachers) == 2
    assert len(api.students) == 30
    assert [s["full_name"] for s in api.students] == [f"Студент {number:02d}" for number in range(1, 31)]


@pytest.mark.asyncio
async def test_seed_updates_existing_sample_profiles_and_lecture_groups(settings) -> None:
    db = Database(settings.database_url)
    legacy_group = "ДЕМО-01-25"
    await db.create_all()
    try:
        async with db.sessions() as session:
            teacher = User(login="teacher1", full_name="Преподаватель Демо 1", role=Role.TEACHER)
            student = User(
                login="student01",
                full_name="Тестовый Студент 01",
                role=Role.STUDENT,
                group_name=legacy_group,
            )
            session.add_all([teacher, student])
            await session.flush()
            lecture = Lecture(
                code="ABCD12",
                title="Резонанс",
                discipline="Теория цепей",
                groups=f"{legacy_group},ИРИП-01-26",
                teacher_id=teacher.id,
            )
            session.add(lecture)
            await session.commit()
        async with db.sessions() as session:
            await seed_sample_users(session)
            await seed_sample_users(session)
            users = {user.login: user for user in await session.scalars(select(User))}
            assert len(users) == 2
            assert users["teacher1"].full_name == "Преподаватель 1"
            assert users["student01"].full_name == "Студент 01"
            assert users["student01"].group_name == "ГР-01-25"
            saved = await session.scalar(select(Lecture))
            assert saved is not None
            assert saved.code == "ABCD12"
            assert saved.group_list == ["ГР-01-25", "ИРИП-01-26"]
    finally:
        await db.dispose()


def test_me_requires_token(client: TestClient, api: Api) -> None:
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer nope"}).status_code == 401
    me = client.get("/api/auth/me", headers=api.student()).json()
    assert me["role"] == "student"


def test_presentation_login_disabled(client_factory) -> None:
    with client_factory(presentation_login=False) as c:
        assert c.get("/api/auth/presentation-users").status_code == 404
        assert c.post("/api/auth/presentation-login", json={"user_id": 1}).status_code == 404


def test_presentation_login_unknown_user(client: TestClient) -> None:
    assert client.post("/api/auth/presentation-login", json={"user_id": 9999}).status_code == 404


def test_create_lecture_and_join_by_code(client: TestClient, api: Api) -> None:
    lecture = api.lecture(groups=["ГР-01-25", "ГР-02-25", "ГР-01-25", "плохая,группа"])
    assert lecture["status"] == "live"
    assert lecture["groups"] == ["ГР-01-25", "ГР-02-25"]
    assert lecture["join_url"] == f"http://front.test/l/{lecture['code']}"
    assert len(lecture["code"]) == 6

    public = client.get(f"/api/lectures/by-code/{lecture['code'].lower()}").json()
    assert public["id"] == lecture["id"]
    assert public["teacher_name"] == "Преподаватель 1"
    assert client.get("/api/lectures/by-code/NOPE00").status_code == 404

    listed = client.get("/api/teacher/lectures", headers=api.teacher()).json()
    assert [x["id"] for x in listed] == [lecture["id"]]


def test_roles_are_enforced(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    assert client.get("/api/teacher/lectures", headers=api.student()).status_code == 403
    assert client.post(f"/api/lectures/{lecture['id']}/signals", headers=api.teacher()).status_code == 403
    # Чужая лекция
    other = api.teacher(1)
    assert client.get(f"/api/teacher/lectures/{lecture['id']}", headers=other).status_code == 403
    assert client.get("/api/teacher/lectures/9999", headers=api.teacher()).status_code == 404


def test_signal_cooldown(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    url = f"/api/lectures/{lecture['id']}/signals"
    first = client.post(url, headers=api.student())
    assert first.status_code == 201
    assert first.json() == {"cooldown_s": 30}
    second = client.post(url, headers=api.student())
    assert second.status_code == 429
    assert 0 < second.json()["retry_after"] <= 30
    assert second.headers["Retry-After"]
    # Другой студент не ограничен
    assert client.post(url, headers=api.student(1)).status_code == 201

    panel = client.get(f"/api/teacher/lectures/{lecture['id']}", headers=api.teacher()).json()
    assert panel["confusion"]["count"] == 2
    assert panel["confusion"]["percent"] == 100  # онлайн 0, считаем от нажавших
    assert panel["timeline"][-1]["count"] == 2


def test_question_rules(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    url = f"/api/lectures/{lecture['id']}/questions"
    h = api.student()

    assert client.post(url, json={"text": "  "}, headers=h).status_code == 422
    assert client.post(url, json={"text": "ок"}, headers=h).status_code == 422
    too_long = client.post(url, json={"text": "а" * 201}, headers=h)
    assert too_long.status_code == 422
    assert "200" in too_long.json()["detail"]
    bad = client.post(url, json={"text": "это пиздец"}, headers=h)
    assert bad.status_code == 422
    link = client.post(url, json={"text": "см www.site.ru"}, headers=h)
    assert link.status_code == 422

    ok = client.post(url, json={"text": "  Почему   срез на 3 дБ?  "}, headers=h)
    assert ok.status_code == 201
    assert ok.json()["text"] == "Почему срез на 3 дБ?"
    assert ok.json()["mine"] is True

    again = client.post(url, json={"text": "И ещё один вопрос"}, headers=h)
    assert again.status_code == 429
    assert again.json()["retry_after"] > 0


def test_votes_and_top(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    q1 = api.ask(lid, "Первый вопрос про фильтры", student=0)
    q2 = api.ask(lid, "Второй вопрос про АЧХ", student=1)
    q3 = api.ask(lid, "Третий вопрос про ФЧХ", student=2)
    q4 = api.ask(lid, "Четвёртый вопрос", student=3)

    def vote(qid: int, student: int) -> dict:
        r = client.post(f"/api/questions/{qid}/vote", headers=api.student(student))
        assert r.status_code == 200, r.text
        return r.json()

    for s in (4, 5, 6):
        vote(q3["id"], s)
    vote(q2["id"], 4)
    assert vote(q4["id"], 5) == {"question_id": q4["id"], "voted": True, "votes": 1}
    assert vote(q4["id"], 5) == {"question_id": q4["id"], "voted": False, "votes": 0}

    own = client.post(f"/api/questions/{q1['id']}/vote", headers=api.student(0))
    assert own.status_code == 409

    panel = client.get(f"/api/teacher/lectures/{lid}", headers=api.teacher()).json()
    # 3 голоса, 1 голос, затем при равенстве — кто раньше спросил
    assert [q["id"] for q in panel["top"]] == [q3["id"], q2["id"], q1["id"]]
    assert all("author" not in q for q in panel["top"])

    state = client.get(f"/api/lectures/{lid}/state", headers=api.student(4)).json()
    voted = {q["id"] for q in state["questions"] if q["voted"]}
    assert voted == {q3["id"], q2["id"]}
    assert not any(q["mine"] for q in state["questions"])

    # «Отвечено» поднимает следующий вопрос
    assert client.post(f"/api/teacher/questions/{q3['id']}/answered", headers=api.teacher()).status_code == 204
    panel = client.get(f"/api/teacher/lectures/{lid}", headers=api.teacher()).json()
    assert [q["id"] for q in panel["top"]] == [q2["id"], q1["id"], q4["id"]]
    assert panel["counts"] == {"open": 3, "answered": 1, "hidden": 0}
    # За отвеченный голосовать нельзя
    assert client.post(f"/api/questions/{q3['id']}/vote", headers=api.student(7)).status_code == 409
    assert client.post("/api/questions/9999/vote", headers=api.student(7)).status_code == 404


def test_abuse_reveals_author_blocks_and_logs(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    q = api.ask(lid, "Препод, вы скучный", student=5)

    other_teacher = client.post(f"/api/teacher/questions/{q['id']}/abuse", headers=api.teacher(1))
    assert other_teacher.status_code == 403

    r = client.post(f"/api/teacher/questions/{q['id']}/abuse", headers=api.teacher())
    assert r.status_code == 200
    assert r.json() == {
        "question_id": q["id"],
        "author": {"full_name": api.students[5]["full_name"], "group_name": api.students[5]["group_name"]},
    }

    # Вопрос скрыт у всех, автор заблокирован до конца лекции
    state = client.get(f"/api/lectures/{lid}/state", headers=api.student(5)).json()
    assert state["blocked"] is True
    assert state["questions"] == []
    blocked = client.post(f"/api/lectures/{lid}/questions", json={"text": "Новый вопрос"}, headers=api.student(5))
    assert blocked.status_code == 403
    assert client.get(f"/api/teacher/lectures/{lid}/questions", headers=api.teacher()).json() == []

    # Повторно раскрыть уже скрытый вопрос нельзя
    assert client.post(f"/api/teacher/questions/{q['id']}/abuse", headers=api.teacher()).status_code == 409
    report = client.get(f"/api/teacher/lectures/{lid}/report", headers=api.teacher()).json()
    assert report["hidden_count"] == 1
    assert report["disclosures"] == 1


def test_disclosure_journal(client: TestClient, api: Api) -> None:
    from sqlalchemy import func, select

    from otklik.models import Disclosure

    lecture = api.lecture()
    q = api.ask(lecture["id"], "Оскорбительный, но приличный текст", student=2)
    client.post(f"/api/teacher/questions/{q['id']}/abuse", headers=api.teacher())

    async def count() -> int:
        async with client.app.state.db.sessions() as s:
            return int(await s.scalar(select(func.count()).select_from(Disclosure)) or 0)

    assert client.portal.call(count) == 1  # type: ignore[union-attr]


def test_settings_and_finish(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    t = api.teacher()

    assert (
        client.patch(f"/api/teacher/lectures/{lid}/settings", json={"questions_enabled": False}, headers=t).status_code
        == 204
    )
    off = client.post(f"/api/lectures/{lid}/questions", json={"text": "Можно вопрос?"}, headers=api.student())
    assert off.status_code == 403
    client.patch(f"/api/teacher/lectures/{lid}/settings", json={"questions_enabled": True}, headers=t)

    topic = client.post(f"/api/teacher/lectures/{lid}/topics", json={"title": "АЧХ"}, headers=t)
    assert topic.status_code == 201
    assert topic.json()["title"] == "АЧХ"

    assert client.post(f"/api/teacher/lectures/{lid}/finish", headers=t).status_code == 204
    assert client.post(f"/api/teacher/lectures/{lid}/finish", headers=t).status_code == 204  # идемпотентно
    assert client.post(f"/api/lectures/{lid}/signals", headers=api.student()).status_code == 409
    assert client.post(f"/api/teacher/lectures/{lid}/topics", json={"title": "x"}, headers=t).status_code == 409
    finished = client.get(f"/api/lectures/by-code/{lecture['code']}").json()
    assert finished["status"] == "finished"
    assert finished["ended_at"] is not None


def test_screen_shows_top_only_when_enabled(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    api.ask(lid, "Вопрос для экрана")

    # По умолчанию вопросы видны на проекторе, преподаватель может их скрыть
    screen = client.get(f"/api/screen/{lecture['code']}").json()
    assert [q["text"] for q in screen["top"]] == ["Вопрос для экрана"]
    assert screen["join_url"].endswith(lecture["code"])

    client.patch(f"/api/teacher/lectures/{lid}/settings", json={"show_top_on_screen": False}, headers=api.teacher())
    screen = client.get(f"/api/screen/{lecture['code']}").json()
    assert screen["top"] == []


def test_report_and_course(client: TestClient, api: Api) -> None:
    t = api.teacher()
    first = api.lecture(title="Лекция 1")
    second = api.lecture(title="Лекция 2")
    lid = second["id"]

    client.post(f"/api/teacher/lectures/{lid}/topics", json={"title": "Введение"}, headers=t)
    client.post(f"/api/lectures/{lid}/signals", headers=api.student(0))
    q = api.ask(lid, "Что такое добротность?", student=1)
    client.post(f"/api/teacher/lectures/{lid}/topics", json={"title": "Резонанс"}, headers=t)
    client.post(f"/api/lectures/{lid}/signals", headers=api.student(1))
    client.post(f"/api/lectures/{lid}/signals", headers=api.student(2))
    client.post(f"/api/questions/{q['id']}/vote", headers=api.student(3))
    api.ask(lid, "Отвеченный вопрос", student=4)
    answered_id = client.get(f"/api/teacher/lectures/{lid}/questions", headers=t).json()[-1]["id"]
    client.post(f"/api/teacher/questions/{answered_id}/answered", headers=t)
    client.post(f"/api/teacher/lectures/{lid}/finish", headers=t)

    report = client.get(f"/api/teacher/lectures/{lid}/report", headers=t).json()
    assert report["signals_total"] == 3
    assert report["participants"] == 5
    assert [x["title"] for x in report["topics"]] == ["Введение", "Резонанс"]
    assert [x["students"] for x in report["topics"]] == [1, 2]
    assert report["peaks"][0]["count"] == 3
    assert report["peaks"][0]["topic"] == "Резонанс"
    assert [x["text"] for x in report["unanswered"]] == ["Что такое добротность?"]
    assert [x["text"] for x in report["answered"]] == ["Отвеченный вопрос"]
    assert report["duration_min"] >= 1

    course = client.get("/api/teacher/courses", params={"discipline": "Теория цепей"}, headers=t).json()
    assert [row["lecture_id"] for row in course["lectures"]] == [first["id"], lid]
    row = course["lectures"][1]
    assert row["students_confused"] == 3
    assert row["hardest_topic"] == "Резонанс"
    assert row["unanswered"] == 1
    assert course["lectures"][0]["hardest_topic"] is None


def test_cooldown_expires(client: TestClient, api: Api) -> None:
    from sqlalchemy import update

    from otklik.models import Signal

    lecture = api.lecture()
    url = f"/api/lectures/{lecture['id']}/signals"
    client.post(url, headers=api.student())

    async def age_signals() -> None:
        async with client.app.state.db.sessions() as s:
            await s.execute(update(Signal).values(created_at=utcnow() - timedelta(minutes=5)))
            await s.commit()

    client.portal.call(age_signals)  # type: ignore[union-attr]
    assert client.post(url, headers=api.student()).status_code == 201
    state = client.get(f"/api/lectures/{lecture['id']}/state", headers=api.student()).json()
    assert state["signal_wait_s"] > 0


def test_student_must_join_by_code(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    outsider = api.student(9, join=False)
    for method, url, body in [
        ("get", f"/api/lectures/{lid}/state", None),
        ("post", f"/api/lectures/{lid}/signals", None),
        ("post", f"/api/lectures/{lid}/questions", {"text": "Можно вопрос?"}),
    ]:
        r = client.request(method.upper(), url, json=body, headers=outsider)
        assert r.status_code == 403, url
        assert "подключитесь" in r.json()["detail"]

    q = api.ask(lid, "Вопрос участника")
    assert client.post(f"/api/questions/{q['id']}/vote", headers=outsider).status_code == 403

    joined = client.post("/api/lectures/join", json={"code": lecture["code"].lower()}, headers=outsider)
    assert joined.status_code == 200
    assert joined.json()["id"] == lid
    # Повторное подключение безопасно
    assert client.post("/api/lectures/join", json={"code": lecture["code"]}, headers=outsider).status_code == 200
    assert client.get(f"/api/lectures/{lid}/state", headers=outsider).status_code == 200
    assert client.post("/api/lectures/join", json={"code": "NOPE00"}, headers=outsider).status_code == 404


def test_abuse_only_while_live_and_open(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    t = api.teacher()
    answered = api.ask(lid, "Уже отвеченный вопрос", student=1)
    later = api.ask(lid, "Вопрос после пары", student=2)
    client.post(f"/api/teacher/questions/{answered['id']}/answered", headers=t)
    assert client.post(f"/api/teacher/questions/{answered['id']}/abuse", headers=t).status_code == 409
    client.post(f"/api/teacher/lectures/{lid}/finish", headers=t)
    r = client.post(f"/api/teacher/questions/{later['id']}/abuse", headers=t)
    assert r.status_code == 409
    assert "завершена" in r.json()["detail"]


def test_invisible_characters_are_stripped(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    url = f"/api/lectures/{lecture['id']}/questions"
    bad = client.post(url, json={"text": "ты су\u200bка"}, headers=api.student(0))
    assert bad.status_code == 422
    empty = client.post(url, json={"text": "\u200b\u200b\u200b\u202e"}, headers=api.student(1))
    assert empty.status_code == 422
    ok = client.post(url, json={"text": "Что\u200b такое АЧХ?"}, headers=api.student(2))
    assert ok.status_code == 201
    assert ok.json()["text"] == "Что такое АЧХ?"


def test_parallel_requests_respect_cooldown(client: TestClient, api: Api) -> None:
    import asyncio

    import httpx

    lecture = api.lecture()
    headers = api.student()
    transport = httpx.ASGITransport(app=client.app)

    async def burst() -> list[int]:
        async with httpx.AsyncClient(transport=transport, base_url="http://t") as http:
            signals = [http.post(f"/api/lectures/{lecture['id']}/signals", headers=headers) for _ in range(10)]
            questions = [
                http.post(
                    f"/api/lectures/{lecture['id']}/questions", json={"text": f"Вопрос номер {i}"}, headers=headers
                )
                for i in range(10)
            ]
            responses = await asyncio.gather(*signals, *questions)
            return [r.status_code for r in responses]

    codes = client.portal.call(burst)  # type: ignore[union-attr]
    assert codes[:10].count(201) == 1
    assert codes[10:].count(201) == 1


def test_weak_secret_is_rejected(tmp_path) -> None:
    import pytest

    from tests.conftest import make_settings

    for weak in ("change-me", "short", "change-me-please-change-me-please-123"):
        with pytest.raises(ValueError, match="OTKLIK_SECRET_KEY"):
            make_settings(tmp_path, secret_key=weak)


def test_presentation_login_is_off_by_default(monkeypatch) -> None:
    from otklik.config import Settings

    for key in (
        "OTKLIK_PRESENTATION_LOGIN",
        "OTKLIK_SEED_SAMPLE_DATA",
        "OTKLIK_DEMO_LOGIN",
        "OTKLIK_SEED_DEMO_DATA",
    ):
        monkeypatch.delenv(key, raising=False)
    settings = Settings(_env_file=None)  # type: ignore[call-arg]
    assert settings.presentation_login is False
    assert settings.seed_sample_data is False


def test_token_without_exp_is_rejected(settings) -> None:
    import jwt

    from otklik.security import read_token

    token = jwt.encode({"sub": "1"}, settings.secret_key, algorithm="HS256")
    assert read_token(token, settings) is None


def test_join_own_group_lecture_without_code(client: TestClient, api: Api) -> None:
    own = api.lecture(groups=["ГР-01-25"])
    other = api.lecture(title="Чужая", groups=["ГР-02-25"])
    ungrouped = api.lecture(title="Без групп", groups=[])
    student = api.student(0, join=False)  # группа ГР-01-25

    mine = client.get("/api/lectures/mine", headers=student).json()
    assert [x["id"] for x in mine] == [own["id"]]

    assert client.post(f"/api/lectures/{own['id']}/join", headers=student).status_code == 200
    assert client.get(f"/api/lectures/{own['id']}/state", headers=student).status_code == 200
    for lec in (other, ungrouped):
        r = client.post(f"/api/lectures/{lec['id']}/join", headers=student)
        assert r.status_code == 403
        assert "по коду" in r.json()["detail"]

    client.post(f"/api/teacher/lectures/{own['id']}/finish", headers=api.teacher())
    assert client.get("/api/lectures/mine", headers=student).json() == []

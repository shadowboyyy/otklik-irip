from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from tests.conftest import Api


def _token(headers: dict[str, str]) -> str:
    return headers["Authorization"].removeprefix("Bearer ")


def _until(ws, kind: str, predicate=lambda _: True, limit: int = 50) -> dict:
    for _ in range(limit):
        msg = ws.receive_json()
        if msg.get("type") == kind and predicate(msg["data"]):
            return msg["data"]
    msg = f"Не дождались сообщения {kind}"
    raise AssertionError(msg)


def test_teacher_and_student_get_live_updates(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    with client.websocket_connect(f"/ws/lectures/{lid}") as teacher_ws:
        teacher_ws.send_json({"channel": "teacher", "token": _token(api.teacher())})
        first = _until(teacher_ws, "teacher")
        assert first["online"] == 0
        assert first["lecture"]["code"] == lecture["code"]

        with client.websocket_connect(f"/ws/lectures/{lid}") as student_ws:
            student_ws.send_json({"channel": "student", "token": _token(api.student())})
            student_first = _until(student_ws, "student")
            assert student_first["questions"] == []

            _until(teacher_ws, "teacher", lambda d: d["online"] == 1)

            api.ask(lid, "Вопрос через сокет", student=1)
            data = _until(student_ws, "student", lambda d: len(d["questions"]) == 1)
            assert data["questions"][0]["text"] == "Вопрос через сокет"
            assert "author" not in data["questions"][0]
            top = _until(teacher_ws, "teacher", lambda d: len(d["top"]) == 1)
            assert top["counts"]["open"] == 1

            student_ws.send_json({"type": "ping"})
            assert _wait_pong(student_ws)

        _until(teacher_ws, "teacher", lambda d: d["online"] == 0)

    panel = client.get(f"/api/teacher/lectures/{lid}", headers=api.teacher()).json()
    assert panel["lecture"]["id"] == lid


def _wait_pong(ws) -> bool:
    return any(ws.receive_json().get("type") == "pong" for _ in range(50))


def test_screen_channel(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    with client.websocket_connect(f"/ws/lectures/{lecture['id']}") as ws:
        ws.send_json({"channel": "screen", "code": lecture["code"].lower()})
        data = _until(ws, "screen")
        assert data["top"] == []
        assert data["join_url"].endswith(lecture["code"])


@pytest.mark.parametrize(
    "hello",
    [
        {"channel": "teacher", "token": "garbage"},
        {"channel": "screen", "code": "WRONG1"},
        {"channel": "unknown"},
        "not-a-dict",
    ],
)
def test_bad_hello_is_rejected(client: TestClient, api: Api, hello: object) -> None:
    lecture = api.lecture()
    with client.websocket_connect(f"/ws/lectures/{lecture['id']}") as ws:
        ws.send_json(hello)
        with pytest.raises(WebSocketDisconnect):
            ws.receive_json()


def test_student_cannot_listen_teacher_channel(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    with client.websocket_connect(f"/ws/lectures/{lecture['id']}") as ws:
        ws.send_json({"channel": "teacher", "token": _token(api.student())})
        with pytest.raises(WebSocketDisconnect):
            ws.receive_json()


def test_other_teacher_cannot_listen(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    with client.websocket_connect(f"/ws/lectures/{lecture['id']}") as ws:
        ws.send_json({"channel": "teacher", "token": _token(api.teacher(1))})
        with pytest.raises(WebSocketDisconnect):
            ws.receive_json()


def test_unknown_lecture(client: TestClient, api: Api) -> None:
    with client.websocket_connect("/ws/lectures/9999") as ws:
        ws.send_json({"channel": "student", "token": _token(api.student())})
        with pytest.raises(WebSocketDisconnect):
            ws.receive_json()


def test_peak_online_is_remembered(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    lid = lecture["id"]
    with (
        client.websocket_connect(f"/ws/lectures/{lid}") as a,
        client.websocket_connect(f"/ws/lectures/{lid}") as b,
    ):
        a.send_json({"channel": "student", "token": _token(api.student(0))})
        _until(a, "student")
        b.send_json({"channel": "student", "token": _token(api.student(1))})
        _until(b, "student")
    report = client.get(f"/api/teacher/lectures/{lid}/report", headers=api.teacher()).json()
    assert report["peak_online"] == 2


def test_student_not_joined_cannot_listen(client: TestClient, api: Api) -> None:
    lecture = api.lecture()
    with client.websocket_connect(f"/ws/lectures/{lecture['id']}") as ws:
        ws.send_json({"channel": "student", "token": _token(api.student(12, join=False))})
        with pytest.raises(WebSocketDisconnect):
            ws.receive_json()


def test_screen_limit(client: TestClient, api: Api) -> None:
    from contextlib import ExitStack

    from otklik.realtime import MAX_SCREENS_PER_ROOM

    lecture = api.lecture()
    with ExitStack() as stack:
        for _ in range(MAX_SCREENS_PER_ROOM):
            ws = stack.enter_context(client.websocket_connect(f"/ws/lectures/{lecture['id']}"))
            ws.send_json({"channel": "screen", "code": lecture["code"]})
            _until(ws, "screen")
        extra = stack.enter_context(client.websocket_connect(f"/ws/lectures/{lecture['id']}"))
        extra.send_json({"channel": "screen", "code": lecture["code"]})
        with pytest.raises(WebSocketDisconnect):
            extra.receive_json()

from fastapi.testclient import TestClient

from tests.conftest import Api


def test_written_answer_and_course_access(api: Api, client: TestClient) -> None:
    lid = api.lecture()["id"]
    student = api.student()
    teacher = api.teacher()
    outsider = api.student(1, join=False)
    question = api.ask(lid, "Почему возникает резонанс?")
    url = f"/api/teacher/questions/{question['id']}/answer"
    faq = f"/api/lectures/{lid}/faq"
    body = {"text": "  Разбор на примере маятника  ", "faq_title": "Что такое резонанс?"}
    assert client.post(url, json=body, headers=teacher).status_code == 409
    assert client.get("/api/lectures/history", headers=student).json() == []
    client.post(f"/api/teacher/lectures/{lid}/finish", headers=teacher)
    assert client.post(url, json=body, headers=api.teacher(1)).status_code == 403
    assert client.post(url, json=body, headers=student).status_code == 403
    for invalid in [{"text": "  "}, {"text": "а" * 3001}, {"text": "Ответ", "faq_title": "  "}]:
        assert client.post(url, json=invalid, headers=teacher).status_code == 422
    assert client.post(url, json=body, headers=teacher).status_code == 204
    assert client.get(faq, headers=outsider).status_code == 403
    assert client.get(faq, headers=api.teacher(1)).status_code == 403
    assert client.get("/api/lectures/history", headers=outsider).json() == []
    assert client.get("/api/lectures/history", headers=student).json()[0]["id"] == lid
    state = client.get(f"/api/lectures/{lid}/state", headers=student).json()
    assert state["questions"][0]["answer"] == body["text"].strip()
    report = client.get(f"/api/teacher/lectures/{lid}/report", headers=teacher).json()
    assert report["answered_by_end"] == 0
    assert not report["unanswered"]
    assert report["answered"][0]["answer"] == body["text"].strip()
    expected = [{"title": body["faq_title"], "answer": body["text"].strip()}]
    assert client.get(faq, headers=teacher).json() == expected
    for lecture, items in [
        (api.lecture(), expected),
        (api.lecture(discipline="Оптика"), []),
        (api.lecture(api.teacher(1)), []),
    ]:
        path = f"/api/lectures/{lecture['id']}/faq"
        assert client.post("/api/lectures/join", headers=outsider, json={"code": lecture["code"]}).status_code == 200
        assert client.get(path, headers=outsider).json() == items
    assert client.post(url, json={"text": "Исправленный ответ"}, headers=teacher).status_code == 204
    assert client.get(faq, headers=student).json() == []
    assert (
        client.get(f"/api/lectures/{lid}/state", headers=student).json()["questions"][0]["answer"]
        == "Исправленный ответ"
    )


def test_helpful_is_personal_and_separate_from_votes(api: Api, client: TestClient) -> None:
    lid = api.lecture()["id"]
    qid = api.ask(lid, "Что означает эта формула?")["id"]
    student = api.student()
    other = api.student(1)
    url = f"/api/questions/{qid}/helpful"
    body = {"helpful": True}
    assert client.post(url, json=body, headers=student).status_code == 409
    client.post(f"/api/teacher/questions/{qid}/answered", headers=api.teacher())
    assert client.post(url, json=body, headers=api.student(2, join=False)).status_code == 403
    assert client.post(url, json=body, headers=api.teacher()).status_code == 403
    assert client.post(url, json=body, headers=student).json() == 1
    assert client.post(url, json=body, headers=student).json() == 1
    state = f"/api/lectures/{lid}/state"
    assert client.get(state, headers=other).json()["questions"][0]["helpful"] is False
    client.post(f"/api/teacher/lectures/{lid}/finish", headers=api.teacher())
    assert client.get(f"/api/teacher/lectures/{lid}/report", headers=api.teacher()).json()["answered_by_end"] == 1
    assert client.post(url, json=body, headers=other).json() == 2
    q = client.get(state, headers=student).json()["questions"][0]
    assert q["helpful"]
    assert q["helpful_count"] == 2
    assert q["votes"] == 0
    assert client.post(url, json={"helpful": False}, headers=student).json() == 1


def test_hidden_question_cannot_be_published(api: Api, client: TestClient) -> None:
    lid = api.lecture()["id"]
    qid = api.ask(lid, "Скрытый вопрос")["id"]
    teacher = api.teacher()
    client.post(f"/api/teacher/questions/{qid}/abuse", headers=teacher)
    client.post(f"/api/teacher/lectures/{lid}/finish", headers=teacher)
    result = client.post(f"/api/teacher/questions/{qid}/answer", headers=teacher, json={"text": "Ответ"})
    assert result.status_code == 409

from fastapi.testclient import TestClient

from tests.conftest import Api


def test_pulse_is_local_only(client_factory) -> None:
    with client_factory(presentation_login=False) as c:
        assert c.get("/api/pulse/journal").status_code == 404
        assert c.post("/api/pulse/start/1").status_code == 404


def test_stream_has_one_owner_and_shared_questions(api: Api, client: TestClient) -> None:
    owner = api.teacher()
    second = api.teacher(1)
    first_group = api.student(0)
    second_group = api.student(15)
    start = "/api/pulse/start/1"
    journal = "/api/pulse/journal"
    assert client.get(journal).status_code == 401
    assert client.post(start, headers=first_group).status_code == 403
    assert client.post(start, headers=second).status_code == 403
    assert client.post("/api/pulse/start/3", headers=owner).status_code == 403
    lecture = client.post(start, headers=owner).json()
    assert len(lecture["groups"]) == 6
    lid = lecture["id"]
    assert client.post(start, headers=owner).json()["id"] == lid
    assert len(client.get("/api/teacher/lectures", headers=owner).json()) == 1
    assert client.get(journal, headers=second).json()["discussions"] == []
    for student in [first_group, second_group]:
        assert client.post(f"/api/lectures/{lid}/join", headers=student).status_code == 200
    q = client.post(f"/api/lectures/{lid}/questions", headers=first_group, json={"text": "Как устроен индекс?"}).json()
    assert client.post(f"/api/questions/{q['id']}/vote", headers=second_group).json()["votes"] == 1
    mine = client.get(journal, headers=first_group).json()["discussions"][0]
    other = client.get(journal, headers=second_group).json()["discussions"][0]
    assert mine["mine"] == 1
    assert other["mine"] == 0
    assert mine["total"] == other["total"] == 1
    assert client.post(f"/api/teacher/lectures/{lid}/finish", headers=second).status_code == 403
    assert client.post(f"/api/teacher/lectures/{lid}/finish", headers=owner).status_code == 204
    assert client.post(start, headers=owner).json()["status"] == "finished"
    client.post(f"/api/teacher/questions/{q['id']}/answer", headers=owner, json={"text": "По ключу"})
    assert client.get(journal, headers=first_group).json()["discussions"][0]["mine_answered"] == 1
    assert client.get(journal, headers=second_group).json()["discussions"][0]["mine_answered"] == 0

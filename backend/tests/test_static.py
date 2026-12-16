from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from otklik.app import create_app
from tests.conftest import make_settings


@pytest.fixture
def site(tmp_path: Path) -> Path:
    root = tmp_path / "dist"
    (root / "assets").mkdir(parents=True)
    (root / "index.html").write_text("<!doctype html><title>Отклик</title>", encoding="utf-8")
    (root / "assets" / "app.js").write_text("console.log(1)")
    (root / "favicon.svg").write_text("<svg/>")
    (tmp_path / "secret.txt").write_text("nope")
    return root


def test_frontend_is_served(tmp_path: Path, site: Path) -> None:
    settings = make_settings(tmp_path, static_dir=str(site))
    with TestClient(create_app(settings)) as c:
        page = c.get("/teacher/lectures/1")
        assert page.status_code == 200
        assert "Отклик" in page.text
        assert page.headers["X-Frame-Options"] == "DENY"
        assert "default-src 'self'" in page.headers["Content-Security-Policy"]
        assert c.get("/").status_code == 200
        assert c.get("/assets/app.js").text == "console.log(1)"
        assert c.get("/favicon.svg").text == "<svg/>"
        # Выйти за пределы папки сборки нельзя
        assert "nope" not in c.get("/../secret.txt").text
        assert "nope" not in c.get("/%2e%2e/secret.txt").text
        # API не подменяется страницей
        assert c.get("/api/health").json() == {"status": "ok"}
        assert c.get("/api/nope").status_code == 404


def test_missing_build_fails_fast(tmp_path: Path) -> None:
    settings = make_settings(tmp_path, static_dir=str(tmp_path / "empty"))
    with pytest.raises(RuntimeError, match=r"index\.html"):
        create_app(settings)

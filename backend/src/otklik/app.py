"""Сборка приложения FastAPI."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path
from typing import TYPE_CHECKING

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from otklik import api, pulse, ws
from otklik.config import Settings, get_settings
from otklik.db import Database
from otklik.realtime import Hub
from otklik.seed import seed_sample_users
from otklik.services import ServiceError

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator, Awaitable, Callable

    from starlette.responses import Response

# Заголовки безопасности для режима «всё в одном контейнере» (без nginx перед приложением).
SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy": (
        "default-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data:; "
        "style-src 'self' 'unsafe-inline'; font-src 'self'; frame-ancestors 'none'; "
        "base-uri 'self'; form-action 'self'"
    ),
}


def create_app(settings: Settings | None = None) -> FastAPI:
    """Создаёт приложение. В тестах можно передать свои настройки."""
    settings = settings or get_settings()
    db = Database(settings.database_url)
    hub = Hub(db, settings)
    if settings.presentation_login:
        logging.getLogger(__name__).warning(
            "Включён вход без пароля для стенда (OTKLIK_PRESENTATION_LOGIN=true): любой может войти преподавателем. "
            "Используйте вымышленные данные.",
        )

    @asynccontextmanager
    async def lifespan(_: FastAPI) -> AsyncGenerator[None]:
        await db.create_all()
        if settings.seed_sample_data:
            async with db.sessions() as session:
                await seed_sample_users(session)
        hub.start()
        yield
        await hub.stop()
        await db.dispose()

    app = FastAPI(
        title="Отклик — обратная связь на лекции",
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
    )
    app.state.settings = settings
    app.state.db = db
    app.state.hub = hub

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "PATCH"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.exception_handler(ServiceError)
    async def service_error(_: Request, exc: ServiceError) -> JSONResponse:
        headers = {"Retry-After": str(exc.retry_after)} if exc.retry_after else None
        body: dict[str, object] = {"detail": exc.message}
        if exc.retry_after:
            body["retry_after"] = exc.retry_after
        return JSONResponse(status_code=exc.status, content=body, headers=headers)

    @app.get("/api/health", tags=["Служебное"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    if settings.presentation_login and settings.seed_sample_data:
        app.include_router(pulse.router)

    for router in (api.auth, api.teacher, api.student, api.screen, ws.router):
        app.include_router(router)

    if settings.static_dir:
        _serve_frontend(app, Path(settings.static_dir))
    return app


def _serve_frontend(app: FastAPI, root: Path) -> None:
    """Отдаёт собранный интерфейс из того же процесса: один контейнер, одна ссылка."""
    index = root / "index.html"
    if not index.is_file():
        msg = f"В {root} нет index.html: сначала соберите frontend (npm run build)"
        raise RuntimeError(msg)
    root = root.resolve()
    if (root / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=root / "assets"), name="assets")

    @app.middleware("http")
    async def security_headers(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
        response = await call_next(request)
        for name, value in SECURITY_HEADERS.items():
            response.headers.setdefault(name, value)
        return response

    @app.get("/{path:path}", include_in_schema=False)
    async def spa(path: str) -> Response:
        if path.startswith(("api/", "ws/")):
            return JSONResponse({"detail": "Not Found"}, status_code=404)
        candidate = (root / path).resolve()
        # Файлы из корня сборки (favicon.svg) отдаём как есть, всё остальное — маршруты React.
        if path and candidate.is_file() and candidate.is_relative_to(root):
            return FileResponse(candidate)
        return FileResponse(index, headers={"Cache-Control": "no-cache"})

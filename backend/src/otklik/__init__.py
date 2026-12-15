"""Отклик — сервис обратной связи на лекции по QR-коду."""


def main() -> None:
    """Запуск сервера: `uv run otklik`."""
    import os  # noqa: PLC0415

    import uvicorn  # noqa: PLC0415

    uvicorn.run(
        "otklik.app:create_app",
        factory=True,
        host=os.environ.get("OTKLIK_HOST", "127.0.0.1"),
        port=int(os.environ.get("OTKLIK_PORT", "8000")),
        proxy_headers=True,
        ws_max_size=16 * 1024,
    )

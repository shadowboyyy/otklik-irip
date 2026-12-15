"""Настройки приложения из переменных окружения (префикс OTKLIK_)."""

from __future__ import annotations

import secrets
from functools import lru_cache

from pydantic import AliasChoices, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Все настройки сервиса. Значения по умолчанию подходят для локальной разработки."""

    model_config = SettingsConfigDict(env_prefix="OTKLIK_", env_file=".env", extra="ignore", populate_by_name=True)

    database_url: str = "sqlite+aiosqlite:///./otklik.db"
    # Если ключ не задан, он генерируется при запуске: токены живут до перезапуска.
    secret_key: str = Field(default_factory=lambda: secrets.token_urlsafe(32))
    token_ttl_hours: int = 12

    # Вход без пароля разрешён только на отдельном стенде с вымышленными данными.
    presentation_login: bool = Field(
        default=False,
        validation_alias=AliasChoices("OTKLIK_PRESENTATION_LOGIN", "OTKLIK_DEMO_LOGIN"),
    )
    seed_sample_data: bool = Field(
        default=False,
        validation_alias=AliasChoices("OTKLIK_SEED_SAMPLE_DATA", "OTKLIK_SEED_DEMO_DATA"),
    )

    # Адрес фронтенда: из него строится ссылка в QR-коде (интерфейс сам подставляет свой адрес).
    public_base_url: str = "http://localhost:5173"
    # Папка с собранным интерфейсом. Если задана, backend отдаёт и интерфейс (режим одного контейнера).
    static_dir: str | None = None
    cors_origins: list[str] = ["http://localhost:5173"]

    signal_cooldown_s: int = 30
    question_cooldown_s: int = 120
    question_min_len: int = 3
    question_max_len: int = 200
    confusion_window_s: int = 120
    top_size: int = 3

    push_interval_s: float = 0.5
    heartbeat_interval_s: float = 5.0

    @field_validator("secret_key")
    @classmethod
    def _strong_secret(cls, value: str) -> str:
        if len(value) < 32 or value.lower().startswith("change-me"):  # noqa: PLR2004
            msg = "OTKLIK_SECRET_KEY должен быть случайной строкой не короче 32 символов"
            raise ValueError(msg)
        return value


@lru_cache
def get_settings() -> Settings:
    """Возвращает единый экземпляр настроек."""
    return Settings()

# Отклик — backend

FastAPI + SQLAlchemy (async) + WebSocket. Запуск: `uv run otklik` (http://127.0.0.1:8000, документация `/api/docs`).
Настройки — переменные окружения с префиксом `OTKLIK_`, см. `src/otklik/config.py` и `../.env.example`.

```bash
uv run pytest                 # тесты с покрытием
uv run ruff check . && uv run ty check src/
uv run python -m otklik.simulate --code КОД --students 25   # симулятор аудитории
```

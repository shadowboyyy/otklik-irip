# Всё в одном контейнере: собранный интерфейс + API + WebSocket. Используется Amvera.
# Локально: docker build -t otklik . && docker run -p 8080:80 -e OTKLIK_SECRET_KEY=... otklik

FROM node:24-alpine AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim-bookworm AS backend
RUN pip install --no-cache-dir uv==0.13.9
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
COPY backend/pyproject.toml backend/uv.lock backend/README.md ./
RUN uv sync --frozen --no-dev --no-install-project
COPY backend/src ./src
RUN uv sync --frozen --no-dev

FROM python:3.12-slim-bookworm
WORKDIR /app
COPY --from=backend /app /app
COPY --from=frontend /frontend/dist /app/static

ARG GIT_COMMIT
LABEL org.opencontainers.image.revision="${GIT_COMMIT}"
RUN if [ -n "$GIT_COMMIT" ]; then \
      printf '%s' "$GIT_COMMIT" | grep -Eq '^[0-9a-f]{40}$' || exit 1; \
      printf '{"commit":"%s"}\n' "$GIT_COMMIT" > /app/static/version.json; \
    fi
# База — в постоянном хранилище /data, оно переживает пересборки.
# Папку /data подключает хостинг, поэтому процесс запускается от root:
# права на неё заранее неизвестны.
ENV PATH="/app/.venv/bin:$PATH" \
    OTKLIK_HOST=0.0.0.0 \
    OTKLIK_PORT=80 \
    OTKLIK_STATIC_DIR=/app/static \
    OTKLIK_DATABASE_URL=sqlite+aiosqlite:////data/otklik.db
RUN mkdir -p /data
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:80/api/health')"
CMD ["otklik"]

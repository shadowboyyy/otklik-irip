"""Симулятор аудитории для прогона защиты и нагрузочной проверки.

Запуск (сервер должен работать с OTKLIK_PRESENTATION_LOGIN=true):
    uv run python -m otklik.simulate --code K7M2QX --students 25 --seconds 90

Симулятор подключает профили студентов: они к лекции по WebSocket, жмут «Непонятно» волнами,
задают вопросы из списка и голосуют за чужие.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import random

import httpx
import websockets

SIGNAL_SHARE = 0.35  # доля действий «Непонятно»
ASK_SHARE = 0.5  # до этой границы — вопрос

QUESTIONS = (
    "Почему на частоте среза сигнал не пропадает совсем?",
    "Откуда берётся формула частоты среза?",
    "Чем ФНЧ отличается от ФВЧ на графике АЧХ?",
    "Можно ещё раз про логарифмический масштаб?",
    "Зачем нужен второй порядок фильтра?",
    "Что такое добротность простыми словами?",
    "Как связаны АЧХ и ФЧХ?",
    "Будет ли это на экзамене?",
)


async def _student(
    base: str,
    code: str,
    lecture_id: int,
    user_id: int,
    seconds: float,
    question: str | None,
    rng: random.Random,
) -> None:
    async with httpx.AsyncClient(base_url=base, timeout=10) as http:
        token = (await http.post("/api/auth/presentation-login", json={"user_id": user_id})).json()["token"]
        headers = {"Authorization": f"Bearer {token}"}
        await http.post("/api/lectures/join", json={"code": code}, headers=headers)
        ws_url = base.replace("http", "ws", 1) + f"/ws/lectures/{lecture_id}"
        async with websockets.connect(ws_url) as ws:
            await ws.send(json.dumps({"channel": "student", "token": token}))
            loop = asyncio.get_running_loop()
            end = loop.time() + seconds
            asked = False
            while loop.time() < end:
                await asyncio.sleep(rng.uniform(2, 8))
                roll = rng.random()
                if roll < SIGNAL_SHARE:
                    await http.post(f"/api/lectures/{lecture_id}/signals", headers=headers)
                elif roll < ASK_SHARE and question and not asked:
                    await http.post(f"/api/lectures/{lecture_id}/questions", json={"text": question}, headers=headers)
                    asked = True
                else:
                    state = (await http.get(f"/api/lectures/{lecture_id}/state", headers=headers)).json()
                    options = [q for q in state.get("questions", []) if not q["mine"] and not q["voted"]]
                    if options:
                        # Популярные вопросы набирают голоса быстрее.
                        target = rng.choice(options[: max(1, len(options) // 2 + 1)])
                        await http.post(f"/api/questions/{target['id']}/vote", headers=headers)


async def run(base: str, code: str, students: int, seconds: float, seed: int) -> None:
    rng = random.Random(seed)  # noqa: S311  # не криптография
    async with httpx.AsyncClient(base_url=base, timeout=10) as http:
        lecture = (await http.get(f"/api/lectures/by-code/{code}")).json()
        users = [u for u in (await http.get("/api/auth/presentation-users")).json() if u["role"] == "student"]
    picked = users[:students]
    print(f"Лекция «{lecture['title']}»: подключаю {len(picked)} профилей студентов на {seconds:.0f} с")  # noqa: T201
    tasks = [
        _student(
            base,
            code,
            lecture["id"],
            user["id"],
            seconds,
            QUESTIONS[i] if i < len(QUESTIONS) else None,
            random.Random(rng.random()),  # noqa: S311
        )
        for i, user in enumerate(picked)
    ]
    await asyncio.gather(*tasks)
    print("Готово")  # noqa: T201


def main() -> None:
    parser = argparse.ArgumentParser(description="Симулятор аудитории для «Отклика»")
    parser.add_argument("--base", default="http://127.0.0.1:8000")
    parser.add_argument("--code", required=True, help="код лекции из QR")
    parser.add_argument("--students", type=int, default=20)
    parser.add_argument("--seconds", type=float, default=90)
    parser.add_argument("--seed", type=int, default=7)
    args = parser.parse_args()
    asyncio.run(run(args.base, args.code, args.students, args.seconds, args.seed))


if __name__ == "__main__":
    main()

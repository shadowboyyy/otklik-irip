"""Автоматическая проверка текста вопроса: мат, оскорбления, ссылки.

Фильтр не идеален и не должен быть единственной защитой: последнее слово всегда
за преподавателем (кнопка «Оскорбление»), а на проектор ничего не попадает само.
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass

# Латиница и цифры, которыми маскируют русские буквы.
_LOOKALIKE = str.maketrans(
    {
        "a": "а",
        "b": "б",
        "c": "с",
        "e": "е",
        "ё": "е",
        "h": "н",
        "k": "к",
        "m": "м",
        "o": "о",
        "p": "р",
        "t": "т",
        "u": "и",
        "x": "х",
        "y": "у",
        "0": "о",
        "3": "з",
        "4": "ч",
        "6": "б",
        "@": "а",
        "$": "с",
    },
)

# Корни, которые считаются нарушением в любом месте слова.
_ANYWHERE = (
    "хуй",
    "хуе",
    "хуя",
    "хуи",
    "пизд",
    "пидор",
    "пидар",
    "бляд",
    "мудак",
    "мудил",
    "гандон",
    "залуп",
    "шлюх",
    "долбое",
    "долбоя",
    "уебок",
    "уебищ",
)

# Корни, которые считаются нарушением в начале слова (с приставками).
_PREFIX_ROOTS = ("еба", "ебу", "ебл", "ебн", "ебо", "еби", "ебе", "ебат")
# Корни только в начале слова: «блять», но не «оскорблять».
_START_ROOTS = ("блят", "бляха")
_PREFIXES = ("", "за", "на", "по", "от", "вы", "у", "раз", "до", "съ", "при", "под", "об", "пере", "вз")

# Слова целиком (оскорбления и короткие матерные формы).
_WHOLE_WORDS = frozenset(
    {
        "бля",
        "сука",
        "суки",
        "суке",
        "суку",
        "сукой",
        "сучка",
        "сучара",
        "мразь",
        "мрази",
        "тварь",
        "твари",
        "чмо",
        "дебил",
        "дебила",
        "дебилы",
        "идиот",
        "идиоты",
        "урод",
        "уроды",
        "дегенерат",
        "даун",
        "лох",
        "лохи",
        "говно",
        "дерьмо",
        "нахер",
        "похер",
        "херня",
    },
)

_LINK = re.compile(r"(https?://|www\.|\b[\w-]+\.(ru|com|net|org|рф|io|me|su|xyz)\b|t\.me/)", re.IGNORECASE)
_WORD = re.compile(r"[^\W_]+", re.UNICODE)
_REPEATS = re.compile(r"(.)\1+")


@dataclass(frozen=True)
class Verdict:
    """Результат проверки текста."""

    ok: bool
    reason: str | None = None


def _normalize_word(word: str) -> str:
    word = unicodedata.normalize("NFKC", word).lower().translate(_LOOKALIKE)
    return _REPEATS.sub(r"\1", word)


def _is_bad_word(word: str) -> bool:
    if not word:
        return False
    if word in _WHOLE_WORDS:
        return True
    if any(root in word for root in _ANYWHERE):
        return True
    if word.startswith(_START_ROOTS):
        return True
    return any(word.startswith(prefix + root) for prefix in _PREFIXES for root in _PREFIX_ROOTS)


def _spaced_sequences(tokens: list[str]) -> list[str]:
    """Склеивает слова, написанные по одной букве: «х у й» → «хуй»."""
    result: list[str] = []
    current: list[str] = []
    for token in [*tokens, ""]:
        if len(token) == 1:
            current.append(token)
            continue
        if len(current) >= 3:  # noqa: PLR2004
            result.append("".join(current))
        current = []
    return result


def _strip_separators(text: str) -> list[str]:
    """Убирает разделители внутри слов: «х.у.й», «х-у-й», «х*й»."""
    joined = re.sub(r"(?<=[^\W_])[\.\-_*·]+(?=[^\W_])", "", text)
    return _WORD.findall(joined)


def check_text(text: str) -> Verdict:
    """Проверяет вопрос. Возвращает причину отказа понятным студенту языком."""
    if _LINK.search(text):
        return Verdict(ok=False, reason="Ссылки в вопросах запрещены.")

    raw_tokens = _WORD.findall(text)
    candidates = [_normalize_word(t) for t in raw_tokens]
    candidates += [_normalize_word(t) for t in _strip_separators(text)]
    candidates += _spaced_sequences([_normalize_word(t) for t in raw_tokens])

    if any(_is_bad_word(word) for word in candidates):
        return Verdict(ok=False, reason="Вопрос содержит недопустимые слова. Переформулируйте его.")
    return Verdict(ok=True)

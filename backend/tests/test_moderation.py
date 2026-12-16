import pytest

from otklik.moderation import check_text


@pytest.mark.parametrize(
    "text",
    [
        "Почему на частоте среза сигнал не пропадает совсем?",
        "Можно ещё раз про формулу АЧХ?",
        "Хлебать суп и небеса — это нормальные слова",
        "Употребление термина «сукно» в лекции",
        "Сколько стоит в рублях?",
        "Колебания в контуре затухают?",
        "Ребята, оскорблять никого не надо",
    ],
)
def test_clean_text_passes(text: str) -> None:
    assert check_text(text).ok


@pytest.mark.parametrize(
    "text",
    [
        "ты сука",
        "СУКА",
        "Бляяяя, опять непонятно",
        "какого хуя",
        "пиздец полный",
        "х у й",
        "х.у.й",
        "х-у-й",
        "xyй",
        "препод мудак",
        "заебали эти фильтры",
        "ты дебил",
        "ёбаный стыд",
    ],
)
def test_bad_words_rejected(text: str) -> None:
    verdict = check_text(text)
    assert not verdict.ok
    assert verdict.reason


@pytest.mark.parametrize(
    "text",
    ["смотри https://example.com", "www.site.ru", "заходи на vk.com", "пиши в t.me/channel"],
)
def test_links_rejected(text: str) -> None:
    verdict = check_text(text)
    assert not verdict.ok
    assert verdict.reason == "Ссылки в вопросах запрещены."


@pytest.mark.parametrize("text", ["блять", "блятство", "употреблять слово", "оскорблять"])
def test_start_roots(text: str) -> None:
    expected_ok = text in {"употреблять слово", "оскорблять"}
    assert check_text(text).ok is expected_ok

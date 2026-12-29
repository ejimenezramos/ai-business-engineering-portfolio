import httpx
import pytest
from fastapi.testclient import TestClient

from analyzer.config import Settings
from analyzer.main import create_app
from analyzer.translation.language import foreign_language
from analyzer.translation.providers import DeepL, MyMemory, TranslationFailed
from analyzer.translation.translator import Translator
from tests.test_api import URL, FakeGemini

SPANISH = "Los usuarios deben poder registrar incidencias y consultar su estado."
ENGLISH = "Users must be able to log incidents and check their status."


class FakeProvider:
    def __init__(self, name, answer):
        self.name, self.answer, self.calls = name, answer, []

    def to_english(self, text, source):
        self.calls.append((text, source))
        if isinstance(self.answer, Exception):
            raise self.answer
        return self.answer


@pytest.mark.parametrize(
    ("text", "language"),
    [
        (ENGLISH, None),
        ("CRM integration with Salesforce and OAuth login", None),
        ("Online holiday request app", None),
        ("Do it", None),
        ("12345 !!", None),
        (SPANISH, "es"),
        ("Crear una web de reservas", "es"),
        ("Necesitamos un dashboard con login SSO.\nLos managers quieren ver sus datos.", "es"),
        ("Die Mitarbeiter müssen Urlaub online beantragen können.", "de"),
        ("従業員はオンラインで休暇を申請する必要があります。", "ja"),
    ],
)
def test_language(text, language):
    assert foreign_language(text) == language


def test_english_is_never_sent_to_a_translator():
    provider = FakeProvider("A", "x")
    assert Translator([provider]).translate(ENGLISH) is None
    assert provider.calls == []


@pytest.mark.parametrize("bad", [httpx.ConnectError("x"), TranslationFailed(), "", SPANISH])
def test_next_provider_is_used(bad):
    result = Translator([FakeProvider("A", bad), FakeProvider("B", ENGLISH)]).translate(SPANISH)
    assert (result.language, result.provider, result.text) == ("Spanish", "B", ENGLISH)


def test_original_text_is_kept_when_nobody_translates():
    result = Translator([FakeProvider("A", TranslationFailed())]).translate(SPANISH)
    assert (result.provider, result.text) == (None, SPANISH)


def test_gemini_receives_the_english_text():
    model = FakeGemini()
    app = create_app(Settings(), model, Translator([FakeProvider("A", ENGLISH)]))
    body = TestClient(app).post(URL, json={"requirements": SPANISH}).json()
    assert body["translation"] == {"language": "Spanish", "provider": "A", "text": ENGLISH}
    assert ENGLISH in model.prompts[0] and SPANISH not in model.prompts[0]


def test_deepl_request():
    seen = []

    def answer(request):
        seen.append(request)
        return httpx.Response(200, json={"translations": [{"text": ENGLISH}]})

    assert DeepL("key:fx", httpx.MockTransport(answer)).to_english(SPANISH, "es") == ENGLISH
    assert seen[0].url == "https://api-free.deepl.com/v2/translate"
    assert seen[0].headers["authorization"] == "DeepL-Auth-Key key:fx"


def test_mymemory_splits_long_texts_and_keeps_the_lines():
    sizes = []

    def answer(request):
        text = request.url.params["q"]
        sizes.append(len(text.encode()))
        assert request.url.params["langpair"] == "es|en"
        return httpx.Response(
            200, json={"responseStatus": 200, "responseData": {"translatedText": text.upper()}}
        )

    text = f"{SPANISH}\n\n- {(SPANISH + ' ') * 20}\n{'á' * 700}"
    result = MyMemory(transport=httpx.MockTransport(answer)).to_english(text, "es")
    assert max(sizes) <= 500
    assert result.replace(" ", "").splitlines() == [
        line.strip().replace(" ", "").upper() for line in text.splitlines()
    ]


@pytest.mark.parametrize(
    "body",
    [
        {"responseStatus": "403", "responseData": {"translatedText": "INVALID LANGUAGE PAIR"}},
        {"responseStatus": 200, "quotaFinished": True, "responseData": {"translatedText": "x"}},
    ],
)
def test_mymemory_errors_inside_a_200(body):
    provider = MyMemory(transport=httpx.MockTransport(lambda _: httpx.Response(200, json=body)))
    with pytest.raises(TranslationFailed):
        provider.to_english(SPANISH, "es")

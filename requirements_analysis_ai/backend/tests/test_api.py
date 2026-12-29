import json
from contextlib import nullcontext
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread

import httpx
import pytest
from fastapi.testclient import TestClient
from google.genai import errors, types

from analyzer.ai import gemini_client
from analyzer.ai.gemini_client import GeminiRequirementsModel
from analyzer.api.limits import UsageLimiter
from analyzer.config import Settings
from analyzer.domain.errors import (
    AIAnswerTooLong,
    AIBadResponse,
    AIBlocked,
    AINotConfigured,
    AIQuotaExhausted,
    AIRateLimited,
    AITimeout,
    AIUnavailable,
    ClientRateLimited,
    DailyLimitReached,
    ServerBusy,
)
from analyzer.main import create_app
from analyzer.translation.translator import Translator

URL = "/api/v1/analyses"
TEXT = "Users must be able to submit incidents and follow their status."
GEMINI_JSON = {
    "stages": [
        {
            "name": "API",
            "tasks": [{"description": "Build endpoint", "min_days": 1, "max_days": 2}],
            "uat_focus": "Send an incident",
            "uat_min_days": 0.5,
            "uat_max_days": 1,
            "production_min_days": 0.5,
            "production_max_days": 0.5,
        }
    ],
    "assumptions": ["One developer"],
    "notes": [],
    "risks": [{"kind": "ambiguity", "topic": "Status", "detail": "Which statuses exist?"}],
}


@pytest.fixture(autouse=True)
def no_pauses(monkeypatch):
    monkeypatch.setattr(gemini_client, "PAUSES_SECONDS", (0, 0))


class FakeGemini(GeminiRequirementsModel):
    """The real client with only the network call replaced."""

    def __init__(self, structured=None, markdown="", error=None):
        super().__init__(None, ("test-model",), 5)
        self.structured = structured if structured is not None else json.dumps(GEMINI_JSON)
        self.markdown, self.error, self.prompts = markdown, error, []

    def _generate(self, prompt, **config):
        self.prompts.append(prompt)
        if self.error:
            raise self.error
        return (self.structured if config else self.markdown), "test-model"


def client(model=None, **settings):
    app = create_app(Settings(**settings), model or FakeGemini(), Translator([]))
    return TestClient(app, raise_server_exceptions=False)


def test_returns_validated_report():
    model = FakeGemini()
    response = client(model).post(URL, json={"requirements": f"  {TEXT}\n"})
    assert response.status_code == 200
    body = response.json()
    stage = body["report"]["stages"][0]
    assert stage["tasks"] == [{"description": "Build endpoint", "effort": {"min": 1, "max": 2}}]
    assert stage["uat_focus"] == "Send an incident"
    assert body["report"]["risks"] == GEMINI_JSON["risks"]
    assert body["report"]["estimation"]["assumptions"] == ["One developer"]
    assert body["model"] == "test-model"
    assert body["plan"]["duration"] == {"min": 2, "max": 3.5}
    assert f"<business_requirements>\n{TEXT}\n</business_requirements>" in model.prompts[0]
    assert "default-src 'self'" in response.headers["content-security-policy"]


def test_falls_back_to_markdown_when_json_is_invalid():
    model = FakeGemini(structured='{"stages": 1}', markdown="## Technical Tasks\n- Do it\n")
    response = client(model).post(URL, json={"requirements": TEXT})
    body = response.json()
    assert body["report"]["stages"][0]["tasks"] == [{"description": "Do it", "effort": None}]
    assert body["plan"] is None


def test_answer_in_another_language_is_not_accepted():
    foreign = json.loads(json.dumps(GEMINI_JSON))
    foreign["stages"][0]["tasks"][0]["description"] = "Crear el servicio que registra incidencias"
    foreign["risks"][0]["detail"] = "No se sabe qué estados puede tener una incidencia"
    model = FakeGemini(structured=json.dumps(foreign), markdown="## Technical Tasks\n- Do it now\n")
    body = client(model).post(URL, json={"requirements": TEXT}).json()
    assert body["report"]["stages"][0]["tasks"][0]["description"] == "Do it now"


def test_unusable_answer_is_an_error():
    response = client(FakeGemini(structured="nope", markdown="nope")).post(
        URL, json={"requirements": TEXT}
    )
    assert (response.status_code, response.json()["error"]["code"]) == (502, "ai_bad_response")


@pytest.mark.parametrize("value", ["", "   \n ", "short", "1234567890 !!", None, 5])
def test_rejects_invalid_input_without_calling_the_model(value):
    model = FakeGemini()
    response = client(model).post(URL, json={"requirements": value})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_requirements"
    assert model.prompts == []


def test_rejects_long_and_oversized_input():
    api = client(max_requirements_chars=100)
    assert api.post(URL, json={"requirements": "a " * 200}).json()["error"]["code"] == (
        "requirements_too_long"
    )
    assert api.post(URL, json={"requirements": "a" * 300_000}).status_code == 413
    assert api.post(URL, content=iter([b"{}"])).status_code == 411


def test_client_limit_sends_retry_after_and_ignores_untrusted_header():
    api = client(rate_limit_requests=1)
    assert api.post(URL, json={"requirements": TEXT}).status_code == 200
    blocked = api.post(URL, json={"requirements": TEXT}, headers={"x-real-ip": "9.9.9.9"})
    assert blocked.status_code == 429
    assert blocked.json()["error"]["code"] == "rate_limited"
    assert 0 < int(blocked.headers["retry-after"]) <= 600


def test_trusted_header_separates_clients():
    api = client(rate_limit_requests=1, trusted_ip_header="x-real-ip")
    for ip in ("1.1.1.1", "2.2.2.2"):
        assert api.post(URL, json={"requirements": TEXT}, headers={"x-real-ip": ip}).is_success


def test_limiter_window_daily_cap_and_concurrency():
    now = [0.0]
    limiter = UsageLimiter(
        Settings(
            rate_limit_requests=2,
            rate_limit_window_seconds=10,
            daily_analysis_limit=3,
            max_concurrent_analyses=1,
        ),
        clock=lambda: now[0],
    )

    def use(name):
        with limiter.analysis_slot(name):
            pass

    use("a"), use("a")
    with pytest.raises(ClientRateLimited):
        use("a")
    now[0] = 10
    use("a")
    with pytest.raises(DailyLimitReached):
        use("b")
    now[0] = 86_411
    with limiter.analysis_slot("a"), pytest.raises(ServerBusy):
        use("b")
    use("b")


def test_unexpected_errors_reveal_nothing():
    response = client(FakeGemini(error=RuntimeError("secret-key-123"))).post(
        URL, json={"requirements": TEXT}
    )
    assert response.status_code == 500
    assert "secret" not in response.text


def test_missing_key():
    api = TestClient(create_app(Settings()))
    assert api.get("/api/v1/health").json() == {"status": "ok", "ai_configured": False}
    response = api.post(URL, json={"requirements": TEXT})
    assert (response.status_code, response.json()["error"]["code"]) == (503, "ai_not_configured")


def quota(quota_id):
    """The error Google documents for a quota, reduced to what matters here."""
    details = [{"violations": [{"quotaId": quota_id}]}, {"retryDelay": "34.07s"}]
    return {"error": {"code": 429, "status": "RESOURCE_EXHAUSTED", "details": details}}


def test_wait_announced_by_google_reaches_the_user():
    error = gemini_client._quota_error(errors.APIError(429, quota("PerMinute")))
    assert error.retry_after == 35


@pytest.mark.parametrize(
    ("answer", "expected"),
    [
        ({"promptFeedback": {"blockReason": "SAFETY"}}, AIBlocked),
        ({"candidates": [{"finishReason": "PROHIBITED_CONTENT"}]}, AIBlocked),
        ({"candidates": [{"finishReason": "MAX_TOKENS"}]}, AIAnswerTooLong),
        ({"candidates": []}, AIBadResponse),
    ],
)
def test_answers_without_a_report(answer, expected):
    with pytest.raises(expected):
        GeminiRequirementsModel._text(types.GenerateContentResponse.model_validate(answer))


@pytest.mark.parametrize(
    ("raised", "expected"),
    [
        (errors.APIError(429, {"error": {"message": "quota"}}), AIRateLimited),
        (errors.APIError(429, quota("GenerateRequestsPerDayPerProject")), AIQuotaExhausted),
        (errors.APIError(429, quota("GenerateRequestsPerMinutePerProject")), AIRateLimited),
        (errors.APIError(403, {"error": {"message": "denied"}}), AINotConfigured),
        (errors.APIError(400, {"error": {"message": "API key not valid."}}), AINotConfigured),
        (errors.APIError(504, {"error": {"message": "deadline"}}), AITimeout),
        (errors.APIError(503, {"error": {"message": "overloaded"}}), AIUnavailable),
        (httpx.ReadTimeout("slow"), AITimeout),
        (httpx.ConnectError("down"), AIUnavailable),
    ],
)
def test_gemini_failures_are_translated(monkeypatch, raised, expected):
    model = GeminiRequirementsModel("test-key", ("main",), 5)

    def fail(**_):
        raise raised

    monkeypatch.setattr(model._client.models, "generate_content", fail)
    with pytest.raises(expected):
        model.structured_report(TEXT)


def test_key_is_not_printed():
    assert "abc" not in repr(Settings(gemini_api_key="abc"))


@pytest.mark.parametrize(
    ("statuses", "error", "asked"),
    [
        ([200], None, ["main"]),
        ([503, 200], None, ["main", "backup"]),
        ([429, 200], None, ["main", "backup"]),
        ([404, 200], None, ["main", "backup"]),
        ([503, 503, 200], None, ["main", "backup", "main"]),
        ([429, 429], AIRateLimited, ["main", "backup"]),
        ([429, 503, 503, 503], AIUnavailable, ["main", "backup", "backup", "backup"]),
        ([403, 200], AINotConfigured, ["main"]),
    ],
)
def test_requests_sent_to_gemini(monkeypatch, statuses, error, asked):
    """Through the real SDK: API version with aliases, and backup models."""
    paths = []

    class Handler(BaseHTTPRequestHandler):
        def do_POST(self):
            paths.append(self.path)
            self.rfile.read(int(self.headers["content-length"]))
            text = {"text": "## Technical Tasks"}
            body = json.dumps({"candidates": [{"content": {"parts": [text]}}]}).encode()
            self.send_response(statuses[len(paths) - 1])
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *_): ...

    monkeypatch.setenv("NO_PROXY", "127.0.0.1")
    with HTTPServer(("127.0.0.1", 0), Handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        monkeypatch.setenv("GOOGLE_GEMINI_BASE_URL", f"http://127.0.0.1:{server.server_port}")
        model = GeminiRequirementsModel("test-key", ("main", "backup"), 5)
        with pytest.raises(error) if error else nullcontext():
            assert model.markdown_report(TEXT) == ("## Technical Tasks", asked[-1])
        server.shutdown()
    assert paths == [f"/v1beta/models/{name}:generateContent" for name in asked]


def test_a_model_that_failed_waits_at_the_end_of_the_queue(monkeypatch):
    now = [1000.0]
    monkeypatch.setattr(gemini_client.time, "monotonic", lambda: now[0])
    model = GeminiRequirementsModel("test-key", ("main", "backup"), 5)
    asked = []

    def ask(name, *_):
        asked.append(name)
        if name == "main" and now[0] == 1000:
            raise AIUnavailable()
        return "ok"

    monkeypatch.setattr(model, "_ask", ask)
    model.markdown_report(TEXT)
    now[0] += 60
    model.markdown_report(TEXT)
    now[0] += gemini_client.COOLDOWN_SECONDS
    model.markdown_report(TEXT)
    assert asked == ["main", "backup", "backup", "main"]

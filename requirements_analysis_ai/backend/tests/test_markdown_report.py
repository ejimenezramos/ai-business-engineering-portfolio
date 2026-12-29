"""Parity with the original Streamlit implementation."""

import importlib.util
import re
import sys
from pathlib import Path
from types import ModuleType

from analyzer.ai.prompts import MARKDOWN_PROMPT, build
from analyzer.domain.delivery_plan import build_plan
from analyzer.domain.markdown_report import parse_markdown_report, split_analysis_sections

ORIGINAL = Path(__file__).parents[2] / "ai_service.py"
REAL_OUTPUT = (Path(__file__).parent / "fixtures/gemini_markdown.md").read_text("utf-8")


def load_original(monkeypatch, **genai_attrs):
    """Import ai_service.py with a stand-in for the retired Gemini SDK."""
    google, genai = ModuleType("google"), ModuleType("google.generativeai")
    for name, value in genai_attrs.items():
        setattr(genai, name, value)
    google.generativeai = genai
    monkeypatch.setitem(sys.modules, "google", google)
    monkeypatch.setitem(sys.modules, "google.generativeai", genai)
    spec = importlib.util.spec_from_file_location("original_ai_service", ORIGINAL)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_split_matches_original(monkeypatch):
    original = load_original(monkeypatch)
    for text in (REAL_OUTPUT, "", "no headings", "## Risks\n- a\n## Estimation (rough)\n- 2 days"):
        assert split_analysis_sections(text) == original.split_analysis_sections(text)


def test_markdown_prompt_matches_original(monkeypatch):
    sent = []

    class Model:
        def __init__(self, name): ...

        def generate_content(self, prompt):
            sent.append(prompt)
            return type("Response", (), {"text": "ok"})

    monkeypatch.setenv("GEMINI_API_KEY", "test")
    original = load_original(monkeypatch, configure=lambda **_: None, GenerativeModel=Model)
    original.analyze_requirements("Some {odd} text")
    assert sent == [build(MARKDOWN_PROMPT, "Some {odd} text")]


def test_real_output_is_fully_preserved():
    report = parse_markdown_report(REAL_OUTPUT)
    assert [len(s.tasks) for s in report.stages] == [2, 2, 1, 4, 2, 3, 2]
    assert report.stages[2].name == "Data Modeling"
    assert report.estimation.total.startswith("3 to 5 weeks")
    assert [b.effort for b in report.estimation.breakdown][0] == "3–5 days"
    assert len(report.estimation.breakdown) == 5
    assert len(report.estimation.assumptions) == 3
    assert [r.topic for r in report.risks][0] == "Identity & Access Management"
    assert all(r.kind is None for r in report.risks)

    # The Markdown format has no figures per task, so there is no plan either.
    assert build_plan(report.stages) is None

    # Every word of every bullet is still somewhere in the structured report.
    kept = set(re.findall(r"\w+", report.model_dump_json()))
    bullets = "\n".join(line for line in REAL_OUTPUT.splitlines() if line.lstrip().startswith("*"))
    assert set(re.findall(r"\w+", bullets)) - kept <= {"Total", "Effort", "Assumptions"}


def test_flat_and_unusual_layouts():
    report = parse_markdown_report(
        "## Technical Tasks\n- One\n- Two\n"
        "## Estimation\nAbout 2 weeks\n- Depends on the team\n- Assumptions: one developer\n"
        "## Risks\n- No deadline given\n"
    )
    assert report.stages[0].name is None
    assert [t.description for t in report.stages[0].tasks] == ["One", "Two"]
    assert report.estimation.total == "About 2 weeks"
    assert report.estimation.notes == ["Depends on the team"]
    assert report.estimation.assumptions == ["one developer"]
    assert report.risks[0].detail == "No deadline given"


def test_unrecognised_text_is_rejected():
    assert parse_markdown_report("Sorry, I cannot help with that.") is None

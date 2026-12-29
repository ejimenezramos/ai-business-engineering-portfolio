"""Reads the original Markdown report format into the structured model.

`split_analysis_sections` is carried over unchanged from `ai_service.py`
(a test checks that both behave the same). `parse_markdown_report` builds on it,
and never drops a line: whatever does not fit a field is kept as a note.
"""

import re
from dataclasses import dataclass, field

from .models import AnalysisReport, EffortItem, Estimation, Risk, Stage, Task


def split_analysis_sections(text: str) -> dict:
    sections = {"tasks": "", "estimation": "", "risks": ""}

    current_section = None

    for line in text.splitlines():
        line_lower = line.lower()

        if line_lower.startswith("## technical tasks"):
            current_section = "tasks"
            continue
        elif line_lower.startswith("## estimation"):
            current_section = "estimation"
            continue
        elif line_lower.startswith("## risks"):
            current_section = "risks"
            continue

        if current_section:
            sections[current_section] += line + "\n"

    return sections


@dataclass
class _Node:
    text: str
    children: list["_Node"] = field(default_factory=list)

    def flatten(self) -> list[str]:
        return [t for c in self.children for t in (c.text, *c.flatten())]


_BULLET = re.compile(r"^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$")
_RULE = re.compile(r"^\s*([-*_])(\s*\1){2,}\s*$")
_LABELLED = re.compile(r"^\*\*(.+?):?\*\*\s*:?\s*(.*)$", re.DOTALL)


def _outline(text: str) -> list[_Node]:
    """Turn nested bullets into a tree. Plain paragraphs become top-level nodes."""
    roots: list[_Node] = []
    stack: list[tuple[int, _Node]] = []
    for line in text.splitlines():
        if not line.strip() or _RULE.match(line):
            continue
        match = _BULLET.match(line)
        if not match:
            heading = line.lstrip().startswith("#")
            if stack and line[0].isspace():
                stack[-1][1].text += " " + line.strip()
                continue
            node = _Node(line.strip().lstrip("#").strip())
            roots.append(node)
            # Bullets below a plain line or a sub-heading belong to it.
            stack = [(-1, node)] if heading or line.rstrip(" *").endswith(":") else []
            continue
        indent, node = len(match[1].expandtabs(4)), _Node(match[2].strip())
        while stack and stack[-1][0] >= indent:
            stack.pop()
        (stack[-1][1].children if stack else roots).append(node)
        stack.append((indent, node))
    return roots


def _plain(text: str) -> str:
    return text.replace("**", "").strip().rstrip(":").strip()


def _stages(nodes: list[_Node]) -> list[Stage]:
    stages: list[Stage] = []
    for node in nodes:
        if node.children:
            tasks = [Task(description=text) for text in node.flatten()]
            stages.append(Stage(name=_plain(node.text), tasks=tasks))
        elif stages and stages[-1].name is None:
            stages[-1].tasks.append(Task(description=node.text))
        else:
            stages.append(Stage(tasks=[Task(description=node.text)]))
    return stages


def _estimation(nodes: list[_Node]) -> Estimation:
    result = Estimation()
    for node in nodes:
        label = _plain(node.text)
        if label.lower().startswith("assumption"):
            inline = label.partition(":")[2].strip()
            result.assumptions += ([inline] if inline else []) + node.flatten()
            continue
        if result.total is None:
            result.total = re.sub(
                r"^(rough |estimated )?total( effort)?\s*:\s*", "", label, flags=re.I
            )
        else:
            result.notes.append(label)
        for child in node.children:
            item, separator, effort = _plain(child.text).rpartition(":")
            if separator and re.search(r"\d", effort) and not child.children:
                result.breakdown.append(EffortItem(item=item.strip(), effort=effort.strip()))
            else:
                result.notes += [child.text, *child.flatten()]
    return result


def _risks(nodes: list[_Node]) -> list[Risk]:
    risks = []
    for node in nodes:
        labelled = _LABELLED.match(node.text)
        topic, detail = (labelled[1], labelled[2]) if labelled else (None, node.text)
        detail = " ".join(filter(None, [detail.strip(), *node.flatten()]))
        # The Markdown format carries no category, so `kind` stays empty.
        risks.append(Risk(topic=topic, detail=detail or topic or ""))
    return risks


def parse_markdown_report(text: str) -> AnalysisReport | None:
    """Return the structured report, or None if no known section is present."""
    sections = split_analysis_sections(text)
    if not any(s.strip() for s in sections.values()):
        return None
    return AnalysisReport(
        stages=_stages(_outline(sections["tasks"])),
        estimation=_estimation(_outline(sections["estimation"])),
        risks=_risks(_outline(sections["risks"])),
    )

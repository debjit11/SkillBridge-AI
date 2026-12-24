"""Small, immutable building blocks for locally authored questions."""

from dataclasses import dataclass
from typing import Literal

Localized = dict[str, str]
Text = str | Localized
Kind = Literal["choice", "short", "output", "code", "sql"]


def tr(en: str, bn: str, hi: str) -> Localized:
    return {"en": en, "bn": bn, "hi": hi}


def local(text: Text, lang: str) -> str:
    return text if isinstance(text, str) else text[lang]


@dataclass(frozen=True)
class Task:
    kind: Kind
    prompt: Text
    answer: Text
    distractors: tuple[Text, ...] = ()
    starter: str = ""


@dataclass(frozen=True)
class Unit:
    title: Localized
    requires: tuple[str, ...]
    objective: Localized
    explanation: Localized
    analogy: Localized
    example: str
    hint: Localized
    practice: tuple[Task, ...]
    quiz: tuple[Task, ...]


def choose(prompt: Text, answer: Text, *others: Text) -> Task:
    return Task("choice", prompt, answer, others)

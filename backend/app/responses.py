"""Public contracts. Internal database fields and tokens stay server-side."""

from datetime import date as Day
from typing import Literal

from pydantic import BaseModel

from .conversation import CoachTurn
from .interview import Evaluation
from .schemas import ConfigIn, ProfileIn


class Health(BaseModel):
    status: str
    live: bool
    used: int
    limit: int
    roles: list[str]
    scenarios: dict[str, str]


class Profile(ProfileIn):
    demo: bool
    diagnosed: bool


class Task(BaseModel):
    kind: Literal["choice", "code", "sql", "short", "output"]
    prompt: str
    options: list[str]
    starter: str
    hint: str


class Diagnostic(Task):
    slug: str


class Lesson(BaseModel):
    objective: str
    explanation: str
    analogy: str
    example: str
    practice: Task
    quiz: Task


class AssessmentResult(BaseModel):
    score: int
    mastery: int
    solution: str
    feedback: str
    columns: list[str]
    rows: list[list[int | float | str | None]]


class Concept(BaseModel):
    slug: str
    course: str
    title: str
    requires: list[str]
    score: int | None
    level: int
    attempts: int
    misses: int
    status: Literal["weak", "developing", "mastered", "locked", "unassessed"]
    due: Day | None
    completed: bool


class Activity(BaseModel):
    id: int
    date: str
    kind: str
    slug: str
    score: int
    level: int
    hint: bool
    before: int | None
    after: int


class Mistake(BaseModel):
    slug: str
    kind: str
    date: str
    prompt: str
    feedback: str
    resolved: bool


class InterviewSummary(ConfigIn):
    id: int
    score: int | None
    date: str


class Progress(BaseModel):
    profile: Profile
    average: int | None
    streak: int
    count: int
    today: Day
    diagnostic: list[str]
    next: str
    reason: str
    history: list[Activity]
    mistakes: list[Mistake]
    interviews: list[InterviewSummary]
    concepts: list[Concept]


class InterviewQuestion(BaseModel):
    text: str
    slug: str
    level: int
    source: str


class Current(InterviewQuestion):
    id: int


class Marked(Evaluation):
    score: int
    source: str


class Finished(InterviewQuestion):
    answer: str
    evaluation: Marked


class Interview(BaseModel):
    id: int
    config: ConfigIn
    current: Current | None
    history: list[Finished]
    score: int | None


class Turn(CoachTurn):
    # The local grammar coach can preserve a longer, corrected learner sentence.
    correction: str
    answer: str
    level: int
    source: str


class Dialogue(BaseModel):
    opening: str
    history: list[Turn]

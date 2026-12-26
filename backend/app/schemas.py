from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

LANGUAGES = {
    "en": "English",
    "bn": "Bengali",
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "mr": "Marathi",
    "gu": "Gujarati",
    "kn": "Kannada",
    "ml": "Malayalam",
    "pa": "Punjabi",
    "od": "Odia",
}
Language = Literal[*LANGUAGES]


def local_language(code: str) -> str:
    return code if code in ("bn", "hi") else "en"


class Translation(BaseModel):
    language: Language
    text: str = Field(min_length=1, max_length=1000)


Track = Literal["python", "sql", "ml"]
Experience = Literal["beginner", "intermediate", "advanced"]
Text = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)
]
Label = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=90)
]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")

    @field_validator("*")
    @classmethod
    def database_text(cls, value):
        if isinstance(value, str) and "\x00" in value:
            raise ValueError("Invalid text")
        return value


class SettingsIn(Input):
    language: Language
    theme: Literal["light", "dark"] = "light"
    large: bool = False


class ProfileIn(SettingsIn):
    name: Label
    education: Label
    goal: Label
    course: Track
    experience: Experience
    target: int = Field(ge=1, le=30)


class Attempt(Input):
    request_id: str = Field(pattern=r"^[a-zA-Z0-9-]{8,64}$")
    answer: Text


class Submission(Attempt):
    slug: Label
    part: Literal["quiz", "practice", "diagnostic"]
    language: Language
    level: int = Field(ge=1, le=3)
    hint: bool = False


class ConfigIn(Input):
    language: Language
    role: Label
    experience: Experience
    difficulty: int = Field(ge=1, le=3)
    count: int = Field(ge=1, le=5)
    kind: Literal["hr", "technical"]
    skills: list[Label] = Field(default_factory=list, max_length=32)


class InterviewIn(Attempt):
    question_id: int


class SpokenIn(Attempt):
    scenario: Label
    language: Language


class Speech(Input):
    language: Language
    text: Text


class DocumentLesson(Input):
    language: Language
    slug: Label
    text: str = Field(min_length=1, max_length=6000)


class DocumentAnswer(Input):
    token: str = Field(pattern=r"^[0-9a-f]{32}$")
    choice: int = Field(ge=0, le=2)


class TutorTurn(Input):
    question: str = Field(max_length=400)
    explanation: str = Field(max_length=600)


class Tutor(Input):
    context: list[TutorTurn] = Field(default_factory=list, max_length=3)
    language: Language
    slug: Label
    query: str = Field(default="", max_length=400)


class Review(Input):
    language: Language
    slug: Label
    task: Text
    answer: Text


class Teaching(Input):
    explanation: Text
    example: Text
    next_step: Text


class HelpTurn(Input):
    question: str = Field(min_length=1, max_length=600)
    answer: str = Field(min_length=1, max_length=2000)


class HelpRequest(Input):
    language: Language
    question: str = Field(min_length=1, max_length=600)
    history: list[HelpTurn] = Field(default_factory=list, max_length=4)


class HelpAnswer(Input):
    answer: Text

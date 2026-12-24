from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy import JSON, ForeignKey, UniqueConstraint, create_engine, event, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session
from sqlalchemy.orm import mapped_column as col

from .curriculum import CONCEPTS, COURSES


def now() -> datetime:
    return datetime.now(timezone(timedelta(hours=5, minutes=30))).replace(tzinfo=None)


class Base(DeclarativeBase):
    pass


class Row(Base):
    __abstract__ = True
    id: Mapped[int] = col(primary_key=True)
    created: Mapped[datetime] = col(default=now, index=True)


class User(Row):
    __tablename__ = "users"
    name: Mapped[str]
    demo: Mapped[bool | None] = col(unique=True)


class BrowserProfile(Base):
    __tablename__ = "browser_profiles"
    token_digest: Mapped[str] = col(primary_key=True)
    demo: Mapped[bool] = col(primary_key=True)
    user_id: Mapped[int] = col(ForeignKey("users.id", ondelete="CASCADE"), unique=True)


class Owned(Row):
    __abstract__ = True
    user_id: Mapped[int] = col(ForeignKey("users.id", ondelete="CASCADE"), index=True)


class Profile(Owned):
    __tablename__ = "profiles"
    __table_args__ = (UniqueConstraint("user_id"),)
    education: Mapped[str]
    goal: Mapped[str]
    course: Mapped[str] = col(ForeignKey("courses.slug"))
    experience: Mapped[str]
    target: Mapped[int]
    diagnosed: Mapped[bool] = col(default=False)


class Preferences(Owned):
    __tablename__ = "preferences"
    __table_args__ = (UniqueConstraint("user_id"),)
    language: Mapped[str]
    theme: Mapped[str]
    large: Mapped[bool]


class Skill(Base):
    __tablename__ = "skills"
    slug: Mapped[str] = col(primary_key=True)
    title: Mapped[dict] = col(JSON)


class Course(Base):
    __tablename__ = "courses"
    slug: Mapped[str] = col(primary_key=True)
    skill: Mapped[str] = col(ForeignKey("skills.slug"))


class Concept(Base):
    __tablename__ = "concepts"
    slug: Mapped[str] = col(primary_key=True)
    course: Mapped[str] = col(ForeignKey("courses.slug"))
    title: Mapped[dict] = col(JSON)


class Requirement(Base):
    __tablename__ = "prerequisites"
    slug: Mapped[str] = col(ForeignKey("concepts.slug"), primary_key=True)
    requires: Mapped[str] = col(ForeignKey("concepts.slug"), primary_key=True)


class Lesson(Base):
    __tablename__ = "lessons"
    slug: Mapped[str] = col(ForeignKey("concepts.slug"), primary_key=True)
    language: Mapped[str] = col(primary_key=True)
    level: Mapped[int] = col(primary_key=True)
    content: Mapped[dict] = col(JSON)


class Activity(Owned):
    __tablename__ = "learning_sessions"
    __table_args__ = (
        UniqueConstraint("user_id", "request_id", name="uq_activity_owner_request"),
    )
    kind: Mapped[str]
    slug: Mapped[str] = col(ForeignKey("concepts.slug"))
    score: Mapped[int]
    level: Mapped[int]
    hint: Mapped[bool]
    request_id: Mapped[str]


class Assessment(Owned):
    __tablename__ = "assessments"
    kind: Mapped[str]


class Question(Row):
    __tablename__ = "assessment_questions"
    assessment: Mapped[int] = col(ForeignKey("assessments.id", ondelete="CASCADE"))
    slug: Mapped[str] = col(ForeignKey("concepts.slug"))
    prompt: Mapped[str]


class Answer(Row):
    __tablename__ = "assessment_answers"
    question: Mapped[int] = col(
        ForeignKey("assessment_questions.id", ondelete="CASCADE"), unique=True
    )
    activity: Mapped[int] = col(
        ForeignKey("learning_sessions.id", ondelete="CASCADE"), unique=True
    )
    answer: Mapped[str]
    feedback: Mapped[str]


class Mastery(Owned):
    __tablename__ = "mastery"
    __table_args__ = (UniqueConstraint("user_id", "slug"),)
    slug: Mapped[str] = col(ForeignKey("concepts.slug"))
    score: Mapped[int]
    attempts: Mapped[int]
    streak: Mapped[int]
    misses: Mapped[int]


class Change(Row):
    __tablename__ = "mastery_history"
    activity: Mapped[int] = col(
        ForeignKey("learning_sessions.id", ondelete="CASCADE"), unique=True
    )
    before: Mapped[int | None]
    after: Mapped[int]


class Revision(Row):
    __tablename__ = "revisions"
    mastery: Mapped[int] = col(
        ForeignKey("mastery.id", ondelete="CASCADE"), unique=True
    )
    due: Mapped[date] = col(index=True)


class Mistake(Owned):
    __tablename__ = "mistakes"
    activity: Mapped[int] = col(
        ForeignKey("learning_sessions.id", ondelete="CASCADE"), unique=True
    )
    prompt: Mapped[str]
    feedback: Mapped[str]
    resolved: Mapped[bool] = col(default=False)


class Interview(Owned):
    __tablename__ = "interviews"
    config: Mapped[dict] = col(JSON)
    score: Mapped[int | None]


class InterviewQuestion(Row):
    __tablename__ = "interview_questions"
    interview: Mapped[int] = col(
        ForeignKey("interviews.id", ondelete="CASCADE"), index=True
    )
    slug: Mapped[str] = col(ForeignKey("concepts.slug"))
    text: Mapped[str]
    level: Mapped[int]
    source: Mapped[str]


class InterviewAnswer(Row):
    __tablename__ = "interview_answers"
    question: Mapped[int] = col(
        ForeignKey("interview_questions.id", ondelete="CASCADE"), unique=True
    )
    answer: Mapped[str]


class Evaluation(Row):
    __tablename__ = "interview_evaluations"
    answer: Mapped[int] = col(
        ForeignKey("interview_answers.id", ondelete="CASCADE"), unique=True
    )
    details: Mapped[dict] = col(JSON)


class Dialogue(Owned):
    __tablename__ = "dialogues"
    scenario: Mapped[str]
    turn: Mapped[dict] = col(JSON)


WORK = {"en": "Workplace English", "bn": "কর্মক্ষেত্রে ইংরেজি", "hi": "कार्यस्थल में अंग्रेज़ी"}
CATALOG = {
    **CONCEPTS,
    "communication": {"course": "english", "title": WORK, "requires": []},
}


def local_engine(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(
        "sqlite:///" + path.as_posix(),
        hide_parameters=True,
        connect_args={"check_same_thread": False, "timeout": 10},
    )

    @event.listens_for(engine, "connect")
    def setup(db, _):
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("PRAGMA secure_delete=ON")

    return engine


def initialize(path: Path, url: str = ""):
    if url:
        from sqlalchemy.engine import make_url

        target = make_url(url)
        if target.drivername not in ("postgres", "postgresql", "postgresql+psycopg"):
            raise ValueError("Expected PostgreSQL")
        engine = create_engine(
            target.set(drivername="postgresql+psycopg"),
            pool_pre_ping=True,
            hide_parameters=True,
            pool_size=3,
            max_overflow=3,
        )
    else:
        engine = local_engine(path)
    Base.metadata.create_all(engine)
    if url:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE users ALTER COLUMN demo DROP NOT NULL"))
            # Older hosted builds required globally unique submission IDs.
            conn.execute(
                text(
                    "CREATE UNIQUE INDEX IF NOT EXISTS uq_activity_owner_request "
                    "ON learning_sessions (user_id, request_id)"
                )
            )
            conn.execute(
                text(
                    "ALTER TABLE learning_sessions DROP CONSTRAINT IF EXISTS "
                    "learning_sessions_request_id_key"
                )
            )
    with Session(engine) as db, db.begin():
        for key, title in {**COURSES, "english": WORK}.items():
            db.merge(Skill(slug=key, title=title))
            db.flush()
            db.merge(Course(slug=key, skill=key))
        db.flush()
        for key, item in CATALOG.items():
            db.merge(Concept(slug=key, title=item["title"], course=item["course"]))
        db.flush()
        for key, item in CATALOG.items():
            for needed in item["requires"]:
                db.merge(Requirement(slug=key, requires=needed))
    return engine

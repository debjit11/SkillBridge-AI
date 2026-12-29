"""Check the scheduler, fallback lesson and public API boundaries."""

from datetime import timedelta

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import db, learning
from app.config import Settings
from app.main import create_app
from app.schemas import ProfileIn


def test_scheduled_review_and_prerequisite(tmp_path):
    engine = db.initialize(tmp_path / "test.sqlite3")
    try:
        with Session(engine) as session:
            profile = ProfileIn(
                name="Student",
                language="hi",
                education="College",
                goal="Analyst",
                course="python",
                experience="beginner",
                target=4,
            )
            learning.save_profile(session, False, profile)
            user = session.scalar(select(db.User))
            learning.record(
                session,
                user.id,
                "variables",
                "practice",
                1,
                100,
                False,
                "today-abc",
                "prompt",
                "ok",
            )
            snapshot = learning.dashboard(session, user)
            assert snapshot["next"] == "operators"
            assert snapshot["streak"] == 1
            row = session.scalar(select(db.Revision))
            row.due = db.now().date() - timedelta(days=1)
            assert learning.dashboard(session, user)["reason"] == "due"
            learning.record(
                session,
                user.id,
                "functions",
                "practice",
                1,
                0,
                False,
                "today-xyz",
                "prompt",
                "focus",
            )
            cached = session.get(db.Lesson, ("functions", "hi", 1))
            assert cached and cached.content["objective"]
            assert learning.dashboard(session, user)["reason"] == "mistake"
            learning.record(
                session,
                user.id,
                "functions",
                "practice",
                1,
                0,
                False,
                "repeat-miss",
                "prompt",
                "focus",
            )
            retry = learning.dashboard(session, user)
            assert retry["reason"] == "prerequisite"
            assert retry["next"] == "operators"
    finally:
        engine.dispose()


def test_unknown_answers_and_long_messages(tmp_path):
    config = Settings(skillbridge_db=tmp_path / "app.sqlite3", sarvam_live=False)
    with TestClient(create_app(config), base_url="http://127.0.0.1:8000") as api:
        p = {
            "name": "Learner",
            "language": "bn",
            "education": "School",
            "goal": "Analyst",
            "course": "ml",
            "experience": "beginner",
            "target": 3,
        }
        assert api.put("/api/profile", json=p).is_success
        for q in api.get("/api/diagnostic").json():
            response = api.post(
                "/api/assessments",
                json={
                    "slug": q["slug"],
                    "request_id": "diag-" + q["slug"],
                    "part": "diagnostic",
                    "level": 1,
                    "language": "bn",
                    "answer": "__unsure__",
                },
            )
            assert response.status_code == 201 and response.json()["score"] == 0
        assert api.get("/api/profile").json()["diagnosed"]
        response = api.post(
            "/api/english",
            json={
                "request_id": "long-reply",
                "scenario": "daily",
                "language": "bn",
                "answer": "I like work. " * 100,
            },
        )
        assert response.status_code == 200
        assert len(response.json()["history"][-1]["correction"]) > 800

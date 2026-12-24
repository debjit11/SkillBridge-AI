import json

import httpx
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.provider import Provider


def test_help_answers_public_feature_questions_without_profile(tmp_path):
    app = create_app(
        Settings(
            _env_file=None, skillbridge_db=tmp_path / "db.sqlite3", sarvam_live=False
        )
    )
    with TestClient(app, base_url="http://127.0.0.1:8000") as client:
        assert (
            client.post(
                "/api/help",
                json={"question": "How do interviews work?", "language": "en"},
            ).status_code
            == 503
        )

        def respond(req):
            payload = json.loads(req.content)
            data = json.loads(payload["messages"][1]["content"])
            assert "Interview mastery" in data["guide"]
            assert data["question"] == "How do interviews work?"
            assert "name" not in data and "profile" not in data
            return httpx.Response(
                200,
                json={
                    "choices": [
                        {
                            "message": {
                                "content": json.dumps(
                                    {
                                        "answer": "Open Interview mastery and choose your role."
                                    }
                                )
                            },
                            "finish_reason": "stop",
                        }
                    ]
                },
            )

        app.state.provider = Provider(
            "test",
            3,
            str(tmp_path / "db.sqlite3"),
            1,
            transport=httpx.MockTransport(respond),
        )
        for _ in range(2):
            reply = client.post(
                "/api/help",
                json={"question": "How do interviews work?", "language": "en"},
            )
            assert (
                reply.status_code == 200
                and "choose your role" in reply.json()["answer"]
            )
        assert app.state.provider.used() == 1
        assert (
            client.post(
                "/api/help", json={"question": "x" * 601, "language": "en"}
            ).status_code
            == 422
        )

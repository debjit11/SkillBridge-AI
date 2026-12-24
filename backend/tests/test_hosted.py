import os
import secrets
import shutil
import socket
import subprocess
from contextlib import closing
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def test_no_insecure_render_defaults():
    with pytest.raises(ValueError):
        create_app(Settings(_env_file=None, render_external_hostname="example.org"))


def test_hosted_restart(tmp_path):
    binaries = Path(os.environ.get("PG_BIN", "."))
    init = shutil.which("initdb", path=str(binaries)) or shutil.which("initdb")
    if not init:
        pytest.skip("Set PG_BIN to a PostgreSQL bin folder")
    ctl = str(Path(init).with_name("pg_ctl"))
    data = tmp_path / "pg"
    secret = secrets.token_hex(24)
    pw = tmp_path / "pw"
    pw.write_text(secret)
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    subprocess.run(
        [
            init,
            "-D",
            data,
            "-U",
            "tester",
            "--auth=scram-sha-256",
            "--pwfile",
            pw,
            "-E",
            "UTF8",
            "--locale=C",
        ],
        check=True,
    )
    subprocess.run(
        [
            ctl,
            "-D",
            data,
            "-l",
            tmp_path / "log",
            "-o",
            f"-p {port} -h 127.0.0.1",
            "-w",
            "start",
        ],
        check=True,
    )
    try:
        options = Settings(
            _env_file=None,
            render_external_hostname="example.org",
            database_url=f"postgresql://tester:{secret}@127.0.0.1:{port}/postgres",
            sarvam_live=False,
        )
        browser_token = ""
        for run in range(2):
            app = create_app(options)
            with TestClient(app, base_url="https://example.org") as client:
                assert client.get("/healthz").status_code == 204
                with closing(
                    TestClient(app, base_url="https://example.org")
                ) as visitor:
                    assert visitor.get("/api/profile").json() is None
                    assert visitor.delete("/api/profile").status_code == 404
                    assert visitor.post("/api/demo").raise_for_status().json()["demo"]
                    assert visitor.get("/api/profile").json() is None
                if run:
                    client.cookies.set("__Host-skillbridge", browser_token)
                else:
                    assert client.get("/api/profile").json() is None
                assert client.post("/api/resume").status_code == 403
                if not run:
                    client.put(
                        "/api/profile",
                        headers={"origin": "https://example.org"},
                        json={
                            "name": "Test",
                            "education": "College",
                            "goal": "Developer",
                            "language": "en",
                            "course": "ml",
                            "experience": "beginner",
                            "target": 5,
                        },
                    ).raise_for_status()
                    browser_token = client.cookies["__Host-skillbridge"]
                    with closing(
                        TestClient(app, base_url="https://example.org")
                    ) as visitor:
                        assert visitor.get("/api/profile").json() is None
                        assert visitor.delete("/api/profile").status_code == 404
                        visitor.post("/api/demo").raise_for_status()
                        attempt = {
                            "slug": "variables",
                            "level": 1,
                            "language": "en",
                            "part": "practice",
                            "request_id": "same-attempt",
                            "answer": "8",
                        }
                        client.post("/api/assessments", json=attempt).raise_for_status()
                        demo = {"X-Demo": "1"}
                        assert visitor.get("/api/history").status_code == 404
                        visitor.post(
                            "/api/assessments", json=attempt, headers=demo
                        ).raise_for_status()
                        assert (
                            visitor.post(
                                "/api/assessments", json=attempt, headers=demo
                            ).status_code
                            == 409
                        )
                    app.state.provider._reserve("mock")
                assert app.state.provider.used() == 1
                result = client.get("/api/dashboard").raise_for_status().json()
                assert result["profile"]["name"] == "Test"
                assert len(result["history"]) == 1
                assert (
                    client.get("/api/skill-dna").json()["history"] == result["history"]
                )
                client.get("/api/lessons/" + result["diagnostic"][0]).raise_for_status()
    finally:
        subprocess.run([ctl, "-D", data, "-w", "stop"], check=True)

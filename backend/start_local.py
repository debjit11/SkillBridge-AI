"""Start once and handle an occupied port before invoking Uvicorn."""

import json
import socket
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = "http://127.0.0.1:8000"


def main() -> int:
    with socket.socket() as probe:
        occupied = probe.connect_ex(("127.0.0.1", 8000)) == 0
    if occupied:
        try:
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
            with opener.open(URL + "/openapi.json", timeout=3) as response:
                title = json.load(response).get("info", {}).get("title")
            if title == "SkillBridge AI":
                print("SkillBridge AI is already running at " + URL)
                print(
                    "Open that address in your browser. A second server is unnecessary."
                )
                print(
                    "To apply backend or .env changes, stop the existing server with Ctrl+C first."
                )
                return 0
        except (OSError, ValueError):
            pass
        print(
            "Port 8000 is occupied by another application. Close it before starting SkillBridge."
        )
        return 1
    print("SkillBridge AI - " + URL, flush=True)
    print("Press Ctrl+C to stop.", flush=True)
    try:
        return subprocess.call(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "app.main:app",
                "--app-dir",
                "backend",
                "--host",
                "127.0.0.1",
                "--port",
                "8000",
                "--no-access-log",
            ],
            cwd=ROOT,
        )
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    raise SystemExit(main())

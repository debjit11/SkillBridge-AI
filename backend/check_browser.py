"""Serve an isolated local test app for the lifetime of the browser suite."""

import shutil
import subprocess
import sys
import time
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

import uvicorn

from app.config import ROOT, Settings
from app.main import create_app


def main() -> int:
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Install Node.js first")
    with TemporaryDirectory() as folder:
        settings = Settings(
            _env_file=None,
            sarvam_live=False,
            sarvam_api_key="",
            requests_per_minute=1000,
            skillbridge_db=Path(folder) / "browser.sqlite3",
        )
        server = uvicorn.Server(
            uvicorn.Config(
                create_app(settings), host="127.0.0.1", port=8011, access_log=False
            )
        )
        thread = Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.monotonic() + 20
            while not server.started:
                if not thread.is_alive() or time.monotonic() > deadline:
                    raise RuntimeError("Could not start the test server on port 8011")
                time.sleep(0.05)
            return subprocess.run(
                [node, "node_modules/@playwright/test/cli.js", "test", *sys.argv[1:]],
                cwd=ROOT / "frontend",
                check=False,
            ).returncode
        finally:
            server.should_exit = True
            thread.join(timeout=8)


if __name__ == "__main__":
    raise SystemExit(main())

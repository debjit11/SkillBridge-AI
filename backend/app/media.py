"""Validate browser voice clips and extract text from a local PDF resume."""

import json
import os
import re
import struct
import subprocess
import sys
import threading
import unicodedata
from pathlib import Path

MAX_PDF_BYTES = 3 * 1024 * 1024
_MAX_PAGES = 10
_MAX_TEXT = 60000
_PDF_SLOT = threading.BoundedSemaphore(1)
_INVALID_PDF = "Use an unencrypted text PDF of up to 3 MB and 10 pages."
_INVALID_WAV = "Use a 16 kHz mono 16-bit PCM WAV recording of up to 30 seconds."

# Only these literal labels may leave the machine for interview personalization.
# Every other extracted field is a local preview of untrusted text.
SKILLS = (
    "Python",
    "SQL",
    "Machine Learning",
    "Data Science",
    "Java",
    "JavaScript",
    "TypeScript",
    "C++",
    "React",
    "FastAPI",
    "Django",
    "APIs",
    "PostgreSQL",
    "MySQL",
    "Pandas",
    "NumPy",
    "Scikit-learn",
    "TensorFlow",
    "PyTorch",
    "NLP",
    "Deep Learning",
    "Excel",
    "Power BI",
    "Tableau",
    "AWS",
    "Docker",
    "Git",
    "Statistics",
    "Regression",
    "Classification",
    "Clustering",
    "Data Analysis",
)
_ALIASES = {
    "APIs": r"APIs?",
    "Scikit-learn": r"scikit[- ]?learn|sklearn",
    "Machine Learning": r"machine learning|ML",
    "PostgreSQL": r"PostgreSQL|Postgres",
    "NLP": r"NLP|natural language processing",
    "Power BI": r"Power ?BI",
}
_HEADINGS = {
    "skills": r"(?:technical |key )?skills?|technologies|tools",
    "projects": r"(?:personal |academic |key |selected )?projects?|portfolio",
    "education": r"education(?:al qualifications?)?|academics?|qualifications?",
    "experience": r"(?:professional |work |relevant )?experience|employment(?: history)?|internships?",
    "certifications": r"(?:licenses and )?certifications?|certificates?|courses?",
    "ignore": r"summary|objective|profile|contact|interests|references|languages|awards|achievements",
}
_HEADING = re.compile(
    r"^(?:"
    + "|".join(f"(?P<{key}>{expr})" for key, expr in _HEADINGS.items())
    + r")(?:\s*[:|–-]\s*(.*))?$",
    re.IGNORECASE,
)


def validate_wav(data: bytes) -> None:
    """Accept only the recorder's canonical 44-byte header and raw samples.

    Reject sidecar chunks, padding, false declared durations and hidden trailers
    before any audio bytes leave this computer.
    """
    length = len(data) - 44
    if length <= 0 or length > 16000 * 2 * 30 or length % 2:
        raise ValueError(_INVALID_WAV)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + length,
        b"WAVE",
        b"fmt ",
        16,
        1,
        1,
        16000,
        32000,
        2,
        16,
        b"data",
        length,
    )
    if data[:44] != header:
        raise ValueError(_INVALID_WAV)


def _sections(text: str) -> dict[str, list[str]]:
    text = unicodedata.normalize("NFKC", text)
    result: dict[str, list[str]] = {key: [] for key in _HEADINGS if key != "ignore"}
    for skill in SKILLS:
        pattern = _ALIASES.get(skill, re.escape(skill))
        if re.search(rf"(?<!\w)(?:{pattern})(?!\w)", text, re.IGNORECASE):
            result["skills"].append(skill)
    current = None
    for raw in text.splitlines():
        line = " ".join(raw.split()).strip(" •|–-")
        match = _HEADING.fullmatch(line)
        if match:
            current = next(key for key, value in match.groupdict().items() if value)
            line = match.groups()[-1] or ""
        if not line or current in (None, "ignore", "skills") or "@" in line:
            continue
        if len(result[current]) < 6:
            result[current].append(line[:180])
    return result


def _pdf_worker(data: bytes, validate_only: bool = False) -> str:
    """Run PyMuPDF only in a short-lived interpreter, never in a web worker."""
    import pymupdf

    pymupdf.TOOLS.mupdf_display_errors(False)
    pymupdf.TOOLS.mupdf_display_warnings(False)
    with pymupdf.open(stream=data, filetype="pdf") as doc:
        if (
            not doc.is_pdf
            or doc.needs_pass
            or doc.is_repaired
            or not 1 <= doc.page_count <= _MAX_PAGES
            or doc.xref_length() > 5000
        ):
            raise ValueError(_INVALID_PDF)
        if validate_only:
            return ""
        text = ""
        for page in doc:
            text += page.get_text("text") + "\n"
            if len(text) > _MAX_TEXT:
                raise ValueError(_INVALID_PDF)
    if not text.strip():
        raise ValueError(_INVALID_PDF)
    return text


def _read_pdf(data: bytes, validate_only: bool = False) -> str:
    if (
        len(data) > MAX_PDF_BYTES
        or not data.startswith(b"%PDF-")
        or not data.rstrip().endswith(b"%%EOF")
    ):
        raise ValueError(_INVALID_PDF)
    if not _PDF_SLOT.acquire(timeout=1):
        raise ValueError("Another resume is being processed. Please try again shortly.")
    try:
        # Trusted executable and script only. No file names or PDF content in
        # the command line, temporary files, error messages or environment.
        run = subprocess.run(
            [
                sys.executable,
                "-I",
                str(Path(__file__).resolve()),
                "validate" if validate_only else "extract",
            ],
            input=data,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            env={
                key: os.environ[key]
                for key in ("SystemRoot", "WINDIR")
                if key in os.environ
            },
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            timeout=8,
            check=True,
        )
        text = json.loads(run.stdout)
        if not isinstance(text, str) or len(text) > _MAX_TEXT:
            raise ValueError(_INVALID_PDF)
        return text
    except (OSError, subprocess.SubprocessError, ValueError):
        raise ValueError(_INVALID_PDF) from None
    finally:
        _PDF_SLOT.release()


def validate_pdf(data: bytes) -> None:
    _read_pdf(data, validate_only=True)


def extract_resume(data: bytes) -> dict[str, list[str]]:
    return _sections(_read_pdf(data))


if __name__ == "__main__":
    raw = sys.stdin.buffer.read(MAX_PDF_BYTES + 1)
    if len(raw) > MAX_PDF_BYTES:
        raise SystemExit(1)
    sys.stdout.buffer.write(
        json.dumps(_pdf_worker(raw, sys.argv[1:] == ["validate"])).encode()
    )

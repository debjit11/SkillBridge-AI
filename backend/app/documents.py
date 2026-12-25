"""Cloud document parsing and short-lived quiz state."""

import hashlib
import json
import time
from uuid import UUID

import httpx
from pydantic import BaseModel, Field, model_validator

from .media import validate_pdf
from .provider import ProviderError


class DocumentReply(BaseModel):
    summary: str
    explanation: str
    question: str
    option_a: str
    option_b: str
    option_c: str
    answer_letter: str
    rationale: str
    relevant: str

    def quiz(self):
        try:
            relevance = {"yes": True, "no": False}[self.relevant.strip().lower()]
            return DocumentQuiz(
                summary=self.summary,
                explanation=self.explanation,
                question=self.question,
                options=[self.option_a, self.option_b, self.option_c],
                correct={"A": 0, "B": 1, "C": 2}[self.answer_letter.strip().upper()],
                relevant=relevance,
                rationale=self.rationale,
            )
        except (KeyError, ValueError):
            raise ProviderError(
                "The generated quiz was incomplete. Try another excerpt.", 502
            ) from None


class DocumentQuiz(BaseModel):
    summary: str = Field(min_length=1, max_length=1000)
    explanation: str = Field(min_length=1, max_length=2000)
    question: str = Field(min_length=1, max_length=500)
    options: list[str] = Field(min_length=3, max_length=3)
    correct: int = Field(ge=0, le=2)
    rationale: str = Field(min_length=1, max_length=800)
    relevant: bool

    @model_validator(mode="after")
    def distinct_answers(self):
        if len({v.strip().casefold() for v in self.options}) != 3 or any(
            not 0 < len(v.strip()) <= 300 for v in self.options
        ):
            raise ValueError("Invalid answer choices")
        return self


def file_type(raw):
    if not raw or len(raw) > 3_000_000:
        raise ProviderError("Choose a document up to 3 MB.", 413)
    for magic, ext, mime in [
        (b"%PDF-", "pdf", "application/pdf"),
        (b"\x89PNG\r\n\x1a\n", "png", "image/png"),
        (b"\xff\xd8\xff", "jpg", "image/jpeg"),
    ]:
        if raw.startswith(magic):
            if ext == "pdf":
                try:
                    validate_pdf(raw)
                except ValueError:
                    raise ProviderError(
                        "Invalid, encrypted or oversized PDF.", 422
                    ) from None
            elif ext == "jpg" and not raw.endswith(b"\xff\xd9"):
                raise ProviderError("Incomplete JPEG.", 422)
            elif ext == "png" and (raw[12:16] != b"IHDR" or raw[-8:-4] != b"IEND"):
                raise ProviderError("Incomplete PNG.", 422)
            return ext, mime
    raise ProviderError("Choose a PDF, JPEG or PNG document.", 415)


def extract(provider, raw, lang, owner, purpose):
    ext, mime = file_type(raw)
    identity = hashlib.sha256(f"{owner}:{purpose}:{lang}:".encode() + raw).digest()

    def process():
        base = "https://api.sarvam.ai/doc-ai/v1/job"
        deadline = time.monotonic() + 55
        with httpx.Client(
            headers={"api-subscription-key": provider._key},
            transport=provider._transport,
            trust_env=False,
        ) as client:

            def request(method, path, **kwargs):
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise ProviderError("Document processing timed out.", 504)
                with client.stream(
                    method, base + path, timeout=min(remaining, 12), **kwargs
                ) as response:
                    if response.status_code not in (200, 201):
                        provider._check_status(response.status_code)
                    body = bytearray()
                    for chunk in response.iter_bytes():
                        if (
                            len(body) + len(chunk) > 4_000_000
                            or time.monotonic() > deadline
                        ):
                            raise ProviderError(
                                "Document results exceeded the processing limit.", 413
                            )
                        body.extend(chunk)
                    return json.loads(body)

            provider._reserve("/doc-ai/v1/job/parse")
            job = request(
                "POST",
                "/parse",
                files={"file": ("document." + ext, raw, mime)},
                headers={"Idempotency-Key": str(UUID(bytes=identity[:16]))},
                data={"language": lang + "-IN", "output_format": "md"},
            )
            path = "/" + str(UUID(job["job_id"]))
            for _ in range(18):
                status = request("GET", path + "/status")["status"]
                if status == "completed":
                    result = request("GET", path + "/results")
                    text = "\n".join(
                        block["text"]
                        for doc in result["documents"]
                        for page in doc["pages"]
                        for block in page["blocks"]
                        if isinstance(block.get("text"), str)
                    ).strip()
                    if not text:
                        raise ProviderError("No readable text found.", 422)
                    return text[:6000]
                if status not in (
                    "pending",
                    "processing",
                    "running",
                    "in_progress",
                    "queued",
                ):
                    raise ProviderError(
                        "Document processing did not complete. Try a clearer scan.", 422
                    )
                time.sleep(2)
            raise ProviderError("Document processing timed out.", 504)

    try:
        return provider._once(identity, process, cache=False)
    except (ValueError, TypeError, KeyError, AttributeError, httpx.HTTPError):
        raise ProviderError(
            "Could not read the document service response.", 502
        ) from None

# Local REST API

For hosted use, send same-origin requests with the browser cookie. The demo header switches profiles within that browser. The hosted health probe is GET /healthz. PDF upload is restricted to local installations.

## Local installation

Base URL is `http://127.0.0.1:8000/api`. See [Swagger](http://127.0.0.1:8000/docs) for interactive request models and [OpenAPI](http://127.0.0.1:8000/openapi.json) for the machine-readable contract. The browser app is bundled locally. Swagger UI's default documentation assets may need internet access. The raw OpenAPI JSON is local.

JSON is the default. Use `X-Demo: 1` to address the sample learner. Omit it for the personal learner. This selects a local profile without authenticating anyone. Never expose these routes to a network. Language values are `en`, `bn` and `hi`. Course slugs are `python`, `sql` and `ml`. The communication concept is shared by HR and English practice.

| Method and path relative to /api | Purpose |
|---|---|
| GET `/health` | Health, live-mode flag, attempted and allowed calls, roles and scenarios |
| POST `/help` | Product feature Q&A. Accepts language, question up to 600 characters and up to four previous question/answer pairs. Returns answer. No learner profile required. Uses the existing Sarvam quota and reports provider errors |
| GET, PUT `/profile` | Current profile or null, create or update profile |
| PUT `/settings` | Save language, light/dark theme and large text |
| DELETE `/profile` | Permanently clear active learner and dependent records, returns 204 |
| POST `/demo` | Create or reuse a labeled Bengali demo, independent of active header |
| GET `/courses` | Localized courses, concepts and prerequisite edges |
| GET `/diagnostic?language=bn` | Remaining diagnostic tasks with options and slugs |
| GET `/lessons/{slug}?language=hi&level=1` | Local lesson, worked example, practice and quiz |
| POST `/lessons/generate` | Optional Sarvam tutor, accepts slug, language and optional query of up to 400 characters |
| POST `/assessments` | Grade diagnostic, practice or quiz, returns 201 with score, feedback, solution, mastery and any SQL table |
| GET `/recommendations` | Next concept slug and reason |
| GET `/dashboard`, `/skill-dna`, `/analytics` | Shared evidence snapshot with concepts, history, mistakes, interview summaries and daily totals |
| GET `/history` | Most recent assessment first, with before/after estimates |
| GET `/revisions` | Concepts with due dates. Compare against dashboard today in IST |
| POST `/resume` | Multipart `file`, PDF up to 3 MiB and ten pages. Returns local skills and extracted sections |
| POST `/interviews` | Begin interview, returns 201 with ID and current question |
| GET `/interviews/{id}` | Active question, answered turns, evaluations and final score when complete |
| POST `/interviews/{id}/answers` | Submit question ID, request ID and answer. Returns 201 with updated session |
| GET `/english/{scenario}?language=bn` | Opening line and recent turns |
| POST `/english` | Scenario, language, request ID and English answer. Returns chat with correction and vocabulary |
| POST `/speech/transcribe?language=bn` | Multipart `file`, canonical mono 16-bit 16 kHz PCM WAV up to 30 seconds. Returns transcript |
| POST `/speech/speak` | JSON with language and text up to 2,000 characters. Returns binary `audio/wav` |

### Example bodies

Create a local profile with PUT `/profile`.

```json
{"name":"Ananya","language":"bn","education":"Undergraduate","goal":"Data Scientist","course":"ml","experience":"beginner","target":5,"theme":"light","large":false}
```

Read `/diagnostic?language=bn` and submit the exact chosen option as `answer` with POST `/assessments`. The reserved `__unsure__` value is accepted for diagnostics. Each attempt gets a fresh 8–64 character request ID containing letters, digits and hyphens. Preserve the same ID on a network retry. Duplicate IDs return 409. The UI uses a UUID.

```json
{"slug":"learning-types","language":"bn","level":1,"part":"diagnostic","answer":"Supervised","hint":false,"request_id":"example-diagnostic-01"}
```

Create a one-turn interview with POST `/interviews`. Role must be an exact value from health. Use allowed résumé skill labels only. Other options are `kind` technical or hr, difficulty 1–3, count 1–5 and experience beginner, intermediate or advanced.

```json
{"role":"Data Scientist","language":"bn","experience":"beginner","difficulty":2,"kind":"technical","count":1,"skills":["Python"]}
```

POST to `/interviews/{id}/answers` using the returned `current.id` in place of the sample number.

```json
{"request_id":"example-interview-01","question_id":1,"answer":"আমি জানি না"}
```

A finished interview has `current=null`, a numeric `score` and `history[].evaluation`. Inspect `/recommendations` and `/skill-dna` to follow the gap to a lesson. An evaluation source of `local` means local mode, `sarvam` means validated provider data and `fallback` means local handling after a failed live request.

### Failures

Errors use a safe `detail` message. Status 403 rejects disallowed origins, 404 indicates missing resources, 409 indicates duplicates or stale questions, 413 rejects size problems, 415 rejects media types, 422 rejects data and 429 limits usage. Upstream failures may return 502 or 503. Charges may accrue on upstream attempts even if no valid result is received. Do not retry repeatedly. Use a text activity or the local lesson when speech or generation is unavailable.

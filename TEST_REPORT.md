# Verification report

## Day 4 verification

240 backend tests passed, one PostgreSQL check skipped. Six unit tests passed. Nine browser cases passed together, and one new revision handoff case passed separately. TypeScript, production build and Ruff passed. The model response and browser tutor routes were mocked. See [Day 4](DAY_4_PROGRESS.md) for access limits.

## Current local review

- Backend full suite: 237 passed, one optional PostgreSQL restart check skipped, 95% coverage. After adjusting first-practice difficulty, the targeted API and progress suites passed all 34 tests.
- Frontend: six unit tests passed. TypeScript and Vite production build passed with a chunk size warning.
- Isolated Chrome suite: seven passed initially. The Bengali interview recovery failed at the recommended level and the following navigation case timed out. Both passed on a fresh run after the first-observation correction.
- A dedicated recovery-button assertion exposed an interview navigation race. After refreshing evidence before showing results and targeting the confirmation toast, the complete profile-to-reset browser case passed.
- External calls in automated tests used mocks. Prism probability validation covers a valid distribution and an invalid one. The public model catalog lists standard access. Live inference, physical microphone quality, hosted restart and deployed feature checks remain pending.
- Static checks covered same-origin API routing, secure hosted cookies, SQL limits, isolated PDF parsing, credential markers in the frontend build and ignored environment files. Hosted completed-response caching is disabled. Daily limits count attempts, not pages or account balance.

## Historical results

**Local run on 24 December 2026** · Windows x64 · Python 3.13.5 · Node.js 22.12.0 · npm 11.4.2 · installed Chrome in headless mode

## Tutor fix verification

The follow-up run passed **220 backend tests** in 30.39 seconds with 99% statement coverage, **6 component tests** and **5 Playwright tests** in Chrome. Ruff and the production build passed. The new cases verify strict lesson schema requests, validated fenced JSON, cache reuse, truncated responses, missing fields, whitespace-only output, hidden reasoning, no extra attempt after invalid content and a browser transition from 19/20 to 20/20 with a labeled local example. The restarted local server returned HTTP 200 for the updated Loops lesson. Provider responses were mocked. The original provider payload was not retained, and live generation remains unverified by this suite.

## Initial build checks

### Feature help and UI follow-up

Targeted verification passed 20 backend API tests, including feature help without a profile, strict input validation, product context and cached answers. The production build and Ruff checks passed. A Chrome test passed feature help opening, sending a mocked Sarvam question, rendering the answer, closing with Escape and fitting a 390-pixel mobile viewport. Running start.bat with SkillBridge already listening now exits successfully with its URL. These checks used mocked AI responses and did not consume provider requests.

| Check | Result |
|---|---|
| Windows `setup.bat` | Passed using the project environment and cached npm packages after initial package download. Installed 303 frontend packages and built the application |
| Windows `start.bat` | Passed. React build served with FastAPI at http://127.0.0.1:8000 |
| Local HTTP smoke | `/`, `/api/health`, `/api/profile`, `/docs`, `/openapi.json` and `/dna` returned HTTP 200. Personal profile null, live mode false, usage zero |
| `python -m pytest -q --cov=app --cov-report=term-missing` from backend | **215 passed** in 17.20 seconds. 1,400 measured statements, 14 missed, **99%** statement coverage |
| `ruff check backend` and `python -m pip check` | Passed. No broken Python package dependencies |
| `npm.cmd run build` from frontend | Passed TypeScript strict checks and Vite production bundling. Interview and analytics modules load separately |
| `npm.cmd test` | **6 passed** in one Vitest file |
| `npm.cmd run e2e -- --timeout=25000` | **4 passed** in Chrome, one worker. The test server shut down and the temporary database was released |

Run the commands in [README](README.md) to reproduce. The default Playwright timeout is 45 seconds. A Windows test runner starts its own Uvicorn worker on port 8011, forces live mode off and waits for startup before opening Chrome. Use the npm script for isolation.

## Journey evidence

| Journey | Verified behavior |
|---|---|
| Onboarding and assessment | Profile creation, exact diagnostic choices, unsure answers, progress persistence after restart, separate sample data |
| Technical study | 30 concepts, three levels, three languages, practice and quiz contracts. Correct and incorrect Python predictions, hint effects, locked prerequisites, SQL sample results and rejected statements |
| Interview and résumé | Synthetic text PDF with a prompt-like phrase, bounded file parsing, skill allowlist, all roles and language combinations, follow-ups, scoring dimensions and stale question handling |
| Learn from a mistake | Miss overfitting in Bengali, see weak node and corrective recommendation, load localized explanation, answer correctly, resolve notebook entry and change revision interval |
| Voice | Real browser MediaRecorder with a silent test stream, decoding, WAV conversion, mocked Bengali and Hindi transcripts, editing, submission and replay availability. Separate server tests inspect multipart uploads and mocked provider responses |
| Workplace English | Local grammar correction and follow-ups, language-specific explanations, long input handling, mocked AI recommendations, duplicate cost protection |
| Failure behavior | Missing key, malformed provider JSON, invalid credentials, timeouts, exhausted credits, rate limits, file rejection, duplicate submission, microphone denial, unsafe text displayed literally |
| UI | Desktop 1440 × 960 and mobile 390 × 844 screenshots inspected, including Bengali demo, SQL table, knowledge map and dark charts. Checked horizontal overflow on captured browser views |
| Privacy | Profile reset and cascading history deletion, no visible real learner evidence in the startup database. The compiled bundle scan found no provider header, key variable, private-key marker or direct provider endpoint |

## Issues corrected during verification

- SQLAlchemy autoflush initially tried to insert a mastery row before computing its first score. The insert now follows scoring.
- Provider calls for repeated English attempts could precede duplicate detection. Duplicate checks now run before interview or conversation evaluation.
- Selected the actual local font entry point, aligned the language selector and split large frontend routes.
- The first browser test expected a text field in a multiple-choice lesson. It now selects the visible answer. The browser harness also owns the life cycle of the local test server on Windows.

## Test boundaries

No live provider calls were made. Live mode was disabled throughout. The voice tests exercise transport, recording and UI behavior with silence and test responses. There is no claim about recognition accuracy, speaker quality, real microphone behavior or external service latency. No GPU training, public deployment, large-scale performance test, formal accessibility audit or independent language review was performed. Backend tests emitted one Starlette deprecation warning about HTTPX in TestClient. The pinned versions passed.

## Hosting preparation
Frontend build and isolated navigation test passed. Backend suite had 222 passes and a Windows sandbox failure starting temporary PostgreSQL. Both hosting tests then passed outside the sandbox using disposable PostgreSQL 18, including restart persistence. Ruff passed. Docker daemon unavailable. No deployment yet.

## 29 December 2026 — Provider response validation

The mocked chat tests now cover JSON null and an array containing an otherwise valid lesson. Both cases returned the expected 502 provider error. All 52 tests in `backend/tests/test_provider.py` passed, and Ruff passed for that file.

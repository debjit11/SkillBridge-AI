# Architecture and learning policy

The optional Render deployment serves the same frontend and API over HTTPS with PostgreSQL persistence. A hashed browser token maps each visitor to separate learner and demo records. SQL practice still uses disposable SQLite datasets.

## Local installation

SkillBridge AI runs on a trusted Windows computer. One Uvicorn worker serves the compiled application, local JSON endpoints and audio responses on loopback. The learner and sample profiles have separate records. The SQLite file and provider quota belong to the installation.

## Code map

| Area | Ownership |
|---|---|
| `frontend/src/main.tsx`, `shared.tsx`, `api.ts` | Routing, accessible controls, theme, language, query cache and HTTP errors |
| `Home.tsx` and `Illustration.tsx` | Landing, locally drawn tutor, profile, settings and responsible use |
| `Academy.tsx`, `Interview.tsx`, `Voice.tsx` | Assessment, practice, coaching, editable voice capture and playback |
| `Progress.tsx` and `Analytics.tsx` | Evidence, skill map, mistake notebook, flashcards and charts |
| `backend/app/main.py`, `schemas.py`, `responses.py` | HTTP boundary, dependency injection, request and public response validation |
| `config.py` and `db.py` | Private settings, session scope, normalized models and catalog seeding |
| `content_*.py`, `curriculum.py` and `sql_lab.py` | Authored multilingual lesson catalog, answer keys and constrained grading |
| `adaptive.py` and `learning.py` | Mastery estimates, progression, lesson caching, revision and learner history |
| `coaching.py`, `interview.py` and `conversation.py` | Session state, question planning, local grading, model prompts and role-play |
| `media.py` and `provider.py` | PDF worker, WAV validation, Sarvam transport, quota and in-memory cache |

## One mistake, one evidence trail

```mermaid
sequenceDiagram
    participant L as Learner
    participant C as Coach
    participant A as Adaptive engine
    participant D as SQLite
    L->>C: Review and submit an answer
    C->>C: Evaluate the assigned concept and four rubric dimensions
    C->>A: Raw score, concept, difficulty and gap
    A->>D: Save attempt, before/after estimate and due date
    alt Score below 70
        A->>D: Save mistake and prepare localized lesson
        D-->>L: Show gap, skill map and recommended practice
    end
    L->>A: Submit follow-up exercise
    A->>D: Recalculate mastery and reschedule
    D-->>L: Show change and improved status
```

The learner chooses a focus course. Its first three foundation checks form the diagnostic. The profile stores completion and the next visit can resume missing checks. **Not sure** supplies zero evidence. Unattempted topics have no numeric score. The course roadmap blocks new topics if any direct prerequisite is below 45 or unassessed. Direct practice and interview remediation allow independent study of any topic. A successful quiz marks the lesson complete. The mastery estimate remains separate.

### Mastery formula

Each assessment produces a raw score between 0 and 100. Let `d` denote difficulty from 1 to 3. Let `r` be the prior consecutive miss count, used only when the most recent assessment of the concept was in the same activity type on the current IST day. Prior evidence enters through a rolling update.

```text
evidence = min(100, raw × (0.92 + 0.05 × (d − 1)))
evidence = evidence × (0.80 if hint else 1.00) × (1 − 0.08 × min(r, 3))
first estimate = round(0.42 × 40 + 0.58 × evidence)
later estimate = round(0.58 × previous + 0.42 × evidence)
```

A first correct advanced answer yields at most 75. One missed interview answer yields 17. A fresh correct foundation exercise after that interview moves the estimate to 48. The skill map reports confidence from evidence count, low below 3 answers, medium at 3–4 and high at 5 or more. These are descriptive indicators with no statistical calibration.

| Score | State | Recommended level | Review after |
|---|---|---|---|
| No evidence | Unassessed or locked | Foundation | No appointment |
| 0–44 | Weak | Foundation | 1 day |
| 45–79 | Developing | Standard | 3 days |
| 80–100 | Mastered | Advanced | 7 days, or 14 after at least three consecutive successes |

Every response replaces the previous due date. A raw score of 70 or higher counts as a success and resolves outstanding notebook entries for that concept. Earlier entries and estimates remain visible. The priority order is the newest unresolved mistake, due reviews, weak topics in the focus course, then the first unassessed unlocked topic. Two consecutive misses can move a weak prerequisite ahead of that mistake. The least-developed focus topic is the fallback. Overall mastery averages assessed concepts only. Streaks count consecutive IST dates ending today or yesterday.

### Interview and speaking rubric

Question selection maps each turn to a catalog concept before asking for any generated text. Data Scientist technical sessions open on overfitting. The engine considers role, skill labels, prior questions and relevant follow-ups. Difficulty increases by one at 80 or above, decreases by one below 50 and stays within 1–3. The model cannot change the assigned concept or directly set mastery.

Local interview checks look for three multilingual evidence cues A, B and C. HR checks use situation, action and outcome. Accuracy is 50 times the sum of A and B, understanding is 50 times B and C, relevance gives 50 per hit up to 100 and completeness is the percentage of three cues present. Live evaluation supplies four validated component marks. The server averages the four dimensions equally for each answer and averages answers equally for the interview. A local phrase can match despite negation. A new paraphrase may go unrecognized.

Workplace conversations use one communication node, including HR evidence. The local coach considers a sentence frame, a relevant phrase, a specific detail and a sentence without a recognized grammar error. Each contributes 25 points. The live prompt requests the same dimensions. Accent, pronunciation and personal characteristics are excluded. The recent eight turns are displayed per scenario and up to three prior turns are sent for live role-play.

## Storage and failure behavior

- SQLite foreign keys link users, profiles, preferences, skills, courses, concepts, prerequisite edges, localized lesson cache, learning sessions, assessments, questions, answers, mastery, history, mistakes, reviews, interviews, evaluations and dialogues. The separate `api_usage` table stores provider attempt metadata.
- Write requests are serialized on a single local worker. A request-scoped SQLAlchemy transaction commits evidence and derived state together. A unique activity request ID prevents recording the same submission twice. Interview question IDs also prevent answering stale questions.
- Usage reservations commit in a separate short transaction before each upstream attempt. The quota survives network errors, restarts and learner deletion. Provider failure can fall back to a labeled local rubric. Speech and generated lesson failures leave typed practice available.
- The authoritative content catalog lives in Python. Cache keys are concept, language and level. If changing course text, invalidate matching cached lesson rows as part of a future migration. Back up before schema changes. A formal migration runner is outside this local release.

## Evaluation boundaries

No model is trained on this installation. The deterministic rubric is a reproducible baseline. Fixtures include independent SQL datasets and generated provider responses. No empirical accuracy or learning-gain claims follow from test coverage. For a later validation study, obtain consent, remove identifiers, split by learner, hold out later sessions chronologically, keep paraphrases of each question together and compare independent bilingual graders with both local and AI scoring. Measure concept agreement, missed gaps, language disparities and overconfident mastery. Keep the local baseline available by disabling live mode.

## Day 4 routing

The tutor retains its primary 105B answer. An explicit alternative request uses the same backend budget and HTTP client with GLM-5.3 Flash. Revision tools handle authorized WAV exports and study briefs in the browser.

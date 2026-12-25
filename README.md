# SkillBridge AI

**Learn without language barriers.** A multilingual learning platform for Indian students and job seekers, built for the *Learn a New Skill* track of the Sarvam AI Year-End Hackathon 2026.

[Open the public app](https://skillbridge-ai-6pjp.onrender.com/) · SoloNeuron · [Day 2 checks](DAY_2_PROGRESS.md)

### Try one lesson

The public URL serves the earlier build until a redeploy. For Day 2 run `setup.bat` then `start.bat` on Windows. Live features require the backend settings below.

1. Choose **Start learning**, Python and Tamil, then finish the three diagnostic questions. **Explore demo** opens a separate sample profile without registration.
2. Open a lesson and choose **Generate explanation**. For Loops, try “Explain range(3)”. Listen, then type or record an answer to the generated question. Review the transcript before sending it for feedback.
3. Complete **Scored practice**. Check AI Skill DNA and the next recommendation, then reload in the same browser. AI feedback is coaching. Only the existing graded activities change mastery.

English, Hindi and Bengali have local content. Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Odia use English local material with optional AI lessons, interview coaching, speech and Mayura translation. All ten regional codes passed mocked API checks. Live checks covered Tamil tutoring, review and speech plus Bengali translation only. Programming terms are requested in English.

## Problem

An interview can expose a missing concept without telling a learner how to fix it.

## Solution

SkillBridge connects each response to a skill map, a short lesson in the learner's preferred language, a new exercise and a scheduled review. The dashboard shows the evidence behind those recommendations.

![Dashboard with a sample learner](docs/images/dashboard.png)

**Try the demo** — Choose **Explore demo**, open **AI Skill DNA**, select a topic and inspect the practice history. Use **Start learning** to try a fresh assessment.

[Day 1 verification](DAY_1_READINESS_REPORT.md) · [Sarvam feedback](SARVAM_FEEDBACK.md) · [Progress update](HACKATHON_UPDATE_DAY_1.md)

## Start on Windows

Use Windows, Python 3.13 with the `py` launcher, Node.js 22.12 or compatible later LTS, and a current Chrome or Edge browser. Initial installation downloads packages. No GPU, global package installs, account, cloud infrastructure or API key is needed for local study.

In PowerShell at the project root, run the following commands.

```powershell
.\setup.bat
.\start.bat
```

Open [SkillBridge AI](http://127.0.0.1:8000) or [Swagger UI](http://127.0.0.1:8000/docs). Use **Start learning** for an empty profile or **Explore demo** for a separate Bengali profile with three clearly labeled seed records. Stop with Ctrl+C. After setup, only `.\start.bat` is needed. This command runs one loopback Uvicorn process that serves both the compiled React app and API. Rebuild after editing the frontend.

**Manual equivalent**

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.lock
Set-Location frontend
npm.cmd ci
npm.cmd run build
Set-Location ..
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --no-access-log
```

For frontend hot reload, keep the API running and use `Set-Location frontend` then `npm.cmd run dev` in a second terminal. Open [Vite](http://127.0.0.1:5173). Its `/api` proxy targets port 8000. Keep both servers on loopback.

The API creates `runtime/learning.sqlite3` on first startup. Course definitions and prerequisite edges are seeded idempotently. Lessons are cached by concept, language and level. The two profiles share the installation's daily provider budget. The demo switch is per browser tab. **Settings → Delete profile and history → Permanently delete** clears the active profile, including its answers, history, revision and scores. Usage counts survive deletion. Stop the app before making a private database backup. Never include a real database in a submission.

## Key features

- **Feature help** opens from Help at the bottom right on every page. Ask Sarvam where to find a feature or how to use it. It uses the product guide and recent chat turns. Questions share the installation's daily limit. Chat turns stay in browser memory.
- **Starting twice** now detects the running SkillBridge server and prints its address. Stop the existing terminal with Ctrl+C before starting again when backend or environment settings change.

- **Assess and learn** in English, বাংলা or हिन्दी. Three diagnostic questions identify a starting point. The roadmap distinguishes unassessed, prerequisite-blocked, weak, developing and mastered topics. Change language in the top bar.
- **Build skills** across 11 Python, 11 SQL and 8 machine learning lessons. Each has an objective, explanation, analogy, example, practical task, knowledge check, hints and feedback. Three levels provide 180 distinct questions across 30 concepts, localized into three languages.
- **Practise safely.** Python uses fixed predictions and token completions. SQL compares query results on two isolated sample databases. Try `SELECT name FROM students` in the foundation SELECT exercise.
- **Rehearse interviews** with six job roles, technical or HR questions, one to five turns, optional local résumé parsing and four-part feedback. Continue unfinished interviews from history. A missed concept prepares a matching lesson and links back to the original question.
- **Speak at work** in seven English role-plays with corrective examples, vocabulary and explanations in the chosen language. Typing works throughout.
- **Review the evidence.** Select a node in AI Skill DNA to inspect prerequisite links, mastery changes and mistakes. The revision center includes due work and personal flashcards. Analytics shows six charts with text data alternatives. Targets count submitted answers per IST calendar day.

## AI Skill DNA and adaptive learning

Each topic starts unassessed. After an answer, the scoring rules combine previous evidence with the new result, difficulty, hint use and retries. The first update uses a starting estimate of 40. An unanswered topic has no displayed score. Skill DNA shows the changes and related prerequisites so a learner can inspect why a topic needs work.

| Practice estimate | Next difficulty | Review interval |
|---|---|---|
| Below 45 | Level 1 | 1 day |
| 45–79 | Level 2 | 3 days |
| 80–100 | Level 3 | 7 days, rising to 14 after a streak of three |

The dashboard prioritizes an unresolved mistake. After repeated misses it can recommend a weak prerequisite first. Otherwise it looks for due reviews, weak topics and new unlocked lessons. These estimates guide practice and have no validated hiring or accent interpretation.

![AI Skill DNA with synthetic practice evidence](docs/images/dna.png)

<details>
<summary>Mobile demo with sample data</summary>

<img src="docs/images/demo-mobile.png" width="300" alt="SkillBridge mobile demo">

</details>

## Technology stack and architecture

```mermaid
flowchart TD
  Browser["React / TypeScript / Vite"] --> API["FastAPI / Uvicorn"]
  API --> Learning["Assessment, Skill DNA and revision"]
  API --> Coach["Interview and workplace coaching"]
  Learning --> SQL["Disposable SQLite practice databases"]
  Learning --> DB["SQLAlchemy / SQLite locally or PostgreSQL on Render"]
  Coach --> DB
  API -->|local only| PDF["PyMuPDF worker"]
  PDF -->|allowlisted skills| Coach
  API --> Voice["Speech and tutoring"]
  Voice --> Adapter["Optional Sarvam REST adapter"]
  Coach --> Adapter
  Adapter -->|only when enabled| Cloud["Chat / Saaras / Bulbul / Mayura / Dictate"]
  Adapter -->|usage counts| DB
```

The interface uses React Router, TanStack Query, Tailwind CSS, custom SVG and CSS, Framer Motion, Lucide and Recharts. Fonts ship locally. Python services use Pydantic, SQLAlchemy, PyMuPDF, HTTPX, FastAPI and Uvicorn. [Architecture and scoring](ARCHITECTURE.md) and [API reference](API_DOCUMENTATION.md) explain the contracts.

## Sarvam AI integrations and configuration

**Local mode is the default.** Lessons, assessment grading, revision, rubric-based interviews, English exercises and analytics run without an API key. Local coaching is labeled and uses a finite phrase checklist. There is no fake voice or invented AI response in the learner app. Automated tests mock the provider.

If you already have authorized Sarvam access and want to use available credits, edit the private `.env` next to this README. For a fresh installation, create it only if missing.

```powershell
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

Keep `.env.example` blank in the key field. Supply `SARVAM_API_KEY` only in `.env`, set `SARVAM_LIVE=true` there and restart the server when you want to enable live calls. Avoid sharing the file or pasting keys into commands. Check the [Sarvam dashboard](https://dashboard.sarvam.ai/) first. Live requests may consume billable credits. Keep live mode disabled to guarantee zero provider use.

| Setting | Default | Purpose |
|---|---|---|
| `SARVAM_LIVE` | false | Explicit external request opt-in |
| `SARVAM_API_KEY` | empty | Backend-only subscription credential |
| `SARVAM_DAILY_LIMIT` | 20 | Maximum attempted calls across services per IST day, including retries. Zero disables live mode |
| `SARVAM_TIMEOUT` | 25 | HTTPX timeout in seconds per network operation |
| `REQUESTS_PER_MINUTE` | 120 | Local API request limit per server process |
| `DATABASE_URL` | empty | PostgreSQL connection string for hosted use |
| `RENDER_EXTERNAL_HOSTNAME` | supplied by Render | Enables hosted origin checks and per-browser profiles |
| `SKILLBRIDGE_DB` | `runtime/learning.sqlite3` | Optional path for a separate local database |

- [Sarvam chat v2](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) uses `sarvam-105b-conversations` for short tutor replies with a [strict JSON schema](https://docs.sarvam.ai/api/token-factory/chat-completions). Interview and role-play coaching use `sarvam-105b` with JSON mode and low reasoning effort. Both paths validate responses with Pydantic and cap output at 1,200 tokens.
- If the tutor cannot obtain a complete, valid answer, it displays the error alongside a labeled local study guide. The usage counter includes failed attempts. The limit resets at midnight IST. Refresh the page after the reset. Restart the server to load changes made to `.env`.
- [Mayura](https://docs.sarvam.ai/api-reference/text/translate-text) translates English lesson explanations and scored feedback up to 1,000 characters on demand for the eight English-fallback languages. The original stays visible.
- [Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) optionally cleans up a recording instead of using the default transcript. Check technical terms before submission. Only select it for speech you want processed by Sarvam.
- [Saaras REST](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api) uses `saaras:v4` for editable transcription. The browser converts recordings to 16 kHz mono PCM WAV. Recording stops at 29 seconds. The server accepts at most 30 seconds.
- [Bulbul REST](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api) uses `bulbul:v3` and 16 kHz WAV. The [voice guide](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/bulbul-v3-best-practices) informs English `en-IN` / Ishita, Bengali `bn-IN` / Roopa and Hindi `hi-IN` / Priya.

Use **Listen**, **Pause**, **Replay** and **Record answer** when live mode is configured. The browser asks for microphone access on demand. Inspect and correct text before submission. Sarvam receives the selected text or recording and the relevant coaching context when enabled. Disable live mode and restart to return to local coaching. [Security review](SECURITY_REVIEW.md) details storage and safeguards.

## Verification

Run from the project root after setup. The browser suite uses the built app, a fresh temporary database and port 8011. It requires installed Chrome. Set `$env:PW_CHANNEL='msedge'` for Edge in the current PowerShell session instead.

```powershell
.\.venv\Scripts\ruff.exe check backend
Set-Location backend
..\.venv\Scripts\python.exe -m pytest -q --cov=app
Set-Location ..\frontend
npm.cmd run build
npm.cmd test
npm.cmd run e2e
```

[Earlier local test report](TEST_REPORT.md) · [Three-minute demo](DEMO_SCRIPT.md) · [Manual publication guide](GITHUB_PUBLICATION.md)

For the optional PostgreSQL integration test, install the PostgreSQL binaries, set `PG_BIN` to their bin directory and install `psycopg[binary]>=3.2,<4` in the virtual environment. Run pytest from the backend directory. The test starts a disposable loopback cluster.

## Known limitations and future improvements

Local mode shares one personal profile per installation. On Render, a secure browser cookie identifies the learner. Clearing it loses access to that profile. There is no cross-device recovery. Before wider rollout, add recovery, per-visitor quotas, versioned migrations and tested backup restoration.

Local phrase checks can miss paraphrases or negation. Practice scores have no hiring or pronunciation validity. These estimates have not been calibrated against independently graded learner outcomes. The fixed exercise bank can be memorized. Some technical labels, role names and validation messages remain in English. Résumé extraction handles text PDFs with conventional section headings, without OCR. Live voice quality, latency and model behavior need separate validation with authorized access. Future work includes native-speaker review, expanded exercises, a larger graded evaluation set and testing with assistive technologies.

## Public hosting on Render

Use the included render.yaml Blueprint and set DATABASE_URL to a Neon PostgreSQL connection string with TLS enabled. The app is open to anyone with the URL. A browser cookie keeps each learner’s progress separate. Returning in a different browser or clearing cookies starts a new profile.

The Blueprint defaults to live Sarvam disabled. For live operation set SARVAM_LIVE=true, SARVAM_API_KEY as a secret and SARVAM_DAILY_LIMIT in Render. Keep the existing DATABASE_URL. PDF upload is local-only. Never upload your local .env, runtime folder or SQLite database. The local Windows launcher still defaults to SQLite.

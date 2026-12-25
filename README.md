# SkillBridge AI

**Learn Python, SQL and machine learning in a language you’re comfortable speaking.** Practise a concept, explain it aloud and see which skill to work on next.

**[Open the live app](https://skillbridge-ai-6pjp.onrender.com/) · [90-second demo script](DEMO_SCRIPT.md) · [Run locally](#run-locally) · [Architecture](ARCHITECTURE.md)**

SoloNeuron · Sarvam AI Year-End Hackathon 2026 · Learn a New Skill

![Kannada dashboard showing sample mastery, daily progress, a recommended lesson and the Skill DNA map](docs/images/dashboard-kannada.png)

*Sample learner · Kannada dashboard in light mode. Choose **Explore demo** to try the app without registering.*

## Try a lesson in 90 seconds

1. **Choose your starting point.** Open **Explore demo** for sample progress, or select **Start learning**, pick Python and complete three short checks.
2. **Switch languages.** Use the globe menu at the top. Try ಕನ್ನಡ (Kannada). The main navigation and dashboard labels change immediately.
3. **Open a lesson.** In Skills academy, try Loops. With live AI available, the lesson translates automatically. Expand **English original** to compare the two versions.
4. **Ask the tutor.** Enter `Why does range(3) stop before 3?` and choose **Generate explanation**. Listen to the explanation, then answer the practice question by voice or text. Edit the transcript before sending it for feedback.
5. **Check your progress.** Complete a scored exercise, open **AI Skill DNA** and inspect the evidence behind your next recommendation. Reload in the same browser to return to your profile.

> **AI practice and scored exercises serve different purposes.** The tutor gives coaching and follow-up questions. The graded activities supply the evidence used to update your skill map.

## Languages and voice

| Language choices | What changes |
|---|---|
| English · বাংলা (Bengali) · हिन्दी (Hindi) | Built-in lessons and exercises work locally, even with live AI disabled. |
| தமிழ் (Tamil) · తెలుగు (Telugu) · मराठी (Marathi) · ગુજરાતી (Gujarati) | Local navigation and dashboard labels. Live lesson translation, narration and tutoring are available. |
| ಕನ್ನಡ (Kannada) · മലയാളം (Malayalam) · ਪੰਜਾਬੀ (Punjabi) · ଓଡ଼ିଆ (Odia) | The same regional features, with the English lesson available for comparison. |

Some secondary labels, question text and technical terms remain in English. For the eight additional languages, lessons fall back to English when translation is unavailable. Spoken English practice intentionally keeps the conversation in English.

| What you want to do | How to do it |
|---|---|
| Hear a lesson | Select **Listen**. Regional lessons use the translated text for narration. |
| Answer in the selected language | Choose **Record answer**, allow microphone access, speak for up to 29 seconds and stop. Review the text before submitting. |
| Speak English and get a regional answer transcript | Enable **Translate English speech** before recording. This uses one transcription and one translation request. |
| Clean up a spoken answer | Enable **Dictate** before recording. Check code, names and numbers before sending. |

**Live Kannada check** · “A loop repeats a task.” became “ಒಂದು ಲೂಪ್ ಒಂದು ಕಾರ್ಯವನ್ನು ಪುನರಾವರ್ತಿಸುತ್ತದೆ.” Narration followed by transcription returned the same Kannada sentence. This check used generated speech. It does not establish accuracy across microphones, speakers or languages.

![Malayalam revision view in dark mode with scheduled reviews and personal flashcards](docs/images/revision-malayalam.png)

*Sample learner · The revision center brings due reviews, weak topics and flashcards together.*

## Five Sarvam integrations

| Service | Role in SkillBridge |
|---|---|
| [Sarvam 105B](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) | Explains a concept using the learner’s goal and topic score, asks a practice question and reviews answers. Also supports mock interviews. |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Transcribes short voice answers into editable text. |
| [Bulbul v3](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Narrates lessons, interview questions and feedback. |
| [Mayura v1](https://docs.sarvam.ai/api-reference/text/translate-text) | Translates English lessons, feedback and optional English speech transcripts, up to 1,000 characters per request. |
| [Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) | Produces cleaned-up text from a recording when the learner opts in. |

## What to practise

- **Python** · Predict outputs and fill missing tokens. The server never runs learner Python.
- **SQL** · Query disposable datasets with execution limits.
- **Machine learning** · Check understanding through concept questions and targeted revision.
- **Interview and workplace communication** · Practise technical or HR questions, review feedback and revisit missed concepts. Local résumé matching extracts skills from text PDFs.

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

## Run locally

Use Windows, Python 3.13 with the `py` launcher, Node.js 22.12 or compatible later LTS, and a current Chrome or Edge browser. Initial installation downloads packages. No GPU, global package installs, account, cloud infrastructure or API key is needed for local study.

In PowerShell at the project root, run the following commands.

```powershell
.\setup.bat
.\start.bat
```

Open [the local app](http://127.0.0.1:8000) or [interactive API docs](http://127.0.0.1:8000/docs). After setup, use `.\start.bat` to restart. Stop with Ctrl+C. Rebuild the frontend after source changes.

### Optional live AI

Local study works without a key. To use your own Sarvam credits, create a private `.env` at the project root and restart the backend.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Set `SARVAM_LIVE=true` and add your key to `SARVAM_API_KEY` in that file. Keep it out of Git and frontend code. Translation, speech and tutoring share the same attempt limit. A single lesson can use several requests. The counter resets at midnight IST and does not show the provider wallet balance.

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

### Storage and privacy

Local progress lives in `runtime/learning.sqlite3` by default. The demo profile has separate evidence. The hosted app uses PostgreSQL and a secure browser cookie. Clearing the cookie can remove access to your profile. Résumé upload is local-only. Live requests send relevant text or audio to Sarvam. Use sample data for demonstrations.

[Security review](SECURITY_REVIEW.md) · [API reference](API_DOCUMENTATION.md) · [Day 2 checks](DAY_2_PROGRESS.md)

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

## Render deployment

Use the included [Render Blueprint](render.yaml) and [Dockerfile](Dockerfile). Configure a TLS-enabled PostgreSQL `DATABASE_URL` and keep secrets in Render’s environment settings. The Blueprint defaults to local-only AI features until live mode is enabled. Check `/healthz` for service readiness and `/api/health` for live mode and usage. The first request after inactivity can take longer.

## Limits

Practice estimates guide study. They do not predict hiring outcomes or measure accent. Local rubrics can miss paraphrases, and generated feedback can be incorrect. Live tests have covered selected examples in Tamil, Bengali and Kannada. The remaining language choices have not all been verified with live speech.

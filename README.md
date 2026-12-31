# SkillBridge AI

SkillBridge AI helps learners practise Python, SQL and machine learning in their preferred language. It connects diagnostic results, lessons, interviews and revision to a skill map that shows which concepts need more work.

**SoloNeuron** · Learn a New Skill · Sarvam AI Year-End Hackathon 2026


[Open SkillBridge AI](https://skillbridge-ai-6pjp.onrender.com/) · [Recorded walkthrough](https://youtu.be/ha7_-WJQ4hs) · [Day 5 release notes](DAY_5_PROGRESS.md)

Students and career changers often know they missed an interview question but have no clear way to practise the underlying skill. SkillBridge connects that answer to a lesson and a fresh attempt. A learner can then check whether their score changed and take a practice plan offline.

## Try it in a minute

Choose **Explore demo** for a separate Bengali sample profile. Change the language in the top bar if needed. Open the suggested lesson, read its example and submit a quiz answer. Visit **AI Skill DNA** and then **Learning report**. For personal progress, exit the demo and select **Start learning**. Live narration and generated explanations are optional and use shared credits.

## AI Learning Report

Open **Learning report** from the dashboard, Skill DNA or navigation. The report uses saved dashboard data and the adaptive recommendation engine. It makes no new model call. Choose **Print / Save as PDF**, select the browser's PDF destination and review the preview before saving. The file includes your profile name and scores. Keep it private.

- Average mastery covers scored concepts. Each repeated topic shows first and latest mastery, including decreases. A single attempt provides no trend.
- Exercises count practice and quiz submissions. Accuracy counts fully correct diagnostic and quiz answers divided by all such answers, including retries. A dash means no eligible evidence.
- The report counts open and resolved mistakes and shows the latest completed interview score. An earlier result appears for a matching role, format, language and difficulty.
- The seven-day roadmap starts with the current recommendation, revisits a gap, introduces an available course topic where possible and ends with a Skill DNA review. It adapts as evidence changes. Days are suggestions, never recorded as completed just by opening the plan.

Report instructions are available in English, Bengali and Hindi. Other languages may show English fallback labels. The demo report is marked **DEMO** and includes seeded mastery. Seed events do not count as exercise submissions or quiz answers.

![Kannada dashboard with sample learner progress and a recommended lesson](docs/images/dashboard-kannada.png)

## Mistake to Mastery

A learner who confuses training accuracy with validation performance needs a way to check whether the distinction has become clear. Open a missed concept from Skill DNA, read the feedback and example, then select **Try a different question**. The server grades the new exercise, stores the result and schedules revision. A correct answer can resolve the gap. The tutor uses the latest unresolved prompt and feedback plus up to three previous exchanges to explain a follow-up.

The app offers optional [Prism practice suggestions](https://docs.sarvam.ai/api-reference/decisions/systemone) after AI feedback. The backend checks the returned choice and probability distribution. The suggestion has no scoring weight. Automated verification uses mocked responses. A live account check is pending.

## Features

| Feature | What learners can do |
|---|---|
| Adaptive lessons | Choose a track and receive explanations matched to a learning goal and current mastery. |
| Technical practice | Predict Python output, query disposable SQL datasets and answer machine learning questions. |
| Multilingual voice | Listen to explanations, record answers and edit the transcript before submitting. |
| Interview preparation | Practise technical and HR questions, receive feedback and revisit concepts missed during an interview. |
| Skill DNA and revision | Inspect assessment evidence, review mistakes and find the next recommended activity. |

## Learning workflow

1. Choose a skill and language, then complete three diagnostic questions.
2. Open the recommended topic. Read the lesson or generate a personalized explanation with Sarvam 105B.
3. Listen to the explanation and answer a practice question by voice or text.
4. Review the tutor’s feedback and worked example. Complete a scored exercise to update Skill DNA.
5. Open the skill map to see the recorded result and follow the next recommendation. Progress persists across visits in the same browser.

## Day 3 delivery

Learners can open a missed concept, inspect their latest evidence, practise a different question and see the resulting mastery change. The tutor supports three previous exchanges. Voice controls include recording cancellation, playback speed and stop. Document lessons support chapter selection and recall cards. Subject analytics use recorded assessments.

[Day 3 development and verification report](DAY_3_PROGRESS.md)

## Languages and voice

| Capability | Configured languages | Historical live samples |
|---|---|---|
| 105B generation | All 11 via prompts | Tamil and English |
| Saaras REST and Bulbul | All 11 | Tamil and Kannada, generated speech |
| Mayura | English into ten Indian languages | Bengali and Kannada |
| Dictate | All 11 | Tamil |

Odia uses `or-IN` for Dictate and `od-IN` for REST speech and translation. Remaining coverage is based on [documented support](https://docs.sarvam.ai/api/getting-started/supported-languages) and configuration. This local review used mocked provider requests.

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

## Document-to-learning

In a skill lesson, open **Learn from a document**, choose the document language and select a PDF (up to 10 pages), JPEG or PNG scan, up to 3 MB. Review the cloud consent prompt before extraction. Preview the extracted text, then generate a summary, explanation and multiple-choice question in your learning language. Listen with Bulbul or choose English for bilingual study and translate the summary with Mayura. Answering a question tied to the selected concept records practice evidence in Skill DNA.

In interview setup, cloud résumé extraction is optional. Review recognized skills, experience and interview level before starting. Local installations also support the original local PDF parser. SkillBridge forwards the original file to Sarvam only through the cloud upload control. Extracted study text is limited to 6,000 characters. Quiz sessions expire after 15 minutes or a server restart. The app does not archive uploaded files. Sarvam processes cloud uploads under its own retention terms.

A live one-page PDF yielded “A Python loop repeats a task. range(3) produces 0, 1, 2.” The local app used that text with live 105B to generate and score a question.

## Day 4 · Intelligent AI Learning Router

After a tutor response, select **Explain differently** for a worked example from GLM-5.3 Flash through Token Factory. The primary explanation stays available if the second request fails. The alternative consumes one additional request when served successfully without retries. In Revision, open **Study plan and revision audio** to copy a study brief or play an authorized Content Studio WAV export locally.

Debjit Das · SoloNeuron · Learn without language barriers. [Repository](https://github.com/debjit11/SkillBridge-AI) · [Recorded walkthrough](https://youtu.be/ha7_-WJQ4hs) · [Day 4 verification](DAY_4_PROGRESS.md)

| Product | Learning feature | Verification | Implementation |
|---|---|---|---|
| Sarvam 105B | Personalized lessons, interview coaching and feedback | Historical live checks | `provider.py`, `main.py` |
| Saaras | Editable voice answers | Historical live checks with synthetic speech | `provider.py`, `Voice.tsx` |
| Bulbul | Lesson and feedback narration | Historical live audio | `provider.py`, `Voice.tsx` |
| Dictate | Optional cleaned transcription | Historical live Tamil check | `provider.py`, `Voice.tsx` |
| Mayura | Translate explanations and transcripts | Historical live Bengali and Kannada | `provider.py`, `Academy.tsx` |
| Document AI | Parse materials for lessons and quizzes | Historical live PDF | `documents.py`, `Documents.tsx` |
| Prism | Suggest a practice focus | Implemented and mock-tested; organizer credit reported | `provider.py`, `Academy.tsx` |
| Token Factory | GLM-5.3 Flash alternative technical explanation | Implemented and mock-tested; account inference pending | `provider.py`, `main.py`, `Academy.tsx` |
| Voice Agents | Managed live teacher | Blocked pending configured agent and authorized access | No managed integration |
| Content Studio | Play an authorized exported WAV in revision | Local file handoff; Studio account export unverified | `Progress.tsx` |
| Cowork | Copy an evidence-based study brief into chat | Manual handoff; no workspace connection | `Progress.tsx` |

### Previously live-tested services

| Service | Role in SkillBridge |
|---|---|
| [Sarvam 105B](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) | Explains a concept using the learner’s goal and topic score, asks a practice question and reviews answers. Also supports mock interviews. |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Transcribes short voice answers into editable text. |
| [Bulbul v3](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Narrates lessons, interview questions and feedback. |
| [Mayura v1](https://docs.sarvam.ai/api-reference/text/translate-text) | Translates English lessons, feedback and optional English speech transcripts, up to 1,000 characters per request. |
| [Document AI Parse](https://docs.sarvam.ai/api-reference/doc-ai/job/parse) | Reads text blocks from study documents and scanned notes through an asynchronous job. Requires a backend subscription key and available credits. [Parse pricing](https://docs.sarvam.ai/api/getting-started/pricing) starts at ₹0.50 per page on the entry tier. |
| [Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) | Produces cleaned-up text from a recording when the learner opts in. |

## AI Skill DNA and adaptive learning

Each topic starts unassessed. After an answer, the scoring rules combine previous evidence with the new result, difficulty, hint use and retries. The first update uses a starting estimate of 40. An unanswered topic has no displayed score. Skill DNA shows the changes and related prerequisites so a learner can inspect why a topic needs work.

The first observation blends 42% of an initial 40-point estimate with 58% of adjusted evidence. Later observations carry 42% weight. Difficulty, hints and retries adjust the evidence. Confidence labels count observations (medium at three, high at five). One miss holds the last level, repeated misses reduce it where possible, and advanced practice requires two consecutive successes. The table shows score bands before these adjustments.

| Practice estimate | Base difficulty | Review interval |
|---|---|---|
| Below 45 | Level 1 | 1 day |
| 45–79 | Level 2 | 3 days |
| 80–100 | Level 3 | 7 days, rising to 14 after a streak of three |

The dashboard prioritizes an unresolved mistake. After repeated misses it can recommend a weak prerequisite first. Otherwise it looks for due reviews, weak topics and new unlocked lessons. These estimates guide practice and have no validated hiring or accent interpretation.

![AI Skill DNA with synthetic practice evidence](docs/images/dna.png)

<details>
<summary>Mobile dashboard with sample data</summary>

<img src="docs/images/demo-mobile.png" width="300" alt="Mobile learning dashboard">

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
| `SARVAM_DAILY_LIMIT` | 35 | Maximum attempted calls across services per IST day, including retries. Zero disables live mode |
| `SARVAM_TIMEOUT` | 25 | HTTPX timeout in seconds per network operation |
| `REQUESTS_PER_MINUTE` | 120 | Local API request limit per server process |
| `DATABASE_URL` | empty | PostgreSQL connection string for hosted use |
| `RENDER_EXTERNAL_HOSTNAME` | supplied by Render | Enables hosted origin checks and per-browser profiles |
| `SKILLBRIDGE_DB` | `runtime/learning.sqlite3` | Optional path for a separate local database |

### Storage and privacy

Local progress lives in `runtime/learning.sqlite3` by default. The demo profile has separate evidence. The hosted app uses PostgreSQL and a secure browser cookie. Clearing the cookie can remove access to your profile. The local résumé parser runs on localhost. Cloud extraction requires explicit consent. Live requests send relevant text or audio to Sarvam. Use sample data for demonstrations.

[Security review](SECURITY_REVIEW.md) · [API reference](API_DOCUMENTATION.md) · [Day 3 checks](DAY_3_PROGRESS.md)

## Technology stack and architecture

```mermaid
flowchart TD
  UI["React / TypeScript / Vite"] --> API["FastAPI / Uvicorn"]
  API --> Learning["Assessments, Skill DNA and revision"]
  Learning -->|learner dashboard| Report["Browser: AI Learning Report and seven-day roadmap"]
  Report -->|print locally| Export["Save as PDF"]
  Report -->|suggested practice| UI
  Learning --> SQL["Disposable SQLite practice datasets"]
  Learning --> DB["SQLAlchemy: SQLite locally, PostgreSQL on Render"]
  API --> Coach["Interviews and workplace coaching"]
  Coach --> DB
  API -->|local résumé| PDF["PyMuPDF worker"]
  PDF -->|recognized skills| Coach
  API -->|cloud upload with consent| Parse["Sarvam Document AI: submit, poll, read text"]
  Parse -->|résumé skills and experience| Coach
  Parse -->|study text preview| Lesson["Document lesson and quiz via Sarvam 105B"]
  Lesson -->|scored answer on a relevant concept| Learning
  API --> Tutor["Sarvam 105B tutor with up to three prior turns"]
  API -->|Explain differently| Flash["Token Factory: GLM-5.3 Flash"]
  Studio["Content Studio"] -->|learner selects exported WAV| UI
  UI -->|learner copies study brief| Cowork["Cowork chat"]
  Coach -->|question generation and feedback| Tutor
  Coach -->|scored interview answers| Learning
  Learning -->|mastery and latest unresolved mistake| Tutor
  Learning -->|missed concept| Recovery["Mistake to Mastery: example and fresh exercise"]
  Recovery -->|graded reassessment| Learning
  API -->|optional practice focus after feedback| Prism["Sarvam Prism: practice suggestion"]
  API --> Speech["Saaras transcription, optional Dictate cleanup, Bulbul narration"]
  API --> Translate["Mayura translation"]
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

[Earlier local test report](TEST_REPORT.md) · [Manual publication guide](GITHUB_PUBLICATION.md)

For the optional PostgreSQL integration test, install the PostgreSQL binaries, set `PG_BIN` to their bin directory and install `psycopg[binary]>=3.2,<4` in the virtual environment. Run pytest from the backend directory. The test starts a disposable loopback cluster.

## Render deployment

Use the included [Render Blueprint](render.yaml) and [Dockerfile](Dockerfile). Configure a TLS-enabled PostgreSQL `DATABASE_URL` and keep secrets in Render’s environment settings. The Blueprint defaults to local-only AI features until live mode is enabled. Check `/healthz` for service readiness and `/api/health` for live mode and usage. The first request after inactivity can take longer.

## Limits

Practice estimates guide study. They do not predict hiring outcomes or measure accent. Local rubrics can miss paraphrases, and generated feedback can be incorrect. Live tests have covered selected examples in Tamil, Bengali and Kannada. The remaining language choices have not all been verified with live speech.

## Future improvements

Extend report translations, compare real microphone recordings across languages with consent and check print layouts on additional mobile browsers. Evaluate longer histories before adding server-side aggregation.

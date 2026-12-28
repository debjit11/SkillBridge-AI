# Security and privacy review

In hosted mode Render supplies the trusted host and PostgreSQL stores learner records. A secure HttpOnly browser cookie selects separate personal and demo profiles. Anyone using the same browser profile can access them. Hosted PDF upload is disabled. The shared quota can be exhausted by other visitors.

## Local installation

**Scope.** Review of the local Windows build and its automated tests. The intended boundary is one trusted learner on a personal computer. The application has no authentication or per-person access controls. Do not bind to a public interface, forward this port or use a shared computer for sensitive material.

## Reviewed controls

| Boundary | Implemented control | Verification |
|---|---|---|
| API credentials | Root environment settings, secret type, opt-in flag, no frontend credential, no provider URL parameters, no key printing | Frontend source and production bundle scan, mocked HTTP tests |
| Browser and API | Loopback binding, trusted hosts, fixed origin list for local ports 8000, 5173 and 8011, cross-site rejection, no-store API responses, framing restrictions and content security policy on app pages | HTTP header, origin, rate-limit and body-size tests |
| Form and model input | Bounded Pydantic fields, language and role checks, no dynamic HTML injection. Generated JSON revalidated before use, learner data kept separate from provider instructions | Invalid inputs, malformed JSON, unexpected model fields, escaped feedback and failure tests |
| Résumé | PDF MIME and extension checks, file signature, end marker, 3 MiB limit. PyMuPDF opens a memory stream in a fixed interpreter process, isolated import mode, no shell, scrubbed environment, 8-second timeout and one concurrent parser. Reject encrypted, repaired, image-only, oversized or excessive-page files | Synthetic PDFs including embedded instructions. Only allowlisted skill names enter interview logic |
| Speech | Browser requests permission on demand and stops microphone tracks. Canonical mono 16-bit PCM WAV, 16 kHz, 30 seconds, 960,044 bytes maximum. No application recording archive | Invalid and truncated WAV tests, silent browser recording, mocked transcription and replay |
| Python exercises | Compare fixed predictions and completions. No learner source execution | Curriculum tests and implementation inspection |
| SQL exercises | Dedicated in-memory SQLite connection per query and dataset, query-only mode, restricted SQLite authorizer, table and function allowlists, no attachments, length, expression and output bounds, progress callback | Invalid and expensive query tests, equivalent and hard-coded answer comparisons on two datasets |
| SQLite | Foreign keys, cascading user deletion, parameterized ORM queries, hidden SQLAlchemy error parameters, unique activity IDs and atomic assessment updates | Restart, duplicate, profile isolation, reset and persistence tests |
| Cost and reliability | Durable usage reservations, request budget, short output cap, timeouts, exponential backoff, cache, duplicate protection, temporary suspension after a credit error | Simulated timeouts, invalid key, malformed data, credit and rate failures, mocked provider usage |

SQL budgets are 1,200 UTF-8 query bytes, 10 result columns, 50 rows and about 20,000 virtual machine operations or 100 ms per execution. Timing is enforced by SQLite's progress callback. The exercise engine only permits SELECT or WITH on the classroom data. Learner data is stored separately.

## What leaves the device

Local use sends no practice data to a provider. In explicitly enabled live mode, the backend contacts `https://api.sarvam.ai`. Depending on the action, it sends a WAV clip, requested speech text, a tutor question and learning context, role and selected skill labels, interview turns or recent English exchanges. The learner should omit sensitive details in free text. A browser recording goes to transcription before the learner edits the returned text. Editing that text does not retract the original clip. Consult the provider's current terms before enabling live mode.

The saved profile includes name, education, goal, preferences, learner answers, interview settings and feedback, selected résumé skill labels and English conversation history. Raw PDFs and recorded microphone audio have no application retention path. Multipart handling may use temporary operating-system storage. Requested synthesized audio and selected generated lessons share a bounded memory cache of 16 entries. Closing the app or deleting a profile clears that cache. Local lesson definitions contain no personal data. Usage rows store service, timestamp and IST date, without prompts or answers.

## Limits and follow-up

- Any trusted local process can call the API. The demo header selects records and offers no identity proof. SQLite and backups are unencrypted. Profile deletion cannot erase independent copies, provider records or previously saved screen captures.
- Keep the server process and local browser under the learner's control. The bundled start script disables access logs. Avoid debug logs, request-body tracing, real résumés and private data during a public demo.
- PDF parsing has a process timeout, page, object and output limits. It lacks an OS memory sandbox. A hostile file could consume resources before rejection. Prefer known sample files.
- A model can misunderstand instructions, facts and answers. Validation checks shape and bounds. Allowlisting stops raw résumé instructions from reaching the model. Free text can still influence feedback. There is no provider tool access, shell execution or unrestricted SQL capability.
- Request counts limit attempts, without guaranteeing a monetary cap on credits. Disable live mode for zero-provider use. Swagger's default interactive documentation uses third-party static assets. The learner app serves its own fonts and code.
- These checks are a local engineering review. No external audit, penetration testing, public hosting validation, supply-chain certification or legal compliance assessment was performed. Revisit authentication, transport security, managed secrets, retention, logging, versioned migrations, resource isolation and dependency review before any shared deployment.

Day 4 · The alternative endpoint requires a learner profile, uses a fixed model and bounds generated text. Revision WAV files use local object URLs. Cowork briefs require a manual copy and contain learning evidence.

# SkillBridge AI · Day 1 readiness

**25 December 2026 · Learn a New Skill · Sarvam AI Year-End Hackathon 2026**

**Ready for a local typed demonstration.** The published application passed the hosted API checks. Competition eligibility remains unverified. The working application predates the requested Day 1 preparation. The official kickoff time has not been verified.

## What works

The local learner journey includes onboarding, a resumable assessment, lessons, constrained Python and SQL practice, mock interviews, workplace English, Skill DNA, revision, mistakes, history and analytics. The sample learner has separate seed evidence. The public deployment configuration uses a secure browser cookie for separate profiles. Clearing cookies loses access to prior progress.

## Checks performed

| Check | Observed result |
|---|---|
| Backend suite | 223 passed, one PostgreSQL check skipped on the default PATH, 96% statement coverage |
| Dedicated PostgreSQL 18 run | Both hosted tests passed with a disposable loopback cluster. One overlaps the main run, giving 224 unique passing tests. Checked isolation, duplicate submissions, reset boundaries and restart persistence. |
| FastAPI route exercise | Recorded successful responses for all 26 API operations during 222 non-hosted tests. This includes simulated upstream responses. |
| Adaptive rules | Tested first-attempt weighting, hints, retries, difficulty boundaries at 45 and 80, prerequisite remediation and review intervals. Checked dashboard and Skill DNA history after restart. |
| Frontend | Production build and 6 component tests passed. Vite flagged a bundle above 500 kB. |
| Chrome | 7 isolated browser tests passed. Desktop 1440 × 960 and mobile viewport 390 × 844. English flow, Hindi UI and Bengali demo/lesson checked. Physical devices and exhaustive linguistic review remain open. |
| Lint | Backend Ruff checks passed. Starlette issued a TestClient deprecation warning. |

## Fixes and remaining limitations

- A string containing a null character was accepted during profile creation. Validation now rejects it with HTTP 422 before storage.
- Reusing one submission identifier in different profiles could cause a false conflict. PostgreSQL and fresh databases now enforce uniqueness per learner. Existing SQLite files retain the previous constraint. Existing learner records were preserved.
- Local heuristic grading can miss paraphrases. Practice estimates have no independently validated link to outcomes.
- Public mode shares request limits, serialized writes and the provider budget. PDF uploads are local-only. The deployed service has live Sarvam enabled. The repository Blueprint still specifies false, so check the setting after a Blueprint sync.

## Sarvam status

All three live checks returned HTTP 200 on [SkillBridge AI](https://skillbridge-ai-6pjp.onrender.com). Help directed a learner to the Python roadmap. Bulbul generated 1.536 seconds of 16 kHz WAV audio. Saaras transcribed "I am learning Python today." exactly. The shared attempt counter rose from 0 to 3 of 20. This English synthetic sample covers the Help workflow and speech round trip. Human microphone input, Hindi and Bengali speech, and interview generation still need live evaluation.

## Security and publication

A pattern scan and exact configured-key comparison found the key only in the excluded local environment file. The PostgreSQL test connection string interpolates a random temporary password. Reviewed the source file selection, ignore rules and deployment archive. Dependency trees, large binary files and private data stores were outside the source scan. No remote dependency audit was run. Rotate the previously shared API key before public use.

The API checks origins, hosts, request sizes and rate limits. Resume parsing runs with a timeout and skill allowlist. Audio validation requires bounded mono 16 kHz PCM16 WAV. SQL grading uses constrained disposable datasets and the Python exercises never execute submitted code. Hosted profiles depend on possession of the browser cookie. These checks do not constitute an independent security assessment.

Local Git identity settings exist. GitHub main was verified at 50a3f57 and deployed on Render. Review the repository visibility, pre-existing work rules, AI assistance policy and required links before publication. [Manual Git commands](GITHUB_PUBLICATION.md)

## Progress update draft

SkillBridge AI links interview mistakes to multilingual lessons and scheduled practice. The core application existed before this preparation. On 25 December we tested learner journeys and persistence, corrected input and duplicate-submission handling, and prepared screenshots and review materials. The deployed Help and speech APIs passed live checks. [Full draft](HACKATHON_UPDATE_DAY_1.md)

## Proposed next four days

| Day | Work and evidence |
|---|---|
| 2 | Test a generated lesson and human microphone input with approval. Record sanitized outcomes and resolve any observed failure. |
| 3 | Have Bengali and Hindi speakers review the same lesson and feedback. Fix mistranslations and record before/after examples. |
| 4 | Add per-visitor usage safeguards and test two simultaneous learners. Check a real mobile browser and a fresh hosted session if approved. |
| 5 | Rehearse one complete mistake-to-retry journey, verify judge access, record a short demo and finalize disclosures against the event rules. |

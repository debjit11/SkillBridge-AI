# Day 5 — AI Learning Report and personalized practice

29 December 2026 · Debjit Das · SoloNeuron · Learn a New Skill

**Local release candidate.** A learner can now move from a missed answer to a reachable lesson, compare repeated attempts and save a seven-day plan as a PDF. This version has not been deployed.

## What changed

- Added **Learning report** to the dashboard, Skill DNA and navigation. The browser reuses the current learner's dashboard. No additional database query, model request, schema migration or new dependency is needed for the calculations.
- Separated full-credit diagnostic and quiz accuracy from average mastery. Counts include submitted attempts, resolved and open mistakes. The report shows scored concepts, first and latest mastery for repeated topics, and completed interview evidence. Matching interview comparisons require the same role, format, difficulty and language. Scores describe practice only.
- Built a seven-day plan from the recommendation, open mistakes, course and available topics. Repeated misses could point to a locked prerequisite. The scheduler now follows the dependency chain to an accessible lesson. A regression case checks that two misses on functions after variables lead to operators.
- Made the demo guide visible immediately and linked it to a suggested lesson. Demo evidence stays separate. A sample report retains its demo label in print. The report omits raw answers, transcripts and résumé text.
- Added English, Hindi and Bengali report instructions, keyboard focus indicators and clearer microphone permission recovery. On small report screens, Help now follows the content so it cannot cover scores.
- Split Academy and report code into on-demand modules. The main production JavaScript file went from 524.11 to 494.44 kB before gzip. This measures the entry file only. We did not measure production latency.

## Integration review

The [README product table](README.md#day-4--intelligent-ai-learning-router) lists implementation files and historical checks. No live API calls were made for this release.

| Product | Evidence and limits |
|---|---|
| Sarvam 105B | Optional lessons and coaching. Mock tests cover malformed replies and credit exhaustion. |
| Token Factory | Optional alternative explanation. Mocked GLM route only for this review. Account access remains unverified. |
| Prism | Optional practice suggestion. Mocked response validation. No scoring weight. |
| Saaras and Bulbul | Mocked transcription, narration and replay across all 11 language codes. Human speech quality remains unverified. |
| Dictate | Optional transcript cleanup. Historical Tamil sample. |
| Mayura | Optional English translation. Regional text can fall back to English. |
| Document AI | Consent-based upload and extraction. Synthetic document flow tested. |
| Voice Agents | No managed agent integration or authorized session configured. |
| Content Studio | Local WAV playback tested with synthetic audio. No Studio export verified. |
| Cowork | Manual study brief handoff only. No workspace connection. |

Reviewed backend request limits, provider timeouts, duplicate suppression, bounded caching and upload validation. Existing server-side credentials and live opt-in remain unchanged. The dashboard still returns full learner history, so very large histories need separate performance testing.

## Final local verification

| Check | Result |
|---|---|
| Ruff and pytest with SQLite and mocked HTTP | Ruff passed. 250 tests passed, 95% app coverage. PostgreSQL skipped in this run. Starlette emitted a TestClient deprecation warning. |
| PostgreSQL 18 | Both hosting tests passed separately, including restart persistence. Initial attempts encountered Windows sandbox and temporary directory permissions. A disposable loopback cluster with a fresh test directory succeeded. |
| Vitest | 9 passed, including empty data, locked lessons, zero scores, declines, retries and microphone denial. |
| TypeScript and Vite | Passed. No main bundle size warning. |
| Isolated Chrome | 10 passed. Covered onboarding, assessment, Python, SQL, interviews, recovery, revision, mocked voice, documents, navigation and the report. One Windows connection reset was logged during the final run without a failed assertion. |
| Mobile and print | Checked the Bengali demo at 390 × 844. Tested the print button, print styling and Chromium A4 PDF output. Extracted text confirmed the synthetic learner's scores and seven planned activities. Native save dialogs and physical printers remain manual checks. |

## Final submission checklist

- [x] Build and verify the local release with synthetic data.
- [x] Update the README, architecture and product limitations.
- [ ] Obtain approval to commit and push. A push to main may trigger Render deployment.
- [ ] Confirm the deployed revision, health endpoint, demo and PDF preview. Check the submitted video against the current features.
- [ ] Verify competition eligibility, links and final form details. No leaderboard change is assumed.

## Earlier baseline

SkillBridge AI · SoloNeuron · Verified locally on 28 December 2026

**Ready for a local walkthrough.** All ten browser scenarios passed in one run, including the revision study brief and WAV playback previously checked separately on [Day 4](DAY_4_PROGRESS.md).

## What was verified

| Command from `frontend` | Result |
|---|---|
| `npm test` | 6 of 6 tests passed |
| `npm run build` | TypeScript and Vite passed. The main JavaScript bundle was 524.11 kB before gzip, above the 500 kB warning threshold. |
| `npm run e2e` | 10 of 10 Playwright tests passed in 25.9 seconds |

The browser suite used synthetic data, a temporary SQLite database and a local server on port 8011 with live Sarvam calls disabled. It covered onboarding, assessment navigation, Python and SQL practice, interview recovery, revision, document consent, Help, tutor failure handling and multilingual voice controls.

The local test run included unpublished formatting changes to the profile and About pages. The wording and behavior are unchanged. No backend code changed, and the backend unit suite was not rerun for this review.

## Evidence for the demo

Earlier hosted checks recorded in local engineering notes showed that Help pointed to the Python roadmap, Bulbul generated 1.536 seconds of audio and Saaras reproduced the synthetic English sentence exactly. Those checks used three of twenty shared attempts.

For the walkthrough, show how learners correct a transcript before submitting it. The Hindi and Bengali browser tests used simulated voice responses. Human microphone accuracy, live Prism and Token Factory responses, and managed Voice Agents remain unverified in this review. No new product credits are claimed.

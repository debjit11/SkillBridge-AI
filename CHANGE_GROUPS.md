# Local review manifest

## A · Adaptive learning

Suggested commit — Connect interview gaps to fresh scored practice and evidence-based recommendations

- backend/app/adaptive.py — hold difficulty after a single miss and reduce after repeated misses.
- backend/app/learning.py — derive levels from stored history, attempts and streaks. No schema migration.
- frontend/src/Progress.tsx — sample guide, mastery changes, gap history and prerequisite links.
- frontend/src/Interview.tsx — refresh the learner evidence before exposing the results links.
- frontend/src/Analytics.tsx — subject aggregates from assessed concepts.
- frontend/src/Documents.tsx — split recognizable chapters, match topic names and reveal summary cards.
- frontend/src/Academy.tsx — distinct recovery exercise and feedback.
- backend/app/main.py — include unresolved gaps in the tutor prompt.

- frontend/e2e/learning.spec.ts — exercise the recovery action in the Bengali interview journey.

Review with the API, progress, learning and document tests.

## B · Voice and tutoring

Suggested commit — Add bounded follow-ups, optional Prism guidance and audio controls

- frontend/src/Voice.tsx — stop, speed, cancel and single-player controls.
- frontend/src/plain.css — playback layout, keyboard focus and narrow recovery cards.
- frontend/src/Academy.tsx — three exchanges of context, follow-up prompts and Prism fallback.
- backend/app/schemas.py — bounded conversation fields.
- backend/app/provider.py — Prism choice validation and Odia Dictate mapping.
- backend/app/main.py — practice focus route and tutor prompt.
- backend/tests/test_provider.py — valid and invalid probability distributions.
- backend/tests/test_api.py — provider-specific Odia regression.

Review with provider, tutor and voice tests. Apply after A. Keep the focus route, provider and UI together.

## C · Production and handoff

Suggested commit — Limit hosted response retention and document verification

- backend/app/provider.py — disable shared completed-response cache on hosted PostgreSQL.
- README.md — workflow, capability matrix and scoring.
- TEST_REPORT.md — current verification and boundaries.
- DEMO_SCRIPT.md — timed interview recovery walkthrough.
- HACKATHON_SUBMISSION_DRAFT.md — audience, architecture, provider use and limitations.
- DEVELOPMENT_PROGRESS.md and CHANGE_GROUPS.md — checklist and review notes.

Inspect git diff by path. For manual staging use git add -p on shared Academy.tsx, main.py and provider.py. Keep A and B together if the tutor hunks overlap. Review new files individually. README and the untracked submission draft had pre-existing edits. Exclude unrelated pending changes, including the previous video removal. Run the README checks before release.

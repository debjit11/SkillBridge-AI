# SkillBridge AI · Day 1 progress draft

**Sarvam AI Year-End Hackathon 2026** · Learn a New Skill

[GitHub repository designated for submission](https://github.com/debjit11/SkillBridge-AI)

A student can miss an interview question and still have no idea what to study. SkillBridge AI turns the missed concept into a lesson, a practice task and a review date. Students can switch between English, Bengali and Hindi.

## Development timeline

**Before kickoff** — The local application already existed. It included the assessment, 30 Python, SQL and machine learning topics, practice exercises, interviews, workplace English, the Skill DNA map, revision, analytics and Sarvam adapters. Render configuration and browser-specific PostgreSQL profiles were also prepared.

**25 December 2026 preparation** — We audited the existing project, reproduced and fixed invalid text handling and cross-learner submission ID conflicts, tested database persistence and navigation, captured sample screens and updated the publication documents. The official kickoff time and eligibility of pre-existing work require organizer confirmation. This draft claims no specific development during the competition window.

## What we verified

Across local runs, 224 distinct backend tests passed, including disposable PostgreSQL checks. Six React tests and seven Chrome tests passed. Desktop and mobile browser checks covered translated screens and a learner revisiting an interview mistake through Skill DNA and revision.

All three live checks returned HTTP 200 on [SkillBridge AI](https://skillbridge-ai-6pjp.onrender.com). Help directed a learner to the Python roadmap. Bulbul generated 1.536 seconds of 16 kHz WAV audio. Saaras transcribed "I am learning Python today." exactly. The shared attempt counter rose from 0 to 3 of 20. This English synthetic sample covers the Help workflow and speech round trip. Human microphone input, Hindi and Bengali speech, and interview generation still need live evaluation.

## Remaining work

Collect native-speaker feedback and test the hosted demo with independent browsers. The app is deployed from GitHub on Render with Neon PostgreSQL.

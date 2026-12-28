# SkillBridge AI

**Learn without language barriers.**

Sarvam AI Year-End Hackathon 2026 · Learn a New Skill

Debjit Das · SoloNeuron · [Repository](https://github.com/debjit11/SkillBridge-AI) · [Application](https://skillbridge-ai-6pjp.onrender.com/)

## The problem

A student can recognize a technical term in English and still struggle to explain it in an interview. A score alone leaves the student to find the right explanation and decide what to practise next.

## The product

SkillBridge AI connects technical learning, practice interviews and workplace English through one concept map. Students and job seekers can choose English or ten Indian languages. Regional speech, editable answers and local practice help learners study with different levels of English fluency and connectivity. The course library includes Python, SQL and machine learning fundamentals. Interview questions can draw on skills identified in a local résumé. A misstep prepares a focused lesson, a different exercise and a scheduled review.

In our demo a Bengali-speaking Data Scientist candidate misses an overfitting question. The platform highlights the gap and explains it using the difference between memorizing previous exams and answering unfamiliar questions. After a fresh training-versus-validation challenge, the map shows exactly how the evidence changed.

## Technology and responsible use

React and FastAPI use SQLite locally and PostgreSQL with browser-specific profiles on Render. The adaptive update and review schedule are deterministic. With explicit live configuration, Sarvam chat provides explanations and coaching, Saaras transcribes speech for editing, and Bulbul reads questions and examples aloud. Local exercises and labeled rule-based practice remain available without credentials.

Assessment results are for practice. Language and accent are excluded from the interview rubric. Local résumé matching extracts skills on the device. Consented cloud uploads use Document AI. Mayura translates explanations and Dictate cleans spoken answers. To manage unreliable model output, the backend validates generated structures and keeps exact grading deterministic. Some secondary labels remain in English. Live handwriting accuracy and the optional Prism suggestion require verification. Live requests are bounded by a daily attempt budget.

## Before submitting manually

1. Confirm the organizer's current track, format, eligibility, allowed dependencies, licensing and deadline. Enter your own team and contact details in the submission form.
2. Run the setup, build and tests in the README. Rehearse [the demonstration](DEMO_SCRIPT.md) with synthetic learner data.
3. If authorized existing Sarvam access is available, verify one short live conversation with a low cap. Document the result and distinguish live segments from local scoring. The development checks so far used mocked provider responses.
4. Record a short walkthrough without credentials, private résumés, unrelated browser windows or identifying learner records. Add the recording link manually if the organizer requires it.
5. Prepare a clean source archive containing the application sources, tests, manifests, lockfiles, frontend configuration including `frontend/.npmrc`, Windows scripts, `.env.example`, `.gitignore` and documentation. Check the archive contents. Exclude `.env`, local environments, dependencies, runtime databases, caches, browser output, real learner data, recordings and credentials.
6. Review the final text and upload only the materials you choose through the official submission process. The repository and application are public. The organizer form is a separate submission.

Day 4 · Seven products previously credited according to the team. Token Factory has a distinct GLM explanation route with mocked verification. Studio and Cowork have manual handoffs. Managed Voice Agents requires configuration.

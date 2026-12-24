# Publish SkillBridge AI manually

Git 2.47.0.windows.1 is installed. Global identity fields exist. On 25 December the workspace had no Git metadata. The remote contents and write permissions are unverified. Use this sequence after checking the competition’s eligibility and source visibility rules and approving publication.

## 1. Check the destination

Run from PowerShell. The remote check contacts GitHub.

```powershell
Set-Location 'D:\Users\DEBJIT DAS\SkillBridge-AI'
git ls-remote https://github.com/debjit11/SkillBridge-AI.git
```

Continue below only if the command succeeds with no refs. For an existing history, clone the repository into a separate folder, review the existing work, then copy the approved files there and use the staging and review steps. Resolve authentication errors before continuing. Never force-push to replace existing work.

## 2. Initialize and stage the reviewed files for an empty remote

```powershell
git init -b main
git remote add origin https://github.com/debjit11/SkillBridge-AI.git
git check-ignore -v .env .venv/Scripts/python.exe runtime/learning.sqlite3 frontend/node_modules/example frontend/dist/index.html
git add -- .gitignore .dockerignore .env.example Dockerfile render.yaml setup.bat start.bat
git add -- backend/app backend/tests backend/check_browser.py backend/start_local.py backend/pyproject.toml backend/requirements.txt backend/requirements.lock
git add -- frontend/src frontend/e2e frontend/.npmrc frontend/package.json frontend/package-lock.json frontend/index.html frontend/tsconfig.json frontend/vite.config.ts frontend/playwright.config.ts
git add -- docs/images/dashboard.png docs/images/dna.png docs/images/demo-mobile.png
git add -- GITHUB_PUBLICATION.md README.md API_DOCUMENTATION.md ARCHITECTURE.md SECURITY_REVIEW.md TEST_REPORT.md DEMO_SCRIPT.md DAY_1_READINESS_REPORT.md HACKATHON_UPDATE_DAY_1.md SARVAM_FEEDBACK.md
```

## 3. Review before committing

```powershell
git status --short
git diff --cached --stat
git diff --cached --check
git grep --cached -IlE 'sk[_-][A-Za-z0-9_-]{18,}|BEGIN .*PRIVATE KEY|github_pat_|ghp_[A-Za-z0-9]+' -- .
git diff --cached
```

Review filenames and patches privately. The credential search prints filenames only. Inspect matches, screenshots and the author email before publishing. The blank .env.example is intentional. Leave local agent instructions, private planning notes, runtime exports, credentials and databases unstaged. Use a single honest snapshot of the existing work.

## 4. Commit and push only after approval

```powershell
git commit -m "Add SkillBridge AI learning platform, tests and Day 1 audit"
git push -u origin main
```

Report pre-existing work in the submission. The first commit date records publication preparation and does not establish when development began.

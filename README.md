# PreciseHire 🚀

AI-assisted recruitment platform. HR uploads a candidate sheet, the backend fetches each resume, scores it against the job description with an LLM, and candidates move through a hiring pipeline with bulk selection and rejection emails.

![Pipeline](docs/screenshots/pipeline.png)

## ✨ Features

- **Excel import with validation**: file-signature check, 1000-row cap, email de-duplication, and a per-row reason for every skipped row.
- **Resume fetching**: direct links, Google Drive and Dropbox; PDF text extraction with an AWS Textract fallback for scanned files.
- **LLM scoring**: skills, experience and resume-quality scores with configurable weights, plus matched/missing skills per candidate.
- **Kanban pipeline**: ATS, Interview, Technical, custom rounds, Selected and Eliminated.
- **Bulk emails**: one button each for Selected and Eliminated; every message is personalised with the candidate's name, with per-candidate sent tracking and a dry-run mode.
- **Accounts and ownership**: email/password login with bcrypt-hashed passwords and signed bearer tokens; jobs and candidates are scoped to their owner. Users can change passwords, operators can disable accounts and revoke sessions, and public signup is disabled by default.
- **Candidate data controls**: export one owned job's candidate details as CSV without raw resume text, or permanently delete that job's candidate records and uploaded spreadsheet versions. DynamoDB backup copies follow their configured retention period.

![Bulk email](docs/screenshots/bulk-email.png)

## 🧱 Architecture

React (Vite, Tailwind) → Express API → DynamoDB (jobs, candidates) and S3 (uploads); LLM through an OpenAI-compatible API (Groq `openai/gpt-oss-120b`); Nodemailer (Gmail SMTP) for email.

## 🔧 Engineering decisions

- **Parser bug:** every candidate scored 100/100/100. A weak model echoed my output template ("0-100") and the parser kept the last number. Ranges and placeholders now never become numbers, model output is validated, and invalid replies are retried with a fallback model.
- **Security audit:** closed a local-file-read and SSRF hole in the resume fetcher (scheme allow-list, private-IP and DNS-rebinding checks, redirect re-validation, size cap). Added prompt-injection defenses, rate limiting, secure headers and PII-free logs.
- **Provider-agnostic LLM layer:** the hosted model I started with was retired by the provider (HTTP 410). Base URL, key, models and timeout are now environment variables, and permanent errors (404/410) skip straight to the fallback model.
- **Safe email controls:** the browser never supplies trusted recipient addresses. The server resolves recipients from owned database records. When `EMAIL_DRY_RUN=true`, every email route blocks delivery and leaves candidate stages unchanged.

## 🛠️ Tech stack

**Frontend:** React (Vite), Tailwind CSS, Framer Motion, Lucide icons
**Backend:** Node.js, Express, Nodemailer, AWS SDK (S3, DynamoDB, Textract), Jest
**Cloud:** AWS DynamoDB and S3, an OpenAI-compatible LLM API (Groq)

## 📚 Pilot and operations guides

- [Deployment runbook](docs/DEPLOYMENT.md)
- [HR pilot access](docs/HR_PILOT_GUIDE.md)
- [Backup, restore, retention, and deletion status](docs/OPERATIONS_AND_DATA.md)

## 🚀 Run locally

Prerequisites: Node.js 20+, an AWS account (S3 bucket and three DynamoDB tables: users, jobs, and candidates), and an LLM API key. A Gmail App Password is only needed if the operator separately enables real email delivery.

1. Backend
   ```bash
   cd backend
   npm ci
   cp .env.example .env   # fill in the values; keep EMAIL_DRY_RUN=true while testing
   npm run dev            # http://localhost:5001
   ```
2. Frontend
   ```bash
   cd frontend
   echo 'VITE_API_URL=http://localhost:5001' > .env.local
   npm install
   npm run dev            # http://localhost:5173
   ```

## 🧪 Tests and CI

```bash
cd backend && npm test
```

Jest unit tests cover the parsers, upload and URL validation, score validation, email templates, bulk-email logic, ownership, and database pagination. GitHub Actions runs backend tests plus frontend lint and production build on every push or pull request to `main`.

## ⚠️ Known limitations

- Accounts are provisioned by an operator; there is no invite workflow, password reset, organization/team sharing, or admin account-management UI yet. Public signup is disabled by default.
- Screening runs inside a single HTTP request, and the screening lock and rate limiter are in memory (single process only).
- Scoring quality has not been evaluated against recruiter rankings, so there are no accuracy numbers here on purpose.
- Resume text is sent to the configured third-party LLM provider.
- Candidate CSV export and job deletion are owner-scoped. Job deletion removes active DynamoDB records and S3 upload versions, while configured backups may retain data until their recovery period expires. Disable-account only revokes access; it does not erase hiring data.
- Keep `EMAIL_DRY_RUN=true` on public test deployments until real email behavior and recipient controls are explicitly verified.
- Screening is synchronous and the screening lock and rate limiter are in memory, so a multi-instance deployment needs a durable queue and shared rate limiting before heavier use.

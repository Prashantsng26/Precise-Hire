# Deployment runbook

This repository includes a Render Blueprint for the API and a Vercel rewrite for the React single-page app. Deployment has not been run from this repository yet; use a staging or pilot environment first.

Before using real candidate information, follow [Operations and candidate data](./OPERATIONS_AND_DATA.md). The pilot organization must approve backup retention and data-processing terms before real data is used.

## 1. Prepare cloud access

- Use a dedicated AWS identity for the backend with only the S3 bucket and DynamoDB tables/indexes the app needs.
- Do not use root credentials. Rotate any long-lived access key that has been exposed or is no longer needed.
- Keep the AWS region and table names aligned with the resources created for PreciseHire.
- Keep LLM and email credentials on the backend only. Frontend variables beginning with `VITE_` are public in the built site.

## 2. Deploy the API on Render

Create a Render Blueprint from the repository root and review the service before creating it. The Blueprint points to `backend`, runs `npm ci` and `npm start`, and checks `/api/health`.

Set the values Render asks for:

- `CORS_ORIGINS`: the exact deployed Vercel origin, with no path or trailing slash.
- `JWT_SECRET`: a newly generated random secret of at least 32 characters.
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_S3_BUCKET`: the dedicated service identity and upload bucket.
- The backend identity needs scoped DynamoDB read/write actions, including `dynamodb:Scan` on the candidates table for reliable job deletion, and S3 object-version listing/deletion. Keep the scan permission limited to that table.
- `LLM_API_KEY`: the backend-only provider key.
- `GMAIL_USER` and `GMAIL_APP_PASSWORD`: leave unset while email is in dry-run mode; add only after a separate delivery review.

Keep `ALLOW_SIGNUP=false` and `EMAIL_DRY_RUN=true`. Render provides the `PORT` value; the server listens on it.

After deploy, open `https://<render-service>/api/health` and confirm it returns an `ok` status. A healthy route confirms the process is running; it does not prove AWS, LLM, or email access.

## 3. Deploy the frontend on Vercel

Import the repository into Vercel and set the project root to `frontend`. Use the Vite build (`npm run build`) and `dist` output. Set:

```text
VITE_API_URL=https://<render-service>
```

Deploy a preview first. Add that exact preview origin to the API's `CORS_ORIGINS`, then verify login and a synthetic-data workflow. For production, update the API allowlist to the production origin.

## 4. Provision HR pilot accounts

Keep public signup off. Provision each tester with the owner-run backend script in the intended AWS environment. Share each unique password through a private password manager or another private channel. Testers can change their password from Account, and the operator can immediately disable their account with `node scripts/disableUser.js <user-email>`. Start with trusted testers and synthetic data.

## 5. Pilot acceptance checks

- Login, logout, and expired-token redirect work on the deployed site.
- Two synthetic users cannot access each other's jobs or candidates.
- Upload, resume extraction, screening explanation, ranking, and pipeline movement work.
- Failed and skipped scoring remains pending instead of being marked shortlisted.
- Email preview is generated while `EMAIL_DRY_RUN=true`, with no delivery.
- Candidate CSV export and confirmed job deletion work for an owned synthetic-data job; another user cannot export or delete it.
- Deletion removes active DynamoDB job/candidate records and uploaded spreadsheet versions; the approved backup-retention policy is followed separately.
- Candidate names, emails, resumes, passwords, API keys, and tokens do not appear in screenshots or shared support material.
- Backend tests, frontend lint, and frontend production build pass.

Do not invite HR testers with real candidate data until the organization approves the external LLM processing and the team has documented retention, deletion, and access-revocation procedures.

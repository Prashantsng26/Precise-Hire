# PreciseHire product brief and delivery roadmap

## Product summary

PreciseHire is a recruiting workflow tool for HR and recruiting teams. A recruiter can upload a candidate spreadsheet, compare readable resumes with a job description using an LLM, review a ranked shortlist, move candidates through hiring stages, and prepare or send stage-based email.

The current project is an early product and pilot, not an enterprise-ready or accuracy-certified hiring system. AI scores are decision support. Recruiters must review the underlying evidence and make all hiring decisions.

## Current product

- React/Vite frontend and Express API.
- Email/password accounts use bcrypt password hashes and signed bearer tokens. Public signup is disabled by default; an operator provisions accounts.
- DynamoDB stores users, jobs, and candidates. Jobs are assigned to an owner and protected routes check ownership before returning or changing job data.
- Spreadsheet upload validates file type, row count, required candidate data, duplicate email addresses, and resume URLs.
- Resume fetching is restricted to supported safe URLs; PDF text extraction can use AWS Textract for scanned files.
- LLM scoring returns skills, experience, and resume-quality scores, a weighted score, matched and missing skills, and a short explanation. Scores have not been validated against recruiter decisions.
- Recruiters can view candidates, update pipeline stages, and use stage-based email actions. Keep email in dry-run mode for pilot deployments until recipient controls and delivery are verified.
- The landing page contains sample content and requires sign-in for the app.

## Data and security expectations

- A user may access only jobs they own and candidates belonging to those jobs.
- Do not use real candidate data in screenshots, public demos, or test fixtures. Use synthetic data unless an HR organization explicitly approves a controlled pilot.
- Resume text is sensitive personal data and is sent to the configured external LLM provider for scoring. A pilot must disclose this to the participating organization and confirm its data handling requirements first.
- Public signup remains disabled. Test access is provisioned by the project owner.
- Keep email dry-run enabled for public demos. Do not put secrets in frontend variables, source control, screenshots, or support messages.
- AI output is advisory and must not be used as an automatic hiring or rejection decision.

## Known limitations

- There is no invite flow, password reset, organization/team sharing, or admin account-management UI. Users can change their own password while signed in.
- Screening runs in one HTTP request. Screening locks and rate limits are in memory and do not coordinate across multiple server instances.
- No durable job queue, scoring evaluation against human rankings, or production monitoring/alerting is in place.
- Email delivery, production account onboarding, and public hosting still need an end-to-end pilot review.
- Capacity, latency, and scoring quality have not been measured on a representative HR workload.

## Delivery roadmap

### Phase 1: Core workflow

- [x] Spreadsheet upload and validation.
- [x] Resume extraction and LLM-assisted scoring.
- [x] Shortlist and pipeline views.
- [x] Stage-based email flows and dry-run mode.
- [x] URL and upload safety checks.

### Phase 2: Auth and tenant isolation

- [x] Login and signed sessions.
- [x] Owner-scoped job listing and ownership checks on protected routes.
- [x] DynamoDB indexes and pagination for owner jobs and job candidates.
- [x] Operator-managed account bootstrap; public signup disabled by default.
- [ ] Finish local login and cross-account isolation walkthrough using two synthetic accounts.
- [x] Add operator provisioning and account disable scripts with immediate token revocation.
- [x] Add a signed-in password-change flow that invalidates other active sessions.
- [x] Add operator account disable with immediate token revocation.
- [x] Define a safe HR tester invitation process.

### Phase 3: Scoring quality and transparency

- [x] Validate model score output and reject placeholder/range values.
- [x] Store score explanation fields for review.
- [ ] Create a synthetic, versioned evaluation set and compare AI ranking with blinded recruiter rankings.
- [ ] Add score-calibration and disagreement reporting only after enough reviewed pilot data exists.
- [x] Add clear configured model/provider and data-processing disclosure in the upload and screening flows.

### Phase 4: Reliability and operations

- [x] Backend unit tests and CI.
- [x] Frontend lint/build checks in CI.
- [ ] Add end-to-end smoke checks for login, upload, screening, pipeline, and dry-run email.
- [ ] Replace in-memory screening lock with a durable queue before multi-instance or larger workloads.
- [ ] Add structured operational metrics, health checks, and actionable error reporting without logging candidate PII.
- [x] Document backup, restore, retention, and account removal procedures; real-data retention period and deletion controls remain open.

### Phase 5: Controlled HR pilot and deployment

- [ ] Complete a synthetic-data demo and verify the production-like journey.
- [ ] Prepare a separate pilot environment with restricted access, least-privilege credentials, HTTPS, and email dry-run.
- [ ] Confirm region, data processing, retention, and participant permissions with the pilot organization.
- [ ] Deploy API and frontend, verify health and login, then invite a small HR tester group.
- [ ] Collect structured feedback and fix issues before widening access.

### Phase 6: Product polish

- [ ] Add organization workspaces, invitations, and role-based permissions if pilot teams need shared hiring work.
- [x] Add owner-scoped candidate CSV export, job deletion, and documented data retention; backup copies follow their separate approved retention window.
- [ ] Record a short product demo using synthetic candidate data.
- [ ] Update portfolio and resume claims to match shipped and measured capabilities.

## Release acceptance checklist

1. A new test user can sign in and cannot read another user's jobs or candidates.
2. Upload, screening, ranking, and pipeline changes work on a synthetic dataset.
3. Failed or skipped scoring is visible and is not silently represented as a successful shortlist result.
4. Dry-run email produces previews without sending messages.
5. No secrets or real candidate details appear in logs, repository, screenshots, or demo materials.
6. Backend tests, frontend lint, and production build pass in CI.
7. Public pilot participants understand that model scores are decision support and that resume text is processed by the configured LLM provider.

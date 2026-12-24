# HR pilot access guide

## Current access model

PreciseHire does not yet have an invitation screen or password-reset flow. Public signup should remain disabled. The project owner provisions each tester account directly, then shares the sign-in details through a private channel.

## Prepare a safe pilot

1. Use a separate pilot environment with HTTPS and a restricted backend API.
2. Keep public signup disabled and `EMAIL_DRY_RUN=true`.
3. Use synthetic candidate records and resumes for the first walkthrough. Do not upload real candidate data until the participating organization approves the LLM provider, region, retention, and processing terms.
4. Create one named account per HR tester; do not share the project owner's account.
5. Give each tester a unique strong password through a private password manager or another private channel. Ask them to change it from **Account** after their first sign-in. Password reset by email is not available, so the operator handles account recovery by disabling the account and provisioning a replacement password through the private channel.
6. Ask testers to verify login, upload, score review, pipeline movement, dry-run email actions, CSV export, and deletion of a disposable synthetic job. Each email route returns a dry-run result and does not send a message or change the candidate's stage.

## Provision an account

Run the backend account bootstrap script in a terminal connected to the intended AWS account. It prompts for a password without showing the characters. The same script can provision additional unique emails while public signup remains off.

```bash
cd backend
ADMIN_EMAIL="tester@example.com" ADMIN_NAME="HR Tester" node scripts/bootstrapAdmin.js
```

Do not put the password in the command line or shell history. If the script says the email already exists, do not create a duplicate account; use the existing account or choose another address.

## Access removal and current limitation

The project owner can immediately disable an account and revoke its active tokens:

```bash
cd backend
node scripts/disableUser.js tester@example.com
```

A tester can change their own password from Account; that also invalidates other active sessions. There is still no password-reset email or admin account-management screen, so keep the owner-run process documented and provision testers individually.

## Before inviting real HR teams

- Add a password-reset flow and admin account-management screen.
- Decide whether each company needs a shared workspace, role permissions, and data-retention controls.
- Read [Operations and candidate data](./OPERATIONS_AND_DATA.md) before storing real candidate information.
- Review candidate-data processing and consent requirements with the organization.
- Confirm the app never sends email outside dry-run until recipient controls are explicitly approved.

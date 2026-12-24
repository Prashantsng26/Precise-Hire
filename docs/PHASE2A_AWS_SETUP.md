# Phase 2A Manual AWS Setup Guide

This document lists the manual AWS DynamoDB, IAM, environment variable, bootstrap, and legacy-migration steps required for Phase 2A authentication and per-user data ownership.

---

## 1. DynamoDB Tables and Global Secondary Indexes (GSIs)

### Table 1: Users (`precisehire_users`)
Create a new DynamoDB table:
- **Table name:** `precisehire_users` (set `DYNAMODB_TABLE_USERS=precisehire_users`)
- **Partition key:** `email` (`String`)
- **Sort key:** None
- **Capacity mode:** On-demand (Pay-per-request)
- **Stored attributes:** `email` (normalized lowercase), `userId` (UUIDv4), `name`, `passwordHash`, `sessionVersion`, `disabledAt` (present only after disable), `createdAt`, `updatedAt`

### Table 2: Jobs (`precisehire_jobs`) — Add GSI
Keep existing base table key:
- **Partition key:** `jobId` (`String`)

Add a Global Secondary Index:
- **Index name:** `ownerId-createdAt-index` (set `DYNAMODB_GSI_JOBS_BY_OWNER=ownerId-createdAt-index`)
- **Partition key:** `ownerId` (`String`)
- **Sort key:** `createdAt` (`String`)
- **Attribute projection:** `ALL` (used directly by `getJobsByOwner` and `getDashboardStats`)

### Table 3: Candidates (`precisehire_candidates`) — Add GSI
Keep existing base table keys unchanged:
- **Partition key:** `candidateId` (`String`)
- **Sort key:** `jobId` (`String`)

Add a Global Secondary Index:
- **Index name:** `jobId-index` (set `DYNAMODB_GSI_CANDIDATES_BY_JOB=jobId-index`)
- **Partition key:** `jobId` (`String`)
- **Sort key:** None
- **Attribute projection:** `ALL` (replaces table scans in `getCandidatesByJob`)

---

## 2. IAM Policy Actions and Resources

Ensure the backend IAM user/role has the following DynamoDB permissions (replace `<REGION>` and `<ACCOUNT_ID>`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PreciseHireDynamoAccess",
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:Query",
        "dynamodb:DeleteItem",
        "dynamodb:BatchWriteItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:<REGION>:<ACCOUNT_ID>:table/precisehire_users",
        "arn:aws:dynamodb:<REGION>:<ACCOUNT_ID>:table/precisehire_jobs",
        "arn:aws:dynamodb:<REGION>:<ACCOUNT_ID>:table/precisehire_jobs/index/ownerId-createdAt-index",
        "arn:aws:dynamodb:<REGION>:<ACCOUNT_ID>:table/precisehire_candidates",
        "arn:aws:dynamodb:<REGION>:<ACCOUNT_ID>:table/precisehire_candidates/index/jobId-index"
      ]
    },
    {
      "Sid": "PreciseHireUploadObjects",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:ListBucketVersions",
        "s3:DeleteObjectVersion"
      ],
      "Resource": [
        "arn:aws:s3:::<BUCKET_NAME>",
        "arn:aws:s3:::<BUCKET_NAME>/uploads/*"
      ]
    },
    {
      "Sid": "PreciseHireCandidateDeletionScan",
      "Effect": "Allow",
      "Action": "dynamodb:Scan",
      "Resource": "arn:aws:dynamodb:<REGION>:<ACCOUNT_ID>:table/precisehire_candidates"
    }
  ]
}
```

> `dynamodb:Scan` is required at runtime on the `precisehire_candidates` table because confirmed job deletion uses a strongly consistent paginated scan to avoid missing recently written candidates. This can read more data as the table grows, so keep the permission scoped to that table. If you run the one-time `migrateLegacyJobs.js` script, its IAM identity separately needs `dynamodb:Scan` on the `precisehire_jobs` table.

The upload bucket must be restricted to this application's `uploads/` prefix. `ListBucketVersions` is needed so owner-requested job deletion can permanently remove old spreadsheet versions and delete markers, not just hide the current version.

---

## 3. Backend Environment Variables (Render / Local `.env`)

Add these variables to your backend environment (do not commit `.env`):
- `DYNAMODB_TABLE_USERS=precisehire_users`
- `DYNAMODB_GSI_JOBS_BY_OWNER=ownerId-createdAt-index`
- `DYNAMODB_GSI_CANDIDATES_BY_JOB=jobId-index`
- `JWT_SECRET=<strong-random-secret-at-least-32-chars>`
- `JWT_EXPIRES_IN=12h`
- `ALLOW_SIGNUP=false`

---

## 4. Bootstrap the First User

After creating `precisehire_users` and setting your local `.env`:

```bash
cd backend
ADMIN_EMAIL="you@example.com" ADMIN_NAME="Your Name" node scripts/bootstrapAdmin.js
```

You will be prompted interactively for the password (masked input, minimum 12 characters, maximum 72 UTF-8 bytes). The password is never printed or logged.

To disable an HR tester and immediately revoke their active sessions:

```bash
cd backend
node scripts/disableUser.js tester@example.com
```

The backend checks the account and session version on protected requests. This adds a DynamoDB user-table read to protected API calls, so retain `dynamodb:GetItem` on `precisehire_users` for the runtime identity.

---

## 5. Handle Existing Ownerless Legacy Jobs

Existing jobs without `ownerId` are **inaccessible (`404`)** once auth is enabled. To inspect and optionally assign them to your account:

1. Run a dry run first (no writes):
   ```bash
   cd backend
   node scripts/migrateLegacyJobs.js
   ```
2. Review the printed `jobId` list, then explicitly assign only the jobs you want:
   ```bash
   cd backend
   node scripts/migrateLegacyJobs.js --owner-email="you@example.com" --job-ids="<jobId1>,<jobId2>" --apply
   ```

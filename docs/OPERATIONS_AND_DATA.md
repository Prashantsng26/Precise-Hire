# Operations and candidate data

This runbook describes the current storage model and the operator steps needed for a controlled pilot. It does not establish a legal retention period. The pilot organization must approve the retention period, processing region, LLM provider, and deletion requirements before real candidate data is used.

## Data locations

- `precisehire_users`: normalized account email, name, password hash, account status, session version, and timestamps.
- `precisehire_jobs`: job metadata and the owning user ID.
- `precisehire_candidates`: candidate contact details, resume URL, extracted resume text, scoring evidence, and pipeline state.
- The configured S3 bucket: the uploaded source spreadsheet under `uploads/<jobId>/<timestamp>.xlsx`.
- The configured LLM provider: resume text sent for scoring. The provider and region depend on server environment settings.

Do not place candidate names, emails, resume text, passwords, tokens, or provider credentials in application logs, support chats, screenshots, or public demo material.

## Backups and restore

Before a real-data pilot, enable DynamoDB point-in-time recovery for all three tables: users, jobs, and candidates. Review the recovery period and cost with the account owner. Consider on-demand backups before schema changes or other risky maintenance.

For a restore, restore each required table to a **new table name** in the same approved region, then verify the restored records and indexes before directing any application at the restored data. A DynamoDB restore does not replace a tested application cutover plan. Record the restore time, source table, destination table, operator, and validation result without copying candidate details into the record.

The S3 source spreadsheets need a separate recovery plan. Confirm bucket versioning and backup settings with the AWS account owner. Do not add a lifecycle expiration rule until the organization has approved a retention period: an expiration rule can remove current objects, and versioned buckets need separate handling for old versions.

Official AWS references: [DynamoDB backup and restore](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Backup-and-Restore.html), [point-in-time recovery](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery_Howitworks.html), and [S3 lifecycle expiration](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-expire-general-considerations.html).

## Retention and deletion status

The app provides owner-scoped candidate CSV export and job deletion from the dashboard. Deleting a job scans the candidates table with strongly consistent reads, paginates through the results, removes matching candidate records, and removes every version of its uploaded source spreadsheet from S3 before deleting the job record. The scan avoids missing candidates written just before deletion because DynamoDB secondary-index reads are eventually consistent. It reads the table, so its cost grows with the candidate table; keep the backend's `dynamodb:Scan` permission scoped to the candidates table. It does not delete DynamoDB backups or other backup copies. There is no automatic expiry for candidate records or uploaded spreadsheets. Disabling an account revokes its sessions but does not delete its jobs, candidates, S3 objects, or backups. Do not treat account disable as data erasure.

Before real-data use, the organization must approve how long backups retain deleted records and who can authorize permanent deletion. For a deletion request involving real data, pause new processing for the affected job, preserve records under an approved legal hold, then use **Jobs → Delete**. Verify the job is no longer listed and the API reports success. Applicable backups can still contain deleted records until their recovery window expires or an authorized backup deletion is completed. Keep a minimal deletion audit record that does not reproduce candidate data. Do not claim complete erasure until each backup copy and retention consequence has been checked.

## Account removal and access revocation

Run the operator disable script to prevent sign-in and revoke active sessions:

```bash
cd backend
node scripts/disableUser.js tester@example.com
```

This is access revocation only. It does not erase user, job, candidate, S3, or backup data. Keep public signup disabled. If a tester loses access, verify their identity through the organization's private process before provisioning a replacement account; never ask them to send a password in chat or email.

## Pilot incident checklist

1. Disable the affected tester account if access may be compromised.
2. Keep email dry-run enabled and stop further uploads or scoring if candidate data may have been exposed.
3. Record the time, affected environment, and resource identifiers only; avoid candidate PII in incident notes.
4. Notify the organization’s designated data/security contact using its approved incident process.
5. Check application, LLM-provider, AWS, and hosting logs for exposure while minimizing access to candidate content.
6. Resume processing only after the data owner approves the corrective action.

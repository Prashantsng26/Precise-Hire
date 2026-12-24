/**
 * Dry-run-first migration script for legacy jobs without an `ownerId`.
 *
 * Step 1 (Dry run — inspects ownerless jobs, makes zero changes):
 *   node scripts/migrateLegacyJobs.js
 *
 * Step 2 (Explicit assignment after reviewing the dry-run list):
 *   node scripts/migrateLegacyJobs.js --owner-email="you@example.com" --job-ids="job-uuid-1,job-uuid-2" --apply
 */

import 'dotenv/config';
import {
  listLegacyJobsWithoutOwner,
  getUserByEmail,
  assignLegacyJobOwner
} from '../services/dynamoService.js';
import { normalizeEmail } from '../utils/auth.js';

function parseArgs(argv) {
  const args = {
    apply: false,
    ownerEmail: '',
    jobIds: []
  };

  for (const arg of argv.slice(2)) {
    if (arg === '--apply') {
      args.apply = true;
    } else if (arg.startsWith('--owner-email=')) {
      args.ownerEmail = normalizeEmail(arg.slice('--owner-email='.length));
    } else if (arg.startsWith('--job-ids=')) {
      args.jobIds = arg
        .slice('--job-ids='.length)
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  const legacyJobs = await listLegacyJobsWithoutOwner();

  console.log(`Found ${legacyJobs.length} legacy job(s) without ownerId.`);
  for (const job of legacyJobs) {
    console.log(
      `  - jobId=${job.jobId} | title=${job.title || job.jobTitle || '(untitled)'} | createdAt=${job.createdAt || 'unknown'} | candidates=${job.totalCandidates ?? '?'}`
    );
  }

  if (!args.apply) {
    console.log('\nDry run complete. No changes were made.');
    console.log('To assign specific jobs, re-run with --owner-email=<email> --job-ids=<id1,id2> --apply');
    return;
  }

  if (!args.ownerEmail || args.jobIds.length === 0) {
    console.error('\nError: --apply requires both --owner-email=<email> and --job-ids=<id1,id2>.');
    process.exit(1);
  }

  const user = await getUserByEmail(args.ownerEmail);
  if (!user || !user.userId) {
    console.error(`\nError: No user found for email ${args.ownerEmail}.`);
    process.exit(1);
  }

  const legacyIdSet = new Set(legacyJobs.map((j) => j.jobId));
  let assigned = 0;

  for (const jobId of args.jobIds) {
    if (!legacyIdSet.has(jobId)) {
      console.warn(`Skipping ${jobId}: not found among ownerless legacy jobs.`);
      continue;
    }
    await assignLegacyJobOwner(jobId, user.userId);
    assigned++;
    console.log(`Assigned jobId=${jobId} -> ownerId=${user.userId} (${user.email})`);
  }

  console.log(`\nMigration complete. Assigned ${assigned} job(s).`);
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});

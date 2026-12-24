import 'dotenv/config';
import { getJobsByOwner, getCandidatesByJob } from './services/dynamoService.js';

const ownerId = process.env.OWNER_ID;
if (!ownerId) {
  console.error('Set OWNER_ID to verify one account. This diagnostic is owner-scoped and prints counts only.');
  process.exit(1);
}

try {
  const jobs = await getJobsByOwner(ownerId);
  const candidateCounts = await Promise.all(jobs.map(async (job) => ({
    jobId: job.jobId,
    candidates: (await getCandidatesByJob(job.jobId)).length
  })));
  console.log('--- OWNER-SCOPED DATABASE VERIFICATION ---');
  console.log(`Jobs: ${jobs.length}`);
  console.log(`Candidates: ${candidateCounts.reduce((sum, item) => sum + item.candidates, 0)}`);
  console.table(candidateCounts);
} catch (error) {
  console.error('Database verification failed:', error.message);
  process.exitCode = 1;
}

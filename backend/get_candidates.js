import 'dotenv/config';
import { getCandidatesByJob } from './services/dynamoService.js';

const jobId = process.env.JOB_ID;
if (!jobId) {
  console.error('Set JOB_ID to inspect one job. Candidate names, emails, and resume text are never printed.');
  process.exit(1);
}

try {
  const candidates = await getCandidatesByJob(jobId);
  console.log(`Candidates for job ${jobId}: ${candidates.length}`);
  console.table(candidates.map(({ candidateId, weighted_score, status, scoringStatus }) => ({
    candidateId,
    weighted_score: weighted_score ?? 'not scored',
    status: status || 'unknown',
    scoringStatus: scoringStatus || 'unknown'
  })));
} catch (error) {
  console.error('Candidate lookup failed:', error.message);
  process.exitCode = 1;
}

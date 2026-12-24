import express from 'express';
import { getCandidatesByJob, getJobsByOwner, deleteOwnedJobData } from '../services/dynamoService.js';
import { verifyJobOwnership } from '../middleware/ownership.js';
import { buildCandidateCsv } from '../utils/candidateCsv.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const jobs = await getJobsByOwner(req.user?.id);
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({
      success: true,
      jobs: jobs.map(({ jobId, title, role, createdAt, totalCandidates, status }) => ({
        jobId, title, role, createdAt, totalCandidates, status
      }))
    });
  } catch (error) {
    console.error('[JOBS] Job list failed:', error.message);
    return res.status(500).json({ success: false, error: 'Could not load jobs' });
  }
});

router.get('/:jobId/candidates.csv', async (req, res) => {
  try {
    const job = await verifyJobOwnership(req.params.jobId, req.user?.id);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

    const candidates = await getCandidatesByJob(job.jobId);
    const safeJobId = job.jobId.replace(/[^a-zA-Z0-9-]/g, '');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="precisehire-${safeJobId}-candidates.csv"`);
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).send(buildCandidateCsv(candidates));
  } catch (error) {
    console.error('[JOBS] Candidate export failed:', error.message);
    return res.status(500).json({ success: false, error: 'Could not export candidates' });
  }
});

router.delete('/:jobId', async (req, res) => {
  if (req.body?.confirm !== true) {
    return res.status(400).json({ success: false, error: 'Explicit confirmation is required' });
  }

  try {
    const job = await verifyJobOwnership(req.params.jobId, req.user?.id);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

    const result = await deleteOwnedJobData(job.jobId, req.user.id);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({ success: false, error: 'Job not found' });
    }
    console.error('[JOBS] Job data deletion failed:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Could not fully delete this job. The job is still listed; retry deletion or contact the operator.'
    });
  }
});

export default router;

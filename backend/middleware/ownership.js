import {
  getJob as defaultGetJob,
  getCandidate as defaultGetCandidate,
  getCandidateById as defaultGetCandidateById
} from '../services/dynamoService.js';

export function createOwnershipHelpers({
  getJob = defaultGetJob,
  getCandidate = defaultGetCandidate,
  getCandidateById = defaultGetCandidateById
} = {}) {
  /**
   * Loads a job and verifies that `job.ownerId === userId`.
   * Legacy jobs without `ownerId` are treated as inaccessible (returns null).
   *
   * @param {string} jobId
   * @param {string} userId
   * @returns {Promise<object|null>}
   */
  async function verifyJobOwnership(jobId, userId) {
    if (!jobId || typeof jobId !== 'string' || !jobId.trim()) return null;
    if (!userId || typeof userId !== 'string') return null;

    const job = await getJob(jobId.trim());
    if (!job || typeof job.ownerId !== 'string' || !job.ownerId) {
      return null;
    }
    if (job.ownerId !== userId) {
      return null;
    }
    return job;
  }

  /**
   * Establishes a candidate's jobId, loads the parent job, and verifies ownership.
   *
   * @param {string} candidateId
   * @param {string|null|undefined} jobId
   * @param {string} userId
   * @returns {Promise<{ candidate: object, job: object }|null>}
   */
  async function verifyCandidateOwnership(candidateId, jobId, userId) {
    if (!candidateId || typeof candidateId !== 'string' || !candidateId.trim()) return null;
    if (!userId || typeof userId !== 'string') return null;

    const cleanCandidateId = candidateId.trim();
    const cleanJobId = typeof jobId === 'string' && jobId.trim() ? jobId.trim() : null;

    const candidate = cleanJobId
      ? await getCandidate(cleanCandidateId, cleanJobId)
      : await getCandidateById(cleanCandidateId);

    if (!candidate || !candidate.jobId) {
      return null;
    }

    const job = await verifyJobOwnership(candidate.jobId, userId);
    if (!job) {
      return null;
    }

    return { candidate, job };
  }

  /**
   * Express middleware that checks job ownership on `req.params.jobId`,
   * `req.body.jobId`, or `req.body.details?.jobId`.
   * Responds with 404 when not found or not owned.
   */
  async function requireJobOwnership(req, res, next) {
    const rawJobId = req.params?.jobId || req.body?.jobId || req.body?.details?.jobId;
    if (!rawJobId || typeof rawJobId !== 'string' || !rawJobId.trim()) {
      return res.status(400).json({ success: false, error: 'Missing or invalid jobId' });
    }

    try {
      const job = await verifyJobOwnership(rawJobId, req.user?.id);
      if (!job) {
        return res.status(404).json({ success: false, error: 'Job not found' });
      }
      req.job = job;
      return next();
    } catch (error) {
      return next(error);
    }
  }

  return {
    verifyJobOwnership,
    verifyCandidateOwnership,
    requireJobOwnership
  };
}

const defaultHelpers = createOwnershipHelpers();

export const {
  verifyJobOwnership,
  verifyCandidateOwnership,
  requireJobOwnership
} = defaultHelpers;

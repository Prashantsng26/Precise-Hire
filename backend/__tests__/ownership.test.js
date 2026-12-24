import { jest } from '@jest/globals';
import { createOwnershipHelpers } from '../middleware/ownership.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

describe('Ownership verification helpers', () => {
  const jobs = {
    'job-owned': { jobId: 'job-owned', ownerId: 'user-a', title: 'Backend Engineer' },
    'job-other': { jobId: 'job-other', ownerId: 'user-b', title: 'Other Job' },
    'job-legacy': { jobId: 'job-legacy', title: 'Legacy Ownerless Job' }
  };

  const candidates = {
    'cand-1': { candidateId: 'cand-1', jobId: 'job-owned', name: 'Asha', email: 'asha@real-db.example' },
    'cand-2': { candidateId: 'cand-2', jobId: 'job-other', name: 'Rohan', email: 'rohan@other-db.example' },
    'cand-3': { candidateId: 'cand-3', jobId: 'job-legacy', name: 'Legacy', email: 'legacy@example' }
  };

  const helpers = createOwnershipHelpers({
    getJob: async (jobId) => jobs[jobId] || null,
    getCandidate: async (candidateId, jobId) => {
      const c = candidates[candidateId];
      return c && c.jobId === jobId ? c : null;
    },
    getCandidateById: async (candidateId) => candidates[candidateId] || null
  });

  test('verifyJobOwnership allows only matching ownerId and denies other users and legacy jobs', async () => {
    await expect(helpers.verifyJobOwnership('job-owned', 'user-a')).resolves.toEqual(jobs['job-owned']);
    await expect(helpers.verifyJobOwnership('job-other', 'user-a')).resolves.toBeNull();
    await expect(helpers.verifyJobOwnership('job-legacy', 'user-a')).resolves.toBeNull();
    await expect(helpers.verifyJobOwnership('non-existent', 'user-a')).resolves.toBeNull();
  });

  test('verifyCandidateOwnership resolves jobId and verifies parent job ownership', async () => {
    const ok = await helpers.verifyCandidateOwnership('cand-1', null, 'user-a');
    expect(ok).toEqual({ candidate: candidates['cand-1'], job: jobs['job-owned'] });

    // Other user's candidate -> null
    await expect(helpers.verifyCandidateOwnership('cand-2', null, 'user-a')).resolves.toBeNull();
    await expect(helpers.verifyCandidateOwnership('cand-2', 'job-other', 'user-a')).resolves.toBeNull();

    // Legacy ownerless job's candidate -> null
    await expect(helpers.verifyCandidateOwnership('cand-3', null, 'user-a')).resolves.toBeNull();
  });

  test('requireJobOwnership middleware returns 404 on unowned/legacy jobs and passes owned job', async () => {
    const next = jest.fn();

    const res404Other = createMockRes();
    await helpers.requireJobOwnership(
      { params: { jobId: 'job-other' }, user: { id: 'user-a' } },
      res404Other,
      next
    );
    expect(res404Other.statusCode).toBe(404);
    expect(next).not.toHaveBeenCalled();

    const res404Legacy = createMockRes();
    await helpers.requireJobOwnership(
      { body: { jobId: 'job-legacy' }, user: { id: 'user-a' } },
      res404Legacy,
      next
    );
    expect(res404Legacy.statusCode).toBe(404);
    expect(next).not.toHaveBeenCalled();

    const reqOwned = { params: { jobId: 'job-owned' }, user: { id: 'user-a' } };
    const resOwned = createMockRes();
    await helpers.requireJobOwnership(reqOwned, resOwned, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(reqOwned.job).toEqual(jobs['job-owned']);
  });
});

import { jest } from '@jest/globals';

const mockGetCandidatesByJob = jest.fn();
const mockGetJobsByOwner = jest.fn();
const mockDeleteOwnedJobData = jest.fn();
const mockVerifyJobOwnership = jest.fn();

jest.unstable_mockModule('../services/dynamoService.js', () => ({
  getCandidatesByJob: mockGetCandidatesByJob,
  getJobsByOwner: mockGetJobsByOwner,
  deleteOwnedJobData: mockDeleteOwnedJobData
}));
jest.unstable_mockModule('../middleware/ownership.js', () => ({
  verifyJobOwnership: mockVerifyJobOwnership
}));

const { default: jobsRouter } = await import('../routes/jobs.js');
const { buildCandidateCsv } = await import('../utils/candidateCsv.js');

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    send(value) { this.body = value; return this; },
    json(value) { this.body = value; return this; }
  };
}

function findRouteHandler(method, path) {
  const layer = jobsRouter.stack.find((entry) => entry.route?.path === path && entry.route.methods[method]);
  return layer.route.stack[layer.route.stack.length - 1].handle;
}

describe('candidate export and job deletion', () => {
  beforeEach(() => jest.clearAllMocks());

  test('CSV export quotes fields, neutralizes formulas, and excludes resume text', () => {
    const csv = buildCandidateCsv([{
      candidateId: 'c-1',
      name: '=HYPERLINK("https://bad.example")',
      email: 'person@example.com',
      resumeText: 'private raw resume text',
      matched_skills: ['React', 'Node']
    }]);

    expect(csv).toContain('"\'=HYPERLINK(""https://bad.example"")"');
    expect(csv).toContain('"React; Node"');
    expect(csv).not.toContain('private raw resume text');
  });

  test('job list is scoped to the signed-in owner and returns only dashboard fields', async () => {
    mockGetJobsByOwner.mockResolvedValue([{
      jobId: 'job-1', ownerId: 'user-1', title: 'Engineer', totalCandidates: 4, passwordHash: 'never-export'
    }]);
    const handler = findRouteHandler('get', '/');
    const res = createMockRes();

    await handler({ user: { id: 'user-1' } }, res);

    expect(mockGetJobsByOwner).toHaveBeenCalledWith('user-1');
    expect(res.body.jobs).toEqual([{
      jobId: 'job-1', title: 'Engineer', totalCandidates: 4, role: undefined, createdAt: undefined, status: undefined
    }]);
    expect(JSON.stringify(res.body)).not.toContain('never-export');
  });

  test('CSV export is scoped to an owned job and marks response private', async () => {
    mockVerifyJobOwnership.mockResolvedValue({ jobId: 'job-1', ownerId: 'user-1' });
    mockGetCandidatesByJob.mockResolvedValue([{ candidateId: 'c-1', email: 'person@example.com' }]);
    const handler = findRouteHandler('get', '/:jobId/candidates.csv');
    const res = createMockRes();

    await handler({ params: { jobId: 'job-1' }, user: { id: 'user-1' } }, res);

    expect(mockVerifyJobOwnership).toHaveBeenCalledWith('job-1', 'user-1');
    expect(mockGetCandidatesByJob).toHaveBeenCalledWith('job-1');
    expect(res.headers['Cache-Control']).toBe('private, no-store');
    expect(res.headers['Content-Disposition']).toContain('precisehire-job-1-candidates.csv');
    expect(res.body).toContain('person@example.com');
  });

  test('CSV export does not read another user’s job', async () => {
    mockVerifyJobOwnership.mockResolvedValue(null);
    const handler = findRouteHandler('get', '/:jobId/candidates.csv');
    const res = createMockRes();

    await handler({ params: { jobId: 'job-2' }, user: { id: 'user-1' } }, res);

    expect(res.statusCode).toBe(404);
    expect(mockGetCandidatesByJob).not.toHaveBeenCalled();
  });

  test('deletion requires explicit confirmation and delegates owned job cleanup', async () => {
    const handler = findRouteHandler('delete', '/:jobId');
    const unconfirmed = createMockRes();
    await handler({ params: { jobId: 'job-1' }, user: { id: 'user-1' }, body: {} }, unconfirmed);
    expect(unconfirmed.statusCode).toBe(400);
    expect(mockVerifyJobOwnership).not.toHaveBeenCalled();

    mockVerifyJobOwnership.mockResolvedValue({ jobId: 'job-1', ownerId: 'user-1' });
    mockDeleteOwnedJobData.mockResolvedValue({ deletedCandidates: 2 });
    const confirmed = createMockRes();
    await handler({ params: { jobId: 'job-1' }, user: { id: 'user-1' }, body: { confirm: true } }, confirmed);

    expect(mockDeleteOwnedJobData).toHaveBeenCalledWith('job-1', 'user-1');
    expect(confirmed.body).toEqual({ success: true, deletedCandidates: 2 });
  });
});

import { jest } from '@jest/globals';

const mockGetJob = jest.fn();
const mockGetCandidate = jest.fn();
const mockGetCandidateById = jest.fn();
const mockGetCandidatesByJob = jest.fn();
const mockUpdateCandidate = jest.fn();
const mockSendInterviewInvites = jest.fn();

jest.unstable_mockModule('../services/dynamoService.js', () => ({
  getJob: mockGetJob,
  getCandidate: mockGetCandidate,
  getCandidateById: mockGetCandidateById,
  getCandidatesByJob: mockGetCandidatesByJob,
  updateCandidate: mockUpdateCandidate,
  saveJob: jest.fn(),
  saveCandidates: jest.fn(),
  updateJob: jest.fn(),
  getJobsByOwner: jest.fn(),
  getDashboardStats: jest.fn(),
  recordCandidateEmailSent: jest.fn(),
  getUserByEmail: jest.fn(),
  createUser: jest.fn()
}));

jest.unstable_mockModule('../services/sesMailer.js', () => ({
  sendInterviewInvites: mockSendInterviewInvites,
  sendAssessmentLinks: jest.fn(),
  sendOfferLetters: jest.fn(),
  sendRoundClearance: jest.fn(),
  sendRejectionEmail: jest.fn(),
  sendEmail: jest.fn(),
  sendBulkEmail: jest.fn()
}));

const { default: emailRouter } = await import('../routes/email.js');
const { default: pipelineRouter } = await import('../routes/pipeline.js');
const { default: screenRouter } = await import('../routes/screen.js');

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

function findRouteHandler(router, method, path) {
  const layer = router.stack.find((l) => l.route && l.route.path === path && l.route.methods[method]);
  return layer.route.stack[layer.route.stack.length - 1].handle;
}

describe('Protected routes ownership & DB-backed email recipients', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /api/screen/:jobId returns 404 when job is not owned by req.user.id', async () => {
    mockGetJob.mockResolvedValue({ jobId: 'job-2', ownerId: 'other-user' });
    const handler = findRouteHandler(screenRouter, 'get', '/:jobId');
    const res = createMockRes();
    await handler({ params: { jobId: 'job-2' }, user: { id: 'user-1' } }, res);
    expect(res.statusCode).toBe(404);
    expect(mockGetCandidatesByJob).not.toHaveBeenCalled();
  });

  test('GET /api/pipeline/status/:jobId returns 404 when job is not owned by req.user.id', async () => {
    mockGetJob.mockResolvedValue({ jobId: 'job-2', ownerId: 'other-user' });
    const handler = findRouteHandler(pipelineRouter, 'get', '/status/:jobId');
    const res = createMockRes();
    await handler({ params: { jobId: 'job-2' }, user: { id: 'user-1' } }, res);
    expect(res.statusCode).toBe(404);
    expect(mockGetCandidatesByJob).not.toHaveBeenCalled();
  });

  test('POST /api/email/interview rejects unowned candidate with 404', async () => {
    mockGetJob.mockResolvedValue({ jobId: 'job-other', ownerId: 'other-user' });
    mockGetCandidate.mockResolvedValue({ candidateId: 'c-9', jobId: 'job-other', email: 'victim@example' });

    const handler = findRouteHandler(emailRouter, 'post', '/interview');
    const res = createMockRes();
    await handler(
      {
        user: { id: 'user-1' },
        body: {
          candidates: [{ candidateId: 'c-9', jobId: 'job-other', email: 'attacker@evil.example' }],
          details: { jobId: 'job-other', jobTitle: 'SWE' }
        }
      },
      res
    );

    expect(res.statusCode).toBe(404);
    expect(mockSendInterviewInvites).not.toHaveBeenCalled();
  });

  test('POST /api/email/interview uses DB-stored email/name and ignores browser-supplied email/name', async () => {
    const previousDryRun = process.env.EMAIL_DRY_RUN;
    process.env.EMAIL_DRY_RUN = 'false';
    mockGetJob.mockResolvedValue({ jobId: 'job-1', ownerId: 'user-1', title: 'SWE' });
    mockGetCandidate.mockResolvedValue({
      candidateId: 'c-1',
      jobId: 'job-1',
      name: 'DB Real Name',
      email: 'real-db@example.com'
    });
    mockSendInterviewInvites.mockResolvedValue({ sent: 1, failed: 0, errors: [] });

    const handler = findRouteHandler(emailRouter, 'post', '/interview');
    const res = createMockRes();
    await handler(
      {
        user: { id: 'user-1' },
        body: {
          candidates: [
            {
              candidateId: 'c-1',
              jobId: 'job-1',
              name: 'Spoofed Name',
              email: 'spoofed@attacker.example'
            }
          ],
          details: { jobId: 'job-1', jobTitle: 'SWE' }
        }
      },
      res
    );

    expect(res.statusCode).toBe(200);
    expect(mockSendInterviewInvites).toHaveBeenCalledTimes(1);
    const passedCandidates = mockSendInterviewInvites.mock.calls[0][0];
    expect(passedCandidates).toEqual([
      {
        candidateId: 'c-1',
        jobId: 'job-1',
        name: 'DB Real Name',
        email: 'real-db@example.com'
      }
    ]);
    if (previousDryRun === undefined) delete process.env.EMAIL_DRY_RUN;
    else process.env.EMAIL_DRY_RUN = previousDryRun;
  });

  test('POST /api/email/interview in dry-run mode sends nothing and leaves candidate stage unchanged', async () => {
    const previousDryRun = process.env.EMAIL_DRY_RUN;
    process.env.EMAIL_DRY_RUN = 'true';
    mockGetJob.mockResolvedValue({ jobId: 'job-1', ownerId: 'user-1', title: 'SWE' });
    mockGetCandidate.mockResolvedValue({
      candidateId: 'c-1',
      jobId: 'job-1',
      name: 'Synthetic Candidate',
      email: 'candidate@example.com'
    });

    try {
      const handler = findRouteHandler(emailRouter, 'post', '/interview');
      const res = createMockRes();
      await handler({
        user: { id: 'user-1' },
        body: { candidates: [{ candidateId: 'c-1', jobId: 'job-1' }], details: { jobId: 'job-1' } }
      }, res);

      expect(res.statusCode).toBe(200);
      expect(res.body).toMatchObject({ dryRun: true, sent: 0, failed: 0, queued: 1 });
      expect(mockSendInterviewInvites).not.toHaveBeenCalled();
      expect(mockUpdateCandidate).not.toHaveBeenCalled();
    } finally {
      if (previousDryRun === undefined) delete process.env.EMAIL_DRY_RUN;
      else process.env.EMAIL_DRY_RUN = previousDryRun;
    }
  });
});

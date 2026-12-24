import { jest } from '@jest/globals';

const mockSend = jest.fn();

jest.unstable_mockModule('../config/awsConfig.js', () => ({
  docClient: { send: mockSend },
  s3Client: { send: jest.fn() },
  dynamoClient: {},
  textractClient: {}
}));

jest.unstable_mockModule('../utils/auth.js', () => ({
  normalizeEmail: (e) => (typeof e === 'string' ? e.trim().toLowerCase() : '')
}));

const {
  getJobsByOwner,
  getCandidatesByJob,
  getJob,
  getCandidate,
  getCandidateById,
  updateUserPassword,
  disableUserByEmail,
  getDashboardStats
} = await import('../services/dynamoService.js');

describe('DynamoDB query pagination and error surfacing', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('getJobsByOwner paginates through LastEvaluatedKey', async () => {
    mockSend
      .mockResolvedValueOnce({
        Items: [{ jobId: 'job-1', ownerId: 'user-1' }],
        LastEvaluatedKey: { jobId: 'job-1' }
      })
      .mockResolvedValueOnce({
        Items: [{ jobId: 'job-2', ownerId: 'user-1' }]
      });

    const jobs = await getJobsByOwner('user-1');
    expect(jobs).toHaveLength(2);
    expect(jobs.map((j) => j.jobId)).toEqual(['job-1', 'job-2']);
    expect(mockSend).toHaveBeenCalledTimes(2);
  });

  test('getCandidatesByJob paginates through LastEvaluatedKey', async () => {
    mockSend
      .mockResolvedValueOnce({
        Items: [{ candidateId: 'c-1', jobId: 'job-1' }],
        LastEvaluatedKey: { candidateId: 'c-1', jobId: 'job-1' }
      })
      .mockResolvedValueOnce({
        Items: [{ candidateId: 'c-2', jobId: 'job-1' }]
      });

    const candidates = await getCandidatesByJob('job-1');
    expect(candidates).toHaveLength(2);
    expect(candidates.map((c) => c.candidateId)).toEqual(['c-1', 'c-2']);
    expect(mockSend).toHaveBeenCalledTimes(2);
  });

  test('getCandidatesByJob surfaces database errors instead of returning []', async () => {
    mockSend.mockRejectedValueOnce(new Error('DynamoDB throttled'));
    await expect(getCandidatesByJob('job-1')).rejects.toThrow('DynamoDB throttled');
  });

  test('getDashboardStats surfaces database errors instead of returning zeros', async () => {
    mockSend.mockRejectedValueOnce(new Error('GSI unavailable'));
    await expect(getDashboardStats('user-1')).rejects.toThrow('GSI unavailable');
  });

  test.each([
    ['getJob', () => getJob('job-1')],
    ['getCandidate', () => getCandidate('candidate-1', 'job-1')],
    ['getCandidateById', () => getCandidateById('candidate-1')]
  ])('%s surfaces database errors instead of reporting a missing record', async (_label, lookup) => {
    mockSend.mockRejectedValueOnce(new Error('DynamoDB unavailable'));
    await expect(lookup()).rejects.toThrow('DynamoDB unavailable');
  });

  test('password changes and account disable increment the session version', async () => {
    mockSend
      .mockResolvedValueOnce({ Attributes: { email: 'a@example.com', sessionVersion: 2 } })
      .mockResolvedValueOnce({ Attributes: { email: 'a@example.com', sessionVersion: 3, disabledAt: 'now' } });

    await updateUserPassword(' A@Example.com ', 'hashed-password');
    await disableUserByEmail('a@example.com');

    expect(mockSend).toHaveBeenCalledTimes(2);
    for (const [command] of mockSend.mock.calls) {
      expect(command.input.UpdateExpression).toContain('ADD sessionVersion :one');
      expect(command.input.ConditionExpression).toContain('attribute_exists(email)');
    }
  });
});

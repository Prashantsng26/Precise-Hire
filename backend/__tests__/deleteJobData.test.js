import { jest } from '@jest/globals';

const mockDocSend = jest.fn();
const mockS3Send = jest.fn();

jest.unstable_mockModule('../config/awsConfig.js', () => ({
  docClient: { send: mockDocSend },
  s3Client: { send: mockS3Send }
}));

class PutCommand { constructor(input) { this.input = input; } }
class ScanCommand { constructor(input) { this.input = input; } }
class UpdateCommand { constructor(input) { this.input = input; } }
class GetCommand { constructor(input) { this.input = input; } }
class QueryCommand { constructor(input) { this.input = input; } }
class BatchWriteCommand { constructor(input) { this.input = input; } }
class DeleteCommand { constructor(input) { this.input = input; } }
jest.unstable_mockModule('@aws-sdk/lib-dynamodb', () => ({
  PutCommand, ScanCommand, UpdateCommand, GetCommand, QueryCommand, BatchWriteCommand, DeleteCommand
}));

class DeleteObjectsCommand { constructor(input) { this.input = input; } }
class ListObjectVersionsCommand { constructor(input) { this.input = input; } }
jest.unstable_mockModule('@aws-sdk/client-s3', () => ({ DeleteObjectsCommand, ListObjectVersionsCommand }));

const { deleteOwnedJobData } = await import('../services/dynamoService.js');

describe('deleteOwnedJobData', () => {
  const previousBucket = process.env.AWS_S3_BUCKET;
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.AWS_S3_BUCKET = 'precisehire-test';
  });
  afterAll(() => {
    if (previousBucket === undefined) delete process.env.AWS_S3_BUCKET;
    else process.env.AWS_S3_BUCKET = previousBucket;
  });

  test('checks owner before any S3 or DynamoDB deletion', async () => {
    mockDocSend.mockResolvedValueOnce({ Item: { jobId: 'job-1', ownerId: 'user-2' } });

    await expect(deleteOwnedJobData('job-1', 'user-1')).rejects.toMatchObject({ statusCode: 404 });
    expect(mockS3Send).not.toHaveBeenCalled();
    expect(mockDocSend).toHaveBeenCalledTimes(1);
  });

  test('uses a strongly consistent paginated scan, retries candidate deletes, then removes the job', async () => {
    const deleteRequest = { DeleteRequest: { Key: { candidateId: 'candidate-1', jobId: 'job-1' } } };
    mockDocSend
      .mockResolvedValueOnce({ Item: { jobId: 'job-1', ownerId: 'user-1' } })
      .mockResolvedValueOnce({
        Items: [{ candidateId: 'candidate-1', jobId: 'job-1' }],
        LastEvaluatedKey: { candidateId: 'cursor-1', jobId: 'other-job' }
      })
      .mockResolvedValueOnce({ Items: [] })
      .mockResolvedValueOnce({ UnprocessedItems: { precisehire_candidates: [deleteRequest] } })
      .mockResolvedValueOnce({ UnprocessedItems: {} })
      .mockResolvedValueOnce({});
    mockS3Send.mockResolvedValueOnce({ IsTruncated: false });

    await expect(deleteOwnedJobData('job-1', 'user-1')).resolves.toEqual({ deletedCandidates: 1 });
    expect(mockDocSend).toHaveBeenCalledTimes(6);
    expect(mockDocSend.mock.calls[1][0].input).toMatchObject({
      TableName: 'precisehire_candidates',
      ConsistentRead: true,
      FilterExpression: 'jobId = :jobId',
      ExpressionAttributeValues: { ':jobId': 'job-1' }
    });
    expect(mockDocSend.mock.calls[2][0].input.ExclusiveStartKey).toEqual({ candidateId: 'cursor-1', jobId: 'other-job' });
    expect(mockDocSend.mock.calls[3][0].input.RequestItems.precisehire_candidates).toEqual([deleteRequest]);
    expect(mockDocSend.mock.calls[4][0].input.RequestItems.precisehire_candidates).toEqual([deleteRequest]);
    expect(mockDocSend.mock.calls[5][0].input.ConditionExpression).toBe('ownerId = :ownerId');
  });

  test('does not delete DynamoDB rows if S3 object-version removal fails', async () => {
    mockDocSend.mockResolvedValueOnce({ Item: { jobId: 'job-1', ownerId: 'user-1' } });
    mockS3Send
      .mockResolvedValueOnce({ IsTruncated: false, Versions: [{ Key: 'uploads/job-1/file.xlsx', VersionId: 'v1' }] })
      .mockResolvedValueOnce({ Errors: [{ Key: 'uploads/job-1/file.xlsx', VersionId: 'v1' }] });

    await expect(deleteOwnedJobData('job-1', 'user-1')).rejects.toThrow('Could not remove all uploaded job files');
    expect(mockDocSend).toHaveBeenCalledTimes(1);
  });

  test('removes every uploaded object version, candidates, then the owned job', async () => {
    mockDocSend
      .mockResolvedValueOnce({ Item: { jobId: 'job-1', ownerId: 'user-1' } })
      .mockResolvedValueOnce({ Items: [{ candidateId: 'candidate-1', jobId: 'job-1' }] })
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({});
    mockS3Send
      .mockResolvedValueOnce({
        IsTruncated: false,
        Versions: [{ Key: 'uploads/job-1/1.xlsx', VersionId: 'version-1' }],
        DeleteMarkers: [{ Key: 'uploads/job-1/1.xlsx', VersionId: 'marker-1' }]
      })
      .mockResolvedValueOnce({});

    await expect(deleteOwnedJobData('job-1', 'user-1')).resolves.toEqual({ deletedCandidates: 1 });

    expect(mockS3Send).toHaveBeenCalledTimes(2);
    expect(mockS3Send.mock.calls[1][0].input.Delete.Objects).toEqual([
      { Key: 'uploads/job-1/1.xlsx', VersionId: 'version-1' },
      { Key: 'uploads/job-1/1.xlsx', VersionId: 'marker-1' }
    ]);
    expect(mockDocSend.mock.calls[2][0].input.RequestItems.precisehire_candidates).toEqual([
      { DeleteRequest: { Key: { candidateId: 'candidate-1', jobId: 'job-1' } } }
    ]);
    expect(mockDocSend.mock.calls[3][0].input.ConditionExpression).toBe('ownerId = :ownerId');
  });
});

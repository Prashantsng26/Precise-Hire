import { docClient } from '../config/awsConfig.js';
import {
  BatchWriteCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
  GetCommand,
  QueryCommand,
  DeleteCommand
} from '@aws-sdk/lib-dynamodb';
import { DeleteObjectsCommand, ListObjectVersionsCommand } from '@aws-sdk/client-s3';
import { s3Client } from '../config/awsConfig.js';
import { buildPipelineCounts } from '../utils/dashboardStats.js';
import { normalizeEmail } from '../utils/auth.js';

const JOBS_TABLE = process.env.DYNAMODB_TABLE_JOBS || 'precisehire_jobs';
const CANDIDATES_TABLE = process.env.DYNAMODB_TABLE_CANDIDATES || 'precisehire_candidates';
const USERS_TABLE = process.env.DYNAMODB_TABLE_USERS || 'precisehire_users';

export const JOBS_BY_OWNER_INDEX = process.env.DYNAMODB_GSI_JOBS_BY_OWNER || 'ownerId-createdAt-index';
export const CANDIDATES_BY_JOB_INDEX = process.env.DYNAMODB_GSI_CANDIDATES_BY_JOB || 'jobId-index';

// ---------------- Users ----------------

export async function getUserByEmail(email) {
  const norm = normalizeEmail(email);
  if (!norm) return null;
  const res = await docClient.send(new GetCommand({
    TableName: USERS_TABLE,
    Key: { email: norm }
  }));
  return res.Item || null;
}

export async function createUser({ userId, email, name, passwordHash }) {
  const norm = normalizeEmail(email);
  const now = new Date().toISOString();
  const item = {
    email: norm,
    userId,
    name: typeof name === 'string' ? name.trim() : '',
    passwordHash,
    sessionVersion: 0,
    createdAt: now,
    updatedAt: now
  };
  await docClient.send(new PutCommand({
    TableName: USERS_TABLE,
    Item: item,
    ConditionExpression: 'attribute_not_exists(email)'
  }));
  return item;
}

export async function updateUserPassword(email, passwordHash) {
  const norm = normalizeEmail(email);
  if (!norm || typeof passwordHash !== 'string' || !passwordHash) {
    throw new Error('Valid email and password hash are required');
  }
  const res = await docClient.send(new UpdateCommand({
    TableName: USERS_TABLE,
    Key: { email: norm },
    UpdateExpression: 'SET passwordHash = :passwordHash, updatedAt = :updatedAt ADD sessionVersion :one',
    ConditionExpression: 'attribute_exists(email) AND attribute_not_exists(disabledAt)',
    ExpressionAttributeValues: {
      ':passwordHash': passwordHash,
      ':updatedAt': new Date().toISOString(),
      ':one': 1
    },
    ReturnValues: 'ALL_NEW'
  }));
  return res.Attributes || null;
}

export async function disableUserByEmail(email) {
  const norm = normalizeEmail(email);
  if (!norm) throw new Error('Valid email is required');
  const res = await docClient.send(new UpdateCommand({
    TableName: USERS_TABLE,
    Key: { email: norm },
    UpdateExpression: 'SET disabledAt = :disabledAt, updatedAt = :updatedAt ADD sessionVersion :one',
    ConditionExpression: 'attribute_exists(email) AND attribute_not_exists(disabledAt)',
    ExpressionAttributeValues: {
      ':disabledAt': new Date().toISOString(),
      ':updatedAt': new Date().toISOString(),
      ':one': 1
    },
    ReturnValues: 'ALL_NEW'
  }));
  return res.Attributes || null;
}

// ---------------- Jobs ----------------

export async function saveJob(jobData) {
  const now = new Date().toISOString();
  const item = {
    status: 'active',
    createdAt: jobData.createdAt || now,
    updatedAt: now,
    ...jobData
  };
  await docClient.send(new PutCommand({
    TableName: JOBS_TABLE,
    Item: item
  }));
  return item;
}

export async function getJob(jobId) {
  if (!jobId || typeof jobId !== 'string') return null;
  try {
    const getRes = await docClient.send(new GetCommand({
      TableName: JOBS_TABLE,
      Key: { jobId }
    }));
    return getRes.Item || null;
  } catch (e) {
    console.error(`[DYNAMO] getJob error for ${jobId}:`, e.message);
    throw e;
  }
}

export async function getJobsByOwner(ownerId) {
  if (!ownerId || typeof ownerId !== 'string') return [];
  try {
    const items = [];
    let ExclusiveStartKey;
    do {
      const res = await docClient.send(new QueryCommand({
        TableName: JOBS_TABLE,
        IndexName: JOBS_BY_OWNER_INDEX,
        KeyConditionExpression: 'ownerId = :ownerId',
        ExpressionAttributeValues: { ':ownerId': ownerId },
        ScanIndexForward: false,
        ExclusiveStartKey
      }));
      if (res.Items) items.push(...res.Items);
      ExclusiveStartKey = res.LastEvaluatedKey;
    } while (ExclusiveStartKey);
    return items;
  } catch (e) {
    console.error(`[DYNAMO] getJobsByOwner error:`, e.message);
    throw e;
  }
}

export async function updateJob(jobId, updates) {
  try {
    const job = await getJob(jobId);
    if (!job) {
      await saveJob({ jobId, ...updates });
      return;
    }

    const mergedUpdates = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const updateExpression = [];
    const expressionAttributeValues = {};
    const expressionAttributeNames = {};

    // DynamoDB expressions cannot reference values that DocumentClient drops
    // during marshalling. Omit undefined fields before building placeholders.
    Object.entries(mergedUpdates)
      .filter(([, value]) => value !== undefined)
      .forEach(([key, value], index) => {
        const attrName = `#attr${index}`;
        const attrVal = `:val${index}`;
        updateExpression.push(`${attrName} = ${attrVal}`);
        expressionAttributeNames[attrName] = key;
        expressionAttributeValues[attrVal] = value;
      });

    await docClient.send(new UpdateCommand({
      TableName: JOBS_TABLE,
      Key: { jobId },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues
    }));
  } catch (e) {
    console.error(`[DYNAMO] updateJob error for ${jobId}:`, e.message);
    throw e;
  }
}

/** Permanently remove an owned job and its associated candidate and upload data. */
export async function deleteOwnedJobData(jobId, ownerId) {
  if (!jobId || typeof jobId !== 'string' || !ownerId || typeof ownerId !== 'string') {
    throw new Error('Valid job and owner identifiers are required');
  }

  // Verify ownership inside the service, before any destructive S3 or DynamoDB write.
  const job = await getJob(jobId);
  if (!job || job.ownerId !== ownerId) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  const bucket = process.env.AWS_S3_BUCKET;
  if (!bucket) throw new Error('S3 bucket is not configured');

  let keyMarker;
  let versionIdMarker;
  do {
    const page = await s3Client.send(new ListObjectVersionsCommand({
      Bucket: bucket,
      Prefix: `uploads/${jobId}/`,
      KeyMarker: keyMarker,
      VersionIdMarker: versionIdMarker
    }));
    const objects = [...(page.Versions || []), ...(page.DeleteMarkers || [])]
      .filter((object) => object.Key && object.VersionId)
      .map(({ Key, VersionId }) => ({ Key, VersionId }));
    if (objects.length > 0) {
      const result = await s3Client.send(new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: objects, Quiet: true }
      }));
      if (result.Errors?.length) throw new Error('Could not remove all uploaded job files');
    }
    keyMarker = page.IsTruncated ? page.NextKeyMarker : undefined;
    versionIdMarker = page.IsTruncated ? page.NextVersionIdMarker : undefined;
  } while (keyMarker);

  // GSI reads are eventually consistent and can miss candidates written just
  // before deletion. A strongly consistent table scan avoids leaving those rows
  // behind; paginate because Scan responses are limited to 1 MB.
  const candidates = [];
  let ExclusiveStartKey;
  do {
    const page = await docClient.send(new ScanCommand({
      TableName: CANDIDATES_TABLE,
      ConsistentRead: true,
      FilterExpression: 'jobId = :jobId',
      ExpressionAttributeValues: { ':jobId': jobId },
      ExclusiveStartKey
    }));
    if (page.Items) candidates.push(...page.Items);
    ExclusiveStartKey = page.LastEvaluatedKey;
  } while (ExclusiveStartKey);

  const candidateDeletes = candidates.map((candidate) => ({
    DeleteRequest: { Key: { candidateId: candidate.candidateId, jobId } }
  }));
  for (let offset = 0; offset < candidateDeletes.length; offset += 25) {
    let unprocessed = candidateDeletes.slice(offset, offset + 25);
    for (let attempt = 0; unprocessed.length > 0 && attempt < 6; attempt += 1) {
      const result = await docClient.send(new BatchWriteCommand({
        RequestItems: { [CANDIDATES_TABLE]: unprocessed }
      }));
      unprocessed = result.UnprocessedItems?.[CANDIDATES_TABLE] || [];
      if (unprocessed.length > 0 && attempt < 5) {
        await new Promise((resolve) => setTimeout(resolve, 25 * (2 ** attempt)));
      }
    }
    if (unprocessed.length > 0) throw new Error('Could not remove all candidate records');
  }

  await docClient.send(new DeleteCommand({
    TableName: JOBS_TABLE,
    Key: { jobId },
    ConditionExpression: 'ownerId = :ownerId',
    ExpressionAttributeValues: { ':ownerId': ownerId }
  }));

  return { deletedCandidates: candidates.length };
}

// ---------------- Candidates ----------------

export async function saveCandidates(candidates, jobId) {
  let savedCount = 0;
  for (const candidate of candidates) {
    const item = {
      ...candidate,
      jobId,
      currentRound: 'ATS',
      status: 'pending',
      resumeText: candidate.resumeText ? candidate.resumeText.substring(0, 10000) : null
    };
    await docClient.send(new PutCommand({
      TableName: CANDIDATES_TABLE,
      Item: item
    }));
    savedCount++;
  }
  return savedCount;
}

export async function getCandidatesByJob(jobId) {
  if (!jobId || typeof jobId !== 'string') return [];
  try {
    const items = [];
    let ExclusiveStartKey;
    do {
      const response = await docClient.send(new QueryCommand({
        TableName: CANDIDATES_TABLE,
        IndexName: CANDIDATES_BY_JOB_INDEX,
        KeyConditionExpression: 'jobId = :jobId',
        ExpressionAttributeValues: { ':jobId': jobId },
        ExclusiveStartKey
      }));
      if (response.Items) items.push(...response.Items);
      ExclusiveStartKey = response.LastEvaluatedKey;
    } while (ExclusiveStartKey);
    return items;
  } catch (e) {
    console.error(`[DYNAMO] getCandidatesByJob error:`, e.message);
    throw e;
  }
}

export async function getCandidate(candidateId, jobId) {
  if (!candidateId || !jobId) return null;
  try {
    const res = await docClient.send(new GetCommand({
      TableName: CANDIDATES_TABLE,
      Key: { candidateId, jobId }
    }));
    return res.Item || null;
  } catch (e) {
    console.error(`[DYNAMO] getCandidate error for ${candidateId}:`, e.message);
    throw e;
  }
}

export async function getCandidateById(candidateId) {
  if (!candidateId || typeof candidateId !== 'string') return null;
  try {
    const res = await docClient.send(new QueryCommand({
      TableName: CANDIDATES_TABLE,
      KeyConditionExpression: 'candidateId = :candidateId',
      ExpressionAttributeValues: { ':candidateId': candidateId },
      Limit: 1
    }));
    return res.Items?.[0] || null;
  } catch (e) {
    console.error(`[DYNAMO] getCandidateById error for ${candidateId}:`, e.message);
    throw e;
  }
}

export async function updateCandidate(candidateId, jobId, updates) {
  try {
    const updateExpression = [];
    const expressionAttributeValues = {};
    const expressionAttributeNames = {};

    // Screening results can contain optional fields with undefined values.
    // Filter them first so every expression placeholder has a DynamoDB value.
    Object.entries(updates)
      .filter(([, value]) => value !== undefined)
      .forEach(([key, value], index) => {
        const attrName = `#attr${index}`;
        const attrVal = `:val${index}`;
        updateExpression.push(`${attrName} = ${attrVal}`);
        expressionAttributeNames[attrName] = key;
        expressionAttributeValues[attrVal] = value;
      });

    if (updateExpression.length === 0) return;

    await docClient.send(new UpdateCommand({
      TableName: CANDIDATES_TABLE,
      Key: { candidateId, jobId },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues
    }));
  } catch (e) {
    console.error(`[DYNAMO] updateCandidate error for ${candidateId}:`, e.message);
    throw e;
  }
}

// ---------------- Dashboard (Per-user) ----------------

export async function getDashboardStats(ownerId) {
  if (!ownerId) {
    return {
      totalCandidates: 0,
      avgScore: 0,
      activeJobs: 0,
      totalJobs: 0,
      pipelineCounts: {},
      recentJobs: []
    };
  }

  const userJobs = await getJobsByOwner(ownerId);
  const activeJobs = userJobs.length;

  const candidateLists = await Promise.all(
    userJobs.map((job) => getCandidatesByJob(job.jobId))
  );
  const allCandidates = candidateLists.flat();

  const totalCandidates = allCandidates.length;
  const scores = allCandidates
    .map((c) => c.weighted_score)
    .filter((s) => typeof s === 'number' && !Number.isNaN(s));

  const avgScore = scores.length > 0
    ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
    : 0;

  const recentJobs = [...userJobs]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  return {
    totalCandidates,
    avgScore,
    activeJobs,
    totalJobs: activeJobs,
    pipelineCounts: buildPipelineCounts(allCandidates),
    recentJobs
  };
}

/**
 * Persists the sent timestamp on a candidate after a bulk email send.
 *
 * @param {string} candidateId
 * @param {string} jobId
 * @param {'selected'|'rejected'} kind
 * @param {string} [timestamp]
 * @returns {Promise<string>} The recorded timestamp
 */
export async function recordCandidateEmailSent(candidateId, jobId, kind, timestamp = new Date().toISOString()) {
  const field = kind === 'selected' ? 'selectionEmailSentAt' : 'rejectionEmailSentAt';
  await updateCandidate(candidateId, jobId, { [field]: timestamp });
  return timestamp;
}

// ---------------- Legacy Migration Helpers (Manual Script Only) ----------------

export async function listLegacyJobsWithoutOwner() {
  const items = [];
  let ExclusiveStartKey;
  do {
    const res = await docClient.send(new ScanCommand({
      TableName: JOBS_TABLE,
      FilterExpression: 'attribute_not_exists(ownerId)',
      ExclusiveStartKey
    }));
    if (res.Items) items.push(...res.Items);
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items;
}

export async function assignLegacyJobOwner(jobId, ownerId) {
  await docClient.send(new UpdateCommand({
    TableName: JOBS_TABLE,
    Key: { jobId },
    UpdateExpression: 'SET ownerId = :ownerId, updatedAt = :updatedAt',
    ConditionExpression: 'attribute_exists(jobId) AND attribute_not_exists(ownerId)',
    ExpressionAttributeValues: {
      ':ownerId': ownerId,
      ':updatedAt': new Date().toISOString()
    }
  }));
}

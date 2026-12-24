function averageRanks(values) {
  const ordered = values
    .map((value, index) => ({ value, index }))
    .sort((a, b) => a.value - b.value);
  const ranks = Array(values.length);
  let start = 0;

  while (start < ordered.length) {
    let end = start + 1;
    while (end < ordered.length && ordered[end].value === ordered[start].value) end++;
    const averageRank = ((start + 1) + end) / 2;
    for (let i = start; i < end; i++) ranks[ordered[i].index] = averageRank;
    start = end;
  }
  return ranks;
}

function pearsonCorrelation(a, b) {
  const meanA = a.reduce((sum, value) => sum + value, 0) / a.length;
  const meanB = b.reduce((sum, value) => sum + value, 0) / b.length;
  let numerator = 0;
  let sumSqA = 0;
  let sumSqB = 0;
  for (let i = 0; i < a.length; i++) {
    const deltaA = a[i] - meanA;
    const deltaB = b[i] - meanB;
    numerator += deltaA * deltaB;
    sumSqA += deltaA ** 2;
    sumSqB += deltaB ** 2;
  }
  const denominator = Math.sqrt(sumSqA * sumSqB);
  return denominator === 0 ? null : numerator / denominator;
}

/**
 * Compares model score ordering with recruiter-provided ordinal ranks.
 * recruiterRank uses 1 for the strongest candidate. Returns no metric for
 * constant/identical ranks where correlation is undefined.
 */
export function evaluateRanking(records, topK = 3) {
  if (!Array.isArray(records) || records.length < 2) {
    throw new Error('At least two ranked candidates are required');
  }
  if (!Number.isInteger(topK) || topK < 1) {
    throw new Error('topK must be a positive integer');
  }

  const ids = new Set();
  for (const record of records) {
    if (!record || typeof record.candidateId !== 'string' || !record.candidateId.trim()) {
      throw new Error('Every record must include a candidateId');
    }
    if (ids.has(record.candidateId)) throw new Error('candidateId values must be unique');
    ids.add(record.candidateId);
    if (typeof record.modelScore !== 'number' || !Number.isFinite(record.modelScore)) {
      throw new Error(`Invalid modelScore for ${record.candidateId}`);
    }
    if (!Number.isInteger(record.recruiterRank) || record.recruiterRank < 1 || record.recruiterRank > records.length) {
      throw new Error(`Invalid recruiterRank for ${record.candidateId}`);
    }
  }
  if (new Set(records.map((record) => record.recruiterRank)).size !== records.length) {
    throw new Error('Recruiter ranks must form a complete ordering without ties');
  }

  const modelRanks = averageRanks(records.map((record) => -record.modelScore));
  const recruiterRanks = records.map((record) => record.recruiterRank);
  const correlation = pearsonCorrelation(modelRanks, recruiterRanks);
  const limit = Math.min(topK, records.length);
  const modelTop = new Set(records
    .slice()
    .sort((a, b) => b.modelScore - a.modelScore)
    .slice(0, limit)
    .map((record) => record.candidateId));
  const recruiterTop = new Set(records
    .slice()
    .sort((a, b) => a.recruiterRank - b.recruiterRank)
    .slice(0, limit)
    .map((record) => record.candidateId));
  const overlap = [...modelTop].filter((id) => recruiterTop.has(id)).length;

  return {
    sampleSize: records.length,
    spearmanRankCorrelation: correlation,
    topK: limit,
    topKOverlap: overlap,
    topKOverlapRate: overlap / limit
  };
}

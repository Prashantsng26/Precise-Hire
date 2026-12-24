/**
 * Counts candidates by their current pipeline round for dashboard summaries.
 * Candidates without a round are treated as being in the initial ATS stage.
 * @param {Array<{currentRound?: string}>} candidates
 * @returns {Record<string, number>}
 */
export function buildPipelineCounts(candidates = []) {
  return candidates.reduce((counts, candidate) => {
    const rawRound = typeof candidate?.currentRound === 'string'
      ? candidate.currentRound.trim()
      : '';
    const round = rawRound || 'ATS';
    counts[round] = (counts[round] || 0) + 1;
    return counts;
  }, {});
}

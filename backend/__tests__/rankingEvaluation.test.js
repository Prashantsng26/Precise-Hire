import { evaluateRanking } from '../utils/rankingEvaluation.js';

const aligned = [
  { candidateId: 'syn-1', modelScore: 92, recruiterRank: 1 },
  { candidateId: 'syn-2', modelScore: 75, recruiterRank: 2 },
  { candidateId: 'syn-3', modelScore: 48, recruiterRank: 3 },
  { candidateId: 'syn-4', modelScore: 22, recruiterRank: 4 }
];

describe('evaluateRanking', () => {
  test('returns perfect rank correlation and top-k overlap for an aligned synthetic ordering', () => {
    expect(evaluateRanking(aligned, 2)).toEqual({
      sampleSize: 4,
      spearmanRankCorrelation: 1,
      topK: 2,
      topKOverlap: 2,
      topKOverlapRate: 1
    });
  });

  test('reports disagreement in model and recruiter top-k lists', () => {
    const reversed = aligned.map((item) => ({ ...item, recruiterRank: 5 - item.recruiterRank }));
    const result = evaluateRanking(reversed, 2);
    expect(result.spearmanRankCorrelation).toBe(-1);
    expect(result.topKOverlapRate).toBe(0);
  });

  test('rejects incomplete or duplicate recruiter ordering', () => {
    expect(() => evaluateRanking([aligned[0]])).toThrow(/At least two/);
    expect(() => evaluateRanking([...aligned, { ...aligned[0] }])).toThrow(/unique/);
    expect(() => evaluateRanking(aligned.map((item) => ({ ...item, recruiterRank: 1 })))).toThrow(/complete ordering/);
  });
});

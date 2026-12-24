import { buildCandidateScreenUpdate } from '../utils/screenResult.js';

describe('buildCandidateScreenUpdate', () => {
  test('persists explanations and shortlists successfully scored candidates', () => {
    const result = buildCandidateScreenUpdate({
      scoringStatus: 'scored',
      weighted_score: 84,
      reasoning_steps: { skills_analysis: 'Matched 4 of 5 required skills.' }
    });

    expect(result.status).toBe('shortlisted');
    expect(result.reasoning_steps.skills_analysis).toMatch(/Matched 4 of 5/);
  });

  test.each(['failed', 'skipped_no_resume'])('%s results stay out of the shortlist', (scoringStatus) => {
    const result = buildCandidateScreenUpdate({ scoringStatus, weighted_score: 0 });
    expect(result.status).toBe('pending');
    expect(result.scoringStatus).toBe(scoringStatus);
  });
});

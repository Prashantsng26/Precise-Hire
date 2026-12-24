import { buildPipelineCounts } from '../utils/dashboardStats.js';

describe('buildPipelineCounts', () => {
  test('counts actual pipeline rounds and defaults missing rounds to ATS', () => {
    expect(buildPipelineCounts([
      { currentRound: 'ATS' },
      { currentRound: 'Interview' },
      { currentRound: 'Interview' },
      { currentRound: 'Selected' },
      {},
      { currentRound: '  ' }
    ])).toEqual({ ATS: 3, Interview: 2, Selected: 1 });
  });

  test('returns an empty count object for no candidates', () => {
    expect(buildPipelineCounts()).toEqual({});
  });
});

/** Converts an AI result into persisted fields and avoids auto-shortlisting failures. */
export function buildCandidateScreenUpdate(candidate) {
  return {
    role: candidate.role,
    skills_score: candidate.skills_score,
    experience_score: candidate.experience_score,
    quality_score: candidate.quality_score,
    weighted_score: candidate.weighted_score,
    matched_skills: candidate.matched_skills,
    missing_skills: candidate.missing_skills,
    justification: candidate.justification,
    reasoning_steps: candidate.reasoning_steps,
    flags: candidate.flags || [],
    rank: candidate.rank,
    status: candidate.scoringStatus === 'scored' ? 'shortlisted' : 'pending',
    scoringStatus: candidate.scoringStatus
  };
}

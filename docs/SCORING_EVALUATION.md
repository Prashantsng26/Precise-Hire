# Scoring evaluation protocol

The evaluation helper compares the model's score ordering with an independent recruiter ordering. It reports Spearman rank correlation and top-K overlap. It does not prove hiring accuracy, fairness, or job-related validity.

## Tool check

Run the included synthetic fixture:

```bash
cd backend
node scripts/evaluateRanking.js
```

The fixture only confirms the calculation works. It must never be presented as a product result.

## Real pilot evaluation

1. Use a dataset that the HR organization has approved for this purpose. Remove direct identifiers before storing evaluation records.
2. Freeze the job description, model/provider version, prompt version, score weights, and candidate set before generating model scores.
3. Ask at least two recruiters to rank candidates independently without viewing model scores. Record disagreements; do not silently force consensus.
4. Compare each recruiter ranking separately with model ranking. Report sample size, score version, Spearman correlation, and top-K overlap together.
5. Review misses and subgroup outcomes with the organization. Never use a metric as an automatic rejection rule.
6. Keep evaluation records separate from production candidate profiles, with an agreed deletion date.

Do not publish an accuracy percentage until there is a sufficiently large, representative, organization-approved evaluation set and documented review of its limitations.

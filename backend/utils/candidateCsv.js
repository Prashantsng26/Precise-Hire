const COLUMNS = [
  ['candidateId', 'Candidate ID'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['resumeLink', 'Resume link'],
  ['weighted_score', 'Score'],
  ['skills_score', 'Skills score'],
  ['experience_score', 'Experience score'],
  ['quality_score', 'Resume quality score'],
  ['matched_skills', 'Matched skills'],
  ['missing_skills', 'Missing skills'],
  ['rank', 'Rank'],
  ['currentRound', 'Current round'],
  ['status', 'Status'],
  ['scoringStatus', 'Scoring status'],
  ['justification', 'Score explanation'],
  ['reasoning_steps', 'Reasoning details'],
  ['flags', 'Review flags']
];

function toCellValue(value) {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(String).join('; ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}
function escapeCsvCell(value) {
  let text = toCellValue(value);
  // Prevent spreadsheet formula execution while retaining the original value as text.
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function buildCandidateCsv(candidates) {
  const rows = [COLUMNS.map(([, label]) => escapeCsvCell(label)).join(',')];
  for (const candidate of candidates || []) {
    rows.push(COLUMNS.map(([key]) => escapeCsvCell(candidate?.[key])).join(','));
  }
  return `\uFEFF${rows.join('\r\n')}\r\n`;
}

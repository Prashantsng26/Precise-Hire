import fs from 'node:fs/promises';
import { evaluateRanking } from '../utils/rankingEvaluation.js';

const filePath = process.argv[2] || new URL('../fixtures/scoring-evaluation-synthetic.json', import.meta.url);

try {
  const source = await fs.readFile(filePath, 'utf8');
  const dataset = JSON.parse(source);
  const metrics = evaluateRanking(dataset.candidates, Number(process.env.TOP_K || 3));
  console.log(JSON.stringify({ datasetType: dataset.datasetType || 'unlabelled', metrics }, null, 2));
  if (dataset.datasetType === 'synthetic-tool-check-only') {
    console.log('Synthetic result only: this does not measure product scoring quality.');
  }
} catch (error) {
  console.error('Ranking evaluation failed:', error.message);
  process.exitCode = 1;
}

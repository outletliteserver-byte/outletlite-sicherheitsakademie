import { readFileSync } from 'node:fs';
import { assessAcceptance } from './bilingual-acceptance.mjs';

const queue = JSON.parse(readFileSync(new URL('../content/review-queue.json', import.meta.url), 'utf8'));
const issues = assessAcceptance(queue);
if (issues.length) {
  console.error(`Publication blocked: ${issues.length} bilingual acceptance requirements remain unresolved.`);
  for (const issue of issues.slice(0, 10)) console.error(`  ${issue}`);
  process.exitCode = 1;
} else {
  console.log('Administrative bilingual acceptance records present; human review quality still requires verification.');
}

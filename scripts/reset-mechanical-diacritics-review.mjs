import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../content/review-queue.json', import.meta.url);
const queue = JSON.parse(readFileSync(file, 'utf8'));
let reset = 0;
for (const item of queue.items) {
  const review = item.diacritics;
  if (review.status === 'REVIEWED' &&
      /assistant vocalization with text-identity guard/i.test(review.reviewer ?? '')) {
    review.status = 'PENDING';
    reset++;
  }
}
if (reset) writeFileSync(file, `${JSON.stringify(queue, null, 2)}\n`);
console.log(`Mechanical-only diacritics reviews reset to PENDING: ${reset}`);

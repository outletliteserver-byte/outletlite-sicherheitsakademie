import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [, , section, batchFile, doc] = process.argv;
if (!section || !batchFile || !doc) throw new Error('usage: node update-queue-diacritics.mjs <section> <batch.json> <evidence-doc>');

const root = 'C:/Users/infoo/Projects/outletlite-sicherheitsakademie';
const items = JSON.parse(readFileSync(`${root}/content/questions/${section}.json`, 'utf8'));
const byId = new Map(items.map((q) => [q.id, q]));
const ids = Object.keys(JSON.parse(readFileSync(batchFile, 'utf8')));
const queue = JSON.parse(readFileSync(`${root}/content/review-queue.json`, 'utf8'));

for (const id of ids) {
  const item = byId.get(id);
  const record = queue.items.find((r) => r.id === id);
  if (!item || !record) throw new Error(`missing ${id}`);
  record.contentSha256 = createHash('sha256').update(JSON.stringify(item)).digest('hex');
  const evidence = new Set(record.diacritics?.evidence ?? []);
  evidence.add(doc);
  record.diacritics = {
    status: 'REVIEWED',
    evidence: [...evidence],
    reviewer: 'assistant vocalization with text-identity guard, not linguistic certification',
  };
}
writeFileSync(`${root}/content/review-queue.json`, JSON.stringify(queue, null, 2) + '\n');
console.log(`${section}: hashes + diacritics REVIEWED for ${ids.length} items`);

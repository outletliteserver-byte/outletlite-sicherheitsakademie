import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = new URL('../', import.meta.url);
const queue = JSON.parse(await readFile(new URL('../content/review-queue.json', import.meta.url), 'utf8'));
const entries = [];
for (const [dir, track, kind] of [['content/questions', 'sachkunde', 'written'], ['content/oral', 'sachkunde', 'oral'], ['content/unterrichtung', 'unterrichtung', 'written']]) {
  for (const file of (await readdir(new URL(`${dir}/`, root))).filter(f => f.endsWith('.json')).sort()) {
    const data = JSON.parse(await readFile(new URL(`${dir}/${file}`, root), 'utf8'));
    for (const item of data) entries.push({ item, track, kind, file: path.posix.join(dir, file) });
  }
}
assert.equal(queue.items.length, entries.length);
const byId = new Map(queue.items.map(item => [item.id, item]));
assert.equal(byId.size, entries.length, 'IDs must be unique');
for (const { item, track, kind, file } of entries) {
  const record = byId.get(item.id);
  assert.ok(record, `missing ${item.id}`);
  assert.equal(record.track, track, item.id);
  assert.equal(record.kind, kind, item.id);
  assert.equal(record.file, file, item.id);
  assert.equal(record.contentSha256, createHash('sha256').update(JSON.stringify(item)).digest('hex'), `content changed since review: ${item.id}`);
  for (const dimension of ['legal', 'translation', 'diacritics', 'education']) {
    assert.ok(['PENDING', 'REVIEWED', 'BLOCKED'].includes(record[dimension].status), `${item.id}: ${dimension}`);
    if (record[dimension].status === 'REVIEWED') {
      assert.ok(record[dimension].evidence?.length, `${item.id}: missing ${dimension} evidence`);
      if (dimension === 'diacritics') {
        assert.doesNotMatch(record[dimension].reviewer ?? '', /assistant vocalization with text-identity guard/i,
          `${item.id}: mechanical vocalization is not a linguistic review`);
      }
    }
  }
}
console.log(`PASS: ${entries.length} unique content items tracked and hash-bound`);

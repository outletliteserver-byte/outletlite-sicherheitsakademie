import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const items = JSON.parse(readFileSync(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
const strip = s => s.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '');
for (const [id, answers] of [['SK-R01-0128', [1]], ['SK-R01-0129', [0, 2]]]) {
  const q = items.find(item => item.id === id);
  assert.ok(q, id);
  assert.deepEqual(q.correct, answers, `${id}: answer key changed`);
  assert.deepEqual(q.de.correct, answers);
  assert.deepEqual(q.ar.correct, answers);
  assert.doesNotMatch(strip(q.ar.q), /قاذف/);
  assert.match(strip(q.ar.q), /موظف أمن/);
  assert.match(q.de.q, /Sicherheitsmitarbeiter/);
}
console.log('PASS: security-personnel translation and answer keys');

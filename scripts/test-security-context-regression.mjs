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
  assert.match(q.de.options[answers.at(-1)], /Rechtfertigungsgrund/);
  assert.match(q.de.explanation, /§ 32 StGB/);
  assert.match(q.de.explanation, /Art\. 2 Abs\. 2 GG/);
  assert.match(strip(q.ar.options[answers.at(-1)]), /سببا مبررا/);
  assert.match(q.ar.explanation, /§ 32 StGB/);
  if (id === 'SK-R01-0129') {
    assert.match(q.de.explanation, /Art\. 19 Abs\. 4 GG/);
    assert.match(q.ar.explanation, /Art\. 19 Abs\. 4 GG/);
  }
}
console.log('PASS: security-personnel translation and answer keys');

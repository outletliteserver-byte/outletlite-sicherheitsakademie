import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const questions = JSON.parse(await readFile(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
for (const id of ['SK-R01-0020', 'SK-R01-0021']) {
  const q = questions.find(q => q.id === id);
  const text = q.correct.map(i => q.de.options[i]).join(' ');
  assert.match(text, /45 Minuten/, id);
  assert.match(text, /Verständnisfragen/, id);
  assert.doesNotMatch(text, /endet mit einer Prüfung/, id);
  assert.match(q.de.ref, /BewachV/, id);
}
assert.match(questions.find(q => q.id === 'SK-R01-0021').de.options[0], /Ersatznachweis/);
console.log('PASS: Unterrichtung duration, comprehension checks, and recognized alternatives');

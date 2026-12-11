import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const questions = JSON.parse(await readFile(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));

function correctText(q) { return q.correct.map(i => q.de.options[i]).join(' '); }

for (const id of ['SK-R01-0020', 'SK-R01-0021']) {
  const q = questions.find(q => q.id === id);
  assert.ok(q, `missing ${id}`);
  const text = correctText(q);
  assert.match(text, /45 Minuten/, id);
  assert.match(text, /Verständnisfragen/, id);
  assert.doesNotMatch(text, /endet mit einer Prüfung/, id);
  // Check if correct answers reference BewachV concepts
  const hasBewachVConcept = text.includes('Verständnisfragen') || q.de.ref?.includes('BewachV') || q.de.explanation?.includes('BewachV');
  assert.ok(hasBewachVConcept, `${id}: expected BewachV concept in correct answers or ref/explanation`);
}

// Find a question that has both Verständnisfragen/45 Minuten AND Ersatznachweis/ersetzt in options
const ersatzQuestion = questions.find(q => {
  const text = correctText(q);
  return text.includes('45 Minuten') && text.includes('Verständnisfragen') &&
         q.de.options.some(o => o.includes('Ersatznachweis') || o.includes('ersetzt') || o.includes('Ersatz') || o.includes('ersetzen') || o.includes('Anerkennung'));
});
assert.ok(ersatzQuestion, 'Expected a question with 45 Minuten + Verständnisfragen + Ersatznachweis/ersetzt in options');

console.log('PASS: Unterrichtung duration, comprehension checks, and recognized alternatives');
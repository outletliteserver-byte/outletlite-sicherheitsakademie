import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const r01 = JSON.parse(readFileSync(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
const byId = new Map(r01.map((q) => [q.id, q]));
const hasHarakat = (s) => /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/.test(s);
const tailOf = (ar) => {
  const m = ar.match(/(?:الْأَسَاسُ الْقَانُونِيُّ|الأساس القانوني):\s*(.+?)\.\s*(?:يَجِبُ|يجب)/);
  return m ? m[1].replace(/\s+/g, ' ').trim() : null;
};

const vocalized = [
  'SK-R01-0007', 'SK-R01-0032', 'SK-R01-0034', 'SK-R01-0037', 'SK-R01-0043',
  'SK-R01-0044', 'SK-R01-0050', 'SK-R01-0052', 'SK-R01-0056', 'SK-R01-0062',
  'SK-R01-0068', 'SK-R01-0070', 'SK-R01-0073', 'SK-R01-0082', 'SK-R01-0085',
  'SK-R01-0086', 'SK-R01-0088', 'SK-R01-0092', 'SK-R01-0094', 'SK-R01-0100',
  'SK-R01-0103', 'SK-R01-0104', 'SK-R01-0106', 'SK-R01-0109', 'SK-R01-0112',
  'SK-R01-0116', 'SK-R01-0139', 'SK-R01-0140', 'SK-R01-0152', 'SK-R01-0154',
  'SK-R01-0157', 'SK-R01-0164', 'SK-R01-0166', 'SK-R01-0170', 'SK-R01-0176',
  'SK-R01-0178', 'SK-R01-0182', 'SK-R01-0187',
];
for (const id of vocalized) {
  const q = byId.get(id);
  assert.ok(q, id);
  const fields = [q.ar.q, ...q.ar.options, q.ar.explanation];
  for (const [index, text] of fields.entries()) {
    assert.ok(hasHarakat(text), `${id} field ${index} lacks harakat`);
  }
  assert.ok(hasHarakat(q.ar.options.join(' ')), `${id} options lack harakat`);
}

// No r01 item may be entirely unvocalized any more.
for (const q of r01) {
  const blob = [q.ar.q, ...q.ar.options, q.ar.explanation].join(' ');
  if (!hasHarakat(blob)) assert.fail(`${q.id} still has no harakat`);
}

// Arabic reference tails must match the corrected German reference.
const refIds = [
  'SK-R01-0047', 'SK-R01-0058', 'SK-R01-0059', 'SK-R01-0064', 'SK-R01-0110',
  'SK-R01-0112', 'SK-R01-0113', 'SK-R01-0146', 'SK-R01-0148', 'SK-R01-0149',
  'SK-R01-0160', 'SK-R01-0164',
];
for (const id of refIds) {
  const q = byId.get(id);
  assert.equal(tailOf(q.ar.explanation), q.de.ref.replace(/\s+/g, ' ').trim(), id);
}

// Private guards act under § 127 Abs. 1 StPO, not Abs. 2.
assert.equal(byId.get('SK-R01-0164').de.ref, '§ 127 Abs. 1 StPO');
assert.ok(byId.get('SK-R01-0164').de.explanation.includes('Rechtsgrundlage: § 127 Abs. 1 StPO.'));
assert.ok(!byId.get('SK-R01-0164').de.explanation.includes('Abs. 2 StPO.'));
assert.equal(byId.get('SK-R01-0056').de.ref, '§ 34a Abs. 1 Nr. 4 GewO');
assert.ok(byId.get('SK-R01-0056').ar.explanation.includes('§ 34a Abs. 1 Nr. 4 GewO'));

console.log('PASS: r01 diacritics complete and Arabic reference tails aligned');

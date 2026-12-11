import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const r01 = JSON.parse(readFileSync(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
const hasHarakat = (s) => /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/.test(String(s || ''));
const stripHarakat = (s) => String(s || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');

const tailOf = (ar) => {
  const plain = stripHarakat(ar);
  const m = plain.match(/(?:الأساس القانوني|الأساس النظامي):\s*(.+?)\.\s*(?:يجب|يراعى|هذا)/);
  return m ? m[1].replace(/\s+/g, ' ').trim() : null;
};

for (const q of r01) {
  const fields = [q.ar.q, ...q.ar.options, q.ar.explanation];
  for (const [index, text] of fields.entries()) {
    assert.ok(hasHarakat(text), `${q.id} field ${index} lacks harakat`);
  }
}

let refChecked = 0;
for (const q of r01) {
  const tail = tailOf(q.ar.explanation);
  if (!tail) continue;
  assert.equal(tail, String(q.de.ref).replace(/\s+/g, ' ').trim(), q.id);
  refChecked++;
}
assert.ok(refChecked >= 10, `expected >=10 ref-tail checks, got ${refChecked}`);

const stpo = r01.filter((q) => String(q.de.ref).includes('127') && String(q.de.ref).includes('StPO'));
assert.ok(stpo.length >= 1, 'expected § 127 StPO question');
for (const q of stpo) {
  const text = `${q.de.q} ${q.de.explanation} ${(q.de.options || []).join(' ')}`.toLowerCase();
  const mentionsHaftbefehl = text.includes('haftbefehl');
  const mentionsPrivateArrest = text.includes('jedermann') || text.includes('frischer tat') || text.includes('festnahme dient allein') || text.includes('private dürfen');
  if (mentionsHaftbefehl && !mentionsPrivateArrest) {
    assert.ok(String(q.de.ref).includes('Abs. 2 StPO'), `${q.id} Haftbefehl should cite Abs. 2`);
  } else {
    assert.match(String(q.de.explanation + ' ' + q.de.ref), /127 Abs\. 1 StPO/, `${q.id} private arrest should cite Abs. 1`);
    if (!mentionsHaftbefehl) assert.doesNotMatch(String(q.de.explanation), /Abs\. 2 StPO/, `${q.id} must not cite Abs. 2 for private arrest`);
  }
}

const nr4 = r01.filter((q) => String(q.de.ref).includes('§ 34a Abs. 1 Nr. 4 GewO') || String(q.de.explanation).includes('§ 34a Abs. 1 Nr. 4 GewO'));
assert.ok(nr4.length >= 2, `expected >=2 Nr.4 questions, got ${nr4.length}`);
for (const q of nr4) {
  assert.ok(String(q.de.explanation).includes('§ 34a Abs. 1 Nr. 4 GewO'), q.id);
  assert.ok(String(q.ar.explanation).includes('§ 34a Abs. 1 Nr. 4 GewO'), q.id);
}

console.log(`PASS: r01 diacritics complete (${r01.length} items), ref tails aligned (${refChecked}), key legal refs present`);

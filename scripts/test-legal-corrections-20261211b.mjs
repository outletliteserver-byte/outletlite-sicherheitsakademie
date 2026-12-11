import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const r01 = JSON.parse(await readFile(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
const r06 = JSON.parse(await readFile(new URL('../content/questions/r06.json', import.meta.url), 'utf8'));
const u = JSON.parse(await readFile(new URL('../content/unterrichtung/questions.json', import.meta.url), 'utf8'));
const all = [...r01, ...r06, ...u];
const byId = new Map(all.map((q) => [q.id, q]));
const get = (id) => {
  const q = byId.get(id);
  assert.ok(q, `missing ${id}`);
  return q;
};
const correctText = (q) => q.correct.map((i) => q.de.options[i]).join(' ');
const joined = (q) => [q.de.q, ...q.de.options, q.de.explanation, q.de.ref ?? ''].join(' ');

// Erlaubnispflicht is tied to a commercial activity, not to an absolute size threshold.
assert.match(correctText(get('SK-R01-0013')), /gewerbsmäßig/);
assert.match(joined(get('SK-R01-0015')), /gewerbsmäßig/);

// Unterrichtung: certificate, attendance without absence, comprehension checks, § 8 alternatives.
assert.match(joined(get('SK-R01-0019')), /§ 8 BewachV/);
assert.match(joined(get('SK-R01-0023')), /§ 8 BewachV/);
assert.match(joined(get('SK-R01-0024')), /Datenschutz/);
assert.match(joined(get('SK-R01-0024')), /Sicherheitstechnik/);
assert.match(joined(get('SK-R01-0025')), /§ 8 BewachV/);
assert.match(correctText(get('SK-R01-0026')), /Bescheinigung/);
assert.match(joined(get('SK-R01-0026')), /ohne Fehlzeiten/);
assert.match(joined(get('SK-R01-0027')), /ohne Fehlzeiten/);
assert.match(joined(get('SK-R01-0030')), /nicht befristet/);
assert.match(correctText(get('SK-R01-0031')), /ohne Fehlzeiten/);
assert.match(joined(get('SK-R01-0031')), /§ 6 Abs\. 2 BewachV/);
assert.match(joined(get('SK-R01-0033')), /§ 8/);

// No fictitious final examination or certificate of the Unterrichtung.
for (const id of ['SK-R01-0026', 'SK-R01-0027', 'SK-R01-0031', 'SK-R01-0033']) {
  assert.doesNotMatch(joined(get(id)), /Zertifikat über die erfolgreiche Unterrichtung|besteht die Abschlussprüfung der Unterrichtung/, id);
}
assert.doesNotMatch(joined(get('SK-R01-0022')), /Erste Hilfe/);
assert.doesNotMatch(joined(get('SK-R01-0024')), /Erste Hilfe/);

// § 34a Abs. 1a Satz 2 GewO list: no blanket Sachkunde for person protection,
// event admission or refugee accommodation without the statutory leadership condition.
assert.match(get('SK-R01-0035').de.q, /Kontrollgänge im öffentlichen Verkehrsraum/);
assert.doesNotMatch(joined(get('SK-R01-0035')), /Personenschutz|Schutz von Personen/);
assert.match(joined(get('SK-R01-0036')), /Ladendieben/);
assert.doesNotMatch(joined(get('SK-R01-0036')), /Personenschutz|Schutz von Personen/);
assert.match(get('SK-R01-0038').de.q, /Discothek|Diskothek/);
assert.match(joined(get('SK-R01-0039')), /Diskothek/);
for (const id of ['SK-R01-0040', 'SK-R01-0041', 'SK-R01-0042', 'SK-R01-0046', 'SK-R01-0048', 'SK-R01-0049', 'SK-R01-0051', 'SK-R06-0047', 'SK-R06-0048']) {
  assert.match(joined(get(id)), /leitende[rn]? Funktion/, id);
}
assert.match(joined(get('SK-R01-0048')), /§ 11 Abs\. 6 BewachV/);
assert.match(joined(get('SK-R06-0048')), /§ 18( Abs\. 3)? BewachV/);

console.log('PASS: corrected Erlaubnis, Unterrichtung and Sachkunde statements');

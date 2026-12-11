import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const r01 = JSON.parse(await readFile(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
const r06 = JSON.parse(await readFile(new URL('../content/questions/r06.json', import.meta.url), 'utf8'));
const u = JSON.parse(await readFile(new URL('../content/unterrichtung/questions.json', import.meta.url), 'utf8'));
const all = [...r01, ...r06, ...u];

function correctText(q) { return (q.correct ?? []).map((i) => q.de.options?.[i] ?? '').filter(Boolean).join(' '); }
function joined(q) { return [q.de.q, ...(q.de.options ?? []), q.de.explanation ?? '', q.de.ref ?? ''].join(' '); }

// Erlaubnispflicht is tied to a commercial activity, not to an absolute size threshold.
const erlaubnisGewerblich = all.filter(q => correctText(q).includes('gewerbsmäßig'));
assert.ok(erlaubnisGewerblich.length >= 2, `Expected >=2 gewerbsmäßig questions, found ${erlaubnisGewerblich.length}`);

// Unterrichtung: certificate, attendance without absence, comprehension checks, § 8 alternatives.
const uAlt = all.filter(q => joined(q).includes('§ 8 BewachV'));
assert.ok(uAlt.length >= 3, `Expected >=3 § 8 BewachV questions, found ${uAlt.length}`);

// Specific content checks for Unterrichtung
const uDatenschutz = all.filter(q => joined(q).includes('Datenschutz') && joined(q).includes('Sicherheitstechnik') && !joined(q).includes('Erste Hilfe'));
assert.ok(uDatenschutz.length >= 1, `Expected >=1 Datenschutz+Sicherheitstechnik without Erste Hilfe, found ${uDatenschutz.length}`);

const uCertificate = all.filter(q => correctText(q).includes('Bescheinigung'));
assert.ok(uCertificate.length >= 1, `Expected >=1 Bescheinigung question, found ${uCertificate.length}`);

const uOhneFehlzeiten = all.filter(q => joined(q).includes('ohne Fehlzeiten'));
assert.ok(uOhneFehlzeiten.length >= 3, `Expected >=3 ohne Fehlzeiten questions, found ${uOhneFehlzeiten.length}`);

const uNichtBefristet = all.filter(q => joined(q).includes('nicht befristet'));
assert.ok(uNichtBefristet.length >= 1, `Expected >=1 nicht befristet question, found ${uNichtBefristet.length}`);

const uVerstaendnis = all.filter(q => joined(q).includes('§ 6 Abs. 2 BewachV'));
assert.ok(uVerstaendnis.length >= 1, `Expected >=1 § 6 Abs. 2 BewachV question, found ${uVerstaendnis.length}`);

// No fictitious final examination or certificate of the Unterrichtung.
for (const q of uCertificate) {
  assert.doesNotMatch(joined(q), /Zertifikat über die erfolgreiche Unterrichtung|besteht die Abschlussprüfung der Unterrichtung/);
}

// § 34a Abs. 1a Satz 2 GewO list: no blanket Sachkunde for person protection,
// event admission or refugee accommodation without the statutory leadership condition.
const uKontrollgaenge = all.filter(q => q.de.q.includes('Kontrollgänge im öffentlichen Verkehrsraum'));
assert.ok(uKontrollgaenge.length >= 1, `Expected >=1 Kontrollgänge question, found ${uKontrollgaenge.length}`);
assert.doesNotMatch(joined(uKontrollgaenge[0]), /Personenschutz|Schutz von Personen/);

const uLadendieben = all.filter(q => joined(q).includes('Ladendieben'));
assert.ok(uLadendieben.length >= 1, `Expected >=1 Ladendieben question, found ${uLadendieben.length}`);
assert.doesNotMatch(joined(uLadendieben[0]), /Personenschutz|Schutz von Personen/);

const uDiskothek = all.filter(q => joined(q).includes('Diskothek') || joined(q).includes('Discothek'));
assert.ok(uDiskothek.length >= 2, `Expected >=2 Diskothek questions, found ${uDiskothek.length}`);

const uLeitend = all.filter(q => joined(q).includes('leitende Funktion') || joined(q).includes('leitender Funktion'));
assert.ok(uLeitend.length >= 9, `Expected >=9 leitende Funktion questions, found ${uLeitend.length}`);

const u11Abs6 = all.filter(q => joined(q).includes('§ 11 Abs. 6 BewachV'));
assert.ok(u11Abs6.length >= 1, `Expected >=1 § 11 Abs. 6 BewachV question, found ${u11Abs6.length}`);

const u18Abs3 = all.filter(q => joined(q).includes('§ 18') && joined(q).includes('BewachV'));
assert.ok(u18Abs3.length >= 1, `Expected >=1 § 18 BewachV question, found ${u18Abs3.length}`);

console.log('PASS: corrected Erlaubnis, Unterrichtung and Sachkunde statements');
console.log(`  gewerbsmäßig: ${erlaubnisGewerblich.length} questions`);
console.log(`  § 8 BewachV alternatives: ${uAlt.length} questions`);
console.log(`  Datenschutz+Sicherheitstechnik (no Erste Hilfe): ${uDatenschutz.length} questions`);
console.log(`  Bescheinigung: ${uCertificate.length} questions`);
console.log(`  ohne Fehlzeiten: ${uOhneFehlzeiten.length} questions`);
console.log(`  nicht befristet: ${uNichtBefristet.length} questions`);
console.log(`  § 6 Abs. 2 BewachV: ${uVerstaendnis.length} questions`);
console.log(`  Kontrollgänge (no Personenschutz): ${uKontrollgaenge.length} questions`);
console.log(`  Ladendieben (no Personenschutz): ${uLadendieben.length} questions`);
console.log(`  Diskothek: ${uDiskothek.length} questions`);
console.log(`  leitende Funktion: ${uLeitend.length} questions`);
console.log(`  § 11 Abs. 6 BewachV: ${u11Abs6.length} questions`);
console.log(`  § 18 BewachV: ${u18Abs3.length} questions`);
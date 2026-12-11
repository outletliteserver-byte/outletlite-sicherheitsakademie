#!/usr/bin/env node
// Checks generated questions without modifying the curated content bank.
// Optional --output-dir creates a new candidate directory outside the project.
//
// Fact file format (UTF-8, one item per line):
//   @Topic|level|legal reference
//   German context sentence :: Arabic context sentence :: German correct statement :: Arabic correct statement
//
// The generator appends a rotating closing question, fills three section-specific
// FALSE statements as distractors, and emits both languages index-aligned.
// Every second fact additionally produces one multiple-answer item (two true statements).
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const FDIR = path.join(ROOT, 'content', 'facts');
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--output-dir' || !args[1])) {
  throw new Error('Usage: node scripts/build-bank.cjs [--output-dir NEW_EXTERNAL_DIRECTORY]');
}
let outputDir = null;
if (args.length) {
  const requested = path.resolve(args[1]);
  // Require an existing parent and a new destination. Resolve symlinks before
  // checking boundaries so an alias cannot target the canonical content tree.
  const parent = fs.realpathSync(path.dirname(requested));
  const resolved = path.join(parent, path.basename(requested));
  const project = fs.realpathSync(ROOT);
  const relative = path.relative(project, resolved);
  if (!relative || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative))) {
    throw new Error('Candidate output must be outside the project');
  }
  fs.mkdirSync(resolved); // Refuse to overwrite any existing directory.
  outputDir = resolved;
}
const distractors = require('./content/distractors.cjs');

const SECTIONS = ['r01', 'r02', 'r03', 'r04', 'r05', 'r06', 'r07', 'r08', 'r09', 'r10', 'r11', 'r12'];

const DE_CLOSERS = [
  'Welche Aussage ist richtig?',
  'Was gilt in dieser Situation?',
  'Welche Antwort ist zutreffend?',
  'Wie ist die Rechtslage?',
  'Welche Feststellung ist korrekt?',
  'Welche Aussage trifft zu?',
];
const AR_CLOSERS = [
  'أي من العبارات التالية صحيحة؟',
  'ما هو الصحيح في هذه الحالة؟',
  'أي إجابة هي الصحيحة؟',
  'كيف هي الوضعية القانونية؟',
  'أي من العبارات التالية ينطبق؟',
  'ما الحكم الصحيح؟',
];
const MULTI_DE = [
  'Welche zwei Aussagen sind richtig?',
  'Welche zwei Feststellungen treffen zu?',
  'Welche zwei Antworten sind zutreffend?',
  'Welche zwei Aussagen entsprechen der Rechtslage?',
];
const MULTI_AR = [
  'أي عبارتين من التالي صحيحتان؟',
  'أي استنتاجين من التالي ينطبقان؟',
  'أي إجابتين من التالي صحيحتان؟',
  'أي عبارتين تطابقان الوضع القانوني؟',
];
const MULTI_LEAD_DE = ['Im Zusammenhang mit', 'Zur Prüfung von', 'Bei der Bewertung von', 'Im Sachgebiet'];
const MULTI_LEAD_AR = ['في ما يتعلق بـ', 'عند تقييم', 'في مجال', 'بخصوص'];

const STOP = new Set(
  ('der die das den dem des ein eine einer eines einem einen und oder aber nicht nur auch bei mit von zum zur fuer für ist sind wird werden muss muessen müssen darf duerfen dürfen kann koennen können ' +
    'sowie nach vor aus auf im in am an als dass diese dieser dieses jede jeder jedes alle allen wenn dann ' +
    'the and that this with from must may shall which').split(/\s+/),
);

function norm(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function tokens(s) {
  return new Set(norm(s).split(' ').filter(Boolean));
}
function jaccard(a, b) {
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}
function keywords(text, count) {
  const words = String(text).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 6 && !STOP.has(w.toLowerCase()));
  const out = [];
  for (const w of words) if (!out.some((o) => o.toLowerCase() === w.toLowerCase())) out.push(w);
  return out.slice(0, count).join(' ');
}

function parseFacts(sectionId) {
  const file = path.join(FDIR, sectionId + '.txt');
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const facts = [];
  let topic = sectionId;
  let level = 2;
  let ref = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('@')) {
      const [t, l, r] = line.slice(1).split('|').map((x) => x.trim());
      topic = t || topic;
      level = Number(l) || 2;
      ref = r || '';
      continue;
    }
    const parts = line.split(' :: ').map((x) => x.trim());
    if (parts.length !== 4) {
      throw new Error(`${sectionId}: bad fact line (${parts.length} fields): ${line.slice(0, 90)}`);
    }
    facts.push({ topic, level, ref, ctxDe: parts[0], ctxAr: parts[1], ansDe: parts[2], ansAr: parts[3] });
  }
  return facts;
}

function pickDistractors(pool, correct, need, cursor) {
  const used = new Set([norm(correct)]);
  const out = [];
  const n = pool.de.length;
  for (let step = 0; step < n && out.length < need; step++) {
    const i = (cursor + step) % n;
    const nk = norm(pool.de[i]);
    if (used.has(nk)) continue;
    used.add(nk);
    out.push({ de: pool.de[i], ar: pool.ar[i], i });
  }
  if (out.length < need) throw new Error('not enough distractors for: ' + correct.slice(0, 60));
  return out;
}

function placeCorrect(len, pos, total = 4) {
  const idx = [];
  for (let k = 0; k < len; k++) idx.push((pos + k) % total);
  return idx;
}

function build() {
  const allStems = []; // { id, nq, toks }
  const problems = [];
  const report = [];

  SECTIONS.forEach((sectionId, secIdx) => {
    const facts = parseFacts(sectionId);
    if (!facts.length) {
      report.push(`${sectionId}: 0 facts -> 0 questions (MISSING FILE)`);
      return;
    }
    const pool = distractors[sectionId];
    if (!pool) throw new Error('no distractor pool for ' + sectionId);
    const out = [];
    let seq = 0;
    let multi = 0;
    let dcur = secIdx * 5;

    const emitSingle = (f, i) => {
      const pos = (seq * 3 + secIdx) % 4;
      const d = pickDistractors(pool, f.ansDe, 3, dcur);
      dcur += 3;
      const optsDe = new Array(4);
      const optsAr = new Array(4);
      optsDe[pos] = f.ansDe;
      optsAr[pos] = f.ansAr;
      let k = 0;
      for (let j = 0; j < 4; j++) {
        if (j === pos) continue;
        optsDe[j] = d[k].de;
        optsAr[j] = d[k].ar;
        k++;
      }
      const closer = DE_CLOSERS[(seq + secIdx) % DE_CLOSERS.length];
      const closerAr = AR_CLOSERS[(seq + secIdx) % AR_CLOSERS.length];
      let expDe = `Richtig ist: ${f.ansDe} Rechtsgrundlage: ${f.ref || 'gesetzliche Regelung'}.`;
      if (expDe.length < 45) expDe += ' Diese Regel ist im Bewachungsgewerbe unmittelbar zu beachten.';
      const expAr = `الصحيح: ${f.ansAr} الأساس القانوني: ${f.ref || 'القاعدة القانونية'}. يجب مراعاة هذه القاعدة مباشرة في مهنة الحراسة.`;
      seq++;
      const q = {
        id: `SK-${sectionId.toUpperCase()}-${String(seq).padStart(4, '0')}`,
        section: sectionId,
        topic: f.topic,
        level: f.level,
        type: 'single',
        de: {
          q: `${f.ctxDe} ${closer}`,
          options: optsDe,
          correct: [pos],
          explanation: expDe,
          ref: f.ref || undefined,
        },
        ar: { q: `${f.ctxAr} ${closerAr}`, options: optsAr, explanation: expAr, correct: [pos] },
        correct: [pos],
      };
      out.push(q);
      return q;
    };

    const emitMulti = (a, b, i) => {
      const clip = (s, max) => {
        if (s.length <= max) return s;
        const cut = s.slice(0, max);
        const sp = cut.lastIndexOf(' ');
        return (sp > max * 0.6 ? cut.slice(0, sp) : cut).trim() + ' …';
      };
      const pos = (seq * 3 + secIdx) % 4;
      const idx = [pos, (pos + 2) % 4];
      const d = pickDistractors(pool, a.ansDe + ' ' + b.ansDe, 2, dcur);
      dcur += 2;
      const optsDe = new Array(4);
      const optsAr = new Array(4);
      optsDe[idx[0]] = a.ansDe;
      optsAr[idx[0]] = a.ansAr;
      optsDe[idx[1]] = b.ansDe;
      optsAr[idx[1]] = b.ansAr;
      let k = 0;
      for (let j = 0; j < 4; j++) {
        if (j === idx[0] || j === idx[1]) continue;
        optsDe[j] = d[k].de;
        optsAr[j] = d[k].ar;
        k++;
      }
      const closer = MULTI_DE[(i + secIdx) % MULTI_DE.length];
      const closerAr = MULTI_AR[(i + secIdx) % MULTI_AR.length];
      const expDe = `Richtig sind zwei Aussagen: ${a.ansDe} Und: ${b.ansDe} Rechtsgrundlage: ${a.ref || b.ref || 'gesetzliche Regelung'}.`;
      const expAr = `الصحيح عبارتان: ${a.ansAr} وأيضاً: ${b.ansAr} الأساس القانوني: ${a.ref || b.ref || 'القاعدة القانونية'}.`;
      seq++;
      multi++;
      const q = {
        id: `SK-${sectionId.toUpperCase()}-${String(seq).padStart(4, '0')}`,
        section: sectionId,
        topic: a.topic,
        level: a.level,
        type: 'multiple',
        de: {
          q: `Fall 1: ${clip(a.ctxDe, 100)} Fall 2: ${clip(b.ctxDe, 100)} ${closer}`,
          options: optsDe,
          correct: idx.sort(),
          explanation: expDe,
          ref: a.ref || undefined,
        },
        ar: {
          q: `الحالة 1: ${clip(a.ctxAr, 95)} الحالة 2: ${clip(b.ctxAr, 95)} ${closerAr}`,
          options: optsAr,
          explanation: expAr,
          correct: idx.sort(),
        },
        correct: idx.sort(),
      };
      out.push(q);
      return q;
    };

    facts.forEach((f, i) => {
      const s = emitSingle(f, i);
      allStems.push({ id: s.id, nq: norm(s.de.q), toks: tokens(s.de.q) });
      if (i % 2 === 1) {
        const m = emitMulti(facts[i - 1], f, i);
        allStems.push({ id: m.id, nq: norm(m.de.q), toks: tokens(m.de.q) });
      }
    });

    // structural self-check
    const byNorm = new Map();
    out.forEach((q) => {
      if (q.de.options.length !== 4) problems.push(`${q.id}: options ${q.de.options.length}`);
      if (new Set(q.de.options.map(norm)).size !== 4) problems.push(`${q.id}: duplicate option text`);
      if (q.de.q.length < 15) problems.push(`${q.id}: stem too short`);
      if (q.de.explanation.length < 40) problems.push(`${q.id}: explanation too short`);
      if (!/[\u0600-\u06FF]/.test(q.ar.q)) problems.push(`${q.id}: ar.q without Arabic`);
      if (byNorm.has(norm(q.de.q))) problems.push(`${q.id}: identical stem to ${byNorm.get(norm(q.de.q))}`);
      byNorm.set(norm(q.de.q), q.id);
    });
    const ratio = multi / out.length;
    if (ratio > 0.45) problems.push(`${sectionId}: multiple share ${(ratio * 100).toFixed(0)}% > 45%`);

    if (outputDir) fs.writeFileSync(path.join(outputDir, sectionId + '.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
    report.push(`${sectionId}: ${out.length} questions (${multi} multiple, ${((multi / out.length) * 100).toFixed(1)}%)`);
  });

  // near-duplicate scan across all sections
  const near = [];
  for (let i = 0; i < allStems.length; i++) {
    for (let j = i + 1; j < allStems.length; j++) {
      const s = jaccard(allStems[i].toks, allStems[j].toks);
      if (s >= 0.86) near.push({ a: allStems[i].id, b: allStems[j].id, s });
    }
  }

  console.log(report.join('\n'));
  console.log(`TOTAL questions: ${allStems.length}`);
  if (problems.length) {
    console.log(`\nPROBLEMS (${problems.length}):`);
    problems.slice(0, 40).forEach((p) => console.log('  x ' + p));
  }
  if (near.length) {
    console.log(`\nNEAR-DUPLICATES (${near.length}):`);
    near.slice(0, 40).forEach((n) => console.log(`  ! ${n.a} ~ ${n.b} (${(n.s * 100).toFixed(0)}%)`));
  }
  if (!problems.length && !near.length) console.log('\nSELF-CHECK: OK');
}

build();

// Merge a corrected batch slice back into the curated content file.
// Fail-closed: any structural change, id change, answer-key change or missing
// field aborts the merge without touching the source file.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadPlan, savePlan, SLICE_DIR } from './batch-plan.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sha = v => createHash('sha256').update(JSON.stringify(v)).digest('hex');

const TOP_KEYS = ['id', 'section', 'topic', 'level', 'type', 'correct', 'de', 'ar', 'situation', 'situationAr', 'question', 'questionAr', 'expected', 'expectedAr', 'ref'];

function fail(batchId, msg) {
  console.error(`MERGE BLOCKED ${batchId}: ${msg}`);
  process.exitCode = 1;
}

function checkString(value, label) {
  if (typeof value !== 'string' || !value.trim()) fail(label, `empty or non-string: ${label}`);
}

// Arabic fields must contain Arabic script and no mojibake ('?' runs), which
// a mis-encoded write produces.
function checkArabic(value, label) {
  if (typeof value !== 'string') return fail(label, `non-string: ${label}`);
  if (!/[\u0600-\u06FF]/.test(value)) fail(label, `no Arabic script: ${label}`);
  if (/\?{2,}/.test(value)) fail(label, `mojibake '?' run: ${label}`);
}

function validate(orig, next, batchId) {
  if (!Array.isArray(next) || next.length !== orig.length) {
    return fail(batchId, `length changed ${orig.length} -> ${Array.isArray(next) ? next.length : 'non-array'}`);
  }
  for (let i = 0; i < orig.length; i++) {
    const o = orig[i], n = next[i];
    if (!n || typeof n !== 'object') return fail(batchId, `${o.id}: not an object`);
    if (n.id !== o.id) return fail(batchId, `id changed at index ${i}: ${o.id} -> ${n?.id}`);
    if (JSON.stringify(n.correct) !== JSON.stringify(o.correct)) {
      return fail(batchId, `${o.id}: answer key changed ${JSON.stringify(o.correct)} -> ${JSON.stringify(n.correct)}`);
    }
    for (const key of ['section', 'topic', 'level', 'type', 'track']) {
      if (key in o && JSON.stringify(n[key]) !== JSON.stringify(o[key])) {
        return fail(batchId, `${o.id}: ${key} changed`);
      }
    }
    if ('de' in o && 'ar' in o) {
      if (typeof n.de?.q !== 'string' || typeof n.ar?.q !== 'string') return fail(batchId, `${o.id}: missing de.q/ar.q`);
      if (!Array.isArray(n.de.options) || n.de.options.length !== o.de.options.length) return fail(batchId, `${o.id}: de.options shape changed`);
      if (!Array.isArray(n.ar.options) || n.ar.options.length !== o.ar.options.length) return fail(batchId, `${o.id}: ar.options shape changed`);
      if (JSON.stringify(n.de.correct) !== JSON.stringify(o.de.correct)) return fail(batchId, `${o.id}: de.correct changed`);
      if (JSON.stringify(n.ar.correct) !== JSON.stringify(o.ar.correct)) return fail(batchId, `${o.id}: ar.correct changed`);
      for (const [lang, obj] of [['de', n.de], ['ar', n.ar]]) {
        checkString(obj.q, `${o.id}.${lang}.q`);
        obj.options.forEach((op, j) => checkString(op, `${o.id}.${lang}.options[${j}]`));
        checkString(obj.explanation, `${o.id}.${lang}.explanation`);
        if (lang === 'ar') {
          checkArabic(obj.q, `${o.id}.ar.q`);
          obj.options.forEach((op, j) => checkArabic(op, `${o.id}.ar.options[${j}]`));
          checkArabic(obj.explanation, `${o.id}.ar.explanation`);
        }
      }
    }
    if ('situation' in o) {
      for (const k of ['situation', 'question']) checkString(n[k], `${o.id}.${k}`);
      for (const k of ['situationAr', 'questionAr']) {
        checkString(n[k], `${o.id}.${k}`);
        checkArabic(n[k], `${o.id}.${k}`);
      }
      if (!Array.isArray(n.expected) || !n.expected.length) return fail(batchId, `${o.id}: expected missing`);
      for (const k of ['expected', 'expectedAr']) {
        if (Array.isArray(o[k]) && (!Array.isArray(n[k]) || n[k].length !== o[k].length)) {
          return fail(batchId, `${o.id}: ${k} shape changed`);
        }
      }
      if (Array.isArray(n.expectedAr)) n.expectedAr.forEach((v, j) => checkArabic(v, `${o.id}.expectedAr[${j}]`));
    }
  }
  return true;
}

function mergeBatch(plan, batch) {
  const outPath = join(SLICE_DIR, `${batch.id}.out.json`);
  if (!existsSync(outPath)) return 'MISSING';
  let next;
  try {
    next = JSON.parse(readFileSync(outPath, 'utf8'));
  } catch (e) {
    return fail(batch.id, `invalid JSON in output: ${e.message}`);
  }
  const filePath = join(root, batch.file);
  const items = JSON.parse(readFileSync(filePath, 'utf8'));
  const orig = items.slice(batch.start, batch.end);
  if (!validate(orig, next, batch.id)) return 'BLOCKED';
  for (let i = 0; i < next.length; i++) items[batch.start + i] = next[i];
  writeFileSync(filePath, JSON.stringify(items, null, 2) + '\n');
  batch.status = 'MERGED';
  batch.mergedSha256 = sha(next);
  return 'MERGED';
}

function refreshQueue(plan) {
  const queuePath = join(root, 'content', 'review-queue.json');
  const queue = JSON.parse(readFileSync(queuePath, 'utf8'));
  const wanted = new Map();
  for (const b of plan.batches) if (b.status === 'MERGED') for (const id of b.ids) wanted.set(id, b.file);
  const files = new Map();
  let updated = 0;
  for (const item of queue.items) {
    const file = wanted.get(item.id);
    if (!file) continue;
    if (!files.has(file)) files.set(file, JSON.parse(readFileSync(join(root, file), 'utf8')));
    const content = files.get(file).find(q => q.id === item.id);
    if (!content) continue;
    const h = sha(content);
    if (item.contentSha256 !== h) { item.contentSha256 = h; updated++; }
  }
  if (updated) writeFileSync(queuePath, JSON.stringify(queue, null, 2) + '\n');
  return updated;
}

const only = process.argv.slice(2).filter(a => !a.startsWith('-'));
const plan = loadPlan();
if (!plan) { console.error('no batch plan; run: node scripts/batch-plan.mjs init'); process.exit(1); }

let merged = 0, blocked = 0, missing = 0;
for (const batch of plan.batches) {
  if (batch.status === 'MERGED') continue;
  if (only.length && !only.includes(batch.id)) continue;
  const r = mergeBatch(plan, batch);
  if (r === 'MERGED') merged++;
  else if (r === 'BLOCKED') blocked++;
  else missing++;
}
savePlan(plan);
const updated = refreshQueue(plan);
console.log(`merge: ${merged} merged, ${blocked} blocked, ${missing} missing output; queue hashes refreshed: ${updated}`);
if (blocked) process.exitCode = 1;

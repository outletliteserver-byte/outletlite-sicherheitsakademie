// Persistent bilingual batch plan: slices content into review batches and
// tracks status. PENDING is not approval; MERGED means corrected content was
// validated and written back, never that an expert reviewed it.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SLICE_DIR = process.env.OLAB_SLICE_DIR ||
  join(process.env.TEMP || process.env.TMP || '.', 'olab-batches');
const PLAN_PATH = join(root, 'content', 'batch-plan.json');
const BATCH_SIZE = 50;
const ORAL_BATCH_SIZE = 12;

const sources = [
  ...['r01', 'r02', 'r03', 'r04', 'r05', 'r06', 'r07', 'r08', 'r09', 'r10', 'r11', 'r12']
    .map(f => ({ kind: 'written', file: `content/questions/${f}.json`, size: BATCH_SIZE })),
  { kind: 'unterrichtung', file: 'content/unterrichtung/questions.json', size: BATCH_SIZE },
  ...['oral-a', 'oral-b', 'oral-c1', 'oral-c2', 'oral-d']
    .map(f => ({ kind: 'oral', file: `content/oral/${f}.json`, size: ORAL_BATCH_SIZE })),
];

function load(file) {
  return JSON.parse(readFileSync(join(root, file), 'utf8'));
}

export function buildPlan() {
  const batches = [];
  for (const src of sources) {
    const items = load(src.file);
    for (let i = 0; i < items.length; i += src.size) {
      const slice = items.slice(i, i + src.size);
      const prefix = src.kind === 'written' ? 'W' : src.kind === 'oral' ? 'O' : 'U';
      batches.push({
        id: `${prefix}${String(batches.filter(b => b.id[0] === prefix).length + 1).padStart(3, '0')}`,
        kind: src.kind,
        file: src.file,
        start: i,
        end: Math.min(i + src.size, items.length),
        ids: slice.map(x => x.id),
        status: 'PENDING',
        mergedSha256: '',
        note: '',
      });
    }
  }
  return {
    schema: 'olab.batch-plan/v1',
    note: 'Status MERGED = corrected content validated and written back by an automated bilingual pass. It is not independent expert approval; review-queue dimensions stay PENDING until real review evidence exists.',
    batchSize: BATCH_SIZE,
    oralBatchSize: ORAL_BATCH_SIZE,
    batches,
  };
}

export function savePlan(plan) {
  writeFileSync(PLAN_PATH, JSON.stringify(plan, null, 2) + '\n');
}

export function loadPlan() {
  if (!existsSync(PLAN_PATH)) return null;
  return JSON.parse(readFileSync(PLAN_PATH, 'utf8'));
}

export function writeSlices(plan) {
  mkdirSync(SLICE_DIR, { recursive: true });
  const cache = new Map();
  let count = 0;
  for (const b of plan.batches) {
    if (!cache.has(b.file)) cache.set(b.file, load(b.file));
    const items = cache.get(b.file).slice(b.start, b.end);
    writeFileSync(join(SLICE_DIR, `${b.id}.in.json`), JSON.stringify(items, null, 2) + '\n');
    count++;
  }
  return count;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const cmd = process.argv[2] || 'init';
  if (cmd === 'init') {
    let plan = loadPlan();
    if (!plan) {
      plan = buildPlan();
      savePlan(plan);
    }
    const n = writeSlices(plan);
    const by = {};
    for (const b of plan.batches) by[b.status] = (by[b.status] || 0) + 1;
    console.log(`plan: ${plan.batches.length} batches, ${n} slices in ${SLICE_DIR}`);
    console.log('status:', JSON.stringify(by));
  } else if (cmd === 'status') {
    const plan = loadPlan();
    const by = {};
    for (const b of plan.batches) by[b.status] = (by[b.status] || 0) + 1;
    console.log(`${plan.batches.length} batches:`, JSON.stringify(by));
    for (const b of plan.batches.filter(x => x.status !== 'MERGED')) {
      console.log(`  ${b.status.padEnd(8)} ${b.id} ${b.file} [${b.start}:${b.end}]`);
    }
  } else {
    console.error(`unknown command: ${cmd}`);
    process.exit(1);
  }
}

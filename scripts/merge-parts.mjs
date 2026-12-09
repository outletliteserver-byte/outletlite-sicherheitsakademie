#!/usr/bin/env node
// Merge content/questions/<section>.partN.json into <section>.json, sorted by id.
import { readdir, readFile, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QDIR = path.join(ROOT, 'content', 'questions');

const files = (await readdir(QDIR)).filter((f) => /\.part\d+\.json$/.test(f));
const groups = new Map();
for (const f of files) {
  const m = f.match(/^([a-z0-9]+)\.part(\d+)\.json$/);
  if (!m) continue;
  const key = m[1];
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push({ file: f, n: Number(m[2]) });
}

for (const [section, parts] of [...groups.entries()].sort()) {
  parts.sort((a, b) => a.n - b.n);
  let all = [];
  for (const p of parts) {
    const items = JSON.parse(await readFile(path.join(QDIR, p.file), 'utf8'));
    all = all.concat(items);
  }
  all.sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const ids = new Set();
  for (const q of all) {
    if (ids.has(q.id)) throw new Error(`duplicate id ${q.id} in ${section}`);
    ids.add(q.id);
  }
  await writeFile(path.join(QDIR, `${section}.json`), JSON.stringify(all, null, 1));
  for (const p of parts) await unlink(path.join(QDIR, p.file));
  console.log(`${section}: ${all.length} questions from ${parts.length} parts`);
}

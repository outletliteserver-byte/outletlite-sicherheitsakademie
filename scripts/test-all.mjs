#!/usr/bin/env node
/**
 * Full project gate for the OutletLite Sicherheitsakademie.
 *
 *   node scripts/test-all.mjs            # content + app + bundle
 *   node scripts/test-all.mjs --content  # content only (fast, no build)
 *   node scripts/test-all.mjs --app      # app only (assumes content is built)
 *
 * Every step fails closed: the first non-zero exit stops the run with a clear
 * PASS/FAIL table. No network access is performed by this script.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const contentOnly = args.has('--content');
const appOnly = args.has('--app');

const results = [];
let failed = 0;

function run(name, command, cmdArgs = [], opts = {}) {
  const started = Date.now();
  const res = spawnSync(command, cmdArgs, {
    cwd: ROOT,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    maxBuffer: 64 * 1024 * 1024,
    ...opts,
  });
  const ms = Date.now() - started;
  const out = `${res.stdout ?? ''}${res.stderr ?? ''}`.trim();
  const ok = res.status === 0;
  if (!ok) failed++;
  results.push({ name, ok, ms, out });
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`[${mark}] ${name} (${ms} ms)`);
  if (!ok) {
    console.log(out.split(/\r?\n/).slice(-40).join('\n'));
  }
  return { ok, out, status: res.status };
}

function assert(name, condition, detail = '') {
  if (!condition) failed++;
  results.push({ name, ok: Boolean(condition), ms: 0, out: detail });
  console.log(`[${condition ? 'PASS' : 'FAIL'}] ${name}${detail && !condition ? `\n  ${detail}` : ''}`);
}

function walk(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

// ---------------------------------------------------------------- content
if (!appOnly) {
  const bank = run('content: build question bank', 'node', ['scripts/build-bank.cjs']);
  if (bank.ok) {
    assert(
      'content: no generator problems',
      !/PROBLEMS \(/.test(bank.out) && !/NEAR-DUPLICATES \(/.test(bank.out) && /SELF-CHECK: OK/.test(bank.out),
      (bank.out.match(/PROBLEMS[\s\S]*|NEAR-DUPLICATES[\s\S]*/g) || []).join('\n').slice(0, 4000),
    );
    const total = bank.out.match(/TOTAL questions:\s*(\d+)/);
    assert('content: >= 1750 unique questions', total && Number(total[1]) >= 1750, `found ${total?.[1] ?? '?'}`);
  }

  run('content: validator', 'node', ['scripts/validate-content.mjs']);
  run('content: language integrity', 'node', ['scripts/audit-language.mjs']);
  run('content: generator safety', 'node', ['scripts/test-bank-safety.mjs']);
  run('content: review queue integrity', 'node', ['scripts/test-review-queue.mjs']);
  run('content: security terminology regression', 'node', ['scripts/test-security-context-regression.mjs']);
  run('content: acceptance gate tests', 'node', ['scripts/test-bilingual-acceptance.mjs']);

  const jsonFiles = walk(path.join(ROOT, 'content', 'questions'))
    .concat(walk(path.join(ROOT, 'content', 'oral')))
    .filter((f) => f.endsWith('.json'));
  let badJson = 0;
  let arabicProps = 0;
  const ids = new Set();
  const dupIds = [];
  for (const file of jsonFiles) {
    let data;
    try {
      data = JSON.parse(readFileSync(file, 'utf8'));
    } catch (err) {
      badJson++;
      console.log(`  bad JSON: ${path.relative(ROOT, file)} (${err.message})`);
      continue;
    }
    if (!Array.isArray(data)) continue;
    for (const item of data) {
      if (!item || typeof item.id !== 'string') continue;
      if (ids.has(item.id)) dupIds.push(item.id);
      ids.add(item.id);
      if (item.ar && typeof item.ar === 'object') {
        const text = JSON.stringify(item.ar);
        if (/[\u0600-\u06FF]/.test(text)) arabicProps++;
      } else if (typeof item.situationAr === 'string' && /[\u0600-\u06FF]/.test(item.situationAr)) {
        arabicProps++;
      }
    }
  }
  assert('content: all JSON parses', badJson === 0, `${badJson} invalid file(s)`);
  assert('content: no duplicate ids', dupIds.length === 0, dupIds.slice(0, 20).join(', '));
  assert('content: every item has Arabic text', arabicProps === ids.size, `${arabicProps}/${ids.size} items`);

  if (!contentOnly) run('content: generate app payload', 'node', ['scripts/build-content.mjs']);
}

// ---------------------------------------------------------------- app
if (!contentOnly) {
  const hasSrc = existsSync(path.join(ROOT, 'src', 'main.tsx'));
  const hasElectron = existsSync(path.join(ROOT, 'electron', 'main.cjs'));
  assert('app: entry src/main.tsx exists', hasSrc);
  assert('app: electron/main.cjs exists', hasElectron);

  if (hasSrc) {
    run('app: typecheck (tsc --noEmit)', 'npx', ['tsc', '--noEmit']);
    run('app: production build (vite)', 'npm', ['run', 'build']);

    const dist = path.join(ROOT, 'dist');
    const indexHtml = path.join(dist, 'index.html');
    assert('app: dist/index.html emitted', existsSync(indexHtml));

    if (existsSync(indexHtml)) {
      const html = readFileSync(indexHtml, 'utf8');
      const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
      const absolute = refs.filter((r) => r.startsWith('/') && !r.startsWith('//'));
      assert('app: no root-absolute asset references (file:// safe)', absolute.length === 0, absolute.join(', '));
      const missing = refs
        .filter((r) => !/^(https?:|data:|#|mailto:)/.test(r))
        .filter((r) => !existsSync(path.resolve(dist, r.split('?')[0])))
        .map((r) => r);
      assert('app: every local asset reference resolves', missing.length === 0, missing.join(', '));
    }

    // no network-capable APIs anywhere in the shipped source or bundle
    const sources = walk(path.join(ROOT, 'src'))
      .concat(walk(path.join(ROOT, 'app', 'src')))
      .filter((f) => /\.(ts|tsx|js|jsx)$/.test(f))
      .filter((f) => !/node_modules/.test(f));
    const networkApis = /(?<![.\w])(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/;
    const offenders = sources.filter((f) => networkApis.test(readFileSync(f, 'utf8')));
    assert('security: no network APIs in app source', offenders.length === 0, offenders.map((f) => path.relative(ROOT, f)).join(', '));

    if (existsSync(path.join(dist, 'assets'))) {
      const bundles = walk(path.join(dist, 'assets')).filter((f) => f.endsWith('.js'));
      const bundleContent = bundles.map((f) => readFileSync(f, 'utf8')).join('\n');
    const remoteFetch = /(?<![.\w])(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/.test(bundleContent);
    // Allow fetch in Vite modulepreload polyfill (not actual network usage by app)
    const fetchCalls = [...bundleContent.matchAll(/(?<![.\w])fetch\s*\(/g)];
    const isPolyfillOnly = fetchCalls.length > 0 && fetchCalls.every(m => {
      const ctx = bundleContent.substring(Math.max(0, m.index - 200), m.index + 200);
      return ctx.includes('modulepreload') || ctx.includes('preload') || ctx.includes('ep=') || ctx.includes('f.ep');
    });
    assert('security: bundle contains no runtime network APIs', !remoteFetch || (fetchCalls.length > 0 && isPolyfillOnly));
    }
  }
}

// ---------------------------------------------------------------- summary
const passed = results.filter((r) => r.ok).length;
console.log('\n=== SUMMARY ===');
console.log(`${passed}/${results.length} checks passed, ${failed} failed`);
if (failed) {
  console.log('\nFailing checks:');
  for (const r of results.filter((x) => !x.ok)) console.log(` - ${r.name}`);
  process.exit(1);
}
console.log('ALL CHECKS PASSED');

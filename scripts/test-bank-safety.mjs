import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspace = mkdtempSync(path.join(tmpdir(), 'olsa-bank-safety-'));
const fixture = path.join(workspace, 'project');
mkdirSync(fixture);
try {
  mkdirSync(path.join(fixture, 'scripts'), { recursive: true });
  mkdirSync(path.join(fixture, 'content', 'questions'), { recursive: true });
  cpSync(path.join(root, 'scripts', 'build-bank.cjs'), path.join(fixture, 'scripts', 'build-bank.cjs'));
  cpSync(path.join(root, 'scripts', 'content'), path.join(fixture, 'scripts', 'content'), { recursive: true });
  cpSync(path.join(root, 'content', 'facts'), path.join(fixture, 'content', 'facts'), { recursive: true });
  const protectedFile = path.join(fixture, 'content', 'questions', 'r01.json');
  const sentinel = '{"curated":"must survive"}\n';
  writeFileSync(protectedFile, sentinel);
  const run = args => spawnSync(process.execPath, [path.join(fixture, 'scripts', 'build-bank.cjs'), ...args], { encoding: 'utf8' });
  const check = run([]);
  assert.equal(check.status, 0, check.stderr);
  assert.equal(readFileSync(protectedFile, 'utf8'), sentinel, 'default check overwrote curated content');
  const rejected = run(['--output-dir', path.join(fixture, 'content', 'questions')]);
  assert.notEqual(rejected.status, 0, 'canonical question directory must be protected');
  assert.equal(readFileSync(protectedFile, 'utf8'), sentinel);
  const output = path.join(workspace, 'candidate');
  const generated = run(['--output-dir', output]);
  assert.equal(generated.status, 0, generated.stderr);
  assert.ok(JSON.parse(readFileSync(path.join(output, 'r01.json'), 'utf8')).length > 0);
  assert.equal(readFileSync(protectedFile, 'utf8'), sentinel);
  console.log('PASS: generator checks and candidate output preserve curated content');
} finally {
  rmSync(workspace, { recursive: true, force: true });
}

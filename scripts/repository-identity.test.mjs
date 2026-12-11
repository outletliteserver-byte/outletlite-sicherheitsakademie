import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = path.join(root, 'scripts', 'repository-identity.mjs');
const run = (cwd) => spawnSync(process.execPath, [check], { cwd, encoding: 'utf8' });

const correct = run(root);
assert.equal(correct.status, 0, `correct repository rejected: ${correct.stderr}`);
const wrong = run(path.resolve(root, '..', '..', 'outletlite-platform'));
assert.notEqual(wrong.status, 0, 'wrong repository must be rejected');
console.log('Repository identity: correct repository accepted; wrong repository rejected.');

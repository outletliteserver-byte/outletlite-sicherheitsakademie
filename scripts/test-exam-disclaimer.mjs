import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/screens/Exam.tsx', import.meta.url), 'utf8');
assert.match(source, /vorläufige, nicht offiziell verifizierte/);
console.log('Provisional scoring disclaimer: PASS');

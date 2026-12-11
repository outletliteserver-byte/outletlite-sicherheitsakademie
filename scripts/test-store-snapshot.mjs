import assert from 'node:assert/strict';
import { asView, getState } from '../app/src/store.ts';

const initial = getState();
assert.strictEqual(asView(initial), asView(initial), 'unchanged store must produce the same snapshot');
const changed = { ...initial, settings: { ...initial.settings, track: 'unterrichtung' } };
assert.notStrictEqual(asView(changed), asView(initial), 'changed store must produce a new snapshot');
assert.equal(asView(changed).activeTrack, 'unterrichtung');
console.log('Store snapshot stability: PASS');

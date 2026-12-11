import assert from 'node:assert/strict';
import { assessAcceptance } from './bilingual-acceptance.mjs';

const dimensions = ['legal', 'translation', 'diacritics', 'education'];
const reviewed = () => ({ status: 'REVIEWED', reviewer: 'Qualified reviewer', evidence: ['docs/review.md'] });
const item = Object.fromEntries(dimensions.map(d => [d, reviewed()]));
item.id = 'Q1';
const scopes = ['questions', 'oral', 'unterrichtung', 'learning', 'vocabulary', 'ui', 'audio', 'rendering'];
const good = () => ({ items: [structuredClone(item)], acceptanceScope: Object.fromEntries(scopes.map(s => [s, reviewed()])) });

assert.deepEqual(assessAcceptance(good()), []);
const pending = good();
pending.items[0].translation.status = 'PENDING';
assert.ok(assessAcceptance(pending).some(s => s.includes('Q1') && s.includes('translation')));
const mechanical = good();
mechanical.items[0].diacritics.reviewer = 'assistant vocalization with text-identity guard';
assert.ok(assessAcceptance(mechanical).some(s => s.includes('diacritics')));
const noEvidence = good();
noEvidence.acceptanceScope.audio.evidence = [];
assert.ok(assessAcceptance(noEvidence).some(s => s.includes('audio')));
assert.ok(assessAcceptance({ items: [] }).length > 0);
assert.ok(assessAcceptance(good()).length === 0);
console.log('PASS: acceptance requires evidence across all entries and scopes');

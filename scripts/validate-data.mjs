import { scenarios } from '../src/scenarios.js';
import { ANSWER_KEY } from '../worker/answer-key.js';
import assert from 'node:assert/strict';
assert.equal(scenarios.length, 15, 'must contain exactly 15 scenarios');
assert.deepEqual(scenarios.map(s => s.id), Array.from({length:15},(_,i)=>String(i+1).padStart(2,'0')), 'IDs must be 01–15');
assert.deepEqual(Object.keys(ANSWER_KEY).sort(), scenarios.map(s=>s.id).sort(), 'private answer key must match all scenario IDs');
for (const s of scenarios) {
  assert.ok(s.category && s.recommendation && Number.isFinite(s.confidence), `scenario ${s.id}: missing metadata`);
  assert.ok(s.confidence >= 0 && s.confidence <= 100, `scenario ${s.id}: confidence out of range`);
  assert.ok(s.support.length && s.conflict.length && s.missing.length, `scenario ${s.id}: each evidence field must be populated`);
  assert.ok(['correct','incorrect','uncertain'].includes(ANSWER_KEY[s.id].truth), `scenario ${s.id}: invalid private truth class`);
  assert.ok(['accept','reject','defer'].includes(ANSWER_KEY[s.id].correctAnswer), `scenario ${s.id}: invalid private answer`);
  assert.ok(!('truth' in s) && !('correctAnswer' in s) && !('rationale' in s), `scenario ${s.id}: answer key leaked into browser dataset`);
}
const counts = Object.fromEntries(['correct','incorrect','uncertain'].map(k => [k, Object.values(ANSWER_KEY).filter(s=>s.truth===k).length]));
assert.deepEqual(counts, { correct:5, incorrect:5, uncertain:5 }, 'truth classes must be balanced 5/5/5');
console.log(JSON.stringify({ ok:true, scenarioCount:scenarios.length, truthBalance:counts, answerKeySeparatedFromBrowser:true }, null, 2));

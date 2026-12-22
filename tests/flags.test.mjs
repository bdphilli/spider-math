// "I don't know" list: every kind of question can be saved, repeats are counted once, and the list is capped.
import assert from 'node:assert/strict';
import { TOPICS, makeQuestion } from '../www/js/math.js';
import { flagQuestion, unflag, FLAG_MAX, FLAG_CHARS } from '../www/js/flags.js';

const state = { flagged: [] };
for (const t of TOPICS) for (const tier of [1, 2, 3]) for (let i = 0; i < 200; i++) {
  const q = makeQuestion(t.id, tier);
  const f = flagQuestion(state, q, 'x');
  assert.deepEqual(JSON.parse(JSON.stringify(f)), f, 'survives saving');
  assert.ok(f.prompt && f.steps.length && f.topic === t.id && f.tier === tier);
  assert.ok(state.flagged.length <= FLAG_MAX);
  if (i % 20 === 0) assert.ok(JSON.stringify(state.flagged).length <= FLAG_CHARS);
}
assert.ok(state.flagged.length > 10);

const s = { flagged: [] };
const [a, b] = [{ type: 'number', prompt: '1 + 1', steps: ['2'] }, { type: 'number', prompt: '2 + 2', steps: ['4'] }];
flagQuestion(s, a, '2'); flagQuestion(s, b, '4'); flagQuestion(s, a, '2');
assert.deepEqual(s.flagged.map((f) => [f.prompt, f.times]), [['2 + 2', 1], ['1 + 1', 2]]);
unflag(s, s.flagged[1].id);
assert.deepEqual(s.flagged.map((f) => f.prompt), ['2 + 2']);
const which = (ans) => ({ type: 'mc', prompt: 'Which is bigger?', steps: [`${ans} is bigger`], choices: [{ html: ans, ok: true }, { html: '1/8' }] });
flagQuestion(s, which('1/2'), '1/2'); flagQuestion(s, which('1/3'), '1/3');
assert.equal(s.flagged.length, 3, 'different questions with the same wording are both kept');
console.log('flags ok');

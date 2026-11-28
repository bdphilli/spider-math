// Fuzz-tests every question generator: run with `npm test`.
import { TOPICS, makeQuestion, checkAnswer, quickFact } from '../www/js/math.js';

let n = 0, fails = 0;
const fail = (msg, q) => { fails++; if (fails < 20) console.error('FAIL', msg, JSON.stringify({ topic: q.topic, tier: q.tier, type: q.type, prompt: q.prompt, answer: q.answer })); };
for (const T of TOPICS) {
  for (const tier of [1, 2, 3]) {
    for (let i = 0; i < 3000; i++) {
      const q = makeQuestion(T.id, tier); n++;
      if (!q.prompt || !q.type) { fail('missing prompt/type', q); continue; }
      if (!q.steps || !q.steps.length) fail('no steps', q);
      if (!q.hint) fail('no hint', q);
      if (/undefined|NaN/.test(q.prompt + (q.steps || []).join(''))) fail('undefined/NaN in text', q);
      if (q.type === 'mc') {
        const ok = q.choices.filter((c) => c.ok);
        if (ok.length !== 1) fail(`mc has ${ok.length} correct`, q);
        if (q.choices.length < 2) fail('too few choices', q);
        if (new Set(q.choices.map((c) => c.key)).size !== q.choices.length) fail('duplicate choices', q);
        if (!checkAnswer(q, ok[0].key).ok) fail('correct choice rejected', q);
        q.mistakes.forEach((m) => { if (q.choices.find((c) => c.key === m.key && c.ok)) fail('mistake equals answer', q); });
      } else {
        if (!Number.isFinite(q.answer)) { fail('answer not finite', q); continue; }
        if (q.answer < 0) fail('negative answer', q);
        if (q.type !== 'numline' && !q.decimal && !Number.isInteger(q.answer)) fail('non-integer answer', q);
        if (!checkAnswer(q, q.answer).ok) fail('answer rejected', q);
        if (checkAnswer(q, q.answer + 1).ok) fail('wrong answer accepted', q);
        q.mistakes.forEach((m) => { if (m.v === q.answer) fail('mistake equals answer', q); });
        if (q.type === 'numline') {
          const idx = (q.answer - q.min) / q.step;
          if (Math.abs(idx - Math.round(idx)) > 1e-6 || q.answer > q.max) fail('numline answer off grid', q);
        }
      }
    }
  }
}
for (let i = 0; i < 2000; i++) { const q = quickFact(1 + (i % 2)); n++; if (!Number.isInteger(q.answer) || q.answer < 0) fail('bad quick fact', q); }
console.log(`${n} questions checked, ${fails} problems`);
process.exit(fails ? 1 : 0);

// Checks the stacked layout: run with `npm test`.
import { TOPICS, makeQuestion, quickFact } from '../www/js/math.js';
import { stackEq } from '../www/js/layout.js';

let fails = 0;
const fail = (msg, x) => { fails++; if (fails < 20) console.error('FAIL', msg, x); };

// Simple problems stack; anything else is left alone.
const yes = ['47 + 38 = ?', '90 − 89 = ?', '6 × 7 = ?', '56 ÷ 7 = ?', '24 − ? = 9', '? − 5 = 12', '6 × ? = 24'];
const no = ['n + 4 = 9', '3 + 4 + 5 = ?', 'What is 4 + 5?', '½ + ¼ = ?'];
yes.forEach((t) => { if (!stackEq(t)) fail('should stack', t); });
no.forEach((t) => { if (stackEq(t)) fail('should not stack', t); });
if (!/stk div/.test(stackEq('56 ÷ 7 = ?'))) fail('division should use the long-division bracket', '56 ÷ 7');

// Every bare arithmetic problem the game makes can be stacked.
const eqText = (html) => [...html.matchAll(/<span class="eq">(.*?)<\/span>/g)].map((m) => m[1]);
let stacked = 0;
for (const id of ['addsub', 'mult', 'div', 'missing']) {
  for (const tier of [1, 2, 3]) {
    for (let i = 0; i < 500; i++) {
      const q = makeQuestion(id, tier);
      eqText(q.prompt).forEach((t) => {
        if (/<i>/.test(t)) return; // algebra with n stays on one line
        if (!stackEq(t)) fail('arithmetic problem did not stack', t); else stacked++;
      });
    }
  }
}
for (let i = 0; i < 500; i++) eqText(quickFact(1 + (i % 2)).prompt).forEach((t) => { if (!stackEq(t)) fail('bonus problem did not stack', t); else stacked++; });

console.log(`layout: ${stacked} problems stacked, ${fails} failures`);
if (fails) process.exit(1);

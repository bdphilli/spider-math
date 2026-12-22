// Difficulty levels: every set of 8 mixes easy, medium and hard; topics move up slowly and ease down quickly.
import assert from 'node:assert/strict';
import { MIX, nextTier, record, topicStat } from '../www/js/math.js';

const fresh = (tier) => { const s = topicStat({ topics: {}, settings: { startTier: tier } }, 'money'); return s; };
const run = (stat, marks) => [...marks].map((c) => record(stat, c === '1', null, c === '?'));

for (const tier of [1, 2, 3]) {
  const stat = fresh(tier);
  let prev = 0;
  for (let n = 0; n < 500; n++) {
    const set = Array.from({ length: 8 }, () => nextTier(stat));
    assert.deepEqual([1, 2, 3].map((t) => set.filter((x) => x === t).length), MIX[tier]);
    assert.equal(set[0], 1, 'starts with an easy one');
    for (const t of set) { assert.ok(!(t === 3 && prev === 3), 'no two hard ones in a row'); prev = t; }
  }
}

// up: 14 of the last 16
let s = fresh(1);
assert.ok(run(s, '1'.repeat(15)).every((m) => m === 0));
assert.deepEqual([...run(s, '1'), s.tier, s.recent.length], [1, 2, 0]);
s = fresh(1); run(s, '0011111111111111'); assert.equal(s.tier, 2, '14 of 16 moves up');
s = fresh(1); run(s, '0101011111111111'); assert.equal(s.tier, 1, '13 of 16 does not');
s = fresh(3); run(s, '1'.repeat(40)); assert.equal(s.tier, 3, 'Hard is the top');

// down: two "I don't know" or 4 misses in the last 8
s = fresh(3); assert.deepEqual(run(s, '?1?'), [0, 0, -1]); assert.equal(s.tier, 2);
s = fresh(3); assert.deepEqual(run(s, '010100'), [0, 0, 0, 0, 0, -1]);
s = fresh(3); run(s, '?1111111?'); assert.equal(s.tier, 3, 'an old one has scrolled away');
s = fresh(1); run(s, '????0000'); assert.equal(s.tier, 1, 'Easy is the bottom');

// a save from before the mix has no queue and may have old 1/0 marks
s = { attempts: 18, correct: 16, tier: 3, maxTier: 3, recent: [0, 0], mistakes: {}, last: null };
assert.equal(nextTier(s), 1);
assert.equal(record(s, true, null), 0);
s.queue = [3]; run(s, '00'); assert.equal(s.tier, 2);
assert.equal(s.maxTier, 3, 'stars are kept'); assert.equal(s.queue.length, 0, 'the new ratio starts right away');
console.log('levels ok');

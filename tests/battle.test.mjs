// Simulates many battles to check balance: run with `node tests/battle.test.mjs`.
// "bite" = only ever bites. "smart" = reads the enemy's warning: Web or Shield before a big attack,
// Venom (or Shield to heal) while it guards, signature move when ready, otherwise Bite.
import { SPIDERS, PREDATORS, PRED_STYLE, matchup, makeSpider, maxHP } from '../www/js/spiders.js';
import { createBattle, playRound } from '../www/js/battle.js';

function pick(b) {
  const avail = new Set(b.moves.filter((m) => !m.locked && m.left > 0).map((m) => m.id));
  const f = b.foe;
  if (b.me.stunned) return 'bite';
  if (f.intent === 'big' && !f.trapped) return avail.has('web') ? 'web' : 'defend';
  if (f.intent === 'guard' && !f.trapped) {
    if (avail.has('venom') && !f.poison) return 'venom';
    if (b.me.hp < b.me.maxHp * 0.85) return 'defend';
  }
  if (avail.has('sig')) return 'sig';
  if (avail.has('venom') && !f.poison) return 'venom';
  return 'bite';
}

function sim(speciesId, level, smart, kind) {
  const sp = SPIDERS.find((x) => x.id === speciesId);
  const preds = Object.keys(PREDATORS).filter((p) => matchup(sp.style, PRED_STYLE[PREDATORS[p].type]) === kind);
  if (!preds.length) return null;
  let wins = 0, rounds = 0; const N = 600;
  for (let i = 0; i < N; i++) {
    const s = makeSpider(speciesId); s.level = level; s.hp = maxHP(s);
    const b = createBattle(s, preds[i % preds.length]);
    let guard = 0;
    while (!b.over && guard++ < 80) playRound(b, smart ? pick(b) : 'bite');
    if (b.result === 'win') wins++;
    rounds += b.round;
  }
  return { win: Math.round((wins / N) * 100), rounds: (rounds / N).toFixed(1) };
}

const totals = {};
for (const sp of SPIDERS) {
  const parts = [];
  for (const kind of ['strong', 'even', 'weak']) {
    const row = [1, 5, 10, 20].map((l) => {
      const a = sim(sp.id, l, false, kind), b = sim(sp.id, l, true, kind);
      if (!a) return '-';
      (totals[kind] ||= { bite: [], smart: [] }).bite.push(a.win); totals[kind].smart.push(b.win);
      return `${a.win}/${b.win}`;
    });
    parts.push(`${kind[0]}: ${row.join(' ')}`);
  }
  console.log(`${sp.id.padEnd(11)} ${sp.style.padEnd(5)} | ${parts.join(' | ')}`);
}
const avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
for (const [k, v] of Object.entries(totals)) console.log(`${k.padEnd(6)} average win %: bite-only ${avg(v.bite)} / smart ${avg(v.smart)}`);

// Simulates many battles to check balance: run with `node tests/battle.test.mjs`.
// "bite" = only ever bites. "smart" = knows the predator's habits (but not its real next move):
// Web or Shield when its habit says a big attack is next, Venom when it guards, signature when ready, else Bite.
import { SPIDERS, PREDATORS, PRED_STYLE, matchup, makeSpider, maxHP } from '../www/js/spiders.js';
import { createBattle, playerTurn, foeTurn, FOE_KINDS } from '../www/js/battle.js';

function pick(b) {
  const avail = new Set(b.moves.filter((m) => !m.locked && m.left > 0).map((m) => m.id));
  const f = b.foe;
  if (b.me.stunned) return 'bite';
  const pattern = FOE_KINDS[f.type].pattern;
  const next = pattern[(f.step + 1) % pattern.length];
  if (next === 'big' && !f.trapped) { if (avail.has('web')) return 'web'; if (!b.me.shieldRest) return 'defend'; }
  if (f.guarding && avail.has('venom') && !f.poison) return 'venom';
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
    const s = makeSpider(speciesId); s.level = level; s.hp = Math.round(maxHP(s) * START_HP);
    const b = createBattle(s, preds[i % preds.length]);
    let guard = 0;
    while (!b.over && guard++ < 160) { if (b.phase === 'foe') foeTurn(b); else playerTurn(b, smart ? pick(b) : 'bite'); }
    if (b.result === 'win') wins++;
    rounds += b.round;
  }
  return { win: Math.round((wins / N) * 100), rounds: (rounds / N).toFixed(1) };
}

const START_HP = Number(process.env.START_HP || 0.85);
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

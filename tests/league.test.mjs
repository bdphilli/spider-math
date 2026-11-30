// Simulates League den battles for balance: run with `node tests/league.test.mjs`.
// Teams start at full health. "smart" uses habits (as in battle.test) and swaps into a better type match.
import { SPIDERS, makeSpider, maxHP, matchup } from '../www/js/spiders.js';
import { createTeamBattle, playerTurn, foeTurn, swapIn, benchOf, FOE_KINDS } from '../www/js/battle.js';
import { DENS, foesFor, denPower, recLevel } from '../www/js/league.js';

function pickMove(b) {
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
const score = (k) => ({ strong: 2, even: 1, weak: 0 }[k]);
function bestBench(b) {
  let best = null;
  for (const t of benchOf(b)) { const k = matchup(t.spider ? (SPIDERS.find((s) => s.id === t.spider.speciesId).style) : 'speed', b.foe.style); if (!best || score(k) > best.s || (score(k) === best.s && t.hp > best.hp)) best = { i: t.i, s: score(k), hp: t.hp }; }
  return best;
}

export function simDen(den, ids, level, smart, round = 1, N = 500) {
  let wins = 0;
  for (let n = 0; n < N; n++) {
    const team = ids.map((id) => { const s = makeSpider(id); s.level = level; s.hp = maxHP(s); return s; });
    const avgLvl = level;
    const b = createTeamBattle(team, foesFor(den, team.length), denPower(den, avgLvl, round, team.length));
    let g = 0, swappedFor = -1;
    while (!b.over && g++ < 400) {
      if (b.phase === 'foe') { foeTurn(b); continue; }
      if (b.needSwap) { const bb = smart ? bestBench(b) : { i: benchOf(b)[0].i }; swapIn(b, bb.i); continue; }
      if (smart && swappedFor !== b.foeIndex) {
        swappedFor = b.foeIndex;
        const bb = bestBench(b);
        if (bb && bb.s > score(b.match) && bb.hp > b.me.hp * 0.6) { swapIn(b, bb.i); continue; }
      }
      playerTurn(b, smart ? pickMove(b) : 'bite');
    }
    if (b.result === 'win') wins++;
  }
  return Math.round((wins / N) * 100);
}

const teams = { starters: ['zebra', 'orb', 'crab'], solo: ['zebra'], duo: ['orb', 'crab'] };
for (const [name, ids] of Object.entries(teams)) {
  console.log(`\n${name}: den | at level bite/smart | 3 below | 3 above`);
  for (const den of DENS) {
    const L = recLevel(den);
    const row = [L, Math.max(1, L - 3), L + 3].map((l) => `${simDen(den, ids, l, false)}/${simDen(den, ids, l, true)}`);
    console.log(`${den.name.padEnd(14)} Lv${String(L).padStart(2)} ${row.join('  ')}`);
  }
}
console.log('\nround 2, starters at level:', DENS.map((d) => simDen(d, teams.starters, recLevel(d, 2), true, 2, 300)).join(' '));

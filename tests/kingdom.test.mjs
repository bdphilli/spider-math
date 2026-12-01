// Simulates Spider Kingdom map battles for balance: run with `node tests/kingdom.test.mjs`.
// Teams start at full health. "smart" uses habits (as in battle.test) and swaps into a better type match.
import { SPIDERS, makeSpider, maxHP, matchup } from '../www/js/spiders.js';
import { createTeamBattle, playerTurn, foeTurn, swapIn, benchOf, FOE_KINDS } from '../www/js/battle.js';
import { TOTAL_STOPS, stopAt, foesFor, stopPower, recLevel } from '../www/js/kingdom.js';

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

export function simStop(stop, ids, level, smart, round = 1, N = 400, losses = 0) {
  let wins = 0;
  for (let n = 0; n < N; n++) {
    const team = ids.map((id) => { const s = makeSpider(id); s.level = level; s.hp = maxHP(s); return s; });
    const avgLvl = level;
    const b = createTeamBattle(team, foesFor(stop, team.length), stopPower(stop, avgLvl, round, team.length, losses));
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

const fights = Array.from({ length: TOTAL_STOPS }, (_, n) => stopAt(n)).filter((s) => s.kind === 'battle' || s.boss);
const teams = { solo: ['zebra'], duo: ['orb', 'crab'], starters: ['zebra', 'orb', 'crab'] };
for (const [name, ids] of Object.entries(teams)) {
  console.log(`\n${name}: stop | at level bite/smart | 3 below | 3 below after 3 losses`);
  for (const st of fights) {
    const L = recLevel(st);
    const lo = Math.max(1, L - 3);
    const row = [`${simStop(st, ids, L, false)}/${simStop(st, ids, L, true)}`, `${simStop(st, ids, lo, false)}/${simStop(st, ids, lo, true)}`, `${simStop(st, ids, lo, false, 1, 400, 3)}/${simStop(st, ids, lo, true, 1, 400, 3)}`];
    console.log(`${(st.region.name + ' ' + (st.boss ? 'boss' : 'battle')).padEnd(24)} Lv${String(L).padStart(2)}  ${row.join('  ')}`);
  }
}
// Nobody gets stuck: a team 3 levels low, playing smart, must have a real chance once the predators tire.
for (const st of fights) {
  const L = Math.max(1, recLevel(st) - 3);
  // Bosses are full strength for any team size, so this checks a full team of 3 (a lone spider needs teammates).
  for (const [name, ids] of Object.entries({ starters: teams.starters })) {
    const w = simStop(st, ids, L, true, 1, 400, 5);
    if (w < 50) { console.error(`FAIL: ${name} at ${st.region.name} ${st.kind} only ${w}% after 5 losses at Lv ${L}`); process.exitCode = 1; }
  }
}

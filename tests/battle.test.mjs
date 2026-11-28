// Simulates many battles to check balance: run with `node tests/battle.test.mjs`.
import { SPIDERS, makeSpider, maxHP } from '../www/js/spiders.js';
import { createBattle, playRound } from '../www/js/battle.js';

function sim(speciesId, level, smart) {
  let wins = 0, rounds = 0; const N = 1500;
  for (let i = 0; i < N; i++) {
    const s = makeSpider(speciesId); s.level = level; s.hp = maxHP(s);
    const sp = SPIDERS.find((x) => x.id === speciesId);
    const pred = sp.predators[i % sp.predators.length];
    const b = createBattle(s, pred);
    let guard = 0;
    while (!b.over && guard++ < 80) {
      let mv = 'bite';
      if (smart) {
        const avail = b.moves.filter((m) => !m.locked && m.left > 0).map((m) => m.id);
        if (avail.includes('sig')) mv = 'sig';
        else if (avail.includes('venom') && !b.foe.poison) mv = 'venom';
        else if (avail.includes('web') && b.round % 3 === 1) mv = 'web';
        else if (b.me.hp < b.me.maxHp * 0.3 && Math.random() < 0.4) mv = 'defend';
      }
      playRound(b, mv);
    }
    if (b.result === 'win') wins++;
    rounds += b.round;
  }
  return { win: Math.round((wins / N) * 100), rounds: (rounds / N).toFixed(1) };
}
for (const sp of SPIDERS) {
  const out = [1, 5, 10, 20].map((l) => { const a = sim(sp.id, l, false), b = sim(sp.id, l, true); return `L${l}: bite-only ${a.win}% / smart ${b.win}% (${b.rounds} rds)`; });
  console.log(sp.id.padEnd(10), out.join(' | '));
}

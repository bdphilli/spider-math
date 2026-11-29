// Turn-based battles against natural predators. Not math-driven: pure strategy and luck.
import { SPIDER_BY_ID, PREDATORS, statsAt, maxHP, movesFor, displayName } from './spiders.js';
import { clamp } from './util.js';

const R = () => 0.85 + Math.random() * 0.3;

export function createBattle(spider, predatorId, rnd = Math.random) {
  const st = statsAt(spider, spider.level);
  const P = PREDATORS[predatorId];
  const m = P.power * (0.94 + rnd() * 0.1) * (1.03 + 0.003 * (spider.level - 1));
  const myMax = maxHP(spider);
  const foe = {
    name: P.name, predatorId, type: P.type, moveName: P.move,
    maxHp: Math.round(myMax * m * 1.12), hp: 0,
    base: hitBase(st) * m, armor: Math.min(st.armor, 30 + spider.level * 2) * m * 0.9, speed: st.speed * (0.8 + rnd() * 0.4), dodge: 0.07,
    poison: 0, poisonDmg: 0, trapped: 0, blind: 0, level: spider.level,
  };
  foe.hp = foe.maxHp;
  const moves = movesFor(spider).map((mv) => ({ ...mv, left: mv.uses, locked: spider.level < mv.lvl }));
  return {
    spiderId: spider.id,
    me: { name: displayName(spider), speciesId: spider.speciesId, stats: st, maxHp: myMax, hp: spider.hp, guard: 0, hidden: false, stance: false, stunned: 0, poison: 0, poisonDmg: 0 },
    foe, moves, round: 0, phase: 'me', over: false, result: null,
  };
}

// base = how hard a normal hit lands before armor
export const hitBase = (st) => st.bite * 0.55 + st.venom * 0.2 + 6;
function hitDamage(base, def, mult = 1) {
  return Math.max(1, Math.round(base * mult * R() * (80 / (80 + def))));
}

function dealToFoe(b, dmg, ev, txt, { sure = false, crit = 0.08 } = {}) {
  const f = b.foe;
  if (!sure && Math.random() < f.dodge) { ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `${f.name} dodged!`, anim: 'miss' }); return 0; }
  let d = dmg;
  let critTxt = '';
  if (Math.random() < crit) { d = Math.round(d * 1.5); critTxt = ' Critical hit!'; }
  f.hp = Math.max(0, f.hp - d);
  ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `${txt}${critTxt}`, dmg: d, crit: !!critTxt, target: 'foe', anim: 'hit' });
  return d;
}

function playerAct(b, mv) {
  const me = b.me, f = b.foe, s = me.stats, ev = [];
  if (me.stunned > 0) { me.stunned -= 1; ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `${me.name} is paralyzed and can't move!`, anim: 'stun' }); return ev; }
  const sp = SPIDER_BY_ID[me.speciesId];
  switch (mv.id) {
    case 'bite':
      dealToFoe(b, hitDamage(hitBase(s), f.armor), ev, 'A solid bite!');
      break;
    case 'defend': {
      me.guard = 1;
      const h = Math.min(me.maxHp - me.hp, Math.round(me.maxHp * 0.06 + s.armor * 0.1));
      me.hp += h;
      ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `${me.name} braces for the attack${h > 0 ? ` and heals ${h}` : ''}.`, anim: 'guard', heal: h });
      break;
    }
    case 'web': {
      const chance = clamp(0.45 + s.silk / 300, 0, 0.9);
      if (Math.random() < chance) { f.trapped = Math.max(f.trapped, 1); dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.5), ev, `${me.name} wraps ${f.name} in silk! It's stuck!`, { sure: true, crit: 0 }); }
      else ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `${f.name} broke free of the web!`, anim: 'miss' });
      break;
    }
    case 'venom': {
      const d = dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.5), ev, 'The fangs sink in!');
      if (d > 0) { f.poison = 3; f.poisonDmg = Math.round(s.venom * 0.15 + 2); ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `${f.name} is poisoned!`, anim: 'poison' }); }
      break;
    }
    case 'sig':
      signature(b, sp, ev);
      break;
    default:
      break;
  }
  return ev;
}

function signature(b, sp, ev) {
  const me = b.me, f = b.foe, s = me.stats;
  const name = '';
  switch (sp.id) {
    case 'zebra': dealToFoe(b, hitDamage(hitBase(s), f.armor, 1.4) + Math.round(s.speed * 0.25), ev, name, { sure: true }); break;
    case 'orb': f.trapped = 2; dealToFoe(b, Math.round(s.silk * 0.2 + 3), ev, `${name} ${f.name} is wrapped up tight!`, { sure: true, crit: 0 }); break;
    case 'crab': dealToFoe(b, hitDamage(hitBase(s) + s.stealth * 0.15, f.armor, 2), ev, `${name} A surprise attack!`, { sure: true, crit: 0 }); break;
    case 'wolf': dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.8), ev, name, { sure: true }); dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.8), ev, 'And again!', { sure: true }); break;
    case 'golden': f.trapped = Math.max(f.trapped, 1); dealToFoe(b, Math.round(s.silk * 0.35 + 4), ev, `${name} A giant golden web!`, { sure: true, crit: 0 }); break;
    case 'recluse': me.hidden = true; f.poison = 3; f.poisonDmg = Math.round(s.venom * 0.17 + 2); dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.6), ev, `${name} It slips into the shadows.`, { sure: true }); break;
    case 'widow': f.poison = 4; f.poisonDmg = Math.round(s.venom * 0.22 + 3); dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.6), ev, `${name} Very strong poison!`, { sure: true }); break;
    case 'goliath': f.blind = 3; dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.6), ev, `${name} ${f.name} is itching all over!`, { sure: true }); break;
    case 'wandering': me.stance = true; f.poison = 3; f.poisonDmg = Math.round(s.venom * 0.17 + 2); dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.6), ev, `${name} Its legs go up!`, { sure: true }); break;
    case 'funnel': for (let i = 0; i < 3; i++) dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.6), ev, i ? 'Strike!' : name, { sure: true }); break;
    case 'peacock': f.blind = 2; dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.9), ev, `${f.name} is dazzled by the colorful dance!`, { sure: true }); break;
    case 'redknee': f.blind = 3; dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.7), ev, `A cloud of itchy hairs! ${f.name} can't see well.`, { sure: true }); break;
    case 'rose': me.guard = 1; f.blind = 2; dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.6), ev, `It curls up tight and kicks itchy hairs! ${f.name} can't see well.`, { sure: true }); break;
    case 'greenbottle': f.trapped = Math.max(f.trapped, 1); me.guard = 1; dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.6), ev, 'Thick webs everywhere! The enemy is tangled.', { sure: true, crit: 0 }); break;
    case 'huntsman': me.hidden = true; dealToFoe(b, hitDamage(hitBase(s) + s.speed * 0.15, f.armor, 1.3), ev, 'Zoom! Too fast to see!', { sure: true }); break;
    case 'salmon': f.blind = 3; dealToFoe(b, hitDamage(hitBase(s), f.armor, 1.0), ev, `A storm of pink hairs! ${f.name} is itching all over!`, { sure: true }); break;
    case 'bigboy': f.blind = 2; dealToFoe(b, hitDamage(hitBase(s), f.armor, 1.3), ev, `A huge body slam and a cloud of hairs! ${f.name} is itching all over!`, { sure: true }); break;
    case 'gooty': f.poison = 3; f.poisonDmg = Math.round(s.venom * 0.2 + 3); dealToFoe(b, hitDamage(hitBase(s) + s.speed * 0.1, f.armor, 1.0), ev, 'A flash of blue! Strong venom!', { sure: true }); break;
    default: dealToFoe(b, hitDamage(hitBase(s), f.armor, 1.5), ev, name);
  }
}

function foeAct(b) {
  const me = b.me, f = b.foe, ev = [];
  if (f.trapped > 0) { f.trapped -= 1; ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `${f.name} is stuck in the web!`, anim: 'stun' }); return ev; }
  const special = Math.random() < 0.3;
  const missChance = (f.blind > 0 ? 0.45 : 0) + Math.min(0.25, me.stats.stealth / 400);
  if (f.blind > 0) f.blind -= 1;
  if (me.hidden) { me.hidden = false; ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `${f.name} can't find ${me.name}!`, anim: 'miss' }); return ev; }
  const label = special ? `${f.name} uses ${f.moveName}!` : `${f.name} attacks!`;
  if (Math.random() < missChance && !(special && f.type === 'frog')) { ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `${label} ${me.name} dodged!`, anim: 'miss' }); return ev; }
  if (me.stance) {
    me.stance = false;
    const back = hitDamage(hitBase(me.stats), f.armor, 0.7);
    f.hp = Math.max(0, f.hp - back);
    ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `${label} ${me.name} blocks and strikes back!`, dmg: back, target: 'foe', anim: 'hit' });
    return ev;
  }
  const hits = special && f.type === 'bird' ? 2 : 1;
  let mult = special ? { wasp: 0.7, bird: 0.6, lizard: 1.25, frog: 1.1, centipede: 0.7 }[f.type] : 1;
  for (let i = 0; i < hits; i++) {
    let d = hitDamage(f.base, me.stats.armor, mult);
    if (me.guard) d = Math.max(1, Math.round(d * 0.4));
    me.hp = Math.max(0, me.hp - d);
    ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: i ? 'Another peck!' : label, dmg: d, target: 'me', anim: 'hit' });
  }
  if (special && f.type === 'wasp' && !me.guard && Math.random() < 0.5) { me.stunned = 1; ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `${me.name} is paralyzed!`, anim: 'stun' }); }
  if (special && f.type === 'centipede' && !me.guard) { me.poison = 3; me.poisonDmg = Math.round(f.base * 0.15); ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `${me.name} is poisoned!`, anim: 'poison' }); }
  return ev;
}

function endOfRound(b) {
  const ev = [];
  const me = b.me, f = b.foe;
  if (f.hp > 0 && f.poison > 0) { f.poison -= 1; f.hp = Math.max(0, f.hp - f.poisonDmg); ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `Poison hurts ${f.name}.`, dmg: f.poisonDmg, target: 'foe', anim: 'poison' }); }
  if (me.hp > 0 && me.poison > 0) { me.poison -= 1; me.hp = Math.max(0, me.hp - me.poisonDmg); ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `Poison hurts ${me.name}.`, dmg: me.poisonDmg, target: 'me', anim: 'poison' }); }
  me.guard = 0;
  return ev;
}

function checkOver(b, ev) {
  if (b.over) return true;
  if (b.foe.hp <= 0) { b.over = true; b.result = 'win'; ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: `${b.foe.name} runs away! You win!`, anim: 'win' }); return true; }
  if (b.me.hp <= 0) { b.over = true; b.result = 'lose'; ev.push({ meHp: b.me.hp, foeHp: b.foe.hp, who: 'foe', text: `${b.me.name} is worn out and needs to rest.`, anim: 'lose' }); return true; }
  return false;
}

// Battles are strictly turn by turn: the player moves, then the predator.
export function playerTurn(b, moveId) {
  if (b.over || b.phase !== 'me') return [];
  const mv = b.moves.find((m) => m.id === moveId);
  if (!mv || mv.locked || mv.left <= 0) return [];
  if (Number.isFinite(mv.left)) mv.left -= 1;
  b.round += 1;
  const ev = [{ meHp: b.me.hp, foeHp: b.foe.hp, who: 'me', text: b.me.stunned > 0 ? '' : `${b.me.name} uses ${mv.name}!`, anim: 'announce', move: mv.id }];
  ev.push(...playerAct(b, mv));
  if (!checkOver(b, ev)) b.phase = 'foe';
  return ev.filter((e) => e.text || e.anim === 'hit');
}

export function foeTurn(b) {
  if (b.over || b.phase !== 'foe') return [];
  const ev = foeAct(b);
  if (!checkOver(b, ev)) {
    ev.push(...endOfRound(b));
    if (!checkOver(b, ev)) b.phase = 'me';
  }
  return ev;
}

// Both turns at once (used by the balance simulation).
export function playRound(b, moveId) {
  const ev = playerTurn(b, moveId);
  return ev.concat(foeTurn(b));
}

export function run(b) {
  b.over = true; b.result = 'run';
  return [{ who: 'me', text: `${b.me.name} scurries away safely.`, anim: 'run' }];
}

// Rewards for a win scale with level.
export const winReward = (level) => ({ silk: 15 + level * 2, xp: 35 + level * 3 });

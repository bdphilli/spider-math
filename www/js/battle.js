// Turn-based battles against natural predators. Not math-driven: strategy plus a little luck.
// Rules kept simple and visible:
// - The predator's next move is hidden, but each kind has habits it follows most of the time.
// - Every move shows about how much damage it does. Damage only varies about 10%.
// - Shield halves the next attack (and stops its sting or venom). It can't be used twice in a row.
// - Web Wrap makes the enemy lose its next move. Venom poisons for 3 turns, even through a guard.
// - The faster animal goes first. Type triangle: Trap beats Speed, Speed beats Tank, Tank beats Trap.
import { SPIDER_BY_ID, PREDATORS, STYLES, PRED_STYLE, matchup, statsAt, maxHP, movesFor, displayName } from './spiders.js';

const R = () => 0.9 + Math.random() * 0.2;

// How each kind of predator behaves. It follows its habit pattern most of the time (HABIT_CHANCE),
// otherwise it picks a move at random. The next move is never shown.
export const HABIT_CHANCE = 0.6;
export const FOE_KINDS = {
  wasp: { pattern: ['attack', 'attack', 'big'], big: 'Paralyzing Sting', icon: '🐝', speed: 1.0, bigEffect: 'paralyze',
    habit: 'Often attacks twice, then saves up for a BIG sting that can paralyze you.' },
  bird: { pattern: ['attack', 'big', 'guard'], big: 'Double Peck', icon: '🐦', speed: 1.05, bigEffect: 'double',
    habit: 'Often pecks, then pecks twice in a row, then flaps up to guard.' },
  lizard: { pattern: ['attack', 'guard', 'big'], big: 'Crunch', icon: '🦎', speed: 0.95, bigEffect: 'none',
    habit: 'Often bites, then rests and guards, then CRUNCHES hard.' },
  frog: { pattern: ['big', 'attack', 'attack'], big: 'Tongue Grab', icon: '🐸', speed: 0.8, bigEffect: 'none',
    habit: 'Often starts with a BIG tongue grab, then two normal attacks.' },
  centipede: { pattern: ['attack', 'big', 'guard'], big: 'Venom Pinch', icon: '🐛', speed: 0.9, bigEffect: 'poison',
    habit: 'Often attacks, then a venom pinch that poisons you, then curls up to guard.' },
};
const BIG_MULT = { paralyze: 1.4, double: 0.8, none: 1.7, poison: 1.3 };

// Damage multipliers from the type triangle.
export const MATCH = {
  strong: { me: 1.25, foe: 0.85, label: 'Great match!', icon: '💪' },
  even: { me: 1, foe: 1, label: 'Fair match', icon: '⚖️' },
  weak: { me: 0.85, foe: 1.15, label: 'Tough match', icon: '⚠️' },
};

export function battleMatch(speciesId, predatorId) {
  const mine = SPIDER_BY_ID[speciesId].style;
  const theirs = PRED_STYLE[PREDATORS[predatorId].type];
  return { mine, theirs, kind: matchup(mine, theirs) };
}

export function createBattle(spider, predatorId, rnd = Math.random) {
  const st = statsAt(spider, spider.level);
  const P = PREDATORS[predatorId];
  const kind = FOE_KINDS[P.type];
  const m = P.power * (0.96 + rnd() * 0.08);
  const myMax = maxHP(spider);
  const match = battleMatch(spider.speciesId, predatorId);
  const foe = {
    name: P.name, predatorId, type: P.type, style: match.theirs, bigName: kind.big,
    maxHp: Math.round(myMax * m * 1.0), hp: 0,
    base: hitBase(st) * m * 0.85, armor: Math.min(st.armor, 30 + spider.level * 2) * m * 0.9,
    poison: 0, poisonDmg: 0, trapped: 0, blind: 0, guarding: false,
    step: Math.floor(rnd() * kind.pattern.length) - 1, level: spider.level,
    speed: Math.round(st.speed * kind.speed * (0.9 + rnd() * 0.2)),
  };
  foe.hp = foe.maxHp;
  const moves = movesFor(spider).map((mv) => ({ ...mv, left: mv.uses, locked: spider.level < mv.lvl }));
  return {
    spiderId: spider.id,
    me: { name: displayName(spider), speciesId: spider.speciesId, style: match.mine, stats: st, maxHp: myMax, hp: spider.hp, shield: false, shieldRest: false, hidden: false, stance: false, stunned: 0, poison: 0, poisonDmg: 0 },
    foe, moves, match: match.kind, round: 0, phase: foe.speed > st.speed ? 'foe' : 'me', foeFirst: foe.speed > st.speed, over: false, result: null,
  };
}

// What a kid can know about the predator: its habit and about how hard it hits.
export function foeInfo(b) {
  const f = b.foe, kind = FOE_KINDS[f.type];
  const one = (mult) => Math.max(1, Math.round(f.base * mult * MATCH[b.match].foe * (80 / (80 + b.me.stats.armor))));
  const big = kind.bigEffect === 'double' ? one(1) * 2 : one(BIG_MULT[kind.bigEffect]);
  return { icon: kind.icon, habit: kind.habit, bigName: kind.big, hit: one(1), big };
}

// About how much a move will do right now (no luck, no critical hits).
export function estimate(b, moveId) {
  const me = b.me, f = b.foe, s = me.stats;
  const hit = (mult, extra = 0) => {
    let d = Math.max(1, Math.round((hitBase(s) + extra) * mult * (80 / (80 + f.armor)) * MATCH[b.match].me));
    if (f.guarding) d = Math.max(1, Math.round(d * 0.5));
    return d;
  };
  switch (moveId) {
    case 'bite': return { dmg: hit(1) };
    case 'web': return { dmg: hit(0.4), note: 'loses its next move' };
    case 'venom': return { dmg: hit(0.5), poison: Math.round(s.venom * 0.18 + 3), turns: 3 };
    case 'defend': return { heal: Math.min(me.maxHp - me.hp, Math.round(me.maxHp * 0.05)) };
    default: return null;
  }
}

// Effects that are active right now, for the badges under each health bar.
export function effects(b) {
  const f = b.foe, me = b.me;
  const foe = [], mine = [];
  if (f.poison > 0) foe.push({ icon: '☠️', label: 'Poison', n: f.poison, info: `Poison: loses ${f.poisonDmg} health at the end of each turn.` });
  if (f.trapped > 0) foe.push({ icon: '🕸️', label: 'Stuck', n: f.trapped, info: 'Stuck in a web: it loses its next move.' });
  if (f.blind > 0) foe.push({ icon: '😵', label: 'Itchy', n: f.blind, info: 'Itchy hairs in its eyes: its attacks miss half the time.' });
  if (f.guarding) foe.push({ icon: '🪨', label: 'Guard', n: 0, info: 'Guarding: your attacks do half damage this turn. Poison still works.' });
  if (me.poison > 0) mine.push({ icon: '☠️', label: 'Poison', n: me.poison, info: `Poison: you lose ${me.poisonDmg} health at the end of each turn.` });
  if (me.stunned > 0) mine.push({ icon: '⚡', label: 'Paralyzed', n: me.stunned, info: 'Paralyzed: you lose your next turn.' });
  if (me.shield) mine.push({ icon: '🛡️', label: 'Shield', n: 0, info: 'Shield up: the next attack does half damage, and its sting or venom is blocked.' });
  if (me.shieldRest) mine.push({ icon: '💤', label: 'Shield resting', n: 0, info: 'You just used Shield, so you can\'t use it again this turn.' });
  if (me.hidden) mine.push({ icon: '🙈', label: 'Hidden', n: 0, info: 'Hidden: the enemy can\'t find you on its next move.' });
  if (me.stance) mine.push({ icon: '🦵', label: 'Ready', n: 0, info: 'Ready to strike back: blocks the next attack and hits back.' });
  return { foe, mine };
}

// base = how hard a normal hit lands before armor
export const hitBase = (st) => st.bite * 0.55 + st.venom * 0.2 + 6;
function hitDamage(base, def, mult = 1) {
  return Math.max(1, Math.round(base * mult * R() * (80 / (80 + def))));
}

const snap = (b, extra) => ({ meHp: b.me.hp, foeHp: b.foe.hp, ...extra });

function dealToFoe(b, dmg, ev, txt, { crit = 0.08 } = {}) {
  const f = b.foe;
  let d = Math.max(1, Math.round(dmg * MATCH[b.match].me));
  let note = '';
  if (f.guarding) { d = Math.max(1, Math.round(d * 0.5)); note = ' It is guarding, so it only does half.'; }
  if (Math.random() < crit) { d = Math.round(d * 1.5); note += ' Critical hit!'; }
  f.hp = Math.max(0, f.hp - d);
  ev.push(snap(b, { who: 'me', text: `${txt}${note}`, dmg: d, crit: note.includes('Critical'), target: 'foe', anim: 'hit' }));
  return d;
}

function poisonFoe(b, turns, dmg, ev, text) {
  const f = b.foe;
  f.poison = Math.max(f.poison, turns);
  f.poisonDmg = Math.max(f.poisonDmg, dmg);
  ev.push(snap(b, { who: 'me', text: text || `${f.name} is poisoned for ${turns} turns!`, anim: 'poison', target: 'foe' }));
}

function playerAct(b, mv) {
  const me = b.me, f = b.foe, s = me.stats, ev = [];
  const sp = SPIDER_BY_ID[me.speciesId];
  switch (mv.id) {
    case 'bite':
      dealToFoe(b, hitDamage(hitBase(s), f.armor), ev, 'A solid bite!');
      break;
    case 'defend': {
      me.shield = true;
      const h = Math.min(me.maxHp - me.hp, Math.round(me.maxHp * 0.05));
      me.hp += h;
      ev.push(snap(b, { who: 'me', text: `🛡️ Shield up! The next attack will do half damage${h > 0 ? `, and ${me.name} heals ${h}` : ''}.`, anim: 'guard', heal: h }));
      break;
    }
    case 'web':
      f.trapped = Math.max(f.trapped, 1);
      dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.4), ev, `${me.name} wraps ${f.name} in silk! It will lose its next move.`, { crit: 0 });
      break;
    case 'venom':
      dealToFoe(b, hitDamage(hitBase(s), f.armor, 0.5), ev, 'The fangs sink in!');
      poisonFoe(b, 3, Math.round(s.venom * 0.18 + 3), ev);
      break;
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
  const base = hitBase(s);
  switch (sp.id) {
    case 'zebra': dealToFoe(b, hitDamage(base, f.armor, 1.4) + Math.round(s.speed * 0.25), ev, 'A huge leap!'); break;
    case 'orb': f.trapped = 2; dealToFoe(b, Math.round(s.silk * 0.2 + 3), ev, `${f.name} is wrapped up tight for 2 turns!`, { crit: 0 }); break;
    case 'crab': dealToFoe(b, hitDamage(base + s.stealth * 0.15, f.armor, 2), ev, 'A surprise attack!', { crit: 0 }); break;
    case 'wolf': dealToFoe(b, hitDamage(base, f.armor, 0.8), ev, 'Charge!'); dealToFoe(b, hitDamage(base, f.armor, 0.8), ev, 'And again!'); break;
    case 'golden': f.trapped = Math.max(f.trapped, 1); dealToFoe(b, Math.round(s.silk * 0.35 + 4), ev, 'A giant golden web! It will lose its next move.', { crit: 0 }); break;
    case 'recluse': me.hidden = true; dealToFoe(b, hitDamage(base, f.armor, 0.6), ev, 'It slips into the shadows.'); poisonFoe(b, 3, Math.round(s.venom * 0.17 + 2), ev); break;
    case 'widow': dealToFoe(b, hitDamage(base, f.armor, 0.6), ev, 'A widow bite!'); poisonFoe(b, 4, Math.round(s.venom * 0.22 + 3), ev, `Very strong poison for 4 turns!`); break;
    case 'goliath': f.blind = 3; dealToFoe(b, hitDamage(base, f.armor, 0.6), ev, `${f.name} is itching all over! It will miss half its attacks for 3 turns.`); break;
    case 'wandering': me.stance = true; dealToFoe(b, hitDamage(base, f.armor, 0.6), ev, 'Its legs go up!'); poisonFoe(b, 3, Math.round(s.venom * 0.17 + 2), ev); break;
    case 'funnel': for (let i = 0; i < 3; i++) dealToFoe(b, hitDamage(base, f.armor, 0.6), ev, i ? 'Strike!' : 'Fang fury!'); break;
    case 'peacock': f.blind = 2; dealToFoe(b, hitDamage(base, f.armor, 0.9), ev, `${f.name} is dazzled! It will miss half its attacks for 2 turns.`); break;
    case 'redknee': f.blind = 3; dealToFoe(b, hitDamage(base, f.armor, 0.7), ev, `A cloud of itchy hairs! ${f.name} will miss half its attacks for 3 turns.`); break;
    case 'rose': me.shield = true; f.blind = 2; dealToFoe(b, hitDamage(base, f.armor, 0.6), ev, 'It curls up tight and kicks itchy hairs! Shield up, and the enemy will miss half its attacks for 2 turns.'); break;
    case 'greenbottle': f.trapped = Math.max(f.trapped, 1); me.shield = true; dealToFoe(b, hitDamage(base, f.armor, 0.6), ev, 'Thick webs everywhere! The enemy loses its next move, and your shield is up.', { crit: 0 }); break;
    case 'huntsman': me.hidden = true; dealToFoe(b, hitDamage(base + s.speed * 0.15, f.armor, 1.3), ev, 'Zoom! Too fast to see!'); break;
    case 'salmon': f.blind = 3; dealToFoe(b, hitDamage(base, f.armor, 1.0), ev, `A storm of pink hairs! ${f.name} will miss half its attacks for 3 turns.`); break;
    case 'bigboy': f.blind = 2; dealToFoe(b, hitDamage(base, f.armor, 1.3), ev, `A huge body slam and a cloud of hairs! ${f.name} will miss half its attacks for 2 turns.`); break;
    case 'gooty': dealToFoe(b, hitDamage(base + s.speed * 0.1, f.armor, 1.0), ev, 'A flash of blue!'); poisonFoe(b, 3, Math.round(s.venom * 0.2 + 3), ev, 'Strong venom for 3 turns!'); break;
    default: dealToFoe(b, hitDamage(base, f.armor, 1.5), ev, 'A special attack!');
  }
}

// Habit most of the time, otherwise random. Never shown ahead of time.
function chooseFoeMove(b) {
  const f = b.foe, pattern = FOE_KINDS[f.type].pattern;
  f.step = (f.step + 1) % pattern.length;
  if (Math.random() < HABIT_CHANCE) return pattern[f.step];
  const r = Math.random();
  return r < 0.5 ? 'attack' : r < 0.75 ? 'big' : 'guard';
}

function foeAct(b) {
  const me = b.me, f = b.foe, ev = [];
  const kind = FOE_KINDS[f.type];
  f.guarding = false;
  const intent = chooseFoeMove(b);
  if (f.trapped > 0) {
    f.trapped -= 1;
    ev.push(snap(b, { who: 'foe', text: `${f.name} is stuck in the web and loses its move!`, anim: 'stun' }));
    return ev;
  }
  if (intent === 'guard') {
    f.guarding = true;
    ev.push(snap(b, { who: 'foe', text: `${f.name} hunkers down to guard. Your bites will do half damage next turn.`, anim: 'foeguard' }));
    return ev;
  }
  const big = intent === 'big';
  const label = big ? `${f.name} uses ${kind.big}!` : `${f.name} attacks!`;
  if (me.hidden) { me.hidden = false; ev.push(snap(b, { who: 'foe', text: `${label} But it can't find ${me.name}!`, anim: 'miss' })); return ev; }
  if (me.stance) {
    me.stance = false;
    const back = hitDamage(hitBase(me.stats), f.armor, 0.9);
    f.hp = Math.max(0, f.hp - back);
    ev.push(snap(b, { who: 'foe', text: `${label} ${me.name} blocks it and strikes back!`, dmg: back, target: 'foe', anim: 'hit' }));
    return ev;
  }
  if (f.blind > 0) {
    f.blind -= 1;
    if (Math.random() < 0.5) { ev.push(snap(b, { who: 'foe', text: `${label} It's too itchy to see and misses!`, anim: 'miss' })); return ev; }
  }
  const hits = big && kind.bigEffect === 'double' ? 2 : 1;
  const shielded = me.shield;
  me.shield = false;
  const mult = (big ? BIG_MULT[kind.bigEffect] : 1) * MATCH[b.match].foe * (shielded ? 0.5 : 1);
  for (let i = 0; i < hits; i++) {
    const d = hitDamage(f.base, me.stats.armor, mult);
    me.hp = Math.max(0, me.hp - d);
    ev.push(snap(b, { who: 'foe', text: `${i ? 'Another peck!' : label}${shielded && !i ? ' 🛡️ The shield takes half!' : ''}`, dmg: d, target: 'me', anim: 'hit' }));
    if (me.hp <= 0) return ev;
  }
  if (shielded && big && kind.bigEffect !== 'none' && kind.bigEffect !== 'double') { ev.push(snap(b, { who: 'foe', text: `🛡️ The shield stopped the ${kind.bigEffect === 'paralyze' ? 'sting' : 'venom'}!`, anim: 'blocked' })); return ev; }
  if (big && kind.bigEffect === 'paralyze') { me.stunned = 1; ev.push(snap(b, { who: 'foe', text: `${me.name} is paralyzed and will lose its next turn!`, anim: 'stun' })); }
  if (big && kind.bigEffect === 'poison') { me.poison = 3; me.poisonDmg = Math.max(2, Math.round(f.base * 0.18)); ev.push(snap(b, { who: 'foe', text: `${me.name} is poisoned for 3 turns!`, anim: 'poison', target: 'me' })); }
  return ev;
}

function endOfRound(b) {
  const ev = [];
  const me = b.me, f = b.foe;
  if (f.hp > 0 && f.poison > 0) { f.poison -= 1; f.hp = Math.max(0, f.hp - f.poisonDmg); ev.push(snap(b, { who: 'me', text: `☠️ Poison hurts ${f.name}.${f.poison ? ` (${f.poison} more)` : ' The poison wears off.'}`, dmg: f.poisonDmg, target: 'foe', anim: 'poison' })); }
  if (me.hp > 0 && me.poison > 0) { me.poison -= 1; me.hp = Math.max(0, me.hp - me.poisonDmg); ev.push(snap(b, { who: 'foe', text: `☠️ Poison hurts ${me.name}.${me.poison ? ` (${me.poison} more)` : ' The poison wears off.'}`, dmg: me.poisonDmg, target: 'me', anim: 'poison' })); }
  return ev;
}

function checkOver(b, ev) {
  if (b.over) return true;
  if (b.foe.hp <= 0) { b.over = true; b.result = 'win'; ev.push(snap(b, { who: 'me', text: `${b.foe.name} runs away! You win!`, anim: 'win' })); return true; }
  if (b.me.hp <= 0) { b.over = true; b.result = 'lose'; ev.push(snap(b, { who: 'foe', text: `${b.me.name} is worn out and needs to rest.`, anim: 'lose' })); return true; }
  return false;
}

// Battles are strictly turn by turn: the player moves, then the predator.
// If the spider is paralyzed, call playerTurn with any move: the turn is skipped.
export function playerTurn(b, moveId) {
  if (b.over || b.phase !== 'me') return [];
  b.round += 1;
  if (b.me.stunned > 0) {
    b.me.stunned -= 1;
    b.me.shieldRest = false;
    b.phase = 'foe';
    return [snap(b, { who: 'me', text: `⚡ ${b.me.name} is paralyzed and loses this turn!`, anim: 'stun' })];
  }
  const mv = b.moves.find((m) => m.id === moveId);
  if (!mv || mv.locked || mv.left <= 0 || (mv.id === 'defend' && b.me.shieldRest)) { b.round -= 1; return []; }
  if (Number.isFinite(mv.left)) mv.left -= 1;
  b.me.shieldRest = mv.id === 'defend';
  const ev = [snap(b, { who: 'me', text: `${b.me.name} uses ${mv.name}!`, anim: 'announce', move: mv.id })];
  ev.push(...playerAct(b, mv));
  if (!checkOver(b, ev)) b.phase = 'foe';
  return ev;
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

// Rewards for a win scale with level, plus a bonus for winning a tough match.
export const winReward = (level, match = 'even') => {
  const bonus = match === 'weak' ? 1.5 : 1;
  return { silk: Math.round((15 + level * 2) * bonus), xp: Math.round((35 + level * 3) * bonus) };
};

export { STYLES };

// The Spider Kingdom: a trail through 6 real spider habitats, weakest to strongest.
// Every gate runs on effort, never on math skill:
//  - fly hunts count right answers at ANY level and in ANY topic,
//  - battles need battle tickets (earned by right answers) and a win,
//  - a lost battle makes that stop's predators a bit weaker next time, so nobody gets stuck.
// A team of up to 3 spiders travels together. Each region's boss is a predator den.
import { PREDATORS } from './spiders.js';

export const TEAM_MAX = 3;
// 8 stops per region: five short fly hunts between a battle, a treasure and the boss (Dr: bite-size hunts, longer trail).
export const STOP_KINDS = ['hunt', 'hunt', 'battle', 'hunt', 'treasure', 'hunt', 'hunt', 'boss'];
// Older saves used 5 stops per region (hunt, battle, treasure, hunt, boss): where each one sits now.
export const LAYOUT = 8;
const OLD_TO_NEW = [0, 2, 4, 5, 7];
export function migrateDone(done, oldPer = 5) {
  const ri = Math.floor(done / oldPer); const j = done % oldPer;
  return ri * STOP_KINDS.length + OLD_TO_NEW[j];
}
export const STOPS_PER_REGION = STOP_KINDS.length;

// Optional painted backgrounds (www/img/regions/<id>.webp). A region without one uses its drawn scene.
export const REGION_ART = Object.fromEntries(['backyard', 'desert', 'forest', 'asia', 'amazon', 'outback'].map((id) => [id, `img/regions/${id}.webp`]));

export const REGIONS = [
  {
    id: 'backyard', name: 'Backyard', icon: '🏡', color: '#5f9a35', sky: ['#cfe8f5', '#eef7e4'], ground: ['#b8dc8a', '#7fb65a'],
    habitat: 'Lawns, flowers and garden walls in North America and Europe',
    topics: ['addsub', 'place'], hunt: 6, battle: 'anole', boss: ['wren', 'mudDauber', 'toad'], bossName: 'Garden Gang',
    spiders: ['zebra', 'orb', 'crab', 'peacock', 'wolf'], treasureFind: ['peacock'], bossFind: ['wolf'], treasure: 40,
  },
  {
    id: 'desert', name: 'Desert', icon: '🌵', color: '#d38b3c', sky: ['#fbe3b8', '#fff4dc'], ground: ['#f0cf8e', '#d9a45a'],
    habitat: 'Dry hills and scrub of Mexico, Chile and Venezuela',
    topics: ['money', 'patterns'], hunt: 8, battle: 'desertCentipede', boss: ['mockingbird', 'treeIguana', 'spiderWasp'], bossName: 'Desert Raiders',
    spiders: ['rose', 'redknee', 'greenbottle'], treasureFind: ['rose'], bossFind: ['redknee', 'greenbottle'], treasure: 70,
  },
  {
    id: 'forest', name: 'Forest Floor', icon: '🌲', color: '#4c7a3e', sky: ['#d6e6cf', '#eef4e8'], ground: ['#9cc28c', '#5f8a4e'],
    habitat: 'Logs, dead leaves, sheds and woodpiles',
    topics: ['mult', 'measure'], hunt: 9, battle: 'gecko', boss: ['blueDauber', 'toad', 'desertCentipede'], bossName: 'Woodpile Hunters',
    spiders: ['golden', 'recluse', 'widow'], treasureFind: ['golden'], bossFind: ['recluse', 'widow'], treasure: 100,
  },
  {
    id: 'asia', name: 'Jungle Caves', icon: '🏮', color: '#2f8f7a', sky: ['#cfe6df', '#ecf6f2'], ground: ['#8cc4b0', '#3f7a68'],
    habitat: 'Caves of Laos and forest trees of southern India',
    topics: ['div', 'frac'], hunt: 10, battle: 'treepie', boss: ['tokayGecko', 'redheadCentipede', 'treepie'], bossName: 'Cave Lords',
    spiders: ['huntsman', 'gooty'], treasureFind: ['huntsman'], bossFind: ['gooty'], treasure: 140,
  },
  {
    id: 'amazon', name: 'Amazon Rainforest', icon: '🌴', color: '#25693a', sky: ['#cbe5c2', '#eaf5e4'], ground: ['#6fbf6a', '#25693a'],
    habitat: 'Hot, wet rainforests of South America',
    topics: ['word', 'missing'], hunt: 11, battle: 'caneToad', boss: ['tarantulaHawk', 'amazonCentipede', 'caneToad'], bossName: 'Jungle Giants',
    spiders: ['salmon', 'bigboy', 'goliath', 'wandering'], treasureFind: ['salmon', 'bigboy'], bossFind: ['goliath', 'wandering'], treasure: 180,
  },
  {
    id: 'outback', name: 'Outback', icon: '🦘', color: '#c4462b', sky: ['#fbd9b8', '#fff0e0'], ground: ['#eba46c', '#b8552c'],
    habitat: 'Red earth, bush and burrows of Australia',
    topics: ['mix', 'mix'], hunt: 12, battle: 'skink', boss: ['kookaburra', 'tarantulaHawk', 'amazonCentipede'], bossName: 'Kingdom Champions', final: true,
    spiders: ['funnel'], treasureFind: [], bossFind: ['funnel'], treasure: 240,
  },
];
export const TOTAL_STOPS = REGIONS.length * STOPS_PER_REGION;
export const STARTERS = ['zebra', 'orb', 'crab'];

// Where each spider is found on the map.
export const REGION_OF = Object.fromEntries(REGIONS.flatMap((r) => r.spiders.map((id) => [id, r])));

export function defaultKingdom() {
  return { done: 0, round: 1, mark: 0, losses: 0, found: [...STARTERS], kings: 0, wins: 0, team: [], layout: LAYOUT };
}

// Stop number n (0 .. TOTAL_STOPS-1) as a full description.
export function stopAt(n) {
  const ri = Math.floor(n / STOPS_PER_REGION);
  const j = n % STOPS_PER_REGION;
  const r = REGIONS[ri];
  const kind = STOP_KINDS[j];
  const base = { n, ri, j, region: r, kind, rec: 1 + ri * 3 + [0, 0, 1, 1, 1, 2, 2, 2][j] };
  if (kind === 'hunt') {
    const k = STOP_KINDS.slice(0, j).filter((x) => x === 'hunt').length; // 0..4 within the region
    return { ...base, icon: '🪰', flies: r.hunt + (k >= 3 ? 2 : 0), topic: r.topics[k % 2], title: 'Fly hunt' };
  }
  if (kind === 'battle') return { ...base, icon: '⚔️', foes: [r.battle], title: PREDATORS[r.battle].name };
  if (kind === 'treasure') return { ...base, icon: '🎁', title: 'Treasure', silk: r.treasure, finds: r.treasureFind };
  return { ...base, icon: r.final ? '👑' : '🏰', boss: true, foes: r.boss, title: r.bossName, finds: r.bossFind };
}

export const recLevel = (stop, round = 1) => stop.rec + (round - 1) * 3;

// A boss brings one predator per spider on your team (1 spider = 1 predator), so no one is locked out.
// A boss always sends its whole gang of 3; a smaller team meets weaker predators (see stopPower).
export const foesFor = (stop) => stop.foes;

// Predator strength. Rises along the trail and round by round. A team below the recommended level
// meets stronger predators, above it weaker ones (so leveling up always helps). Each loss at this
// stop takes 8% off, down to 60%, so effort alone always gets you through.
export function stopPower(stop, teamLevel, round = 1, teamSize = 3, losses = 0) {
  const rec = recLevel(stop, round);
  const step = 1 + (stop.n / TOTAL_STOPS) * 0.2 + (round - 1) * 0.05;
  const size = 1; // bosses are full strength whatever the team size (Dr's call)
  const lvl = Math.min(1.3, Math.max(0.75, 1 + (rec - teamLevel) * 0.05));
  const soften = Math.max(0.6, 1 - 0.08 * losses);
  const first = stop.ri === 0 ? 0.9 : 1; // the Backyard is a gentle start
  return step * lvl * size * soften * first;
}

export function stopReward(stop, round = 1, teamSize = 1) {
  if (stop.kind === 'treasure') return { silk: stop.silk * round, xp: 0 };
  if (stop.kind === 'hunt') return { silk: 10 + stop.ri * 5, xp: 0 };
  const big = stop.boss ? 1.8 : 1;
  return {
    silk: Math.round((25 + stop.ri * 12) * big * round * (stop.boss ? 0.6 + teamSize * 0.2 : 1)),
    xp: Math.round((35 + stop.ri * 12) * big + (round - 1) * 20),
  };
}

// Flies caught toward the current hunt stop: every right answer since the stop opened.
export const huntProgress = (K, totalCorrect) => Math.max(0, totalCorrect - (K.mark || 0));

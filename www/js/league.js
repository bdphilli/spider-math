// The Spider League: a team of up to 3 spiders takes on 8 predator dens, then the Champion.
// Progress comes from battle wins only, never from math accuracy. Every right answer (at any level)
// levels up the whole team, so a stronger team is always one hunt away.
import { PREDATORS } from './spiders.js';

export const TEAM_MAX = 3;

// Real predators grouped by where they live. Each den mixes hunting styles so swapping matters.
export const DENS = [
  { id: 'garden', name: 'Garden Gate', place: 'A backyard in North America', level: 1, foes: ['wren'], color: '#7cb342' },
  { id: 'flowers', name: 'Flower Bed', place: 'Sunny flowers and fences', level: 2, foes: ['mudDauber', 'anole'], color: '#f2b134' },
  { id: 'woodpile', name: 'Woodpile', place: 'Logs, sheds and dark corners', level: 4, foes: ['blueDauber', 'toad', 'desertCentipede'], color: '#8d6e63' },
  { id: 'desert', name: 'Desert Rocks', place: 'Deserts of the American Southwest', level: 6, foes: ['spiderWasp', 'gecko', 'desertCentipede'], color: '#e0975a' },
  { id: 'chile', name: 'Chilean Hills', place: 'Dry hills of Chile', level: 8, foes: ['mockingbird', 'treeIguana', 'redheadCentipede'], color: '#c0744f' },
  { id: 'outback', name: 'Outback', place: 'Bush and gardens of Australia', level: 10, foes: ['fairyWren', 'skink', 'kookaburra'], color: '#d2452f' },
  { id: 'india', name: 'Indian Forest', place: 'Forests of southern India', level: 12, foes: ['treepie', 'tokayGecko', 'redheadCentipede'], color: '#2f8f7a' },
  { id: 'rainforest', name: 'Rainforest', place: 'The Amazon rainforest', level: 14, foes: ['tarantulaHawk', 'caneToad', 'amazonCentipede'], color: '#2e7d32' },
  { id: 'champion', name: 'Champion', place: 'The toughest predators in the world', level: 16, foes: ['tarantulaHawk', 'tokayGecko', 'amazonCentipede'], color: '#6a3fb5', champion: true },
];
export const BADGES = DENS.length - 1; // 8 badges, then the Champion

export function defaultLeague() {
  return { team: [], cleared: 0, round: 1, champion: 0, wins: 0, losses: 0 };
}

export const leagueOf = (S) => ({ ...defaultLeague(), ...(S.league || {}) });

// The den you face next. After the Champion, a new League round starts with tougher predators.
export const nextDen = (L) => DENS[Math.min(L.cleared, DENS.length - 1)];

// You bring one predator per spider on your team (1 spider = 1 predator), so no one is ever locked out.
export const foesFor = (den, teamSize) => den.foes.slice(0, Math.max(1, Math.min(teamSize, den.foes.length)));

// Predator strength: rises den by den and League round by round. A team below the den's level
// meets stronger predators, a team above it meets weaker ones (so leveling up always helps).
export function denPower(den, teamLevel, round = 1, teamSize = 3) {
  const idx = DENS.indexOf(den);
  const rec = den.level + (round - 1) * 4;
  const step = 1.0 + idx * 0.025 + (round - 1) * 0.05;
  const size = [0.88, 0.88, 0.95, 1][Math.min(3, teamSize)];
  const lvl = Math.min(1.3, Math.max(0.75, 1 + (rec - teamLevel) * 0.05));
  return step * lvl * size;
}

export const recLevel = (den, round = 1) => den.level + (round - 1) * 4;

export function denReward(den, round = 1, teamSize = 1) {
  const idx = DENS.indexOf(den);
  return { silk: Math.round((30 + idx * 12) * round * (0.6 + teamSize * 0.2)), xp: Math.round(45 + idx * 10 + (round - 1) * 20) };
}

export const predatorName = (id) => PREDATORS[id].name;

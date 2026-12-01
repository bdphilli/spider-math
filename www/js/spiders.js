// The spider roster (all real species), ranked weakest to strongest, plus their natural predators.
import { nextId } from './util.js';

export const STATS = [
  { id: 'hp', label: 'Health', icon: '❤️' },
  { id: 'bite', label: 'Bite', icon: '🦷' },
  { id: 'venom', label: 'Venom', icon: '🧪' },
  { id: 'armor', label: 'Armor', icon: '🛡️' },
  { id: 'speed', label: 'Speed', icon: '💨' },
  { id: 'silk', label: 'Silk', icon: '🕸️' },
  { id: 'stealth', label: 'Stealth', icon: '🍃' },
];

// danger: 0 harmless, 1 mild bite, 2 see a doctor, 3 medically dangerous
// flies: right answers needed to unlock (classic game); cost: silk to adopt once unlocked
export const SPIDERS = [
  {
    id: 'zebra', look: 'zebra', name: 'Zebra Jumping Spider', sci: 'Salticus scenicus', starter: true, rank: 1,
    base: { hp: 30, bite: 14, venom: 8, armor: 10, speed: 40, silk: 12, stealth: 30 },
    size: 'Body about 6 mm (as long as a grain of rice)', home: 'Sunny walls, fences and rocks in North America and Europe',
    eats: 'Flies, gnats and tiny insects', danger: 0,
    fact: 'It has some of the best eyes of any spider and can jump about 10 times its own body length.',
    predators: ['wren', 'mudDauber', 'anole'], signature: { name: 'Pounce', icon: '🦘', stat: 'speed', desc: 'A huge leap that hits extra hard.' },
  },
  {
    id: 'orb', look: 'orb', name: 'Cross Orb Weaver', sci: 'Araneus diadematus', starter: true, rank: 2,
    base: { hp: 32, bite: 12, venom: 10, armor: 10, speed: 14, silk: 42, stealth: 22 },
    size: 'Body up to 2 cm', home: 'Gardens and hedges in Europe and North America',
    eats: 'Flying insects caught in its round web', danger: 0,
    fact: 'It builds a brand new web almost every night, and often eats the old one to recycle the silk.',
    predators: ['wren', 'mudDauber', 'anole'], signature: { name: 'Silk Storm', icon: '🌪️', stat: 'silk', desc: 'Wraps the enemy so it misses 2 turns.' },
  },
  {
    id: 'crab', look: 'crab', name: 'Goldenrod Crab Spider', sci: 'Misumena vatia', starter: true, rank: 3,
    base: { hp: 30, bite: 16, venom: 12, armor: 14, speed: 12, silk: 6, stealth: 48 },
    size: 'Body up to 1 cm', home: 'Flowers in fields across North America and Europe',
    eats: 'Bees, butterflies and flies that visit flowers', danger: 0,
    fact: 'It can slowly change color from white to yellow to match the flower it is hiding in.',
    predators: ['wren', 'mudDauber', 'anole'], signature: { name: 'Color Change', icon: '🌼', stat: 'stealth', desc: 'Hides, then strikes for a sure critical hit.' },
  },
  {
    id: 'wolf', look: 'wolf', name: 'Carolina Wolf Spider', sci: 'Hogna carolinensis', rank: 4,
    base: { hp: 48, bite: 28, venom: 16, armor: 22, speed: 42, silk: 8, stealth: 34 },
    size: 'Body up to 3.5 cm, legs up to 10 cm across', home: 'Fields and deserts across North America',
    eats: 'Crickets, beetles and other spiders. It hunts by running them down.', danger: 1,
    fact: 'Wolf spider moms carry their babies on their back until they are big enough to hunt.',
    predators: ['spiderWasp', 'toad', 'desertCentipede'], signature: { name: 'Charge', icon: '🐺', stat: 'speed', desc: 'Strikes first and hits twice.' },
  },
  {
    id: 'golden', look: 'golden', name: 'Golden Silk Orb-Weaver', sci: 'Trichonephila clavipes', rank: 5,
    base: { hp: 50, bite: 22, venom: 18, armor: 20, speed: 20, silk: 72, stealth: 24 },
    size: 'Body up to 4 cm, legs up to 12 cm across', home: 'Warm forests from the southern USA to Argentina',
    eats: 'Flying insects, and sometimes even small birds that tangle in its giant web', danger: 1,
    fact: 'Its silk shines gold in the sun. Silk from its close cousins is so strong people have woven it into a golden cape.',
    predators: ['wren', 'spiderWasp', 'anole'], signature: { name: 'Golden Net', icon: '✨', stat: 'silk', desc: 'A giant web: traps and damages the enemy.' },
  },
  {
    id: 'recluse', look: 'recluse', name: 'Brown Recluse', sci: 'Loxosceles reclusa', rank: 6,
    base: { hp: 46, bite: 22, venom: 62, armor: 22, speed: 30, silk: 22, stealth: 58 },
    size: 'Body about 1 cm, legs up to 3 cm across', home: 'Dark, quiet places in the central and southern USA',
    eats: 'Small insects, hunted at night', danger: 2,
    fact: 'It has 6 eyes instead of 8 and a violin shape on its back. It is shy and bites only when pressed. Never touch one!',
    predators: ['gecko', 'desertCentipede', 'spiderWasp'], signature: { name: 'Hide & Strike', icon: '🎻', stat: 'stealth', desc: 'Vanishes for a turn, then a venom bite.' },
  },
  {
    id: 'widow', look: 'widow', name: 'Southern Black Widow', sci: 'Latrodectus mactans', rank: 7,
    base: { hp: 48, bite: 24, venom: 84, armor: 22, speed: 26, silk: 50, stealth: 40 },
    size: 'Body about 1.3 cm, legs up to 4 cm across', home: 'Woodpiles, sheds and rocks across the southern USA',
    eats: 'Beetles, crickets and other insects caught in a messy, super-strong web', danger: 3,
    fact: 'It has a red hourglass on its belly. Its venom is about 15 times stronger than a rattlesnake\'s, but it only gives a tiny drop. Never touch one!',
    predators: ['blueDauber', 'wren', 'desertCentipede'], signature: { name: 'Widow\'s Bite', icon: '⌛', stat: 'venom', desc: 'Very strong poison that lasts 4 turns.' },
  },
  {
    id: 'goliath', look: 'goliath', name: 'Goliath Birdeater', sci: 'Theraphosa blondi', rank: 8,
    base: { hp: 100, bite: 70, venom: 24, armor: 62, speed: 26, silk: 14, stealth: 22 },
    size: 'Heaviest spider in the world: legs up to 30 cm across, as big as a dinner plate', home: 'Rainforests of northern South America',
    eats: 'Insects, worms, frogs and sometimes mice. Despite its name it rarely eats birds.', danger: 1,
    fact: 'It can flick itchy hairs off its belly at enemies, and it hisses by rubbing its legs together.',
    predators: ['tarantulaHawk', 'amazonCentipede', 'caneToad'], signature: { name: 'Itchy Hairs', icon: '🌫️', stat: 'armor', desc: 'Flicks hairs: the enemy misses a lot for 3 turns.' },
  },
  {
    id: 'wandering', look: 'wandering', name: 'Brazilian Wandering Spider', sci: 'Phoneutria nigriventer', rank: 9,
    base: { hp: 72, bite: 54, venom: 92, armor: 36, speed: 62, silk: 10, stealth: 38 },
    size: 'Body up to 5 cm, legs up to 15 cm across', home: 'Forests of Brazil and nearby countries',
    eats: 'Insects, other spiders, lizards and frogs. It wanders the forest floor at night instead of building a web.', danger: 3,
    fact: 'When it feels threatened it raises its front legs to show warning stripes. It is one of the most venomous spiders. Never touch one!',
    predators: ['tarantulaHawk', 'caneToad', 'amazonCentipede'], signature: { name: 'Warning Stance', icon: '⚠️', stat: 'venom', desc: 'Raises its legs: blocks the next hit and strikes back with venom.' },
  },
  {
    id: 'funnel', look: 'funnel', name: 'Sydney Funnel-Web', sci: 'Atrax robustus', rank: 10,
    base: { hp: 82, bite: 66, venom: 100, armor: 54, speed: 46, silk: 36, stealth: 36 },
    size: 'Body up to 5 cm', home: 'Under logs and rocks around Sydney, Australia',
    eats: 'Beetles, snails, cockroaches and small lizards', danger: 3,
    fact: 'It has fangs strong enough to bite through a fingernail. Scientists milk its venom to make life-saving antivenom. Never touch one!',
    predators: ['spiderWasp', 'desertCentipede', 'kookaburra', 'skink'], signature: { name: 'Fang Fury', icon: '🔱', stat: 'bite', desc: 'Three fast fang strikes.' },
  },
  {
    id: 'peacock', look: 'peacock', name: 'Peacock Spider', sci: 'Maratus volans',
    base: { hp: 28, bite: 12, venom: 8, armor: 10, speed: 40, silk: 8, stealth: 26 },
    size: 'Body about 5 mm (smaller than a pencil eraser)', home: 'Grass and low bushes in southern Australia',
    eats: 'Tiny insects, caught with a quick jump', danger: 0,
    fact: 'The male lifts a rainbow-colored flap on his back and dances, waving his legs, just like a tiny peacock.',
    predators: ['fairyWren', 'spiderWasp', 'skink'], signature: { name: 'Dazzle Dance', icon: '🦚', stat: 'stealth', desc: 'A colorful dance: the enemy misses a lot for 2 turns.' },
  },
  {
    id: 'redknee', look: 'redknee', name: 'Mexican Red-Knee Tarantula', sci: 'Brachypelma hamorii',
    base: { hp: 72, bite: 40, venom: 14, armor: 44, speed: 18, silk: 10, stealth: 18 },
    size: 'Legs up to 15 cm across (as wide as your hand)', home: 'Burrows on dry hillsides along the Pacific coast of Mexico',
    eats: 'Crickets, beetles, grasshoppers and sometimes small lizards', danger: 1,
    fact: 'It is famous for being calm. Females can live 25 to 30 years, longer than a pet dog!',
    predators: ['tarantulaHawk', 'desertCentipede', 'caneToad'], signature: { name: 'Hair Flick', icon: '🌫️', stat: 'armor', desc: 'Kicks itchy hairs: the enemy misses a lot for 3 turns.' },
  },
  {
    id: 'rose', look: 'rose', name: 'Chilean Rose Tarantula', sci: 'Grammostola rosea',
    base: { hp: 70, bite: 36, venom: 12, armor: 42, speed: 14, silk: 10, stealth: 22 },
    size: 'Legs up to 14 cm across (about as wide as your hand)', home: 'Dry scrub and desert edges in northern Chile',
    eats: 'Crickets, beetles, moths and other insects', danger: 1,
    fact: 'It is one of the calmest tarantulas, and its brown hairs shine pinkish-rose in the light. Females can live over 20 years, and it can go months without eating!',
    predators: ['tarantulaHawk', 'mockingbird', 'treeIguana'], signature: { name: 'Rose Curl', icon: '🌹', stat: 'armor', desc: 'Curls up (shield) and kicks itchy hairs: the enemy misses a lot for 2 turns.' },
  },
  {
    id: 'greenbottle', look: 'greenbottle', name: 'Greenbottle Blue Tarantula', sci: 'Chromatopelma cyaneopubescens',
    base: { hp: 62, bite: 38, venom: 18, armor: 36, speed: 38, silk: 40, stealth: 18 },
    size: 'Legs up to 15 cm across', home: 'Dry scrubland of the Paraguaná Peninsula in Venezuela',
    eats: 'Crickets, roaches and other big insects', danger: 1,
    fact: 'It has blue legs, a green top and an orange back end. Unlike most tarantulas, it spins thick webs all over its home.',
    predators: ['tarantulaHawk', 'amazonCentipede', 'caneToad'], signature: { name: 'Web Fortress', icon: '🏰', stat: 'silk', desc: 'Tangles the enemy for a turn and puts up a shield.' },
  },
  {
    id: 'huntsman', look: 'huntsman', name: 'Giant Huntsman Spider', sci: 'Heteropoda maxima',
    base: { hp: 56, bite: 40, venom: 22, armor: 26, speed: 80, silk: 6, stealth: 40 },
    size: 'Legs up to 30 cm across: the widest leg span of any spider', home: 'Caves in Laos, Southeast Asia',
    eats: 'Insects and other spiders, caught by running them down', danger: 1,
    fact: 'Its legs twist forward like a crab\'s, so it can run sideways super fast and squeeze into thin cracks.',
    predators: ['tokayGecko', 'redheadCentipede', 'spiderWasp'], signature: { name: 'Lightning Dash', icon: '⚡', stat: 'speed', desc: 'A super fast strike, then it is too quick to hit next turn.' },
  },
  {
    id: 'salmon', look: 'salmon', name: 'Brazilian Salmon Pink Birdeater', sci: 'Lasiodora parahybana',
    base: { hp: 92, bite: 60, venom: 20, armor: 54, speed: 30, silk: 12, stealth: 20 },
    size: 'Legs up to 28 cm across: one of the biggest spiders in the world', home: 'Atlantic forest of northeastern Brazil',
    eats: 'Insects, frogs, lizards and sometimes mice', danger: 1,
    fact: 'It is covered in long salmon-pink hairs. A mom can lay over 1,000 eggs in one egg sac!',
    predators: ['tarantulaHawk', 'amazonCentipede', 'caneToad'], signature: { name: 'Hair Storm', icon: '🌸', stat: 'armor', desc: 'A big hit plus a cloud of itchy hairs for 3 turns.' },
  },
  {
    id: 'bigboy', look: 'bigboy', name: 'Newcastle Big Boy Tarantula', sci: 'Pamphobeteus sp. "Newcastle"',
    base: { hp: 94, bite: 62, venom: 18, armor: 52, speed: 36, silk: 10, stealth: 18 },
    size: 'Legs up to about 20 cm across: a giant birdeater', home: 'Forest floors in the mountains of Colombia, South America',
    eats: 'Big insects, frogs, lizards and sometimes mice', danger: 1,
    fact: 'Scientists have not given it an official species name yet, so pet keepers nicknamed it the "Big Boy". Grown males shine purple and pink.',
    predators: ['tarantulaHawk', 'amazonCentipede', 'caneToad'], signature: { name: 'Big Boy Slam', icon: '💪', stat: 'bite', desc: 'A huge body slam plus itchy hairs: the enemy misses a lot for 2 turns.' },
  },
  {
    id: 'gooty', look: 'gooty', name: 'Gooty Sapphire Tarantula', sci: 'Poecilotheria metallica',
    base: { hp: 66, bite: 46, venom: 60, armor: 34, speed: 72, silk: 24, stealth: 46 },
    size: 'Legs up to 20 cm across', home: 'Tall trees in one small forest in southern India, near the town of Gooty',
    eats: 'Flying insects, and sometimes small lizards and frogs', danger: 2,
    fact: 'It is shiny sapphire blue with bright yellow bands on its front legs. It is critically endangered: in the wild it is found in only a tiny patch of forest.',
    predators: ['treepie', 'tokayGecko', 'redheadCentipede'], signature: { name: 'Sapphire Strike', icon: '💎', stat: 'venom', desc: 'A lightning-fast bite with strong venom for 3 turns.' },
  },
];

// Ranked weakest to strongest, in the order of the Spider Kingdom regions (Backyard, Desert, Forest floor,
// Jungle caves, Amazon, Outback). Flies = right answers needed to unlock in the classic game; cost = silk to adopt.
const ORDER = [
  ['zebra'], ['orb'], ['crab'], ['peacock', 12, 40], ['wolf', 36, 60],
  ['rose', 50, 70], ['redknee', 64, 80], ['greenbottle', 84, 110],
  ['golden', 105, 120], ['recluse', 130, 150], ['widow', 155, 180],
  ['huntsman', 180, 210], ['gooty', 205, 250],
  ['salmon', 230, 280], ['bigboy', 255, 300], ['goliath', 280, 330], ['wandering', 305, 400],
  ['funnel', 340, 500],
];
ORDER.forEach(([id, flies, cost], i) => { const sp = SPIDERS.find((x) => x.id === id); sp.rank = i + 1; if (flies) { sp.flies = flies; sp.cost = cost; } });
SPIDERS.sort((a, b) => a.rank - b.rank);

// Battle types, from how each spider really hunts. Trap beats Speed, Speed beats Tank, Tank beats Trap.
export const STYLES = {
  trap: { id: 'trap', icon: '🕸️', name: 'Trapper', beats: 'speed', why: 'Webs and sticky traps catch fast fliers.' },
  speed: { id: 'speed', icon: '⚡', name: 'Speedster', beats: 'tank', why: 'Too quick for big, heavy enemies.' },
  tank: { id: 'tank', icon: '🛡️', name: 'Tank', beats: 'trap', why: 'Too big and tough to get stuck in a trap.' },
};
const STYLE_OF = {
  orb: 'trap', golden: 'trap', widow: 'trap', greenbottle: 'trap', funnel: 'trap',
  zebra: 'speed', peacock: 'speed', wolf: 'speed', huntsman: 'speed', wandering: 'speed', recluse: 'speed', gooty: 'speed',
  crab: 'tank', rose: 'tank', redknee: 'tank', salmon: 'tank', bigboy: 'tank', goliath: 'tank',
};
SPIDERS.forEach((sp) => { sp.style = STYLE_OF[sp.id] || 'tank'; });
export const PRED_STYLE = { wasp: 'speed', bird: 'speed', lizard: 'trap', frog: 'trap', centipede: 'tank' };
// 'strong' when a beats b, 'weak' when b beats a, otherwise 'even'.
export function matchup(a, b) { return STYLES[a].beats === b ? 'strong' : STYLES[b].beats === a ? 'weak' : 'even'; }
export const SPIDER_BY_ID = Object.fromEntries(SPIDERS.map((s) => [s.id, s]));

export const PREDATORS = {
  mudDauber: { name: 'Mud Dauber Wasp', look: 'mudDauber', type: 'wasp', power: 0.94, move: 'Paralyzing Sting', fact: 'Packs spiders into mud tubes to feed its babies.' },
  blueDauber: { name: 'Blue Mud Dauber', look: 'blueDauber', type: 'wasp', power: 0.96, move: 'Paralyzing Sting', fact: 'One of the few animals that hunts black widows on purpose.' },
  spiderWasp: { name: 'Spider Wasp', look: 'spiderWasp', type: 'wasp', power: 0.96, move: 'Paralyzing Sting', fact: 'Drags spiders much bigger than itself back to its burrow.' },
  tarantulaHawk: { name: 'Tarantula Hawk', look: 'tarantulaHawk', type: 'wasp', power: 0.98, move: 'Paralyzing Sting', fact: 'A huge wasp with one of the most painful stings of any insect.' },
  wren: { name: 'Carolina Wren', look: 'wren', type: 'bird', power: 0.94, move: 'Peck', fact: 'A tiny, loud bird that pokes in leaves and cracks for spiders.' },
  kookaburra: { name: 'Laughing Kookaburra', look: 'kookaburra', type: 'bird', power: 0.97, move: 'Beak Slam', fact: 'Bashes prey against a branch before eating it.' },
  anole: { name: 'Green Anole', look: 'anole', type: 'lizard', power: 0.94, move: 'Snap', fact: 'Can change from green to brown and puffs out a pink throat fan.' },
  gecko: { name: 'House Gecko', look: 'gecko', type: 'lizard', power: 0.95, move: 'Snap', fact: 'Walks on walls and ceilings with sticky toe pads.' },
  skink: { name: 'Blue-Tongued Skink', look: 'skink', type: 'lizard', power: 0.96, move: 'Crunch', fact: 'Sticks out a bright blue tongue to scare enemies.' },
  toad: { name: 'American Toad', look: 'toad', type: 'frog', power: 0.95, move: 'Tongue Flick', fact: 'Its sticky tongue shoots out faster than you can blink.' },
  caneToad: { name: 'Cane Toad', look: 'caneToad', type: 'frog', power: 0.97, move: 'Big Gulp', fact: 'One of the biggest toads in the world, it eats almost anything.' },
  desertCentipede: { name: 'Giant Desert Centipede', look: 'desertCentipede', type: 'centipede', power: 0.96, move: 'Venom Pinch', fact: 'Its front legs are venom claws called forcipules.' },
  amazonCentipede: { name: 'Amazonian Giant Centipede', look: 'amazonCentipede', type: 'centipede', power: 0.98, move: 'Venom Pinch', fact: 'Grows over 30 cm long and can catch tarantulas, mice and even bats.' },
  treepie: { name: 'Rufous Treepie', look: 'treepie', type: 'bird', power: 0.97, move: 'Peck', fact: 'A long-tailed crow cousin from India that hunts in tree tops.' },
  fairyWren: { name: 'Superb Fairywren', look: 'fairyWren', type: 'bird', power: 0.94, move: 'Peck', fact: 'A tiny bright-blue Australian bird that hops through grass looking for bugs and spiders.' },
  mockingbird: { name: 'Chilean Mockingbird', look: 'mockingbird', type: 'bird', power: 0.95, move: 'Peck', fact: 'A gray-brown bird of central Chile that hops on the ground looking for bugs and spiders.' },
  treeIguana: { name: 'Chilean Tree Iguana', look: 'treeIguana', type: 'lizard', power: 0.96, move: 'Snap', fact: 'A small lizard from Chile that warms up on rocks, then dashes after insects and spiders.' },
  tokayGecko: { name: 'Tokay Gecko', look: 'tokayGecko', type: 'lizard', power: 0.97, move: 'Crunch', fact: 'A big, loud gecko that calls "to-kay!" and has a very strong bite.' },
  redheadCentipede: { name: 'Red-Headed Centipede', look: 'redheadCentipede', type: 'centipede', power: 0.97, move: 'Venom Pinch', fact: 'A huge Asian centipede with a bright red head and a painful pinch.' },
};
export const MAX_LEVEL = 20;
export const xpForLevel = (lvl) => 100 + (lvl - 1) * 15; // about 10 correct answers at level 1

export function statsAt(spider, level) {
  const sp = SPIDER_BY_ID[spider.speciesId || spider];
  const k = 1 + 0.075 * ((level || spider.level || 1) - 1);
  return Object.fromEntries(Object.entries(sp.base).map(([s, v]) => [s, Math.round(v * k)]));
}
export const power = (stats) => Object.values(stats).reduce((a, b) => a + b, 0);
export const maxHP = (sp) => statsAt(sp, sp.level).hp * 2 + 20;

export function makeSpider(speciesId, nickname) {
  const s = { id: nextId('s'), speciesId, nickname: nickname || '', level: 1, xp: 0, hp: 0, resting: false, wins: 0, battles: 0 };
  s.hp = maxHP(s);
  return s;
}

export const displayName = (s) => s.nickname || SPIDER_BY_ID[s.speciesId].name;

// Moves unlock with levels: simple to start, specials later.
export function movesFor(s) {
  const sp = SPIDER_BY_ID[s.speciesId];
  const list = [
    { id: 'bite', name: 'Bite', icon: '🦷', lvl: 1, uses: Infinity, desc: 'A normal attack.' },
    { id: 'defend', name: 'Shield', icon: '🛡️', lvl: 1, uses: Infinity, desc: 'Next hit does half damage and its sting or venom is stopped. Not twice in a row.' },
    { id: 'web', name: 'Web Wrap', icon: '🕸️', lvl: 3, uses: 3, desc: 'Wraps the enemy: it loses its next move.' },
    { id: 'venom', name: 'Venom Bite', icon: '🧪', lvl: 5, uses: 2, desc: 'Poison hurts the enemy for 3 turns, even through its guard.' },
    { id: 'sig', name: sp.signature.name, icon: sp.signature.icon, lvl: 8, uses: 1, desc: sp.signature.desc },
  ];
  return list;
}

// Gives XP; returns the list of new levels reached.
export function giveXP(s, amount) {
  const gained = [];
  if (s.level >= MAX_LEVEL) return gained;
  s.xp += amount;
  while (s.level < MAX_LEVEL && s.xp >= xpForLevel(s.level)) {
    const before = maxHP(s);
    s.xp -= xpForLevel(s.level);
    s.level += 1;
    s.hp += maxHP(s) - before; // growing also adds the new health
    gained.push(s.level);
  }
  if (s.level >= MAX_LEVEL) s.xp = 0;
  return gained;
}

// Correct answers heal the active spider. A resting spider wakes up at full health.
export function heal(s, frac = 0.15) {
  const m = maxHP(s);
  const before = s.hp;
  s.hp = Math.min(m, s.hp + Math.ceil(m * frac));
  if (s.resting && s.hp >= m) s.resting = false;
  return s.hp - before;
}

export const answersToWake = (s) => Math.ceil((maxHP(s) - s.hp) / Math.ceil(maxHP(s) * 0.15));

export const DANGER_LABEL = [
  'Harmless to people',
  'Bite can hurt, like a bee sting',
  'Dangerous bite: see a doctor',
  'Medically dangerous: never touch!',
];

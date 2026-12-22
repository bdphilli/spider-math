// Progress is saved in this browser only (localStorage), with an in-memory fallback.
const KEY = 'spiderMath.save.v1';

export function defaultState() {
  return {
    version: 1,
    player: '',
    silk: 0,
    spiders: [],
    activeId: null,
    topics: {},
    tickets: 1,
    ticketProgress: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 0,
    bestStreak: 0,
    sessions: [],
    battles: [],
    flagged: [],
    bonusBest: 0,
    settings: { sound: true, narration: false, unlockAll: false, startTier: 1, stacked: true },
    createdAt: Date.now(),
  };
}

let memoryCopy = null;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = { ...defaultState(), ...JSON.parse(raw) };
      s.settings = { ...defaultState().settings, ...s.settings };
      return s;
    }
  } catch (e) { /* storage blocked: fall back to memory */ }
  return memoryCopy || defaultState();
}

export function save(state) {
  memoryCopy = state;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

export function reset() {
  memoryCopy = null;
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}

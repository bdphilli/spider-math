import { TOPICS, TOPIC_BY_ID, makeQuestion, checkAnswer, topicStat, nextTier, record, starsFor, quickFact, TIER_NAMES, setPlayerName, fr } from './math.js';
import { SPIDERS, SPIDER_BY_ID, PREDATORS, STATS, MAX_LEVEL, xpForLevel, statsAt, power, maxHP, makeSpider, displayName, movesFor, giveXP, heal, answersToWake, DANGER_LABEL, STYLES, PRED_STYLE } from './spiders.js';
import { spiderSVG, predatorSVG } from './art.js';
import { PHOTOS, CREDITED, photoCredit } from './photos.js';
import { createBattle, createTeamBattle, swapIn, benchOf, teamHp, playerTurn, foeTurn, run as runAway, winReward, battleMatch, foeInfo, estimate, effects, MATCH, FOE_KINDS } from './battle.js';
import { LAYOUT, migrateDone, REGIONS, REGION_ART, REGION_OF, TEAM_MAX, TOTAL_STOPS, STOPS_PER_REGION, defaultKingdom, stopAt, foesFor, stopPower, recLevel, stopReward, huntProgress } from './kingdom.js';
import { regionScene, STOP_POS } from './mapart.js';
import { load, save, reset } from './storage.js';
import { applyLayout, canStack } from './layout.js';
import { flagQuestion, unflag } from './flags.js';
import { mountSketch, resetSketch, hasSketch, SK_ICONS } from './sketch.js';
import { sfx, speak, configure, stopSpeaking, canSpeak } from './audio.js';
import { coinSVG, COINS, blocksSVG } from './visuals.js';
import { esc, pick, shuffle, clamp } from './util.js';
import { startIcons } from './icons.js';

const app = document.getElementById('app');
let S = load();
configure(S.settings);
setPlayerName(S.player);

const ROUND_LEN = 8;
const SILK_CORRECT = 3;
const XP_CORRECT = [0, 10, 12, 15];
const HEAL_FRAC = 0.15;
const TICKET_EVERY = 5;
const TICKET_MAX = 3;
const SESSION_NUDGE_MIN = 20;
const sessionStart = Date.now();
let nudged = false;

const persist = () => save(S);
const active = () => S.spiders.find((s) => s.id === S.activeId) || S.spiders[0];
const $ = (sel, root = app) => root.querySelector(sel);
const $$ = (sel, root = app) => [...root.querySelectorAll(sel)];
// The Spider Kingdom map is the default. Grown-ups can switch back to the classic game (no map) any time.
const mapOn = () => !S.settings.classic;
function K() {
  if (!S.kingdom) {
    S.kingdom = defaultKingdom();
    S.kingdom.mark = S.totalCorrect;
    if (S.league && S.league.team) S.kingdom.team = [...S.league.team]; // keep a team picked in the League test build
  }
  if (S.kingdom.layout !== LAYOUT) { S.kingdom.done = migrateDone(S.kingdom.done || 0); S.kingdom.layout = LAYOUT; } // 5 → 8 stops per region
  for (const [k, v] of Object.entries(defaultKingdom())) if (!(k in S.kingdom)) S.kingdom[k] = Array.isArray(v) ? [...v] : v;
  return S.kingdom;
}
function teamSpiders() {
  const lg = K();
  lg.team = lg.team.filter((id, i, a) => a.indexOf(id) === i && S.spiders.some((s) => s.id === id)).slice(0, TEAM_MAX);
  if (!lg.team.length && S.spiders.length) lg.team = [(S.spiders.find((s) => s.id === S.activeId) || S.spiders[0]).id];
  // Older saves kept a team of 1 even after adopting more spiders: fill the team up once.
  if (!lg.filled) { fillTeam(lg); lg.filled = true; }
  return lg.team.map((id) => S.spiders.find((s) => s.id === id));
}
function fillTeam(lg) {
  for (const s of [...S.spiders].sort((a, b) => b.level - a.level)) if (lg.team.length < TEAM_MAX && !lg.team.includes(s.id)) lg.team.push(s.id);
}
const avgLevel = (list) => Math.max(1, Math.round(list.reduce((a, s) => a + s.level, 0) / Math.max(1, list.length)));
const totalStars = () => TOPICS.reduce((a, t) => a + starsFor(S.topics[t.id]), 0);
const owns = (id) => S.spiders.some((s) => s.speciesId === id);
// Spiders unlock by effort only: on the map you find them in their home region; in the classic game
// they unlock after enough right answers (flies caught), at any level.
const isUnlocked = (sp) => sp.starter || S.settings.unlockAll || (mapOn() ? K().found.includes(sp.id) : S.totalCorrect >= sp.flies);
const lockText = (sp) => (mapOn() ? `Found in the ${REGION_OF[sp.id].name}` : `Catch 🪰 ${sp.flies} flies`);

// ---------- shell ----------

function topBar(title = '', back = null) {
  return `<header class="topbar">
    ${back ? `<button class="icon-btn" data-go="${back}" aria-label="Back">⬅️</button>` : '<span class="logo">🕷️ Spider Math</span>'}
    <span class="tb-title">${title}</span>
    <span class="silk" id="silk" title="Silk">🕸️ <b>${S.silk}</b></span>
    <button class="icon-btn" id="tgl-sound" aria-label="Sound">${S.settings.sound ? '🔔' : '🔕'}</button>
    ${canSpeak() ? `<button class="icon-btn ${S.settings.narration ? 'on' : ''}" id="tgl-voice" aria-label="Read aloud">🗣️</button>` : ''}
  </header>`;
}

function bindTopBar() {
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => { sfx('tap'); go(b.dataset.go, b.dataset.arg); }));
  const ts = $('#tgl-sound');
  ts && ts.addEventListener('click', () => { S.settings.sound = !S.settings.sound; configure(S.settings); persist(); ts.textContent = S.settings.sound ? '🔔' : '🔕'; sfx('tap'); });
  const tv = $('#tgl-voice');
  tv && tv.addEventListener('click', () => {
    S.settings.narration = !S.settings.narration; configure(S.settings); persist();
    tv.classList.toggle('on', S.settings.narration);
    toast(S.settings.narration ? 'Read aloud is ON' : 'Read aloud is OFF');
    if (S.settings.narration) speak('I will read questions out loud.');
  });
}

function bumpSilk(delta) {
  S.silk += delta;
  const el = $('#silk');
  if (el) { el.innerHTML = `🕸️ <b>${S.silk}</b>`; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
}

function toast(msg, ms = 2200) {
  document.querySelectorAll('.toast').forEach((x) => x.remove());
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
}

function modal(html, { onClose, cls = '' } = {}) {
  const m = document.createElement('div');
  m.className = 'modal-bg';
  m.innerHTML = `<div class="modal ${cls}">${html}</div>`;
  document.body.appendChild(m);
  const close = () => { m.remove(); onClose && onClose(); };
  m.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { sfx('tap'); close(); }));
  return { el: m, close };
}

function confetti() {
  // A soft shower of golden light motes and silk glints: celebratory without party-paper confetti.
  const box = document.createElement('div');
  box.className = 'confetti';
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i');
    s.style.left = 5 + Math.random() * 90 + '%';
    s.style.top = 30 + Math.random() * 60 + '%';
    s.style.animationDelay = Math.random() * 0.7 + 's';
    s.style.setProperty('--d', (Math.random() * 60 + 40).toFixed(0) + 'px');
    const z = 4 + Math.random() * 6;
    s.style.width = s.style.height = z.toFixed(1) + 'px';
    if (i % 3 === 0) s.className = 'glint';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2600);
}

function hpBar(cur, max, cls = '') {
  const pct = Math.round((cur / max) * 100);
  const col = pct > 50 ? 'ok' : pct > 20 ? 'mid' : 'low';
  return `<div class="hpbar ${cls}"><span>HP</span><div class="meter hp ${col}"><i style="width:${pct}%"></i></div><small>${cur}/${max}</small></div>`;
}

function xpBar(s) {
  const need = xpForLevel(s.level);
  const pct = s.level >= MAX_LEVEL ? 100 : Math.round((s.xp / need) * 100);
  return `<div class="xpbar"><span>Lv ${s.level}</span><div class="meter xp"><i style="width:${pct}%"></i></div><small>${s.level >= MAX_LEVEL ? 'MAX' : `${s.xp}/${need} XP`}</small></div>`;
}

function statBars(s) {
  const st = statsAt(s, s.level);
  return `<div class="statgrid">${STATS.map((x) => `<div class="st"><span>${x.icon} ${x.label}</span><div class="meter stat"><i style="width:${clamp(Math.round((st[x.id] / 160) * 100), 3, 100)}%"></i></div><b>${st[x.id]}</b></div>`).join('')}</div>`;
}

function celebrateLevels(s, levels, then) {
  if (!levels.length) return then && then();
  const lvl = levels[levels.length - 1];
  const newMoves = movesFor(s).filter((m) => levels.includes(m.lvl));
  sfx('levelup'); confetti();
  modal(`<div class="levelup">
      <h2>Level up!</h2>
      <div class="stage">${spiderSVG(SPIDER_BY_ID[s.speciesId].look, { size: 190, anim: 'bounce' })}</div>
      <p class="big-text">${esc(displayName(s))} is now <b>level ${lvl}</b>${lvl >= MAX_LEVEL ? ' (max!)' : ''}!</p>
      <p>All stats went up. 💪</p>
      ${newMoves.map((m) => `<p class="newmove">New move: ${m.icon} <b>${esc(m.name)}</b><br><small>${esc(m.desc)}</small></p>`).join('')}
      <button class="btn big green" data-close>Awesome!</button>
    </div>`, { onClose: then });
}

// ---------- router ----------

let cleanup = null;
function go(screen, arg) {
  stopSpeaking();
  if (cleanup) { cleanup(); cleanup = null; }
  document.querySelectorAll('.modal-bg').forEach((m) => m.remove());
  window.scrollTo(0, 0);
  const screens = { welcome, home, topics, practice, den, hunt: battleSelect, battle, bonus, parent, review, map: kingdomMap, league: kingdomMap, stopBattle };
  (screens[screen] || home)(arg);
  if (!nudged && Date.now() - sessionStart > SESSION_NUDGE_MIN * 60000) {
    nudged = true;
    setTimeout(() => toast(`You've played ${SESSION_NUDGE_MIN} minutes. Great work! Maybe time for a stretch? 🕷️`, 4000), 600);
  }
}

// ---------- welcome / starter ----------

// Loads a progress file made with "Back up progress" (also used when moving to a new web address).
function restoreBackup() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
  inp.addEventListener('change', async () => {
    try {
      const data = JSON.parse(await inp.files[0].text());
      if (!data || !Array.isArray(data.spiders)) throw new Error('not a Spider Math backup');
      save(data); S = load(); configure(S.settings); setPlayerName(S.player); toast('Progress restored'); go(S.spiders.length ? 'home' : 'welcome');
    } catch (e) { toast('That file is not a Spider Math backup'); }
  });
  inp.click();
}

function welcome() {
  let choice = null;
  const starters = SPIDERS.filter((s) => s.starter);
  app.innerHTML = `<main class="screen welcome">
    <h1 class="title">🕷️ Spider Math</h1>
    <p class="lead">Answer math questions to grow your spider, collect stronger real spiders, and battle their natural enemies!</p>
    <label class="field">What's your name?<input id="pname" maxlength="16" placeholder="Your name" value="${esc(S.player || '')}" autocomplete="off"></label>
    <h2>Choose your first spider</h2>
    <div class="starter">
      ${starters.map((sp) => `<button class="starter-card" data-id="${sp.id}">
        ${spiderSVG(sp.look, { size: 130 })}
        <b>${sp.name}</b>${stylePill(sp.style)}<span class="sub">${sp.fact.split('.')[0]}.</span></button>`).join('')}
    </div>
    <button class="btn big green" id="start" disabled>Let's go!</button>
    <p class="center"><button class="btn small ghost" id="w-restore">📂 Have a backup file? Restore it</button></p>
  </main>`;
  $('#w-restore').addEventListener('click', restoreBackup);
  $$('.starter-card').forEach((b) => b.addEventListener('click', () => {
    choice = b.dataset.id;
    $$('.starter-card').forEach((x) => x.classList.toggle('sel', x === b));
    $('#start').disabled = !$('#pname').value.trim();
    sfx('hiss');
  }));
  $('#pname').addEventListener('input', () => { $('#start').disabled = !choice || !$('#pname').value.trim(); });
  $('#start').addEventListener('click', () => {
    S.player = $('#pname').value.trim();
    setPlayerName(S.player);
    const s = makeSpider(choice);
    S.spiders = [s]; S.activeId = s.id; S.silk = 10;
    persist();
    sfx('correct');
    go('home');
    toast(`Welcome, ${esc(S.player)}! Your ${SPIDER_BY_ID[choice].name} is ready. 🕷️`);
  });
}

// ---------- home ----------

function home() {
  if (!S.spiders.length) return go('welcome');
  if (mapOn()) checkTrail();
  const s = active();
  const sp = SPIDER_BY_ID[s.speciesId];
  const m = maxHP(s);
  const canBattle = (mapOn() || S.tickets > 0) && !s.resting && s.hp > 0;
  app.innerHTML = `${topBar(`Hi, ${esc(S.player)}!`)}
  <main class="screen home">
    <section class="card spider-card">
      <div class="sc-head">
        <div><h2>${esc(displayName(s))}</h2><span class="sub"><i>${sp.sci}</i> · Rank ${sp.rank} of ${SPIDERS.length}</span> ${stylePill(sp.style)}</div>
        <button class="btn small ghost" id="info">ℹ️ Facts</button>
      </div>
      <div class="stage leafy ${s.resting ? 'resting' : ''}" id="stage">${spiderSVG(sp.look, { size: mapOn() ? 170 : 230, anim: s.resting ? '' : 'idle' })}${s.resting ? '<div class="zzz">💤</div>' : ''}</div>
      ${s.resting ? `<p class="rest-note">💤 Resting. Answer <b>${answersToWake(s)}</b> more question${answersToWake(s) === 1 ? '' : 's'} right to heal it.</p>` : ''}
      ${hpBar(s.hp, m)}
      ${xpBar(s)}
      ${statBars(s)}
    </section>
    ${mapOn() ? kingdomCard() : ''}
    <section class="actions">
      <button class="big-action green photo" style="background-image:url(img/regions/backyard.webp)" data-go="topics"><span>🪰</span>Hunt for Flies<small>Answer math, earn 🕸️ silk and XP</small></button>
      ${mapOn()
        ? `<button class="big-action red photo ${canBattle ? '' : 'dim'}" style="background-image:url(img/photos/spiderWasp.webp)" id="battle-btn"><span>🏋️</span>Train<small>1 spider vs 1 predator · free · earns XP</small></button>`
        : `<button class="big-action red photo ${canBattle ? '' : 'dim'}" style="background-image:url(img/photos/spiderWasp.webp)" id="battle-btn"><span>⚔️</span>Battle<small>${S.tickets} battle${S.tickets === 1 ? '' : 's'} ready · ${S.ticketProgress}/${TICKET_EVERY} to next</small></button>`}
      <button class="big-action brown photo" style="background-image:url(img/photos/goliath.webp)" data-go="den"><span>🕸️</span>Spider Den<small>${S.spiders.length} of ${SPIDERS.length} spiders</small></button>
      <button class="big-action blue photo" style="background-image:url(img/regions/forest.webp)" data-go="bonus"><span>⏱️</span>Bonus Round<small>60 seconds. Best: ${S.bonusBest}</small></button>
    </section>
    <button class="parent-link" id="parent">👪 Grown-ups (press and hold)</button>
  </main>`;
  bindTopBar();
  $('#stage').addEventListener('click', () => { const svg = $('#stage svg'); svg.classList.remove('hop'); void svg.offsetWidth; svg.classList.add('hop'); sfx('hiss'); });
  $('#info').addEventListener('click', () => factCard(sp));
  $('#battle-btn').addEventListener('click', () => {
    if (s.resting || s.hp <= 0) return toast(`${esc(displayName(s))} is resting. Answer questions to heal it! 🩹`);
    if (!mapOn() && S.tickets <= 0) return toast(`Answer ${TICKET_EVERY - S.ticketProgress} more question${TICKET_EVERY - S.ticketProgress === 1 ? '' : 's'} right to earn a battle!`);
    sfx('tap'); go('hunt');
  });
  holdToOpen($('#parent'), openGrownups);
  const kc = $('#map-card'); kc && kc.addEventListener('click', () => { sfx('tap'); go('map'); });
}

function stopLabel(st) {
  if (st.kind === 'hunt') return `Fly hunt (${Math.min(st.flies, huntProgress(K(), S.totalCorrect))}/${st.flies} 🪰)`;
  if (st.kind === 'treasure') return 'Treasure';
  return `${st.boss ? 'Boss' : 'Battle'}: ${st.title}`;
}

function kingdomCard() {
  const k = K(); const team = teamSpiders(); const st = stopAt(k.done); const r = st.region;
  return `<button class="card kingdom-card" id="map-card" style="--c:${r.color}">
    <div class="lc-head"><b>🗺️ Spider Kingdom</b><span>${k.round > 1 ? `Round ${k.round} · ` : ''}${r.icon} ${r.name} · stop ${st.j + 1} of ${STOPS_PER_REGION}</span></div>
    <div class="region-dots">${REGIONS.map((x, i) => `<span class="rdot ${i < st.ri ? 'won' : i === st.ri ? 'next' : ''}" title="${x.name}">${x.icon}</span>`).join('<i></i>')}</div>
    <div class="lc-foot"><div class="lc-team">${team.map((t) => `<span class="lc-sp ${t.resting ? 'resting' : ''}">${spiderSVG(SPIDER_BY_ID[t.speciesId].look, { size: 44 })}</span>`).join('')}</div>
    <span class="lc-next">Next: <b>${st.icon} ${esc(stopLabel(st))}</b> ▶</span></div>
  </button>`;
}

function holdToOpen(el, fn) {
  let t = null;
  const start = (e) => { e.preventDefault(); el.classList.add('holding'); t = setTimeout(() => { el.classList.remove('holding'); fn(); }, 3000); };
  const stop = () => { clearTimeout(t); el.classList.remove('holding'); };
  el.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, stop));
  el.addEventListener('click', () => toast('Press and hold for 3 seconds'));
}

// ---------- grown-ups password ----------
// The password is chosen on this device the first time Grown-ups is opened. Only a salted hash is kept
// (in its own storage slot, so backups and "Reset everything" never include or remove it).
const LOCK_KEY = 'spiderMath.grownups.v1';
const getLock = () => { try { return JSON.parse(localStorage.getItem(LOCK_KEY)) || null; } catch (e) { return null; } };
const setLock = (v) => { try { v ? localStorage.setItem(LOCK_KEY, JSON.stringify(v)) : localStorage.removeItem(LOCK_KEY); } catch (e) { /* ignore */ } };

async function hashPw(pw, salt) {
  const text = `${salt}:${pw}`;
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 150000, hash: 'SHA-256' }, key, 256);
    return 'p2:' + [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    // Older browsers without crypto.subtle: a simple scrambled hash (still never stores the password itself).
    let h = 2166136261;
    for (let r = 0; r < 5000; r++) for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i) + r; h = Math.imul(h, 16777619) >>> 0; }
    return 'f1:' + h.toString(16);
  }
}

function pwModal(html, onOk) {
  const m = modal(`${html}<div class="row-btns"><button class="btn big green" id="pw-ok">OK</button><button class="btn big ghost" data-close>Cancel</button></div>`, { cls: 'pw-modal' });
  const ok = m.el.querySelector('#pw-ok');
  const run = () => onOk(m);
  ok.addEventListener('click', run);
  m.el.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); }));
  const first = m.el.querySelector('input'); if (first) setTimeout(() => first.focus(), 50);
  return m;
}

function setPassword(then) {
  pwModal(`<h2>🔒 Set a grown-up password</h2>
    <p class="sub">You'll need it every time you open Grown-ups. Pick something your player won't guess (at least 4 characters).</p>
    <label class="field">Password<input id="pw1" type="password" autocomplete="new-password"></label>
    <label class="field">Type it again<input id="pw2" type="password" autocomplete="new-password"></label>`, async (m) => {
    const a = m.el.querySelector('#pw1').value, b = m.el.querySelector('#pw2').value;
    if (a.length < 4) return toast('Use at least 4 characters');
    if (a !== b) return toast("The two passwords don't match");
    const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
    setLock({ salt, hash: await hashPw(a, salt) });
    m.close(); toast('Password saved'); then && then();
  });
}

function forgotPassword() {
  // A sum too big for a young player to do in their head (no easy round numbers).
  const r = (lo, hi) => { let n; do { n = lo + Math.floor(Math.random() * (hi - lo + 1)); } while (n % 10 === 0 || n % 10 === 1); return n; };
  const a = r(234, 987), b = r(23, 98);
  pwModal(`<h2>Forgot the password?</h2>
    <p class="sub">Grown-ups only: solve this to set a new password. Your progress stays safe.</p>
    <p class="pw-q"><b>${a} × ${b} = ?</b></p>
    <label class="field">Answer<input id="pw-ans" inputmode="numeric" autocomplete="off"></label>`, (m) => {
    if (Number(m.el.querySelector('#pw-ans').value.replace(/[^0-9]/g, '')) !== a * b) { m.close(); return toast('Not quite. Try again later.'); }
    setLock(null); m.close(); setPassword(() => go('parent'));
  });
}

function openGrownups() {
  const lock = getLock();
  if (!lock) return setPassword(() => go('parent'));
  let busy = false;
  const m = pwModal(`<h2>🔒 Grown-ups only</h2>
    <label class="field">Password<input id="pw" type="password" autocomplete="current-password"></label>
    <button class="link-btn pw-forgot" id="pw-forgot">Forgot password?</button>`, async (mm) => {
    if (busy) return; busy = true;
    const ok = (await hashPw(mm.el.querySelector('#pw').value, lock.salt)) === lock.hash;
    busy = false;
    if (ok) { mm.close(); go('parent'); } else { toast('Wrong password'); mm.el.querySelector('#pw').value = ''; }
  });
  m.el.querySelector('#pw-forgot').addEventListener('click', () => { m.close(); forgotPassword(); });
}

function showCredits() {
  const names = { ...Object.fromEntries(SPIDERS.map((x) => [x.id, x.name])), ...Object.fromEntries(Object.entries(PREDATORS).map(([k, v]) => [k, v.name])) };
  modal(`<h2>📷 Photo credits</h2><p class="sub">Real photos from Wikimedia Commons, shared under free licenses. Thank you, photographers!</p>
    <ul class="credits-list">${CREDITED.map((id) => `<li><b>${names[id] || id}</b>: ${photoCredit(id, false)}</li>`).join('')}</ul>
    <button class="btn big green" data-close>Close</button>`, { cls: 'tall' });
}

function factCard(sp, owned = true) {
  const st = SPIDER_BY_ID[sp.id].base;
  modal(`<div class="factcard">
    <div class="stage leafy">${spiderSVG(sp.look, { size: 200 })}</div>
    ${owned && CREDITED.includes(sp.id) ? `<p class="photo-credit">${photoCredit(sp.id)}</p>` : ''}
    <h2>${sp.name}</h2>
    <p class="sub"><i>${sp.sci}</i> · Rank ${sp.rank} of ${SPIDERS.length} · Power ${power(st)}</p>
    <p>${stylePill(sp.style)} <span class="sub">${STYLES[sp.style].why}</span></p>
    <dl>
      <dt>📏 Size</dt><dd>${sp.size}</dd>
      <dt>🌎 Lives</dt><dd>${sp.home}</dd>
      <dt>🍽️ Eats</dt><dd>${sp.eats}</dd>
      <dt>⚠️ To people</dt><dd class="danger d${sp.danger}">${DANGER_LABEL[sp.danger]}</dd>
      <dt>💡 Cool fact</dt><dd>${sp.fact}</dd>
      <dt>🦅 Enemies</dt><dd>${sp.predators.map((p) => PREDATORS[p].name).join(', ')}</dd>
    </dl>
    <button class="btn big green" data-close>Close</button>
  </div>`, { cls: 'tall' });
}

// ---------- topic picker ----------

function topics() {
  app.innerHTML = `${topBar('Hunt for Flies', 'home')}
  <main class="screen topics">
    <button class="topic-card mix" data-topic="mix"><span class="ti">🎲</span><b>Mixed Hunt</b><small>A little of everything</small></button>
    <div class="topic-grid">
      ${TOPICS.map((t) => {
        const st = S.topics[t.id];
        const stars = starsFor(st);
        return `<button class="topic-card" data-topic="${t.id}"><span class="ti">${t.icon}</span><b>${t.name}</b>
          <small>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · ${TIER_NAMES[st ? st.tier : (S.settings.startTier || 1)]}</small></button>`;
      }).join('')}
    </div>
    <p class="hint-text">🪰 Every right answer counts${mapOn() ? ' toward fly hunts on the map' : ' toward new spiders in the Den'}, at any level. Stars show how far you've come in each topic.</p>
  </main>`;
  bindTopBar();
  $$('[data-topic]').forEach((b) => b.addEventListener('click', () => {
    sfx('tap');
    const id = b.dataset.topic;
    if (id !== 'mix' && !(S.topics[id] && S.topics[id].attempts)) return showTip(id);
    go('practice', id);
  }));
}

function showTip(id) {
  const T = TOPIC_BY_ID[id];
  const m = modal(`<div class="tipcard"><h2>${T.icon} ${T.name}</h2><p>${T.tip}</p>
    ${canSpeak() ? '<button class="btn small ghost" id="say-tip">🔊 Read to me</button>' : ''}
    <button class="btn big green" id="tip-go">Start hunting!</button></div>`);
  const st = m.el.querySelector('#say-tip');
  st && st.addEventListener('click', () => speak(T.tip, true));
  m.el.querySelector('#tip-go').addEventListener('click', () => { m.close(); go('practice', id); });
}

// ---------- practice ----------

let R = null; // current round
window.__sm = { get q() { return R && R.q; }, get S() { return S; }, get battle() { return B; } };

function pickMixTopic() {
  const weights = TOPICS.map((t) => 4 - starsFor(S.topics[t.id]));
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < TOPICS.length; i++) { r -= weights[i]; if (r <= 0) return TOPICS[i].id; }
  return TOPICS[0].id;
}

function practice(topicId) {
  const s = active();
  R = { topicId, i: 0, correct: 0, silk: 0, xp: 0, healed: 0, levels: [], tickets: 0, starsBefore: totalStars(), fliesBefore: S.totalCorrect, tierMoves: [], flagged: 0, q: null, tries: 0 };
  nextQuestion();
}

function nextQuestion() {
  if (R.i >= ROUND_LEN) return results();
  const tid = R.topicId === 'mix' ? pickMixTopic() : R.topicId;
  const stat = topicStat(S, tid);
  R.q = makeQuestion(tid, nextTier(stat));
  R.tries = 0;
  renderQuestion();
}

function renderQuestion() {
  const q = R.q, s = active(), sp = SPIDER_BY_ID[s.speciesId], T = TOPIC_BY_ID[q.topic];
  app.innerHTML = `${topBar(`${T.icon} ${T.name}`, 'topics')}
  <main class="screen practice">
    <div class="pr-head">
      <div class="mini">${spiderSVG(sp.look, { size: 64, anim: 'idle', cls: 'mini-sp' })}</div>
      <div class="pr-meters">${hpBar(s.hp, maxHP(s), 'small')}${xpBar(s)}</div>
    </div>
    <div class="dots">${Array.from({ length: ROUND_LEN }, (_, k) => `<i class="${k < R.i ? 'done' : k === R.i ? 'now' : ''}"></i>`).join('')}</div>
    <section class="card qcard">
      <div class="q-top"><span class="tier t${q.tier}">${TIER_NAMES[q.tier]}</span>
        ${canStack(q.prompt) ? `<div class="lay-tgl" role="group" aria-label="How to show the problem"><button data-lay="stacked">Stacked</button><button data-lay="inline">In a row</button></div>` : ''}
        <span class="q-right"><button class="icon-btn sk-tgl" id="sk-tgl" aria-label="Sketch pad">${SK_ICONS.pencil}</button>${canSpeak() ? '<button class="icon-btn" id="say" aria-label="Read question">🔊</button>' : ''}</span></div>
      <div class="prompt">${q.prompt}</div>
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      <div class="answer-area" id="answer"></div>
      <div class="sketch-area" id="sketch" hidden></div>
      <button class="btn ghost idk" id="idk">❓ I don't know</button>
      <div class="feedback" id="fb"></div>
    </section>
  </main>`;
  bindTopBar();
  const say = $('#say');
  say && say.addEventListener('click', () => speak(q.say || q.prompt, true));
  if (S.settings.narration) speak(q.say || q.prompt);
  mountAnswer(q, $('#answer'), submit);
  $('#idk').addEventListener('click', dontKnow);
  bindProblemTools($('.qcard'));
}

// Stacked / in-a-row switch and the sketch pad, shared by practice questions.
function bindProblemTools(card) {
  const paint = () => {
    applyLayout(card, S.settings.stacked !== false);
    $$('.lay-tgl button', card).forEach((b) => b.classList.toggle('on', (b.dataset.lay === 'stacked') === (S.settings.stacked !== false)));
  };
  paint();
  $$('.lay-tgl button', card).forEach((b) => b.addEventListener('click', () => {
    S.settings.stacked = b.dataset.lay === 'stacked'; persist(); sfx('tap'); paint();
  }));
  resetSketch();
  const tgl = $('#sk-tgl', card), pad = $('#sketch', card), ans = $('#answer', card);
  const show = (open) => {
    pad.hidden = !open; ans.hidden = open;
    tgl.classList.toggle('on', open);
    tgl.classList.toggle('has', !open && hasSketch());
    if (open) mountSketch(pad, { onClose: () => show(false) });
  };
  tgl.addEventListener('click', () => { sfx('tap'); show(pad.hidden); });
}

function mountAnswer(q, box, onSubmit) {
  if (q.type === 'mc') {
    box.innerHTML = `<div class="choices ${q.choices.length > 2 ? '' : 'two'}">${q.choices.map((c, k) => `<button class="choice" data-k="${esc(c.key)}" data-i="${k}">${c.html}</button>`).join('')}</div>`;
    $$('.choice', box).forEach((b) => b.addEventListener('click', () => onSubmit(b.dataset.k, b)));
    return;
  }
  if (q.type === 'number') return mountPad(q, box, onSubmit);
  if (q.type === 'numline') return mountNumline(q, box, onSubmit);
  if (q.type === 'blocks') return mountBlocks(q, box, onSubmit);
  if (q.type === 'coins') return mountCoins(q, box, onSubmit);
}

// One keyboard handler for whichever number pad is on screen (handy on a computer).
let padKey = null;
document.addEventListener('keydown', (e) => { if (padKey && document.querySelector('.keypad')) padKey(e); });

function mountPad(q, box, onSubmit, { quick = false } = {}) {
  let v = '';
  const pre = q.unit === '$' ? '$' : '';
  const post = q.unit && q.unit !== '$' ? ` ${q.unit}` : '';
  box.innerHTML = `<div class="display" id="disp"><span class="pre">${pre}</span><b id="dv">&nbsp;</b><span class="post">${post}</span></div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<button data-k="${k}">${k}</button>`).join('')}
      <button data-k="${q.decimal ? '.' : 'back'}" class="${q.decimal ? '' : 'alt'}">${q.decimal ? '.' : '⌫'}</button><button data-k="0">0</button>
      ${q.decimal ? '<button data-k="back" class="alt">⌫</button>' : '<button data-k="ok" class="go">✔</button>'}
    </div>${q.decimal ? '<button class="btn big green check" data-k="ok">Check ✔</button>' : ''}`;
  const show = () => { $('#dv', box).innerHTML = v ? esc(v) : '&nbsp;'; };
  const press = (k) => {
    if (k === 'back') v = v.slice(0, -1);
    else if (k === 'ok') { if (v && v !== '.') onSubmit(Number(v)); return; }
    else if (k === '.') { if (!v.includes('.')) v = (v || '0') + '.'; }
    else if (v.length < 7) {
      if (v.includes('.') && v.split('.')[1].length >= 2) return;
      v = v === '0' ? k : v + k;
    }
    sfx('tap'); show();
    if (quick && q.answer !== undefined && Number(v) === q.answer) onSubmit(Number(v));
  };
  $$('[data-k]', box).forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
  padKey = (e) => {
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
    else if (e.key === 'Enter') press('ok');
    else if (e.key === '.' && q.decimal) press('.');
  };
  box.clear = () => { v = ''; show(); };
}

function mountNumline(q, box, onSubmit) {
  const N = Math.round((q.max - q.min) / q.step);
  const W = 320, pad = 18, y = 46;
  const x = (i) => pad + (i / N) * (W - pad * 2);
  let sel = null;
  const label = (i) => {
    if (q.fracLabels) return i === 0 ? '0' : i === N ? '1' : '';
    const v = q.min + i * q.step;
    return v % (q.labelEvery || 1) === 0 ? String(v) : '';
  };
  let ticks = '';
  for (let i = 0; i <= N; i++) {
    const major = label(i) !== '';
    ticks += `<line x1="${x(i)}" y1="${y - (major ? 10 : 6)}" x2="${x(i)}" y2="${y + (major ? 10 : 6)}" stroke="#4a3520" stroke-width="${major ? 2 : 1.3}"/>`;
    if (label(i)) ticks += `<text x="${x(i)}" y="${y + 26}" font-size="13" text-anchor="middle" font-weight="700" fill="#3a2a18">${label(i)}</text>`;
  }
  box.innerHTML = `<svg class="numline" viewBox="0 0 ${W} 84" width="100%">
      <rect x="0" y="0" width="${W}" height="84" fill="transparent"/>
      <line x1="${pad - 8}" y1="${y}" x2="${W - pad + 8}" y2="${y}" stroke="#4a3520" stroke-width="3" stroke-linecap="round"/>
      ${ticks}
      <g id="marker" style="display:none"><circle r="9" fill="#e64a19" stroke="#fff" stroke-width="2.5"/><text y="-15" font-size="13" text-anchor="middle">🕷️</text></g>
    </svg>
    <p class="hint-text small">Tap or drag on the line.</p>
    <button class="btn big green check" id="nl-ok" disabled>Check ✔</button>`;
  const svg = $('svg', box), mk = $('#marker', box);
  const place = (clientX) => {
    const r = svg.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    const i = clamp(Math.round(((px - pad) / (W - pad * 2)) * N), 0, N);
    if (i !== sel) sfx('tick');
    sel = i;
    mk.style.display = '';
    mk.setAttribute('transform', `translate(${x(i)} ${y})`);
    $('#nl-ok', box).disabled = false;
  };
  // Works with fingers on every phone browser: place the marker first, then try to keep the drag.
  // (Some browsers throw on pointer capture for SVG, and older iPhones/iPads have no pointer events.)
  let dragging = false;
  const pointX = (e) => (e.touches && e.touches[0] ? e.touches[0].clientX : e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : e.clientX);
  const start = (e) => {
    dragging = true;
    place(pointX(e));
    if (e.pointerId !== undefined) { try { svg.setPointerCapture(e.pointerId); } catch { /* fine without it */ } }
    if (e.cancelable && e.type === 'touchstart') e.preventDefault();
  };
  const move = (e) => { if (!dragging) return; place(pointX(e)); if (e.cancelable && e.type === 'touchmove') e.preventDefault(); };
  const stop = () => { dragging = false; };
  if (window.PointerEvent) {
    svg.addEventListener('pointerdown', start);
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', stop);
    svg.addEventListener('pointercancel', stop);
  } else {
    svg.addEventListener('touchstart', start, { passive: false });
    svg.addEventListener('touchmove', move, { passive: false });
    svg.addEventListener('touchend', stop);
    svg.addEventListener('mousedown', start);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', stop);
  }
  svg.addEventListener('click', (e) => place(e.clientX)); // a plain tap always lands, even if the events above were eaten
  $('#nl-ok', box).addEventListener('click', () => sel !== null && onSubmit(q.min + sel * q.step));
}

function mountBlocks(q, box, onSubmit) {
  const c = { h: 0, t: 0, o: 0 };
  const showH = q.answer >= 100;
  const render = () => {
    const n = c.h * 100 + c.t * 10 + c.o;
    $('#bl-vis', box).innerHTML = n ? blocksSVG(n) : '<span class="hint-text">Tap + to add blocks</span>';
    $$('[data-cnt]', box).forEach((el) => { el.textContent = c[el.dataset.cnt]; });
  };
  box.innerHTML = `<div class="bl-vis" id="bl-vis"></div>
    <div class="bl-ctrls">
      ${showH ? '<div class="bl h"><b>Hundreds</b><div><button data-b="h-">−</button><span data-cnt="h">0</span><button data-b="h+">+</button></div></div>' : ''}
      <div class="bl t"><b>Tens</b><div><button data-b="t-">−</button><span data-cnt="t">0</span><button data-b="t+">+</button></div></div>
      <div class="bl o"><b>Ones</b><div><button data-b="o-">−</button><span data-cnt="o">0</span><button data-b="o+">+</button></div></div>
    </div>
    <button class="btn big green check" id="bl-ok">Check ✔</button>`;
  $$('[data-b]', box).forEach((b) => b.addEventListener('click', () => {
    const [k, op] = [b.dataset.b[0], b.dataset.b[1]];
    c[k] = clamp(c[k] + (op === '+' ? 1 : -1), 0, 9);
    sfx('tap'); render();
  }));
  $('#bl-ok', box).addEventListener('click', () => onSubmit(c.h * 100 + c.t * 10 + c.o));
  render();
}

function mountCoins(q, box, onSubmit) {
  const tray = [];
  const kinds = q.allowDollar ? [100, 25, 10, 5, 1] : [25, 10, 5, 1];
  const render = () => {
    $('#tray', box).innerHTML = tray.length ? tray.map((v, i) => `<button class="tcoin" data-i="${i}" aria-label="remove">${coinSVG(v, 40)}</button>`).join('') : '<span class="hint-text">Your coins go here. Tap a coin here to take it back.</span>';
    $$('.tcoin', box).forEach((b) => b.addEventListener('click', () => { tray.splice(Number(b.dataset.i), 1); sfx('tap'); render(); }));
  };
  box.innerHTML = `<div class="tray" id="tray"></div>
    <div class="coin-bank">${kinds.map((v) => `<button class="bank" data-v="${v}">${coinSVG(v, 52)}<small>${COINS[v].name}</small></button>`).join('')}</div>
    <button class="btn big green check" id="co-ok">Check ✔</button>`;
  $$('.bank', box).forEach((b) => b.addEventListener('click', () => { if (tray.length < 20) { tray.push(Number(b.dataset.v)); tray.sort((a, c) => c - a); sfx('coin'); render(); } }));
  $('#co-ok', box).addEventListener('click', () => onSubmit(tray.reduce((a, b) => a + b, 0)));
  render();
}

function submit(value, btn) {
  const q = R.q;
  if (R.locked) return;
  const res = checkAnswer(q, value);
  if (res.incomplete) return;
  const fb = $('#fb');
  const stat = topicStat(S, q.topic);
  if (res.ok) {
    R.locked = true;
    $('#idk').hidden = true;
    if (btn) btn.classList.add('right');
    const firstTry = R.tries === 0;
    const moved = record(stat, firstTry, null);
    if (moved) R.tierMoves.push({ topic: q.topic, moved, tier: stat.tier });
    reward(firstTry, q.tier);
    sfx('correct');
    const s = active();
    fb.innerHTML = `<div class="ok-msg">${pick(['Great job!', 'Correct!', 'You got it!', 'Super!', 'Nailed it!'])} 🎉
      <div class="gains">+${R.lastSilk} 🕸️ · +${R.lastXP} XP${mapOn() && teamSpiders().length > 1 ? ' (whole team)' : ''}${R.lastHeal ? ` · ❤️ +${R.lastHeal}` : ''}${R.lastTicket ? ' · ⚔️ Battle earned!' : ''}</div></div>
      <button class="btn big green" id="next">Next ➜</button>`;
    const mini = $('.mini-sp'); mini && mini.classList.add('hop');
    $('.pr-meters').innerHTML = hpBar(s.hp, maxHP(s), 'small') + xpBar(s);
    $('#next').addEventListener('click', () => { R.locked = false; R.i += 1; nextQuestion(); });
    if (R.lastLevels.length) celebrateLevels(s, R.lastLevels);
    return;
  }
  R.tries += 1;
  sfx('wrong');
  if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
  const choicesLeft = q.type === 'mc' ? $$('.choice').filter((c) => !c.disabled).length : 9;
  if (R.tries === 1 && choicesLeft > 1) {
    fb.innerHTML = `<div class="hint-msg">Not quite. ${res.mistake ? `<br><small>Watch out: ${esc(res.mistake.toLowerCase())}.</small>` : ''}<br>💡 ${q.hint}</div>`;
    if (res.mistake) stat.mistakes[res.mistake] = (stat.mistakes[res.mistake] || 0) + 1;
    const ans = $('#answer'); ans.clear && ans.clear();
    persist();
    return;
  }
  // second miss: show worked steps
  R.locked = true;
  const moved = record(stat, false, res.mistake);
  if (moved) R.tierMoves.push({ topic: q.topic, moved, tier: stat.tier });
  persist();
  S.streak = 0;
  S.totalAnswered += 1;
  showSteps(q, "Let's work it out together:");
}

// "I don't know": no silk, XP or healing. The question is saved for a grown-up and the worked steps are shown.
// It counts as a miss for the topic level (so questions get easier if needed) but doesn't end a streak.
function dontKnow() {
  if (R.locked) return;
  R.locked = true;
  const q = R.q, stat = topicStat(S, q.topic);
  const moved = record(stat, false, null, true);
  if (moved) R.tierMoves.push({ topic: q.topic, moved, tier: stat.tier });
  S.totalAnswered += 1;
  R.flagged += 1;
  flagQuestion(S, q, answerHtml(q));
  persist();
  sfx('tap');
  if (q.type !== 'mc') $('#answer').hidden = true;
  showSteps(q, "That's okay! Here's how it works:", '<p class="sub">Saved to go over with a grown-up.</p>');
}

function showSteps(q, title, note = '') {
  $('#idk').hidden = true;
  $$('.choice').forEach((c) => { c.disabled = true; if (q.choices && q.choices.find((x) => x.key === c.dataset.k && x.ok)) c.classList.add('right'); });
  $('#fb').innerHTML = `<div class="steps-msg"><b>${title}</b><ol>${q.steps.map((st) => `<li>${st}</li>`).join('')}</ol>
    ${q.type !== 'mc' ? `<p>The answer is <b>${answerText(q)}</b>.</p>` : ''}${note}</div>
    <button class="btn big green" id="next">Got it ➜</button>`;
  $('#next').addEventListener('click', () => { R.locked = false; R.i += 1; nextQuestion(); });
}

const answerHtml = (q) => (q.type === 'mc' ? q.choices.find((c) => c.ok).html : answerText(q));

function answerText(q) {
  if (q.type === 'numline' && q.fracLabels) return fr(Math.round(q.answer * q.d), q.d);
  if (q.decimal) return `$${q.answer.toFixed(2)}`;
  if (q.type === 'coins') return q.answer < 100 ? `${q.answer}¢` : `$${(q.answer / 100).toFixed(2)}`;
  return `${q.answer}${q.unit && q.unit !== '$' ? ` ${q.unit}` : ''}`;
}

function reward(firstTry, tier) {
  const s = active();
  S.totalAnswered += 1;
  S.totalCorrect += 1;
  S.streak = firstTry ? S.streak + 1 : 0;
  S.bestStreak = Math.max(S.bestStreak, S.streak);
  const streakBonus = Math.min(3, Math.floor(S.streak / 5));
  const silk = (firstTry ? SILK_CORRECT : 1) + streakBonus;
  const xp = firstTry ? XP_CORRECT[tier] : 4;
  bumpSilk(silk);
  const levels = giveXP(s, xp);
  const healed = heal(s, HEAL_FRAC);
  if (mapOn()) {
    // The whole League team trains and heals together.
    for (const t of teamSpiders()) {
      if (t === s) continue;
      const lv = giveXP(t, xp); heal(t, HEAL_FRAC);
      if (lv.length) (R.teamLevels ||= []).push(`${displayName(t)} reached level ${t.level}!`);
    }
  }
  let ticket = false;
  S.ticketProgress += 1;
  if (S.ticketProgress >= TICKET_EVERY) {
    S.ticketProgress = 0;
    if (S.tickets < TICKET_MAX) { S.tickets += 1; ticket = true; R.tickets += 1; }
  }
  R.correct += 1; R.silk += silk; R.xp += xp; R.healed += healed; R.levels.push(...levels);
  R.lastSilk = silk; R.lastXP = xp; R.lastHeal = healed; R.lastTicket = ticket; R.lastLevels = levels;
  persist();
}

function results() {
  const s = active();
  const starsNow = totalStars();
  S.sessions.push({ at: Date.now(), topic: R.topicId, correct: R.correct, of: ROUND_LEN });
  if (S.sessions.length > 60) S.sessions.shift();
  persist();
  const newly = mapOn() ? [] : SPIDERS.filter((sp) => !sp.starter && !owns(sp.id) && sp.flies > R.fliesBefore && sp.flies <= S.totalCorrect);
  const trail = mapOn() ? checkTrail() : null;
  const great = R.correct >= 6;
  if (great) { sfx('win'); confetti(); }
  app.innerHTML = `${topBar('Hunt complete!', 'home')}
  <main class="screen results">
    <section class="card">
      <h2>${great ? 'Amazing hunt!' : R.correct >= 4 ? 'Nice hunting!' : 'Good practice!'}</h2>
      <div class="stage leafy">${spiderSVG(SPIDER_BY_ID[s.speciesId].look, { size: 170, anim: 'bounce' })}</div>
      <p class="big-text">${R.correct} of ${ROUND_LEN} caught 🪰</p>
      <ul class="gains-list">
        <li>🕸️ +${R.silk} silk</li>
        <li>⭐ +${R.xp} XP${R.levels.length ? ` · reached level ${s.level}!` : ''}</li>
        ${(R.teamLevels || []).map((x) => `<li>🏆 ${esc(x)}</li>`).join('')}
        ${R.healed ? `<li>❤️ healed ${R.healed} HP${s.resting ? '' : ''}</li>` : ''}
        ${R.tickets ? `<li>⚔️ +${R.tickets} battle${R.tickets > 1 ? 's' : ''} earned</li>` : ''}
        ${R.flagged ? `<li>❓ ${R.flagged} saved to go over with a grown-up</li>` : ''}
        ${starsNow > R.starsBefore ? `<li>🌟 +${starsNow - R.starsBefore} topic star${starsNow - R.starsBefore > 1 ? 's' : ''}!</li>` : ''}
        ${R.tierMoves.filter((m) => m.moved > 0).map((m) => `<li>📈 ${TOPIC_BY_ID[m.topic].name} moved up to ${TIER_NAMES[m.tier]}!</li>`).join('')}
        ${newly.map((sp) => `<li class="unlock">🔓 New spider unlocked in the Den: <b>${sp.name}</b>!</li>`).join('')}
        ${trail ? `<li class="unlock">🗺️ Fly hunt done! +${trail.silk} 🕸️ silk. Next on the map: <b>${trail.next.icon} ${esc(stopLabel(trail.next))}</b></li>` : mapOn() && stopAt(K().done).kind === 'hunt' ? `<li>🗺️ Map fly hunt: ${esc(stopLabel(stopAt(K().done)))}</li>` : ''}
      </ul>
    </section>
    <div class="row-btns">
      <button class="btn big green" id="again">Hunt again</button>
      ${mapOn() ? '<button class="btn big red" data-go="map">🗺️ Map</button>' : S.tickets > 0 && !s.resting ? '<button class="btn big red" data-go="hunt">⚔️ Battle</button>' : ''}
      <button class="btn big ghost" data-go="home">Home</button>
    </div>
  </main>`;
  bindTopBar();
  $('#again').addEventListener('click', () => go('practice', R.topicId));
}

// ---------- spider den ----------

function den() {
  app.innerHTML = `${topBar('Spider Den', 'home')}
  <main class="screen den">
    <p class="hint-text">Ranked from weakest to strongest. ${mapOn() ? 'Find spiders by exploring the 🗺️ map' : `Every right answer brings you closer to the next spider (🪰 <b>${S.totalCorrect}</b> flies caught)`}, then adopt them with 🕸️ silk.</p>
    <div class="den-grid">
      ${SPIDERS.map((sp) => {
        const mine = S.spiders.find((x) => x.speciesId === sp.id);
        const unlocked = isUnlocked(sp);
        const cost = sp.starter ? 40 : sp.cost;
        const isActive = mine && mine.id === S.activeId;
        return `<div class="den-card ${mine ? 'owned' : unlocked ? 'open' : 'locked'} ${isActive ? 'active' : ''}" data-id="${sp.id}">
          <span class="rank">#${sp.rank}</span>
          ${spiderSVG(sp.look, { size: 110, silhouette: !mine && !unlocked })}
          <b>${!mine && !unlocked ? '???' : sp.name}</b>
          ${mine ? `<small>Lv ${mine.level}${mine.resting ? ' · 💤' : ''}${isActive ? ' · Active' : ''}</small>`
            : unlocked ? `<button class="btn small green adopt" data-id="${sp.id}" ${S.silk < cost ? 'disabled' : ''}>Adopt 🕸️ ${cost}</button>`
              : `<small>🔒 ${lockText(sp)}</small>`}
        </div>`;
      }).join('')}
    </div>
    ${CREDITED.length ? '<p class="center"><button class="btn small ghost" id="credits">📷 Photo credits</button></p>' : ''}
  </main>`;
  bindTopBar();
  const cr = $('#credits'); if (cr) cr.addEventListener('click', showCredits);
  $$('.den-card').forEach((c) => c.addEventListener('click', (e) => {
    if (e.target.closest('.adopt')) return;
    const sp = SPIDER_BY_ID[c.dataset.id];
    const mine = S.spiders.find((x) => x.speciesId === sp.id);
    if (mine) return spiderSheet(mine);
    if (c.classList.contains('locked')) return toast(mapOn() ? `This spider lives in the ${REGION_OF[sp.id].name}. Explore the map to find it!` : `Catch ${sp.flies - S.totalCorrect} more flies (right answers) to discover this spider.`);
    factCard(sp, false);
  }));
  $$('.adopt').forEach((b) => b.addEventListener('click', () => {
    const sp = SPIDER_BY_ID[b.dataset.id];
    const cost = sp.starter ? 40 : sp.cost;
    if (S.silk < cost) return toast(`You need ${cost - S.silk} more silk.`);
    bumpSilk(-cost);
    const s = makeSpider(sp.id);
    S.spiders.push(s);
    if (mapOn() && K().team.length < TEAM_MAX) K().team.push(s.id); // new spiders join the map team when there's room
    persist();
    sfx('levelup'); confetti();
    modal(`<div class="levelup"><h2>New spider!</h2><div class="stage leafy">${spiderSVG(sp.look, { size: 200, anim: 'bounce' })}</div>
      <p class="big-text">You adopted a <b>${sp.name}</b>!</p><p class="sub">${sp.fact}</p>
      <div class="row-btns"><button class="btn big green" id="use-new">Make it my active spider</button><button class="btn big ghost" data-close>Later</button></div></div>`, { onClose: den })
      .el.querySelector('#use-new').addEventListener('click', () => { S.activeId = s.id; persist(); go('home'); });
  }));
}

function spiderSheet(s) {
  const sp = SPIDER_BY_ID[s.speciesId];
  const m = modal(`<div class="sheet">
    <div class="stage leafy">${spiderSVG(sp.look, { size: 180, anim: 'idle' })}</div>
    <h2>${esc(displayName(s))}</h2>
    <p class="sub">${s.nickname ? `${sp.name} · ` : ''}Rank ${sp.rank} · Wins ${s.wins || 0}</p>
    ${hpBar(s.hp, maxHP(s))}${xpBar(s)}${statBars(s)}
    <h3>Moves</h3>
    <ul class="moves-list">${movesFor(s).map((mv) => `<li class="${s.level >= mv.lvl ? '' : 'locked'}">${mv.icon} <b>${esc(mv.name)}</b> ${s.level >= mv.lvl ? '' : `<small>(Lv ${mv.lvl})</small>`}<br><small>${esc(mv.desc)}</small></li>`).join('')}</ul>
    <div class="row-btns">
      ${s.id === S.activeId ? '<span class="pill">Active spider</span>' : '<button class="btn big green" id="make-active">Make active</button>'}
      <button class="btn small ghost" id="rename">✏️ Nickname</button>
      <button class="btn small ghost" id="facts">ℹ️ Facts</button>
      <button class="btn small ghost" data-close>Close</button>
    </div></div>`, { cls: 'tall' });
  const ma = m.el.querySelector('#make-active');
  ma && ma.addEventListener('click', () => { S.activeId = s.id; persist(); m.close(); go('home'); });
  m.el.querySelector('#facts').addEventListener('click', () => { m.close(); factCard(sp); });
  m.el.querySelector('#rename').addEventListener('click', () => {
    const box = m.el.querySelector('.sheet');
    box.insertAdjacentHTML('beforeend', `<div class="rename"><input id="nn" maxlength="14" placeholder="Nickname" value="${esc(s.nickname || '')}"><button class="btn small green" id="nn-ok">Save</button></div>`);
    m.el.querySelector('#nn').focus();
    m.el.querySelector('#nn-ok').addEventListener('click', () => { s.nickname = m.el.querySelector('#nn').value.trim(); persist(); m.close(); den(); });
  });
}

// ---------- battles ----------

function stylePill(style) { return `<span class="style-pill st-${style}">${STYLES[style].icon} ${STYLES[style].name}</span>`; }

function battleSelect() {
  const s = active();
  const sp = SPIDER_BY_ID[s.speciesId];
  const train = mapOn();
  app.innerHTML = `${topBar(train ? 'Train' : 'Choose a battle', 'home')}
  <main class="screen hunt">
    <p class="hint-text">${train
      ? `🏋️ Training: <b>${esc(displayName(s))}</b> takes on one real enemy of the <b>${sp.name}</b> ${stylePill(sp.style)}. It's free and earns XP. Map battles (with your team) are on the 🗺️ map.`
      : `These are real enemies of the <b>${sp.name}</b> ${stylePill(sp.style)}. Pick one to battle! (${S.tickets} battle${S.tickets === 1 ? '' : 's'} ready)`}</p>
    ${s.hp < maxHP(s) ? `<p class="hp-warn">❤️ ${esc(displayName(s))} has <b>${s.hp}/${maxHP(s)}</b> health. Answer math questions to heal up before a tough battle!</p>` : ''}
    ${triangleHTML()}
    <div class="pred-list">
      ${sp.predators.map((pid) => {
        const P = PREDATORS[pid]; const mt = battleMatch(sp.id, pid); const M = MATCH[mt.kind];
        return `<button class="pred-card" data-p="${pid}">${predatorSVG(P.look, { size: 110 })}<div><b>${P.name}</b> ${stylePill(mt.theirs)}<small>${P.fact}</small><small class="habit">${FOE_KINDS[P.type].icon} <span class="hl">Habit:</span> ${FOE_KINDS[P.type].habit}</small>
          <span class="pill match-${mt.kind}">${M.icon} ${M.label}${mt.kind === 'weak' ? (train ? ' · bonus XP' : ' · bonus prize') : ''}</span></div></button>`;
      }).join('')}
    </div>
  </main>`;
  bindTopBar();
  $$('.pred-card').forEach((b) => b.addEventListener('click', () => { sfx('hiss'); go('battle', b.dataset.p); }));
}

function triangleHTML() {
  return `<div class="triangle"><span>${STYLES.trap.icon} Trap</span> beats <span>${STYLES.speed.icon} Speed</span> beats <span>${STYLES.tank.icon} Tank</span> beats <span>${STYLES.trap.icon} Trap</span></div>`;
}

function battleGuide(onDone) {
  const steps = [
    `<h2>⚔️ How battles work</h2><p>You and the predator take turns. The <b>faster</b> animal goes first.</p>
     <p>You can't see the predator's next move, but every predator has <b>habits</b>. It does a normal attack ⚔️, a BIG attack 💥, or guards 🪨 (your attacks do half). Read its habit and make a smart guess!</p>
     <p>🔢 Each move shows about how much damage it does. The predator's tag shows how hard it hits.</p>`,
    `<h2>🛡️ Your moves</h2><ul class="guide-list">
     <li>🦷 <b>Bite</b>: a normal attack.</li>
     <li>🛡️ <b>Shield</b>: the next attack does half damage, and a sting or venom is stopped. Heals a little. Not two turns in a row!</li>
     <li>🕸️ <b>Web Wrap</b> (Level 3): the enemy loses its next move. Great when you think 💥 is coming.</li>
     <li>🧪 <b>Venom Bite</b> (Level 5): poison hurts for 3 turns, even through a guard.</li>
     <li>⭐ <b>Special move</b> (Level 8): every spider has its own.</li></ul>`,
    `<h2>🔺 Types</h2><p>Every spider and predator has a type, from how it really hunts:</p>${triangleHTML()}
     <ul class="guide-list"><li>🕸️ <b>Trap</b> beats ⚡ Speed: webs catch fast fliers like wasps and birds.</li>
     <li>⚡ <b>Speed</b> beats 🛡️ Tank: too quick for big, heavy enemies like centipedes.</li>
     <li>🛡️ <b>Tank</b> beats 🕸️ Trap: too big and tough for sticky tongues (frogs, lizards).</li></ul>
     <p>💪 A great match hits harder. ⚠️ A tough match is harder, but the prize is bigger.</p>
     <p class="sub">Little badges under the health bars show poison ☠️, stuck 🕸️, shield 🛡️ and more. Tap one to see what it does.</p>`,
  ];
  let i = 0;
  const m = modal(`<div class="guide" id="guide"></div><div class="row-btns"><button class="btn big green" id="g-next">Next ▶</button></div>`, { cls: 'tall' });
  const show = () => {
    m.el.querySelector('#guide').innerHTML = steps[i] + `<p class="sub center">${i + 1} of ${steps.length}</p>`;
    m.el.querySelector('#g-next').textContent = i === steps.length - 1 ? "Let's battle! ⚔️" : 'Next ▶';
  };
  show();
  m.el.querySelector('#g-next').addEventListener('click', () => {
    if (i < steps.length - 1) { i++; show(); return; }
    S.settings.battleGuideSeen = true; persist(); m.close(); if (onDone) onDone();
  });
}

let B = null;
function battle(predatorId) {
  const s = active();
  const train = mapOn(); // with the map on, home battles are free training (1 spider vs 1 predator)
  if ((!train && S.tickets <= 0) || s.resting || s.hp <= 0) return go('home');
  if (!train) S.tickets -= 1;
  s.battles = (s.battles || 0) + 1;
  persist();
  B = createBattle(s, predatorId);
  B.training = train;
  const P = PREDATORS[predatorId];
  const first = B.foeFirst ? `⚡ ${P.name} is faster (speed ${B.foe.speed} vs ${B.me.stats.speed}) and goes first!` : `⚡ ${B.me.name} is faster (speed ${B.me.stats.speed} vs ${B.foe.speed}) and goes first!`;
  battleScreen(`${train ? `🏋️ Training vs a ${P.name}!` : `A wild ${P.name} appears!`} ${first}`);
}

// Map battle: your team against the predators at the current stop.
function stopBattle() {
  const k = K(); const stop = stopAt(k.done);
  const team = teamSpiders().filter((t) => !t.resting && t.hp > 0);
  if (stop.kind !== 'battle' && !stop.boss) return go('map');
  if (S.tickets <= 0 || !team.length) return go('map');
  S.tickets -= 1;
  team.forEach((t) => { t.battles = (t.battles || 0) + 1; });
  persist();
  const foes = foesFor(stop, team.length);
  B = createTeamBattle(team, foes, stopPower(stop, avgLevel(team), k.round, team.length, k.losses));
  B.stop = stop;
  const first = B.foeFirst ? `${B.foe.name} is faster and goes first!` : `${B.me.name} is faster and goes first!`;
  battleScreen(`${stop.boss ? `${stop.region.final ? '👑' : '🏰'} Boss: ${stop.title}!` : `A ${B.foe.name} blocks the trail!`} ${foes.length === 1 ? '' : `${foes.length} predators, one after another. `}${first}`);
}

function battlePanel(who) {
  const isFoe = who === 'foe';
  const name = isFoe ? B.foe.name : esc(B.me.name);
  const style = isFoe ? B.foe.style : B.me.style;
  const lvl = isFoe ? B.foe.level : B.me.level;
  return `<div class="panel ${who}-panel">
      <div class="pname"><b>${name}</b><span>${STYLES[style].icon} Lv ${lvl}</span></div>
      <div id="${who}-hp"></div><div class="badges" id="${who}-badges"></div></div>`;
}

function arenaHTML() {
  return `${battlePanel('foe')}
      <div class="fighter foe" id="foe-art">${predatorSVG(PREDATORS[B.foe.predatorId].look, { size: 150, cut: true, face: 'left', anim: 'idle' })}</div>
      <div class="fighter me" id="me-art">${spiderSVG(SPIDER_BY_ID[B.me.speciesId].look, { size: 150, anim: 'idle', cut: true, face: 'right' })}</div>
      ${battlePanel('me')}`;
}

// Little rows of portraits: the predators still to come and your team (team battles only).
function lineupHTML() {
  if (!B.team) return '';
  const foes = B.foes.map((f, i) => `<span class="lu ${i < B.foeIndex ? 'gone' : i === B.foeIndex ? 'now' : ''}">${predatorSVG(PREDATORS[f.predatorId].look, { size: 34 })}</span>`).join('');
  const mine = B.team.map((t, i) => { const hp = i === B.active ? B.me.hp : t.hp; return `<span class="lu ${hp <= 0 ? 'gone' : i === B.active ? 'now' : ''}">${spiderSVG(SPIDER_BY_ID[t.spider.speciesId].look, { size: 34 })}<i style="width:${Math.round((Math.max(0, hp) / maxHP(t.spider)) * 100)}%"></i></span>`; }).join('');
  return `<div class="lineup"><div><small>Your team</small>${mine}</div><div><small>Predators</small>${foes}</div></div>`;
}

// The battle takes place in a habitat: the map region you're in, or your spider's home region.
function battleBackdrop() {
  const r = B.team ? REGIONS[Math.min(REGIONS.length - 1, Math.floor(K().done / STOPS_PER_REGION))] : REGION_OF[B.me.speciesId];
  return r && REGION_ART[r.id];
}

function renderArena() {
  $('#arena').innerHTML = arenaHTML();
  const bg = battleBackdrop();
  $('#arena').classList.toggle('habitat', !!bg);
  $('#arena').style.backgroundImage = bg ? `url(${bg})` : '';
  const M = MATCH[B.match];
  $('#match').className = `match-chip match-${B.match}`;
  $('#match').textContent = `${M.icon} ${M.label}`;
  const lu = $('#lineup'); if (lu) lu.innerHTML = lineupHTML();
}

function battleScreen(intro) {
  const M = MATCH[B.match];
  app.innerHTML = `<main class="screen battle">
    <div class="bhead"><span class="round" id="round">Round 1</span><span class="match-chip match-${B.match}" id="match">${M.icon} ${M.label}</span><button class="help-btn" id="b-help" aria-label="How battles work">❓</button></div>
    ${(() => { const bg = battleBackdrop(); return `<div class="arena ${bg ? 'habitat' : ''}" id="arena"${bg ? ` style="background-image:url(${bg})"` : ''}>${arenaHTML()}</div>`; })()}
    ${B.team ? `<div id="lineup">${lineupHTML()}</div>` : ''}
    <div class="msgbox" id="msg"></div>
    <div class="scout" id="scout"></div>
    <div class="moves" id="moves"></div>
    <div class="bfoot"><span id="next-unlock"></span>${B.team && B.team.length > 1 ? '<button class="link-btn swap-btn" id="swap-btn">🔄 Swap spider</button>' : B.team ? '<span class="sub">🔄 Swap needs 2+ spiders on your team</span>' : ''}<button class="link-btn" id="run-btn">🏃 Run away</button></div>
  </main>`;
  $('#b-help').addEventListener('click', () => battleGuide());
  $('#run-btn').addEventListener('click', () => pickMove('run'));
  const sw = $('#swap-btn'); sw && sw.addEventListener('click', () => { if (!busy && !B.over && B.phase === 'me') swapPicker(false); });
  updateBattleUI();
  sfx('hiss');
  $('#msg').textContent = intro;
  const start = async () => {
    if (B.foeFirst) { busy = true; $$('.move').forEach((b) => { b.disabled = true; }); await pause(1800); await runFoeTurn(); busy = false; if (B.over) return battleEnd(); updateBattleUI(); if (B.needSwap) return swapPicker(true); }
    else await pause(1200);
    yourTurn();
  };
  const guides = () => (!S.settings.battleGuideSeen ? battleGuide(() => (B.team && !S.settings.denGuideSeen ? denGuide(start) : start())) : B.team && !S.settings.denGuideSeen ? denGuide(start) : start());
  guides();
}

function denGuide(onDone) {
  const m = modal(`<div class="guide"><h2>🏰 Team battles</h2>
    <p>On the map your whole team comes along. At a boss you fight the predators <b>one after another</b>, and your team stays hurt between them, so think ahead!</p>
    <p>🔄 <b>Swap spider</b> brings in a teammate with a better type. Swapping uses your turn.</p>
    <p>If a spider gets worn out, you pick the next one for free. Beat every predator to clear the stop. Lost? The predators get tired, so they are weaker next time.</p>
    ${triangleHTML()}</div>
    <button class="btn big green" id="dg-go">Let's go! ⚔️</button>`, { cls: 'tall' });
  m.el.querySelector('#dg-go').addEventListener('click', () => { S.settings.denGuideSeen = true; persist(); m.close(); onDone && onDone(); });
}

// Choose a teammate to bring in. forced = your spider was worn out (free, and you must pick).
function swapPicker(forced) {
  const bench = benchOf(B);
  if (!bench.length) return toast('No other spider can fight right now.');
  const m = modal(`<h2>${forced ? 'Choose your next spider' : 'Swap spider?'}</h2>
    <p class="sub">${forced ? 'This one is free.' : 'Swapping uses your turn.'} Against <b>${B.foe.name}</b> ${stylePill(B.foe.style)}:</p>
    <div class="swap-list">${bench.map((t) => { const sp = SPIDER_BY_ID[t.spider.speciesId]; const k = battleMatch(sp.id, B.foe.predatorId).kind; const M = MATCH[k];
      return `<button class="swap-card" data-i="${t.i}">${spiderSVG(sp.look, { size: 64 })}<div><b>${esc(displayName(t.spider))}</b> ${stylePill(sp.style)}
        ${hpBar(t.hp, maxHP(t.spider), 'small')}<span class="pill match-${k}">${M.icon} ${M.label}</span></div></button>`; }).join('')}</div>
    ${forced ? '' : '<button class="btn big ghost" data-close>Keep fighting</button>'}`, { cls: 'tall' });
  if (forced) m.el.addEventListener('click', (e) => { if (e.target === m.el) e.stopPropagation(); });
  m.el.querySelectorAll('.swap-card').forEach((c) => c.addEventListener('click', () => { m.el.remove(); doSwap(Number(c.dataset.i)); }));
}

async function doSwap(idx) {
  if (busy) return;
  busy = true;
  $$('.move').forEach((b) => { b.disabled = true; });
  for (const ev of swapIn(B, idx)) await playEvent(ev);
  await afterMine();
}

// Start of your turn: you know the predator's habit, never its next move.
function yourTurn() {
  setTurn('me');
  $('#round').textContent = `Round ${B.round + 1}`;
  $('#msg').innerHTML = `<b>Your turn!</b> Tap a move to see what it does.`;
}

function setHp(sel, hp, max) {
  const box = $(sel);
  const pct = Math.round((Math.max(0, hp) / max) * 100);
  const m = box.querySelector('.meter');
  if (!m) { box.innerHTML = hpBar(Math.max(0, hp), max, 'small'); return; }
  m.className = `meter hp ${pct > 50 ? 'ok' : pct > 20 ? 'mid' : 'low'}`;
  m.querySelector('i').style.width = `${pct}%`;
  box.querySelector('small').textContent = `${Math.max(0, hp)}/${max}`;
}

// Effect badges with turn counts. Tap one to read what it does.
function renderBadges() {
  const fx = effects(B);
  const html = (list) => list.map((e, i) => `<button class="badge" data-i="${i}">${e.icon} ${e.label}${e.n ? ` <b>${e.n}</b>` : ''}</button>`).join('');
  $('#foe-badges').innerHTML = html(fx.foe);
  $('#me-badges').innerHTML = html(fx.mine);
  $$('#foe-badges .badge').forEach((b) => b.addEventListener('click', () => toast(fx.foe[b.dataset.i].info, 3200)));
  $$('#me-badges .badge').forEach((b) => b.addEventListener('click', () => toast(fx.mine[b.dataset.i].info, 3200)));
}

let selected = null;
function moveNumbers(m) {
  const e = estimate(B, m.id);
  if (m.id === 'defend') return B.me.shieldRest ? '💤 ready next turn' : `½ hit · ❤️ +${e.heal}`;
  if (m.id === 'venom') return `⚔️ ${e.dmg} · ☠️ ${e.poison}×${e.turns}`;
  if (m.id === 'web') return `⚔️ ${e.dmg} · 🕸️ skip`;
  if (m.id === 'bite') return `⚔️ ${e.dmg}`;
  return '⭐ special';
}

function updateBattleUI() {
  setHp('#foe-hp', B.foe.hp, B.foe.maxHp);
  setHp('#me-hp', B.me.hp, B.me.maxHp);
  renderBadges();
  const fi = foeInfo(B);
  $('#scout').innerHTML = `<span class="sc-icon">${fi.icon}</span><span><b>Habit:</b> ${esc(fi.habit)}<br><b>Hits</b> about ${fi.hit} · <b>💥 ${esc(fi.bigName)}</b> about ${fi.big}</span>`;
  selected = null;
  const open = B.moves.filter((m) => !m.locked);
  const next = B.moves.find((m) => m.locked);
  $('#next-unlock').textContent = next ? `🔒 ${next.name} unlocks at Lv ${next.lvl}` : '';
  const off = (m) => m.left <= 0 || (m.id === 'defend' && B.me.shieldRest);
  $('#moves').innerHTML = B.over ? '' : open.map((m) => `<button class="move mv-${m.id}" data-m="${m.id}" ${off(m) ? 'disabled' : ''}>
      <span class="mi">${m.icon}</span><b>${esc(m.name)}</b><strong class="num">${moveNumbers(m)}</strong>${Number.isFinite(m.left) ? `<i class="uses">${m.left}</i>` : ''}</button>`).join('');
  $$('.move').forEach((b) => b.addEventListener('click', () => pickMove(b.dataset.m)));
  $('#run-btn').disabled = B.over;
  const sw = $('#swap-btn'); if (sw) sw.disabled = B.over || !benchOf(B).length;
  const lu = $('#lineup'); if (lu) lu.innerHTML = lineupHTML();
}

// First tap explains the move, second tap uses it.
function pickMove(id) {
  if (busy || B.over || B.phase !== 'me') return;
  if (selected === id) return doMove(id);
  selected = id;
  $$('.move').forEach((b) => b.classList.toggle('sel', b.dataset.m === id));
  if (id === 'run') { $('#msg').innerHTML = '🏃 <b>Run away?</b> You escape safely but get no prize. <span class="again">Tap again to run.</span>'; return; }
  const m = B.moves.find((x) => x.id === id);
  $('#msg').innerHTML = `${m.icon} <b>${esc(m.name)}:</b> ${esc(m.desc)} <span class="again">Tap again to use it!</span>`;
}

const pause = (ms) => new Promise((r) => setTimeout(r, window.__fast ? 0 : ms));
const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
const artOf = (who) => $(who === 'foe' ? '#foe-art' : '#me-art');
const hpOf = (who, ev) => setHp(who === 'foe' ? '#foe-hp' : '#me-hp', who === 'foe' ? ev.foeHp : ev.meHp, who === 'foe' ? B.foe.maxHp : B.me.maxHp);

function floatNum(who, text, cls) {
  const n = document.createElement('div');
  n.className = `dmg ${cls}`;
  n.textContent = text;
  artOf(who).appendChild(n);
  setTimeout(() => n.parentNode && n.parentNode.removeChild(n), 1200);
}

// A burst where a hit lands, and the whole arena jolts on big hits.
function impact(who, crit) {
  const b = document.createElement('div');
  b.className = `burst ${crit ? 'crit' : ''} ${who === 'foe' ? 'on-foe' : 'on-me'}`;
  artOf(who).appendChild(b);
  setTimeout(() => b.parentNode && b.parentNode.removeChild(b), 600);
  const a = $('#arena'); if (a) replay(a, crit ? 'quake-big' : 'quake');
}

function setTurn(who) {
  $('#me-art').classList.toggle('turn', who === 'me');
  $('#foe-art').classList.toggle('turn', who === 'foe');
}

// Plays one event: the words first, then the motion, then the damage lands.
async function playEvent(ev) {
  if (ev.text) $('#msg').textContent = ev.text.trim();
  if (ev.anim === 'announce') { await pause(800); return; }
  if (ev.anim === 'swapin' || ev.anim === 'nextfoe') {
    await pause(ev.anim === 'nextfoe' ? 1200 : 400);
    renderArena(); updateBattleUI(); $('#msg').textContent = ev.text.trim();
    if (busy) { $$('.move').forEach((b) => { b.disabled = true; }); $('#run-btn').disabled = true; const sw = $('#swap-btn'); if (sw) sw.disabled = true; }
    sfx('hiss');
    await pause(1100);
    return;
  }
  if (ev.anim === 'faint') {
    replay(artOf('me'), 'faint');
    sfx('lose');
    await pause(1400);
    return;
  }
  if (ev.anim === 'hit') {
    const attacker = ev.target === 'foe' ? 'me' : 'foe';
    replay(artOf(attacker), 'lunge');
    await pause(300);
    replay(artOf(ev.target), 'shake');
    impact(ev.target, ev.crit);
    sfx('hit');
    floatNum(ev.target, `−${ev.dmg}`, ev.crit ? 'crit' : '');
    hpOf(ev.target, ev);
    renderBadges();
    const left = ev.target === 'foe' ? ev.foeHp : ev.meHp;
    if (left <= 0) { await pause(450); artOf(ev.target).classList.add('faint'); }
    await pause(1300);
    return;
  }
  if (ev.anim === 'poison') {
    const t = ev.target || (ev.who === 'me' ? 'foe' : 'me');
    replay(artOf(t), 'poisoned');
    if (ev.dmg) { floatNum(t, `−${ev.dmg}`, 'poison'); hpOf(t, ev); }
    sfx('tap');
  } else if (ev.anim === 'guard') {
    replay(artOf('me'), 'guarding');
    if (ev.heal) { floatNum('me', `+${ev.heal}`, 'heal'); hpOf('me', ev); }
    sfx('coin');
  } else if (ev.anim === 'blocked') {
    replay(artOf('foe'), 'lunge');
    await pause(260);
    replay(artOf('me'), 'guarding');
    floatNum('me', 'BLOCK', 'heal');
    sfx('coin');
  } else if (ev.anim === 'foeguard') {
    replay(artOf('foe'), 'guarding');
    sfx('tap');
  } else if (ev.anim === 'miss') {
    replay(artOf(ev.who === 'foe' ? 'me' : 'foe'), 'dodge');
    floatNum(ev.who === 'foe' ? 'me' : 'foe', 'MISS', 'heal');
    sfx('tap');
  } else if (ev.anim === 'stun') {
    replay(artOf(ev.who), 'stunned');
    sfx('tap');
  }
  renderBadges();
  await pause(1400);
}

let busy = false;
async function runFoeTurn() {
  await pause(700);
  setTurn('foe');
  $('#msg').textContent = B.foe.trapped > 0 ? `${B.foe.name} is stuck…` : `${B.foe.name}'s turn…`;
  $('#foe-art').classList.add('thinking');
  await pause(900);
  $('#foe-art').classList.remove('thinking');
  for (const ev of foeTurn(B)) await playEvent(ev);
}

async function doMove(id) {
  if (busy || B.over || B.phase !== 'me') return;
  busy = true;
  $$('.move').forEach((b) => { b.disabled = true; });
  $('#run-btn').disabled = true;
  if (id === 'run') { for (const ev of runAway(B)) await playEvent(ev); busy = false; return battleEnd(); }
  // 1. Your move plays out completely
  setTurn('me');
  for (const ev of playerTurn(B, id)) await playEvent(ev);
  await afterMine();
}

// After your move (or swap): the predator's turn, unless the battle ended or a new predator just came in.
async function afterMine() {
  if (B.over) { busy = false; return battleEnd(); }
  if (B.phase === 'me') { busy = false; updateBattleUI(); return yourTurn(); }
  // 2. The predator picks its move (hidden until now)
  await runFoeTurn();
  // 3. Paralyzed? That turn is skipped and the predator goes again.
  while (!B.over && !B.needSwap && B.me.stunned > 0) {
    setTurn('me');
    for (const ev of playerTurn(B, 'bite')) await playEvent(ev);
    if (B.over || B.phase === 'me') break;
    await runFoeTurn();
  }
  busy = false;
  if (B.over) return battleEnd();
  updateBattleUI();
  if (B.needSwap) return swapPicker(true);
  // 4. Back to you
  yourTurn();
}

function battleEnd() {
  if (B.team) return stopEnd();
  const s = S.spiders.find((x) => x.id === B.spiderId);
  s.hp = Math.max(0, B.me.hp);
  let html = '';
  let levels = [];
  if (B.result === 'win') {
    const rw = winReward(s.level, B.match);
    if (B.training) rw.silk = 0; // training earns XP only; silk comes from math and the map
    bumpSilk(rw.silk);
    levels = giveXP(s, rw.xp);
    s.wins = (s.wins || 0) + 1;
    sfx('win'); confetti();
    html = `<h2>${B.training ? 'Training win! 🏋️' : 'You won! 🏆'}</h2><div class="stage leafy">${spiderSVG(SPIDER_BY_ID[s.speciesId].look, { size: 160, anim: 'bounce' })}</div>
      <p class="big-text">${rw.silk ? `+${rw.silk} 🕸️ silk · ` : ''}+${rw.xp} XP</p>
      ${s.hp < maxHP(s) ? '<p class="sub">Answer math questions to heal the scratches. ❤️</p>' : ''}`;
  } else if (B.result === 'lose') {
    s.hp = 0; s.resting = true;
    sfx('lose');
    html = `<h2>Time to rest 💤</h2><div class="stage leafy resting">${spiderSVG(SPIDER_BY_ID[s.speciesId].look, { size: 160 })}</div>
      <p>${esc(displayName(s))} is worn out. Answer <b>${answersToWake(s)}</b> questions right to heal it, then try again!</p>`;
  } else {
    html = `<h2>Escaped!</h2><p>${esc(displayName(s))} got away safely.</p>`;
  }
  S.battles.push({ at: Date.now(), spider: s.speciesId, foe: B.foe.predatorId, result: B.result, rounds: B.round, training: !!B.training });
  if (S.battles.length > 60) S.battles.shift();
  persist();
  const m = modal(`<div class="levelup">${html}<div class="row-btns">
      ${B.result === 'lose' ? '<button class="btn big green" id="heal-go">🩹 Heal with math</button>' : B.training && s.hp > 0 ? '<button class="btn big green" id="train-go">🏋️ Train again</button>' : ''}
      ${B.training ? '<button class="btn big ghost" id="map-go">🗺️ Map</button>' : ''}
      <button class="btn big ghost" id="home-go">Home</button></div></div>`);
  const tg = m.el.querySelector('#train-go');
  tg && tg.addEventListener('click', () => { m.close(); go('hunt'); });
  const mg = m.el.querySelector('#map-go');
  mg && mg.addEventListener('click', () => { m.close(); go('map'); });
  const hg = m.el.querySelector('#heal-go');
  hg && hg.addEventListener('click', () => { m.close(); go('topics'); });
  m.el.querySelector('#home-go').addEventListener('click', () => { m.close(); go('home'); });
  if (levels.length) celebrateLevels(s, levels);
}

// ---------- spider kingdom map ----------

// Moves the trail forward one stop. Returns the spiders found there.
function completeStop() {
  const k = K(); const stop = stopAt(k.done);
  const finds = (stop.finds || []).filter((id) => !k.found.includes(id));
  k.found.push(...finds);
  k.losses = 0;
  if (stop.region.final && stop.boss) { k.kings += 1; k.round += 1; k.done = 0; } else k.done += 1;
  k.mark = S.totalCorrect;
  persist();
  return finds;
}

// A fly hunt clears itself once enough right answers are in. Returns what happened, or null.
function checkTrail() {
  const k = K(); const stop = stopAt(k.done);
  if (stop.kind !== 'hunt' || huntProgress(k, S.totalCorrect) < stop.flies) return null;
  const rw = stopReward(stop, k.round);
  bumpSilk(rw.silk);
  completeStop();
  return { silk: rw.silk, next: stopAt(K().done) };
}

function foundList(ids) {
  if (!ids.length) return '';
  return `<div class="found-list">${ids.map((id) => { const sp = SPIDER_BY_ID[id]; return `<div class="found">${spiderSVG(sp.look, { size: 70 })}<div><b>${sp.name}</b><small>Rank ${sp.rank} · now in your Den to adopt (🕸️ ${sp.cost})</small></div></div>`; }).join('')}</div>`;
}

function kingdomMap() {
  if (!mapOn()) return go('home');
  checkTrail();
  const k = K(); const team = teamSpiders();
  const cur = k.done; const curRi = Math.floor(cur / STOPS_PER_REGION);
  const regionHTML = (r, i) => {
    const open = i <= curRi; const cleared = i < curRi;
    const art = REGION_ART[r.id];
    const stops = STOP_POS.map(([x, y], j) => {
      const n = i * STOPS_PER_REGION + j; const st = stopAt(n);
      const state = !open ? 'locked' : n < cur ? 'done' : n === cur ? 'current' : 'next';
      const label = st.kind === 'hunt' ? (state === 'current' ? `${Math.min(st.flies, huntProgress(k, S.totalCorrect))}/${st.flies} 🪰` : `${st.flies} flies`) : st.boss ? (r.final ? 'Final boss' : 'Boss') : st.kind === 'treasure' ? 'Treasure' : 'Battle';
      const lead = team[0];
      return `<button class="stop ${st.boss ? 'boss' : ''} ${state}" style="left:${x}%;top:${(y / 200) * 100}%" data-stop="${n}" aria-label="${esc(st.title)}">${st.icon}<span class="lbl">${esc(label)}</span></button>
        ${state === 'current' && lead ? `<div class="map-me" style="left:${x}%;top:${(y / 200) * 100}%">${spiderSVG(SPIDER_BY_ID[lead.speciesId].look, { size: 54, cut: true, face: 'right' })}</div>` : ''}`;
    }).join('');
    const nat = r.spiders.map((id) => { const got = k.found.includes(id); return `<button class="nat ${got ? '' : 'unknown'}" data-nat="${i}" aria-label="${got ? SPIDER_BY_ID[id].name : 'Unknown spider'}">${spiderSVG(SPIDER_BY_ID[id].look, { size: 40, silhouette: !got })}</button>`; }).join('');
    return `<section class="region ${open ? '' : 'locked'}" id="region-${i}" style="--c:${r.color}${art ? `;background-image:url(${art})` : ''}">
      ${art ? '' : regionScene(r, i)}
      <div class="rhead"><h2><span>${r.icon} ${r.name}</span><small>${cleared ? '✓ Cleared' : open ? `${cur - i * STOPS_PER_REGION} of ${STOPS_PER_REGION}` : '🔒'}</small></h2><p>${r.habitat}</p>
        <div class="natives">${nat}</div></div>
      ${stops}
      ${open ? '' : `<div class="lockfog"><div><b>🔒 ${r.name}</b>Beat the ${REGIONS[i - 1].name} boss to open this region.</div></div>`}
    </section>`;
  };
  app.innerHTML = `${topBar('Spider Kingdom', 'home')}
  <main class="screen kingdom">
    <section class="card team-bar">
      <button class="tb-team" id="team-edit" aria-label="Change team">${team.map((t) => `<span class="lc-sp ${t.resting ? 'resting' : ''}">${spiderSVG(SPIDER_BY_ID[t.speciesId].look, { size: 42 })}<i>Lv ${t.level}</i></span>`).join('')}${team.length < TEAM_MAX ? '<span class="lc-sp add">＋</span>' : ''}</button>
      <div class="tb-info"><b>${k.round > 1 ? `Round ${k.round}${k.kings ? ` · 👑×${k.kings}` : ''}` : 'Your team'}</b><small>⚔️ ${S.tickets} battle${S.tickets === 1 ? '' : 's'} ready</small></div>
      <button class="btn small green" id="hunt-go">🪰 Hunt</button>
    </section>
    <div class="kmap">${REGIONS.map(regionHTML).join('')}</div>
  </main>`;
  bindTopBar();
  $('#team-edit').addEventListener('click', () => (S.spiders.length > 1 ? teamPicker() : toast('Adopt more spiders in the Den to build a team of 3!')));
  $('#hunt-go').addEventListener('click', () => { sfx('tap'); go('topics'); });
  $$('[data-stop]').forEach((b) => b.addEventListener('click', () => { sfx('tap'); stopSheet(Number(b.dataset.stop)); }));
  $$('[data-nat]').forEach((b) => b.addEventListener('click', () => nativesSheet(Number(b.dataset.nat))));
  const c = $('.stop.current');
  if (c) c.scrollIntoView({ block: 'center' });
}

function nativesSheet(i) {
  const r = REGIONS[i]; const k = K();
  modal(`<h2>${r.icon} Spiders of the ${r.name}</h2><p class="sub">${r.habitat}</p>
    <div class="found-list">${r.spiders.map((id) => { const sp = SPIDER_BY_ID[id]; const got = k.found.includes(id);
      const where = findHint(id, r);
      return `<div class="found ${got ? '' : 'unknown'}">${spiderSVG(sp.look, { size: 64, silhouette: !got })}<div><b>${got ? sp.name : '???'}</b><small>Rank ${sp.rank} of ${SPIDERS.length} · ${got ? (owns(id) ? 'in your Den' : sp.starter ? 'a starter spider' : 'ready to adopt in the Den') : where}</small></div></div>`; }).join('')}</div>
    <button class="btn big ghost" data-close>Close</button>`, { cls: 'tall' });
}
function findHint(id, r) {
  if (r.treasureFind.includes(id)) return `found in this region's 🎁 treasure`;
  return `found when you beat the ${r.final ? 'final boss' : 'boss'}`;
}

function stopSheet(n) {
  const k = K(); const st = stopAt(n); const r = st.region;
  const state = n < k.done ? 'done' : n === k.done ? 'current' : 'next';
  const team = teamSpiders();
  const ready = team.filter((t) => !t.resting && t.hp > 0);
  let body = ''; let btns = '';
  if (st.kind === 'hunt') {
    const got = state === 'current' ? Math.min(st.flies, huntProgress(k, S.totalCorrect)) : state === 'done' ? st.flies : 0;
    const T = st.topic === 'mix' ? { name: 'Mixed Hunt', icon: '🎲' } : TOPIC_BY_ID[st.topic];
    body = `<div class="stop-art">🪰</div><p>Catch <b>${st.flies}</b> flies by answering math questions right. <b>Every</b> right answer counts, in any topic and at any level.</p>
      <div class="fly-meter"><i style="width:${Math.round((got / st.flies) * 100)}%"></i><span>${got} of ${st.flies} 🪰</span></div>
      <p class="sub">Prize: 🕸️ ${stopReward(st, k.round).silk} silk. Your whole team gets XP and heals as you hunt.</p>`;
    if (state === 'current') btns = `<button class="btn big green" id="s-topic">${T.icon} Hunt: ${T.name}</button><button class="btn big ghost" id="s-any">Pick any topic</button>`;
  } else if (st.kind === 'treasure') {
    body = `<div class="stop-art">🎁</div><p>A hidden stash in the ${r.name}!</p>
      <p class="sub">Inside: 🕸️ ${stopReward(st, k.round).silk} silk${st.finds.length ? ` and a new spider to discover` : ''}.</p>`;
    if (state === 'current') btns = '<button class="btn big green" id="s-open">🎁 Open it!</button>';
  } else {
    const foes = foesFor(st, Math.max(1, ready.length || team.length));
    const lvl = avgLevel(ready.length ? ready : team);
    const rec = recLevel(st, k.round);
    const rw = stopReward(st, k.round, Math.max(1, ready.length));
    let block = '';
    if (!ready.length) block = '💤 Your whole team is resting. Answer math questions to heal them!';
    else if (S.tickets <= 0) block = `Answer ${TICKET_EVERY - S.ticketProgress} more question${TICKET_EVERY - S.ticketProgress === 1 ? '' : 's'} right to earn a battle!`;
    body = `<div class="dn-foes">${foes.map((pid) => { const P = PREDATORS[pid]; return `<div class="dn-foe">${predatorSVG(P.look, { size: 84 })}<b>${P.name}</b>${stylePill(PRED_STYLE[P.type])}<small>${FOE_KINDS[P.type].icon} ${FOE_KINDS[P.type].big}</small></div>`; }).join('')}</div>
      <p class="sub">${st.boss ? `${foes.length === 1 ? 'One predator.' : `${foes.length} predators, one after another.`} Bring a team of 3 spiders: these are full-strength predators, and you can swap your spiders in and out.` : 'One predator blocks the trail. Your team can swap in and out.'}</p>
      ${st.boss && team.length === 1 ? `<p class="lvl-note low">🕸️ Only 1 spider on your team! One spider alone will find a gang of 3 very hard. ${S.spiders.length > 1 ? 'Tap your team at the top of the map to add more!' : 'Adopt more spiders in the Den to build a team!'}</p>` : ''}
      ${state === 'current' ? `<p class="lvl-note ${lvl >= rec ? 'ok' : 'low'}">${lvl >= rec ? '💪' : '📈'} Best for team level <b>${rec}</b>. Your team: <b>${lvl}</b>.${lvl < rec ? ' Hunt for flies to level up, or try it anyway!' : ''}</p>` : ''}
      ${state === 'current' && k.losses ? `<p class="lvl-note ok">😮‍💨 The predators are tired from last time: <b>${Math.round((1 - Math.max(0.6, 1 - 0.08 * k.losses)) * 100)}% weaker</b>.</p>` : ''}
      ${state === 'current' && ready.some((t) => t.hp < maxHP(t)) ? '<p class="hp-warn">❤️ Some of your team is hurt. Answer math questions to heal up first!</p>' : ''}
      <p class="sub center">Prize: 🕸️ ${rw.silk} silk · +${rw.xp} XP each${st.finds && st.finds.length ? ' · new spiders to discover' : ''}${r.final && st.boss ? ' · 👑 Spider King' : ''}</p>
      ${state === 'current' && block ? `<p class="hp-warn">${block}</p>` : ''}`;
    if (state === 'current') btns = `<button class="btn big red" id="s-fight" ${block ? 'disabled' : ''}>⚔️ Fight${S.tickets > 0 ? ` (${S.tickets} ready)` : ''}</button>`;
  }
  const note = state === 'done' ? '<p class="pill center">✓ Cleared</p>' : state === 'next' ? '<p class="sub center">🔒 Finish the stops before this one first.</p>' : '';
  const m = modal(`<div class="stop-sheet" style="--c:${r.color}"><p class="sub">${r.icon} ${r.name} · stop ${st.j + 1} of ${STOPS_PER_REGION}</p>
    <h2>${st.icon} ${esc(st.boss ? `${r.final ? 'Final boss' : 'Boss'}: ${st.title}` : st.kind === 'battle' ? `Battle: ${st.title}` : st.title)}</h2>
    ${body}${note}<div class="row-btns">${btns}<button class="btn big ghost" data-close>Close</button></div></div>`, { cls: 'tall' });
  const on = (id, fn) => { const el = m.el.querySelector(id); if (el) el.addEventListener('click', fn); };
  on('#s-topic', () => { m.close(); if (st.topic !== 'mix' && !(S.topics[st.topic] && S.topics[st.topic].attempts)) return showTip(st.topic); go('practice', st.topic); });
  on('#s-any', () => { m.close(); go('topics'); });
  on('#s-fight', () => { m.close(); sfx('tap'); go('stopBattle'); });
  on('#s-open', () => {
    m.close();
    const rw = stopReward(st, k.round);
    bumpSilk(rw.silk);
    const finds = completeStop();
    sfx('levelup'); confetti();
    modal(`<div class="levelup"><h2>🎁 Treasure!</h2><p class="big-text">+${rw.silk} 🕸️ silk</p>
      ${finds.length ? `<p>You discovered a new spider!</p>${foundList(finds)}` : ''}
      <div class="row-btns">${finds.length ? '<button class="btn big green" id="t-den">🕸️ Go to the Den</button>' : ''}<button class="btn big ghost" data-close>Back to the map</button></div></div>`, { onClose: kingdomMap })
      .el.querySelector('#t-den')?.addEventListener('click', () => go('den'));
  });
}

function stopEnd() {
  const k = K(); const stop = B.stop;
  for (const t of teamHp(B)) {
    const sp = S.spiders.find((x) => x.id === t.spiderId);
    if (!sp) continue;
    sp.hp = t.hp;
    if (sp.hp <= 0) sp.resting = true;
  }
  const team = B.team.map((t) => S.spiders.find((x) => x.id === t.spiderId)).filter(Boolean);
  const lead = team[0];
  let html = '';
  const ups = [];
  let finds = [];
  if (B.result === 'win') {
    const rw = stopReward(stop, k.round, team.length);
    bumpSilk(rw.silk);
    team.forEach((t) => { const lv = giveXP(t, rw.xp); if (lv.length) ups.push([t, lv]); t.wins = (t.wins || 0) + 1; });
    k.wins += 1;
    const wasRound = k.round;
    finds = completeStop();
    sfx('win'); confetti();
    const r = stop.region;
    if (stop.boss && r.final) {
      html = `<h2>👑 Spider King!</h2><div class="big-badge champ" style="--c:${r.color}">👑</div>
        <p class="big-text">Your team crossed the whole Spider Kingdom!</p>
        <p>+${rw.silk} 🕸️ silk · +${rw.xp} XP for each spider</p>${foundList(finds)}
        <p class="sub">Round ${k.round} starts now: the same trail with tougher predators and bigger prizes.</p>`;
    } else if (stop.boss) {
      html = `<h2>${r.name} cleared! 🏅</h2><div class="big-badge" style="--c:${r.color}${REGION_ART[r.id] ? `;background-image:url(${REGION_ART[r.id]})` : ''}">${REGION_ART[r.id] ? '' : r.icon}</div>
        <p>+${rw.silk} 🕸️ silk · +${rw.xp} XP for each spider</p>${finds.length ? `<p>New spiders discovered:</p>${foundList(finds)}` : ''}
        <p class="sub">${wasRound > 1 ? `Round ${wasRound}. ` : ''}The ${REGIONS[stop.ri + 1].name} is open!</p>`;
    } else {
      html = `<h2>Trail cleared! ⚔️</h2><p class="big-text">You beat the ${PREDATORS[stop.foes[0]].name}!</p>
        <p>+${rw.silk} 🕸️ silk · +${rw.xp} XP for each spider</p>`;
    }
  } else if (B.result === 'lose') {
    k.losses += 1;
    sfx('lose');
    html = `<h2>Time to rest 💤</h2><div class="stage leafy resting">${spiderSVG(SPIDER_BY_ID[lead.speciesId].look, { size: 140 })}</div>
      <p>The predators won this time, but they are tired now: next time they will be <b>${Math.round((1 - Math.max(0.6, 1 - 0.08 * k.losses)) * 100)}% weaker</b>.</p>
      <p class="sub">Heal your team with math. Every right answer also makes the whole team stronger.</p>`;
  } else {
    html = '<h2>Escaped!</h2><p>Your team got away safely. The predators will be waiting.</p>';
  }
  S.battles.push({ at: Date.now(), spider: lead.speciesId, foe: stop.foes.join('+'), stop: stop.n, result: B.result, rounds: B.round });
  if (S.battles.length > 60) S.battles.shift();
  persist();
  const m = modal(`<div class="levelup">${html}<div class="row-btns">
      ${B.result === 'lose' ? '<button class="btn big green" id="heal-go">🩹 Heal with math</button>' : '<button class="btn big green" id="map-go">🗺️ Map</button>'}
      ${finds.length ? '<button class="btn big ghost" id="den-go">🕸️ Den</button>' : ''}
      <button class="btn big ghost" id="home-go">Home</button></div></div>`, { cls: 'tall' });
  const on = (id, fn) => { const el = m.el.querySelector(id); if (el) el.addEventListener('click', () => { m.close(); fn(); }); };
  on('#heal-go', () => go('topics'));
  on('#map-go', () => go('map'));
  on('#den-go', () => go('den'));
  on('#home-go', () => go('home'));
  const chain = (i) => { if (i < ups.length) celebrateLevels(ups[i][0], ups[i][1], () => chain(i + 1)); };
  chain(0);
}

function teamPicker() {
  const lg = K(); teamSpiders();
  const pick = [...lg.team];
  const m = modal(`<h2>Choose your team</h2><p class="sub">Pick up to ${TEAM_MAX} spiders. The first one leads. Mix types so you always have a good match.</p><div class="pick-grid" id="pick-grid"></div>
    <div class="row-btns"><button class="btn big green" id="pick-done">Done</button></div>`, { cls: 'tall' });
  const draw = () => {
    m.el.querySelector('#pick-grid').innerHTML = S.spiders.map((t) => {
      const sp = SPIDER_BY_ID[t.speciesId]; const n = pick.indexOf(t.id);
      return `<button class="pick-card ${n >= 0 ? 'sel' : ''} ${t.resting ? 'resting' : ''}" data-id="${t.id}">${n >= 0 ? `<i class="pk-n">${n + 1}</i>` : ''}${spiderSVG(sp.look, { size: 70 })}<b>${esc(displayName(t))}</b>${stylePill(sp.style)}<small>Lv ${t.level}${t.resting ? ' · 💤' : ''}</small></button>`;
    }).join('');
    m.el.querySelectorAll('.pick-card').forEach((c) => c.addEventListener('click', () => {
      const id = c.dataset.id; const n = pick.indexOf(id);
      if (n >= 0) { if (pick.length > 1) pick.splice(n, 1); else toast('Your team needs at least one spider.'); }
      else if (pick.length < TEAM_MAX) pick.push(id); else toast(`A team has up to ${TEAM_MAX} spiders. Tap one to take it out first.`);
      sfx('tap'); draw();
    }));
  };
  draw();
  m.el.querySelector('#pick-done').addEventListener('click', () => { lg.team = pick; persist(); m.close(); kingdomMap(); });
}

// ---------- bonus round ----------

function bonus() {
  let score = 0, left = 60, q = null, timer = null;
  const s = active();
  const level = Math.max(1, ...TOPICS.slice(0, 4).map((t) => (S.topics[t.id] ? S.topics[t.id].tier : 1)));
  app.innerHTML = `${topBar('Bonus Round', 'home')}
  <main class="screen bonus">
    <section class="card qcard">
      <p class="lead">Answer as many quick facts as you can in 60 seconds. Each one is worth 🕸️ 1 silk.</p>
      <p class="sub">Best score: ${S.bonusBest}</p>
      <button class="btn big blue" id="b-start">Start ⏱️</button>
    </section>
  </main>`;
  bindTopBar();
  const tick = () => {
    left -= 1;
    const t = $('#b-time'); if (t) t.textContent = left;
    if (left <= 5 && left > 0) sfx('tick');
    if (left <= 0) end();
  };
  const ask = () => {
    q = quickFact(level);
    window.__sm.bq = q;
    $('#b-q').innerHTML = q.prompt;
    applyLayout($('#b-q'), S.settings.stacked !== false);
    mountPad(q, $('#b-pad'), (v) => {
      if (v === q.answer) { score += 1; sfx('correct'); $('#b-score').textContent = score; ask(); }
      else { sfx('wrong'); const p = $('#b-pad'); p.clear && p.clear(); }
    }, { quick: true });
  };
  const end = () => {
    clearInterval(timer);
    const best = score > S.bonusBest;
    if (best) S.bonusBest = score;
    bumpSilk(score);
    persist();
    if (score) { sfx('win'); if (best) confetti(); }
    $('main').innerHTML = `<section class="card"><h2>Time's up!</h2><div class="stage leafy">${spiderSVG(SPIDER_BY_ID[s.speciesId].look, { size: 150, anim: 'bounce' })}</div>
      <p class="big-text">${score} right · +${score} 🕸️</p>${best && score ? '<p>🏅 New best score!</p>' : ''}</section>
      <div class="row-btns"><button class="btn big blue" data-go="bonus">Play again</button><button class="btn big ghost" data-go="home">Home</button></div>`;
    bindTopBar();
  };
  $('#b-start').addEventListener('click', () => {
    $('main').innerHTML = `<div class="b-bar"><span>⏱️ <b id="b-time">60</b></span><span>✔ <b id="b-score">0</b></span></div>
      <section class="card qcard"><div class="prompt" id="b-q"></div><div class="answer-area" id="b-pad"></div></section>`;
    ask();
    timer = setInterval(tick, 1000);
  });
  cleanup = () => clearInterval(timer);
}

// ---------- grown-ups ----------

function parent() {
  const rows = TOPICS.map((t) => {
    const st = S.topics[t.id];
    const acc = st && st.attempts ? Math.round((st.correct / st.attempts) * 100) : null;
    return { t, st, acc };
  });
  const weak = rows.filter((r) => r.st && r.st.attempts >= 5).sort((a, b) => a.acc - b.acc).slice(0, 3);
  const mistakes = {};
  rows.forEach((r) => r.st && Object.entries(r.st.mistakes).forEach(([k, v]) => { mistakes[k] = (mistakes[k] || 0) + v; }));
  const topM = Object.entries(mistakes).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const wins = S.battles.filter((b) => b.result === 'win').length;
  app.innerHTML = `${topBar('Grown-ups', 'home')}
  <main class="screen parent">
    <section class="card">
      <h2>${esc(S.player)}'s progress</h2>
      <div class="kpis">
        <div><b>${S.totalCorrect}</b><small>correct answers</small></div>
        <div><b>${S.totalAnswered ? Math.round((S.totalCorrect / S.totalAnswered) * 100) : 0}%</b><small>accuracy</small></div>
        <div><b>${totalStars()}/30</b><small>topic stars</small></div>
        <div><b>${S.bestStreak}</b><small>best streak</small></div>
        <div><b>${S.spiders.length}/${SPIDERS.length}</b><small>spiders</small></div>
        <div><b>${wins}/${S.battles.length}</b><small>battles won</small></div>
        ${mapOn() ? `<div><b>${K().done}/${TOTAL_STOPS}${K().kings ? ` 👑${K().kings}` : ''}</b><small>map stops${K().round > 1 ? ` (round ${K().round})` : ''}</small></div>` : ''}
      </div>
    </section>
    <section class="card">
      <h3>Questions to go over</h3>
      ${S.flagged.length
        ? `<p class="sub">${esc(S.player)} tapped "I don't know" on ${S.flagged.length === 1 ? 'this question' : 'these questions'}. Go over ${S.flagged.length === 1 ? 'it' : 'them'} together.</p>
      <button class="btn big green" data-go="review">Review ${S.flagged.length} question${S.flagged.length === 1 ? '' : 's'}</button>`
        : '<p class="sub">Nothing saved. When "I don\'t know" is tapped on a question, it shows up here.</p>'}
    </section>
    <section class="card">
      <h3>Topics</h3>
      <table class="ptable"><tr><th>Topic</th><th>Level</th><th>Stars</th><th>Right</th><th>Acc.</th></tr>
      ${rows.map((r) => `<tr><td>${r.t.icon} ${r.t.name}</td><td>${r.st ? TIER_NAMES[r.st.tier] : '–'}</td><td>${'★'.repeat(starsFor(r.st))}</td><td>${r.st ? `${r.st.correct}/${r.st.attempts}` : '–'}</td><td>${r.acc === null ? '–' : r.acc + '%'}</td></tr>`).join('')}
      </table>
      <p class="sub">Levels: Easy ≈ 2nd grade, Medium ≈ 3rd grade, Hard ≈ 4th grade and early algebra. Every topic always mixes all three; its level sets how many of each. In every 8 questions, Easy topics get 6 easy, 1 medium and 1 hard; Medium topics get 3, 4 and 1; Hard topics get 2, 3 and 3. A topic moves up after 14 of the last 16 right on the first try, and down after 2 “I don't know” answers or 4 misses in the last 8.</p>
    </section>
    <section class="card">
      <h3>Needs practice</h3>
      ${weak.length ? `<ul>${weak.map((r) => `<li>${r.t.name}: ${r.acc}% right</li>`).join('')}</ul>` : '<p class="sub">Not enough answers yet (5 per topic).</p>'}
      <h3>Common mistakes</h3>
      ${topM.length ? `<ul>${topM.map(([k, v]) => `<li>${esc(k)} (${v}×)</li>`).join('')}</ul>` : '<p class="sub">None logged yet.</p>'}
      <h3>Recent rounds</h3>
      ${S.sessions.length ? `<ul>${S.sessions.slice(-8).reverse().map((x) => `<li>${new Date(x.at).toLocaleString()} · ${x.topic === 'mix' ? 'Mixed' : TOPIC_BY_ID[x.topic].name}: ${x.correct}/${x.of}</li>`).join('')}</ul>` : '<p class="sub">No rounds yet.</p>'}
    </section>
    <section class="card settings">
      <h3>Settings</h3>
      <label>Name <input id="set-name" value="${esc(S.player)}" maxlength="16"></label>
      <label>Starting level for new topics
        <select id="set-tier">${[1, 2, 3].map((t) => `<option value="${t}" ${S.settings.startTier === t ? 'selected' : ''}>${TIER_NAMES[t]}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" id="set-unlock" ${S.settings.unlockAll ? 'checked' : ''}> Unlock all spiders (testing)</label>
      <label class="chk"><input type="checkbox" id="set-classic" ${S.settings.classic ? 'checked' : ''}> Classic game (turn off the Spider Kingdom map)</label>
      <div class="row-btns">
        <button class="btn small green" id="set-save">Save</button>
        <button class="btn small ghost" id="give">+200 silk & 3 battles (testing)</button>
        <button class="btn small ghost" id="export">Back up progress</button>
        <button class="btn small ghost" id="import">Restore backup</button>
        <button class="btn small ghost" id="pw-change">Change password</button>
        <button class="btn small red" id="wipe">Reset everything</button>
      </div>
    </section>
  </main>`;
  bindTopBar();
  $('#set-save').addEventListener('click', () => {
    S.player = $('#set-name').value.trim() || S.player;
    setPlayerName(S.player);
    S.settings.startTier = Number($('#set-tier').value);
    S.settings.unlockAll = $('#set-unlock').checked;
    S.settings.classic = $('#set-classic').checked;
    persist(); toast('Saved');
  });
  $('#give').addEventListener('click', () => { S.silk += 200; S.tickets = TICKET_MAX; persist(); toast('Added 200 silk and 3 battles'); });
  $('#export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'spider-math-progress.json'; a.click();
  });
  $('#import').addEventListener('click', restoreBackup);
  $('#pw-change').addEventListener('click', () => setPassword());
  $('#wipe').addEventListener('click', () => {
    const m = modal(`<h2>Reset everything?</h2><p>This deletes all spiders and progress on this device.</p>
      <div class="row-btns"><button class="btn big red" id="yes">Yes, reset</button><button class="btn big ghost" data-close>Cancel</button></div>`);
    m.el.querySelector('#yes').addEventListener('click', () => { reset(); S = load(); configure(S.settings); m.close(); go('welcome'); });
  });
}

// Questions marked "I don't know", newest first. Answers stay hidden so they can be worked out together.
function review() {
  const list = [...S.flagged].reverse();
  app.innerHTML = `${topBar('Review', 'parent')}
  <main class="screen review">
    ${list.length ? '<p class="hint-text">Work each one out together, then tap Done to take it off the list.</p>' : '<section class="card center"><h2>All done!</h2><p>There are no questions left to go over.</p></section>'}
    ${list.map((f) => `<section class="card qcard flagged" data-id="${esc(f.id)}">
      <div class="q-top"><span class="tier t${f.tier}">${TIER_NAMES[f.tier]}</span><span class="sub">${TOPIC_BY_ID[f.topic].name} · ${new Date(f.at).toLocaleDateString()}${f.times > 1 ? ` · ${f.times} times` : ''}</span></div>
      <div class="prompt">${f.prompt}</div>
      ${f.visual ? `<div class="visual">${f.visual}</div>` : ''}
      ${f.choices ? `<div class="f-choices">${f.choices.map((c) => `<span>${c}</span>`).join('')}</div>` : ''}
      <div class="steps-msg" hidden><b>How it works:</b><ol>${f.steps.map((st) => `<li>${st}</li>`).join('')}</ol><p>The answer is <b>${f.answer}</b>.</p></div>
      <div class="row-btns"><button class="btn ghost f-show">Show answer</button><button class="btn green f-done">Done ✔</button></div>
    </section>`).join('')}
  </main>`;
  bindTopBar();
  $$('.flagged').forEach((card) => {
    applyLayout(card, S.settings.stacked !== false);
    const steps = $('.steps-msg', card), show = $('.f-show', card);
    show.addEventListener('click', () => { steps.hidden = !steps.hidden; show.textContent = steps.hidden ? 'Show answer' : 'Hide answer'; sfx('tap'); });
    $('.f-done', card).addEventListener('click', () => {
      unflag(S, card.dataset.id); persist(); sfx('tap');
      if (S.flagged.length) card.remove(); else review();
    });
  });
}

// ---------- start ----------

startIcons();
go(S.spiders.length ? 'home' : 'welcome');

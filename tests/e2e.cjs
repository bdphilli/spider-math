// End-to-end walkthrough on a phone-sized screen.
// Usage: node tests/e2e.cjs [baseUrl] [screenshotDir]
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8080/';
const shots = process.argv[3] || null;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/fonts\.g/.test(m.text()) && errors.push(m.text()));
  const shot = async (n) => shots && page.screenshot({ path: `${shots}/${n}.png` });
  const closeModals = () => page.evaluate(() => document.querySelectorAll('.modal-bg [data-close]').forEach((b) => b.click()));
  const seen = new Set();

  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.fill('#pname', 'Max');
  await page.click('.starter-card[data-id="zebra"]');
  await page.click('#start');
  await page.waitForSelector('.spider-card');
  await shot('01-home');

  async function answer(correct) {
    const q = await page.evaluate(() => { const q = window.__sm.q; return { type: q.type, choices: q.choices && q.choices.map((c) => ({ ok: c.ok, key: c.key })), answer: q.answer, min: q.min, max: q.max, step: q.step, decimal: q.decimal }; });
    seen.add(q.type);
    if (q.type === 'mc') {
      const buttons = await page.$$('.choice');
      for (const b of buttons) {
        const key = await b.getAttribute('data-k');
        const ch = q.choices.find((x) => x.key === key);
        if (ch && ch.ok === correct && !(await b.isDisabled())) { await b.click(); return; }
      }
    } else if (q.type === 'number') {
      const v = correct ? (q.decimal ? q.answer.toFixed(2) : String(q.answer)) : String(q.decimal ? (q.answer + 1).toFixed(2) : q.answer + 1);
      for (const ch of v) await page.click(`.keypad [data-k="${ch}"]`);
      await page.click('[data-k="ok"]');
    } else if (q.type === 'numline') {
      const N = Math.round((q.max - q.min) / q.step);
      const i = Math.round((q.answer - q.min) / q.step) + (correct ? 0 : (q.answer < q.max ? 1 : -1));
      const box = await (await page.$('svg.numline')).boundingBox();
      const px = 18 + (i / N) * (320 - 36);
      await page.mouse.click(box.x + (px / 320) * box.width, box.y + box.height / 2);
      await page.click('#nl-ok');
    } else if (q.type === 'blocks') {
      const n = correct ? q.answer : q.answer + 1;
      const parts = { h: Math.floor(n / 100), t: Math.floor((n % 100) / 10), o: n % 10 };
      for (const [k, c] of Object.entries(parts)) for (let i = 0; i < c; i++) await page.click(`[data-b="${k}+"]`);
      await page.click('#bl-ok');
    } else if (q.type === 'coins') {
      let amt = correct ? q.answer : q.answer + 1;
      const kinds = await page.$$eval('.bank', (bs) => bs.map((b) => Number(b.dataset.v)));
      for (const c of kinds) while (amt >= c) { await page.click(`.bank[data-v="${c}"]`); amt -= c; }
      await page.click('#co-ok');
    }
  }

  // One round in every topic. Miss twice on the first question to see the hint and worked steps.
  let n = 0;
  for (const tid of ['addsub', 'place', 'mult', 'div', 'missing', 'word', 'patterns', 'money', 'measure', 'frac']) {
    await page.goto(base); await page.waitForSelector('.spider-card');
    await page.click('[data-go="topics"]');
    await page.click(`[data-topic="${tid}"]`);
    const tip = await page.$('#tip-go'); if (tip) await tip.click();
    for (let i = 0; i < 8; i++) {
      await page.waitForSelector('.qcard');
      if (i === 0) {
        await answer(false); await page.waitForSelector('.hint-msg, .steps-msg');
        if (await page.$('.hint-msg')) {
          if (tid === 'frac' || tid === 'money') await shot(`02-hint-${tid}`);
          await answer(false);
          try { await page.waitForSelector('.steps-msg', { timeout: 5000 }); } catch (e) {
            await page.screenshot({ path: 'e2e-fail.png' }); console.log('page errors:', errors);
            throw new Error(`${tid}: no worked steps after 2 misses (${JSON.stringify(await page.evaluate(() => ({ type: window.__sm.q.type, a: window.__sm.q.answer })))})`);
          }
        }
        if (tid === 'missing') await shot('03-steps');
        await page.click('#next');
        continue;
      }
      if (i === 1) await shot(`04-q-${tid}`);
      await answer(true);
      await page.waitForSelector('.ok-msg');
      await closeModals();
      await page.click('#next'); n++;
    }
    await page.waitForSelector('.results');
    if (tid === 'addsub') await shot('05-results');
  }
  console.log('answered', n, 'question types seen:', [...seen].join(', '));

  // Den, with extra silk and everything unlocked
  await page.evaluate(() => { const S = window.__sm.S; S.silk += 500; S.settings.unlockAll = true; localStorage.setItem('spiderMath.save.v1', JSON.stringify(S)); });
  await page.goto(base); await page.waitForSelector('.spider-card');
  await page.click('[data-go="den"]');
  await shot('06-den');
  await page.click('.adopt[data-id="wolf"]');
  await page.click('#use-new');
  await page.waitForSelector('.spider-card');
  await shot('07-home-wolf');

  // Battle
  await page.evaluate(() => { window.__fast = true; });
  await page.click('#battle-btn');
  await page.waitForSelector('.pred-card');
  await shot('08-pick-battle');
  await page.click('.pred-card');
  await page.waitForSelector('.arena');
  await page.waitForSelector('#guide');
  await page.waitForTimeout(500); await shot('09-guide');
  for (let i = 0; i < 3; i++) await page.click('#g-next');
  await page.waitForSelector('.modal-bg', { state: 'detached' });
  await shot('09-battle');
  for (let r = 0; r < 60; r++) {
    if (await page.$('.modal-bg')) break;
    const mv = await page.$('.move[data-m="bite"]:not([disabled])');
    if (mv) { await mv.click(); const again = await page.$('.move[data-m="bite"].sel:not([disabled])'); if (again) await again.click(); }
    await page.waitForTimeout(30);
  }
  await page.waitForSelector('.modal-bg');
  await shot('10-battle-end');
  console.log('battle result:', await page.evaluate(() => window.__sm.battle.result));

  // Spider League: build a team of 3, fight a 3-predator den with a swap
  await page.goto(base); await page.waitForSelector('.spider-card');
  await page.click('[data-go="den"]');
  for (const id of ['orb', 'crab']) { await page.click(`.adopt[data-id="${id}"]`); await page.click('.modal-bg [data-close]'); }
  await page.evaluate(async () => { const m = await import('./js/spiders.js'); const S = window.__sm.S; S.tickets = 3; S.league = { ...(S.league || {}), cleared: 2 }; S.spiders.forEach((s) => { s.level = 5; s.xp = 0; s.resting = false; s.hp = m.maxHP(s); }); localStorage.setItem('spiderMath.save.v1', JSON.stringify(S)); });
  await page.goto(base); await page.waitForSelector('#league-card');
  await shot('13-home-league');
  await page.click('#league-card');
  await page.waitForSelector('.screen.league');
  await page.click('#team-edit');
  for (let k = 0; k < 4 && (await page.$$eval('.pick-card.sel', (x) => x.length)) < 3; k++) await page.click('.pick-card:not(.sel)');
  await shot('14-team-pick');
  await page.click('#pick-done');
  await page.waitForSelector('.den-next');
  await shot('15-league');
  await page.evaluate(() => { window.__fast = true; });
  await page.click('#den-go');
  await page.waitForSelector('.lineup');
  await page.waitForSelector('#dg-go'); await shot('16-den-guide');
  await page.click('#dg-go');
  await page.waitForSelector('.modal-bg', { state: 'detached' });
  await page.waitForSelector('.move:not([disabled])');
  await shot('17-den-battle');
  // one voluntary swap
  await page.click('#swap-btn');
  await page.waitForSelector('.swap-card');
  await shot('18-swap');
  await page.click('.swap-card');
  let swaps = 0;
  for (let r = 0; r < 200; r++) {
    if (await page.$('.levelup')) break;
    const sc = await page.$('.swap-card');
    try {
      if (sc) { await sc.click({ timeout: 2000 }); swaps++; continue; }
      const mv = await page.$('.move[data-m="bite"]:not([disabled])');
      if (mv) { await mv.click({ timeout: 2000 }); const again = await page.$('.move[data-m="bite"].sel:not([disabled])'); if (again) await again.click({ timeout: 2000 }); }
    } catch (e) { /* the screen re-rendered mid-click; try again */ }
    await page.waitForTimeout(30);
  }
  if (!(await page.$('.levelup'))) {
    await page.screenshot({ path: 'e2e-fail.png' }); console.log('page errors:', errors);
    console.log(await page.evaluate(() => { const b = window.__sm.battle; return JSON.stringify({ phase: b.phase, over: b.over, needSwap: b.needSwap, foeIndex: b.foeIndex, active: b.active, meHp: b.me.hp, team: b.team.map((t) => [t.hp, t.out]), modal: !!document.querySelector('.modal-bg'), msg: document.querySelector('#msg') && document.querySelector('#msg').textContent }); }));
  }
  await page.waitForSelector('.levelup');
  await shot('19-den-end');
  console.log('den result:', await page.evaluate(() => [window.__sm.battle.result, window.__sm.battle.foeIndex, JSON.stringify(window.__sm.S.league)]), 'forced swaps:', swaps);

  // Classic switch hides the League
  await page.evaluate(() => { const S = window.__sm.S; S.settings.classic = true; localStorage.setItem('spiderMath.save.v1', JSON.stringify(S)); });
  await page.goto(base); await page.waitForSelector('.spider-card');
  if (await page.$('#league-card')) throw new Error('League card shown in classic mode');
  await page.evaluate(() => { const S = window.__sm.S; S.settings.classic = false; localStorage.setItem('spiderMath.save.v1', JSON.stringify(S)); });

  // Bonus round
  await page.goto(base); await page.waitForSelector('.spider-card');
  await page.click('[data-go="bonus"]');
  await page.click('#b-start');
  for (let i = 0; i < 5; i++) {
    const a = await page.evaluate(() => window.__sm.bq.answer);
    for (const ch of String(a)) await page.click(`.keypad [data-k="${ch}"]`);
  }
  await shot('11-bonus');
  console.log('bonus score after 5:', await page.textContent('#b-score'));

  // Grown-ups (press and hold)
  await page.goto(base); await page.waitForSelector('.spider-card');
  const pl = await page.$('#parent');
  await pl.scrollIntoViewIfNeeded();
  const bb = await pl.boundingBox();
  await page.mouse.move(bb.x + 10, bb.y + 10); await page.mouse.down(); await page.waitForTimeout(3200); await page.mouse.up();
  await page.waitForSelector('.kpis');
  await shot('12-parent');

  await browser.close();
  if (errors.length) { console.error('ERRORS:\n' + errors.join('\n')); process.exit(1); }
  console.log('e2e ok');
})();

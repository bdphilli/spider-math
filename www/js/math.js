// Math topics and question generators. Each topic has 3 tiers:
// tier 1 is about 2nd grade, tier 2 about 3rd grade, tier 3 reaches 4th grade and early algebra.
import { rand, pick, shuffle, gcd } from './util.js';
import { dotsArraySVG, groupsSVG, shareSVG, clockSVG, pieSVG, barSVG, rulerSVG, coinsRow, blocksSVG } from './visuals.js';

// ---------- helpers ----------

const big = (s) => `<span class="eq">${s}</span>`;
const money = (c) => `$${(c / 100).toFixed(2)}`;
const cents = (c) => (c < 100 ? `${c}¢` : money(c));

function numChoices(answer, distractors, fmt = (v) => String(v)) {
  const set = new Set([answer]);
  distractors.forEach((x) => Number.isFinite(x) && x >= 0 && x !== answer && set.add(x));
  let guard = 0;
  const spread = Math.max(3, Math.round(Math.abs(answer) * 0.2));
  while (set.size < 4 && guard++ < 80) {
    const v = answer + rand(-spread, spread);
    if (v >= 0) set.add(v);
  }
  return shuffle([...set].slice(0, 4).map((v) => ({ html: fmt(v), ok: v === answer, key: String(v) })));
}

function textChoices(correct, wrongs) {
  const uniq = [...new Set(wrongs.filter((w) => w !== correct))].slice(0, 3);
  return shuffle([{ html: correct, ok: true, key: correct }, ...uniq.map((w) => ({ html: w, ok: false, key: w }))]);
}

// Build a number-pad or multiple-choice question from the same pieces.
function numQ({ prompt, say, answer, visual, hint, steps, mistakes = [], distractors = [], fmt, unit, decimal, mcChance = 0.35 }) {
  mistakes = mistakes.filter((m) => m.v !== answer && Number.isFinite(m.v) && m.v >= 0);
  const asMC = Math.random() < mcChance;
  const q = { prompt, say, visual, hint, steps, answer, unit, decimal };
  if (asMC) {
    q.type = 'mc';
    q.choices = numChoices(answer, [...mistakes.map((m) => m.v), ...distractors], fmt || ((v) => (decimal ? money(Math.round(v * 100)) : String(v))));
    q.mistakes = mistakes.map((m) => ({ key: String(m.v), label: m.label }));
  } else {
    q.type = 'number';
    q.mistakes = mistakes;
  }
  return q;
}

const NAMES = ['Max', 'Mia', 'Leo', 'Ava', 'Sam', 'Zoe'];
let playerName = 'Max';
export function setPlayerName(n) { playerName = (n || '').trim() || 'Max'; NAMES[0] = playerName; }
const who = () => (Math.random() < 0.4 ? playerName : pick(NAMES));

// ---------- topics ----------

export const TOPICS = [
  {
    id: 'addsub', name: 'Add & Subtract', icon: '➕',
    tip: 'Line the numbers up by place: ones under ones, tens under tens. Add or subtract the ones first. If the ones add up to 10 or more, carry a ten. If you can\'t take away, borrow a ten.',
    gen(t) {
      const sub = Math.random() < 0.45;
      if (t === 1) {
        if (!sub && Math.random() < 0.3) {
          const a = rand(2, 14), b = rand(3, 9);
          return {
            type: 'numline', min: 0, max: 25, step: 1, labelEvery: 5, answer: a + b,
            prompt: `A jumping spider starts at <b>${a}</b> and hops <b>${b}</b> more. Tap where it lands.`,
            say: `Start at ${a} and hop ${b} more. Where does it land?`,
            hint: `Put your finger on ${a}, then count ${b} hops to the right.`,
            steps: [`Start at ${a}.`, `Count on ${b}: ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}.`, `It lands on <b>${a + b}</b>.`],
          };
        }
        const a = rand(2, 8) * 10 + rand(1, 8);
        const b = sub ? rand(1, a % 10) + 10 * rand(0, Math.floor(a / 10) - 1) : rand(1, 9 - (a % 10)) + 10 * rand(0, 8 - Math.floor(a / 10));
        const ans = sub ? a - b : a + b;
        return numQ({
          prompt: big(`${a} ${sub ? '−' : '+'} ${b} = ?`), say: `${a} ${sub ? 'minus' : 'plus'} ${b}`, answer: ans,
          hint: `Do the ones first, then the tens.`,
          steps: [`Ones: ${a % 10} ${sub ? '−' : '+'} ${b % 10} = ${sub ? (a % 10) - (b % 10) : (a % 10) + (b % 10)}`, `Tens: ${Math.floor(a / 10)} ${sub ? '−' : '+'} ${Math.floor(b / 10)} = ${sub ? Math.floor(a / 10) - Math.floor(b / 10) : Math.floor(a / 10) + Math.floor(b / 10)}`, `Answer: <b>${ans}</b>`],
          distractors: [ans + 10, ans - 10, ans + 1, ans - 1],
        });
      }
      const digits = t === 2 ? 2 : 3;
      const lo = digits === 2 ? 20 : 120, hi = digits === 2 ? 99 : 899;
      let a, b;
      if (sub) {
        do { a = rand(lo, hi); b = rand(Math.floor(lo / 2), a - 1); } while ((a % 10) >= (b % 10));
        const ans = a - b;
        const noBorrow = Number(String(a).padStart(3, '0').split('').map((d, i) => Math.abs(d - String(b).padStart(3, '0')[i])).join(''));
        return numQ({
          prompt: big(`${a} − ${b} = ?`), say: `${a} minus ${b}`, answer: ans,
          hint: `${a % 10} is smaller than ${b % 10}, so borrow a ten: the ones become ${(a % 10) + 10}.`,
          steps: [`Ones: ${a % 10} is less than ${b % 10}. Borrow 1 ten, so ${(a % 10) + 10} − ${b % 10} = ${(a % 10) + 10 - (b % 10)}.`, `Then subtract the tens${digits === 3 ? ' and hundreds' : ''} (remember one ten was borrowed).`, `${a} − ${b} = <b>${ans}</b>`],
          mistakes: noBorrow !== ans ? [{ v: noBorrow, label: 'Subtracted smaller digit from bigger (no borrowing)' }] : [],
          distractors: [ans + 10, ans - 10],
        });
      }
      do { a = rand(lo, hi); b = rand(lo, hi - (digits === 2 ? 0 : 100)); } while ((a % 10) + (b % 10) < 10 || a + b > (digits === 2 ? 198 : 999));
      const ans = a + b;
      const noCarry = ans - 10;
      return numQ({
        prompt: big(`${a} + ${b} = ?`), say: `${a} plus ${b}`, answer: ans,
        hint: `${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Write ${((a % 10) + (b % 10)) % 10} and carry the 1 ten.`,
        steps: [`Ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Write ${((a % 10) + (b % 10)) % 10}, carry 1.`, `Add the tens${digits === 3 ? ' and hundreds' : ''}, plus the carried 1.`, `${a} + ${b} = <b>${ans}</b>`],
        mistakes: [{ v: noCarry, label: 'Forgot to carry' }],
        distractors: [ans + 10, ans + 1],
      });
    },
  },

  {
    id: 'place', name: 'Place Value', icon: '🧱',
    tip: 'Each spot in a number has a value. In 352: the 3 is 3 hundreds (300), the 5 is 5 tens (50), the 2 is 2 ones (2).',
    gen(t) {
      const r = Math.random();
      if (r < 0.35) {
        const n = t === 1 ? rand(11, 99) : rand(101, t === 2 ? 599 : 999);
        return {
          type: 'blocks', answer: n,
          prompt: `Build the number <b>${n}</b> with blocks.`, say: `Build ${n} with blocks.`,
          hint: `How many hundreds, tens and ones are in ${n}?`,
          steps: [`${n} = ${n >= 100 ? `${Math.floor(n / 100)} hundreds, ` : ''}${Math.floor((n % 100) / 10)} tens and ${n % 10} ones.`, blocksSVG(n)],
        };
      }
      if (t === 3 && r < 0.6) {
        const to = pick([10, 100]);
        const n = rand(to === 10 ? 21 : 120, 980);
        const ans = Math.round(n / to) * to;
        const other = to === 10 ? Math.floor(n / 10) * 10 + (ans === Math.floor(n / 10) * 10 ? 10 : 0) : Math.floor(n / 100) * 100 + (ans === Math.floor(n / 100) * 100 ? 100 : 0);
        return numQ({
          prompt: `Round <b>${n}</b> to the nearest <b>${to}</b>.`, say: `Round ${n} to the nearest ${to}.`, answer: ans,
          hint: `Look at the ${to === 10 ? 'ones' : 'tens'} digit. 5 or more rounds up.`,
          steps: [`${n} is between ${Math.floor(n / to) * to} and ${Math.floor(n / to) * to + to}.`, `The ${to === 10 ? 'ones' : 'tens'} digit is ${to === 10 ? n % 10 : Math.floor((n % 100) / 10)}, so round ${ans > n ? 'up' : 'down'}.`, `Answer: <b>${ans}</b>`],
          mistakes: [{ v: other, label: 'Rounded the wrong way' }], mcChance: 0.5,
        });
      }
      const n = t === 1 ? rand(11, 99) : t === 2 ? rand(101, 999) : rand(1001, 9999);
      const ds = String(n).split('');
      let pos = rand(0, ds.length - 1);
      if (ds[pos] === '0') pos = 0;
      const placeName = ['ones', 'tens', 'hundreds', 'thousands'][ds.length - 1 - pos];
      const val = Number(ds[pos]) * 10 ** (ds.length - 1 - pos);
      const shown = ds.map((d, i) => (i === pos ? `<u class="hl">${d}</u>` : d)).join('');
      return numQ({
        prompt: `What is the value of the underlined digit?<div class="eq">${shown}</div>`, say: `In ${n}, what is the value of the ${ds[pos]}?`, answer: val,
        hint: `The ${ds[pos]} is in the ${placeName} place.`,
        steps: [`The ${ds[pos]} is in the <b>${placeName}</b> place.`, `${ds[pos]} ${placeName} = <b>${val}</b>`],
        mistakes: val !== Number(ds[pos]) ? [{ v: Number(ds[pos]), label: 'Gave the digit, not its value' }] : [],
        distractors: [val * 10, Math.max(1, val / 10)], mcChance: 0.5,
      });
    },
  },

  {
    id: 'mult', name: 'Multiply', icon: '✖️',
    tip: '3 × 4 means 3 groups of 4. You can count by 4s: 4, 8, 12. Switching the order (4 × 3) gives the same answer.',
    gen(t) {
      if (t === 1) {
        const b = pick([2, 5, 10, 2, 5, 3]), a = rand(2, b === 10 ? 6 : 5);
        const kind = pick(['array', 'groups']);
        return numQ({
          prompt: kind === 'array' ? `How many spider eggs? <b>${a}</b> rows of <b>${b}</b>.` : `<b>${a}</b> leaves each have <b>${b}</b> flies. How many flies?`,
          say: kind === 'array' ? `${a} rows of ${b}. How many eggs?` : `${a} leaves with ${b} flies each. How many flies?`,
          visual: kind === 'array' ? dotsArraySVG(a, b, { color: '#e8dcc0' }) : groupsSVG(a, b),
          answer: a * b, hint: `Count by ${b}s, ${a} times.`,
          steps: [`${a} groups of ${b} is ${a} × ${b}.`, `Count by ${b}s: ${Array.from({ length: a }, (_, i) => (i + 1) * b).join(', ')}.`, `Answer: <b>${a * b}</b>`],
          mistakes: [{ v: a + b, label: 'Added instead of multiplied' }],
        });
      }
      if (t === 2) {
        const a = rand(2, 10), b = rand(2, 10);
        return numQ({
          prompt: big(`${a} × ${b} = ?`), say: `${a} times ${b}`, answer: a * b,
          hint: `Use a fact you know. ${a} × ${b - 1} = ${a * (b - 1)}, then add one more ${a}.`,
          steps: [`${a} × ${b} means ${a} groups of ${b}.`, `Count by ${b}s: ${Array.from({ length: a }, (_, i) => (i + 1) * b).join(', ')}.`, `Answer: <b>${a * b}</b>`],
          mistakes: [{ v: a + b, label: 'Added instead of multiplied' }], distractors: [a * b + a, a * b - b],
        });
      }
      const a = rand(12, 49), b = rand(3, 9);
      const tens = Math.floor(a / 10) * 10, ones = a % 10;
      return numQ({
        prompt: big(`${a} × ${b} = ?`), say: `${a} times ${b}`, answer: a * b,
        hint: `Split ${a} into ${tens} + ${ones}. Multiply each part by ${b}, then add.`,
        steps: [`${tens} × ${b} = ${tens * b}`, `${ones} × ${b} = ${ones * b}`, `${tens * b} + ${ones * b} = <b>${a * b}</b>`],
        mistakes: [{ v: Math.floor(a / 10) * b * 10 + ((ones * b) % 10), label: 'Forgot to carry' }].filter((m) => m.v !== a * b),
        distractors: [a * b + 10, a * b - b],
      });
    },
  },

  {
    id: 'div', name: 'Divide', icon: '➗',
    tip: 'Division is sharing into equal groups. 12 ÷ 3 asks: if 12 flies are shared by 3 spiders, how many does each get? Think: 3 × ? = 12.',
    gen(t) {
      if (t === 1) {
        const g = pick([2, 3, 4, 5]), each = rand(2, 5);
        const total = g * each;
        return numQ({
          prompt: `<b>${total}</b> flies are shared equally by <b>${g}</b> spiders. How many flies does each spider get?`,
          say: `${total} flies shared by ${g} spiders. How many each?`, visual: shareSVG(total, g),
          answer: each, hint: `Think: ${g} × ? = ${total}.`,
          steps: [`Share ${total} into ${g} equal groups.`, `${g} × ${each} = ${total}`, `So each spider gets <b>${each}</b>.`],
          mistakes: [{ v: total - g, label: 'Subtracted instead of divided' }],
        });
      }
      if (t === 2) {
        const b = rand(2, 10), a = rand(2, 10);
        return numQ({
          prompt: big(`${a * b} ÷ ${b} = ?`), say: `${a * b} divided by ${b}`, answer: a,
          hint: `What times ${b} makes ${a * b}?`,
          steps: [`Think: ${b} × ? = ${a * b}`, `${b} × ${a} = ${a * b}`, `So ${a * b} ÷ ${b} = <b>${a}</b>`],
          distractors: [a + 1, a - 1, b],
        });
      }
      const b = rand(2, 6), q = rand(11, Math.floor(99 / b));
      const n = b * q;
      return numQ({
        prompt: big(`${n} ÷ ${b} = ?`), say: `${n} divided by ${b}`, answer: q,
        hint: `Split ${n} into parts that ${b} goes into easily, like ${b * 10} and ${n - b * 10}.`,
        steps: [`${n} = ${b * 10} + ${n - b * 10}`, `${b * 10} ÷ ${b} = 10 and ${n - b * 10} ÷ ${b} = ${q - 10}`, `10 + ${q - 10} = <b>${q}</b>`],
        distractors: [q + 1, q - 1, q + 10],
      });
    },
  },

  {
    id: 'missing', name: 'Missing Number', icon: '❓',
    tip: 'Find the hidden number by doing the opposite. In 8 + ? = 15, take away: 15 − 8 = 7. In 4 × ? = 20, divide: 20 ÷ 4 = 5. A letter like n can stand for the missing number.',
    gen(t) {
      if (t === 1) {
        const a = rand(2, 12), b = rand(2, 12);
        const kind = pick(['a+?', '?+b', 'c-?']);
        if (kind === 'c-?') {
          const c = a + b;
          return numQ({ prompt: big(`${c} − ? = ${a}`), say: `${c} minus what equals ${a}?`, answer: b, hint: `Take ${a} away from ${c}.`, steps: [`${c} − ${a} = ${b}`, `Check: ${c} − <b>${b}</b> = ${a} ✓`], mistakes: [{ v: c + a, label: 'Added instead of finding the difference' }] });
        }
        const shown = kind === 'a+?' ? `${a} + ? = ${a + b}` : `? + ${b} = ${a + b}`;
        const known = kind === 'a+?' ? a : b, ans = kind === 'a+?' ? b : a;
        return numQ({ prompt: big(shown), say: shown.replace('?', 'what').replace('+', 'plus').replace('=', 'equals'), answer: ans, hint: `Count up from ${known} to ${a + b}.`, steps: [`${a + b} − ${known} = ${ans}`, `Check: ${shown.replace('?', `<b>${ans}</b>`)} ✓`], mistakes: [{ v: a + b + known, label: 'Added both numbers' }] });
      }
      if (t === 2) {
        if (Math.random() < 0.5) {
          const a = rand(2, 10), b = rand(2, 10);
          return numQ({ prompt: big(`${a} × ? = ${a * b}`), say: `${a} times what equals ${a * b}?`, answer: b, hint: `Divide: ${a * b} ÷ ${a}.`, steps: [`${a * b} ÷ ${a} = ${b}`, `Check: ${a} × <b>${b}</b> = ${a * b} ✓`], mistakes: [{ v: a * b - a, label: 'Subtracted instead of divided' }] });
        }
        const a = rand(15, 70), b = rand(8, 29);
        return numQ({ prompt: big(`? − ${b} = ${a}`), say: `What minus ${b} equals ${a}?`, answer: a + b, hint: `Do the opposite: add ${b} back to ${a}.`, steps: [`${a} + ${b} = ${a + b}`, `Check: <b>${a + b}</b> − ${b} = ${a} ✓`], mistakes: [{ v: a - b, label: 'Subtracted instead of adding back' }] });
      }
      const n = rand(2, 12);
      const kind = pick(['n+b', 'an', 'an+b', 'an-b']);
      if (kind === 'n+b') {
        const b = rand(12, 60);
        return numQ({ prompt: `Find <i>n</i>.${big(`<i>n</i> + ${b} = ${n + b}`)}`, say: `n plus ${b} equals ${n + b}. What is n?`, answer: n, hint: `Subtract ${b} from both sides.`, steps: [`<i>n</i> = ${n + b} − ${b}`, `<i>n</i> = <b>${n}</b>`], mistakes: [{ v: n + 2 * b, label: 'Added instead of subtracting' }] });
      }
      const a = rand(2, 9);
      if (kind === 'an') {
        return numQ({ prompt: `Find <i>n</i>.${big(`${a}<i>n</i> = ${a * n}`)}<small>(${a}<i>n</i> means ${a} × <i>n</i>)</small>`, say: `${a} times n equals ${a * n}. What is n?`, answer: n, hint: `Divide ${a * n} by ${a}.`, steps: [`${a} × <i>n</i> = ${a * n}`, `<i>n</i> = ${a * n} ÷ ${a} = <b>${n}</b>`], mistakes: [{ v: a * n - a, label: 'Subtracted instead of divided' }] });
      }
      const b = rand(1, 12);
      const plus = kind === 'an+b';
      const rhs = plus ? a * n + b : a * n - b;
      if (!plus && rhs <= 0) return this.gen(t);
      return numQ({
        prompt: `Find <i>n</i>.${big(`${a}<i>n</i> ${plus ? '+' : '−'} ${b} = ${rhs}`)}`, say: `${a} n ${plus ? 'plus' : 'minus'} ${b} equals ${rhs}. What is n?`, answer: n,
        hint: `First ${plus ? 'take away' : 'add back'} ${b}, then divide by ${a}.`,
        steps: [`${plus ? 'Subtract' : 'Add'} ${b}: ${a}<i>n</i> = ${a * n}`, `Divide by ${a}: <i>n</i> = <b>${n}</b>`, `Check: ${a} × ${n} ${plus ? '+' : '−'} ${b} = ${rhs} ✓`],
        mistakes: [{ v: Math.round((plus ? rhs + b : rhs - b) / a), label: 'Undid the + or − the wrong way' }].filter((m) => m.v !== n),
      });
    },
  },

  {
    id: 'word', name: 'Word Problems', icon: '📖',
    tip: 'Read it twice. Find the question. Ask: am I putting together (+), taking away (−), making equal groups (×) or sharing (÷)?',
    gen(t) {
      const nm = who();
      const T1 = [
        () => { const a = rand(12, 45), b = rand(5, 30); return { text: `${nm}'s spider caught <b>${a}</b> flies on Monday and <b>${b}</b> on Tuesday. How many flies did it catch in all?`, ans: a + b, op: `${a} + ${b} = ${a + b}`, wrong: Math.abs(a - b), hint: '"In all" means put together: add.' }; },
        () => { const a = rand(25, 80), b = rand(5, a - 5); return { text: `A web had <b>${a}</b> dew drops. The sun dried up <b>${b}</b> of them. How many are left?`, ans: a - b, op: `${a} − ${b} = ${a - b}`, wrong: a + b, hint: '"How many are left" means take away: subtract.' }; },
        () => { const a = rand(10, 40), b = rand(5, 30); return { text: `${nm} saw <b>${a}</b> spiders in the garden and <b>${b}</b> more by the shed. How many spiders did ${nm} see?`, ans: a + b, op: `${a} + ${b} = ${a + b}`, wrong: Math.abs(a - b), hint: 'Put the two groups together.' }; },
        () => { const a = rand(30, 90), b = rand(10, a - 5); return { text: `A wolf spider ran <b>${a}</b> cm. A crab spider ran <b>${b}</b> cm. How much farther did the wolf spider run?`, ans: a - b, op: `${a} − ${b} = ${a - b}`, wrong: a + b, hint: '"How much farther" means find the difference: subtract.' }; },
      ];
      const T2 = [
        () => { const legs = 8, n = rand(3, 9); return { text: `Every spider has <b>8</b> legs. How many legs do <b>${n}</b> spiders have?`, ans: legs * n, op: `${n} × 8 = ${legs * n}`, wrong: n + 8, hint: 'Equal groups of 8: multiply.' }; },
        () => { const a = rand(20, 60), b = rand(10, 30), c = rand(5, 20); return { text: `${nm} had <b>${a}</b> silk. ${nm} earned <b>${b}</b> more, then spent <b>${c}</b>. How much silk now?`, ans: a + b - c, op: `${a} + ${b} = ${a + b}, then ${a + b} − ${c} = ${a + b - c}`, wrong: a + b + c, hint: 'Two steps: add what was earned, then take away what was spent.' }; },
        () => { const g = rand(3, 8), e = rand(3, 9); return { text: `There are <b>${g}</b> webs. Each web has <b>${e}</b> bugs stuck in it. How many bugs in all?`, ans: g * e, op: `${g} × ${e} = ${g * e}`, wrong: g + e, hint: 'Equal groups: multiply.' }; },
        () => { const e = rand(2, 9), g = rand(2, 6); return { text: `<b>${e * g}</b> baby spiders ride on <b>${g}</b> wolf spider moms. Each mom carries the same number. How many babies per mom?`, ans: e, op: `${e * g} ÷ ${g} = ${e}`, wrong: e * g - g, hint: 'Sharing equally: divide.' }; },
      ];
      const T3 = [
        () => { const p = rand(3, 6), n = rand(4, 9), d = rand(2, 9); return { text: `A spider makes <b>${n}</b> webs a week. After <b>${p}</b> weeks, a storm wrecked <b>${d}</b> of them. How many webs are left?`, ans: p * n - d, op: `${p} × ${n} = ${p * n}, then ${p * n} − ${d} = ${p * n - d}`, wrong: p * n + d, hint: 'Multiply first to find all the webs, then subtract.' }; },
        () => { const n = rand(3, 7); const legs = n * 8; return { text: `In a jar there are some spiders. ${nm} counted <b>${legs}</b> legs. How many spiders are in the jar?`, ans: n, op: `${legs} ÷ 8 = ${n}`, wrong: legs - 8, hint: 'Each spider has 8 legs. Divide.' }; },
        () => { const price = rand(3, 9), n = rand(3, 8), paid = Math.ceil((price * n + 1) / 10) * 10 + 10; return { text: `Bug snacks cost <b>${price}</b> silk each. ${nm} buys <b>${n}</b> and pays with <b>${paid}</b> silk. How much silk comes back?`, ans: paid - price * n, op: `${price} × ${n} = ${price * n}, then ${paid} − ${price * n} = ${paid - price * n}`, wrong: paid - price - n, hint: 'Find the total cost first, then subtract from what was paid.' }; },
        () => { const a = rand(4, 9), b = rand(3, 7), sh = pick([2, 3, 4]); const tot = a * b * sh; return { text: `<b>${sh}</b> spiders share <b>${a}</b> bags of flies. Each bag has <b>${b * sh}</b> flies. How many flies does each spider get?`, ans: tot / sh, op: `${a} × ${b * sh} = ${tot}, then ${tot} ÷ ${sh} = ${tot / sh}`, wrong: tot, hint: 'Find all the flies first, then share them.' }; },
      ];
      const P = pick(t === 1 ? T1 : t === 2 ? T2 : T3)();
      return numQ({
        prompt: `<p class="word">${P.text}</p>`, say: P.text.replace(/<[^>]+>/g, ''), answer: P.ans, hint: P.hint,
        steps: [P.hint, P.op, `Answer: <b>${P.ans}</b>`], mistakes: P.wrong !== P.ans ? [{ v: P.wrong, label: 'Picked the wrong operation' }] : [], mcChance: 0.3,
      });
    },
  },

  {
    id: 'patterns', name: 'Patterns', icon: '🔢',
    tip: 'Look at how each number changes to get the next one. Is it adding, subtracting, or multiplying? That change is the rule.',
    gen(t) {
      if (t === 3 && Math.random() < 0.6) {
        const a = rand(2, 5), b = rand(0, 6);
        const rule = (x) => a * x + b;
        const ins = shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3).sort((x, y) => x - y);
        const ask = rand(7, 10);
        const ruleText = `× ${a}${b ? ` + ${b}` : ''}`;
        const table = `<table class="io"><tr><th>In</th>${ins.map((x) => `<td>${x}</td>`).join('')}<td>${ask}</td></tr><tr><th>Out</th>${ins.map((x) => `<td>${rule(x)}</td>`).join('')}<td>?</td></tr></table>`;
        if (Math.random() < 0.4) {
          return {
            type: 'mc', prompt: `What is the rule?${table}`, say: 'Look at the table. What is the rule?',
            choices: textChoices(ruleText, [`× ${a + 1}`, `+ ${rule(ins[0]) - ins[0]}`, `× ${a}${b ? '' : ' + 1'}`, `× ${Math.max(2, a - 1)} + ${b + 1}`]),
            hint: `Try the rule on the first number: ${ins[0]} → ${rule(ins[0])}. Does it work for the others too?`,
            steps: [`${ins.map((x) => `${x} ${ruleText} = ${rule(x)}`).join('<br>')}`, `The rule is <b>${ruleText}</b>.`],
            mistakes: [],
          };
        }
        return numQ({
          prompt: `Find the rule, then fill in the missing output.${table}`, say: `Find the rule. What comes out when ${ask} goes in?`, answer: rule(ask),
          hint: `Try the rule on the first number: ${ins[0]} → ${rule(ins[0])}.`,
          steps: [`The rule is <b>${ruleText}</b>. Check: ${ins[0]} ${ruleText} = ${rule(ins[0])}.`, `${ask} ${ruleText} = <b>${rule(ask)}</b>`],
        });
      }
      const step = t === 1 ? pick([2, 5, 10, 3]) : pick([3, 4, 6, 7, 9, 11, 25]);
      const down = t >= 2 && Math.random() < 0.35;
      const double = t >= 2 && !down && Math.random() < 0.2;
      const start = double ? rand(1, 5) : down ? rand(step * 6, step * 6 + 40) : t === 1 ? step * rand(0, 6) : rand(1, 40);
      const seq = [start];
      for (let i = 1; i < 6; i++) seq.push(double ? seq[i - 1] * 2 : down ? seq[i - 1] - step : seq[i - 1] + step);
      const hole = t === 1 ? 5 : rand(2, 5);
      const ruleTxt = double ? 'doubles (× 2)' : down ? `goes down by ${step}` : `goes up by ${step}`;
      return numQ({
        prompt: `What number is missing?<div class="seq">${seq.map((v, i) => (i === hole ? '<b class="blank">?</b>' : `<span>${v}</span>`)).join('')}</div>`,
        say: `${seq.map((v, i) => (i === hole ? 'blank' : v)).join(', ')}. What number is missing?`, answer: seq[hole],
        hint: `Look at how ${seq[0]} changes into ${seq[1]}.`,
        steps: [`The pattern ${ruleTxt}.`, `So the missing number is <b>${seq[hole]}</b>.`],
        mistakes: [{ v: seq[hole] + (down ? -1 : 1), label: 'Off by one in the pattern' }],
      });
    },
  },

  {
    id: 'money', name: 'Money', icon: '🪙',
    tip: 'Penny 1¢, nickel 5¢, dime 10¢, quarter 25¢. Count the biggest coins first. 100¢ is the same as $1.00.',
    gen(t) {
      const r = Math.random();
      if (r < 0.35 && t <= 2) {
        const amt = t === 1 ? rand(11, 99) : rand(105, 195);
        return {
          type: 'coins', answer: amt, allowDollar: t >= 2,
          prompt: `Tap coins to make exactly <b>${cents(amt)}</b>.`, say: `Make ${amt < 100 ? `${amt} cents` : money(amt)}.`,
          hint: 'Start with the biggest coins that fit, then add smaller ones.',
          steps: [`One way: ${breakCoins(amt).map((v) => (v === 100 ? '$1' : `${v}¢`)).join(' + ')} = ${cents(amt)}.`],
        };
      }
      if (t === 1) {
        const coins = [];
        const n = rand(3, 6);
        for (let i = 0; i < n; i++) coins.push(pick([1, 5, 10, 10, 25]));
        coins.sort((a, b) => b - a);
        const tot = coins.reduce((a, b) => a + b, 0);
        return numQ({
          prompt: 'How many cents are these coins worth?', say: 'How many cents are these coins worth?', visual: coinsRow(coins), answer: tot, unit: '¢',
          hint: 'Count the biggest coins first, then count on.',
          steps: [`${coins.map((c) => `${c}¢`).join(' + ')}`, `= <b>${tot}¢</b>`], mistakes: [{ v: coins.length, label: 'Counted coins instead of their value' }],
          fmt: (v) => `${v}¢`,
        });
      }
      if (t === 2) {
        const a = rand(1, 4) * 100 + rand(1, 19) * 5, b = rand(0, 2) * 100 + rand(1, 15) * 5;
        return numQ({
          prompt: `A web costs <b>${money(a)}</b> and a bug snack costs <b>${money(b)}</b>. What is the total?`, say: `${money(a)} plus ${money(b)}. What is the total?`,
          answer: (a + b) / 100, decimal: true, unit: '$',
          hint: 'Add the cents, then add the dollars. 100 cents makes a dollar.',
          steps: [`${money(a)} + ${money(b)}`, `= <b>${money(a + b)}</b>`],
          fmt: (v) => money(Math.round(v * 100)), distractors: [(a + b + 100) / 100, (a + b - 10) / 100], mcChance: 0.4,
        });
      }
      const paid = pick([500, 1000]), cost = rand(Math.floor(paid * 0.3 / 5), Math.floor(paid * 0.9 / 5)) * 5;
      return numQ({
        prompt: `${who()} buys a bug house for <b>${money(cost)}</b> and pays with a <b>${money(paid)}</b> bill. How much change?`, say: `Cost ${money(cost)}, paid ${money(paid)}. How much change?`,
        answer: (paid - cost) / 100, decimal: true, unit: '$',
        hint: `Count up from ${money(cost)} to ${money(paid)}.`,
        steps: [`${money(paid)} − ${money(cost)}`, `= <b>${money(paid - cost)}</b>`],
        fmt: (v) => money(Math.round(v * 100)), distractors: [(paid - cost + 100) / 100, (paid - cost - 10) / 100], mcChance: 0.4,
      });
    },
  },

  {
    id: 'measure', name: 'Time & Measure', icon: '⏰',
    tip: 'The short hand shows the hour. The long hand shows minutes: count by 5s around the clock. 12 inches = 1 foot, 60 minutes = 1 hour, 100 cm = 1 meter.',
    gen(t) {
      const r = Math.random();
      const fmtT = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
      if (r < 0.45 && t <= 2) {
        const h = rand(1, 12), m = t === 1 ? pick([0, 30]) : rand(0, 11) * 5;
        const wrong = [fmtT((m ? h : h) % 12 + 1, m), fmtT(h, (m + 30) % 60), fmtT(Math.max(1, Math.round(m / 5) || 12), (h * 5) % 60)];
        return {
          type: 'mc', prompt: 'What time does the clock show?', say: 'What time does the clock show?', visual: clockSVG(h, m),
          choices: textChoices(fmtT(h, m), wrong),
          hint: 'The short hand is the hour. Count the long hand by 5s from the 12.',
          steps: [`Short hand: just past <b>${h}</b>.`, `Long hand on the ${m / 5 || 12}: ${m / 5 || 0} × 5 = ${m} minutes.`, `It is <b>${fmtT(h, m)}</b>.`],
          mistakes: [{ key: wrong[2], label: 'Mixed up the hour and minute hands' }],
        };
      }
      if (r < 0.75 && t <= 2) {
        const unit = t === 1 ? 'in' : pick(['in', 'cm']);
        const len = unit === 'in' ? rand(2, 7) : rand(3, 14);
        return numQ({
          prompt: `How long is the caterpillar?`, say: `How many ${unit === 'in' ? 'inches' : 'centimeters'} long is the caterpillar?`, visual: rulerSVG(len, unit),
          answer: len, unit: unit === 'in' ? 'in' : 'cm', hint: 'It starts at 0. Read the number where it ends.',
          steps: [`It starts at 0 and ends at ${len}.`, `It is <b>${len} ${unit === 'in' ? 'inches' : 'cm'}</b> long.`], mistakes: [{ v: len + 1, label: 'Counted tick marks instead of spaces' }],
        });
      }
      if (t === 2) {
        const h = rand(1, 9), add = rand(1, 3);
        const ans = fmtT(h + add, 0);
        return {
          type: 'mc', prompt: `Spider school starts at <b>${h}:00</b> and lasts <b>${add} hours</b>. What time does it end?`, say: `Starts at ${h} o'clock and lasts ${add} hours. When does it end?`,
          choices: textChoices(ans, [fmtT(h + add + 1, 0), fmtT(h, add * 10), fmtT(Math.max(1, h - add), 0)]),
          hint: `Count forward ${add} hours from ${h}:00.`, steps: [`${h}:00 + ${add} hours`, `= <b>${ans}</b>`],
        };
      }
      const k = pick(['ft', 'hr', 'm', 'peri', 'peri']);
      if (k === 'peri') {
        const w = rand(3, 12), h = rand(2, 9);
        return numQ({
          prompt: `A spider walks all the way around a box lid that is <b>${w} cm</b> long and <b>${h} cm</b> wide. How far does it walk?`,
          say: `A rectangle ${w} by ${h}. How far around?`, answer: 2 * (w + h), unit: 'cm',
          visual: `<svg class="qvis" viewBox="0 0 160 110" width="220"><rect x="20" y="15" width="${w * 9 + 20}" height="${h * 7 + 20}" fill="#f3e3c3" stroke="#6a4a2a" stroke-width="2"/><text x="${30 + w * 4.5}" y="11" font-size="10" text-anchor="middle">${w} cm</text><text x="${44 + w * 9}" y="${30 + h * 3.5}" font-size="10">${h} cm</text></svg>`,
          hint: 'Perimeter is the distance around: add all four sides.',
          steps: [`${w} + ${h} + ${w} + ${h}`, `= <b>${2 * (w + h)} cm</b>`], mistakes: [{ v: w * h, label: 'Found area instead of perimeter' }, { v: w + h, label: 'Added only two sides' }],
        });
      }
      const n = rand(2, 9);
      const C = { ft: ['feet', 'inches', 12], hr: ['hours', 'minutes', 60], m: ['meters', 'centimeters', 100] }[k];
      return numQ({
        prompt: `How many <b>${C[1]}</b> are in <b>${n} ${C[0]}</b>?`, say: `How many ${C[1]} in ${n} ${C[0]}?`, answer: n * C[2],
        hint: `1 ${C[0].replace(/s$/, '').replace('feet', 'foot')} = ${C[2]} ${C[1]}.`,
        steps: [`Each one is ${C[2]} ${C[1]}.`, `${n} × ${C[2]} = <b>${n * C[2]}</b>`], mistakes: [{ v: n + C[2], label: 'Added instead of multiplied' }],
      });
    },
  },

  {
    id: 'frac', name: 'Fractions', icon: '🥧',
    tip: 'A fraction is part of a whole cut into equal pieces. The bottom number says how many equal pieces. The top number says how many we have.',
    gen(t) {
      if (t === 1) {
        const d = pick([2, 3, 4, 6, 8]), n = rand(1, d - 1);
        const vis = Math.random() < 0.5 ? pieSVG(n, d) : barSVG(n, d);
        return {
          type: 'mc', prompt: 'What fraction is shaded?', say: 'What fraction is shaded?', visual: vis,
          choices: textChoices(fr(n, d), [fr(d - n, d) === fr(n, d) ? fr(n, d + 1) : fr(d - n, d), fr(d, n), fr(n, d + 2), fr(n + 1, d)]),
          hint: 'Count all the equal parts for the bottom. Count the shaded parts for the top.',
          steps: [`There are <b>${d}</b> equal parts (bottom number).`, `<b>${n}</b> are shaded (top number).`, `So it is ${fr(n, d)}.`],
          mistakes: [{ key: fr(d, n), label: 'Flipped top and bottom' }],
        };
      }
      if (t === 2) {
        if (Math.random() < 0.5) {
          const d = pick([2, 3, 4, 6, 8]), n = rand(1, d - 1);
          return {
            type: 'numline', min: 0, max: 1, d, step: 1 / d, answer: n / d, fracLabels: true,
            prompt: `Tap where <b>${fr(n, d)}</b> goes on the number line.`, say: `Where does ${n} over ${d} go?`,
            hint: `The line from 0 to 1 is cut into ${d} equal jumps. Count ${n} jumps from 0.`,
            steps: [`0 to 1 is split into ${d} equal parts.`, `Count ${n} part${n > 1 ? 's' : ''} from 0. That point is ${fr(n, d)}.`],
          };
        }
        const [a, b] = shuffle([2, 3, 4, 5, 6, 8]).slice(0, 2);
        const bigger = a < b ? a : b;
        return {
          type: 'mc', prompt: `Which is bigger?`, say: `Which is bigger, 1 over ${a} or 1 over ${b}?`,
          visual: `<div class="pair">${pieSVG(1, a, 90)}${pieSVG(1, b, 90)}</div>`,
          choices: shuffle([{ html: fr(1, a), ok: bigger === a, key: `1/${a}` }, { html: fr(1, b), ok: bigger === b, key: `1/${b}` }]),
          hint: 'The more pieces a whole is cut into, the smaller each piece is.',
          steps: [`Cut into ${Math.max(a, b)} pieces makes smaller pieces than cut into ${Math.min(a, b)}.`, `So <b>${fr(1, bigger)}</b> is bigger.`],
          mistakes: [{ key: `1/${Math.max(a, b)}`, label: 'Thought a bigger bottom number means a bigger fraction' }],
        };
      }
      const k = pick(['of', 'equiv', 'add']);
      if (k === 'of') {
        const d = pick([2, 3, 4, 5]), each = rand(2, 6), n = rand(1, d - 1);
        const total = d * each;
        return numQ({
          prompt: `What is ${fr(n, d)} of <b>${total}</b> flies?`, say: `What is ${n} over ${d} of ${total}?`, answer: n * each,
          visual: groupsSVG(d, each),
          hint: `Split ${total} into ${d} equal groups, then take ${n} of them.`,
          steps: [`${total} ÷ ${d} = ${each} in each group.`, `${n} group${n > 1 ? 's' : ''}: ${n} × ${each} = <b>${n * each}</b>`],
          mistakes: [{ v: each, label: 'Found one group only' }].filter((m) => m.v !== n * each),
        });
      }
      if (k === 'equiv') {
        const d = pick([2, 3, 4, 5]), n = rand(1, d - 1), m = rand(2, 4);
        return numQ({
          prompt: `Fill in the missing top number.<div class="eq">${fr(n, d)} = ${fr('?', d * m)}</div>`, say: `${n} over ${d} equals what over ${d * m}?`, answer: n * m,
          visual: `<div class="pair">${barSVG(n, d, 150)}${barSVG(n * m, d * m, 150)}</div>`,
          hint: `The bottom was multiplied by ${m}. Do the same to the top.`,
          steps: [`${d} × ${m} = ${d * m}`, `${n} × ${m} = <b>${n * m}</b>`], mistakes: [{ v: n + (d * m - d), label: 'Added instead of multiplied' }],
        });
      }
      const d = pick([4, 5, 6, 8, 10]), a = rand(1, d - 2), b = rand(1, d - 1 - a);
      return numQ({
        prompt: `Add the fractions.<div class="eq">${fr(a, d)} + ${fr(b, d)} = ${fr('?', d)}</div>`, say: `${a} over ${d} plus ${b} over ${d}`, answer: a + b,
        hint: 'The pieces are the same size, so just add the tops. The bottom stays the same.',
        steps: [`${a} + ${b} = ${a + b}`, `So it is ${fr(a + b, d)}.`],
      });
    },
  },
];
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export function fr(n, d) { return `<span class="frac"><span>${n}</span><span>${d}</span></span>`; }

function breakCoins(amt) {
  const out = [];
  for (const c of [100, 25, 10, 5, 1]) while (amt >= c) { out.push(c); amt -= c; }
  return out;
}

export function makeQuestion(topicId, tier) {
  const T = TOPIC_BY_ID[topicId];
  const q = T.gen(tier);
  q.topic = topicId; q.tier = tier;
  q.mistakes = (q.mistakes || []).filter((m) => !(q.type === 'mc' && q.choices.some((c) => c.ok && c.key === m.key)));
  return q;
}

// Quick facts for the timed bonus round.
export function quickFact(level = 1) {
  const op = pick(level >= 2 ? ['+', '−', '×', '×', '÷'] : ['+', '−', '+', '×']);
  const max = level >= 2 ? 10 : 6;
  let a = rand(2, level >= 2 ? 20 : 12), b = rand(1, 10), ans;
  if (op === '+') ans = a + b;
  else if (op === '−') { if (b > a) [a, b] = [b, a]; ans = a - b; }
  else if (op === '×') { a = rand(2, max); b = rand(2, max); ans = a * b; }
  else { b = rand(2, max); ans = rand(2, max); a = b * ans; }
  return { type: 'number', prompt: big(`${a} ${op} ${b} = ?`), answer: ans, say: `${a} ${op} ${b}` };
}

// ---------- answer checks ----------

export function checkAnswer(q, value) {
  if (value === null || value === undefined || (typeof value === 'number' && !Number.isFinite(value))) return { ok: false, incomplete: true };
  if (q.type === 'mc') {
    const c = q.choices.find((x) => x.key === value);
    if (c && c.ok) return { ok: true };
    const m = q.mistakes.find((x) => x.key === value);
    return { ok: false, mistake: m && m.label };
  }
  if (q.type === 'numline') {
    const ok = Math.abs(value - q.answer) < 1e-6;
    return { ok };
  }
  const ok = q.decimal ? Math.round(value * 100) === Math.round(q.answer * 100) : value === q.answer;
  if (ok) return { ok: true };
  const m = q.mistakes.find((x) => x.v === value);
  return { ok: false, mistake: m && m.label };
}

// ---------- adaptive difficulty ----------

export function topicStat(state, id) {
  if (!state.topics[id]) state.topics[id] = { attempts: 0, correct: 0, tier: state.settings.startTier || 1, maxTier: state.settings.startTier || 1, recent: [], mistakes: {}, last: null };
  return state.topics[id];
}

// Every set of 8 questions in a topic holds all three difficulties. The topic's level only shifts the ratio.
export const MIX = { 1: [6, 1, 1], 2: [3, 4, 1], 3: [2, 3, 3] }; // [easy, medium, hard]

// The next question's difficulty. Each set starts with an easy one and never has two hard ones in a row.
export function nextTier(stat) {
  if (!stat.queue || !stat.queue.length) {
    const all = MIX[stat.tier].flatMap((n, i) => Array(n).fill(i + 1));
    let set;
    do set = shuffle(all);
    while (set[0] !== 1 || set.some((v, i) => v === 3 && set[i + 1] === 3));
    stat.queue = set;
  }
  return stat.queue.shift();
}

// After each answer: 14 of the last 16 right on the first try moves up a level.
// Two "I don't know" answers or 4 misses in the last 8 moves down.
// recent holds 1 = right, 0 = miss, -1 = "I don't know".
export function record(stat, ok, mistake, unsure = false) {
  stat.attempts += 1;
  if (ok) stat.correct += 1;
  stat.last = Date.now();
  stat.recent.push(ok ? 1 : unsure ? -1 : 0);
  if (stat.recent.length > 16) stat.recent.shift();
  if (mistake) stat.mistakes[mistake] = (stat.mistakes[mistake] || 0) + 1;
  const last8 = stat.recent.slice(-8);
  const struggling = last8.filter((x) => x < 0).length >= 2 || last8.filter((x) => x < 1).length >= 4;
  let moved = 0;
  if (struggling && stat.tier > 1) moved = -1;
  else if (stat.recent.length >= 16 && stat.recent.filter((x) => x === 1).length >= 14 && stat.tier < 3) moved = 1;
  if (moved) { stat.tier += moved; stat.recent = []; stat.queue = []; }
  stat.maxTier = Math.max(stat.maxTier || 1, stat.tier);
  return moved;
}

// Stars per topic (max 3). Total stars unlock stronger spiders.
export function starsFor(stat) {
  if (!stat) return 0;
  if ((stat.maxTier || 1) >= 3 && stat.correct >= 40) return 3;
  if ((stat.maxTier || 1) >= 2 && stat.correct >= 20) return 2;
  if (stat.correct >= 8) return 1;
  return 0;
}

export const TIER_NAMES = ['', 'Easy', 'Medium', 'Hard'];

export function _gcd(a, b) { return gcd(a, b); }

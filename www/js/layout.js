// Shows plain number problems "stacked" (one number above the other, like on paper)
// instead of on one line. Only simple two-number problems are stacked: anything with
// letters, fractions or more than one operation stays on one line.

const NUM = '(\\d[\\d,]*(?:\\.\\d+)?|\\?|\\$\\d+(?:\\.\\d+)?)';
const ONE = new RegExp(`^\\s*${NUM}\\s*([+−×÷])\\s*${NUM}\\s*=\\s*${NUM}\\s*$`);

const cell = (v) => (v === '?' ? '<b class="blank">?</b>' : v);

// Turn "47 + 38 = ?" into stacked HTML, or return null if it isn't a simple problem.
export function stackEq(text) {
  const m = ONE.exec(text);
  if (!m) return null;
  const [, a, op, b, c] = m;
  if (op === '÷') {
    // Long-division "bus stop": divisor outside, number being shared inside, answer on top.
    return `<span class="stk div" aria-label="${a} divided by ${b}"><span></span><span class="stk-ans">${cell(c)}</span><span class="stk-dvs">${cell(b)}</span><span class="stk-dvd">${cell(a)}</span></span>`;
  }
  return `<span class="stk" aria-label="${text}"><span class="stk-n">${cell(a)}</span><span class="stk-n"><i class="stk-op">${op}</i>${cell(b)}</span><span class="stk-line"></span><span class="stk-n stk-res">${cell(c)}</span></span>`;
}

// Rewrite every simple ".eq" inside an element. Returns true if anything was stacked.
export function applyLayout(root, stacked) {
  let any = false;
  root.querySelectorAll('.eq').forEach((el) => {
    if (el.dataset.inline == null) {
      el.dataset.inline = el.innerHTML;
      el.dataset.plain = el.querySelector('i, .frac') ? '' : el.textContent;
    }
    const html = stacked && el.dataset.plain ? stackEq(el.dataset.plain) : null;
    el.innerHTML = html || el.dataset.inline;
    el.classList.toggle('stacked', !!html);
    if (html) any = true;
  });
  return any;
}

// True if the question has a problem that can be shown either way (so the switch is worth showing).
export function canStack(promptHtml) {
  const box = document.createElement('div');
  box.innerHTML = promptHtml;
  return [...box.querySelectorAll('.eq')].some((el) => !el.querySelector('i, .frac') && stackEq(el.textContent));
}

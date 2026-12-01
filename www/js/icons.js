// Swaps emoji in anything the app shows for matching line icons (see icon-data.js).
// Game text keeps its emoji in the code, so read-aloud and tests are unchanged; only the screen changes.
import { ICONS, EMOJI } from './icon-data.js';

export function icon(name, tone = '', cls = '') {
  const body = ICONS[name];
  if (!body) return '';
  return `<svg class="ic ic-${name}${tone ? ' t-' + tone : ''}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

const keys = Object.keys(EMOJI).sort((a, b) => b.length - a.length);
const RE = new RegExp(`(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\uFE0F?`, 'gu');
const TEST = new RegExp(RE.source, 'u');
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'TITLE', 'svg']);
const SVG_NS = 'http://www.w3.org/2000/svg';

function swapText(node) {
  const p = node.parentNode;
  if (!p || SKIP.has(p.nodeName) || p.namespaceURI === SVG_NS || (p.closest && p.closest('svg'))) return;
  const text = node.nodeValue;
  if (!TEST.test(text)) return;
  const frag = document.createDocumentFragment();
  let last = 0;
  text.replace(RE, (m, e, i) => {
    if (i > last) frag.appendChild(document.createTextNode(text.slice(last, i)));
    const [name, tone] = EMOJI[e];
    const t = document.createElement('template');
    t.innerHTML = icon(name, tone);
    frag.appendChild(t.content);
    last = i + m.length;
    return m;
  });
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  p.replaceChild(frag, node);
}

export function iconize(root) {
  if (root.nodeType === 3) return swapText(root);
  if (root.nodeType !== 1 || SKIP.has(root.nodeName) || root.namespaceURI === SVG_NS) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const list = [];
  while (walker.nextNode()) list.push(walker.currentNode);
  list.forEach(swapText);
}

// Plain text (button labels, alerts) without emoji.
export function plain(text) { return String(text).replace(RE, '').replace(/\s{2,}/g, ' ').trim(); }

export function startIcons() {
  iconize(document.body);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') swapText(m.target);
      else m.addedNodes.forEach(iconize);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

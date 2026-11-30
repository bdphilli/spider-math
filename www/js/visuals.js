// Small SVG pictures used inside math questions.

export function dotsArraySVG(rows, cols, { color = '#7a5a3a', size = 220 } = {}) {
  const g = 22, w = cols * g + 10, h = rows * g + 10;
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${c * g + 16}" cy="${r * g + 16}" r="8" fill="${color}"/><circle cx="${c * g + 13}" cy="${r * g + 13}" r="2.4" fill="#fff" opacity="0.5"/>`;
  return `<svg class="qvis" viewBox="0 0 ${w + 2} ${h + 2}" width="${Math.min(size, (w + 2) * 1.2)}">${s}</svg>`;
}

// groups of flies on leaves
export function groupsSVG(groups, each) {
  const cols = Math.min(groups, 5);
  const rows = Math.ceil(groups / 5);
  const cw = 70, ch = 64;
  let s = '';
  for (let i = 0; i < groups; i++) {
    const x = (i % 5) * cw + 4, y = Math.floor(i / 5) * ch + 4;
    s += `<ellipse cx="${x + 31}" cy="${y + 28}" rx="30" ry="26" fill="#cfe6b0" stroke="#7aa65a"/>`;
    for (let k = 0; k < each; k++) {
      const a = (k / each) * Math.PI * 2, r = each > 1 ? 14 : 0;
      s += `<text x="${x + 31 + Math.cos(a) * r}" y="${y + 33 + Math.sin(a) * r}" font-size="13" text-anchor="middle">🪰</text>`;
    }
  }
  return `<svg class="qvis" viewBox="0 0 ${cols * cw + 8} ${rows * ch + 8}" width="${Math.min(320, cols * cw * 1.1)}">${s}</svg>`;
}

// sharing: a pile of flies on top, and one empty leaf per spider below
export function shareSVG(total, groups) {
  const perRow = Math.min(total, 10), fRows = Math.ceil(total / 10);
  const fw = 22, fh = 22, cw = 70, top = fRows * fh + 14;
  const cols = Math.min(groups, 5), rows = Math.ceil(groups / 5);
  const w = Math.max(perRow * fw, cols * cw) + 8;
  let s = '';
  const fx0 = (w - perRow * fw) / 2;
  for (let i = 0; i < total; i++) {
    s += `<text x="${fx0 + (i % 10) * fw + fw / 2}" y="${Math.floor(i / 10) * fh + 18}" font-size="16" text-anchor="middle">🪰</text>`;
  }
  s += `<path d="M${w / 2 - 6} ${top - 10}l6 7l6 -7" stroke="#7aa65a" stroke-width="2.5" fill="none"/>`;
  const gx0 = (w - cols * cw) / 2;
  for (let i = 0; i < groups; i++) {
    const x = gx0 + (i % 5) * cw + 4, y = top + Math.floor(i / 5) * 64 + 4;
    s += `<ellipse cx="${x + 31}" cy="${y + 28}" rx="30" ry="26" fill="#cfe6b0" stroke="#7aa65a"/><text x="${x + 31}" y="${y + 36}" font-size="20" text-anchor="middle">🕷️</text>`;
  }
  const h = top + rows * 64 + 8;
  return `<svg class="qvis" viewBox="0 0 ${w} ${h}" width="${Math.min(320, w * 1.1)}">${s}</svg>`;
}

export function clockSVG(h, m, size = 170) {
  let s = '<circle cx="50" cy="50" r="47" fill="#fffdf6" stroke="#5a4632" stroke-width="3"/>';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    s += `<text x="${50 + Math.cos(a) * 37}" y="${54 + Math.sin(a) * 37}" font-size="10" text-anchor="middle" font-weight="700" fill="#3a2c20">${i}</text>`;
  }
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const r1 = i % 5 ? 44 : 41;
    s += `<line x1="${50 + Math.cos(a) * r1}" y1="${50 + Math.sin(a) * r1}" x2="${50 + Math.cos(a) * 46}" y2="${50 + Math.sin(a) * 46}" stroke="#5a4632" stroke-width="${i % 5 ? 0.6 : 1.4}"/>`;
  }
  const ha = ((h % 12) + m / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const ma = (m / 60) * Math.PI * 2 - Math.PI / 2;
  s += `<line x1="50" y1="50" x2="${50 + Math.cos(ha) * 22}" y2="${50 + Math.sin(ha) * 22}" stroke="#2a1e14" stroke-width="4.5" stroke-linecap="round"/>`;
  s += `<line x1="50" y1="50" x2="${50 + Math.cos(ma) * 34}" y2="${50 + Math.sin(ma) * 34}" stroke="#a0522d" stroke-width="2.6" stroke-linecap="round"/>`;
  s += '<circle cx="50" cy="50" r="3" fill="#2a1e14"/>';
  return `<svg class="qvis" viewBox="0 0 100 100" width="${size}" height="${size}">${s}</svg>`;
}

export function pieSVG(n, d, size = 140) {
  if (d === 1) return `<svg class="qvis" viewBox="0 0 100 100" width="${size}"><circle cx="50" cy="50" r="46" fill="${n ? '#e0a33a' : '#fff'}" stroke="#5a4632" stroke-width="2"/></svg>`;
  let s = '';
  for (let i = 0; i < d; i++) {
    const a0 = (i / d) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / d) * Math.PI * 2 - Math.PI / 2;
    const large = 1 / d > 0.5 ? 1 : 0;
    s += `<path d="M50 50L${50 + Math.cos(a0) * 46} ${50 + Math.sin(a0) * 46}A46 46 0 ${large} 1 ${50 + Math.cos(a1) * 46} ${50 + Math.sin(a1) * 46}Z" fill="${i < n ? '#e0a33a' : '#fffaf0'}" stroke="#5a4632" stroke-width="2"/>`;
  }
  return `<svg class="qvis" viewBox="0 0 100 100" width="${size}">${s}</svg>`;
}

export function barSVG(n, d, width = 260) {
  const w = 240 / d;
  let s = '';
  for (let i = 0; i < d; i++) s += `<rect x="${10 + i * w}" y="8" width="${w}" height="44" fill="${i < n ? '#e0a33a' : '#fffaf0'}" stroke="#5a4632" stroke-width="2"/>`;
  return `<svg class="qvis" viewBox="0 0 260 60" width="${width}">${s}</svg>`;
}

// a caterpillar (or twig) lying on a ruler
export function rulerSVG(len, unit = 'in', width = 320) {
  const max = unit === 'in' ? 8 : 15;
  const px = 280 / max;
  let s = `<rect x="10" y="40" width="290" height="34" rx="3" fill="#f3d68a" stroke="#8a6a2a"/>`;
  for (let i = 0; i <= max; i++) {
    s += `<line x1="${14 + i * px}" y1="40" x2="${14 + i * px}" y2="56" stroke="#5a4020" stroke-width="1.5"/><text x="${14 + i * px}" y="69" font-size="9" text-anchor="middle" fill="#3a2a10">${i}</text>`;
    if (unit === 'in' && i < max) s += `<line x1="${14 + (i + 0.5) * px}" y1="40" x2="${14 + (i + 0.5) * px}" y2="49" stroke="#5a4020"/>`;
  }
  s += `<text x="292" y="52" font-size="8" text-anchor="end" fill="#5a4020">${unit === 'in' ? 'inches' : 'cm'}</text>`;
  const L = len * px;
  s += `<rect x="14" y="20" width="${L}" height="14" rx="7" fill="#7cb342" stroke="#4a7a22"/>`;
  for (let x = 20; x < 14 + L - 6; x += 9) s += `<circle cx="${x}" cy="27" r="3" fill="#9ccc65"/>`;
  s += `<circle cx="${14 + L - 4}" cy="25" r="7" fill="#558b2f"/><circle cx="${14 + L - 2}" cy="23" r="1.6" fill="#fff"/>`;
  return `<svg class="qvis" viewBox="0 0 310 78" width="${width}">${s}</svg>`;
}

export const COINS = {
  1: { name: 'penny', label: '1¢', color: '#c7783a', r: 15 },
  5: { name: 'nickel', label: '5¢', color: '#b9bcc0', r: 17 },
  10: { name: 'dime', label: '10¢', color: '#d4d7da', r: 13.5 },
  25: { name: 'quarter', label: '25¢', color: '#c9ccd0', r: 19 },
  100: { name: 'dollar', label: '$1', color: '#9cc79a', r: 20, bill: true },
};

export function coinSVG(v, size = 44) {
  const c = COINS[v];
  if (c.bill) return `<svg class="coin" viewBox="0 0 70 40" width="${size * 1.5}" height="${size * 0.86}"><rect x="2" y="2" width="66" height="36" rx="4" fill="${c.color}" stroke="#4a7a4a" stroke-width="2"/><circle cx="35" cy="20" r="11" fill="#cfe5cc" stroke="#4a7a4a"/><text x="35" y="25" font-size="13" font-weight="800" text-anchor="middle" fill="#2a4a2a">$1</text></svg>`;
  const s = (c.r / 20) * size;
  return `<svg class="coin" viewBox="0 0 44 44" width="${s}" height="${s}"><circle cx="22" cy="22" r="20" fill="${c.color}" stroke="#6a6a6a" stroke-width="2"/><circle cx="22" cy="22" r="16" fill="none" stroke="#fff" stroke-opacity="0.45"/><text x="22" y="27" font-size="${v === 25 ? 12 : 13}" font-weight="800" text-anchor="middle" fill="#3a3a3a">${c.label}</text></svg>`;
}

export function coinsRow(list) {
  return `<div class="coins-row">${list.map((v) => coinSVG(v, 46)).join('')}</div>`;
}

// base-ten blocks picture for a number
export function blocksSVG(n) {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  let s = '', x = 4;
  for (let i = 0; i < h; i++) {
    s += `<g transform="translate(${x} 4)">`;
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) s += `<rect x="${c * 5}" y="${r * 5}" width="5" height="5" fill="#4f9de0" stroke="#1f5a90" stroke-width="0.4"/>`;
    s += '</g>'; x += 56;
  }
  for (let i = 0; i < t; i++) {
    for (let r = 0; r < 10; r++) s += `<rect x="${x}" y="${4 + r * 5}" width="5" height="5" fill="#ef9a3a" stroke="#9a5a10" stroke-width="0.4"/>`;
    x += 8;
  }
  x += 4;
  for (let i = 0; i < o; i++) s += `<rect x="${x + (i % 2) * 7}" y="${34 + Math.floor(i / 2) * -7 + 14}" width="6" height="6" fill="#7cc46a" stroke="#2e7a22" stroke-width="0.5"/>`;
  x += 18;
  return `<svg class="qvis" viewBox="0 0 ${x} 58" width="${Math.min(330, x * 1.6)}">${s}</svg>`;
}

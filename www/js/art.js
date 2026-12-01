import { PHOTOS } from './photos.js';
// Illustrated, true-to-life spider and predator art, drawn as SVG.
// Spiders are drawn top-down (the way you would see one on a leaf).
import { seeded, nextId } from './util.js';

const deg = (d) => (d * Math.PI) / 180;
const f = (n) => Math.round(n * 10) / 10;

// ---------- spider looks (colors and shapes are based on the real species) ----------

export const LOOKS = {
  zebra: {
    zoom: 1.9, ceph: [11, 10], abd: [11, 14], shape: 'oval', leg: 34, legW: 3.4, pairs: [1, 0.8, 0.75, 0.95],
    c: { ceph: '#2a2622', cephHi: '#5a524a', abd: '#1f1c1a', abdHi: '#4b4540', leg: '#3a332d', band: '#e8e2d6', hair: '#d9d2c4' },
    pattern: 'zebra', hair: 0.9, eyes: 'jumper', fangs: 'small', palps: 'fluffy',
  },
  orb: {
    zoom: 1.35, ceph: [11, 12], abd: [21, 23], shape: 'round', leg: 52, legW: 3.2, pairs: [1.1, 1, 0.7, 0.9],
    c: { ceph: '#8a5a32', cephHi: '#c08a58', abd: '#a8683a', abdHi: '#d79a62', abdDark: '#5e3618', leg: '#9b6a3e', band: '#4a2c16', hair: '#e0c29c' },
    pattern: 'cross', hair: 0.6, eyes: 'small', fangs: 'small',
  },
  crab: {
    zoom: 1.3, ceph: [13, 12], abd: [20, 19], shape: 'wide', leg: 50, legW: 3.6, pairs: [1.35, 1.25, 0.55, 0.6], crab: true,
    c: { ceph: '#e9d24a', cephHi: '#fbf0a0', abd: '#f1dc4c', abdHi: '#fff6b0', stripe: '#c8402e', leg: '#e6cf54', band: '#d9b93a', hair: '#fff3b8' },
    pattern: 'crab', hair: 0.15, eyes: 'small', fangs: 'small',
  },
  wolf: {
    zoom: 1.12, ceph: [15, 17], abd: [16, 21], shape: 'oval', leg: 62, legW: 4.6, pairs: [1, 0.95, 0.85, 1.12],
    c: { ceph: '#5b4630', cephHi: '#8c7454', abd: '#5a432c', abdHi: '#87694a', abdDark: '#2d2116', stripe: '#b39d7a', leg: '#6a5238', band: '#3a2b1c', hair: '#b8a27e' },
    pattern: 'wolf', hair: 1, eyes: 'wolf', fangs: 'medium',
  },
  golden: {
    zoom: 0.98, ceph: [11, 12], abd: [14, 34], shape: 'long', leg: 78, legW: 2.8, pairs: [1.15, 1.05, 0.65, 1],
    c: { ceph: '#d8d2c0', cephHi: '#f6f2e6', abd: '#c9b24a', abdHi: '#efe08c', spot: '#f7f3e2', leg: '#b8642a', band: '#2a1c12', hair: '#1c140e' },
    pattern: 'golden', hair: 0.55, tufts: true, eyes: 'small', fangs: 'small',
  },
  recluse: {
    zoom: 1.12, ceph: [13, 15], abd: [15, 19], shape: 'oval', leg: 66, legW: 2.8, pairs: [1, 1.08, 0.95, 1.12],
    c: { ceph: '#b48a5e', cephHi: '#dcb88e', abd: '#a98864', abdHi: '#cfb08a', violin: '#5a3a20', leg: '#b08a62', band: '#a07a52', hair: '#d8c3a4' },
    pattern: 'recluse', hair: 0.35, eyes: 'six', fangs: 'small',
  },
  widow: {
    zoom: 1.22, ceph: [11, 12], abd: [23, 25], shape: 'round', leg: 66, legW: 2.6, pairs: [1.2, 0.95, 0.75, 1.05],
    c: { ceph: '#141214', cephHi: '#4a464c', abd: '#0e0c0e', abdHi: '#5a565e', red: '#d8202a', leg: '#151315', band: '#151315', hair: '#3a363a' },
    pattern: 'widow', hair: 0.1, glossy: true, eyes: 'small', fangs: 'small',
  },
  goliath: {
    zoom: 0.95, ceph: [22, 24], abd: [23, 27], shape: 'oval', leg: 70, legW: 8.5, pairs: [1, 0.95, 0.9, 1.05],
    c: { ceph: '#5a3e26', cephHi: '#8c6844', abd: '#4e3420', abdHi: '#7e5a38', leg: '#4d3522', band: '#6e5236', hair: '#c9a46e' },
    pattern: 'goliath', hair: 1.8, longHair: true, eyes: 'tarantula', fangs: 'big',
  },
  wandering: {
    zoom: 0.92, ceph: [16, 19], abd: [17, 23], shape: 'oval', leg: 78, legW: 4.4, pairs: [1.1, 1, 0.9, 1.08],
    c: { ceph: '#6e5a44', cephHi: '#9c856a', abd: '#68523c', abdHi: '#988066', abdDark: '#2a2018', stripe: '#c2ad8c', leg: '#6a5642', band: '#201812', hair: '#b9a585' },
    pattern: 'wandering', hair: 0.9, eyes: 'wolf', fangs: 'medium',
  },
  funnel: {
    zoom: 1.12, ceph: [18, 19], abd: [19, 23], shape: 'oval', leg: 62, legW: 5.6, pairs: [1, 0.92, 0.88, 1.05],
    c: { ceph: '#121014', cephHi: '#55505c', abd: '#2a1c24', abdHi: '#4c3844', leg: '#1a171c', band: '#1a171c', hair: '#3e3640' },
    pattern: 'funnel', hair: 0.35, glossy: true, eyes: 'tarantula', fangs: 'big', spinnerets: true,
  },
  peacock: {
    zoom: 1.9, ceph: [10, 10], abd: [12, 12], shape: 'wide', leg: 30, legW: 3, pairs: [1, 0.85, 0.8, 1.15],
    c: { ceph: '#2a2420', cephHi: '#5a4e44', abd: '#c8402a', abdHi: '#f07a4a', leg: '#5a4a3e', band: '#e8e0d0', hair: '#e8ddc8', teal: '#22a6c4', blue: '#2a58c8', orange: '#f2a43a' },
    pattern: 'peacock', hair: 0.5, eyes: 'jumper', fangs: 'small', palps: 'fluffy',
  },
  redknee: {
    zoom: 0.98, ceph: [20, 21], abd: [21, 24], shape: 'oval', leg: 64, legW: 7.5, pairs: [1, 0.95, 0.9, 1.05],
    c: { ceph: '#2a221c', cephHi: '#6a5a4a', rim: '#d8a060', abd: '#1e1814', abdHi: '#4a3e36', leg: '#1c1714', band: '#e8742a', hair: '#c9a27a' },
    pattern: 'redknee', hair: 1.5, longHair: true, eyes: 'tarantula', fangs: 'big',
  },
  rose: {
    zoom: 1.0, ceph: [19, 20], abd: [20, 23], shape: 'oval', leg: 62, legW: 7, pairs: [1, 0.95, 0.9, 1.05],
    c: { ceph: '#8a5a4a', cephHi: '#d49a8a', abd: '#4a3a30', abdHi: '#7a6252', leg: '#3e3028', band: '#a87a6a', hair: '#e0aa98' },
    pattern: 'tarantula', hair: 1.6, longHair: true, eyes: 'tarantula', fangs: 'big',
  },
  greenbottle: {
    zoom: 1.0, ceph: [18, 19], abd: [19, 22], shape: 'oval', leg: 62, legW: 6.5, pairs: [1, 0.95, 0.9, 1.05],
    c: { ceph: '#3f8a6a', cephHi: '#9ad6b4', abd: '#e07a2a', abdHi: '#f7b070', leg: '#2850b8', band: '#1a347a', hair: '#ffbe80' },
    pattern: 'tarantula', hair: 1.4, longHair: true, eyes: 'tarantula', fangs: 'big',
  },
  huntsman: {
    zoom: 1.0, ceph: [16, 17], abd: [15, 20], shape: 'oval', leg: 70, legW: 4.4, pairs: [1.25, 1.35, 1.15, 1.05], crab: true,
    c: { ceph: '#7a5a3a', cephHi: '#a88660', abd: '#6e5034', abdHi: '#9c7a56', abdDark: '#3a2818', leg: '#7a5c3c', band: '#4a3420', hair: '#c8aa84' },
    pattern: 'huntsman', hair: 0.8, eyes: 'small', fangs: 'medium',
  },
  salmon: {
    zoom: 0.95, ceph: [22, 24], abd: [23, 27], shape: 'oval', leg: 70, legW: 8.5, pairs: [1, 0.95, 0.9, 1.05],
    c: { ceph: '#3a2e28', cephHi: '#6e5e54', abd: '#2e2420', abdHi: '#5a4a40', leg: '#2a221e', band: '#e8a090', hair: '#f0a898' },
    pattern: 'tarantula', hair: 1.9, longHair: true, eyes: 'tarantula', fangs: 'big',
  },
  bigboy: {
    zoom: 0.94, ceph: [22, 24], abd: [23, 27], shape: 'oval', leg: 70, legW: 8.8, pairs: [1, 0.95, 0.9, 1.05],
    c: { ceph: '#4a2c4a', cephHi: '#9a6a9a', abd: '#2a1c22', abdHi: '#5a3e48', leg: '#2a1a24', band: '#b07a5a', hair: '#c88a6a' },
    pattern: 'tarantula', hair: 1.8, longHair: true, eyes: 'tarantula', fangs: 'big',
  },
  gooty: {
    zoom: 1.0, ceph: [17, 18], abd: [17, 23], shape: 'oval', leg: 70, legW: 5.6, pairs: [1, 0.95, 0.9, 1.05],
    c: { ceph: '#6a7fa8', cephHi: '#b8c8e8', abd: '#3c4c70', abdHi: '#8aa0c8', abdDark: '#1a2238', spot: '#e8eef8', leg: '#2f5fd0', band: '#f2d13a', hair: '#cfe0ff' },
    pattern: 'gooty', hair: 0.8, glossy: true, eyes: 'tarantula', fangs: 'big',
  },
};

function seg(p0, ang, len) { return [p0[0] + Math.cos(deg(ang)) * len, p0[1] + Math.sin(deg(ang)) * len]; }

function taper(p0, p1, w0, w1) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const a = [p0[0] + nx * w0 / 2, p0[1] + ny * w0 / 2], b = [p1[0] + nx * w1 / 2, p1[1] + ny * w1 / 2];
  const c = [p1[0] - nx * w1 / 2, p1[1] - ny * w1 / 2], d = [p0[0] - nx * w0 / 2, p0[1] - ny * w0 / 2];
  return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}L${f(d[0])} ${f(d[1])}Z`;
}

function hairs(rng, p0, p1, w0, w1, n, len, color, op = 0.85) {
  let s = '';
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  for (let i = 0; i < n; i++) {
    const t = rng();
    const side = rng() < 0.5 ? -1 : 1;
    const w = (w0 + (w1 - w0) * t) / 2;
    const x = p0[0] + dx * t + nx * w * side * 0.9, y = p0[1] + dy * t + ny * w * side * 0.9;
    const l = len * (0.6 + rng() * 0.7);
    const ex = x + (nx * side * 0.8 + ux * 0.6) * l, ey = y + (ny * side * 0.8 + uy * 0.6) * l;
    s += `M${f(x)} ${f(y)}L${f(ex)} ${f(ey)}`;
  }
  return n ? `<path d="${s}" stroke="${color}" stroke-width="0.55" stroke-linecap="round" opacity="${op}" fill="none"/>` : '';
}

// One leg on the right side, drawn as three tapered segments with joints.
function leg(L, rng, start, a, b, len, w, isPalp = false) {
  const lens = isPalp ? [0.5, 0.5] : [0.36, 0.34, 0.3];
  const angs = isPalp ? [a, a + b] : [a, a + b, a + b * 1.7];
  let p = start, out = '', hair = '';
  let wi = w;
  lens.forEach((k, i) => {
    const q = seg(p, angs[i], len * k);
    const wo = wi * (i === lens.length - 1 ? 0.42 : 0.82);
    out += `<path d="${taper(p, q, wi, wo)}" fill="url(#${L.id}-leg)" stroke="${L.c.band}" stroke-opacity="0.45" stroke-width="0.5"/>`;
    // banding near each joint
    if (L.c.band && L.c.band !== L.c.leg && !isPalp) {
      const m = [p[0] + (q[0] - p[0]) * 0.72, p[1] + (q[1] - p[1]) * 0.72];
      out += `<path d="${taper(m, q, wi * 0.9 + (wo - wi) * 0.72, wo)}" fill="${L.c.band}" opacity="0.9"/>`;
    }
    // glossy highlight line
    out += `<path d="M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}" stroke="#fff" stroke-opacity="${L.glossy ? 0.28 : 0.12}" stroke-width="${f(wi * 0.22)}" stroke-linecap="round" transform="translate(${f(-wi * 0.15)},${f(-wi * 0.15)})"/>`;
    if (L.hair) hair += hairs(rng, p, q, wi, wo, Math.round(L.hair * len * k * 0.9), Math.max(1.6, w * 0.55), L.c.hair);
    if (L.tufts && i === 0) out += `<path d="${taper(seg(p, angs[i], len * k * 0.55), q, wi * 2.2, wo * 2)}" fill="${L.c.hair}" opacity="0.75"/>`;
    if (i < lens.length - 1) out += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(wo * 0.55)}" fill="${L.c.band}"/>`;
    p = q; wi = wo;
  });
  return out + hair;
}

function ellipsePath(cx, cy, rx, ry) {
  return `M${f(cx - rx)} ${f(cy)}A${rx} ${ry} 0 1 0 ${f(cx + rx)} ${f(cy)}A${rx} ${ry} 0 1 0 ${f(cx - rx)} ${f(cy)}Z`;
}

function abdomenPath(L, cx, cy, rx, ry) {
  if (L.shape === 'wide') {
    const t = cy - ry, b = cy + ry;
    return `M0 ${f(t)}C${f(rx * 0.7)} ${f(t)} ${f(rx * 1.05)} ${f(cy - ry * 0.1)} ${f(rx)} ${f(cy + ry * 0.45)}C${f(rx * 0.95)} ${f(b)} ${f(rx * 0.3)} ${f(b)} 0 ${f(b)}C${f(-rx * 0.3)} ${f(b)} ${f(-rx * 0.95)} ${f(b)} ${f(-rx)} ${f(cy + ry * 0.45)}C${f(-rx * 1.05)} ${f(cy - ry * 0.1)} ${f(-rx * 0.7)} ${f(t)} 0 ${f(t)}Z`;
  }
  return ellipsePath(cx, cy, rx, ry);
}

function abdomenPattern(L, cx, cy, rx, ry, rng) {
  const c = L.c;
  let s = '';
  switch (L.pattern) {
    case 'zebra':
      for (let i = 0; i < 3; i++) {
        const y = cy - ry * 0.55 + i * ry * 0.55;
        s += `<path d="M${f(-rx)} ${f(y + ry * 0.18)}Q0 ${f(y - ry * 0.28)} ${f(rx)} ${f(y + ry * 0.18)}" stroke="${c.band}" stroke-width="${f(ry * 0.2)}" fill="none" opacity="0.95"/>`;
      }
      break;
    case 'cross': {
      s += `<path d="M0 ${f(cy - ry * 0.95)}C${f(rx * 0.7)} ${f(cy - ry * 0.5)} ${f(rx * 0.55)} ${f(cy + ry * 0.4)} 0 ${f(cy + ry * 0.98)}C${f(-rx * 0.55)} ${f(cy + ry * 0.4)} ${f(-rx * 0.7)} ${f(cy - ry * 0.5)} 0 ${f(cy - ry * 0.95)}Z" fill="${c.abdDark}" opacity="0.55"/>`;
      const dots = [[0, -0.7], [0, -0.48], [0, -0.26], [0, -0.04], [0, 0.2], [-0.24, -0.4], [0.24, -0.4], [-0.42, -0.36], [0.42, -0.36]];
      dots.forEach(([x, y]) => { s += `<circle cx="${f(x * rx)}" cy="${f(cy + y * ry)}" r="${f(rx * 0.07)}" fill="#fbf4e6"/>`; });
      for (let i = 0; i < 4; i++) {
        const y = cy + ry * (0.1 + i * 0.2);
        s += `<path d="M${f(-rx * 0.55)} ${f(y)}L0 ${f(y + ry * 0.1)}L${f(rx * 0.55)} ${f(y)}" stroke="${c.abdDark}" stroke-width="1.3" fill="none" opacity="0.6"/>`;
      }
      break;
    }
    case 'crab':
      s += `<path d="M${f(-rx * 0.55)} ${f(cy - ry * 0.6)}Q${f(-rx * 0.95)} ${f(cy + ry * 0.2)} ${f(-rx * 0.5)} ${f(cy + ry * 0.85)}" stroke="${c.stripe}" stroke-width="${f(rx * 0.13)}" fill="none" opacity="0.85" stroke-linecap="round"/>`;
      s += `<path d="M${f(rx * 0.55)} ${f(cy - ry * 0.6)}Q${f(rx * 0.95)} ${f(cy + ry * 0.2)} ${f(rx * 0.5)} ${f(cy + ry * 0.85)}" stroke="${c.stripe}" stroke-width="${f(rx * 0.13)}" fill="none" opacity="0.85" stroke-linecap="round"/>`;
      break;
    case 'wolf':
    case 'wandering': {
      s += `<path d="M0 ${f(cy - ry * 0.9)}C${f(rx * 0.28)} ${f(cy - ry * 0.5)} ${f(rx * 0.22)} ${f(cy)} 0 ${f(cy + ry * 0.2)}C${f(-rx * 0.22)} ${f(cy)} ${f(-rx * 0.28)} ${f(cy - ry * 0.5)} 0 ${f(cy - ry * 0.9)}Z" fill="${c.abdDark}" opacity="0.75"/>`;
      for (let i = 0; i < 4; i++) {
        const y = cy + ry * (0.15 + i * 0.19);
        const w = rx * (0.7 - i * 0.12);
        s += `<path d="M${f(-w)} ${f(y - ry * 0.06)}L0 ${f(y + ry * 0.08)}L${f(w)} ${f(y - ry * 0.06)}" stroke="${c.abdDark}" stroke-width="${f(ry * 0.07)}" fill="none" opacity="0.7"/>`;
      }
      if (L.pattern === 'wandering') {
        [[-0.45, -0.35], [0.45, -0.35], [-0.38, 0.05], [0.38, 0.05]].forEach(([x, y]) => {
          s += `<circle cx="${f(x * rx)}" cy="${f(cy + y * ry)}" r="${f(rx * 0.12)}" fill="${c.abdDark}" opacity="0.8"/><circle cx="${f(x * rx * 1.25)}" cy="${f(cy + y * ry + 2)}" r="${f(rx * 0.06)}" fill="${c.stripe}" opacity="0.8"/>`;
        });
      }
      break;
    }
    case 'golden':
      for (let row = -1; row <= 1; row += 2) {
        for (let i = 0; i < 6; i++) {
          const y = cy - ry * 0.75 + i * ry * 0.28;
          s += `<ellipse cx="${f(row * rx * 0.42)}" cy="${f(y)}" rx="${f(rx * 0.16)}" ry="${f(ry * 0.07)}" fill="${c.spot}" opacity="0.85"/>`;
        }
      }
      s += `<ellipse cx="0" cy="${f(cy + ry * 0.6)}" rx="${f(rx * 0.5)}" ry="${f(ry * 0.25)}" fill="#8a6a1e" opacity="0.35"/>`;
      break;
    case 'widow':
      s += `<circle cx="0" cy="${f(cy + ry * 0.62)}" r="${f(rx * 0.11)}" fill="${c.red}"/>`;
      s += `<path d="M${f(-rx * 0.12)} ${f(cy + ry * 0.92)}L${f(rx * 0.12)} ${f(cy + ry * 0.92)}L0 ${f(cy + ry * 0.78)}Z" fill="${c.red}" opacity="0.9"/>`;
      break;
    case 'peacock': {
      const bands = [[c.teal, 0.75], [c.orange, 0.5], [c.blue, 0.25], [c.teal, 0], [c.orange, -0.25]];
      bands.forEach(([col, k]) => { s += `<path d="M${f(-rx * 1.1)} ${f(cy + ry * k + ry * 0.25)}Q0 ${f(cy + ry * k - ry * 0.35)} ${f(rx * 1.1)} ${f(cy + ry * k + ry * 0.25)}" stroke="${col}" stroke-width="${f(ry * 0.16)}" fill="none"/>`; });
      s += `<ellipse cx="0" cy="${f(cy - ry * 0.55)}" rx="${f(rx * 0.35)}" ry="${f(ry * 0.18)}" fill="${c.blue}"/>`;
      break;
    }
    case 'huntsman':
      for (let i = 0; i < 10; i++) s += `<circle cx="${f((rng() - 0.5) * rx * 1.5)}" cy="${f(cy + (rng() - 0.5) * ry * 1.6)}" r="${f(rx * (0.08 + rng() * 0.08))}" fill="${c.abdDark}" opacity="0.5"/>`;
      s += `<path d="M0 ${f(cy - ry * 0.8)}L0 ${f(cy + ry * 0.2)}" stroke="${c.abdDark}" stroke-width="${f(rx * 0.18)}" opacity="0.5" stroke-linecap="round"/>`;
      break;
    case 'gooty': {
      s += `<path d="M0 ${f(cy - ry * 0.95)}C${f(rx * 0.45)} ${f(cy - ry * 0.4)} ${f(rx * 0.35)} ${f(cy + ry * 0.5)} 0 ${f(cy + ry * 0.95)}C${f(-rx * 0.35)} ${f(cy + ry * 0.5)} ${f(-rx * 0.45)} ${f(cy - ry * 0.4)} 0 ${f(cy - ry * 0.95)}Z" fill="${c.abdDark}" opacity="0.85"/>`;
      for (let i = 0; i < 6; i++) {
        const y = cy - ry * 0.7 + i * ry * 0.28;
        const w = rx * (0.42 - Math.abs(i - 2) * 0.05);
        s += `<path d="M${f(-w)} ${f(y)}l${f(w * 0.5)} ${f(ry * 0.1)}l${f(w * 0.5)} ${f(-ry * 0.1)}l${f(w * 0.5)} ${f(ry * 0.1)}l${f(w * 0.5)} ${f(-ry * 0.1)}" stroke="${c.spot}" stroke-width="1.3" fill="none" opacity="0.9"/>`;
        s += `<circle cx="${f(-rx * 0.75)}" cy="${f(y + ry * 0.05)}" r="${f(rx * 0.07)}" fill="${c.spot}" opacity="0.7"/><circle cx="${f(rx * 0.75)}" cy="${f(y + ry * 0.05)}" r="${f(rx * 0.07)}" fill="${c.spot}" opacity="0.7"/>`;
      }
      break;
    }
    case 'goliath':
    case 'recluse':
    case 'funnel':
    default:
      break;
  }
  // fine body hair
  const n = Math.round((L.hair || 0) * rx * ry * 0.35);
  if (n) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng());
      const x = cx + Math.cos(a) * rx * r * 0.98, y = cy + Math.sin(a) * ry * r * 0.98;
      const l = 1.2 + rng() * (L.longHair ? 4 : 2.2);
      const ang = Math.atan2(y - (cy - ry), x - cx) + (rng() - 0.5) * 0.8;
      d += `M${f(x)} ${f(y)}l${f(Math.cos(ang) * l)} ${f(Math.sin(ang) * l)}`;
    }
    s += `<path d="${d}" stroke="${c.hair}" stroke-width="0.5" opacity="0.7" stroke-linecap="round" fill="none"/>`;
  }
  return s;
}

function cephPattern(L, cx, cy, rx, ry) {
  const c = L.c;
  switch (L.pattern) {
    case 'zebra':
      return `<path d="M${f(-rx)} ${f(cy + ry * 0.25)}Q0 ${f(cy - ry * 0.25)} ${f(rx)} ${f(cy + ry * 0.25)}" stroke="${c.band}" stroke-width="${f(ry * 0.22)}" fill="none" opacity="0.8"/>`;
    case 'wolf':
    case 'wandering':
      return `<path d="M0 ${f(cy - ry * 0.7)}L${f(rx * 0.2)} ${f(cy + ry)}L${f(-rx * 0.2)} ${f(cy + ry)}Z" fill="${c.stripe}" opacity="0.8"/>
        <path d="M${f(-rx * 0.62)} ${f(cy - ry * 0.4)}Q${f(-rx * 0.75)} ${f(cy + ry * 0.3)} ${f(-rx * 0.45)} ${f(cy + ry * 0.9)}" stroke="${c.stripe}" stroke-width="${f(rx * 0.14)}" fill="none" opacity="0.6"/>
        <path d="M${f(rx * 0.62)} ${f(cy - ry * 0.4)}Q${f(rx * 0.75)} ${f(cy + ry * 0.3)} ${f(rx * 0.45)} ${f(cy + ry * 0.9)}" stroke="${c.stripe}" stroke-width="${f(rx * 0.14)}" fill="none" opacity="0.6"/>`;
    case 'recluse':
      return `<path d="M${f(-rx * 0.45)} ${f(cy - ry * 0.65)}Q0 ${f(cy - ry * 0.95)} ${f(rx * 0.45)} ${f(cy - ry * 0.65)}Q${f(rx * 0.55)} ${f(cy - ry * 0.2)} ${f(rx * 0.12)} ${f(cy)}L${f(rx * 0.09)} ${f(cy + ry * 0.8)}L${f(-rx * 0.09)} ${f(cy + ry * 0.8)}L${f(-rx * 0.12)} ${f(cy)}Q${f(-rx * 0.55)} ${f(cy - ry * 0.2)} ${f(-rx * 0.45)} ${f(cy - ry * 0.65)}Z" fill="${c.violin}" opacity="0.85"/>`;
    case 'golden':
      return `<ellipse cx="0" cy="${f(cy)}" rx="${f(rx * 0.7)}" ry="${f(ry * 0.75)}" fill="#ffffff" opacity="0.35"/>`;
    case 'peacock':
      return `<path d="M${f(-rx * 0.8)} ${f(cy - ry * 0.2)}Q${f(-rx * 0.5)} ${f(cy + ry * 0.6)} 0 ${f(cy + ry * 0.9)}Q${f(rx * 0.5)} ${f(cy + ry * 0.6)} ${f(rx * 0.8)} ${f(cy - ry * 0.2)}" stroke="${c.band}" stroke-width="${f(rx * 0.12)}" fill="none" opacity="0.9"/>`;
    case 'redknee':
      return `<ellipse cx="0" cy="${f(cy)}" rx="${f(rx * 0.92)}" ry="${f(ry * 0.92)}" fill="none" stroke="${c.rim}" stroke-width="${f(rx * 0.16)}" opacity="0.9"/>` + cephPattern({ ...L, pattern: 'goliath' }, cx, cy, rx, ry);
    case 'huntsman':
      return `<path d="M0 ${f(cy - ry * 0.3)}L0 ${f(cy + ry * 0.8)}" stroke="#2a1a0e" stroke-width="${f(rx * 0.14)}" opacity="0.5"/><ellipse cx="0" cy="${f(cy - ry * 0.25)}" rx="${f(rx * 0.12)}" ry="${f(ry * 0.08)}" fill="#2a1a0e" opacity="0.5"/>`;
    case 'gooty':
      return `<path d="M${f(-rx * 0.7)} ${f(cy - ry * 0.3)}L${f(rx * 0.7)} ${f(cy - ry * 0.3)}M0 ${f(cy - ry * 0.75)}L0 ${f(cy + ry * 0.8)}" stroke="#1a2238" stroke-width="${f(rx * 0.12)}" opacity="0.5"/>` + cephPattern({ ...L, pattern: 'goliath' }, cx, cy, rx, ry);
    case 'goliath':
    case 'funnel':
    case 'tarantula':
      return `<path d="M0 ${f(cy - ry * 0.2)}L${f(rx * 0.7)} ${f(cy + ry * 0.2)}M0 ${f(cy - ry * 0.2)}L${f(-rx * 0.7)} ${f(cy + ry * 0.2)}M0 ${f(cy - ry * 0.2)}L${f(rx * 0.55)} ${f(cy - ry * 0.6)}M0 ${f(cy - ry * 0.2)}L${f(-rx * 0.55)} ${f(cy - ry * 0.6)}M0 ${f(cy - ry * 0.2)}L0 ${f(cy + ry * 0.7)}" stroke="#000" stroke-opacity="0.3" stroke-width="1.2"/>
        <circle cx="0" cy="${f(cy - ry * 0.2)}" r="${f(rx * 0.1)}" fill="#000" opacity="0.35"/>`;
    default:
      return '';
  }
}

function eyes(L, cx, cy, rx, ry) {
  const front = cy - ry;
  const eye = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#0b0a0c"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.32)}" fill="#fff" opacity="0.85"/>`;
  switch (L.eyes) {
    case 'jumper':
      return eye(-rx * 0.33, front + ry * 0.16, rx * 0.3) + eye(rx * 0.33, front + ry * 0.16, rx * 0.3)
        + eye(-rx * 0.8, front + ry * 0.2, rx * 0.12) + eye(rx * 0.8, front + ry * 0.2, rx * 0.12)
        + eye(-rx * 0.72, front + ry * 0.9, rx * 0.12) + eye(rx * 0.72, front + ry * 0.9, rx * 0.12);
    case 'wolf':
      return [-0.3, -0.1, 0.1, 0.3].map((x) => eye(x * rx, front + ry * 0.12, rx * 0.06)).join('')
        + eye(-rx * 0.22, front + ry * 0.32, rx * 0.15) + eye(rx * 0.22, front + ry * 0.32, rx * 0.15)
        + eye(-rx * 0.4, front + ry * 0.6, rx * 0.1) + eye(rx * 0.4, front + ry * 0.6, rx * 0.1);
    case 'tarantula':
      return `<ellipse cx="0" cy="${f(front + ry * 0.28)}" rx="${f(rx * 0.24)}" ry="${f(ry * 0.14)}" fill="#000" opacity="0.35"/>`
        + [[-0.12, 0.22], [0.12, 0.22], [-0.2, 0.3], [0.2, 0.3], [-0.06, 0.33], [0.06, 0.33], [-0.16, 0.2], [0.16, 0.2]].map(([x, y]) => eye(x * rx, front + y * ry, rx * 0.04)).join('');
    case 'six':
      return [[-0.14, 0.14], [0.14, 0.14], [-0.3, 0.24], [0.3, 0.24], [-0.24, 0.34], [0.24, 0.34]].map(([x, y]) => eye(x * rx, front + y * ry, rx * 0.06)).join('');
    default:
      return [[-0.27, 0.16], [-0.09, 0.13], [0.09, 0.13], [0.27, 0.16], [-0.3, 0.3], [-0.1, 0.27], [0.1, 0.27], [0.3, 0.3]].map(([x, y]) => eye(x * rx, front + y * ry, rx * 0.06)).join('');
  }
}

function drawSpider(lookId, { size = 200, silhouette = false, anim = '', cls = '' } = {}) {
  const base = LOOKS[lookId] || LOOKS.zebra;
  const id = nextId('sp');
  const L = { ...base, id };
  if (silhouette) L.c = Object.fromEntries(Object.keys(base.c).map((k) => [k, '#3b3540'])), L.hair = 0, L.tufts = false;
  const rng = seeded(lookId);
  const [crx, cry] = L.ceph, [arx, ary] = L.abd;
  const ccy = -12 - (ary - 20) * 0.4;
  const acy = ccy + cry + ary * 0.82;
  const c = L.c;

  // legs (right side), then mirrored to the left
  const attach = [-58, -22, 14, 48];
  const dirs = L.crab ? [-28, 0, 32, 62] : [-52, -16, 22, 58];
  const bends = L.crab ? [-34, -28, 20, 26] : [-30, -14, 16, 26];
  let right = '';
  for (let i = 0; i < 4; i++) {
    const t = deg(attach[i]);
    const start = [Math.cos(t) * crx * 0.86, ccy + Math.sin(t) * cry * 0.86];
    right += leg(L, rng, start, dirs[i], bends[i], L.leg * L.pairs[i], L.legW * (i === 0 ? 1.05 : 1));
  }
  // pedipalps
  const palpStart = [crx * 0.28, ccy - cry * 0.9];
  right += leg(L, rng, palpStart, -82, -14, L.leg * 0.32 + 4, L.legW * 0.85, true);
  if (L.palps === 'fluffy') right += `<circle cx="${f(palpStart[0] + 2)}" cy="${f(palpStart[1] - L.leg * 0.2)}" r="${f(L.legW * 0.95)}" fill="${c.band}" opacity="0.9"/>`;

  // fangs / chelicerae
  const fr = L.fangs === 'big' ? crx * 0.32 : L.fangs === 'medium' ? crx * 0.26 : crx * 0.22;
  const fy = ccy - cry * 0.92;
  const fangs = `<ellipse cx="${f(-fr * 0.8)}" cy="${f(fy)}" rx="${f(fr * 0.75)}" ry="${f(fr)}" fill="${c.ceph}" stroke="#000" stroke-opacity="0.3"/>
    <ellipse cx="${f(fr * 0.8)}" cy="${f(fy)}" rx="${f(fr * 0.75)}" ry="${f(fr)}" fill="${c.ceph}" stroke="#000" stroke-opacity="0.3"/>
    ${L.fangs === 'big' ? `<path d="M${f(-fr * 0.9)} ${f(fy - fr * 0.8)}q${f(fr * 0.2)} ${f(-fr * 0.9)} ${f(fr * 0.7)} ${f(-fr * 0.7)}M${f(fr * 0.9)} ${f(fy - fr * 0.8)}q${f(-fr * 0.2)} ${f(-fr * 0.9)} ${f(-fr * 0.7)} ${f(-fr * 0.7)}" stroke="#0a0808" stroke-width="${f(fr * 0.28)}" stroke-linecap="round" fill="none"/>` : ''}`;

  const abdD = abdomenPath(L, 0, acy, arx, ary);
  const spin = L.spinnerets
    ? `<path d="M-3 ${f(acy + ary - 2)}q-3 10 -6 16M3 ${f(acy + ary - 2)}q3 10 6 16" stroke="${c.abdHi}" stroke-width="3" stroke-linecap="round" fill="none"/>`
    : `<ellipse cx="0" cy="${f(acy + ary - 1)}" rx="2.4" ry="2" fill="${c.abdHi}" opacity="0.6"/>`;
  const gloss = (cx, cy, rx, ry) => `<ellipse cx="${f(cx - rx * 0.3)}" cy="${f(cy - ry * 0.35)}" rx="${f(rx * 0.35)}" ry="${f(ry * 0.22)}" fill="#fff" opacity="${L.glossy ? 0.32 : 0.12}" transform="rotate(-25 ${f(cx - rx * 0.3)} ${f(cy - ry * 0.35)})"/>`;

  return `<svg class="spider-svg ${anim} ${cls}" viewBox="-110 -110 220 220" width="${size}" height="${size}" role="img" aria-label="spider">
    <defs>
      <radialGradient id="${id}-c" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c.cephHi}"/><stop offset="0.6" stop-color="${c.ceph}"/><stop offset="1" stop-color="${shade(c.ceph)}"/></radialGradient>
      <radialGradient id="${id}-a" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${c.abdHi}"/><stop offset="0.55" stop-color="${c.abd}"/><stop offset="1" stop-color="${shade(c.abd)}"/></radialGradient>
      <linearGradient id="${id}-leg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint(c.leg)}"/><stop offset="1" stop-color="${shade(c.leg)}"/></linearGradient>
      <clipPath id="${id}-ac"><path d="${abdD}"/></clipPath>
      <clipPath id="${id}-cc"><ellipse cx="0" cy="${f(ccy)}" rx="${crx}" ry="${cry}"/></clipPath>
    </defs>
    <g transform="translate(0 ${f(-(acy + ary + ccy - cry) / 2 * (L.zoom || 1))}) scale(${L.zoom || 1})">
    <g class="legs legs-r">${right}</g>
    <g class="legs legs-l" transform="scale(-1,1)">${right}</g>
    <g class="abd">
      ${spin}
      <path d="${abdD}" fill="url(#${id}-a)" stroke="#000" stroke-opacity="0.25" stroke-width="0.8"/>
      <g clip-path="url(#${id}-ac)">${silhouette ? '' : abdomenPattern(L, 0, acy, arx, ary, rng)}</g>
      ${silhouette ? '' : gloss(0, acy, arx, ary)}
    </g>
    <ellipse cx="0" cy="${f(ccy + cry * 0.95)}" rx="${f(crx * 0.35)}" ry="${f(cry * 0.2)}" fill="${shade(c.ceph)}"/>
    ${fangs}
    <ellipse cx="0" cy="${f(ccy)}" rx="${crx}" ry="${cry}" fill="url(#${id}-c)" stroke="#000" stroke-opacity="0.3" stroke-width="0.8"/>
    <g clip-path="url(#${id}-cc)">${silhouette ? '' : cephPattern(L, 0, ccy, crx, cry)}</g>
    ${silhouette ? '' : eyes(L, 0, ccy, crx, cry) + gloss(0, ccy, crx, cry)}
    </g>
  </svg>`;
}

function mix(hex, to, amt) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = to === 'w' ? 255 : 0;
  const m = (v) => Math.round(v + (t - v) * amt).toString(16).padStart(2, '0');
  return `#${m(r)}${m(g)}${m(b)}`;
}
const shade = (h) => mix(h, 'k', 0.45);
const tint = (h) => mix(h, 'w', 0.25);

// ---------- predators (side views, facing left toward the spider) ----------

const PRED_LOOKS = {
  mudDauber: { kind: 'wasp', body: '#151515', accent: '#e8c21a', wing: '#c9b98a', legs: '#e8c21a' },
  blueDauber: { kind: 'wasp', body: '#1d2f6b', accent: '#3a63c8', wing: '#5a6aa0', legs: '#1d2f6b' },
  spiderWasp: { kind: 'wasp', body: '#1a1a1e', accent: '#3a3a44', wing: '#4a3a2a', legs: '#1a1a1e' },
  tarantulaHawk: { kind: 'wasp', body: '#16204a', accent: '#2c4aa0', wing: '#e07a1a', legs: '#16204a', big: true },
  wren: { kind: 'bird', body: '#9a5a2c', belly: '#e6b77c', wing: '#6e3e1c', head: '#8a4c22', stripe: '#f2e6cc', beak: '#3a2a1e', tailUp: true },
  kookaburra: { kind: 'bird', body: '#8a6a4a', belly: '#f4efe4', wing: '#5a4a3a', head: '#efe8da', stripe: '#4a3020', beak: '#2a2a2a', big: true, wingSpot: '#5aa0c8' },
  anole: { kind: 'lizard', body: '#4caa3a', belly: '#9ad47a', dark: '#2d7a24', dew: '#e8508a' },
  gecko: { kind: 'lizard', body: '#d8c0a0', belly: '#efe2cc', dark: '#a88a68', spots: true },
  skink: { kind: 'lizard', body: '#8a8478', belly: '#c8c0b0', dark: '#4a4438', bands: true, tongue: '#3a5ad8', fat: true },
  toad: { kind: 'frog', body: '#8a6a44', belly: '#d8c4a0', dark: '#5a4228', warts: '#a07e54', eye: '#c8a028' },
  caneToad: { kind: 'frog', body: '#7a6a3a', belly: '#d8cca0', dark: '#4a3e1e', warts: '#9a8a52', eye: '#d8a020', big: true },
  desertCentipede: { kind: 'centipede', body: '#d8641e', head: '#1a1210', legs: '#f2c23a', tail: '#1a1210' },
  treepie: { kind: 'bird', body: '#b0642a', belly: '#e8c89a', wing: '#8a8a90', head: '#3a3a42', stripe: '#3a3a42', beak: '#1e1e22', wingSpot: '#e8e8ec' },
  fairyWren: { kind: 'bird', body: '#7a6a5a', belly: '#d8d0c0', wing: '#6a5a4a', head: '#3a9ad8', stripe: '#14243a', beak: '#1e1e22', tailUp: true },
  mockingbird: { kind: 'bird', body: '#8a8278', belly: '#e4ddd0', wing: '#5e564c', head: '#7a7268', stripe: '#f4efe6', beak: '#1e1e22' },
  treeIguana: { kind: 'lizard', body: '#8a7a52', belly: '#d8ccaa', dark: '#5a4e32', bands: true },
  tokayGecko: { kind: 'lizard', body: '#6a84a8', belly: '#c8d0dc', dark: '#4a5a78', spots: true, spotColor: '#f08a3a' },
  redheadCentipede: { kind: 'centipede', body: '#2a3a24', head: '#c8301a', legs: '#f2c23a', tail: '#c8301a' },
  amazonCentipede: { kind: 'centipede', body: '#6a2418', head: '#3a1410', legs: '#e8b84a', tail: '#3a1410', big: true },
};

function drawPredator(lookId, { size = 200, anim = '', cls = '' } = {}) {
  const P = PRED_LOOKS[lookId] || PRED_LOOKS.wren;
  const id = nextId('pr');
  const body = { wasp: waspArt, bird: birdArt, lizard: lizardArt, frog: frogArt, centipede: centipedeArt }[P.kind](P, id);
  return `<svg class="pred-svg ${anim} ${cls}" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="predator">${body}</svg>`;
}

function grad(id, hi, mid, lo) {
  return `<radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${hi}"/><stop offset="0.6" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></radialGradient>`;
}

function waspArt(P, id) {
  const b = P.body, a = P.accent;
  const stripes = P.accent === '#e8c21a';
  return `<defs>${grad(`${id}b`, tint(a), b, shade(b))}<linearGradient id="${id}w" x1="0" x2="1"><stop offset="0" stop-color="${P.wing}" stop-opacity="0.85"/><stop offset="1" stop-color="${P.wing}" stop-opacity="0.45"/></linearGradient></defs>
    <g stroke="${P.legs}" stroke-width="2.4" fill="none" stroke-linecap="round">
      <path d="M78 112l-8 22l-10 12"/><path d="M92 114l-2 26l-8 16"/><path d="M104 112l10 24l4 18"/>
    </g>
    <path d="M88 88C100 40 150 30 170 44C150 52 120 70 96 92Z" fill="url(#${id}w)" stroke="${shade(P.wing)}" stroke-width="0.8"/>
    <path d="M92 92C110 62 150 66 164 78C146 82 120 92 98 98Z" fill="url(#${id}w)" stroke="${shade(P.wing)}" stroke-width="0.8" opacity="0.85"/>
    <ellipse cx="88" cy="104" rx="18" ry="14" fill="url(#${id}b)"/>
    <path d="M104 104 L${P.big ? 120 : 126} 106" stroke="${b}" stroke-width="3.5"/>
    <path d="M${P.big ? 116 : 122} 106C130 80 186 92 186 116C186 132 150 136 ${P.big ? 116 : 122} 110Z" fill="url(#${id}b)"/>
    ${stripes ? `<path d="M140 92q-4 20 2 38M156 92q-4 20 2 38" stroke="${a}" stroke-width="5" fill="none" opacity="0.9"/>` : ''}
    <path d="M186 116l10 6" stroke="${b}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="62" cy="98" r="14" fill="url(#${id}b)"/>
    <ellipse cx="58" cy="95" rx="7" ry="9" fill="#0a0a0a"/><ellipse cx="56" cy="92" rx="2.4" ry="3" fill="#fff" opacity="0.6"/>
    <path d="M54 88C44 70 36 64 28 62M60 86C56 66 52 58 46 52" stroke="${P.big ? '#e07a1a' : b}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M50 106l-8 6M52 108l-6 8" stroke="#222" stroke-width="2.2" stroke-linecap="round"/>`;
}

function birdArt(P, id) {
  return `<defs>${grad(`${id}b`, tint(P.body), P.body, shade(P.body))}${grad(`${id}h`, tint(P.head), P.head, shade(P.head))}</defs>
    <path d="M130 110C150 ${P.tailUp ? 70 : 120} 168 ${P.tailUp ? 40 : 130} 176 ${P.tailUp ? 36 : 140}L184 ${P.tailUp ? 44 : 150}C176 ${P.tailUp ? 70 : 140} 160 ${P.tailUp ? 110 : 140} 140 124Z" fill="${P.wing}"/>
    ${P.tailUp ? '<path d="M150 80l14 -8M156 92l14 -6M146 96l16 -2" stroke="#3a2010" stroke-width="1.6" opacity="0.6"/>' : ''}
    <ellipse cx="110" cy="118" rx="${P.big ? 44 : 38}" ry="${P.big ? 34 : 30}" fill="url(#${id}b)"/>
    <ellipse cx="98" cy="132" rx="28" ry="18" fill="${P.belly}" opacity="0.95"/>
    <path d="M100 100C126 92 150 104 154 124C140 136 116 136 102 126Z" fill="${P.wing}"/>
    <path d="M112 108q14 4 30 16M110 116q14 4 28 14" stroke="${shade(P.wing)}" stroke-width="1.5" fill="none" opacity="0.7"/>
    ${P.wingSpot ? `<path d="M118 112q14 2 26 12" stroke="${P.wingSpot}" stroke-width="5" fill="none" opacity="0.85"/>` : ''}
    <g stroke="#7a6a5a" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M100 146l-4 22l-8 4M100 168l4 4"/><path d="M116 146l2 22l-8 4M118 168l6 3"/></g>
    <circle cx="74" cy="${P.big ? 92 : 96}" r="${P.big ? 26 : 21}" fill="url(#${id}h)"/>
    <path d="M${P.big ? 52 : 58} ${P.big ? 88 : 92}q20 -6 40 2" stroke="${P.stripe}" stroke-width="${P.big ? 6 : 3.5}" fill="none" opacity="0.95"/>
    <circle cx="66" cy="92" r="${P.big ? 4.6 : 4}" fill="#0a0a0a"/><circle cx="64.6" cy="90.6" r="1.4" fill="#fff"/>
    <path d="M${P.big ? 50 : 55} 94L${P.big ? 14 : 30} ${P.big ? 98 : 100}L${P.big ? 50 : 56} 102Z" fill="${P.beak}"/>
    ${P.big ? '' : '<path d="M56 95L30 100" stroke="#000" stroke-width="0.8" opacity="0.4"/>'}`;
}

function lizardArt(P, id) {
  const fat = P.fat ? 1.3 : 1;
  let marks = '';
  if (P.spots) for (let i = 0; i < 14; i++) marks += `<circle cx="${70 + (i % 7) * 12}" cy="${104 + (i < 7 ? -6 : 8) + (i % 2) * 3}" r="2.6" fill="${P.spotColor || P.dark}" opacity="${P.spotColor ? 0.95 : 0.6}"/>`;
  if (P.bands) for (let i = 0; i < 6; i++) marks += `<path d="M${78 + i * 12} ${100 - 12 * fat}q4 ${12 * fat} 0 ${24 * fat}" stroke="${P.dark}" stroke-width="5" fill="none" opacity="0.75"/>`;
  return `<defs>${grad(`${id}b`, tint(P.body), P.body, shade(P.body))}</defs>
    <path d="M132 108C160 112 176 128 186 150C190 160 182 166 176 156C166 136 150 124 130 120Z" fill="url(#${id}b)"/>
    <g fill="url(#${id}b)" stroke="${P.dark}" stroke-width="0.8">
      <path d="M76 116l-10 22l-10 4l4 2l8 -2M68 140l-2 6"/><path d="M80 98l-12 -18l-10 -2M68 80l-2 -6"/>
      <path d="M120 120l8 22l10 4M128 142l2 6"/><path d="M118 98l10 -18l10 -2M128 80l2 -6"/>
    </g>
    <g stroke="url(#${id}b)" stroke-width="${6 * fat}" stroke-linecap="round" fill="none">
      <path d="M78 114l-12 22"/><path d="M80 100l-12 -20"/><path d="M120 118l8 22"/><path d="M118 100l10 -20"/>
    </g>
    <ellipse cx="100" cy="108" rx="40" ry="${13 * fat}" fill="url(#${id}b)"/>
    ${marks}
    <path d="M72 108C62 100 48 98 34 104C28 108 28 112 34 114C48 120 62 116 72 110Z" fill="url(#${id}b)"/>
    ${P.dew ? `<path d="M52 114q6 14 16 2" fill="${P.dew}" opacity="0.9"/>` : ''}
    ${P.tongue ? `<path d="M30 108q-10 -2 -14 -6M30 108q-10 2 -14 6" stroke="${P.tongue}" stroke-width="3.5" stroke-linecap="round" fill="none"/>` : ''}
    <circle cx="48" cy="104" r="4.2" fill="#1a1208"/><circle cx="47" cy="102.8" r="1.4" fill="#fff"/>
    <path d="M34 110q10 1 22 -1" stroke="${P.dark}" stroke-width="1" fill="none"/>`;
}

function frogArt(P, id) {
  const s = P.big ? 1.12 : 1;
  let warts = '';
  const rng = seeded(P.body);
  for (let i = 0; i < 26; i++) warts += `<circle cx="${f(80 + rng() * 80)}" cy="${f(86 + rng() * 44)}" r="${f(1.8 + rng() * 3)}" fill="${P.warts}" stroke="${P.dark}" stroke-width="0.5" opacity="0.9"/>`;
  return `<defs>${grad(`${id}b`, tint(P.body), P.body, shade(P.body))}</defs>
    <g transform="translate(100 120) scale(${s}) translate(-100 -120)">
    <path d="M150 130C176 128 182 156 160 160L124 162C140 150 140 136 150 130Z" fill="url(#${id}b)" stroke="${P.dark}" stroke-width="0.8"/>
    <path d="M60 110C50 70 110 56 150 84C176 102 170 146 132 156C96 166 64 146 60 110Z" fill="url(#${id}b)"/>
    <path d="M70 136C84 154 116 158 136 150C120 160 86 162 70 146Z" fill="${P.belly}" opacity="0.9"/>
    ${warts}
    <ellipse cx="104" cy="94" rx="14" ry="7" fill="${P.dark}" opacity="0.6" transform="rotate(14 104 94)"/>
    <path d="M78 140l-10 20l-12 2M68 160l-6 -4M68 160l2 6" stroke="url(#${id}b)" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="80" cy="84" r="13" fill="url(#${id}b)"/>
    <circle cx="78" cy="82" r="9" fill="${P.eye}"/><ellipse cx="78" cy="82" rx="6" ry="3" fill="#0a0806"/><circle cx="75" cy="79" r="2" fill="#fff" opacity="0.8"/>
    <path d="M58 108q14 8 34 4" stroke="${P.dark}" stroke-width="2" fill="none"/>
    </g>`;
}

function centipedeArt(P, id) {
  const pts = [];
  const n = P.big ? 21 : 19;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    pts.push([34 + t * 140, 100 + Math.sin(t * Math.PI * 1.6 + 0.4) * 30]);
  }
  let legs = '', segs = '';
  for (let i = n - 1; i >= 1; i--) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    const ang = Math.atan2(y - py, x - px), nx = -Math.sin(ang), ny = Math.cos(ang);
    const w = 10 * (P.big ? 1.15 : 1);
    if (i < n - 1) {
      for (const sd of [-1, 1]) legs += `<path d="M${f(x + nx * w * sd * 0.8)} ${f(y + ny * w * sd * 0.8)}l${f(nx * sd * 10 - Math.cos(ang) * 5)} ${f(ny * sd * 10 - Math.sin(ang) * 5)}l${f(-Math.cos(ang) * 4)} ${f(-Math.sin(ang) * 4 + 2)}" stroke="${P.legs}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    }
    const col = i === n - 1 ? P.tail : P.body;
    segs += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * 0.75)}" ry="${f(w)}" transform="rotate(${f((ang * 180) / Math.PI)} ${f(x)} ${f(y)})" fill="url(#${id}b)" stroke="${shade(col)}" stroke-width="1"/>`;
  }
  const [hx, hy] = pts[0];
  const [tx, ty] = pts[n - 1];
  return `<defs>${grad(`${id}b`, tint(P.body), P.body, shade(P.body))}</defs>
    ${legs}
    <path d="M${f(tx)} ${f(ty)}l14 -6M${f(tx)} ${f(ty)}l14 6" stroke="${P.tail}" stroke-width="3.4" stroke-linecap="round"/>
    ${segs}
    <ellipse cx="${f(hx)}" cy="${f(hy)}" rx="11" ry="10" fill="${P.head}"/>
    <path d="M${f(hx - 8)} ${f(hy - 4)}q-14 -10 -26 -6M${f(hx - 8)} ${f(hy + 4)}q-14 10 -26 6" stroke="${P.head}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M${f(hx - 9)} ${f(hy - 3)}q-8 1 -8 5M${f(hx - 9)} ${f(hy + 3)}q-8 -1 -8 -5" stroke="#c84a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
}

// Photo when we have one (drawing kept as a fallback if the image fails), drawing otherwise.
// opts.cut asks for the cut-out version (no background) facing opts.face ('left' or 'right').
function photoFrame(id, size, anim, cls, kind, fallback, opts = {}) {
  const p = PHOTOS[id];
  if (!p) return fallback;
  if (opts.cut && p.cut) {
    const flip = opts.face && p.faces && opts.face !== p.faces ? ' flip' : '';
    return `<span class="cut cut-${kind} ${anim} ${cls}" style="--s:${size}px"><img class="${flip}" src="img/photos/${p.cut}" alt="" decoding="async" onerror="this.parentNode.classList.add('nophoto')"><span class="ph-fallback">${fallback}</span></span>`;
  }
  return `<span class="ph ph-${kind} ${anim} ${cls}" style="--s:${size}px"><img src="img/photos/${p.file}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('nophoto')"><span class="ph-fallback">${fallback}</span></span>`;
}

export function spiderSVG(lookId, opts = {}) {
  const svg = drawSpider(lookId, opts);
  // Undiscovered spiders: a dark shape made from the real cut-out photo.
  if (opts.silhouette && PHOTOS[lookId] && PHOTOS[lookId].cut) return photoFrame(lookId, opts.size || 200, '', `sil ${opts.cls || ''}`, 'spider', svg, { cut: true });
  if (opts.silhouette || opts.drawn) return svg;
  return photoFrame(lookId, opts.size || 200, opts.anim || '', opts.cls || '', 'spider', svg, opts);
}

export function predatorSVG(lookId, opts = {}) {
  const svg = drawPredator(lookId, opts);
  if (opts.drawn) return svg;
  return photoFrame(lookId, opts.size || 200, opts.anim || '', opts.cls || '', 'pred', svg, opts);
}

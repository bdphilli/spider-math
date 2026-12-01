// Drawn scenery for the Spider Kingdom map. Each region is one tall panel (viewBox 100 x 200).
// Stops sit at fixed spots along a winding trail; the scenery stays clear of them.

export const STOP_POS = [[26, 48], [70, 66], [30, 86], [72, 106], [28, 126], [70, 146], [30, 166], [52, 186]];

const trail = () => {
  const pts = [[50, 34], ...STOP_POS, [50, 202]];
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i];
    const my = (y0 + y1) / 2;
    d += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
  }
  return `<path d="${d}" fill="none" stroke="rgba(90,60,30,.25)" stroke-width="6.5" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#f3e6c4" stroke-width="5" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fffaf0" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="2 3.2"/>`;
};

const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const tuft = (x, y, c, s = 1) => `<path d="M${x} ${y} q${-1.2 * s} ${-3 * s} ${-2.4 * s} ${-4 * s} M${x} ${y} q0 ${-3.4 * s} ${0.4 * s} ${-5 * s} M${x} ${y} q${1.4 * s} ${-2.6 * s} ${2.8 * s} ${-3.6 * s}" stroke="${c}" stroke-width="${0.7 * s}" fill="none" stroke-linecap="round"/>`;
const flower = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 v5" stroke="#4f8a2b" stroke-width=".6"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="1.1" ry="1.9" cy="-1.6" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r=".9" fill="#ffd54a"/></g>`;
const rock = (x, y, w, h, c, hi) => `<path d="M${x} ${y} q${w * 0.1} ${-h} ${w * 0.45} ${-h} q${w * 0.45} 0 ${w * 0.55} ${h}z" fill="${c}"/><path d="M${x + w * 0.2} ${y - h * 0.55} q${w * 0.2} ${-h * 0.35} ${w * 0.35} ${-h * 0.4}" stroke="${hi}" stroke-width=".7" fill="none" stroke-linecap="round"/>`;

const SCENES = {
  backyard: (r) => `
    <circle cx="82" cy="10" r="6" fill="#fff3b0"/><circle cx="82" cy="10" r="9" fill="#fff3b0" opacity=".35"/>
    <g fill="#fff" opacity=".85"><ellipse cx="18" cy="12" rx="8" ry="2.6"/><ellipse cx="24" cy="10" rx="5" ry="2.6"/></g>
    <g fill="#e9dcc4" stroke="#cdbb9b" stroke-width=".3">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 8 - 1} 30 v-9 l2.5 -2.5 l2.5 2.5 v9z"/>`).join('')}<rect x="0" y="22.5" width="100" height="1.4"/><rect x="0" y="27" width="100" height="1.4"/></g>
    <path d="M0 30 Q30 26 60 31 T100 29 V200 H0Z" fill="${r.ground[0]}"/>
    <path d="M0 200 V110 Q30 100 55 114 T100 104 V200Z" fill="${r.ground[1]}" opacity=".45"/>
    <g fill="#4f8a2b"><circle cx="6" cy="36" r="6"/><circle cx="13" cy="34" r="5"/><circle cx="94" cy="34" r="6"/><circle cx="88" cy="37" r="4.5"/></g>
    <g fill="#3e7426" opacity=".5"><circle cx="8" cy="39" r="4"/><circle cx="92" cy="38" r="4"/></g>
    ${flower(6, 64, '#ff7aa2')}${flower(10, 70, '#fff', 0.8)}${flower(92, 86, '#b48cff')}${flower(88, 92, '#ff9a3c', 0.9)}${flower(52, 78, '#ffd54a', 0.8)}${flower(8, 118, '#ff7aa2', 0.9)}${flower(92, 128, '#fff')}
    ${[[14, 58], [86, 56], [50, 100], [12, 104], [90, 120], [20, 140], [80, 146]].map(([x, y]) => tuft(x, y, '#3f7d25')).join('')}
    <g fill="#b9b2a3"><ellipse cx="58" cy="124" rx="3.4" ry="1.6"/><ellipse cx="38" cy="116" rx="3" ry="1.4"/></g>`,
  desert: (r) => `
    <circle cx="20" cy="12" r="7" fill="#fff1c2"/><circle cx="20" cy="12" r="11" fill="#fff1c2" opacity=".3"/>
    <path d="M55 30 v-8 h4 l2 -4 h14 l2 4 h3 v8z" fill="#d79a6a" opacity=".7"/><path d="M80 30 v-5 h10 v5z" fill="#d79a6a" opacity=".6"/>
    <path d="M0 30 Q25 24 50 30 T100 27 V200 H0Z" fill="${r.ground[0]}"/>
    <path d="M0 200 V96 Q35 84 60 98 T100 90 V200Z" fill="${r.ground[1]}" opacity=".35"/>
    ${[[8, 66, 1.1], [92, 52, 0.9], [90, 124, 1.2], [10, 140, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#5a8a3a"><rect x="-1.8" y="-14" width="3.6" height="14" rx="1.8"/><path d="M-1.8 -6 h-2.6 a1.3 1.3 0 0 1 -1.3 -1.3 v-4 a1.3 1.3 0 0 1 2.6 0 v2.7 h1.3z"/><path d="M1.8 -8 h2.6 a1.3 1.3 0 0 0 1.3 -1.3 v-3 a1.3 1.3 0 0 0 -2.6 0 v1.7 h-1.3z"/><path d="M0 -13 v12" stroke="#486f2d" stroke-width=".4"/></g>`).join('')}
    ${rock(44, 80, 10, 4, '#c98f5a', '#e6b383')}${rock(80, 92, 8, 3.4, '#b97c4a', '#dba070')}${rock(46, 146, 12, 4, '#c98f5a', '#e6b383')}
    ${[[56, 58], [16, 102], [60, 120], [84, 74]].map(([x, y]) => tuft(x, y, '#a3873e', 0.8)).join('')}`,
  forest: (r) => `
    <g fill="#9cba8a" opacity=".6">${[6, 22, 40, 62, 80, 96].map((x, i) => `<path d="M${x} 30 l7 -20 l7 20z" transform="translate(-7 ${i % 2 ? 2 : 0})"/>`).join('')}</g>
    <path d="M0 30 Q25 26 50 31 T100 28 V200 H0Z" fill="${r.ground[0]}"/>
    <path d="M0 200 V104 Q30 96 55 108 T100 100 V200Z" fill="${r.ground[1]}" opacity=".45"/>
    <g fill="#6b4a2f"><rect x="2" y="16" width="5" height="48" rx="1"/><rect x="93" y="12" width="6" height="56" rx="1"/></g>
    <g fill="#3e6a34"><circle cx="4" cy="16" r="9"/><circle cx="96" cy="12" r="10"/></g>
    <g transform="translate(78 92)"><rect x="-10" y="-3" width="22" height="6" rx="3" fill="#8a6440"/><ellipse cx="12" cy="0" rx="2" ry="3" fill="#c9a37a"/><ellipse cx="12" cy="0" rx="1" ry="1.6" fill="#a87f55"/></g>
    ${[[12, 74], [88, 136], [60, 146]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-.6" y="-2.5" width="1.2" height="2.5" fill="#f1e6d0"/><path d="M-2.4 -2.3 a2.4 2 0 0 1 4.8 0z" fill="#c4462b"/><circle cx="-.8" cy="-3.2" r=".4" fill="#fff"/><circle cx=".9" cy="-3" r=".35" fill="#fff"/></g>`).join('')}
    ${[[10, 100], [90, 60], [52, 114], [8, 128]].map(([x, y]) => `<g transform="translate(${x} ${y})" stroke="#2f6a2a" stroke-width=".8" fill="none" stroke-linecap="round"><path d="M0 0 q-4 -4 -6 -10"/><path d="M0 0 q0 -6 1 -11"/><path d="M0 0 q4 -4 6 -9"/></g>`).join('')}
    <g fill="#c07a34" opacity=".75"><ellipse cx="40" cy="70" rx="1.4" ry=".8" transform="rotate(30 40 70)"/><ellipse cx="62" cy="96" rx="1.4" ry=".8"/><ellipse cx="20" cy="112" rx="1.4" ry=".8" transform="rotate(-20 20 112)"/><ellipse cx="74" cy="128" rx="1.4" ry=".8"/></g>`,
  asia: (r) => `
    <path d="M0 30 V8 q12 -6 22 2 q8 -8 18 -2 q12 -6 22 0 q12 -8 20 0 q10 -4 18 2 V30z" fill="#6c8f86" opacity=".55"/>
    <path d="M0 30 Q25 26 50 31 T100 28 V200 H0Z" fill="${r.ground[0]}"/>
    <path d="M0 200 V104 Q30 96 55 108 T100 100 V200Z" fill="${r.ground[1]}" opacity=".45"/>
    <g transform="translate(86 92)"><path d="M-14 6 q0 -18 14 -20 q14 2 14 20z" fill="#4f6a62"/><path d="M-8 6 q0 -10 8 -11 q8 1 8 11z" fill="#1c2c28"/><path d="M-4 -5 l1 4 l1 -4 M2 -5 l1 3 l1 -3" fill="#3d544d"/></g>
    ${[[6, 40], [10, 40], [96, 36]].map(([x, y], i) => `<g stroke="#4f9a5a" stroke-width="1.4"><path d="M${x} ${y + 34} V${y - 10}"/></g><g stroke="#3d7d48" stroke-width=".4">${[0, 1, 2, 3].map((k) => `<path d="M${x - 0.7} ${y - 4 + k * 10} h1.4"/>`).join('')}</g><path d="M${x} ${y + 2} q4 -2 6 -1 M${x} ${y + 14} q-4 -2 -6 -1" stroke="#4f9a5a" stroke-width=".8" fill="none"/>`).join('')}
    ${[[14, 116], [90, 140], [52, 100]].map(([x, y]) => `<g transform="translate(${x} ${y})" fill="#2f7a5a"><path d="M0 0 q-6 -3 -7 -9 q5 2 7 9z"/><path d="M0 0 q6 -3 7 -9 q-5 2 -7 9z"/><path d="M0 0 q-1 -6 0 -11 q1 5 0 11z"/></g>`).join('')}
    ${rock(36, 146, 12, 5, '#5f7f76', '#8fb0a6')}`,
  amazon: (r) => `
    <g fill="#3f8a4a" opacity=".55"><circle cx="8" cy="20" r="12"/><circle cx="28" cy="16" r="10"/><circle cx="50" cy="20" r="11"/><circle cx="72" cy="15" r="11"/><circle cx="94" cy="19" r="12"/></g>
    <path d="M0 30 Q25 26 50 31 T100 28 V200 H0Z" fill="${r.ground[0]}"/>
    <path d="M100 76 q-14 8 -10 18 q4 10 -8 18 q-8 6 -2 14 L100 126z" fill="#5fa8c8" opacity=".85"/><path d="M98 84 q-4 3 -3 6 M94 104 q-4 2 -4 5" stroke="#d6f0fa" stroke-width=".6" fill="none"/>
    <path d="M0 200 V108 Q30 100 55 112 T100 104 V200Z" fill="${r.ground[1]}" opacity=".45"/>
    <path d="M4 30 q4 20 -2 40 M14 30 q-3 12 2 24" stroke="#2f6a2a" stroke-width=".8" fill="none"/>
    ${[[6, 92, 1.2, -20], [92, 56, 1, 30], [8, 140, 1.1, -10], [52, 102, 0.8, 0]].map(([x, y, s, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0 q-8 -6 -6 -16 q6 2 6 16z" fill="#2e8a3e"/><path d="M0 0 q8 -6 6 -16 q-6 2 -6 16z" fill="#257634"/><path d="M0 0 V-14" stroke="#1d5a28" stroke-width=".5"/></g>`).join('')}
    ${flower(88, 140, '#ff5a7a', 1.1)}${flower(14, 60, '#ff9a3c')}`,
  outback: (r) => `
    <circle cx="80" cy="12" r="7" fill="#ffe08a"/><circle cx="80" cy="12" r="11" fill="#ffe08a" opacity=".3"/>
    <path d="M10 30 q2 -9 10 -10 h22 q8 1 10 10z" fill="#b8552c" opacity=".8"/><path d="M18 22 q2 2 1 6 M30 21 q1 3 0 7" stroke="#8e3c1c" stroke-width=".5" fill="none" opacity=".7"/>
    <path d="M0 30 Q25 26 50 31 T100 28 V200 H0Z" fill="${r.ground[0]}"/>
    <path d="M0 200 V104 Q30 96 55 108 T100 100 V200Z" fill="${r.ground[1]}" opacity=".4"/>
    <g transform="translate(92 62)"><path d="M0 0 q-1 -10 1 -18 M1 -10 q3 -3 5 -4 M0 -6 q-3 -2 -5 -2" stroke="#e9e2d6" stroke-width="1.4" fill="none" stroke-linecap="round"/><g fill="#7a9a5a"><ellipse cx="1" cy="-20" rx="6" ry="3.6"/><ellipse cx="6" cy="-15" rx="4" ry="2.6"/><ellipse cx="-4" cy="-9" rx="3.6" ry="2.2"/></g></g>
    ${[[8, 58], [56, 76], [12, 106], [88, 92], [60, 142], [90, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})" stroke="#b5a046" stroke-width=".6" fill="none">${[-50, -25, 0, 25, 50].map((a) => `<path d="M0 0 l0 -5" transform="rotate(${a})"/>`).join('')}</g>`).join('')}
    ${rock(36, 120, 9, 3.4, '#a8452a', '#d0714a')}${rock(6, 146, 10, 4, '#a8452a', '#d0714a')}`,
};

export function regionScene(r, i, lockedLook = false) {
  const id = `sky${i}`;
  return `<svg class="scene" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>${grad(id, r.sky[0], r.sky[1])}</defs>
    <rect width="100" height="200" fill="url(#${id})"/><rect y="140" width="100" height="60" fill="${r.ground[1]}" opacity=".55"/>
    ${(SCENES[r.id] || SCENES.backyard)(r)}
    ${trail()}
    ${lockedLook ? '<rect width="100" height="200" fill="#3a352c" opacity=".35"/>' : ''}
  </svg>`;
}

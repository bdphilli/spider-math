// Sketch pad: a sheet of squared paper where kids can work a problem out by hand.
// It takes the place of the answer buttons while it is open. The drawing is kept
// while you switch back and forth, and is wiped when the next question comes.

const svg = (d) => `<svg class="sk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const SK_ICONS = {
  pencil: svg('<path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8l-1.3 4.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5z"/><path d="m15 5 4 4"/>'),
  eraser: svg('<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>'),
  undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  trash: svg('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  keypad: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'),
};

const COLORS = { pencil: '#2b2f26', blue: '#2f6fb3' };

let state = null; // { strokes: [], tool, color }

export function resetSketch() { state = { strokes: [], tool: 'pen', color: COLORS.pencil }; }
resetSketch();

export function hasSketch() { return state.strokes.length > 0; }

export function mountSketch(box, { onClose } = {}) {
  box.innerHTML = `<div class="sketch">
    <canvas class="sk-paper" aria-label="Sketch pad. Draw with your finger."></canvas>
    <div class="sk-tools">
      <button class="sk-btn ${state.tool === 'pen' && state.color === COLORS.pencil ? 'on' : ''}" data-t="pen" data-c="pencil" aria-label="Pencil">${SK_ICONS.pencil}</button>
      <button class="sk-btn blue ${state.tool === 'pen' && state.color === COLORS.blue ? 'on' : ''}" data-t="pen" data-c="blue" aria-label="Blue pen"><i class="sk-dot"></i></button>
      <button class="sk-btn ${state.tool === 'erase' ? 'on' : ''}" data-t="erase" aria-label="Eraser">${SK_ICONS.eraser}</button>
      <button class="sk-btn" data-a="undo" aria-label="Undo">${SK_ICONS.undo}</button>
      <button class="sk-btn" data-a="clear" aria-label="Clear page">${SK_ICONS.trash}</button>
      <button class="sk-btn go" data-a="close" aria-label="Back to answer">${SK_ICONS.keypad}<span>Answer</span></button>
    </div>
  </div>`;
  const cv = box.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const size = () => {
    const r = cv.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  };
  const line = (s) => {
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.color; ctx.lineWidth = s.erase ? 22 : 3.5;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] + 0.1, s.pts[0][1]);
    ctx.stroke();
  };
  function redraw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    state.strokes.forEach(line);
  }
  let cur = null;
  const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    cur = { erase: state.tool === 'erase', color: state.color, pts: [at(e)] };
    state.strokes.push(cur); line(cur);
  });
  cv.addEventListener('pointermove', (e) => { if (!cur) return; cur.pts.push(at(e)); line({ ...cur, pts: cur.pts.slice(-2) }); });
  const up = () => { cur = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  box.querySelectorAll('.sk-btn').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.t) {
      state.tool = b.dataset.t;
      if (b.dataset.c) state.color = COLORS[b.dataset.c];
      box.querySelectorAll('.sk-btn[data-t]').forEach((x) => x.classList.toggle('on', x === b));
      return;
    }
    if (b.dataset.a === 'undo') { state.strokes.pop(); redraw(); }
    if (b.dataset.a === 'clear') { state.strokes = []; redraw(); }
    if (b.dataset.a === 'close' && onClose) onClose();
  }));
  requestAnimationFrame(size);
  window.addEventListener('resize', size, { once: true });
}

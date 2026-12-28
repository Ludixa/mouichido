// A brush and a sheet of paper: draws ink, and tells whether a stroke went the way it should. No sound and no story here, so it can be tested by itself.
import { STROKES, KINDS } from './strokes.js';

const SIZE = 5.2, INK = '#1d1a26', FAINT = '#d3344e';
const len = p => { let n = 0; for (let i = 1; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; };
/** The same line as n points at equal distances. A third number, the thickness, comes along. */
export function even(p, n) {
  const all = len(p) || 1, out = []; let i = 1, gone = 0;
  for (let k = 0; k < n; k++) {
    const want = all * k / (n - 1); while (i < p.length - 1 && gone + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) < want) { gone += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); i++; }
    const a = p[i - 1], b = p[i] || a, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.max(0, Math.min(1, (want - gone) / d)); out.push(a.map((v, e) => v + (b[e] - v) * t));
  } return out;
}
const apart = (p, q) => p.reduce((n, a, i) => n + Math.hypot(a[0] - q[i][0], a[1] - q[i][1]), 0) / p.length;
const middle = p => [0, 1].map(e => p.reduce((n, a) => n + a[e], 0) / p.length), centred = p => { const m = middle(p); return p.map(a => [a[0] - m[0], a[1] - m[1]]); };
const fits = (mine, line) => { const a = even(mine, 20), b = even(line, 20); return { off: apart(a, b), shape: apart(centred(a), centred(b)), back: apart(centred([...a].reverse()), centred(b)), start: Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]) }; };
/** What a stroke was like: 'good', or what went wrong: 'tap', 'back' (the other way round), 'later' (it belongs to another stroke), 'short', 'long', 'place' or 'shape'. Kind to wobbly hands: only the way it goes and roughly where it is count.
 *  char: which character; n: which stroke, from 0; mine: [[x, y], ...] on paper 100 wide. */
export function judge(char, n, mine) {
  const all = STROKES[char], { kind, line } = all[n], want = len(line), got = len(mine); if (mine.length < 2 || got < Math.min(5, want * .3)) return 'tap';
  const f = fits(mine, line), size = Math.max(want, 24), a = mine[0], z = mine.at(-1), s = line[0], e = line.at(-1), dot = (z[0] - a[0]) * (e[0] - s[0]) + (z[1] - a[1]) * (e[1] - s[1]);
  const near = f.off < 11 + size * .07 && f.start < 24 + size * .04, right = f.shape < 7 + size * .075;
  if (near && right && got > want * .5 && got < want * 1.8 + 8 && !(f.back < f.shape * .7)) return 'good';
  if (f.back < f.shape * .75 && f.back < 8 + size * .08 || kind === 'd' && dot < 0 && f.off < 20) return 'back';
  if (all.some((o, k) => k > n && (g => g.off < f.off * .6 && g.off < 13 && g.shape < 11 && g.start < 26)(fits(mine, o.line)))) return 'later';
  if (got <= want * .55) return 'short'; if (got >= want * 1.8 + 8) return 'long';
  return right ? 'place' : 'shape';
}

/** Ink for a finished stroke, [x, y, thickness]: heavier where the brush went slowly, pointed where it left the paper in a sweep or a flick. */
export function ink(line, kind, slow) {
  const end = KINDS[kind][1], n = Math.max(6, Math.min(26, Math.round(len(line) / 4))), p = even(line, n), all = len(line);
  return p.map(([x, y], i) => {
    const t = i / (n - 1), left = (1 - t) * all; let w = SIZE * (slow ? slow[Math.round(t * (slow.length - 1))] : 1); w *= t < .08 ? 1.12 : 1;
    if (end === 'stop' && left < 5) w *= 1.14; if (end === 'sweep') w *= Math.min(1, .12 + 1.5 * (1 - t)); if (end === 'flick') w *= Math.min(1, .1 + left / 12); if (end === 'press') w *= t < .72 ? .6 + t * .85 : Math.max(.12, 1.25 * (1 - t) / .28);
    if (kind === 'd') w *= .62 + t * .55; return [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(w * 10) / 10];
  });
}
/** Paints ink. box: [x, y, size] of the square on the canvas. */
export function paintInk(c, points, [bx, by, size], colour = INK) {
  const k = size / 100, step = .5; c.fillStyle = colour;
  const dab = (x, y, w) => { c.beginPath(); c.ellipse(bx + x * k, by + y * k, Math.max(.3, w * k), Math.max(.3, w * k * .66), -Math.PI / 4, 0, 7); c.fill(); };
  points.forEach((p, i) => { const q = points[i + 1]; if (!q) return dab(...p); const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step)); for (let s = 0; s < n; s++) dab(...p.map((v, e) => v + (q[e] - v) * s / n)); });
}
const models = {};
/** The model (お手本): the character as the teacher writes it. */
export const model = char => models[char] ||= STROKES[char].map(s => ink(s.line, s.kind));
/** A small picture of some writing. strokes: a list of ink. */
export function picture(strokes, size, label, colour) {
  const e = document.createElement('canvas'); e.width = e.height = size * 2; e.style.width = e.style.height = size + 'px'; e.className = 'sheetlet'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', label);
  const c = e.getContext('2d'); for (const s of strokes) paintInk(c, s, [size * .16, size * .14, size * 1.7], colour); return e;
}

const PX = 720, PAD = 56, BOX = [PAD, PAD, PX - PAD * 2];
/** The sheet the player writes on. onStroke(points, slow) is called when the brush is lifted, with points on paper 100 wide, and slow, how heavy the brush was at each of them. */
export function paper(onStroke, onTouch) {
  const e = document.createElement('canvas'); e.width = e.height = PX; e.className = 'hanshi'; e.setAttribute('role', 'img'); const c = e.getContext('2d');
  let done = [], hint = null, now = null, slow = null, last = 0, running = 0, off = false;
  const sheet = () => {
    c.fillStyle = '#fffefa'; c.fillRect(0, 0, PX, PX); c.strokeStyle = '#e4dccb'; c.lineWidth = 2; c.setLineDash([10, 12]); c.beginPath(); c.moveTo(PX / 2, 20); c.lineTo(PX / 2, PX - 20); c.moveTo(20, PX / 2); c.lineTo(PX - 20, PX / 2); c.stroke(); c.setLineDash([]);
    for (const s of done) paintInk(c, s, BOX);
    if (hint) { c.globalAlpha = .28; paintInk(c, hint, BOX, FAINT); c.globalAlpha = 1; const [x, y] = hint[0], k = BOX[2] / 100; c.fillStyle = FAINT; c.beginPath(); c.arc(PAD + x * k, PAD + y * k, 13, 0, 7); c.fill(); }
    if (now) paintInk(c, now.map((p, i) => [p[0], p[1], SIZE * slow[i]]), BOX);
  };
  const at = ev => { const r = e.getBoundingClientRect(), f = v => (v * PX - PAD) / BOX[2] * 100; return [f((ev.clientX - r.left) / r.width), f((ev.clientY - r.top) / r.height)]; };
  const add = ev => { const p = at(ev), q = now.at(-1), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 1) return; const speed = d / Math.max(4, ev.timeStamp - last), want = Math.max(.62, Math.min(1.25, 1.28 - speed * 2.4)); last = ev.timeStamp; now.push(p); slow.push(slow.at(-1) + (want - slow.at(-1)) * .3); };
  e.addEventListener('pointerdown', ev => { if (off || running || now || ev.button) return; ev.preventDefault(); e.setPointerCapture(ev.pointerId); now = [at(ev)]; now.id = ev.pointerId; slow = [1]; last = ev.timeStamp; onTouch?.(); sheet(); });
  e.addEventListener('pointermove', ev => { if (!now || ev.pointerId !== now.id) return; for (const x of ev.getCoalescedEvents?.().length ? ev.getCoalescedEvents() : [ev]) add(x); sheet(); });
  const up = ev => { if (!now || ev.pointerId !== now.id) return; const p = now, s = slow; now = null; onStroke(p, s); sheet(); };
  e.addEventListener('pointerup', up); e.addEventListener('pointercancel', () => { now = null; sheet(); });
  sheet();
  return { el: e, set(strokes, label) { done = strokes; e.setAttribute('aria-label', label); sheet(); }, show(points) { hint = points; sheet(); }, lock(v) { off = v; e.classList.toggle('still', v); },
    /** Writes a stroke by itself, then resolves. */
    write(points, calm) { hint = null; if (calm) return Promise.resolve(); running++; return new Promise(r => { const t0 = performance.now(), time = 260 + points.length * 26, step = t => { if (!e.isConnected) { running--; r(); return; } const k = Math.min(1, (t - t0) / time), n = Math.max(1, Math.round(k * points.length)); sheet(); paintInk(c, points.slice(0, n), BOX); if (k < 1) requestAnimationFrame(step); else { running--; r(); } }; requestAnimationFrame(step); }); } };
}

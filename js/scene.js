// The preview: students standing at the school gate in spring.
import { frame } from './sprite.js';
const R = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
const disc = (x, c, cx, cy, r) => { x.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r + r * .7 - y * y)); if (w > 0) x.fillRect(cx - w, cy + y, w * 2, 1); } };
let bg = null, bgKey = '';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function tree(x, cx, base, s, summer) {
  const c = summer ? ['#2c7350', '#46985a', '#78bd68', '#a9da86'] : ['#d9779d', '#f29cbb', '#ffc4d5', '#ffe6ed'];
  R(x, '#5f4038', cx - 3 * s, base - 30 * s, 6 * s, 30 * s); R(x, '#80594a', cx - 3 * s, base - 30 * s, 2 * s, 30 * s);
  const blobs = [[-14, -34, 13], [13, -33, 14], [0, -45, 16], [-4, -30, 12], [20, -42, 9], [-20, -43, 9]];
  for (const [a, b, r] of blobs) disc(x, c[0], cx + a * s, base + b * s + 3, r * s);
  for (const [a, b, r] of blobs) disc(x, c[1], cx + a * s - 1, base + b * s, r * s - 1);
  for (const [a, b, r] of blobs) disc(x, c[2], cx + a * s - 4, base + b * s - 4, Math.round(r * s * .55));
  for (let i = 0; i < 40; i++) { const [a, b, r] = blobs[Math.floor(rnd() * 6)]; R(x, rnd() < .5 ? c[3] : c[2], cx + a * s + (rnd() - .5) * r * 1.5 * s, base + b * s + (rnd() - .5) * r * 1.5 * s, 2, 1); }
}
function backdrop(w, h, summer) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); seed = 7;
  const g = Math.round(h * .66), m = w >> 1; // ground line, middle
  const sky = summer ? ['#58b7ea', '#79c8f0', '#9cd9f5', '#c2e9fa'] : ['#96d3f1', '#aedff5', '#c8eaf7', '#e4f3f6'];
  sky.forEach((s, i) => R(x, s, 0, g * i / 4, w, g / 4 + 1));
  for (const [a, b, s] of [[.16, .2, 1], [.78, .12, 1.3], [.55, .3, .8]]) { R(x, '#fff', w * a - 13 * s, h * b, 26 * s, 5 * s); R(x, '#fff', w * a - 7 * s, h * b - 4 * s, 13 * s, 5 * s); }
  // school building
  const bw = Math.min(w * .92, 190), bh = Math.min(g * .62, 92), bx = m - bw / 2, by = g - bh;
  R(x, '#f3ead8', bx, by, bw, bh); R(x, '#d9ccb4', bx, by + bh * .5, bw, 2); R(x, '#8790ad', bx - 2, by - 3, bw + 4, 5);
  for (let r = 0; r < 3; r++) for (let i = bx + 6; i < bx + bw - 12; i += 16) { R(x, '#66708f', i, by + 8 + r * bh * .3, 11, bh * .17); R(x, '#bfe4f3', i + 1, by + 9 + r * bh * .3, 9, bh * .17 - 2); R(x, '#e8f7fc', i + 1, by + 9 + r * bh * .3, 3, bh * .17 - 2); }
  R(x, '#e6dac3', m - 15, by - 14, 30, bh + 14); R(x, '#8790ad', m - 17, by - 17, 34, 4); disc(x, '#66708f', m, by - 2, 8); disc(x, '#fff', m, by - 2, 6); R(x, '#d3344e', m, by - 6, 1, 5); R(x, '#23264a', m, by - 2, 4, 1);
  // hedge, wall and gate
  R(x, '#3f8b5b', 0, g - 13, w, 9); for (let i = 0; i < w; i += 3) R(x, i % 2 ? '#5fae69' : '#3f8b5b', i, g - 14 - (i * 7 % 3), 3, 4);
  R(x, '#c9b7a3', 0, g - 6, m - 46, 14); R(x, '#c9b7a3', m + 46, g - 6, w, 14); R(x, '#e2d5c4', 0, g - 8, m - 46, 3); R(x, '#e2d5c4', m + 46, g - 8, w, 3);
  R(x, '#dcd6cf', 0, g + 8, w, h); R(x, '#efe9e1', m - 38, g - 4, 76, h);
  for (let y = g + 8, k = 0; y < h; y += 9 + k * 2, k++) { R(x, '#cbc3ba', 0, y, w, 1); for (let i = (k % 2) * 12 - 6; i < w; i += 24) R(x, '#cbc3ba', i, y, 1, 9 + k * 2); }
  tree(x, m - 70, g + 6, 1, summer); tree(x, m + 72, g + 8, 1.15, summer);
  for (const s of [-1, 1]) { const a = m + s * 44 - 7; R(x, '#8c5a49', a, g - 40, 14, 52); R(x, '#a9705b', a, g - 40, 4, 52); for (let y = g - 36; y < g + 10; y += 5) R(x, '#7a4a3c', a, y, 14, 1); R(x, '#e2d5c4', a - 2, g - 43, 18, 5); R(x, '#23264a33', a - 2, g + 12, 20, 3); }
  R(x, '#f7f2e6', m - 49, g - 28, 8, 22); for (let i = 0; i < 4; i++) R(x, '#23264a', m - 47, g - 26 + i * 5, 4, 3);
  if (!summer) for (let i = 0; i < 90; i++) R(x, rnd() < .5 ? '#ffc4d5' : '#ffe0e9', rnd() * w, g + 8 + rnd() * (h - g), 2, 1);
  return c;
}
const petals = Array.from({ length: 26 }, () => ({ x: Math.random() * 400, y: Math.random() * 300, s: .6 + Math.random() * .8 }));
/** people: [{ch, x (-1..1 across the stage), face}] */
export function draw(cv, people, { row, walking, summer, now, dt, calm }) {
  const cw = cv.clientWidth, chh = cv.clientHeight; if (!cw) return;
  const r = Math.min(devicePixelRatio || 1, 2), z = Math.max(2, Math.min(Math.floor(cw / 104), Math.floor(chh / 92))) ;
  const w = Math.ceil(cw / z), h = Math.ceil(chh / z);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const key = w + 'x' + h + summer; if (key !== bgKey) { bg = backdrop(w, h, summer); bgKey = key; }
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(bg, 0, 0);
  const foot = Math.min(h - Math.ceil(66 / z) - 2, Math.round(h * .66 + (h * .34) * .62)), t = Math.floor(now / 110);
  people.forEach((p, i) => {
    const px = Math.round(w / 2 + p.x * w / 2) - 32, col = walking && !calm ? 1 + (t + i * 3) % 8 : 0;
    x.fillStyle = '#23264a30'; x.beginPath(); x.ellipse(px + 32, foot, 13, 4, 0, 0, 7); x.fill();
    x.drawImage(frame(p.ch, p.row ?? row, col, summer ? 'summer' : 'winter', p.face), px, foot - 61);
  });
  if (!calm && !summer) for (const p of petals) { p.x -= dt * 9 * p.s; p.y += dt * 8 * p.s; if (p.y > h) p.y = -3; if (p.x < 0) p.x += w + 4; R(x, p.s > 1 ? '#fff0f4' : '#ffb3ca', p.x % (w + 4), p.y % (h + 4), 2, p.s > 1 ? 2 : 1); }
}

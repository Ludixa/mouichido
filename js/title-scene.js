// The picture behind the title screen: two students on a riverbank in cherry blossom season, looking out over the town.
// Drawn here from scratch, at the size of the window. It follows the player's own clock: day, sunset or night.
import { frame } from './sprite.js';
const LOOKS = {
  day: { sky: ['#5fb4e6', '#7cc5ee', '#9bd5f3', '#bbe4f7', '#d9f0f8', '#f3f6ee'], cloud: ['#ffffff', '#dcecf6'], fuji: ['#8aa6cf', '#7894c1'], snow: ['#ffffff', '#dfe8f5'], hill: ['#8fb6c2', '#74a598'], far: '#9db4cc', near: ['#7f97b4', '#8ea5bf', '#728aa8'], glass: ['#c3dcea', '#b0cbdd'], lit: .5, walls: ['#f2e6cf', '#e8d8c4', '#dfe5ea', '#f4ece0'], roofs: ['#5b6f9a', '#a5604e', '#5f8a82', '#6d6478'], leaf: ['#3f8b5b', '#5fae69'], rail: ['#b9bcc8', '#8d91a3', '#e0e2ea'], water: ['#5a9fd0', '#7fbce2', '#c9e8f6'], grass: ['#5da35a', '#79bd66', '#9ad47c'], path: ['#e4d3b4', '#cdb893'], pink: ['#d9779d', '#f29cbb', '#ffc4d5', '#ffe6ed'], bark: ['#5f4038', '#80594a'], shade: null },
  evening: { sky: ['#5a5a9c', '#8a6cab', '#c37da6', '#ee9490', '#ffb583', '#ffd99a'], cloud: ['#ffd2bd', '#e39cab'], fuji: ['#7a659b', '#69568d'], snow: ['#ffdccb', '#e0adba'], hill: ['#8a6f97', '#6a6389'], far: '#8d7199', near: ['#5f5283', '#6b5c8c', '#544877'], glass: ['#ffd98a', '#7d6d9b'], lit: .45, walls: ['#d8ab98', '#c99a92', '#b79aa6', '#dbb19b'], roofs: ['#4c4a78', '#80485a', '#4f5f77', '#5a4a69'], leaf: ['#3f6358', '#587c5c'], rail: ['#8f7f9d', '#665a83', '#c5a3ab'], water: ['#8a6ba0', '#d98e98', '#ffd3a0'], grass: ['#4f7257', '#6d8a5c', '#a19c63'], path: ['#d2a68c', '#b0847a'], pink: ['#b45a86', '#dd7f9f', '#f7a9b4', '#ffd2c8'], bark: ['#4a3040', '#6d4650'], shade: '#6a2f6a26' },
  night: { sky: ['#101a3d', '#17254f', '#203262', '#2b4075', '#3a5187', '#4f6797'], cloud: ['#4b6090', '#384c7c'], fuji: ['#33457a', '#2b3a6b'], snow: ['#9fb0d6', '#7f92c0'], hill: ['#273966', '#22325a'], far: '#2c3f70', near: ['#1c2a52', '#223160', '#182448'], glass: ['#ffe08a', '#33467a'], lit: .5, walls: ['#4a5684', '#434e7b', '#525e8b', '#4d5480'], roofs: ['#232d58', '#3a2f57', '#28385b', '#2e2c52'], leaf: ['#1d4049', '#295654'], rail: ['#4c5988', '#36426f', '#6a78a6'], water: ['#1f3469', '#2c4784', '#f3d98c'], grass: ['#224a4b', '#2d5c54', '#41765f'], path: ['#5e6690', '#4a5280'], pink: ['#74527f', '#a06f9b', '#cd95b4', '#efc0d0'], bark: ['#2b2340', '#43345a'], shade: '#1420503d' },
};
const R = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
const disc = (x, c, cx, cy, r) => { x.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(Math.max(0, r * r + r * .7 - y * y))); if (w > 0) x.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } };
const chance = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const hourLook = (hour = new Date().getHours()) => hour < 5 || hour >= 19 ? 'night' : hour >= 16 ? 'evening' : 'day';

/** Where things are. On a wide window the menu is on the left, so the students stand on the right. On a tall one it's at the bottom, so everything moves up. */
function plan(w, h) {
  const tall = h > w * 1.05, foot = Math.round(tall ? h * .565 : h * .86);
  return { tall, foot, river: foot - 40, rail: foot - 66, people: Math.round(tall ? w * .5 : w * .7), fuji: Math.round(tall ? w * .3 : w * .52), tree: tall ? w - 8 : w - 16 };
}
function blossom(x, P, rnd, spots) {
  for (const [a, b, r] of spots) disc(x, P.pink[0], a, b + 3, r); for (const [a, b, r] of spots) disc(x, P.pink[1], a - 1, b, r - 1); for (const [a, b, r] of spots) disc(x, P.pink[2], a - 3, b - 3, Math.round(r * .58));
  for (let i = 0; i < spots.length * 9; i++) { const [a, b, r] = spots[Math.floor(rnd() * spots.length)]; R(x, rnd() < .6 ? P.pink[3] : P.pink[2], a + (rnd() - .5) * r * 1.6, b + (rnd() - .5) * r * 1.6, 2, 1); }
}
function backdrop(w, h, look) {
  const [c, x] = sheet(w, h), P = LOOKS[look], L = plan(w, h), rnd = chance(11), base = L.rail + 6, n = P.sky.length;
  // Sky, each band broken up where it meets the next
  P.sky.forEach((s, i) => R(x, s, 0, base * i / n, w, base / n + 1));
  for (let i = 1; i < n; i++) { const y = Math.round(base * i / n); for (let a = 0; a < w; a += 2) { R(x, P.sky[i], a, y - 2, 1, 1); R(x, P.sky[i], a + 1, y - 1, 1, 1); R(x, P.sky[i - 1], a, y + 1, 1, 1); } }
  if (look === 'night') { for (let i = 0; i < w / 4; i++) R(x, rnd() < .3 ? '#ffffff' : '#9fb3e0', rnd() * w, rnd() * base * .6, 1, 1); const mx = L.tall ? w * .8 : w * .6; disc(x, '#fff3c4', mx, h * .14, 9); disc(x, P.sky[1], mx + 4, h * .14 - 3, 8); }
  if (look === 'evening') { disc(x, '#ffe7ad', L.fuji + 60, base - 26, 12); disc(x, '#fff6d8', L.fuji + 60, base - 26, 9); }
  // Mount Fuji
  const top = base - 74, side = y => 7 + (y - top) * .72 + ((y - top) / 74) ** 2 * 34;
  for (let y = top; y < base; y++) { const s = side(y); R(x, P.fuji[0], L.fuji - s, y, s * 2, 1); R(x, P.fuji[1], L.fuji + s * .15, y, s * .85, 1); if (y < top + 25) { const cut = y > top + 14; if (!cut || (y - top) % 1 === 0) { for (let a = -s; a < s; a++) if (!cut || (Math.abs(Math.round(a * .9)) + 3) % 9 > (y - top - 14) * .8) R(x, a < s * .15 ? P.snow[0] : P.snow[1], L.fuji + a, y, 1, 1); } } }
  // Hills, then the city in the distance
  for (let a = 0; a < w; a++) { R(x, P.hill[0], a, base - 14 - Math.sin(a / 31) * 5 - Math.sin(a / 13) * 2, 1, 30); }
  for (let a = -4; a < w;) { const bw = 7 + rnd() * 9, bh = 12 + rnd() * 17; R(x, P.far, a, base - bh, bw, bh); a += bw + (rnd() < .3 ? 3 : 0); }
  for (let a = -6; a < w;) {
    const bw = 13 + Math.floor(rnd() * 12), bh = 12 + Math.floor(rnd() * 23), c = P.near[Math.floor(rnd() * 3)]; R(x, c, a, base - bh, bw, bh + 4); if (rnd() < .3) R(x, c, a + 4, base - bh - 4, 4, 4);
    for (let j = base - bh + 3; j < base - 3; j += 4) for (let i = a + 2; i < a + bw - 2; i += 4) R(x, rnd() < P.lit ? P.glass[0] : P.glass[1], i, j, 2, 2); a += bw + 1;
  }
  { const tx = L.tall ? w * .84 : w * .38, ty = base - 62; for (let y = 0; y < 62; y++) { const s = y < 14 ? 0 : (y - 12) ** 1.55 / 38; const c = y % 14 < 7 ? '#e8664a' : look === 'night' ? '#c9b6c8' : '#fbf3ea'; if (s < 2) R(x, c, tx - s, ty + y, s * 2 + 1, 1); else { R(x, c, tx - s, ty + y, 2, 1); R(x, c, tx + s - 1, ty + y, 2, 1); if (y % 6 === 0) R(x, c, tx - s, ty + y, s * 2, 1); } } R(x, '#e8664a', tx - 4, ty + 26, 9, 4); }
  // Rooftops under the railway
  for (let a = -8, k = 0; a < w; k++) { const bw = 22 + Math.floor(rnd() * 14), y = base + 1 + Math.floor(rnd() * 5), rf = P.roofs[Math.floor(rnd() * 4)]; R(x, P.walls[Math.floor(rnd() * 4)], a + 2, y + 7, bw - 4, 26); for (let i = 0; i < 8; i++) R(x, rf, a + (7 - i) * .5, y + i, bw - (7 - i), 1); R(x, P.lit && rnd() < .6 ? P.glass[0] : P.glass[1], a + 6, y + 11, 6, 5); if (bw > 28) R(x, rnd() < .5 ? P.glass[0] : P.glass[1], a + 17, y + 11, 6, 5); a += bw - 1; if (k % 3 === 1) { disc(x, P.leaf[0], a + 3, y + 12, 6); disc(x, P.leaf[1], a + 2, y + 10, 4); a += 8; } }
  // The railway on its concrete legs
  for (let a = 9; a < w; a += 46) { R(x, P.rail[1], a, L.rail + 5, 8, 24); R(x, P.rail[0], a, L.rail + 5, 4, 24); }
  R(x, P.rail[0], 0, L.rail, w, 6); R(x, P.rail[2], 0, L.rail, w, 1); R(x, P.rail[1], 0, L.rail + 5, w, 1);
  for (let a = 28; a < w; a += 58) { R(x, P.rail[1], a, L.rail - 22, 1, 22); R(x, P.rail[1], a - 5, L.rail - 20, 11, 1); } R(x, P.rail[1], 0, L.rail - 19, w, 1);
  // The far bank, with a line of trees in flower, and the river
  R(x, P.grass[0], 0, L.river - 5, w, 7); for (let a = 0; a < w; a += 3) R(x, P.grass[1], a, L.river - 6 + a * 7 % 3, 2, 3);
  for (let a = 14; a < w; a += 31) { R(x, P.bark[0], a, L.river - 12, 2, 9); blossom(x, P, rnd, [[a - 5, L.river - 14, 6], [a + 6, L.river - 14, 6], [a, L.river - 18, 7]]); }
  R(x, P.water[0], 0, L.river, w, 20); for (let i = 0; i < w / 2; i++) R(x, P.water[1], rnd() * w, L.river + 1 + rnd() * 18, 3 + rnd() * 7, 1);
  // Our bank: long grass, then the path
  const bank = L.river + 18; R(x, P.grass[1], 0, bank, w, h - bank); R(x, P.grass[2], 0, bank, w, 2);
  for (let i = 0; i < w * 1.3; i++) { const a = rnd() * w, b = bank + rnd() * 26; R(x, rnd() < .5 ? P.grass[0] : P.grass[2], a, b, 1, 2 + rnd() * 2); }
  const way = L.foot - 9; R(x, P.path[0], 0, way, w, 26); R(x, P.path[1], 0, way, w, 1); R(x, P.path[1], 0, way + 25, w, 2); for (let i = 0; i < w / 5; i++) R(x, P.path[1], rnd() * w, way + 3 + rnd() * 20, 2 + rnd() * 3, 1);
  for (let i = 0; i < (h - way - 26) * w / 40; i++) R(x, rnd() < .5 ? P.grass[0] : P.grass[2], rnd() * w, way + 28 + rnd() * (h - way - 26), 1, 2);
  for (let i = 0; i < w; i++) R(x, rnd() < .5 ? P.pink[2] : P.pink[3], w * (1 - rnd() ** 1.6), way - 4 + rnd() * (h - way), 2, 1);
  return c;
}
/** The big tree in front of everything: its trunk at the right edge, its branches across the top. */
function branches(w, h, look) {
  const [c, x] = sheet(w, h), P = LOOKS[look], L = plan(w, h), rnd = chance(5), t = L.tree, g = L.foot + 12, up = Math.max(6, g - 150), reach = L.tall ? w * .62 : Math.min(w * .42, 190);
  for (let y = up; y < g; y++) { const s = 7 + (y > g - 12 ? (y - g + 12) * .7 : 0), lean = Math.sin((y - up) / (g - up) * 2.2) * 5; R(x, P.bark[0], t - s - lean + 5, y, s * 2, 1); R(x, P.bark[1], t - s - lean + 5, y, 4, 1); if (y % 9 === 0) R(x, P.bark[0], t - s - lean + 6, y, 4, 1); }
  for (let a = 0; a < reach; a++) { const y = up + 22 - Math.sin(a / reach * 1.9) * 22 + a * .04; R(x, P.bark[0], t - a, y, 1, Math.max(2, 7 - a / reach * 6)); R(x, P.bark[1], t - a, y, 1, 1); }
  const spots = []; for (let i = 0; i < reach / 7; i++) { const a = i / (reach / 7), r = 15 - a * 7 + rnd() * 5; spots.push([t + 10 - a * reach - rnd() * 6, up + 10 - Math.sin(a * 1.9) * 20 + (rnd() - .45) * 24 * (1.1 - a * .6), Math.round(r)]); }
  for (let i = 0; i < 6; i++) spots.push([t - 14 + rnd() * 34, up - 12 + rnd() * 34, 15 + Math.floor(rnd() * 5)]); blossom(x, P, rnd, spots); return c;
}
const petals = Array.from({ length: 34 }, () => ({ x: Math.random() * 900, y: Math.random() * 500, s: .6 + Math.random() * .8, p: Math.random() * 6 }));
let kept = {};
/** pair: the player and a classmate. calm: the player's device asks for less movement. */
export function drawTitle(cv, pair, { now, calm, look, season }) {
  const cw = cv.clientWidth, ch = cv.clientHeight; if (!cw) return;
  const z = Math.max(2, Math.round(Math.min(ch / 215, cw / 135))), w = Math.ceil(cw / z), h = Math.ceil(ch / z), P = LOOKS[look], L = plan(w, h), t = calm ? 0 : now / 1000;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const key = [w, h, look].join(); if (kept.key !== key) kept = { key, back: backdrop(w, h, look), front: branches(w, h, look) };
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(kept.back, 0, 0);
  for (const [a, b, s, v] of [[.1, .3, 1.2, 1.6], [.46, .13, 1.5, 1], [.72, .33, 1, 2], [.95, .2, 1.3, 1.3]]) { const px = (a * (w + 90) + t * v) % (w + 90) - 45, py = L.foot * b; if (py > L.rail - 60 && Math.abs(px - L.fuji) < 26) continue; R(x, P.cloud[1], px - 17 * s, py + 2, 34 * s, 4 * s); R(x, P.cloud[0], px - 17 * s, py, 32 * s, 4 * s); R(x, P.cloud[0], px - 9 * s, py - 4 * s, 15 * s, 5 * s); R(x, P.cloud[0], px - 2 * s, py - 6 * s, 7 * s, 4 * s); }
  // A train every so often. It stands still in the picture for anyone who asked for less movement.
  const long = 4 * 41, run = calm ? .45 * w + 60 : (t * 46 + 40) % (w + long + 420) - 0, tx = w - run;
  for (let i = 0; i < 4; i++) { const a = tx + i * 41; if (a > w || a < -41) continue; R(x, look === 'night' ? '#8d97bd' : look === 'evening' ? '#e0b9b0' : '#eef0f5', a, L.rail - 14, 40, 13); R(x, '#f28c28', a, L.rail - 5, 40, 2); R(x, '#4a5270', a, L.rail - 1, 40, 1); for (let k = 0; k < 5; k++) R(x, look === 'day' ? '#6f87a8' : '#ffe9a8', a + 3 + k * 7, L.rail - 11, 5, 4); }
  for (let i = 0; i < w / 9; i++) if (Math.sin(t * 1.4 + i * 2.3) > .35) R(x, P.water[2], (i * 53) % w, L.river + 3 + i * 7 % 14, 3, 1);
  const gap = 15, season2 = season || 'winter';
  pair.forEach((ch, i) => {
    const px = L.people + (i ? gap : -gap), turn = !calm && (t + i * 5) % 17 > 14.5, row = turn ? (i ? 1 : 3) : 0;   // now and then one looks at the other
    x.fillStyle = '#23264a40'; x.beginPath(); x.ellipse(px, L.foot, 12, 3, 0, 0, 7); x.fill(); x.drawImage(frame(ch, row, 0, season2, ''), px - 32, L.foot - 61);
  });
  x.drawImage(kept.front, 0, 0);
  for (const p of petals) { const a = p.x - t * 13 * p.s + Math.sin(t * 1.5 + p.p) * 5, b = p.y + t * 9 * p.s; R(x, p.s > 1 ? P.pink[3] : P.pink[2], ((a % w) + w) % w, b % h, 2, p.s > 1 ? 2 : 1); }
  if (P.shade) { x.globalCompositeOperation = 'source-over'; R(x, P.shade, 0, 0, w, h); }
}

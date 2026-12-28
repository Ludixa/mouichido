// The places in the game. Each map paints itself once, then lists what blocks the way and where things are.
// Units are tiles of 32 pixels. 'solid' rows: [x, y, w, h].
import { piece } from './art.js';
const T = 32;
let x, seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
const disc = (c, cx, cy, r, q = 1) => { x.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r + r * .7 - y * y)); if (w > 0) x.fillRect(Math.round(cx - w), Math.round(cy + y * q), w * 2, 1); } };
const put = (n, px, py) => piece(x, n, px, py);
const box = (c, a, b, w, h, o = '#4b3a3f') => { R(o, a, b, w, h); R(c, a + 1, b + 1, w - 2, h - 2); };
const shadow = (a, b, w, h = 5) => R('#23264a2e', a, b, w, h);
/* ---- ground ---- */
const each = (a, b, w, h, f) => { for (let j = b; j < b + h; j++) for (let i = a; i < a + w; i++) f(i * T, j * T, i, j); };
const grass = (a, b, w, h) => { if (season === 'snow') { R('#eef3f8', a * T, b * T, w * T, h * T); for (let k = 0; k < w * h * 3; k++) R(rnd() < .5 ? '#dce5ee' : '#ffffff', (a + rnd() * w) * T, (b + rnd() * h) * T, 3, 1); return; } R('#8fcb6b', a * T, b * T, w * T, h * T); each(a, b, w, h, (p, q) => { for (let k = 0; k < 5; k++) { const i = p + rnd() * 30, j = q + rnd() * 30; R(rnd() < .5 ? '#7dbb5d' : '#a3da7e', i, j, 2, 1); R('#7dbb5d', i, j + 1, 1, 1); } if (rnd() < .08) { const i = p + 6 + rnd() * 18, j = q + 6 + rnd() * 18; R('#fff', i, j, 3, 1); R('#fff', i + 1, j - 1, 1, 3); R('#f6d365', i + 1, j, 1, 1); } }); };
const paving = (a, b, w, h, c = ['#d9d0c4', '#e4dcd1', '#c8beb1']) => { R(c[0], a * T, b * T, w * T, h * T); each(a, b, w, h, (p, q, i, j) => { for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) { const o = r * 8; R(rnd() < .3 ? c[1] : c[0], p + k * 16, q + r * 16, 16, 16); R(c[2], p + k * 16, q + r * 16 + 15, 16, 1); R(c[2], p + (k * 16 + o) % 32, q + r * 16, 1, 16); } }); };
const road = (a, b, w, h) => { R('#6c7183', a * T, b * T, w * T, h * T); each(a, b, w, h, (p, q) => { for (let k = 0; k < 4; k++) R(rnd() < .5 ? '#636879' : '#777c8e', p + rnd() * 30, q + rnd() * 30, 2, 1); }); R('#9da1b0', a * T, b * T, w * T, 2); R('#9da1b0', a * T, (b + h) * T - 2, w * T, 2); };
const wood = (a, b, w, h, c = ['#d9a873', '#c99560', '#e4b684']) => { R(c[0], a * T, b * T, w * T, h * T); for (let j = b * T, n = 0; j < (b + h) * T; j += 8, n++) { R(c[1], a * T, j + 7, w * T, 1); for (let i = a * T + (n % 3) * 20; i < (a + w) * T; i += 60) R(c[1], i, j, 1, 8); if (n % 2) R(c[2], a * T + rnd() * (w - 1) * T, j + 2, 14, 1); } };
const tatami = (a, b, w, h) => { R('#cdd49a', a * T, b * T, w * T, h * T); for (let j = b * T; j < (b + h) * T; j += 2) R('#c2ca8c', a * T, j, w * T, 1); for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { R('#5d6b45', (a + i) * T, (b + j) * T, 2, 64); R('#5d6b45', (a + i) * T, (b + j) * T, 64, 2); } };
const lino = (a, b, w, h, c = ['#e9ddc2', '#dccdac']) => each(a, b, w, h, (p, q, i, j) => R(c[(i + j) % 2], p, q, T, T));
const water = (a, b, w, h) => { R('#5aaad0', a, b, w, h); for (let k = 0; k < w * h / 500; k++) R(rnd() < .5 ? '#7cc4e2' : '#4c9ac2', a + rnd() * (w - 10), b + rnd() * h, 8, 1); };
/* ---- things ---- */
let season = 'spring', MONTH = ['四月', 'はじめまして！'];
/** What's written on the classroom board. */
export const setBoard = (a, b) => { if (MONTH[0] === a && MONTH[1] === b) return; MONTH = [a, b]; delete done.class; };
/** The sign over the classroom door: 1-1 in the first year, then 2-1 and 3-1. */
let grade = 1; const roomSign = () => '一二三'[grade - 1] + '年一組';
export const setGrade = n => { if (n === grade) return; grade = n; MAPS.class.name = `Classroom ${n}-1`; MAPS.class.ja = roomSign(); delete done.class; delete done.hall; };
export const nowSeason = () => season;
/** 'spring' has the blossom out, 'green' is the rest of the warm months, 'autumn' has red leaves, in 'winter' the cherry trees are bare, and 'snow' covers everything. Every place is painted again when it changes. */
export function setSeason(s) { if (s === season) return; season = s; for (const k in done) delete done[k]; }
export function tree(cx, base, s = 1, pink = true) {
  const c = season === 'snow' ? ['#7d8ca0', '#b9c8d6', '#e6eef5', '#ffffff'] : season === 'winter' && pink ? ['#66503f', '#856b57', '#a48c78', '#bda792'] : season === 'autumn' && pink ? ['#a8432a', '#d9693a', '#f0a04b', '#f8cf7a'] : pink && season === 'spring' ? ['#d9779d', '#f29cbb', '#ffc4d5', '#ffe6ed'] : ['#2c7350', '#46985a', '#78bd68', '#a9da86']; shadow(cx - 18 * s, base - 3, 36 * s, 6);
  R('#5f4038', cx - 4 * s, base - 32 * s, 8 * s, 32 * s); R('#80594a', cx - 4 * s, base - 32 * s, 3 * s, 32 * s);
  const B = [[-16, -38, 15], [15, -37, 16], [0, -52, 19], [-4, -34, 14], [24, -48, 10], [-24, -50, 10]];
  for (const [a, b, r] of B) disc(c[0], cx + a * s, base + b * s + 3, r * s); for (const [a, b, r] of B) disc(c[1], cx + a * s - 1, base + b * s, r * s - 1); for (const [a, b, r] of B) disc(c[2], cx + a * s - 4, base + b * s - 4, Math.round(r * s * .55));
  for (let i = 0; i < 46; i++) { const [a, b, r] = B[Math.floor(rnd() * 6)]; R(rnd() < .5 ? c[3] : c[2], cx + a * s + (rnd() - .5) * r * 1.5 * s, base + b * s + (rnd() - .5) * r * 1.5 * s, 2, 1); }
}
const bush = (a, b, w) => { shadow(a, b + 14, w); for (let i = 0; i < w; i += 10) { disc('#3f8b5b', a + i + 6, b + 9, 8); disc('#5fae69', a + i + 5, b + 7, 6); R('#8fd07f', a + i + 2, b + 3, 3, 1); } };
const windows = (a, b, n, w = 18, h = 16, gap = 8, lit) => { for (let i = 0; i < n; i++) { const p = a + i * (w + gap); box(lit ? '#ffe9a8' : '#a8d8ec', p, b, w, h, '#5b5f7c'); R(lit ? '#fff6d8' : '#dff3fa', p + 2, b + 2, 4, h - 4); R('#5b5f7c', p + w / 2, b, 1, h); } };
const roof = (a, b, w, h, c = ['#5b6f9a', '#48598a', '#7186b2']) => { R('#33395c', a - 5, b, w + 10, h); R(c[0], a - 4, b + 1, w + 8, h - 2); for (let j = b + 4; j < b + h; j += 6) { R(c[1], a - 4, j + 4, w + 8, 1); for (let i = a - 4 + (j % 12 ? 4 : 0); i < a + w + 4; i += 9) { R(c[1], i, j - 1, 1, 6); R(c[2], i + 2, j, 4, 1); } } };
function house(a, b, w, wall = '#f2e6cf', rf) { shadow(a, b - 2, w, 8); box(wall, a, b - 62, w, 62); R('#00000012', a + 1, b - 14, w - 2, 13); roof(a, b - 96, w, 38, rf); windows(a + 10, b - 50, Math.max(1, Math.floor((w - 50) / 26))); box('#8a5a3c', a + w - 32, b - 36, 20, 36); R('#e7c84f', a + w - 17, b - 19, 2, 3); R('#c7bcae', a + w - 36, b - 3, 28, 5); }
/** Every sign is remembered with its place, so pointing at it can show what it says. */
let noted = null; export const SIGNS = {};
/** The host family's home: two storeys, as wide as the family needs, with its front door straight above the tile at doorX. */
let family = { size: 'medium', name: '' };
function hostHouse(doorX, base) {
  const w = { small: 112, medium: 152, large: 198 }[family.size], a = Math.max(4, doorX - { small: 76, medium: 104, large: 150 }[family.size]), up = family.size === 'small' ? 18 : 10, u = a + up, uw = w - up * 2, door = doorX - 11, wallC = '#f2e6cf';
  shadow(a, base - 2, w, 8); box(wallC, a, base - 58, w, 58); R('#00000012', a + 1, base - 13, w - 2, 12); R('#c9b79a', a + 1, base - 6, w - 2, 5);
  roof(a, base - 70, w, 14); box(wallC, u, base - 122, uw, 54); roof(u - 4, base - 154, uw + 8, 36);
  // upstairs: windows, then a balcony with washing out on it
  windows(u + 8, base - 112, Math.floor((uw - 8) / 28), 20, 18, 8); const bw = Math.min(uw - 16, family.size === 'large' ? 104 : 66), bx = u + 6; R('#5b5f7c', bx, base - 84, bw, 2); for (let i = 0; i <= bw; i += 5) R('#8790ad', bx + i, base - 84, 2, 17); R('#e6e9f0', bx, base - 70, bw, 4); for (const [i, c] of [[8, '#fff'], [22, '#8fb7e0'], [36, '#ee9ab2'], ...(bw > 80 ? [[52, '#f3c23b'], [68, '#fff'], [84, '#5fae69']] : [])]) R(c, bx + i, base - 94, 10, 12);
  // downstairs: a wide window on the garden side, the door under a small porch
  const left = door - a - 14, right = a + w - door - 34; if (left > 24) windows(a + 8, base - 44, Math.max(1, Math.floor(left / 28)), 20, 24, 8); if (right > 22) windows(door + 32, base - 44, Math.max(1, Math.floor(right / 28)), 18, 22, 8);
  R('#33395c', door - 8, base - 47, 38, 6); R('#5b6f9a', door - 7, base - 46, 36, 4); box('#8a5a3c', door, base - 41, 22, 41); R('#a9764a', door + 4, base - 36, 14, 14); R('#e7c84f', door + 17, base - 18, 2, 4); R('#c7bcae', door - 4, base - 3, 30, 5); box('#fff0b8', door - 7, base - 34, 5, 6);
  // the gateposts, the letter box and the name plate (表札)
  for (const g of [door - 20, door + 34]) { box('#b9b2a6', g, base - 19, 8, 21); R('#d9d3c8', g - 1, base - 21, 10, 3); } box('#c7343f', door + 34, base - 15, 8, 7); if (family.name) sign(family.name, door - 23 - family.name.length * 11, base - 18, family.name.length * 11 + 4, '#f4f2ea', '#23264a', 14);
}
const sign = (t, a, b, w, bg, fg = '#fff', h = 18) => { noted?.push([t, a, b, w, h]); box(bg, a, b, w, h, '#33395c'); x.fillStyle = fg; x.font = `${h - 5}px "DotGothic16","Zen Maru Gothic",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, Math.round(a + w / 2), Math.round(b + h / 2 + 1)); };
const lamp = (a, b) => { shadow(a - 6, b - 2, 14, 4); R('#4a5270', a, b - 60, 3, 60); R('#4a5270', a - 7, b - 62, 17, 3); disc('#fff0b8', a - 5, b - 56, 4); disc('#fff0b8', a + 8, b - 56, 4); };
const vend = (a, b, n) => { shadow(a, b - 2, 26); if (!put(n ? 'vend2' : 'vend1', a, b - 32)) { box(n ? '#eef1f6' : '#d3453e', a, b - 34, 24, 34); box('#a8d8ec', a + 3, b - 30, 18, 14); } };
const bench = (a, b) => { shadow(a, b - 2, 52); R('#6b4632', a + 4, b - 12, 3, 12); R('#6b4632', a + 45, b - 12, 3, 12); box('#b98050', a, b - 16, 52, 7); box('#c89062', a, b - 26, 52, 6); };
const table = (a, b, w, h, c = '#c48a55') => { shadow(a + 2, b + h, w - 4, 6); box(c, a, b, w, h); R('#ffffff30', a + 3, b + 3, w - 6, 2); R('#00000022', a + 1, b + h - 6, w - 2, 5); };
const shelf = (a, b, w, cs) => { box('#8a5a3c', a, b, w, 58); for (let r = 0; r < 3; r++) { R('#6b4632', a + 2, b + 4 + r * 18, w - 4, 15); for (let i = a + 4; i < a + w - 6; i += 5) { const h = 8 + rnd() * 5; R(cs[Math.floor(rnd() * cs.length)], i, b + 18 + r * 18 - h, 4, h); } } };
const wall = (a, b, w, c = '#f3e6cc', d = '#d9c6a2', h = 2) => { R(c, a * T, b * T, w * T, h * T); R('#ffffff40', a * T, b * T, w * T, 5); R(d, a * T, (b + h) * T - 9, w * T, 9); R('#8b7355', a * T, (b + h) * T - 1, w * T, 1); };
const sofa = (a, b, w, c, d) => { shadow(a, b + 34, w); box(c, a, b, w, 20); box(d, a, b + 14, w, 22); box(c, a, b + 8, 10, 28); box(c, a + w - 10, b + 8, 10, 28); };
const desk = (a, b) => { shadow(a, b + 22, 34); box('#d8a56a', a, b, 34, 20); R('#ecc088', a + 2, b + 2, 30, 3); R('#8d929c', a + 3, b + 20, 3, 8); R('#8d929c', a + 28, b + 20, 3, 8); };
const chair = (a, b) => { box('#c08a52', a, b, 20, 12); box('#d39c62', a, b + 12, 20, 6); };
const BOOK = ['#c7343f', '#3558b0', '#d9a632', '#2f8f8f', '#f4f2ea', '#a48fd0'];
/* ---- the maps ---- */
export const MAPS = {
  home: { w: 18, h: 11, name: 'Home', ja: '家', indoor: true, spots: { door: [9, 10], in: [9, 8], table: [6, 6], sofa: [12, 5], kitchen: [4, 4], bed: [16, 5], desk: [15, 4], host: [5, 5], sib: [13, 5] },
    solid: [[0, 0, 18, 3], [1, 3, 5, 1], [4, 6, 2, 2], [11, 3, 3, 2], [16, 3, 2, 2], [14, 0, 1, 7], [14, 8, 1, 3], [0, 10, 8, 1], [11, 10, 7, 1], [0, 9, 8, 1], [11, 9, 4, 1]],
    paint() {
      wood(0, 2, 14, 9); tatami(14, 2, 4, 9); wall(0, 1, 18); R('#6e5a48', 0, 0, 18 * T, T); R('#8a7058', 0, T - 4, 18 * T, 4);
      // kitchen
      box('#eef1f6', 1 * T, 2 * T + 4, 36, 60, '#7b8296'); R('#c3cada', T + 2, 2 * T + 26, 32, 2); R('#7b8296', T + 28, 2 * T + 12, 3, 10); box('#e8ded0', 2 * T + 6, 3 * T - 6, 122, 36, '#7a6a5a'); R('#b98d5a', 2 * T + 7, 3 * T + 12, 120, 17); for (let i = 0; i < 4; i++) R('#9a7244', 2 * T + 7 + i * 30, 3 * T + 12, 1, 17); box('#9fb3c4', 2 * T + 16, 3 * T, 30, 10); R('#5b6478', 2 * T + 30, 3 * T - 8, 2, 9); box('#3b3f52', 4 * T + 10, 3 * T, 34, 10); disc('#5a6078', 4 * T + 19, 3 * T + 5, 3); disc('#5a6078', 4 * T + 35, 3 * T + 5, 3); box('#d6503f', 4 * T + 27, 3 * T - 10, 18, 12); R('#f4f2ea', 4 * T + 33, 3 * T - 13, 6, 3); box('#c89a64', 2 * T + 6, T + 8, 122, 24); windows(8 * T, T + 10, 1, 46, 34);
      R('#f7d9a0', 8 * T - 4, T + 6, 10, 42); R('#f7d9a0', 9 * T + 12, T + 6, 10, 42);
      table(4 * T, 6 * T, 64, 44); disc('#fff', 4 * T + 16, 6 * T + 12, 7, .7); disc('#e39a4a', 4 * T + 16, 6 * T + 12, 4, .7); disc('#fff', 5 * T + 14, 6 * T + 12, 7, .7); disc('#e39a4a', 5 * T + 14, 6 * T + 12, 4, .7); disc('#fff', 4 * T + 30, 6 * T + 26, 6, .7); chair(4 * T + 6, 8 * T - 14); chair(5 * T + 6, 8 * T - 14);
      // living room
      R('#d98a8f', 10 * T + 10, 5 * T + 6, 116, 74); R('#e8a9a4', 10 * T + 16, 5 * T + 12, 104, 62); sofa(11 * T, 3 * T + 4, 92, '#5f8f86', '#7dada2'); R('#f6d98a', 11 * T + 16, 3 * T + 12, 14, 12); shelf(12 * T + 14, T + 2, 44, BOOK); box('#fff', 11 * T - 6, T + 12, 24, 20); R('#f29cbb', 11 * T - 2, T + 16, 16, 8);
      // your room
      R('#cbb48c', 14 * T, 0, 14, 11 * T); R('#e6d2aa', 14 * T + 2, 0, 5, 11 * T); R('#cdd49a', 14 * T, 7 * T, 14, T); box('#f7f5ee', 16 * T + 2, 3 * T, 58, 62); R('#8fb7e0', 16 * T + 3, 3 * T + 22, 56, 39); R('#a9caea', 16 * T + 3, 3 * T + 22, 56, 6); box('#fff', 16 * T + 12, 3 * T + 5, 38, 13); windows(16 * T + 6, T + 10, 1, 42, 30); shelf(14 * T + 18, 2 * T - 6, 36, BOOK); box('#d3453e', 15 * T + 4, 9 * T, 34, 40); R('#a92f35', 15 * T + 6, 9 * T + 18, 30, 3);
      // the entrance hall, one step down
      R('#6e5a48', 0, 9 * T, 8 * T, 2 * T); R('#6e5a48', 11 * T, 9 * T, 7 * T - 96, 2 * T); lino(8, 9, 3, 2, ['#a7a29a', '#b5b0a8']); R('#8a5a3c', 8 * T, 9 * T - 5, 96, 6); R('#6b4632', 8 * T, 9 * T + 1, 96, 2); for (const [i, c] of [[4, '#4a4d57'], [34, '#c7343f'], [66, '#6b4632']]) { R(c, 8 * T + i, 9 * T + 8, 7, 11); R(c, 8 * T + i + 9, 9 * T + 8, 7, 11); } R('#8a5a3c', 8 * T + 24, 11 * T - 5, 48, 5);
      box('#5f8f5a', 13 * T - 4, 8 * T - 14, 16, 12); put('plant', 13 * T - 4, 8 * T - 22);
    } },
  town: { w: 44, h: 16, name: 'Kichijoji', ja: '吉祥寺', spots: { home: [4, 7], shops: [18, 8], konbini: [23, 7], station: [38, 7], vend: [30, 8], old: [27, 9], park: [31, 15], start: [22, 9], shop2: [15, 7], school: [43, 9] },
    solid: [[0, 0, 44, 7], [0, 11, 30, 1], [33, 11, 11, 1], [0, 12, 30, 4], [33, 12, 11, 4], [29, 7, 2, 1], [9, 7, 1, 1], [25, 7, 1, 1]],
    paint(visiting) {
      R('#a9dcf5', 0, 0, 44 * T, 3 * T); R('#c8eaf7', 0, T, 44 * T, 2 * T); for (let i = 0; i < 44; i += 3) { const h = 20 + rnd() * 40; R('#b9cfe2', i * T, 3 * T - h, 80, h + 40); }
      R('#d3d8e6', 11 * T, 3 * T, 33 * T, 4 * T); grass(0, 3, 12, 4); paving(0, 7, 44, 2); road(0, 9, 44, 2); for (let i = 0; i < 44; i += 2) R('#e9ebf2', i * T, 10 * T - 1, 30, 2); for (let i = 0; i < 5; i++) R('#f3f4f8', 30 * T + 8, 9 * T + 4 + i * 12, 84, 6);
      grass(0, 11, 44, 5); paving(30, 11, 3, 5);
      bush(6 * T + 14, 7 * T - 20, 62); if (visiting) house(2 * T + 16, 7 * T, 128, '#dfe6ea', ['#6b7a52', '#55633f', '#83946a']); else hostHouse(4 * T + 16, 7 * T); tree(10 * T, 7 * T + 2, .9);
      paving(11, 5, 33, 2);
      if (!put('chalet', 11 * T + 8, T + 4)) house(11 * T + 8, 7 * T, 96, '#f2e6cf', ['#d9694f', '#b8503c', '#ec8a6c']);
      sign('パン', 11 * T + 26, 5 * T - 10, 60, '#d9694f');
      if (!put('house', 14 * T + 16, -3 * T)) house(14 * T + 16, 7 * T, 128, '#c89a64', ['#4f8a6c', '#3d7058', '#69a586']);
      sign('ラーメン', 15 * T + 8, 4 * T + 16, 80, '#c7343f'); if (!put('red', 15 * T, 5 * T + 6)) R('#d3453e', 15 * T, 5 * T + 6, 96, 14);
      // konbini (made up)
      shadow(19 * T, 7 * T - 2, 5.5 * T, 8); box('#f7f7f4', 19 * T, 4 * T - 6, 5.5 * T, 102); R('#3aa17e', 19 * T + 1, 4 * T + 8, 5.5 * T - 2, 8); R('#f4a93c', 19 * T + 1, 4 * T + 16, 5.5 * T - 2, 5); sign('ひなたマート', 19 * T + 34, 4 * T - 14, 110, '#3aa17e', '#fff', 22); box('#cdeefa', 19 * T + 8, 5 * T, 96, 58, '#5b5f7c'); for (let i = 0; i < 5; i++) R(BOOK[i], 19 * T + 14 + i * 18, 5 * T + 34, 12, 22); box('#dff6fd', 22 * T + 16, 5 * T, 50, 63, '#5b5f7c'); R('#5b5f7c', 23 * T + 8, 5 * T, 2, 63);
      if (!put('store', 25 * T, 7 * T - 150)) { house(25 * T, 7 * T, 220, '#8a5a3c', ['#3d4666', '#2f3753', '#525d82']); } sign('本', 26 * T + 8, 5 * T - 2, 24, '#2b3560'); if (!put('blue', 30 * T, 5 * T + 6)) R('#3f8fd2', 30 * T, 5 * T + 6, 96, 14);
      vend(29 * T + 4, 8 * T - 2); vend(30 * T + 2, 8 * T - 2, 1);
      // station
      shadow(34 * T, 7 * T - 2, 9 * T, 8); box('#e6e4de', 34 * T, 3 * T, 9 * T, 4 * T); R('#8790ad', 34 * T - 6, 3 * T - 8, 9 * T + 12, 12); R('#f28c28', 34 * T + 1, 3 * T + 8, 9 * T - 2, 4); sign('吉祥寺駅', 36 * T, 3 * T + 18, 5 * T, '#2b3560', '#fff', 26); box('#3b4260', 36 * T + 16, 5 * T + 6, 128, 58); for (let i = 0; i < 4; i++) { box('#cfd5e2', 36 * T + 28 + i * 30, 6 * T, 14, 32, '#7b8296'); R('#48c08a', 36 * T + 32 + i * 30, 6 * T + 4, 6, 4); } windows(34 * T + 8, 4 * T + 8, 2, 20, 40); windows(41 * T + 6, 4 * T + 8, 2, 20, 40);
      lamp(18 * T + 16, 7 * T + 6); lamp(33 * T, 7 * T + 6); put('pole', 9 * T + 8, 6 * T - 2 - 16);
      bush(0, 11 * T + 2, 29 * T); bush(33 * T + 10, 11 * T + 2, 10 * T); sign('井の頭公園 ↓', 33 * T + 10, 11 * T - 14, 96, '#3f8b5b'); for (let i = 1; i < 29; i += 4) tree(i * T + 10, 15 * T, 1.1); tree(35 * T, 15 * T, 1.2); tree(39 * T, 15 * T, 1.1); tree(43 * T, 15 * T, 1.1);
    } },
  platform: { w: 24, h: 10, name: 'Station platform', ja: '駅', spots: { stairs: [3, 7], staff: [9, 6], wait: [14, 5], bench: [16, 6] }, solid: [[0, 0, 24, 5], [0, 9, 24, 1], [1, 7, 2, 2], [17, 7, 2, 1], [21, 7, 1, 1]], train: 1,
    paint() {
      R('#a9dcf5', 0, 0, 24 * T, 2 * T); for (let i = 0; i < 24; i += 2) { const h = 14 + rnd() * 34; R('#b9cfe2', i * T, 2 * T - h, 54, h); } R('#8b8378', 0, 2 * T, 24 * T, 3 * T); for (let i = 0; i < 380; i++) R(rnd() < .5 ? '#7b7369' : '#a0988c', rnd() * 24 * T, 2 * T + rnd() * 90, 3, 2); for (let i = 0; i < 24 * T; i += 20) R('#6b5a4c', i, 3 * T, 9, 34); R('#c9ced8', 0, 3 * T + 4, 24 * T, 3); R('#c9ced8', 0, 4 * T - 4, 24 * T, 3); R('#5d6172', 0, 5 * T - 10, 24 * T, 10);
      paving(0, 5, 24, 5, ['#cfd2da', '#dcdfe6', '#b9bdc8']); R('#f0f1f5', 0, 5 * T, 24 * T, 5); for (let i = 0; i < 24 * T; i += 12) { R('#f3c23b', i, 5 * T + 12, 11, 10); R('#d9a62a', i + 2, 5 * T + 14, 7, 1); R('#d9a62a', i + 2, 5 * T + 18, 7, 1); }
      box('#8790ad', T, 7 * T - 6, 64, 70); for (let i = 0; i < 6; i++) R('#b8bfd2', T + 6, 7 * T + i * 10, 52, 5); sign('出口', T + 8, 6 * T + 4, 48, '#e8b830', '#23264a'); sign(scenery.sign, 10 * T, 6 * T - 6 + 90, 214, '#fff', '#23264a', 22); sign('1', 13 * T + 12, 8 * T - 26, 22, '#f3c23b', '#23264a', 20); bench(17 * T + 4, 8 * T); vend(21 * T + 4, 8 * T, 1);
    } },
  gate: { w: 24, h: 14, name: 'School gate', ja: '学校', spots: { gate: [12, 13], door: [12, 6], tree: [6, 10] }, solid: [[0, 0, 24, 5], [0, 5, 11, 1], [14, 5, 10, 1], [0, 12, 10, 2], [15, 12, 9, 2], [4, 9, 1, 1], [19, 9, 1, 1]],
    paint() {
      R('#a9dcf5', 0, 0, 24 * T, 3 * T); grass(0, 3, 24, 2); grass(0, 5, 24, 9); each(3, 7, 7, 4, () => 0); R('#dcc294', 1 * T, 7 * T, 8.5 * T, 4 * T); R('#dcc294', 15.5 * T, 7 * T, 7.5 * T, 4 * T); paving(10, 5, 5, 9);
      box('#f3ead8', T, 14, 22 * T, 5 * T); R('#8790ad', T - 6, 8, 22 * T + 12, 8); for (let r = 0; r < 3; r++) windows(2 * T, 28 + r * 46, 8, 28, 26, 8); for (let r = 0; r < 3; r++) windows(14 * T + 24, 28 + r * 46, 7, 28, 26, 8); box('#e6dac3', 10 * T, 4, 5 * T, 5 * T + 20); disc('#66708f', 12.5 * T, 40, 20); disc('#fff', 12.5 * T, 40, 17); R('#23264a', 12.5 * T, 27, 2, 14); R('#d3344e', 12.5 * T, 39, 11, 2); box('#8fb9cc', 10 * T + 20, 3 * T + 10, 120, 74, '#5b5f7c'); for (let i = 1; i < 4; i++) R('#5b5f7c', 10 * T + 20 + i * 30, 3 * T + 10, 2, 74); R('#8790ad', 10 * T - 6, 3 * T, 5 * T + 12, 10); R('#c9b7a3', 0, 5 * T + 14, 10 * T, 6); R('#c9b7a3', 15 * T, 5 * T + 14, 9 * T, 6); bush(T, 5 * T + 6, 8 * T); bush(15.5 * T, 5 * T + 6, 7 * T);
      tree(4.5 * T, 10 * T, 1.3); tree(19.5 * T, 10 * T, 1.3); bench(6 * T, 11 * T); R('#c9b7a3', 0, 12 * T, 9.7 * T, 24); R('#c9b7a3', 15.3 * T, 12 * T, 9 * T, 24); R('#e2d5c4', 0, 12 * T - 4, 9.7 * T, 6); R('#e2d5c4', 15.3 * T, 12 * T - 4, 9 * T, 6); for (const a of [9.4, 14.9]) { box('#a9705b', a * T, 11 * T, 24, 62); R('#e2d5c4', a * T - 3, 11 * T - 4, 30, 7); } grass(0, 13, 9, 1); grass(16, 13, 8, 1);
    } },
  hall: { w: 20, h: 9, name: 'Shoe lockers', ja: '下駄箱', indoor: true, spots: { door: [9, 8], lockers: [7, 5], friend: [11, 4], class: [18, 4], teacher: [15, 4] }, solid: [[0, 0, 20, 3], [2, 5, 4, 1], [12, 6, 4, 1], [0, 8, 8, 1], [11, 8, 9, 1]],
    paint() {
      lino(0, 2, 20, 7, ['#e3d2a8', '#dcc99c']); wall(0, 0, 20, '#eef0e4', '#c8cdb8', 3); R('#a7a29a', 0, 6.6 * T, 20 * T, 2.4 * T); R('#8a7058', 0, 6.6 * T - 4, 20 * T, 5); lino(8, 7, 3, 2, ['#a7a29a', '#b5b0a8']);
      const lock = (a, b) => { shadow(a, b + 32, 128, 6); box('#a9764a', a, b - 32, 128, 64); for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { R('#6b4632', a + 4 + i * 15, b - 28 + r * 15, 13, 12); if (rnd() < .7) { R(rnd() < .6 ? '#f4f2ea' : '#6b4632', a + 6 + i * 15, b - 21 + r * 15, 9, 4); R('#c7343f55', a + 6 + i * 15, b - 21 + r * 15, 3, 4); } } }; lock(2 * T, 5 * T); lock(12 * T, 6 * T);
      windows(T, 22, 5, 34, 36, 10); sign(roomSign(), 17 * T, 10, 74, '#fff', '#23264a', 20); box('#c89a64', 17 * T + 12, 36, 50, 60); box('#dff3fa', 17 * T + 18, 42, 38, 22); box('#7a9a6a', 10 * T, 20, 120, 44, '#8a5a3c'); for (let i = 0; i < 5; i++) { box('#fff', 10 * T + 8 + i * 22, 28 + (i % 2) * 6, 16, 20, '#c8cdb8'); R(BOOK[i], 10 * T + 10 + i * 22, 31 + (i % 2) * 6, 11, 3); }
    } },
  class: { w: 18, h: 12, name: 'Classroom 1-1', ja: '一年一組', indoor: true, spots: { door: [15, 4], front: [8, 4], teacher: [9, 4], seat: [3, 10], a: [5, 8], b: [5, 10], mid: [7, 6] }, solid: [[0, 0, 18, 3], [7, 3, 2, 1], ...[2, 4, 6, 9, 11, 13].flatMap(i => [5, 7, 9].map(j => [i, j, 1, 1]))],
    paint() {
      wood(0, 2, 18, 10, ['#e0b57e', '#d2a469', '#eac692']); wall(0, 0, 18, '#f4efdf', '#cdbf9c', 3); box('#2f5a49', 4 * T, 12, 9 * T, 62, '#8a5a3c'); R('#3b6b58', 4 * T + 6, 18, 9 * T - 40, 3); x.fillStyle = '#e8f2ea'; x.font = '15px "DotGothic16",sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; for (const [t, a, b] of [[MONTH[0], 12 * T, 28], [MONTH[1], 5 * T, 42]]) { x.fillText(t, a, b); noted?.push([t, a, b - 9, t.length * 15, 18]); } R('#8a5a3c', 4 * T, 73, 9 * T, 5);
      box('#fff', 14 * T - 8, 14, 34, 44); for (let i = 0; i < 5; i++) R('#8d929c', 14 * T - 3, 20 + i * 7, 24, 2); box('#c89a64', 15 * T + 12, 26, 52, 70); box('#dff3fa', 15 * T + 20, 32, 36, 24); disc('#66708f', 2 * T, 30, 13); disc('#fff', 2 * T, 30, 11); R('#23264a', 2 * T, 22, 1, 9); R('#23264a', 2 * T, 30, 7, 1);
      box('#b98050', 7 * T, 3 * T, 64, 34); R('#d39c62', 7 * T + 2, 3 * T + 2, 60, 5); for (let j = 3; j < 12; j += 3) { R('#cdeefa', 0, j * T + 4, 7, 2.5 * T); R('#5b5f7c', 7, j * T + 4, 2, 2.5 * T); R('#fff8df55', 9, j * T + 14, 26, 2 * T); } for (const i of [2, 4, 6, 9, 11, 13]) for (const j of [5, 7, 9]) { desk(i * T, j * T); chair(i * T + 7, j * T + 26); }
    } },
  kitchen: { w: 14, h: 9, name: 'Cooking room', ja: '調理室', indoor: true, spots: { door: [12, 4], stove: [6, 6], cook: [8, 4], a: [4, 6] }, solid: [[0, 0, 14, 3], [3, 7, 7, 2]],
    paint() { lino(0, 2, 14, 7, ['#e6ecee', '#d8e1e4']); wall(0, 0, 14, '#f4efdf', '#bfd0d0', 3); box('#eef1f6', T, 2 * T - 26, 44, 56, '#7b8296'); shelf(3 * T, 14, 90, ['#fff', '#8fb7e0', '#f4a93c', '#c7343f']); windows(6.5 * T, 18, 3, 40, 40, 8); box('#c89a64', 11.6 * T, 26, 52, 70); box('#dfe5ea', 3 * T, 7 * T, 7 * T, 60, '#7b8296'); box('#3b3f52', 5 * T, 7 * T + 8, 60, 26); disc('#5a6078', 5 * T + 16, 7 * T + 20, 8, .6); box('#d6503f', 6 * T + 2, 7 * T + 4, 30, 18); box('#9fb3c4', 8 * T, 7 * T + 8, 46, 24); box('#e9c794', 3 * T + 10, 7 * T + 10, 40, 22); disc('#fff', 3 * T + 22, 7 * T + 20, 5, .8); disc('#fff', 3 * T + 36, 7 * T + 20, 5, .8); } },
  konbini: { w: 14, h: 9, name: 'Hinata Mart', ja: 'ひなたマート', indoor: true, spots: { door: [7, 8], clerk: [11, 4], counter: [10, 5], milk: [3, 4], eggs: [6, 4] }, solid: [[0, 0, 14, 3], [1, 3, 7, 1], [11, 5, 3, 1], [2, 6, 4, 1], [0, 8, 6, 1], [9, 8, 5, 1], [10, 3, 4, 1]],
    paint() { lino(0, 2, 14, 7, ['#f2f4f5', '#e4e9ec']); wall(0, 0, 14, '#eaf6f1', '#3aa17e', 3); const fr = (a, c) => { box('#dff3fa', a, 20, 96, 104, '#5b6478'); for (let r = 0; r < 4; r++) { R('#8fa3b3', a + 3, 44 + r * 24, 90, 3); for (let i = 0; i < 8; i++) R(c[(i + r) % c.length], a + 7 + i * 11, 28 + r * 24, 8, 16); } }; fr(T + 6, ['#fff', '#8fb7e0', '#fff', '#f4a93c']); fr(4 * T + 20, ['#e9c794', '#f7e6c6', '#c7343f', '#5fae69']); sign('牛乳', T + 30, 4, 48, '#3558b0'); sign('卵', 5 * T + 26, 4, 34, '#d9a632'); shadow(2 * T, 7 * T, 128); box('#f7f7f4', 2 * T, 6 * T - 20, 128, 52, '#5b6478'); for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) R(BOOK[(i * 3 + r) % 6], 2 * T + 5 + i * 11, 6 * T - 15 + r * 22, 8, 15); box('#f7f7f4', 11 * T, 5 * T - 4, 96, 40, '#5b6478'); R('#3aa17e', 11 * T + 1, 5 * T + 12, 94, 8); box('#3b4260', 12 * T, 5 * T - 20, 26, 20); R('#8fe0c0', 12 * T + 4, 5 * T - 16, 18, 8); box('#c89a64', 10 * T + 10, 26, 110, 60); for (let i = 0; i < 6; i++) box(BOOK[i], 10 * T + 16 + i * 17, 34 + (i % 2) * 22, 12, 16); R('#cdeefa', 6 * T, 9 * T - 5, 96, 5); } },
  park: { w: 26, h: 15, name: 'Inokashira Park', ja: '井の頭公園', spots: { gate: [2, 7], sheet: [13, 9], a: [15, 9], b: [11, 9], bridge: [21, 7], b2: [22, 8] }, solid: [[0, 0, 26, 5], [12, 10, 3, 1], [5, 11, 1, 1], [19, 11, 1, 1], [0, 14, 26, 1], [5, 6, 1, 1]],
    paint() { grass(0, 0, 26, 15); for (let i = 1; i < 26; i += 3) tree(i * T, 2.2 * T, 1, i % 2); water(0, 2.6 * T, 26 * T, 2.2 * T); R('#8a7a66', 0, 4.8 * T, 26 * T, 5); R('#a8967e', 0, 4.8 * T, 26 * T, 2); for (const i of [4, 10, 17]) { box('#f4f2ea', i * T, 3.4 * T, 44, 13); R(BOOK[i % 3], i * T + 2, 3.4 * T + 3, 40, 3); R('#c89a64', i * T + 14, 3.4 * T - 3, 14, 5); } R('#e8d7b0', 0, 6.4 * T, 26 * T, 1.9 * T); for (let i = 0; i < 160; i++) R('#dcc99c', rnd() * 26 * T, 6.4 * T + rnd() * 60, 3, 1); R('#3f7fc4', 12 * T - 8, 8.7 * T + 10, 112, 62); R('#5a97d6', 12 * T - 4, 8.7 * T + 14, 104, 54); box('#8a5a3c', 12.6 * T, 9.8 * T, 54, 26); for (let i = 0; i < 3; i++) { disc('#fff', 12.6 * T + 11 + i * 16, 9.8 * T + 13, 6); R('#23232b', 12.6 * T + 8 + i * 16, 9.8 * T + 14, 6, 5); } tree(5.5 * T, 7 * T - 8, 1.3); tree(5.5 * T, 12 * T, 1.5); tree(19.5 * T, 12 * T, 1.6); tree(24.5 * T, 13.4 * T, 1.3); tree(1.2 * T, 13.5 * T, 1.3); bench(8 * T, 6.4 * T); if (season === 'spring') for (let i = 0; i < 260; i++) R(rnd() < .5 ? '#ffc4d5' : '#ffe0e9', rnd() * 26 * T, 2.6 * T + rnd() * 12 * T, 2, 1); } },
};
/** Sets the house to the size of the host family. Small leaves out the sofa corner; large adds a children's room. bed2: a second bed, when you share. */
const HOME = MAPS.home;
export function fitHome(size, bed2, name = '') {
  family = { size, name }; for (const k of ['town', 'lane']) delete done[k];
  const cut = size === 'small' ? 3 : 0, add = size === 'large' ? 8 : 0, room = i => i >= 14 ? i - cut : i, move = ([a, b, ...r]) => [room(a) + add, b, ...r], w = HOME.w - cut + add;
  const solid = [[0, 0, w, 3], ...HOME.solid.slice(1).filter(s => !(cut && s[0] === 11 && s[1] === 3)).map(s => cut && s[0] === 11 ? [11, s[1], s[1] === 10 ? 4 : 0, 1] : s).map(move), ...(bed2 ? [move([16, 6, 2, 2])] : []), ...(add ? [[0, 3, 2, 2], [0, 6, 2, 2], [5, 3, 2, 1], [7, 0, 1, 7], [7, 8, 1, 3], [0, 9, 8, 2]] : [])];
  const spots = { ...HOME.spots, other: [7, 5], older: [10, 6], older2: [10, 4], young: [7, 7], young2: [6, 8], gma: [3, 5], gpa: [2, 7], gmb: [3, 8], gpb: [7, 4], bed2: [15, 6], ...(cut ? { sib: [9, 5], sofa: [9, 6] } : {}) }; for (const k in spots) spots[k] = move(spots[k]); if (add) spots.kids = [4, 6];
  MAPS.home = { ...HOME, w, spots, solid, paint() {
    const c = x, piece = (from, wide, to) => { c.save(); c.beginPath(); c.rect(to * T, 0, wide * T, HOME.h * T); c.clip(); c.translate((to - from) * T, 0); HOME.paint(); if (bed2) { box('#f7f5ee', 16 * T + 2, 6 * T, 58, 60); R('#d98a8f', 16 * T + 3, 6 * T + 20, 56, 39); R('#e8a9a4', 16 * T + 3, 6 * T + 20, 56, 6); box('#fff', 16 * T + 12, 6 * T + 4, 38, 13); } c.restore(); };
    if (cut) { piece(0, 11, 0); piece(14, 4, 11); } else piece(0, 18, add);
    if (add) { // the children's room
      wood(0, 2, 7, 9, ['#e4c08e', '#d6ae78', '#eecfa2']); wall(0, 1, 7, '#dfeaf0', '#b7cbd6'); R('#6e5a48', 0, 0, 7 * T, T); R('#8a7058', 0, T - 4, 7 * T, 4); R('#cbb48c', 7 * T, 0, 32, 7 * T); R('#cbb48c', 7 * T, 8 * T, 32, 3 * T); R('#e6d2aa', 7 * T + 2, 0, 6, 7 * T); wood(7, 7, 1, 1); R('#6e5a48', 0, 9 * T, 8 * T, 2 * T);
      for (const [j, c1, c2] of [[3, '#d9a632', '#ecc25c'], [6, '#5fae69', '#86c88c']]) { box('#f7f5ee', 2, j * T, 58, 62); R(c1, 3, j * T + 22, 56, 39); R(c2, 3, j * T + 22, 56, 6); box('#fff', 12, j * T + 5, 38, 13); }
      box('#d8a56a', 5 * T, 3 * T - 4, 60, 30); R('#ecc088', 5 * T + 2, 3 * T - 2, 56, 3); box('#fff', 5 * T + 10, 3 * T + 4, 18, 13); R('#c7343f', 5 * T + 36, 3 * T + 4, 12, 4); windows(3 * T, T + 10, 1, 46, 30); shelf(5 * T, T - 6, 50, BOOK);
      R('#7db3d8', 3 * T, 6 * T, 100, 66); R('#93c3e2', 3 * T + 4, 6 * T + 4, 92, 58); box('#c7343f', 3 * T + 16, 7 * T + 8, 14, 14); box('#f3c23b', 3 * T + 28, 7 * T + 12, 12, 12); disc('#3f8fd2', 5 * T + 4, 7 * T + 18, 7);
    } } };
  delete done.home;
}
/** For places kept in other files: the same drawing tools, and a way to add maps. ctx() is only valid inside paint(). */
export const paint = { note: (...sign) => noted?.push(sign), T, R, disc, put, box, shadow, rnd: () => rnd(), grass, paving, road, wood, tatami, lino, water, tree, bush, windows, roof, house, hostHouse, season: nowSeason, sign, lamp, vend, bench, table, shelf, wall, sofa, desk, chair, each, BOOK, ctx: () => x };
/** Where the player lives puts its own hills or harbour behind the streets, and its own colour on the train. */
export const scenery = { behind: null, stripe: '#f3b51f', sign: '吉祥寺 きちじょうじ' };
/** Draws these places again next time they're needed. */
export const repaint = (...ids) => { for (const k of ids) delete done[k]; };
export const addMaps = more => Object.assign(MAPS, more);
const done = {};
export function painted(id) {
  if (done[id]) return done[id]; const m = MAPS[id], c = document.createElement('canvas'); c.width = m.w * T; c.height = m.h * T; x = c.getContext('2d'); x.imageSmoothingEnabled = false; seed = 11; noted = SIGNS[id] = []; m.paint(); noted = null; return done[id] = c;
}
/** The orange-striped local train, drawn at px across the platform. */
export function train(ctx, px, open) { const o = x; x = ctx; for (let c = 0; c < 3; c++) { const a = Math.round(px + c * 300), b = 58; box('#d5d9e2', a, b, 296, 88, '#4a5270'); R('#eef0f5', a + 2, b + 2, 292, 6); R(scenery.stripe, a + 1, b + 50, 294, 8); R('#4a5270', a + 6, b + 86, 284, 8); for (let i = 0; i < 4; i++) { const d = a + 22 + i * 72; if (i < 3) box('#8fc7de', d + 32, b + 16, 32, 26, '#5b5f7c'); if (i < 3) R('#cfeaf5', d + 34, b + 18, 8, 22); box(open ? '#ffe9b0' : '#c3c9d6', d, b + 12, 28, 76, '#5b5f7c'); if (!open) { R('#5b5f7c', d + 14, b + 12, 1, 76); box('#8fc7de', d + 3, b + 18, 9, 26, '#5b5f7c'); box('#8fc7de', d + 16, b + 18, 9, 26, '#5b5f7c'); } } } x = o; }
export function blocked(id, i, j) { const m = MAPS[id]; return i < 0 || j < 0 || i >= m.w || j >= m.h || m.solid.some(([a, b, w, h]) => i >= a && i < a + w && j >= b && j < b + h); }

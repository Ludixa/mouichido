// Our own drawings for the street, in place of licensed pieces of the same size. Drawn from scratch, so they can be shown and shared anywhere.
// The two-week version always uses these. The full game uses them when the licensed pack isn't there.
let x, seed; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
const INK = '#33395c', box = (c, a, b, w, h, o = INK) => { R(o, a, b, w, h); R(c, a + 1, b + 1, w - 2, h - 2); };
/** A window with a rounded top: frame, glass with the sky in it, a cross bar. */
function arched(a, b, w, h, lit) {
  const g = lit ? ['#ffe2a0', '#fff3cf', '#f6c877'] : ['#8cc4e0', '#d8f0fa', '#6aa6c8'], cut = [3, 1, 1];
  cut.forEach((c, j) => R(INK, a + c, b + j, w - c * 2, 1)); R(INK, a, b + 3, w, h - 3);
  R('#fffaf0', a + 3, b + 1, w - 6, 1); R('#fffaf0', a + 2, b + 2, w - 4, 1); R('#fffaf0', a + 1, b + 3, w - 2, h - 4);
  R(g[0], a + 4, b + 2, w - 8, 1); R(g[0], a + 3, b + 3, w - 6, h - 6); R(g[2], a + 3, b + h - 8, w - 6, 5);
  for (let j = 0; j < 7; j++) R(g[1], a + 4 + Math.max(0, 4 - j), b + 4 + j, 2, 1);
  const m = a + (w >> 1); R('#fffaf0', m - 1, b + 1, 2, h - 2); R('#fffaf0', a + 2, b + (h >> 1), w - 4, 1); R('#c9bfae', m + 1, b + 3, 1, h - 5);
}
const loaf = (a, b, w, c = '#d98a45') => { R('#7a4526', a, b + 1, w, 4); R(c, a + 1, b, w - 2, 4); R('#f2b970', a + 2, b, w - 4, 1); for (let i = a + 3; i < a + w - 2; i += 3) R('#8f5630', i, b + 1, 1, 2); };
/** The bakery, 96 by 192: a tiled mansard roof with a dormer, plaster upstairs, and a lit shop front under an awning. The sign goes at 114. */
function bakery(p, q) {
  const r = (c, a, b, w, h) => R(c, p + a, q + b, w, h); seed = 77; shade(p + 2, q + 188, 96);
  // chimney
  r(INK, 70, 0, 14, 24); r('#b7694c', 71, 3, 12, 20); r('#d08a68', 71, 3, 3, 20); r('#8f4c38', 80, 3, 3, 20); for (let j = 6; j < 22; j += 4) { r('#8f4c38', 71, j, 12, 1); r('#8f4c38', 74 + (j % 8 ? 0 : 4), j - 3, 1, 3); } r(INK, 68, 0, 18, 4); r('#d9d0c4', 69, 1, 16, 2);
  // the roof: steep below, flat on top, with rounded tiles
  for (let j = 14; j < 64; j++) {
    const d = Math.round(12 * (1 - Math.min(1, (j - 14) / 42)) ** 1.6), a = d, w = 96 - d * 2, row = (j - 18) >> 2, k = (j - 18) & 3; r(INK, a, j, w, 1); if (j < 16) continue; if (j < 18) { r('#8fae9f', a + 1, j, w - 2, 1); continue; }
    r(['#5f9584', '#558a79', '#4a7c6d', '#365f57'][k], a + 1, j, w - 2, 1);
    for (let i = (row % 2) * 4 - 8; i < 96; i += 8) { const u = i + 1; if (u > a && u < a + w - 2) r('#365f57', u, j, 1, 1); if (k === 0 && u + 2 > a && u + 5 < a + w - 1) r('#83b8a4', u + 2, j, 3, 1); if (k === 3 && u + 3 > a && u + 6 < a + w - 1) r('#4a7c6d', u + 3, j, 3, 1); }
    r('#2f544e', a + w - 4, j, 3, 1); r('#83b8a4', a + 1, j, 1, 1);
  }
  for (let n = 0; n < 16; n++) { const i = 14 + Math.floor(rnd() * 8) * 8, j = 22 + Math.floor(rnd() * 9) * 4; if (i < 70) r(rnd() < .5 ? '#6ea48f' : '#437266', i + ((j - 18 >> 2) % 2 ? 6 : 2), j, 5, 2); }
  // dormer
  for (let j = 0; j < 12; j++) { const w = 6 + j * 3; r(INK, 48 - (w >> 1) - 2, 20 + j, w + 4, 1); r('#5f9584', 48 - (w >> 1), 20 + j, w, 1); if (j > 2) r('#f3e3c6', 48 - (w >> 1) + 5, 20 + j, w - 10, 1); }
  r(INK, 33, 32, 30, 28); r('#f3e3c6', 34, 32, 28, 27); r('#dcc6a0', 58, 32, 4, 27); arched(p + 39, q + 33, 18, 24, true); r('#fffaf0', 36, 58, 24, 2); r('#2f544e', 63, 36, 4, 24);
  // eaves and the plaster upstairs
  r(INK, 0, 62, 96, 6); r('#fffaf0', 1, 63, 94, 2); r('#cbbd9f', 1, 65, 94, 2);
  r(INK, 3, 68, 90, 42); r('#f3e3c6', 4, 68, 88, 42); r('#d2bb95', 4, 68, 88, 3); r('#fbf0d9', 4, 71, 3, 39); r('#dfcaa6', 86, 71, 6, 39);
  for (let n = 0; n < 34; n++) r(rnd() < .5 ? '#fbf0d9' : '#e6d3af', 8 + Math.floor(rnd() * 76), 73 + Math.floor(rnd() * 34), 2 + Math.floor(rnd() * 3), 1);
  for (const a of [13, 57]) {
    for (const s of [a, a + 21]) { r(INK, s, 75, 6, 24); r('#d9694f', s + 1, 76, 4, 22); r('#f0927a', s + 1, 76, 1, 22); for (let j = 78; j < 97; j += 3) r('#a9452f', s + 1, j, 4, 1); }
    arched(p + a + 5, q + 73, 17, 27); r(INK, a + 1, 99, 26, 7); r('#a96a42', a + 2, 100, 24, 5); r('#c98a5c', a + 2, 100, 24, 1);
    for (let i = 0; i < 12; i++) { const u = a + 2 + i * 2, h = 95 + Math.floor(rnd() * 3); r('#3f8b5b', u, h, 3, 5); r('#6fbf74', u, h, 1, 2); if (i % 2) r(['#ff9db6', '#fff', '#f6d365'][i % 3], u, h - 1, 2, 2); }
  }
  r('#b99f74', 47, 78, 2, 5); r('#ffe9a8', 45, 83, 6, 7); r(INK, 44, 82, 8, 1); r(INK, 44, 90, 8, 1); r(INK, 44, 83, 1, 7); r(INK, 51, 83, 1, 7);
  // the board the sign hangs on
  r(INK, 0, 108, 96, 30); r('#7b4a32', 1, 109, 94, 28); r('#a06a48', 1, 109, 94, 2); r('#5f3626', 1, 134, 94, 3); for (let i = 12; i < 95; i += 12) r('#663a28', i, 111, 1, 23); for (const a of [9, 83]) { r('#f0cf6a', a, 112, 4, 1); r('#f0cf6a', a + 1, 113, 2, 4); r('#fff0b8', a, 117, 4, 3); }
  // shop front: a window full of bread, and the door
  r(INK, 2, 138, 92, 51); r('#c9785a', 3, 146, 90, 42); for (let j = 148; j < 188; j += 5) { r('#a65b42', 3, j + 4, 90, 1); for (let i = (j % 2) * 5; i < 90; i += 10) r('#a65b42', 3 + i, j, 1, 4); }
  box('#fffaf0', p + 8, q + 145, 50, 35); r('#8a5a3c', 11, 147, 44, 30); r('#ffdf9e', 12, 148, 42, 28); r('#fff1cc', 12, 148, 42, 5); r('#f4c67c', 12, 171, 42, 5);
  for (const [j, n] of [[160, 0], [173, 1]]) { r('#8a5a3c', 12, j, 42, 2); r('#5f3626', 12, j + 2, 42, 1); if (n) { loaf(p + 14, q + j - 5, 12); loaf(p + 28, q + j - 5, 12, '#c7763a'); r('#8a5a3c', 43, j - 9, 9, 9); for (let i = 0; i < 4; i++) { r('#e0a058', 44 + i * 2, j - 14 + i % 2, 2, 7); r('#f7cf93', 44 + i * 2, j - 14 + i % 2, 1, 3); } } else for (let i = 0; i < 5; i++) { r('#8f5630', 14 + i * 8, j - 4, 6, 4); r(['#e0a058', '#f2c98a', '#d98a45'][i % 3], 15 + i * 8, j - 5, 4, 3); r(i % 2 ? '#7a4526' : '#fff3cf', 16 + i * 8, j - 5, 2, 1); } }
  r('#ffffff90', 14, 149, 1, 9); r('#ffffff90', 16, 149, 1, 6); r('#fffaf0', 32, 146, 2, 33);
  r(INK, 64, 144, 24, 45); r('#3f7565', 65, 145, 22, 43); r('#5f9584', 65, 145, 2, 43); r('#2f544e', 85, 145, 2, 43); r(INK, 68, 149, 16, 24); r('#bfe3ee', 69, 150, 14, 22); r('#e9f8fc', 70, 151, 2, 14); r('#e9f8fc', 73, 151, 1, 9); r('#ffe2a0', 69, 166, 14, 6); r('#fffaf0', 72, 156, 9, 6); r('#d9694f', 74, 158, 5, 2); r('#2f544e', 68, 176, 16, 9); r('#4a7c6d', 69, 177, 14, 7); r('#f0cf6a', 82, 174, 3, 2);
  r('#b9b2a6', 61, 188, 30, 4); r('#e4dcd1', 61, 188, 30, 1); r('#8d857a', 61, 191, 30, 1);
  // awning, over both
  for (let i = 0; i < 12; i++) { const a = 8 * i, c = i % 2 ? ['#fffaf0', '#dccfb9'] : ['#d9694f', '#ad4a35']; r(INK, a, 137, 8, 11); r(c[0], a, 138, 8, 9); r(c[1], a, 144, 8, 2); r(INK, a, 147, 1, 1); r(INK, a + 7, 147, 1, 1); r(INK, a + 1, 148, 6, 1); r(c[1], a + 1, 147, 6, 1); } r(INK, 0, 137, 1, 10); r(INK, 95, 137, 1, 10); r('#00000022', 8, 149, 80, 2);
  // a pot by the wall
  r(INK, 3, 180, 9, 10); r('#e6e9f0', 4, 181, 7, 8); r('#b9c2d6', 9, 181, 2, 8); r('#3f8b5b', 2, 172, 11, 9); r('#6fbf74', 3, 171, 5, 5); r('#a9da86', 4, 172, 2, 1); r('#ff9db6', 9, 174, 2, 2); r('#ff9db6', 5, 177, 2, 2);
}
/** A drinks machine, 24 by 32. warm: the white one, with hot cans on the bottom row; the other is blue. */
function drinks(p, q, warm) {
  const r = (c, a, b, w, h) => R(c, p + a, q + b, w, h), c = warm ? ['#f1f3f7', '#ffffff', '#c3cad9', '#8d97b0'] : ['#2f6fb8', '#5d9bdc', '#215492', '#173d70'];
  r(INK, 1, 0, 22, 1); r(INK, 0, 1, 24, 30); r(INK, 2, 31, 5, 1); r(INK, 17, 31, 5, 1); r(c[0], 1, 1, 22, 29); r(c[1], 1, 1, 1, 29); r(c[2], 21, 1, 2, 29); r(c[3], 1, 28, 22, 2);
  // a lit strip along the top with a wave on it
  r(warm ? '#ee7f5a' : '#eaf6ff', 2, 2, 19, 3); for (let i = 0; i < 19; i++) r(warm ? '#ffd9a0' : '#7fd0ee', 2 + i, 3 + (i % 6 < 3 ? 0 : 1), 1, 1);
  // three shelves of cans and bottles behind glass, with a button under each
  r(INK, 2, 6, 19, 14); r('#dff3fa', 3, 7, 17, 12); const C = ['#d3453e', '#f3c23b', '#3aa17e', '#5b4a8a', '#f28c28', '#3f8fd2', '#7a4a32', '#e87fa0'];
  for (let j = 0; j < 3; j++) { for (let i = 0; i < 6; i++) { const u = 3 + i * 3, k = C[(i * 3 + j * 5 + (warm ? 2 : 0)) % 8]; r(k, u, 7 + j * 4, 2, 2); r('#ffffffa0', u, 7 + j * 4, 1, 1); r(warm && j === 2 ? '#ff6b57' : '#3f8fd2', u, 9 + j * 4, 2, 1); } r('#8d97b0', 3, 10 + j * 4, 17, 1); }
  // coin slot with its little screen, card reader, and the flap
  r(INK, 14, 21, 7, 5); r('#c3cad9', 15, 22, 5, 3); r('#5fe0a0', 15, 22, 3, 1); r(INK, 19, 22, 1, 2); r(warm ? '#3aa17e' : '#f3c23b', 15, 24, 2, 1);
  r(INK, 3, 22, 10, 6); r('#4a5270', 4, 23, 8, 4); r('#7b86a8', 4, 23, 8, 1); r('#23264a', 5, 25, 6, 2);
}
/** A stretch of blue-grey kawara tiles: rounded rows with a ridge line down each column. out: how far each end leans out by the bottom. */
function kawara(a, b, w, h, out = 0, c = ['#5b6f9a', '#48598a', '#7f94bf', '#36446c']) {
  for (let j = 0; j < h; j++) {
    const e = Math.round(out * j / h), l = a - e, n = w + e * 2, k = j % 6; R(INK, l, b + j, n, 1); R(k === 5 ? c[3] : k > 2 ? c[1] : c[0], l + 1, b + j, n - 2, 1);
    for (let i = a - out + (Math.floor(j / 6) % 2) * 0; i < l + n - 3; i += 8) if (i > l) { R(c[3], i, b + j, 1, 1); if (k < 4) R(c[2], i + 2, b + j, k ? 1 : 3, 1); }
  }
  R(INK, a - 1, b - 5, w + 2, 6); R(c[2], a, b - 4, w, 2); R(c[1], a, b - 2, w, 2); for (let i = a + 6; i < a + w - 4; i += 12) R(c[3], i, b - 4, 1, 4);   // the ridge
  R(INK, a - out, b + h, w + out * 2, 5); for (let i = a - out + 1; i < a + w + out - 4; i += 8) { R(c[2], i, b + h, 6, 3); R(c[1], i + 1, b + h + 1, 4, 2); R(c[3], i + 2, b + h + 1, 2, 1); }   // round tile ends
}
const planks = (a, b, w, h, c = ['#8a5a3c', '#a06a48', '#6b4632'], gap = 6) => { R(c[0], a, b, w, h); for (let j = 0; j < h; j += gap) { R(c[1], a, b + j, w, 1); if (j + gap <= h) R(c[2], a, b + j + gap - 1, w, 1); } for (let n = 0; n < w * h / 160; n++) R(rnd() < .5 ? c[1] : c[2], a + Math.floor(rnd() * (w - 9)), b + 2 + Math.floor(rnd() * Math.floor(h / gap)) * gap, 4 + Math.floor(rnd() * 5), 1); };
/** Paper windows with a wooden grid. */
const shoji = (a, b, w, h, lit) => { R(INK, a, b, w, h); R('#7b4a32', a + 1, b + 1, w - 2, h - 2); const c = lit ? ['#ffe9b8', '#fff6dc', '#f6d28c'] : ['#e9eef2', '#ffffff', '#cbd5df']; R(c[0], a + 2, b + 2, w - 4, h - 4); R(c[1], a + 2, b + 2, w - 4, 3); R(c[2], a + 2, b + h - 5, w - 4, 3); for (let i = a + 6; i < a + w - 2; i += 5) R('#a9764a', i, b + 2, 1, h - 4); for (let j = b + 7; j < b + h - 2; j += 6) R('#a9764a', a + 2, j, w - 4, 1); R('#7b4a32', a + (w >> 1) - 1, b + 1, 2, h - 2); };
const lattice = (a, b, w, h) => { R(INK, a, b, w, h); R('#4a3230', a + 1, b + 1, w - 2, h - 2); for (let i = a + 2; i < a + w - 1; i += 3) { R('#a9764a', i, b + 1, 1, h - 2); } R('#8a5a3c', a + 1, b + (h >> 1), w - 2, 2); };
const lantern = (a, b, c = ['#d3453e', '#f0705a', '#a32f36']) => { R(INK, a + 2, b - 2, 4, 2); R(INK, a + 1, b, 6, 11); R(INK, a, b + 1, 8, 9); R(c[0], a + 1, b + 1, 6, 9); R(c[1], a + 2, b + 1, 2, 9); R(c[2], a + 6, b + 2, 1, 7); for (let j = 3; j < 10; j += 2) R(c[2], a + 1, b + j, 6, 1); R('#fff0b8', a + 3, b + 4, 2, 3); R('#f0cf6a', a + 3, b + 11, 2, 2); };
/** The ramen house, 128 by 320. Only the lower part is built, as that's what shows on the street. Its sign goes at 240 and the shop front (stall) over the bottom. */
function ramen(p, q) {
  seed = 41; const X = p, Y = q + 96; shade(X + 2, Y + 223, 126);   // Y: the top of what shows
  kawara(X + 14, Y + 22, 100, 36, 12);
  // the small gable in the middle of the roof
  for (let j = 0; j < 20; j++) { const w = 4 + j * 3; R(INK, X + 64 - (w >> 1) - 2, Y + 14 + j, w + 4, 1); R('#7f94bf', X + 64 - (w >> 1) - 1, Y + 14 + j, w + 2, 1); if (j > 3) { R(INK, X + 64 - (w >> 1) + 5, Y + 14 + j, w - 10, 1); if (w > 14) R('#f3e3c6', X + 64 - (w >> 1) + 6, Y + 14 + j, w - 12, 1); } }
  R('#8a5a3c', X + 63, Y + 22, 2, 12); R('#8a5a3c', X + 50, Y + 28, 28, 2); R('#36446c', X + 34, Y + 34, 60, 2);
  // upstairs: dark timber, paper windows with the light on, a balcony
  R(INK, X + 4, Y + 63, 120, 64); planks(X + 5, Y + 63, 118, 63); R('#00000030', X + 5, Y + 63, 118, 4); for (const a of [5, 118]) { R('#6b4632', X + a, Y + 63, 5, 63); R('#a06a48', X + a, Y + 63, 1, 63); }
  shoji(X + 18, Y + 72, 38, 38, true); shoji(X + 72, Y + 72, 38, 38, true); R('#6b4632', X + 61, Y + 63, 6, 63); R('#a06a48', X + 61, Y + 63, 1, 63);
  R(INK, X + 8, Y + 100, 112, 3); R('#c98a5c', X + 9, Y + 101, 110, 1); for (let i = 0; i < 28; i++) { R('#6b4632', X + 10 + i * 4, Y + 103, 2, 16); R('#a9764a', X + 10 + i * 4, Y + 103, 1, 16); } R(INK, X + 6, Y + 118, 116, 5); R('#a9764a', X + 7, Y + 119, 114, 2); R('#8a5a3c', X + 7, Y + 121, 114, 1);
  for (let i = 0; i < 5; i++) lantern(X + 14 + i * 23, Y + 105);
  // the little roof over the shop, then its front
  kawara(X + 6, Y + 131, 116, 14, 5); R(INK, X + 2, Y + 150, 124, 74); planks(X + 3, Y + 150, 122, 73, ['#7a4a34', '#93603f', '#5d3828'], 8); for (const a of [3, 119]) { R('#5d3828', X + a, Y + 150, 6, 73); R('#a9764a', X + a, Y + 150, 1, 73); }
  R('#8d929c', X + 3, Y + 217, 122, 6); R('#b9b2a6', X + 3, Y + 217, 122, 1); lattice(X + 20, Y + 174, 34, 42); lattice(X + 74, Y + 174, 34, 42);
}
const awning = (p, q, c) => { for (let i = 0; i < 8; i++) { const a = p + i * 12, [m, l, d] = i % 2 ? ['#fffaf0', '#ffffff', '#dccfb9'] : c; R(INK, a, q, 12, 20); R(m, a, q + 1, 12, 17); R(l, a, q + 1, 12, 3); R(d, a, q + 12, 12, 2); R(INK, a, q + 18, 1, 2); R(INK, a + 11, q + 18, 1, 2); R(m, a + 1, q + 18, 10, 1); R(d, a + 1, q + 14, 1, 4); } R(INK, p, q, 1, 20); R(INK, p + 95, q, 1, 20); R(INK, p, q, 96, 1); };
/** The ramen house's front, 96 by 58: an awning, a split curtain, a counter with steam, and stools. */
function stall(p, q) {
  seed = 7; const r = (c, a, b, w, h) => R(c, p + a, q + b, w, h);
  r(INK, 2, 16, 92, 42); r('#5a3a2e', 3, 17, 90, 41); r('#ffd98f', 6, 19, 58, 27); r('#ffeab8', 6, 19, 58, 5); r('#f0b765', 6, 40, 58, 6);
  r('#a9764a', 6, 28, 58, 1); for (let i = 0; i < 9; i++) { r(['#fffaf0', '#c7343f', '#3f8fd2'][i % 3], 9 + i * 6, 24, 4, 4); r('#00000030', 9 + i * 6, 27, 4, 1); }   // bowls on a shelf
  r(INK, 40, 32, 14, 9); r('#c3cad9', 41, 33, 12, 8); r('#ffffff', 42, 33, 2, 8); r('#8d97b0', 50, 33, 3, 8); r('#ffffffb0', 44, 28, 2, 3); r('#ffffffb0', 47, 25, 2, 4); r('#ffffffb0', 50, 29, 2, 3);   // the pot, steaming
  r(INK, 4, 41, 62, 9); r('#c98a5c', 5, 42, 60, 3); r('#8a5a3c', 5, 45, 60, 4); for (const a of [14, 28]) { r('#fffaf0', a, 38, 8, 3); r('#c7343f', a, 39, 8, 1); r('#dccfb9', a + 1, 41, 6, 1); }
  for (const a of [10, 28, 46]) { r(INK, a, 49, 11, 3); r('#d3453e', a + 1, 49, 9, 2); r('#4a5270', a + 2, 52, 2, 6); r('#4a5270', a + 7, 52, 2, 6); }   // stools
  // the curtain, in four parts, with a white ring on each
  for (let i = 0; i < 4; i++) { const a = 6 + i * 15; r(INK, a, 18, 14, 14); r('#b8323a', a, 18, 13, 13); r('#d3453e', a, 18, 4, 13); r('#8f2530', a + 10, 18, 2, 13); r('#fffaf0', a + 4, 21, 5, 1); r('#fffaf0', a + 4, 27, 5, 1); r('#fffaf0', a + 3, 22, 1, 5); r('#fffaf0', a + 9, 22, 1, 5); }
  // sliding door and the menu beside it
  r(INK, 68, 19, 23, 39); r('#a9764a', 69, 20, 21, 38); r('#ffe9b8', 71, 22, 17, 24); r('#fff6dc', 71, 22, 17, 4); for (let i = 74; i < 88; i += 4) r('#a9764a', i, 22, 1, 24); r('#a9764a', 71, 33, 17, 1); r('#8a5a3c', 71, 48, 17, 8); r(INK, 86, 36, 2, 5);
  awning(p, q, ['#d3453e', '#ee7868', '#a32f36']); r('#00000028', 3, 20, 90, 2);
}
/** The bookshop, 256 by 150: a long wooden house with a storeroom beside it. Its sign goes at 84, over the door. */
function bookshop(p, q) {
  seed = 19; const r = (c, a, b, w, h) => R(c, p + a, q + b, w, h); shade(p + 6, q + 149, 250);
  // the storeroom on the right: lower, white plaster, with a crisscross base
  kawara(p + 166, q + 38, 82, 22, 6); r(INK, 166, 65, 86, 85); r('#f4f0e6', 167, 65, 84, 84); r('#d9d2c2', 167, 65, 84, 4); r('#dcd6c8', 245, 69, 6, 80);
  for (const a of [180, 218]) { r(INK, a, 72, 22, 16); r('#8a5a3c', a + 1, 73, 20, 14); r('#26304f', a + 3, 75, 16, 10); for (let i = 0; i < 4; i++) r('#a9764a', a + 5 + i * 4, 75, 1, 10); }
  r('#4a5270', 167, 108, 84, 38); for (let j = 0; j < 38; j++) for (let i = (j % 10); i < 84; i += 10) { r('#e6e9f0', 167 + i, 108 + j, 1, 1); r('#e6e9f0', 167 + (83 - i), 108 + j, 1, 1); } r(INK, 167, 107, 84, 1); r('#b9b2a6', 167, 145, 84, 4);
  // the house: big roof, a low upper floor with a slatted window, a lower roof, the shop
  kawara(p + 14, q + 12, 142, 30, 12); r(INK, 8, 47, 154, 30); r('#f3e3c6', 9, 47, 152, 30); r('#d2bb95', 9, 47, 152, 3); for (const a of [9, 58, 108, 157]) { r('#6b4632', a, 47, 4, 30); r('#a06a48', a, 47, 1, 30); }
  for (const [a, w] of [[17, 36], [66, 38], [116, 36]]) { r(INK, a, 53, w, 18); r('#26304f', a + 1, 54, w - 2, 16); r('#ffd98f', a + 1, 62, w - 2, 8); for (let i = 2; i < w - 2; i += 3) { r('#c98a5c', a + i, 54, 1, 16); r('#8a5a3c', a + i + 1, 54, 1, 16); } }
  kawara(p + 10, q + 77, 150, 18, 6); r(INK, 6, 100, 158, 50); r('#5a3a2e', 7, 100, 156, 49); r('#a06a48', 7, 100, 156, 3); r('#6b4632', 7, 103, 156, 2);
  // inside: shelves of books in the light
  const spines = ['#c7343f', '#3558b0', '#d9a632', '#2f8f8f', '#f4f2ea', '#a48fd0', '#5fae69', '#e88a4a'], books = (a, b, w, h) => { for (let i = 0; i < w - 1;) { const t = 2 + Math.floor(rnd() * 2), g = h - Math.floor(rnd() * 3); r(spines[Math.floor(rnd() * 8)], a + i, b + h - g, Math.min(t, w - i), g); r('#00000030', a + i + t - 1, b + h - g, 1, g); i += t; } };
  r('#ffe2a0', 13, 106, 68, 40); r('#fff1cc', 13, 106, 68, 4); for (let j = 0; j < 3; j++) { r('#7a4a34', 13, 108 + j * 12, 24, 12); books(15, 110 + j * 12, 20, 8); r('#7a4a34', 57, 108 + j * 12, 24, 12); books(59, 110 + j * 12, 20, 8); } r('#c98a5c', 37, 142, 20, 4); r('#ffffff', 45, 108, 4, 5); r('#f0cf6a', 44, 113, 6, 2);
  for (const a of [9, 82, 117, 159]) { r('#6b4632', a, 105, 4, 41); r('#a9764a', a, 105, 1, 41); }
  // the door curtain, the glass doors, and a shelf in the window
  for (let i = 0; i < 3; i++) { r('#2b3560', 14 + i * 23, 104, 21, 10); r('#46558e', 14 + i * 23, 104, 6, 10); r('#e6e9f0', 22 + i * 23, 107, 5, 3); }
  for (const a of [87, 102]) { r(INK, a, 106, 15, 40); r('#a9764a', a + 1, 107, 13, 38); r('#bfe3ee', a + 3, 109, 9, 22); r('#e9f8fc', a + 4, 110, 2, 14); r('#ffe2a0', a + 3, 125, 9, 6); r('#8a5a3c', a + 3, 134, 9, 9); }
  r(INK, 122, 108, 36, 26); r('#fff1cc', 123, 109, 34, 24); r('#8a5a3c', 123, 120, 34, 2); books(125, 112, 30, 8); books(125, 124, 30, 9); r('#ffffff80', 125, 110, 2, 20); r('#8a5a3c', 122, 134, 36, 12); r('#a06a48', 122, 134, 36, 1); for (let i = 126; i < 157; i += 6) r('#6b4632', i, 135, 1, 11); r('#b9b2a6', 7, 146, 156, 3); r('#8d857a', 7, 149, 156, 1);
  // boxes of cheap ones outside
  for (const a of [16, 58]) { r(INK, a, 134, 24, 14); r('#c98a5c', a + 1, 138, 22, 9); r('#a9764a', a + 1, 142, 22, 1); books(a + 2, 133, 20, 6); r('#fffaf0', a + 7, 141, 10, 4); r('#c7343f', a + 9, 142, 6, 1); }
}
/** The stall beside the bookshop, 96 by 58: an awning with book carts and plants under it. */
function bookstall(p, q) {
  seed = 23; const r = (c, a, b, w, h) => R(c, p + a, q + b, w, h), C = ['#c7343f', '#3558b0', '#d9a632', '#2f8f8f', '#f4f2ea', '#a48fd0', '#5fae69'];
  for (const a of [2, 90]) { r(INK, a, 18, 4, 40); r('#a9764a', a + 1, 18, 2, 40); }
  for (const [a, w] of [[9, 34], [52, 34]]) {
    r(INK, a, 25, w, 28); r('#8a5a3c', a + 1, 26, w - 2, 26); r('#a9764a', a + 1, 26, w - 2, 1);
    for (const b of [28, 40]) { r('#4a3230', a + 3, b, w - 6, 10); for (let i = 0; i < w - 7;) { const t = 2 + Math.floor(rnd() * 2), g = 7 + Math.floor(rnd() * 3); r(C[Math.floor(rnd() * 7)], a + 3 + i, b + 10 - g, t, g); r('#00000030', a + 2 + i + t, b + 10 - g, 1, g); i += t; } r('#c98a5c', a + 2, b + 10, w - 4, 1); }
    for (const u of [a + 3, a + w - 8]) { r(INK, u, 52, 5, 6); r('#8d97b0', u + 1, 53, 3, 4); }
  }
  r(INK, 44, 46, 7, 12); r('#d9694f', 45, 48, 5, 9); r('#ad4a35', 48, 48, 2, 9); r('#3f8b5b', 43, 38, 9, 9); r('#6fbf74', 44, 37, 5, 5); r('#a9da86', 45, 38, 2, 1); r('#f6d365', 48, 41, 2, 2);
  awning(p, q, ['#3f7fc4', '#74aee6', '#2a5b96']); r('#00000028', 3, 20, 90, 2);
}
/** A concrete power pole, 16 by 80, with its transformer. */
function pole(p, q) {
  const r = (c, a, b, w, h) => R(c, p + a, q + b, w, h);
  r(INK, 5, 0, 6, 80); r('#b4b1ac', 6, 1, 4, 78); r('#d6d3cd', 6, 1, 1, 78); r('#8f8c8a', 9, 1, 1, 78);
  for (const b of [3, 10]) { r(INK, 0, b, 16, 3); r('#7b86a8', 1, b + 1, 14, 1); for (const a of [1, 13]) { r('#f1f3f7', a, b - 2, 2, 2); r('#8d97b0', a, b, 2, 1); } }
  r(INK, 9, 15, 7, 13); r('#9aa3ba', 10, 16, 5, 11); r('#c3cad9', 10, 16, 1, 11); r('#6d7794', 10, 19, 5, 1); r('#6d7794', 10, 23, 5, 1);
  for (let j = 32; j < 58; j += 6) r(INK, j % 12 < 6 ? 3 : 11, j, 2, 1); for (let j = 62; j < 74; j++) for (let i = 0; i < 4; i++) r((i + j) % 6 < 3 ? '#f3c23b' : '#3b3f55', 6 + i, j, 1, 1);
}
/** A plant in a pot, 16 by 18. */
function plant(p, q) {
  const r = (c, a, b, w, h) => R(c, p + a, q + b, w, h);
  for (const [a, b, w, h] of [[6, 0, 4, 12], [2, 3, 5, 7], [10, 2, 5, 8], [0, 6, 4, 4], [13, 6, 3, 4]]) { r('#2c7350', a, b, w, h); r('#46985a', a, b, w - 1, h - 1); r('#8fd07f', a + 1, b, 1, h - 2); }
  r(INK, 3, 10, 10, 8); r('#d9694f', 4, 11, 8, 6); r('#f0927a', 4, 11, 8, 1); r('#ad4a35', 10, 12, 2, 5);
}
const shade = (a, b, w) => R('#23264a2e', a, b, w, 6);
const OURS = { chalet: bakery, house: ramen, red: stall, store: bookshop, blue: bookstall, pole, plant, vend1: (a, b) => drinks(a, b), vend2: (a, b) => drinks(a, b, true) };
/** Paints one of them. False if there's none by that name. */
export function ours(ctx, name, a, b) { if (!OURS[name]) return false; x = ctx; OURS[name](Math.round(a), Math.round(b)); return true; }

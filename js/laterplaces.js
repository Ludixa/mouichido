// Places for the second and third year: a university, the end of a railway line by the sea, a small interview room, and the class play and planetarium.
// Same shape as MAPS in maps.js. All of them are made up.
import { paint as P, addMaps } from './maps.js';
const { T, R, disc, box, shadow, rnd, grass, paving, wood, water, tree, bush, windows, sign, bench, table, wall } = P;
const INK = '#23264a', PALE = '#f4f2ea', RED = '#c7343f', BLUE = '#3558b0', GOLD = '#d9a632', GREY = '#5b6478';
const sky = (w, h) => { R('#8fd0f2', 0, 0, w * T, h * T); R('#c8eaf7', 0, h * T * .6, w * T, h * T * .4); };
/** Small stars, always the same ones for the same place. */
const stars = (w, h, n) => { for (let i = 0; i < n; i++) { const x = rnd() * w * T, y = rnd() * h * T, r = rnd(); if (r < .12) disc('#fff3c8', x, y, 3); else R(r < .5 ? '#ffffff' : '#a9c8f0', x, y, 2, 2); } };

addMaps({
  campus: { w: 28, h: 14, name: 'The university', ja: '大学', spots: { start: [3, 11], a: [8, 10], b: [10, 11], library: [14, 6], tent: [21, 8], gate: [5, 9] }, solid: [[0, 0, 28, 5], [0, 5, 13, 1], [16, 5, 12, 1], [19, 6, 4, 2], [0, 13, 28, 1], [6, 7, 1, 1], [25, 9, 1, 1]],
    paint() {
      sky(28, 4); grass(0, 5, 28, 9); for (const [a, h, c] of [[1, 3.4, '#efe6d6'], [21, 3, '#e6dccb']]) { box(c, a * T, (5 - h) * T, 6.4 * T, h * T + 20, GREY); for (let r = 0; r < 3; r++) windows((a + .5) * T, (5.3 - h) * T + r * 34, 5, 22, 22, 12); }
      box('#b5654a', 8.6 * T, 8, 11.8 * T, 5.4 * T - 8, '#7a3b2a'); R('#8a4634', 8.6 * T - 5, 4, 11.8 * T + 10, 8); for (let r = 0; r < 4; r++) windows(9.1 * T, 24 + r * 30, 8, 24, 18, 20); box('#dff3fa', 13 * T, 3.9 * T, 3 * T, 1.5 * T, GREY); for (const x of [12.6, 16.1]) box(PALE, x * T, 3.5 * T, 12, 1.9 * T, '#b9b2a2'); sign('図書館', 13.3 * T, 3.2 * T, 76, INK, '#fff', 22);
      paving(0, 9, 28, 3, ['#dcd4c4', '#e6dfd1', '#c8bfad']); paving(13, 6, 3, 3, ['#dcd4c4', '#e6dfd1', '#c8bfad']); for (const [i, j] of [[2, 7.6], [6.5, 8], [10.8, 7.8], [17.8, 7.8], [25.5, 10]]) tree(i * T, j * T, 1.15, false); for (const i of [1, 9, 18, 24]) bush(i * T, 12.9 * T, 60);
      shadow(19 * T, 8 * T - 2, 4 * T, 6); for (const k of [2, 4 * T - 6]) R('#8d929c', 19 * T + k, 6 * T, 4, 2 * T); box('#f3c23b', 19 * T - 4, 5.5 * T, 4 * T + 8, 26, '#a97c1c'); sign('受付', 20.2 * T, 5.6 * T, 54, '#f3c23b', INK, 20); table(19.2 * T, 7 * T, 3.6 * T, 24, '#f7f7f4'); bench(7.4 * T, 12 * T); bench(16 * T, 12 * T);
    } },
  sea_stop: { w: 24, h: 13, name: 'The last stop', ja: '終点', spots: { start: [4, 10], a: [8, 9], b: [10, 10], sea: [14, 7], bench: [17, 9] }, solid: [[0, 0, 24, 6], [0, 12, 24, 1], [2, 6, 5, 2], [18, 8, 2, 1]],
    paint() {
      sky(24, 3); water(0, 2.6 * T, 24 * T, 3.4 * T); R('#3f8fc0', 0, 2.6 * T, 24 * T, 8); for (let i = 0; i < 26; i++) R('#d8f2fb', rnd() * 24 * T, 3 * T + rnd() * 2.6 * T, 20 + rnd() * 22, 2);
      paving(0, 6, 24, 7, ['#cfc9bd', '#dbd5c9', '#bcb5a6']); R('#f3c23b', 0, 6 * T + 10, 24 * T, 5); R('#fff', 0, 6 * T, 24 * T, 5); for (let i = 0; i < 24; i += 3) R('#8d929c', i * T, 5.2 * T, 4, 30); R('#8d929c', 0, 5.2 * T, 24 * T, 3); R('#8d929c', 0, 5.6 * T, 24 * T, 2);
      shadow(2 * T, 8 * T - 2, 5 * T, 8); box('#c89a64', 2 * T, 4.6 * T, 5 * T, 3.4 * T, '#6b4632'); for (let i = 12; i < 5 * T; i += 14) R('#a9764a', 2 * T + i, 4.6 * T, 1, 3.4 * T); R('#4f7a6a', 2 * T - 10, 4 * T, 5 * T + 20, 26); R('#3c6054', 2 * T - 10, 4 * T + 22, 5 * T + 20, 5); box('#6b4632', 4 * T, 6.2 * T, 36, 56); windows(2.4 * T, 5.4 * T, 1, 30, 26, 0, true); sign('終点', 5.4 * T, 5.3 * T, 44, '#fff', INK, 20);
      bench(18 * T, 8.6 * T); for (const [i, c] of [[11, RED], [12.4, '#f3c23b'], [21.6, '#e8674f']]) { box('#b8653f', i * T, 11 * T, 22, 18); for (const d of [4, 11, 18]) { R('#3f8b5b', i * T + d, 10.6 * T, 2, 14); disc(c, i * T + d, 10.5 * T, 5); } }
    } },
  interview: { w: 14, h: 9, name: 'The interview room', ja: '面接室', indoor: true, spots: { door: [11, 7], panel: [7, 3], chair: [7, 6] }, solid: [[0, 0, 14, 3], [4, 4, 7, 1], [0, 8, 14, 1]],
    paint() {
      wood(0, 2, 14, 7, ['#c99c6e', '#bd9062', '#d6aa7d']); wall(0, 0, 14, '#eef0ec', '#b9b2a2', 3); windows(1 * T, 18, 3, 40, 44, 16); sign('面接室', 9.6 * T, 14, 80, INK, '#fff', 22); disc(GREY, 8.4 * T, 34, 13); disc('#fff', 8.4 * T, 34, 11); R(INK, 8.4 * T, 26, 1, 9); R(INK, 8.4 * T, 34, 7, 1);
      shadow(4 * T, 5 * T - 2, 7 * T, 8); table(4 * T, 4 * T - 4, 7 * T, 32, '#d8c3a0'); for (const i of [5, 7.2, 9.4]) { box('#fffef8', i * T, 4 * T, 18, 13, '#c8cdb8'); R('#8d929c', i * T + 3, 4 * T + 4, 11, 1); R('#8d929c', i * T + 3, 4 * T + 8, 9, 1); } box('#8a5a3c', 6.8 * T, 6.6 * T, 38, 10); R('#6b4632', 6.8 * T + 3, 6.9 * T, 3, 18); R('#6b4632', 6.8 * T + 32, 6.9 * T, 3, 18);
    } },
  play: { w: 20, h: 12, name: 'On the stage', ja: '宇宙桃太郎', indoor: true, spots: { start: [4, 8], a: [8, 7], b: [16, 9], peach: [12, 7] }, solid: [[0, 0, 20, 5], [11, 5, 3, 2], [0, 10, 20, 2]],
    paint() {
      R('#141a3a', 0, 0, 20 * T, 6 * T); stars(20, 5, 130); disc('#f2a03c', 3.6 * T, 2 * T, 30); disc('#f7c06a', 3.4 * T, 1.8 * T, 22); R('#fff3c8', 2.2 * T, 2.1 * T, 90, 4); disc('#a9c8f0', 16.6 * T, 1.6 * T, 16); for (let i = 0; i < 60; i++) disc('#ffffff22', i * 11, 3.4 * T + Math.sin(i / 9) * 26, 10);
      wood(0, 5, 20, 5, ['#a9764a', '#9c6a40', '#b58255']); R('#6b4632', 0, 10 * T, 20 * T, 10); R('#23264a', 0, 10 * T + 10, 20 * T, 2 * T); for (let i = 0; i < 20; i++) { disc('#3a3f66', i * T + 16, 11.4 * T, 13); disc('#3a3f66', i * T + 16, 11.8 * T, 18); }
      for (const x of [0, 18.4]) for (let k = 0; k < 4; k++) R(k % 2 ? '#a02834' : RED, x * T + k * 13, 0, 13, 10 * T); R('#a02834', 0, 0, 20 * T, 22); R(GOLD, 0, 20, 20 * T, 4);
      shadow(11 * T, 7 * T - 4, 3 * T, 8); disc('#e88a96', 12.5 * T, 5.9 * T, 42); disc('#f6b3b0', 12.2 * T, 5.7 * T, 34); disc('#fbd3c2', 12 * T, 5.5 * T, 20); R('#d8707f', 12.5 * T, 4.8 * T, 3, 62); disc('#5fae69', 13 * T, 4.6 * T, 12, .6);
    } },
  dome: { w: 18, h: 11, name: 'The cardboard planetarium', ja: '段ボールプラネタリウム', indoor: true, spots: { door: [15, 9], a: [7, 8], b: [9, 6], lamp: [8, 5], front: [4, 7] }, solid: [[0, 0, 18, 4], [8, 4, 1, 1], [0, 10, 18, 1]],
    paint() {
      R('#0f1533', 0, 0, 18 * T, 11 * T); R('#1a2148', 0, 4 * T, 18 * T, 7 * T); for (let i = 0; i <= 18; i += 2) R('#ffffff0c', i * T, 0, 2, 4 * T); for (let j = 0; j < 4; j++) R('#ffffff0c', 0, j * T, 18 * T, 2); stars(18, 9, 220);
      for (const l of [[[2, 1], [2.6, 1.4], [3.3, 1.5], [3.9, 1.9], [4, 2.7], [5, 2.9], [5.2, 2.1]], [[12, .8], [12.8, 1.6], [13.6, 2.4], [14.3, 3]], [[13.7, 1], [12.8, 1.6], [12, 2.3]]]) l.forEach(([x, y], i) => { if (i) { const [a, b] = l[i - 1]; for (let k = 0; k < 20; k++) R('#a9c8f088', (a + (x - a) * k / 20) * T, (b + (y - b) * k / 20) * T, 2, 2); } disc('#fff3c8', x * T, y * T, 4); });
      disc('#fff3c833', 8.5 * T, 4.6 * T, 60); disc('#fff3c844', 8.5 * T, 4.6 * T, 34); shadow(8 * T, 5 * T - 3, 32, 6); box('#3a3f4c', 8 * T + 4, 4 * T, 24, 28); disc('#fff3c8', 8.5 * T, 4.2 * T, 9); for (const [i, j] of [[3, 9], [6, 9.2], [11, 8.8]]) box('#3b4a80', i * T, j * T, 44, 14, INK);
    } },
});

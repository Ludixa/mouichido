// Places for special days: the sports ground, the beach, the camp by the woods, a strawberry farm, the top of Mount Takao, and somewhere to eat with friends.
// Same shape as MAPS in maps.js. Mount Takao is real; the rest is made up.
import * as M from './state.js';
import { dateOf } from './calendar.js';
import { paint as P, addMaps } from './maps.js';
const { T, R, disc, box, shadow, rnd, grass, paving, wood, water, tree, bush, windows, sign, bench, table, wall, sofa, vend } = P;
const INK = '#23264a', PALE = '#f4f2ea', RED = '#c7343f', BLUE = '#3558b0', GOLD = '#d9a632', GREEN = '#3f8b5b';

const sky = (w, h, a = '#8fd0f2', b = '#c8eaf7') => { R(a, 0, 0, w * T, h * T); R(b, 0, h * T * .6, w * T, h * T * .4); for (let i = 0; i < w / 5; i++) { const x = (i * 5 + 1) * T + rnd() * 40, y = 12 + rnd() * h * T * .3; for (const [d, r] of [[0, 9], [14, 12], [30, 9]]) disc('#fff', x + d, y, r, .7); } };
/** A white tent with a coloured edge, open at the front. */
const tent = (a, b, w, c) => { shadow(a, b - 2, w, 6); for (const k of [2, w - 5]) R('#8d929c', a + k, b - 58, 3, 58); box('#ffffff', a - 4, b - 80, w + 8, 26, '#b9bec8'); for (let i = 0; i < w + 6; i += 12) R(c, a - 3 + i, b - 56, 6, 6); };
/** A string of small flags between two points. */
const flags = (x1, x2, y) => { R('#7b8296', x1, y, x2 - x1, 1); for (let i = x1 + 6, n = 0; i < x2 - 8; i += 20, n++) { const c = [RED, PALE, BLUE, GOLD, GREEN][n % 5]; box(c, i, y + 1, 13, 10, '#5b6478'); } };
const parasol = (cx, b, c) => { shadow(cx - 34, b - 2, 68, 6); R('#8a5a3c', cx - 1, b - 62, 3, 62); for (let y = 0; y < 22; y++) { const w = 6 + y * 2.6 / 1.6; R(y % 8 < 4 ? c : PALE, cx - w, b - 78 + y, w * 2, 1); } };

const PLACES = {
  field: { w: 26, h: 15, name: 'Sports ground', ja: '校庭', spots: { start: [4, 11], a: [6, 11], b: [8, 11], teacher: [10, 8], annc: [12, 7], tent: [19, 7], host: [20, 7], sib: [22, 7], line: [13, 10] }, solid: [[0, 0, 26, 6], [0, 14, 26, 1]],
    paint() {
      sky(26, 4); box('#eee8da', 2 * T, 16, 15 * T, 4 * T - 16); windows(2 * T + 14, 26, 15, 22, 22, 9); windows(2 * T + 14, 68, 15, 22, 22, 9); R('#5b6478', 2 * T - 4, 10, 15 * T + 8, 8); for (const i of [.8, 18.2, 20.4, 22.6, 24.8]) tree(i * T, 4.2 * T, 1.1, false);
      const snow = P.season() === 'snow', sand = snow ? ['#eef3f8', '#dce5ee', '#ffffff'] : ['#e3cda2', '#d8c092', '#edd9b2']; R(sand[0], 0, 4 * T, 26 * T, 11 * T); for (let i = 0; i < 700; i++) R(rnd() < .5 ? sand[1] : sand[2], rnd() * 26 * T, 4 * T + rnd() * 11 * T, 3, 1); if (dateOf(M.S.story.day).key === '05-30') { flags(T, 25 * T, 4 * T + 6); flags(T, 25 * T, 4 * T + 30); }
      if (snow) { for (const [a, r, n] of [[16, 15, 0], [18.4, 11, 1]]) { shadow(a * T - r, 10.6 * T - 2, r * 2, 6); disc('#c9d6e2', a * T, 10.6 * T - r, r); disc('#fff', a * T - 1, 10.6 * T - r - 1, r - 1); disc('#c9d6e2', a * T, 10.6 * T - r * 2.5, r * .7); disc('#fff', a * T - 1, 10.6 * T - r * 2.5 - 1, r * .7 - 1); for (const d of [-4, 3]) R(INK, a * T + d, 10.6 * T - r * 2.6, 2, 2); R('#f28c28', a * T - 1, 10.6 * T - r * 2.6 + 4, 5, 2); } } else for (const y of [8.7, 10.2, 11.7, 13.2]) R('#fff', T, y * T, 24 * T, 3); R('#fff', 2.6 * T, 8.7 * T, 4, 4.5 * T); R('#fff', 23.4 * T, 8.7 * T, 4, 4.5 * T);
      if (dateOf(M.S.story.day).key !== '05-30') return; tent(17.5 * T, 6.4 * T, 3 * T, BLUE); tent(21 * T, 6.4 * T, 3 * T, RED); tent(11 * T, 6.4 * T, 2.6 * T, GOLD); table(11.3 * T, 5.8 * T, 60, 20, '#f7f7f4'); if (dateOf(M.S.story.day).key === '05-30') sign('体育祭', 3 * T, 5 * T - 6, 110, RED, '#fff', 30);
    } },
  beach: { w: 24, h: 14, name: 'The beach', ja: '海', spots: { start: [4, 11], a: [7, 10], b: [10, 11], melon: [14, 10], sea: [12, 7], shade: [18, 11] }, solid: [[0, 0, 24, 6], [0, 13, 24, 1]],
    paint() {
      sky(24, 2); water(0, 2 * T, 24 * T, 4 * T); R('#3f8fc0', 0, 2 * T, 24 * T, 10); for (let k = 0; k < 9; k++) { const y = 2.6 * T + k * 13; for (let i = rnd() * 60; i < 24 * T; i += 70 + rnd() * 60) R('#d8f2fb', i, y, 22 + rnd() * 24, 2); }
      R('#f0dfb0', 0, 6 * T, 24 * T, 8 * T); for (let i = 0; i < 24 * T; i += 8) { const h = 6 + Math.sin(i / 40) * 5; R('#e2f6fb', i, 6 * T - 6, 8, h + 4); R('#dcc793', i, 6 * T - 2 + h, 8, 7); } for (let i = 0; i < 500; i++) R(rnd() < .5 ? '#e2cd98' : '#faeec8', rnd() * 24 * T, 6.6 * T + rnd() * 7 * T, 2, 1);
      parasol(18.6 * T, 10.6 * T, RED); parasol(3 * T, 9.2 * T, BLUE); box('#5a97d6', 17 * T, 11 * T, 96, 40); R('#fff', 17 * T + 8, 11 * T, 4, 40); disc('#2c7350', 14.5 * T, 9.6 * T, 13); disc('#46985a', 14.5 * T, 9.6 * T, 11); for (const d of [-7, 0, 7]) R('#23553a', 14.5 * T + d - 1, 9.6 * T - 9, 2, 18);
      for (const [a, b] of [[6, 12.4], [11.6, 9], [21, 9]]) { disc(PALE, a * T, b * T, 4, .7); R('#e8a9a4', a * T - 1, b * T - 2, 2, 4); }
    } },
  camp: { w: 22, h: 14, name: 'Training camp', ja: '合宿所', spots: { start: [5, 10], captain: [10, 8], senpai: [13, 9], pup: [8, 10], fire: [11, 10], path: [19, 9], door: [5, 7] }, solid: [[0, 0, 22, 6], [10, 9, 3, 1], [0, 13, 22, 1]],
    paint() {
      R('#2c7350', 0, 0, 22 * T, 3 * T); grass(0, 2, 22, 12); for (let i = 0; i < 11; i++) tree(i * 2.1 * T + 14, (2.6 + i % 2 * .6) * T, 1.3, false);
      shadow(2 * T, 6 * T, 7 * T, 8); box('#c89a64', 2 * T, 3.4 * T, 7 * T, 2.6 * T); for (let i = 0; i < 7 * T; i += 14) R('#a9764a', 2 * T + i, 3.4 * T, 1, 2.6 * T); R('#5b6f9a', 2 * T - 8, 2.5 * T, 7 * T + 16, 32); R('#48598a', 2 * T - 8, 3.4 * T, 7 * T + 16, 5); windows(2.5 * T, 4.2 * T, 3, 26, 24, 12, true); box('#6b4632', 5 * T, 4.4 * T, 34, 52); sign('合宿所', 7 * T, 3.7 * T, 58, INK, '#fff', 20);
      R('#d9c49a', 0, 7.2 * T, 22 * T, 5 * T); for (let i = 0; i < 260; i++) R('#cbb488', rnd() * 22 * T, 7.2 * T + rnd() * 5 * T, 3, 1); for (const i of [17, 20.6]) tree(i * T, 7.6 * T, 1.4, false);
      disc('#8d929c', 11.5 * T, 9.6 * T, 24, .6); disc('#4b3a3f', 11.5 * T, 9.6 * T, 18, .6); for (const [d, h, c] of [[-8, 20, '#f28c28'], [0, 30, '#f3c23b'], [8, 18, '#f28c28'], [0, 14, '#fff3c8']]) disc(c, 11.5 * T + d, 9.5 * T - h / 2, h / 2, 1.3); bench(8 * T, 11.6 * T); bench(13.4 * T, 11.6 * T);
    } },
  summit: { w: 22, h: 13, name: 'Top of Mount Takao', ja: '高尾山 山頂', spots: { start: [4, 10], a: [9, 8], b: [12, 8], passer: [15, 10], view: [10, 7] }, solid: [[0, 0, 22, 6], [0, 12, 22, 1], [17, 7, 2, 1]],
    paint() {
      sky(22, 5, '#86c5ec', '#dff1fa'); for (let y = 0; y < 62; y++) { const w = 6 + y * 1.75; R(y < 24 ? '#ffffff' : '#7d93b8', 11 * T - w, 44 + y, w * 2, 1); } for (let i = 0; i < 12; i++) R('#ffffff', 11 * T - 44 + i * 8, 66, 4, 6 + (i * 7) % 13); for (let i = 0; i < 12; i++) disc(i % 2 ? '#7fa4b8' : '#8fb3c4', i * 66, 4.4 * T + 22, 48, .7); for (let i = 0; i < 15; i++) disc(['#5f8f5a', '#c9713a', '#4c8a63'][i % 3], i * 50 + 8, 5.5 * T, 34, .7);
      paving(0, 6, 22, 7, ['#cfc3ae', '#dad0bd', '#bbae97']); R('#8a5a3c', 0, 6 * T - 4, 22 * T, 5); R('#8a5a3c', 0, 6 * T - 18, 22 * T, 4); for (let i = 0; i < 22; i++) R('#6b4632', i * T + 14, 6 * T - 24, 5, 28);
      for (const [a, b, c, d] of [[1.2, 7.6, '#c7343f', '#e8674f'], [20.6, 7.8, '#d9762a', '#f2a03c'], [3, 12.7, '#d9762a', '#f2a03c'], [19, 12.8, '#c7343f', '#e8674f']]) { R('#5f4038', a * T - 4, b * T - 40, 8, 40); for (const [x, y, r] of [[-16, -46, 15], [14, -46, 16], [0, -60, 18]]) { disc(c, a * T + x, b * T + y + 2, r); disc(d, a * T + x - 3, b * T + y - 3, r - 5); } }
      for (let i = 0; i < 70; i++) R(['#c7343f', '#e8674f', '#f2a03c'][i % 3], rnd() * 22 * T, 6.4 * T + rnd() * 6 * T, 4, 2); box('#8a5a3c', 17 * T + 8, 6 * T + 10, 14, 54); sign('山頂', 17 * T - 14, 6 * T - 6, 60, '#e4c08e', INK, 24); bench(7 * T, 11.4 * T); bench(13 * T, 11.4 * T);
    } },
  farm: { w: 18, h: 11, name: 'Strawberry farm', ja: 'いちご園', spots: { start: [2, 8], host: [6, 8], other: [9, 8], sib: [11, 6] }, solid: [[0, 0, 18, 3], [0, 4, 18, 1], [0, 7, 18, 1], [0, 10, 18, 1]],
    paint() {
      sky(18, 3, '#cfe6ee', '#e8f3f4'); for (let i = 0; i <= 18; i += 2) R('#c3ccd6', i * T, 0, 3, 3 * T); for (const y of [0, 30, 64]) R('#c3ccd6', 0, y, 18 * T, 2); R('#d9c49a', 0, 3 * T, 18 * T, 8 * T); for (let i = 0; i < 260; i++) R('#cbb488', rnd() * 18 * T, 3 * T + rnd() * 8 * T, 3, 1);
      for (const y of [4, 7, 10]) { shadow(6, (y + 1) * T - 3, 18 * T - 12, 6); box('#eef1f4', 4, y * T + 8, 18 * T - 8, 20, '#b9c0ca'); for (let i = 10; i < 18 * T - 12; i += 13) { disc(GREEN, i, y * T + 6, 8, .8); disc('#5fae69', i - 1, y * T + 4, 5, .8); if (rnd() < .3) R('#fff', i + 2, y * T, 3, 3); if (rnd() < .7) { disc('#d3283c', i + 3, y * T + 14, 4); R('#ff8f8f', i + 2, y * T + 12, 1, 1); } } }
      sign('いちご狩り', 13.5 * T, 1.2 * T, 96, RED, '#fff', 24);
    } },
  diner: { w: 16, h: 10, name: 'Family restaurant', ja: 'ファミリーレストラン', indoor: true, feet: 'out', spots: { door: [8, 9], seat: [5, 7], a: [3, 6], b: [6, 6], drinks: [13, 4], waiter: [10, 5] }, solid: [[0, 0, 16, 3], [2, 5, 6, 1], [10, 7, 5, 1], [0, 9, 7, 1], [10, 9, 6, 1], [12, 3, 4, 1]],
    paint() {
      wood(0, 2, 16, 8); wall(0, 0, 16, '#f6e3c8', '#c98a5a', 3); windows(T, 18, 4, 44, 40, 14); for (const a of [2.2, 10.2]) { sofa(a * T, 4 * T - 10, 5.4 * T - (a > 9 ? 40 : 0), '#b8453c', '#c95a4e'); }
      table(2.4 * T, 5 * T + 2, 5 * T, 30, '#d8a56a'); table(10 * T, 7 * T + 2, 4.6 * T, 28, '#d8a56a'); for (const [a, c] of [[3, '#7cc4a0'], [4.4, '#c98a3c'], [6, '#d3453e']]) { box(c, a * T, 5 * T + 4, 11, 16); R('#ffffff80', a * T + 2, 5 * T + 6, 2, 10); } for (const a of [3.5, 5.2, 11, 13]) disc('#fff', a * T, (a > 9 ? 7.4 : 5.5) * T, 9, .6);
      box('#dfe5ea', 12 * T, 2 * T - 6, 4 * T, 70, '#7b8296'); for (let i = 0; i < 4; i++) { box([RED, GOLD, '#5fae69', '#6b4632'][i], 12 * T + 10 + i * 28, 2 * T + 4, 20, 26); R('#23264a', 12 * T + 14 + i * 28, 2 * T + 34, 12, 12); } sign('ドリンクバー', 12 * T + 6, T + 2, 114, INK, '#fff', 20); vend(9.2 * T, 3.4 * T, 1);
    } },
};
addMaps(PLACES);

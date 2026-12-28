// Places at school that only the bigger events use: the gym hall, dressed for a ceremony, and the nurse's room.
import { addMaps, paint as P } from './maps.js';
const { T, R, box, disc, shadow, lino, wood, wall, windows, sign, bench, shelf, table } = P;
const rows = [[3, 6], [3, 8], [12, 6], [12, 8]];
addMaps({
  gym: { w: 20, h: 13, name: 'Gym', ja: '体育館', indoor: true, spots: { door: [10, 12], stage: [10, 4], seat: [8, 7], host: [16, 10], a: [7, 6], b: [7, 8], front: [10, 6], c: [12, 5], pup: [6, 7] }, solid: [[0, 0, 20, 4], ...rows.map(([a, b]) => [a, b, 4, 1]), [0, 11, 9, 2], [12, 11, 8, 2], [9, 4, 1, 1]],
    paint() {
      wood(0, 3, 20, 10, ['#d9a76a', '#cc9858', '#e6ba80']); for (const [c, a, w] of [['#c7343f', 2, 16], ['#3558b0', 5, 10]]) { R(c, a * T, 5 * T, w * T, 2); R(c, a * T, 10.6 * T, w * T, 2); R(c, a * T, 5 * T, 2, 5.6 * T); R(c, (a + w) * T, 5 * T, 2, 5.6 * T); }
      wall(0, 0, 20, '#efe7d4', '#b9a683', 3); box('#6b3a3a', 4 * T, 6, 12 * T, 3 * T + 8); for (let i = 0; i < 12; i++) R(i % 2 ? '#7d4646' : '#5c3030', 4 * T + 4 + i * 31, 10, 16, 2.6 * T); box('#c89a64', 4 * T - 8, 3 * T + 6, 12 * T + 16, 20); R('#e0b57e', 4 * T - 6, 3 * T + 8, 12 * T + 12, 4);
      box('#a9764a', 9 * T + 4, 2.6 * T, 54, 38); R('#c89a64', 9 * T + 6, 2.6 * T + 2, 50, 5); disc('#3f8b5b', 14 * T, 2.7 * T, 12); disc('#f29cbb', 14 * T - 5, 2.5 * T, 5); disc('#f29cbb', 14 * T + 6, 2.6 * T, 5); box('#d9a632', 14 * T - 8, 2.9 * T, 16, 14); sign(P.season() === 'spring' ? '入学式' : '始業式', 8 * T + 8, 12, 112, '#f4f2ea', '#23264a', 26);
      // red and white ceremony curtains along the walls
      for (const a of [0, 16.6]) for (let i = 0; i < 7; i++) R(i % 2 ? '#fff' : '#d3344e', a * T + i * 16, 1.1 * T, 16, 1.9 * T - 6);
      for (const [a, b] of rows) for (let i = 0; i < 6; i++) { box('#8790ad', a * T + i * 21 + 2, b * T + 4, 15, 9); box('#6c7690', a * T + i * 21 + 2, b * T + 13, 15, 5); R('#4a5270', a * T + i * 21 + 4, b * T + 18, 2, 8); R('#4a5270', a * T + i * 21 + 13, b * T + 18, 2, 8); }
      R('#8a7058', 0, 11.4 * T, 9 * T, 2 * T); R('#8a7058', 12 * T, 11.4 * T, 8 * T, 2 * T); R('#a7a29a', 9 * T, 12.6 * T, 3 * T, 16);
    } },
  nurse: { w: 14, h: 9, name: 'Nurse’s room', ja: '保健室', indoor: true, spots: { door: [12, 4], nurse: [6, 5], scale: [5, 5], chart: [9, 5], a: [11, 7] }, solid: [[0, 0, 14, 3], [1, 3, 2, 4], [3, 4, 1, 1], [7, 3, 2, 1], [0, 8, 14, 1]],
    paint() {
      lino(0, 2, 14, 7, ['#eef3f4', '#e2eaec']); wall(0, 0, 14, '#f6f4ea', '#b9d3d6', 3); windows(4.4 * T, 18, 2, 40, 40, 8);
      for (const j of [3]) { box('#fff', T, j * T, 60, 116, '#9aa7b5'); R('#a9caea', T + 2, j * T + 40, 56, 72); box('#f4f2ea', T + 10, j * T + 6, 40, 22); } R('#cfe6d8', 3.1 * T, 1.4 * T, 8, 4.6 * T); R('#b5d3c2', 3.3 * T, 1.4 * T, 3, 4.6 * T);
      box('#c89a64', 7 * T, 3 * T, 64, 32); box('#fff', 7 * T + 8, 3 * T + 6, 18, 12); disc('#c7343f', 8 * T + 12, 3 * T + 10, 4);
      // the height rule, and the eye chart with its rings
      box('#d5d9e2', 3 * T + 8, 2.2 * T, 10, 70, '#7b8296'); for (let i = 0; i < 7; i++) R('#4a5270', 3 * T + 10, 2.3 * T + i * 9, 5, 1); box('#7b8296', 3 * T, 4.4 * T, 28, 9);
      box('#fff', 9.6 * T, 12, 46, 62, '#7b8296'); for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const q = 5 - r, a = 9.6 * T + 9 + i * 14, b = 24 + r * 13; disc('#23264a', a, b, q); disc('#fff', a, b, Math.max(1, q - 2)); R('#fff', a + [2, -1, -q][(i + r) % 3], b - 1, q, 2); }
      box('#eef1f6', 11.6 * T, 22, 60, 72, '#7b8296'); for (let i = 0; i < 3; i++) R('#c3cada', 11.6 * T + 4, 32 + i * 20, 52, 2); sign('保健室', 1.2 * T, 14, 64, '#fff', '#23264a', 20); bench(10 * T, 8 * T);
    } },
});

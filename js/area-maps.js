// The streets, parks and stations of the other places you can live, and the trips that came with them.
// Every town has the same spots and the same walls as Kichijoji's in maps.js, so the story can walk through any of them. Only the drawing changes.
// Real stations, parks and temples; every shop is made up, and all of it is our own drawing.
import { MAPS, addMaps, scenery, repaint, paint as P } from './maps.js';
import { shop, station, lantern, stone, notice, crossing, pot, torii, stationMap, text } from './places.js';
import { HOMES } from './areas.js';
const { T, R, disc, put, box, shadow, rnd, grass, paving, road, water, tree, bush, windows, roof, house, sign, lamp, vend, bench, table, BOOK } = P;
const NAVY = '#2b3560', GREY = '#5b6478', INK = '#23264a', PALE = '#f4f2ea', WOOD = '#8a5a3c', RED = '#c7343f', GOLD = '#f3c23b', BLUE = '#3558b0', GREEN = '#3f8b5b', TEAL = '#2f8f8f';

/* ---- what stands behind the roofs ---- */
const air = (w, rows) => { R('#a9dcf5', 0, 0, w * T, rows * T); R('#c8eaf7', 0, (rows - 1) * T, w * T, T); };
/** Hills covered in houses, as they are all round the harbour. */
const hillside = (w, rows) => { air(w, rows); for (let i = 0; i < w * T; i += 4) { const h = 34 + Math.sin(i / 150) * 16 + Math.sin(i / 61) * 7; R('#8fbf8c', i, rows * T - h, 4, h); } for (let r = 0; r < 3; r++) for (let i = rnd() * 30; i < w * T; i += 26 + rnd() * 26) { const y = rows * T - 6 - r * 13 - Math.sin(i / 150) * 8; R(['#d9694f', '#6b7a99', '#8a6a55', '#5f8f86'][Math.floor(rnd() * 4)], i - 1, y - 14, 18, 5); R(['#f2e6cf', '#eef1f6', '#e6d2c0'][Math.floor(rnd() * 3)], i, y - 9, 16, 9); R('#8fb7cc', i + 4, y - 6, 4, 4); } };
/** The mountains at the edge of Tokyo, blue behind green. */
const mountains = (w, rows) => { air(w, rows); const snow = P.season() === 'snow'; for (const [c, a, b, d, up] of [['#a9bfd9', 210, 24, 0, 48], ['#7fa6a8', 130, 15, 90, 28], [snow ? '#dce5ee' : P.season() === 'autumn' ? '#c08a4f' : '#5f9f72', 95, 9, 40, 12]]) for (let i = 0; i < w * T; i += 4) { const h = up + Math.abs(Math.sin((i + d) / a)) * b + Math.sin((i + d) / 37) * 4; R(c, i, rows * T - h, 4, h); } };
/** Office blocks and flats, close together. */
const highrise = (w, rows) => { air(w, rows); for (let i = -1; i < w; i += 1.7) { const h = 30 + rnd() * (rows * T - 42), a = i * T; R(['#b9cfe2', '#c9c4d2', '#d6cfc6', '#aebfd4'][Math.floor(rnd() * 4)], a, rows * T - h, 50, h); for (let y = rows * T - h + 6; y < rows * T - 6; y += 10) for (let k = 5; k < 44; k += 9) R('#e6f0f8', a + k, y, 5, 5); } };
const BEHIND = { yokohama: hillside, hachioji: mountains, kagurazaka: highrise };

/* ---- shared by the three towns ---- */
const mart = (a = 19) => { shadow(a * T, 7 * T - 2, 5.5 * T, 8); box('#f7f7f4', a * T, 4 * T - 6, 5.5 * T, 102); R('#3aa17e', a * T + 1, 4 * T + 8, 5.5 * T - 2, 8); R('#f4a93c', a * T + 1, 4 * T + 16, 5.5 * T - 2, 5); sign('ひなたマート', a * T + 34, 4 * T - 14, 110, '#3aa17e', '#fff', 22); box('#cdeefa', a * T + 8, 5 * T, 96, 58, GREY); for (let i = 0; i < 5; i++) R(BOOK[i], a * T + 14 + i * 18, 5 * T + 34, 12, 22); box('#dff6fd', (a + 3) * T + 16, 5 * T, 50, 63, GREY); R(GREY, (a + 4) * T + 8, 5 * T, 2, 63); };
const street = (c, name, behind) => { behind(44, 4); R('#d3d8e6', 11 * T, 4 * T, 33 * T, 3 * T); grass(0, 4, 11, 3); paving(11, 5, 33, 2, c); paving(0, 7, 44, 2, c); road(0, 9, 44, 2); for (let i = 0; i < 44; i += 2) R('#e9ebf2', i * T, 10 * T - 1, 30, 2); crossing(30 * T + 8, 9 * T + 4, 84, 54); grass(0, 11, 44, 5); paving(30, 11, 3, 5, c); };
const foot = (name, trees) => { bush(0, 11 * T + 2, 29 * T); bush(33 * T + 10, 11 * T + 2, 10 * T); sign(name + ' ↓', 33 * T + 10, 11 * T - 14, name.length * 15 + 34, GREEN); for (let i = 1; i < 29; i += 4) tree(i * T + 10, 15 * T, 1.1, trees(i)); for (const i of [35, 39, 43]) tree(i * T, 15 * T, 1.1, trees(i)); };
const machines = () => { vend(29 * T + 4, 8 * T - 2); vend(30 * T + 2, 8 * T - 2, 1); lamp(33 * T, 7 * T + 6); put('pole', 9 * T + 8, 6 * T - 18); };
const homeHouse = () => { bush(6 * T + 14, 7 * T - 20, 62); P.hostHouse(4 * T + 16, 7 * T); tree(10 * T, 7 * T + 2, .9); };

const TOWN = MAPS.town, PARK = MAPS.park;
const towns = {
  kichijoji: TOWN,
  yokohama: { ...TOWN, name: 'Hakuraku', ja: '白楽', paint() {
    street(['#dccfbf', '#e7dccd', '#c9b9a5'], '白楽', hillside); homeHouse();
    // the covered market: small old shops under one roof
    shop(11, 7, 3, 'パン', { wall: '#efe0c4', bg: '#d9694f', awn: ['#d9694f', PALE], goods: ['#e9b765', '#d99a4a', '#f3d9a4'] }); shop(14, 7, 4, 'ラーメン', { wall: '#c89a64', bg: RED, awn: [RED, PALE], goods: [RED, GOLD, PALE] }); mart(); shop(25, 7, 4, '本', { wall: '#e3d3bd', bg: NAVY, awn: [BLUE, PALE], goods: BOOK });
    R('#7b8296', 11 * T - 6, 4 * T - 50, 18 * T + 6, 5); for (let i = 0; i < 18 * T; i += 24) { R('#f4d9a0cc', 11 * T + i, 4 * T - 45, 22, 15); R('#ffffff66', 11 * T + i + 2, 4 * T - 43, 5, 11); R('#7b8296', 11 * T + i + 22, 4 * T - 45, 2, 15); } for (const a of [11, 18.4, 24.7, 28.8]) R('#7b8296', a * T - 4, 4 * T - 32, 4, 3 * T + 30);
    for (let i = 0; i < 9; i++) lantern(12 * T + i * 62, 4 * T - 28, [RED, GOLD, PALE][i % 3]); sign('六角橋商店街', 17 * T, 2 * T + 2, 150, RED, '#fff', 24);
    station(34, 7, 9, '白楽'); R(HOMES.yokohama.stripe, 34 * T + 1, 7 * T - 118, 9 * T - 2, 4); machines(); lamp(18 * T + 16, 8 * T - 4); foot('白幡池公園', () => true);
  } },
  hachioji: { ...TOWN, name: 'Hachioji', ja: '八王子', paint() {
    street(['#cf9f86', '#dab09a', '#b98871'], '八王子', mountains); homeHouse();
    house(11 * T + 8, 7 * T, 96, '#f2e6cf', ['#6b7a52', '#55633f', '#83946a']); sign('パン', 11 * T + 26, 5 * T - 6, 60, '#d9694f');
    // an old merchant's storehouse, from the days of silk, now a ramen shop
    shadow(14 * T + 10, 7 * T - 2, 4 * T, 8); box(PALE, 14 * T + 10, 4 * T - 8, 4 * T, 3 * T + 8); R(INK, 14 * T + 11, 6 * T + 4, 4 * T - 2, 27); for (let i = 0; i < 4 * T - 8; i += 16) for (let j = 0; j < 2; j++) R('#ffffff', 14 * T + 14 + i + j * 8, 6 * T + 6 + j * 13, 7, 1); roof(14 * T + 10, 3 * T - 14, 4 * T, 40, ['#4d5a78', '#3a4663', '#65739a']); sign('ラーメン', 15 * T, 4 * T + 10, 86, RED); box(WOOD, 16 * T + 20, 5 * T + 14, 30, 49); R('#dff3fa', 16 * T + 24, 5 * T + 18, 22, 22); windows(14 * T + 22, 5 * T + 8, 2, 20, 20, 8, 1);
    mart(); shop(25, 7, 4, '本', { wall: '#e6dcc8', bg: NAVY, awn: [TEAL, PALE], goods: BOOK, floors: 2 });
    for (const a of [13.4, 18.6, 24.6, 28.7]) { R(GREY, a * T, 5 * T + 10, 3, 62); box(['#7a5aa0', TEAL, RED, '#7a5aa0'][Math.round(a) % 4], a * T + 3, 5 * T + 12, 14, 38); text('桑', a * T + 10, 5 * T + 24, 10); text('都', a * T + 10, 5 * T + 38, 10); }
    station(34, 7, 9, '八王子'); R(HOMES.hachioji.stripe, 34 * T + 1, 7 * T - 118, 9 * T - 2, 4); machines(); lamp(18 * T + 16, 8 * T - 4); foot('浅川', i => i % 8 === 1);
  } },
  kagurazaka: { ...TOWN, name: 'Kagurazaka', ja: '神楽坂', paint() {
    street(['#b9b4b4', '#c9c4c2', '#a29d9f'], '神楽坂', highrise); homeHouse();
    shop(11, 7, 3, 'パン', { wall: '#f2ece0', bg: NAVY, awn: [NAVY, PALE], goods: ['#e9b765', '#d99a4a', '#f3d9a4'], floors: 2 }); shop(14, 7, 4, 'ラーメン', { wall: '#5a4540', bg: RED, awn: [INK, RED], goods: [RED, GOLD, PALE], lit: 1 });
    mart(); shop(25, 7, 4, '本', { wall: '#d9cbb6', bg: WOOD, awn: [GREEN, PALE], goods: BOOK, floors: 2 });
    // zelkovas and red lanterns all the way up the slope
    for (const a of [18.45, 24.75]) tree(a * T, 7 * T + 4, .8, false); for (let i = 0; i < 5; i++) { const a = 11.4 * T + i * 4.4 * T; R(GREY, a, 5 * T + 2, 2, 66); lantern(a + 2, 5 * T + 8); }
    // the way down to the underground
    shadow(34 * T, 7 * T - 2, 9 * T, 8); box('#d9d4cc', 34 * T, 1.4 * T, 9 * T, 5.6 * T); R(INK, 34 * T - 4, 1.4 * T - 6, 9 * T + 8, 8); for (let r = 0; r < 2; r++) windows(34 * T + 12, 1.8 * T + r * 34, 9, 22, 22, 9); sign('神楽坂駅', 36 * T, 4 * T - 4, 5 * T, HOMES.kagurazaka.stripe, INK, 28); box('#3b4260', 36 * T + 16, 5 * T, 128, 64); for (let i = 0; i < 6; i++) R(i % 2 ? '#8790ad' : '#a7adc2', 36 * T + 22 + i * 4, 5 * T + 12 + i * 8, 116 - i * 8, 7); R('#fff3c8', 36 * T + 18, 5 * T + 2, 124, 4); box('#f7f7f4', 34 * T + 10, 5 * T + 10, 46, 40, GREY); for (let i = 0; i < 4; i++) R([HOMES.kagurazaka.stripe, '#c3cada', '#c3cada', '#c3cada'][i], 34 * T + 15, 5 * T + 16 + i * 8, 36, 3); windows(41 * T + 6, 5 * T + 8, 2, 20, 40);
    machines(); lamp(23 * T, 8 * T - 4); foot('外濠公園', () => true);
  } },
};

const path = (c = '#e8d7b0', d = '#dcc99c') => { R(c, 0, 6.4 * T, 26 * T, 1.9 * T); for (let i = 0; i < 160; i++) R(d, rnd() * 26 * T, 6.4 * T + rnd() * 60, 3, 1); };
const picnic = c => { R(c, 12 * T - 8, 8.7 * T + 10, 112, 62); R('#ffffff30', 12 * T - 4, 8.7 * T + 14, 104, 54); box(WOOD, 12.6 * T, 9.8 * T, 54, 26); for (let i = 0; i < 3; i++) { disc('#fff', 12.6 * T + 11 + i * 16, 9.8 * T + 13, 6); R('#23232b', 12.6 * T + 8 + i * 16, 9.8 * T + 14, 6, 5); } };
const below = pink => { tree(5.5 * T, 12 * T, 1.5, pink); tree(19.5 * T, 12 * T, 1.6, pink); bush(0, 14 * T, 26 * T); bench(8 * T, 6.6 * T); bench(16 * T, 6.6 * T); };
/** The bridge that people meet on: boards or road, running away from us, with a rail on each side. */
const span = (c, d, top) => { R(c, 21.4 * T, top * T, 46, (5 - top) * T); for (let y = top * T; y < 5 * T; y += 9) R('#00000014', 21.4 * T, y, 46, 1); for (const a of [0, 42]) { R(d, 21.4 * T + a, top * T, 4, (5 - top) * T); R('#ffffff40', 21.4 * T + a, top * T, 1, (5 - top) * T); } };
const SEATS = [...PARK.solid, [8, 6, 2, 1], [16, 6, 2, 1]];
const parks = {
  kichijoji: PARK,
  yokohama: { ...PARK, solid: SEATS, name: 'Shirahata Pond Park', ja: '白幡池公園', paint() {
    hillside(26, 2); grass(0, 2, 26, 13); for (let i = 1; i < 26; i += 3) tree(i * T, 2.5 * T, .9, i % 2); water(0, 2.7 * T, 26 * T, 2.1 * T);
    // the wooden walk along the water, with people's fishing stools
    R('#a9764a', 0, 4.6 * T, 26 * T, 14); for (let i = 0; i < 26 * T; i += 10) R('#8a5a3c', i, 4.6 * T, 1, 14); R('#6b4632', 0, 5 * T - 2, 26 * T, 3); for (let i = 1; i < 26; i += 2) R('#6b4632', i * T, 4.6 * T - 10, 4, 14); R('#8a5a3c', 0, 4.6 * T - 10, 26 * T, 3);
    for (const [i, c] of [[4, RED], [11, BLUE], [18, GOLD]]) { box(c, i * T, 4.7 * T, 16, 9); for (let k = 0; k < 26; k++) R('#6b4632', i * T + 14 + k, 4.7 * T - k, 2, 2); R('#eef6fb', i * T + 40, 3.9 * T, 1, 16); disc(RED, i * T + 40, 4.4 * T, 2); } for (const [a, b] of [[7.6, 3.5], [14, 3.2], [19.4, 3.7]]) { disc(PALE, a * T, b * T, 5, .6); disc(GREEN, a * T + 6, b * T - 4, 3); }
    span('#b98050', '#6b4632', 2.5); path(); tree(5.5 * T, 7 * T - 8, 1.2); below(true); picnic('#3f7fc4'); notice(21.5 * T, 12.6 * T);
  } },
  hachioji: { ...PARK, solid: SEATS, name: 'The Asakawa river', ja: '浅川', paint() {
    mountains(26, 2.4); grass(0, 2, 26, 13); R('#d9d2c2', 0, 2.3 * T, 26 * T, 2.7 * T); water(0, 2.7 * T, 26 * T, 1.7 * T); for (let i = 0; i < 240; i++) { const y = rnd() < .3 ? 2.3 * T + rnd() * 10 : 4.4 * T + rnd() * 18; disc(['#b9b4a8', '#c9c4b6', '#a39e94', '#e6e0d2'][i % 4], rnd() * 26 * T, y, 2 + rnd() * 3, .7); }
    for (const [a, b] of [[5, 3.5], [6, 3.7], [13, 3.3]]) { disc('#8a6a4a', a * T, b * T, 5, .6); disc('#2c7350', a * T + 6, b * T - 4, 3); R(GOLD, a * T + 9, b * T - 4, 3, 1); }
    span('#c3cada', '#8d929c', 2.1); for (let i = 0; i < 5; i++) R('#fff', 21.4 * T + 22, 2.2 * T + i * 18, 2, 9);
    path('#d9cdb4', '#c9bc9e'); tree(5.5 * T, 7 * T - 8, 1.3); below(true); tree(24.5 * T, 13.4 * T, 1.3); picnic('#7a5aa0'); sign('浅川', 21.5 * T, 12.4 * T, 48, BLUE);
  } },
  kagurazaka: { ...PARK, solid: SEATS, name: 'Sotobori Park', ja: '外濠公園', paint() {
    highrise(26, 1.4); // the far bank, with a train on it
    R('#8f9a86', 0, 1.4 * T, 26 * T, 1.4 * T); for (let i = 0; i < 26 * T; i += 14) for (let j = 0; j < 2; j++) box('#a7a296', i + j * 7, 2 * T + j * 12, 13, 11, '#7f7b72'); R('#8b8378', 0, 1.9 * T, 26 * T, 5); for (let c = 0; c < 4; c++) { const a = 7 * T + c * 118; box('#d5d9e2', a, 1.2 * T, 115, 24, '#4a5270'); R('#f3c23b', a + 1, 1.2 * T + 17, 113, 4); for (let i = 0; i < 6; i++) R('#8fc7de', a + 7 + i * 18, 1.2 * T + 5, 11, 8); }
    grass(0, 4.6, 26, 11); water(0, 2.7 * T, 26 * T, 2.1 * T); R('#8a7a66', 0, 4.8 * T, 26 * T, 5); R('#a8967e', 0, 4.8 * T, 26 * T, 2); for (const [i, n] of [[3, 0], [8.4, 1], [13, 2]]) { box('#f4f2ea', i * T, 3.6 * T, 46, 12); R(BOOK[n], i * T + 2, 3.6 * T + 3, 42, 3); R('#c89a64', i * T + 15, 3.6 * T - 3, 14, 5); }
    R('#a9764a', 16 * T, 4.1 * T, 4 * T, 24); for (let i = 0; i < 4 * T; i += 10) R(WOOD, 16 * T + i, 4.1 * T, 1, 24); sign('ボート', 17 * T, 3.4 * T, 64, BLUE); span('#b9b4a8', '#7f7b72', 1.9);
    path('#ddd3c4', '#c9bfae'); for (const i of [1, 5.5, 9.4, 14.6]) tree(i * T, 6.6 * T, 1.1); below(true); tree(24.5 * T, 13.4 * T, 1.3); picnic(RED); lamp(18.6 * T, 7 * T);
  } },
};

/* ---- days out ---- */
const cedar = (cx, base, h = 120) => { shadow(cx - 14, base - 3, 30, 6); R('#6b4632', cx - 6, base - h, 12, h); R('#8a5f48', cx - 6, base - h, 4, h); for (let i = 0; i < h; i += 9) R('#54362a', cx - 1 + (i % 2) * 3, base - i, 2, 6); for (const [d, y, r] of [[0, 0, 24], [-14, 22, 17], [15, 24, 18], [0, 34, 20]]) { disc('#1f5a40', cx + d, base - h + y, r); disc('#2f7a54', cx + d - 3, base - h + y - 3, r - 5); } };
const tengu = (cx, base) => { shadow(cx - 18, base - 3, 36, 6); box('#a7acb6', cx - 17, base - 20, 34, 20, '#6c7183'); const c = '#4f7f6e', d = '#6fa08c'; R(c, cx - 26, base - 64, 14, 34); R(c, cx + 12, base - 64, 14, 34); R(d, cx - 24, base - 62, 4, 30); R(c, cx - 10, base - 58, 20, 38); R(d, cx - 8, base - 56, 5, 34); disc(c, cx, base - 66, 10); disc(d, cx - 2, base - 68, 7); R(d, cx + 2, base - 66, 15, 4); R('#2f5548', cx - 5, base - 69, 3, 2); R('#2f5548', cx + 3, base - 71, 3, 2); };
const tiger = (cx, base, k) => { shadow(cx - 18, base - 3, 36, 6); box('#a7acb6', cx - 17, base - 22, 34, 22, '#6c7183'); R('#c3c6cc', cx - 13, base - 38, 26, 16); disc('#c3c6cc', cx + k * 11, base - 42, 9); R('#8d929c', cx + k * 11 - 8, base - 52, 5, 5); R('#8d929c', cx + k * 11 + 3, base - 52, 5, 5); R(INK, cx + k * 11 - 4, base - 43, 2, 2); R(INK, cx + k * 11 + 3, base - 43, 2, 2); for (let i = -10; i < 12; i += 6) R('#8d929c', cx + i, base - 37, 2, 9); R('#c3c6cc', cx - k * 16, base - 48, 4, 20); };
const TRIPS = {
  yamate: { w: 30, h: 15, name: 'Harbour View Park', ja: '港の見える丘公園', spots: { station: [2, 9], start: [4, 9], a: [12, 8], b: [14, 8], rose: [22, 10], view: [13, 7], guide: [18, 8], fam: [11, 9], pal: [15, 9] }, solid: [[0, 0, 30, 6], [0, 13, 30, 2], [6, 11, 5, 2], [19, 11, 8, 2], [26, 6, 4, 3], [0, 6, 1, 3]],
    paint() {
      R('#a9dcf5', 0, 0, 30 * T, 3 * T); R('#c8eaf7', 0, 2 * T, 30 * T, T); water(0, 3 * T, 30 * T, 2 * T); R('#3f8fc0', 0, 3 * T, 30 * T, 4);
      // the bridge over the harbour mouth
      const y = 2.7 * T; R('#eef1f6', 5 * T, y, 21 * T, 6); R('#8790ad', 5 * T, y + 6, 21 * T, 3); for (const t of [11, 20]) { for (const d of [-8, 6]) R('#f7f8fb', t * T + d, 14, 5, 3.4 * T - 6); R('#f7f8fb', t * T - 8, 26, 19, 4); for (let k = 1; k < 8; k++) for (const s of [-1, 1]) for (let i = 0; i <= 30; i++) R('#dfe6f0', t * T + 2 + s * k * 17 * i / 30, 22 + (y - 22) * i / 30, 1.5, 1.5); }
      for (const [a, c] of [[2, RED], [3.3, RED], [27, BLUE]]) { R(c, a * T, 1.5 * T, 5, 52); R(c, a * T - 16, 1.5 * T, 44, 5); R(c, a * T + 18, 1.5 * T, 3, 22); } box(PALE, 14 * T, 3.7 * T, 70, 14); R(NAVY, 14 * T + 1, 3.7 * T + 9, 68, 4); box(PALE, 14 * T + 14, 3.7 * T - 9, 34, 10); box(RED, 8 * T, 3.9 * T, 44, 10); for (let i = 0; i < 4; i++) box([GOLD, TEAL, BLUE, GREEN][i], 8 * T + 4 + i * 9, 3.9 * T - 7, 9, 8);
      R('#3f8b5b', 0, 5 * T, 30 * T, T); for (let i = 0; i < 32; i++) disc(i % 2 ? '#3f8b5b' : '#5fae69', i * T, 5.3 * T, 17); grass(0, 6, 30, 9); paving(0, 6, 30, 5, ['#d9cdbd', '#e6dccd', '#c6b8a5']); R('#eef1f6', 0, 6 * T - 18, 30 * T, 4); for (let i = 0; i < 30; i++) R('#eef1f6', i * T + 14, 6 * T - 18, 4, 20);
      // the lookout roof, a western house and the roses
      for (const a of [10.2, 15.6]) R('#eef1f6', a * T, 3.4 * T, 6, 3 * T); R('#5f8f86', 9.6 * T, 3.2 * T, 7 * T, 9); R('#7dada2', 9.6 * T, 3.2 * T, 7 * T, 3); box('#f3e3c4', 26 * T, 5.4 * T, 4 * T, 3.6 * T); roof(26 * T, 4.4 * T, 4 * T, 36, ['#d9694f', '#b8503c', '#ec8a6c']); windows(26 * T + 10, 6.4 * T, 3, 24, 34, 12);
      const roses = (a, b, w) => { bush(a * T, b * T - 6, w * T); bush(a * T, b * T + 18, w * T); if (P.season() === 'winter' || P.season() === 'snow') return; for (let i = 0; i < w * 16; i++) { const p = a * T + rnd() * (w * T - 6), q = b * T - 6 + rnd() * 44; disc([RED, '#ee9ab2', '#fff', GOLD][i % 4], p, q, 3); R('#ffffff66', p - 1, q - 1, 1, 1); } }; roses(6, 11.2, 5); roses(19, 11.2, 8);
      for (const i of [1.4, 13.5, 17, 28.6]) tree(i * T, 14.4 * T, 1.2, i > 20); lamp(9 * T, 10.6 * T); lamp(18 * T, 10.6 * T); bench(3 * T, 11 * T - 4); sign('港の見える丘公園', T, 11.6 * T, 146, GREEN);
    } },
  takaosan: { w: 32, h: 16, name: 'Mount Takao', ja: '高尾山', spots: { station: [2, 10], start: [4, 10], dango: [9, 8], tengu: [18, 8], temple: [25, 7], monk: [23, 8], a: [13, 10], b: [15, 10], fam: [12, 9], pal: [16, 11], tree: [6, 12] }, solid: [[0, 0, 32, 6], [7, 6, 4, 2], [16, 7, 1, 1], [20, 7, 1, 1], [23, 6, 6, 1], [0, 13, 32, 3], [12, 6, 1, 2], [30, 6, 2, 3], [4, 6, 1, 2]],
    paint() {
      mountains(32, 4); R('#2c5f45', 0, 2.4 * T, 32 * T, 4 * T); for (let i = 0; i < 34; i++) disc(['#1f5a40', '#2f7a54', '#27664a'][i % 3], i * 31, 2.6 * T + (i % 2) * 12, 26); grass(0, 5, 32, 11); R('#cdbb98', 0, 6 * T, 32 * T, 6.6 * T); for (let i = 0; i < 420; i++) R(rnd() < .5 ? '#bda983' : '#dccbaa', rnd() * 32 * T, 6 * T + rnd() * 6.4 * T, 3, 1);
      for (const i of [1, 4.5, 12.5, 14.6, 21.7, 31]) cedar(i * T, 7.8 * T - (i > 14 && i < 30 ? 50 : 0), 150);
      // dango stall
      shadow(7 * T, 8 * T - 2, 4 * T, 6); box('#c89a64', 7 * T, 5 * T, 4 * T, 3 * T); roof(7 * T, 4 * T + 2, 4 * T, 34, ['#8a5a3c', '#6b4632', '#a9764a']); R('#3b2f33', 7 * T + 6, 6 * T - 4, 4 * T - 12, 36); table(7 * T + 4, 7 * T, 4 * T - 8, 22, '#d8a56a'); for (let i = 0; i < 5; i++) { R('#e4c08e', 7 * T + 16 + i * 21, 7 * T - 12, 2, 24); for (let k = 0; k < 3; k++) disc('#d99a4a', 7 * T + 17 + i * 21, 7 * T - 10 + k * 8, 4); } sign('だんご', 8 * T, 5 * T + 4, 64, RED);
      // the temple
      shadow(23 * T, 7 * T - 2, 6 * T, 8); box('#c8432f', 23 * T, 4 * T, 6 * T, 3 * T); for (let i = 0; i < 7; i++) R('#8f2f22', 23 * T + 4 + i * 30, 4 * T, 6, 3 * T); roof(22.4 * T, 2.4 * T, 7.2 * T, 54, ['#4f8f7c', '#3d7566', '#6fb09a']); R(GOLD, 22.6 * T, 4 * T + 2, 6.8 * T, 4); box('#5a3a2c', 25 * T, 5 * T, 64, 64); for (let i = 0; i < 3; i++) lantern(25 * T + 8 + i * 20, 5 * T + 4); sign('薬王院', 25 * T - 4, 4 * T + 8, 72, INK, GOLD, 20);
      tengu(16.5 * T, 8 * T); tengu(20.5 * T, 8 * T); for (const i of [13.5, 22]) stone(i * T, 9 * T); bench(26 * T, 12.4 * T); for (const i of [2, 9, 17, 24, 30]) cedar(i * T, 15.6 * T, 110); bush(0, 13 * T, 32 * T); box('#8a5a3c', 5 * T, 12 * T - 24, 8, 40); sign('山頂 →', 4 * T, 11 * T - 6, 70, '#e4c08e', INK, 22);
    } },
  yokocho: { w: 32, h: 15, name: 'The lanes of Kagurazaka', ja: '神楽坂の横丁', spots: { station: [2, 9], start: [4, 9], temple: [8, 7], tiger: [10, 8], sweets: [17, 7], lane: [24, 11], cat: [27, 9], a: [13, 9], b: [15, 9], fam: [12, 8], pal: [16, 10], shop: [21, 7] }, solid: [[0, 0, 32, 7], [5, 7, 2, 1], [10, 7, 1, 1], [0, 12, 20, 3], [28, 12, 4, 3], [28, 7, 4, 2], [0, 7, 1, 1]],
    paint() {
      highrise(32, 4); R('#cfc8bd', 0, 4 * T, 32 * T, 3 * T); const g = ['#8f8b92', '#a09ca1', '#79757e']; paving(0, 7, 32, 8, g); for (let j = 0; j < 8; j++) for (let i = 0; i < 64; i++) if (rnd() < .5) R('#b3afb4', i * 16 + (j % 2) * 8, 7 * T + j * T + 5, 11, 1);
      // Bishamonten, the red temple on the slope
      shadow(5 * T, 7 * T - 2, 6 * T, 8); box('#c8432f', 5 * T, 4 * T, 6 * T, 3 * T); for (let i = 0; i < 7; i++) R('#8f2f22', 5 * T + 4 + i * 30, 4 * T, 6, 3 * T); roof(4.4 * T, 2.3 * T, 7.2 * T, 56, ['#4d5a78', '#3a4663', '#65739a']); box('#5a3a2c', 7 * T, 5 * T, 64, 64); lantern(6.2 * T, 5 * T); lantern(9.4 * T, 5 * T); R('#a7acb6', 7 * T - 6, 7 * T - 8, 76, 8); sign('毘沙門天', 7 * T - 8, 4 * T + 8, 80, INK, GOLD, 20); tiger(6 * T, 8 * T, 1); tiger(10.5 * T, 8 * T, -1);
      // black fences, shops and sliding doors
      shop(14, 7, 4, '和菓子', { wall: '#efe4cf', bg: '#5f8f5a', awn: ['#5f8f5a', PALE], goods: ['#ee9ab2', '#7cc08a', PALE, '#e9b765'] }); shop(19, 7, 4, 'きもの', { wall: '#5a4540', bg: NAVY, awn: [NAVY, '#7a5aa0'], goods: ['#c7343f', '#7a5aa0', TEAL, GOLD], lit: 1 });
      const fence = (a, b, w) => { shadow(a, b - 2, w, 5); R('#2f2a2e', a, b - 42, w, 42); for (let i = 0; i < w; i += 8) R('#4a4348', a + i, b - 40, 1, 40); R('#5b6478', a - 2, b - 46, w + 4, 6); }; fence(11.4 * T, 7 * T, 2.4 * T); box('#e6dac3', 24 * T, 4.4 * T, 4 * T, 2.6 * T); roof(24 * T, 3.4 * T, 4 * T, 36, ['#4d5a78', '#3a4663', '#65739a']); for (let i = 0; i < 9; i++) R('#6b4632', 24 * T + 10 + i * 12, 5.2 * T, 3, 46); fence(28 * T, 9 * T, 4 * T); tree(30 * T, 8 * T, 1.1, false);
      fence(0, 13.4 * T, 20 * T); R('#6f8f5f', 0, 13.4 * T, 20 * T, 2 * T); for (let i = 0; i < 20; i += 2.6) tree(i * T + 14, 14.8 * T, .9, i % 2 < 1); fence(28 * T, 13.4 * T, 4 * T); for (const [a, b] of [[20.6, 13], [27, 13], [23.4, 8]]) { R(INK, a * T, b * T - 40, 3, 40); lantern(a * T - 5, b * T - 40, '#fff0b8'); } for (const a of [18.6, 13.8]) pot(a * T, 7 * T + 2); pot(27.6 * T, 9.4 * T); sign('かくれんぼ横丁', 20.6 * T, 14.2 * T, 128, WOOD);
    } },
};
/** Kichijoji for people who live somewhere else: the same streets, with someone else's house at the end. */
const VISIT = { kichijoji: { ...TOWN, name: 'Kichijoji', spots: { ...TOWN.spots, a: [20, 8], b: [24, 8], fam: [19, 9], pal: [26, 9] }, paint: () => TOWN.paint(true) }, inokashira: { ...PARK } };
addMaps({ ...TRIPS, ...VISIT, stop_0: stationMap(['Kichijoji', '吉祥寺', 'きちじょうじ'], 0) });

let here = 'kichijoji';
/** Puts the streets, park and station of the player's own part of town in place. */
export function setArea(id) {
  if (id === here || !HOMES[id]) return; here = id; const h = HOMES[id];
  addMaps({ town: towns[id], park: parks[id] }); Object.assign(scenery, { behind: BEHIND[id] || null, stripe: h.stripe, sign: `${h.ja} ${h.kana}` }); repaint('town', 'park', 'platform', 'lane', 'route');
}

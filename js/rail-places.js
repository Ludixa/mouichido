// Where the rail map takes you: station halls, platforms for any line, and a street with a shop outside every station that has no town of its own yet.
// The streets are drawn from the station's number, so each one is always the same and no two next to each other match. Real station names; every shop is made up.
// To give a station a proper town: draw it and add it to tokyo.js as usual, then put it in DOOR. To add something to see: a scene in content/rail-sights.txt and a line in SIGHTS.
import { MAPS, addMaps, repaint, paint as P } from './maps.js';
import { STORY } from './story.js';
import { addPeople, body, clothes } from './people.js';
import { station as building, torii, lantern, stone, notice, pot, counter, till, door as mat, room, shop, wallRow, rack } from './places.js';
import * as M from './state.js';
import { STATIONS, LINES } from './rail-data.js';
import { linesAt, station, toward } from './rail-plan.js';
const { T, R, disc, box, shadow, grass, paving, road, lino, wood, water, tree, bush, windows, house, sign, lamp, vend, bench, table, shelf, wall, sofa, BOOK } = P;
const NAVY = '#2b3560', INK = '#23264a', PALE = '#f4f2ea', GREY = '#5b6478', WOOD = '#8a5a3c';
const dice = n => { let s = (n + 1) * 7919 % 2147483647; for (let i = 0; i < 3; i++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };

/* ---- places that were already in the game ---- */
const DOOR = { 渋谷: 'shibuya', 新宿: 'shinjuku', 新宿西口: 'shinjuku', 原宿: 'harajuku', 明治神宮前: 'harajuku', 秋葉原: 'akihabara', 上野: 'ueno', 浅草: 'asakusa', 下北沢: 'shimokita', 東京テレポート: 'odaiba', 台場: 'odaiba', お台場海浜公園: 'odaiba', 赤羽橋: 'tokyotower', 押上: 'skytree', 外苑前: 'stadium', 二子玉川: 'matsuri', 高尾山口: 'takaosan', 神楽坂: 'yokocho', 飯田橋: 'yokocho', 吉祥寺: 'kichijoji', 西荻窪: 'nishiogi', 荻窪: 'ogikubo', 阿佐ケ谷: 'asagaya', 高円寺: 'koenji', 中野: 'nakano' };
/** What a place already in the game offers, for the note on the map. */
const TEXT = { shibuya: 'The famous crossing, and a dog everyone meets at.', shinjuku: 'Karaoke, cinema and bowling.', harajuku: 'Crêpes, photo stickers and a shrine in a forest.', akihabara: 'Electronics and old games.', ueno: 'A park with a pond, a zoo and a museum.', asakusa: 'The temple and its shopping street.', shimokita: 'Old clothes, records and curry.', odaiba: 'The bay, a bridge and a science museum.', tokyotower: '333 metres of orange and white.', skytree: 'The view, and an aquarium.', stadium: 'Baseball at Jingu Stadium.', matsuri: 'The riverside summer festival.', takaosan: 'Cedars, dumplings and long-nosed tengu.', yokocho: 'Stone lanes and a temple with tigers.', kichijoji: 'A lake and busy streets.', nishiogi: 'Antiques, and a pink elephant.', ogikubo: 'Ramen and a garden.', asagaya: 'An old coffee shop.', koenji: 'Second-hand clothes.', nakano: 'An arcade of old games.' };
let open = () => true; /** explore.js says which places are open today: baseball and the festival have their seasons. */ export const setOpen = f => { open = f; };
const known = s => { const id = DOOR[STATIONS[s][0]]; return id && open(id) ? id : null; };

/* ---- something to see ---- */
const SIGHTS = { 東京: ['tokyo', 'The red brick station from 1914.'], 両国: ['ryogoku', 'Sumo town.'], 月島: ['tsukishima', 'A street of monjayaki.'], 神保町: ['jimbocho', 'About 130 second-hand bookshops.'], 巣鴨: ['sugamo', 'A statue you wash where it hurts.'], 日本橋: ['nihonbashi', 'The bridge where Japan’s roads begin.'], 王子: ['oji', 'A free little monorail up a hill of cherry trees.'], 根津: ['nezu', 'A shrine with thousands of azaleas.'], 高幡不動: ['takahata', 'A temple with a five-storey pagoda.'], 亀戸: ['kameido', 'The shrine of the lying bird.'], 門前仲町: ['monnaka', 'The man who mapped Japan on foot.'], 国会議事堂前: ['kokkai', 'Japan’s parliament, and an empty stand.'], 池袋: ['ikebukuro', 'An owl everyone meets at.'], 日暮里: ['nippori', 'Steps with a view of the sunset.'], 国立: ['kunitachi', 'A red triangular roof that came back.'], 高輪ゲートウェイ: ['takanawa', 'The newest station on the loop.'], 泉岳寺: ['sengakuji', 'The forty-seven samurai.'], 入谷: ['iriya', 'Morning glories in July.'], 清澄白河: ['kiyosumi', 'A garden with stepping stones in the pond.'], 湯島: ['yushima', 'The god of learning.'], 恵比寿: ['ebisu', 'A town named after a drink.'], 府中: ['fuchu', 'Great drums and a festival in the dark.'], 築地: ['tsukiji', 'The old outer market.'], '元町・中華街': ['motomachi', 'The harbour, Chinatown and a park on the hill.'] };
/** Towns a street leads on to. */
const ON = { '元町・中華街': [['yokohama', '海・中華街', 'Harbour and Chinatown'], ['yamate', '丘の公園', 'Park on the hill']] };
/* ---- what the streets are like ---- */
const KIND = { o: 'Tall offices and somewhere to eat.', s: 'A shopping street.', r: 'Quiet streets and a small shop.', u: 'A student area.', w: 'A street by the water.', p: 'A street with a park.', t: 'An old part of town, with temples and slopes.', h: 'High, shining new buildings.', y: 'Lively, bright and never quiet.', g: 'Wide roads and government buildings.', v: 'Houses on a hillside.' };
export const noteOf = s => { if (STATIONS[s][0] === M.area().ja) return 'Home.'; const id = known(s); return id ? TEXT[id] : SIGHTS[STATIONS[s][0]]?.[1] || KIND[STATIONS[s][4]]; };

/* ---- the people you meet. Their voices stay the same, their looks change from station to station ---- */
const F = ['bob', 'long_straight', 'braid', 'high_ponytail', 'bob_side_part', 'lob', 'shoulderl', 'ponytail2', 'half_up'], G = ['plain', 'parted3', 'natural', 'swoop_side', 'halfmessy', 'cowlick', 'relm_short'], HAIR = ['black', 'black', 'dark_brown', 'dark_brown', 'chestnut'], TOP = ['#5f8fc0', '#7a2638', '#2f8f8f', '#d9a632', '#a48fd0', '#5f7f5a', '#c7343f', '#4a4d57', '#3558b0'], LOW = ['#2b3560', '#4a4d57', '#6b4632', '#23232b', '#b98d5a'];
function strangers(n) {
  const r = dice(n), of = l => l[Math.floor(r() * l.length)], old = () => of(['#b9b4c4', '#c9c6cf', '#dcdae0', '#8d8a94']), spec = p => r() < p ? { glasses: of(['glasses', 'halfmoon']) } : {};
  addPeople({
    rkf: { name: 'Shopkeeper', look: body('girl', of(['bangs_bun', 'ponytail2', 'high_ponytail', 'bob']), of(HAIR), { band: true, bandColor: of(['#f4f2ea', '#c7343f', '#3558b0']) }), wear: clothes('vest', of(TOP), '#f4f2ea', 'trousers', of(LOW)) },
    rkm: { name: 'Shopkeeper', look: body('boy', of(['buzzcut', 'plain', 'natural']), of(['black', 'dark_brown', 'dark_gray']), { band: true, bandColor: of(['#f4f2ea', '#2b3560']), ...spec(.2) }), wear: clothes('tee', of(TOP), '#f4f2ea', 'trousers', of(LOW)) },
    rlf: { name: 'Local', look: body('girl', of(F), of(HAIR), spec(.25)), wear: clothes(of(['cardigan', 'sweater', 'blazer']), of(TOP), '#f4f2ea', of(['skirt_long', 'trousers', 'skirt_knee']), of(LOW)) },
    rlm: { name: 'Local', look: body('boy', of(G), of(HAIR), spec(.3)), wear: clothes(of(['cardigan', 'sweater', 'shirt', 'vest']), of(TOP), '#f4f2ea', 'trousers', of(LOW)) },
    rgf: { name: 'Older lady', look: body('girl', of(['bangs_bun', 'curly_short']), old(), spec(.4)), wear: clothes(of(['cardigan', 'sweater']), of(TOP), '#f4f2ea', of(['skirt_long', 'trousers']), of(LOW)) },
    rgm: { name: 'Older man', look: body('boy', of(['natural', 'buzzcut']), old(), spec(.6)), wear: clothes(of(['vest', 'cardigan']), of(TOP), '#ecdcb4', 'trousers', of(LOW)) },
  });
}
strangers(0);

/* ---- shops ---- */
// id: name, sign, keeper, floor, wall, what's on the shelves, sign colour, and what stands in the middle
const SHOP = {
  pan: ['Bakery', 'パン屋', 'パン', 'rkf', '#f7ead2', ['#d99a4a', '#e9c794', '#b9702f', '#f3dcae'], '#b9702f', 'trays'], hana: ['Flower shop', '花屋', '花', 'rkf', '#e6f1e2', ['#ee9ab2', '#f3c23b', '#c7343f', '#a48fd0', '#fff'], '#3f8b5b', 'pots'],
  soba: ['Soba shop', 'そば屋', 'そば', 'rkm', '#ead9b5', ['#6b4632', '#f4f2ea', '#8a5a3c'], '#2b3560', 'tables'], curry: ['Curry shop', 'カレー屋', 'カレー', 'rkm', '#f6dfa8', ['#d98a2f', '#c7343f', '#f4f2ea'], '#c7343f', 'tables'],
  kissa: ['Coffee shop', '喫茶店', '喫茶', 'rkm', '#d8bd94', ['#6b4632', '#f4f2ea', '#2f5a49'], '#4d3428', 'sofas'], hon: ['Bookshop', '本屋', '本', 'rkf', '#efe6d0', BOOK, '#3558b0', 'books'],
  bungu: ['Stationery shop', '文房具屋', '文房具', 'rkf', '#e8f0f4', ['#3558b0', '#f3c23b', '#ee9ab2', '#5fae69', '#fff'], '#2f8f8f', 'books'], yao: ['Greengrocer', '八百屋', 'やさい', 'rkm', '#e9efd8', ['#5fae69', '#c7343f', '#f4a93c', '#7a4a8a', '#f4f2ea'], '#3f8b5b', 'crates'],
  onigiri: ['Rice ball shop', 'おにぎり屋', 'おにぎり', 'rgf', '#f4efe0', ['#fff', '#23232b', '#fff'], '#7a2638', 'tables'], wagashi: ['Japanese sweet shop', '和菓子屋', '和菓子', 'rgf', '#efe0c4', ['#f2b8c6', '#8fb56a', '#fff', '#b98d5a'], '#7a2638', 'trays'],
  sakana: ['Fish shop', '魚屋', 'さかな', 'rkm', '#dcebf2', ['#8fa3b3', '#ee8a6c', '#c3d5e0', '#5b7f9a'], '#3558b0', 'crates'], jitensha: ['Bicycle shop', '自転車屋', '自転車', 'rgm', '#e4e4de', ['#c7343f', '#3558b0', '#23232b', '#8d929c'], '#4a4d57', 'bikes'] };
const SHOPS = Object.keys(SHOP); export const shopAt = s => SHOPS[(s * 5 + 3) % 12];
function inside(id, n) {
  const [name, ja, text, , wallC, goods, c, middle] = SHOP[id], r = dice(n * 31), g = () => goods[Math.floor(r() * goods.length)];
  return room(name, ja, () => {
    (['soba', 'kissa', 'hon', 'wagashi', 'pan', 'onigiri'].includes(id) ? wood : lino)(0, 2, 14, 7); wall(0, 0, 14, wallC, '#a9764a', 3); sign(text, 5 * T, 8, 26 + text.length * 17, c, '#fff', 24); shelf(20, 36, 120, goods); windows(6 * T, 42, 2, 40, 34, 10);
    if (middle === 'tables' || middle === 'sofas') for (const a of [1, 4.6]) { if (middle === 'sofas') { sofa(a * T, 5 * T, 78, '#7a2638', '#a34a58'); } table(a * T, 6 * T - 4, 78, 34); disc('#fff', a * T + 22, 6 * T + 10, 8, .7); disc(g(), a * T + 22, 6 * T + 10, 5, .7); disc('#fff', a * T + 56, 6 * T + 10, 8, .7); disc(g(), a * T + 56, 6 * T + 10, 5, .7); }
    else if (middle === 'bikes') for (const [a, col] of [[1.4, '#c7343f'], [4.4, '#3558b0'], [1.8, '#2f8f8f']].slice(0, 2)) { for (const k of [0, 44]) { disc(INK, a * T + 12 + k, 7 * T - 12, 14); disc('#d9d0c4', a * T + 12 + k, 7 * T - 12, 11); R(INK, a * T + 11 + k, 7 * T - 13, 3, 3); } R(col, a * T + 12, 7 * T - 34, 40, 4); R(col, a * T + 32, 7 * T - 34, 4, 22); R(col, a * T + 12, 7 * T - 14, 22, 4); R(col, a * T + 52, 7 * T - 40, 4, 28); R(INK, a * T + 44, 7 * T - 43, 16, 4); R(INK, a * T + 22, 7 * T - 40, 16, 5); }
    else { for (const a of [1, 4.6]) { shadow(a * T, 7 * T, 80); box(middle === 'crates' ? '#b98050' : '#c89a64', a * T, 6 * T - 14, 80, 46); for (let y = 0; y < 2; y++) for (let i = 0; i < 6; i++) { const p = a * T + 10 + i * 12, q = 6 * T - 4 + y * 18, col = g(); if (middle === 'books') box(col, p - 5, q - 6, 10, 14); else if (middle === 'pots') { R('#3f8b5b', p - 1, q, 2, 10); disc(col, p, q - 3, 5); } else { disc('#00000022', p, q + 2, 6); disc(col, p, q, 5); } } } }
    shelf(10.4 * T, 30, 104, goods); counter(11 * T, 5 * T - 6, 96); till(12 * T + 24, 5 * T); pot(10, 8 * T - 2); mat(7.5 * T, 9 * T);
  }, { solid: [[1, 6, 3, 1], [4, 6, 4, 1]], spots: { look: [2, 4] } });
}

/* ---- the street outside ---- */
/** A plain city building, offices or flats, with something at street level. */
const tower = (a, base, w, h, c, { glass, lit, top = '#8790ad', r } = {}) => {
  shadow(a, base - 2, w, 8); box(c, a, base - h, w, h); R(INK, a - 2, base - h - 4, w + 4, 6); R(top, a - 1, base - h - 3, w + 2, 4); const n = Math.floor((w - 10) / (glass ? 18 : 26)), gap = glass ? 3 : 8, ww = glass ? 15 : 18, x0 = a + (w - n * (ww + gap) + gap) / 2;
  for (let y = base - h + 10; y < base - 54; y += glass ? 20 : 26) windows(x0, y, n, ww, glass ? 16 : 16, gap, lit && r() < .4);
  box('#cdeefa', a + 6, base - 42, w - 44, 38, GREY); R('#ffffff80', a + 10, base - 39, 5, 32); box('#dff3fa', a + w - 32, base - 44, 26, 44, GREY); R(GREY, a + w - 20, base - 44, 1, 44);
};
const WALLS = ['#e6e4de', '#d9d4cc', '#f2e6cf', '#cfd5e2', '#ecdcb4', '#dcd0c0'], ROOFS = [['#4f8a6c', '#3d7058', '#69a586'], ['#5b6f9a', '#48598a', '#7186b2'], ['#d9694f', '#b8503c', '#ec8a6c'], ['#6b7a52', '#55633f', '#83946a'], ['#4d5a78', '#3a4663', '#65739a']];
const FILL = ['ラーメン', 'カフェ', '薬局', '理髪店', '弁当', '酒店', '時計', '写真館', '歯科', '郵便', 'うどん', 'めがね', 'クリーニング', '豆腐'];
/** The sights, in our own drawing, beside the shop: [width, how to draw it at a, standing on b]. */
const person = (a, b, c = '#6f7f7a', h = 40) => { box('#a7acb6', a - 16, b - 14, 32, 14, GREY); R(c, a - 8, b - 14 - h, 16, h); disc(c, a, b - 20 - h, 7); };   // a statue on its stand
const pagoda = (a, b) => { for (let i = 0; i < 5; i++) { const w = 92 - i * 9, y = b - i * 25; box('#a34a38', a - w / 2 + 12, y - 22, w - 24, 22); R('#e8b830', a - w / 2 + 16, y - 13, w - 32, 2); R('#3c464e', a - w / 2, y - 27, w, 6); R('#6b7780', a - w / 2 + 3, y - 29, w - 6, 3); } R('#d9a632', a - 1, b - 158, 3, 32); };
const templeHall = (a, b, w, roofs = ['#4f5a62', '#3c464e', '#6b7780'], c = '#a9764a') => { shadow(a, b - 2, w, 8); box(c, a + 14, b - 62, w - 28, 62); for (let i = a + 18; i < a + w - 20; i += 34) R('#5b3b2a', i, b - 62, 6, 62); box('#4b3a3f', a + w / 2 - 22, b - 42, 44, 42); P.roof(a, b - 100, w, 42, roofs); };
const LAND = {
  tokyo: [330, (a, b) => { shadow(a, b - 2, 326, 8); box('#a5523d', a, b - 96, 326, 96); for (const y of [b - 94, b - 66, b - 36]) R('#f0e4d4', a + 1, y, 324, 4); for (let y = 0; y < 3; y++) windows(a + 10, b - 88 + y * 29, 11, 14, 18, 14); for (const c of [a + 40, a + 286]) { box('#a5523d', c - 32, b - 122, 64, 122); R('#f0e4d4', c - 31, b - 104, 62, 4); windows(c - 22, b - 96, 2, 16, 24, 10); disc('#5f7580', c, b - 124, 28, .8); R('#a5523d', c - 32, b - 121, 64, 4); disc('#8aa0aa', c - 8, b - 134, 9, .7); R('#d9a632', c - 1, b - 158, 3, 12); } box('#4b3a3f', a + 140, b - 40, 46, 40); }],
  ryogoku: [250, (a, b) => { shadow(a, b - 2, 240, 8); box('#e9e2d2', a, b - 58, 240, 58); windows(a + 12, b - 46, 8, 18, 24, 10); P.roof(a - 6, b - 100, 252, 42, ['#5f9f8f', '#4a8577', '#83bdae']); P.roof(a + 60, b - 126, 120, 26, ['#5f9f8f', '#4a8577', '#83bdae']); for (const [i, c] of [[12, '#c7343f'], [30, '#3558b0'], [48, '#3f8b5b'], [66, '#d98a2f']]) { R(GREY, a + i - 6, b - 108, 2, 108); box(c, a + i - 4, b - 106, 13, 78); R('#ffffffaa', a + i, b - 98, 5, 50); } person(a + 220, b + 4, '#8a7a5c', 22); }],
  tsukishima: [130, (a, b) => { shop(a / T, 7, 4, 'もんじゃ', { wall: '#f2e6cf', bg: '#c7343f', awn: ['#c7343f', PALE], goods: ['#d98a2f'], lit: 1 }); lantern(a - 2, b - 40); lantern(a + 122, b - 40); }],
  jimbocho: [200, (a, b, r) => { for (const k of [0, 100]) { box('#7a5a48', a + k, b - 128, 94, 128); windows(a + k + 10, b - 116, 3, 18, 20, 9); sign('古書', a + k + 14, b - 82, 66, k ? '#2f5a49' : NAVY, '#fff', 24); shelf(a + k + 6, b - 54, 82, BOOK); } for (let i = 0; i < 12; i++) box(BOOK[Math.floor(r() * 6)], a + 4 + i * 16, b - 4 - (i % 3) * 3, 14, 12); }],
  sugamo: [190, (a, b) => { templeHall(a, b, 120); person(a + 154, b + 2, '#8d929c', 34); box('#8d929c', a + 134, b - 2, 40, 10); R('#7cc4e2', a + 137, b, 34, 5); }],
  nihonbashi: [250, (a, b) => { R('#8d929c', a, b - 128, 244, 24); R('#b8bfd2', a, b - 130, 244, 5); for (const k of [20, 212]) R('#8d929c', a + k, b - 106, 12, 60); water(a, b - 30, 244, 30); box('#cfc7b5', a, b - 52, 244, 24, '#8d8a7a'); for (const c of [62, 182]) for (let i = 0; i < 18; i++) R('#5b7f9a', a + c - 34 + i * 1.4, b - 12 - i, 68 - i * 2.8, 2); for (const k of [8, 116, 224]) { R('#4a5f50', a + k, b - 78, 12, 28); disc('#4a5f50', a + k + 6, b - 82, 8); R('#5f7a66', a + k - 8, b - 92, 8, 16); R('#5f7a66', a + k + 12, b - 92, 8, 16); } }],
  oji: [260, (a, b) => { for (let i = 0; i < 9; i++) disc(['#6d9d70', '#7fae7e'][i % 2], a + 130 + (i - 4) * 24, b - 14, 40 - Math.abs(i - 4) * 5); for (const k of [70, 120, 170, 210]) tree(a + k, b - 30 + (k % 3) * 8, .9); for (let i = 0; i < 90; i++) R(GREY, a + 6 + i, b - 8 - i * .7, 5, 3); box('#f4f2ea', a + 40, b - 62, 40, 24); box('#8fc7de', a + 45, b - 58, 30, 11); R('#c7343f', a + 41, b - 44, 38, 4); }],
  nezu: [230, (a, b, r) => { templeHall(a + 60, b - 14, 120, ['#4f7a72', '#3c625b', '#69978e'], '#a5523d'); for (let i = 0; i < 26; i++) disc(['#ee6f9a', '#f29cbb', '#fff', '#c7343f', '#5fae69'][Math.floor(r() * 5)], a + 6 + (i * 37) % 216, b - 6 - (i % 3) * 9, 9); }],
  takahata: [230, (a, b) => { templeHall(a, b, 130); pagoda(a + 180, b); }], kameido: [210, (a, b) => { templeHall(a, b, 120, ['#4f7a72', '#3c625b', '#69978e'], '#c94a3b'); for (let i = 0; i < 40; i++) R('#c94a3b', a + 126 + i * 2, b - 6 - Math.sin(i / 39 * 3.14) * 22, 3, 8); water(a + 128, b - 4, 78, 10); for (const k of [140, 168, 192]) { R('#8a5a3c', a + k, b - 60, 2, 28); for (let j = 0; j < 5; j++) disc('#a48fd0', a + k + 1, b - 56 + j * 6, 6 - j); } }],
  monnaka: [200, (a, b) => { torii(a + 60, b, 1.4); templeHall(a + 108, b - 6, 90, ['#4f7a72', '#3c625b', '#69978e']); person(a + 16, b + 4, '#5f6f78', 32); R('#8a5a3c', a + 28, b - 44, 2, 40); }],
  kokkai: [300, (a, b) => { shadow(a, b - 2, 296, 8); box('#d8cfbc', a, b - 74, 296, 74); windows(a + 12, b - 64, 5, 12, 40, 10); windows(a + 184, b - 64, 5, 12, 40, 10); box('#e3dbc9', a + 116, b - 96, 64, 96); for (let i = 0; i < 4; i++) R('#b9ae97', a + 122 + i * 15, b - 90, 6, 90); box('#d8cfbc', a + 126, b - 116, 44, 20); for (let i = 0; i < 7; i++) R('#a89d86', a + 128 + i * 3, b - 122 - i * 6, 40 - i * 6, 7); }],
  ikebukuro: [90, (a, b) => { box('#a7acb6', a + 20, b - 12, 50, 12); disc('#8d929c', a + 45, b - 34, 24); disc('#b9bec8', a + 45, b - 30, 17); for (const k of [35, 55]) { disc('#fff', a + k, b - 44, 8); disc(INK, a + k, b - 44, 4); R('#8d929c', a + k - 4, b - 62, 8, 9); } R('#d9a632', a + 42, b - 38, 6, 7); }],
  nippori: [180, (a, b) => { for (let i = 0; i < 9; i++) { R(['#cfcabd', '#b8b2a3'][i % 2], a + 10 + i * 4, b - i * 8 - 8, 160 - i * 8, 9); } disc('#f28c5a', a + 90, b - 108, 18); disc('#f6b26b', a + 90, b - 108, 13); for (const k of [12, 160]) R(GREY, a + k, b - 60, 3, 60); sign('夕やけだんだん', a + 32, b - 88, 116, '#c7343f', '#fff', 20); }],
  kunitachi: [170, (a, b) => { shadow(a, b - 2, 160, 8); box('#f6f1e4', a + 14, b - 60, 132, 60); for (let i = 0; i < 62; i++) R(i % 6 < 1 ? '#a33a2f' : '#c7503f', a + 80 - i * 1.35, b - 120 + i, i * 2.7, 2); disc('#f6f1e4', a + 80, b - 76, 14); disc('#8fc7de', a + 80, b - 76, 11); windows(a + 24, b - 46, 2, 18, 24, 6); windows(a + 104, b - 46, 2, 14, 24, 6); box('#8a5a3c', a + 70, b - 44, 24, 44); }],
  takanawa: [260, (a, b) => { shadow(a, b - 2, 250, 8); box('#a8d3e6', a + 10, b - 76, 230, 76, '#c3cada'); for (let i = 0; i < 12; i++) R('#c89a64', a + 14 + i * 19, b - 76, 4, 76); for (let i = 0; i < 5; i++) for (let j = 0; j < 26; j++) R(i % 2 ? '#e4e7ee' : '#ffffff', a + i * 50 + (i % 2 ? j : 0) * .9, b - 78 - (i % 2 ? 26 - j : j), 52 - j * .9, 2); }],
  sengakuji: [230, (a, b) => { templeHall(a, b, 150); person(a + 186, b + 4, '#5f6f58', 34); R('#c3cada', a + 196, b - 46, 2, 26); }],
  iriya: [190, (a, b, r) => { for (const k of [0, 96]) { for (const q of [2, 80]) R('#8a5a3c', a + k + q, b - 92, 4, 92); R('#d8c79a', a + k - 2, b - 98, 92, 9); for (let y = 0; y < 2; y++) for (let i = 0; i < 4; i++) { const p = a + k + 14 + i * 19, q = b - 18 - y * 40; R('#b8653f', p - 6, q, 12, 11); disc('#3f8b5b', p, q - 9, 9); for (let j = 0; j < 3; j++) disc(['#5f7fe0', '#a86fd0', '#ee6f9a', '#7fb2dc'][Math.floor(r() * 4)], p - 5 + j * 5, q - 13 + (j % 2) * 8, 4); } } }],
  kiyosumi: [250, (a, b) => { for (const k of [10, 60, 190, 236]) tree(a + k, b - 34, 1, false); water(a, b - 34, 246, 36); for (let i = 0; i < 9; i++) { disc('#7b7f8a', a + 18 + i * 26, b - 10 - (i % 2) * 9, 9, .6); disc('#a7acb6', a + 16 + i * 26, b - 12 - (i % 2) * 9, 6, .6); } }],
  yushima: [220, (a, b) => { templeHall(a, b, 130, ['#4f7a72', '#3c625b', '#69978e']); for (const k of [142, 206]) R('#8a5a3c', a + k, b - 66, 4, 66); for (let y = 0; y < 3; y++) { R('#8a5a3c', a + 140, b - 60 + y * 18, 72, 2); for (let i = 0; i < 6; i++) box('#e4b684', a + 146 + i * 10, b - 57 + y * 18, 9, 10, '#a9764a'); } }],
  ebisu: [200, (a, b) => { box('#a5523d', a, b - 96, 190, 96); R('#f0e4d4', a + 1, b - 72, 188, 4); for (let i = 0; i < 4; i++) { disc('#dff3fa', a + 28 + i * 44, b - 44, 15); R('#dff3fa', a + 13 + i * 44, b - 44, 30, 40); R(GREY, a + 27 + i * 44, b - 58, 2, 54); } R('#8c4431', a + 150, b - 140, 18, 46); }],
  fuchu: [230, (a, b) => { torii(a + 48, b, 1.3); shadow(a + 110, b - 2, 100, 7); disc('#8a5a3c', a + 160, b - 46, 42); disc('#f4efdf', a + 160, b - 46, 34); disc('#e6dcc4', a + 160, b - 46, 14); R('#6b4632', a + 112, b - 14, 96, 14); }],
  tsukiji: [200, (a, b, r) => { for (const [k, t] of [[0, '玉子焼'], [100, '海鮮']]) { for (const q of [2, 86]) R(GREY, a + k + q, b - 84, 4, 84); for (let i = 0; i < 12; i++) R(i % 2 ? PALE : '#3558b0', a + k + i * 8, b - 98, 8, 18); sign(t, a + k + 14, b - 74, 66, '#c7343f', '#fff', 20); box('#b98050', a + k + 4, b - 30, 84, 30); for (let i = 0; i < 7; i++) box(k ? ['#ee8a6c', '#8fa3b3', '#d9606a'][Math.floor(r() * 3)] : '#f3c23b', a + k + 9 + i * 11, b - 36, 10, 9, '#8a7a5c'); } }],
};
function street(n) {
  const [ja, , , en, kind] = STATIONS[n], id = shopAt(n), S = SHOP[id], c = LINES[linesAt(n)[0]].c, on = ON[ja] || [];
  return { w: 28, h: 14, name: en, ja, spots: { station: [5, 7], shop: [13, 7], see: [18, 8], local: [22, 8], start: [6, 8], on0: [27, 8], on1: [27, 10] }, solid: [[0, 0, 28, 7], [0, 11, 28, 3], [9, 7, 1, 1]],
    paint() {
      const r = dice(n), of = l => l[Math.floor(r() * l.length)], b = 7 * T, green = 'rvpt'.includes(kind);
      R('#a9dcf5', 0, 0, 28 * T, 3 * T); R('#c8eaf7', 0, T, 28 * T, 2 * T); for (let i = 0; i < 28; i += 2) { const h = (kind === 'h' || kind === 'o' || kind === 'y' ? 40 : 16) + r() * 46; R('#b9cfe2', i * T + r() * 10, 3 * T - h, 58, h + 30); }
      if (kind === 'v') for (let i = 0; i < 9; i++) disc(['#7fae7e', '#6d9d70', '#93c08d'][i % 3], i * 110 + 30, 3 * T + 26, 62);
      if (green) grass(0, 3, 28, 4); else R('#d3d8e6', 0, 3 * T, 28 * T, 4 * T); paving(0, 7, 28, 2, of([['#d9d0c4', '#e4dcd1', '#c8beb1'], ['#cfd2da', '#dcdfe6', '#b9bdc8'], ['#d6c7b4', '#e2d5c4', '#c2b29d']])); road(0, 9, 28, 2); for (let i = 0; i < 28; i += 2) R('#e9ebf2', i * T, 10 * T - 1, 30, 2);
      // the station, with its line's colour. A long name gets smaller letters.
      building(0.3, 7, 9, ja.length < 7 ? ja : ''); R(c, 0.3 * T + 1, b - 118, 9 * T - 2, 5); if (ja.length > 6) { box(NAVY, 4.8 * T - 84, b - 108, 168, 26, '#33395c'); sign(ja + '駅', 4.8 * T - 84, b - 108, 168, NAVY, '#fff', Math.min(26, Math.floor(160 / (ja.length + 1)) + 5)); }
      // the shop you can go into
      shop(10, 7, 4, S[2], { wall: of(WALLS), bg: S[6], awn: [S[6], PALE], goods: S[5], floors: 1 + (n % 2) });
      // everything else along the pavement depends on the town
      let x = 14.4 * T; const end = 28 * T, wide = (w, f) => { if (x + w <= end + 24) f(x); else for (let a = x + 20; a < end; a += 40) tree(a, b - 4, 1.1, false); x += w + 10; };
      const see = SIGHTS[ja]?.[0]; if (LAND[see]) wide(LAND[see][0], a => LAND[see][1](a, b, r));
      while (x < end - 60) {
        const k = r();
        if (kind === 't' && !see && k < .45) wide(176, a => { grass(Math.floor(a / T), 5, 5, 2); for (const d of [8, 160]) tree(a + d, b - 6, 1.1, false); if (n % 2) { torii(a + 86, b - 2, 1.1); stone(a + 34, b); stone(a + 126, b); } else { shadow(a + 20, b - 2, 136, 8); box('#a9764a', a + 26, b - 66, 124, 66); for (let i = 0; i < 4; i++) R('#6b4632', a + 32 + i * 36, b - 66, 6, 66); box('#5b3b2a', a + 64, b - 44, 48, 44); P.roof(a + 10, b - 104, 156, 42, ['#4f5a62', '#3c464e', '#6b7780']); } });
        else if (kind === 'g') wide(230, a => { shadow(a, b - 2, 230, 8); box('#e3ddcf', a, b - 122, 230, 122); R('#cfc7b5', a - 4, b - 130, 238, 10); for (let i = 0; i < 9; i++) R('#cfc7b5', a + 10 + i * 25, b - 118, 7, 112); for (let y = 0; y < 3; y++) windows(a + 19, b - 112 + y * 34, 8, 14, 22, 11); box('#8a7a5c', a + 96, b - 40, 38, 40); });
        else if (kind === 'p' && k < .4) wide(120, a => { for (const d of [20, 62, 104]) tree(a + d, b - 4 - (d % 3) * 6, 1.2, d === 62); bush(a, b - 18, 116); });
        else if ('rvp'.includes(kind) || kind === 'u' && k < .5 || kind === 't') wide(112 + Math.floor(r() * 3) * 12, a => { const w = 108 + (a | 0) % 3 * 8; house(a, b, w, of(WALLS), of(ROOFS)); if (r() < .5) wallRow(a - 4, b + 1, 40); else pot(a + 6, b); });
        else if ('oh'.includes(kind) || kind === 'w' && k < .5) wide(kind === 'h' ? 136 : 118, a => tower(a, b, kind === 'h' ? 130 : 112, 130 + r() * 70, kind === 'h' ? of(['#7fa9c9', '#93b7cf', '#a9c3d3']) : of(WALLS), { glass: kind === 'h', r }));
        else { const w = 3 + Math.floor(r() * 2); wide(w * T, a => shop(a / T, 7, w, of(FILL), { wall: of(WALLS), bg: of(['#c7343f', '#3558b0', '#2f8f8f', '#7a2638', '#d98a2f', '#3f8b5b']), awn: [of(['#c7343f', '#3558b0', '#2f8f8f', '#d9a632']), PALE], floors: kind === 'y' ? 2 : 1, lit: kind === 'y' })); }
      }
      if (kind === 's' || kind === 'y') for (let i = 10; i < 27; i += 2) lantern(i * T, b - 104 + (i % 4) * 2, i % 4 ? '#f3c23b' : '#d3453e'); if (kind === 'u') notice(26 * T, b + 2);
      // the far side of the road
      if (kind === 'w') { paving(0, 11, 28, 1); water(0, 12 * T, 28 * T, 2 * T); R('#8a7a66', 0, 12 * T - 6, 28 * T, 6); for (let i = 0; i < 28 * T; i += 24) R(GREY, i, 12 * T - 26, 2, 22); R(GREY, 0, 12 * T - 26, 28 * T, 3); }
      else if ('oghy'.includes(kind)) { paving(0, 11, 28, 3); for (let i = 1; i < 28; i += 3) tree(i * T + r() * 12, 12.7 * T, 1, kind === 'g'); bush(0, 13 * T - 4, 28 * T); }
      else { grass(0, 11, 28, 3); bush(0, 11 * T + 2, 28 * T); for (let i = 1; i < 28; i += kind === 'p' ? 2 : 4) { const a = i * T + r() * 40; tree(a, (13.4 + r() * .6) * T, 1.2, r() < .5); } }
      vend(9 * T + 4, 8 * T - 2, n % 2); lamp(15 * T + 10, 8 * T - 4); lamp(25 * T, 8 * T - 4); on.forEach((o, i) => sign(o[1] + ' →', 28 * T - 24 - o[1].length * 13, (7.1 + i * 2) * T, 22 + o[1].length * 13, '#3f8b5b'));
    } };
}

/* ---- opening a station's door ---- */
/** Where a station leads. Gives [map, spot] and, for the streets, adds them to `places` (PLACE in explore.js) with everyone who's there today. */
export function outside(s, places) {
  const name = STATIONS[s][0]; if (name === M.area().ja) return ['town', 'station'];
  const old = known(s); if (old) return [old, MAPS[old].spots.start ? 'start' : 'station'];
  const id = 'rs_' + s, inn = 'rsin_' + s, shopId = shopAt(s), seen = M.S.story.flags.seen || {}, count = c => seen[c] || 0, sight = SIGHTS[name] && 'r_g_' + SIGHTS[name][0], who = c => STORY[c][0].who;
  if (!MAPS[id]) addMaps({ [id]: street(s), [inn]: inside(shopId, s) }); strangers(s);
  const scenes = pre => Object.keys(STORY).filter(k => k.startsWith(pre) && /^\d+$/.test(k.slice(pre.length))), talks = scenes('r_t_' + STATIONS[s][4]).filter(c => !sight || who(c) !== who(sight)).sort((a, b) => count(a) - count(b));
  const people = []; if (sight) people.push([who(sight), 'see', 2, [sight]]); if (talks.length) people.push([who(talks[0]), 'local', 2, talks.filter(c => who(c) === who(talks[0]))]);
  places[id] = { exits: [['station', '駅', 'Station', '#return'], ['shop', SHOP[shopId][1], SHOP[shopId][0], inn, 'door'], ...(ON[name] || []).map(([to, ja, eng], i) => ['on' + i, ja, eng, to, 'start'])], people };
  places[inn] = { exits: [['door', '出口', 'Out', id, 'shop']], people: [[SHOP[shopId][3], 'keeper', 2, scenes('r_s_' + shopId)]] };
  return [id, 'start'];
}

/* ---- inside the station ---- */
/** The hall where the lines meet: a coloured sign and a stairway for each. doors: [{ id, s }]. */
export function hall(s, doors) {
  const w = Math.max(20, doors.length * 3 + 6), at = i => Math.floor((w - doors.length * 3) / 2) + i * 3 + 1, mid = w >> 1;
  addMaps({ stop_hall: { w, h: 10, name: `${STATIONS[s][3]} station`, ja: STATIONS[s][0] + '駅', stop: true, spots: { gate: [mid, 8], from: [mid, 6], staff: [3, 6], ...Object.fromEntries(doors.map((d, i) => ['line' + i, [at(i), 4]])) }, solid: [[0, 0, w, 4], [0, 9, w, 1], [0, 4, 2, 5], [w - 2, 4, 2, 5], [mid - 5, 8, 4, 1], [mid + 2, 8, 4, 1]],
    paint() {
      lino(0, 3, w, 7, ['#dfe2e8', '#d2d6de']); wall(0, 0, w, '#e9e6de', '#b9bdc8', 4); for (let i = 0; i < w * T; i += 12) { R('#f3c23b', i, 5 * T + 10, 10, 8); }
      doors.forEach((d, i) => { const a = at(i) * T - 22, L = LINES[d.id]; box('#3b4260', a + 6, T + 24, 64, 4 * T - T - 24); for (let k = 0; k < 6; k++) R(['#8790ad', '#7b84a1'][k % 2], a + 10, T + 40 + k * 9, 56, 8); R(L.c, a - 8, 10, 92, 8); sign(L.ja, a - 8, 18, 92, INK, '#fff', L.ja.length > 6 ? 17 : 20); if (d.s !== s) sign(STATIONS[d.s][0], a - 8, 40, 92, PALE, INK, STATIONS[d.s][0].length > 6 ? 15 : 18); });
      box('#dfe5ea', 0, 4 * T, 2 * T, 5 * T); box('#cdeefa', 6, 5 * T, 50, 62, GREY); sign('駅員', 8, 4 * T + 6, 46, NAVY); box('#8790ad', (w - 2) * T, 4 * T, 2 * T, 5 * T); vend((w - 2) * T + 8, 7 * T, 1);
      for (const a of [mid - 5, mid + 2]) for (let i = 0; i < 4; i++) { box('#cfd5e2', (a + i) * T + 8, 8 * T, 14, 34, '#7b8296'); R('#48c08a', (a + i) * T + 12, 8 * T + 5, 6, 4); } sign('出口', (mid + 6) * T, 8 * T + 4, 48, '#e8b830', INK);
    } } }); repaint('stop_hall'); return 'stop_hall';
}
/** A platform for one line at one station. sides: [{ dir, at }], up to three. */
export function platform(s, id, sides) {
  const [ja, kana, , en] = STATIONS[s], L = LINES[id], X = sides.length === 1 ? [12] : sides.length === 2 ? [6, 18] : [6, 12, 18], order = sides.map((d, i) => i);
  addMaps({ stop_rail: { w: 24, h: 10, name: `${en} station`, ja: ja + '駅', stop: true, train: 1, spots: { stairs: [3, 7], staff: [9, 6], ...Object.fromEntries(order.map(i => ['side' + i, [X[i], 5]])) }, solid: [[0, 0, 24, 5], [0, 9, 24, 1], [1, 7, 2, 2], [12, 8, 2, 1], [21, 7, 1, 1]],
    paint() {
      const r = dice(s);
      if (L.under) { R('#3d4152', 0, 0, 24 * T, 2 * T + 8); for (let i = 0; i < 24 * T; i += 16) for (let j = 0; j < 4; j++) R(['#c9ced8', '#d6dae2', '#bfc5d1'][(i / 16 + j) % 3], i, 10 + j * 14, 15, 13); R(L.c, 0, 30, 24 * T, 9); R('#6a6d7a', 0, 2 * T + 8, 24 * T, 3 * T); }
      else { R('#a9dcf5', 0, 0, 24 * T, 2 * T); for (let i = 0; i < 24; i += 2) { const h = 14 + r() * 40; R('#b9cfe2', i * T, 2 * T - h, 54, h); } if (STATIONS[s][4] === 'v') for (let i = 0; i < 9; i++) disc(['#5f9f72', '#4c8a63', '#79b585'][i % 3], i * 100 + 20, 2 * T + 34, 60); R('#8b8378', 0, 2 * T, 24 * T, 3 * T); }
      for (let i = 0; i < 380; i++) R(L.under ? (r() < .5 ? '#5d606d' : '#777a88') : r() < .5 ? '#7b7369' : '#a0988c', r() * 24 * T, 2 * T + 10 + r() * 76, 3, 2); for (let i = 0; i < 24 * T; i += 20) R('#6b5a4c', i, 3 * T, 9, 34); R('#c9ced8', 0, 3 * T + 4, 24 * T, 3); R('#c9ced8', 0, 4 * T - 4, 24 * T, 3); R('#5d6172', 0, 5 * T - 10, 24 * T, 10);
      paving(0, 5, 24, 5, ['#cfd2da', '#dcdfe6', '#b9bdc8']); R('#f0f1f5', 0, 5 * T, 24 * T, 5); for (let i = 0; i < 24 * T; i += 12) { R('#f3c23b', i, 5 * T + 12, 11, 10); R('#d9a62a', i + 2, 5 * T + 14, 7, 1); R('#d9a62a', i + 2, 5 * T + 18, 7, 1); }
      box('#8790ad', T, 7 * T - 6, 64, 70); for (let i = 0; i < 6; i++) R('#b8bfd2', T + 6, 7 * T + i * 10, 52, 5); sign('出口', T + 8, 6 * T + 4, 48, '#e8b830', INK);
      const t = `${ja} ${kana}`.length > 15 ? ja : `${ja} ${kana}`; for (const a of [10 * T - 6, 16 * T + 24]) R('#8d929c', a, 7 * T + 8, 4, 46); sign(t, 9 * T, 8 * T - 24, 262, '#fff', INK, 22); R(L.c, 9 * T + 1, 8 * T - 4, 260, 4);
      sides.forEach((d, i) => { const n = toward(id, d.dir, d.at).join('・') + '方面', q = sides.length > 2 && n.length > 8 ? 13 : 15, wide = n.length * q + 24, left = i < X.length / 2 && sides.length > 1 && i === 0; sign(left ? '← ' + n : i === sides.length - 1 ? n + ' →' : n, Math.max(2, Math.min(24 * T - wide - 2, X[i] * T + 16 - wide / 2)), 7 * T - 22, wide, INK, '#fff', q + 5); });
      bench(12 * T + 4, 9 * T - 2); vend(21 * T + 4, 8 * T, s % 2);
    } } }); repaint('stop_rail'); return 'stop_rail';
}

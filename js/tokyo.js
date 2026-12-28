// All over Tokyo: where the towns and day trips are, who comes along, what there is to do, and the part-time job. Walking about is in explore.js.
// To add a place: draw it in tokyo-places.js, give it a line in AREAS and SPOTS here, and a tk_go_ scene in content/tokyo.txt.
import './tokyo-places.js';
import './area-maps.js';
import { TRIPS } from './areas.js';
import * as M from './state.js';
import * as C from './calendar.js';
import { MAPS } from './maps.js';
import { STORY } from './story.js';
import { NAMES, known, h } from './ui.js';
import { addPeople, body, clothes, world as look } from './people.js';
import { partner } from './romance.js';
import { board } from './lessons.js';
import { keep } from './resume.js';
import * as G from './tokyo-games.js';

addPeople({
  owner: { name: 'Bakery owner', look: body('girl', 'bangs_bun', 'dark_brown', { band: true, bandColor: '#f4f2ea' }), wear: clothes('vest', '#c98a4b', '#f4f2ea', 'trousers', '#6b4632') },
  attendant: { name: 'Guide', look: body('girl', 'lob', 'black'), wear: clothes('blazer', '#2f8f8f', '#f4f2ea', 'skirt_knee', '#2b3560', { neck: 'scarf', neckColor: '#f3c23b' }) },
  fan: { name: 'Baseball fan', look: body('boy', 'natural', '#8d8a94'), wear: clothes('tee', '#3558b0', '#3558b0', 'trousers', '#b98d5a') },
  geek: { name: 'Retro game shopkeeper', look: body('boy', 'halfmessy', 'black', { glasses: 'glasses' }), wear: clothes('cardigan', '#5b4f8a', '#f4f2ea', 'trousers', '#23232b') },
  dj: { name: 'Record shopkeeper', look: body('girl', 'page', '#7a63b0'), wear: clothes('tee', '#23232b', '#23232b', 'trousers', '#3558b0') },
});

/* ---- where you can go ---- */
/** id, Japanese, English. via: the lines from Kichijoji in order, each with the station you ride it to, so a rail map can be built from them. late: close enough for a weekday after school (2 if it's near enough even after a seventh period). whole: takes the whole day. */
export const AREAS = [
  { id: 'shimokita', ja: '下北沢', text: 'Shimokitazawa: old clothes, records and curry', via: [['Inokashira line', 'Shimokitazawa']], late: 2 },
  { id: 'shinjuku', ja: '新宿', text: 'Shinjuku: karaoke, cinema, bowling', via: [['Chuo line rapid', 'Shinjuku']], late: 2 },
  { id: 'shibuya', ja: '渋谷', text: 'Shibuya: the famous crossing', via: [['Inokashira line', 'Shibuya']], late: 2 },
  { id: 'harajuku', ja: '原宿', text: 'Harajuku: crêpes and photo stickers', via: [['Chuo line', 'Shinjuku'], ['Yamanote line', 'Harajuku']], late: 1 },
  { id: 'akihabara', ja: '秋葉原', text: 'Akihabara: electronics and old games', via: [['yellow Chuo-Sobu local', 'Akihabara']], late: 1 },
  { id: 'meiji', ja: '明治神宮', text: 'Meiji Jingu: a shrine in a forest', via: [['Chuo line', 'Shinjuku'], ['Yamanote line', 'Harajuku']] },
  { id: 'asakusa', ja: '浅草', text: 'Asakusa: the temple and its shopping street', via: [['Chuo line', 'Kanda'], ['Ginza line', 'Asakusa']] },
  { id: 'ueno', ja: '上野公園', text: 'Ueno Park: a pond, a zoo and a museum', via: [['Chuo line', 'Kanda'], ['Yamanote line', 'Ueno']] },
  { id: 'odaiba', ja: 'お台場', text: 'Odaiba: the bay, a bridge and a science museum', via: [['Chuo line', 'Shinjuku'], ['Saikyo and Rinkai lines', 'Tokyo Teleport']] },
  { id: 'tokyotower', ja: '東京タワー', text: 'Tokyo Tower: 333 metres of orange and white', via: [['Chuo line', 'Shinjuku'], ['Oedo line', 'Akabanebashi']] },
  { id: 'skytree', ja: 'スカイツリー', text: 'Tokyo Skytree: the view, and an aquarium', via: [['Inokashira line', 'Shibuya'], ['Hanzomon line', 'Oshiage']] },
  { id: 'stadium', ja: '神宮球場', text: 'Jingu Stadium: a baseball game', via: [['Inokashira line', 'Shibuya'], ['Ginza line', 'Gaienmae']], if: (d, c, m) => m > 3 && m < 11 && !c.rain, why: 'Baseball is played from April to October, on dry days' },
  { id: 'matsuri', ja: '川の夏祭り', text: 'The riverside festival, with fireworks', via: [['Inokashira line', 'Shibuya'], ['Den-en-toshi line', 'Futako-Tamagawa']], if: (d, c, m) => (m === 7 || m === 8) && !c.rain, why: 'In July and August, on dry days off', whole: true, light: 'night' },
  { id: 'kamakura', ja: '鎌倉', text: 'Kamakura: the Great Buddha and the sea', via: [['Chuo line', 'Shinjuku'], ['Shonan-Shinjuku line', 'Kamakura'], ['little Enoden', 'Hase']], whole: true },
  { id: 'yokohama', ja: '横浜', text: 'Yokohama: the harbour and Chinatown', via: [['Inokashira line', 'Shibuya'], ['Toyoko line', 'Motomachi-Chukagai']], whole: true },
  { id: 'nikko', ja: '日光', text: 'Nikko: shrines in the mountains', via: [['Chuo line', 'Kanda'], ['Ginza line', 'Asakusa'], ['Tobu limited express', 'Tobu-Nikko']], whole: true },
  { id: 'yokocho', ja: '神楽坂', text: 'Kagurazaka: stone lanes and a temple with tigers', via: [['yellow Chuo-Sobu local', 'Iidabashi']], late: 1 },
  { id: 'yamate', ja: '港の見える丘公園', text: 'Harbour View Park: roses, ships and a long white bridge', via: [['Inokashira line', 'Shibuya'], ['Toyoko line', 'Motomachi-Chukagai']], whole: true },
  { id: 'takaosan', ja: '高尾山', text: 'Mount Takao: cedars, dumplings and long-nosed tengu', via: [['Chuo line', 'Takao'], ['Keio Takao line', 'Takaosanguchi']], whole: true },
  { id: 'kichijoji', ja: '吉祥寺', text: 'Kichijoji: a lake, busy streets, and five small stations next door', via: [], away: true }];
/** The same list from where the player lives. ask: the scene for the staff, if it isn't the place's own. foot: no train needed. */
export const areas = () => AREAS.filter(a => !a.away || M.area().code).map(a => ({ ...a, ...TRIPS[M.S.home.area]?.[a.id] }));
/** "the Chuo line to Kanda, then the Ginza line to Asakusa" */
export const route = a => a.via.map(([line, to]) => `the ${line} to ${to}`).join(', then ');
const areaOf = id => AREAS.find(a => a.id === id);
/** No school today? The first two weeks have their own calendar. */
export const dayFree = d => d > 14 ? !C.isSchool(d) : d % 7 === 0 || d % 7 === 6;
const season = d => d > 14 ? C.climate(d) : { rain: false }, open = (a, d) => !a.if || a.if(d, season(d), C.dateOf(d).m);
/** Whether a place is open today: baseball and the festival have their seasons. */
export const openToday = (id, d) => { const a = AREAS.find(a => a.id === id); return !a || open(a, d); };
/** Today's seventh period, if there is one: it leaves less of the afternoon. */
export const longDay = d => Object.values(M.seventh(M.S)).includes(C.dateOf(d).wd - 1);

/** A list of places to choose from, in groups. Resolves with an area's id, 'near', or 'no'. */
export function choosePlace(free, d, trips) {
  return keep('where ' + trips, () => new Promise(r => {
    const b = board('Where shall we go?', `${M.area().ja}駅 (${M.area().name} Station)`), pick = v => () => { b.close(); r(v); }, got = M.S.story.flags.stamps || {};
    const list = areas().filter(a => free ? !(a.whole && trips) : a.late && (a.late > 1 || !longDay(d))), groups = [[free ? 'In town' : 'There’s time for one of these', list.filter(a => !a.whole)], ['For the whole day', list.filter(a => a.whole)]];
    b.body.append(h('p', { className: 'note' }, free ? (trips ? 'There’s time for one more place today.' : 'Two places in town, or one trip further out.') : longDay(d) ? 'After a seventh period, only the nearest places are worth it.' : 'Home by dinner, please.'),
      h('div', { className: 'replies' }, h('button', { id: 'to-rail', className: 'pick', onclick: pick('rail') }, h('b', {}, 'The rail map'), ' ', h('small', {}, 'Any station you like, on 25 lines'))),
      M.area().code ? '' : h('div', { className: 'replies' }, h('button', { className: 'pick', onclick: pick('near') }, h('b', {}, 'Stations nearby'), ' ', h('small', {}, 'Nishi-Ogikubo to Nakano, on the local line'))),
      ...groups.filter(g => g[1].length).map(([t, l]) => [h('h3', {}, t), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-bottom:12px' }, l.map(a => h('button', { id: 'to-' + a.id, disabled: !open(a, d), style: 'text-align:left', onclick: pick(a.id) }, h('b', { lang: 'ja' }, a.ja), got[a.id] ? ' ✓' : '', h('small', { style: 'display:block' }, open(a, d) ? a.text : a.why))))]).flat(),
      h('div', { className: 'row end' }, h('button', { onclick: pick('no') }, 'Not now')));
  }));
}

/* ---- who comes along ---- */
const HAUNT = { nana: 'harajuku', rio: 'shimokita', shun: 'yokohama', tsubasa: 'tokyotower', kanon: 'shinjuku', tsumugi: 'kamakura', daichi: 'harajuku', hibiki: 'stadium', sena: 'odaiba', minato: 'skytree',
  mizuki: 'asakusa', chinatsu: 'tokyotower', koharu: 'odaiba', akane: 'shinjuku', kasumi: 'meiji', natsume: 'meiji', honoka: 'asakusa', tomoe: 'akihabara', yuzuki: 'shimokita', marina: 'yokohama', kosuke: 'shibuya', tetsuya: 'skytree', seiji: 'tokyotower', ryuji: 'shimokita', subaru: 'odaiba', kenji: 'stadium', toma: 'ueno', eita: 'nikko', asahi: 'harajuku', umito: 'kamakura' };
const famScene = map => STORY['tk_fam_' + map] ? 'tk_fam_' + map : STORY['x_fam_' + map] && 'x_fam_' + map;
// What the family and friends have to say, where it isn't simply the name of the place.
const WHERE = { friends: { tokyotower: 0, towerdeck: 'tokyotower', karaoke: 0 }, family: { skytree: 0, skydeck: 'skytree' } };
const US = { towerdeck: 'high', skydeck: 'high', tokyotower: 0, skytree: 0, odaiba: 'sea', kamakura: 'sea', yokohama: 'sea', matsuri: 'fire' };
/** Who could come to a place: [label, party]. A party is { kind, who }. */
export function company(id, free, sib) {
  const fam = M.hasHost(M.S) ? 'host family' : 'family', love = partner(), pals = M.S.story.flags.pals || {}, out = [['On my own', null]];
  out.push([`With ${NAMES.a()} and ${NAMES.b()}`, { kind: 'friends', who: ['a', 'b'] }]);
  if (free && (famScene(id) || id === 'skytree')) out.push([`With my ${fam}`, { kind: 'family', who: ['host', ...(sib ? ['sib'] : [])] }]);
  if (love) out.push([`With ${NAMES[love]()}, just the two of us`, { kind: 'date', who: [love] }]);
  for (const [k, at] of Object.entries(HAUNT)) if (at === id && k !== love && pals[k]?.n > 2) out.push([`With ${NAMES[k]()}`, { kind: 'pal', who: [k] }]);
  return out;
}
/** Where a party stands on a map, for place(): [who, spot, facing]. */
export function standing(party, map) {
  const s = MAPS[map].spots; if (!party) return []; const at = party.kind === 'friends' ? ['a', 'b'] : [s.fam ? 'fam' : 'a', s.fam2 ? 'fam2' : 'b'];
  return party.who.map((w, i) => [w, EXTRA_SPOTS[map]?.[at[i]] || at[i], party.kind === 'family' ? 0 : 2]).filter(p => Array.isArray(p[1]) || s[p[1]]);
}
const EXTRA_SPOTS = { asakusa: { a: [10, 19], b: [13, 19] }, ueno: { a: [24, 10], b: [26, 10] }, shibuya: { a: [12, 15], b: [14, 15] }, meiji: { a: [10, 20], b: [13, 20] } };
/** The scene someone you came with has for this place, if any. */
/** These friends talk once you're inside or up at the top. */
const INSIDE = { tetsuya: 'skydeck', seiji: 'towerdeck', subaru: 'museum' };
export function together(party, map) {
  const { kind, who } = party; let s;
  if (kind === 'pal') s = (INSIDE[who[0]] || HAUNT[who[0]]) === map ? 'tk_out_' + who[0] : '';
  else if (kind === 'date') s = (map in US ? US[map] : areaOf(map) && 'town') && `tk_us_${map in US ? US[map] : 'town'}_${who[0]}`;
  else { const w = map in WHERE[kind] ? WHERE[kind][map] : map; s = w && (kind === 'family' ? famScene(w) : 'tk_ab_' + w); }
  return s && STORY[s] ? s : '';
}

/* ---- the places: exits, people, and things to do. Same shape as PLACE in explore.js ---- */
const out = (to, at) => [['door', '出口', 'Out', to, at]], back = ['station', '駅', 'Station', '#return'];
export const SPOTS = {
  shimokita: { exits: [back, ['records', 'レコード', 'Records', 'records', 'door']], people: [['shop', 'stage', 2, ['tk_shi_flyer']], ['passer', 'curry', 2, ['tk_shi_curry']]] },
  records: { exits: out('shimokita', 'records'), people: [['dj', 'keeper', 2, ['tk_shi_records', 'tk_shi_records2']]] },
  shinjuku: { exits: [back, ['karaoke', 'カラオケ', 'Karaoke', 'karaoke', 'door'], ['cinema', '映画館', 'Cinema', 'cinema', 'door'], ['bowling', 'ボウリング', 'Bowling', 'bowling', 'door']], people: [['passer', 'lost', 2, ['tk_nju_lost']], ['officer', 'guard', 2, ['tk_nju_guard']]] },
  karaoke: { exits: [...out('shinjuku', 'karaoke'), ['mic', '歌う', 'Sing', '*sing']], people: [['waiter', 'keeper', 2, ['tk_kara_desk']]] },
  cinema: { exits: [...out('shinjuku', 'cinema'), ['screen', '映画を見る', 'See a film', '*film']], people: [['clerk', 'keeper', 2, ['tk_cine_desk']]] },
  bowling: { exits: [...out('shinjuku', 'bowling'), ['lane', '投げる', 'Bowl', '*bowl']], people: [['gamer', 'keeper', 2, ['tk_bowl_desk']]] },
  harajuku: { exits: [back, ['purikura', 'プリントシール', 'Photo stickers', 'purikura', 'door'], ['forest', '明治神宮', 'Shrine', 'meiji', 'start']], people: [['food', 'food', 2, ['tk_har_crepe']], ['passer', 'ask', 2, ['tk_har_ask']]] },
  purikura: { exits: [...out('harajuku', 'purikura'), ['booth', '撮る', 'Take a picture', '*photo']], people: [['gamer', 'keeper', 2, ['tk_puri_desk']]] },
  akihabara: { exits: [back, ['retro', 'レトロゲーム', 'Old games', 'retro', 'door']], people: [['passer', 'parts', 2, ['tk_aki_parts']]] },
  retro: { exits: out('akihabara', 'retro'), people: [['geek', 'keeper', 2, ['tk_aki_retro', 'tk_aki_retro2']]] },
  odaiba: { exits: [back, ['museum', '科学館', 'Museum', 'museum', 'door']], people: [['stranger', 'photo', 2, ['tk_oda_photo']], ['guard', 'guard', 2, ['tk_oda_guard']]] },
  museum: { exits: out('odaiba', 'museum'), people: [['attendant', 'guide', 2, ['tk_oda_museum', 'tk_oda_earth']]] },
  tokyotower: { exits: [back, ['lift', '展望台', 'Lift', 'towerdeck', 'lift']], people: [['food', 'sweet', 2, ['tk_tow_sweet']]] },
  towerdeck: { exits: [['lift', 'エレベーター', 'Down', 'tokyotower', 'lift'], ['scope', '望遠鏡', 'Telescope', '*towerscope']], people: [['attendant', 'guide', 2, ['tk_tow_guide']]] },
  skytree: { exits: [back, ['lift', '展望台', 'Lift', 'skydeck', 'lift'], ['fish', '水族館', 'Aquarium', 'aquarium', 'door']], people: [['guard', 'guard', 2, ['tk_sky_guard']]] },
  skydeck: { exits: [['lift', 'エレベーター', 'Down', 'skytree', 'lift'], ['scope', '望遠鏡', 'Telescope', '*skyscope']], people: [['attendant', 'guide', 2, ['tk_sky_deck']]] },
  aquarium: { exits: [...out('skytree', 'fish'), ['tank', 'クイズ', 'Quiz', '*fish'], ['jelly', 'クラゲ', 'Jellyfish', '*jelly']], people: [['attendant', 'guide', 2, ['tk_aqua_guide']]] },
  stadium: { exits: [back, ['seat', '席', 'Watch', '*ball']], people: [['fan', 'fan', 1, ['tk_ball_fan']], ['food', 'food', 2, ['tk_ball_food']]] },
  matsuri: { exits: [back, ['fish', '金魚すくい', 'Goldfish', '*goldfish'], ['mask', 'お面', 'Masks', '*mask'], ['bank', '花火', 'Fireworks', '*fire']], people: [['shop', 'keeper', 2, ['tk_mat_fish']], ['food', 'food', 2, ['tk_mat_ice']], ['passer', 'passer', 1, ['tk_mat_bank']]] },
  kamakura: { exits: [back, ['inside', '大仏の中', 'Inside', '*buddha'], ['beach', '海', 'Sea', '*shore']], people: [['gardener', 'keeper', 1, ['tk_kam_keeper']], ['food', 'shirasu', 2, ['tk_kam_shirasu']], ['stranger', 'slope', 2, ['tk_kam_slope']]] },
  yokohama: { exits: [back], people: [['food', 'food', 2, ['tk_yok_bun']], ['passer', 'cook', 2, ['tk_yok_cook']], ['officer', 'ship', 2, ['tk_yok_ship']]] },
  nikko: { exits: [back, ['hall', '拝む', 'Pray', '*pray'], ['bridge', '神橋', 'Bridge', '*bridge']], people: [['attendant', 'guide', 1, ['tk_nik_monkeys']], ['miko', 'miko', 2, ['tk_nik_cat']], ['stranger', 'yuba', 2, ['tk_nik_yuba']]] },
  yamate: { exits: [back], people: [['attendant', 'guide', 2, ['tk_yam_guide']], ['gardener', [21, 10], 1, ['tk_yam_rose']]] },
  takaosan: { exits: [back, ['temple', '拝む', 'Pray', '*temple']], people: [['food', 'dango', 2, ['tk_tak_dango']], ['stranger', [19, 8], 2, ['tk_tak_tengu']]] },
  yokocho: { exits: [back, ['temple', '拝む', 'Pray', '*temple']], people: [['shop', 'sweets', 2, ['tk_kag_sweets']], ['granny', 'lane', 2, ['tk_kag_lane']]] },
  kichijoji: { exits: [['station', '駅', 'Station', '#train'], ['park', '公園', 'Park', 'inokashira', 'gate']], people: [['passer', [16, 8], 1, ['tk_kic_shops']]] },
  inokashira: { exits: [['gate', '町', 'Town', 'kichijoji', 'park']], people: [['gardener', [9, 7], 0, ['tk_kic_lake']]] },
  bakery: { exits: [...out('town', [12, 7])], people: [['owner', 'keeper', 2, []]] },
};
/** Things to do on the spot, with no one to talk to. */
export const STEPS = {
  towerscope: ['望遠鏡', 'The telescope', ['Turn it slowly to the left (左, hidari). Behind the tall buildings there’s a grey triangle: 富士山 (Fujisan), if the air is clear.', 'Straight on (まっすぐ, massugu) is the big bridge at Odaiba.', 'Down below (下, shita), somebody the size of a grain of rice is eating an ice cream and looking up at you.', 'Click. Your time’s up. One more go? もう一回 (mou ikkai).']],
  skyscope: ['望遠鏡', 'The telescope', ['The river below is 隅田川, the Sumida. The boats look like water beetles.', 'Find Tokyo Tower: small and orange from up here. It used to be the tallest.', 'Follow the straight train line west, 西 (nishi). Home is at the far end of it.', 'The clouds are nearly level with you. The word for cloud is 雲 (kumo). So is the word for spider, 蜘蛛.']],
  mask: ['お面', 'The mask stall', ['Rows of faces look down at you: a fox (狐, kitsune), a cat, a cheerful round-cheeked lady.', 'Point and say これ、ください (kore, kudasai): this one, please.', 'Wear it on the side of your head, not over your face. That’s how it’s done.', 'A small child stares at you, amazed. You bow. The fox bows too.']],
  buddha: ['大仏の中', 'Inside the Great Buddha', ['Duck your head: the door’s low. 頭に気をつけて (atama ni ki o tsukete), mind your head.', 'It’s hollow, warm and dark, and it smells of metal. Your footsteps ring.', 'Look up. That round hollow is the inside of the head.', 'Everyone whispers in here, though no one asked them to.']],
  jelly: ['クラゲ', 'The jellyfish', ['They open and close like slow umbrellas. The sound for this is ふわふわ (fuwafuwa), soft and floating.', 'The word can be written 海月, “sea moon”.', 'You came in to look for a minute. You’ve been here for ten.']],
  shore: ['海', 'The edge of the sea', ['Shoes off. The sand is warm on top and cold underneath.', 'The sound of the waves is ザザーン (zazaan).', 'You find a small pink shell: 桜貝 (sakuragai), a cherry-blossom shell.', 'You write your name in the sand in katakana. The sea reads it, and keeps it.']],
  bridge: ['神橋', 'The sacred bridge', ['It’s bright red, 赤い (akai), over water so clear it looks blue-green.', 'The story says two giant snakes made a bridge here for a priest who couldn’t get across.', 'Bridge is 橋 (hashi). So are chopsticks (箸) and the edge of something (端), each with its own melody.']],
};
/** One stamp for each. */
export const NEW_STAMPS = Object.keys(SPOTS).filter(k => k !== 'kichijoji' && k !== 'inokashira');

/* ---- the things to do ---- */
const friendsHere = party => party?.kind === 'friends';
export const ACTS = {
  sing: async (kit, party) => { await G.karaoke(); if (friendsHere(party)) await kit.talk('tk_kara_ab'); },
  film: async (kit, party) => {
    const v = await kit.card([h('p', { className: 'crumb', lang: 'ja' }, '本日の上映 (Showing today)'), h('h2', {}, 'Which film?')], [['「ねこ駅長」 The Cat Stationmaster: gentle, with a cat', 'cat', true], ['「月の侍」 The Samurai of the Moon: swords, and old-fashioned Japanese', 'moon'], ['Not today', '']]); if (!v) return;
    await G.seats(); await kit.talk('tk_film_' + v); if (friendsHere(party)) await kit.talk('tk_film_ab');
  },
  bowl: async (kit, party) => { await G.bowling(); if (friendsHere(party)) await kit.talk('tk_bowl_ab'); },
  photo: async (kit, party, free) => { await G.purikura(party?.who || [], free ? 'out' : 'uniform', look.wear, 'harajuku'); kit.toast('Look at your stickers any time: “Go somewhere”, then “Photo album”.'); },
  fish: () => G.fishQuiz(), ball: () => G.baseball(), goldfish: () => G.goldfish(), fire: () => G.fireworks(),
};
export function album(kit) {
  const list = M.S.story.flags.purikura || [];
  return kit.card([h('p', { className: 'crumb', lang: 'ja' }, 'アルバム (Album)'), h('h2', {}, 'Photo stickers'), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px;margin:12px 0' }, list.map(p => h('div', { style: 'text-align:center' }, G.sticker(p), h('small', {}, `${C.dateText(p.day)[1]}, ${MAPS[p.place].name}${p.who.length ? ', with ' + p.who.map(w => NAMES[w]()).join(' and ') : ''}`))))], [['Close', 0, true]]);
}

/* ---- the job at the bakery ---- */
// job.at: 'seen' (met the owner), 'asked' (now ask your teacher), 'ok' (the teacher said yes), 'on' (working there). paid: false if the school doesn't allow jobs, and you help for nothing.
const EXAMS = ['05-20', '07-01', '10-13', '12-01', '03-02'], CUSTOMERS = { bag: 'passer', eatin: 'stranger', soldout: 'officer', total: 'oldman', pay: 'passer', allergy: 'stranger', wait: 'gardener', gift: 'passer', rec: 'granny', lost: 'oldman' };
const job = () => M.S.story.flags.job ||= { at: '', n: 0, day: -1, seen: {} };
export const jobAt = () => job().at;
const revising = d => EXAMS.some(k => { const n = C.dayOf(k) - d; return n > -3 && n < 8; });
/** Why there's no shift today, or ''. */
export const noShift = d => job().at !== 'on' ? 'You don’t work here yet.' : job().day === d ? 'You’ve done your shift for today.' : revising(d) ? 'It’s nearly exam time. You promised your teacher: no shifts until it’s over.' : '';
/** Talking to the owner. Resolves false if there's nothing new to say. */
export async function meetOwner(kit) {
  const j = job(), sure = async () => {
    if (!await kit.card([h('h2', {}, 'Ask about the job?'), h('p', {}, 'Serving in a shop is the best polite-Japanese practice there is. A shift is short, never more than once a day, and only when you feel like it.')], [['Ask about it', 1, true], ['Maybe another time', 0]])) return;
    await kit.talk('tk_job_ask'); j.at = 'asked'; kit.toast('Ask your teacher: choose “See your teacher” when school’s out.');
  };
  if (!j.at) { await kit.talk('tk_bake1'); j.at = 'seen'; await sure(); return true; }
  if (j.at === 'seen') { await sure(); return true; }
  if (j.at === 'ok') { await kit.talk('tk_job_meet'); j.at = 'on'; kit.toast('You start whenever you like: step behind the counter, or choose the bakery when school’s out.'); return true; }
  return false;
}
/** Asking permission in the classroom. */
export async function askTeacher(kit) {
  const j = job(), yes = !!M.S.school.allow.job; kit.place('class', 'door', { people: [['teacher', 'teacher']], light: 'evening', dir: 1 }); await kit.go('teacher', 'Ask your teacher about the bakery.');
  await kit.talk(yes ? 'tk_job_teacher' : 'tk_job_teacher_no'); j.at = 'ok'; j.paid = yes; kit.toast(M.placed('Now tell the bakery owner, in Kichijoji.'));
}
/** One shift: two customers with something to ask, a run of orders, and home with the leftovers. Resolves 'home' if the evening ends at home. */
export async function shift(kit, look) {
  const j = job(), d = M.S.story.day, at = (who, dir = 0) => kit.place('bakery', 'work', { ...look, dir: 2, people: [['owner', 'keeper', 2], ...(who ? [[who, 'guest', dir]] : [])] });
  at(); if (!j.n) await kit.talk('tk_job_first');
  const list = await keep('customers', async () => { const all = Object.keys(CUSTOMERS), low = k => j.seen[k] || 0; return all.map(k => [low(k) + M.rnd() * .9, k]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]); });
  at(CUSTOMERS[list[0]]); await kit.talk('tk_cust_' + list[0]); await G.orders(4); at(CUSTOMERS[list[1]]); await kit.talk('tk_cust_' + list[1]);
  for (const k of list) j.seen[k] = (j.seen[k] || 0) + 1; at(); await kit.talk('tk_job_end'); j.n++; j.day = d; if (j.n % 4) { M.save(); return ''; }
  await kit.talk(j.paid ? 'tk_job_pay' : 'tk_job_thanks'); M.save(); if (j.gift) return '';
  if (!await kit.card([h('h2', {}, j.paid ? 'Your first pay' : 'A thank-you from the whole street'), h('p', {}, `There’s a shop next door with exactly the kind of mug ${known('host')} likes. It has a cat on it.`)], [['Buy it as a present', 1, true], ['Save it for now', 0]])) return '';
  j.gift = d; kit.place('home', 'door', { people: [['host', 'host', 2, 'home']], light: 'evening', dress: look.dress }); await kit.go('host', 'Give your present.'); await kit.talk('tk_job_home'); M.save(); return 'home';
}

// Exploring: walk between places, ride the local line and get off anywhere, take days out, and collect a stamp for each place.
// Nothing here can go wrong for good: every trip can be ended from "Go somewhere", and everyone met is kind.
import './places.js';
import * as M from './state.js';
import { MAPS } from './maps.js';
import { STORY } from './story.js';
import { addPeople, body, clothes } from './people.js';
import { platform as stopAt, side, hearStop, board, quiet, surprise } from './rides.js';
import { arrived } from './announce.js';
export { commute } from './rides.js';
import { areas, route, SPOTS, STEPS, ACTS, NEW_STAMPS, dayFree, choosePlace, company, standing, together, album, openToday, longDay, jobAt, noShift, meetOwner, askTeacher, shift } from './tokyo.js';
import './yearplaces.js';
import { find, gemBook, finds, isFound } from './gems.js';
import { HIDDEN } from './tokyo-gems.js';
import { railTrip, stationBook, homeStation, lightAt } from './rail.js';
import { outside, setOpen } from './rail-places.js';
import { dressPals, palsAt, isPal, meetPal, elderChat, peopleMet, smallLine } from './regulars.js';

addPeople({
  dealer: { name: 'Antique dealer', look: body('girl', 'bangs_bun', 'dark_gray', { glasses: 'halfmoon' }), wear: clothes('cardigan', '#4d3428', '#ecdcb4', 'skirt_long', '#7a2638') },
  gamer: { name: 'Arcade staff', look: body('boy', 'halfmessy', 'dark_brown'), wear: clothes('vest', '#f3c23b', '#f4f2ea', 'trousers', '#23232b') },
  gardener: { name: 'Gardener', look: body('boy', 'buzzcut', '#b9b4c4'), wear: clothes('shirt', '#5f7f5a', '#5f7f5a', 'trousers', '#6b4632') },
  passer: { name: 'Passer-by', look: body('girl', 'bob_side_part', 'black'), wear: clothes('sweater', '#7fb2dc', '#f4f2ea', 'trousers', '#ecdcb4') },
});

/* ---- where everything is ---- */
/** The stop each town belongs to, counted east from Kichijoji. If the player lives somewhere else, Kichijoji itself is a town to visit, with a platform of its own (stop_0). */
const TOWNS = ['town', 'nishiogi', 'ogikubo', 'asagaya', 'koenji', 'nakano'];
/** Where the street to school leaves each town. */
const away = () => !!M.area().code, stopOf = map => map === 'kichijoji' ? 0 : TOWNS.indexOf(map), platform = i => !i && away() ? 'stop_0' : stopAt(i);
const TO_SCHOOL = { town: [43, 9], nishiogi: [27, 8], ogikubo: [27, 9], asagaya: [25, 8], koenji: [0, 9], nakano: [0, 9] };
// Exits: [spot, Japanese, English, place it leads to, spot to arrive at]. People: [who, spot, way they face, chats].
const PLACE = {
  town: { exits: [['home', '家', 'Home', '#home'], [[1, 8], '近所', 'Neighbourhood', 'lane', 'town'], ['konbini', 'コンビニ', 'Shop', 'konbini', 'door'], [[12, 7], 'パン屋', 'Bakery', 'bakery', 'door'], [[27, 7], '古本屋', 'Books', 'books', 'door'], ['park', '公園', 'Park', 'park', 'gate'], ['station', '駅', 'Station', '#train']] },
  konbini: { exits: [['door', '出口', 'Out', 'town', 'konbini']], people: [['clerk', 'clerk', 2, []]] },
  park: { exits: [['gate', '町', 'Town', 'town', 'park']], people: [['oldman', [9, 7], 0, ['x_park', 'x_park2', 'x_park3']]] },
  books: { exits: [['door', '出口', 'Out', 'town', [27, 7]]], people: [['oldman', 'keeper', 2, ['x_books']]] },
  lane: { exits: [['town', '町', 'Town', 'town', [1, 8]], ['home', '家', 'Home', '#home'], ['drug', '薬局', 'Drugstore', 'drug', 'door'], ['sento', '銭湯', 'Bathhouse', 'sento', 'door'], ['shrine', '神社', 'Shrine', 'shrine', 'gate']], people: [['stranger', 'neighbour', 2, ['x_bins', 'x_cat']]] },
  drug: { exits: [['door', '出口', 'Out', 'lane', 'drug']], people: [['nurse', 'keeper', 2, ['x_drug']]] },
  sento: { exits: [['door', '出口', 'Out', 'lane', 'sento']], people: [['granny', 'keeper', 2, ['x_sento']]] },
  shrine: { exits: [['gate', '出口', 'Out', 'lane', 'shrine'], ['box', '拝む', 'Pray', '*pray'], ['wash', '手水', 'Wash', '*wash']], people: [['miko', 'miko', 2, ['x_shrine', 'x_luck']]] },
  route: { exits: [['station', '駅', 'Station', '#town'], ['school', '学校', 'School', 'hall', 'door'], [[0, 9], '校庭', 'Sports ground', 'field', [24, 9]]], people: [['officer', 'officer', 2, ['x_lost', 'x_way']], ['food', 'food', 2, ['x_taiyaki']]] },
  hall: { exits: [['door', '出口', 'Out', 'route', 'school'], ['class', '教室', 'Classroom', 'class', 'door'], [[6, 4], '図書室', 'Library', 'library', 'door'], [[14, 4], '部室', 'Clubs', 'clubs', 'door'], [[9, 4], '屋上', 'Roof', 'roof', 'door']] },
  class: { exits: [['door', '出口', 'Out', 'hall', 'class']], people: [] },
  field: { exits: [[[25, 9], '学校', 'School', 'route', [1, 9]]], people: [] },
  library: { exits: [['door', '出口', 'Out', 'hall', [6, 4]]], people: [['librarian', 'librarian', 2, ['x_library']]] },
  clubs: { exits: [['door', '階段', 'Stairs', 'hall', [14, 4]]], people: [['senior', 'senior', 2, ['x_clubs']]] },
  roof: { exits: [['door', '階段', 'Stairs', 'hall', [9, 4]]], people: [['guard', 'keeper', 2, ['x_roof']]] },
  nishiogi: { exits: [['station', '駅', 'Station', '#train'], ['antique', '骨董屋', 'Antiques', 'antique', 'door']], people: [['passer', 'elephant', 2, ['x_elephant']]] },
  antique: { exits: [['door', '出口', 'Out', 'nishiogi', 'antique']], people: [['dealer', 'keeper', 2, ['x_antique']]] },
  ogikubo: { exits: [['station', '駅', 'Station', '#train'], ['ramen', 'ラーメン', 'Ramen', 'ramen', 'door'], ['garden', '公園', 'Garden', 'garden', 'gate']], people: [['passer', 'queue', 1, ['x_ramen_ask']]] },
  ramen: { exits: [['door', '出口', 'Out', '#back'], ['machine', '食券', 'Tickets', '*ticket']], people: [['ramen', 'keeper', 2, ['x_ramen']]] },
  garden: { exits: [['gate', '出口', 'Out', 'ogikubo', 'garden']], people: [['gardener', 'gardener', 2, ['x_garden']]] },
  asagaya: { exits: [['station', '駅', 'Station', '#train'], ['cafe', '喫茶店', 'Café', 'cafe', 'door']], people: [['passer', 'ask', 2, ['x_asagaya']]] },
  cafe: { exits: [['door', '出口', 'Out', 'asagaya', 'cafe']], people: [['waiter', 'keeper', 2, ['x_cafe', 'x_cafe2', 'x_cafe3']]] },
  koenji: { exits: [['station', '駅', 'Station', '#train'], ['clothes', '古着屋', 'Clothes', 'clothes', 'door'], ['ramen', 'らーめん', 'Ramen', 'ramen', 'door']], people: [['granny', 'granny', 2, ['x_weather']]] },
  clothes: { exits: [['door', '出口', 'Out', 'koenji', 'clothes']], people: [['shop', 'keeper', 2, ['x_clothes']]] },
  nakano: { exits: [['station', '駅', 'Station', '#train'], ['games', 'ゲーム', 'Games', 'games', 'door']], people: [['passer', 'meet', 2, ['x_nakano']]] },
  games: { exits: [['door', '出口', 'Out', 'nakano', 'games']], people: [['gamer', 'keeper', 2, ['x_games']]] },
  asakusa: { exits: [['station', '駅', 'Station', '#return'], ['hall', '拝む', 'Pray', '*temple']], people: [['food', 'food', 3, ['x_asa_stall']], ['stranger', 'smoke', 1, ['x_asa_smoke']], ['passer', 'luck', 2, ['x_asa_luck']]] },
  ueno: { exits: [['station', '駅', 'Station', '#return']], people: [['guard', 'guard', 2, ['x_uen_museum', 'x_uen_zoo']], ['food', 'picnic', 0, ['x_uen_picnic']]] },
  shibuya: { exits: [['station', '駅', 'Station', '#return']], people: [['passer', 'ask', 2, ['x_shi_dog', 'x_shi_lost']], ['officer', [17, 13], 1, ['x_shi_cross']]] },
  meiji: { exits: [['station', '駅', 'Station', '#return'], ['hall', '拝む', 'Pray', '*pray'], ['wash', '手水', 'Wash', '*wash']], people: [['miko', 'miko', 2, ['x_mei_luck', 'x_mei_gate']], ['gardener', 'casks', 3, ['x_mei_casks']]] },
};
const STAFF = ['x_delay', 'x_rapid', 'x_umbrella', 'x_rapid', 'x_delay', 'x_exit'];
const line = (id, town, i) => PLACE[id] = { exits: [['stairs', '出口', 'Out', town, 'station'], [side(id, false), '三鷹方面', 'West', '#west'], [side(id, true), '新宿方面', 'East', '#east']], people: [['staff', id === 'platform' ? [11, 6] : 'staff', 2, [STAFF[i]]]] };
TOWNS.forEach((town, i) => line(stopAt(i), town, i)); line('stop_0', 'kichijoji', 0);
Object.assign(PLACE, SPOTS);
PLACE.stop_mitaka = { exits: [['east', '新宿方面', 'East', '#east']] };
/** Things to do on the spot, with no one to talk to. */
const DO = {
  wash: ['手水', 'Washing your hands', ['Take the ladle in your right hand and pour water over your left.', 'Swap hands and rinse the right.', 'Pour a little into your left hand and rinse your mouth. Never drink from the ladle.', 'Tip the ladle up so the last water runs down the handle, and put it back.']],
  pray: ['二礼二拍手一礼', 'Two bows, two claps, one bow', ['Put a coin in the box. Five yen is popular: 五円 (go-en) sounds like ご縁, a good connection.', 'Bow deeply twice.', 'Clap twice, and keep your hands together while you make your wish.', 'Bow once more.']],
  temple: ['合掌', 'Hands together', ['Put a coin gently in the box.', 'Put your hands together quietly. No clapping: this is a temple, not a shrine.', 'Make your wish, then bow.']],
  ticket: ['食券', 'The ticket machine', ['Put your money in first.', 'Press the button for your bowl: しょうゆ (soy sauce), みそ (miso) or しお (salt). 大盛り means a large helping.', 'Take your ticket and change, and hand the ticket to the cook.']],
};
Object.assign(DO, STEPS);
/** One stamp for each of these. */
export const STAMPS = ['lane', 'drug', 'sento', 'shrine', 'books', 'park', 'route', 'library', 'clubs', 'roof', 'nishiogi', 'antique', 'ogikubo', 'ramen', 'garden', 'asagaya', 'cafe', 'koenji', 'clothes', 'nakano', 'games', 'asakusa', 'ueno', 'shibuya', 'meiji', ...NEW_STAMPS];
const INK = ['#c7343f', '#2b3560', '#3f8b5b', '#7a2638', '#d98a2f'];

/* ---- helpers ---- */
const kana = kit => kit.S().jp.hints;
const label = (kit, ja, eng) => kana(kit) ? `${ja} ${eng}` : ja;
/** The small line someone says when they have nothing more to tell you. */
async function smallTalk(kit, who) { const l = smallLine(who); if (l) { STORY.now = [l]; await kit.talk('now'); } }

function stampBook(kit) {
  const { h, card, st } = kit, got = st().flags.stamps || {}, n = STAMPS.filter(k => got[k]).length;
  return card([h('p', { className: 'crumb', lang: 'ja' }, 'スタンプ帳 (Stamp book)'), h('h2', {}, `${n} of ${STAMPS.length} stamps`), h('p', { className: 'note' }, 'Talk to someone at each place to get its stamp.'),
    h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:12px;margin:14px 0' }, STAMPS.map((k, i) => { const c = INK[i % 5], on = got[k]; return h('div', { style: `aspect-ratio:1;border-radius:50%;display:grid;place-content:center;text-align:center;line-height:1.25;padding:6px;${on ? `border:3px double ${c};color:${c};transform:rotate(${(i * 37) % 17 - 8}deg)` : 'border:2px dashed #9da1b0;color:#5b6478'}` }, h('b', { lang: 'ja', style: 'font-size:15px' }, on ? MAPS[k].ja : '？'), h('span', { style: 'font-size:12px' }, MAPS[k].name)); }))], [['Close', 0, true]]);
}

/* ---- exploring ---- */
/** Resolves 'home' if the player walked in through their own front door, or nothing if they chose to stop. */
export async function explore(kit, from) {
  const { place, roam, talk, card, toast, st, h, stopNo, sib } = kit, flags = st().flags, day = st().day;
  const free = dayFree(day), look = { light: free ? 'day' : 'evening', dress: free ? 'out' : 'uniform' };
  flags.seen ||= {}; flags.stamps ||= {}; dressPals(free);
  let map = PLACE[from] && !MAPS[from].stop && from !== 'hall' && from !== 'platform' ? from : 'route', at = map === 'town' ? 'home' : MAPS[map].spots.start ? 'start' : PLACE[map].exits[0][0], back = null, party = null, fresh = true, trips = 0; const told = {};
  /* The rail map: where the player is on it and what time it is, or null when they aren't out by train. */
  let rail = null; const LATE = (free ? 19.5 : 19) * 60; setOpen(id => openToday(id, day));
  const byRail = async stay => {
    rail ||= { s: homeStation(), t: free ? (trips ? 14 : 10) * 60 : longDay(day) ? 16.75 * 60 : 15.75 * 60 }; rail.from ??= rail.t;
    if (!await railTrip(kit, rail, look, rail.t >= LATE)) { if (rail.s === homeStation() && map === 'town') rail = null; at = stay; return false; }
    party = null; if (rail.s === homeStation()) { trips += rail.t - rail.from > 150 ? 2 : 1; rail = null; enter('town', 'station'); } else { rail.t += 10; enter(...outside(rail.s, PLACE)); } return true;
  };
  const enter = (m, s) => { map = m; at = s; fresh = true; };
  /** Off to somewhere further away, with or without company. */
  const visit = async id => { const a = areas().find(a => a.id === id); party = await dayOut(kit, a, look, free); trips += a.whole ? 2 : 1; if (a.light) look.light = a.light; enter(id, 'start'); };
  const work = async () => { const end = await shift(kit, look); look.light = 'night'; trips = 9; enter('town', [12, 7]); return end; };
  const late = () => trips >= (free ? 2 : 1);
  // After school, and on any day with the bakery to think of: what first?
  for (;;) {
    const first = [['Look around ' + (free ? 'town' : 'near here'), 'near', true]]; if (!free) first.push([away() ? 'Take the train somewhere' : 'Go into Tokyo', 'far']);
    first.push(['Open the rail map', 'rail']); if (jobAt() === 'on' && !noShift(day)) first.push(['Work at the bakery', 'work']); if (jobAt() === 'asked' && !free) first.push(['See your teacher about the job', 'ask']);
    const v = await card([h('p', { className: 'crumb', lang: 'ja' }, free ? '休みの日 (A day off)' : '放課後 (After school)'), h('h2', {}, 'What first?')], first);
    if (v === 'near') break; if (v === 'rail') { map = 'town'; if (await byRail('station')) break; continue; } if (v === 'ask') { await askTeacher(kit); continue; } if (v === 'work') { if (await work() === 'home') return 'home'; break; }
    const to = await choosePlace(free, day, trips); if (to === 'no') continue; if (to === 'rail') { map = 'town'; if (await byRail('station')) break; continue; } if (to === 'near') enter('platform', 'stairs'); else await visit(to); break;
  }
  const exits = () => {
    const l = PLACE[map].exits.map(e => e); if (map === 'town') l.push([[36, 8], '路線図', 'Rail map', '#rail']);
    if ((kit.local() || M.way(M.S).near) && map === TOWNS[stopNo()]) l.push([TO_SCHOOL[map], '学校', 'School', 'route', 'station']);
    if (map === 'bakery' && jobAt() === 'on') l.push(['work', '仕事', 'Work', '#work']);
    for (const [id, at, name] of HIDDEN[map === 'inokashira' ? 'park' : map === 'park' && away() ? '' : map] || []) l.push([at, isFound(id) ? name : '？', isFound(id) ? 'Found' : 'What’s this?', '?' + id]);
    return map === 'route' && free ? l.filter(e => e[0] !== 'school') : l;
  };
  const folk = () => { const with_ = standing(party, map), names = with_.map(p => p[0]); return [...(PLACE[map].people || []), ...palsAt(map), ...(map === 'route' && free ? [['guard', [4, 7], 2, ['x_closed']]] : [])].filter(p => !names.includes(p[0])).concat(with_); };
  const meet = async who => {
    if (party?.who.includes(who)) { const s = together(party, map); if (!s || told[s]) return smallTalk(kit, who); told[s] = 1; await talk(s); }
    else if (isPal(who)) { if (!await meetPal(kit, who, map)) return smallTalk(kit, who); }
    else if (who === 'owner' && !rail) { if (!await meetOwner(kit)) return smallTalk(kit, who); }
    else {
      const chats = folk().find(p => p[0] === who)?.[3] || [], next = elderChat(who, map, chats); if (!chats.length || next === null) return smallTalk(kit, who);
      const least = Math.min(...chats.map(c => flags.seen[c] || 0)), c = next || chats.find(c => (flags.seen[c] || 0) === least); await talk(c); flags.seen[c] = (flags.seen[c] || 0) + 1;
    }
    if (rail) { rail.t += 8; look.light = lightAt(rail.t); }
    if (STAMPS.includes(map) && !flags.stamps[map]) { flags.stamps[map] = 1; toast(`New stamp: ${MAPS[map].ja} (${MAPS[map].name}). ${Object.keys(flags.stamps).length} of ${STAMPS.length}.`); } kit.M.save();
  };
  for (;;) {
    if (fresh) { place(map, at, { ...look, dir: MAPS[map].indoor ? 0 : 2, people: folk().map(p => [p[0], p[1], p[2], p[0] === 'host' || p[0] === 'sib' ? 'out' : look.dress]) }); fresh = false; }
    const list = exits(), picked = await roam(list.map((e, i) => ({ id: i, at: e[0], label: label(kit, e[1], e[2]) })), meet, MAPS[map].stop || map === 'platform' ? 'Choose a side of the platform, or take the stairs.' : 'Look around, and talk to people.');
    let e = list[picked];
    if (!e) {
      const v = await card([h('p', { className: 'crumb', lang: 'ja' }, `${MAPS[map].ja} (${MAPS[map].name})`), h('h2', {}, 'Where to?')], [...list.map((e, i) => [`${e[1]} (${e[2]})`, i]), ['Stamp book', 'stamps'], ...(flags.railseen ? [['Station book', 'stations']] : []), ...(Object.keys(finds()).length ? [['Hidden gems', 'gems']] : []), ...(flags.purikura ? [['Photo album', 'album']] : []), ['People I’ve met', 'people'], [rail ? 'Ride home and finish for today' : 'Finish and go home', 'end'], ['Keep looking around', 'stay', true]]);
      if (v === 'stamps') { await stampBook(kit); continue; } if (v === 'stations') { await stationBook(kit); continue; } if (v === 'gems') { await gemBook(kit); continue; } if (v === 'album') { await album(kit); continue; } if (v === 'people') { await peopleMet(kit); continue; } if (v === 'stay') continue; if (v === 'end') return; e = list[v];
    }
    const to = e[3];
    if (to[0] === '?') { await find(kit, to.slice(1)); at = e[0]; continue; }
    if (to[0] === '*') {
      if (ACTS[to.slice(1)]) { await ACTS[to.slice(1)](kit, party, free); enter(map, e[0]); continue; }
      const [ja, eng, steps] = DO[to.slice(1)]; await card([h('p', { className: 'crumb', lang: 'ja' }, ja), h('h2', {}, eng), h('ol', {}, steps.map(t => h('li', {}, t)))], [['Done', 1, true]]); at = e[0]; continue;
    }
    if (to === '#home') return 'home';
    if (to === '#rail' || rail && (to === '#return' || to === '#train')) { if (to === '#rail' && late()) { toast('It’s too late to go far by train now.'); at = 'station'; continue; } await byRail(e[0]); continue; }
    if (to === '#work') { const why = noShift(day); if (why) toast(why); else if (await work() === 'home') return 'home'; continue; }
    if (to === '#back') { enter(...(back || ['koenji', 'ramen'])); continue; }
    if (to === '#town' && !kit.local() && !M.way(M.S).near) { toast(M.placed('You ride back to Kichijoji.')); enter('town', 'station'); continue; }
    if (to === '#town') { const t = TOWNS[stopNo()]; enter(t, TO_SCHOOL[t]); continue; }
    if (to === '#return') { const foot = areas().find(a => a.id === map)?.foot; await card([h('h2', {}, M.placed('Back to Kichijoji')), h('p', {}, foot ? 'Down the slope, round two corners, and you’re on your own street again.' : 'You doze a little, but this time you wake up at the right stop.')], [[foot ? 'Carry on' : 'Get off', 1, true]]); party = null; if (late() && look.light === 'day') look.light = 'evening'; enter('town', 'station'); continue; }
    if (to === '#train') {
      if (map === 'kichijoji') {
        const v = await card([h('p', { className: 'crumb', lang: 'ja' }, '吉祥寺駅 (Kichijoji Station)'), h('h2', {}, 'Which train?')], [['The local line, to the small stations nearby', 'near', true], [`Back to ${M.area().name}`, 'back'], ['Stay here', 'stay']]);
        if (v === 'stay') { at = 'station'; continue; } if (v === 'back') { party = null; if (late() && look.light === 'day') look.light = 'evening'; enter('town', 'station'); continue; }
      }
      if (map === 'town') {
        if (late() && away()) { toast('It’s too late to go anywhere by train now.'); at = 'station'; continue; }
        if (late()) toast('It’s too late to go far now, but the stations nearby are open.');
        else { const v = await choosePlace(free, day, trips); if (v === 'no') continue; if (v === 'rail') { await byRail('station'); continue; } if (v !== 'near') { await visit(v); continue; } }
      }
      enter(platform(stopOf(map)), 'stairs'); continue;
    }
    if (to === '#east' || to === '#west') { enter(await ride(kit, map, to === '#east'), [6, 7]); continue; }
    if (to === 'ramen') back = [map, 'ramen']; enter(to, e[4]);
  }
}
/** A trip: who's coming, and which way? Resolves with the party, or null if you go alone. */
async function dayOut(kit, area, look, free) {
  const { card, h, place, go, talk, sib } = kit, id = area.id, list = company(id, free, sib());
  const i = await card([h('p', { className: 'crumb', lang: 'ja' }, `${area.ja}へ (To ${MAPS[id].name})`), h('h2', {}, 'Who’s coming?')], list.map(([t], i) => [t, i, i === (list.length > 1 ? 1 : 0)])), party = list[i][1];
  if (area.foot) { await card([h('h2', {}, 'No train needed'), h('p', {}, 'It’s just up the slope from home.')], [['Off you go', 1, true]]); return party; }
  place('platform', 'stairs', { ...look, dir: 3, people: [['staff', 'staff', 2]] }); await go('staff', M.placed('Kichijoji station. Ask the staff how to get there.')); await talk(area.ask || (STORY['tk_go_' + id] ? 'tk_go_' : 'x_go_') + id);
  arrived(area.stop || id); await card([h('h2', { lang: 'ja' }, `${area.ja}に着きました`), h('p', {}, `You’ve arrived: ${route(area)}.`)], [['Out into the street', 1, true]]); return party;
}
/** One ride along the local line. Resolves with the platform where the player gets off. */
async function ride(kit, map, east) {
  const { toast, place } = kit; let i = map === 'stop_mitaka' ? -1 : map === 'platform' ? 0 : +map.slice(5);
  if (east && i === 5) { toast('That one goes on to Shinjuku. For today, Nakano is far enough.'); return map; }
  await surprise(kit, map, east); await board(kit, east ? 'east' : 'west'); place('carriage', 'stand', { dress: kit.world.light === 'day' ? 'out' : 'uniform', light: kit.world.light, dir: 0 });
  for (;;) {
    i += east ? 1 : -1; if (i < 0) { await quiet(kit, 'mitakaEnd'); toast('Mitaka is the end of the line, so everybody gets off.'); return 'stop_mitaka'; }
    const last = east && i === 5, off = await hearStop(kit, i, last && 'You can’t go further than this today.');
    if (off === 'off' || last) return platform(i);
  }
}

/* ---- falling asleep on the way home ---- */
// Real stops west of Kichijoji, with rough minutes from there on the rapid.
const FAR = [['mitaka', 3], ['kokubunji', 15], ['tachikawa', 24], ['takao', 45]];
const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
/** Now and then the ride home is very cosy. Always a choice, never a punishment. Resolves true if you slept past your stop. force: skip the dice. */
export async function nap(kit, force) {
  const { card, h, st, place, talk, roam, toast, pause, M } = kit, flags = st().flags;
  if (!force && (flags.napDay && st().day - flags.napDay < 3 || kit.M.rnd() > .3)) return false;
  place('carriage', 'seat', { light: 'evening', dir: 2 }); flags.napDay = st().day;
  if (!await card([h('p', { className: 'crumb', lang: 'ja' }, '電車の中 (On the train)'), h('h2', {}, 'So warm, so sleepy…'), h('p', {}, 'The seat is heated, the carriage is swaying, and it was a long day.')], [['Fall asleep?', 1], ['Stay awake', 0, true]])) { M.save(); return false; }
  const r = kit.M.rnd() * (1.25 - (kit.S().life.luck ?? 50) / 200); let k = r < .35 ? 0 : r < .65 ? 1 : r < .88 ? 2 : 3, time = 17 * 60 + 35 + FAR[k][1];
  await card([h('h2', { lang: 'ja' }, 'ぐう…ぐう…'), h('p', {}, 'Zzz…')], [['…huh?', 1, true]]);
  place('carriage', 'seat', { light: 'evening', dir: 3, people: [['passer', 'passer', 1]] }); await talk('x_nap_wake');
  const key = () => FAR[k][0] === 'mitaka' ? 'mitaka' : FAR[k][0];
  while (await hearStop(kit, key(), `It’s ${clock(time)}, and you’re heading west, away from home.`) !== 'off' && k < 3) { time += FAR[k + 1][1] - FAR[k][1]; k++; toast('You stay on. The houses are getting further apart.'); }
  let phoned = false;
  for (;;) {
    const id = 'stop_' + FAR[k][0], ja = MAPS[id].ja; place(id, [6, 7], { light: time > 18 * 60 ? 'night' : 'evening', dir: 2, people: [['staff', 'staff', 2]] });
    if (time + FAR[k][1] > 18 * 60 + 5 && !phoned) { phoned = true; await card([h('h2', { lang: 'ja' }, 'ブルブル…'), h('p', {}, 'Your phone is buzzing. It’s home. Good thing you’re off the train: people don’t take calls on board.')], [['Answer', 1, true]]); await talk('x_nap_call'); }
    let way = null; while (way === null) { way = await roam([{ id: 'west', at: 'west', label: label(kit, k === 3 ? '大月方面' : '高尾方面', 'West') }, { id: 'east', at: 'east', label: label(kit, '東京方面', 'East') }], () => talk('x_nap_staff'), `${ja}, ${clock(time)}. Find the train back to Kichijoji.`); if (way === null) way = await card([h('h2', {}, 'Which way is home?'), h('p', { className: 'note' }, 'The station staff can help, if you ask.')], [[`${k === 3 ? '大月' : '高尾'}方面`, 'west'], ['新宿・東京方面', 'east'], ['Look around', null, true]]); }
    if (way === 'west') { if (k === 3) { toast('That one goes over the mountains to Otsuki. You hop back off.'); continue; } time += FAR[k + 1][1] - FAR[k][1] + 6; k++; toast(`That was the wrong way! Next stop on your tour: ${MAPS['stop_' + FAR[k][0]].ja}.`); await pause(900); continue; }
    break;
  }
  time += 6; await board(kit, 'tokyo'); place('carriage', 'stand', { light: 'night', dir: 0 });
  const stops = k ? ['sakai', 'mitaka'] : []; let home = false; time += FAR[k][1];
  for (const s of stops) if (await hearStop(kit, s, 'Stay awake this time!') === 'off') toast('Not here! You hop back on just in time.');
  home = await hearStop(kit, 0, 'Stay awake this time!') === 'off';
  while (!home) { time += 8; toast('That was Kichijoji! You get off at Nishi-Ogikubo and cross the platform.'); await pause(900); home = await hearStop(kit, 0, `It’s ${clock(time)}. Third time lucky.`) === 'off'; }
  if (!flags.slept) { flags.slept = 1; toast('A new word for your notebook: 乗り過ごす, to sleep past your stop.'); } st().words['乗り過ごす'] ||= ['のりすごす', 'norisugosu', 'to go past your stop', 0, 0, 0, 0, st().day];
  M.save(); await card([h('p', { className: 'crumb' }, clock(time)), h('h2', {}, 'Kichijoji, at last'), h('p', {}, 'You made it, all by yourself, in Japanese.')], [['Head home', 1, true]]); return true;
}

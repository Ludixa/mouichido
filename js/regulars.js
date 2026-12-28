// The regulars: people you bump into again while exploring, and get to know a little better each time.
// Most of the player's own schoolmates are in schoolmates.js.
// The students are all first-years, the same year as the player, at the player's own school or another one. Grown-ups are friends and nothing else.
import * as M from './state.js';
import { STORY } from './story.js';
import { MAPS } from './maps.js';
import { shuffle } from './ui.js';
import { addPeople, body, clothes, portrait } from './people.js';
import { dayFree } from './tokyo.js';
import { MATES, TILES, isMate, about } from './schoolmates.js';
import { canLike, free, couple, isCouple, spent } from './romance.js';

const st = () => M.S.story;
/** at: the place, tile and facing (2, towards us, unless given) of the first, second and third meetings. After that they turn up at any of the three. love: a quiet, public place to talk. */
export const PALS = {
  rio: { at: [['books', [7, 4]], ['cafe', [5, 4]], ['garden', [12, 10]]], love: ['park', [20, 8]], hint: 'Always near a book', look: body('girl', 'long_tied', 'black'), school: clothes('cardigan', '#2f5a49', '#f4f2ea', 'skirt_knee', '#2b3560', { neck: 'ribbon' }), out: clothes('sweater', '#ecdcb4', '#f4f2ea', 'skirt_long', '#2f5a49') },
  nana: { at: [['clothes', [7, 4]], ['games', [6, 4]], ['koenji', [15, 9]]], love: ['shrine', [11, 8]], hint: 'Where there are clothes, or claw machines', look: body('girl', 'lob', 'dark_brown'), school: clothes('sailor', '#7a2638', '#f4f2ea', 'skirt_knee', '#7a2638', { accent: '#f4f2ea', neck: 'scarf', neckColor: '#f3c23b' }), out: clothes('cardigan', '#f3c23b', '#f4f2ea', 'skirt_knee', '#c7343f') },
  tsubasa: { at: [['nishiogi', [12, 8]], ['park', [16, 8]], ['asagaya', [17, 8]]], love: ['asagaya', [17, 13]], hint: 'Somewhere with good light', look: body('boy', 'parted3', 'black'), school: clothes('blazer', '#4a4d57', '#f4f2ea', 'trousers', '#8d929c', { neck: 'necktie', neckColor: '#3558b0' }), out: clothes('shirt', '#7fb2dc', '#7fb2dc', 'trousers', '#b98d5a') },
  shun: { at: [['ramen', [7, 6], 0], ['drug', [7, 4]], ['shrine', [11, 9]]], love: ['lane', [20, 13]], hint: 'Wherever it smells of ramen', look: body('boy', 'plain', 'dark_brown'), school: clothes('gakuran', '#23232b', '#f4f2ea', 'trousers', '#23232b', { accent: '#d9a632' }), out: clothes('tee', '#c7343f', '#c7343f', 'trousers', '#2b3560') },
  // In other classes at the player's own school: they wear its uniform, and a girls' or boys' school only has two of them.
  kanon: { mine: 'girls', at: [['clubs', [12, 6]], ['hall', [10, 6]], ['roof', [15, 7]]], love: ['roof', [15, 7]], hint: 'At your school, wherever there’s a microphone', look: body('girl', 'ponytail2', 'dark_brown'), out: clothes('sweater', '#c7343f', '#f4f2ea', 'skirt_knee', '#2b3560') },
  tsumugi: { mine: 'girls', at: [['roof', [6, 8]], ['route', [6, 10]], ['library', [9, 8]]], love: ['garden', [13, 11]], hint: 'At your school, near something green', look: body('girl', 'braid', 'black'), out: clothes('cardigan', '#7fa36b', '#f4f2ea', 'skirt_long', '#b98d5a') },
  daichi: { mine: 'boys', at: [['hall', [16, 5]], ['clubs', [19, 5]], ['route', [16, 9]]], love: ['route', [9, 11]], hint: 'At your school. Follow the smell of baking', look: body('boy', 'buzzcut', 'black'), out: clothes('sweater', '#8d929c', '#8d929c', 'trousers', '#23232b') },
  hibiki: { mine: 'boys', at: [['hall', [6, 6]], ['clubs', [6, 6]], ['roof', [13, 8]]], love: ['roof', [13, 8]], hint: 'At your school, probably running', look: body('boy', 'cowlick', 'dark_brown'), out: clothes('tee', '#f3c23b', '#f3c23b', 'trousers', '#2b3560') },
  sena: { at: [['shinjuku', [25, 8]], ['shimokita', [21, 9]], ['odaiba', [23, 9]]], love: ['odaiba', [25, 11]], hint: 'Filming somewhere in Shinjuku', look: body('girl', 'bob_side_part', 'black'), school: clothes('blazer', '#23232b', '#f4f2ea', 'skirt_knee', '#8d929c', { neck: 'necktie', neckColor: '#c7343f' }), out: clothes('shirt', '#23232b', '#23232b', 'trousers', '#b98d5a') },
  minato: { at: [['akihabara', [19, 8]], ['museum', [11, 8]], ['skytree', [20, 13]]], love: ['skytree', [22, 13]], hint: 'With a robot, in Akihabara', look: body('boy', 'plain', 'black'), school: clothes('gakuran', '#2b3560', '#f4f2ea', 'trousers', '#2b3560', { accent: '#f4f2ea' }), out: clothes('sweater', '#3558b0', '#f4f2ea', 'trousers', '#4a4d57') },
  ...MATES,
};
const AT_SCHOOL = ['hall', 'class', 'library', 'clubs', 'roof', 'field'];   // shut on days off
const NAME = { mizuki: 'Mizuki', chinatsu: 'Chinatsu', koharu: 'Koharu', akane: 'Akane', kasumi: 'Kasumi', natsume: 'Natsume', honoka: 'Honoka', tomoe: 'Tomoe', yuzuki: 'Yuzuki', marina: 'Marina', kosuke: 'Kosuke', tetsuya: 'Tetsuya', seiji: 'Seiji', ryuji: 'Ryuji', subaru: 'Subaru', kenji: 'Kenji', toma: 'Toma', eita: 'Eita', asahi: 'Asahi', umito: 'Umito',
  kanon: 'Kanon', tsumugi: 'Tsumugi', daichi: 'Daichi', hibiki: 'Hibiki', sena: 'Sena', minato: 'Minato', rio: 'Rio', nana: 'Nana', tsubasa: 'Tsubasa', shun: 'Shun' };
/** Grown-ups whose chats in explore.js go one further on each new day. */
const ELDERS = { oldman: 'park', waiter: 'cafe' };
const ELDER_NAME = { oldman: 'The shogi player', waiter: 'The café waiter' };

const all = () => st().flags.pals ||= {};
const rec = id => all()[id] ||= { n: 0, day: -1, map: '' };
const met = id => all()[id]?.n > 0;
/** Their own confession waits until the player has said they might like them, wants to be asked, and nobody is with anyone. It comes once. */
const waiting = id => { const r = all()[id]; return !!(r?.maybe && !r.loved && M.S.life.askme !== false && canLike(id) && free()); };

/** Whether this student exists in this game: a single-sex school hasn't got everyone. */
const here = id => { const m = PALS[id].mine; return !m || M.S.school.mix === 'coed' || M.S.school.mix === m; };
/** Puts the students in their own school's uniform, or in weekend clothes. */
export function dressPals(weekend) { addPeople(Object.fromEntries(Object.entries(PALS).map(([id, p]) => [id, { name: () => met(id) ? NAME[id] : 'Another student', look: p.look, wear: weekend ? p.out : p.school || M.uniformFor(M.S, p.mine === 'girls' ? 'girl' : 'boy') }]))); }

/** [place, tile, facing] today, or null for a schoolmate who isn't about. Schoolmates have no tile of their own: palsAt() finds them one. */
function whereabouts(id) {
  const p = PALS[id], r = all()[id], n = r?.n || 0, day = st().day;
  if (isMate(id)) return r?.day === day ? [r.map] : n >= 3 && waiting(id) ? [p.love] : about(id, day) ? [n < 3 ? p.at[n] : p.at[day % 3]] : null;
  if (r?.day === day) return p.love[0] === r.map && r.loved === day ? p.love : p.at.find(a => a[0] === r.map) || p.love;
  return n < 3 ? p.at[n] : waiting(id) ? p.love : p.at[day % 3];
}
/** The students who are in this place today, for place(). Free of the tiles other people already stand on. */
export const palsAt = map => { let k = 0; return Object.keys(PALS).filter(id => here(id) && whereabouts(id)?.[0] === map).map(id => { const [, spot, dir = 2] = whereabouts(id); return [id, spot || TILES[map]?.[k++], dir, []]; }).filter(p => p[1]); };
/** Up to n schoolmates who might share a lunch break today: [id, how to describe them]. */
export const atLunch = n => shuffle(Object.keys(MATES).filter(id => here(id) && about(id, st().day) && all()[id]?.day !== st().day && !(all()[id]?.n >= 3 && waiting(id)))).slice(0, n).map(id => [id, met(id) ? NAME[id] : MATES[id].seen]);
export const isPal = id => id in PALS;

/** The next chat with a grown-up regular: one further on each new day, or nothing if you've already talked today. */
export function elderChat(id, map, chats) {
  if (ELDERS[id] !== map) return undefined;
  const r = rec(id); if (r.day === st().day) return null;
  const c = chats[Math.min(r.n, chats.length - 1)]; r.n++; r.day = st().day; r.map = map; return c;
}

const feelings = (kit, id) => kit.card([portrait(id), kit.h('h2', {}, `How do you feel about ${NAME[id]}?`), kit.h('p', { className: 'note' }, 'Only you can see this. You can tell them how you feel at any time from the Friends page.')], [['Good friends', 0, true], ['I might like them', 1]]);

/** One meeting. Resolves false if you've already talked today. */
export async function meetPal(kit, id, map) {
  const r = rec(id), day = st().day; if (r.day === day) return false;
  const love = r.n >= 3 && waiting(id) && [PALS[id].love].flat()[0] === map;
  const scene = r.n < 3 ? `x_${id}_${r.n + 1}` : love ? `x_${id}_love` : isCouple(id) && canLike(id) && !r.us ? `x_${id}_us` : `x_${id}_again`;
  await kit.talk(scene); r.n++; r.day = day; r.map = map;
  if (scene.endsWith('_us')) r.us = 1; if (isCouple(id)) spent();
  if (love) {
    const answer = kit.talk.last; r.loved = day; if (answer === 0) couple(id);
    kit.toast(answer === 0 ? `You and ${NAME[id]} are going out.` : answer === 1 ? `You and ${NAME[id]} are good friends.` : `${NAME[id]} isn’t in a hurry. You can answer from the Friends page whenever you like.`);
  } else if (r.n === 3) { kit.toast(`${NAME[id]} is your friend now.`); if (canLike(id) && free()) r.maybe = await feelings(kit, id); }
  M.save(); return true;
}

/** Everyone to find outside school, and where to look for them next. */
export function peopleMet(kit) {
  const { h, card } = kit;
  const stage = (id, n) => n < 2 ? 'Just met' : n < 3 ? 'Getting to know you' : isCouple(id) ? 'Going out' : 'Friends';
  const ids = [...Object.keys(PALS).filter(here), ...Object.keys(ELDERS)], known = ids.filter(met), rest = ids.filter(id => !met(id)), where = id => ELDERS[id] || whereabouts(id)?.[0], shut = id => dayFree(st().day) && AT_SCHOOL.includes(where(id)), today = id => !shut(id) && where(id);
  return card([h('p', { className: 'crumb', lang: 'ja' }, '出会った人 (People I’ve met)'), h('h2', {}, 'People I’ve met'), h('p', { className: 'note' }, 'It’s up to you who you spend time with. You can get to know each of them a little better once a day. The students are all first-years at high school, like you.'),
    h('div', { className: 'pals' }, known.map(id => h('div', {}, portrait(id), h('b', {}, NAME[id] || ELDER_NAME[id]), h('span', {}, stage(id, all()[id].n)), h('span', { className: 'note' }, all()[id].day === st().day ? 'You’ve met today' : today(id) ? `Try: ${MAPS[today(id)].name}` : shut(id) ? 'At school on school days' : 'Not about today')))),
    rest.length > 0 && h('h3', {}, `${rest.length} more people to meet`), rest.length > 0 && h('ul', {}, rest.filter(id => today(id)).slice(0, 6).map(id => h('li', {}, PALS[id]?.hint || `Try: ${MAPS[ELDERS[id]].name}`)))], [['Close', 0, true]]);
}
/** A small line for someone who has nothing new to say today. */
export const smallLine = who => [...STORY.small, ...STORY.x_small, ...STORY.tk_small].find(l => l.who === who);

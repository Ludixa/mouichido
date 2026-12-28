// The school day around the lessons: homeroom, cleaning, 7th period, the events of the first weeks, and what happens if you bend a rule.
// The words are in content/events.txt and content/everyday.txt. Every wait goes through the kit, so the game can be closed at any point.
import * as M from './state.js';
import './school-places.js';
import { BRIEF, RULES } from './content.js';
import { STORY } from './story.js';
import { h, sex, shuffle, lineFor } from './ui.js';
import { ring, study, play } from './sound.js';
import { LESSON, lengthRow, board, buildSentence } from './lessons.js';
import { japaneseClass } from './class.js';
import { keep } from './resume.js';

const HEAD = { as: { oldman: 'head' } }, NURSE = { as: { nurse: 'schoolnurse' } };
const classy = [['teacher', 'teacher'], ['a', 'a', 0], ['b', 'b', 0]], sep = () => M.S.story.start === 'september', july = () => M.S.story.start === 'july';
/** One event: puts you in the right place, then plays it. Each is short, and none can go badly. */
const inClass = (scene, extra = [], text) => async k => { k.place('class', 'seat', { people: [...classy, ...extra], dir: 3 }); if (text) await k.go(extra[0]?.[0] || 'teacher', text); await k.talk(scene); };
const EVENT = {
  selfintro: async k => { k.place('class', 'seat', { people: [...classy, ['pup', [7, 6], 1]], dir: 3 }); await k.talk('ev_selfintro'); },
  opening: async k => { k.place('gym', 'door', { people: [['head', 'stage'], ['a', 'a', 0], ['b', 'b', 0]], dir: 0 }); await k.go('seat', 'The whole school is in the gym. Find a seat with your class.'); await k.talk('ev_opening', HEAD); },
  tour: async k => { k.place('library', 'door', { people: [['b', [7, 8], 1]], dir: 3 }); await k.go('b', `${k.friend('b')} offers to show you round.`); await k.talk('ev_tour'); },
  photo: async k => { k.place('gate', 'door', { people: [['teacher', [12, 10], 0], ['a', [10, 7]], ['b', [13, 7]]], dir: 2 }); await k.talk('ev_photo'); },
  welcome: async k => { k.place('gym', 'door', { people: [['senior', 'stage'], ['a', 'a', 0], ['b', 'b', 0]], dir: 0 }); await k.go('seat', 'The older years are waiting for you in the gym.'); await k.talk('ev_welcome'); },
  wish: async k => { k.place('hall', 'class', { people: [['b', 'friend', 1], ['pup', [5, 5], 0]], dir: 1 }); await k.go('b', 'It’s Tanabata, the Star Festival. There’s bamboo in the corridor.'); await k.talk('y_july_wish'); }, close: inClass('y_july_close'),
  song: inClass('ev_song'), test: inClass('ev_test'), uniform: inClass('ev_uniform'), seats: inClass('ev_seats'), homework: inClass('ev_homework'), festival: inClass('ev_festival'), lh1: inClass('lh_1'), lh2: inClass('lh_2'), election: inClass('ev_election', [['pup', [7, 6], 0]]),
  health: async k => { k.place('nurse', 'door', { people: [['schoolnurse', 'nurse', 3], ['a', 'a', 1]], dir: 1 }); await k.go('schoolnurse', 'Health check today. Join the queue in the nurse’s room.'); await k.talk('ev_health', NURSE); },
  bigclean: async k => { k.place('class', 'seat', { people: classy, dir: 3 }); await k.talk('ev_bigclean'); await k.go([1, 6], 'Wipe the windows, on the left.'); await k.go('front', 'Now the board.'); play('yes'); },
  farewell: async k => { k.place('gym', 'door', { people: [['head', 'stage'], ['teacher', 'c'], ['pup', 'pup', 0]], dir: 0 }); await k.go('seat', 'Everyone’s in the gym this morning.'); await k.talk('ev_farewell'); },
  drill: async k => { k.place('class', 'seat', { people: classy, dir: 3 }); await k.talk('ev_drill'); k.place('gate', 'door', { people: [['teacher', [12, 9], 0], ['a', [9, 8]], ['b', [14, 8]]], dir: 2 }); await k.go('teacher', 'Walk out to the meeting place with your class.'); k.toast('Everybody’s here. Well done.'); },
  duty: async k => { k.place('class', 'seat', { people: [['a', 'a', 0], ['b', 'b', 1]], dir: 3 }); await k.go('b', 'You’re on duty today. What does that mean?'); k.place('class', 'front', { people: [['teacher', 'door', 1], ['a', 'a', 0], ['b', 'b', 0]], dir: 2 }); await k.talk('ev_duty'); },
  lost: async k => { k.place('hall', 'class', { people: [['pup', [8, 5]]], dir: 1 }); await k.go('pup', 'Someone’s looking for something by the lockers.'); await k.talk('ev_lost'); },
  birthday: async k => { k.place('class', 'door', { people: [['a', [7, 6], 3], ['b', [6, 8], 0]], dir: 1 }); await k.go('a', `${k.friend('a')} is waving you over.`); await k.talk('ev_birthday'); },
  chat: async k => { k.place('class', 'door', { people: [['teacher', 'mid', 3]], light: 'evening', dir: 1 }); await k.go('teacher', 'Your turn for a chat with your homeroom teacher.'); await k.talk('ev_chat'); },
  told: async k => { const s = othersTold(); if (!s) return; k.place('hall', 'door', { people: [['teacher', 'teacher', 1], ['pup', [14, 4], 3]], dir: 0 }); await k.go('pup', 'What’s going on over there?'); await k.talk(s); (k.st().flags.scold ||= {})[s] = 1; },
};
for (const n of ['hr_am1', 'hr_am2', 'hr_am3', 'hr_am4', 'hr_pm1', 'hr_pm2', 'hr_pm3']) EVENT[n] = inClass(n);
// What happens on which day: before the first lesson, and after the last one. Days are counted from the Sunday you arrive.
const PLAN = {
  april: { 1: [[], ['hr_pm3']], 2: [['hr_am1', 'welcome'], ['song', 'clean_1']], 3: [['test'], ['hr_am2']], 4: [['health'], ['told', 'hr_pm1']], 5: [['uniform'], ['lh1', 'bigclean']], 8: [['election'], ['seats', 'told']], 9: [['farewell'], ['hr_pm2', 'clean_2']], 10: [['duty'], ['lost', 'drill']], 11: [['birthday'], ['chat', 'clean_3']], 12: [['hr_am4'], ['lh2']] },
  july: { 1: [[], ['hr_pm3']], 2: [['hr_am1'], ['wish', 'clean_1']], 3: [[], ['seats']], 4: [['hr_am4'], ['told', 'hr_pm1']], 5: [[], ['lost']], 8: [['duty'], ['told']], 9: [['hr_am3'], ['hr_pm2', 'clean_2']], 10: [['birthday'], []], 11: [[], ['chat', 'clean_3']], 12: [[], ['bigclean', 'close']] },
  september: { 1: [[], ['hr_pm3']], 2: [['hr_am1'], ['drill', 'clean_1']], 3: [['homework'], ['seats']], 4: [['hr_am4'], ['told', 'hr_pm1']], 5: [[], ['festival', 'lh1']], 8: [['election'], ['told']], 9: [['hr_am3'], ['hr_pm2', 'clean_2']], 10: [['duty'], ['lost', 'bigclean']], 11: [['birthday'], ['chat', 'clean_3']], 12: [[], ['lh2']] },
};
const homely = e => /^hr_/.test(e), cleaning = e => /^clean_/.test(e);
async function events(k, list) {
  for (const e of list) { if (homely(e) && !M.S.lessons.homeroom || (cleaning(e) || e === 'bigclean') && !M.S.lessons.cleaning) continue; await (cleaning(e) ? clean(k, e) : EVENT[e](k)); }
}
/** Cleaning the classroom together, as students in Japan do every day. */
async function clean(k, scene) { const who = sceneWho(scene); k.place('class', 'seat', { people: [[who, 'mid', 1]], light: 'evening', dir: 3 }); await k.go(who, 'Cleaning time, 掃除 (souji). Everyone does a bit.'); await k.talk(scene); await k.go('front', 'Wipe the board, and you’re done.'); play('yes'); }
const sceneWho = s => STORY[s].find(x => x.t === 'say').who;

/** Everything at school before the first lesson. */
export async function start(k, d) {
  if (d > 14) return; const day = PLAN[M.S.story.start]?.[d]; if (day) await events(k, day[0]); if (d > 2) await trouble(k, d);
}
/** Everything between the last lesson and the way home. */
export async function end(k, d) { if (d > 14) return; const day = PLAN[M.S.story.start]?.[d]; if (day) await events(k, day[1]); if (M.S.story.flags.stay === d) await stayBehind(k); }

/* ---- the first morning ---- */
export async function firstMorning(k) {
  const host = M.hasHost(M.S) ? 'your host family' : 'your family';
  if (july()) { await k.card([h('p', { className: 'crumb', lang: 'ja' }, '転校生 (A new student)'), h('h2', {}, 'In the staff room'), h('p', {}, 'A row of desks, a row of fans, a row of heads turning round. Everyone else has been here since April. You have a map of the school, new indoor shoes, and eleven days until the holidays.')], [['Off to class', 1, true]]); return; }
  if (sep()) { await EVENT.opening(k); return; }
  k.place('gym', 'door', { people: [['head', 'stage'], ['host', 'host', 1, 'home'], ['a', 'a', 0], ['b', 'b', 0], ['pup', 'pup', 0]], dir: 0 });
  await k.card([h('p', { className: 'crumb', lang: 'ja' }, '入学式 (Entrance ceremony)'), h('h2', {}, 'The first day for everyone'), h('p', {}, `Every first-year starts today, not only you. Parents sit at the side in their best clothes, and ${host} came too.`)], [['Walk in', 1, true]]);
  await k.go('seat', 'Find your seat in the third row.'); await k.talk('ev_ceremony', HEAD);
  k.place('gate', 'door', { people: [['host', 'tree', 3, 'home']], dir: 2 }); await k.go('host', 'There’s a queue for photos at the gate.'); await k.talk('ev_sign'); play('star');
}
export const firstClass = EVENT.selfintro, tour = EVENT.tour, photo = EVENT.photo;

/* ---- bending the rules ---- */
// Everyone breaks a rule sometimes. How often depends on the kind of school, as a tendency and nothing more.
const OFTEN = { public: .75, private: .5, strict: .4 }, MIX = { coed: 1, boys: 1, girls: .6 };
/** Another student being told off by a teacher, for something this school doesn't allow. Never you. */
function othersTold() {
  const c = M.S.school, F = M.S.story.flags; if (M.rnd() > (OFTEN[c.type] || .5) * (MIX[c.mix] || 1) + .15) return null;
  const list = RULES.map(r => r[0]).filter(r => !c.allow[r] && STORY['t_' + r] && !F.scold?.['t_' + r] && !(['skirt', 'band'].includes(r) && sex('pup') === 'm')); return list.length ? 't_' + shuffle(list)[0] : null;
}
/** Only for the rules you switched on in the creator: a talk, then cleaning, then a written apology. It ends there. */
async function trouble(k, d) {
  const S = M.S, st = S.story, risk = M.bending(S).filter(r => S.school.trouble[r]), n = st.offence.n || 0;
  if (S.school.trouble.phone && !S.school.allow.phone && d % 4 === 0 && M.rnd() < .7) {
    k.place('class', 'seat', { people: classy, dir: 3 });
    if (await k.card([h('h2', {}, 'Your phone is buzzing'), h('p', {}, 'It’s in your bag, under the desk. The lesson hasn’t started yet, but phones aren’t allowed here.')], [['Leave it', 0, true], ['Have a quick look', 1]])) risk.push('phone');
  }
  if (!risk.length || (st.offence.day ?? -9) >= d - 1 || M.rnd() < .35) return;
  const step = n % 3, what = RULES.filter(r => risk.includes(r[0])).map(r => r[1].toLowerCase()).join(', ');
  k.place('hall', 'door', { people: [['teacher', 'teacher', 1]], dir: 0 }); await k.go('teacher', 'Your teacher is waiting for you.'); k.toast('About: ' + what); await k.talk(['tr_talk', 'tr_clean', 'tr_note'][step]);
  st.offence.n = n + 1; st.offence.day = d;
  if (step === 1) st.flags.stay = d; if (step === 2) st.flags.apology = 1; M.save();
}
async function stayBehind(k) {
  k.place('class', 'door', { people: [], light: 'evening', dir: 1 }); for (const [at, t] of [[[3, 6], 'Everyone’s gone home. Sweep between the desks.'], [[1, 9], 'Now the windowsills.'], ['front', 'And the board.']]) await k.go(at, t); play('yes'); k.toast('Spotless. That’s the end of it.'); M.S.story.flags.stay = 0;
}
/** The written apology: you build it at your desk that evening. */
export async function apology(k) {
  if (!M.S.story.flags.apology) return; const band = lineFor(STORY.tr_lines[0].lines).b || 1, lines = STORY.tr_lines[0].lines.filter(l => l.b === band); k.place('home', 'desk', { dress: 'home', light: 'evening', dir: 2 });
  const b = board('Your letter of apology', '反省文'); for (const [i, l] of lines.entries()) await keep('letter' + i, () => buildSentence(b, l, 'me', `Sentence ${i + 1} of ${lines.length}. Put the words in order.`)); b.close(); M.S.story.flags.apology = 0; k.toast('Finished. You hand it in tomorrow, and nobody mentions it again.');
}

/* ---- lessons ---- */
const HALF = [[0, 1, 2, 3], [4, 5, 6]], join = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const WHO = { reki: 'hist', kokugo: 'okada' };
/** Lessons with a room of their own: where, where you are, and who's there. The others are in your classroom. */
const ROOM = { katei: ['kitchen', 'stove', [['cook', 'cook'], ['a', 'a']]], shodou: ['c_calligraphy', 'club1', [['okada', 'senpai', 1], ['a', 'club2', 0], ['b', 'club3', 0]]] };
export async function lessons(k, d, half) {
  if (!half) { await start(k, d); await japaneseClass(d); if (d === 1) await tour(k); }
  const st = M.S.story, grid = M.timetable(M.S)[(d - 1) % 7], subs = M.subjects(M.S), auto = []; let cooked = false;
  // The first day of school is all welcomes: ordinary lessons start on Tuesday.
  if (d === 1) { if (half) { await photo(k); await end(k, d); } return; }
  for (const p of HALF[half]) {
    const id = grid?.[p]; if (!id || id === 'hr') continue; const x = subs.find(s => s[0] === id), key = 'L' + d + p; if (st.done[key] || id === 'katei' && cooked) continue; if (id === 'katei') cooked = true;
    if (LESSON[id] && M.plays(M.S, id, (d - 1) % 7, p)) {
      const turn = st.turns[id] || 0; const [room, at, people] = ROOM[id] || ['class', 'seat', [[WHO[id] || 'teacher', 'teacher'], ['a', [5, 8], 0], ['b', [5, 10], 0]]]; k.place(room, at, { people }); ring();
      if (await k.card([h('p', { className: 'crumb', lang: 'ja' }, `${p + 1}時間目 (Period ${p + 1})`), h('h2', {}, x[1]), h('p', { lang: 'ja' }, x[2]), ['katei'].includes(id) ? h('p', { className: 'note' }, `about ${M.minutes(id)} min`) : lengthRow(id)], [['Start the lesson', 1, true], ['Skip this one', 0]])) {
        study(true); const won = await LESSON[id](turn); study(false); await keep('lesson over', async () => { st.stars += won; st.turns[id] = turn + 1; if (id === 'katei') st.flags.cooked = true; });
      } else auto.push(x);
    } else if (p < 6) auto.push(x); else await seventh(k, x, d);
    st.done[key] = 1; M.save();
  }
  if (auto.length) { ring(); await k.card([h('p', { className: 'crumb' }, half ? 'Afternoon lessons' : 'Morning lessons'), h('h2', {}, 'Meanwhile, in class'), h('p', {}, `You also went to ${join([...new Set(auto.map(x => BRIEF[x[0]]))])}.`), h('p', { className: 'note' }, shuffle(['You understood more than you expected.', 'Your notes are half Japanese, half doodles.', 'You put your hand up once. It counts.', 'The person behind you lent you their notes.'])[0])], [['Continue', 1, true]]); }
  if (half) await end(k, d);
}
/** The optional 7th period: a handful of students in a quiet room. */
async function seventh(k, x, d) {
  k.place('class', 'seat', { people: [['teacher', 'teacher'], ['pup', [7, 6], 0]], light: 'evening', dir: 3 }); const F = M.S.story.flags;
  if (!F.seventh) { await k.talk('k_seventh'); F.seventh = d; }
  await k.card([h('p', { className: 'crumb', lang: 'ja' }, '7時間目 (Period 7)'), h('h2', {}, x[1]), h('p', { lang: 'ja' }, x[2]), h('p', {}, 'Only the students who chose it stay. The room is quiet, and the sun is low.')], [['Finish the day', 1, true]]);
}

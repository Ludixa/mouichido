// The first week, step by step, and the engine that runs every day. Progress is saved after every line: see resume.js.
import { PALS as REGULARS } from './regulars.js';
import * as M from './state.js';
import { STORY } from './story.js';
import { RULES } from './content.js';
import { $, h, toast, pause, NAMES, friend, known, shuffle, sex } from './ui.js';
import { place as stage, walkTo, roam as wander, jump, skipWalk, world, trainMove } from './engine.js';
import { talk, bond, standing, warmth } from './talk.js';
import { say, stop } from './audio.js';
import { portrait, world as look } from './people.js';
import { play } from './sound.js';
import { loadPacks } from './art.js';
import { setArea } from './area-maps.js';
import { fitHome, setSeason, setBoard, setGrade } from './maps.js';
import { canLike, partner, free, couple, part, heart, answerTo } from './romance.js';
import * as Couple from './couple.js';
import { LESSON } from './lessons.js';
import { japaneseClass, kokugo } from './class.js';
import { calligraphy } from './calligraphy.js';
import { quiz, daySummary } from './quiz.js';
import { keep, catching, begin, finish, dawn, startAgain } from './resume.js';
import { commute } from './rides.js';
import { journey, bus } from './lines.js';
import * as School from './school.js';
import { byId } from './clubs.js';
import { pickClub } from './club-places.js';
import { notebook, book, muteFace, mute } from './notebook.js';
import { TWO_WEEKS } from './config.js';
import { reopen } from './slots.js';
import { finale } from './finale.js';
import { feedback } from './feedback.js';
LESSON.kokugo = kokugo; LESSON.shodou = calligraphy;
const S = () => M.S, st = () => M.S.story, sep = () => st().start === 'september', july = () => st().start === 'july', late = () => sep() || july();
const DAYS = [['日曜日', 'Sunday'], ['月曜日', 'Monday'], ['火曜日', 'Tuesday'], ['水曜日', 'Wednesday'], ['木曜日', 'Thursday'], ['金曜日', 'Friday'], ['土曜日', 'Saturday'], ['日曜日', 'Sunday']];
const NAME = d => DAYS[d ? (d - 1) % 7 + 1 : 0];
/** The same goals and cards, for a player who starts in July or September (no blossom) or lives in another part of town. */
const seasonal = t => M.placed(late() ? t.replace('under the blossom', 'by the lake').replace('Blossom picnic', 'A picnic').replace('saw the blossom at', 'met your friends in') : t);

/* ---- the kit: everything a scene can do. Each of these remembers how it ended, so a day can be picked up at any point ---- */
/** A card that fills the screen. buttons: [text, value, main]. */
export function card(kids, buttons) { return new Promise(r => { const box = $('card'); box.hidden = false; box.replaceChildren(h('div', { className: 'sheet' }, kids, h('div', { className: 'row end' }, buttons.map(([t, v, go], i) => h('button', { id: 'card' + i, className: go ? 'go' : '', onclick: () => { box.hidden = true; box.replaceChildren(); r(v); } }, t))))); (box.querySelector('.go') || box.querySelector('button'))?.focus({ preventScroll: true }); box.scrollTop = 0; }); }
const title = kids => [kids].flat(4).find(k => k?.tagName === 'H2')?.textContent || '';
const ask = (kids, buttons) => keep('card ' + title(kids), () => card(kids, buttons));
const small = async who => { const line = STORY.small.find(l => l.who === who); if (line) { STORY.now = [line]; await talk('now'); } };
async function go(to, text) { const late = catching(); await keep('go ' + to, () => walkTo(to, seasonal(text), small)); if (late) jump(to); }
/** Free walking. Talking to someone and leaving are both remembered. */
async function roam(exits, onPerson, text) {
  for (;;) {
    const late = catching(), [kind, id] = await keep('roam ' + world.map, () => new Promise(r => { wander(exits, who => { r(['meet', who]); return new Promise(() => { /* walking starts again below */ }); }, text).then(id => r(['go', id])); }));
    if (kind === 'go') return id; if (late) jump(id); await onPerson(id);
  }
}
/** The time of year: blossom in April, green after that. A calendar can take over through kit.weather. */
const climate = d => july() ? { season: 'summer', wear: 'summer' } : sep() ? { season: d > 60 ? 'autumn' : 'green', wear: 'summer' } : { season: d > 12 ? 'green' : 'spring', wear: d > 56 ? 'summer' : 'winter' };
function place(map, at, how = {}) { const w = { ...climate(st().day), ...kit.weather?.(st().day) }; setSeason(w.season); setGrade(w.grade || 1); setBoard(w.month || (july() ? '七月' : sep() ? '九月' : '四月'), w.board || 'はじめまして！'); look.wear = w.wear; stage(map, at, { ...how, rain: how.rain ?? !!w.rain }); }

/* ---- journeys ---- */
/** Your stop on the local line, or 0 if you go another way. */
const stopNo = () => S().commute.way === 'chuo' ? S().commute.stops : 0, local = () => S().commute.way === 'chuo';
/** Where in town you come back to. */
const back = () => { const w = M.way(S()); return w.bus ? [12, 8] : w.legs || stopNo() ? 'station' : 'school'; };
async function toSchool(first) {
  if (!first && await ask([h('h2', {}, 'Time for school'), h('p', {}, M.commuteText(S()).steps.map(x => x[1]).join(', then ') + '.')], [['Travel there', 'go', true], ['Skip the journey', 'skip']]) === 'skip') return;
  const w = M.way(S()); if (w.bus) return bus(kit, first);
  place('town', 'home', { dir: 2, rain: false }); if (!w.legs && !stopNo()) { await go('school', 'School is along the road to the right.'); return; }
  await go('station', 'Walk to Kichijoji station, past the shops.'); if (w.legs) return journey(kit, first);
  place('platform', 'stairs', { people: [['staff', 'staff']], dir: 3 });
  if (first) { await go('staff', 'Ask the station staff which platform you need.'); await talk('station_first'); }
  await go('wait', 'Wait on platform 1, behind the yellow line.'); await commute(kit, stopNo(), first);
}
async function home() {
  let there = null;
  if (EXTRA.explore && await ask([h('h2', {}, 'School’s out'), h('p', {}, 'Go straight home, or have a look around first?')], [['Go home', 0, true], ['Look around', 1]])) there = await EXTRA.explore();
  else if (EXTRA.nap && stopNo()) await EXTRA.nap();
  if (there === 'home') return; place('town', back(), { light: 'evening', dir: 1 }); await go('home', 'Head home.');
}

/* ---- telling someone you like them, and being told ---- */
async function hearts() {
  if (EXTRA.explore) (await import('./regulars.js')).dressPals(true);
  const F = st().flags, d = st().day, who = F.tell, meet = (p, text) => { place('park', 'bridge', { people: [[p, 'b2', 0, 'out']], dress: 'out', light: 'evening', dir: 1 }); return go(p, text); }; F.tell = '';
  if (F.untell) { const p = F.untell; F.untell = ''; if (partner() === p) { await meet(p, `You asked ${NAMES[p]()} to come to the park. Be kind.`); await talk('heart_part_' + p); part(); toast(`You and ${NAMES[p]()} are friends.`); } return; }
  if (!who && await Couple.evening(kit)) return;
  if (who && canLike(who, 0) && free()) {
    await meet(who, `You asked ${NAMES[who]()} to meet you by the lake. Deep breath.`); await talk('heart_ask_' + who); const a = answerTo(who, warmth(who)); await talk(`heart_${a}_${who}`); F.asked = { ...F.asked, [who]: d };
    if (a === 'yes' || a === 'try') { couple(who); st().close[who] = a === 'yes' ? 60 : 20; await ask([h('h2', {}, `You and ${NAMES[who]()} are going out`), h('p', {}, a === 'yes' ? 'They’d liked you all along.' : 'You’re giving it a try. The rest comes with time together.')], [['Walk home smiling', 1, true]]); } return;
  }
  const L = S().life; if (!L.romance || !L.askme || !free() || d < 9 || d === 13 || M.rnd() * 100 > L.crush * .6) return;
  const p = shuffle(['a', 'b', ...PALS]).find(k => met(k) && canLike(k, 0) && !F.told?.[k] && !F.asked?.[k] && heart(k).open && heart(k).crush >= 55); if (!p) return;
  F.told = { ...F.told, [p]: d }; await meet(p, `${NAMES[p]()} is waiting by the lake, looking nervous.`); await talk('heart_told_' + p); await talk('heart_reply_' + p); const yes = talk.last === 0; await talk(`heart_told_${yes ? 'yes' : 'no'}_${p}`);
  if (yes) { couple(p); st().close[p] = 60; toast(`You and ${NAMES[p]()} are going out.`); }
}

/* ---- the family ---- */
const kid = (age, n = 0) => M.kid(S(), age, n), sib = () => S().home.sibling, both = () => S().home.parents === 'both';
const KIDS = () => [['older', kid('older')], ['older2', kid('older', 1)], ['young', kid('younger')], ['young2', kid('younger', 1)]].filter(k => k[1]).map(k => k[0]);
/** Everybody who lives there besides the host, in the order they're met. */
const others = () => [...(both() ? ['other'] : []), ...(sib() ? ['sib'] : []), ...KIDS(), ...M.grands(S())];
const H = (x = []) => [...['host', ...others()].map(k => [k, k]), ...x], without = (...who) => H().filter(p => !who.includes(p[0]));
// One or two short talks an evening, so everyone in the house gets their turn: [first evening, who, the scene, what the goal says].
const TURNS = [[2, 'gma', 'd2_gma', 'has made pickles.'], [3, 'gpa', 'd3_gpa', 'wants to ask you something.'], [4, 'gmb', 'd4_gmb', 'is looking at your blazer.'], [4, 'young', 'd4_young_', 'is hiding something behind their back.'], [5, 'young2', 'd5_young2_', 'has a question. A big one.'], [5, 'older2', 'd5_older2', 'is home from work, with a paper bag.'], [5, 'gpb', 'd5_gpb', 'is out with a very small tree.'],
  [8, 'gma', 'd8_gma', 'has the kettle on.'], [8, 'older', 'd8_older', 'has a head on the table.'], [9, 'gpa', 'd9_gpa', 'is untangling a fishing line.'], [10, 'gmb', 'd10_gmb', 'has tea ready.'], [11, 'gpb', 'd11_gpb', 'is holding a phone at arm’s length.']];
async function family(light) {
  const d = st().day, F = st().flags, here = others(); F.fam ||= {}; if (d < 2 || d % 7 === 6 || d % 7 === 0 || d > 14) return;
  const due = TURNS.filter(t => t[0] <= d && t[0] > d - 7 && here.includes(t[1]) && !F.fam[t[2]]).slice(0, 2); if (!due.length) return;
  place('home', 'in', { people: H(), light: light === 'night' ? 'night' : 'evening', dress: 'home' });
  for (const [, who, scene, text] of due) { await go(who, `${known(who, true)} ${text}`); await talk(scene.endsWith('_') ? scene + sex('me') : scene); F.fam[scene] = d; }
}
/** An adult says their name and asks what you'd like to call them. Both answers are right, and it can be changed in the notebook. */
async function introduce(who) {
  const id = M.adult(who), own = who === 'host' || who === 'other', how = who === 'other' ? { as: { host: 'other' } } : {}, scene = 'd0_call_' + id;
  await talk(scene, how); const v = talk.last === 1 ? 'west' : 'ja'; S().home.call[id] = v; await talk(`${scene}_${v}`, own ? how : {}); M.save();
}

/* ---- the end of a day ---- */
async function bed(light = 'night') {
  await family(light); await School.apology(kit); await hearts();
  place('home', 'desk', { dress: 'sleep', light, dir: 2 }); const r = await keep('quiz', () => quiz($('card')));
  await ask([h('h2', { lang: 'ja' }, 'おやすみなさい'), h('p', {}, 'Good night. Your day is saved.'), daySummary(r)], [['Sleep', 1, true]]); await keep('night', async () => { st().nights++; });
}

/* ---- the days ---- */
const classy = [['teacher', 'teacher'], ['a', 'a', 0], ['b', 'b', 0]];
const wake = async () => { place('home', 'bed', { people: [['host', 'host', 2, 'home']] }); await go('door', 'Set off for school.'); };
const morning = scene => async () => { place('home', 'bed', { people: [['host', 'host', 2, 'home']], dir: 2 }); await go('host', 'Say good morning.'); await talk(scene); await go('door', 'Put on your shoes and set off.'); };
const evening = scene => async () => { await home(); place('home', 'door', { people: H(), light: 'evening' }); await go('host', 'Tell your host you’re back.'); await talk(scene); };
async function arrive(friendAt = 'friend') { place('gate', 'gate', {}); await go('door', 'Go into school.'); const busy = S().school.size === 'small' ? [] : [['pup', [14, 7], 1]]; place('hall', 'door', { people: [['b', friendAt], ...busy], dir: 0 }); }
const changeShoes = async () => { await go('lockers', 'Change into your indoor shoes at the lockers.'); play('shoes'); toast('Indoor shoes on.'); };
const intoClass = async () => { await arrive(); await changeShoes(); await go('class', 'Off to class.'); };
const lessons = (d, half) => School.lessons(kit, d, half);
const PALS = Object.keys(REGULARS);
/** Everyone the player knows, or will. */
const circle = () => ['a', 'b', 'host', ...others()];
/** Schoolmates and friends from other schools appear once you've talked to them. */
const met = k => k === 'a' || k === 'b' ? st().day > 1 || (st().day === 1 && st().step > 5) : !PALS.includes(k) || Object.keys(st().marks).some(m => m.startsWith('x_' + k));
async function summary(text) {
  const w = Object.keys(st().words).length, last = !LATER && st().day >= DAY.length - 1;
  if (last && TWO_WEEKS) {
    const v = await finale({ ask, people: [...circle(), ...PALS.filter(met)], standing: k => [bond(k), standing(bond(k))], club: st().club, canExplore: !!EXTRA.explore });
    if (v === 'explore') { place('town', 'home', { dress: 'out', dir: 3 }); await EXTRA.explore(); st().step--; return; }   // run() adds the step again, so the end page comes back, with what happened out there kept
    startAgain(); if (v === 'edit') leave(); return;
  }
  const v = await ask([h('p', { className: 'crumb', lang: 'ja' }, '一週間 (One week)'), h('h2', {}, text), h('div', { className: 'pals' }, [...circle(), ...PALS.filter(met)].map(k => h('div', {}, portrait(k), h('b', {}, NAMES[k]()), h('span', {}, standing(bond(k)))))), h('p', {}, `You earned ${st().stars} lesson star${st().stars === 1 ? '' : 's'} and collected ${w} word${w === 1 ? '' : 's'}.${st().club ? ` ${st().club} club is looking forward to seeing you.` : ''}`), last && h('p', { className: 'note' }, 'That’s the end of the story so far. More is on its way.')], last ? [['Play again from the start', 'again', true], ['Change my character', 'edit']] : [['On to next week', 'on', true]]);
  if (v === 'on') return; startAgain(); if (v === 'edit') leave();
}
const firstPick = async () => { const id = await pickClub(ask, 'Which club do you like the look of?', 'You visit them properly next week. You can change your mind.', [], [['Not sure yet', 'unsure']]); st().club = id === 'unsure' ? '' : byId(id).name; };
const DAY = [
  [async () => {
    place('town', 'start', { light: 'evening', dress: 'out', dir: 1 });
    await ask([h('p', { className: 'crumb', lang: 'ja' }, july() ? '七月、日曜日 (A Sunday in July)' : sep() ? '八月の終わり、日曜日 (A Sunday at the end of August)' : '四月、日曜日 (A Sunday in April)'), h('h2', {}, M.placed('You’ve arrived in Kichijoji')), h('p', {}, `One suitcase, one long flight, one address on a piece of paper. ${july() ? 'Two weeks of school from tomorrow, and then a whole summer.' : sep() ? 'The second term starts tomorrow.' : 'School starts tomorrow, for you and for every other first-year.'}`)], [['Step outside', 1, true]]);
    await go('home', M.hasHost(S()) ? 'Your host family’s house is along the road to the left.' : 'Your new house is along the road to the left.'); },
    async () => {
      place('home', 'door', { people: without('other', ...M.grands(S())), light: 'evening', dress: 'out' }); await go('in', 'Step into the hall.'); await go('host', 'Say hello.'); await talk('d0_door');
      if (sib()) { await go('sib', `Meet ${NAMES.sib()}.`); await talk('d0_sib'); }
      for (const k of KIDS()) { await go(k, { older: 'Somebody older is leaning in the doorway.', older2: 'And one more, still in work clothes.', young: 'Somebody small is staring at you.', young2: 'Somebody even smaller is behind the sofa.' }[k]); await talk(/^young/.test(k) ? `d0_${k}_${sex('me')}` : 'd0_' + k); } },
    async () => {
      const G = M.grands(S()), at = p => p[0] === 'other' ? ['other', 'door', 0] : p; place('home', 'in', { people: without('other'), light: 'evening', dress: 'home' });
      if (M.hasHost(S())) { await go('host', 'Have a proper chat with your host.'); await introduce('host'); for (const g of G) { await go(g, 'Someone’s waving you over to sit down.'); await introduce(g); } }
      if (both()) { place('home', 'in', { people: H().map(at), light: 'evening', dress: 'home' }); await go('other', 'Somebody’s at the door.'); await talk('d0_other'); if (M.hasHost(S())) { await introduce('other'); await talk('job_' + S().home.jobs[sex('other')]); } } },
    async () => { place('home', 'in', { people: H(), light: 'evening', dress: 'home' }); await go('host', 'Dinner’s ready.'); await talk('d0_dinner'); if (S().home.room === 'share' && sib()) { place('home', 'in', { people: [['sib', 'bed2', 1, 'home']], light: 'night', dress: 'home' }); await go('sib', `${NAMES.sib()} is waiting in your room.`); await talk('d0_share'); } else await go('desk', 'Go to your room.'); }, () => bed()],
  [morning('d1_morning'), () => toSchool(true), async () => { place('gate', 'gate'); await go('door', 'Go into school.'); place('hall', 'door', { people: [['b', 'friend']] }); await go('b', 'Someone’s waving at you.'); await talk('d1_shoes'); await changeShoes(); await go('class', july() ? 'Everyone knows where they’re going, except you. Follow the noise.' : sep() ? 'Everyone’s heading for the gym first. Follow them.' : 'First, the gym. Everyone’s going the same way.'); },
    async () => { await School.firstMorning(kit); place('class', 'door', { people: classy, dir: 1 }); await go('teacher', 'This is your classroom, 1-1. Go to the front of the class.'); await talk('d1_intro'); if (!['black', 'dark_gray'].includes(S().look.hairColor)) await talk('d1_hair'); await go('seat', 'Take your seat by the window, at the back.'); if (!late()) await School.firstClass(kit); },
    () => lessons(1, 0), async () => { place('class', 'seat', { people: [['a', [5, 8], 1], ['b', 'b', 1]], dir: 3 }); await go('a', 'It’s lunchtime.'); await talk('d1_lunch'); }, () => lessons(1, 1), evening('d1_home'), () => bed()],
  [morning('d2_morning'), () => toSchool(), async () => {
    await arrive(); const bent = M.bending(S()).filter(k => !st().flags['r_' + k]);
    if (bent.length) { place('hall', 'door', { people: [['teacher', 'teacher'], ['b', 'friend']], dir: 0 }); await changeShoes(); await go('teacher', 'Your teacher wants a word.'); toast('About: ' + RULES.filter(r => bent.includes(r[0])).map(r => r[1].toLowerCase()).join(', ')); await talk('d2_rules'); bent.forEach(k => st().flags['r_' + k] = 1); const risk = bent.some(k => S().school.trouble[k]); await ask([h('h2', {}, risk ? 'A first reminder' : 'And that’s that'), h('p', {}, risk ? 'You chose rules you can get into trouble for, so your teacher may bring it up again. You can change your look, or that setting, whenever you like.' : 'Your teacher nods and never brings it up again. You can keep your look, or change it from the notebook.')], [['Continue', 1, true]]); } else await changeShoes();
    await go('class', 'Off to class.'); },
    () => lessons(2, 0), () => lessons(2, 1), async () => { place('gate', 'door', { people: [['b', [12, 8], 2]], rain: true, light: 'evening', dir: 2 }); await go('b', `${friend('b')} is stuck in the rain.`); await talk('d2_rain'); },
    async () => { place('town', back(), { rain: true, light: 'evening', dir: 1 }); await go('konbini', 'Milk and eggs! Stop at the shop with the green sign.'); place('konbini', 'door', { people: [['clerk', 'clerk']] }); await go('milk', 'Find the milk: 牛乳 (gyuunyuu).'); await go('eggs', 'Now the eggs: 卵 (tamago).'); await go('counter', 'Take them to the till.'); play('till'); await talk('d2_konbini'); place('town', 'konbini', { rain: true, light: 'evening', dir: 1 }); await go('home', 'Take the shopping home.'); },
    async () => { place('home', 'door', { people: H(), light: 'evening' }); await go('host', 'Hand over the shopping.'); await talk('d2_home'); const job = S().home.jobs[sex('host')]; if (M.hasHost(S()) && job) await talk('job_' + job, { as: { other: 'host' } }); if (sib() && kid('younger')) { await go('young', 'The little one wants something.'); await talk('d2_young_' + sex('sib')); } }, () => bed()],
  [wake, () => toSchool(), async () => { await intoClass(); place('class', 'door', { people: classy, dir: 1 }); await go('b', `${friend('b')} is searching for something.`); await talk('d3_eraser'); },
    () => lessons(3, 0), () => lessons(3, 1), async () => { place('class', 'seat', { people: [['a', [5, 8], 1]], dir: 3 }); await go('a', 'Lessons are over.'); await talk('d3_clubs'); await firstPick(); },
    async () => { place('town', 'shops', { people: [['stranger', 'old', 1]], light: 'day', dir: 3 }); await go('stranger', 'Your friends are at Inokashira Park. Ask someone the way.'); await talk('d3_lost'); await go('park', 'Straight on, right at the vending machines, then into the park.'); },
    async () => { place('park', 'gate', { people: [['a', 'a', 1], ['b', 'b', 3]], dir: 3 }); await go('a', 'Find your friends under the blossom.'); await talk('d3_park'); }, async () => { place('home', 'door', { people: H(), light: 'night' }); await go('host', 'You’re late. Say something.'); await talk('d3_home'); if (sib() && kid('older')) { await go('sib', `${NAMES.sib()} is staring into the fridge.`); await talk('d3_older_' + sex('older')); } }, () => bed()],
  [wake, () => toSchool(), intoClass, () => lessons(4, 0), async () => { if (st().flags.cooked) { place('class', 'seat', { people: [['a', [5, 8], 1]], dir: 3 }); await go('a', `Show ${friend('a')} what you cooked.`); await talk('d4_share'); } }, () => lessons(4, 1),
    async () => { place('class', 'seat', { people: [['a', [7, 6], 1], ['b', [6, 6], 3]], dir: 3 }); await go('b', 'Something’s wrong between your friends.'); await talk('d4_quarrel'); }, evening('d4_home'), async () => { if (both()) { await go('other', `${known('other', true)} has cut some ${sep() ? 'pears' : july() ? 'watermelon' : 'melon'}.`); await talk('d4_other'); } }, () => bed()],
  [wake, () => toSchool(), async () => { await arrive(); await changeShoes(); await go('b', `${friend('b')} looks sheepish.`); await talk('d5_found'); await go('class', 'Off to class.'); }, () => lessons(5, 0), async () => { place('class', 'door', { people: [['a', [5, 8], 0], ['b', [6, 8], 1]], dir: 1 }); await go('b', `Stand with ${friend('b')}.`); await talk('d5_makeup'); }, () => lessons(5, 1),
    async () => { if (S().life.romance && S().life.askme && S().life.crush >= 45) { place('hall', 'class', { people: [['b', [8, 5], 1]], dir: 1, light: 'evening' }); await go('b', 'There’s something in your shoe locker.'); await talk('d5_letter'); } }, evening('d5_weekend'),
    async () => { st().plan = await ask([h('p', { className: 'crumb', lang: 'ja' }, '週末 (The weekend)'), h('h2', {}, 'What are you doing tomorrow?')], [[seasonal('Blossom picnic with friends'), 'friends', true], [`Cook with your ${M.hasHost(S()) ? 'host ' : ''}family`, 'family'], ...(sib() ? [[`Go into town with ${NAMES.sib()}`, 'sib']] : []), ...(EXTRA.explore ? [['Explore Tokyo on your own', 'explore']] : [])]); if (st().plan !== 'friends') toast(`${friend('a')} moves the picnic to next week, so everyone can come.`); }, () => bed()],
  [async () => { const p = st().plan || 'friends'; if (p === 'friends') { place('park', 'gate', { people: [['a', 'a', 1, 'out'], ['b', 'b', 3, 'out']], dress: 'out', dir: 3 }); await go('a', 'Join the picnic.'); await talk('d6_picnic'); } else if (p === 'family') { place('home', 'desk', { people: [['host', 'kitchen', 2, 'home'], ...without('host').map(k => [...k, 0, 'home'])], dress: 'home', dir: 2 }); await go('host', 'Everyone’s in the kitchen.'); await talk('d6_family'); } else if (p === 'explore') { place('town', 'home', { dress: 'out', dir: 3 }); if (EXTRA.explore) await EXTRA.explore(); } else { place('town', 'home', { people: [['sib', 'shop2', 1, 'out']], dress: 'out', dir: 3 }); await go('sib', `Catch up with ${NAMES.sib()} by the shops.`); await talk('d6_sib'); } },
    async () => { if ((st().plan || 'friends') === 'friends' && canLike('b')) { place('park', 'bridge', { people: [['b', 'b2', 0, 'out']], dress: 'out', light: 'evening', dir: 1 }); await go('b', `${friend('b')} is walking the same way.`); await talk('d6_walk'); } }, () => bed()],
  [async () => { place('home', 'bed', { people: H().map(p => [...p.slice(0, 2), 2, 'home']), dress: 'home', dir: 2 }); await go('host', 'Good morning. It’s Sunday.'); await talk('d7_morning'); },
    () => summary('Your first week in Japan')]];
const RECAP = ['You arrived, met everyone and ate far too much curry.', 'You met your class, and two new friends.', 'It rained. You shared an umbrella and bought the milk.', 'You chose a club and saw the blossom at Inokashira Park.', 'Your friends had a quarrel over some lost photos.', 'The photos turned up, and your friends made up.', 'You had a slow, happy Saturday.', 'You rested.'];
const NOTE = ['', 'Your first day of school.', 'The sky looks grey.', 'Club visits today.', 'Is it time for cooking class?', 'Nearly the weekend.', 'No school today.', 'A day off.'];
/** Handed to every other file of the story. weather(day), if a calendar sets it, may return { season, wear, rain, month, board }. */
const kit = { place, go, walkTo, roam, trainMove, talk, card: ask, play, stop, lessons, bed, home, morning, evening, wake, toSchool, arrive, changeShoes, intoClass, summary, toast, pause, say, keep, NAMES, friend, known, sib, kid, others, H, sex, bond, standing, warmth, portrait, st, S, world, h, M, stopNo, local, seasonal, met, circle, weather: null };
/** Later weeks and extra places live in their own files, and simply aren't there until they're ready. */
export const EXTRA = { explore: null, nap: null, talents: null };
async function extras() {
  const has = await fetch('data/extras.json').then(r => r.json()).catch(() => []);
  for (const f of has.filter(f => f !== 'reply/index')) try { const m = await import(`./${f}.js`); if (m.chooseTalents) EXTRA.talents = () => m.chooseTalents({ h, card }); if (m.nap) EXTRA.nap = () => m.nap(kit); if (m.explore) EXTRA.explore = () => m.explore(kit, world.map); if (m.later) LATER = m.later(kit); else if (m.default) { const from = DAY.length; DAY.push(...m.default(kit)); (m.RECAP || []).forEach((t, i) => RECAP[from + i] = t); } } catch (e) { console.error(f, e); }
}
/** The days after the last hand-written week: a function from js/year.js, day number -> steps. */
let LATER = null, running = false, stopAt = 0;
/** Plays the days. A day is a list of steps, and may also say: off (no school, whatever the weekday), special (always played), note (the line on its first card), date (shown beside the weekday). */
async function run() {
  if (running) return; running = true; const me = ++stopAt; let stuck = '';
  while (me === stopAt) {
    const s = st(), d = s.day, steps = DAY[d] || LATER?.(d); if (!steps && !LATER && d > 14) { await card([h('h2', {}, 'This day didn’t load'), h('p', {}, 'Your story is safe. Open the game again to carry on.')], [['Try again', 1, true]]); reopen('story'); return; } if (!steps) { startAgain(); continue; }
    const wk = d % 7 > 0 && d % 7 < 6 && !steps.off, skip = !s.step && d > 0 && !steps.special && (LATER || d !== DAY.length - 1) && !S().lessons.days[(d - 1) % 7];
    $('dayname').textContent = `${steps.date ? steps.date + ', ' : ''}${NAME(d)[0]} (${NAME(d)[1]})`; if (!s.step && s.morning !== d) { dawn(); s.morning = d; }
    try {
      begin();
      if (!s.step && d) {
        place(...steps.wake || ['home', 'bed'], { dress: 'sleep' }); const crumb = h('p', { className: 'crumb', lang: 'ja' }, steps.date ? `${steps.date}、${NAME(d)[0]}` : NAME(d)[0]);
        if (skip) { await ask([crumb, h('h2', {}, NAME(d)[1] + ' flew by'), h('p', {}, seasonal(steps.recap || RECAP[d] || '')), wk && h('p', { className: 'note' }, 'Only Japanese class kept you.')], [[wk ? 'Go to Japanese class' : 'Next day', 1, true]]); if (wk) await japaneseClass(d); if (me !== stopAt) return; finish(); s.day++; s.done = {}; M.save(); continue; }
        await ask([crumb, h('h2', {}, NAME(d)[1]), h('p', { className: 'note' }, steps.note && M.placed(steps.note) || NOTE[d] || (wk ? 'Another school day.' : 'No school today.'))], [['Get up', 1, true]]);
      }
      await steps[s.step]?.();
    } catch (e) {
      // A step that breaks is tried once more from its start, then passed over, so the story can never get stuck.
      console.error(`day ${d}, step ${s.step}`, e); if (me !== stopAt) return; for (const id of ['card', 'talk']) $(id).hidden = true; $('goal').hidden = true; finish(); if (stuck !== d + '.' + s.step) { stuck = d + '.' + s.step; continue; } toast('That scene wouldn’t open, so the day carries on.');
    }
    if (me !== stopAt) return; if (st() !== s) continue; finish(); s.step++; if (s.step >= steps.length) { s.day++; s.step = 0; s.done = {}; } M.save();
  }
}
function leave() { stop(); stopAt++; running = false; M.S.story.on = false; M.save(); reopen('edit'); }
/** Back to the title screen. The story is saved after every line, so it carries on from the same place. */
function menu() { stop(); stopAt++; running = false; M.save(); reopen(); }
export async function start() {
  $('app').hidden = true; $('game').hidden = false; M.S.story.on = true; M.save(); setArea(M.S.home.area); fitHome(M.houseSize(M.S), M.S.home.room === 'share', M.hasHost(M.S) ? M.nameOf('F')[1] : ''); await loadPacks(); await (EXTRA.done ||= extras()); try { await document.fonts.load('16px DotGothic16', '吉祥寺'); } catch (e) { /* offline: the system font does */ }
  book({ circle, met, PALS, leave, menu, extra: EXTRA }); $('note').onclick = () => $('book').hidden ? (play('page'), notebook()) : $('book').hidden = true; $('skip').onclick = skipWalk; $('mute').onclick = () => mute(S().sound.on); muteFace(); if (TWO_WEEKS) { $('tell').hidden = false; $('tell').onclick = feedback; } run();
}

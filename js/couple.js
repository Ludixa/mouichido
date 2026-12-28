// What changes once the player is going out with someone. The scenes are cp_... in content/couple.txt; who may be a couple at all is decided in js/romance.js, and nowhere else.
// Ordinary days: js/year.js asks walkThere(), lunchFor(), friendsSay(), afterSchool() and ownDay(). Every evening js/week.js asks evening(). Special days: js/special.js asks forTwo() and lastEvening().
// Everything is kept in the record duo() gives (story.flags.duo), by day number, so it works in any school year.
import * as M from './state.js';
import * as C from './calendar.js';
import { STORY } from './story.js';
import { MAPS, blocked } from './maps.js';
import { NAMES } from './ui.js';
import { PALS } from './regulars.js';
import { partner, duo, together, spent, part, mayEnd } from './romance.js';

const RESTED = 42, st = () => M.S.story, N = () => NAMES[partner()](), crumb = (kit, t) => kit.h('p', { className: 'crumb', lang: 'ja' }, t);
/** Whether this student goes to the player's own school. */
export const near = who => who === 'a' || who === 'b' || !!PALS[who]?.mine;

/* ---- each of them: their birthday, a place that's theirs, and what the two of you do there ---- */
const WHO = {
  a: ['04-24', 'games', 'The claw machine has beaten you both eleven times. On the twelfth go, a small plush radish drops. You share custody: one week each.'],
  b: ['', 'library', 'You read back to back, without a word, until the librarian switches off the lamps. It’s the best conversation you’ve had all week.'],
  rio: ['11-19', 'books', 'You each choose a book for the other, and aren’t allowed to say why. Yours has a ticket in it, marking a page with one line underlined.'],
  nana: ['06-14', 'clothes', 'You’re made to try on nine hats. The tenth, says Nana, is you. You wear it all the way home, and people really do look.'],
  shun: ['10-05', 'ramen', 'Shun shows you how to eat ramen “properly”, which is loudly. You’re given an extra slice of pork for your technique.'],
  tsubasa: ['12-05', 'park', 'Tsubasa waits forty minutes for the right light on the water. When you see the photo, it’s of you, looking at the water.'],
  kanon: ['07-15', 'cafe', 'Kanon interviews you into a teaspoon. “And how does it feel?” You answer in Japanese, live, to an audience of one.'],
  tsumugi: ['05-22', 'garden', 'Tsumugi knows every plant by name, and has named the ones that didn’t have any. One of them is now called after you. It’s a very small fern.'],
  daichi: ['11-11', 'cafe', 'Daichi tastes the cake with his eyes closed, writes four words in a notebook, and says his would need less sugar. Next day there’s a box on your desk.'],
  hibiki: ['06-20', 'koenji', 'Hibiki taps a rhythm on everything: railings, a bench, your umbrella. By the last street you’re doing the second part.'],
  sena: ['08-28', 'shibuya', 'You’re the lead in Sena’s new film. It’s a minute long. You cross the road, stop, and turn round. She says the way you turned round was the whole film.'],
  minato: ['09-29', 'akihabara', 'Minato’s robot can now carry a biscuit across a table to you. It takes four minutes and falls over twice. It’s the best biscuit you’ve ever been brought.'],
  mizuki: ['05-18', 'park', 'One lap round the lake, the loser buys the drinks. Mizuki wins by a mile, then buys them anyway, because you ran the whole way.'],
  chinatsu: ['06-29', 'cafe', 'Chinatsu has a list of things to do together. There are forty, with small boxes. You tick “sit in a café and make a list”.'],
  koharu: ['11-26', 'park', 'Koharu finds the one warm bench in the park and is asleep on your shoulder within a minute. You sit very still for an hour, and wouldn’t move for anything.'],
  akane: ['09-13', 'park', 'Akane tries out a whole comedy routine on you and a pigeon. The pigeon leaves halfway. You laugh so much you have to lie down on the grass.'],
  kasumi: ['08-13', 'library', 'Kasumi reads you a ghost story in a whisper. A book falls off a shelf somewhere. She holds your sleeve until you’re both outside in the light.'],
  natsume: ['12-20', 'shrine', 'Natsume teaches you to bow: how deep, how long, and how to mean it. Then she forgets herself and laughs out loud, for the first time you’ve ever heard.'],
  honoka: ['07-03', 'cafe', 'Honoka lays out the cards and says you’ll meet someone wonderful, in the past. “They work, you see,” she says. “They’re only a bit late.”'],
  tomoe: ['10-17', 'lane', 'The two of you mend a neighbour’s bicycle bell. It takes Tomoe four screws and you one very long search in the grass. Ring! She lets you do the first one.'],
  yuzuki: ['01-29', 'park', 'Yuzuki hums something new, stops, and hums it again. “It hasn’t got a name yet,” she says. She’s looking at you, so perhaps it has.'],
  marina: ['09-04', 'cafe', 'One hour in English, one in Japanese, says Marina. The bell on her phone rings to change over. Neither of you hears it.'],
  kosuke: ['06-08', 'town', 'Kosuke has lost his wallet, his gloves and a shoe bag. You find all three, and a fourth thing he hadn’t noticed was gone. It’s oddly like a treasure hunt.'],
  tetsuya: ['10-14', 'platform', 'Tetsuya knows which carriage stops by which stairs, at every station. You stand at the end of the platform and wave at a driver. The driver waves back.'],
  seiji: ['11-03', 'town', 'It takes an hour to walk down the street, because Seiji stops to greet everybody. He introduces you every single time, a little more proudly.'],
  ryuji: ['02-22', 'lane', 'Eleven cats come out when Ryuji whistles. He tells you their names in the voice he doesn’t use at school. One of them climbs into your lap, and that settles it.'],
  subaru: ['12-14', 'park', 'It’s dark enough for six stars. Subaru tells you about each of them, and how long its light took to get here. You worked it out: longer than this evening, but not better.'],
  kenji: ['07-19', 'park', 'Kenji can only pass the ball while his ankle heals, so you pass it, a hundred and twelve times without dropping it. He counts under his breath in case it ends.'],
  toma: ['02-08', 'cafe', 'Toma finds a coin behind your ear, a card in your bag and your own ticket in his sleeve. The flower at the end isn’t a trick. He’d simply bought it.'],
  eita: ['10-23', 'ueno', 'Did you know? asks Eita, forty times in one afternoon. You didn’t, mostly. Then you tell him a word from home that he’s never heard, and he writes it down like treasure.'],
  asahi: ['06-03', 'clothes', 'Asahi looks at how things are sewn, not at the prices. That evening he mends the button on your coat, in a thread that’s nearly the same colour, so you’ll know.'],
  umito: ['07-27', 'park', 'It isn’t the sea, says Umito, but it’s water. He teaches you how to float a leaf so it goes straight, and one word from the islands: ちむどんどん, a heart that’s beating fast.'],
};
export const PRESENTS = { umbrella: 'An umbrella', cup: 'A cup with a frog on it', pen: 'A good pen' };
/** 'MM-DD'. Your friend from the shoe lockers has theirs in the second week, whenever you join. */
export const birthdayOf = who => who === 'b' ? C.dateOf(C.start() === 'july' ? 10 : 11).key : WHO[who][0];
const textDay = key => C.dateText(C.dayOf(key))[1];

/* ---- playing scenes ---- */
const real = name => STORY[name] ? name : `${name}_${partner()}`;
const tell = async (kit, name) => { const r = duo(); await kit.talk(real(name)); r.seen[name] = st().day; };
/** A free tile a few steps from where the player comes in. */
export function beside(map) {
  const s = MAPS[map].spots, me = ['start', 'door', 'gate', 'town', 'home', 'wait', 'stairs'].find(k => s[k]), [i, j] = s[me], ok = ([a, b]) => a > 0 && b > 0 && a < MAPS[map].w - 1 && b < MAPS[map].h - 1 && !blocked(map, a, b);
  const at = [[3, 0], [-3, 0], [2, -1], [-2, -1], [2, -3], [-2, -3], [0, -3], [2, 0], [-2, 0], [1, -2], [-1, -2], [0, -2], [1, 0], [-1, 0], [0, -1], [0, 1]].map(([x, y]) => [i + x, j + y]).find(ok); return [me, at || [i, j - 1]];
}
/** Meet your partner somewhere, and talk. */
async function meet(kit, map, text, scene, opts = {}) {
  const [me, at] = opts.me ? [opts.me, opts.at] : beside(map), p = partner(); kit.place(map, me, { people: [[p, at, 0]], rain: C.climate(st().day).rain, ...opts }); await kit.go(p, text.replace('{P}', N())); if (scene) await tell(kit, scene);
}
const lake = (kit, text, scene, opts) => meet(kit, 'park', text, scene, { me: 'bridge', at: 'b2', dress: 'out', light: 'evening', dir: 1, rain: false, ...opts });
const phone = async (kit, text, scene) => { kit.place('home', 'desk', { dress: 'home', light: 'night', dir: 2 }); await kit.go('bed', text.replace('{P}', N())); await tell(kit, scene); };
const say = (kit, ja, title, text, button) => kit.card([crumb(kit, ja), kit.h('h2', {}, title), kit.h('p', {}, M.placed(text))], [[button, 1, true]]);
/** One scene of a list: a new one if there is one, or the one heard longest ago once it has rested. '' if they're all too fresh. */
function pick(list, d) {
  const seen = duo().seen, c = C.climate(d), ok = list.filter(([, o = {}]) => !o.if || o.if(c, d)).map(([n]) => n), fresh = ok.filter(n => seen[n] === undefined);
  return fresh.length ? fresh[Math.floor(M.rnd() * fresh.length)] : ok.filter(n => d - seen[n] >= RESTED).sort((a, b) => seen[a] - seen[b])[0] || '';
}

/* ---- ordinary days ---- */
const MORNING = [['cp_morning_corner'], ['cp_morning_hair'], ['cp_morning_sleep', { if: () => Object.keys(duo().seen).some(n => n.startsWith('cp_call')) }]];
const LUNCH = [['cp_lunch_bento'], ['cp_lunch_roof', { if: c => !c.rain && !c.cold }]];
const dry = c => !c.rain, AFTER = [
  ['cp_after_rain', { if: c => c.rain, map: 'town' }], ['cp_after_long', { if: dry, map: 'lane' }], ['cp_after_bun', { map: 'town' }], ['cp_after_word', { map: 'town' }], ['cp_after_song', { if: dry, map: 'park' }], ['cp_after_test', { map: 'cafe' }]];
const CALLS = [['cp_call_day'], ['cp_call_moon', { if: dry }], ['cp_call_tired']];
/** Some mornings somebody's waiting at the corner. */
export async function walkThere(kit, d) {
  if (together(d) < 2 || M.rnd() > .3) return; const n = pick(MORNING, d); if (n) await meet(kit, 'town', '{P} is waiting at the corner.', n, { me: 'home', at: [8, 7], dir: 3 });
}
/** Lunch for two, if they go to your school: [value, label], or null. */
export const lunchChoice = () => { const p = partner(); return p && near(p) && together() > 0 ? ['duo', p === 'a' || p === 'b' ? `Just you and ${N()}` : `${N()}, just the two of you`] : null; };
export async function lunchFor(kit, d) {
  const n = pick(LUNCH, d), up = n === 'cp_lunch_roof' || !C.climate(d).rain && !C.climate(d).cold, map = up ? 'roof' : 'class', at = up ? { me: 'door', at: 'a', dir: 3 } : { me: 'seat', at: [5, 8], dir: 3 };
  await meet(kit, map, up ? '{P} has kept you a place in the sun.' : '{P} has turned a chair round for you.', n, at); if (n) return; spent();
  await say(kit, '昼休み (Lunch break)', 'Lunch for two', ['You swap half of everything, as usual, and end up with exactly what you’d have had anyway.', 'You talk so much that the bell rings with both lunches still full. You eat the rest in four minutes, crying with laughter.', 'They teach you the word for the crispy bit at the edge of an egg. There isn’t one. You make one up.'][d % 3], 'Back to class');
}
/** Your friends find out sooner or later: after three days if you're telling people, after a month if it's a secret. True if there was something to say. */
export async function friendsSay(kit, d) {
  const r = duo(), p = partner(); if (!r || r.told === 2 || together(d) < { all: 3, ask: 9, quiet: 30 }[r.open] || r.told === 1 && d - r.toldOn < 2) return false;
  const who = p === 'a' ? 'b' : p === 'b' ? 'a' : r.told ? 'b' : 'a'; kit.place('class', 'seat', { people: [['a', [5, 8], 1], ['b', [5, 10], 1]], dir: 3 }); await kit.go(who, `${kit.friend(who)} is looking at you, and smiling.`); await tell(kit, 'cp_friends_' + who); r.toldOn = d; r.told = p === 'a' || p === 'b' || who === 'b' ? 2 : 1; return true;
}
const world = async (kit, light) => {   // their own place, and what you do there
  const [, map, text] = WHO[partner()], p = partner(); await meet(kit, map, '{P} is there already, and waves.', '', { light, dress: light === 'evening' ? 'uniform' : 'out' }); const again = `x_${p}_again`, r = duo(), d = st().day;
  if (STORY[again] && !(d - r.again < 14)) { await kit.talk(again); r.again = d; } spent(); await say(kit, '二人で (The two of you)', 'An afternoon for two', text, 'Walk home together');
};
/** After school with your partner. */
export async function afterSchool(kit, d) {
  if (duo().seen.cp_first === undefined) return first(kit);
  const n = pick(AFTER, d); if (!n) return world(kit, 'evening'); const { map } = AFTER.find(x => x[0] === n)[1];
  await meet(kit, map, near(partner()) ? '{P} is walking a little ahead, very slowly.' : '{P} has come over from the other school.', n, { light: 'evening', dress: 'uniform', dir: 1, ...(map === 'town' && { me: 'shop2', at: [18, 8], dir: 3 }), ...(map === 'cafe' && { rain: false }) });
}
/** The first real talk as a couple, and whether to tell anyone. */
async function first(kit) { await lake(kit, '{P} is on the bridge, pretending to look at the ducks.', 'cp_first', { dress: 'uniform' }); duo().open = ['all', 'quiet', 'ask'][kit.talk.last] || 'ask'; }
/** A day off together, once the written dates have all been had lately. */
export const ownDay = kit => world(kit, 'day');
/** Bringing them home for dinner, once your family has asked. */
export const canInvite = d => { const s = duo()?.seen; return !!s && s.cp_home_ask !== undefined && (s.cp_dinner === undefined || d - s.cp_dinner >= RESTED); };
export async function dinner(kit) {
  const p = partner(); if (duo().seen.cp_dinner !== undefined) {   // the nerves are only for the first time
    duo().seen.cp_dinner = st().day; spent(); kit.place('home', 'door', { people: [...kit.H(), [p, 'in', 0, 'out']], dress: 'home', light: 'evening' }); await kit.go('host', `${N()} knows where the slippers are by now.`);
    return say(kit, 'おじゃまします (Coming in)', 'One more at the table', ['There’s a bowl that’s theirs now. Nobody ever decided it.', `${kit.known('host', true)} and ${N()} discuss your cooking as if you weren’t there. They agree, which is worse.`, 'They dry, you wash. The washing-up has never taken so long, or been so quiet, or so nice.'][Math.floor(M.rnd() * 3)], 'See them to the station');
  }
  kit.place('town', 'home', { people: [[p, [6, 7], 1, 'out']], dress: 'out', light: 'evening', dir: 3 }); await kit.go(p, `${N()} is at your gate, holding a small box with both hands.`); await tell(kit, 'cp_dinner');
  kit.place('home', 'door', { people: [...kit.H(), [p, 'in', 0, 'out']], dress: 'home', light: 'evening' }); await kit.go('host', 'Everyone’s come to the door at once.'); await tell(kit, 'cp_dinner_host');
}

/* ---- evenings: at most one of these a night, the ones that can't wait first ---- */
const AWAY = ['07-28', '08-02', '08-03', '08-04', '08-05', '12-09', '12-10', '01-25', '01-26', '01-27', '03-14', '03-15', '03-28'];
const nextBirthday = (who, d) => { const k = birthdayOf(who); for (let n = 0; n < 22; n++) if (C.dateOf(d + n).key === k) return n; return -1; };
async function present(kit, d) {
  const r = duo(), known = r.wish && d - r.wish.d < 40 ? r.wish.what : '';
  const v = await kit.card([crumb(kit, 'お誕生日 (Birthday)'), kit.h('h2', {}, `It’s ${N()}’s birthday`), kit.h('p', {}, known ? 'You have one evening and enough for one present. What was it they said on the phone?' : 'You have one evening and enough for one present. What will it be?')], Object.entries(PRESENTS).map(([k, t]) => [t, k]));
  await lake(kit, '{P} is waiting by the lake. You’re holding something behind your back.', v === known ? 'cp_birthday_right' : 'cp_birthday_other'); (r.gifts ||= []).push(v);
}
/** Two people, two exits: a wait, a quarrel that isn't one, and making up. A day apart each. */
async function mixUp(kit, d) {
  const r = duo(), m = r.mix; if (m && m.n < 3 && d > m.d) {
    if (m.n === 1 && d - m.d > 2) { m.n = 3; return false; }
    m.n++; m.d = d; await lake(kit, m.n === 2 ? '{P} is there, but doesn’t wave.' : '{P} is running towards you, holding up a phone.', m.n === 2 ? 'cp_mix' : 'cp_mend'); return true;
  }
  const big = [0, 1, 2].some(n => matters(d + n)); if (m || big || together(d) < 40 || ![1, 2, 3].includes(C.dateOf(d).wd) || !C.isSchool(d) || !C.isSchool(d + 1) || M.rnd() > .25) return false;
  r.mix = { n: 1, d }; await say(kit, '待ち合わせ (Meeting up)', 'Nobody there', 'You’d planned to meet at the station this evening, just for half an hour. “South exit,” said the message. You wait for an hour. Your phone has no battery left. Nobody comes.', 'Go home, slowly'); return true;
}
/** After weeks of played days without any time together: a phone call, then a talk. It ends if the player wants it to, or if they go on never being there. With endings switched off there's only the call. */
async function drifting(kit, d) {
  const r = duo(), p = partner(); if (r.cool < 14) return false;
  if (!r.drift) { r.drift = 1; await phone(kit, 'It’s {P}, on the phone.', 'cp_drift'); return true; }
  if (!mayEnd(p) || together(d) < 45 || r.cool < 22) return false; const over = async () => { await tell(kit, 'cp_end'); part(); (st().flags.ex ||= {}).who = p; st().flags.ex.d = d; kit.toast(`You and ${NAMES[p]()} are friends.`); };
  if (r.drift === 1) {
    await lake(kit, '{P} asked if you had a moment.', 'cp_talk'); const v = kit.talk.last; if (v === 1) { await over(); return true; }
    if (v === 0) await tell(kit, 'cp_stay'); else kit.toast('There’s no hurry. Spend some time together, and see.'); r.drift = 2; r.cool = 8; return true;
  }
  await lake(kit, '{P} is looking at the water.', ''); await over(); return true;
}
/** Called every evening before bed. True if the evening was taken up by it. */
export async function evening(kit) {
  const d = st().day, key = C.dateOf(d).key, r = duo(), F = st().flags;
  if (!r) { const x = F.ex; if (x && !x.said && x.who !== 'a' && d > x.d && d - x.d < 9) { x.said = 1; kit.place('town', 'shop2', { people: [['a', 'shops', 1]], light: 'evening', dir: 3 }); await kit.go('a', `${kit.friend('a')} has been looking for you.`); await kit.talk('cp_comfort'); return true; } return false; }
  if (r.last !== d) r.cool++; else r.drift = 0;
  if (AWAY.includes(key)) return false; const p = partner(), t = together(d), had = n => r.seen[n] !== undefined, ago = n => d - (r.seen[n] ?? -999), ring = F.ring; F.ring = 0;
  if (r.mix && r.mix.n < 3 && await mixUp(kit, d)) return true;
  if (birthdayOf(p) === key && t > 0) { await present(kit, d); if (t !== 30 && t !== 100) return true; }
  if (M.S.me.month === C.dateOf(d).m && M.S.me.day === C.dateOf(d).date && t > 0) { await lake(kit, '{P} is waiting by the lake, hiding something badly.', 'cp_birthday_mine'); if (t !== 30 && t !== 100) return true; }
  if (t > 1 && !had('cp_first')) { await first(kit); return true; }
  if (t === 30 && !had('cp_month')) { await lake(kit, '{P} asked you to come out for five minutes.', 'cp_month'); return true; }
  if (t === 100 && !had('cp_hundred')) { await lake(kit, '{P} is on the bridge, with two cans of cocoa.', 'cp_hundred'); return true; }
  const n = nextBirthday(p, d); if (n > 2 && !(r.wish && d - r.wish.d < 60) && t > 0) { const what = Object.keys(PRESENTS).sort((a, b) => (r.gifts || []).filter(g => g === a).length - (r.gifts || []).filter(g => g === b).length)[0], all = Object.keys(PRESENTS).filter(g => !(r.gifts || []).includes(g)), w = all.length ? all[Math.floor(M.rnd() * all.length)] : what; r.wish = { what: w, d }; await phone(kit, 'The phone rings. It’s {P}.', 'cp_wish_' + w); return true; }
  if (key === '07-07' && t > 0 && ago('cp_tanabata') > 300) { await lake(kit, 'There’s bamboo by the lake, too. {P} has kept you a strip of paper.', 'cp_tanabata', { light: 'night' }); return true; }
  if (key === '01-02' && t > 0 && ago('cp_newyear') > 300) { await meet(kit, 'shrine', '{P} is by the steps, in a very long scarf.', 'cp_newyear', { dress: 'out', light: 'evening', dir: 0, rain: false }); return true; }
  const did = F.year?.did?.proper; if (did !== undefined && did >= r.since && d - did < 20 && !had('cp_news_stay')) { await lake(kit, '{P} came running the moment they heard.', 'cp_news_stay', { dress: 'uniform' }); return true; }
  if (await drifting(kit, d)) return true;
  if (t >= 7 && !had('cp_home_ask') && C.isSchool(d)) { kit.place('home', 'door', { people: kit.H(), light: 'evening', dress: 'home' }); await kit.go('host', `${kit.known('host', true)} is being very casual about something.`); await tell(kit, 'cp_home_ask'); return true; }
  if (!ring && await mixUp(kit, d)) return true;
  if (ring || t > 0 && r.last !== d && ago('call') >= 4 && M.rnd() < .35) {
    const c = pick(CALLS, d) || ring && CALLS[d % 3][0]; r.seen.call = d; if (c) { await phone(kit, ring ? 'Ring {P}, as you’d planned.' : 'The phone rings. It’s {P}.', c); return true; }
  }
  return false;
}
/** Whether a day matters to the two of you, so it isn't passed over when days are skipped. */
export const matters = d => { const p = partner(), t = together(d); return !!p && ([30, 100].includes(t) || t > 0 && birthdayOf(p) === C.dateOf(d).key || d > (duo().mix?.d ?? 1e9) && duo().mix.n < 3); };

/* ---- special days ---- */
/** A moment for two on a special day. anyone: also for a partner from another school. */
export async function forTwo(kit, map, me, at, text, scene, { anyone, ...opts } = {}) { if (partner() && (anyone || near(partner())) && together() > 0) await meet(kit, map, text, scene, { me, at, rain: false, ...opts }); }
/** The last evening of the first year, by how it ends: 'end' (flying home), 'on', 'later' or 'family'. */
export async function lastEvening(kit, end) {
  if (!partner()) return; const v = { end: 'cp_fly', later: 'cp_unsure' }[end] || 'cp_spring';
  await lake(kit, end === 'end' ? '{P} is on the bridge, where it always is that you meet.' : '{P} is standing under the blossom.', v);
}
/** For the last card, if you're flying home. */
export const farewell = end => end === 'end' && partner() ? ` Your phone buzzes once before the doors close. It’s ${N()}: a photo of the moon.` : '';

/* ---- the Friends page ---- */
export function facts(who) {
  const r = duo(); if (!r || partner() !== who) return null; const t = together(), next = t < 30 ? [30, 'a month'] : t < 100 ? [100, 'a hundred days'] : [Math.floor(t / 100 + 1) * 100, `${Math.floor(t / 100 + 1) * 100} days`], date = C.dateText(r.since + next[0])[1], ends = r.since + next[0] <= C.lastDay(3);
  const been = [['cp_dinner', 'came to dinner'], ['cp_mend', 'waited an hour at the wrong exit'], ['cp_tanabata', 'made the same wish'], ['cp_festival', 'saw the haunted house'], ['cp_newyear', 'shared one good fortune'], ['cp_cheer', 'cheered from the back']].filter(([n]) => r.seen[n] !== undefined).map(x => x[1]);
  return [`Together since ${C.dateText(r.since)[1]}: ${t} day${t === 1 ? '' : 's'}.`, r.n ? `You’ve spent ${r.n} of them doing something together.` : '', `Birthday: ${textDay(birthdayOf(who))}.`, ends ? `Coming up: ${next[1]}, on ${date}.` : '', been.length ? `You remember: ${been.join('; ')}.` : ''].filter(Boolean);
}

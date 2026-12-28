// What the second and third year share: who's in the club by now, the short scenes of ordinary days, and small helpers for js/second.js and js/third.js.
// The days themselves are put together by js/year.js, just as in the first year. How to add to them: docs/year-notes.md.
import * as M from './state.js';
import * as C from './calendar.js';
import { STORY } from './story.js';
import { NAMES, friend } from './ui.js';
import { clubOf } from './clubs.js';
import { called } from './club-places.js';
import { addPeople, body, clothes } from './people.js';
import { board } from './lessons.js';
import { keep } from './resume.js';
import { pickRounds, over } from './yeargames.js';
import './laterplaces.js';

addPeople({ panel: { name: 'The interviewer', look: body('girl', 'bangs_bun', 'dark_gray'), wear: clothes('blazer', '#4a4d57', '#f4f2ea', 'skirt_knee', '#4a4d57') } });

/* ---- who's still here ---- */
/** The dates on which people come and go: [year, 'MM-DD']. */
const KOHAI = [2, '04-16'], HANDOVER = [2, '07-12'], RETIRE = [3, '07-10'], ARRIVES = [2, '09-01'], LEAVES = [2, '03-18'];
const past = ([y, key], d) => C.schoolYear(d) > y || C.schoolYear(d) === y && d >= C.dayOf(key, y), today = () => M.S.story.day;
/** Everybody in the club who has left school, or not come to it yet. The third-years leave in July; the first-year of the second year joins in April. */
export const gone = (d = today()) => [...(C.schoolYear(d) > 1 ? ['captain'] : []), ...(past(HANDOVER, d) ? ['senpai'] : []), ...(C.schoolYear(d) > 2 ? ['mgr'] : []), ...(past(KOHAI, d) ? [] : ['kohai']), ...(past(ARRIVES, d) && !past(LEAVES, d) ? [] : ['newkid'])];
/** Whether the player has left the club, as third-years do after the last summer tournament. */
export const retired = (d = today()) => past(RETIRE, d);
const cast = {}, castOf = name => cast[name] ||= new Set((STORY[name] || []).map(s => s.who).filter(Boolean));
/** Whether everybody who speaks in a scene is still around. */
export const allHere = (name, d) => { const out = gone(d); return !out.some(w => castOf(name).has(w)); };
/** Who to walk up to at the club when nobody in particular has something to say. */
export const greeter = d => ['senpai', 'kohai', 'club1'].find(w => !gone(d).includes(w));
/** Who stands on which spot of the club's place: [[who, spot]]. The first-year takes over the captain's old spot, and later the senpai's. */
export function crew(d = today()) {
  const out = gone(d), l = ['club1', 'club2', 'club3', 'club4'].map(w => [w, w]); if (C.schoolYear(d) < 2) return [['senpai', 'senpai'], ['captain', 'captain'], ...l];
  return [...(out.includes('senpai') ? [] : [['senpai', 'senpai']]), ...(out.includes('kohai') ? [] : [['kohai', out.includes('senpai') ? 'senpai' : 'captain']]), ...l];
}
/** Facts that later scenes count on, for a player who skipped ahead past the day itself. Called at the start of every day after the first year. */
export function settle(did, d) {
  if (C.schoolYear(d) < 2) return; if (M.hasHost(M.S) && did.proper === undefined) did.proper = C.lastDay(1) + 1;   // staying on means joining the school for good
  if (past(KOHAI, d)) did.kohai ||= 1; if (past(ARRIVES, d)) did.newkid ||= 1; if (past(HANDOVER, d)) did.lead ??= '';
}

/* ---- ordinary conversations. yr: the year they belong to; the rest as in js/year.js ---- */
const from = (key, to) => (c, d) => d >= C.dayOf(key) && (!to || d < C.dayOf(to)), withClub = f => (c, d) => clubOf(M.S).id !== 'none' && !!M.S.story.flags.year?.joined && (!f || f(c, d)), Y2 = { yr: 2 }, Y3 = { yr: 3 }, once = true;
/** Lunch between the shelves with {B}. */
const SHELVES = { at: 'library', who: 'b', spot: [7, 8], go: 'table' };
/** First-year scenes that make no sense later on. */
export const ONLY_FIRST = ['y_ord_worry', 'y_ord_w_sushi'];
export const LATER = {
  morning: { y2_m_bento: Y2, y2_m_first: { ...Y2, once, if: (c, d) => !c.rain && from('04-08', '06-01')(c, d) }, y2_m_tie: { ...Y2, once }, y2_m_weather: { ...Y2, if: c => !c.rain }, y2_m_radio: { ...Y2, once, if: from('06-01') }, y2_m_fog: { ...Y2, once, if: (c, d) => !c.rain && from('10-01')(c, d) }, y2_m_swap: { ...Y2, once, who: 'b' },
    y3_m_photo: { ...Y3, once }, y3_m_card: { ...Y3, once, if: from('09-10') }, y3_m_quiet: { ...Y3, once }, y3_m_jersey: { ...Y3, once, who: 'b' } },
  lunch: { y2_l_print: { ...Y2, once, if: from('06-01') }, y2_l_seat: { ...Y2, once }, y2_l_firstyears: { ...Y2, once, if: from('04-09', '07-01') }, y2_l_newkid: { ...Y2, once, who: 'newkid', if: from('09-20', '03-10') }, y2_l_newkid2: { ...Y2, once, who: 'newkid', if: from('09-08', '03-10') }, y2_l_teacher: { ...Y2, once, who: 'teacher', at: 'corridor' }, y2_l_roofcloud: { ...Y2, once, at: 'roof', who: 'b', if: c => !c.rain && !c.cold }, y2_l_dialect: { ...Y2, once },
    y2_l_bird: { ...Y2, once, who: 'b' }, y2_l_vote: { ...Y2, once }, y2_l_letter: { ...Y2, once, who: 'b' }, y2_l_alarm: { ...Y2, once, who: 'teacher', if: from('09-01') },
    y2_a1: { ...Y2, once, if: from('05-10') }, y2_a2: { ...Y2, once, need: ['y2_a1'], wait: 14 }, y2_a3: { ...Y2, once, need: ['y2_a2'], wait: 14 }, y2_a4: { ...Y2, once, need: ['y2_a3'], if: from('11-20') },
    y2_b1: { ...Y2, ...SHELVES, once, if: from('04-20') }, y2_b2: { ...Y2, once, who: 'b', need: ['y2_b1'], wait: 3 }, y2_b3: { ...Y2, once, who: 'b', need: ['y2_b2'], wait: 30 }, y2_b4: { ...Y2, ...SHELVES, once, need: ['y2_b3'], wait: 40 },
    y3_l_juken: { ...Y3, once, who: 'b', if: from('11-01') }, y3_l_age: { ...Y3, once }, y3_l_teach: { ...Y3, once }, y3_l_kohai: { ...Y3, once, who: 'kohai', if: withClub() }, y3_l_roof: { ...Y3, once, at: 'roof', who: 'b', if: c => !c.rain && !c.cold }, y3_l_fast: { ...Y3, once, who: 'teacher', at: 'corridor' },
    y3_l_time: { ...Y3, once }, y3_l_first: { ...Y3, once, who: 'pup', if: from('04-10', '07-01') }, y3_l_nap: { ...Y3, once, who: 'b' }, y3_a5: { ...Y3, once, need: ['y2_a3'], if: from('05-10', '07-14') }, y3_a6: { ...Y3, once, need: ['y2_a3'], if: from('10-20') }, y3_a7: { ...Y3, once, need: ['y2_a4'], if: from('12-01', '01-12') },
    y3_b5: { ...Y3, ...SHELVES, once, need: ['y2_b4'] }, y3_b6: { ...Y3, once, who: 'b', need: ['y3_b5'], wait: 30, if: from('10-01') } },
  out: { y2_o_kohai: { ...Y2, once, who: 'kohai', if: withClub(from('05-01')), label: 'Something to eat at the konbini' }, y2_o_prep: { ...Y2, once, who: 'b', if: from('10-15'), label: 'The way home, slowly' }, y2_o_present: { ...Y2, once, at: 'books', label: 'Present shopping' }, y2_o_newkid: { ...Y2, once, who: 'newkid', at: 'diner', if: from('09-20', '03-10'), label: 'Conveyor-belt sushi' }, y2_o_station: { ...Y2, once, label: 'Into town with your friends' }, y2_o_cat: { ...Y2, once, if: c => !c.rain, label: 'The long way home' }, y2_o_tv: { ...Y2, once, who: 'b', label: 'Into town with your friends' }, y2_o_wallet: { ...Y2, once, who: 'stranger', label: 'A stroll through town' },
    y3_o_swing: { ...Y3, who: 'b', at: 'park', if: c => !c.rain, label: 'The park, for half an hour' }, y3_o_ramen: { ...Y3, once, at: 'ramen', if: from('10-01'), label: 'Ramen' }, y3_o_senpai: { ...Y3, once, who: 'b', label: 'Home the usual way' }, y3_o_bridge: { ...Y3, once, who: 'stranger', label: 'A stroll through town' }, y3_o_crane: { ...Y3, once, who: 'passer', label: 'The arcade' } },
  evening: { y2_e_words: { ...Y2, once }, y2_e_tea: { ...Y2, once }, y2_e_letter: { ...Y2, if: () => M.hasHost(M.S) }, y2_e_news: { ...Y2, once }, y2_e_repair: { ...Y2, once, who: 'other' }, y2_e_wrong: { ...Y2, once, who: 'granny', at: 'phone' }, y3_e_radio: { ...Y3, once }, y3_e_night: { ...Y3, if: from('09-01') }, y3_e_recipe: { ...Y3, once }, y3_e_future: { ...Y3, once }, y3_e_shelf: { ...Y3, once, if: () => M.hasHost(M.S) } },
  practice: { y2_c_teach: Y2, y2_c_mistake: { ...Y2, once, if: from('05-01') }, y2_c_early: { ...Y2, once }, y2_c_funny: { ...Y2, once }, y2_c_rain: { ...Y2, if: c => c.rain }, y2_c_thanks: { ...Y2, once, if: from('10-01') }, y3_c_first: { ...Y3, once }, y3_c_talk: { ...Y3, once, if: from('05-01') }, y3_c_last: { ...Y3, once, if: from('06-10') } } };

/* ---- helpers for the special days ---- */
export const A = () => friend('a'), B = () => friend('b'), N = who => NAMES[who]();
export const crumb = (k, t) => k.h('p', { className: 'crumb', lang: 'ja' }, t);
/** A card with one question. opts: [[label, value, main?]]. */
export const ask = (k, ja, title, text, opts) => k.card([crumb(k, ja), k.h('h2', {}, title), text && k.h('p', {}, text)], opts);
/** A listening game made of a list of lines with a card for each: name is its scene in content/. */
export const listen = (id, title, ja, name, who, n, { done, tries, button, good, fine, end }) => keep('game ' + id, async () => {
  const b = board(title, ja), first = await pickRounds(b, name, who, n, { face: l => l.en, tries, done, button }); await over(b, end || 'Finished', first > n - 2 ? good : fine); return first;
});
/** Someone on the phone in the evening, before bed. */
export const phone = async (k, text, scene, who) => { if (who && !k.partner()) return; k.place('home', 'bed', { people: [], dress: 'home', light: 'night', dir: 2 }); await k.go('desk', text); await k.tell(scene); };
/** Practice in the summer holidays, once the third-years have gone. */
export const summerPractice = async k => {
  const y = k.year(); k.enterClub('day', 'club');
  if (y.seen.y2_su_practice === undefined && allHere('y2_su_practice')) { await k.go('kohai', 'Morning practice. For the first time, nobody older than you is here.'); await k.tell('y2_su_practice'); } else await k.go(greeter(), 'Morning practice. The whole school is yours.');
  await k.say('Done by noon', `The ${called(k.club())} club sits down in the shade, all in a row. Somebody passes round a bag of ice, and nobody says a word for quite some time.`, 'Pack up', '夏の練習 (Summer practice)');
};
/** What the player does after school, once they've chosen: id -> [what the card says, Japanese]. */
export const FUTURES = { uni: ['A university in Japan', '大学'], trade: ['A trade school: two years, one skill', '専門学校'], job: ['A job in Japan', '就職'], home: ['Home, with everything I’ve learned', '国へ帰る'] };

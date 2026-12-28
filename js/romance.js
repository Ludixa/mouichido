// Who can ever be more than a friend, and how telling someone goes.
// One firm rule: only a student in the player's own school year. No setting changes that.
import * as M from './state.js';
import { LOVE } from './story.js';
import { sex } from './ui.js';
/** The school year these students were in when the player was in first year. Everyone moves up together, so whoever was in the player's year still is in second and third year, and nobody else ever will be. Anyone not listed here (family, teachers, older students, everyone in shops and streets) can never be a romance. */
const YEAR = { a: 1, b: 1, nana: 1, rio: 1, shun: 1, tsubasa: 1, kanon: 1, tsumugi: 1, daichi: 1, hibiki: 1, sena: 1, minato: 1,
  mizuki: 1, chinatsu: 1, koharu: 1, akane: 1, kasumi: 1, natsume: 1, honoka: 1, tomoe: 1, yuzuki: 1, marina: 1, kosuke: 1, tetsuya: 1, seiji: 1, ryuji: 1, subaru: 1, kenji: 1, toma: 1, eita: 1, asahi: 1, umito: 1 };
const NEVER = ['me', 'host', 'other', 'sib', 'older', 'older2', 'young', 'young2', 'gma', 'gpa', 'gmb', 'gpb', 'teacher', 'hist', 'cook', 'nihongo', 'okada', 'senior', 'senpai', 'captain', 'club1', 'club2', 'club3', 'club4', 'mgr', 'mgr2', 'mgr3', 'mgr4', 'mgr5', 'coach', 'kohai', 'newkid', 'rival', 'pup'];
export const myYear = () => M.S.school.year || 1;
export const sameYear = who => Object.hasOwn(YEAR, who) && !NEVER.includes(who) && YEAR[who] === myYear();
/** True if the player could like this person: same year, romance switched on, and someone the player likes ("not sure yet" leaves it open). */
export const canLike = (who, crush = 20) => { const L = M.S.life; return sameYear(who) && L.romance && L.crush >= crush && (['both', 'unsure'].includes(L.likes) || L.likes === (sex(who) === 'f' ? 'girls' : 'boys')); };
/** Scenes marked love: in the scripts are checked here every time one starts. */
export const allowed = scene => !LOVE[scene] || (M.S.life.romance && sameYear(LOVE[scene]));

/* ---- being together ---- */
/** The person the player is with, if there is one. Turning romance off makes them a close friend again, without a word said. */
export const partner = () => { const w = M.S.story.with; return w && M.S.life.romance && sameYear(w) ? w : ''; };
export const free = () => !partner();
export function couple(who) { if (!sameYear(who) || !M.S.life.romance || !free()) return false; M.S.story.with = who; (M.S.story.flags.duo ||= {})[who] = record(); M.save(); return true; }
export function part() { const r = M.S.story.flags.duo?.[M.S.story.with]; if (r) r.until = M.S.story.day; M.S.story.with = ''; M.save(); }
/** What the game remembers about two people: the day they got together, days spent as a couple (n, and the last of them), days played without any (cool), who knows ('all', 'quiet' or 'ask') and the scenes they've had. All by day number, never by date. */
const record = () => ({ since: M.S.story.day, n: 0, last: -1, cool: 0, open: 'ask', seen: {} });
/** The record for the present partner, or null. Stories saved before this existed start counting from today. */
export const duo = () => { const w = partner(); return w ? (M.S.story.flags.duo ||= {})[w] ||= record() : null; };
/** Days since the two of you got together, counting that day as 0. -1 if you're on your own. */
export const together = (d = M.S.story.day) => { const r = duo(); return r ? d - r.since : -1; };
/** Call this whenever the player has really spent time with their partner. Scenes marked love: do it by themselves. */
export function spent() { const r = duo(), d = M.S.story.day; if (!r) return; if (r.last !== d) r.n++; r.last = d; r.cool = 0; }
/** Whether someone may ever end a relationship. If it happens in a later story it's rare and kind, with signs beforehand, never because of a language mistake or a missed day, and you stay friends. */
export const mayEnd = who => partner() === who && M.S.life.endings;

/* ---- how it goes when you tell them ---- */
// What each of them warms to, from the personality sliders: chatty, silly, bold, kind. 1 is a lot of it, -1 is the opposite.
const TASTE = { a: { silly: 1, chatty: 1 }, b: { kind: 1, chatty: -1 }, nana: { bold: 1, silly: 1 }, rio: { chatty: -1, kind: 1 }, shun: { bold: 1, chatty: 1 }, tsubasa: { bold: -1, kind: 1 },
  kanon: { chatty: 1, bold: 1 }, tsumugi: { chatty: -1, kind: 1 }, daichi: { kind: 1, silly: 1 }, hibiki: { silly: 1, chatty: 1 }, sena: { bold: 1, silly: 1 }, minato: { kind: 1, bold: -1 },
  mizuki: { bold: 1, chatty: 1 }, chinatsu: { kind: 1, silly: 1 }, koharu: { kind: 1, bold: -1 }, akane: { silly: 1, chatty: 1 }, kasumi: { silly: 1, bold: -1 }, natsume: { kind: 1, chatty: -1 }, honoka: { silly: 1, chatty: 1 }, tomoe: { bold: 1, chatty: -1 }, yuzuki: { kind: 1, bold: -1 }, marina: { chatty: 1, bold: 1 }, kosuke: { silly: 1, kind: 1 }, tetsuya: { kind: 1, chatty: -1 }, seiji: { bold: 1, kind: 1 }, ryuji: { kind: 1, chatty: -1 }, subaru: { kind: 1, bold: -1 }, kenji: { bold: 1, kind: 1 }, toma: { silly: 1, kind: 1 }, eita: { chatty: 1, silly: 1 }, asahi: { kind: 1, silly: 1 }, umito: { silly: 1, bold: -1 } };
const roll = (p) => M.rnd() * 100 < p;
/** What they feel, decided once and kept to themselves: whether they could like the player at all, and how much they already do. */
export function heart(who) {
  const H = M.S.story.hearts; if (H[who]) return H[who];
  const L = M.S.life, same = sex(who) === sex('me'), T = TASTE[who] || {}, click = Object.entries(T).reduce((n, [k, v]) => n + v * ((L[k] ?? 50) - 50) / 5, 0);
  const crush = Math.max(0, Math.min(100, M.rnd() * 45 + L.crush * .3 + L.looks * .15 + L.popular * .1 + click)); H[who] = { open: roll(same ? 65 : 90), crush: Math.round(crush) }; M.save(); return H[who];
}
/** Their answer: 'yes' (they liked you already), 'try' (let's give it a go), 'slow' (friends first) or 'no', always kind. You don't have to be close first. */
export function answerTo(who, bond) {
  const x = heart(who), L = M.S.life; if (!x.open) return 'no';
  if (x.crush >= 60) return 'yes';
  const p = Math.max(35, Math.min(85, 28 + x.crush * .45 + bond * .2 + L.popular * .06 + L.looks * .06 + (L.luck - 50) * .2));
  return roll(p) ? 'try' : roll(60) ? 'slow' : 'no';
}
export const isCouple = who => partner() === who;

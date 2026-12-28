// Saving after every line. Each step of a day is a chain of small moves: walk here, talk, choose. keep() notes how each one ended,
// so a story that's opened again runs quickly through the moves already made and stops exactly where the player left it.
import * as M from './state.js';
import { drawVoices } from './voices.js';

// These are only ever added to, so they're left alone when the story catches up. "seen" is part of study and is treated the same way.
const LEARNT = ['words', 'gram', 'manners', 'sheets', 'marks', 'warm', 'pairs', 'nights', 'offence', 'rng', 'base', 'trail', 'at', 'dawn', 'monday', 'morning', 'on', 'day', 'step'];
let queue = [], depth = 0, last = {};
/** True while the story is catching up: no sound, no waiting. */
export const catching = () => queue.length > 0;
/** How far into a conversation the player was, if this is the one that was open. */
export const openAt = name => { const a = M.S.story.at; return a?.name === name && !queue.length ? a : null; };
export const tick = (name, i, more) => { M.S.story.at = { name, i, ...more }; M.save(); };

const parts = () => { const out = {}; for (const [k, v] of Object.entries(M.S.story)) if (!LEARNT.includes(k)) out[k] = JSON.stringify(k === 'study' ? { ...v, seen: 0 } : v) ?? 'null'; return out; };
/** Puts old values back without replacing the objects, because a running step may be holding on to them. */
function into(target, from) {
  for (const k of Object.keys(target)) if (!(k in from) && k !== 'seen') delete target[k];
  for (const [k, v] of Object.entries(from)) if (k === 'seen' && v === 0) continue; else if (v && target[k] && typeof v === 'object' && typeof target[k] === 'object' && !Array.isArray(v) && !Array.isArray(target[k])) into(target[k], v); else target[k] = v;
}
function restore(changes) { const s = M.S.story; for (const [k, v] of Object.entries(changes)) { const was = JSON.parse(v); if (was && s[k] && typeof was === 'object' && !Array.isArray(was)) into(s[k], was); else s[k] = was; last[k] = v; } }

/** Call before a step runs. If the game was closed in the middle of this step, it catches up from here. */
export function begin() {
  const s = M.S.story; depth = 0;
  if (s.base && s.base.day === s.day && s.base.step === s.step) { restore(s.base.parts); s.rng = s.base.rng; queue = [...s.trail]; }
  else { M.rnd(); last = parts(); s.base = { day: s.day, step: s.step, rng: s.rng, parts: { ...last } }; s.trail = []; s.at = null; queue = []; }
  M.save();
}
export function finish() { const s = M.S.story; s.base = null; s.trail = []; s.at = null; queue = []; }
/** Does something the player has to answer, and remembers the answer. kind has to match when the story catches up; if it doesn't, the rest is played again. */
export async function keep(kind, act) {
  const s = M.S.story; if (depth || !s.base) return act();
  if (queue.length) {
    const [was, value, rng, changes] = queue[0];
    if (was === kind) { queue.shift(); if (changes) restore(changes); s.rng = rng; return value; }
    s.trail = s.trail.slice(0, s.trail.length - queue.length); queue = [];
  }
  depth++; let value; try { value = await act(); } finally { depth--; }
  if (M.S.story !== s || !s.base) return value;
  const now = parts(), changes = {}; for (const k in now) if (now[k] !== last[k]) changes[k] = now[k]; last = now; s.at = null;
  s.trail.push([kind, value ?? null, s.rng, Object.keys(changes).length ? changes : 0]); M.save(); return value;
}

/* ---- going back to this morning, or to the start of the week ---- */
const HOLD = ['words', 'gram', 'manners', 'sheets', 'pairs', 'nights', 'dawn', 'monday'];
const photo = () => { const s = structuredClone(M.S.story); for (const k of [...HOLD, 'base', 'trail', 'at', 'morning']) delete s[k]; return JSON.stringify(s); };
/** Called at the start of each day. */
export function dawn() { const s = M.S.story; s.dawn = photo(); if (!s.day || s.day % 7 === 1 && s.day > 1) s.monday = s.dawn; }
/** Back to this morning ('dawn') or the start of this week ('monday'). Words and grammar you've learned stay. */
export function goBack(to) {
  const s = M.S.story, fresh = M.defaults().story, day = to === 'dawn' ? s.day : s.day > 7 ? 7 * Math.floor((s.day - 1) / 7) + 1 : 0;
  const old = s[to] ? JSON.parse(s[to]) : { ...(day ? structuredClone(s) : fresh), day, step: 0, done: {}, base: null, trail: [], at: null };   // saves from before this existed have no photo: keep the friendships, go back to that day
  M.S.story = { ...fresh, ...old, ...Object.fromEntries(HOLD.map(k => [k, s[k]])), on: true, step: 0 }; if (to === 'monday') M.S.story.dawn = null; finish(); M.save();
}
/** The whole story again from the day you arrive. Words and grammar stay, and so does the time of year you chose. Everyone gets a new voice, except where you picked one. */
export function startAgain() { const s = M.S.story; M.S.story = { ...M.defaults().story, ...Object.fromEntries(HOLD.map(k => [k, s[k]])), start: s.start, dawn: null, monday: null, on: true }; drawVoices(); M.save(); }

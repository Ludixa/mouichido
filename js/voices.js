// Who sounds like what. Everyone has a few recorded voices, always of their own gender. A new game draws one for each person, and it stays
// theirs for that save unless the player picks another. A voice is remembered by its number in VOICES (js/story.js).
import * as M from './state.js';
import { STORY, VOICES, VOICE_NAMES, CAST } from './story.js';
import { JOBS } from './content.js';
import { VOICE_STEPS } from './config.js';
import { h, sex, NAMES, clip, toast } from './ui.js';
import { say, sayWord, voiceOf, voicesFor, wordVoices } from './audio.js';

const MINE = ['mef', 'mem'];   // the player's own voice is never drawn, only picked
/** The voice list a person speaks from. */
export const slotOf = who => { const c = CAST[who]; return c && (c[sex(who)] || c.x || (Object.keys(c).length === 1 && Object.values(c)[0])) || ''; };
/** A line to try someone's voices on. */
export function sample(who, slot = slotOf(who)) {
  for (const st of STORY.s_voices) if (st.who === who) { const v = Object.entries(CAST[who]).find(x => x[1] === slot)?.[0]; if (v && st.lines[0].v[v]) return st.lines[0].v[v]; }
  for (const k in STORY) for (const st of STORY[k]) if (st.t === 'say' && st.who === who) { const key = clip(st.lines[0], who); if (key) return key; }
}
const AGE = { older: 'At university', older2: 'Works at a company', young: 'At primary school', young2: 'Five years old' };
const TOWN = ['stranger', 'granny', 'oldman', 'clerk', 'shop', 'staff', 'officer', 'guard', 'passer', 'food', 'waiter', 'ramen', 'owner', 'nurse', 'miko', 'gardener', 'gamer', 'dealer', 'geek', 'dj', 'fan', 'singer', 'attendant', 'guide', 'okami', 'sweets', 'cracker', 'tako', 'monk', 'annc'];
/** Everyone in this player's story whose voice can be chosen: { group, who, slot, name, sub }. all: friends you've met, teachers and people in town as well. */
export function people(all) {
  const s = M.S, H = s.home, T = M.hasHost(s) ? 'Host family' : 'Family', out = [];
  const add = (group, who, name, sub, slot = slotOf(who)) => VOICES[slot] && out.push({ group, who, slot, name, sub }), short = who => (NAMES[who]?.() || 'Karaoke singer').split(',')[0];
  if (H.parents === 'both' || H.parents === 'mum') add(T, 'host', 'Mum', JOBS.find(j => j[0] === H.jobs.mum)[1], 'mum'); if (H.parents === 'both' || H.parents === 'dad') add(T, H.parents === 'both' ? 'other' : 'host', 'Dad', JOBS.find(j => j[0] === H.jobs.dad)[1], 'dad'); if (H.parents === 'grand') add(T, 'host', 'Grandma', 'Retired', 'grand');
  if (H.sibling) add(T, 'sib', H.sibName || 'Your sibling', 'Goes to school with you');
  for (const [age, n, who] of [['older', 0, 'older'], ['older', 1, 'older2'], ['younger', 0, 'young'], ['younger', 1, 'young2']]) if (M.kid(s, age, n)) add(T, who, short(who), AGE[who]);
  for (const g of M.grands(s)) add(T, g, M.nameOf(g.toUpperCase())[3], `${g[1] === 'm' ? 'Grandma' : 'Grandpa'}, ${g[2] === 'a' ? 'mum' : 'dad'}’s side`);
  add('School', 'teacher', short('teacher'), 'Your homeroom teacher'); add('School', 'a', short('a'), 'Your classmate'); add('School', 'b', short('b'), 'Your classmate'); add('School', 'nihongo', short('nihongo'), 'Your Japanese teacher');
  if (!all) return out;
  add('School', 'okada', short('okada'), 'Teaches Japanese language and literature'); add('School', 'hist', short('hist'), 'Teaches history'); add('School', 'cook', short('cook'), 'Teaches cooking'); add('School', 'librarian', 'Librarian', 'In the school library');
  add('School', 'senpai', 'Your senpai', 'The second-years at the clubs'); add('School', 'captain', 'Club captain', 'The third-years at the clubs'); add('School', 'mgr', short('mgr'), 'Manages the club'); add('School', 'coach', 'The coach', 'Trains the club'); add('School', 'mgr', 'Club manager', 'The managers at the sports clubs'); add('School', 'coach', 'Coach', 'Runs a sports club');
  if (s.story.flags.year?.did?.kohai) add('School', 'kohai', short('kohai'), 'Your kohai, a year below you'); if (s.story.flags.year?.did?.newkid) add('School', 'newkid', short('newkid'), 'The new exchange student'); if (s.story.flags.year?.did?.rival) add('School', 'rival', short('rival'), 'From the school you met at the cup');
  for (const [id, p] of Object.entries(s.story.flags.pals || {})) if (p.n > 0 && VOICES[id] && id !== 'oldman' && id !== 'waiter') add('Friends', id, short(id), 'In the same year as you');
  for (const id of TOWN) add('Around town', id, short(id), ''); return out;
}
/** Draws a voice for everyone. Voices picked by hand stay, unless every is true. People you hear a lot sound as different from each other as they can. */
export function drawVoices(s = M.S, every = false) {
  if (every) s.kept = {};
  const used = {}, count = (slot, n) => { const id = VOICES[slot][n]; used[id] = (used[id] || 0) + 1; }, first = [...new Set([...people().map(p => p.slot), ...Object.keys(VOICES)])].filter(k => VOICES[k] && !MINE.includes(k));
  for (const slot of first) if (s.kept[slot]) count(slot, voiceOf(slot));
  for (const slot of first) { if (s.kept[slot]) continue; const all = voicesFor(slot), fit = all.filter(n => (VOICE_STEPS[slot]?.[n] ?? 99) >= s.jp.listen), list = fit.length ? fit : all, least = Math.min(...list.map(n => used[VOICES[slot][n]] || 0)), n = M.pick(list.filter(n => (used[VOICES[slot][n]] || 0) === least)); s.voices[slot] = n; count(slot, n); }
  s.cast = true;
}
/** Once for each new character. A story that's already going keeps the voices it has. */
export function firstDraw(s = M.S) {
  if (s.cast) return; const t = s.story;
  if (t.day || t.step || t.at || t.trail?.length) { s.cast = true; return; }
  for (const slot in s.voices) s.kept[slot] = 1; drawVoices(s);   // picked on the Voices page before voices were shuffled
}
export function pickVoice(slot, n) { M.S.voices[slot] = n; M.S.kept[slot] = 1; M.save(); }
export async function hear(who, slot = slotOf(who)) { const key = sample(who, slot); if (!key || !await say(key, false, voiceOf(slot))) toast('That voice could not play. Check your sound, then try again.'); }
/** A drop-down list of someone's voices, and a button to hear the one they have. Choosing one plays it. */
export function voiceMenu(who, name, slot = slotOf(who), id = 'voice-' + slot) {
  const list = voicesFor(slot), now = voiceOf(slot);
  return h('div', { className: 'row' }, list.length > 1 && h('select', { id, aria: { label: `Voice for ${name}` }, onchange: e => { pickVoice(slot, +e.target.value); hear(who, slot); } }, list.map((n, i) => h('option', { value: n, selected: n === now }, `${i + 1}. ${VOICE_NAMES[VOICES[slot][n]]}`))),
    h('button', { id: id + '-play', title: 'Hear this voice', aria: { label: `Hear ${name}` }, onclick: () => hear(who, slot) }, '♪ Hear'));
}
/** Rows for a list of people, under a heading for each group. face: something to show beside each name. id: how the menus' ids start. */
export const voiceRows = (list, face, id = 'voice-') => [...new Set(list.map(p => p.group))].map(g => [h('h3', {}, g), h('div', { className: 'voices' }, list.filter(p => p.group === g).map(p => h('div', { className: 'sub voice' }, face?.(p.who), h('span', { className: 'grow' }, p.name, p.sub && h('small', {}, p.sub)), voiceMenu(p.who, p.name, p.slot, id + p.slot))))]);
/** Who says a single word when you click it: one of three women, or one of three men. Nothing to show where there's only one of each. */
const TRY = ['おはよう', 'おはよう'];
export const wordRows = () => wordVoices > 1 && [h('h3', {}, 'Single words'), h('p', {}, 'The voice you hear when you click a word. A man says it if a man said the line.'), h('div', { className: 'voices' }, [['f', 'Woman'], ['m', 'Man']].map(([g, name]) => h('div', { className: 'sub voice' }, h('span', { className: 'grow' }, name),
  h('div', { className: 'row' }, h('select', { id: 'word-voice-' + g, aria: { label: `${name} who says single words` }, onchange: e => { M.S.word[g] = +e.target.value; M.save(); sayWord(TRY, g); } }, ['C', 'A', 'B'].map((l, n) => h('option', { value: n, selected: n === M.S.word[g] }, `${name} ${l}${n ? '' : ' (usual)'}`))),
    h('button', { id: 'word-voice-' + g + '-play', title: 'Hear this voice', aria: { label: `Hear ${name.toLowerCase()}` }, onclick: () => sayWord(TRY, g) }, '♪ Hear')))))];
/** The buttons that shuffle. done: redraws the page. */
export function shuffleRow(done) {
  const kept = Object.keys(M.S.kept).some(k => !MINE.includes(k)), go = every => { drawVoices(M.S, every); M.save(); done(); toast('Everyone has a new voice.'); };
  return [h('div', { className: 'row' }, h('button', { id: 'vrandom', onclick: () => go(false) }, 'Shuffle the voices'), kept && h('button', { id: 'vrandom-all', onclick: () => go(true) }, 'Shuffle the ones I picked too')),
    kept && h('p', { className: 'note' }, 'Voices you picked yourself stay as they are when you shuffle.')];
}
/** The player's own voice: off unless they want it. */
export function ownVoice(redo) {
  const me = M.S.me, slot = 'me' + (M.S.look.gender === 'girl' ? 'f' : 'm');
  return [h('h3', {}, 'Your own voice'), h('p', { className: 'note' }, 'Optional. When it’s on, you hear your character say each reply you choose. Shuffling never changes it.'),
    h('div', { className: 'row' }, [[false, 'No voice'], [true, 'Speak my replies']].map(([v, t]) => h('button', { id: 'speaks-' + v, aria: { pressed: String(me.speaks === v) }, onclick: () => { me.speaks = v; M.save(); redo(); } }, t))),
    me.speaks && h('div', { className: 'voices', style: 'margin-top:8px' }, h('div', { className: 'sub voice' }, h('span', { className: 'grow' }, me.first || 'You', h('small', {}, 'Your replies')), voiceMenu('me', 'you', slot)))];
}

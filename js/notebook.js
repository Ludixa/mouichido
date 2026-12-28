// The notebook: words, grammar, particles, manners, friends, the timetable and every setting. Opened from the top of the screen at any time.
import * as M from './state.js';
import { STORY, PARTICLES } from './story.js';
import { $, h, label, en, lineNodes, wordsOf, clip } from './ui.js';
import { talk, bond, standing, spark } from './talk.js';
import { say } from './audio.js';
import { portrait } from './people.js';
import { play, changed } from './sound.js';
import { canLike, partner, free } from './romance.js';
import { facts } from './couple.js';
import { FOCUS } from './class.js';
import { WAITING } from './content.js';
import { lengthRow } from './lessons.js';
import { writings } from './calligraphy.js';
import { learnt, allPairs } from './teach.js';
import { timetable } from './timetable.js';
import { saveButtons } from './savefile.js';
import { goBack, startAgain } from './resume.js';
import { hide } from './bubble.js';
import { people, voiceRows, shuffleRow, ownVoice, wordRows } from './voices.js';
import { faceButton } from './profile.js';
import { TITLE_SCREEN } from './config.js';
import { reopen } from './slots.js';
import { saves } from './title.js';

let game = {};
/** What the notebook needs from the running game: circle, met, PALS, leave, menu, extra. */
export const book = g => { game = g; };
const st = () => M.S.story, row = (...k) => h('div', { className: 'row' }, ...k), sub = t => h('h3', {}, t), small = t => h('p', { className: 'note' }, t);
const choice = (id, on, text, act) => h('button', { id, aria: { pressed: String(on) }, onclick: act }, text);
const TABS = { words: 'Words', grammar: 'Grammar', particles: 'Particles', manners: 'Manners', writing: 'Writing', friends: 'Friends', timetable: 'Timetable', voices: 'Voices', settings: 'Settings' };
let sort = 'new';

/* ---- sound ---- */
export function mute(off) { M.S.sound.on = !off; changed(); M.save(); muteFace(); }
export function muteFace() { const on = M.S.sound.on; $('mute').textContent = on ? '♪' : '♪ off'; $('mute').setAttribute('aria-pressed', !on); $('mute').title = on ? 'Mute music and sounds' : 'Turn music and sounds back on'; }
/** Music, sounds and voices each have their own volume. The ♪ button at the top of the screen mutes the first two. */
function soundPanel(redo) {
  const v = M.S.sound, bar = (k, t, after) => [h('h3', {}, t + ': ', h('span', { id: 'vol-' + k }, v[k] + '%')), h('input', { type: 'range', id: 'set-' + k, min: 0, max: 100, step: 5, value: v[k], aria: { label: t + ' volume' }, oninput: e => { v[k] = +e.target.value; $('vol-' + k).textContent = v[k] + '%'; changed(); M.save(); }, onchange: after })];
  return [sub('Music and sounds'), row([[true, 'On'], [false, 'Off']].map(([on, t]) => choice('sound-' + t, v.on === on, t, () => { mute(!on); redo(); }))),
    bar('music', 'Music'), bar('effects', 'School bell and other sounds', () => play('yes')), bar('voice', 'Voices', () => say(clip(STORY.praise[0].lines[0], 'teacher'))), small('Music and sounds always drop when someone speaks.')];
}

/* ---- what you've learned ---- */
function words() {
  const all = Object.entries(st().words), list = sort === 'new' ? all.reverse() : sort === 'weak' ? all.filter(([, v]) => v[8]).concat(all.filter(([, v]) => !v[8]).sort((a, b) => (a[1][5] || 0) - (b[1][5] || 0))) : all.sort((a, b) => a[1][0].localeCompare(b[1][0], 'ja'));
  if (!all.length) return h('p', {}, 'Click a word in a conversation and it’s kept here.');
  return [row([['new', 'Newest'], ['weak', 'To practise'], ['kana', 'あ to ん']].map(([k, t]) => choice('sort-' + k, sort === k, t, () => { sort = k; notebook('words'); }))), small(`${all.length} word${all.length === 1 ? '' : 's'}. Click one to hear it.`),
    h('div', { className: 'words' }, list.map(([w, v]) => h('div', {}, h('b', { lang: 'ja' }, lineNodes([[w, ...v.slice(0, 3)]], 'f')), h('span', { lang: 'ja' }, w === v[0] ? v[1] : `${M.S.jp.script === 'kana' ? w : v[0]}, ${v[1]}`), h('span', {}, v[2]))))];
}
const grammar = () => { const L = learnt(), P = allPairs(); return L.length + P.length ? [L.map(g => h('p', {}, h('b', {}, g[1] + ' '), g[2])), P.length > 0 && [sub('Words that share a meaning'), P.map(p => h('p', {}, h('b', {}, p[1] + ': '), p[2]))]] : h('p', {}, 'Press “Why?” in a conversation, and what you learn is kept here.'); };
const JOBS = [['topic', 'What it’s about'], ['subject', 'Who or what'], ['object', 'What it’s done to'], ['place', 'Where, when and how'], ['join', 'Joining things'], ['tone', 'Feeling, at the end']];
function particles() {
  const groups = {}; for (const [id, p] of Object.entries(PARTICLES)) (groups[p[0]] ||= []).push([id, p]);
  return [h('p', {}, 'The small words that hold a sentence together. They’re coloured by the job they do, wherever Japanese is written.'), h('div', { className: 'ttkey' }, JOBS.map(([k, t]) => h('span', {}, h('i', { className: 'k p-' + k }), t))),
    Object.entries(groups).map(([p, l]) => h('section', { className: 'particle' }, h('h3', { lang: 'ja' }, lineNodes([[p, p, l[0][1][1], l.length > 1 ? 'click for its sound' : l[0][1][2], l[0][0]]], 'f'), h('small', {}, ' ' + l[0][1][1])),
      l.map(([, [, , job, why, line]]) => h('div', {}, h('p', {}, h('b', {}, job + '. '), why), line && h('p', { className: 'line small', lang: 'ja' }, h('button', { className: 'hear', title: 'Hear it', aria: { label: 'Hear the example' }, onclick: () => say(clip(line, 'f')) }, '♪'), ' ', lineNodes(wordsOf(line.w, 'f'), 'f')), line && small(line.en)))))];
}

/* ---- people ---- */
function friends() {
  const L = M.S.life, F = st().flags, redo = () => { M.save(); notebook('friends'); }, two = k => row([[true, 'On'], [false, 'Off']].map(([v, t]) => choice(`${k}-${t}`, L[k] === v, t, () => { L[k] = v; redo(); })));
  const love = k => Math.min(100, Math.max(spark(k), st().close[k] || 0) + (partner() === k ? Math.round(bond(k) / 5) : 0)), plan = (key, v) => { F[key] = v; redo(); };
  const ask = k => partner() === k ? [h('b', {}, 'You’re going out'), facts(k).map(t => small(t)), choice('ring-' + k, !!F.ring, F.ring ? 'Ringing them this evening. Cancel?' : 'Ring them this evening', () => plan('ring', F.ring ? 0 : 1)), choice('part-' + k, F.untell === k, F.untell === k ? 'Talking this evening. Cancel?' : 'Talk about being friends', () => plan('untell', F.untell === k ? '' : k))] : free() && (F.asked?.[k] === undefined || st().day - F.asked[k] >= 7) && choice('tell-' + k, F.tell === k, F.tell === k ? 'Telling them this evening. Cancel?' : 'Tell them you like them', () => plan('tell', F.tell === k ? '' : k));
  const meter = (t, n, c) => h('label', { className: 'mt ' + c }, h('span', {}, t), h('meter', { min: 0, max: 100, value: n }), h('small', {}, `${n} out of 100`));
  return [h('div', { className: 'pals' }, [...game.circle(), ...game.PALS.filter(game.met)].map(k => game.met(k) ? h('div', partner() === k ? { className: 'us' } : {}, faceButton(k, portrait(k), () => ({ after: () => notebook('friends') })), h('b', {}, label(k)), h('span', {}, standing(bond(k))), meter('Friendship', bond(k), ''), canLike(k, 0) && [meter('Romance', love(k), 'heart'), ask(k)]) : h('div', {}, h('div', { className: 'face icon' }, '?'), h('b', {}, 'Someone new')))),
    small('Friendship grows slowly, a little every time you talk. A mistake never lowers it.'),
    sub('Relationships'), two('romance'), small('When this is off, everyone is a friend. If you turn it off later, a relationship quietly becomes a close friendship. Only students in your own school year can ever be more than friends.'),
    L.romance && [sub('People may show they like you, and ask you out'), two('askme'), sub('A relationship can end'), two('endings'), small('It’s rare and kind, there are signs first, it’s never over a language mistake, and you stay friends.')]];
}

/* ---- voices ---- */
const voices = () => { const redo = () => notebook('voices'); return [h('p', {}, 'Everyone gets a voice at random in each new game, always one that matches their gender. Choose another for anyone here. It changes at once, and stays with this save.'), shuffleRow(redo), voiceRows(people(true), who => faceButton(who, undefined, () => ({ after: redo })), 'nv-'), small('New friends appear here once you’ve met them.'), ownVoice(redo), wordRows()]; };

/* ---- settings ---- */
const manyOf = redo => (list, on, id, toggle) => row(list.map(([k, t]) => choice(id + k, on.includes(k), t, () => { toggle(on.includes(k) ? on.length > 1 ? on.filter(x => x !== k) : on : [...on, k]); redo(); })));
/** Listening, replying and reading: how the Japanese is given. redo saves and draws the page again. */
function howIPlay(redo) {
  const j = M.S.jp, many = manyOf(redo), chips = (k, l) => row(l.map(([v, t]) => choice(`set-${k}-${v}`, j[k] === v, t, () => { j[k] = v; redo(); })));
  return [
    sub('Conversations'), chips('mode', [['voice', 'Voice only'], ['both', 'Voice and text'], ['text', 'Text only']]),
    sub('I reply by'), many([['pick', 'Picking'], ['type', 'Typing'], ['speak', 'Speaking']], j.replies, 'set-reply-', v => { j.replies = v; }), small('Tick as many as you like. They’re offered side by side.'),
    h('h3', {}, 'Talking speed: ', h('span', { id: 'spd' }, j.speed + '%')), h('input', { type: 'range', id: 'set-speed', min: 50, max: 140, step: 2, value: j.speed, aria: { label: 'Talking speed' }, oninput: e => { j.speed = +e.target.value; $('spd').textContent = j.speed + '%'; M.save(); }, onchange: () => say(clip(STORY.praise[0].lines[0], 'teacher')) }), small('100% is how people really talk to each other.'),
    sub('Japanese is written in'), chips('script', [['romaji', 'Romaji'], ['kana', 'Kana'], ['kanji', 'With kanji']]), j.script === 'kanji' && [sub('Small readings over kanji'), chips('ruby', [['show', 'Always there'], ['hover', 'Hidden until I point']])],
    sub('Pointing at a Japanese word shows'), chips('hover', [['full', 'Reading and English'], ['reading', 'Only the reading'], ['off', 'Nothing']]), small('Clicking a word always says it and shows what it means. On a phone, tap.'),
    sub('Colour the particles'), chips('tint', [[true, 'On'], [false, 'Off']]), sub('Teach me as I play (“Why?”, new grammar, simpler lines)'), chips('teach', [[true, 'On'], [false, 'Off']]), sub('Hints'), chips('hints', [[true, 'On'], [false, 'Off']])];
}
/** The settings that don't need a story, for the title screen. */
export const playSettings = redo => [soundPanel(redo), howIPlay(redo)];
function settings() {
  const s = M.S, j = s.jp, L = s.lessons, redo = () => { M.save(); notebook('settings'); talk.refresh?.(); };
  const many = manyOf(redo);
  const sure = (id, text, yes, act) => h('button', { id, onclick: e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = yes; return; } act(); reopen('story'); } }, text), week = st().day > 7 ? 'this week' : 'the first week';
  const adults = M.hasHost(s) ? ['host', ...(s.home.parents === 'both' ? ['other'] : []), ...M.grands(s)].filter(w => s.home.call[M.adult(w)] || st().day > 0) : [];
  const calls = adults.map(w => { const a = M.adult(w), now = M.calls(w), set = v => { s.home.call[a] = v; redo(); }, was = s.home.call[a], show = v => { s.home.call[a] = v; const c = M.callOf(w); if (was === undefined) delete s.home.call[a]; else s.home.call[a] = was; return `${c[0]} (${c[2]})`; }; return row(h('span', { className: 'grow' }, label(w)), ['ja', 'west'].map(v => choice(`call-${a}-${v}`, now === v, show(v), () => set(v)))); });
  return [soundPanel(redo), sub('Everyone’s voices'), row(h('button', { id: 'to-voices', onclick: () => notebook('voices') }, 'Hear and change the voices')),
    howIPlay(redo),
    sub('What I study in Japanese class'), many(FOCUS, L.topics, 'topic-', v => { L.topics = v; }), L.topics.length > 1 && row([['turns', 'A different one each day'], ['mix', 'A mix in every lesson']].map(([k, t]) => choice('blend-' + k, L.blend === k, t, () => { L.blend = k; redo(); }))), sub('Lessons'), lengthRow('nihongo'),
    sub('Official club matches'), row([[false, 'Wait, as in real life'], [true, 'Skip the wait']].map(([v, t]) => choice('set-wait-' + v, s.rules.skipWait === v, t, () => { s.rules.skipWait = v; redo(); }))), small(WAITING),
    calls.length > 0 && [sub('What I call them'), calls],
    sub('Go back'), row(sure('redo-day', 'Restart the day', 'Yes, back to this morning', () => goBack('dawn')), sure('redo', 'Restart the week', `Yes, back to the start of ${week}`, () => goBack('monday')), sure('redo-all', 'Start the story again', 'Yes, from the day I arrive', startAgain)), small('Friendships, choices and your club go back too. The words and grammar you’ve learned stay.'),
    sub('Save file'), saveButtons(), TITLE_SCREEN && row(h('button', { id: 'to-saves', onclick: saves }, 'Saved stories')), small('The game saves by itself after every line. A file lets you carry on somewhere else: it opens in the browser and in the Windows app.'),
    sub('Everything else'), small('Your look, clothes, lessons, level, romance and who you like can all change at any time.'), row(game.extra.talents && $('card').hidden && h('button', { id: 'talents', onclick: async () => { $('book').hidden = true; await game.extra.talents(); } }, 'What I’m good at'), h('button', { id: 'editme', onclick: () => { $('book').hidden = true; game.leave(); } }, 'Change my character and settings'))];
}
const table = () => timetable(change => { change(M.S); M.tidy(M.S); M.save(); notebook('timetable'); });
const manners = () => st().manners.length ? st().manners.map(t => h('p', {}, en(t))) : h('p', {}, 'Good manners you learn along the way are kept here.');

let open = '';
export function notebook(tab = open || 'words') {
  const box = $('book'), top = tab === open && !box.hidden ? box.scrollTop : 0, held = document.activeElement?.id, body = { words, grammar, particles, manners, writing: writings, friends, timetable: table, voices, settings }[tab]; open = tab; hide(); box.hidden = false;
  box.replaceChildren(h('div', { className: 'sheet' }, h('div', { className: 'row top' }, h('h2', {}, 'Notebook'), row(TITLE_SCREEN && h('button', { id: 'to-title', onclick: () => game.menu() }, 'Main menu'), h('button', { id: 'shut', onclick: () => { box.hidden = true; hide(); } }, 'Close'))), h('div', { className: 'row tabs' }, Object.entries(TABS).map(([k, t]) => choice('nb-' + k, k === tab, t, () => notebook(k)))), body()));
  box.scrollTop = top; if (held && top) $(held)?.focus({ preventScroll: true });
}

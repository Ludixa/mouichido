// The character creator screen.
import { GAME } from './config.js';
import * as C from './content.js';
import { HOMES, CHANGES, waysFor } from './areas.js';
import { FOCUS } from './class.js';
import { loadArt, frame, HAIR, PALETTES } from './sprite.js';
import * as M from './state.js';
import { clubPanel } from './club-places.js';
import { NAMES } from './names.js';
import { draw } from './scene.js';
import { STORY } from './story.js';
import { say } from './audio.js';
import { firstDraw, people, voiceRows, shuffleRow, ownVoice } from './voices.js';
import { $, h, toast, sex, NAMES as LABEL, clip, lineFor, wordsOf, lineNodes, breakdown, en } from './ui.js';
import { timetable, playAll, playable } from './timetable.js';
import { openButtons, saveButtons } from './savefile.js';
import { TWO_WEEKS, TITLE_SCREEN } from './config.js';
import { creditsText, creditsList } from './credits.js';
import { title } from './title.js';
import { whereTo } from './slots.js';
import { welcome, firstSettings } from './welcome.js';

const S = () => M.S;

/* ---- change, save, redraw ---- */
const undo = [];
const remember = () => { undo.push(JSON.stringify([S().look, S().uniform])); if (undo.length > 40) undo.shift(); };
function set(fn, redraw = true) { fn(S()); M.tidy(S()); if (!M.save() && !set.warned) { set.warned = true; toast('This browser is not letting the game save. Save to a file on the last page.'); } if (redraw) render(); }
const look = fn => { remember(); set(fn); };

/* ---- building blocks ---- */
const AGAINST = rule => h('p', { className: 'warn' }, 'Against your school’s rules. You can still choose it. ' + (S().school.trouble[rule] ? 'You’ve set this one to get you into trouble.' : 'A teacher may mention it once, kindly, and you won’t get into trouble.'));
const paintName = () => { const b = $('sfull'); if (b) b.textContent = M.schoolName(S()); };
let uid = 0;
const id = k => k + '-' + uid++;
const cards = (list, cur, on, tag) => h('div', { className: 'cards' }, list.map(([v, t, d, ja]) => h('button', { id: id('c'), aria: { pressed: v === cur }, onclick: () => on(v) }, h('span', {}, t), d && h('small', {}, d), typeof ja === 'string' && h('small', {}, ja), tag && tag(v))));
const chips = (list, cur, on) => h('div', { className: 'row' }, list.map(([v, t]) => h('button', { id: id('c'), aria: { pressed: v === cur }, onclick: () => on(v) }, t)));
/** Ready-made ways to learn: [id, name, what it means, settings]. */
const PRESETS = [
  ['listen', 'Listen and reply', 'You hear people first, and the words stay hidden until you ask. Type your reply, or tap to speak', { mode: 'voice', replies: ['type'] }],
  ['both', 'Listen and read', 'You hear and see every line, and pick your reply', { mode: 'both', replies: ['pick'] }],
  ['speak', 'Speak up', 'You hear people first, then say your reply out loud', { mode: 'voice', replies: ['speak'] }],
  ['read', 'Read quietly', 'No voices. Read each line and pick your reply', { mode: 'text', replies: ['pick'] }]];
const usePreset = (s, id) => Object.assign(s.jp, structuredClone(PRESETS.find(p => p[0] === id)[3]));
/** The ready-made way that matches the settings now, if one does. */
const using = () => PRESETS.find(p => Object.entries(p[3]).every(([k, v]) => String(S().jp[k]) === String(v)))?.[0];
function setLevel(s, v) { const n = C.LEVELS.find(l => l[0] === v)[3]; Object.assign(s.jp, { level: v, listen: n, speak: n, read: n, kanji: n, speed: [66, 70, 72, 74, 78, 81, 84, 87, 89, 91, 93, 96, 98, 100, 102, 104][n], script: n < 1 ? 'romaji' : n < 3 ? 'kana' : 'kanji', furigana: false, hira: n ? 'know' : 'no', kata: n > 5 ? 'know' : n ? 'practise' : 'no' }); }
function setGender(s, g) { const o = s.look.gender; if (o === g) return; const u = M.otherUniform(s); s.look.gender = g; s.uniform = structuredClone(u); if (s.partner > 0) s.partner = 0; }
/** The level cards: “Brand new” on a line of its own, so that each level's three steps sit side by side. */
const levelCards = (...a) => { const box = cards(...a); box.classList.add('levels'); return box; };
/** What the chosen step covers, under the level cards. */
const covers = id => { const c = C.COVERS[id]; return c && h('div', { className: 'note', id: 'covers', style: 'margin-top:12px' }, [['You can follow', c[0]], ['You can say', c[1]], ['Grammar', c[2]]].map(([t, d]) => h('p', { style: 'margin:0 0 4px' }, h('b', {}, t + ': '), d))); };
const sect = (t, ...k) => [h('h3', {}, t), ...k];
const FIRST = () => h('span', { className: 'tag' }, 'In the first week'), LATER = () => h('span', { className: 'tag later' }, 'Coming later');
function swatches(kind, cur, on, custom = true) {
  const list = kind === 'cloth' ? Object.entries(C.CLOTH).map(([n, c]) => [c, n, c]) : PALETTES[kind].map(([n, p]) => [n, n.replace('_', ' '), p[kind === 'eye' ? 0 : Math.min(4, p.length - 1) - (kind === 'hair' ? 1 : 0)]]);
  const mine = cur[0] === '#' && !list.some(l => l[0] === cur);
  return h('div', { className: 'sw' }, list.map(([v, n, c]) => h('button', { id: id('s'), title: n, style: 'background:' + c, aria: { label: n, pressed: v === cur }, onclick: () => on(v) })),
    custom && h('label', { className: mine ? 'on' : '', title: 'Mix your own colour', style: mine ? 'background:' + cur : '' }, h('span', {}, '+'), h('input', { type: 'color', id: id('s'), value: cur[0] === '#' ? cur : '#7a4a6e', aria: { label: 'Mix your own colour' }, onchange: e => on(e.target.value) })));
}
const thumb = (ch, crop, w, hh, face) => { const c = h('canvas', { width: crop[2], height: crop[3] }); c.getContext('2d').drawImage(frame(ch, 2, 0, S().season, face), -crop[0], -crop[1]); if (w) { c.style.width = w + 'px'; c.style.height = hh + 'px'; } return c; };
const tiles = (list, cur, on, make, crop, cls = '') => h('div', { className: 'faces ' + cls }, list.map(([v, t]) => h('button', { id: id('f'), title: t, aria: { pressed: v === cur, label: t }, onclick: () => on(v) }, thumb(make(v), crop), cls && h('span', {}, t))));
const HEAD = [16, 6, 32, 34], BODY = [12, 28, 40, 40];
const field = (t, el) => h('label', { className: 'field' }, t, el);
const text = (key, val, on, ph = '', max = 24) => h('input', { type: 'text', id: key, value: val, placeholder: ph, maxLength: max, autocomplete: 'off', spellcheck: false, oninput: e => on(e.target.value) });
function slider(t, val, words, on, ends, range = [0, 100, 1]) {
  const out = h('span', {}, words(val)), key = id('r');
  return h('div', { className: 'slide' }, h('label', { htmlFor: key }, h('b', {}, t, out)), h('input', { type: 'range', id: key, min: range[0], max: range[1], step: range[2], value: val, oninput: e => { out.textContent = words(+e.target.value); set(() => on(+e.target.value), false); } }), ends && h('div', { className: 'ends' }, h('span', {}, ends[0]), h('span', {}, ends[1])));
}
const band = (...w) => v => w[Math.min(w.length - 1, Math.floor(v / 100 * w.length))];
const me = () => ({ look: S().look, uniform: S().uniform });
const withLook = o => ({ look: { ...S().look, ...o }, uniform: S().uniform });
const withUni = o => ({ look: S().look, uniform: { ...S().uniform, ...o } });
const undoRow = fn => h('div', { className: 'row' }, h('button', { id: 'shuffle', onclick: () => look(fn) }, 'Surprise me'), h('button', { id: 'undo', disabled: !undo.length, onclick: () => { const [a, b] = JSON.parse(undo.pop()); set(s => { s.look = a; s.uniform = b; }); } }, 'Undo'));

/** A name from the list, with a button for another one. Every name here is recorded, so people can say it out loud. */
function nameRow(tok, label) {
  const now = M.nameOf(tok), show = n => `${n[1]} (${n[3]})`;
  return h('div', { className: 'sub' }, h('span', {}, label, h('small', {}, now[2])), h('div', { className: 'row' }, h('select', { id: 'nm-' + tok, aria: { label }, onchange: e => set(() => M.setName(tok, e.target.value)) }, M.nameList(tok).map(n => h('option', { value: n[1], selected: n[1] === now[1] }, show(n)))), h('button', { id: 'rr-' + tok, title: 'Another name', aria: { label: `Another name for ${label}` }, onclick: () => set(() => M.reroll(tok)) }, 'Reroll')));
}
const GIVEN = { girl: 'Alice Amy Anna Charlotte Chloe Ella Emily Emma Eva Grace Hannah Isabella Jessica Kate Laura Lily Lucy Maya Megan Mia Olivia Rachel Sarah Sophia Sophie Zoe', boy: 'Alexander Andrew Ben Charlie Daniel David Ethan George Harry Jack Jacob James Joshua Leo Liam Lucas Luke Matthew Max Noah Oliver Oscar Ryan Thomas William Sam' }, FAMILY = 'Taylor Bennett Carter Dawson Ellis Foster Grant Hayes Irwin Jensen Keller Lawson Morgan Novak Owens Parker Quinn Reyes Silva Turner Varga Walsh Young Khan Rossi Laurent'.split(' ');
const other = (list, now) => M.pick(list.filter(n => n !== now));

/* ---- steps ---- */
const begin = () => { set(s => firstDraw(s), false); return import('./week.js').then(w => w.start()).catch(e => { console.error(e); toast('The story could not load. Refresh the page and try again.'); }); };
let ttNote = '', feet = 'out', outfit = 'home';
const STEPS = [
['You', () => {
  const s = S(), l = s.look, m = s.me, kana = text('kana', m.kana, v => set(() => { m.kana = v; m.kanaTouched = !!v; }, false), 'アレックス');
  const guess = () => { if (!m.kanaTouched) { m.kana = M.toKatakana(m.first); kana.value = m.kana; } };
  const days = new Date(2024, m.month, 0).getDate();
  return [h('h2', {}, 'Who are you?'), S().far < STEPS.length - 1 && h('details', { className: 'carry' }, h('summary', {}, 'Carry on from a save, such as one from the web version'), h('div', { className: 'row' }, ...openButtons())), undoRow(M.shuffleLook),
    ...sect('Play as', chips([['girl', 'A girl'], ['boy', 'A boy']], l.gender, g => look(s => setGender(s, g)))),
    ...sect('Your name', h('div', { className: 'row', style: 'margin-bottom:10px' }, h('button', { id: 'rr-first', onclick: () => set(s => { const m = s.me; m.first = other(GIVEN[s.look.gender].split(' '), m.first); m.kana = M.toKatakana(m.first); m.kanaTouched = false; }) }, 'Another first name'), h('button', { id: 'rr-last', onclick: () => set(s => { s.me.last = other(FAMILY, s.me.last); }) }, 'Another family name')), h('div', { className: 'fields' }, field('First name', text('first', m.first, v => set(() => { m.first = v; guess(); }, false), 'Alex')), field('Family name', text('last', m.last, v => set(() => { m.last = v; }, false), 'Taylor')), field('First name in katakana', kana), field('Where you’re from', text('from', m.from, v => set(() => { m.from = v; }, false), 'London')),
      field('Birthday', h('div', { className: 'row', style: 'flex-wrap:nowrap' }, h('select', { id: 'month', aria: { label: 'Month' }, onchange: e => set(() => { m.month = +e.target.value; m.day = Math.min(m.day, new Date(2024, m.month, 0).getDate()); }) }, 'January February March April May June July August September October November December'.split(' ').map((n, i) => h('option', { value: i + 1, selected: i + 1 === m.month }, n))), h('select', { id: 'day', style: 'width:84px;flex:none', aria: { label: 'Day' }, onchange: e => set(() => { m.day = +e.target.value; }, false) }, Array.from({ length: days }, (_, i) => h('option', { value: i + 1, selected: i + 1 === m.day }, i + 1)))))),
      h('p', { className: 'note', style: 'margin-top:8px' }, 'The katakana is a guess from the spelling. Change it if your name sounds different.')),
    ...sect('Skin', swatches('skin', l.skin, v => look(s => s.look.skin = v), false)),
    ...sect('Eyes', swatches('eye', l.eyes, v => look(s => s.look.eyes = v), false)),
    ...sect('Eyebrows', chips([['thin', 'Thin'], ['thick', 'Thick'], ['none', 'Hidden']], l.brows, v => look(s => s.look.brows = v))),
    ...sect('Hair colour', swatches('hair', l.hairColor, v => look(s => s.look.hairColor = v), false), !['black', 'dark_gray'].includes(l.hairColor) && h('p', { className: 'note', style: 'margin-top:8px' }, 'This is your natural colour, so it’s fine at school. Most students there have black hair, so a teacher may ask about it once.')),
    ...sect('Hairstyle, ' + HAIR.find(x => x[0] === l.hair)[1].toLowerCase(), tiles(HAIR, l.hair, v => look(s => s.look.hair = v), v => withLook({ hair: v }), HEAD)),
    HAIR.find(x => x[0] === l.hair)[0] === 'long_tied' && sect('Hair tie', swatches('cloth', l.tieColor, v => look(s => s.look.tieColor = v))),
    ...sect('Glasses', chips([['none', 'None'], ['glasses', 'Full frames'], ['halfmoon', 'Half-moon']], l.glasses, v => look(s => s.look.glasses = v))),
    l.glasses === 'glasses' && h('div', { style: 'margin-top:8px' }, chips([['clear', 'Clear lenses'], ['tinted', 'Tinted lenses']], l.lens, v => look(s => s.look.lens = v))),
    l.glasses !== 'none' && h('div', { style: 'margin-top:8px' }, swatches('cloth', l.glassesColor, v => look(s => s.look.glassesColor = v))),
    ...sect('Headband and earrings', h('div', { className: 'row' }, h('button', { id: 'band', aria: { pressed: l.band }, onclick: () => look(s => s.look.band = !s.look.band) }, 'Headband'), h('button', { id: 'studs', aria: { pressed: l.studs }, onclick: () => look(s => s.look.studs = !s.look.studs) }, 'Earrings'))), (M.bending(s).includes('studs') || M.bending(s).includes('band')) && AGAINST(l.studs && !s.school.allow.studs ? 'studs' : 'band'),
    l.band && h('div', { style: 'margin-top:8px' }, swatches('cloth', l.bandColor, v => look(s => s.look.bandColor = v))),
  ].flat(); }],
['Story', () => {
  const s = S();
  return [h('h2', {}, 'How did you get here?'), cards(C.PATHS, s.path, v => set(s => s.path = v), v => C.PATHS.find(p => p[0] === v)[3] ? FIRST() : LATER()),
    ...(s.path === 'one' ? sect('When the exchange year ends', cards(C.ENDINGS, s.ending, v => set(s => s.ending = v), () => null), h('p', { className: 'note', style: 'margin-top:8px' }, 'Nothing is locked in. You can change your mind right up to the last day.')) : []),
    ...sect('Why Japan?', chips(C.REASONS, s.reason, v => set(s => s.reason = v))),
    ...sect('When you arrive', cards([['april', 'In April, with everyone else', 'The start of the Japanese school year. You go to the entrance ceremony, and nobody knows anybody yet'], ['july', 'In July, just before the summer', 'You move to the school as a new student and join it properly. Two weeks of lessons, then the whole summer: festivals, clubs and the trip up north'], ['september', 'In September, after the summer', 'The second term. Most exchange students from Europe and America arrive now, and the class already knows each other']], s.story.start, v => { if (s.story.day + s.story.step > 0) { toast('Your story has already begun. To change this, start the story again from the notebook.'); return; } set(s => s.story.start = v); })),
    ...sect('Official club matches', chips([[false, 'Wait, as in real life'], [true, 'Skip the wait']], s.rules.skipWait, v => set(s => s.rules.skipWait = v)), h('p', { className: 'note', style: 'margin-top:8px' }, C.WAITING)),
    ...sect('Your year', cards([['1', 'First year, class 1-1', s.story.start === 'april' ? 'Everyone starts here, at 15' : 'You join halfway through the year'], ['2', 'Second year', 'Join a class that already knows each other'], ['3', 'Third year', 'Exams, last festivals and graduation']], '1', v => { if (v !== '1') toast('Starting later comes in a future update. For now everyone starts in first year.'); }, v => v === '1' ? FIRST() : LATER()))]; }],
['Family', () => {
  const s = S(), H = s.home, host = M.hasHost(s), L = H.sibLook, sl = (k) => v => set(s => s.home.sibLook[k] = v), fam = host ? 'host ' : '', kids = H.kids, two = H.parents === 'both';
  const job = p => sect(`${p === 'mum' ? 'Mum' : 'Dad'}’s job`, h('select', { id: 'job-' + p, aria: { label: `${p === 'mum' ? 'Mum' : 'Dad'}’s job` }, onchange: e => set(s => s.home.jobs[p] = e.target.value) }, C.JOBS.map(j => h('option', { value: j[0], selected: H.jobs[p] === j[0] }, `${j[1]} ${p === 'dad' && j[3] || j[2]}`))));
  const add = (g, age, t) => h('button', { id: `k-${age}-${g}`, disabled: kids.length >= 4 || kids.filter(k => k.age === age).length >= 2, onclick: () => set(s => s.home.kids.push({ g, age })) }, '+ ' + t);
  return [h('h2', {}, host ? 'Your host family' : 'Your family'), !host && h('p', { className: 'note' }, 'In this story your own parents will speak English at home, and need your help with Japanese outside. That story is still being written.'),
    ...sect(host ? 'Your host parents' : 'Your parents', chips([['both', 'Mum and dad'], ['mum', 'Mum'], ['dad', 'Dad'], ['grand', 'Grandma, on her own']], H.parents, v => set(s => s.home.parents = v))),
    ...(host && H.parents !== 'grand' ? [...(H.parents !== 'dad' ? job('mum') : []), ...(H.parents !== 'mum' ? job('dad') : []), h('p', { className: 'note', style: 'margin-top:8px' }, 'In most Japanese families today both parents work. They’ll tell you about their job when you meet.')] : []),
    ...sect('Grandparents who live with them', h('p', {}, 'Many Japanese homes have three generations. Choose as many as you like.'), h('div', { className: 'row' }, [['mumf', 'Mum’s mother'], ['mumm', 'Mum’s father'], ['dadf', 'Dad’s mother'], ['dadm', 'Dad’s father']].filter(([k]) => H.parents !== 'grand' || k === 'mumm').map(([k, t]) => h('button', { id: 'g-' + k, aria: { pressed: H.grands.includes(k) }, onclick: () => set(s => { const G = s.home.grands; s.home.grands = G.includes(k) ? G.filter(x => x !== k) : [...G, k]; }) }, H.parents === 'grand' ? 'Grandpa too' : t)))),
    ...sect('Their names', h('div', { className: 'subs' }, host && nameRow('F', 'Family name'), H.parents !== 'dad' && H.parents !== 'grand' && nameRow('MUM', 'Mum'), H.parents !== 'mum' && H.parents !== 'grand' && nameRow('DAD', 'Dad'), H.parents === 'grand' && nameRow('GMA', 'Grandma'), M.grands(s).map(g => nameRow(g.toUpperCase(), `${g[1] === 'm' ? 'Grandma' : 'Grandpa'}${H.parents === 'grand' ? '' : `, ${g[2] === 'a' ? 'mum' : 'dad'}’s side`}`)))),
    ...(host ? sect('What you call them', cards([['ja', 'Like family', 'お母さん (mum), お父さん (dad), おばあちゃん (grandma). The usual way in a homestay'], ['west', 'First name and さん', ['MUM', 'DAD', 'GMA'].map(k => { const n = M.nameOf(k); return `${n[1]}さん (${n[3]}-san)`; }).join(', ')]], H.address, v => set(s => s.home.address = v)), h('p', { className: 'note', style: 'margin-top:8px' }, 'Each of them asks you on your first evening, and both answers are right. This is where you start from, and you can change it for each person in the notebook.')) : []),
    ...sect(host ? 'A host brother or sister' : 'A brother or sister', h('p', {}, 'The one your age, who goes to school with you. They’re family, so they’re never a romance.'),
      chips([['none', 'Nobody'], ...(s.school.mix === 'boys' ? [] : [['girl', 'A ' + fam + 'sister']]), ...(s.school.mix === 'girls' ? [] : [['boy', 'A ' + fam + 'brother']])], H.sibling ? L.gender : 'none', v => set(s => { s.home.sibling = v !== 'none'; if (v !== 'none' && v !== s.home.sibLook.gender) M.setSibling(s, v); }))),
    ...(!H.sibling ? [] : [
      h('div', { className: 'fields', style: 'margin-top:14px' }, field('Name', text('sibn', H.sibName, v => set(() => { H.sibName = v; H.sibKana = host ? H.sibKana : M.toKatakana(v); }, false))), field('In Japanese', text('sibk', H.sibKana, v => set(() => { H.sibKana = v; }, false)))), h('div', { className: 'row', style: 'margin-top:8px' }, h('button', { id: 'rr-S', onclick: () => set(s => { const g = L.gender === 'girl' ? 'f' : 'm', n = M.pick(NAMES.S.filter(x => x[0] === g && x[3] !== H.sibName)); H.sibName = n[3]; H.sibKana = n[2]; }) }, 'Another name')), !NAMES.S.some(n => n[2] === H.sibKana || n[1] === H.sibKana) && h('p', { className: 'note', style: 'margin-top:8px' }, 'You’ve typed a name of your own. People will say it on screen, and leave it out when they speak.'),
      ...sect('Your class', chips([['same', 'Same class as you'], ['other', 'Next class along']], H.sibClass, v => set(s => s.home.sibClass = v))),
      ...sect('Their hair', tiles(HAIR, L.hair, sl('hair'), v => ({ look: { ...L, hair: v }, uniform: M.sibling(s).uniform }), HEAD), h('div', { style: 'margin-top:8px' }, swatches('hair', L.hairColor, sl('hairColor'), false))),
      ...sect('Their skin and eyes', swatches('skin', L.skin, sl('skin'), false), h('div', { style: 'margin-top:8px' }, swatches('eye', L.eyes, sl('eyes'), false))),
      ...sect('Their glasses', chips([['none', 'None'], ['glasses', 'Full frames'], ['halfmoon', 'Half-moon']], L.glasses, sl('glasses')))]),
    ...sect('Older and younger children', h('p', {}, 'Add up to four, two older and two younger. You’ll hear お姉ちゃん (big sister) and お兄ちゃん (big brother) at home, and learn who uses which.'),
      h('div', { className: 'row' }, add('girl', 'older', 'Older sister'), add('boy', 'older', 'Older brother'), add('girl', 'younger', 'Younger sister'), add('boy', 'younger', 'Younger brother')),
      kids.length ? h('div', { className: 'subs', style: 'margin-top:8px' }, kids.map((k, i) => { const tok = { older: ['O', 'o'], younger: ['Y', 'y'] }[k.age][kids.slice(0, i).filter(x => x.age === k.age).length]; return h('div', { className: 'sub' }, h('span', {}, `${k.age === 'older' ? 'Older' : 'Younger'} ${k.g === 'girl' ? 'sister' : 'brother'}`, h('small', { lang: 'ja' }, k.age === 'older' ? (k.g === 'girl' ? 'お姉ちゃん' : 'お兄ちゃん') : (k.g === 'girl' ? '妹' : '弟'))), h('button', { id: 'kx' + i, onclick: () => set(s => s.home.kids.splice(i, 1)) }, 'Remove'), nameRow(tok, 'Name')); })) : h('p', { className: 'note', style: 'margin-top:8px' }, 'None yet.')),
    ...(host ? [...sect('Their house', chips(C.SIZES, H.size, v => set(s => s.home.size = v)), h('p', { className: 'note', style: 'margin-top:8px' }, `${M.household(s)} people live there, counting you. ${H.size === 'auto' ? 'So it’s a ' + M.houseSize(s) + ' house.' : ''}`)),
      ...sect('Your room', M.canShare(s) ? chips([['own', 'Your own room'], ['share', `Share with ${H.sibName || 'your host ' + (L.gender === 'girl' ? 'sister' : 'brother')}`]], H.room, v => set(s => s.home.room = v)) : h('p', { className: 'note' }, H.sibling ? `You have your own room. Sharing is only offered with a host ${s.look.gender === 'girl' ? 'sister' : 'brother'}.` : 'You have your own room.'))] : [])]; }],
['School', () => {
  const s = S(), c = s.school, g = s.look.gender, single = g === 'girl' ? 'girls' : 'boys';
  return [h('h2', {}, 'Pick your school'), h('p', {}, 'High school in Japan lasts three years, usually from age 15 to 18. The year starts in April.'),
    ...sect('Who runs it', cards([['private', 'Private', 'Its own style and traditions, often stricter about uniform'], ['public', 'Public', 'Run by the city or prefecture, with lower fees']], c.type, v => { if (v === s.school.type) return; remember(); set(s => M.setType(s, v)); toast('Uniform and rules set to this school’s usual ones.'); })),
    ...sect('Who goes there', cards([['coed', 'Mixed', 'Girls and boys together'], [single, g === 'girl' ? 'Girls’ school' : 'Boys’ school', 'Only ' + single + ', including any host sibling']], c.mix, v => set(s => s.school.mix = v)),
      c.type === 'public' && c.mix !== 'coed' && h('p', { className: 'note', style: 'margin-top:8px' }, 'Public single-sex high schools are real but rare. Most are in prefectures north of Tokyo, so this one bends reality a little.')),
    ...sect('Kind of course', cards(C.COURSES.map(([a, b, j, d]) => [a, b + ' ' + j, d]), c.course, v => set(s => s.school.course = v))),
    ...sect('School rules', h('p', { className: 'note' }, 'These start the way they often are in Japan, which is strict. Every school is different, so change them if you like. If you bend one, a teacher mentions it once and that’s the end of it, unless you say it can get you into trouble.'),
      h('div', { className: 'row', style: 'margin-bottom:8px' }, [[c.type, 'Usual for this school'], ['strict', 'Very strict'], ['relaxed', 'Relaxed']].map(([k, t]) => h('button', { id: 'r-' + k, aria: { pressed: JSON.stringify(M.usual(k)) === JSON.stringify(c.allow) }, onclick: () => set(s => s.school.allow = M.usual(k)) }, t))),
      h('div', { className: 'subs' }, C.RULES.map(x => h('div', { className: 'sub' }, h('span', {}, x[1]), h('div', { className: 'row' }, h('button', { id: 'al-' + x[0], aria: { pressed: !!c.allow[x[0]] }, onclick: () => set(s => s.school.allow[x[0]] = !s.school.allow[x[0]]) }, c.allow[x[0]] ? 'Allowed' : 'Not allowed'),
        !c.allow[x[0]] && !['dye', 'job'].includes(x[0]) && h('button', { id: 'tr-' + x[0], aria: { pressed: !!c.trouble[x[0]] }, onclick: () => set(s => s.school.trouble[x[0]] = !s.school.trouble[x[0]]) }, c.trouble[x[0]] ? 'I can get into trouble' : 'I won’t get into trouble'))))),
      h('p', { className: 'note', style: 'margin-top:8px' }, 'Trouble means a talk with your teacher, then cleaning the classroom, then a written apology. It never ends the game, and it’s never about your Japanese. Other students get told off sometimes, whatever you choose here.'),
      h('p', { className: 'note', style: 'margin-top:8px' }, 'Your own natural hair colour is always fine, whatever it is.')),
    ...sect('How big it is', cards(C.SIZE.map(z => [z[0], z[1], `${z[2]} classes in each year, about ${z[2] * 120} students in all. ${z[3]}`]), c.size, v => set(s => s.school.size = v)), h('p', { className: 'note', style: 'margin-top:8px' }, 'About 40 students in each class. In Tokyo, public and private schools are much the same size on average.')),
    ...sect('Clubs', clubPanel(s, () => set(() => {}))),
    ...sect('Your homeroom teacher', chips([['f', `Ms ${M.nameOf('T')[3]}`], ['m', `Mr ${M.nameOf('T')[3]}`]], c.teacher, v => set(s => s.school.teacher = v)), h('p', { className: 'note', style: 'margin-top:8px' }, `Students say ${M.nameOf('T')[1]}先生 (${M.nameOf('T')[3]}-sensei) either way. You can choose their voice on the Voices page.`)),
    ...sect('Names at school', h('div', { className: 'subs' }, nameRow('T', 'Homeroom teacher'), nameRow('N', 'Japanese class teacher'), nameRow('A', 'The friend who sits by you'), nameRow('B', 'The friend you meet at the lockers'), nameRow('H', 'History teacher'), nameRow('C', 'Cooking teacher'), nameRow('K', '国語 teacher'), nameRow('P', 'An older student'))),
    ...sect('School name', h('div', { className: 'fields' }, field('In Japanese', text('sja', c.ja, v => set(() => { c.ja = v; paintName(); }, false), '', 24)), field('In English', text('sname', c.name, v => set(() => { c.name = v; paintName(); }, false), '', 40))),
      h('p', { style: 'margin-top:12px' }, 'In the game it reads: ', h('b', { id: 'sfull' }, M.schoolName(s))), chips([['both', 'Japanese (English)'], ['ja', 'Japanese only'], ['en', 'English only']], c.show, v => set(s => s.school.show = v)), h('div', { className: 'row', style: 'margin-top:8px' }, h('button', { id: 'sugg', onclick: () => set(s => { const i = C.SCHOOL_NAMES.findIndex(n => n[0] === s.school.name), n = C.SCHOOL_NAMES[(i + 1) % C.SCHOOL_NAMES.length]; s.school.name = n[0]; s.school.ja = n[1]; }) }, 'Another name')), h('p', { className: 'note', style: 'margin-top:8px' }, 'These names are made up for the game.'))]; }],
['Uniform', () => {
  const s = S(), u = s.uniform, q = u.sum, sum = s.season === 'summer', edit = fn => look(s => { if (s.partner < 0) s.partner = 0; fn(s.uniform); }), U = k => v => edit(u => u[k] = v), Q = k => v => edit(u => u.sum[k] = v), own = k => v => look(s => s.uniform[k] = v);
  const col = (t, k) => sect(t, swatches('cloth', u[k], U(k))), coed = s.school.mix === 'coed', skirt = u.bottom.startsWith('skirt'), bend = M.bending(s), wear = s.look.gender;
  const season = chips([['winter', 'Winter uniform'], ['summer', 'Summer uniform']], s.season, v => set(s => s.season = v));
  const intro = [h('h2', {}, 'Your uniform'), h('p', {}, (coed ? `This is what every ${wear} at your school wears. The ${M.other(wear)}s’ version matches it.` : 'Everyone at your school wears this too.')),
    ...sect('Start from a school set', cards(C.SETS[s.school.type].map(x => [x[0], x[1], x[2]]), s.partner < 0 ? s.school.set : '', v => look(s => M.wearSet(s, v))), h('p', { className: 'note', style: 'margin-top:8px' }, `These are the usual sets for a ${s.school.type} school in the game. Change anything below to make your own.`)),
    undoRow(M.shuffleUniform), coed && h('div', { className: 'row', style: 'margin-top:8px' }, h('button', { id: 'pair', onclick: () => set(s => s.partner = (s.partner + 1) % 3) }, `Try another match for the ${M.other(wear)}s`)),
    ...sect('Season', season, h('p', { className: 'note', style: 'margin-top:8px' }, 'Schools change to summer uniform in June and back in October. ' + (s.story.start === 'april' ? 'Your story starts in April, so you’ll wear winter first.' : `Your story starts in ${s.story.start === 'july' ? 'July' : 'September'}, so you’ll wear summer first.`)))];
  if (sum) return [...intro,
    ...(u.top === 'sailor' ? sect('Summer collar', swatches('cloth', q.main || u.main, Q('main'))) : sect('Over the shirt', chips([['none', 'Nothing'], ['vest', 'Knit vest'], ['blazer', 'Blazer']], q.over, Q('over')), q.over === 'blazer' && h('div', { style: 'margin-top:8px' }, chips([[true, 'Wear it'], [false, 'Leave it off']], q.on !== false, v => look(s => s.uniform.sum.on = v))), q.over === 'blazer' && u.top === 'blazer' && q.on !== false && h('div', { style: 'margin-top:8px' }, chips([[false, 'Buttoned'], [true, 'Open']], u.open, own('open'))), q.over !== 'none' && h('div', { style: 'margin-top:8px' }, swatches('cloth', q.main || u.main, Q('main'))))),
    ...sect(u.top === 'sailor' ? 'Summer top' : 'Short-sleeved shirt', swatches('cloth', q.shirt, Q('shirt'))),
    ...(u.neck === 'none' ? [] : sect('Tie or ribbon in the heat', chips([[true, 'Keep it on'], [false, 'Leave it off']], q.neck, Q('neck')))),
    ...sect(skirt ? 'Summer skirt colour' : 'Summer trouser colour', h('div', { className: 'row', style: 'margin-bottom:8px' }, h('button', { id: 'samecol', aria: { pressed: !q.bottomColor }, onclick: () => Q('bottomColor')('') }, 'Same as winter')), swatches('cloth', q.bottomColor || '', Q('bottomColor')))];
  return [...intro,
    ...sect('Top', tiles(C.TOPS, u.top, v => edit(u => { if (v === 'sailor' && u.top !== 'sailor') Object.assign(u, { accent: C.CLOTH.White, neck: 'scarf' }); if (v !== 'sailor' && u.top === 'sailor') Object.assign(u, { accent: C.CLOTH.Mustard, neck: 'necktie' }); u.top = v; }), v => withUni({ top: v, ...(v === 'sailor' && u.top !== 'sailor' ? { accent: C.CLOTH.White, neck: 'scarf' } : {}) }), BODY, 'wear')),
    u.top === 'blazer' && [h('h3', {}, 'How you wear the blazer'), tiles([[false, 'Buttoned'], [true, 'Open']], u.open, own('open'), v => withUni({ open: v }), BODY, 'wear'), bend.includes('open') && AGAINST('open')],
    ...(u.top !== 'shirt' ? col(u.top === 'sailor' ? 'Collar and top' : 'Colour', 'main') : []),
    ...(['sailor', 'gakuran', 'blazer'].includes(u.top) ? col(u.top === 'sailor' ? 'Collar stripe' : u.top === 'gakuran' ? 'Buttons' : 'Buttons and badge', 'accent') : []),
    ...(u.top === 'gakuran' ? [] : [...sect('At the neck', tiles(C.NECKS, u.neck, U('neck'), v => withUni({ neck: v }), BODY, 'wear')),
      ...(u.neck === 'none' ? [] : [...col('Its colour', 'neckColor'), h('div', { className: 'row', style: 'margin-top:8px' }, h('button', { id: 'stripe', aria: { pressed: u.neckStripe }, onclick: () => U('neckStripe')(!u.neckStripe) }, 'Striped')), u.neckStripe && h('div', { style: 'margin-top:8px' }, swatches('cloth', u.neckColor2, U('neckColor2')))])]),
    ...col('Shirt', 'shirt'),
    ...sect('Bottoms', tiles(C.BOTTOMS, u.bottom, v => (v.startsWith('skirt') && skirt ? own : U)('bottom')(v), v => withUni({ bottom: v }), BODY, 'wear'), u.bottom === 'skirt_short' && h('p', { className: 'note', style: 'margin-top:8px' }, s.school.allow.skirt ? 'Plenty of students wear it this length, and your school is fine with it.' : 'Your school’s rule says around the knee, but plenty of students wear it shorter. A teacher may mention it now and then.'), h('p', { className: 'note', style: 'margin-top:8px' }, 'Many Japanese schools now let any student choose trousers or a skirt.')),
    ...col(skirt ? 'Skirt colour' : 'Colour', 'bottomColor'), ...sect('Pattern', tiles(C.PATTERNS, u.pattern, U('pattern'), v => withUni({ pattern: v }), BODY, 'wear')), ...(u.pattern === 'plain' ? [] : col('Pattern colour', 'patternColor')),
    ...sect('Tights', chips([[false, 'No tights'], [true, 'Tights']], !!u.tights, own('tights')), h('p', { className: 'note', style: 'margin-top:8px' }, 'Winter uniform only. You can wear them with or without socks.'), u.tights && swatches('cloth', u.tightsColor || '#23232b', own('tightsColor'))),
    ...sect('Socks', chips([['socks_high', 'Knee socks'], ['socks_ankle', 'Ankle socks'], ['none', u.tights ? 'No socks' : 'Hidden']], u.socks, own('socks'))), ...(u.socks === 'none' ? [] : [h('div', { style: 'margin-top:8px' }, swatches('cloth', u.socksColor, U('socksColor')))]),
    ...sect('Your own shoes, for outside', h('p', { className: 'note' }, 'You wear these to and from school.'), chips([['loafers', 'Loafers'], ['trainers', 'Trainers']], u.shoes, v => { feet = 'out'; own('shoes')(v); }), bend.includes('shoes') && AGAINST('shoes'), h('div', { style: 'margin-top:8px' }, swatches('cloth', u.shoesColor, v => { feet = 'out'; own('shoesColor')(v); }))),
    ...sect('Indoor school shoes', h('p', { className: 'note' }, 'Called uwabaki (上履き). You change into them at the shoe lockers when you arrive. White is the usual colour.'), chips([['loafers', 'Slip-ons'], ['trainers', 'Trainers']], u.inShoes, v => { feet = 'in'; own('inShoes')(v); }), h('div', { style: 'margin-top:8px' }, swatches('cloth', u.inColor, v => { feet = 'in'; own('inColor')(v); }))),
    ...sect('Preview shoes', chips([['out', 'Outdoor'], ['in', 'Indoor']], feet, v => { feet = v; render(); })),
  ].flat(2); }],
['Clothes', () => {
  const s = S(), o = s.clothes[outfit], C1 = k => v => set(s => s.clothes[outfit][k] = v), knit = !['tee', 'shirt'].includes(o.top);
  return [h('h2', {}, 'Your own clothes'), h('p', {}, 'For evenings, bedtime and weekends. More can come later.'),
    chips([['home', 'At home'], ['sleep', 'Pyjamas'], ['out', 'Going out']], outfit, v => { outfit = v; render(); }),
    ...sect('Outfit', tiles(C.OUTFITS[outfit].map((x, i) => [i, x[0]]), o.id, i => set(s => s.clothes[outfit] = { ...structuredClone(C.OUTFITS[outfit][i][1]), id: i }), i => ({ look: s.look, uniform: C.OUTFITS[outfit][i][1] }), BODY, 'wear')),
    ...(knit ? sect('Top colour', swatches('cloth', o.main, C1('main'))) : []), ...sect(knit ? 'Shirt underneath' : 'Top colour', swatches('cloth', o.shirt, C1('shirt'))),
    ...sect(o.bottom.startsWith('skirt') ? 'Skirt colour' : 'Trouser colour', swatches('cloth', o.bottomColor, C1('bottomColor'))),
    ...(outfit === 'out' ? sect('Shoes', chips([['trainers', 'Trainers'], ['loafers', 'Loafers']], o.shoes, C1('shoes')), h('div', { style: 'margin-top:8px' }, swatches('cloth', o.shoesColor, C1('shoesColor')))) : [h('p', { className: 'note', style: 'margin-top:18px' }, 'You’re in socks here, because shoes come off at the front door.')])]; }],
['Getting there', () => {
  const s = S(), c = s.commute, w = M.way(s), t = M.commuteText(s), leg = { walk: 'Walk', cycle: 'Cycle', bus: 'Bus' }[c.leg], local = w.id === 'chuo', st = C.STATIONS[c.stops], train = w.legs || local && c.stops;
  const stop = (a, b) => h('div', { className: 'stop' }, h('i'), a, h('span', { lang: 'ja' }, b)), line = (k, txt) => h('div', { className: 'leg ' + k }, txt), en = ja => C.WAYS.find(x => x.ja === ja)?.name || C.STATIONS.find(x => x[1] === ja)?.[0] || CHANGES[ja] || '', A = M.area(), base = s.home.area === 'kichijoji', ways = waysFor(C.WAYS, s.home.area);
  const legs = w.legs?.flatMap((l, i) => { const at = l.stops.at(-1); return [line('train', l.min + ' min'), stop(en(at) || (i === w.legs.length - 1 ? w.name : ''), at)]; });
  const route = w.bus ? [line('walk', '3 min'), stop('Bus stop', 'バス停'), line('bus', w.bus + ' min'), stop('Bus stop', '高校前'), line('walk', c.endMin + ' min')] : [line(c.leg, c.legMin + ' min'), ...(w.legs ? [stop(A.name, A.ja), ...legs, line('walk', c.endMin + ' min')] : local && c.stops ? [stop('Kichijoji', '吉祥寺'), line('train', st[2] + ' min'), stop(st[0], st[1]), line('walk', c.endMin + ' min')] : [])];
  const near = !base ? ways.filter(x => x.near).map(x => [x.id, x.name, 'No train needed', x.ja]) : [0, 1, 2, 3, 4, 5].map(i => ['chuo' + i, i ? C.STATIONS[i][0] : 'In Kichijoji', i ? `${i} ${i > 1 ? 'stops' : 'stop'} on the JR Chuo-Sobu line` : 'No train needed', C.STATIONS[i][1]]), far = n => ways.filter(x => x.legs && x.changes === n).map(x => [x.id, x.name, x.legs.map(l => l.name).join(', then '), x.ja]), cur = local ? 'chuo' + c.stops : w.id, choose = v => set(s => { if (v.startsWith('chuo')) { s.commute.way = 'chuo'; s.commute.stops = +v.slice(4); } else s.commute.way = v; });
  return [h('h2', {}, `School is ${t.total} minutes away`), h('p', {}, `Home is in ${A.name}, in ${A.where}. Choose where you live, how far away school is, and how you travel. You can always skip the journey.`),
    ...sect('Where you live', (s.story.day || s.story.step) && h('p', { className: 'note' }, 'If you change this now, your family has moved house. Your friends, your class and everything you’ve done stay the same.'), cards(Object.entries(HOMES).map(([k, a]) => [k, a.title, a.text, a.ja === '白楽' ? '横浜・白楽' : a.ja]), s.home.area, v => set(s => { s.home.area = v; s.commute.way = HOMES[v].first; }))),
    h('div', { className: 'route', role: 'img', aria: { label: t.steps.map(x => x[1]).join(', then ') } }, stop('Home', '家'), ...route, stop('School', '学校')),
    ...sect('One train, or none', cards([...near, ...far(0)], cur, choose)), ...sect('One change', h('p', { className: 'note' }, 'You listen for your stop, get off, and follow the signs to the next line. The staff will help.'), cards(far(1), cur, choose)), ...sect('Two changes', cards(far(2), cur, choose)), ...sect('By bus', cards([['bus', 'Bus the whole way', 'Listen for your stop and press the button', 'バス']], cur, choose)),
    !w.bus && [h('h3', {}, train ? 'Getting to the station' : 'Getting to school'), cards(C.LEGS.map(l => l.slice(0, 2)), c.leg, v => set(s => s.commute.leg = v), v => C.LEGS.find(l => l[0] === v)[2] ? null : LATER()), h('div', { style: 'height:18px' }), slider(leg + (train ? ' to the station' : ' to school'), c.legMin, v => v + ' minutes', v => { c.legMin = v; cancelAnimationFrame(slider.r); slider.r = requestAnimationFrame(paintRoute); }, null, [2, 25, 1])],
    (train || w.bus) && slider('Walk at the other end', c.endMin, v => v + ' minutes', v => { c.endMin = v; paintRoute(); }, null, [2, 20, 1]),
    h('p', { className: 'note' }, 'Travel times are rounded and include a few minutes’ wait for each train.')].flat(2); }],
['Lessons', () => {
  const s = S(), L = s.lessons, D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const row = x => h('div', { className: 'sub' }, h('span', {}, x[1], h('small', { lang: 'ja' }, x[2] + (playable(x[0]) ? ` ・ about ${M.minutes(x[0])} min` : ''))), playable(x[0]) ? h('button', { id: 'p-' + x[0], aria: { pressed: !!L.play[x[0]] }, onclick: () => set(playAll(x[0], !L.play[x[0]])) }, L.play[x[0]] ? 'Playing' : 'Auto') : h('span', { className: 'note' }, 'Nothing to play yet'));
  const tog = (key, v, min, max) => set(s => { const a = s.lessons[key], i = a.indexOf(v); if (i >= 0) { if (a.length > min) a.splice(i, 1); else toast('Pick at least ' + min + '.'); } else if (a.length < max) a.push(v); else toast('You can pick up to ' + max + '. Turn one off first.'); });
  return [h('h2', {}, 'Your lessons'), h('p', {}, 'Choose what you play. In the rest, your character goes without you and you skip ahead. You can change all of this at any time in the notebook.'),
    h('h3', {}, 'Days you play'), h('div', { className: 'row' }, D.map((d, i) => h('button', { id: 'd' + i, aria: { pressed: L.days[i] }, onclick: () => set(s => s.lessons.days[i] = !s.lessons.days[i]) }, d))), h('p', { className: 'note', style: 'margin-top:8px' }, 'Other days fast-forward.'), h('p', { className: 'note' }, `There’s no school at weekends. You choose who to spend them with: your ${M.hasHost(s) ? 'host family' : 'family'}, ${s.home.sibling ? (s.home.sibName || 'your sibling') + ', ' : ''}or friends from school.`),
    ...sect('Japanese class, every weekday', h('p', { className: 'note' }, `A short class for exchange students with Ms ${M.nameOf('N')[3]}. It’s the one lesson you can’t skip. Tick as many topics as you like. She asks again each Friday, and you can change them at any time.`), h('div', { className: 'cards' }, FOCUS.map(f => h('button', { id: 'topic-' + f[0], aria: { pressed: L.topics.includes(f[0]) }, onclick: () => set(s => { const T = s.lessons.topics; s.lessons.topics = T.includes(f[0]) ? T.length > 1 ? T.filter(x => x !== f[0]) : T : [...T, f[0]]; }) }, h('span', {}, f[1]), h('small', {}, f[3]), h('small', { lang: 'ja' }, f[2])))),
      L.topics.length > 1 && h('div', { style: 'margin-top:10px' }, chips([['turns', 'A different one each day'], ['mix', 'A mix in every lesson']], L.blend, v => set(s => s.lessons.blend = v)))),
    ...sect('Your timetable', timetable(set)),
    ...sect('Subjects everyone takes', h('p', { className: 'note' }, 'Real schools spread these over three years. Here they share one week so you can try them all. 国語 is optional and hard: it’s what Japanese students study.'), h('div', { className: 'subs' }, C.CORE.map(row))),
    ...sect('Your sciences, two or three', h('div', { className: 'row' }, C.SCIENCES.map(x => h('button', { id: 's-' + x[0], aria: { pressed: L.sciences.includes(x[0]) }, onclick: () => tog('sciences', x[0], 2, 3) }, x[1])))),
    ...sect('Your art subject', chips(C.ARTS, L.art, v => set(s => s.lessons.art = v))),
    ...sect('Extra subjects, up to five', h('p', { className: 'note' }, 'Optional. Each one adds a seventh period on one day, and you pick the day under your timetable.'), h('div', { className: 'row' }, C.EXTRAS.map(x => h('button', { id: 'e-' + x[0], aria: { pressed: L.extras.includes(x[0]) }, onclick: () => tog('extras', x[0], 0, 5) }, x[1]))))]; }],
['Your Japanese', () => {
  const s = S(), j = s.jp, J = k => v => set(s => s.jp[k] = v), lv = v => C.LEVELS[v][1];
  return [h('h2', {}, 'Set your Japanese'), h('p', {}, 'Try the settings on this line. You can change all of them during the game.'), h('div', { id: 'sample' }),
    ...sect('How you’d like to learn', cards(PRESETS.map(p => p.slice(0, 3)), using(), v => set(s => usePreset(s, v))), h('p', { className: 'note', style: 'margin-top:8px' }, 'Each of these just sets the choices below, and you can mix your own.')),
    ...sect('Overall level', levelCards(C.LEVELS, j.level, v => set(s => setLevel(s, v))), covers(j.level), h('p', { className: 'note', style: 'margin-top:8px' }, 'The official test has five levels and no steps inside them. The steps are the game’s own, and step 1 is always the easiest. Each step changes how fast people talk and which kanji you see without help. From N4-1 up, what people say gets harder at every step, too.')),
    ...sect('Fine-tune it', slider('Listening', j.listen, lv, v => { j.listen = v; paintSample(); }, null, [0, C.LEVELS.length - 1, 1]), slider('Speaking and replying', j.speak, lv, v => { j.speak = v; }, null, [0, C.LEVELS.length - 1, 1]), slider('Reading', j.read, lv, v => { j.read = v; }, null, [0, C.LEVELS.length - 1, 1]), slider('How fast people talk', j.speed, v => v === 100 ? '100%, as people really talk' : v + '%', v => { j.speed = v; }, ['Slow and clear', 'Faster than natural'], [50, 140, 2])),
    ...sect('Hiragana', chips([['no', 'Teach me'], ['practise', 'Needs practice'], ['know', 'I know it']], j.hira, J('hira'))), ...sect('Katakana', chips([['no', 'Teach me'], ['practise', 'Needs practice'], ['know', 'I know it']], j.kata, J('kata'))),
    ...sect('Conversations', cards([['voice', 'Voice only', 'Listen first. Replay the line, or show the text when you need it'], ['both', 'Voice and text', 'Hear it and read it'], ['text', 'Text only', 'Quiet mode. You can still press play']], j.mode, J('mode'))),
    ...sect('Text is written in', chips([['romaji', 'Romaji'], ['kana', 'Hiragana and katakana'], ['kanji', 'With kanji']], j.script, J('script')), j.script === 'kanji' && h('div', { style: 'margin-top:16px' }, slider('Kanji I can read', j.kanji, v => v ? 'Up to ' + lv(v) : 'None yet', v => { j.kanji = v; paintSample(); }, null, [0, C.LEVELS.length - 1, 1]),
      h('p', { style: 'margin-bottom:6px' }, 'Harder kanji show as'), chips([['furigana', 'Kanji with small readings'], ['kana', 'Hiragana only']], j.above, J('above')),
      chips([['show', 'Readings always there'], ['hover', 'Readings hidden until I point']], j.ruby, J('ruby')), h('div', { className: 'row', style: 'margin:8px 0' }, h('button', { id: 'furi', aria: { pressed: j.furigana }, onclick: () => J('furigana')(!j.furigana) }, 'Readings on every kanji')),
      h('p', { className: 'note' }, 'The JLPT hasn’t published official kanji lists since 2010, so each level here is a close estimate.'))),
    ...sect('Pointing at a Japanese word shows', chips([['full', 'Reading and English'], ['reading', 'Only the reading'], ['off', 'Nothing']], j.hover, J('hover')), h('p', { className: 'note', style: 'margin-top:8px' }, 'This works on signs, menus and lessons too. Clicking a word always says it and shows what it means. On a phone, tap.')),
    ...sect('How I reply', h('p', { className: 'note' }, 'Tick as many as you like. They’re offered side by side.'), h('div', { className: 'cards' }, [['pick', 'Pick a reply', 'Choose from a few lines'], ['type', 'Type it', 'Romaji, Japanese, or English to be translated'], ['speak', 'Say it', 'Your speech becomes text. Check it, then press send. Your voice is never saved']].map(([k, t, d]) => h('button', { id: 'rep-' + k, aria: { pressed: j.replies.includes(k) }, onclick: () => set(s => { const R = s.jp.replies; s.jp.replies = R.includes(k) ? R.length > 1 ? R.filter(x => x !== k) : R : [...R, k]; }) }, h('span', {}, t), h('small', {}, d))))),
    ...sect('Colour the particles', chips([[true, 'On'], [false, 'Off']], j.tint, J('tint')), h('p', { className: 'note', style: 'margin-top:8px' }, 'は, を, に and the other small words are coloured by the job they do.')),
    ...sect('Hints', chips([[true, 'On'], [false, 'Off']], j.hints, J('hints'))),
    ...sect('Teach me as I play', chips([[true, 'On'], [false, 'Off']], j.teach, J('teach')), h('p', { className: 'note', style: 'margin-top:8px' }, 'A “Why?” button on lines and replies explains the words, particles and tenses. New grammar is shown just before you need it, and people say things more simply when you’re stuck.'))]; }],
['School life', () => {
  const s = S(), f = s.life;
  const preset = (p, c) => () => set(s => Object.assign(s.life, { popular: p, crush: c })), near = (p, c) => f.popular === p && f.crush === c;
  const pop = band('Hardly anyone knows your name', 'A few close friends', 'Well liked in your class', 'Known across your year', 'Everyone knows you'), cr = band('Nobody notices', 'One shy admirer, maybe', 'A crush now and then', 'Regular confessions', 'Letters in your shoe locker every week');
  return [h('h2', {}, 'What kind of school life?'), h('p', {}, 'Pick a starting point, or set the sliders yourself. The story stays mostly cosy and funny, with a little drama.'),
    h('div', { className: 'cards' }, [['Main character', 'Everything seems to happen around you', 90, 80], ['Sidekick', 'In the middle of it, not the centre', 50, 35], ['Background student', 'A quiet life with a few good friends', 12, 8]].map(([t, d, p, c]) => h('button', { id: id('c'), aria: { pressed: near(p, c) }, onclick: preset(p, c) }, t, h('small', {}, d)))),
    h('div', { style: 'height:22px' }), slider('Popularity', f.popular, pop, v => f.popular = v, ['Under the radar', 'School famous']), slider('Looks: how much people notice you', f.looks, band('You blend right in', 'A second glance now and then', 'People remember your face', 'Heads turn in the corridor', 'Everyone looks up when you walk in'), v => f.looks = v, ['Easy to miss', 'Hard to miss']), slider('How often people fall for you', f.crush, v => f.romance ? cr(v) : 'Romance is off', v => f.crush = v, ['Rarely', 'Constantly']),
    ...sect('Romance', chips([[true, 'Can happen'], [false, 'Friendship only']], f.romance, v => set(s => s.life.romance = v)), h('p', { className: 'note', style: 'margin-top:8px' }, 'Always optional and innocent, and only ever with students in your own school year.')),
    ...(f.romance ? sect('Who do you like?', chips([['boys', 'Boys'], ['girls', 'Girls'], ['both', 'Both'], ['none', 'No one'], ['unsure', 'Not sure yet']], f.likes, v => set(s => s.life.likes = v)), h('p', { className: 'note', style: 'margin-top:8px' }, 'You can change this at any time in the game. It only decides who could become a romance, and nobody at school treats you differently for it.')) : []),
    ...(f.romance ? sect('People may show they like you, and ask you out', chips([[true, 'Yes'], [false, 'No']], f.askme, v => set(s => s.life.askme = v))) : []),
    ...(f.romance ? sect('A relationship can end', chips([[true, 'Yes, rarely and kindly'], [false, 'Never']], f.endings, v => set(s => s.life.endings = v)), h('p', { className: 'note', style: 'margin-top:8px' }, 'Never because of a language mistake, and you stay friends.')) : []),
    ...sect('Your personality', h('p', { className: 'note' }, 'Everyone clicks with different people. This decides who warms to you quickly, and how it goes if you ever tell someone you like them.'), slider('Quiet or chatty', f.chatty, band('Very quiet', 'Quiet', 'In between', 'Chatty', 'Never stops talking'), v => f.chatty = v), slider('Serious or silly', f.silly, band('Very serious', 'Sensible', 'In between', 'Playful', 'Class clown'), v => f.silly = v), slider('Careful or bold', f.bold, band('Very careful', 'Careful', 'In between', 'Bold', 'Leaps first'), v => f.bold = v), slider('Straight-talking or gentle', f.kind, band('Very straight-talking', 'Straightforward', 'In between', 'Gentle', 'Kind to a fault'), v => f.kind = v)),
    ...sect('Luck', slider('How lucky you are', f.luck, band('It always rains on you', 'A bit unlucky', 'Ordinary luck', 'Often lucky', 'Four-leaf clovers find you'), v => f.luck = v), h('p', { className: 'note' }, 'Luck nudges matters of the heart, and how far you’ve gone if you fall asleep on the train.'))]; }],
['Voices', () => { firstDraw(); return [h('h2', {}, 'Choose their voices'), h('p', {}, 'Everyone gets a voice at random in each new game, always one that matches their gender. Hear them here, choose others, or leave this page as it is.'),
  ...shuffleRow(() => render()), ...voiceRows(people()), h('p', { className: 'note' }, 'Everyone else has one too. In the game, click a person to see their profile and change their voice, or open Notebook, then Voices.'), ...ownVoice(() => render())]; }],
['Student card', () => {
  const s = S(), t = M.commuteText(s), n = [s.me.first, s.me.last].filter(Boolean).join(' ') || 'Alex Taylor', subs = M.subjects(s), P = C.PATHS.find(p => p[0] === s.path);
  const rows = [['Course', C.COURSES.find(c => c[0] === s.school.course).slice(1, 3).join(' ')], ['School', (s.school.type === 'private' ? 'Private' : 'Public') + ', ' + { coed: 'mixed', girls: 'girls only', boys: 'boys only' }[s.school.mix]], ['Birthday', new Date(2024, s.me.month - 1, s.me.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })], ['Story', P[1]], ['Home', { both: 'Mum and dad', mum: 'Mum', dad: 'Dad', grand: 'Grandma' }[s.home.parents] + (M.grands(s).length ? `, ${M.grands(s).length} grandparent${M.grands(s).length > 1 ? 's' : ''}` : '') + (s.home.sibling ? ', ' + (s.home.sibName || 'a sibling') : '') + s.home.kids.map(k => `, ${k.age} ${k.g === 'girl' ? 'sister' : 'brother'}`).join('') + (M.hasHost(s) ? ' (host family)' : '')], ['Commute', t.steps.map(x => x[1]).join(', ')], ['You play', subs.filter(x => s.lessons.play[x[0]]).map(x => x[1]).join(', ') || 'No lessons yet'], ['Japanese', `${M.level(s)[1]}, ${{ voice: 'voice only', text: 'text only', both: 'voice and text' }[s.jp.mode]}`]];
  return [h('h2', {}, 'Welcome, ' + (s.me.first || 'Alex') + '!'), h('div', { className: 'id' }, h('div', { className: 'bar' }, h('span', { lang: 'ja' }, M.schoolName(s)), h('span', { lang: 'ja' }, '学生証')), thumb(me(), [17, 12, 30, 32]), h('dl', {}, h('div', { className: 'nm' }, n, h('br'), h('span', { lang: 'ja' }, s.me.kana || 'アレックス')), rows.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]))),
    h('p', {}, s.story.day || s.story.step ? 'Your character is saved on this device, and your story is waiting where you left it.' : `Your character is saved on this device. Your first week in ${M.area().name} starts here.`), h('div', { className: 'row' }, h('button', { id: 'begin', className: 'go', onclick: begin }, s.story.day || s.story.step ? 'Back to the story' : 'Start the story')),
    h('h3', {}, 'Save file'), saveButtons(), h('p', { className: 'note' }, 'The game saves by itself on this device. A file lets you carry on somewhere else: the same file opens in the browser and in the Windows app.'),
    h('details', { ontoggle: async e => { const d = e.target; if (!d.open || d.dataset.full) return; d.dataset.full = 1; try { d.append(...await creditsList()); } catch (x) { delete d.dataset.full; d.append(h('p', {}, 'The credits could not load. Close and open this to try again.')); } } }, h('summary', {}, 'Art, music, sound and map credits'), h('p', {}, creditsText())),
    h('div', { className: 'row', style: 'margin-top:24px' }, h('button', { id: 'again', onclick: e => { if (e.target.dataset.sure) { M.reset(); undo.length = 0; render(true); } else { e.target.dataset.sure = 1; e.target.textContent = 'Yes, erase this character'; } } }, 'Start again'))]; }],
];

/* ---- live bits ---- */
function paintRoute() { const old = document.querySelector('.route'); if (!old) return; const t = M.commuteText(S()), legs = old.querySelectorAll('.leg'); $('step').querySelector('h2').textContent = `School is ${t.total} minutes away`; t.steps.forEach((x, i) => legs[i].textContent = parseInt(x[1]) + ' min'); }
let shown = false, whole = false;
/** A real line from the story, at the player's level, to try the settings on. */
function paintSample() {
  const box = $('sample'); if (!box) return; const j = S().jp, line = lineFor(STORY.d1_lunch.find(x => x.t === 'say').lines), see = j.mode !== 'voice' || shown, ws = wordsOf(line.w, 'a'), hear = async slow => { if (!await say(clip(line, 'a'), slow)) toast('That voice could not play. Check your sound, then try again.'); };
  box.replaceChildren(h('div', { className: 'say' }, h('div', { className: 'who' }, LABEL.a() + ', a classmate'), h('p', { className: 'line', lang: 'ja' }, see ? lineNodes(ws, 'a') : '♪ ♪ ♪'), whole && h('div', { className: 'gloss', role: 'status' }, h('p', {}, en(line.en, 'a')), see && breakdown(ws, 'a')),
    h('div', { className: 'row' }, h('button', { id: 'play', onclick: () => hear() }, 'Play'), h('button', { id: 'slow', onclick: () => hear(true) }, 'Slowly'), j.mode === 'voice' && h('button', { id: 'show', aria: { pressed: shown }, onclick: () => { shown = !shown; paintSample(); } }, shown ? 'Hide Japanese' : 'Show Japanese'), h('button', { id: 'mean', aria: { pressed: whole }, onclick: () => { whole = !whole; paintSample(); } }, whole ? 'Hide English' : 'Show English'))));
}

/** The two-week version opens on one short page instead of the character pages, until the player asks for those. */
let quick = false;
const TOOLS = { set: (fn, redraw) => set(fn, redraw), begin: () => { S().far = STEPS.length - 1; begin(); }, all: () => { quick = false; S().far = 1; go(0); }, setLevel, setGender, presets: PRESETS, usePreset, using };
function render(top) {
  $('app').classList.toggle('quick', quick); if (quick) { const held = document.activeElement?.id, box = $('step'), y = box.scrollTop; $('tabs').replaceChildren(); $('foot').replaceChildren(); box.replaceChildren(...welcome(TOOLS)); box.scrollTop = top ? 0 : y; if (held) $(held)?.focus({ preventScroll: true }); return; }
  const st = S().step, keep = document.activeElement?.id, box = $('step'), y = box.scrollTop; uid = 0;
  $('tabs').replaceChildren(h('p', { id: 'where' }, `${st + 1} of ${STEPS.length}`, h('b', {}, STEPS[st][0])), h('div', { className: 'track' }, STEPS.map(([t], i) => { const b = h('button', { id: 'tab' + i, title: t, disabled: i > S().far, className: i < st ? 'done' : '', aria: { label: `${i + 1}. ${t}${i > S().far ? ', not reached yet' : ''}` }, onclick: () => go(i) }); if (i === st) b.setAttribute('aria-current', 'step'); return b; })));
  box.replaceChildren(...STEPS[st][1]().flat(3).filter(Boolean)); box.scrollTop = top ? 0 : y; if ($('sample')) paintSample();
  $('foot').replaceChildren(h('button', { id: 'back', disabled: !st, onclick: () => go(st - 1) }, 'Back'), st < STEPS.length - 1 ? h('button', { id: 'next', className: 'go', onclick: () => go(st + 1) }, 'Next: ' + (STEPS[st + 1][0] === 'Your Japanese' ? 'your Japanese' : STEPS[st + 1][0].toLowerCase())) : h('button', { id: 'edit', onclick: () => go(0) }, 'Change something'));
  $('season').textContent = S().season === 'winter' ? 'Winter' : 'Summer'; if (keep) $(keep)?.focus({ preventScroll: true });
}
function go(i) { set(s => s.step = i, false); render(true); $('step').scrollTop = 0; }

/* ---- the preview ---- */
let dir = 2, walking = false, last = 0; const ORDER = [2, 1, 0, 3], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(now) {
  if ($('app').hidden) return;
  const mine = () => s.step === 5 ? { look: s.look, uniform: outfit === 'out' ? s.clothes.out : M.inSocks(s.clothes[outfit]) } : s.step === 4 && feet === 'in' ? { ...me(), uniform: M.indoors(s.uniform) } : me(), s = S(), dt = Math.min(.05, (now - last) / 1000); last = now; const blink = !calm && now % 4200 < 130 ? 'closed' : '', people = [];
  const coed = s.school.mix === 'coed';
  if (s.step === 2 && s.home.sibling) people.push({ ch: M.sibling(s), x: .3, face: '' }, { ch: me(), x: -.3, face: blink });
  else if (s.step === 4 && coed) people.push({ ch: M.classmate(s), x: .32, face: '' }, { ch: mine(), x: -.28, face: blink });
  else people.push({ ch: mine(), x: 0, face: s.step === 11 && now % 3000 < 1500 ? 'happy' : blink });
  draw($('scene'), people, { row: ORDER[dir], walking, summer: s.season === 'summer', now, dt, calm });
  const f = $('face').getContext('2d'); f.clearRect(0, 0, 30, 32); f.drawImage(frame(me(), 2, 0, s.season, blink), -17, -10);
  requestAnimationFrame(tick);
}
const turn = n => () => { dir = (dir + n + 4) % 4; };
$('turnl').onclick = turn(1); $('turnr').onclick = turn(-1);
$('walk').onclick = () => { walking = !walking; $('walk').setAttribute('aria-pressed', walking); };
$('season').onclick = () => set(s => s.season = s.season === 'winter' ? 'summer' : 'winter');

/** The two-week version starts new players on its short page. */
const firstPage = () => TWO_WEEKS && !S().far && S().story.day + S().story.step === 0;
/** Opens the character pages. */
function pages() { $('app').hidden = false; quick = firstPage(); undo.length = 0; render(true); requestAnimationFrame(tick); }
/** Clears the way for a new story. How the player likes to listen, read and hear things is kept. */
function fresh() { const { jp, sound } = S(); M.reset(); Object.assign(S(), { jp, sound }); M.save(); }

addEventListener('contextmenu', e => { if (e.target.tagName === 'CANVAS') e.preventDefault(); });   // the art may not be handed out
document.title = $('gamename').textContent = GAME.name;
loadArt(p => { const l = $('load'); if (l) l.textContent = Math.round(p * 100) + '%'; }).then(() => { dir = 0; M.load(); if (firstPage() && !M.restored) firstSettings(TOOLS); const to = whereTo(); if (TITLE_SCREEN && !to) title({ resume: begin, create: pages, fresh }); else if (to === 'story' || to !== 'edit' && S().story.on) { pages(); begin(); } else { pages(); if (M.restored && !to) toast('Welcome back. Your character is just as you left it.'); } }).catch(e => { console.error(e); $('step').textContent = 'The art could not load. Please refresh the page, or try an up-to-date Chrome, Edge, Firefox or Safari.'; });

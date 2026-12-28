// Small helpers shared by every screen of the story.
import * as M from './state.js';
import { SLOT_SEX } from './story.js';
import { NAMES as POOL } from './names.js';
import { written } from './kanji.js';
import { tie } from './bubble.js';
import { catching } from './resume.js';
import { recorded } from './audio.js';
export const $ = id => document.getElementById(id);
export const h = (tag, props, ...kids) => { const e = document.createElement(tag), { aria, style, ...p } = props || {}; Object.assign(e, p); if (style) e.style.cssText = style; for (const k in aria) e.setAttribute('aria-' + k, aria[k]); e.append(...kids.flat(4).filter(k => k != null && k !== false)); return e; };
let tt; export const toast = t => { if (catching()) return; $('toast').textContent = t; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 3500); };
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(M.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pause = ms => catching() ? Promise.resolve() : new Promise(r => setTimeout(r, ms));

/* ---- who is who ---- */
export const sex = M.sex;
/** 'f' or 'm' for anyone who speaks. Their voice always matches it (tools/build_story.py checks that). */
export const gender = who => ({ mum: 'f', grand: 'f', dad: 'm', f: 'f', m: 'm' })[sex(who)] || SLOT_SEX[who] || 'f';
const TOKEN = { a: 'A', b: 'B', older: 'O', older2: 'o', young: 'Y', young2: 'y' };
/** A friend's or host child's name: en 1 for our letters, 0 for kana. */
export const friend = (w, en = 1) => M.nameOf(TOKEN[w])[en ? 3 : 1];
export const myName = () => M.S.me.first || 'Alex', myKana = () => M.S.me.kana || 'アレックス';
const host = () => M.hasHost(M.S) ? 'Host ' : 'Your ', kin = who => host() + { mum: 'mum', dad: 'dad', grand: 'grandma' }[sex(who)], teacher = (t, f, what) => `${f ? 'Ms' : 'Mr'} ${M.nameOf(t)[3]}, ${what}`;
export const NAMES = { host: () => kin('host'), other: () => kin('other'), older: () => friend('older'), older2: () => friend('older2'), young: () => friend('young'), young2: () => friend('young2'), gma: () => host() + 'grandma', gmb: () => host() + 'grandma', gpa: () => host() + 'grandpa', gpb: () => host() + 'grandpa', sib: () => M.S.home.sibName || 'Haruto', a: () => friend('a'), b: () => friend('b'), nana: () => 'Nana', rio: () => 'Rio', shun: () => 'Shun', tsubasa: () => 'Tsubasa', kanon: () => 'Kanon', tsumugi: () => 'Tsumugi', daichi: () => 'Daichi', hibiki: () => 'Hibiki', sena: () => 'Sena', minato: () => 'Minato', mizuki: () => 'Mizuki', chinatsu: () => 'Chinatsu', koharu: () => 'Koharu', akane: () => 'Akane', kasumi: () => 'Kasumi', natsume: () => 'Natsume', honoka: () => 'Honoka', tomoe: () => 'Tomoe', yuzuki: () => 'Yuzuki', marina: () => 'Marina', kosuke: () => 'Kosuke', tetsuya: () => 'Tetsuya', seiji: () => 'Seiji', ryuji: () => 'Ryuji', subaru: () => 'Subaru', kenji: () => 'Kenji', toma: () => 'Toma', eita: () => 'Eita', asahi: () => 'Asahi', umito: () => 'Umito', nihongo: () => teacher('N', 1, 'Japanese class'), okada: () => teacher('K', 0, 'Japanese'), teacher: () => teacher('T', sex('teacher') === 'f', 'your teacher'), hist: () => teacher('H', 1, 'history'), cook: () => teacher('C', 1, 'cooking'), clerk: () => 'Shop assistant', stranger: () => 'An older lady', staff: () => 'Station staff', annc: () => 'Announcement', letter: () => 'The letter', nurse: () => 'Pharmacist', ramen: () => 'Ramen cook', senior: () => 'Club senior', oldman: () => 'An older man', waiter: () => 'Waiter', librarian: () => 'Librarian', guard: () => 'Security guard', granny: () => 'A grandmother', shop: () => 'Shop assistant', miko: () => 'Shrine desk', officer: () => 'Police officer', food: () => 'Stall holder', pup: () => 'Another student', senpai: () => M.nameOf('P')[3] + '-senpai', captain: () => 'Club captain', kohai: () => M.nameOf('J')[3], newkid: () => M.nameOf('X')[3], rival: () => 'Your rival from North High', mgr: () => M.nameOf('G')[3] + '-senpai', mgr2: () => 'Manager', mgr3: () => 'Manager', mgr4: () => 'Manager', mgr5: () => 'Manager', coach: () => 'Coach', me: () => 'You', head: () => 'Head teacher', schoolnurse: () => 'School nurse' };
const ADULT = { mum: 'MUM', dad: 'DAD', grand: 'GMA', gma: 'GMA', gmb: 'GMB', gpa: 'GPA', gpb: 'GPB' };
/** Whether someone at home has told you their first name yet. */
export const named = who => !(M.adult(who) in ADULT) || M.S.home.call[M.adult(who)] || M.S.story.day > 0;
/** The name over what they say, with the family's first names once you know them. */
export const label = who => ADULT[M.adult(who)] && named(who) ? `${M.nameOf(ADULT[M.adult(who)])[3]}, ${NAMES[who]().replace('Host', 'host').replace('Your', 'your')}` : NAMES[who]();
/** How the player thinks of them in a sentence: "your host mum", or "Keiko-san" if that's what you call her. */
export const known = (who, big) => { const t = ADULT[M.adult(who)] ? named(who) && M.calls(who) === 'west' ? M.callOf(who)[3] : 'your ' + NAMES[who]().replace(/^(Host|Your) /, m => m === 'Host ' ? 'host ' : '') : NAMES[who]().split(',')[0]; return big ? t[0].toUpperCase() + t.slice(1) : t; };
/** Fills in names, and he/she for the person speaking, in English text. */
export const en = (t, who) => t.replace(/\{name\}/g, myName()).replace(/\{CALL\}/g, () => M.callOf('host')[3]).replace(/\{([A-Za-z]{1,3})\}/g, (m, k) => POOL[k] ? M.nameOf(k)[3] : m).replace(/\{f:([^|}]*)\|m:([^}]*)\}/g, (m, f, g) => gender(who || 'sib') === 'f' ? f : g);
export const wordsOf = (w, who) => (Array.isArray(w) ? w : w[gender(who)]).map(t => { if (t[0][0] !== '{') return t; if (t[0] === '{name}') return [myKana(), myKana(), myName(), 'your name']; if (t[0] === '{CALL}') return M.callOf('host'); return [...M.nameOf(t[0].slice(1, -1)).slice(1), t[3]]; });
export const plain = (ws, i) => ws.map(t => t.length === 1 ? (i === 2 ? { '。': '. ', '、': ', ', '！': '! ', '？': '? ', '「': '“', '」': '”' }[t[0]] ?? t[0] : t[0]) : t[i] + (i === 2 ? ' ' : '')).join('').replace(/ ([.,!?])/g, '$1').trim();
const ORDER = [...Object.keys(POOL), 'CALL'];
/** Which recording to play. Lines with a name in them have one for each name; '' is the one that leaves the name out. */
export function clip(line, who) {
  let v = line.v?.[sex(who)] ?? line.v?.x; if (!v || typeof v === 'string') return v || null; // never someone else's voice
  const raw = JSON.stringify(line.w); for (const k of ORDER) { if (typeof v !== 'object' || !v) break; if (raw.includes(`{${k}}`)) v = v[k === 'CALL' ? M.callOf('host')[0] : M.nameOf(k)[1]] ?? v['']; } return typeof v === 'string' ? v : null;
}
/* ---- words you can point at and click ---- */
/** Particles share a colour by the kind of job they do. */
const TINT = { wa: 'topic', mo: 'topic', ga: 'subject', o: 'object', ni: 'place', de: 'place', e: 'place', kara: 'place', made: 'place', no: 'join', to: 'join', ya: 'join', toka: 'join', tte: 'join' };
export function lineNodes(ws, who, tappable = true) {
  const j = M.S.jp, out = [], voice = typeof who === 'string' ? gender(who) : 'f';
  ws.forEach((w, i) => {
    if (w.length === 1) { out.push(j.script === 'romaji' ? plain([w], 2) : w[0]); return; }
    if (i && ws[i - 1].length > 1 && j.script !== 'kanji') out.push(' ');
    const b = tie(h(tappable ? 'button' : 'span', { className: 'w' + (w[4] && j.tint ? ' p-' + (TINT[w[4]] || TINT[w[4].split('_')[0]] || 'tone') : '') }), w, voice, tappable ? note : null); if (tappable) b.type = 'button';
    if (j.script === 'romaji') b.textContent = w[2]; else { const f = written(w, j); if (f.ruby) b.append(h('ruby', { className: j.ruby === 'hover' ? 'shy' : '' }, f.text, h('rt', {}, f.ruby))); else b.textContent = f.text; }
    out.push(b);
  });
  return out;
}
/** Each word of a line in a row of its own: the word, its reading, its meaning. Click to hear it. */
export const breakdown = (ws, who) => h('div', { className: 'parts' }, ws.filter(w => w.length > 1).map(w => h('div', {}, lineNodes([w], who), h('span', {}, M.S.jp.script === 'romaji' ? w[1] : w[0] === w[1] || M.S.jp.script === 'kana' ? w[2] : `${w[1]}, ${w[2]}`), h('span', {}, w[3]))));
/** The simple in-memory shape of a notebook word: [kana, romaji, English, taps, right answers, box, next night, day met]. */
export const note = w => { const N = M.S.story.words; if (w[3] && !/^(your name|your friend|a name|a first name|a family name|your school|what you call them|\()/.test(w[3])) { const o = N[w[0]] ||= [w[1], w[2], w[3], 0, 0, 0, 0, M.S.story.day]; o[3]++; M.save(); } };
export const band = () => { const l = M.S.jp.listen; return l < 4 ? 1 : l < 10 ? 2 : 3; };
/** The first step a line is for, as in LEVELS. Most lines are for a whole band: up to N5-3, N4-1 to N3-3, or N2-1 and up. */
export const startsAt = l => l.s || [0, 0, 4, 10][l.b];
/** A line for one step counts only once the person's chosen voice has recorded it, so nobody changes voice halfway through a conversation. */
const ready = (l, who) => !l.s || M.S.jp.mode === 'text' || !!who && recorded(clip(l, who));
/** The hardest line the player is ready for. Without who, only the lines for a whole band. */
export const lineFor = (lines, who) => lines.filter(l => startsAt(l) <= M.S.jp.listen && ready(l, who)).pop() || lines[0];
/** The next easier way of saying it, if there is one. */
export const easierLine = (lines, line, who) => lines.filter(l => l.b && startsAt(l) < startsAt(line) && ready(l, who)).pop();

// The daily Japanese class for exchange students, and the optional lessons on what Japanese students learn (国語).
// The lessons are in content/class*.txt. Practice questions also come from conversations the player has already had.
import * as M from './state.js';
import { STORY, CLASS, LOVE } from './story.js';
import { $, h, wordsOf, lineNodes, breakdown, note, en, shuffle, band, lineFor, plain, clip } from './ui.js';
import { say } from './audio.js';
import { talk } from './talk.js';
import { play as sfx, ring, study as lesson } from './sound.js';
import { place } from './engine.js';
import { whyBox, hasWhy } from './teach.js';
import { keep } from './resume.js';
import { kanjiLevel } from './kanji.js';
import { board, buildSentence, more, sized, lengthRow } from './lessons.js';

/** What the player can choose to study: [id, English, Japanese, what it's for]. */
export const FOCUS = [
  ['first', 'First steps, in order', '基本', 'This and that, numbers, dates, food, shops and trains, in the order a course for beginners takes them.'],
  ['listening', 'Listening and replying', '聞く・答える', 'Hear a line, understand it, and answer. Works by ear alone.'],
  ['particles', 'Particles', '助詞', 'は or が, に or で: the small words that hold a sentence together, two at a time.'],
  ['tenses', 'Tenses and verb forms', '動詞の形', 'Past, not, want to, can, have done, and more.'],
  ['polite', 'Polite and casual', '敬語とタメ口', 'What to say to a teacher, and what to say to a friend.'],
  ['sentences', 'Building sentences', '文を作る', 'Hear a sentence, then put it together yourself.'],
  ['katakana', 'Katakana words', 'カタカナ', 'Loanwords, from コーヒー to アルバイト.'],
  ['kanji', 'Kanji', '漢字', 'Words with kanji at your level.']];
const study = () => M.S.story.study, topics = () => FOCUS.filter(f => M.S.lessons.topics.includes(f[0])), names = () => list(topics().map(t => t[1])), low = t => t[0].toLowerCase() + t.slice(1), day = () => M.S.story.day;
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
/** Today's topic. Taking turns, each lesson moves on to the next one ticked. */
const today = () => { const T = topics(), n = Object.values(study().n).reduce((a, b) => a + b, 0); return T[n % T.length] || FOCUS[1]; };
const mixing = () => M.S.lessons.blend === 'mix' && topics().length > 1;
const voiceOnly = () => M.S.jp.mode === 'voice', quiet = () => M.S.jp.mode === 'text';
const card = (kids, buttons) => keep('card ' + kids[0], () => new Promise(r => { const b = board(...kids.slice(0, 2)); b.body.replaceChildren(...kids.slice(2).flat().filter(Boolean), h('div', { className: 'row end' }, buttons.map(([t, v, go], i) => h('button', { id: 'card' + i, className: go ? 'go' : '', onclick: () => { b.close(); r(v); } }, t)))); (b.body.querySelector('.go') || b.body.querySelector('button')).focus({ preventScroll: true }); }));
const NAME = '日本語クラス (Japanese class)';

/* ---- where questions come from ---- */
/** Conversations the player has finished, without the romantic ones: those aren't for class. */
export const past = () => Object.keys(STORY).filter(k => /^(d\d|x_|job_|y_|club_)/.test(k) && !LOVE[k] && STORY[k].some((s, i) => M.S.story.marks[k + i] !== undefined));
const fresh = q => !study().seen[q.id];
/** Two wrong meanings about as long as the right one, so length gives nothing away. */
const others = (right, pool) => shuffle([...new Set(pool)].filter(t => t !== right && t.length > 1)).sort((a, b) => Math.abs(a.length - right.length) - Math.abs(b.length - right.length)).slice(0, 6).map(t => [M.rnd(), t]).sort((a, b) => a[0] - b[0]).map(t => t[1]).slice(0, 2);
const isLine = l => l.w && l.v && plain(wordsOf(l.w, 'nihongo'), 0).length > 3;
const flat = f => (CLASS[f] || []).flatMap((l, n) => [...l.eg.map((x, i) => ({ ...x, id: `${f}${n}e${i}`, b: l.b })), ...l.qs.map((x, i) => ({ ...x, id: `${f}${n}q${i}`, b: l.b, no: undefined }))]);
const classLines = () => ['particles', 'tenses', 'polite'].flatMap(flat);
/** Lines the player has met in the story. */
export const storyLines = () => past().flatMap(k => STORY[k].flatMap((s, i) => s.t === 'say' && s.who !== 'annc' ? [{ ...lineFor(s.lines, s.who), id: k + i, who: s.who }] : [])).filter(isLine);
const meaningQ = (l, who, pool, extra = {}) => ({ id: l.id, line: l, who, ask: 'What does it mean?', opts: [{ t: en(l.en, who), ok: true }, ...others(en(l.en, who), pool).map(t => ({ t }))], ...extra });
const near = l => l.b <= band() && l.b >= band() - 1;
function lessonQs(f, n, who) { // the written questions of one lesson, asked by ear in voice only
  const L = CLASS[f][n], pool = CLASS[f].flatMap(x => x.qs).map(q => q.en);
  return L.qs.map((q, i) => { const id = `${f}${n}q${i}`, gap = { id, line: q, who, gap: q.gap, ask: 'Which one fits?', opts: [{ w: q.w.slice(...q.gap), ok: true }, ...q.no.map(w => ({ w }))], c: q.c }; const ear = voiceOnly() && meaningQ({ ...q, id }, who, pool, { c: q.c, written: gap }); return !ear ? gap : f === 'particles' ? { ...gap, written: { ...ear, written: undefined } } : ear; });
}
const kanjiQs = () => {
  const at = M.S.jp.kanji, seen = new Set(), all = [...classLines().map(l => [l, 'nihongo']), ...storyLines().map(l => [l, l.who])].flatMap(([l, who]) => wordsOf(l.w, who).filter(w => w[3]?.length > 1 && w[3][0] !== '(' && kanjiLevel(w[0])).map(w => ({ w, l, who }))).filter(x => !seen.has(x.w[0]) && seen.add(x.w[0]));
  let pool = all.filter(x => kanjiLevel(x.w[0]) === at); if (pool.length < 12) pool = all.filter(x => kanjiLevel(x.w[0]) <= Math.max(1, at)).sort((a, b) => kanjiLevel(b.w[0]) - kanjiLevel(a.w[0])).slice(0, 24);   // too few at this step: the hardest ones below it
  const ens = all.map(x => x.w[3]), kana = all.map(x => x.w[1]);
  return shuffle(pool).flatMap((x, i) => { const read = i % 3 === 2 && !voiceOnly(); return [{ id: 'k' + x.w[0], line: x.l, who: x.who, big: x.w[0], ask: read ? 'How is it read?' : 'What does this word mean? Listen for it in the sentence.', opts: read ? [{ t: x.w[1], ok: true }, ...others(x.w[1], kana).map(t => ({ t }))] : [{ t: x.w[3], ok: true }, ...others(x.w[3], ens).map(t => ({ t }))], c: `${x.w[0]} is ${x.w[1]} (${x.w[2]}), ${x.w[3]}.` }]; });
};
const kataQs = () => { const all = more('kata').map((l, i) => ({ ...l, id: 'kata' + i })), t = l => plain(wordsOf(l.w, 'teacher'), 0); return shuffle(all.filter(l => l.b <= band())).sort((a, b) => b.b - a.b).map(l => ({ id: l.id, line: l, who: 'teacher', hide: true, ask: voiceOnly() ? 'What is it in English?' : quiet() ? `Which one is “${l.en}”?` : 'Which word did you hear?', opts: [l, ...shuffle(all.filter(o => o !== l)).sort((a, b) => Math.abs(t(a).length - t(l).length) - Math.abs(t(b).length - t(l).length)).slice(0, 2)].map(o => ({ ...(voiceOnly() ? { t: o.en } : { w: wordsOf(o.w, 'teacher') }), ok: o === l })), c: `${t(l)} (${plain(wordsOf(l.w, 'teacher'), 2)}) is ${l.en}.` })); };
/** Replies practised in the real conversation box, so typing and speaking work here too. */
const drillQs = () => shuffle(past().flatMap(k => STORY[k].flatMap((s, i) => s.t === 'ask' && s.opts[0].w && STORY[k].slice(0, i).some(x => x.t === 'say') ? [{ id: 'r' + k + i, drill: k, k: i }] : [])));

/* ---- asking one question. Resolves with how many tries were wrong ---- */
async function ask(b, q, label) {
  if (q.drill) { b.close(); return talk(q.drill, { drill: q.k }); }
  return keep('q ' + q.id, () => q.build ? buildSentence(b, q.line, 'nihongo', label) : question(b, q, label));
}
function question(b, q, label) {
  b.open(); const first = !!q.gap;
  return new Promise(done => {
    let wrong = 0, cur = q, over = false; const opts = shuffle(q.opts), said = h('div', { role: 'status' }), ws = () => wordsOf(cur.line.w, cur.who);
    const play = slow => say(clip(q.line, q.who), slow); let see = !voiceOnly();
    const paint = async list => {
      const gap = cur.gap, w = ws(), shown = gap ? [...lineNodes(w.slice(0, gap[0]), cur.who), h('b', { className: 'gap' }, '？'), ...lineNodes(w.slice(gap[1]), cur.who)] : lineNodes(w, cur.who);
      const text = cur.big ? h('p', { className: 'line big', lang: 'ja' }, cur.big) : cur.hide ? '' : see ? h('p', { className: 'line', lang: 'ja' }, shown) : h('p', { className: 'line' }, '♪ ♪ ♪');
      b.body.replaceChildren(h('p', { className: 'note' }, label), text, gap ? h('p', { className: 'note' }, en(cur.line.en, cur.who)) : '',
        h('div', { className: 'row tools' }, !gap && !quiet() && [h('button', { id: 'replay', onclick: () => play() }, 'Listen'), h('button', { id: 'slowly', onclick: () => play(true) }, 'Slowly')], voiceOnly() && !cur.hide && !cur.big && !gap && h('button', { onclick: () => { see = !see; paint(list); } }, see ? 'Hide Japanese' : 'Show Japanese'), q.written && h('button', { onclick: () => { cur = cur === q ? q.written : q; if (!cur.gap && !quiet()) play(); paint(shuffle(cur.opts)); } }, cur.gap ? 'Ask me by ear' : 'Ask me in writing')),
        h('p', { className: 'q' }, cur.ask), h('div', { className: 'replies' }, list.map(o => h('button', { className: 'pick', lang: o.w ? 'ja' : 'en', onclick: e => answer(o, e.currentTarget) }, o.w ? lineNodes(o.w, cur.who, false) : o.t))), said);
    };
    const answer = (o, el) => {
      if (o.ok) sfx('yes'); if (!o.ok) { wrong++; sfx('again'); el.disabled = true; said.replaceChildren(h('p', {}, 'Not quite. ' + (quiet() || cur.gap ? 'Have another look.' : 'Listen once more.'))); if (!cur.gap && !quiet()) play(); return; }
      over = true; const w = ws(); w.forEach(x => x[3]?.length > 2 && x[3][0] !== '(' && note(x)); study().seen[q.id] = 1;
      b.body.replaceChildren(h('p', { className: 'note' }, label), h('div', { className: 'result good' }, h('p', { className: 'line', lang: 'ja' }, lineNodes(w, cur.who)), h('p', {}, h('b', {}, en(cur.line.en, cur.who))), cur.c && h('p', {}, cur.c), h('details', { className: 'whyd' }, h('summary', {}, 'Word by word'), breakdown(w, cur.who)), M.S.jp.teach && hasWhy(cur.line) && h('details', { className: 'whyd' }, h('summary', {}, 'Why?'), whyBox(cur.line))),
        h('div', { className: 'row end' }, !quiet() && h('button', { id: 'replay', onclick: () => play() }, 'Listen'), h('button', { id: 'go', className: 'go', onclick: () => done(wrong) }, 'Next'))); $('go').focus({ preventScroll: true }); if (cur.gap && !quiet()) play();
    };
    paint(opts); if (!first && !quiet()) play().then(ok => { if (!ok && !see && !over) { see = true; paint(opts); } });
  });
}
/** A lesson: something taught, then questions, then "keep practising" for as long as the player likes. Resolves with 1 to 3 stars. */
async function run(title, ja, teach, first, extra, who) {
  const b = board(title, ja); let wrong = 0, n = 0;
  if (teach) await keep('teach ' + title, () => new Promise(next => { b.open(); b.body.replaceChildren(h('p', { className: 'teach' }, teach.teach), ...teach.eg.map(x => h('div', { className: 'eg' }, h('button', { aria: { label: 'Listen to the example' }, onclick: () => say(clip(x, who)) }, '♪'), h('div', {}, h('p', { className: 'line', lang: 'ja' }, lineNodes(wordsOf(x.w, who), who)), h('p', {}, x.en)))), h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: next }, 'Try it'))); $('go').focus({ preventScroll: true }); if (!quiet()) say(clip(teach.eg[0], who)); }));
  let list = first;
  for (;;) {
    for (const [i, q] of list.entries()) { wrong += Math.min(2, await ask(b, q, `${i + 1} of ${list.length}`)); n++; study().seen[q.id] = 1; M.save(); }
    b.open(); sfx('star'); const stars = wrong <= n * .25 ? 3 : wrong <= n * .8 ? 2 : 1, next = extra ? extra() : [];
    const again = await keep('again', () => new Promise(r => { b.open(); b.body.replaceChildren(h('p', { className: 'stars', role: 'img', aria: { label: stars + ' stars out of 3' } }, '★'.repeat(stars) + '☆'.repeat(3 - stars)), h('p', {}, ['', 'You got through it. That’s how it starts.', 'Good work.', 'Excellent work.'][stars]), h('div', { className: 'row end' }, next.length > 0 && h('button', { id: 'more', onclick: () => r(true) }, 'Keep practising'), h('button', { id: 'go', className: 'go', onclick: () => r(false) }, 'Finish the lesson'))); $('go').focus({ preventScroll: true }); }));
    if (!again) { b.close(); return stars; } list = await keep('more', async () => next);
  }
}
/** Up to n questions the player hasn't had, or old ones once everything has been asked. */
const some = (list, n) => { const f = list.filter(fresh); return (f.length >= n ? f : [...f, ...shuffle(list.filter(q => !fresh(q)))]).slice(0, n); };

/* ---- the class itself ---- */
function plan(f) {
  const N = study().n, turn = N[f] || 0; N[f] = turn + 1;
  const ear = () => { const S = shuffle(storyLines()).filter(near), C = shuffle(classLines()).filter(near), pool = [...S, ...C].map(l => en(l.en, l.who)); return [...S.slice(0, 40).map(l => meaningQ(l, l.who, pool)), ...C.map(l => meaningQ(l, 'nihongo', pool))]; };
  if (f === 'listening') { const get = n => { const r = some(drillQs(), Math.floor(n * .4)), m = some(shuffle(ear()), n - r.length); return Array.from({ length: n }, (_, i) => i % 2 && r.length || !m.length ? r.shift() : m.shift()).filter(Boolean); }; return ['Listening and replying', null, get]; }
  if (f === 'sentences') { const get = n => some(shuffle(more('sent').map((l, i) => ({ id: 's' + i, build: true, line: l })).filter(q => q.line.b === band())), Math.ceil(n * .6)); return ['Build what you hear', null, get]; }
  if (f === 'katakana') { const get = n => some(kataQs(), n); return ['Katakana words', null, get]; }
  if (f === 'kanji') { const get = n => some(kanjiQs(), n); return ['Kanji at your level', null, get]; }
  // First steps and particles start from the easiest lesson and go in order. The others start at the player's level.
  const steps = f === 'first' || f === 'particles' && band() === 1, order = CLASS[f].map((l, n) => [l, n]).sort((a, c) => steps ? a[0].b - c[0].b || a[1] - c[1] : (a[0].b < band()) - (c[0].b < band()) || a[0].b - c[0].b || a[1] - c[1]), [L, n] = order[turn % order.length];
  const own = k => shuffle(CLASS[f].flatMap((l, i) => i !== n && (steps ? order.findIndex(o => o[1] === i) < turn : l.b <= Math.max(band(), L.b) && l.b >= band() - 1) ? lessonQs(f, i, 'nihongo') : [])).filter(fresh).slice(0, k);
  let asked = false; return [L.title, [f, n], k => { const mine = asked ? [] : lessonQs(f, n, 'nihongo').slice(0, Math.max(2, k)); asked = true; const old = own(k - mine.length); return [...mine, ...old, ...(mine.length + old.length < k ? some(shuffle(ear()), k - mine.length - old.length) : [])]; }];
}
/** Everything ticked at once: one or two questions from each topic, shuffled together. */
function mixed() {
  const T = topics(), at = Object.values(study().n).reduce((a, b) => a + b, 0), P = T.map(t => plan(t[0])), lead = T.findIndex((t, i) => P[(i + at) % T.length][1]), teach = lead < 0 ? null : P[(lead + at) % T.length][1];
  return ['A bit of everything', teach, k => shuffle(P.flatMap(p => p[2](Math.max(1, Math.round(k / T.length)))))];
}
/** A lesson made from the moments that went wrong at one place. */
function help(place) {
  const S = study(), mine = S.slips.filter(x => x.place === place && STORY[x.sc]?.[x.k]); S.slips = S.slips.filter(x => x.place !== place);
  const lines = mine.flatMap(x => { const i = STORY[x.sc].slice(0, x.k).findLastIndex(s => s.t === 'say'); if (i < 0) return []; const s = STORY[x.sc][i]; return [{ ...lineFor(s.lines, s.who), id: 'h' + x.sc + i, who: s.who }]; }).filter((l, i, a) => a.findIndex(o => o.id === l.id) === i);
  const pool = [...lines, ...storyLines()].map(l => en(l.en, l.who)).concat(classLines().map(l => l.en)), qs = [...lines.slice(0, 4).map(l => meaningQ(l, l.who, pool)), ...mine.slice(0, 4).map(x => ({ id: 'h' + x.sc + x.k, drill: x.sc, k: x.k }))], sc = new Set(mine.map(x => x.sc));
  let asked = false; return [`Talking it over: ${place}`, null, k => { if (!asked) { asked = true; return qs; } return some(shuffle([...storyLines().filter(l => [...sc].some(k => l.id.startsWith(k))).map(l => meaningQ(l, l.who, pool)), ...drillQs().filter(q => sc.has(q.drill))]).filter(q => !qs.some(o => o.id === q.id)), k); }, qs.length];
}
/** Tick as many topics as you like, and say whether they take turns or share each lesson. */
export async function chooseFocus(title = 'What would you like to work on?', text = 'Tick as many as you like. You can change this any time in your notebook, and you’ll be asked again on Friday.') {
  const L = M.S.lessons, blend = h('div', { className: 'row' }), paint = () => { blend.hidden = L.topics.length < 2; blend.replaceChildren(...[['turns', 'A different one each day'], ['mix', 'A mix in every lesson']].map(([k, t]) => h('button', { type: 'button', id: 'blend-' + k, aria: { pressed: String(L.blend === k) }, onclick: () => { L.blend = k; M.save(); paint(); } }, t))); }; paint();
  return card([title, NAME, h('p', {}, text), h('div', { className: 'replies' }, FOCUS.map(x => h('button', { className: 'pick tick', aria: { pressed: String(L.topics.includes(x[0])) }, onclick: e => { const on = L.topics.includes(x[0]); if (on && L.topics.length === 1) return; L.topics = on ? L.topics.filter(t => t !== x[0]) : [...L.topics, x[0]]; e.currentTarget.setAttribute('aria-pressed', !on); M.save(); paint(); } }, h('b', {}, x[1]), ' ', h('span', { lang: 'ja' }, x[2]), h('small', { className: 'mean' }, x[3])))), blend], [['That’s my choice', 1, true]]);
}
/** Every weekday, whatever else is skipped. */
export async function japaneseClass(d) {
  const S = study(); if (S.last === d) return;
  lesson(true); place('class', 'seat', { people: [['nihongo', 'teacher']] }); ring(true);
  if (!S.on) { await card(['Japanese class', NAME, h('p', {}, 'Every weekday starts with a small class for exchange students, taught by Ms ' + M.nameOf('N')[3] + '. It’s the one lesson you can’t skip, and it’s short.'), h('p', {}, 'You choose what it’s about.')], [['Go in', 1, true]]); await talk('l_nihongo_first'); if (band() === 1 && M.S.lessons.topics.join() === 'listening') M.S.lessons.topics = ['first', 'listening']; await chooseFocus(); await keep('started', async () => { S.on = true; }); }
  else await talk(d % 2 ? 'l_nihongo_a' : 'l_nihongo_b');
  const old = S.slips.filter(x => x.day < d && x.place), where = old.at(-1)?.place; let p = null;
  if (where && S.no !== d) {
    const when = d - old.at(-1).day === 1 ? ' yesterday' : ''; // only the player sees this. The teacher never mentions it.
    if (await card(['A thought, just for you', NAME, h('p', {}, `You struggled with a conversation${when} (${where}). Ask Ms ${M.nameOf('N')[3]} about it? Only today’s lesson would change.`)], [['Yes, ask her', 1, true], ['No, carry on as planned', 0]])) p = help(where); else await keep('no', async () => { S.no = d; S.slips = S.slips.filter(x => x.day >= d); });
  }
  if (p && !p[3]) p = null;
  if (!p) while (await card([`Today: ${mixing() ? 'a bit of everything' : low(today()[1])}`, NAME, lengthRow('nihongo'), topics().length > 1 && h('p', { className: 'note' }, `You’re studying ${low(names())}.`)], [['Start', 0, true], ['Change what I study', 1]])) await chooseFocus();
  p ||= mixing() ? mixed() : plan(today()[0]);
  const [title, teach, get] = p, list = await keep('questions', async () => get(sized(5)));
  const won = await run(title, NAME, teach && CLASS[teach[0]][teach[1]], list, () => get(sized(5)), 'nihongo'); await talk('l_nihongo_end'); await keep('class over', async () => { M.S.story.stars += won; S.last = d; }); lesson(false);
  if (d % 7 === 5 && await card(['That’s this week’s classes done', NAME, h('p', {}, `You’ve been working on ${low(names())}. Carry on next week, or change something?`)], [['Carry on', 0, true], ['Change', 1]])) await chooseFocus('What about next week?');
}
/** Optional: the subject Japanese students take, with proverbs, poems and old stories. */
export async function kokugo(turn = 0) { await talk('l_okada'); const n = turn % CLASS.kokugo.length, L = CLASS.kokugo[n], old = k => some(shuffle(CLASS.kokugo.flatMap((_, i) => i === n ? [] : lessonQs('kokugo', i, 'okada'))), k), mine = lessonQs('kokugo', n, 'okada'), k = sized(mine.length); return run(L.title, '国語 (Japanese, as Japanese students learn it)', L, await keep('questions', async () => [...mine.slice(0, k), ...old(Math.max(0, k - mine.length))]), () => old(3), 'okada'); }

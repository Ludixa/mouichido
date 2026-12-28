// The playable lessons. Each one resolves with stars, from 1 to 3.
import * as M from './state.js';
import { STORY } from './story.js';
import { $, h, wordsOf, lineNodes, breakdown, note, en, shuffle, band, lineFor, plain, clip } from './ui.js';
import { keep, catching } from './resume.js';
import { LENGTHS } from './content.js';
import { say, stop } from './audio.js';
import { talk } from './talk.js';
import { play, layer } from './sound.js';
const praise = k => { const l = STORY.praise[0].lines[k]; return say(clip(l, 'teacher')); };
/** How many questions a lesson has, from how long the player wants lessons to be. */
export const sized = n => Math.max(1, Math.round(n * M.lengthOf()));
/** Short, normal or long, with the rough time. Shown before a lesson, on the timetable and in the notebook. */
export function lengthRow(id, then) {
  const time = h('span', { className: 'note' }), row = h('div', { className: 'row length', role: 'group', aria: { label: 'Lesson length' } }), paint = () => { time.textContent = id ? `about ${M.minutes(id)} min` : 'about ' + M.minutes('nihongo') + ' min for Japanese class'; row.replaceChildren(h('span', {}, 'Length'), ...LENGTHS.map(([k, t]) => h('button', { type: 'button', id: 'len-' + k, aria: { pressed: String(M.S.lessons.length === k) }, onclick: () => { M.S.lessons.length = k; M.save(); paint(); then?.(); } }, t)), time); }; paint(); return row;
}
const stars = (wrong, n) => wrong <= n * .2 ? 3 : wrong <= n * .7 ? 2 : 1;
export function board(title, ja) {
  const box = $('card'), body = h('div', { className: 'lesson' }), sheet = h('div', { className: 'sheet' }, h('p', { className: 'crumb', lang: 'ja' }, ja), h('h2', {}, title), body), open = () => { if (catching()) return; box.hidden = false; if (sheet.parentNode !== box) box.replaceChildren(sheet); }; open();
  return { body, open, close: () => { stop(); box.hidden = true; box.replaceChildren(); } };
}
const finish = (b, n) => keep('finish', () => done(b, n));
async function done(b, n) { b.open(); const t = ['', 'You got through it. That’s how it starts.', 'Good work.', 'Excellent work.'][n]; play('star'); if (M.S.jp.mode !== 'text') praise(2); return new Promise(r => { b.body.replaceChildren(h('p', { className: 'stars', role: 'img', aria: { label: n + ' stars out of 3' } }, '★'.repeat(n) + '☆'.repeat(3 - n)), h('p', {}, t), h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: () => { b.close(); r(n); } }, 'Finish the lesson'))); $('go').focus(); }); }
const hear = (line, who = 'teacher') => [h('button', { id: 'replay', onclick: () => say(clip(line, who)) }, 'Listen'), h('button', { id: 'slowly', onclick: () => say(clip(line, who), true) }, 'Slowly')];
const count = (k, n) => h('p', { className: 'note' }, `${k + 1} of ${n}`);

/** The lines of a list, then those that later weeks add to it (sent, sent2). */
export const more = k => [k, k + '2'].flatMap(n => STORY[n]?.[0].lines || []);
/** Hear a sentence, then build it from word cards. Resolves with the number of wrong tries. */
export function buildSentence(b, line, who, label) {
  let wrong = 0; b.open();
  return new Promise(done => {
    const ws = wordsOf(line.w, who).filter(w => w.length > 1), cards = shuffle(ws.map((w, i) => ({ w, i }))), put = [], top = h('p', { className: 'note' }, label), quiet = M.S.jp.mode === 'text'; const said = h('p', { className: 'note', role: 'status' }, 'Listen, then tap the words in order.'), face = c => lineNodes([c.w], who, false);
    const paint = () => b.body.replaceChildren(top, h('div', { className: 'row' }, hear(line, who)), h('div', { className: 'slots', lang: 'ja' }, put.map((c, i) => h('button', { onclick: () => { put.splice(i, 1); paint(); } }, face(c))), !put.length && h('span', { className: 'note' }, 'Your sentence goes here')), h('div', { className: 'bank', lang: 'ja' }, cards.filter(c => !put.includes(c)).map(c => h('button', { onclick: () => { put.push(c); paint(); if (put.length === cards.length) check(); } }, face(c)))), said);
    const check = () => {
      if (plain(put.map(c => c.w), 0) === plain(ws, 0)) { ws.forEach(w => w[3].length > 2 && w[3][0] !== '(' && note(w)); b.body.replaceChildren(top, h('p', { className: 'line', lang: 'ja' }, lineNodes(wordsOf(line.w, who), who)), h('p', {}, en(line.en)), breakdown(wordsOf(line.w, who), who), h('div', { className: 'row end' }, hear(line, who)[0], h('button', { id: 'go', className: 'go', onclick: () => done(wrong) }, 'Next'))); $('go').focus(); return; }
      wrong++; const at = put.findIndex((c, i) => c.w[0] !== ws[i][0]); said.textContent = `The first ${at || 'word'}${at ? (at === 1 ? ' word is' : ' words are') + ' right' : ' needs changing'}. ${quiet ? 'Look' : 'Listen'} again, and tap a word to take it back.`; if (!quiet) say(clip(line, who));
    };
    globalThis.__ans = ws.map((w, i) => h('i', {}, face({ w, i })).textContent); /* for the automatic test */ paint(); if (quiet) said.textContent = `Say this: ${en(line.en)}`; else say(clip(line, who));
  });
}
/** Language and culture: hear a loanword, then find it in katakana. */
export async function katakana(turn = 0) {
  await talk('l_kata'); const b = board('Which word did you hear?', '言語文化 (Language and culture)'), all = more('kata'), pool = all.filter(l => l.b === band()), n = Math.min(pool.length, sized(6)); let wrong = 0; const txt = l => wordsOf(l.w, 'teacher').map(w => w[0]).join(''), ro = l => wordsOf(l.w, 'teacher').map(w => w[2]).join('');
  for (let k = 0; k < n; k++) wrong = await keep('kata' + k, () => new Promise(ok => { const next = () => ok(wrong); b.open();
    const line = pool[(turn * 2 + k) % pool.length], opts = shuffle([line, ...shuffle(all.filter(l => l !== line)).sort((p, q) => Math.abs(txt(p).length - txt(line).length) - Math.abs(txt(q).length - txt(line).length)).slice(0, 3)]), said = h('p', { className: 'note', role: 'status' }), help = M.S.jp.kata === 'no' || M.S.jp.script === 'romaji';
    b.body.replaceChildren(count(k, n), h('div', { className: 'row' }, hear(line)), M.S.jp.mode === 'text' ? h('p', {}, `Find: ${line.en}`) : '', h('div', { className: 'grid4', lang: 'ja' }, opts.map(o => h('button', { onclick: e => { if (o === line) { note([txt(line), txt(line), ro(line), line.en]); said.textContent = `${txt(line)} (${ro(line)}) is ${line.en}.`; b.body.querySelectorAll('.grid4 button').forEach(x => x.disabled = x !== e.currentTarget); b.body.append(h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: next }, 'Next'))); $('go').focus(); } else { wrong++; e.currentTarget.disabled = true; said.textContent = `That one says ${ro(o)}, ${o.en}. Listen once more.`; say(clip(line, 'teacher')); } } }, txt(o), help && h('small', {}, ro(o))))), said); if (M.S.jp.mode !== 'text') say(clip(line, 'teacher'));
  }));
  return finish(b, stars(wrong, n));
}
const PAST = [['l_hist1', 'How Kichijoji got its name', ['Kichijoji temple stands in central Edo', 'The great fire of 1657', 'Families move west to new land', 'They name their new village after the temple']], ['l_hist2', 'The Black Ships', ['Japan limits contact with other countries', 'Four black ships arrive in 1853', 'People are astonished by the steamships', 'Japan signs a treaty and opens up']], ['l_hist3', 'Where kana come from', ['Japan has no writing of its own', 'Kanji arrive from China', 'Hiragana and katakana grow out of kanji', 'Murasaki Shikibu writes The Tale of Genji']], ['l_hist4', 'The railway and the park', ['The railway opens, with no stop at Kichijoji', 'Kichijoji gets a station', 'Inokashira Park opens', 'Many people move west after the great earthquake']]].filter(p => STORY[p[0]]);
/** Local history for people who live elsewhere: the same lesson, another town. */
const LOCAL = {
  yo: { l_hist1: ['How Yokohama became a port', ['Yokohama is a small fishing village', 'Japan and America sign a treaty there', 'The port opens in 1859', 'Silk and tea leave for the rest of the world']], l_hist4: ['The first railway', ['Japan’s first railway opens in 1872', 'The great earthquake of 1923', 'Yokohama Station moves to where it is today', 'A new underground line reaches Chinatown']] },
  ha: { l_hist1: ['The silk town', ['Families grow mulberry and keep silkworms', 'Hachioji holds a silk market', 'The port of Yokohama opens', 'Carriers take silk over the hills to Yokohama']], l_hist4: ['From the Silk Road to the railway', ['Silk goes to Yokohama on foot', 'The railway reaches Hachioji in 1889', 'A second railway opens, to Yokohama', 'A stone is put up to remember the old road']] },
  ka: { l_hist1: ['The slope with music in its name', ['People hear sacred music on the slope', 'Bishamonten’s temple moves here in 1793', 'The great earthquake of 1923', 'Famous shops open on the slope']], l_hist4: ['The moat and the trains', ['The outer moat is dug around the castle', 'People start renting boats on the moat', 'The slope becomes a one-way street', 'The underground station opens in 1964']] } };
const past = i => { const p = PAST[i % PAST.length], own = LOCAL[M.area().code]?.[p[0]]; return own ? [p[0], ...own] : p; };
/** History: listen, answer, then put the story in order. */
export async function history(turn = 0) {
  let wrong = 0, n = 0; const many = M.lengthOf() > 1 ? 2 : 1; let b;
  for (let k = 0; k < many; k++) { const [scene, title, events] = past(turn + k); await talk(scene); b = board('Put it in order', '歴史 (History)'); wrong = await keep('order ' + scene, () => order(b, title, events, wrong)); n += 3; }
  return finish(b, stars(wrong, n));
}
function order(b, title, events, wrong) {
  b.open(); return new Promise(ok => { const next = () => ok(wrong), deck = shuffle(events), put = [], said = h('p', { className: 'note', role: 'status' }, `${title}. Tap what happened first, then what came next.`); const paint = () => b.body.replaceChildren(h('ol', { className: 'order' }, put.map(t => h('li', {}, t))), h('div', { className: 'replies' }, deck.filter(t => !put.includes(t)).map(t => h('button', { className: 'pick', onclick: () => { if (events[put.length] === t) { put.push(t); said.textContent = put.length === 4 ? 'That’s the whole story.' : 'Yes. And then?'; paint(); if (put.length === 4) { b.body.append(h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: next }, 'Next'))); $('go').focus(); } } else { wrong++; said.textContent = 'Something else happened before that.'; } } }, t))), said); paint(); });
}
// Each dish: scenes, title, the six steps, a comment on a wrong step, the step that needs good timing (its button, its golden moment, too early, too late), and its picture.
const DISHES = [
  { scene: 'l_cook', name: 'Rolled omelette (卵焼き)', steps: ['Crack three eggs', 'Add a little sugar', 'Mix with chopsticks', 'Oil the pan', 'Roll the egg', 'Cut it with a knife'], oops: 'Careful, that would be scrambled eggs. Listen again.', timed: 4, button: 'Roll!', when: 'Roll it when the marker is in the golden part.', early: 'Still runny! Try again.', late: 'A bit too brown! Try again.', draw: pan },
  { scene: 'l_cook2', name: 'Miso soup (味噌汁)', steps: ['Pour dashi into the pan', 'Cut the tofu', 'Add the tofu and wakame', 'Turn off the heat', 'Stir in the miso', 'Pour it into bowls'], oops: 'Careful, that would be hot water with ideas. Listen again.', timed: 3, button: 'Heat off!', when: 'Turn it off just before it boils, in the golden part.', early: 'Still lukewarm! Try again.', late: 'It’s boiling! Cool it a little and try again.', draw: soup }].filter(d => STORY[d.scene]);
const cook = () => 'Ms ' + M.nameOf('C')[3];
/** Cooking: follow spoken steps. A different dish each time. */
export async function cooking(turn = 0) {
  const D = DISHES[turn % DISHES.length], COOK = D.steps; await talk(D.scene); const b = board(D.name, '家庭科 (Home economics)'), steps = STORY[D.scene + '_steps']; let wrong = 0;
  const pic = h('canvas', { className: 'cook', width: 120, height: 64, role: 'img' });
  for (let k = 0; k < 6; k++) wrong = await keep('cook' + k, () => new Promise(ok => { const next = () => ok(wrong); b.open();
    const line = lineFor(steps[k].lines), said = h('p', { className: 'note', role: 'status' }, `Listen, then do what ${cook()} says.`), g = h('p', { className: 'gloss' }); let seen = M.S.jp.mode !== 'voice'; const text = h('div'), show = h('button', { id: 'reveal', onclick: () => { seen = !seen; g.textContent = ''; words(); } });
    const words = () => { text.replaceChildren(h('p', { className: 'line', lang: 'ja' }, seen ? lineNodes(wordsOf(line.w, 'cook'), 'cook') : '♪ ♪ ♪')); show.textContent = seen ? 'Hide Japanese' : 'Show Japanese'; }; words(); D.draw(pic, k); pic.setAttribute('aria-label', k ? 'So far: ' + COOK[k - 1] : 'An empty bowl and pan');
    const good = () => { if (k === 3) layer('fry'); if (k === 4) layer(null); wordsOf(line.w, 'cook').forEach(w => w[3]?.length > 3 && w[3][0] !== '(' && note(w)); D.draw(pic, k + 1); said.textContent = 'Just right. ' + en(line.en); acts.replaceChildren(h('button', { id: 'go', className: 'go', onclick: next }, k === 5 ? 'Taste it' : 'Next step')); $('go').focus(); };
    const acts = h('div', { className: 'replies two' }, shuffle([k, ...shuffle([0, 1, 2, 3, 4, 5].filter(n => n !== k)).slice(0, 2)]).map(n => h('button', { className: 'pick', onclick: () => { if (n !== k) { wrong++; said.textContent = ['Not yet. Listen once more.', D.oops, `${cook()} raises an eyebrow. Listen again.`][wrong % 3]; say(clip(line, 'cook')); } else if (k === D.timed) timing(); else good(); } }, COOK[n])));
    const timing = () => { const bar = h('div', { className: 'heat' }, h('i'), h('b')), t0 = performance.now(); let on = true; const f = n => { if (!on) return; bar.lastChild.style.left = Math.abs(((n - t0) / 1500) % 2 - 1) * 97 + '%'; requestAnimationFrame(f); }; requestAnimationFrame(f); said.textContent = D.when; acts.replaceChildren(bar, h('button', { id: 'roll', className: 'go', onclick: () => { const p = parseFloat(bar.lastChild.style.left); if (p > 33 && p < 65) { on = false; good(); } else { wrong += .5; said.textContent = p <= 33 ? D.early : D.late; } } }, D.button)); $('roll').focus(); };
    b.body.replaceChildren(count(k, 6), pic, h('div', { className: 'row' }, hear(line, 'cook'), show, h('button', { id: 'whole', onclick: () => g.textContent = g.textContent ? '' : en(line.en) }, 'English')), text, g, acts, said); if (M.S.jp.mode !== 'text') say(clip(line, 'cook'));
  }));
  b.close(); await talk(D.scene + '_end'); return finish(board(D.name, '家庭科 (Home economics)'), stars(wrong, 6));
}
function pan(c, k) { // k steps finished
  const x = c.getContext('2d'), R = (f, a, b, w, hh) => { x.fillStyle = f; x.fillRect(a, b, w, hh); }; R('#dfe5ea', 0, 0, 120, 64); R('#c9d2da', 0, 52, 120, 12);
  R('#8fb7e0', 12, 26, 36, 22); R('#a9caea', 12, 26, 36, 4); R('#6f97c0', 16, 48, 28, 3); if (k >= 1 && k < 5) { R(k >= 3 ? '#f7cf5a' : '#fff6dc', 15, 28, 30, 7); if (k < 3) for (const a of [19, 28, 37]) R('#f2a531', a, 29, 5, 5); } if (k === 2) for (let i = 0; i < 6; i++) R('#fff', 18 + i * 4, 28, 1, 2); if (k === 3) { R('#8a5a3c', 40, 12, 2, 20); R('#8a5a3c', 45, 14, 2, 18); }
  R('#3b3f52', 62, 30, 40, 18); R('#53586e', 64, 32, 36, 13); R('#8a5a3c', 102, 36, 16, 5); if (k === 4) { R('#f3e3a0', 66, 34, 14, 2); R('#f3e3a0', 82, 40, 12, 2); } if (k === 5) { R('#f7cf5a', 70, 33, 22, 10); R('#e0a93a', 70, 41, 22, 2); R('#fbe08a', 72, 34, 16, 2); } if (k === 6) { R('#fff', 60, 28, 44, 20); R('#cfd8e2', 60, 46, 44, 3); for (let i = 0; i < 6; i++) { R('#f7cf5a', 64 + i * 6, 34, 5, 9); R('#e0a93a', 65 + i * 6, 37, 3, 3); } }
}
function soup(c, k) { // k steps finished
  const x = c.getContext('2d'), R = (f, a, b, w, hh) => { x.fillStyle = f; x.fillRect(a, b, w, hh); }; R('#dfe5ea', 0, 0, 120, 64); R('#c9d2da', 0, 52, 120, 12);
  if (k === 6) { for (const a of [16, 66]) { R('#7a2638', a, 28, 38, 12); R('#5c1c2a', a + 6, 40, 26, 6); R('#c98a4b', a + 3, 28, 32, 6); R('#fff', a + 8, 29, 5, 4); R('#fff', a + 21, 30, 5, 4); R('#2f5a49', a + 15, 30, 4, 2); R('#fff', a + 12, 16, 2, 7); R('#fff', a + 22, 13, 2, 8); } return; }
  R('#5b5f7c', 14, 24, 48, 26); R('#7a7f99', 14, 24, 48, 3); R('#5b5f7c', 6, 28, 8, 5); R('#5b5f7c', 62, 28, 8, 5); if (k >= 1) R(k >= 5 ? '#c98a4b' : '#ecd9a0', 17, 28, 42, 9); if (k >= 3) { for (const a of [21, 34, 47]) R('#fff', a, 30, 6, 5); for (const a of [29, 42]) R('#2f5a49', a, 31, 4, 3); } if (k >= 1 && k < 4) for (let i = 0; i < 6; i++) R('#e8842f', 20 + i * 6, 51, 3, 4);
  R('#d8a56a', 76, 40, 38, 9); if (k < 3) { if (k === 2) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) R('#fff', 80 + i * 8, 31 + j * 5, 6, 4); else R('#fff', 82, 30, 26, 10); } if (k === 3 || k === 4) { R('#8a5a3c', 84, 32, 20, 8); R('#c98a4b', 86, 30, 16, 4); }
}
export const LESSON = { kokugo: null, bunka: katakana, reki: history, katei: cooking };

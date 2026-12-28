// The small games on special days: the borrowing race, the food stall, karuta and the exams. Nothing here can go badly wrong: a mistake is just another try.
import * as M from './state.js';
import { STORY } from './story.js';
import { $, h, en, shuffle, band, wordsOf, lineNodes, clip, lineFor } from './ui.js';
import { say, stop } from './audio.js';
import { board } from './lessons.js';
import { play, study } from './sound.js';
import { keep } from './resume.js';

export const lines = name => STORY[name][0].lines, fit = name => { const all = lines(name), mine = all.filter(l => !l.b || l.b === band()); return mine.length ? mine : all; };
export const count = (k, n) => h('p', { className: 'note' }, `${k + 1} of ${n}`), next = (b, text, go) => { b.body.append(h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: go }, text))); $('go').focus({ preventScroll: true }); };
/** The spoken line, with its buttons. The words show at once in text modes, and otherwise when asked for. */
export function heard(line, who) {
  const quiet = M.S.jp.mode === 'text', words = () => [h('p', { className: 'line', lang: 'ja' }, lineNodes(wordsOf(line.w, who), who))];
  const show = h('div', {}, M.S.jp.mode === 'voice' ? h('p', { className: 'line' }, '♪ ♪ ♪') : words());
  return { show, reveal: () => show.replaceChildren(...words()), tools: h('div', { className: 'row' }, h('button', { id: 'replay', onclick: () => say(clip(line, who)) }, quiet ? 'Play voice' : 'Listen'), h('button', { id: 'slowly', onclick: () => say(clip(line, who), true) }, 'Slowly'), M.S.jp.mode === 'voice' && h('button', { id: 'reveal', onclick: () => show.replaceChildren(...words()) }, 'Show Japanese')), start: () => { if (!quiet) say(clip(line, who)); } };
}
/** Hear a line, pick one of the cards. right(line) is the card's text. ordered: the lines come in the order they were written. Resolves with how many were right the first time. */
export async function pickRounds(b, name, who, n, { face, ordered, tries = 'Something else. Listen once more.', done = () => '', cards = 4, button = 'Next' }) {
  const deck = (ordered ? fit(name) : shuffle(fit(name))).slice(0, n), all = fit(name); let first = 0;
  for (let k = 0; k < deck.length; k++) await new Promise(go => {
    const line = deck[k], opts = shuffle([line, ...shuffle(all.filter(l => l !== line)).slice(0, cards - 1)]), said = h('p', { className: 'note', role: 'status' }), ear = heard(line, who); let clean = true;
    b.body.replaceChildren(count(k, deck.length), ear.show, ear.tools, h('div', { className: 'grid4' }, opts.map(o => h('button', { onclick: e => {
      if (o !== line) { clean = false; e.currentTarget.disabled = true; play('again'); said.textContent = tries; ear.start(); return; }
      if (clean) first++; play('yes'); b.body.querySelectorAll('.grid4 button').forEach(x => x.disabled = x !== e.currentTarget); ear.reveal(); said.textContent = done(line); next(b, k === deck.length - 1 ? 'Finish' : button, go);
    } }, face(o)))), said); ear.start();
  });
  return first;
}
export const over = (b, title, text) => new Promise(r => { play('star'); b.body.replaceChildren(h('h2', {}, title), h('p', {}, text)); next(b, 'Continue', () => { b.close(); stop(); r(); }); });
const capital = t => t[0].toUpperCase() + t.slice(1);

/** The borrowing race on sports day. Gives back how many of five were right the first time. */
export const borrow = () => keep('game borrow', async () => {
  const b = board('The borrowing race', '借り物競走 (karimono kyousou)'); const n = await pickRounds(b, 'y_g_borrow', 'annc', 5, { face: l => capital(l.en), tries: 'You run up with it, and everyone shakes their heads. Listen again!', done: l => `Yes: ${l.en}! Somebody lends it to you. Run!`, button: 'Run on' });
  await over(b, n > 3 ? 'Over the line!' : 'You made it!', n > 3 ? 'You drop everything over the line and hear a great roar.' : 'Not the fastest, but certainly the most cheerful race of the day.'); return n;
});

/** Karuta: hear a proverb, take the card with its first sound. Gives back how many of six you took at the first try. */
const PICTURES = ['A dog and a stick', 'Dumplings under a tree', 'A monkey in mid-air', 'A laughing family', 'Someone sitting on a stone', 'A mountain of dust', 'A cat and gold coins', 'A round doll getting up again', 'A sunny day and a rainy one', 'Two travellers on a road'];
export const karuta = () => keep('game karuta', async () => {
  const all = lines('y_g_karuta'), b = board('Karuta', 'かるた大会 (karuta taikai)'), kana = l => { const w = wordsOf(l.w, 'teacher')[0]; return (w[1] || w[0])[0]; };
  const n = await pickRounds(b, 'y_g_karuta', 'teacher', 6, { cards: 6, tries: 'That’s another card. Listen to the very first sound.', done: l => l.en, face: l => [h('b', { lang: 'ja', className: 'big' }, kana(l)), h('small', {}, PICTURES[all.indexOf(l)])] });
  await over(b, n > 4 ? 'You win the round!' : 'A good round!', n > 4 ? 'Your pile of cards is the highest. Everyone claps, and wants a rematch.' : 'Your friend was faster by a hair. These proverbs will come in useful all your life.'); return n;
});

/** The food stall: hear an order, put the right number of each on the counter. Gives back how many of five were right the first time. */
const FOOD = [['fried noodles', '焼きそば', 'yakisoba'], ['octopus balls', 'たこ焼き', 'takoyaki'], ['shaved ice', 'かき氷', 'kakigoori']];
const wanted = line => FOOD.map(([name]) => +(line.en.match(new RegExp(`(\\d) ${name}`))?.[1] || 0));
export const stall = () => keep('game stall', async () => {
  const b = board('At the food stall', '屋台 (yatai)'), deck = shuffle(fit('y_g_order')).slice(0, 5); let first = 0;
  for (let k = 0; k < deck.length; k++) await new Promise(go => {
    const line = deck[k], want = wanted(line), put = [0, 0, 0], ear = heard(line, 'passer'), said = h('p', { className: 'note', role: 'status' }, 'Put the order on the counter.'), rows = h('div', { className: 'stall' }); let clean = true;
    const paint = () => rows.replaceChildren(...FOOD.map(([name, ja, ro], i) => h('div', { className: 'row' }, h('button', { aria: { label: 'One less: ' + name }, disabled: !put[i], onclick: () => { put[i]--; paint(); } }, '−'), h('b', {}, String(put[i])), h('button', { id: 'add' + i, aria: { label: 'One more: ' + name }, disabled: put[i] > 8, onclick: () => { put[i]++; paint(); } }, '+'), h('span', { lang: 'ja' }, ja), h('small', {}, ` ${ro}, ${name}`))));
    const serve = h('button', { id: 'serve', className: 'go', onclick: () => {
      if (put.join() !== want.join()) { clean = false; play('again'); said.textContent = 'The customer looks at the counter, then at you. Listen once more.'; ear.start(); return; }
      if (clean) first++; play('till'); serve.remove(); rows.querySelectorAll('button').forEach(x => x.disabled = true); ear.reveal(); said.textContent = `Just right. ${line.en}`; next(b, k === deck.length - 1 ? 'Finish' : 'Next customer', go);
    } }, 'Hand it over');
    globalThis.__order = want; /* for the automatic test */ b.body.replaceChildren(count(k, deck.length), ear.show, ear.tools, rows, said, h('div', { className: 'row end' }, serve)); paint(); ear.start();
  });
  await over(b, 'The queue’s gone', first > 3 ? 'Five orders, hardly a slip. The cook wipes away a tear, or it may be the onions.' : 'Everyone got their food in the end, and nobody minded waiting for a smile.'); return first;
});

/* ---- exams ---- */
/** Things people really said to the player: the line, and a question about it with English answers. */
function met() {
  const out = [];
  for (const name of new Set(Object.keys(M.S.story.flags.year?.seen || {}).concat(Object.keys(M.S.story.marks).map(k => k.replace(/\d+$/, ''))))) { const steps = STORY[name]; if (!steps || /^(l_|heart|s_)|love/.test(name)) continue; steps.forEach((s, i) => { const said = steps[i - 1]; if (s.t === 'ask' && !s.opts[0].w && said?.t === 'say' && !/\{/.test(JSON.stringify(said.lines.map(l => l.en)))) out.push([said, s]); }); }
  return out;
}
/** Listening questions from conversations the player has had, and words from the notebook. Gives back the marks out of 100. */
export const exam = title => keep('game exam', async () => {
  study(true); const b = board(title, '試験 (shiken)'), known = Object.entries(M.S.story.words).filter(([, v]) => v[2]?.length > 1), listen = shuffle(met()).slice(0, 6), words = known.length > 5 ? shuffle(known).slice(0, 4) : [], total = listen.length + words.length; let right = 0, k = 0;
  const ask = (top, opts, good, after) => new Promise(go => { b.body.replaceChildren(count(k++, total), ...top, h('div', { className: 'replies' }, shuffle(opts).map(o => h('button', { className: 'pick', onclick: e => { const ok = o === good; if (ok) right++; play(ok ? 'yes' : 'again'); b.body.querySelectorAll('.pick').forEach(x => { x.disabled = true; if (x.textContent === en(good)) x.classList.add('good'); }); b.body.append(h('p', { className: 'note', role: 'status' }, ok ? 'That’s right.' : `It was: ${en(good)}`)); after?.(); next(b, k === total ? 'Put down your pencil' : 'Next', go); } }, en(o))))); });
  for (const [said, q] of listen) { const line = lineFor(said.lines, said.who), ear = heard(line, said.who), good = q.opts[0].en; const p = ask([ear.show, ear.tools, h('p', { className: 'q' }, en(q.q, said.who))], q.opts.map(o => o.en), good, ear.reveal); ear.start(); await p; }
  for (const [w, v] of words) await ask([h('p', { className: 'q' }, 'What does this word mean?'), h('p', { className: 'line big', lang: 'ja' }, M.S.jp.script === 'kanji' ? w : M.S.jp.script === 'romaji' ? v[1] : v[0])], [v[2], ...shuffle([...new Set(known.map(x => x[1][2]))].filter(x => x !== v[2])).slice(0, 2)], v[2]);
  study(false); const marks = total ? Math.round(right / total * 100) : 60; await over(b, 'Pencils down', 'You’ll get your marks back next week. Nothing depends on them, except perhaps what goes on the fridge.'); return marks;
});

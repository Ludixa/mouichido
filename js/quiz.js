// The word quiz at bedtime, and the short summary of the day. Entirely optional: it can be stopped at any point, and nothing in the story depends on it.
// Words you get wrong come back the next night. Each time you know one, it stays away longer.
import * as M from './state.js';
import { h, wordsOf, lineNodes, en, shuffle, plain, clip, toast } from './ui.js';
import { say, sayWord } from './audio.js';
import { play as sfx } from './sound.js';
import { storyLines } from './class.js';

import { GRAMMAR } from './story.js';
import { romajiToKana, toHiragana } from './reply/kana.js';
import { written } from './kanji.js';

/** Nights until a word comes back, by how many times running you've known it. */
const REST = [1, 1, 2, 4, 8, 16], N = () => M.S.story.words, night = () => M.S.story.nights || 0;
export const KINDS = [['meaning', 'What it means', 'See or hear a word and pick its meaning'], ['choose', 'Fill the gap', 'Pick the word missing from a line you’ve met'], ['fill', 'Fill the gap yourself', 'The same, with no choices: type it'], ['type', 'Say it in Japanese', 'See the English and type the word'], ['particles', 'Particles', 'は, が, に, で: put the little word back'], ['mix', 'A bit of everything', 'All of them, shuffled']];
const wordList = () => Object.entries(N()).filter(([, v]) => v[2]?.length > 1);
/** Words due tonight, the ones you missed first, then new ones, then whatever has rested longest. */
const queue = () => shuffle(wordList()).sort((a, b) => rank(a[1]) - rank(b[1]));
const rank = v => { const due = v[6] || 0, box = v[5] || 0; return due > night() ? 100 + due - night() : v[8] ? 0 : box + 1; };   // v[8]: got wrong last time
export const dueCount = () => wordList().filter(([, v]) => (v[6] || 0) <= night()).length;
export const weak = () => wordList().filter(([, v]) => v[8]).slice(-6);
function mark(w, ok) { const v = N()[w]; if (!v) return; while (v.length < 8) v.push(0); v[5] = ok ? Math.min(5, (v[5] || 0) + 1) : 0; v[6] = night() + REST[v[5]]; if (ok) v[4] = (v[4] || 0) + 1; v[8] = ok ? 0 : 1; M.save(); }
const asWord = ([w, v]) => [w, ...v.slice(0, 3)];
/** What a typed answer sounds like: romaji, hiragana, katakana and kanji all count. */
const sounds = t => { const s = t.trim().toLowerCase().replace(/[\s。、.,!?！？]/g, ''); return toHiragana(/[a-z]/.test(s) ? romajiToKana(s) : s).replace(/ー/g, '').replace(/づ/g, 'ず').replace(/ぢ/g, 'じ'); };
const same = (t, w) => t.trim() === w[0] || sounds(t) === toHiragana(w[1]).replace(/ー/g, '').replace(/づ/g, 'ず').replace(/ぢ/g, 'じ') || w[1] === 'は' && /^wa$/i.test(t.trim()) || w[1] === 'へ' && /^e$/i.test(t.trim()) || w[1] === 'を' && /^o$/i.test(t.trim());

/** Lines you've met that hold a word, as gaps. */
function gaps(test, max) {
  const out = []; for (const l of shuffle(storyLines())) { const ws = wordsOf(l.w, l.who), at = ws.findIndex(test); if (at < 0 || ws.filter(w => w.length > 1).length < 3 || ws.length > 24) continue; out.push({ l, ws, at }); if (out.length >= max) break; } return out;
}
const SMALL = ['は', 'が', 'を', 'に', 'で', 'と', 'も', 'の', 'へ', 'から', 'まで', 'や'], TWIN = { に: 'へ', へ: 'に' };
function make(kind, n, used) {
  const all = wordList(), q = queue().filter(([w]) => !used.has(kind + w)), out = [];
  if (kind === 'mix') { const kinds = ['meaning', 'choose', 'particles', 'type', 'fill', 'meaning']; for (let i = 0; i < n; i++) { const one = make(kinds[i % kinds.length], 1, used)[0] || make('meaning', 1, used)[0]; if (one) out.push(one); } return out; }
  if (kind === 'particles') {
    for (const g of gaps(w => w[4] && SMALL.includes(w[0]), 60)) { const w = g.ws[g.at], id = 'p' + g.l.id; if (used.has(id) || out.length >= n) continue; used.add(id);
      const ok = [w[0], ...(w[4] === 'ni_to' || w[0] === 'へ' ? [TWIN[w[0]]] : [])], no = shuffle(SMALL.filter(x => !ok.includes(x) && !(w[0] === 'は' && x === 'が') && !(w[0] === 'が' && x === 'は') && !(['は', 'が', 'を'].includes(w[0]) && x === 'も'))).slice(0, 2); out.push({ kind, ...g, w, ok, opts: shuffle([[w[0], w[1], w[2], w[3], w[4]], ...no.map(x => [x, x, '', ''])]) }); }
    return out;
  }
  for (const e of q) {
    if (out.length >= n) break; const w = asWord(e), id = kind + e[0]; if (used.has(id)) continue;
    if (kind === 'meaning') { const no = shuffle(all.filter(o => o[1][2] !== w[3])).slice(0, 2).map(o => o[1][2]); if (no.length < 2) continue; out.push({ kind, w, opts: shuffle([w[3], ...no]) }); }
    else if (kind === 'type') out.push({ kind, w });
    else { const g = gaps(x => x[0] === w[0] && x[3] === w[3], 1)[0] || gaps(x => x[0] === w[0], 1)[0]; if (!g) continue; const here = g.ws[g.at], long = shuffle(all.filter(o => o[0] !== w[0] && o[1][2] !== here[3] && !(here[4] || SMALL.includes(o[0])))).slice(0, 2).map(asWord); if (kind === 'choose' && long.length < 2) continue; out.push({ kind, ...g, w: here, opts: shuffle([here, ...long]) }); }
    used.add(id);
  }
  return out;
}

/** Runs the quiz on the card. Resolves with { asked, right, missed: [words] }, or null if the player went straight to sleep. */
export function quiz(box) {
  const j = M.S.jp, used = new Set(), tally = { asked: 0, right: 0, missed: [] };
  return new Promise(done => {
    const show = (...kids) => { box.hidden = false; box.replaceChildren(h('div', { className: 'sheet quiz' }, ...kids)); box.scrollTop = 0; (box.querySelector('input:not([type=range])') || box.querySelector('.go'))?.focus({ preventScroll: true }); };
    const leave = v => { box.hidden = true; box.replaceChildren(); done(v); };
    const kinds = () => h('div', { className: 'cards kinds', role: 'group', aria: { label: 'Kind of question' } }, KINDS.map(([k, t, d]) => h('button', { id: 'qk-' + k, aria: { pressed: String(j.quiz === k) }, onclick: e => { j.quiz = k; M.save(); box.querySelectorAll('.kinds button').forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); } }, h('span', {}, t), h('small', {}, d))));
    const count = () => h('div', { className: 'row' }, h('span', {}, 'Questions'), [5, 10, 20].map(n => h('button', { id: 'qn-' + n, aria: { pressed: String(j.quizN === n) }, onclick: e => { j.quizN = n; M.save(); [...e.currentTarget.parentElement.querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); } }, n)));
    const start = () => show(h('p', { className: 'crumb', lang: 'ja' }, '復習 (Review)'), h('h2', {}, 'Before you sleep'), h('p', {}, `${wordList().length} words in your notebook${dueCount() ? `, ${dueCount()} ready to look at again` : ''}. Stop whenever you like: it never changes anything in the story.`), kinds(), count(), h('div', { className: 'row end' }, h('button', { id: 'card1', onclick: () => leave(null) }, 'Straight to sleep'), h('button', { id: 'card0', className: 'go', onclick: () => round(j.quizN) }, 'Start')));
    const over = why => show(h('p', { className: 'crumb', lang: 'ja' }, '復習 (Review)'), h('h2', {}, tally.asked ? `${tally.right} of ${tally.asked} first time` : why || 'That’s all for tonight'), why && tally.asked > 0 && h('p', {}, why), tally.missed.length > 0 && [h('p', {}, 'These will come back soon:'), h('p', { className: 'line', lang: 'ja' }, lineNodes([...new Map(tally.missed.map(w => [w[0], w])).values()].flatMap((w, i) => i ? [['、'], w] : [w]), 'f'))], kinds(), h('div', { className: 'row end' }, h('button', { id: 'more', onclick: () => round(j.quizN) }, 'More questions'), h('button', { id: 'go', className: 'go', onclick: () => leave(tally) }, 'Sleep')));
    async function round(n) {
      const list = make(j.quiz, n, used); if (!list.length) return over(wordList().length < 3 ? 'Meet a few more words first. Click any word in a conversation to keep it.' : 'No new questions of this kind tonight. Try another kind.');
      for (let i = 0; i < list.length; i++) {
        const r = await ask(list[i], `${i + 1} of ${list.length}`, () => { const extra = make(j.quiz, 5, used); list.push(...extra); toast(extra.length ? `${extra.length} more added.` : 'That’s every question of this kind for tonight.'); return list.length; });
        if (r === 'stop') return over('Stopped. Everything you answered still counts.');
        if (!r && !list[i].again && list.length < 60) list.splice(Math.min(list.length, i + 4), 0, { ...list[i], again: true });   // missed ones come round again tonight
      }
      sfx('star'); over();
    }
    /** One question. Resolves true if it was right first time, false if not, or 'stop'. */
    const ask = (q, label, more) => new Promise(next => {
      let wrong = 0; const w = q.w, gap = q.at !== undefined, said = h('p', { className: 'note', role: 'status' }), typed = q.kind === 'fill' || q.kind === 'type', place = h('span', {}, label), who = q.l?.who || 'f';
      const face = x => { const f = written(x, j); return j.script === 'romaji' ? x[2] || x[0] : f.ruby ? h('ruby', {}, f.text, h('rt', {}, f.ruby)) : f.text; };
      const speaker = x => h('button', { className: 'hear', title: 'Hear it', aria: { label: 'Hear the word' }, onclick: () => sayWord(x, q.l ? undefined : 'f') }, '♪');
      const line = shown => h('p', { className: 'line', lang: 'ja' }, lineNodes(q.ws.slice(0, q.at), who), shown ? h('b', { className: 'gap on' }, lineNodes([w], who)) : h('b', { className: 'gap' }, '？'), lineNodes(q.ws.slice(q.at + 1), who));
      const tools = () => h('div', { className: 'row end' }, h('button', { id: 'stop', onclick: () => next('stop') }, 'Stop'), h('button', { id: 'addmore', onclick: e => { place.textContent = label.replace(/\d+$/, more()); e.currentTarget.disabled = true; } }, 'More questions'));
      const count1 = () => { tally.asked++; if (wrong) tally.missed.push(w); else tally.right++; };
      const right = () => { sfx('yes'); if (!q.again || !wrong) mark(w[0], !wrong);
        show(h('p', { className: 'note' }, place), h('div', { className: 'result good' }, gap ? [line(true), h('p', {}, en(q.l.en, q.l.who))] : h('p', { className: 'line big', lang: 'ja' }, lineNodes([w], 'f')), h('p', {}, h('b', {}, w[0] === w[1] ? w[2] : `${w[1]}, ${w[2]}`), ': ', w[3])), h('div', { className: 'row end' }, h('button', { id: 'stop', onclick: () => { count1(); next('stop'); } }, 'Stop'), h('button', { id: 'replay', onclick: () => gap ? say(clip(q.l, q.l.who)) : sayWord(w, 'f') }, 'Hear it'), h('button', { id: 'go', className: 'go', onclick: () => { count1(); next(!wrong); } }, 'Next')));
        if (j.mode !== 'text') gap ? say(clip(q.l, q.l.who)) : sayWord(w, 'f'); };
      const miss = t => { wrong++; mark(w[0], false); sfx('again'); said.textContent = t; };
      const hint = () => { const k = toHiragana(w[1]); said.textContent = `It has ${[...k].length} kana and starts with ${k[0]}.`; if (!wrong) wrong = 1; };
      const give = () => { wrong = Math.max(1, wrong); mark(w[0], false); right(); };
      const head = gap ? [h('p', { className: 'q' }, 'What’s missing?'), line(false), h('p', { className: 'note' }, en(q.l.en, q.l.who))]
        : q.kind === 'type' ? [h('p', { className: 'q' }, 'How do you say this in Japanese?'), h('h2', { className: 'big' }, w[3])]
          : [h('p', { className: 'q' }, 'What does it mean?'), h('div', { className: 'askword' }, h('h2', { lang: 'ja', className: 'big' }, h('button', { className: 'wordbtn', lang: 'ja', title: 'Hear it', onclick: () => sayWord(w, 'f') }, h('span', { className: 'plainword' }, face(w)))), speaker(w))];
      if (typed) {
        const input = h('input', { type: 'text', id: 'said', placeholder: 'Romaji or Japanese', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, lang: 'ja', onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) check(); } });
        const twins = () => wordList().filter(([, v]) => v[2] === w[3]).map(asWord), check = () => { if (!input.value.trim()) return; if (same(input.value, w) || twins().some(x => same(input.value, x))) right(); else miss('Not quite. Try again, or ask for a hint.'); };
        show(h('p', { className: 'note' }, place), head, h('div', { className: 'row typed' }, input, h('button', { id: 'send', className: 'go', onclick: check }, 'Check')), h('div', { className: 'row' }, h('button', { id: 'hint', onclick: hint }, 'Hint'), h('button', { id: 'tell', onclick: give }, 'Show me')), said, tools());
      } else {
        const good = o => gap ? (q.ok ? q.ok.includes(o[0]) : o === w || o[0] === w[0]) : o === w[3];
        show(h('p', { className: 'note' }, place), head, h('div', { className: 'replies' }, q.opts.map(o => h('button', { className: 'pick', lang: gap ? 'ja' : 'en', onclick: e => { if (good(o)) right(); else { e.currentTarget.disabled = true; miss(gap ? `${o[0]} doesn’t fit here. Have another look.` : 'Not that one. Have another look.'); } } }, gap ? h('span', { className: 'plainword' }, face(o)) : o))), said, tools());
        if (q.kind === 'meaning' && j.mode === 'voice') sayWord(w, 'f');
      }
    });
    if (wordList().length < 4) return done(null); start();
  });
}

/** What today brought: shown with "good night". */
export function daySummary(result) {
  const S = M.S.story, today = Object.entries(N()).filter(([, v]) => v[7] === S.day && v[2]?.length > 1).map(asWord), gram = Object.keys(S.gram).filter(i => S.gram[i] === S.day && GRAMMAR[i]), slips = S.study.slips.filter(x => x.day === S.day).map(x => x.place).filter(Boolean), next = [];
  const list = ws => h('p', { className: 'line small', lang: 'ja' }, lineNodes(ws.flatMap((w, i) => i ? [['、'], w] : [w]), 'f')), miss = result?.missed.length ? result.missed : weak().map(asWord);
  if (miss.length) next.push(h('div', {}, h('b', {}, 'Words to look at again'), list([...new Map(miss.map(w => [w[0], w])).values()].slice(0, 6))));
  if (slips.length) next.push(h('p', {}, h('b', {}, 'A talk to try again: '), [...new Set(slips)].slice(0, 2).join(', '), '. Your Japanese teacher can help.'));
  return h('div', { className: 'today' }, h('h3', {}, 'New words today'), today.length ? [h('p', { className: 'note' }, `${today.length} new word${today.length === 1 ? '' : 's'}. Click one to hear it.`), list(today.slice(-14))] : h('p', { className: 'note' }, 'None today. Click a word in a conversation to keep it.'),
    gram.length > 0 && [h('h3', {}, 'New grammar'), h('ul', {}, gram.slice(-4).map(i => h('li', {}, GRAMMAR[i][1])))], next.length > 0 && [h('h3', {}, 'What to practise next'), next]);
}


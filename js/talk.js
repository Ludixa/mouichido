// Conversations: hear a line, look closer if you need to, then pick, type or say a reply.
import * as M from './state.js';
import { sceneFor } from './areas.js';
import { STORY, LOVE } from './story.js';
import { $, h, sex, en, wordsOf, plain, clip, lineNodes, breakdown, lineFor, easierLine, NAMES, label, shuffle, toast } from './ui.js';
import { say, stop } from './audio.js';
import { play as sfx, feel } from './sound.js';
import { whyBox, hasWhy, metPairs, meet } from './teach.js';
import { MAPS } from './maps.js';
import { world } from './engine.js';
import { allowed, partner, spent } from './romance.js';
import { portrait, mood } from './people.js';
import { keep, openAt, tick } from './resume.js';
import { hide } from './bubble.js';
import { faceButton } from './profile.js';
import { readReply, canListen, listen } from './reply.js';
let external = null; fetch('data/extras.json').then(r => r.json()).then(l => l.includes('reply/index') && import('./reply/index.js').then(m => external = m.mountReply)).catch(() => { /* the simple reply box below is used instead */ });

/** Plays a scene. Resolves when it ends, with how many replies had to be tried again. */
export async function talk(name, opts = {}) {
  const when = { july: ['_jul', '_sep'], september: ['_sep'] }[M.S.story.start]?.find(x => STORY[name + x]); if (when) name += when;   // a scene may have versions for those who didn't come in spring
  name = sceneFor(M.S, n => STORY[n], name);
  if (!allowed(name)) return 0;
  const [wrong, last] = await keep('talk ' + name, async () => { const n = await play(name, opts); return [n, talk.last ?? 0]; }); talk.last = last; return wrong;
}
const SCRIPTS = [['kana', 'かな', 'Hiragana and katakana'], ['kanji', '漢字', 'With kanji'], ['romaji', 'abc', 'Romaji']];
export const scripts = then => h('span', { className: 'scripts', role: 'group', aria: { label: 'Show Japanese in' } }, SCRIPTS.map(([k, t, tip]) => h('button', { type: 'button', title: tip, aria: { label: tip, pressed: String(M.S.jp.script === k) }, onclick: () => { M.S.jp.script = k; M.save(); then(); } }, h('span', { className: 'jx' }, t))));
function play(name, opts) {
  const steps = STORY[name], box = $('talk'), marks = M.S.story.marks, drill = opts.drill !== undefined, end = drill ? opts.drill + 1 : steps.length;
  // seen: the Japanese is showing. eng: the English is. Each only when the player asks, in that order.
  let i = 0, line = null, all = [], easier = false, why = false, who = null, seen = false, eng = false, order = {}, heard = new Set(), open = new Set(), mounted = null, tries = 0, wrong = 0, over = false;
  const asks = steps.map((s, k) => s.t === 'ask' ? k : -1).filter(k => k >= 0);
  if (LOVE[name] && !drill) { feel('heart'); if (LOVE[name] === partner() && !/^(heart|cp_(call|wish|drift|talk))_/.test(name + '_')) spent(); }   // a phone call isn't time together
  return new Promise(done => {
    const clear = () => { mounted?.destroy?.(); mounted = null; hide(); };
    const finish = () => { over = true; clear(); stop(); box.hidden = true; box.replaceChildren(); document.onkeydown = null; feel(null); M.save(); done(wrong); };
    const go = k => { i = k; if (i >= end) return finish(); show(); };
    const speak = async slow => { if (!line) return; const l = line, ok = await say(clip(line, who), slow); if (!ok && !seen && !over && l === line) { seen = true; show(false); } };
    const lastAsk = () => asks.filter(k => k < i).pop();
    const back = k => { clear(); order = {}; let p = k; while (p > 0 && steps[p].t !== 'say') p--; line = null; go(p); };
    const simpler = () => line && easierLine(all, line, who);
    const rephrase = () => { const l = simpler(); if (l) { line = l; easier = true; eng = false; } return !!l; };
    function talkBox(...rest) {
      const j = M.S.jp, ws = line && wordsOf(line.w, who), prev = lastAsk(), again = () => show(false);
      box.hidden = false; hide();
      box.replaceChildren(...[line && h('div', { className: 'heard' }, faceButton(who, portrait(who, mood(line, who)), () => ({ after: again })), h('div', { className: 'body' }, h('div', { className: 'who' }, label(who), seen && scripts(again)),
        h('p', { className: 'line', lang: 'ja' }, seen ? lineNodes(ws, who) : '♪ ♪ ♪'), eng && h('div', { className: 'gloss', role: 'status' }, h('p', {}, en(line.en, who)), seen && breakdown(ws, who)), why && whyBox(line),
        h('div', { className: 'row tools' }, h('button', { id: 'replay', onclick: () => speak() }, j.mode === 'text' ? 'Play voice' : 'Replay'), h('button', { id: 'slowly', onclick: () => speak(true) }, 'Slowly'),
          h('button', { id: 'reveal', aria: { pressed: String(seen) }, onclick: () => { seen = !seen; if (seen) eng = false; show(false); } }, seen ? 'Hide Japanese' : 'Show Japanese'), h('button', { id: 'whole', aria: { pressed: String(eng) }, onclick: () => { eng = !eng; show(false); } }, eng ? 'Hide English' : 'Show English'),
          j.teach && hasWhy(line) && h('button', { id: 'why', aria: { expanded: String(why) }, onclick: () => { why = !why; show(false); } }, 'Why?'), simpler() && h('button', { id: 'simple', onclick: () => { rephrase(); show(false); speak(); } }, 'Simpler, please'), !drill && prev !== undefined && h('button', { id: 'rewind', onclick: () => back(prev) }, 'Back one choice'), !drill && i > 0 && h('button', { id: 'restart', onclick: () => back(0) }, 'From the start')))), ...rest].flat().filter(Boolean));
      box.scrollTop = 0;
    }
    const next = (text = 'Continue') => h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: () => go(i + 1) }, text));
    function show(fresh = true) {
      const s = steps[i]; clear(); if (fresh && !drill) tick(name, i);
      if (s.t === 'say') { if (fresh) { who = opts.as?.[s.who] || s.who; all = s.lines; line = lineFor(all, who); metPairs(line); easier = why = eng = false; seen = M.S.jp.mode !== 'voice'; } talkBox(next(i === end - 1 ? 'Done' : 'Continue')); $('go')?.focus({ preventScroll: true }); if (fresh && M.S.jp.mode !== 'text') speak(); }
      else if (s.t === 'note') { const E = M.S.story.manners; if (!E.includes(s.text)) E.push(s.text); talkBox(h('div', { className: 'manners' }, h('b', {}, 'Good to know'), h('p', {}, en(s.text, who))), next('Got it')); $('go').focus({ preventScroll: true }); }
      else { if (fresh) { tries = 0; heard.clear(); open.clear(); } ask(s, fresh); }
    }
    function answer(s, o) {
      const k0 = s.opts.indexOf(o), key = name + i, points = { '+': 2, '~': 2, '-': 0 }[o.k]; clear(); tries++;
      sfx(o.k !== '-' ? 'yes' : 'again');
      if (LOVE[name] && !drill) { if (o.k === '+' && o.w) M.S.story.warm[key] = 1; else if (o.w) delete M.S.story.warm[key]; }
      if (o.k !== '-' && !drill) { if (marks[key] === undefined || tries === 1) marks[key] = tries === 1 ? points : 1; }
      const ja = o.w && wordsOf(o.w, 'me'), good = o.k !== '-', right = s.opts[0], about = good ? o : right; if (good) metPairs(o);
      if (good) talk.last = k0; else wrong++; if (!good && !drill && name !== 'now' && !LOVE[name] && !/^l_(ni|ok)/.test(name)) { const L = M.S.story.study.slips; if (!L.some(x => x.sc === name && x.k === i)) L.push({ sc: name, k: i, place: MAPS[world.map]?.name || '', day: M.S.story.day }); if (L.length > 8) L.shift(); }
      const text = o.c ? en(o.c, who) : good ? (ja ? 'That works.' : 'That’s right.') : ja ? 'Not quite the right moment for that one.' : 'Not quite. Listen once more.';
      if (ja && M.S.me.speaks && M.S.jp.mode !== 'text') say(clip(o, 'me'));
      talkBox(h('div', { className: 'result ' + (good ? 'good' : 'soft') }, ja ? h('p', { className: 'line', lang: 'ja' }, lineNodes(ja, 'me')) : h('p', {}, h('b', {}, en(o.en, who))), ja && h('p', { className: 'note' }, en(o.en, who)), h('p', {}, text), M.S.jp.teach && hasWhy(about) && h('details', { className: 'whyd' }, h('summary', {}, good ? 'Why does this work?' : 'What to look for'), whyBox(about))),
        h('div', { className: 'row end' }, !good && h('button', { id: 'retry', className: 'go', onclick: () => { order[i] = null; const again = M.S.jp.teach && rephrase(); show(false); if (again) { toast(`${NAMES[who]().split(',')[0]} says it another way.`); speak(); } } }, 'Try again'), good && h('button', { id: 'go', className: 'go', onclick: () => go(i + 1) }, 'Continue')));
      (good ? $('go') : $('retry')).focus({ preventScroll: true });
    }
    /** Every way of replying the player has ticked, side by side: a list to pick from, and a box to type in or speak into. */
    function ask(s, fresh) {
      const spoken = !!s.opts[0].w, j = M.S.jp, list = order[i] ||= shuffle(s.opts), hint = h('p', { className: 'hint', hidden: true }, s.hint ? en(s.hint, who) : ''), has = k => j.replies.includes(k), picks = !spoken || has('pick'), writes = spoken && (has('type') || has('speak'));
      const tip = spoken && meet(s.opts[0].g, name + i), hintBtn = s.hint && j.hints && h('button', { id: 'hint', onclick: () => { hint.hidden = !hint.hidden; } }, 'Hint');
      // By ear: the first tap plays a reply and shows its words, the second one says it.
      const shut = o => j.mode === 'voice' && !seen && !heard.has(o), hearReply = o => { const was = shut(o); heard.add(o); if (was) show(false); say(clip(o, 'me')); }, words = o => wordsOf(o.w, 'me');
      const row = (o, k) => !spoken ? h('button', { className: 'pick', onclick: () => answer(s, o) }, en(o.en, who)) : [h('div', { className: 'reply' }, h('button', { className: 'pick', lang: 'ja', onclick: () => shut(o) ? hearReply(o) : answer(s, o) }, shut(o) ? `♪ ${k + 1}` : lineNodes(words(o), 'me', false)), h('button', { title: 'Hear it', aria: { label: 'Hear reply ' + (k + 1) }, onclick: () => hearReply(o) }, '♪'),
        j.hints && h('button', { title: 'What it means', aria: { label: 'Meaning of reply ' + (k + 1), expanded: String(open.has(o)) }, onclick: () => { open.has(o) ? open.delete(o) : open.add(o); show(false); } }, '?')), open.has(o) && h('div', { className: 'mean' }, h('p', {}, en(o.en, who)), !shut(o) && breakdown(words(o), 'me'))];
      const slot = writes && h('div', { id: 'replybox' });
      talkBox(h('p', { className: 'q' }, en(s.q, who)), tip && h('div', { className: 'tip' }, h('b', {}, 'New: ' + tip[1]), h('p', {}, tip[2])), hint, picks && h('div', { className: 'replies' }, list.map(row)), picks && spoken && list.some(shut) && h('p', { className: 'note' }, 'Tap a reply to hear it. Tap again to say it.'), slot, h('div', { className: 'row' }, hintBtn, spoken && ways()));
      if (writes) write(s, slot, fresh && !picks);
    }
    function write(s, slot, focus) {
      const j = M.S.jp, forms = s.opts.map((o, k) => { const w = wordsOf(o.w, 'me'); return { id: k, ja: plain(w, 0), kana: plain(w, 1), romaji: plain(w, 2), en: en(o.en, who) }; });
      if (external) { mounted = external(slot, { options: forms, settings: j, focus, onSettings: M.save, onReply: r => answer(s, s.opts[r.optionId]) }); return; }
      const input = h('input', { type: 'text', id: 'said', placeholder: 'Romaji, Japanese or English', autocomplete: 'off', oninput: () => check() }), out = h('p', { className: 'note', role: 'status' }), send = h('button', { id: 'send', className: 'go', disabled: true, onclick: () => found && answer(s, s.opts[found.i]) }, 'Send'); let found = null, mic = null;
      const check = () => { found = input.value.trim() ? readReply(input.value, forms) : null; send.disabled = !found; out.textContent = found ? `You’re saying: ${forms[found.i][j.script === 'romaji' ? 'romaji' : j.script === 'kana' ? 'kana' : 'ja']} (${forms[found.i].en})` : input.value.trim() ? 'I don’t know that reply yet. Try saying it another way, or press Hint.' : ''; };
      input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && found && !e.isComposing) send.click(); };
      const about = h('p', { className: 'note', hidden: true }, 'Your speech becomes text so you can check it first. The game keeps no recording, but your browser may send the sound to its own speech service.');
      const talkBtn = h('button', { id: 'mic', onclick: () => { if (!canListen()) { toast('This browser can’t turn speech into text. You can type instead.'); return; } if (mic) { mic.stop(); return; } about.hidden = false; talkBtn.textContent = 'Listening… tap to stop'; mic = listen({ onText: t => { input.value = t; check(); }, onEnd: why => { mic = null; talkBtn.textContent = 'Speak'; if (why === 'blocked') toast('The microphone is blocked. Allow it in your browser, or type instead.'); else if (why === 'nothing') toast('I didn’t hear anything. Try once more.'); else if (why) toast('Speech isn’t working here. You can type instead.'); } }); } }, 'Speak');
      slot.append(h('div', { className: 'row typed' }, talkBtn, input, send), out, about); if (focus) input.focus({ preventScroll: true });
    }
    const ways = () => h('span', { className: 'ways' }, 'Reply by', [['pick', 'Picking'], ['type', 'Typing'], ['speak', 'Speaking']].map(([k, t]) => h('button', { id: 'way-' + k, aria: { pressed: String(M.S.jp.replies.includes(k)) }, onclick: () => { const R = M.S.jp.replies; M.S.jp.replies = !R.includes(k) ? [...R, k] : R.length > 1 ? R.filter(x => x !== k) : R; M.save(); show(false); } }, t)));
    document.onkeydown = e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) speak(e.shiftKey); if (/^[1-3]$/.test(e.key)) box.querySelectorAll('.pick')[+e.key - 1]?.click(); };
    talk.refresh = () => box.hidden || show(false);
    if (M.S.jp.replies.includes('speak') && external) import('./reply/listen.js').then(m => m.warm?.()).catch(() => 0);
    const at = !drill && openAt(name)?.i, from = drill ? opts.drill : at < end ? at : 0; i = Math.max(0, steps.slice(0, from + 1).findLastIndex(s => s.t === 'say')); show();
  });
}
/** Adds up the replies given in someone's scenes: points earned, and the most they could have been. */
const tally = who => { let n = 0, max = 0; const marks = M.S.story.marks; for (const [sc, st] of Object.entries(STORY)) { let last = null; st.forEach((s, k) => { if (s.t === 'say') last = s.who; if (s.t === 'ask' && last === who && s.opts[0].w && marks[sc + k] !== undefined) { max += 2; n += marks[sc + k]; } }); } return [n, max]; };
// How fast each person opens up. Everybody gets there in the end.
const PACE = { a: 1.15, b: .9, sib: 1.25, host: 1.2, other: 1, older: .85, older2: 1, young: 1.3, young2: 1.2, gma: 1.1, gpa: .85, gmb: 1, gpb: .8, nana: 1.2, rio: .8, shun: 1.1, tsubasa: .8, kanon: 1.2, tsumugi: .8, daichi: 1, hibiki: 1.2, sena: 1.1, minato: .9, mizuki: 1.2, chinatsu: 1, koharu: 0.7, akane: 1.2, kasumi: 1, natsume: 0.8, honoka: 1.2, tomoe: 1, yuzuki: 0.7, marina: 1.2, kosuke: 1.2, tetsuya: 0.8, seiji: 1, ryuji: 0.7, subaru: 0.8, kenji: 1, toma: 1, eita: 1, asahi: 1, umito: 1.1, teacher: .8 };
/** How close you are to someone, 0 to 100. It grows a little with every reply you give them, never faster than people really get to know each other, and mistakes never lower it. */
export const bond = who => Math.min(100, Math.round(Math.min(tally(who)[0] * 2.5, (M.S.story.day + 1) * 5.5) * (PACE[who] || 1)));
export const standing = n => n < 8 ? 'Just met' : n < 25 ? 'Getting to know you' : n < 60 ? 'Friends' : 'Good friends';
/** How well your talks with them have gone, whatever the number of days. This is what counts when you tell someone you like them. */
export const warmth = who => { const [n, max] = tally(who); return max ? Math.round(n / max * 100) : 0; };
/** Romance has its own meter, filled only by the scenes about it. A friendly answer is never a loss: it just isn't a romantic one. */
export const spark = who => { let n = 0, max = 0; for (const [sc, w] of Object.entries(LOVE)) if (w === who && STORY[sc]) STORY[sc].forEach((s, k) => { if (s.t !== 'ask' || !s.opts[0].w) return; max += 2; if (M.S.story.warm[sc + k]) n += 2; }); return max ? Math.round(n / max * 100) : 0; };

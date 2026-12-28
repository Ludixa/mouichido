// The reply box: type a reply (romaji, English or Japanese) or say it, see how it was understood, then press send.
// Nothing is sent until the player presses send.
import { understand } from './match.js';
import { keyboard } from './keyboard.js';
import { rewrite, typed } from './script.js';
import { hasJapanese, toHiragana } from './kana.js';
import { engine, listen, warm } from './listen.js';

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); for (const [k, v] of Object.entries(props.aria || {})) n.setAttribute('aria-' + k, v); n.append(...kids.flat().filter(k => k || k === 0)); return n; };
const OK_KEY = 'reply-browser-speech';
const allowed = () => { try { return sessionStorage.getItem(OK_KEY) === 'yes'; } catch (e) { return false; } };
const allow = () => { try { sessionStorage.setItem(OK_KEY, 'yes'); } catch (e) { /* asked again next time */ } };
if (!document.getElementById('reply-css')) document.head.append(el('link', { id: 'reply-css', rel: 'stylesheet', href: new URL('./reply.css', import.meta.url).href }));
let serial = 0;

/** options: [{ id, ja, kana, romaji, en, accept? }]. settings: the game's jp settings (replies, script, hints), read live. For typing it also uses
 *  type ('free', 'hiragana', 'katakana' or 'kanji'), fix (false turns script changes off) and kanji (the hardest level to use).
 *  onSettings() is called after the player changes type or fix here, so the game can save them.
 *  onReply({ optionId, text, mode }) is called once, when the player presses send. mode is 'type' or 'speak'. Returns { destroy }. */
export function mountReply(container, { options, settings, onReply, onSettings = () => {}, focus = true }) {
  const speaking = !!settings.replies?.includes('speak') && !settings.replies.includes('type'), uid = 'reply' + ++serial;
  let choice = null, mode = 'type', busy = null, over = false, asked = false, keep = new Set(), final = '';

  const input = el('input', { type: 'text', id: 'said', className: 'reply-text', autocomplete: 'off', spellcheck: false, maxLength: 200, placeholder: speaking ? 'What you say appears here' : '', aria: { label: 'Your reply', describedby: uid } });
  input.autocapitalize = 'off'; input.setAttribute('autocorrect', 'off');
  const send = el('button', { type: 'button', id: 'send', className: 'go', disabled: true, onclick: () => submit() }, 'Send');
  const check = el('div', { className: 'reply-check', id: uid, role: 'status' });
  const meter = el('span', { className: 'reply-meter', aria: { hidden: 'true' } });
  const micText = el('span', {}, 'Speak'), mic = el('button', { type: 'button', id: 'mic', className: 'reply-mic', onclick: () => busy ? busy.stop() : speak() }, meter, micText);
  const privacy = el('p', { className: 'note reply-privacy', hidden: !speaking });
  const TYPES = [['free', 'Romaji or English', 'Romaji, English or Japanese'], ['hiragana', 'ひらがな', 'Type romaji: ohayou becomes おはよう'], ['katakana', 'カタカナ', 'Type romaji: ke-ki becomes ケーキ'], ['kanji', '漢字', 'gakkou, then Space, becomes 学校']];
  const type = () => speaking ? 'free' : settings.type || 'free', fixing = () => !speaking && mode !== 'speak' && settings.fix !== false;
  const kinds = !speaking && el('div', { className: 'reply-types', role: 'group', aria: { label: 'Type in' } }, TYPES.map(([k, label, tip]) => el('button', { type: 'button', className: 'reply-small', lang: k === 'free' ? 'en' : 'ja', title: k === 'free' ? tip : k[0].toUpperCase() + k.slice(1), onclick: () => { settings.type = k; onSettings(); paint(); input.focus(); } }, label)));
  const fix = !speaking && el('button', { type: 'button', className: 'reply-small reply-fix', onclick: () => { settings.fix = !fixing(); onSettings(); paint(); } });
  function paint() {
    if (speaking) return;
    [...kinds.children].forEach((b, i) => b.setAttribute('aria-pressed', String(TYPES[i][0] === type())));
    fix.textContent = 'Check my script: ' + (fixing() ? 'on' : 'off'); fix.setAttribute('aria-pressed', String(fixing()));
    input.placeholder = TYPES.find(t => t[0] === type())[2]; keys.reset(); look();
  }
  const strip = el('div', { className: 'reply-strip', role: 'group', hidden: true, aria: { label: 'Ways to write this word' } });
  const keys = keyboard({ input, strip, el, script: () => type() === 'free' ? '' : type() === 'katakana' ? 'katakana' : 'hiragana', choice: () => ({ kanji: settings.kanji ?? 0, options }), changed: () => { if (!input.value.trim()) { mode = 'type'; keep.clear(); } look(); }, enter: () => submit(), kept: was => { for (const p of rewrite(was, { kanji: 9, options }).parts) if (p.why === 'kanji') keep.add(p.was); } });
  /** Choosing 漢字 means the player picks the kanji, so the game only looks for the wrong kana. Otherwise it adds kanji itself. */
  const fixed = text => rewrite(typed(text, 'hiragana', true), { kanji: type() === 'kanji' ? 0 : settings.kanji ?? 0, options, keep });
  const box = el('div', { className: 'reply-box' }, speaking && mic, kinds, el('div', { className: 'reply-row' }, !speaking && mic, input, send), strip, check, fix, privacy);
  container.replaceChildren(box);

  const written = o => settings.script === 'romaji' ? o.romaji : settings.script === 'kanji' ? o.ja : o.kana;
  const line = o => [el('span', { className: 'reply-ja', lang: settings.script === 'romaji' ? 'ja-Latn' : 'ja' }, written(o)), el('span', { className: 'reply-en' }, o.en)];
  const say = (...kids) => check.replaceChildren(...kids.flat().filter(Boolean));
  const set = o => { choice = o; send.disabled = !o; };

  function ideas() {
    if (!settings.hints) return null;
    const list = el('ul', { className: 'reply-ideas', hidden: true }, options.map(o => el('li', {}, o.en)));
    const b = el('button', { type: 'button', className: 'reply-small', aria: { expanded: 'false' }, onclick: () => { list.hidden = !list.hidden; b.setAttribute('aria-expanded', String(!list.hidden)); } }, 'What could I say here?');
    return [b, list];
  }
  function look() {
    set(null); const text = input.value.trim();
    if (!text) return say(type() !== 'free' && el('p', { className: 'reply-lead' }, 'Works like a Japanese keyboard: Space changes a word, Enter accepts it, and Enter again sends.'), ideas());
    const r = understand(text, options, { heard: mode === 'speak' }), ja = r.input === 'ja', w = ja && fixing() ? fixed(text) : null;
    final = w ? w.text : text; const mine = w?.parts.some(p => p.why === 'kanji') && yours(w);
    if (r.status === 'sure') { set(r.found[0]); return say(mine, el('p', { className: 'reply-lead' }, r.input === 'en' ? 'In Japanese, you’ll say' : 'You’ll say'), el('p', { className: 'reply-line' }, line(r.found[0]))); }
    const kana = r.input === 'romaji' && r.kana && el('p', { className: 'reply-kana', lang: 'ja' }, r.kana);
    if (r.status === 'maybe') {
      const picks = r.found.map(o => el('button', { type: 'button', className: 'reply-pick', aria: { pressed: 'false' }, onclick: e => { picks.forEach(p => p.setAttribute('aria-pressed', String(p === e.currentTarget))); set(o); send.focus(); } }, line(o)));
      return say(mine || kana, el('p', { className: 'reply-lead' }, r.found.length > 1 ? 'Which one do you mean?' : 'Is this what you mean?'), picks);
    }
    say(mine || kana, el('p', { className: 'reply-lead' }, mode === 'speak' ? 'I heard this, but I’m not sure what you mean. Say it again, or fix the words above.' : 'I’m not sure what you mean yet. Try saying it another way.'), ideas());
  }
  /** What the player typed, with words put into kanji. Tapping one of those puts it back. */
  function yours(w) {
    return el('div', { className: 'reply-yours' }, el('p', { className: 'reply-kana', lang: 'ja' }, w.parts.map(p => p.why === 'kanji' ? el('button', { type: 'button', className: 'reply-word', title: 'Put back ' + p.was, aria: { label: `${p.text}, put back ${p.was}` }, onclick: () => { keep.add(p.was); look(); input.focus(); } }, p.text) : p.why ? p.was : p.text)), el('p', { className: 'reply-lead' }, 'Changed to kanji you know. Tap a word to put it back.'));
  }
  /** The pop-up for words in the wrong script. Nothing has been sent at this point. */
  function wrongScript(w) {
    const wrong = w.parts.filter((p, i, a) => p.why && p.why !== 'kanji' && a.findIndex(q => q.was === p.was && q.why === p.why) === i), long = wrong.filter(p => p.was.length > 1), show = long.length ? long : wrong;
    const kinds = new Set(show.map(p => p.why));
    const close = () => { pop.close(); pop.remove(); };
    const use = el('button', { type: 'button', className: 'go', onclick: () => { input.value = typedBack(w); keys.reset(); close(); look(); send.focus(); } }, 'Change it');
    const pop = el('dialog', { className: 'reply-pop', aria: { label: 'Check the script' } },
      el('h3', {}, kinds.size > 1 ? 'Some words need the other script' : kinds.has('katakana') ? 'This should be katakana' : 'This should be hiragana'),
      el('ul', {}, show.map(p => el('li', { lang: 'ja' }, el('s', {}, p.was), ' → ', el('b', {}, p.text), p.why === 'hiragana' && p.text !== toHiragana(p.was) ? el('span', {}, ` (${toHiragana(p.was)})`) : ''))),
      kinds.has('katakana') && el('p', {}, 'Katakana is for words that came from other languages, and for names from abroad.'), kinds.has('hiragana') && el('p', {}, 'Hiragana is for Japanese words and the small words between them. Many also have kanji.'),
      el('p', { className: 'note' }, 'It isn’t marked as a mistake. Your reply hasn’t been sent yet.'),
      el('div', { className: 'row' }, use, el('button', { type: 'button', onclick: () => { for (const p of wrong) keep.add(p.was); close(); look(); send.focus(); } }, 'Keep mine')));
    pop.addEventListener('keydown', e => e.stopPropagation()); pop.addEventListener('cancel', e => { e.preventDefault(); close(); input.focus(); });
    box.append(pop); pop.showModal(); use.focus();
  }
  const typedBack = w => w.parts.map(p => p.why === 'kanji' ? p.was : p.text).join('');
  function submit() {
    if (!choice || over || busy || box.querySelector('dialog')) return;
    const text = input.value.trim();
    if (fixing() && hasJapanese(text)) { const w = fixed(text); if (w.parts.some(p => p.why && p.why !== 'kanji')) return wrongScript(w); }
    over = true; send.disabled = true; onReply({ optionId: choice.id, text: final, mode });
  }

  async function speak() {
    if (await engine() === 'none') return say(el('p', { className: 'reply-lead' }, 'Speaking isn’t available here. You can type your reply instead.'), ideas());
    if (over || busy) return; privacy.hidden = false;
    if (await engine() === 'browser' && !allowed()) {
      if (asked && check.querySelector('.reply-ask')) return;
      asked = true; const yes = el('button', { type: 'button', className: 'reply-ask', onclick: () => { allow(); speak(); } }, 'Use it');
      say(el('p', { className: 'reply-lead' }, 'Here, your browser turns speech into text. It may send the sound to the company that makes the browser. The game itself never saves it.'), el('div', { className: 'row' }, yes, el('button', { type: 'button', onclick: () => { look(); input.focus(); } }, 'Type instead')));
      return yes.focus();
    }
    const before = input.value; let problem = null; input.value = ''; look(); say(); input.readOnly = true; mic.classList.add('on');
    const names = { opening: 'Opening the microphone…', listening: 'Listening… tap when you’re done', thinking: 'Turning it into text…' };
    micText.textContent = 'Getting ready…';
    busy = listen({ onState: s => { if (!over) { micText.textContent = names[s]; mic.disabled = s === 'thinking'; } }, onLevel: v => meter.style.setProperty('--level', v.toFixed(2)), onText: t => { if (!over) input.value = t; } });
    let text = ''; try { text = await busy.done; } catch (e) { problem = e; }
    busy = null; if (over) return;
    input.readOnly = false; mic.disabled = false; mic.classList.remove('on'); meter.style.setProperty('--level', 0); micText.textContent = 'Speak again';
    if (text) { mode = 'speak'; input.value = text; keys.reset(); look(); (choice ? send : input).focus({ preventScroll: true }); return; }
    input.value = before; look();
    say(el('p', { className: 'reply-lead' }, !problem ? 'I didn’t hear anything. Try once more, a little closer to the microphone.' : problem.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this game, or type your reply.' : problem.name === 'NotFoundError' ? 'I can’t find a microphone. Plug one in, or type your reply.' : 'Speech isn’t working right now. You can type your reply instead.'), ideas());
    if (problem) console.warn('Speech:', problem);
  }

  paint(); look();
  if (focus) (speaking ? mic : input).focus({ preventScroll: true });
  engine().then(kind => { if (over) return; privacy.textContent = kind === 'own' ? 'Your voice is turned into text on this computer. It is never saved, sent or played back.' : kind === 'browser' ? 'The game never saves or plays back your voice.' : 'Speaking isn’t available here, so type your reply.'; mic.hidden = kind === 'none'; if (kind === 'none' && speaking) input.placeholder = 'Romaji, English or Japanese'; });
  if (settings.replies?.includes('speak')) warm().catch(e => console.warn('Speech engine:', e));
  return { destroy() { over = true; busy?.cancel(); busy = null; box.remove(); } };
}

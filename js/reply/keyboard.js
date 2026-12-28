// A Japanese keyboard for the reply field, for players who don't have one.
// Letters become kana. Space offers kanji and katakana, Space or the arrows move through them, Enter accepts. Only then does Enter send.
// When the player's own Japanese keyboard is on, the browser marks its keys and this file leaves them alone.
import { typed, clauses, clause, choices, toKatakana, loadKeyboard } from './script.js';
import { toHiragana } from './kana.js';

const SHOWN = 6;
/** script(): 'hiragana' or 'katakana' when the keyboard is on, '' when it is off. choice(): { kanji, options } for the word list.
 *  strip: an element for the choices. changed(): the text changed. enter(): Enter with nothing left to accept. kept(was): the player chose kana. */
export function keyboard({ input, strip, script, choice, changed, enter, kept, el }) {
  let word = null, pick = null, length = 0;   // word: { from, to } still being typed. pick: { parts, on } while choosing.
  const foreign = e => e.isComposing || e.keyCode === 229;
  const opts = () => ({ ...choice(), script: script() });
  const put = (text, from = word.from, to = word.to) => { input.value = input.value.slice(0, from) + text + input.value.slice(to); if (word) word.to = from + text.length; length = input.value.length; };
  const caret = (a, b = a) => { if (document.activeElement === input) input.setSelectionRange(a, b); };
  const tell = () => { length = input.value.length; paint(); changed(); };

  function paint() {
    strip.replaceChildren(); strip.hidden = !script() || !word; if (strip.hidden) return;
    const tap = (label, run, props = {}) => el('button', { type: 'button', className: 'reply-choice', onpointerdown: e => e.preventDefault(), onclick: () => { run(); input.focus(); }, ...props }, label);
    if (!pick) return strip.append(tap('Change (Space)', choose), tap('Keep (Enter)', accept));
    const part = pick.parts[pick.on], first = Math.floor(part.at / SHOWN) * SHOWN;
    part.forms.slice(first, first + SHOWN).forEach((f, i) => strip.append(tap([el('small', {}, String(i + 1)), f], () => { part.at = first + i; show(); }, { lang: 'ja', aria: { pressed: String(first + i === part.at) } })));
    if (part.forms.length > SHOWN) strip.append(tap('More', () => { part.at = first + SHOWN < part.forms.length ? first + SHOWN : 0; show(); }));
    if (pick.parts.length > 1) strip.append(tap('◀', () => move(-1), { aria: { label: 'Word before' } }), tap('▶', () => move(1), { aria: { label: 'Next word' } }));
    strip.append(tap('OK (Enter)', accept, { className: 'reply-choice go' }));
  }
  /** Puts the chosen forms in the field and highlights the word being chosen. */
  function show() {
    const texts = pick.parts.map(p => p.forms[p.at]); put(texts.join(''));
    const a = word.from + texts.slice(0, pick.on).join('').length; caret(a, a + texts[pick.on].length); tell();
  }
  const move = d => { pick.on = (pick.on + d + pick.parts.length) % pick.parts.length; show(); };
  function finish() { if (word) put(typed(input.value.slice(word.from, word.to), script() || 'hiragana', true)); }   // a last n becomes ん
  function choose() { finish(); const kana = input.value.slice(word.from, word.to); if (!kana) return; pick = { parts: clauses(kana, opts()), on: 0 }; show(); }
  const back = () => { const kana = pick.parts.map(p => p.was).join(''); pick = null; put(script() === 'katakana' ? toKatakana(kana) : kana); caret(word.to); tell(); };
  function accept() {
    if (!word) return;
    if (pick) { for (const p of pick.parts) if (p.at && p.forms[p.at] === p.was) kept(p.was); } else finish();
    const end = word.to; word = pick = null; caret(end); tell();
  }
  /** Shift and an arrow make the word being chosen longer or shorter. */
  function resize(d) {
    const { parts, on } = pick, here = parts[on].was, rest = parts.slice(on + 1).map(p => p.was).join(''), all = here + rest, n = here.length + d;
    if (n < 1 || n > all.length) return;
    pick.parts = [...parts.slice(0, on), clause(all.slice(0, n), '', opts()), ...(n < all.length ? clauses(all.slice(n), opts()) : [])]; show();
  }
  const whole = make => { finish(); const kana = toHiragana(pick ? pick.parts.map(p => p.was).join('') : input.value.slice(word.from, word.to)), form = make(kana); pick = { parts: [{ was: kana, forms: [...new Set([form, ...choices(kana, opts())])], at: 0 }], on: 0 }; show(); };

  input.addEventListener('keydown', e => {
    e.stopPropagation(); if (foreign(e)) return;
    const k = e.key, stop = run => { e.preventDefault(); run(); };
    if (!script() || !word) { if (k === 'Enter') stop(() => { if (!e.repeat) enter(); }); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return ['Control', 'Meta', 'Alt'].includes(k) ? undefined : accept();
    if (k === 'Enter') return stop(() => { if (!e.repeat) accept(); });
    if (k === 'F6') return stop(() => whole(x => x)); if (k === 'F7') return stop(() => whole(toKatakana));
    if (!pick) { if (k === ' ' || k === 'ArrowDown' || k === 'Convert') stop(choose); else if (k === 'Escape') stop(accept); else if (/^(Arrow|Home|End|Tab)/.test(k)) accept(); return; }
    const p = pick.parts[pick.on], turn = d => { p.at = (p.at + d + p.forms.length) % p.forms.length; show(); };
    if (k === ' ' || k === 'Convert') stop(() => turn(e.shiftKey ? -1 : 1));
    else if (k === 'ArrowDown' || k === 'ArrowUp') stop(() => turn(k === 'ArrowDown' ? 1 : -1));
    else if (k === 'ArrowLeft' || k === 'ArrowRight') stop(() => { const d = k === 'ArrowRight' ? 1 : -1; e.shiftKey ? resize(d) : move(d); });
    else if (k === 'Escape' || k === 'Backspace') stop(back);
    else if (/^[1-9]$/.test(k) && +k <= SHOWN) stop(() => { const i = Math.floor(p.at / SHOWN) * SHOWN + +k - 1; if (i < p.forms.length) { p.at = i; show(); } });
    else if (k.length === 1 || /^(Home|End|Tab|Delete)$/.test(k)) accept();   // typing on accepts the choice, then the letter goes in
  });

  /** New letters end at the caret. */
  function letters(n) {
    const at = input.selectionEnd;
    if (word && at - n >= word.from && at - n <= word.to) word.to += n; else word = { from: at - n, to: at };
    const text = input.value.slice(word.from, word.to), after = word.to - at, kana = typed(text, script()); put(kana); caret(word.to - after);
    if (!/[a-zぁ-ゖァ-ヶー]/i.test(kana)) word = null;   // a full stop on its own needs no choosing
  }
  input.addEventListener('input', e => {
    if (!script()) { word = pick = null; return tell(); }
    if (e.isComposing) { word = pick = null; return changed(); }
    const grew = input.value.length - length, data = e.data || '';
    if (data === ' ' && word) { const at = input.selectionEnd; input.value = input.value.slice(0, at - 1) + input.value.slice(at); caret(at - 1); return choose(); }   // phones send Space this way
    if (/^[!-~]+$/.test(data) && !(/^\d+$/.test(data) && !word)) letters(data.length);
    else if (word && !data && grew < 0 && input.selectionEnd >= word.from && word.to + grew > word.from) word.to += grew;
    else word = null;
    tell();
  });
  input.addEventListener('compositionend', e => { if (script() && /^[!-~]+$/.test(e.data || '')) letters(e.data.length); tell(); });   // a phone's English keyboard ends its words like this
  input.addEventListener('pointerdown', () => { if (pick) accept(); });
  input.addEventListener('blur', () => { if (word) accept(); });
  if (script()) loadKeyboard();
  return { reset() { word = pick = null; length = input.value.length; if (script()) loadKeyboard(); paint(); }, paint };
}

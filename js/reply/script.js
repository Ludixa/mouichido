// Writes what the player typed in the script Japanese people would use: loanwords in katakana, words in kanji the player knows.
// It only changes words it is sure of, and says what it changed so the screen can show it and undo it.
import { STORY } from '../story.js';
import { kanjiLevel } from '../kanji.js';
import { toHiragana, hasKanji, romajiToKana } from './kana.js';
import { LOANWORDS, KANJI_WORDS, HIRAGANA, SMALL } from './words.js';

export const toKatakana = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
const isKana = s => /^[ぁ-ゖァ-ヶー]+$/.test(s), isKatakana = s => /^[ァ-ヶー]+$/.test(s);
const VOWELS = ['あかさたなはまやらわがざだばぱぁゃ', 'いきしちにひみりぎじぢびぴぃ', 'うくすつぬふむゆるぐずづぶぷぅゅゔ', 'えけせてねへめれげぜでべぺぇ', 'おこそとのほもよろをごぞどぼぽぉょ'];
const vowel = c => 'あいうえお'[VOWELS.findIndex(v => v.includes(c))] || '';
/** コーヒー, こうひい and こおひい all become こおひい. One letter in, one letter out. */
function long(s) { let out = ''; for (const c of toHiragana(s)) { const v = vowel(out.slice(-1)); out += c === 'ー' ? v || c : c === 'う' && v === 'お' ? 'お' : c === 'い' && v === 'え' ? 'え' : c; } return out; }

let book, size = -1;
function lexicon() {
  const n = Object.keys(STORY).length; if (book && size === n) return book;   // later weeks may be added while the game runs
  size = n; const words = new Map(), loans = new Map();
  const add = (written, kana) => {
    if (!written || !kana || /[{}]/.test(written)) return;
    if (isKatakana(written)) { if (written.length > 1) loans.set(long(written), written); return; }
    const k = toHiragana(kana); (words.get(k) || words.set(k, new Set()).get(k)).add(written);
  };
  for (const w of LOANWORDS) add(w, w); for (const w of HIRAGANA) add(w, w); for (const [w, k] of KANJI_WORDS) add(w, k);
  const walk = x => { if (!Array.isArray(x)) { if (x && typeof x === 'object') Object.values(x).forEach(walk); return; } if (x.length > 1 && typeof x[0] === 'string') add(x[0], x[1]); else x.forEach(walk); };
  for (const steps of Object.values(STORY)) for (const s of steps) for (const l of [...(s.lines || []), ...(s.opts || [])]) if (l.w && !l.s) walk(l.w);   // not the lines for one step: their rarer words would win over everyday ones
  return book = { words, loans };
}

/** Splits kana into known words. Returns [{ from, to, word? , loan? }]. */
function split(kana, names, here) {
  const { words, loans } = lexicon(), h = toHiragana(kana), l = long(kana), N = h.length, best = Array(N + 1).fill(null); best[N] = { cost: 0 };
  for (let i = N - 1; i >= 0; i--) {
    best[i] = { cost: 3 + best[i + 1].cost, from: i, to: i + 1 };
    for (let j = i + 1; j <= Math.min(N, i + 16); j++) {
      const loan = names.get(l.slice(i, j)) || loans.get(l.slice(i, j)), word = words.get(h.slice(i, j));
      // A loanword found only by its long sounds must beat ordinary words: のおと in すずのおと is not ノート.
      const said = h.slice(i, j), inScene = here && word && [...word].some(w => hasKanji(w) && here.includes(w));
      const cost = (inScene || names.get(l.slice(i, j)) === kana.slice(i, j) ? .8 : word ? (j - i > 1 || KANA_SMALL.has(said) ? 1 : 1.5) : loan && toHiragana(loan) === said ? 1 : 2.5) + best[j].cost;
      if ((loan || word) && cost < best[i].cost) best[i] = { cost, from: i, to: j, word, loan };
    }
  }
  const out = []; for (let i = 0; i < N; i = best[i].to) out.push(best[i]); return out;
}

/** options: the replies on offer, used to choose between words that sound the same. keep: words the player asked to leave alone.
 *  Returns { text, parts: [{ text, was?, why? }] }. why: 'kanji' (a nicer way to write it), or the script it
 *  should have been in, 'katakana' or 'hiragana'. */
export function rewrite(text, { kanji = 0, options = [], keep = new Set() } = {}) {
  const here = options.map(o => o.ja).join('\n'), names = new Map();
  for (const n of here.match(/[ァ-ヶー]{2,}/g) || []) names.set(long(n), n);
  const parts = [], put = (t, extra) => { const last = parts[parts.length - 1]; if (!extra && last && !last.why) last.text += t; else parts.push({ text: t, ...extra }); };
  let before = ''; for (const run of text.match(/[ぁ-ゖァ-ヶー]+|[^ぁ-ゖァ-ヶー]+/g) || []) {
    const stem = hasKanji(before.slice(-1)); before = run; if (!isKana(run)) { put(run); continue; }
    const cut = split(run, names, here);
    cut.forEach((c, i) => {
      const was = run.slice(c.from, c.to), sure = b => !b || b.word || b.loan;
      let to = was, why = '';
      if (c.to - c.from > 1 && !(isKatakana(was) && names.get(long(was)) === was) && !keep.has(was) && sure(cut[i - 1]) && sure(cut[i + 1])) {
        const forms = [...(c.word || [])], usable = forms.filter(w => hasKanji(w) && kanjiLevel(w) <= kanji), inScene = usable.filter(w => here.includes(w));
        // A word also written in plain kana, or with two sets of kanji, is only changed when this scene shows which is meant.
        const usual = usable.filter(w => EVERYDAY.has(w)), pick = inScene.length === 1 ? inScene[0] : forms.length === 1 ? usable[0] : usual.length === 1 && forms.filter(hasKanji).every(w => w === usual[0] || !EVERYDAY.has(w)) ? usual[0] : '';
        const name = names.get(long(was));   // エマ on offer here isn't 絵馬, even though both are えま
        if (c.word && name && !inScene.length && !here.includes(was) && !isKatakana(was) && toHiragana(name) === was) { to = name; why = 'katakana'; } else if (c.loan && !c.word && !(stem && c.from === 0 && !isKatakana(was))) { to = c.loan; why = 'katakana'; } else if (pick) { to = pick; why = isKatakana(was) ? 'hiragana' : 'kanji'; } else if (c.word && isKatakana(was)) { to = toHiragana(was); why = 'hiragana'; }
      } else if (c.word && was.length === 1 && isKatakana(was) && was !== 'ー' && !keep.has(was) && cut.length > 1) { to = toHiragana(was); why = 'hiragana'; }
      put(to, to === was ? null : { was, why });
    });
  }
  return { text: parts.map(p => p.text).join(''), parts };
}

/** Turns romaji into kana while the player types. A half-typed sound at the end is left alone unless `all` is set. */
export function typed(text, script, all = false) {
  const s = text.replace(/[a-zāīūēōâîûêô'’.,!?\-[\]/~]+/gi, (run, at) => {
    const end = at + run.length === text.length && !all, wait = end ? run.match(/[b-df-hj-np-tv-z'’]*$/i)[0] : '', ready = run.slice(0, run.length - wait.length);
    return (ready.match(/[a-z'’āīūēōâîûêô]+|[^a-z'’āīūēōâîûêô]+/gi) || []).map(p => { const r = romajiToKana(p, true); return r.left ? p : r.kana; }).join('') + wait;
  });
  // を, は and へ are said o, wa and e, so people type them that way. Standing alone after a word, that is what they are.
  const small = s.replace(/(?<=[^\s。、！？]\s)[おわえオワエ](?=\s)/g, c => ({ お: 'を', わ: 'は', え: 'へ', オ: 'ヲ', ワ: 'ハ', エ: 'ヘ' })[c]);
  return script === 'katakana' ? toKatakana(small) : small;
}

// ---- The keyboard's word list (keyboard.txt, from the IPA dictionary). Only the Space key uses it: rewrite() above stays with words it is sure of.
let list = null, loading;
export const readList = text => { list = new Map(); for (const l of text.split('\n')) { const i = l.indexOf(' '); if (i > 0) list.set(l.slice(0, i), l.slice(i + 1)); } };
export const loadKeyboard = () => loading ??= fetch(new URL('./keyboard.txt', import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(readList).catch(e => { loading = null; console.warn('Keyboard words:', e); });
const KANA_SMALL = new Set(SMALL), KANA_FIRST = new Set(HIRAGANA), EVERYDAY = new Set(KANJI_WORDS.map(w => w[0]));
/** [{ form, cost, small }] for a reading. Small words (は, ました) lean on the word before them. */
function entries(reading) {
  const raw = list?.get(reading), out = []; if (raw) for (const e of raw.split(' ')) { const m = e.match(/^(.+?)(\*?)(\d+)$/); if (m) out.push({ form: m[1] === '.' ? reading : m[1], cost: +m[3], small: !!m[2] }); }
  if (KANA_SMALL.has(reading)) out.push({ form: reading, cost: 850, small: true }); else if (KANA_FIRST.has(reading)) out.push({ form: reading, cost: 850 });
  const { words, loans } = lexicon(), w = reading.length > 1 && words.get(reading); if (w) for (const form of w) { const had = out.find(x => x.form === form && !x.small); if (had) had.cost = Math.min(had.cost, EVERYDAY.has(form) ? 700 : 1000); else out.push({ form, cost: EVERYDAY.has(form) ? 700 : 1000 }); }
  return { out, loan: loans.get(long(reading)) };
}
function path(h) {
  const N = h.length, memo = new Map(), get = r => memo.get(r) || memo.set(r, entries(r)).get(r), best = Array(N + 1); best[N] = { cost: 0 };
  for (let i = N - 1; i >= 0; i--) {
    best[i] = { cost: 4000 + best[i + 1].cost, from: i, to: i + 1, forms: [] };
    for (let j = i + 1; j <= Math.min(N, i + 16); j++) {
      const { out, loan } = get(h.slice(i, j)), forms = loan ? [{ form: loan, cost: 800 }, ...out] : out;
      for (const f of forms) { const c = f.cost + 350 + (f.small ? (i ? -150 : 900) : 0) + best[j].cost; if (c < best[i].cost) best[i] = { cost: c, from: i, to: j, forms, small: f.small }; }
    }
  }
  const out = []; for (let i = 0; i < N; i = best[i].to) out.push(best[i]); return { cost: best[0].cost, words: out };
}
/** The choices for one stretch of kana, best first: what the scene uses, kanji within the player's level, then plain kana. */
export function choices(kana, { kanji = 0, options = [], script = 'hiragana' } = {}, tail = '') {
  const h = toHiragana(kana), here = options.map(o => o.ja).join('\n'), { out, loan } = entries(h), seen = new Set();
  const forms = out.filter(f => hasKanji(f.form) && kanjiLevel(f.form) <= kanji).sort((a, b) => here.includes(b.form) - here.includes(a.form) || a.cost - b.cost).map(f => f.form);
  const kata = out.some(f => hasKanji(f.form)) ? [] : out.filter(f => isKatakana(f.form)).map(f => f.form), plain = script === 'katakana' ? [toKatakana(h), h] : [h, toKatakana(h)];
  const scene = [...here.matchAll(/[ァ-ヶー]{2,}/g)].map(m => m[0]).filter(n => long(n) === long(h));
  return [...scene, ...(loan ? [loan] : []), ...(script === 'katakana' || KANA_FIRST.has(h) && !here.includes(forms[0]) ? [plain[0]] : []), ...forms, ...(forms.length ? [] : kata), ...plain].map(f => f + tail).filter(f => !seen.has(f) && seen.add(f));
}
/** Splits what was typed into the pieces the Space key offers choices for: みずをください -> みずを, ください. */
export function clauses(kana, opts = {}) {
  let h = toHiragana(kana), p = path(h);
  // On a Japanese keyboard nn is always ん, so せんえん can arrive as せんねん. Take whichever makes better words.
  h.replace(/ん[なにぬねの]/g, (m, at) => { const other = h.slice(0, at + 1) + 'あいうえお'['なにぬねの'.indexOf(m[1])] + h.slice(at + 2), q = path(other); if (q.cost + 1500 < p.cost) { h = other; p = q; } });
  const out = [];
  for (const w of p.words) {
    const last = out[out.length - 1], was = h.slice(w.from, w.to);
    if (last && !w.forms.length && !last.known) last.head += was; else if (last && w.small) last.tail += was; else out.push({ head: was, tail: '', known: !!w.forms.length });
  }
  return out.map(({ head, tail }) => clause(head, tail, opts));
}
export const clause = (head, tail, opts) => {
  const was = head + tail, forms = choices(head, opts, opts.script === 'katakana' ? toKatakana(tail) : tail);
  const particle = { お: 'を', わ: 'は', え: 'へ' }[was]; if (particle) forms.unshift(particle);
  return { was, forms: tail ? [...forms.slice(0, -1), ...new Set([was, toKatakana(was)])].filter((f, i, a) => a.indexOf(f) === i) : forms, at: 0 };
};

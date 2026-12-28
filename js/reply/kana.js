// Romaji, hiragana and katakana, turned into one another and into plain forms that are easy to compare.
const ROWS = 'a あ i い u う e え o お ka か ki き ku く ke け ko こ sa さ shi し su す se せ so そ ta た chi ち tsu つ te て to と na な ni に nu ぬ ne ね no の ha は hi ひ fu ふ he へ ho ほ ma ま mi み mu む me め mo も ya や yu ゆ yo よ ra ら ri り ru る re れ ro ろ wa わ wo を ga が gi ぎ gu ぐ ge げ go ご za ざ ji じ zu ず ze ぜ zo ぞ da だ de で do ど ba ば bi び bu ぶ be べ bo ぼ pa ぱ pi ぴ pu ぷ pe ぺ po ぽ vu ゔ kya きゃ kyu きゅ kyo きょ sha しゃ shu しゅ sho しょ cha ちゃ chu ちゅ cho ちょ nya にゃ nyu にゅ nyo にょ hya ひゃ hyu ひゅ hyo ひょ mya みゃ myu みゅ myo みょ rya りゃ ryu りゅ ryo りょ gya ぎゃ gyu ぎゅ gyo ぎょ ja じゃ ju じゅ jo じょ bya びゃ byu びゅ byo びょ pya ぴゃ pyu ぴゅ pyo ぴょ fa ふぁ fi ふぃ fe ふぇ fo ふぉ she しぇ che ちぇ je じぇ ti てぃ di でぃ'.split(' ');
const TO_KANA = {}, TO_ROMAJI = {};
for (let i = 0; i < ROWS.length; i += 2) { TO_KANA[ROWS[i]] = ROWS[i + 1]; TO_ROMAJI[ROWS[i + 1]] = ROWS[i]; }
// Other spellings people type.
Object.assign(TO_KANA, { si: 'し', ti: 'ち', tu: 'つ', hu: 'ふ', zi: 'じ', di: 'ぢ', du: 'づ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ', cya: 'ちゃ', cyu: 'ちゅ', cyo: 'ちょ', zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ', va: 'ゔぁ', vi: 'ゔぃ', ve: 'ゔぇ', vo: 'ゔぉ' });
Object.assign(TO_ROMAJI, { ぢ: 'ji', づ: 'zu', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' });
// What a Japanese keyboard also accepts: x or l for small kana, and a few sounds from loanwords.
const KEYS = { xtsu: 'っ', ltsu: 'っ', xtu: 'っ', ltu: 'っ', xn: 'ん', wi: 'うぃ', we: 'うぇ', who: 'うぉ', tsa: 'つぁ', tsi: 'つぃ', tse: 'つぇ', tso: 'つぉ', thi: 'てぃ', thu: 'てゅ', dhi: 'でぃ', dhu: 'でゅ', twu: 'とぅ', dwu: 'どぅ', kwa: 'くぁ', gwa: 'ぐぁ', fyu: 'ふゅ', dya: 'ぢゃ', dyu: 'ぢゅ', dyo: 'ぢょ', tye: 'ちぇ', cye: 'ちぇ', sye: 'しぇ', zye: 'じぇ', jye: 'じぇ', ye: 'いぇ' };
for (const x of 'xl') { [...'aiueo'].forEach((v, i) => KEYS[x + v] = 'ぁぃぅぇぉ'[i]); KEYS[x + 'ya'] = 'ゃ'; KEYS[x + 'yu'] = 'ゅ'; KEYS[x + 'yo'] = 'ょ'; KEYS[x + 'wa'] = 'ゎ'; KEYS[x + 'ka'] = 'ゕ'; KEYS[x + 'ke'] = 'ゖ'; }
const KEY_MARKS = { '[': '「', ']': '」', '/': '・', '~': '〜' };
const MACRON = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ee', ō: 'ou', â: 'aa', î: 'ii', û: 'uu', ê: 'ee', ô: 'ou' };
const MARKS = { '.': '。', ',': '、', '!': '！', '?': '？', '-': 'ー' };

export const hasJapanese = s => /[\u3041-\u30ff\u3400-\u9fff々]/.test(s);
export const hasKanji = s => /[\u3400-\u9fff々]/.test(s);
export const toHiragana = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));

/** 'ojamashimasu' -> { kana: 'おじゃまします', left: '' }. `left` holds the letters that make no Japanese sound. */
export function romajiToKana(text, keyboard = false) {
  const kanaFor = r => keyboard && KEYS[r] || TO_KANA[r];
  const s = text.toLowerCase().replace(/[āīūēōâîûêô]/g, c => MACRON[c]).normalize('NFKC').replace(/[’`]/g, "'");
  let kana = '', left = '';
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/[bcdfghjkmpqrstvwyz]/.test(c) && s[i + 1] === c || s.startsWith('tch', i)) { kana += 'っ'; i++; continue; }
    const n = [4, 3, 2, 1].find(k => kanaFor(s.slice(i, i + k)) && i + k <= s.length);
    if (n) { kana += kanaFor(s.slice(i, i + n)); i += n; continue; }
    if (c === 'n') { kana += 'ん'; i += s[i + 1] === "'" || (s[i + 1] === 'n' && !/[aiueoy]/.test(s[i + 2] || '')) ? 2 : 1; continue; }
    if (c === 'm' && /[bpm]/.test(s[i + 1] || '')) { kana += 'ん'; i++; continue; }
    if (MARKS[c]) kana += MARKS[c]; else if (keyboard && KEY_MARKS[c]) kana += KEY_MARKS[c]; else if (/[a-z0-9]/.test(c)) left += c;
    i++;
  }
  return { kana, left };
}

export function kanaToRomaji(text) {
  const k = toHiragana(text); let out = '';
  for (let i = 0; i < k.length; i++) {
    const two = TO_ROMAJI[k.slice(i, i + 2)];
    if (k[i] === 'っ') { const next = kanaToRomaji(k.slice(i + 1, i + 3))[0]; out += next === 'c' ? 't' : next || ''; } else if (k[i] === 'ー') out += out.slice(-1);
    else if (k[i] === 'ん') out += /[あいうえおやゆよ]/.test(k[i + 1] || '') ? "n'" : 'n';
    else if (two && k[i + 1]) { out += two; i++; } else out += TO_ROMAJI[k[i]] ?? k[i];
  }
  return out;
}

const VOWEL = {}; for (const [r, k] of Object.entries(TO_KANA)) VOWEL[k.slice(-1)] ??= r.slice(-1);
/** Kana reduced to its sounds, so spelling slips don't count: long vowels, は/わ, を/お, づ/ず. Kanji stay as they are. */
export function soundsOf(text) {
  const s = toHiragana(text.normalize('NFKC')).replace(/[^\u3041-\u3096\u3400-\u9fff々ーa-z0-9]/gi, '').toLowerCase();
  let out = '';
  for (const c of s) {
    const before = VOWEL[out.slice(-1)];
    if (c === 'ー' || c === 'っ' || (before === 'o' && (c === 'う' || c === 'お')) || (before === 'u' && c === 'う') || (before === 'e' && c === 'い')) continue;
    out += { は: 'わ', を: 'お', へ: 'え', づ: 'ず', ぢ: 'じ' }[c] || c;
  }
  return out;
}

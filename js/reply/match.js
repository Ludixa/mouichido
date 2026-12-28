// Works out which of a conversation's replies the player means, from romaji, English or Japanese.
// Never guesses silently: it returns how sure it is, and the screen shows the reply before anything is sent.
import { hasJapanese, toHiragana, romajiToKana, soundsOf } from './kana.js';
import { PHRASINGS } from './phrasings.js';

/** How alike two strings are, 0 to 1, by the edits between them. */
export function alike(a, b) {
  if (!a || !b) return 0;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
    p = q;
  }
  return 1 - p[b.length] / Math.max(a.length, b.length);
}

// ---- Japanese
// Lines where the player gives their own name arrive with the name filled in; put the gap back so they can be found.
const INTRO = /^(はじめまして。)?[^。、\u3400-\u9fff]{1,24}です。(?=よろしく)/;
const gap = ja => ja.replace(INTRO, '$1{name}です。');
const key = ja => gap(ja).replace(/[\s。、！？!?…「」]/g, '');
const EXTRA = new Map(Object.entries(PHRASINGS).map(([ja, v]) => [key(ja), v]));
const extra = o => EXTRA.get(key(o.ja)) || {};

/** Learns how the kanji in a known line are read: 友達ができた + ともだちができた -> 友達 = ともだち */
const bare = s => toHiragana(s.replace(/[\s。、！？!?…「」]/g, ''));
function readings(ja, kana, into) {
  const a = bare(ja), b = bare(kana), runs = [];
  const re = a.replace(/([\u3400-\u9fff々]+)|([^\u3400-\u9fff々]+)/g, (_, k, rest) => k ? (runs.push(k), '(.+?)') : rest.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const m = runs.length && b.match(new RegExp(`^${re}$`));
  if (m) runs.forEach((k, i) => into.set(k, m[i + 1]));
}
// Kanji that people and the speech engine often use where the story writes kana.
const COMMON = 'お疲れ様 おつかれさま,疲 つか,邪魔 じゃま,有難 ありがと,有り難 ありがと,行 い,頂 いただ,嬉 うれ,美味 おい,喧嘩 けんか,御免 ごめん,宜 よろ,下 くだ,分 わか,判 わか,誰 だれ,凄 すご,綺麗 きれい,奇麗 きれい,何処 どこ,何時 いつ,一緒 いっしょ,本当 ほんとう,大丈夫 だいじょうぶ,気 き,付 つ,探 さが,只今 ただいま,唯今 ただいま,帰 かえ,入 はい,貸 か,使 つか,待 ま,勿論 もちろん,煩 うるさ,初 はじ,失礼 しつれい,私 わたし,僕 ぼく,俺 おれ,友達 ともだち,醤油 しょうゆ,食 た,見 み,来 き,好 す,楽 たの,眠 ねむ,寝 ね,決 き,遅 おそ,忘 わす,手伝 てつだ,直 なお,知 し,謝 あやま,名前 なまえ,何 なん,出来 でき,言 い,達 たち,物 もの,酒 さけ,染 そ,今 いま,色 いろ,半分 はんぶん,全部 ぜんぶ'.split(',').map(x => x.split(' '));
const read = (text, known) => { let s = toHiragana(text); for (const [k, r] of [...known].sort((a, b) => b[0].length - a[0].length)) s = s.split(k).join(r); return s; };

const NO = /ない|ません|なかった|じゃな|いいえ|(^|[、。\s])いや/;
const FILLER = /^(えっと|ええと|えーと|えと|あの[うー]?(?=[、\s])|うーんと)[、\s]*/;
/** A reply without its name part, for lines where the player gives their own name. */
const nameless = s => s.replace('{name}', '').replace(/(はじめまして|わたしは|私は|ぼくは|僕は|わたしのなまえは)?[^。、！？!?\s]{1,24}\s*(?=(です|だよ)(よろしく|どうぞ|[。、！？!?\s]|$)|といいます|と申します)/, (_, a) => a || '');

function japanese(text, o, known) {
  const no = t => t.replace(FILLER, '').replace(/^(いえ|いや)(?=[、。\s])/, 'いいえ'), said = no(text), base = [o.kana, o.ja, ...(o.accept || []), ...(extra(o).ja || [])].filter(hasJapanese).map(no);
  const named = INTRO.test(o.ja) || o.ja.includes('{name}');
  const cut = named ? nameless : s => s, me = soundsOf(read(cut(said), known));
  let best = 0;
  for (const line of base) {
    const them = soundsOf(read(cut(line), known));
    let s = Math.max(alike(me, them), alike(soundsOf(cut(said)), soundsOf(cut(line))));   // the second catches 酒 heard for 鮭
    if (named) s = Math.max(s * .98, alike(soundsOf(read(said, known)), soundsOf(read(line, known))));   // somebody else's name is a little less likely than your own
    // Part of a longer reply is still that reply: 友達ができました for 楽しかったです！友達ができました。
    const parts = line.split(/[。！？!?…、]/).map(p => soundsOf(read(cut(p), known))).filter(p => p.length > 3);
    if (parts.length > 1) for (const p of parts) s = Math.max(s, alike(me, p) * .9);
    if (NO.test(toHiragana(said)) !== NO.test(toHiragana(line))) s *= .72;   // 大丈夫じゃない is not 大丈夫
    best = Math.max(best, s);
  }
  return best;
}

// ---- English
const SAME = ['thanks thank thx cheers ty grateful', 'sorry apologise apologize apologies apology pardon', 'yes yeah yep yup sure ok okay', 'no nope nah', 'hello hi hey', 'bye goodbye farewell', 'great good nice cool wonderful lovely awesome fantastic', 'happy glad pleased delighted', 'fun enjoyable enjoyed enjoy', 'tired exhausted worn', 'sleepy', 'tough hard difficult', 'delicious tasty yummy', 'eat eating ate eaten', 'home house', 'pretty beautiful', 'friend friends mate mates buddy buddies', 'let lets shall', 'going go goes leaving leave heading off', 'want wanna like love', 'made make making', 'music songs', 'understand understood', 'wait hang hold', 'fight quarrel argument row argue argued', 'search look find looking see', 'help helping', 'excuse', 'careful care', 'natural naturally', 'embarrassing embarrassed shy', 'umbrella brolly', 'together', 'food meal dinner', 'everyone all', 'buy get pick'];
const GROUP = new Map(); SAME.forEach((g, i) => g.split(' ').forEach(w => GROUP.set(w, '#' + i)));
const SMALL = new Set("a an the to is it its am are be was were i im ive ill id you your youre me my we our us they them of for and but so that this there here do does did have has had will would could can please very really just at in on with well then too oh some one".split(' '));
const NEG = /\b(not|no|never|dont|didnt|cant|wont|isnt|wasnt|arent|havent|doesnt|nope|nah)\b/;
const MYNAME = /\b(im|i am|my name is|my names|call me) (?!glad|happy|pleased|sorry|from|a |an |the |new|very|so |in |here|not )[a-z]+( [a-z]+(?= nice| please| pleased|$))?/;
const plainEn = s => s.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[’'`]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const stem = w => GROUP.get(w) || w.replace(/(ing|ed|es|s)$/, m => w.length - m.length > 2 ? '' : m);
const bag = s => { const all = s.split(' ').filter(Boolean), big = all.filter(w => !SMALL.has(w)); return new Set((big.length ? big : all).map(stem)); };
function english(text, o) {
  const named = INTRO.test(o.ja) || o.ja.includes('{name}'), noName = s => named ? s.replace('{name}', 'x').replace(/[^\x00-\x7f’]+/g, 'x') : s, cut = s => named ? s.replace(MYNAME, 'my name') : s;
  const me = cut(plainEn(noName(text))), mine = bag(me); let best = 0;
  if (!me) return 0;
  // One sentence out of a longer reply counts too, a little less.
  const parts = o.en.replace(/\([^)]*\)/g, '').split(/[.!?]/).filter(p => p.trim().split(' ').length > 2);
  for (const [line, weight] of [[o.en, 1], ...(extra(o).en || []).map(l => [l, 1]), ...(parts.length > 1 ? parts.map(p => [p, .92]) : [])]) {
    const them = cut(plainEn(noName(line))), theirs = bag(them); let hit = 0;
    for (const w of mine) if (theirs.has(w)) hit++; else if (w.length > 4 && [...theirs].some(t => alike(w, t) >= .75)) hit += .8;
    let s = me === them ? 1 : Math.max(mine.size && theirs.size ? .97 * 2 * hit / (mine.size + theirs.size) : 0, me.length > 5 ? alike(me, them) * .95 : 0) * weight;
    if (NEG.test(me) !== NEG.test(them)) s *= .72;
    best = Math.max(best, s);
  }
  return best;
}

export const SURE = .8, MAYBE = .56;
/** options: [{ id, ja, kana, romaji, en, accept? }]
 *  heard: the text came from speech, where 止まる and 泊まる sound the same, so the kanji prove nothing.
 *  Returns { input: 'ja'|'romaji'|'en', kana, status: 'sure'|'maybe'|'none', found: [option, ...] }, closest first. */
export function understand(text, options, { heard = false } = {}) {
  const said = text.trim(); if (!said) return { input: 'ja', kana: '', status: 'none', found: [] };
  const known = new Map(COMMON); for (const o of options) readings(o.ja, o.kana, known);
  let input = 'ja', kana = said, score;
  if (hasJapanese(said)) { const mixed = said.replace(/[a-z']+/gi, w => { const r = romajiToKana(w); return r.left ? w : r.kana; }); kana = mixed; score = o => japanese(mixed, o, known); } else {
    const r = romajiToKana(said), ok = r.left.length <= said.replace(/[^a-z]/gi, '').length * .3;
    const plain = t => t.toLowerCase().replace(/[^a-z]/g, '');
    // The story's own romaji too: kenichi can't be read as けんいち without it.
    const ja = new Map(options.map(o => [o, ok ? Math.max(japanese(r.kana, o, known), alike(plain(said), plain(o.romaji || '')) * (plain(said) === plain(o.romaji || '') ? 1 : .95)) : 0])), en = new Map(options.map(o => [o, english(said, o)]));
    const top = m => Math.max(0, ...m.values());
    input = ok && top(ja) >= top(en) ? 'romaji' : 'en'; kana = input === 'romaji' ? r.kana : ''; score = o => (input === 'romaji' ? ja : en).get(o);
  }
  const ranked = options.map(o => ({ o, s: score(o) })).sort((a, b) => b.s - a.s), [one, two] = ranked;
  // Written exactly like one reply, and only that one: 泊まりますか is not 止まりますか.
  const bare = t => t.normalize('NFKC').toLowerCase().replace(/[\s。、.,!?！？…「」’']/g, ''), exact = heard ? [] : options.filter(o => [o.ja, o.en].some(t => bare(t) === bare(said)));
  if (exact.length === 1) return { input, kana, status: 'sure', found: exact, ranked };
  if (!one || one.s < MAYBE) return { input, kana, status: 'none', found: [], ranked };
  const close = ranked.filter(r => r.s >= MAYBE && one.s - r.s < .12);
  const status = one.s >= SURE && (!two || one.s - two.s >= .06) || one.s === 1 && two?.s !== 1 ? 'sure' : 'maybe';
  return { input, kana, status, found: (status === 'sure' ? [one] : close.length ? close : [one]).map(r => r.o), ranked };
}

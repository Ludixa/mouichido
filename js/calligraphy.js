// Calligraphy (書道). Listening first: hear which character the teacher means, hear how each stroke goes, and write it. Then choose the sheet to hand in.
// The words are in content/calligraphy.txt, the strokes in js/strokes.js, the brush in js/brush.js. Drawing is never needed: with "By ear" the player picks the stroke they heard and the brush does the rest.
import * as M from './state.js';
import { STORY } from './story.js';
import { h, $, wordsOf, lineNodes, en, shuffle, lineFor, clip, plain, myName, toast } from './ui.js';
import { say, stop } from './audio.js';
import { play } from './sound.js';
import { talk } from './talk.js';
import { keep } from './resume.js';
import { nowSeason } from './maps.js';
import { board, sized } from './lessons.js';
import { STROKES, KINDS } from './strokes.js';
import { judge, ink, model, picture, paper, paintInk } from './brush.js';

/** Every character the teacher can describe, in the order of the scene sho_chars, with its meaning. */
export const CHARS = { 一: 'one', 十: 'ten', 大: 'big', 上: 'up, above', 下: 'down, below', 山: 'mountain', 川: 'river', 水: 'water', 永: 'eternity', あ: 'a', り: 'ri', が: 'ga', と: 'to', う: 'u', シ: 'shi', ツ: 'tsu', ソ: 'so', ン: 'n', 日: 'sun, day', 月: 'moon, month', 明: 'bright', 木: 'tree', 林: 'woods', 森: 'forest', 友: 'friend', 心: 'heart', 空: 'sky', 花: 'flower', 光: 'light', 夢: 'dream', 春: 'spring', 夏: 'summer', 秋: 'autumn', 冬: 'winter' };
const ORDER = Object.keys(CHARS), KIND = Object.keys(KINDS), KANJI = ORDER.filter(c => c > '一' || c === '一');
/** The lessons, one after another, then round again. n: how many characters at normal length. whole: one word, written to the end. */
export const THEMES = [
  { id: 1, name: 'The first strokes', chars: ['一', '十', '大', '上', '下'], n: 3 }, { id: 2, name: 'Mountains and rivers', chars: ['山', '川', '上', '下'], n: 3 }, { id: 3, name: 'Water, and for ever', chars: ['水', '永', '大', '木'], n: 2 },
  { id: 4, name: 'Thank you', chars: ['あ', 'り', 'が', 'と', 'う'], whole: 'ありがとう' }, { id: 5, name: 'Four katakana that look alike', chars: ['シ', 'ツ', 'ソ', 'ン'], n: 4 }, { id: 6, name: 'The sun and the moon', chars: ['日', '月', '明', '川'], n: 3 },
  { id: 7, name: 'One tree, two trees, three', chars: ['木', '林', '森'], n: 3 }, { id: 8, name: 'Friend and heart', chars: ['友', '心', '永'], n: 2 }, { id: 9, name: 'Dreams and light', chars: ['夢', '光', '空'], n: 2 }, { id: 10, name: 'The seasons', chars: ['春', '夏', '秋', '冬'], n: 2 }];
const SEASON = { spring: 0, green: 0, summer: 1, autumn: 2, winter: 3 };
/** Which characters a lesson has: this time of year's season first. */
export function charsFor(T, season = nowSeason()) { const at = T.id === 10 ? SEASON[season] ?? 0 : 0, all = [...T.chars.slice(at), ...T.chars.slice(0, at)]; return T.whole ? all : all.slice(0, sized(T.n)); }
/** Characters easily taken for each other, offered as the other answers. */
const LIKE = { 一: '十二', 十: '木大', 大: '木友', 上: '下山', 下: '上川', 山: '川上', 川: '山水', 水: '永木', 永: '水木', 日: '月明', 月: '日明', 明: '日月', 木: '林大', 林: '木森', 森: '林木', シ: 'ツソン', ツ: 'シソン', ソ: 'ンシツ', ン: 'ソシツ', 春: '夏秋冬', 夏: '春秋冬', 秋: '春夏冬', 冬: '春夏秋', あ: 'うりが', り: 'あうと', が: 'うあり', と: 'うりが', う: 'とあり' };
export const choices = c => { const near = [...LIKE[c] || ''].filter(x => STROKES[x]), pool = KANJI.includes(c) ? KANJI : []; return [c, ...[...near, ...shuffle(pool.filter(x => x !== c && !near.includes(x)))].slice(0, 3)]; };

const WRONG = { tap: 'That was only a spot of ink. Press, and pull the brush along.', back: 'That went the other way. Listen to where it starts.', later: 'That stroke comes a bit later. Listen to this one again.', short: 'It’s longer than that.', long: 'That went on a bit too long.', place: 'Nearly. It goes in a different place. Look at the model.', shape: 'It goes another way. Listen once more.' };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const lines = (scene, k) => STORY[scene][scene === 'sho_count' ? 0 : k].lines, count = k => STORY.sho_count[0].lines[k];
/** The sheet itself, with the player's name and a red seal. sheet: { c, ink: a list of characters, each a list of strokes }. */
export function finished(sheet, width = 200) {
  const n = sheet.ink.length, W = 300, H = 440, e = h('canvas', { width: W * 2, height: H * 2, className: 'work', style: `width:${width}px`, role: 'img', aria: { label: `Your writing: ${sheet.c}` } }), c = e.getContext('2d'); c.scale(2, 2);
  c.fillStyle = '#fffefa'; c.fillRect(0, 0, W, H); const size = n === 1 ? 236 : Math.min(200, 400 / n), x = n === 1 ? 26 : (W - size) / 2 + 12, y = (H - size * n) / 2; sheet.ink.forEach((s, k) => s.forEach(p => paintInk(c, p, [x + size * .05, y + k * size + size * .05, size * .9])));
  c.fillStyle = '#1d1a26'; c.font = '15px "Zen Maru Gothic",sans-serif'; c.textAlign = 'center'; const name = [...(M.S.me.kana || 'アレックス')].slice(0, 12), step = Math.min(17, 190 / name.length), top = H - 50 - step * name.length;
  name.forEach((t, k) => { if (t === 'ー') { c.fillRect(21.2, top + k * step - 10, 1.8, 11); return; } c.fillText(t, 22, top + k * step); }); c.fillStyle = '#c7343f'; c.fillRect(13, H - 50, 18, 18); c.strokeStyle = '#fffefa'; c.lineWidth = 1.6; c.strokeRect(16, H - 47, 12, 12); c.beginPath(); c.moveTo(22, H - 46); c.lineTo(22, H - 36); c.moveTo(17, H - 41); c.lineTo(27, H - 41); c.stroke(); return e;
}

/** Something the teacher says, with the same buttons everywhere: hear it, then the Japanese, then the English, each only when asked for. */
function heard() {
  let seen = M.S.jp.mode !== 'voice', eng = false, now = null; const text = h('p', { className: 'line', lang: 'ja' }), g = h('p', { className: 'gloss' });
  const show = h('button', { id: 'reveal', onclick: () => { seen = !seen; if (seen) eng = false; draw(); } }), whole = h('button', { id: 'whole', onclick: () => { eng = !eng; draw(); } });
  const draw = () => { show.textContent = seen ? 'Hide Japanese' : 'Show Japanese'; whole.textContent = eng ? 'Hide English' : 'Show English'; text.replaceChildren(...!seen ? ['♪ ♪ ♪'] : now.kana ? [now.kana(now.list)] : now.list.flatMap(l => lineNodes(wordsOf(l.w, 'okada'), 'okada'))); g.textContent = eng ? now.list.map(l => en(l.en)).join(' ') : ''; };
  const speak = slow => say(now.list.map(l => clip(l, 'okada')).join('+'), slow);
  return { speak, get list() { return now.list; }, set(list, kana) { now = { list, kana }; eng = false; draw(); if (M.S.jp.mode !== 'text') speak(); }, el: h('div', { className: 'told' }, h('div', { className: 'row tools' }, h('button', { id: 'replay', onclick: () => speak() }, 'Listen'), h('button', { id: 'slowly', onclick: () => speak(true) }, 'Slowly'), show, whole), text, g) };
}

/** "It's the first character of ...": which one is it? Resolves with the number of wrong tries. */
function which(b, c, top) {
  b.open(); let wrong = 0;
  return new Promise(done => {
    const line = lineFor(lines('sho_chars', ORDER.indexOf(c))), t = heard(), said = h('p', { className: 'note', role: 'status' }, 'Which character does he mean?'), kana = KANJI.includes(c) ? 1 : 2;
    // The words are shown without the character itself, or there would be nothing to work out.
    const grid = h('div', { className: 'grid4 glyphs', lang: 'ja' }, shuffle(choices(c)).map(o => h('button', { aria: { label: o }, onclick: e => {
      if (o !== c) { wrong++; e.currentTarget.disabled = true; play('again'); said.textContent = `That one is ${KANJI.includes(o) ? `“${CHARS[o]}”` : CHARS[o]}. Listen once more.`; if (M.S.jp.mode !== 'text') t.speak(); return; }
      play('yes'); said.textContent = `Yes: ${c}, ${KANJI.includes(c) ? CHARS[c] : 'the sound ' + CHARS[c]}. ${en(line.en)}`; grid.querySelectorAll('button').forEach(x => x.disabled = x !== e.currentTarget); b.body.append(h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: () => { stop(); done(wrong); } }, 'Pick up the brush'))); $('go').focus();
    } }, picture(model(o), 72, o))));
    b.body.replaceChildren(h('p', { className: 'note' }, top), t.el, grid, said); t.set([line], ls => plain(wordsOf(ls[0].w, 'okada'), kana));
  });
}

/** Writing one character. spoken: the teacher says each stroke; otherwise its English name is shown. Resolves with { wrong, ink }. */
export function write(b, c, top, spoken = true) {
  b.open(); const all = STROKES[c], mine = []; let wrong = 0, k = 0, tries = 0, busy = false;
  return new Promise(done => {
    const L = M.S.lessons, t = spoken && heard(), told = h('p', { className: 'q' }), said = h('p', { className: 'note', role: 'status' }), foot = h('div', { className: 'row end' }), ways = h('div', { className: 'row tools' }), picks = h('div', { className: 'replies' });
    const sheet = paper((p, slow) => { if (busy) return; const v = judge(c, k, p); if (v === 'good') accept(ink(p, all[k].kind, slow)); else miss(WRONG[v]); }, stop), first = model(c);
    const label = () => `Your paper: ${mine.length} of ${all.length} strokes of ${c}`;
    const miss = text => { wrong++; tries++; play('again'); said.textContent = text; if (tries > 1) { sheet.show(first[k]); if (L.brush !== 'ear') said.textContent += ' The red line shows the way. Start at the dot.'; } if (t && M.S.jp.mode !== 'text') t.speak(); };
    const accept = p => { mine.push(p); k++; tries = 0; sheet.show(null); sheet.set(mine, label()); next(); };
    /** The brush writes the stroke by itself. */
    const auto = async () => { if (busy) return; busy = true; const p = first[k]; await sheet.write(p, calm()); busy = false; if (sheet.el.isConnected) accept(p); };
    const kinds = () => { const k0 = all[k].kind, near = shuffle(KIND.filter(x => x !== k0)).slice(0, 2); picks.replaceChildren(...L.brush === 'ear' ? shuffle([k0, ...near]).map(x => h('button', { className: 'pick', onclick: () => { if (busy) return; if (x === k0) { play('yes'); auto(); } else miss('Not that one. Listen once more.'); } }, KINDS[x][0])) : []); };
    const way = () => { ways.replaceChildren(h('span', { className: 'note' }, 'Write'), ...[['hand', 'By hand'], ['ear', 'By ear, the brush draws']].map(([v, x]) => h('button', { id: 'brush-' + v, aria: { pressed: String(L.brush === v) }, onclick: () => { if (busy) return; L.brush = v; M.save(); way(); kinds(); ask(); } }, x)));
      foot.replaceChildren(...L.brush === 'ear' ? [] : [h('button', { id: 'guide', onclick: () => { sheet.show(first[k]); said.textContent = 'Follow the red line, starting at the dot.'; } }, 'Show me where'), h('button', { id: 'auto', onclick: auto }, 'Do it for me')]); sheet.lock(L.brush === 'ear'); };
    const ask = () => { said.textContent = L.brush === 'ear' ? 'Which stroke did you hear?' : k ? '' : 'Pull the brush over the paper, with a mouse, a pen or a finger. Slow is thick, fast is thin.'; };
    const next = () => {
      if (k === all.length) { play('yes'); sheet.lock(true); stop(); told.textContent = ''; if (t) t.el.remove(); ways.remove(); picks.remove(); said.textContent = wrong ? 'There it is. Every stroke in its place.' : 'Every stroke right first time.'; foot.replaceChildren(h('button', { id: 'go', className: 'go', onclick: () => done({ wrong, ink: mine }) }, 'Lay it out to dry')); $('go').focus({ preventScroll: true }); return; }
      kinds(); if (k) ask(); if (t) t.set([...all.length > 1 ? [count(k)] : [], lineFor(lines('sho_moves', KIND.indexOf(all[k].kind)))]); else told.textContent = `Stroke ${k + 1} of ${all.length}. ${KINDS[all[k].kind][0]}`;
    };
    b.body.replaceChildren(h('p', { className: 'note' }, top), t ? t.el : told, h('div', { className: 'desk' }, sheet.el, h('figure', { className: 'tehon' }, picture(first, 108, `The model for ${c}`), h('figcaption', {}, h('span', { lang: 'ja' }, 'お手本'), ' (the model)')), h('div', { className: 'act' }, said, picks, foot, ways)));
    sheet.set(mine, label()); way(); ask(); next();
  });
}

/** Puts a sheet in the notebook. The newest first, and no more than sixteen. */
function store(c, inks) { const st = M.S.story; st.sheets.unshift({ c, ink: inks, day: st.day }); st.sheets.length = Math.min(16, st.sheets.length); M.save(); }
/** The lesson. Gives 1 to 3 stars. */
export async function calligraphy(turn = 0) {
  const T = THEMES[turn % THEMES.length], list = charsFor(T); await talk('sho_' + T.id); const b = board(T.name, '書道 (Calligraphy)'), made = []; let wrong = 0, strokes = 0;
  for (const [i, c] of list.entries()) {
    const top = `${i + 1} of ${list.length}`; wrong += await keep('sho which ' + c, () => which(b, c, top)); const w = await keep('sho write ' + c, () => write(b, c, top));
    made.push(w.ink); wrong += w.wrong * .5; strokes += STROKES[c].length;
  }
  await keep('sho sheet', () => new Promise(done => {
    b.open(); const pick = k => { const word = T.whole || list[k], inks = T.whole ? made : [made[k]]; play('star'); store(word, inks); b.body.replaceChildren(h('p', {}, 'You add your name, and the teacher lends you his red seal.'), h('div', { className: 'hung' }, finished({ c: word, ink: inks }, 210)), h('p', { className: 'note' }, 'It’s kept in your notebook, under Writing.'), h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: () => done(k) }, 'Hand it in'))); $('go').focus(); };
    if (T.whole || made.length === 1) pick(0); else b.body.replaceChildren(h('p', { className: 'q' }, 'Which one will you hand in?'), h('div', { className: 'grid4 glyphs' }, made.map((s, k) => h('button', { className: 'pick', aria: { label: `Hand in ${list[k]}` }, onclick: () => pick(k) }, picture(s, 96, list[k])))));
  }));
  b.close(); STORY.now = [{ ...STORY.sho_end[turn % 3] }]; await talk('now'); await talk('sho_tidy');
  const n = wrong <= (list.length + strokes) * .15 ? 3 : wrong <= (list.length + strokes) * .5 ? 2 : 1;
  const e = board(T.name, '書道 (Calligraphy)'); return keep('finish', () => new Promise(done => { e.open(); e.body.replaceChildren(h('p', { className: 'stars', role: 'img', aria: { label: n + ' stars out of 3' } }, '★'.repeat(n) + '☆'.repeat(3 - n)), h('p', {}, ['', 'You wrote it, stroke by stroke. That’s how everyone starts.', 'Good, steady work.', 'You listened, and your brush followed.'][n]), h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: () => { e.close(); done(n); } }, 'Finish the lesson'))); $('go').focus(); }));
}
/** One character outside the lesson: at the calligraphy club, and on 2 January. Nobody says the strokes; their names are shown. May be left out. */
export async function writeOne(c, title, ja, skip = 'Not today', means = CHARS[c]) {
  return keep('brush ' + c, async () => {
    const b = board(title, ja), go = await new Promise(r => b.body.replaceChildren(h('div', { className: 'hung' }, picture(model(c), 150, c)), h('p', {}, `${c}${means ? `, “${means}”` : ''}. ${STROKES[c].length} strokes.`), h('div', { className: 'row end' }, h('button', { onclick: () => r(false) }, skip), h('button', { id: 'go', className: 'go', onclick: () => r(true) }, 'Pick up the brush'))));
    if (go) { const w = await write(b, c, '', false); store(c, [w.ink]); } b.close(); return go;
  });
}
/** The notebook page. */
export const writings = () => { const all = M.S.story.sheets; return all.length ? [h('p', {}, `The last ${all.length === 1 ? 'sheet' : all.length + ' sheets'} you wrote with a brush.`), h('div', { className: 'gallery' }, all.map(s => finished(s, 150)))] : h('p', {}, 'The sheets you write in calligraphy are kept here. The lesson is on your timetable once a week.'); };

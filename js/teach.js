// Teaching as you play: plain explanations of the grammar in a line. The text is in content/grammar.txt.
import * as M from './state.js';
import { GRAMMAR, PAIRS } from './story.js';
import { h, band } from './ui.js';
/** The grammar worth explaining in a line, for this player: near their level first, up to three points. */
export const points = (ids = [], max = 3) => ids.filter(i => GRAMMAR[i]).map((i, k) => [i, k]).sort((a, b) => Math.abs(GRAMMAR[a[0]][0] - band()) - Math.abs(GRAMMAR[b[0]][0] - band()) || a[1] - b[1]).slice(0, max).map(x => x[0]);
/** Words that share an English meaning, like 仕事 and 働く. Explained when both are in the line, or once the player has met both. l.p holds [id, which of the words are here]; 0 means the line shows the whole pattern. */
const both = id => 2 ** PAIRS[id][0].length - 1;
export const pairNotes = l => !l?.p ? [] : l.p.filter(([id, here]) => PAIRS[id] && (!here || ((M.S.story.pairs[id] || 0) | here) === both(id))).slice(0, 2).map(p => PAIRS[p[0]]);
export const metPairs = l => { for (const [id, here] of l?.p || []) if (PAIRS[id]) M.S.story.pairs[id] = (M.S.story.pairs[id] || 0) | (here || both(id)); };
export const allPairs = () => Object.keys(M.S.story.pairs).filter(id => PAIRS[id] && M.S.story.pairs[id] === both(id)).map(id => PAIRS[id]);
export const hasWhy = l => points(l?.g).length > 0 || pairNotes(l).length > 0;
const keep = i => { M.S.story.gram[i] ??= M.S.story.day; M.save(); };
export const whyBox = l => h('div', { className: 'why' }, pairNotes(l).map(p => h('p', {}, h('b', {}, p[1] + ': '), p[2])), points(l.g).map(i => { keep(i); return h('p', {}, h('b', {}, GRAMMAR[i][1] + ' '), GRAMMAR[i][2]); }));
const shown = {};
/** The first point in a reply that the player hasn't met yet, so it's taught just before it's useful. */
export function meet(ids, at) {
  if (!M.S.jp.teach) return null; const i = shown[at] ??= points(ids, 9).find(i => M.S.story.gram[i] === undefined && GRAMMAR[i][0] <= band()) || '';
  if (!i) return null; keep(i); return [i, GRAMMAR[i][1], GRAMMAR[i][2]];
}
export const learnt = () => Object.keys(M.S.story.gram).filter(i => GRAMMAR[i]).map(i => GRAMMAR[i]);

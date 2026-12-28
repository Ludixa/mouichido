// Hidden gems: real, small things worth finding, off the main path. Each is found once, by walking up to it, and kept in a list of finds.
import * as M from './state.js';

const ALL = [];
/** Adds gems: { id, area (where it's listed), ja (its name in Japanese), en, text (what you see, one or two sentences), word: [Japanese, kana, English], art: optional, returns a picture }. Keep ids for ever: they are in saves. */
export const addGems = list => list.forEach(g => { if (!ALL.some(x => x.id === g.id)) ALL.push(g); });
export const finds = () => M.S.story.flags.gems ||= {};
export const isFound = id => !!finds()[id];
export const gemsIn = area => ALL.filter(g => g.area === area);

const crumb = (h, t) => h('p', { className: 'crumb', lang: 'ja' }, t);
const word = (h, g) => g.word && h('p', {}, h('b', { lang: 'ja' }, g.word[0]), ` (${g.word[1]}): ${g.word[2]}`);
/** Shows a gem, and adds it to the finds the first time. kit needs card, h and toast. Resolves true if it was new. */
export async function find(kit, id) {
  const { h, card, toast } = kit, g = ALL.find(x => x.id === id), fresh = !isFound(id);
  await card([crumb(h, fresh ? '見つけた！ (Found it!)' : '見つけた場所 (A place you found)'), h('h2', { lang: 'ja' }, g.ja), g.art && g.art(), h('p', {}, h('b', {}, g.en)), h('p', {}, g.text), word(h, g)], [[fresh ? 'Add it to my finds' : 'Look around', 1, true]]);
  if (fresh) { finds()[id] = M.S.story.day || 1; M.save(); toast(`Hidden gem: ${g.en}. ${ALL.filter(x => isFound(x.id)).length} of ${ALL.length}.`); }
  return fresh;
}
/** The list of finds, by area. Ones not found yet show only how many are left there. */
export async function gemBook(kit) {
  const { h, card } = kit, areas = [...new Set(ALL.map(g => g.area))], n = ALL.filter(g => isFound(g.id)).length;
  return card([crumb(h, '見つけた場所 (Hidden gems)'), h('h2', {}, `${n} of ${ALL.length} hidden gems`), h('p', { className: 'note' }, 'Small, real things most visitors walk past. Look for the spots marked ？ when you’re out, and listen to what people tell you.'),
    ...areas.map(a => { const l = gemsIn(a), got = l.filter(g => isFound(g.id)); return h('div', {}, h('h3', {}, `${a} (${got.length} of ${l.length})`), got.map(g => h('p', {}, h('b', { lang: 'ja' }, g.ja), ` ${g.en}. `, h('span', { className: 'note' }, g.text)))); })], [['Close', 0, true]]);
}

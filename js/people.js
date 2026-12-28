// What everyone looks like: walking bodies from the character art, faces from the portrait pack.
import * as M from './state.js';
import { frame, skinOf } from './sprite.js';
import { plain, wordsOf } from './ui.js';
import { sex, h, NAMES } from './ui.js';
import { CREW, clubHere, isManager, seed } from './clubs.js';
const L = (g, hair, hairColor, o = {}) => ({ ...M.baseLook(g), hair, hairColor, ...o });
const wear = (top, main, shirt, bottom, bottomColor, o = {}) => ({ top, main, shirt, accent: '#d9a632', neck: 'none', neckColor: '#7a2638', neckStripe: false, neckColor2: '#f4f2ea', bottom, bottomColor, pattern: 'plain', patternColor: '#f4f2ea', socks: 'socks_ankle', socksColor: '#f4f2ea', shoes: 'loafers', shoesColor: '#3a2c2c', open: false, ...o });
const LOOK = {
  a: { f: L('girl', 'long_straight', 'chestnut'), m: L('boy', 'swoop_side', 'chestnut') }, b: { f: L('girl', 'bob', 'black'), m: L('boy', 'halfmessy', 'black') },
  newkid: { f: L('girl', 'ponytail2', 'sandy'), m: L('boy', 'natural', 'sandy') },
  rival: { f: [L('girl', 'high_ponytail', 'black'), wear('cardigan', '#4b3f7d', '#f4f2ea', 'trousers', '#4b3f7d', { shoes: 'trainers', shoesColor: '#f4f2ea' })], m: [L('boy', 'buzzcut', 'black'), wear('cardigan', '#4b3f7d', '#f4f2ea', 'trousers', '#4b3f7d', { shoes: 'trainers', shoesColor: '#f4f2ea' })] },
  host: { mum: [L('girl', 'long_center_part', 'black'), wear('cardigan', '#ee9ab2', '#f4f2ea', 'skirt_long', '#8d929c')], dad: [L('boy', 'natural', 'dark_brown'), wear('sweater', '#2f5a49', '#f4f2ea', 'trousers', '#4a4d57')], grand: [L('girl', 'bangs_bun', '#b9b4c4'), wear('cardigan', '#a48fd0', '#f4f2ea', 'skirt_long', '#6b4632')] },
  teacher: { m: [L('boy', 'buzzcut', 'dark_gray'), wear('blazer', '#4a4d57', '#f4f2ea', 'trousers', '#4a4d57', { neck: 'necktie' })], f: [L('girl', 'bob_side_part', 'black', { glasses: 'halfmoon' }), wear('blazer', '#7a2638', '#f4f2ea', 'skirt_knee', '#4a4d57')] },
  older: { f: [L('girl', 'long_center_part', 'dark_brown'), wear('sweater', '#c7343f', '#f4f2ea', 'trousers', '#3558b0')], m: [L('boy', 'parted3', 'black'), wear('cardigan', '#2b3560', '#f4f2ea', 'trousers', '#b98d5a')] }, young: { f: [L('girl', 'bob', 'black', { band: true, bandColor: '#ee9ab2' }), wear('sweater', '#ee9ab2', '#f4f2ea', 'skirt_knee', '#c7343f')], m: [L('boy', 'plain', 'black'), wear('tee', '#d9a632', '#d9a632', 'shorts', '#3558b0')] }, 
  older2: { f: [L('girl', 'braid', 'black'), wear('cardigan', '#5f7f5a', '#f4f2ea', 'skirt_knee', '#4a4d57')], m: [L('boy', 'swoop_side', 'dark_brown'), wear('tee', '#4a4d57', '#4a4d57', 'trousers', '#2b3560')] }, young2: { f: [L('girl', 'braid', 'dark_brown'), wear('tee', '#f3c23b', '#f3c23b', 'skirt_knee', '#3558b0')], m: [L('boy', 'halfmessy', 'dark_brown'), wear('sweater', '#5f9f72', '#f4f2ea', 'shorts', '#6b4632')] },
  gma: [L('girl', 'bangs_bun', '#b9b4c4'), wear('cardigan', '#a48fd0', '#f4f2ea', 'skirt_long', '#6b4632')], gpa: [L('boy', 'natural', '#c9c6cf', { glasses: 'halfmoon' }), wear('cardigan', '#6b4632', '#ecdcb4', 'trousers', '#4a4d57')], gmb: [L('girl', 'curly_short', '#d5d2da'), wear('sweater', '#7fb2dc', '#f4f2ea', 'trousers', '#4a4d57')], gpb: [L('boy', 'buzzcut', '#dcdae0', { glasses: 'glasses' }), wear('vest', '#2f5a49', '#f4f2ea', 'trousers', '#6b4632')],
  head: [L('boy', 'natural', '#8d8a94', { glasses: 'halfmoon' }), wear('blazer', '#23232b', '#f4f2ea', 'trousers', '#23232b', { neck: 'necktie', neckColor: '#7a2638' })], schoolnurse: [L('girl', 'long_tied', 'dark_brown', { glasses: 'halfmoon', tieColor: '#7fb2dc' }), wear('cardigan', '#f4f2ea', '#7fb2dc', 'skirt_long', '#8d929c')],
  hist: [L('girl', 'bangs_bun', 'dark_brown'), wear('blazer', '#2b3560', '#f4f2ea', 'skirt_long', '#2b3560')], cook: [L('girl', 'ponytail2', 'dark_brown', { band: true, bandColor: '#f4f2ea' }), wear('shirt', '#f4f2ea', '#f4f2ea', 'trousers', '#7a2638')],
  nihongo: [L('girl', 'high_ponytail', 'chestnut'), wear('cardigan', '#5f8fc0', '#f4f2ea', 'skirt_long', '#2b3560')], okada: [L('boy', 'swoop_side', 'dark_brown'), wear('vest', '#3558b0', '#f4f2ea', 'trousers', '#4a4d57', { neck: 'necktie' })],
  clerk: [L('girl', 'high_ponytail', 'dark_brown'), wear('vest', '#2f8f8f', '#f4f2ea', 'trousers', '#23232b')], stranger: [L('girl', 'curly_short', '#b9b4c4', { glasses: 'halfmoon' }), wear('cardigan', '#7a2638', '#ecdcb4', 'skirt_long', '#4a4d57')], staff: [L('boy', 'plain', 'black'), wear('blazer', '#2b3560', '#f4f2ea', 'trousers', '#2b3560', { neck: 'necktie' })],
  nurse: [L('girl', 'bob_side_part', 'dark_brown'), wear('cardigan', '#f4f2ea', '#7fb2dc', 'trousers', '#7fb2dc')], ramen: [L('boy', 'buzzcut', 'black', { band: true, bandColor: '#f4f2ea' }), wear('tee', '#23232b', '#23232b', 'trousers', '#23232b')], senior: [L('girl', 'high_ponytail', 'black'), wear('blazer', '#2b3560', '#f4f2ea', 'skirt_knee', '#4a4d57', { neck: 'ribbon' })], oldman: [L('boy', 'natural', '#c9c6cf', { glasses: 'glasses' }), wear('vest', '#6b4632', '#ecdcb4', 'trousers', '#4a4d57')],
  waiter: [L('boy', 'parted3', 'dark_brown'), wear('vest', '#23232b', '#f4f2ea', 'trousers', '#23232b')], librarian: [L('girl', 'braid', 'dark_brown', { glasses: 'glasses' }), wear('cardigan', '#2f5a49', '#f4f2ea', 'skirt_long', '#6b4632')], guard: [L('boy', 'plain', 'dark_gray'), wear('shirt', '#7fb2dc', '#7fb2dc', 'trousers', '#2b3560', { neck: 'necktie' })], granny: [L('girl', 'bangs_bun', '#c9c6cf'), wear('cardigan', '#2f8f8f', '#f4f2ea', 'skirt_long', '#4a4d57')],
  shop: [L('boy', 'swoop_side', 'sandy'), wear('tee', '#c7343f', '#c7343f', 'trousers', '#3558b0')], miko: [L('girl', 'long_tied', 'black', { tieColor: '#f4f2ea' }), wear('shirt', '#f4f2ea', '#f4f2ea', 'skirt_long', '#c7343f')], officer: [L('boy', 'plain', 'black'), wear('shirt', '#2b3560', '#2b3560', 'trousers', '#23232b', { neck: 'necktie' })], food: [L('girl', 'bangs_bun', 'chestnut', { band: true, bandColor: '#c7343f' }), wear('vest', '#c7343f', '#f4f2ea', 'trousers', '#4a4d57')] };
/** Adds characters from other files: { id: { name, look, wear } }. */
export function addPeople(more) { for (const [id, p] of Object.entries(more)) { LOOK[id] = [p.look, p.wear]; NAMES[id] = typeof p.name === 'function' ? p.name : () => p.name; } }
export { L as body, wear as clothes };
/** Older students in the clubs. Who's who changes from club to club, but never within one. */
const OLDER = {
  f: [L('girl', 'high_ponytail', 'black'), L('girl', 'braid', 'dark_brown'), L('girl', 'bob_side_part', 'chestnut'), L('girl', 'half_up', 'black'), L('girl', 'shoulderl', 'dark_brown'), L('girl', 'page', 'black', { glasses: 'glasses' }), L('girl', 'ponytail2', 'chestnut'), L('girl', 'lob', 'black'), L('girl', 'long_center_part', 'dark_brown', { glasses: 'halfmoon' })],
  m: [L('boy', 'parted3', 'black'), L('boy', 'natural', 'dark_brown'), L('boy', 'buzzcut', 'black'), L('boy', 'plain', 'black', { glasses: 'glasses' }), L('boy', 'swoop_side', 'dark_brown'), L('boy', 'cowlick', 'black'), L('boy', 'relm_short', 'chestnut'), L('boy', 'parted_side_bangs', 'black'), L('boy', 'halfmessy', 'dark_brown', { glasses: 'halfmoon' })] };
const wearing = {};   // what each club member had on last, so their portrait matches
/** The club's own kit, over the player's uniform settings, or the uniform if it hasn't got one. */
const kitOf = u => { const { kit } = clubHere(M.S); return kit ? wear(kit.top, kit.main, kit.shirt, kit.bottom, kit.bottomColor, { shoesColor: '#23232b', ...kit }) : u; };
/** What managers and coaches wear: a tracksuit in the club's colour, or navy where the kit is white. */
const PALE = '#f4f2ea', tracksuit = () => { const k = clubHere(M.S).kit || {}, c = [k.main, k.bottomColor].find(x => x && x !== PALE) || '#2b3560'; return wear('cardigan', c, PALE, 'trousers', c, { shoes: 'trainers', shoesColor: PALE }); };
/** The coach. Clubs don't all have the same one. */
const COACH = [L('boy', 'buzzcut', 'dark_gray'), L('boy', 'natural', 'dark_brown', { glasses: 'glasses' }), L('boy', 'plain', 'dark_gray'), L('boy', 'parted3', 'dark_gray', { glasses: 'halfmoon' })];
function member(who, feet, dress) {
  if (who === 'coach') { wearing[who] = dress; return { look: COACH[seed(clubHere(M.S).id) % COACH.length], uniform: feet(tracksuit()) }; }
  const s = M.S, g = sex(who), L = OLDER[g], u = M.uniformFor(s, g === 'f' ? 'girl' : 'boy'); wearing[who] = dress;
  const at = who === 'mgr3' ? 5 : who === 'kohai' ? 2 : CREW.indexOf(who), own = L[(seed(clubHere(s).id) + at * 4) % L.length], look = /^mgr[45]|^kohai/.test(who) ? { ...own, hairColor: own.hairColor === 'chestnut' ? 'black' : 'chestnut' } : own;   // there are nine heads of hair, so the last two managers and the first-year of later on change the colour
  return { look, uniform: feet(dress !== 'club' ? u : who.startsWith('mgr') ? tracksuit() : kitOf(u)) };
}
/** Yukata to choose from: [name, cloth, pattern, colour of the pattern, sash]. Anyone may wear any of them. */
export const YUKATA = [['Navy with white dots 紺', '#2b3560', 'dot', '#f4f2ea', '#c7343f'], ['White with blue flowers 白', '#f4f2ea', 'dot', '#3f7fd0', '#3558b0'], ['Pink with red flowers 桃色', '#f2b8c6', 'dot', '#c7343f', '#7a2638'], ['Grey with fine stripes 灰色', '#6c7183', 'lines', '#c3cada', '#23264a'], ['Green like young bamboo 若竹', '#4f9f7f', 'lines', '#d6f0e0', '#f3c23b'], ['Black with gold dots 黒', '#23232b', 'dot', '#f3c23b', '#d9a632']];
const FAVOURITE = { f: [2, 1, 5, 0], m: [3, 0, 4, 5] };
/** A yukata for anyone. haneto: hitched up for the Nebuta dance, with a flower hat. */
function yukata(who, dress) {
  if (dress === 'haneto') return wear('yukata', '#f4f2ea', '#f4f2ea', 'skirt_knee', '#f4f2ea', { pattern: 'dot', patternColor: sex(who) === 'f' ? '#ee6a92' : '#3f7fd0', obi: sex(who) === 'f' ? '#f3c23b' : '#c7343f', hat: true, socks: 'socks_ankle', shoesColor: '#8a5a3c' });
  const n = who === 'me' ? M.S.story.flags.year?.did?.yukata ?? (sex(who) === 'f' ? 0 : 3) : FAVOURITE[sex(who) === 'f' ? 'f' : 'm'][who === 'a' ? 0 : who === 'b' ? 1 : seed(who) % 4], [, main, pattern, patternColor, obi] = YUKATA[n] || YUKATA[0];
  return wear('yukata', main, '#f4f2ea', 'skirt_long', main, { pattern, patternColor, obi, socks: 'none', shoesColor: '#8a5a3c' });
}
/** What the school lends everybody for skiing: a warm jacket, trousers and a scarf. */
const SUITS = ['#c7343f', '#3f8fd2', '#d9a632', '#4f9f7f', '#8a5f9a', '#ee7f4a'], snowsuit = who => { const n = { me: 0, a: 1, b: 2 }[who] ?? seed(who) % 6; return wear('cardigan', SUITS[n], '#f4f2ea', 'trousers', '#23264a', { neck: 'scarf', neckColor: SUITS[(n + 3) % 6], shoes: 'trainers', shoesColor: '#4a4d57' }); };
/** where: 'out' in shoes, 'school' in indoor shoes, 'home' in socks. dress: uniform, home, sleep, out, or club for the club's kit. */
export function person(who, where = 'out', dress = 'uniform') {
  if (dress === 'yukata' || dress === 'haneto') return { look: person(who, 'out', CREW.includes(who) ? 'uniform' : 'out').look, uniform: yukata(who, dress) };
  if (dress === 'snow' && !['ski', 'guide'].includes(who)) return { look: person(who, 'out', 'out').look, uniform: snowsuit(who) };
  const s = M.S, feet = u => where === 'home' ? M.inSocks(u) : where === 'school' ? M.indoors(u) : u, g = sex(who) === 'f' ? 'girl' : 'boy';
  if (CREW.includes(who)) return member(who, feet, dress);
  if (who === 'me') return { look: s.look, uniform: feet(dress === 'club' ? isManager(s) ? tracksuit() : kitOf(s.uniform) : dress === 'uniform' ? s.uniform : s.clothes[dress]) };
  if (who === 'sib') return { look: s.home.sibLook, uniform: feet(dress === 'uniform' ? M.uniformFor(s, s.home.sibLook.gender) : g === 'girl' ? CASUAL.f : CASUAL.m) };
  if (who === 'a' || who === 'b') return { look: LOOK[who][sex(who)], uniform: feet(dress === 'uniform' ? M.uniformFor(s, g) : CASUAL[who + sex(who)]) };
  if (who === 'newkid') return { look: LOOK.newkid[g === 'girl' ? 'f' : 'm'], uniform: feet(dress === 'uniform' ? M.uniformFor(s, g) : g === 'girl' ? CASUAL.f : CASUAL.m) };
  if (who === 'pup') { const n = s.story.day + s.story.step; return { look: L(g, (g === 'girl' ? ['ponytail2', 'bob_side_part', 'long_straight', 'braid'] : ['plain', 'parted3', 'swoop_side', 'buzzcut'])[n % 4], n % 3 ? 'black' : 'dark_brown'), uniform: feet(M.uniformFor(s, g)) }; }
  const p = who === 'host' || who === 'other' ? LOOK.host[sex(who)] : LOOK[who][sex(who)] || LOOK[who]; return { look: p[0], uniform: feet(p[1]) };
}
const CASUAL = { f: wear('sweater', '#a48fd0', '#f4f2ea', 'skirt_knee', '#4a4d57'), m: wear('sweater', '#d9a632', '#f4f2ea', 'trousers', '#2b3560'), af: wear('cardigan', '#7fb2dc', '#f4f2ea', 'skirt_knee', '#2b3560'), am: wear('sweater', '#2f8f8f', '#f4f2ea', 'trousers', '#b98d5a'), bf: wear('sweater', '#f4f2ea', '#c7343f', 'skirt_long', '#7a2638'), bm: wear('cardigan', '#4a4d57', '#f4f2ea', 'trousers', '#2b3560') };
/** How someone looks while they say a line, from the line itself. */
export function mood(line, who) {
  if (!line?.w) return ''; const t = plain(wordsOf(line.w, who), 0);
  if (/ごめん|すみません|残念|寂し|悲し|泣|痛|困|無理|疲れ|風邪|だめ/.test(t)) return 'sad'; if (/えっ|^え、|うそ|まさか|うわ|びっくり|すごい！/.test(t)) return 'wow'; if (/おめでとう|うれし|やった|最高|楽し|ありがとう|いらっしゃい|大好き|かわいい/.test(t) || (t.match(/！/g) || []).length > 1) return 'happy';
  if (/恥ずかし|^…|あの、/.test(t)) return 'shy'; return /！|ね。|よろしく/.test(t) ? 'smile' : '';
}
// Mouths and blushes, in the same pixels as the walking characters: d dark skin, r red, p pink.
const FACES = { '': [['d', 31, 33], ['d', 32, 33]], smile: [['d', 30, 32], ['d', 31, 33], ['d', 32, 33], ['d', 33, 32]], happy: [['d', 30, 32], ['r', 31, 32], ['r', 32, 32], ['d', 33, 32], ['r', 31, 33], ['r', 32, 33], ['p', 26, 32], ['p', 27, 32], ['p', 36, 32], ['p', 37, 32]], sad: [['d', 31, 32], ['d', 32, 32], ['d', 30, 33], ['d', 33, 33]], wow: [['r', 31, 32], ['r', 32, 32], ['r', 31, 33], ['r', 32, 33]], shy: [['d', 31, 33], ['d', 32, 33], ['p', 26, 32], ['p', 27, 32], ['p', 28, 32], ['p', 35, 32], ['p', 36, 32], ['p', 37, 32]] };
/** A close-up of someone, drawn from their own walking character, with an expression. */
export function portrait(who, feel = '') {
  if (who === 'annc' || who === 'letter') return h('div', { className: 'face icon', lang: 'ja' }, who === 'annc' ? '放' : '文');
  const c = h('canvas', { className: 'face', width: 32, height: 32 }), x = c.getContext('2d'), p = person(who, 'out', wearing[who] || world.worn?.[who] || world.dress), skin = skinOf(p.look.skin), INK = { d: skin[1], r: '#b8323c', p: '#f0988f' };
  x.drawImage(frame(p, 2, 0, world.wear, feel === 'happy' ? 'happy' : ''), -16, -11); for (const [k, a, b] of FACES[feel] || FACES['']) { x.fillStyle = INK[k]; x.fillRect(a - 16, b - 11, 1, 1); }
  return c;
}
/** Which uniform the season calls for, 'winter' or 'summer', and what people have on. engine.js keeps it up to date. */
export const world = { wear: 'winter', dress: 'uniform' };

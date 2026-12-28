// The player's choices: defaults, saving, and the rules that keep them consistent.
import { GAME } from './config.js';
import { HAIR, PALETTES } from './parts.js';
import { CLOTH, CORE, SCIENCES, ARTS, EXTRAS, STATIONS, WAYS, SCHOOL_NAMES, LEVELS, SETS, RULES, OUTFITS, SIZE, LENGTHS, MINUTES } from './content.js';
import { NAMES, NAMED } from './names.js';
import { HOMES, homeOf, placed as inPlace, waysFor } from './areas.js';
import { CREW, crewSex, clubHere, clubDays, seed } from './clubs.js';

export const pick = a => a[Math.floor(Math.random() * a.length)];
/** Chance inside the story. It's saved with the story, so a conversation picked up again halfway goes the same way. */
export const rnd = () => { const t = S.story; t.rng = (t.rng || Math.ceil(Math.random() * 2e9)) * 16807 % 2147483647; return t.rng / 2147483647; };
const outfit = (kind, n) => ({ ...structuredClone(OUTFITS[kind][n][1]), id: n });
export const other = g => g === 'girl' ? 'boy' : 'girl';
export const baseLook = gender => ({ gender, skin: 'ivory', eyes: 'brown', hair: gender === 'girl' ? 'lob' : 'parted3', hairColor: 'dark_brown', tieColor: '#c7343f', brows: 'thin', glasses: 'none', glassesColor: '#23232b', lens: 'clear', studs: false, studColor: '#d9a632', band: false, bandColor: '#c7343f' });
export const usual = type => Object.fromEntries(RULES.map(r => [r[0], type === 'strict' ? false : r[type === 'public' ? 2 : type === 'private' ? 3 : 4]]));
export const defaults = () => ({
  v: 1, step: 0, season: 'winter',
  me: { first: '', last: '', kana: '', kanaTouched: false, from: '', speaks: false, month: 5, day: 14 },
  look: baseLook('girl'),
  uniform: structuredClone(SETS.private[0][3].girl),
  clothes: { home: outfit('home', 0), sleep: outfit('sleep', 0), out: outfit('out', 1) },
  partner: -1, far: 0, ending: 'later',
  voices: {}, kept: {}, cast: false, word: { f: 0, m: 0 }, names: {}, talents: { good: [], bad: [] },
  school: { teacher: 'm', type: 'private', mix: 'coed', course: 'general', name: SCHOOL_NAMES[0][0], ja: SCHOOL_NAMES[0][1], show: 'both', set: 'pri1', allow: usual('private'), trouble: {}, size: 'medium', clubs: [], strong: [], managers: 0, dice: 0 },
  path: 'one', reason: 'dream',
  home: { area: 'kichijoji', parents: 'both', jobs: { mum: 'part', dad: 'office' }, kids: [], grands: [], size: 'auto', room: 'own', address: 'ja', call: {}, sibling: true, sibName: 'Haruto', sibKana: 'はると', sibLook: { ...baseLook('boy'), hair: 'relm_short', hairColor: 'black' }, sibClass: 'other' },
  commute: { way: 'chuo', stops: 2, leg: 'walk', legMin: 8, endMin: 5 },
  lessons: { topics: ['listening'], blend: 'turns', length: 'normal', homeroom: true, cleaning: true, brush: 'hand', extraDays: {}, english: 'show', sciences: ['butsuri', 'kagaku', 'seibutsu'], art: 'ongaku', extras: [], play: { bunka: true, reki: true, katei: true, shodou: true }, cells: {}, days: [true, true, true, true, true, true, true] },
  jp: { scale: 4, level: 'n53', listen: 3, speak: 3, read: 3, kanji: 3, above: 'furigana', ruby: 'show', hover: 'full', tint: true, hira: 'know', kata: 'practise', speed: 74, quiz: 'meaning', quizN: 5, mode: 'voice', script: 'kana', furigana: false, click: 'both', replies: ['type'], type: 'free', fix: true, hints: true, teach: true },
  rules: { skipWait: false },   // skipWait: play in official club matches without the wait after changing schools (js/official.js)
  sound: { on: true, music: 45, effects: 60, voice: 100 },
  story: { on: false, day: 0, step: 0, plan: '', club: '', stars: 0, words: {}, manners: [], sheets: [], marks: {}, warm: {}, hearts: {}, with: '', close: {}, flags: {}, done: {}, turns: {}, gram: {}, pairs: {}, nights: 0, offence: {}, rng: 0, base: null, trail: [], at: null, dawn: null, monday: null, morning: null, start: 'april', study: { on: false, n: {}, seen: {}, slips: [], last: -1, no: -1 } },
  life: { popular: 50, looks: 50, crush: 35, luck: 50, kind: 60, romance: true, askme: true, endings: true, likes: 'unsure', chatty: 50, silly: 55, bold: 45 },
});

const FREE = ['cells', 'play', 'words', 'marks', 'warm', 'hearts', 'close', 'flags', 'done', 'turns', 'voices', 'kept', 'gram', 'n', 'seen', 'names', 'call', 'trouble', 'extraDays', 'pairs', 'offence']; // these hold whatever has been put in them
const merge = (a, b) => { for (const k in b) if (k in a) a[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && !FREE.includes(k) ? merge(a[k], b[k] || {}) : b[k] ?? a[k]; return a; };
// Older saves: scale 1 had one N5, scale 2 had three steps of N5 with the names the other way round and one step each for the other levels, scale 3 had four steps each of N2 and N1.
const STEP = [0, 3, 4, 5, 6, 7], FINER = [0, 1, 2, 3, 5, 8, 12, 16], ALLKANJI = [0, 1, 2, 3, 6, 9, 13, 17], RENAMED = { n53: 'n51', n51: 'n53', n4: 'n42', n3: 'n32', n2: 'n23', n1: 'n13' };
// Four steps into three: the last two become one. Kanji stay as they were: from the old N1-1 on, every kanji was shown.
const THREE = n => n < 13 ? n : n === 13 ? 12 : Math.min(n - 1, 15), KANJI3 = n => n < 13 ? n : n === 13 ? 12 : 15;
function upgrade(s) {
  const j = s.jp, L = s.lessons, C = s.clothes;
  if (j && !j.scale) { j.scale = 2; if (j.level === 'n5') j.level = 'n51'; for (const k of ['listen', 'speak', 'read']) j[k] = STEP[j[k]] ?? 3; j.kanji = j.read; j.furigana = false; }
  if (j && j.scale < 3) { j.scale = 3; j.level = RENAMED[j.level] || j.level; for (const k of ['listen', 'speak', 'read']) j[k] = FINER[j[k]] ?? 3; j.kanji = ALLKANJI[j.kanji] ?? 3; if (j.speed < 100) j.speed = Math.round(j.speed / 1.15); }
  if (j && j.scale < 4) { j.scale = 4; j.level = { n24: 'n23', n14: 'n13' }[j.level] || j.level; for (const k of ['listen', 'speak', 'read']) j[k] = THREE(j[k] ?? 3); j.kanji = KANJI3(j.kanji ?? 3); }
  if (j && !j.replies) j.replies = j.reply === 'speak' ? ['speak'] : [j.reply || 'type'];
  if (L && !L.topics) L.topics = [L.focus || 'listening'];
  for (const k in C || {}) if (C[k].id === undefined) { const same = keys => OUTFITS[k].findIndex(o => keys.every(x => o[1][x] === C[k][x])); C[k].id = [['top', 'bottom', 'main', 'shirt', 'bottomColor'], ['top', 'bottom', 'bottomColor'], ['top', 'bottom', 'shirt'], ['top', 'bottom']].map(same).find(n => n >= 0) ?? -1; }
  return s;
}
export let S = defaults();
export let restored = false;
export function load() { try { const s = JSON.parse(localStorage.getItem(GAME.saveKey)); if (s?.v === 1) { S = tidy(merge(defaults(), upgrade(s))); restored = true; } } catch (e) { /* first visit, or storage is off */ } }
export function save() { try { localStorage.setItem(GAME.saveKey, JSON.stringify(S)); return true; } catch (e) { return false; } }
export function reset() { S = defaults(); save(); }
/** Everything, as the text of a save file. It reads the same in the browser and in the Windows app. "game" marks the format, not the title: it stays the same in every edition. */
export const saveFile = () => JSON.stringify({ game: 'hajimemashite', saved: new Date().toISOString(), save: S });
/** Opens a save file. False if it isn't one of ours. */
export function openFile(t) { try { const f = JSON.parse(t), s = f?.save || f; if (s?.v !== 1 || !s.look || !s.school) return false; S = tidy(merge(defaults(), upgrade(s))); return save(); } catch (e) { return false; } }

/** The host parent who's at home most. */
export const lead = s => s.home.parents !== 'both' ? s.home.parents : s.home.jobs.dad === 'home' && s.home.jobs.mum !== 'home' ? 'dad' : 'mum';
/** The first (n 0) or second (n 1) older or younger child. */
export const kid = (s, age, n = 0) => s.home.kids.filter(k => k.age === age)[n];
/** Grandparents who live there: [who speaks, whose parent]. When grandma is the host, only grandpa can join her. */
export const GRANDS = [['gma', 'mumf'], ['gpa', 'mumm'], ['gmb', 'dadf'], ['gpb', 'dadm']];
export const grands = s => GRANDS.filter(([who, id]) => s.home.grands.includes(id) && (s.home.parents !== 'grand' || who === 'gpa')).map(g => g[0]);
/** You can only share with a host brother or sister of your own gender. */
export const canShare = s => s.path !== 'family' && s.home.sibling && s.home.sibLook.gender === s.look.gender;
export const household = s => (s.home.parents === 'both' ? 2 : 1) + (s.home.sibling ? 1 : 0) + s.home.kids.length + grands(s).length + 1;
export const houseSize = s => s.home.size !== 'auto' ? s.home.size : household(s) < 4 ? 'small' : household(s) < 6 ? 'medium' : 'large';
export const hasHost = s => s.path !== 'family';
/* ---- who is who, and what they're called ---- */
const short = g => g === 'girl' ? 'f' : 'm';
/** Friend A shares the player's gender; friend B is the other gender at a mixed school. */
export function sex(who) {
  const s = S, me = short(s.look.gender); if (CREW.includes(who)) return crewSex(s, who);
  switch (who) {
    case 'me': case 'a': case 'rival': return me;
    case 'b': case 'letter': return s.school.mix === 'coed' ? (me === 'f' ? 'm' : 'f') : me;
    case 'pup': return s.school.mix === 'girls' ? 'f' : s.school.mix === 'boys' ? 'm' : (s.story.day + s.story.step) % 2 ? 'f' : 'm';
    case 'newkid': return s.school.mix === 'girls' ? 'f' : s.school.mix === 'boys' ? 'm' : seed(s.school.name + 'newkid') % 2 ? 'f' : 'm';   // the exchange student who comes in second year
    case 'sib': return short(s.home.sibLook.gender);
    case 'host': return lead(s);
    case 'other': return lead(s) === 'mum' ? 'dad' : 'mum';
    case 'teacher': return s.school.teacher;
    case 'nana': case 'rio': case 'gma': case 'gmb': case 'mum': case 'schoolnurse':
    case 'kanon': case 'tsumugi': case 'sena': case 'mizuki': case 'chinatsu': case 'koharu': case 'akane': case 'kasumi': case 'natsume': case 'honoka': case 'tomoe': case 'yuzuki': case 'marina': return 'f';
    case 'shun': case 'tsubasa': case 'daichi': case 'hibiki': case 'minato': case 'kosuke': case 'tetsuya': case 'seiji': case 'ryuji': case 'subaru': case 'kenji': case 'toma': case 'eita': case 'asahi': case 'umito': case 'gpa': case 'gpb': case 'dad': case 'head': return 'm';
    case 'older': case 'young': return short(kid(s, who === 'older' ? 'older' : 'younger')?.g);
    case 'older2': case 'young2': return short(kid(s, who === 'older2' ? 'older' : 'younger', 1)?.g);
  } return 'x';
}
/** Every name that could go in a line, for this player: token A, MUM and so on -> [f, m or -, written, kana, romaji]. */
export const nameList = tok => NAMES[tok].filter(n => n[0] === '-' || n[0] === sex(NAMED[tok]));
const TWIN = { o: 'O', y: 'Y', GMB: 'GMA', GPB: 'GPA' };   // two people who choose from the same list
export function nameOf(tok) {
  if (tok === 'S') { const { sibName: en, sibKana: ja } = S.home; return ['', ja || en || 'はると', ja || en || 'はると', en || ja || 'Haruto']; }
  if (tok === 'P' || tok === 'G') { const all = nameList(tok); return all[seed(clubHere(S).id) % all.length]; }   // each club has its own second-year to show you round, and its own manager
  const list = nameList(tok), taken = TWIN[tok] && sex(NAMED[tok]) === sex(NAMED[TWIN[tok]]) ? nameOf(TWIN[tok])[1] : '';
  return list.find(n => n[1] === S.names[tok + list[0][0]] && n[1] !== taken) || list.find(n => n[1] !== taken);
}
export function setName(tok, written) { S.names[tok + nameList(tok)[0][0]] = written; }
/** Another name from the list, never the one they have or their twin's. */
export function reroll(tok) { const now = nameOf(tok)[1], twin = Object.entries(TWIN).flatMap(([a, b]) => a === tok ? [b] : b === tok ? [a] : []).map(t => nameOf(t)[1]); setName(tok, pick(nameList(tok).filter(n => n[1] !== now && !twin.includes(n[1])))[1]); }
const KIN = { mum: ['お母さん', 'okaasan', 'Mum', 'MUM'], dad: ['お父さん', 'otousan', 'Dad', 'DAD'], grand: ['おばあちゃん', 'obaachan', 'Grandma', 'GMA'], gma: ['おばあちゃん', 'obaachan', 'Grandma', 'GMA'], gmb: ['おばあちゃん', 'obaachan', 'Grandma', 'GMB'], gpa: ['おじいちゃん', 'ojiichan', 'Grandpa', 'GPA'], gpb: ['おじいちゃん', 'ojiichan', 'Grandpa', 'GPB'] };
/** Which adult this is: mum, dad, grand, gma, gpa, gmb or gpb. */
export const adult = who => who === 'host' || who === 'other' ? sex(who) : who;
export const calls = who => S.home.call[adult(who)] || S.home.address;
/** What the player calls someone at home: [written, kana, romaji, English]. */
export function callOf(who) { const k = KIN[adult(who)], n = nameOf(k[3]); return calls(who) === 'west' ? [n[1] + 'さん', n[2] + 'さん', n[3] + '-san', n[3] + '-san'] : [k[0], k[0] === 'おばあちゃん' || k[0] === 'おじいちゃん' ? k[0] : k[0].replace('母', 'かあ').replace('父', 'とう'), k[1], k[2]]; }

// Fix anything that no longer fits after a change.
export function tidy(s) {
  const g = s.look.gender;
  if (s.school.mix !== 'coed') { s.school.mix = g === 'girl' ? 'girls' : 'boys'; if (s.home.sibLook.gender !== g) setSibling(s, g); }
  if (!HAIR.some(h => h[0] === s.look.hair)) s.look.hair = 'lob';
  for (const l of [s.look, s.home.sibLook]) if (!PALETTES.hair.some(p => p[0] === l.hairColor)) l.hairColor = 'dark_brown';
  const H = s.home; H.kids = H.kids.filter(k => k?.g && k.age).slice(0, 4).map((k, i, a) => a.slice(0, i).filter(o => o.age === k.age).length < 2 ? k : { ...k, age: k.age === 'older' ? 'younger' : 'older' }); // two older and two younger at most
  if (!canShare(s)) H.room = 'own';
  s.far = Math.max(s.far, s.step); if (!s.jp.replies.length) s.jp.replies = ['type']; if (!s.lessons.topics.length) s.lessons.topics = ['listening']; if (!HOMES[H.area]) H.area = 'kichijoji'; if (!waysFor(WAYS, H.area).some(w => w.id === s.commute.way)) s.commute.way = HOMES[H.area].first;
  if (s.lessons.sciences.length < 2) s.lessons.sciences = ['butsuri', 'kagaku', 'seibutsu'];
  return s;
}
export function setSibling(s, g) { const [, , k, n] = pick(NAMES.S.filter(x => x[0] === (g === 'girl' ? 'f' : 'm'))), old = s.home.sibLook; s.home.sibLook = { ...baseLook(g), skin: old.skin, hairColor: old.hairColor, hair: g === 'girl' ? 'bob' : 'relm_short', eyes: old.eyes }; s.home.sibName = n; s.home.sibKana = k; }

// The matching uniform for the other students. "way" cycles through a few ideas.
export function partnerUniform(u, way = 0) {
  const skirt = u.bottom.startsWith('skirt'), p = { ...u, sum: { ...u.sum } };
  p.bottom = skirt ? 'trousers' : 'skirt_knee';
  if (skirt) { p.socks = 'socks_ankle'; if (u.pattern === 'check') p.pattern = 'plain'; } else { p.socks = 'socks_high'; p.socksColor = u.main; }
  if (u.top === 'sailor') Object.assign(p, way === 1 ? { top: 'blazer', neck: 'necktie' } : way === 2 ? { top: 'vest', neck: 'necktie' } : { top: 'gakuran', bottomColor: u.main, neck: 'none', accent: CLOTH.Mustard, pattern: 'plain' });
  else if (u.top === 'gakuran' && !skirt) Object.assign(p, way === 1 ? { top: 'blazer', neck: 'ribbon', neckColor: CLOTH.Red, accent: CLOTH.Mustard } : way === 2 ? { top: 'cardigan', neck: 'ribbon', neckColor: CLOTH.Red } : { top: 'sailor', neck: 'scarf', neckColor: CLOTH.Red, accent: CLOTH.White, bottomColor: u.main });
  else { if (u.neck !== 'none' && u.top !== 'gakuran') p.neck = skirt ? 'necktie' : 'ribbon'; if (way === 1) p.pattern = u.pattern === 'plain' ? 'check' : u.pattern; if (way === 2) p.top = u.top === 'vest' ? 'blazer' : 'vest'; }
  return p;
}
const findSet = s => Object.values(SETS).flat().find(x => x[0] === s.school.set);
/** Puts the school's own uniform on everyone. */
export function wearSet(s, id) { s.school.set = id; s.uniform = structuredClone(findSet(s)[3][s.look.gender]); s.partner = -1; }
export function setType(s, type) { s.school.type = type; s.school.allow = usual(type); wearSet(s, SETS[type][0][0]); }
/** What the other gender wears: the school set's own version, or one matched to the player's design. */
export const otherUniform = s => s.partner < 0 && findSet(s) ? findSet(s)[3][other(s.look.gender)] : partnerUniform(s.uniform, Math.max(0, s.partner));
/** Everyone else keeps to the rules, even if the player bends them. */
export function proper(s, u) { const a = s.school.allow; return { ...u, open: u.open && a.open, shoes: a.shoes ? u.shoes : 'loafers' }; }
export function uniformFor(s, g) { return proper(s, s.school.mix !== 'coed' || g === s.look.gender ? s.uniform : otherUniform(s)); }
/** Rules the player is bending right now. */
export function bending(s) { const l = s.look, u = s.uniform, a = s.school.allow; return [['studs', l.studs], ['band', l.band], ['open', u.open && u.top === 'blazer'], ['shoes', u.shoes !== 'loafers'], ['skirt', u.bottom === 'skirt_short']].filter(([k, on]) => on && !a[k]).map(x => x[0]); }
/** The same uniform with indoor shoes, or in socks at home. */
export const indoors = u => ({ ...u, shoes: u.inShoes || 'loafers', shoesColor: u.inColor || '#f4f2ea' });
export const inSocks = u => ({ ...u, shoes: 'none', socks: u.socks === 'none' ? 'socks_ankle' : u.socks });
export const schoolName = s => { const c = s.school, ja = c.ja || c.name, en = c.name || c.ja; return c.show === 'ja' ? ja : c.show === 'en' ? en : ja === en ? ja : `${ja} (${en})`; };
export function classmate(s) {
  const g = other(s.look.gender);
  return { look: { ...baseLook(g), hair: g === 'girl' ? 'bangs_bun' : 'plain', hairColor: 'black' }, uniform: uniformFor(s, g) };
}
export const sibling = s => ({ look: s.home.sibLook, uniform: uniformFor(s, s.home.sibLook.gender) });

export function shuffleLook(s) {
  const l = s.look, hair = pick(HAIR)[0];
  Object.assign(l, { skin: pick(PALETTES.skin)[0], eyes: pick(PALETTES.eye)[0], hair, hairColor: pick(PALETTES.hair)[0], brows: pick(['thin', 'thick', 'none']), glasses: Math.random() < .25 ? pick(['glasses', 'halfmoon']) : 'none', band: false, studs: false, tieColor: pick(Object.values(CLOTH)) });
}
export function shuffleUniform(s) {
  const dark = [CLOTH.Navy, CLOTH.Black, CLOTH.Charcoal, CLOTH['Bottle green'], CLOTH.Burgundy, CLOTH.Brown, CLOTH.Grey, CLOTH.Camel], pop = [CLOTH.Red, CLOTH['Sky blue'], CLOTH.Mustard, CLOTH.Pink, CLOTH.Burgundy, CLOTH.Teal, CLOTH.Lilac];
  const u = s.uniform, top = pick(['blazer', 'blazer', 'sailor', 'sailor', 'gakuran', 'cardigan', 'sweater', 'vest']), main = pick(dark), c = pick(pop), skirt = u.bottom.startsWith('skirt');
  s.partner = 0;
  Object.assign(u, { top, main, open: false, shirt: CLOTH.White, accent: top === 'sailor' ? CLOTH.White : CLOTH.Mustard, neck: top === 'sailor' ? pick(['scarf', 'ribbon']) : top === 'gakuran' ? 'none' : pick(['necktie', 'ribbon', 'bow']), neckColor: c, neckStripe: Math.random() < .4, neckColor2: CLOTH.White,
    bottomColor: top === 'sailor' || top === 'gakuran' ? main : pick(dark), pattern: top === 'sailor' || top === 'gakuran' || !skirt ? 'plain' : pick(['check', 'check', 'plain', 'lines']), patternColor: c, socksColor: pick([main, CLOTH.White, CLOTH.Black]), shoesColor: pick([CLOTH.Brown, CLOTH.Black]) });
}

// ---- Lessons
export function subjects(s) {
  const L = s.lessons, art = ARTS.filter(a => a[0] === L.art);
  return [...CORE, ...SCIENCES.filter(x => L.sciences.includes(x[0])), ...art, ...EXTRAS.filter(x => L.extras.includes(x[0]))];
}
export function timetable(s) {
  const grid = Array.from({ length: 5 }, () => []), subs = subjects(s), extra = new Set(EXTRAS.map(e => e[0]));
  grid[3][2] = grid[3][3] = 'katei'; grid[4][5] = 'hr'; // cooking needs two periods together; Friday's last lesson is the long homeroom
  const lift = { eigo: 1, kokugo: 2, reki: 3, bunka: 1, shodou: 4, taiiku: 2, chiri: 0, suugaku: 0 };
  for (const x of [...subs].sort((a, b) => b[3] - a[3])) {
    if (['katei', 'hr'].includes(x[0]) || extra.has(x[0])) continue;
    for (let n = 0; n < x[3]; n++) {
      const count = d => { let c = 0; for (let p = 0; p < 6; p++) if (grid[d][p]) c++; return c; };
      const days = [0, 1, 2, 3, 4].filter(d => count(d) < 6).sort((a, b) => (grid[a].includes(x[0]) - grid[b].includes(x[0])) || count(a) - count(b) || ((a - (lift[x[0]] || 0) + 5) % 5) - ((b - (lift[x[0]] || 0) + 5) % 5));
      if (!days.length) break; let p = 0; while (grid[days[0]][p]) p++; grid[days[0]][p] = x[0];
    }
  }
  // Turn each day so the same subject isn't always first.
  grid.forEach((day, d) => { const free = [0, 1, 2, 3, 4, 5].filter(p => day[p] && !['katei', 'hr'].includes(day[p])), ids = free.map(p => day[p]); free.forEach((p, i) => day[p] = ids[(i + d * 2) % ids.length]); });
  const days = seventh(s); for (const id in days) grid[days[id]][6] = id;
  return grid;
}
/** Which day each optional subject has its 7th period: the player's choice, or the first free day. One a day. */
export function seventh(s) {
  const out = {}, want = s.lessons.extraDays, taken = new Set();
  for (const id of s.lessons.extras) if (want[id] >= 0 && !taken.has(want[id])) { out[id] = want[id]; taken.add(want[id]); }
  for (const id of s.lessons.extras) if (!(id in out)) { const d = [0, 1, 2, 3, 4].find(d => !taken.has(d)); if (d !== undefined) { out[id] = d; taken.add(d); } }
  return out;
}
/** Moves one 7th period to another day, swapping if that day is taken. */
export function moveSeventh(s, id, day) { const now = seventh(s), was = now[id], other = Object.keys(now).find(x => now[x] === day); s.lessons.extraDays = { ...now, [id]: day, ...(other && other !== id ? { [other]: was } : {}) }; }
/** The days a club meets, by its English name, 0 for Monday. The real days are in js/clubs.js. */
export { clubDays };
export const students = s => { const [, , classes] = SIZE.find(z => z[0] === s.school.size); return { classes, year: classes * 40, all: classes * 120 }; };
/** Short, normal or long lessons, as a factor. */
export const lengthOf = () => LENGTHS.find(l => l[0] === S.lessons.length)?.[2] || 1;
/** About how many minutes a lesson takes. Cooking, homeroom and cleaning are the same whatever the length. */
export const minutes = id => Math.max(1, Math.round(MINUTES[id] * (['nihongo', 'kokugo', 'bunka', 'reki', 'shodou'].includes(id) ? lengthOf() : 1)));
export const plays = (s, id, d, p) => s.lessons.cells[id + d + p] ?? !!s.lessons.play[id];

/** Where the player lives: its names, lines and routes, from areas.js. */
export const area = () => homeOf(S);
/** A line of the story's own English, with the player's part of town in it. */
export const placed = t => inPlace(S, t);
export const way = s => WAYS.find(w => w.id === s.commute.way);
export function commuteText(s) {
  const c = s.commute, st = STATIONS[c.stops], w = way(s), leg = { walk: 'walk', cycle: 'cycle', bus: 'bus ride' }[c.leg];
  if (w.bus) return { total: 6 + w.bus + c.endMin, steps: [['walk', '3 min walk to the bus stop'], ['bus', w.bus + ' min by bus'], ['walk', c.endMin + ' min walk']] };
  if (w.legs) return { total: c.legMin + 4 + w.legs.reduce((n, l) => n + l.min, 0) + (w.legs.length - 1) * 5 + c.endMin, steps: [[c.leg, c.legMin + ' min ' + leg], ...w.legs.map(l => ['train', `${l.min} min on the ${l.name}`]), ['walk', c.endMin + ' min walk']] };
  return w.id === 'chuo' && c.stops ? { total: c.legMin + 4 + st[2] + c.endMin, steps: [[c.leg, c.legMin + ' min ' + leg], ['train', st[2] + ' min train'], ['walk', c.endMin + ' min walk']] } : { total: c.legMin, steps: [[c.leg, c.legMin + ' min ' + leg]] };
}
export const level = s => LEVELS.find(l => l[0] === s.jp.level);

// ---- Names in katakana. A rough guess that the player can correct.
const K = { a: 'アイウエオ', k: 'カキクケコ', g: 'ガギグゲゴ', s: 'サシスセソ', z: 'ザジズゼゾ', t: 'タティトゥテト', d: 'ダディドゥデド', n: 'ナニヌネノ', h: 'ハヒフヘホ', b: 'バビブベボ', p: 'パピプペポ', m: 'マミムメモ', r: 'ラリルレロ', y: 'ヤイユイェヨ', w: 'ワウィウウェウォ', f: 'ファフィフフェフォ', v: 'ヴァヴィヴヴェヴォ', j: 'ジャジジュジェジョ', sh: 'シャシシュシェショ', ch: 'チャチチュチェチョ' };
const SPLIT = { t: ['タ', 'ティ', 'トゥ', 'テ', 'ト'], d: ['ダ', 'ディ', 'ドゥ', 'デ', 'ド'], y: ['ヤ', 'イ', 'ユ', 'イェ', 'ヨ'], w: ['ワ', 'ウィ', 'ウ', 'ウェ', 'ウォ'], f: ['ファ', 'フィ', 'フ', 'フェ', 'フォ'], v: ['ヴァ', 'ヴィ', 'ヴ', 'ヴェ', 'ヴォ'], j: ['ジャ', 'ジ', 'ジュ', 'ジェ', 'ジョ'], sh: ['シャ', 'シ', 'シュ', 'シェ', 'ショ'], ch: ['チャ', 'チ', 'チュ', 'チェ', 'チョ'] };
const END = { t: 'ト', d: 'ド', j: 'ジ', ch: 'チ', sh: 'シュ', m: 'ム', y: 'イ', r: 'ル', h: '' };
const COMMON = Object.fromEntries('alex アレックス,alexander アレクサンダー,alice アリス,amy エイミー,andrew アンドリュー,anna アンナ,ben ベン,benjamin ベンジャミン,charlie チャーリー,charlotte シャーロット,chloe クロエ,chris クリス,daniel ダニエル,david デイビッド,ella エラ,emily エミリー,emma エマ,ethan イーサン,eva エヴァ,george ジョージ,grace グレース,hannah ハンナ,harry ハリー,isabella イザベラ,jack ジャック,jacob ジェイコブ,james ジェームズ,jessica ジェシカ,john ジョン,joshua ジョシュア,kate ケイト,katie ケイティ,laura ローラ,leo レオ,liam リアム,lily リリー,lucas ルーカス,lucy ルーシー,luke ルーク,maria マリア,mark マーク,matthew マシュー,max マックス,maya マヤ,megan メーガン,mia ミア,michael マイケル,michelle ミシェル,noah ノア,oliver オリバー,olivia オリビア,oscar オスカー,peter ピーター,rachel レイチェル,ryan ライアン,sam サム,sarah サラ,sophia ソフィア,sophie ソフィー,thomas トーマス,tom トム,william ウィリアム,zoe ゾーイ'.split(',').map(n => n.split(' ')));
export function toKatakana(name) {
  const known = COMMON[name.trim().toLowerCase()]; if (known) return known;
  let s = name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, ''), out = '';
  s = s.replace(/ch(?=[rl])/g, 'k').replace(/ph/g, 'f').replace(/th/g, 's').replace(/ck/g, 'kk').replace(/tch|cch/g, 'tch').replace(/qu/g, 'kw').replace(/q/g, 'k').replace(/x/g, 'kks').replace(/c(?=[eiy])/g, 's').replace(/c(?!h)/g, 'k').replace(/l+/g, 'r').replace(/rr+/g, 'r').replace(/ss(?=$)/g, 's').replace(/ee|ea/g, 'ii').replace(/oo/g, 'uu').replace(/([^aeiou ]|^)y(?![aeiou])/g, '$1i').replace(/[aeiou]?ie$/g, 'ii').replace(/ah$/, 'aa');
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === ' ') { out += '・'; i++; continue; }
    const v = 'aiueo'.indexOf(c);
    if (v >= 0) { out += s[i - 1] === c ? 'ー' : K.a[v]; i++; continue; }
    if (s[i + 1] === c && c !== 'n' && c !== 'm') { out += 'ッ'; i++; continue; }
    if (s.startsWith('tch', i)) { out += 'ッ'; i++; continue; }
    const two = s.slice(i, i + 2), cons = two === 'sh' || two === 'ch' ? two : c, j = i + cons.length, w = 'aiueo'.indexOf(s[j] || '-');
    if (w >= 0) { out += (SPLIT[cons] || [...(K[cons] || 'アイウエオ')])[w]; i = j + 1; }
    else { out += c === 'n' ? 'ン' : cons in END ? (c === 'r' && s[i - 1] === 'a' ? 'ー' : END[cons]) : [...K[cons] || 'ウ'][cons === 'f' || cons === 'v' ? 2 : 2]; if (cons === 'f' || cons === 'v') out = out.slice(0, -1) + SPLIT[cons][2]; i = j; }
  }
  return out;
}

// Every school club: which schools have it, when it meets and what it wears. Data and rules only, so any file can use it.
// The scenes are in content/clubs.txt, the rooms and pitches in js/club-places.js.

/** When a club meets, 1 for Monday to 5 for Friday. Each has its own end to a visit (club_end_*). Wednesday is most clubs' day off, as in Tokyo's guidelines: at least one rest day on a weekday. */
const DAYS = { daily: [1, 2, 4, 5], mwf: [1, 3, 5], tt: [2, 4], mth: [1, 4], wed: [3] };
/* What the club wears, over the school uniform's plain white shirt and dark shoes. No kit: they stay in uniform. */
const strip = (main, bottomColor = '#f4f2ea', o) => ({ top: 'tee', main, shirt: main, bottom: 'shorts', bottomColor, shoes: 'trainers', shoesColor: '#f4f2ea', ...o });
const track = (main, o) => ({ top: 'cardigan', main, shirt: '#f4f2ea', bottom: 'trousers', bottomColor: main, shoes: 'trainers', shoesColor: '#f4f2ea', ...o });
const hakama = (shirt = '#f4f2ea', bottomColor = '#2b3560') => ({ top: 'shirt', main: shirt, shirt, bottom: 'skirt_long', bottomColor });
const gi = { top: 'shirt', main: '#f4f2ea', shirt: '#f4f2ea', bottom: 'trousers', bottomColor: '#f4f2ea' };

/* size: the smallest school that usually has it, 1 small, 2 medium, 3 large, 4 only now and then.
   girls, boys: the same for single-sex schools, where it differs (9: almost never). priv: how much likelier a private school is to have it.
   lead: who shows you round at a mixed school. The club captain is then the other one. */
const club = (id, name, ja, kana, group, when, size, talents, o = {}) => ({ id, name, ja, kana, kind: ['team', 'solo', 'budo'].includes(group) ? 'sport' : 'culture', group, when, days: DAYS[when], size, talents, lead: 'f', ...o });
export const CLUBS = [
  club('football', 'Football', 'サッカー部', 'サッカーぶ', 'team', 'daily', 1, ['football'], { girls: 3, lead: 'm', kit: strip('#3558b0') }),
  club('baseball', 'Baseball', '野球部', 'やきゅうぶ', 'team', 'daily', 1, ['baseball'], { girls: 9, lead: 'm', kit: strip('#f4f2ea', '#f4f2ea', { bottom: 'trousers' }) }),
  club('softball', 'Softball', 'ソフトボール部', 'ソフトボールぶ', 'team', 'daily', 3, ['baseball'], { girls: 2, boys: 9, kit: strip('#d9a632', '#2b3560') }),
  club('basketball', 'Basketball', 'バスケットボール部', 'バスケットボールぶ', 'team', 'daily', 1, ['basketball'], { lead: 'm', kit: strip('#c7343f', '#c7343f') }),
  club('volleyball', 'Volleyball', 'バレーボール部', 'バレーボールぶ', 'team', 'daily', 1, ['volleyball'], { kit: strip('#2f8f8f', '#23232b') }),
  club('rugby', 'Rugby', 'ラグビー部', 'ラグビーぶ', 'team', 'daily', 4, ['football', 'running'], { girls: 9, boys: 2, lead: 'm', kit: strip('#7a2638', '#f4f2ea') }),
  club('handball', 'Handball', 'ハンドボール部', 'ハンドボールぶ', 'team', 'daily', 3, ['basketball', 'volleyball'], { lead: 'm', kit: strip('#5fae69', '#23232b') }),
  club('lacrosse', 'Lacrosse', 'ラクロス部', 'ラクロスぶ', 'team', 'mwf', 4, ['running', 'tennis'], { girls: 3, priv: 1, kit: strip('#a48fd0', '#2b3560') }),
  club('cheer', 'Cheerleading', 'チアリーディング部', 'チアリーディングぶ', 'team', 'mwf', 4, ['dance', 'gymnastics'], { girls: 2, boys: 9, priv: 1, kit: strip('#ee9ab2', '#f4f2ea') }),
  club('tennis', 'Tennis', 'テニス部', 'テニスぶ', 'solo', 'mwf', 1, ['tennis'], { kit: strip('#7fb2dc') }),
  club('softtennis', 'Soft tennis', 'ソフトテニス部', 'ソフトテニスぶ', 'solo', 'mwf', 2, ['tennis'], { lead: 'm', kit: strip('#5fae69') }),
  club('badminton', 'Badminton', 'バドミントン部', 'バドミントンぶ', 'solo', 'mwf', 1, ['badminton'], { lead: 'm', kit: strip('#d9a632', '#23232b') }),
  club('tabletennis', 'Table tennis', '卓球部', 'たっきゅうぶ', 'solo', 'mwf', 1, ['tabletennis'], { lead: 'm', kit: strip('#2b3560', '#2b3560') }),
  club('athletics', 'Athletics', '陸上部', 'りくじょうぶ', 'solo', 'daily', 1, ['running'], { kit: strip('#c7343f', '#23232b') }),
  club('swimming', 'Swimming', '水泳部', 'すいえいぶ', 'solo', 'mwf', 2, ['swimming'], { kit: track('#3558b0') }),
  club('gymnastics', 'Gymnastics', '体操部', 'たいそうぶ', 'solo', 'mwf', 4, ['gymnastics', 'dance'], { priv: 1, kit: track('#7a2638') }),
  club('mountain', 'Mountaineering', '山岳部', 'さんがくぶ', 'solo', 'tt', 3, ['hiking', 'climbing'], { boys: 2, lead: 'm', kit: strip('#d98a2f', '#6b4632', { bottom: 'trousers', shoesColor: '#6b4632' }) }),
  club('dance', 'Dance', 'ダンス部', 'ダンスぶ', 'solo', 'daily', 2, ['dance', 'gymnastics'], { girls: 1, boys: 4, kit: strip('#23232b', '#8d929c', { bottom: 'trousers' }) }),
  club('kendo', 'Kendo', '剣道部', 'けんどうぶ', 'budo', 'mwf', 2, ['martial'], { kit: hakama('#2b3560') }),
  club('archery', 'Japanese archery', '弓道部', 'きゅうどうぶ', 'budo', 'mwf', 3, ['martial'], { priv: 1, lead: 'm', kit: hakama('#f4f2ea', '#23232b') }),
  club('judo', 'Judo', '柔道部', 'じゅうどうぶ', 'budo', 'mwf', 3, ['martial'], { girls: 9, boys: 2, lead: 'm', kit: gi }),
  club('karate', 'Karate', '空手道部', 'からてどうぶ', 'budo', 'tt', 4, ['martial'], { kit: gi }),
  club('fencing', 'Fencing', 'フェンシング部', 'フェンシングぶ', 'budo', 'mwf', 5, ['martial'], { boys: 4, priv: 1, kit: { ...gi, shoes: 'trainers', shoesColor: '#f4f2ea' } }),
  club('brass', 'Brass band', '吹奏楽部', 'すいそうがくぶ', 'music', 'daily', 1, ['instrument']),
  club('lightmusic', 'Light music', '軽音楽部', 'けいおんがくぶ', 'music', 'daily', 1, ['singing', 'instrument', 'karaoke'], { lead: 'm' }),
  club('choir', 'Choir', '合唱部', 'がっしょうぶ', 'music', 'mwf', 2, ['singing', 'karaoke']),
  club('strings', 'String orchestra', '弦楽部', 'げんがくぶ', 'music', 'mwf', 4, ['instrument'], { priv: 1, lead: 'm' }),
  club('koto', 'Koto', '箏曲部', 'そうきょくぶ', 'tradition', 'tt', 4, ['instrument'], { girls: 3, boys: 9, priv: 1 }),
  club('taiko', 'Taiko drumming', '和太鼓部', 'わだいこぶ', 'music', 'tt', 4, ['instrument'], { lead: 'm', kit: { ...strip('#2b3560', '#23232b', { bottom: 'trousers' }) } }),
  club('drama', 'Drama', '演劇部', 'えんげきぶ', 'stage', 'mwf', 2, ['acting', 'impressions', 'speaking']),
  club('tea', 'Tea ceremony', '茶道部', 'さどうぶ', 'tradition', 'mth', 1, ['listening'], { boys: 4, lead: 'm' }),
  club('flower', 'Flower arranging', '華道部', 'かどうぶ', 'tradition', 'tt', 3, ['gardening', 'crafts'], { girls: 1, boys: 9, lead: 'm' }),
  club('calligraphy', 'Calligraphy', '書道部', 'しょどうぶ', 'art', 'mth', 2, ['calligraphy']),
  club('art', 'Art', '美術部', 'びじゅつぶ', 'art', 'mwf', 1, ['drawing', 'crafts']),
  club('photo', 'Photography', '写真部', 'しゃしんぶ', 'art', 'tt', 1, ['photography', 'video'], { lead: 'm' }),
  club('manga', 'Manga', '漫画研究部', 'まんが けんきゅうぶ', 'art', 'mth', 3, ['drawing', 'writing']),
  club('handicrafts', 'Handicrafts', '手芸部', 'しゅげいぶ', 'art', 'wed', 4, ['sewing', 'crafts', 'fashion'], { girls: 2, boys: 9, lead: 'm' }),
  club('film', 'Film-making', '映画研究部', 'えいが けんきゅうぶ', 'stage', 'tt', 4, ['video', 'acting', 'photography'], { lead: 'm' }),
  club('cooking', 'Cooking', '料理部', 'りょうりぶ', 'art', 'wed', 2, ['cooking', 'baking'], { girls: 1, boys: 4, lead: 'm' }),
  club('literature', 'Literature', '文芸部', 'ぶんげいぶ', 'art', 'tt', 2, ['writing']),
  club('newspaper', 'Newspaper', '新聞部', 'しんぶんぶ', 'art', 'mth', 4, ['writing', 'photography'], { boys: 3 }),
  club('broadcasting', 'Broadcasting', '放送部', 'ほうそうぶ', 'stage', 'mwf', 3, ['speaking', 'impressions'], { lead: 'm' }),
  club('karuta', 'Karuta', '百人一首かるた部', 'ひゃくにんいっしゅ かるたぶ', 'mind', 'mwf', 4, ['memory', 'listening'], { girls: 3 }),
  club('shogi', 'Shogi', '将棋部', 'しょうぎぶ', 'mind', 'tt', 3, ['chess', 'puzzles'], { girls: 4, boys: 1 }),
  club('go', 'Go', '囲碁部', 'いごぶ', 'mind', 'mth', 4, ['chess', 'puzzles'], { lead: 'm' }),
  club('quiz', 'Quiz', 'クイズ研究部', 'クイズ けんきゅうぶ', 'mind', 'tt', 4, ['quizzes', 'memory'], { boys: 2 }),
  club('ess', 'English', '英語部 (ESS)', 'えいごぶ', 'mind', 'mth', 3, ['languages', 'speaking'], { girls: 2 }),
  club('science', 'Science', '科学部', 'かがくぶ', 'science', 'tt', 1, ['science'], { lead: 'm' }),
  club('astronomy', 'Astronomy', '天文部', 'てんもんぶ', 'science', 'mth', 4, ['science', 'photography'], { priv: 1 }),
  club('biology', 'Biology', '生物部', 'せいぶつぶ', 'science', 'mwf', 4, ['science', 'animals'], { priv: 1, lead: 'm' }),
  club('computers', 'Computing', 'コンピュータ部', 'コンピュータぶ', 'science', 'mth', 2, ['coding', 'gaming'], { girls: 4, boys: 1 }),
  club('railway', 'Railway', '鉄道研究部', 'てつどう けんきゅうぶ', 'science', 'wed', 4, ['memory', 'directions'], { girls: 9, boys: 2 }),
  club('gardening', 'Gardening', '園芸部', 'えんげいぶ', 'science', 'mth', 3, ['gardening'], { lead: 'm' })];
/** People who go straight home are jokingly said to belong to this one. */
export const NONE = { id: 'none', name: '', ja: '帰宅部', kana: 'きたくぶ', kind: 'none', group: 'none', when: '', days: [], size: 9, talents: [], lead: 'f' };

/** A number that's always the same for the same text, for choices that should look random but never change. */
export const seed = text => { let n = 7; for (const c of text) n = (n * 31 + c.codePointAt(0)) % 99991; return n; };
export const byId = id => CLUBS.find(c => c.id === id);
/** Saves keep a club's English name. */
export const named = name => CLUBS.find(c => c.name === name);
/** The player's club. If they haven't joined one it's NONE, which never meets. */
export const clubOf = s => named(s.story.club) || NONE;

/** Whether a school like this one usually has the club. Two schools of the same kind still differ a little, by name. */
export function usual(s, c) {
  const { mix, type, size, name } = s.school, big = { small: 1, medium: 2, large: 3 }[size] || 2, from = (c[mix] ?? c.size) - (type === 'public' ? 0 : c.priv || 0);
  return from <= big || (from === big + 1 && seed(name + c.id) % 4 === 0);
}
/** Whether the school is a powerhouse (強豪校) in this sport: s.school.strong holds the ids, chosen on the School page. */
export const isStrong = (s, c = clubOf(s)) => (s.school.strong || []).includes(c?.id);
/** The clubs at the player's school. Any other can be added, and then it's here too: s.school.clubs holds the ids. */
export const clubsAt = s => CLUBS.filter(c => (s.school.clubs || []).includes(c.id) || isStrong(s, c) || c.name === s.story.club || usual(s, c));
/** Adds a club to the school, or takes an added one away again. */
export function toggleClub(s, id) { const L = s.school.clubs ||= [], at = L.indexOf(id); if (at < 0) L.push(id); else L.splice(at, 1); }

/** Whether a club meets on a weekday: 0 is Sunday, 1 Monday, as in the story's days. */
export const meetsOn = (c, weekday) => !!c && c.days.includes(weekday);
/** A club's days for the timetable, by name, where 0 is Monday. */
export const clubDays = name => (named(name)?.days || []).map(d => d - 1);
/** The player's club, if it meets on this timetable day (0 is Monday). A 7th period then only means arriving a little late. */
export const clashes = (s, day) => meetsOn(clubOf(s), day + 1) ? clubOf(s) : null;

/* ---- managers (マネージャー), who look after a sports team. The player can be one, girl or boy; every other manager is a girl. ---- */
/** Whether the player is their club's manager. Everybody else in a club plays. */
export const isManager = s => s.story.flags.year?.role === 'manager' && clubOf(s).kind === 'sport';
/** This save's own number, drawn once, so that what's left to chance stays the same. */
const dice = s => s.school.dice ||= Math.ceil(Math.random() * 1e6);
/** How many managers a sports club has besides the player: with them it's 2 to 6. The number is the player's choice (school.managers) or left to chance for each club (0). At a boys' school the younger players take turns instead. */
export const managers = (s, c) => c.kind !== 'sport' || s.school.mix === 'boys' ? 0 : (s.school.managers || 2 + seed(c.id + dice(s)) % 5) - 1;

/* ---- the people in a club: senpai (second year), captain (third year), club1 to club4, who only practise, up to five managers, of whom mgr speaks, and the coach (always a man, as he has one voice) ---- */
export const CREW = ['senpai', 'captain', 'club1', 'club2', 'club3', 'club4', 'mgr', 'mgr2', 'coach', 'mgr3', 'mgr4', 'mgr5', 'kohai'];
/** The ones who stand at the side at a sports club: the coach, and as many managers as there are. A player who's manager at a boys' school has one other boy on duty. */
export const sideline = s => { const c = clubHere(s), n = managers(s, c); return c.kind !== 'sport' ? [] : ['coach', ...['mgr', 'mgr2', 'mgr3', 'mgr4', 'mgr5'].slice(0, n || +isManager(s))]; };
/** The club the player is with at the moment: the one they're visiting, or their own. */
export const clubHere = s => byId(s.story.flags.visiting) || clubOf(s);
/** 'f' or 'm' for someone in the club. */
export function crewSex(s, who) {
  if (who === 'coach') return 'm'; if (who.startsWith('mgr')) return s.school.mix === 'boys' ? 'm' : 'f';
  if (s.school.mix !== 'coed') return s.school.mix === 'girls' ? 'f' : 'm';
  if (clubHere(s).id === 'baseball') return 'm';   // only boys may play in the real high-school tournaments
  // kohai: the first-year who joins in the player's second year. Without a club they're met in the library.
  const c = clubHere(s), other = c.lead === 'f' ? 'm' : 'f'; return who === 'senpai' ? c.lead : who === 'captain' || who === 'kohai' ? other : (seed(c.id) + CREW.indexOf(who)) % 2 ? 'f' : 'm';
}

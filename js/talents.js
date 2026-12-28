// What the player is good and bad at: the list, the pop-up that sets it, and good() and bad() for scenes to ask.
import * as M from './state.js';
// [id, English, Japanese, kana, group]. The spoken lines in content/week2.txt (d8_good, d8_bad) keep this order.
export const TALENTS = [
  ['running', 'running', '走ること', 'はしる こと', 'sport'],
  ['swimming', 'swimming', '水泳', 'すいえい', 'sport'],
  ['football', 'football', 'サッカー', 'サッカー', 'sport'],
  ['basketball', 'basketball', 'バスケットボール', 'バスケットボール', 'sport'],
  ['baseball', 'baseball', '野球', 'やきゅう', 'sport'],
  ['tennis', 'tennis', 'テニス', 'テニス', 'sport'],
  ['volleyball', 'volleyball', 'バレーボール', 'バレーボール', 'sport'],
  ['badminton', 'badminton', 'バドミントン', 'バドミントン', 'sport'],
  ['tabletennis', 'table tennis', '卓球', 'たっきゅう', 'sport'],
  ['martial', 'martial arts', '武道', 'ぶどう', 'sport'],
  ['gymnastics', 'gymnastics', '体操', 'たいそう', 'sport'],
  ['dance', 'dancing', 'ダンス', 'ダンス', 'sport'],
  ['climbing', 'climbing', 'ボルダリング', 'ボルダリング', 'sport'],
  ['skating', 'skating', 'スケート', 'スケート', 'sport'],
  ['cycling', 'cycling', '自転車', 'じてんしゃ', 'sport'],
  ['hiking', 'hiking', '山登り', 'やまのぼり', 'sport'],
  ['singing', 'singing', '歌', 'うた', 'arts'],
  ['instrument', 'playing an instrument', '楽器', 'がっき', 'arts'],
  ['drawing', 'drawing', '絵', 'え', 'arts'],
  ['photography', 'photography', '写真', 'しゃしん', 'arts'],
  ['writing', 'writing', '作文', 'さくぶん', 'arts'],
  ['calligraphy', 'calligraphy', '書道', 'しょどう', 'arts'],
  ['acting', 'acting', '演技', 'えんぎ', 'arts'],
  ['crafts', 'making things', '工作', 'こうさく', 'arts'],
  ['sewing', 'sewing', '裁縫', 'さいほう', 'arts'],
  ['video', 'making videos', '動画作り', 'どうが づくり', 'arts'],
  ['fashion', 'fashion', 'ファッション', 'ファッション', 'arts'],
  ['maths', 'maths', '数学', 'すうがく', 'brainy'],
  ['science', 'science', '理科', 'りか', 'brainy'],
  ['history', 'history', '歴史', 'れきし', 'brainy'],
  ['languages', 'languages', '外国語', 'がいこくご', 'brainy'],
  ['coding', 'coding', 'プログラミング', 'プログラミング', 'brainy'],
  ['chess', 'chess and shogi', 'チェスや将棋', 'チェス や しょうぎ', 'brainy'],
  ['puzzles', 'puzzles', 'パズル', 'パズル', 'brainy'],
  ['quizzes', 'quizzes', 'クイズ', 'クイズ', 'brainy'],
  ['memory', 'memorising things', '暗記', 'あんき', 'brainy'],
  ['speaking', 'speaking in front of people', '人前で話すこと', 'ひとまえ で はなす こと', 'brainy'],
  ['reading', 'reading', '読書', 'どくしょ', 'brainy'],
  ['cooking', 'cooking', '料理', 'りょうり', 'practical'],
  ['baking', 'baking', 'お菓子作り', 'おかし づくり', 'practical'],
  ['gardening', 'gardening', '園芸', 'えんげい', 'practical'],
  ['fixing', 'fixing things', '修理', 'しゅうり', 'practical'],
  ['tidying', 'tidying up', '片づけ', 'かたづけ', 'practical'],
  ['animals', 'looking after animals', '動物の世話', 'どうぶつ の せわ', 'practical'],
  ['children', 'looking after children', '子どもの世話', 'こども の せわ', 'practical'],
  ['mornings', 'getting up early', '早起き', 'はやおき', 'practical'],
  ['directions', 'remembering the way', '道を覚えること', 'みち を おぼえる こと', 'practical'],
  ['saving', 'saving money', '節約', 'せつやく', 'practical'],
  ['planning', 'making plans', '計画を立てること', 'けいかく を たてる こと', 'practical'],
  ['gaming', 'video games', 'ゲーム', 'ゲーム', 'fun'],
  ['crane', 'crane games', 'クレーンゲーム', 'クレーンゲーム', 'fun'],
  ['karaoke', 'karaoke', 'カラオケ', 'カラオケ', 'fun'],
  ['jokes', 'telling jokes', '冗談を言うこと', 'じょうだん を いう こと', 'fun'],
  ['impressions', 'impressions', 'ものまね', 'ものまね', 'fun'],
  ['magic', 'magic tricks', '手品', 'てじな', 'fun'],
  ['eating', 'eating a lot', 'たくさん食べること', 'たくさん たべる こと', 'fun'],
  ['sleeping', 'sleeping anywhere', 'どこでも寝ること', 'どこでも ねる こと', 'fun'],
  ['friends', 'making friends', '友達を作ること', 'ともだち を つくる こと', 'fun'],
  ['listening', 'listening to people', '人の話を聞くこと', 'ひと の はなし を きく こと', 'fun'],
  ['laughing', 'making people laugh', '人を笑わせること', 'ひと を わらわせる こと', 'fun']
];
/** Is the player good, or bad, at any of these? */
const has = (kind, ids) => ids.some(id => (M.S.talents?.[kind] || []).includes(id));
export const good = (...ids) => has('good', ids), bad = (...ids) => has('bad', ids);
export const talent = id => TALENTS.find(t => t[0] === id);
const GROUPS = { sport: 'Sport', arts: 'Art and music', brainy: 'Brainy things', practical: 'Everyday skills', fun: 'Just for fun' }, MOST = { good: 5, bad: 2 };

/** The pop-up. Pick up to five things you're good at, then up to two you're not, then check the summary. Saved in S.talents. */
export async function chooseTalents(kit) {
  const { h, card } = kit, T = M.S.talents ||= { good: [], bad: [] }, ja = t => M.S.jp.script === 'kanji' ? t[2] : t[3];
  const names = kind => T[kind].map(id => talent(id)[1]).join(', ') || 'nothing yet';
  const pick = (kind, title, note, buttons) => {
    const other = kind === 'good' ? 'bad' : 'good', count = h('p', { className: 'note', role: 'status' });
    const tell = full => { count.textContent = `${full ? 'That’s the most you can have. Take one off first. ' : ''}${T[kind].length} of ${MOST[kind]} chosen: ${names(kind)}.`; }; tell();
    const chip = t => h('button', { id: `t-${t[0]}`, aria: { pressed: T[kind].includes(t[0]) }, onclick: e => {
      const l = T[kind], on = l.includes(t[0]), full = !on && l.length >= MOST[kind];
      if (on) l.splice(l.indexOf(t[0]), 1); else if (!full) l.push(t[0]);
      e.currentTarget.setAttribute('aria-pressed', l.includes(t[0])); M.save(); tell(full);
    } }, t[1], ' ', h('small', { lang: 'ja' }, ja(t)));
    return card([h('h2', {}, title), h('p', {}, note), count, Object.entries(GROUPS).map(([g, name]) => [h('h3', {}, name), h('div', { className: 'row' }, TALENTS.filter(t => t[4] === g && !T[other].includes(t[0])).map(chip))])], buttons);
  };
  const askGood = () => pick('good', 'What are you good at?', 'Pick up to five, in any mix. People will remember, but it never decides which club you can join.', [['Next', 1, true]]);
  const askBad = () => pick('bad', 'Anything you’re not so good at?', 'Pick up to two if you like, or none at all. It only leads to kind words and a few jokes.', [['Next', 1, true]]);
  let next = 'both';
  while (next) {
    if (next !== 'bad') await askGood(); if (next !== 'good') await askBad();
    next = await card([h('h2', {}, 'So, that’s you'), h('p', {}, h('b', {}, 'Good at: '), names('good')), h('p', {}, h('b', {}, 'Not so good at: '), names('bad')), h('p', { className: 'note' }, 'You can change this at any time from the notebook.')], [['Change what I’m good at', 'good'], ['Change what I’m not', 'bad'], ['That’s me', '', true]]);
  }
}

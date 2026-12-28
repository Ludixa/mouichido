// Every choice in the creator, and the facts behind it. No code here.
import { MORE_WAYS } from './areas.js';
export const CLOTH = { Navy: '#2b3560', Black: '#23232b', Charcoal: '#4a4d57', Grey: '#8d929c', White: '#f4f2ea', Cream: '#ecdcb4', Camel: '#b98d5a', Brown: '#6b4632', 'Bottle green': '#2f5a49', Teal: '#2f8f8f', 'Sky blue': '#7fb2dc', 'Royal blue': '#3558b0', Lilac: '#a48fd0', Burgundy: '#7a2638', Red: '#c7343f', Pink: '#ee9ab2', Mustard: '#d9a632' };
export const TOPS = [['blazer', 'Blazer', 'The most common today'], ['sailor', 'Sailor', 'Sērāfuku, a classic'], ['gakuran', 'Gakuran', 'Stand-up collar, brass buttons'], ['cardigan', 'Cardigan', 'Relaxed, over a shirt'], ['sweater', 'Jumper', 'V-neck knit'], ['vest', 'Knit vest', 'Works in both seasons'], ['shirt', 'Just a shirt', 'Simple and light']];
export const NECKS = [['necktie', 'Tie'], ['bow', 'Bow tie'], ['ribbon', 'Ribbon'], ['scarf', 'Scarf'], ['none', 'Nothing']];
export const BOTTOMS = [['skirt_short', 'Above the knee'], ['skirt_knee', 'Knee-length skirt'], ['skirt_long', 'Long skirt'], ['trousers', 'Trousers'], ['shorts', 'Shorts']];
export const PATTERNS = [['plain', 'Plain'], ['check', 'Check'], ['lines', 'Pinstripe'], ['bands', 'Bands']];

export const SCHOOL_NAMES = [['Musashi Hinata High School', '武蔵ひなた高等学校'], ['Sakuranami High School', '桜波高等学校'], ['Hoshizora Academy', '星空学園高等学校'], ['Kazamidori High School', '風見鶏高等学校'], ['Akanezaka High School', '茜坂高等学校']];
// Uniform sets each kind of school starts with. "both" is shared; girl and boy add their own parts.
const N = '#2b3560', B = '#23232b', W = '#f4f2ea', G = '#8d929c', C4 = '#4a4d57', RED = '#c7343f', GOLD = '#d9a632', BR = '#6b4632', CAMEL = '#b98d5a', BURG = '#7a2638';
const both = { shirt: W, accent: GOLD, neckStripe: false, neckColor2: W, pattern: 'plain', patternColor: RED, shoes: 'loafers', shoesColor: BR, inShoes: 'loafers', inColor: W, open: false, tights: false }, girl = { bottom: 'skirt_knee', socks: 'socks_high', socksColor: N }, boy = { bottom: 'trousers', socks: 'socks_ankle', socksColor: B };
const summer = { over: 'none', on: true, neck: true, shirt: W, main: '', bottomColor: '' };
const suit = (main, bottomColor, neckColor, g = {}, b = {}, sum = {}) => ({ girl: { ...both, ...girl, top: 'blazer', main, bottomColor, neck: 'ribbon', neckColor, ...g, sum: { ...summer, ...sum } }, boy: { ...both, ...boy, top: 'blazer', main, bottomColor, neck: 'necktie', neckColor, neckStripe: true, ...b, sum: { ...summer, neck: false, ...sum } } });
const classic = (main, neckColor, skirt, sum = {}) => ({ girl: { ...both, ...girl, top: 'sailor', main, accent: W, bottomColor: main, bottom: skirt, neck: 'scarf', neckColor, sum: { ...summer, ...sum } }, boy: { ...both, ...boy, top: 'gakuran', main, bottomColor: main, neck: 'none', neckColor, sum: { ...summer, neck: false } } });
export const SETS = {
  public: [['pub1', 'Navy blazer', 'Grey bottoms, striped tie', suit(N, C4, BURG, { neck: 'necktie', neckStripe: true })], ['pub2', 'Sailor and gakuran', 'The classic pair', classic(B, RED, 'skirt_knee')], ['pub3', 'Grey blazer', 'Plain navy bottoms', suit(G, N, N, { neck: 'ribbon' })]],
  private: [['pri1', 'Navy blazer, check skirt', 'Gold buttons and a badge', suit(N, C4, RED, { pattern: 'check' }, {}, { over: 'vest' })], ['pri2', 'Camel blazer', 'Brown check, burgundy tie', suit(CAMEL, BR, BURG, { pattern: 'check', patternColor: CAMEL, socksColor: BR })], ['pri3', 'Traditional navy', 'Long sailor dress and navy gakuran', classic(N, W, 'skirt_long')]] };
// Rules: id, what it covers, allowed at a public school?, at a private school?, on relaxed? These follow common Japanese school rules; every school differs.
export const RULES = [['dye', 'Dyed hair', false, false, false], ['studs', 'Earrings', false, false, true], ['band', 'Headbands', false, false, true], ['skirt', 'Skirts above the knee', true, false, true], ['open', 'Blazer worn open', true, false, true], ['shoes', 'Trainers instead of loafers', true, false, true], ['phone', 'Phones during the school day', false, false, true], ['job', 'Part-time jobs', true, false, true]];
export const ENDINGS = [['later', 'Decide when I get there', 'The game asks you in March, at the end of the year'], ['end', 'Fly home', 'Say goodbye at the airport, and the game ends'], ['on', 'Stay for good', 'Stay with your host family and join the school for good, until graduation']];
// Everyday clothes: name, then the pieces. Uses the same parts as uniforms.
const wear = (top, main, shirt, bottom, bottomColor, o = {}) => ({ top, main, shirt, accent: main, neck: 'none', neckColor: main, neckStripe: false, neckColor2: W, bottom, bottomColor, pattern: 'plain', patternColor: W, socks: 'socks_ankle', socksColor: W, shoes: 'trainers', shoesColor: W, open: false, tights: false, ...o });
export const OUTFITS = {
  home: [['Jumper and trousers', wear('sweater', '#7fb2dc', W, 'trousers', C4)], ['T-shirt and shorts', wear('tee', W, '#ecdcb4', 'shorts', N)], ['Cardigan and long skirt', wear('cardigan', '#a48fd0', W, 'skirt_long', G)]],
  sleep: [['Pyjamas', wear('shirt', W, '#7fb2dc', 'trousers', '#7fb2dc', { pattern: 'lines' })], ['Summer pyjamas', wear('tee', W, '#ee9ab2', 'trousers', '#ee9ab2')], ['T-shirt and joggers', wear('tee', W, G, 'trousers', C4)]],
  out: [['Cardigan and skirt', wear('cardigan', '#d9a632', W, 'skirt_knee', '#6b4632', { shoes: 'loafers', shoesColor: BR })], ['Jumper and jeans', wear('sweater', '#c7343f', W, 'trousers', '#3558b0')], ['Shirt and trousers', wear('shirt', W, '#7fb2dc', 'trousers', B, { shoes: 'loafers', shoesColor: B })], ['T-shirt and shorts', wear('tee', W, '#2f8f8f', 'shorts', '#b98d5a')]] };
export const COURSES = [['general', 'General', '普通科', 'What most students take'], ['international', 'International', '国際科', 'Extra languages and exchanges'], ['integrated', 'Integrated', '総合学科', 'Build more of your own timetable'], ['arts', 'Arts', '芸術科', 'Music, art or performance']];
export const WAITING = 'In Japan, a student who changes schools waits six months before playing in official matches, or a year in baseball. Exchange students play friendlies only. Skip the wait, and any club member can play. Friendlies and practice are always open.';
export const PATHS = [
  ['one', 'One-year exchange', 'You live with a host family for your first year, then choose: fly home, or stay with them and join the school for good.', true],
  ['stay', 'Exchange, then you stay', 'After the exchange year you join the school officially and stay with your host family until graduation.', true],
  ['reunite', 'Exchange, then your family comes', 'A year with a host family. Then your own family moves over and you live with them for the last two years.', false],
  ['family', 'Your family moves to Japan', 'You all move together, and you stay for all three years of high school.', false]];
export const REASONS = [['dream', 'You always wanted to go'], ['parents', 'Your parents’ idea'], ['work', 'A parent’s new job'], ['fresh', 'A fresh start'], ['roots', 'Family roots in Japan']];
// JR Chuo-Sobu line, heading east from Kichijoji. Minutes are rounded, about two to three per stop.
export const STATIONS = [['Kichijoji', '吉祥寺', 0], ['Nishi-Ogikubo', '西荻窪', 2], ['Ogikubo', '荻窪', 5], ['Asagaya', '阿佐ケ谷', 7], ['Koenji', '高円寺', 9], ['Nakano', '中野', 12]];
/** Every way to school. 'chuo' is the line above, with 0 to 5 stops. legs: each train, with the stations it calls at after you get on (their announcements are in content/lines.txt).
 *  Minutes are rounded and leave out waiting. Stopping patterns checked 2026-12-25 where noted in content/lines.txt; the others are from general knowledge. */
const INO = { line: 'ino', name: 'Inokashira Line', ja: '井の頭線' }, exp = { ...INO, train: 'Express', trainJa: '急行' }, loc = { ...INO, train: 'Local', trainJa: '各駅停車' };
export const WAYS = [...MORE_WAYS,
  { id: 'chuo', name: 'JR Chuo-Sobu line', ja: '中央・総武線', changes: 0 },
  { id: 'kugayama', name: 'Kugayama', ja: '久我山', changes: 0, legs: [{ ...loc, min: 5, stops: ['井の頭公園', '三鷹台', '久我山'] }] },
  { id: 'hamadayama', name: 'Hamadayama', ja: '浜田山', changes: 0, legs: [{ ...loc, min: 10, stops: ['井の頭公園', '三鷹台', '久我山', '富士見ヶ丘', '高井戸', '浜田山'] }] },
  { id: 'sakurajosui', name: 'Sakurajosui', ja: '桜上水', changes: 1, legs: [{ ...exp, min: 10, stops: ['久我山', '永福町', '明大前'], change: 'keio' }, { line: 'keio', name: 'Keio Line', ja: '京王線', train: 'Local', trainJa: '各駅停車', min: 3, stops: ['下高井戸', '桜上水'] }] },
  { id: 'kyodo', name: 'Kyodo', ja: '経堂', changes: 1, legs: [{ ...exp, min: 13, stops: ['久我山', '永福町', '明大前', '下北沢'], change: 'odakyu' }, { line: 'odakyu', name: 'Odakyu Line', ja: '小田急線', train: 'Local', trainJa: '各駅停車', min: 8, stops: ['世田谷代田', '梅ヶ丘', '豪徳寺', '経堂'] }] },
  { id: 'takadanobaba', name: 'Takadanobaba', ja: '高田馬場', changes: 1, legs: [{ line: 'chuo', name: 'Chuo-Sobu Line', ja: '中央・総武線', train: 'Local', trainJa: '各駅停車', min: 12, stops: ['西荻窪', '荻窪', '阿佐ケ谷', '高円寺', '中野'], change: 'tozai' }, { line: 'tozai', name: 'Tozai Line', ja: '東西線', train: 'Local', trainJa: '各駅停車', min: 5, stops: ['落合', '高田馬場'] }] },
  { id: 'shinkoenji', name: 'Shin-Koenji', ja: '新高円寺', changes: 1, legs: [{ line: 'chuo', name: 'Chuo-Sobu Line', ja: '中央・総武線', train: 'Local', trainJa: '各駅停車', min: 5, stops: ['西荻窪', '荻窪'], change: 'marunouchi' }, { line: 'marunouchi', name: 'Marunouchi Line', ja: '丸ノ内線', train: 'Local', trainJa: '各駅停車', min: 4, stops: ['南阿佐ケ谷', '新高円寺'] }] },
  { id: 'harajuku', name: 'Harajuku', ja: '原宿', changes: 1, legs: [{ line: 'rapid', name: 'Chuo Line rapid', ja: '中央線快速', train: 'Rapid', trainJa: '快速', min: 17, stops: ['西荻窪', '荻窪', '阿佐ケ谷', '高円寺', '中野', '新宿'], change: 'yamanote' }, { line: 'yamanote', name: 'Yamanote Line', ja: '山手線', train: 'Local', trainJa: '各駅停車', min: 4, stops: ['代々木', '原宿'] }] },
  { id: 'meiji', name: 'Meiji-jingumae', ja: '明治神宮前', changes: 2, legs: [{ ...exp, min: 13, stops: ['久我山', '永福町', '明大前', '下北沢'], change: 'odakyu' }, { line: 'odakyu', name: 'Odakyu Line', ja: '小田急線', train: 'Local', trainJa: '各駅停車', min: 4, stops: ['東北沢', '代々木上原'], change: 'chiyoda' }, { line: 'chiyoda', name: 'Chiyoda Line', ja: '千代田線', train: 'Local', trainJa: '各駅停車', min: 4, stops: ['代々木公園', '明治神宮前'] }] },
  { id: 'inadazutsumi', name: 'Keio-inadazutsumi', ja: '京王稲田堤', changes: 2, legs: [{ ...exp, min: 10, stops: ['久我山', '永福町', '明大前'], change: 'keio' }, { line: 'keio', name: 'Keio Line', ja: '京王線', train: 'Special express', trainJa: '特急', min: 13, stops: ['千歳烏山', '調布'], change: 'sagamihara' }, { line: 'sagamihara', name: 'Sagamihara Line', ja: '相模原線', train: 'Local', trainJa: '各駅停車', min: 5, stops: ['京王多摩川', '京王稲田堤'] }] },
  { id: 'bus', area: '*', name: 'Bus the whole way', ja: 'バス', changes: 0, bus: 20 }];
/** How big the school is: classes in each year, about 40 students in each. Checked against Tokyo figures for 2025 to 2027: a public high school has about 700 students and private ones are much the same. */
export const SIZE = [['small', 'Small', 3, 'Everybody knows everybody'], ['medium', 'Medium', 6, 'The usual size in Tokyo'], ['large', 'Large', 9, 'Busy corridors, and new faces all year']];
/** Lesson length: how many questions or steps, against normal. */
export const LENGTHS = [['short', 'Short', .6], ['normal', 'Normal', 1], ['long', 'Long', 1.8]];
/** Rough minutes for each lesson you can play, at normal length. */
export const MINUTES = { nihongo: 4, kokugo: 4, bunka: 2, reki: 3, katei: 3, shodou: 4, homeroom: 1, cleaning: 1 };
export const LEGS = [['walk', 'Walk', true], ['cycle', 'Cycle', false], ['bus', 'Bus', false]];

// id, English, Japanese, periods a week, short label, playable in the first version
export const CORE = [
  ['kokugo', 'Modern Japanese', '現代の国語', 2, '国語', true], ['bunka', 'Language and culture', '言語文化', 2, '言語', true],
  ['reki', 'History', '歴史総合', 2, '歴史', true], ['chiri', 'Geography', '地理総合', 1, '地理'], ['koukyou', 'Civics', '公共', 1, '公共'],
  ['suugaku', 'Maths', '数学', 4, '数学'], ['eigo', 'English', '英語', 4, '英語'], ['taiiku', 'PE', '体育', 3, '体育'], ['hoken', 'Health', '保健', 1, '保健'],
  ['shodou', 'Calligraphy', '書道', 1, '書道', true], ['katei', 'Home economics and cooking', '家庭', 2, '家庭', true], ['jouhou', 'Computing', '情報', 1, '情報'], ['tankyuu', 'Inquiry project', '総合的な探究の時間', 1, '探究'], ['hr', 'Long homeroom', 'ロングホームルーム', 1, 'LHR']];
export const SCIENCES = [['butsuri', 'Basic physics', '物理基礎', 1, '物理'], ['kagaku', 'Basic chemistry', '化学基礎', 1, '化学'], ['seibutsu', 'Basic biology', '生物基礎', 1, '生物'], ['chigaku', 'Basic earth science', '地学基礎', 1, '地学'], ['ningen', 'Science and human life', '科学と人間生活', 1, '科学']];
export const ARTS = [['ongaku', 'Music', '音楽', 1, '音楽'], ['bijutsu', 'Art', '美術', 1, '美術'], ['kougei', 'Crafts', '工芸', 1, '工芸']];
export const EXTRAS = [['koten', 'Classical literature', '古典探究', 1, '古典'], ['nihonshi', 'Japanese history in depth', '日本史探究', 1, '日本史'], ['sekaishi', 'World history in depth', '世界史探究', 1, '世界史'], ['seikei', 'Politics and economics', '政治・経済', 1, '政経'], ['rinri', 'Ethics', '倫理', 1, '倫理'], ['chuugoku', 'Chinese', '中国語', 1, '中国語'], ['kankoku', 'Korean', '韓国語', 1, '韓国語'], ['hoiku', 'Childcare', '保育', 1, '保育']];

// Short English for the timetable's brackets.
export const BRIEF = { kokugo: 'Japanese', bunka: 'Culture', reki: 'History', chiri: 'Geography', koukyou: 'Civics', suugaku: 'Maths', eigo: 'English', taiiku: 'PE', hoken: 'Health', shodou: 'Calligraphy', katei: 'Cooking', jouhou: 'Computing', tankyuu: 'Project', hr: 'Long homeroom', butsuri: 'Physics', kagaku: 'Chemistry', seibutsu: 'Biology', chigaku: 'Earth sci.', ningen: 'Life sci.', ongaku: 'Music', bijutsu: 'Art', kougei: 'Crafts', koten: 'Classics', nihonshi: 'Jp. history', sekaishi: 'World hist.', seikei: 'Politics', rinri: 'Ethics', chuugoku: 'Chinese', kankoku: 'Korean', hoiku: 'Childcare' };
// Three steps in every level, and step 1 is always the easiest, the way language schools count. The official test has no steps: these are ours, built around what you can follow and say. docs/levels.md explains the split.
// id, name, in a few words, number (what the listening, speaking, reading and kanji settings hold)
export const LEVELS = [['new', 'Brand new', 'Never studied', 0], ['n51', 'N5-1', 'Introduce yourself, buy things, ask where', 1], ['n52', 'N5-2', 'Daily life, invitations and simple requests', 2], ['n53', 'N5-3', 'All of N5: casual chat, and what you’ve done', 3],
  ['n41', 'N4-1', 'Make plans, ask a favour, say why', 4], ['n42', 'N4-2', 'Follow everyday chat, and tell a short story', 5], ['n43', 'N4-3', 'All of N4: ifs, hearsay and polite speech', 6],
  ['n31', 'N3-1', 'Longer talk about things you know', 7], ['n32', 'N3-2', 'Say what you think, and follow why others disagree', 8], ['n33', 'N3-3', 'Most daily situations at natural speed', 9],
  ['n21', 'N2-1', 'Lessons and announcements without help', 10], ['n22', 'N2-2', 'The news, and both sides of an argument', 11], ['n23', 'N2-3', 'Hints, polite distance and formal speech', 12],
  ['n11', 'N1-1', 'Essays, lectures and speeches', 13], ['n12', 'N1-2', 'Fast talk between friends, jokes and all', 14], ['n13', 'N1-3', 'Rare words, old sayings, nearly everything', 15]];
// What each step covers: what you can follow, what you can say, and grammar that belongs there.
export const COVERS = {
  n51: ['Greetings, numbers, prices, days and times, said slowly', 'Introduce yourself, buy something, ask where it is, say what you do and did', '〜です, 〜ます, 〜ました, これ and それ, 〜をください, 〜はどこですか, counting words, い and な adjectives'],
  n52: ['Family, hobbies, places and plans, in short clear sentences', 'Invite someone, say yes or no kindly, ask for help or permission, say what you like and want', '〜ませんか, 〜ましょう, 〜てください, 〜てもいいですか, 〜ている, 〜たい, 〜が好き, 〜にあります, 〜から'],
  n53: ['Casual talk at home and between friends, and what happened in what order', 'Chat in plain forms, talk about an experience, compare two things, explain yourself', '食べる and 食べない, 食べた, 〜たことがある, 〜てから, 〜前に, もう〜た, 〜んです, 〜より, 〜けど'],
  n41: ['Plans, requests and reasons, said clearly', 'Arrange to meet, ask a favour, give a reason, and give advice', '〜てみる, 〜と思う, 〜ので, 〜つもり, 〜ほうがいい, 〜てもらえますか, 〜なければならない, 食べられる as “can eat”'],
  n42: ['Everyday chat between friends and family', 'Tell a short story in order, say what went wrong, thank someone for what they did', '〜たら, 〜ながら, 〜ておく, 〜てしまう, 〜そう, 〜かもしれない, 〜し, 〜のに, あげる and くれる'],
  n43: ['Shop staff, teachers, and news passed on by others', 'Say what would happen if, pass on what you heard, be polite to a stranger', '〜ば, 〜なら, 〜そうだ, 〜らしい, 〜ように, 〜ために, 食べられる as “be eaten”, 食べさせる, お〜になる'],
  n31: ['Longer talk about school, hobbies and people you know', 'Explain how something changed, look back, check what you half remember', '〜ていく, 〜続ける, 〜たばかり, 〜ばよかった, 〜って, 〜っけ, 〜みたい, 〜ほど'],
  n32: ['Why people agree or disagree', 'Give an opinion with reasons, compare, disagree kindly', '〜べき, 〜はず, 〜わけ, 〜にとって, 〜によって, 〜に対して, 〜おかげで, 〜せいで, 〜とは限らない'],
  n33: ['Most daily situations at natural speed', 'React quickly, guess, complain a little, deal with a shop or an office', '〜うちに, 〜たびに, 〜だらけ, 〜っぽい, 〜に違いない, 〜しかない, 〜わけがない, 〜させていただきます'],
  n21: ['Lessons, announcements and instructions without help', 'Explain rules and steps, sum up what you were told', '〜に応じて, 〜に沿って, 〜をもとに, 〜において, 〜次第, 〜に限らず, 〜にかかわらず, 〜おそれがある'],
  n22: ['The news, and both sides of an argument', 'Describe a trend, weigh two sides, back up a point', '〜一方で, 〜つつある, 〜にわたって, 〜ものの, 〜に伴って, 〜とともに, 〜のみならず, 〜にすぎない'],
  n23: ['What people hint at, and formal speech', 'Refuse without saying no, soften a claim, speak formally at work', '〜わけではない, 〜かねない, 〜かねる, 〜ざるを得ない, 〜どころか, 〜ないことには, 〜ものだ'],
  n11: ['Essays, lectures and speeches', 'Give a talk, and build a careful argument', '〜を踏まえて, 〜に即して, 〜をもって, 〜いかんで, 〜に至るまで, 〜ならでは, 〜を皮切りに'],
  n12: ['Fast talk between friends: jokes, sarcasm, half-finished sentences', 'Tease, exaggerate, show strong feelings without sounding like a textbook', '〜ったらない, 〜んばかりに, 〜ものを, 〜までだ, 〜ずじまい, 〜そばから, 〜ようものなら'],
  n13: ['Nearly everything, from old sayings to legal wording', 'Choose the exact word, and quote a proverb at the right moment', '〜べからず, 〜んがため, 〜極まりない, 〜たりとも, 〜を禁じ得ない, 〜といえども, four-character idioms'],
};
/** What host parents do for a living. The last two are the Japanese for a woman and for a man, where they differ. */
export const JOBS = [['home', 'Looks after the home', '主婦', '主夫'], ['part', 'Part-time in a bookshop', 'パート'], ['office', 'Office worker', '会社員'], ['nurse', 'Nurse', '看護師'], ['school', 'Primary school teacher', '小学校の先生'], ['chef', 'Cook', '料理人'], ['shop', 'Florist', '花屋'], ['city', 'City hall', '市役所'], ['engineer', 'Engineer', 'エンジニア'], ['hair', 'Hairdresser', '美容師']];
export const SIZES = [['auto', 'Fits the family'], ['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']];

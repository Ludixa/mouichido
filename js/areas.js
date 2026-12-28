// Where the player lives. Everything that differs from one home area to the next is data here: names, lines, ways to school and routes to the rest of Tokyo.
// The maps are in area-maps.js, the lines people say in content/areas.txt. How to add another area: docs/areas.md.
// Stations, order and stopping patterns were checked 2026-12-25 (sources in docs/areas.md). Minutes are rounded and leave out waiting.

/** code: the ending of scenes written for this area (d3_lost_yo). water, park: the park near home, and what it's beside. outing: what your friends do there in May. stripe: the colour along the train. first: the way to school it starts with. */
export const HOMES = {
  kichijoji: { code: '', title: 'Kichijoji', name: 'Kichijoji', ja: '吉祥寺', kana: 'きちじょうじ', where: 'west Tokyo', text: 'West Tokyo. A lake, a big shopping street and the Chuo line', city: 'Kichijoji', water: 'lake', park: 'Inokashira Park', stripe: '#f3b51f', first: 'chuo' },
  yokohama: { code: 'yo', title: 'Yokohama', name: 'Hakuraku', ja: '白楽', kana: 'はくらく', where: 'Yokohama', text: 'Hakuraku, in the hills behind the harbour. An old covered market, a small pond and the sea a few stops away', city: 'Hakuraku, Yokohama', water: 'pond', park: 'Shirahata Pond Park', outing: ['has brought three fishing rods.', 'You went fishing at the pond with your friends.'], stripe: '#d3344e', first: 'yo_nihonodori' },
  hachioji: { code: 'ha', title: 'Hachioji', name: 'Hachioji', ja: '八王子', kana: 'はちおうじ', where: 'the western edge of Tokyo', text: 'The western edge of Tokyo. A river, mountains at the end of the street and an old silk town', city: 'Hachioji', water: 'river', park: 'the Asakawa river', outing: ['is choosing flat stones.', 'You skipped stones on the river with your friends.'], stripe: '#f28c28', first: 'ha_tachikawa' },
  kagurazaka: { code: 'ka', title: 'Kagurazaka', name: 'Kagurazaka', ja: '神楽坂', kana: 'かぐらざか', where: 'central Tokyo', text: 'The middle of Tokyo. Stone-paved lanes, a temple and the old castle moat, with the underground at the door', city: 'Kagurazaka', water: 'moat', park: 'Sotobori Park', outing: ['is already pointing at the boats.', 'You rowed round the old moat with your friends.'], stripe: '#3fa9d8', first: 'ka_baba' },
};
export const homeOf = s => HOMES[s.home.area] || HOMES.kichijoji;
/** The story's own directions and titles are written for Kichijoji. This puts the player's own places into them. */
export function placed(s, t) {
  const H = homeOf(s); if (!H.code || typeof t !== 'string') return t;
  return t.replace('is already pointing at the boats.', H.outing[0]).replace('You went out on the lake with your friends.', H.outing[1]).replace('The arcade in Nakano', 'The arcade').replace('The north exit, at last.', 'The right exit, at last.')
    .replace(/Inokashira Park/g, H.park).replace(/Kichijoji|Koenji/g, H.name).replace(/\b(at|by|on) the lake\b/g, `$1 the ${H.water}`);
}
/** The scene to play: the one written for where the player lives (_yo, _ha, _ka), or for anywhere but Kichijoji (_aw), or the usual one. */
export const sceneFor = (s, has, name) => { const c = homeOf(s).code; return c && has(`${name}_${c}`) ? `${name}_${c}` : c && has(name + '_aw') ? name + '_aw' : name; };

/** English names of the stations where you change trains. */
export const CHANGES = { 明大前: 'Meidaimae', 下北沢: 'Shimokitazawa', 新宿: 'Shinjuku', 代々木上原: 'Yoyogi-Uehara', 調布: 'Chofu', 横浜: 'Yokohama', 鎌倉: 'Kamakura', 橋本: 'Hashimoto', 高幡不動: 'Takahata-Fudo', 飯田橋: 'Iidabashi', 渋谷: 'Shibuya' };

/* ---- ways to school ---- */
const local = { train: 'Local', trainJa: '各駅停車' };
const TOYOKO = { ...local, line: 'toyoko', name: 'Toyoko Line', ja: '東横線' }, MINATO = { ...TOYOKO, name: 'Toyoko and Minatomirai Lines', ja: '東横線・みなとみらい線' }, NEGISHI = { ...local, line: 'negishi', name: 'Negishi Line', ja: '根岸線' };
const CHUO = { line: 'chuoha', name: 'Chuo Line', ja: '中央線', train: 'Rapid', trainJa: '快速' }, YOKOLINE = { ...local, line: 'yokoline', name: 'Yokohama Line', ja: '横浜線' }, MONO = { ...local, line: 'mono', name: 'Tama Monorail', ja: '多摩モノレール' };
const TOZAI = { ...local, line: 'tozai', name: 'Tozai Line', ja: '東西線' }, YAMANOTE = { ...local, line: 'yamanote', name: 'Yamanote Line', ja: '山手線' };
/** Same shape as WAYS in content.js. near: the school is in the player's own part of town. change: the key of the next line in CHANGE (lines.js) and of the staff's scene, ln_<key>. */
export const MORE_WAYS = [
  { id: 'yo_near', area: 'yokohama', near: true, name: 'In Hakuraku', ja: '白楽', changes: 0 },
  { id: 'yo_kikuna', area: 'yokohama', name: 'Kikuna', ja: '菊名', changes: 0, legs: [{ ...TOYOKO, min: 4, stops: ['妙蓮寺', '菊名'] }] },
  { id: 'yo_nihonodori', area: 'yokohama', name: 'Nihon-odori', ja: '日本大通り', changes: 0, legs: [{ ...MINATO, min: 16, stops: ['東白楽', '反町', '横浜', '新高島', 'みなとみらい', '馬車道', '日本大通り'] }] },
  { id: 'yo_yamate', area: 'yokohama', name: 'Yamate', ja: '山手', changes: 1, legs: [{ ...TOYOKO, min: 6, stops: ['東白楽', '反町', '横浜'], change: 'negishi' }, { ...NEGISHI, min: 9, stops: ['桜木町', '関内', '石川町', '山手'] }] },
  { id: 'yo_kamiooka', area: 'yokohama', name: 'Kami-ooka', ja: '上大岡', changes: 1, legs: [{ ...TOYOKO, min: 6, stops: ['東白楽', '反町', '横浜'], change: 'keikyu' }, { line: 'keikyu', name: 'Keikyu Line', ja: '京急線', train: 'Limited express', trainJa: '快特', min: 8, stops: ['上大岡'] }] },
  { id: 'yo_hase', area: 'yokohama', name: 'Hase, in Kamakura', ja: '長谷', changes: 2, legs: [{ ...TOYOKO, min: 6, stops: ['東白楽', '反町', '横浜'], change: 'yokosuka' }, { ...local, line: 'yokosuka', name: 'Yokosuka Line', ja: '横須賀線', min: 24, stops: ['保土ケ谷', '東戸塚', '戸塚', '大船', '北鎌倉', '鎌倉'], change: 'enoden' }, { ...local, line: 'enoden', name: 'Enoden', ja: '江ノ電', min: 4, stops: ['和田塚', '由比ヶ浜', '長谷'] }] },
  { id: 'ha_near', area: 'hachioji', near: true, name: 'In Hachioji', ja: '八王子', changes: 0 },
  { id: 'ha_nishi', area: 'hachioji', name: 'Nishi-Hachioji', ja: '西八王子', changes: 0, legs: [{ ...CHUO, min: 3, stops: ['西八王子'] }] },
  { id: 'ha_takao', area: 'hachioji', name: 'Takao', ja: '高尾', changes: 0, legs: [{ ...CHUO, min: 7, stops: ['西八王子', '高尾'] }] },
  { id: 'ha_tachikawa', area: 'hachioji', name: 'Tachikawa', ja: '立川', changes: 0, legs: [{ ...CHUO, min: 10, stops: ['豊田', '日野', '立川'] }] },
  { id: 'ha_minamino', area: 'hachioji', name: 'Hachioji-Minamino', ja: '八王子みなみ野', changes: 0, legs: [{ ...YOKOLINE, min: 5, stops: ['片倉', '八王子みなみ野'] }] },
  { id: 'ha_tamagawa', area: 'hachioji', name: 'Tamagawa-Josui', ja: '玉川上水', changes: 1, legs: [{ ...CHUO, min: 10, stops: ['豊田', '日野', '立川'], change: 'mono' }, { ...MONO, min: 9, stops: ['高松', '立飛', '泉体育館', '砂川七番', '玉川上水'] }] },
  { id: 'ha_osawa', area: 'hachioji', name: 'Minami-Osawa', ja: '南大沢', changes: 1, legs: [{ ...YOKOLINE, min: 11, stops: ['片倉', '八王子みなみ野', '相原', '橋本'], change: 'hashimoto' }, { ...local, line: 'sagamihara', name: 'Sagamihara Line', ja: '相模原線', min: 5, stops: ['多摩境', '南大沢'] }] },
  { id: 'ha_seiseki', area: 'hachioji', name: 'Seiseki-Sakuragaoka', ja: '聖蹟桜ヶ丘', changes: 2, legs: [{ ...CHUO, min: 10, stops: ['豊田', '日野', '立川'], change: 'mono' }, { ...MONO, min: 11, stops: ['立川南', '柴崎体育館', '甲州街道', '万願寺', '高幡不動'], change: 'takahata' }, { ...local, line: 'keio', name: 'Keio Line', ja: '京王線', min: 4, stops: ['百草園', '聖蹟桜ヶ丘'] }] },
  { id: 'ka_near', area: 'kagurazaka', near: true, name: 'In Kagurazaka', ja: '神楽坂', changes: 0 },
  { id: 'ka_waseda', area: 'kagurazaka', name: 'Waseda', ja: '早稲田', changes: 0, legs: [{ ...TOZAI, min: 2, stops: ['早稲田'] }] },
  { id: 'ka_baba', area: 'kagurazaka', name: 'Takadanobaba', ja: '高田馬場', changes: 0, legs: [{ ...TOZAI, min: 5, stops: ['早稲田', '高田馬場'] }] },
  { id: 'ka_takebashi', area: 'kagurazaka', name: 'Takebashi', ja: '竹橋', changes: 0, legs: [{ ...TOZAI, min: 6, stops: ['飯田橋', '九段下', '竹橋'] }] },
  { id: 'ka_yotsuya', area: 'kagurazaka', name: 'Yotsuya', ja: '四ツ谷', changes: 1, legs: [{ ...TOZAI, min: 2, stops: ['飯田橋'], change: 'namboku' }, { ...local, line: 'namboku', name: 'Namboku Line', ja: '南北線', min: 3, stops: ['市ケ谷', '四ツ谷'] }] },
  { id: 'ka_gokokuji', area: 'kagurazaka', name: 'Gokokuji', ja: '護国寺', changes: 1, legs: [{ ...TOZAI, min: 2, stops: ['飯田橋'], change: 'yurakucho' }, { ...local, line: 'yurakucho', name: 'Yurakucho Line', ja: '有楽町線', min: 5, stops: ['江戸川橋', '護国寺'] }] },
  { id: 'ka_komaba', area: 'kagurazaka', name: 'Komaba-Todaimae', ja: '駒場東大前', changes: 2, legs: [{ ...TOZAI, min: 5, stops: ['早稲田', '高田馬場'], change: 'baba' }, { ...YAMANOTE, min: 11, stops: ['新大久保', '新宿', '代々木', '原宿', '渋谷'], change: 'inokashira' }, { ...local, line: 'inoback', name: 'Inokashira Line', ja: '井の頭線', min: 3, stops: ['神泉', '駒場東大前'] }] }];
/** Does this way to school start where the player lives? */
export const waysFor = (all, area) => all.filter(w => w.area === '*' || (w.area || 'kichijoji') === area);

/* ---- days out ---- */
const L = { toyoko: ['Toyoko line', 'Shibuya'], chuo: ['Chuo line', 'Shinjuku'], kanda: ['Chuo line', 'Kanda'], baba: ['Tozai line', 'Takadanobaba'], iida: ['Tozai line', 'Iidabashi'], kudan: ['Tozai line', 'Kudanshita'], nihon: ['Tozai line', 'Nihombashi'] };
/** From each area, what differs from the way there from Kichijoji (AREAS in tokyo.js). via: the lines in order. ask: what the station staff say. late, whole: as in AREAS. */
export const TRIPS = {
  kichijoji: {},
  yokohama: {
    shimokita: { via: [L.toyoko, ['Inokashira line', 'Shimokitazawa']], ask: 'tk_via_shibuya_yo', late: 1 }, shibuya: { via: [L.toyoko], ask: 'tk_via_shibuya_yo', late: 1 }, shinjuku: { via: [L.toyoko, ['Yamanote line', 'Shinjuku']], ask: 'tk_via_shibuya_yo', late: 0 },
    harajuku: { via: [L.toyoko, ['Yamanote line', 'Harajuku']], ask: 'tk_via_shibuya_yo', late: 0 }, akihabara: { via: [['Toyoko line', 'Naka-Meguro'], ['Hibiya line', 'Akihabara']], ask: 'tk_via_naka_yo', late: 0 }, meiji: { via: [L.toyoko, ['Yamanote line', 'Harajuku']], ask: 'tk_via_shibuya_yo' },
    asakusa: { via: [L.toyoko, ['Ginza line', 'Asakusa']], ask: 'tk_via_shibuya_yo' }, ueno: { via: [L.toyoko, ['Ginza line', 'Ueno']], ask: 'tk_via_shibuya_yo' }, odaiba: { via: [L.toyoko, ['Saikyo and Rinkai lines', 'Tokyo Teleport']], ask: 'tk_via_shibuya_yo' },
    tokyotower: { via: [['Toyoko line', 'Naka-Meguro'], ['Hibiya line', 'Roppongi'], ['Oedo line', 'Akabanebashi']], ask: 'tk_via_naka_yo' }, skytree: { via: [L.toyoko, ['Hanzomon line', 'Oshiage']] }, stadium: { via: [L.toyoko, ['Ginza line', 'Gaienmae']] },
    matsuri: { via: [L.toyoko, ['Den-en-toshi line', 'Futako-Tamagawa']] }, kamakura: { via: [['Toyoko line', 'Yokohama'], ['Yokosuka line', 'Kamakura'], ['little Enoden', 'Hase']], ask: 'tk_via_umi_yo', whole: false }, nikko: { via: [L.toyoko, ['Ginza line', 'Asakusa'], ['Tobu limited express', 'Tobu-Nikko']] },
    yokohama: { via: [['Toyoko line', 'Motomachi-Chukagai']], ask: 'tk_via_minato_yo', late: 2, whole: false }, yamate: { via: [['Toyoko line', 'Motomachi-Chukagai']], ask: 'tk_via_minato_yo', late: 1, whole: false },
    takaosan: { via: [['Toyoko line', 'Kikuna'], ['Yokohama line', 'Hachioji'], ['Chuo line', 'Takao'], ['Keio Takao line', 'Takaosanguchi']], ask: 'tk_via_kikuna_yo' }, yokocho: { via: [L.toyoko, ['Hanzomon line', 'Kudanshita'], ['Tozai line', 'Kagurazaka']], stop: 'kagurazaka', ask: 'tk_via_shibuya_yo', late: 0 }, kichijoji: { via: [L.toyoko, ['Inokashira line', 'Kichijoji']], ask: 'tk_via_shibuya_yo', late: 1 } },
  hachioji: {
    shimokita: { via: [L.chuo, ['Odakyu line', 'Shimokitazawa']], ask: 'tk_via_shinjuku_ha', late: 0 }, shinjuku: { via: [['Chuo line special rapid', 'Shinjuku']], ask: 'tk_via_shinjuku_ha', late: 1 }, shibuya: { via: [L.chuo, ['Yamanote line', 'Shibuya']], ask: 'tk_via_shinjuku_ha', late: 0 },
    harajuku: { late: 0 }, akihabara: { via: [['Chuo line special rapid', 'Ochanomizu'], ['yellow Chuo-Sobu local', 'Akihabara']], ask: 'tk_via_ocha_ha', late: 0 }, skytree: { via: [L.chuo, ['Yamanote line', 'Shibuya'], ['Hanzomon line', 'Oshiage']], ask: 'tk_via_shinjuku_ha' },
    stadium: { via: [L.chuo, ['Yamanote line', 'Shibuya'], ['Ginza line', 'Gaienmae']], ask: 'tk_via_shinjuku_ha' }, matsuri: { via: [L.chuo, ['Yamanote line', 'Shibuya'], ['Den-en-toshi line', 'Futako-Tamagawa']], ask: 'tk_via_shinjuku_ha' },
    yokohama: { via: [['Yokohama line', 'Kikuna'], ['Toyoko line', 'Motomachi-Chukagai']], ask: 'tk_via_kikuna_ha' }, yamate: { via: [['Yokohama line', 'Kikuna'], ['Toyoko line', 'Motomachi-Chukagai']], ask: 'tk_via_kikuna_ha' },
    takaosan: { via: [['Chuo line', 'Takao'], ['Keio Takao line', 'Takaosanguchi']], ask: 'tk_go_takaosan', whole: false }, yokocho: { via: [L.chuo, ['yellow Chuo-Sobu local', 'Iidabashi']], ask: 'tk_via_shinjuku_ha', late: 0 }, kichijoji: { via: [['Chuo line rapid', 'Kichijoji']], ask: 'tk_via_kichi_ha', late: 2 } },
  kagurazaka: {
    shimokita: { via: [L.baba, ['Yamanote line', 'Shinjuku'], ['Odakyu line', 'Shimokitazawa']], ask: 'tk_via_baba_ka', late: 1 }, shinjuku: { via: [L.baba, ['Yamanote line', 'Shinjuku']], ask: 'tk_via_baba_ka' }, shibuya: { via: [L.kudan, ['Hanzomon line', 'Shibuya']], ask: 'tk_via_kudan_ka' },
    harajuku: { via: [L.baba, ['Yamanote line', 'Harajuku']], ask: 'tk_via_baba_ka', late: 2 }, akihabara: { via: [L.iida, ['yellow Chuo-Sobu local', 'Akihabara']], ask: 'tk_via_iida_ka', late: 2 }, meiji: { via: [L.baba, ['Yamanote line', 'Harajuku']], ask: 'tk_via_baba_ka' },
    asakusa: { via: [L.nihon, ['Ginza line', 'Asakusa']], ask: 'tk_via_nihon_ka', late: 1 }, ueno: { via: [L.nihon, ['Ginza line', 'Ueno']], ask: 'tk_via_nihon_ka', late: 1 }, odaiba: { via: [L.baba, ['Yamanote line', 'Shinjuku'], ['Saikyo and Rinkai lines', 'Tokyo Teleport']], ask: 'tk_via_baba_ka' },
    tokyotower: { via: [L.iida, ['Oedo line', 'Akabanebashi']], ask: 'tk_via_iida_ka', late: 1 }, skytree: { via: [L.kudan, ['Hanzomon line', 'Oshiage']], ask: 'tk_via_kudan_ka' }, stadium: { via: [L.nihon, ['Ginza line', 'Gaienmae']], ask: 'tk_via_nihon_ka' }, matsuri: { via: [L.kudan, ['Hanzomon line', 'Futako-Tamagawa']], ask: 'tk_via_kudan_ka' },
    kamakura: { via: [L.baba, ['Yamanote line', 'Shinjuku'], ['Shonan-Shinjuku line', 'Kamakura'], ['little Enoden', 'Hase']], ask: 'tk_via_baba_ka' }, yokohama: { via: [L.kudan, ['Hanzomon line', 'Shibuya'], ['Toyoko line', 'Motomachi-Chukagai']], ask: 'tk_via_kudan_ka' }, yamate: { via: [L.kudan, ['Hanzomon line', 'Shibuya'], ['Toyoko line', 'Motomachi-Chukagai']], ask: 'tk_via_kudan_ka' },
    nikko: { via: [L.nihon, ['Ginza line', 'Asakusa'], ['Tobu limited express', 'Tobu-Nikko']], ask: 'tk_via_nihon_ka' }, takaosan: { via: [L.baba, ['Yamanote line', 'Shinjuku'], ['Keio line', 'Takaosanguchi']], ask: 'tk_via_baba_ka' }, yokocho: { via: [], ask: '', foot: true, late: 2 }, kichijoji: { via: [['Tozai line', 'Nakano'], ['Chuo line', 'Kichijoji']], ask: 'tk_via_nakano_ka', late: 1 } },
};

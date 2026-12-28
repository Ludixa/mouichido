// Which kanji belong to which level. The JLPT stopped publishing kanji lists in 2010, so this is this game's own estimate, checked against Jonathan Waller's (data/word-credits.json).
// Steps, easiest first: 1 to 3 are N5, 4 to 6 N4, 7 to 9 N3, 10 to 12 N2, 13 to 15 N1. Inside a level, kanji from the first years of Japanese primary school and those this game uses most come first.
// Only N1-3 has no list: it is everything that isn't here. So when new writing brings in an everyday kanji, add it, or only an N1-3 player sees it without its reading.
const LIST = {
  1: '一二三四五六七八九十百千万円日月火水木金土人口山川',
  2: '大小中上下左右本年時分半今何名父母子女男友学校生先前後午毎週外国語',
  3: '行来見食飲話聞読書休出入立会買言気天雨花車電駅道店長高安新古白多少東西南北手目耳足力朝昼夜間魚空',
  4: '家族兄弟姉妹私自曜広始終使作切開閉起寝住待持歩走通送着乗降借貸売知思教習勉強試験問題答意味字文漢英画写真歌音楽料理肉田々',
  5: '野茶飯牛鳥犬黒赤青色風夏秋冬春夕早遅近遠重軽明暗暑寒悪好有正主元用事仕業員社工場銀町村市区都京県世界地図館院病医者度公',
  6: '回代計品物運動転薬体頭顔首心所方向台屋室堂旅特別同死急集止考建親説研究帰洗映注発服紙森林池海洋質産去合不以無丈夫当',
  7: '仲才危任願余抜替机念頼活放普完疑暮個形申課恐等米全部練最初直次連絡絵引押消配達決定記録期限束約信番号線窓席宿備残伝変化選打投取受渡返忘覚感情想像果原因由関係必要能性格笑声神王勝猫負追曲育遊箱太式馬列泳鳴役流路進予庭局登陽深似探呼然良迷断困富優慣働散徒夢位観参演',
  8: '怒喜悲痛疲苦若老君彼礼祝様平和戦争法律政治経済歴史科数算球点表示現在実際確認紹介内座置付組並続加増減込寄過越落失敗成利便得商客値段費支払貨財類種葉草根石岩島湖港船飛機械具皿除景制師許居解刻給菜低存破構雑折祖吸望報積職術件宅欲判常識収害容状賛犯候労勤求供否告妻官',
  9: '杯酒塩甘辛冷熱温晴雪雲曇星光照昔未末両側面角横辺央第共相対反比例単調辞談議論満難易晩昨迎静忙幸福愛恋娘婚婦汗指歯鼻背腹息命助守殺警察留荷速違誰絶他美園交差頂御割焼卵程規訪責退適険民精亡処努務招権欠罪誤貧資非緒靴歳怖途戻逃髪互恥吹倒煙突舞掛更浮偶抱皆到盗与偉幾捕',
  10: '橋寺谷階坂祭氷倍戸門板黄丸身玉緑秒羽鉄豆丁貝竹短糸拾虫植細委湯筆岸波毛庫弱級麦油血柱州畑章炭皮農童衣浴張枚応結泣久布片札街武桜弁勇蔵改停帯各団清砂編快乳届授将混浅仏誕芸則技捨包総冊梅案競倉営孫永糖券逆干周城敬謝卒豊鏡装順固巻準灯簡裏境宝己担証象輪修印季盛禁詞粉臓囲河泉陸預劇型接条誠',
  11: '功勢句棒災省移訓誌典府燃額骨刷副厳査胸視軍宇宙延復材枝率蒸針厚幕庁採液築舎補量再効希底測熟版異臣幼損旧極紅脳革乱令域専毒漁群翌航設諸貿輸銅領尊拝灰郵億兆児党兵刊協圧均導属層承暴栄略税管純綿績署耕胃著複講貯賞述造鉱防換撮眠袋緊井震江香菓援嫌傘瞬帽踊隣匹占肩咲壊脱召掃握溶頑慮柔焦縄履腐',
  12: '腕触鍋壁挑硬販驚伸塔床廊沖締悩枕泊涼端紫裕俺叫奥箸缶誘軒影腰飾伺濡珍畳筒粒乾刺塗崩懐沸濯符薄被褒詰了儀募吐噂拠贈鍵勘勧掘携昆殿汚濃煮跡載餅僕滴肌軟隻駐齢励喫埋巨幅慎戴揃椅殻沈泡泥涙湿炒環磨祈粗艦荒超郊鎖隅騒依傾凍刃双含塾奨姓封患憎挟捜昇枯棟欧況湾燥爆瓶畜療籍肯脂膚舟般賢鈍鋭雇零',
  13: '宮刀弓昭整矢帳汽笛舌士節保穴絹松染模看操健基密秘我護派訳賀仮織奏展提納徳票敵源銭俳幹志衛器康挙標沿興覧姿筋縦聖蚕唱善射巣検眼裁閣隊司墓従忠恩故暖芽飼往旗樹氏班系郷酸価俵宗就径態推激益統義評障養博憲皇吉浜渋尾描祥振鼓佐黙藤輩呂邪',
  14: '阿丘離華鷹駒沢猿漫弾甲浦縫塚斎菊釣凶剣惜拍揺稲駄暇堀寂摩茂跳恵鎌崎敷棋悔憩監督芝須亀桃聴虎鈴響鬼漬澄魔弦杉渇玄苑塁岳房棚洲症盆継綱蓮豪踏陣隠鹿也妙揚桑汁浩狩礎稿輔鉛隆姫寅恒沙津滑笹蚊譜避郎伊侍墨惑抹瀬炊碁綾購冗卓堤彫慢掌控盤繰',
};
export const KANJI = {};
for (const n in LIST) for (const c of LIST[n]) KANJI[c] ??= +n;
/** The hardest kanji in a word: 0 when it has none. */
export const kanjiLevel = w => Math.max(0, ...[...w].map(c => /[\u4e00-\u9fff々]/.test(c) ? KANJI[c] ?? 15 : 0));
/** How to show one word [written, kana, ...] with the player's settings: { text, ruby }. */
export function written(w, jp) {
  if (jp.script !== 'kanji' || w[0] === w[1]) return { text: jp.script === 'kanji' ? w[0] : w[1] };
  const hard = kanjiLevel(w[0]) > jp.kanji;
  if (hard && jp.above === 'kana') return { text: w[1] };
  return { text: w[0], ruby: hard || jp.furigana ? w[1] : '' };
}

// Other ways to school: the Inokashira Line, one or two changes of train, or a bus all the way. The announcements are in content/lines.txt.
// As on the local line, nothing can go wrong for good and every journey can be skipped.
import * as M from './state.js';
import { STORY } from './story.js';
import { STATIONS } from './content.js';
import { MAPS, addMaps } from './maps.js';
import { stationMap } from './places.js';
import { hearStop, board, quiet } from './rides.js';
import { plain, wordsOf } from './ui.js';
import { play } from './sound.js';

const L = name => STORY[name][0].lines, ja = (line, i) => plain(wordsOf(line.w, 'annc'), i);
/** Every station these lines call at, by its Japanese name: [English, kana, its announcement]. */
const AT = Object.fromEntries(L('ln_next').map(l => { const cut = i => ja(l, i).split('、')[1]; return [cut(0), [l.en.match(/^Next is (.+?), /)[1], cut(1), l]]; }));
const english = s => AT[s]?.[0] || STATIONS.find(x => x[1] === s)?.[0] || s;
/** What hearStop() needs: a line of our own, or the number of a stop on the local line. */
const next = s => AT[s] ? { line: AT[s][2], name: `${s} (${AT[s][0]})` } : STATIONS.findIndex(x => x[1] === s);
const CHANGE = { keio: ['Keio Line', '京王線'], odakyu: ['Odakyu Line', '小田急線'], tozai: ['Tozai Line', '東西線'], marunouchi: ['Marunouchi Line', '丸ノ内線'], yamanote: ['Yamanote Line', '山手線'], chiyoda: ['Chiyoda Line', '千代田線'], sagamihara: ['Sagamihara Line', '相模原線'],
  negishi: ['Negishi Line', '根岸線'], keikyu: ['Keikyu Line', '京急線'], yokosuka: ['Yokosuka Line', '横須賀線'], enoden: ['Enoden', '江ノ電'], mono: ['Tama Monorail', '多摩モノレール'], namboku: ['Namboku Line', '南北線'], yurakucho: ['Yurakucho Line', '有楽町線'], inokashira: ['Inokashira Line', '井の頭線'],
  // the same lines from other stations, where the way across is different: the last word is whose announcement they share
  hashimoto: ['Sagamihara Line', '相模原線', 'sagamihara'], takahata: ['Keio Line', '京王線', 'keio'], baba: ['Yamanote Line', '山手線', 'yamanote'] };
const change = line => L('ln_change')[Object.keys(CHANGE).indexOf(CHANGE[line][2] || line)];
const come = line => ({ line: L('ln_come')[line === 'ino' ? 0 : line === 'rapid' ? 1 : 2] });

/** A platform for each station where you change. */
function platformAt(s, to, i) {
  const id = 'stop_ln_' + i; const [en, kana] = s === M.area().ja ? [M.area().name, M.area().kana] : AT[s] || [english(s), s === '荻窪' ? 'おぎくぼ' : 'なかの'];
  addMaps({ [id]: stationMap([en, s, kana, i ? '出口' : '出口', to], i) }); return id;
}
/** From the station near home to the one by school. Resolves there. */
export async function journey(kit, first) {
  const { place, go, talk, toast, S, st } = kit, way = M.way(S()), look = { dress: 'uniform', light: 'day' }, end = way.legs.at(-1).stops.at(-1);
  let from = M.area().ja;
  for (const [n, leg] of way.legs.entries()) {
    const last = leg.stops.at(-1), map = !n && leg.line !== 'ino' ? 'platform' : platformAt(from, last, n); place(map, 'stairs', { ...look, dir: 3, people: [['staff', 'staff']] });
    if (!n) { await go('staff', `Take the ${leg.name} to ${english(last)}. Ask the station staff which platform you need.`); if (first) await talk('station_first'); }
    await go(map === 'platform' ? 'wait' : 'east', `${leg.name} (${leg.ja}), ${leg.train.toLowerCase()} train (${leg.trainJa}). Wait behind the yellow line.`);
    await board(kit, come(leg.line)); place('carriage', 'stand', { ...look, dir: 0 });
    for (let i = 0; i < leg.stops.length; i++) {
      const s = leg.stops[i], here = i === leg.stops.length - 1, C = CHANGE[leg.change];
      const v = await hearStop(kit, next(s), C ? `Change at ${english(last)} for the ${C[0]}.` : `School is near ${english(last)}.`, true);
      if (v === 'skip') { kit.stop(); toast(`You get off at ${english(end)}.`); return; }
      if (here && v !== 'off') { toast(`That was ${english(last)}! You get off at the next stop and ride one back.`); await kit.pause(900); } else if (!here && v === 'off') { toast(`This is ${english(s)}. You step back on just in time.`); await kit.pause(700); }
    }
    if (leg.change) {
      const [name, jaName] = CHANGE[leg.change], F = st().flags, key = 'ln_' + leg.change; from = last;
      place(platformAt(last, way.legs[n + 1].stops.at(-1), n + 5), 'west', { ...look, dir: 3, people: [['staff', 'staff']] }); quiet(kit, { line: change(leg.change) });
      if (!F[key]) { await go('staff', `This is ${english(last)}. Ask the staff where to change for the ${name}.`); await talk(key); F[key] = 1; }
      await go('stairs', `Follow the signs for the ${name}: ${jaName}.`);
    }
  }
  toast(`${english(end)}. School is a short walk from here.`);
}
/** The bus all the way: listen for your stop and press the button. */
export async function bus(kit, first) {
  const { place, go, talk, toast, pause } = kit, lines = L('ln_bus'), NAME = ['', '商店街前 (Shopping street)', '図書館前 (Library)', '公園前 (Park)', '高校前 (High school)'];
  if (!MAPS.bus) addMaps({ bus: { ...MAPS.carriage, name: 'On the bus', ja: 'バスの中' } });
  place('town', 'home', { dir: 2, people: [['staff', [12, 8], 2]] }); await go('staff', 'The bus stop is along the road to the right.'); if (first) await talk('ln_buson');
  play('train-doors'); place('bus', 'stand', { dress: 'uniform', light: 'day', dir: 0 }); quiet(kit, { line: lines[0] }); await pause(1500);
  for (let i = 1; i <= 4; i++) {
    const v = await hearStop(kit, { line: lines[i], name: NAME[i] }, 'Your stop is the high school: 高校 (koukou).', true, ['Press the button', 'On the bus']);
    if (v === 'skip') { kit.stop(); break; } if (v === 'off') { await quiet(kit, { line: lines[5] }); if (i < 4) { toast('The bus stops, and nobody gets off. The driver smiles in the mirror.'); await pause(700); } } else if (i === 4) toast('Somebody else presses the button for you. Lucky!');
  }
  toast('You get off outside school.');
}

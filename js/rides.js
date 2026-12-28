// Riding the local line: hear each stop, get off where you like, and find your way back if you miss yours.
// Now and then a train is late or changes platform. Nothing here can go wrong for good, and every ride can be skipped.
import { MAPS } from './maps.js';
import { STORY } from './story.js';
import { STATIONS } from './content.js';
import { lineNodes, wordsOf, band } from './ui.js';
import { play } from './sound.js';
import { rnd } from './state.js';
import { arrived, leaving } from './announce.js';

export const platform = i => i < 0 ? 'stop_mitaka' : i ? 'stop_' + i : 'platform';
/** Where to stand for each direction on a platform. */
export const side = (map, east) => map === 'platform' ? [east ? 18 : 8, 5] : east ? 'east' : 'west';
/** Announcements in x_train, by what they say. */
const SAY = { east: 0, west: 1, 0: 2, 1: 3, 2: 4, 3: 5, 4: 6, 5: 7, mitakaEnd: 8, kokubunji: 9, tachikawa: 10, takao: 11, tokyo: 12, sakai: 13, mitaka: 14 };
const announce = key => key.line || STORY.x_train[0].lines[SAY[key]];
/** Plays an announcement. In text-only mode it stays quiet unless it's asked for. */
export const quiet = async (kit, key, asked) => { const n = ++latest; if (!asked) await play(['east', 'west', 'tokyo'].includes(key) ? 'chime-platform' : 'chime-board', ['east', 'west', 'tokyo'].includes(key) ? 1.6 : 1); return n !== latest || kit.S().jp.mode === 'text' && !asked ? false : kit.say([announce(key), ...(key.then || [])].map(l => l.v.x).join('+')); };
let latest = 0;
const nameOf = key => key.name ? key.name : STATIONS[key] ? `${STATIONS[key][1]} (${STATIONS[key][0]})` : key === 'sakai' ? '武蔵境 (Musashi-Sakai)' : `${MAPS['stop_' + key].ja.replace('駅', '')} (${MAPS['stop_' + key].name.replace(' station', '')})`;

/** On board: hear the next stop, then choose. Resolves 'off', 'stay' or, if it was offered, 'skip'. key.then: more to say after the stop's name. more: other buttons, [text, value]. */
export async function hearStop(kit, key, extra, skip, [off, where] = ['Get off here', 'On the train'], more = []) {
  const { h, card, S } = kit, line = announce(key); let see = S().jp.mode !== 'voice', asked = false;
  for (;;) {
    quiet(kit, key, asked);
    const v = await card([h('p', { className: 'crumb' }, where), h('div', { className: 'ride', aria: { hidden: true } }, h('i')), h('h2', { lang: 'ja' }, see ? lineNodes(wordsOf(line.w, 'annc'), 'annc') : '♪ ♪ ♪'), see && key.then?.map(l => h('p', { className: 'line', lang: 'ja' }, lineNodes(wordsOf(l.w, 'annc'), 'annc'))), band() === 1 && h('p', {}, 'The screen over the door says ', h('b', { lang: 'ja' }, nameOf(key)), '.'), extra && h('p', {}, extra), S().jp.hints && h('p', { className: 'note' }, '次は (tsugi wa) means “next is”.')],
      [[off, 'off'], ['Stay on', 'stay'], ['Listen again', 'again'], ...more, ...(see ? [] : [['Show the words', 'show']]), ...(skip ? [['Take me there', 'skip']] : [])]);
    if (v === 'show') see = true; else if (v !== 'again') { latest++; kit.stop(); if (v === 'off') arrived(key); return v; } asked = v === 'again';
  }
}
/** The train pulls in, and you get on. */
export async function board(kit, key) {
  const { h, card, trainMove, world, pause } = kit; quiet(kit, key); await trainMove(1100, -40, 2200); world.trainOpen = true; play('train-doors'); await pause(400); play('chime-depart');
  while (await card([h('h2', { lang: 'ja' }, '電車が来ました'), h('p', {}, 'The train is here. Let people off first, then step on.')], [['Get on', 0, true], ['Listen again', 1]])) quiet(kit, key, true);
  latest++; await leaving(); world.trainOpen = false; trainMove(-40, -1100, 2200); await pause(700);
}
/** One time in five, and once a day at most, there's something to listen for before the train comes. Platform changes only happen at Kichijoji. force: 'late' or 'change'. */
export async function surprise(kit, map, east, force) {
  const { st, talk, roam, toast, pause } = kit, flags = st().flags;
  if (!force && (flags.trouble === st().day || rnd() > .2)) return;
  flags.trouble = st().day;
  if (force ? force === 'late' : map !== 'platform' || rnd() < .5) { await play('chime-platform', 1.6); await talk('x_late'); toast('Five minutes later…'); await pause(900); return; }
  const scene = east ? 'x_change_e' : 'x_change_w', right = east ? 2 : 1; await play('chime-platform', 1.6); await talk(scene);
  for (;;) {
    let n = await roam([{ id: 2, at: side(map, false), label: '二番線' }, { id: 1, at: side(map, true), label: '一番線' }], () => talk(scene), 'Which platform is it now? Walk there. Ask the staff to hear it again.');
    if (n === null) n = await kit.card([kit.h('h2', {}, 'Which platform is it now?')], [['一番線 (platform 1)', 1], ['二番線 (platform 2)', 2], ['Take me there', right], ['Listen again', 0]]);
    if (n === right) return; if (n) toast(`Nobody else is waiting on platform ${n}. Listen once more.`); await talk(scene);
  }
}
/** The ride to school, from Kichijoji. Get off anywhere; if it isn't your stop, you find your own way from that platform. Resolves at the right station. */
export async function commute(kit, target, first) {
  const { h, card, toast, place, roam, talk, S } = kit, want = STATIONS[target][0], look = { dress: 'uniform', light: 'day' };
  let i = 0, east = true, lost = false; const skip = () => toast(`You get off at ${want}.`);
  if (!first) await surprise(kit, 'platform', true);
  for (;;) {
    await board(kit, east ? 'east' : 'west'); place('carriage', 'stand', { ...look, dir: 0 });
    for (;;) {
      i += east ? 1 : -1;
      if (i < 0) { await quiet(kit, 'mitakaEnd'); toast('Mitaka is the end of the line, so everybody gets off.'); break; }
      const past = east ? i > target : i < target, v = await hearStop(kit, i, past ? `That was ${want}! Get off here and go back.` : `School is near ${want}.`, true);
      if (v === 'skip') return skip(); if (v === 'off') break;
      if (i === 5 && east) { if (target === 5) { toast('That was your stop! You just make it through the doors.'); return; } toast('This is Nakano. The staff see your uniform and wave you off the train.'); break; }
    }
    if (i === target) { if (lost) toast(`${want}, at last. And still in time for school.`); return; }
    lost = true; const map = platform(i); place(map, [12, 7], { ...look, dir: 2, people: [['staff', i ? 'staff' : [11, 6], 2]] });
    let way = null;
    while (way === null) {
      way = await roam([...(i < 0 ? [] : [{ id: 'west', at: side(map, false), label: '三鷹方面' }]), { id: 'east', at: side(map, true), label: '新宿方面' }], () => talk('x_missed'), `This is ${i < 0 ? 'Mitaka' : STATIONS[i][0]}. Find a train to ${want}.`);
      if (way === null) way = await card([h('h2', {}, `How do you get to ${want}?`), h('p', { className: 'note' }, 'The station staff can help, if you ask.')], [...(i < 0 ? [] : [['三鷹方面', 'west']]), ...(i === 5 ? [] : [['新宿方面', 'east']]), ['Take me there', 'skip'], ['Look around', null, true]]);
      if (way === 'east' && i === 5) { toast('That one goes on to Shinjuku, even further from school.'); way = null; }
    }
    if (way === 'skip') return skip(); east = way === 'east';
  }
}

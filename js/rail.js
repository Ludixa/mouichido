// Riding the rail map: find the right line, listen for your train, change, and get off anywhere. Works from any station to any other.
// Nothing can go wrong for good: if you miss your stop or take the wrong train, the way is worked out again from wherever you are.
// What's said is in content/rail-core.txt (made by tools/build_rail.py) and content/rail-staff.txt, and is found here by its position.
import { STORY } from './story.js';
import { addMaps, repaint, scenery } from './maps.js';
import { hearStop, quiet } from './rides.js';
import { arrived, leaving } from './announce.js';
import { lineNodes, wordsOf, shuffle } from './ui.js';
import { play } from './sound.js';
import * as M from './state.js';
import { STATIONS, LINES, COME, AT, FOR } from './rail-data.js';
import { plan, total, linesAt, linked, ways, onward, stopsOf, toward, hubAfter, station } from './rail-plan.js';
import { openMap, strip, nameOf } from './rail-map.js';
import { hall, platform, noteOf } from './rail-places.js';

const IDS = Object.keys(LINES), L = (name, i) => STORY[name][0].lines[i], ja = s => STATIONS[s][0], eng = s => STATIONS[s]?.[3], nameLine = id => `${LINES[id].en} (${LINES[id].ja})`;
/** 千葉 and 中央林間 are on the signs, but aren't on the map yet. */
const signEn = j => eng(station(j)) || { 千葉: 'Chiba', 中央林間: 'Chuo-Rinkan' }[j] || j;
export const clock = m => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}`;
export const homeStation = () => station(M.area().ja);
export const lightAt = t => t < 17 * 60 ? 'day' : t < 18.5 * 60 ? 'evening' : 'night';
/** Which announcement a train has before it comes in. */
const comes = (id, dir, run, at) => L('r_come', COME.indexOf(`${id} ${dir} ${LINES[id].loop ? hubAfter(at, dir) : run}`));
/** "Next is Shibuya", and up to two other lines you can change to there. */
function next(s, id) { const more = [...linesAt(s), ...linked(s).flatMap(([b]) => linesAt(b))].filter((x, i, a) => x !== id && a.indexOf(x) === i).slice(0, 2); return { line: L('r_next', s), name: nameOf(s), then: more.map(x => L('r_change', IDS.indexOf(x))) }; }

/* ---- asking the station staff ---- */
/** Several recorded lines, said as one. */
const together = lines => ({ b: 0, w: lines.flatMap(l => l.w), g: [...new Set(lines.flatMap(l => l.g || []))], en: lines.map(l => l.en).join(' '), v: { x: lines.map(l => l.v.x).join('+') } });
const say = (...lines) => ({ t: 'say', who: 'staff', lines: [together(lines)] });
const pickMin = m => m > 105 ? 9 : m > 75 ? 8 : m > 55 ? 7 : m > 45 ? 6 : m > 35 ? 5 : m > 25 ? 4 : m > 17 ? 3 : m > 12 ? 2 : m > 7 ? 1 : 0;
const others = (good, from, n = 2) => shuffle(from.filter(x => x !== good)).slice(0, n);
/** What the staff would say to someone at `here` going to `to`, with a question or two to check it went in. greet: they ask where you're going first. */
export function directions(here, to, few, greet) {
  const legs = plan(here, to, few), first = legs[0], n = legs.length - 1, out = [];
  if (greet) {
    const go = s => ({ w: [STATIONS[s].slice(0, 4), ['に', 'に', 'ni', 'to'], ['行きたいです', 'いきたいです', 'ikitai desu', 'I want to go'], ['。']], en: `I want to go to ${eng(s)}.` });
    out.push(say(L('r_ask', 0)), { t: 'ask', q: 'Where do you want to go?', hint: `You’re on your way to ${nameOf(to)}.`, opts: [{ k: '+', ...go(to) }, ...others(to, AT).map(s => ({ k: '-', ...go(s), c: `That would take you to ${eng(s)}. You’re going to ${eng(to)}.` }))] });
  }
  if (!first) return [...out, say(L('r_ok', 0), L('r_ok', 6))];
  const line = LINES[first.id], end = line.st[first.to], signs = toward(first.id, first.dir, first.from), sign = line.loop ? signs[0] : signs.at(-1), said = [L('r_take', IDS.indexOf(first.id)), L('r_for', FOR.indexOf(sign))];
  if (line.runs.length > 1) { const fast = first.run > 0; if (fast) said.push(L('r_ok', 8)); else if (line.runs.some((_, r) => r && !stopsOf(first.id, r).includes(first.to))) said.push(L('r_ok', 7)); }
  if (n === 0) said.push(L('r_ok', 1), L('r_stop', Math.min(first.stops.length, 10) - 1)); else { const l = legs[1]; said.push(L('r_ok', Math.min(n, 4) + 1), L('r_at', AT.indexOf(end)), l.id === first.id ? L('r_ok', l.run ? 10 : 11) : L('r_then', IDS.indexOf(l.id))); }
  out.push(say(L('r_ok', 0), ...said.slice(0, 2)), say(...said.slice(2)), say(L('r_min', pickMin(total(legs)))));
  const near = [...new Set([...linesAt(here), ...linked(here).flatMap(([b]) => linesAt(b))])];
  if (near.length > 1) out.push({ t: 'ask', q: 'Which line do you take first?', hint: `〜に乗ってください (ni notte kudasai) means “please take...”`, opts: [{ k: '+', en: nameLine(first.id) }, ...others(first.id, near.length > 2 ? near : [...near, ...others(first.id, IDS.filter(x => !near.includes(x)), 1)]).map(x => ({ k: '-', en: nameLine(x) }))] });
  out.push(n ? { t: 'ask', q: n > 1 ? 'Where is your first change?' : 'Where do you change trains?', hint: '乗り換え (norikae) is a change of train.', opts: [{ k: '+', en: nameOf(end) }, ...others(end, AT).map(x => ({ k: '-', en: nameOf(x) }))] }
    : { t: 'ask', q: 'Do you have to change trains?', hint: '乗り換え (norikae) is a change of train.', opts: [{ k: '+', en: 'No, it goes straight there' }, { k: '-', en: 'Yes, once' }, { k: '-', en: 'Yes, twice' }] });
  const F = M.S.story.flags; F.railnote = (F.railnote || 0) + 1;
  if (F.railnote % 3 === 1) out.push({ t: 'note', text: ['方面 (houmen) on a sign means “in the direction of”. 行き (yuki or iki) after a station’s name is where that train ends its journey.', '〜つ目の駅 counts stations: 一つ目 is the first one after this, 二つ目 the second. You can do the same with streets and traffic lights.', 'When you didn’t catch it, もう一度お願いします (mou ichido onegai shimasu) gets you the whole thing again. Staff are used to being asked.'][Math.floor(F.railnote / 3) % 3] });
  return out;
}

/* ---- a journey ---- */
/** Opens the map at rail.s and rides wherever the player decides. Changes rail.s and rail.t (minutes since midnight). Resolves true if they've moved, false if the map was closed. */
export async function railTrip(kit, rail, look, late) {
  const F = kit.st().flags, home = homeStation(), pick = await openMap(kit, { here: rail.s, home, late, seen: F.railseen || {}, clock: clock(rail.t), note: noteOf });
  if (!pick) return false;
  const stripe = scenery.stripe; try { await journey(kit, rail, pick, look); } finally { scenery.stripe = stripe; }
  Object.assign(look, { light: lightAt(rail.t) }); (F.railseen ||= {}); const fresh = !F.railseen[rail.s]; F.railseen[rail.s] = 1; M.save();
  const n = Object.keys(F.railseen).length; if (rail.s !== home) await kit.card([kit.h('p', { className: 'crumb' }, clock(rail.t)), kit.h('h2', { lang: 'ja' }, `${ja(rail.s)}に着きました`), kit.h('p', {}, `This is ${eng(rail.s)}. ${noteOf(rail.s)}`), fresh && kit.h('p', { className: 'note' }, `A new station for your station book: ${n} of ${STATIONS.length}.`)], [['Out into the street', 1, true]]);
  return true;
}
async function journey(kit, rail, { to, how, few }, look) {
  const { place, roam, talk, card, toast, h } = kit; few = !!few; let greet = how === 'listen';
  const skip = () => { const p = plan(rail.s, to, few); if (p) rail.t += total(p); rail.s = to; kit.stop(); };
  const spent = () => Object.assign(look, { light: lightAt(rail.t) });
  const ask = async () => { STORY.now = directions(rail.s, to, few, greet); greet = false; await talk('now'); };
  if (how === 'skip') return skip();
  let from = null;   // the line you've just got off
  while (rail.s !== to) {
    const legs = plan(rail.s, to, few), L1 = legs[0], show = how === 'show' && M.S.jp.mode !== 'voice' || how === 'show' && M.S.jp.hints;
    if (!L1) { await card([h('h2', { lang: 'ja' }, nameOf(to)), h('p', {}, `It’s ${legs.foot} minutes on foot from here, through the passages.`)], [['Walk there', 1, true]]); rail.t += legs.foot; rail.s = to; return; }
    const doors = [...linesAt(rail.s).map(id => ({ id, s: rail.s, walk: 0 })), ...linked(rail.s).flatMap(([s, walk]) => linesAt(s).filter(id => !linesAt(rail.s).includes(id)).map(id => ({ id, s, walk })))];
    const plate = d => `${LINES[d.id].ja}${d.s === rail.s ? '' : `（${ja(d.s)}）`}`;
    /* the hall: signs for every line */
    let door = doors.length === 1 ? doors[0] : null;
    if (!door) {
      const map = hall(rail.s, doors), next = LINES[L1.id].st[L1.from] === rail.s ? '' : ` at ${eng(LINES[L1.id].st[L1.from])}`;
      place(map, 'from', { ...spent(), dress: look.dress, dir: 0, people: [['staff', 'staff', 2]] }); if (greet) { await kit.go('staff', `You want to go to ${eng(to)}. Ask the station staff for the way.`); await ask(); }
      for (;;) {
        const v = await roam([...doors.map((d, i) => ({ id: i, at: 'line' + i, label: plate(d) })), { id: 'out', at: 'gate', label: '出口' }], ask, show ? `Follow the signs for the ${LINES[L1.id].en}${next}.` : `You’re going to ${eng(to)}. Find your line, or ask the staff.`);
        let c = v; if (v === null) c = await card([h('p', { className: 'crumb', lang: 'ja' }, `${ja(rail.s)}駅`), h('h2', {}, `To ${eng(to)}`), how === 'show' ? strip(legs, 0) : h('p', {}, 'Which line did they say? You can always ask again.')], [...doors.map((d, i) => [plate(d), i]), ['Ask the staff', 'ask'], ['Take me there', 'skip'], ['Leave the station here', 'out'], ['Look around', 'stay', true]]);
        if (c === 'ask') { await ask(); continue; } if (c === 'stay') continue; if (c === 'skip') return skip(); if (c === 'out') return; door = doors[c]; break;
      }
      if (door.walk) { rail.t += door.walk; toast(`${door.walk} minutes along the passage to ${eng(door.s)}.`); } rail.s = door.s; rail.t += from ? 3 : 1;
    }
    /* the platform: which side, and which train */
    const id = door.id, line = LINES[id], sides = line.st.flatMap((s, at) => s === rail.s ? ways(id, at).map(w => ({ ...w, at })) : []); scenery.stripe = line.c;
    const map = platform(rail.s, id, sides), say = d => `${toward(id, d.dir, d.at).join('・')}方面`, again = plan(rail.s, to, few)?.[0];
    const stand = () => place(map, 'stairs', { ...spent(), dress: look.dress, dir: 3, people: [['staff', 'staff', 2]] }); stand();
    if (greet) { await kit.go('staff', `You want to go to ${eng(to)}. Ask the station staff for the way.`); await ask(); }
    let side = null, up = false;
    while (!side) {
      const v = await roam([...sides.map((d, i) => ({ id: i, at: 'side' + i, label: say(d) })), { id: 'up', at: 'stairs', label: doors.length > 1 ? '乗り換え・出口' : '出口' }], ask, show && again?.id === id ? `Take the train for ${toward(id, again.dir, again.from).map(signEn).join(' and ')}.` : `${line.en}. Which side is your train?`);
      let c = v; if (v === null) c = await card([h('p', { className: 'crumb', lang: 'ja' }, `${ja(rail.s)}駅 ${line.ja}`), h('h2', {}, 'Which side of the platform?'), how === 'show' ? strip(plan(rail.s, to, few), 0) : h('p', {}, 'The signs say where the trains go. The staff can help.')], [...sides.map((d, i) => [say(d), i]), ['Ask the staff', 'ask'], ['Take me there', 'skip'], [doors.length > 1 ? 'Back to the hall' : 'Leave the station here', 'up'], ['Look around', 'stay', true]]);
      if (c === 'ask') { await ask(); continue; } if (c === 'stay') continue; if (c === 'skip') return skip(); if (c === 'up') { up = true; break; } side = sides[c];
    }
    if (up) { if (doors.length === 1) return; from = null; continue; }
    const run = await train(kit, id, side, rail, to); if (run === 'skip') return skip();
    /* on board */
    place('carriage', 'stand', { ...spent(), dress: look.dress, dir: 0 }); let at = side.at, nap = false; const list = () => { const n = []; let p = at; for (;;) { p = onward(id, run, side.dir, p); if (p === null || p === side.at || n.length > 60) return n; n.push(p); } };
    const want = plan(rail.s, to, few)?.[0], mine = list(), stop = want && want.id === id && want.dir === side.dir ? mine.find(p => line.st[p] === line.st[want.to]) ?? null : null;
    for (;;) {
      const p = onward(id, run, side.dir, at), s = line.st[p]; rail.t += stepTime(id, run, side.dir, at); at = p;
      const left = stop === null ? -1 : mine.indexOf(stop) - mine.indexOf(at), last = onward(id, run, side.dir, at) === null; if (nap && left > 1) continue; nap = false;
      const text = how === 'show' ? left > 0 ? `${left} more ${left > 1 ? 'stops' : 'stop'} to ${nameOf(line.st[stop])}.` : left === 0 ? s === to ? 'This is your stop.' : 'This is where you change.' : `You’re trying to get to ${eng(to)}.` : `You’re going to ${eng(to)}.`;
      const v = await hearStop(kit, next(s, id), last ? 'It’s the last stop, so everybody gets off here.' : text, true, last ? ['Get off', 'On the train'] : undefined, left > 2 ? [['Doze until your stop is near', 'nap']] : []);
      if (v === 'skip') return skip(); if (v === 'nap') { nap = true; continue; } if (v === 'stay' && !last) { if (left === 0) toast(how === 'show' ? 'That was your stop! Get off at the next one and come back.' : 'The doors close.'); continue; }
      rail.s = s; if (v !== 'off') arrived('-'); if (s !== to && s !== line.st[stop ?? -1]) toast(`This is ${eng(s)}. There’s always another train from here.`); break;
    }
    from = id;
  }
}
const stepTime = (id, run, dir, at) => { const r = LINES[id].runs[run], i = stopsOf(id, run).indexOf(at), n = r.min.length; return r.min[dir > 0 ? i : (i - 1 + n) % n]; };
/** Trains come in, and you choose which one to get on. Resolves with its kind, or 'skip'. */
async function train(kit, id, side, rail, to) {
  const { h, card, trainMove, world, pause } = kit, line = LINES[id], pool = side.runs, weigh = pool.map(r => 1 / line.runs[r].every); let k = M.rnd() * weigh.reduce((a, b) => a + b, 0), run = pool.find((_, i) => (k -= weigh[i]) <= 0) ?? pool[0];
  rail.t += line.runs[run].every / 2;
  for (;;) {
    const r = line.runs[run], call = { line: comes(id, side.dir, run, side.at) }; quiet(kit, call); await trainMove(1100, -40, 2400); world.trainOpen = true; play('train-doors'); let see = M.S.jp.mode !== 'voice', list = false, v;
    const calls = stopsOf(id, run), ahead = []; for (let p = onward(id, run, side.dir, side.at); p !== null && p !== side.at && ahead.length < 60; p = onward(id, run, side.dir, p)) ahead.push(p);
    for (;;) {
      v = await card([h('p', { className: 'crumb' }, `${clock(rail.t)}, ${line.en}`), h('h2', { lang: 'ja' }, see ? lineNodes(wordsOf(call.line.w, 'annc'), 'annc') : '♪ ♪ ♪'), h('p', {}, 'The train is here. Let people off first, then step on.'), line.runs.length > 1 && M.S.jp.hints && h('p', { className: 'note' }, 'More than one kind of train runs here: 各駅停車 stops everywhere, and the others skip some stations.'),
        list && h('p', { lang: 'ja', className: 'line' }, ahead.map((p, i) => [i ? '、' : '', h('span', {}, STATIONS[line.st[p]][M.S.jp.script === 'kanji' ? 0 : 1])]))],
        [['Get on', 'on', true], ['Let this one go', 'wait'], ['Listen again', 'again'], ...(see ? [] : [['Show the words', 'show']]), ...(line.runs.length > 1 && !list ? [['Where does it stop?', 'list']] : []), ['Take me there', 'skip']]);
      if (v === 'show') see = true; else if (v === 'list') list = true; else if (v === 'again') quiet(kit, call, true); else break;
    }
    kit.stop(); if (v === 'skip') return v; await leaving(); world.trainOpen = false; const gone = trainMove(-40, -1100, 2200); if (v === 'on') { await pause(700); return run; }
    await gone; rail.t += r.every / Math.max(1, pool.length); run = pool[(pool.indexOf(run) + 1) % pool.length];
  }
}

/** The station book: how much of each line you've been to. */
export function stationBook(kit) {
  const { h, card, st } = kit, got = st().flags.railseen || {}, n = Object.keys(got).length;
  return card([h('p', { className: 'crumb', lang: 'ja' }, '駅スタンプ帳 (Station book)'), h('h2', {}, `${n} of ${STATIONS.length} stations`), h('p', { className: 'note' }, 'Every station you’ve got off at, line by line.'),
    ...Object.values(LINES).map(l => { const all = [...new Set(l.st)], mine = all.filter(s => got[s]); return h('div', { className: 'railbook' }, h('div', { className: 'railchip', style: `border-color:${l.c}` }, h('b', { lang: 'ja' }, l.ja), ' ', h('small', {}, `${l.en}: ${mine.length} of ${all.length}`)), h('p', { lang: 'ja' }, mine.map((s, i) => [i ? '、' : '', h('span', {}, nameOf(s, false))]))); })], [['Close', 0, true]]);
}

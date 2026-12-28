// The rail map without any pictures: which line goes where, how long it takes and where to change. No screen, no sound, so it can be tested on its own.
// A station is its number in STATIONS. A place on a line is counted along that line, because one line calls at the same station twice.
import { STATIONS, LINES, LINKS, SLOW, HUBS } from './rail-data.js';

/** Which stations a kind of train stops at, as places along its line. */
export const stopsOf = (id, run) => LINES[id].runs[run].at || LINES[id].st.map((_, i) => i);
export const station = name => STATIONS.findIndex(s => s[0] === name);
const HERE = STATIONS.map(() => []); for (const [id, l] of Object.entries(LINES)) l.st.forEach((s, at) => HERE[s].push([id, at]));
/** The lines at a station, once each. */
export const linesAt = s => [...new Set(HERE[s].map(h => h[0]))];
/** Where a station is along a line. */
export const placeOn = (id, s) => LINES[id].st.indexOf(s);
const NEAR = STATIONS.map(() => []); for (const [a, b, m] of LINKS) { NEAR[a].push([b, m]); NEAR[b].push([a, m]); }
/** Stations with another name that are joined to this one: [station, minutes on foot]. */
export const linked = s => NEAR[s];
/** Minutes from one line's platform to another's. */
export const change = (s, a, b) => a === b ? 2 : SLOW[s]?.[`${a} ${b}`] || SLOW[s]?.[`${b} ${a}`] || 3;

/** The next place this kind of train stops, or null at the end of the line. */
export function onward(id, run, dir, at) {
  const list = stopsOf(id, run), i = list.indexOf(at); if (i < 0) return null; const j = i + dir, n = list.length;
  return LINES[id].loop ? list[(j + n) % n] : list[j] ?? null;
}
const minutes = (id, run, dir, at) => { const i = stopsOf(id, run).indexOf(at), m = LINES[id].runs[run].min; return m[dir > 0 ? i : (i - 1 + m.length) % m.length]; };
/** Which of the six big stations round the loop comes next. */
export const hubAfter = (at, dir) => { const st = LINES.yamanote.st; for (let k = 1; k <= st.length; k++) { const h = HUBS.indexOf(st[(at + dir * k + st.length * 2) % st.length]); if (h >= 0) return h; } };
/** What the sign over the platform says: where trains go. */
export function toward(id, dir, at) { if (id === 'oedo') { const mid = LINES.oedo.st.indexOf(station('両国')); if (dir > 0 && at < mid) return ['両国', '光が丘']; if (dir < 0 && at > mid) return ['両国', '都庁前']; } if (LINES[id].loop) { const h = hubAfter(at, dir); return [HUBS[h], HUBS[(h + dir + 6) % 6]].map(s => STATIONS[s][0]); } return [LINES[id].to[dir > 0 ? 1 : 0]]; }
/** The directions you can go from a place on a line, and the kinds of train that stop there. */
export const ways = (id, at) => [-1, 1].map(dir => ({ dir, runs: LINES[id].runs.map((_, r) => r).filter(r => onward(id, r, dir, at) !== null) })).filter(w => w.runs.length);

/** The way from one station to another: a list of trains. fewest: as few changes as possible, even if it's slower. Gives null if you're already there.
    A train is { id, run, dir, from, to, stops: every place it calls at after `from`, min, walk: minutes to its platform, wait }. */
export function plan(from, to, fewest) {
  if (from === to) return null;
  const step = NEAR[from].find(l => l[0] === to); if (step) return Object.assign([], { foot: step[1] });   // it's the same station by another name
  const extra = fewest ? 1000 : 4, best = new Map(), queue = [], done = new Set();
  const push = (key, cost, state) => { if (!(best.get(key)?.cost <= cost)) { best.set(key, state = { ...state, key, cost }); queue.push(state); } };
  const boardAt = (s, walk, cost, back) => { for (const [id, at] of HERE[s]) for (const { dir, runs } of ways(id, at)) for (const run of runs) if (!(back && back.id === id && (back.run === run && back.at === at || back.dir !== dir && back.at === at))) { const wait = LINES[id].runs[run].every / 2, w = back ? walk ?? change(s, back.id, id) : 0; push(`${id} ${run} ${dir} ${at} +`, cost + w + wait + (back ? extra : 0), { id, run, dir, at, back, walk: w, wait, on: true }); } };
  boardAt(from, 0, 0, null);
  while (queue.length) {
    let k = 0; for (let i = 1; i < queue.length; i++) if (queue[i].cost < queue[k].cost) k = i;
    const s = queue[k]; queue[k] = queue.at(-1); queue.pop(); if (done.has(s.key)) continue; done.add(s.key);
    const here = LINES[s.id].st[s.at]; if (here === to && !s.on) return legs(s);
    const next = onward(s.id, s.run, s.dir, s.at); if (next !== null) push(`${s.id} ${s.run} ${s.dir} ${next}`, s.cost + minutes(s.id, s.run, s.dir, s.at), { id: s.id, run: s.run, dir: s.dir, at: next, back: s });
    if (s.on) continue;
    boardAt(here, null, s.cost, s); for (const [b, m] of NEAR[here]) b === to ? push('walk ' + b, s.cost + m, { ...s, at: s.at, on: false, foot: m, end: b, back: s }) : boardAt(b, m, s.cost, s);
    if (s.end !== undefined) return legs(s);
  }
  return null;
}
function legs(s) {
  let foot = 0; if (s.end !== undefined) { foot = s.foot; s = s.back; }
  const chain = []; for (let x = s; x; x = x.back) chain.unshift(x);
  const out = []; for (const x of chain) if (x.on) out.push({ id: x.id, run: x.run, dir: x.dir, from: x.at, to: x.at, stops: [], min: 0, walk: x.walk, wait: x.wait }); else { const l = out.at(-1); l.min += minutes(x.id, x.run, x.dir, l.to); l.to = x.at; l.stops.push(x.at); }
  out.foot = foot; return out;
}
/** Minutes for a whole journey, waiting and walking included. */
export const total = legs => Math.round(legs.reduce((n, l) => n + l.min + l.walk + l.wait, legs.foot || 0));
/** Whether two journeys are the same one. */
export const same = (a, b) => a.length === b.length && a.every((l, i) => l.id === b[i].id && l.to === b[i].to && l.run === b[i].run && l.dir === b[i].dir);

const flat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s\-’'・]/g, '');
// Spellings people use for the same sound: Shimbashi or shinbashi, Tokyo or toukyou.
const loose = t => flat(t).replace(/m(?=[bpm])/g, 'n').replace(/ou|oo|oh(?![aeiou])/g, 'o').replace(/uu/g, 'u');
/** Finds stations by kanji, kana, romaji or English. */
export function search(text) {
  const q = text.trim(); if (!q) return []; const hira = [...q].map(c => c >= 'ァ' && c <= 'ヶ' ? String.fromCharCode(c.charCodeAt(0) - 96) : c).join(''), e = loose(q), hit = [];
  STATIONS.forEach(([ja, kana, ro, en], i) => { const p = [ja.indexOf(q), kana.indexOf(hira), ...(/[a-z]/i.test(q) ? [loose(ro).indexOf(e), loose(en).indexOf(e)] : [])].filter(n => n >= 0); if (p.length) hit.push([Math.min(...p) * 100 + ja.length, i]); });
  return hit.sort((a, b) => a[0] - b[0]).slice(0, 8).map(h => h[1]);
}

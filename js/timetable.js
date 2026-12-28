// The timetable, shown in the character creator and in the notebook: which lessons you play, how long they take, and the optional 7th periods.
import * as M from './state.js';
import * as C from './content.js';
import { h } from './ui.js';
import { lengthRow } from './lessons.js';
import { clubPart } from './clubday.js';

const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const LIVE = new Set(C.CORE.filter(x => x[5]).map(x => x[0]));
/** Whether a subject has something to play yet. */
export const playable = id => LIVE.has(id);
const mins = id => playable(id) ? `about ${M.minutes(id)} min` : '';
/** set(change) makes a change, saves and draws the page again. */
export function timetable(set) {
  const s = M.S, L = s.lessons, by = Object.fromEntries(M.subjects(s).map(x => [x[0], x])), grid = M.timetable(s), rows = L.extras.length ? 7 : 6, name = h('p', { id: 'cell', role: 'status', className: 'note' }, 'Point at a lesson, or tap it, to see its name and time.');
  const tell = x => { name.textContent = `${x[2]} (${x[1]}), ${mins(x[0]) || 'nothing to play yet'}`; };
  const cell = (d, p) => {
    const x = by[grid[d][p]]; if (!x) return h('td', {}); const on = playable(x[0]) && M.plays(s, x[0], d, p), box = [x[4], L.english === 'show' && h('small', { lang: 'en' }, `(${C.BRIEF[x[0]]})`), playable(x[0]) && h('small', { lang: 'en', className: 'min' }, M.minutes(x[0]) + ' min')];
    return h('td', { className: L.days[d] ? '' : 'dim' }, playable(x[0]) ? h('button', { id: 't' + d + p, lang: 'ja', className: 'can', aria: { label: `${D[d]} period ${p + 1}, ${x[1]}, ${mins(x[0])}`, pressed: String(on) }, onmouseenter: () => tell(x), onfocus: () => tell(x), onclick: () => set(s => { s.lessons.cells[x[0] + d + p] = !on; }) }, box) : h('div', { className: 'auto', lang: 'ja', onmouseenter: () => tell(x) }, box));
  };
  const wide = (label, ja, id, key) => h('tr', { className: 'thin' }, h('th', {}), h('td', { colSpan: 5 }, h('button', { id: 'hr-' + id, aria: { pressed: String(!!L[key]) }, onclick: () => set(s => { s.lessons[key] = !s.lessons[key]; }) }, h('span', { lang: 'ja' }, ja), ` (${label})`, h('small', {}, L[key] ? ' you play some of these' : ' skipped'))));
  let n = 0, time = 0; grid.forEach((day, d) => { if (!L.days[d]) return; time += M.minutes('nihongo'); day.forEach((x, p) => { if (x && !(x === 'katei' && day[p - 1] === x) && playable(x) && M.plays(s, x, d, p)) { n++; time += M.minutes(x); } }); }); // cooking takes both its periods at once
  return [h('p', {}, `You play ${n} lesson${n === 1 ? '' : 's'} a week, and Japanese class every day: about ${Math.round(time / 5) * 5} minutes of lessons in all.`), lengthRow('', () => set(() => 0)),
    h('div', { className: 'ttkey' }, h('span', {}, h('i', { className: 'k on' }), 'You play it'), h('span', {}, h('i', { className: 'k off' }), 'Your character goes without you, tap to play it'), h('span', {}, h('i', { className: 'k none' }), 'Nothing to play there yet')), name,
    h('div', { className: 'scroll' }, h('table', { className: 'tt' }, h('thead', {}, h('tr', {}, h('th', {}), D.map((d, i) => h('th', { className: L.days[i] ? '' : 'dim' }, d)))), h('tbody', {}, wide('morning homeroom', '朝のホームルーム', 'am', 'homeroom'), Array.from({ length: rows }, (_, p) => h('tr', {}, h('th', {}, p + 1), D.map((_, d) => cell(d, p)))), wide('cleaning', '掃除', 'clean', 'cleaning'), wide('homeroom before you go home', '帰りのホームルーム', 'pm', 'homeroom')))),
    h('div', { className: 'row' }, [['show', 'English in brackets'], ['hover', 'English when I point']].map(([v, t]) => h('button', { id: 'en-' + v, aria: { pressed: String(L.english === v) }, onclick: () => set(s => { s.lessons.english = v; }) }, t))), seventhDays(set)];
}
/** One row for each optional subject: which day it's on. */
export function seventhDays(set) {
  const s = M.S, on = M.seventh(s), ids = Object.keys(on); if (!ids.length) return ''; const club = clubPart(s);
  return [h('h3', {}, '7th period, which day?'), ids.map(id => { const x = C.EXTRAS.find(e => e[0] === id); return h('div', { className: 'row' }, h('span', { className: 'grow' }, x[1], ' ', h('span', { lang: 'ja' }, x[2])), D.map((d, i) => h('button', { id: `x-${id}-${i}`, aria: { pressed: String(on[id] === i) }, onclick: () => set(s => M.moveSeventh(s, id, i)) }, d, club.days.includes(i) && h('small', {}, ' club')))); }),
    club.name && (club.days.some(d => Object.values(on).includes(d)) ? h('p', { className: 'note' }, `${club.name} club meets on ${club.days.map(d => D[d]).join(' and ')}. On a day with both, you go to the club straight after 7th period. Nobody minds.`) : h('p', { className: 'note' }, `${club.name} club meets on ${club.days.map(d => D[d]).join(' and ')}. No clash.`)),
    h('p', { className: 'note' }, 'Only students who chose the subject stay for it. It never costs you your club.')];
}
/** All of one subject on or off. */
export const playAll = (id, v) => s => { s.lessons.play[id] = v; for (const k in s.lessons.cells) if (k.replace(/\d+$/, '') === id) delete s.lessons.cells[k]; };

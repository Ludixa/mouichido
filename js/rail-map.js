// The rail map on screen: our own drawing, made from where the stations really are. Move it about, find a station, compare ways to get there.
// Nothing is copied from any railway's own map: the shape, colours and lettering are worked out in tools/build_rail.py.
import * as M from './state.js';
import { $, h } from './ui.js';
import { keep } from './resume.js';
import { STATIONS, LINES, LINKS, SIZE } from './rail-data.js';
import { plan, total, same, search, linesAt, toward } from './rail-plan.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, at, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
const big = i => linesAt(i).length + LINKS.filter(l => l[0] === i || l[1] === i).length;
const BIG = STATIONS.map((_, i) => big(i));
/** A station's name the way the player reads, with English beside it. */
export const nameOf = (i, both = true) => { const [ja, kana, , eng] = STATIONS[i]; return `${M.S.jp.script === 'kanji' ? ja : kana}${both ? ` (${eng})` : ''}`; };
export const chip = id => h('span', { className: 'railchip', style: `border-color:${LINES[id].c}` }, h('b', { lang: 'ja' }, LINES[id].ja), ' ', h('small', {}, LINES[id].en));

let art;   // the drawing itself is made once and used again
function drawing() {
  if (art) return art;
  const at = i => [STATIONS[i][5], STATIONS[i][6]], ways = {}, lines = s('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  for (const [id, l] of Object.entries(LINES)) l.st.forEach((a, i) => { const b = l.st[i + 1] ?? (l.loop ? l.st[0] : null); if (b === null) return; const k = a < b ? `${a} ${b}` : `${b} ${a}`; (ways[k] ||= []).includes(id) || ways[k].push(id); });
  // Lines that run together are drawn side by side.
  for (const [k, ids] of Object.entries(ways)) { const [a, b] = k.split(' ').map(Number), [x1, y1] = at(a), [x2, y2] = at(b), d = Math.hypot(x2 - x1, y2 - y1) || 1; ids.forEach((id, n) => { const o = (n - (ids.length - 1) / 2) * 5, dx = -(y2 - y1) / d * o, dy = (x2 - x1) / d * o; lines.append(s('path', { d: `M${x1 + dx} ${y1 + dy}L${x2 + dx} ${y2 + dy}`, stroke: LINES[id].c, 'stroke-width': 4.5, 'data-line': id })); }); }
  const joins = s('g', { stroke: '#23264a', 'stroke-width': 7, 'stroke-linecap': 'round' }), inner = s('g', { stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' });
  for (const [a, b] of LINKS) { const p = [...at(a), ...at(b)], q = { x1: p[0], y1: p[1], x2: p[2], y2: p[3] }; joins.append(s('line', q)); inner.append(s('line', q)); }
  const dots = s('g', {}), names = s('g', { class: 'names' });
  STATIONS.forEach((st, i) => {
    const [x, y] = at(i), r = BIG[i] > 2 ? 6.5 : BIG[i] > 1 ? 5.5 : 3.6;
    dots.append(s('circle', { cx: x, cy: y, r, fill: '#fff', stroke: BIG[i] > 1 ? '#23264a' : LINES[linesAt(i)[0]].c, 'stroke-width': BIG[i] > 1 ? 2.4 : 2, 'data-s': i }));
  });
  return art = { lines, joins, inner, dots, names };
}
/** Which names fit at this size, biggest stations first, and on which side of their dot. */
function placeNames(names, view, zoom, must) {
  const size = 12 / zoom, taken = [], out = [], label = i => M.S.jp.script === 'kanji' ? STATIONS[i][0] : M.S.jp.script === 'kana' ? STATIONS[i][1] : STATIONS[i][3], wide = M.S.jp.script === 'romaji' ? .58 : 1.02;
  const all = STATIONS.map((st, i) => i).filter(i => { const [x, y] = [STATIONS[i][5], STATIONS[i][6]]; return x > view[0] - 40 && x < view[0] + view[2] + 40 && y > view[1] - 20 && y < view[1] + view[3] + 20; }).sort((a, b) => must.includes(b) - must.includes(a) || BIG[b] - BIG[a]);
  for (const i of all) if (must.includes(i) || BIG[i] > 1 || zoom > 1.15) {
    const x = STATIONS[i][5], y = STATIONS[i][6], w = label(i).length * size * wide, gap = 8, spots = [[x + gap, y - size / 2], [x - gap - w, y - size / 2], [x - w / 2, y - gap - size], [x - w / 2, y + gap - 1], [x + gap - 2, y - gap - size + 2], [x + gap - 2, y + gap - 3]];
    const free = spots.find(([a, b]) => !taken.some(([c, d, e, f]) => a < c + e && a + w > c && b < d + f && b + size > d)); if (!free && !must.includes(i)) continue;
    const [a, b] = free || spots[0]; taken.push([a, b, w, size]); out.push(s('text', { x: a, y: b + size * .86, 'font-size': size, 'data-s': i, ...(must.includes(i) ? { class: 'must' } : {}) }, label(i)));
  }
  names.replaceChildren(...out);
}

/** The steps of a journey, in words the signs use. */
export function strip(legs, at = -1) {
  return h('ol', { className: 'railsteps' }, legs.map((l, n) => { const L = LINES[l.id], st = L.st, end = st[l.to], kind = L.runs.length > 1 ? `${L.runs[l.run].ja} ${L.runs[l.run].en.toLowerCase()}, ` : '';
    return h('li', { aria: n === at ? { current: 'step' } : {}, style: `border-color:${L.c}` }, h('div', {}, chip(l.id)), h('small', {}, `${kind}for `, h('span', { lang: 'ja' }, toward(l.id, l.dir, l.from).join('・')), `, ${l.stops.length} ${l.stops.length > 1 ? 'stops' : 'stop'}, ${Math.max(1, Math.round(l.min))} min`), h('div', {}, n === legs.length - 1 ? 'Get off at ' : 'Change at ', h('b', { lang: 'ja' }, nameOf(end)), legs[n + 1] && LINES[legs[n + 1].id].st[legs[n + 1].from] !== end ? [', and walk to ', h('b', { lang: 'ja' }, nameOf(LINES[legs[n + 1].id].st[legs[n + 1].from]))] : '')); }));
}
const about = i => [...linesAt(i)].map(chip);

/** Opens the map. here: the station you're at. Resolves with { to, how: 'show' or 'listen' or 'skip' }, or null if it was closed.
    note(i): what's known about a station. home: where home is. late: true if it's too late for anywhere but home. */
export const openMap = (kit, opts) => keep('railmap', () => show(opts));
function show({ here, note, home, late, seen = {}, clock }) {
  return new Promise(done => {
    const box = $('card'), A = drawing(), marks = s('g', {}), over = s('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const svg = s('svg', { class: 'railsvg', role: 'img', 'aria-label': `Rail map. You are at ${STATIONS[here][3]}. Use the search box to choose a station.` }, A.lines, over, A.joins, A.inner, A.dots, marks, A.names);
    const side = h('div', { className: 'railside' }), find = h('input', { type: 'text', id: 'railfind', autocomplete: 'off', placeholder: '駅名、えき、eki, station', aria: { label: 'Find a station' } }), hits = h('div', { className: 'railhits' });
    let zoom = 1, cx = STATIONS[here][5], cy = STATIONS[here][6], to = null, routes = [], pick = 0;
    const end = v => { stopWatching(); document.onkeydown = null; box.hidden = true; box.classList.remove('wide'); box.replaceChildren(); done(v); };
    const size = () => { const r = svg.getBoundingClientRect(); return [r.width || 600, r.height || 400]; };
    const base = () => { const [w, H] = size(); return Math.min(w / SIZE[0], H / SIZE[1]); };
    function draw() {
      const [w, H] = size(), k = zoom, vw = w / k, vh = H / k; cx = Math.max(0, Math.min(SIZE[0], cx)); cy = Math.max(0, Math.min(SIZE[1], cy)); const v = [cx - vw / 2, cy - vh / 2, vw, vh];
      svg.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' ')); placeNames(A.names, v, k, [here, ...(to === null ? [] : [to]), ...(routes[pick]?.legs || []).flatMap(l => [LINES[l.id].st[l.from], LINES[l.id].st[l.to]])]);
    }
    function mark() {
      const dot = (i, c, r) => s('circle', { cx: STATIONS[i][5], cy: STATIONS[i][6], r, fill: c, stroke: '#fff', 'stroke-width': 2.5, 'data-s': i });
      marks.replaceChildren(...Object.keys(seen).map(i => s('circle', { cx: STATIONS[i][5], cy: STATIONS[i][6], r: 2.4, fill: '#d3344e', 'data-s': i })), dot(home, '#f3c23b', 7), dot(here, '#d3344e', 8), ...(to === null ? [] : [dot(to, '#2b3560', 8)]));
      over.replaceChildren(); const r = routes[pick]; for (const l of [A.lines, A.dots]) l.setAttribute('opacity', r ? .28 : 1); if (!r) return;
      for (const l of r.legs) { const L = LINES[l.id], pts = []; for (let i = l.from, n = L.st.length; ; i = (i + l.dir + n) % n) { pts.push(L.st[i]); if (i === l.to) break; } over.append(s('path', { d: 'M' + pts.map(i => `${STATIONS[i][5]} ${STATIONS[i][6]}`).join('L'), stroke: L.c, 'stroke-width': 8 })); marks.append(...l.stops.map(i => s('circle', { cx: STATIONS[L.st[i]][5], cy: STATIONS[L.st[i]][6], r: 3.6, fill: '#fff', stroke: '#23264a', 'stroke-width': 1.6, 'data-s': L.st[i] }))); }
    }
    function choose(i, move) {
      hits.replaceChildren(); to = i === here ? null : i; pick = 0; routes = [];
      if (to !== null) { const a = plan(here, to), b = plan(here, to, true); routes = [{ t: 'Quickest', legs: a }]; if (!same(a, b) && b.length < a.length) routes.push({ t: 'Fewest changes', legs: b }); }
      if (to !== null) { const xs = [STATIONS[here][5], STATIONS[to][5]], ys = [STATIONS[here][6], STATIONS[to][6]], [w, H] = size(); cx = (xs[0] + xs[1]) / 2; cy = (ys[0] + ys[1]) / 2; if (move) zoom = Math.max(.35, Math.min(2.4, .8 * Math.min(w / (Math.abs(xs[0] - xs[1]) + 90), H / (Math.abs(ys[0] - ys[1]) + 70)))); }
      mark(); draw(); panel();
    }
    function panel() {
      if (to === null) { side.replaceChildren(h('p', { className: 'crumb' }, `${clock ? clock + '. ' : ''}You are here:`), h('h2', { lang: 'ja' }, nameOf(here)), h('div', { className: 'railchips' }, about(here)), h('p', {}, late ? 'It’s getting late. Time to head home.' : 'Tap any station, or type its name.'), h('p', { className: 'note' }, 'Red is where you are, yellow is home, and small red dots are places you’ve been.'),
        h('div', { className: 'row' }, home !== here && h('button', { id: 'railhome', className: late ? 'go' : '', onclick: () => choose(home, true) }, 'Way home'), h('button', { id: 'railshut', onclick: () => end(null) }, 'Close the map'))); return; }
      const no = late && to !== home, r = routes[pick], n = r.legs.length - 1, m = total(r.legs);
      side.replaceChildren(...[h('h2', { lang: 'ja' }, nameOf(to)), h('p', {}, note(to)), seen[to] && h('p', { className: 'note' }, '✓ You’ve been here.'),
        routes.length > 1 && h('div', { className: 'row' }, routes.map((x, i) => h('button', { id: 'route' + i, aria: { pressed: String(i === pick) }, onclick: () => { pick = i; mark(); draw(); panel(); } }, `${x.t}: ${total(x.legs)} min`))),
        h('p', {}, h('b', {}, n < 0 ? `About ${m} minutes on foot. It’s joined on to this station.` : `About ${m} minutes, ${n ? `${n} ${n > 1 ? 'changes' : 'change'}` : 'no changes'}`)),
        n >= 0 && h('details', { open: M.S.jp.hints }, h('summary', {}, 'How to get there'), strip(r.legs), r.legs.foot ? h('p', { className: 'note' }, `Then ${r.legs.foot} minutes on foot.`) : ''),
        no ? h('p', {}, 'It’s too late to go there today. Time to head home.') : h('div', { className: 'railgo' }, h('button', { id: 'railshow', className: 'go', onclick: () => end({ to, how: 'show', few: pick }) }, h('b', {}, 'Go, with this route in hand')), h('button', { id: 'raillisten', onclick: () => end({ to, how: 'listen', few: pick }) }, h('b', {}, 'Go, and ask the way'), h('small', {}, 'The staff tell you which lines to take')), h('button', { id: 'railskip', onclick: () => end({ to, how: 'skip', few: pick }) }, 'Take me there')),
        h('div', { className: 'row' }, h('button', { id: 'railback', onclick: () => choose(here) }, 'Choose somewhere else'), h('button', { id: 'railshut', onclick: () => end(null) }, 'Close the map'))].filter(Boolean)); side.scrollTop = 0;
    }
    find.oninput = () => hits.replaceChildren(...search(find.value).map(i => h('button', { onclick: () => { find.value = ''; choose(i, true); } }, h('span', { lang: 'ja' }, STATIONS[i][0]), ' ', h('small', {}, `${STATIONS[i][1]} ${STATIONS[i][3]}`))));
    find.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) hits.firstChild?.click(); };
    // Move it with a finger or the mouse, zoom with the wheel, two fingers or the buttons.
    const held = new Map(); let moved = 0, gap = 0; const scale = (k, px, py) => { const [w, H] = size(), low = Math.min(.9, base() * .95), z = Math.max(low, Math.min(3.2, zoom * k)), dx = (px ?? w / 2) - w / 2, dy = (py ?? H / 2) - H / 2; cx += dx / zoom - dx / z; cy += dy / zoom - dy / z; zoom = z; draw(); };
    svg.onpointerdown = e => { held.set(e.pointerId, [e.clientX, e.clientY]); moved = held.size > 1 ? 99 : 0; gap = 0; svg.setPointerCapture?.(e.pointerId); };
    svg.onpointermove = e => { const was = held.get(e.pointerId); if (!was) return; const now = [e.clientX, e.clientY]; if (held.size === 1) { moved += Math.abs(now[0] - was[0]) + Math.abs(now[1] - was[1]); if (moved > 5) { cx -= (now[0] - was[0]) / zoom; cy -= (now[1] - was[1]) / zoom; draw(); } } held.set(e.pointerId, now); if (held.size === 2) { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = svg.getBoundingClientRect(); if (gap) scale(d / gap, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); gap = d; } };
    const up = e => { const tap = held.size === 1 && moved <= 8 && held.has(e.pointerId); held.delete(e.pointerId); gap = 0; if (!tap || e.type !== 'pointerup') return; const r = svg.getBoundingClientRect(), x = cx + (e.clientX - r.left - r.width / 2) / zoom, y = cy + (e.clientY - r.top - r.height / 2) / zoom; let best = null, near = 22 / zoom; const on = document.elementFromPoint(e.clientX, e.clientY)?.dataset?.s; STATIONS.forEach((q, i) => { const d = Math.hypot(q[5] - x, q[6] - y); if (d < near) { near = d; best = i; } }); if (on !== undefined && best === null) best = +on; if (best !== null) choose(best); };
    svg.onpointerup = up; svg.onpointercancel = up; svg.onwheel = e => { e.preventDefault(); const r = svg.getBoundingClientRect(); scale(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - r.left, e.clientY - r.top); };
    const watch = new ResizeObserver(() => draw()), stopWatching = () => watch.disconnect();
    box.classList.add('wide'); box.hidden = false;
    box.replaceChildren(h('div', { className: 'sheet rail' }, h('div', { className: 'railtop' }, h('h2', { lang: 'ja' }, '路線図 ', h('small', { lang: 'en' }, 'Rail map')), h('div', { className: 'railsearch' }, find, hits)), h('div', { className: 'railpic' }, svg, h('div', { className: 'railzoom' }, h('button', { aria: { label: 'Zoom in' }, onclick: () => scale(1.35) }, '+'), h('button', { aria: { label: 'Zoom out' }, onclick: () => scale(1 / 1.35) }, '−'), h('button', { aria: { label: 'Show the whole map' }, title: 'The whole map', onclick: () => { cx = SIZE[0] / 2; cy = SIZE[1] / 2; zoom = base() * .95; draw(); } }, '□'))), side));
    zoom = Math.max(1.05, base() * 1.6); mark(); panel(); watch.observe(svg); draw(); side.querySelector('button')?.focus({ preventScroll: true });
  });
}

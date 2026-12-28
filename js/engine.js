// Walking around: draws a map, moves the player, and says when they reach the right place.
import { MAPS, SIGNS, painted, blocked, train, nowSeason } from './maps.js';
import { frame } from './sprite.js';
import { person, world as look } from './people.js';
import { profile } from './profile.js';
import { $ } from './ui.js';
import { scene, play } from './sound.js';
import { catching } from './resume.js';
import { show, hide, wordsIn } from './bubble.js';
import { S } from './state.js';
const T = 32, DIR = [[0, -1], [-1, 0], [0, 1], [1, 0]], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const world = { map: 'home', people: [], light: 'day', rain: false, trainAt: null, trainOpen: false };
const me = { i: 0, j: 0, x: 0, y: 0, dir: 2, step: 0, ch: null }, keys = new Set();
let path = [], goal = null, busy = true, last = 0, then = null, started = false, bump = null;
const spot = (m, s) => Array.isArray(s) ? s : MAPS[m].spots[s] || [2, 2];
/** Moves everyone to a place. people: [who, spot, facing, dress]. */
export function place(map, at, { people = [], light = 'day', dress = 'uniform', rain = false, dir = 0 } = {}) {
  const inside = MAPS[map].feet || (map === 'home' ? 'home' : MAPS[map].indoor && map !== 'konbini' ? 'school' : 'out'), [i, j] = spot(map, at);
  Object.assign(world, { map, light, rain, trainAt: null }); look.dress = dress; look.worn = Object.fromEntries(people.map(([who, , , wear = dress]) => [who, wear])); Object.assign(me, { i, j, x: i * T, y: j * T, dir, ch: person('me', inside, dress) });
  world.people = people.map(([who, s, d = 2, wear = dress]) => { const [a, b] = spot(map, s); return { who, i: a, j: b, dir: d, ch: person(who, inside, wear), off: Math.random() * 4000 }; });
  rail++; doors = null; path = []; goal = null; busy = true; start(); scene(map, light, rain, !!MAPS[map].indoor); $('place').textContent = `${MAPS[map].ja} (${MAPS[map].name})`;
}
/** Lets the player walk. Resolves when they reach the spot, or talk to the person, named. */
export function walkTo(target, text, small) {
  busy = false; const who = world.people.find(p => p.who === target); goal = who || (([i, j]) => ({ i, j }))(spot(world.map, target)); bump = small;
  $('goal').hidden = false; $('goaltext').textContent = text; $('skip').textContent = 'Take me there'; canvas().focus({ preventScroll: true });
  return new Promise(r => then = () => { busy = true; path = []; goal = null; $('goal').hidden = true; keys.clear(); r(); });
}
let doors = null;
/** Free walking. exits: [{ id, at: spot or [x, y], label }]. Resolves with the id of the exit the player steps on, or null if they press "Go somewhere". */
export function roam(exits, onPerson, text = 'Look around. Step on a marker to leave.') {
  busy = false; goal = null; bump = onPerson; const here = world.map; $('goal').hidden = false; $('goaltext').textContent = text; $('skip').textContent = 'Go somewhere'; canvas().focus({ preventScroll: true });
  return new Promise(r => { doors = { at: exits.map(e => ({ ...e, xy: spot(here, e.at) })), left: false, out: id => { doors = null; busy = true; path = []; keys.clear(); $('goal').hidden = true; r(id); } }; });
}
/** Puts the player where a walk would have ended, when the story catches up after being closed. */
export function jump(target) { const p = world.people.find(p => p.who === target); let [i, j] = p ? [p.i, p.j] : spot(world.map, target); if (p) { const d = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([a, b]) => !taken(i + a, j + b)); if (d) { i += d[0]; j += d[1]; } } Object.assign(me, { i, j, x: i * T, y: j * T }); if (p) face(p); }
export const skipWalk = () => { if (busy) return; if (doors) doors.out(null); else { if (goal) jump(goal.who || [goal.i, goal.j]); then?.(); } };
const canvas = () => $('world');
const taken = (i, j) => blocked(world.map, i, j) || world.people.some(p => p.i === i && p.j === j);
/** The way to a tile, or next to whatever stands on it. Goes round the ways out, so a click across the map doesn't walk you off it. */
function route(i, j, round = !!doors) {
  const key = (a, b) => a + ',' + b, from = { [key(me.i, me.j)]: null }, q = [[me.i, me.j]], want = taken(i, j) ? (a, b) => Math.abs(a - i) + Math.abs(b - j) === 1 : (a, b) => a === i && b === j;
  while (q.length) { const [a, b] = q.shift(); if (want(a, b)) { const out = []; let k = key(a, b); while (from[k]) { const [p, d] = from[k]; out.unshift(d); k = p; } return out; } DIR.forEach(([x, y], d) => { const n = key(a + x, b + y); if (!(n in from) && !taken(a + x, b + y) && !(round && n !== key(i, j) && doors.at.some(e => e.xy[0] === a + x && e.xy[1] === b + y))) { from[n] = [key(a, b), d]; q.push([a + x, b + y]); } }); }
  return round ? route(i, j, false) : null;
}
const next = p => Math.abs(p.i - me.i) + Math.abs(p.j - me.j) === 1;
function face(p) { me.dir = p.i < me.i ? 1 : p.i > me.i ? 3 : p.j < me.j ? 0 : 2; if (p.ch) p.dir = [2, 3, 0, 1][me.dir]; }
function meet(p) { face(p); if (p === goal) then(); else if (bump && p.ch) { const b = busy; busy = true; keys.clear(); path = []; Promise.resolve(bump(p.who)).then(() => busy = b); } }
let wantPerson = null;
function use() { if (busy) return; const p = world.people.find(next); if (p) meet(p); else if (goal && !goal.ch && goal.i === me.i && goal.j === me.j) then(); }
let view = { cx: 0, cy: 0, z: 2 };
function start() {
  if (started) return; started = true; const cv = canvas();
  const K = { arrowup: 0, w: 0, arrowleft: 1, a: 1, arrowdown: 2, s: 2, arrowright: 3, d: 3 };
  addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName) || $('game').hidden || busy || !$('who').hidden) return; const k = e.key.toLowerCase(); if (k in K) { keys.add(K[k]); path = []; wantPerson = null; e.preventDefault(); } else if ((k === ' ' || k === 'enter' || k === 'e') && e.target.tagName !== 'BUTTON') { use(); e.preventDefault(); } });
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k in K) keys.delete(K[k]); }); addEventListener('blur', () => keys.clear());
  // A click on someone opens their card, and "Go and talk" there walks over to them. Whoever the arrow points at is walked to straight away.
  cv.addEventListener('pointerdown', e => { if (busy && $('talk').hidden) return; const r = cv.getBoundingClientRect(), i = Math.floor(((e.clientX - r.left) / view.z + view.cx) / T), j = Math.floor(((e.clientY - r.top) / view.z + view.cy) / T); const p = world.people.find(p => p.i === i && (p.j === j || p.j === j + 1)); if (p && p !== goal) { keys.clear(); profile(p.who, { talk: !busy && bump ? () => { if (next(p)) return meet(p); wantPerson = p; path = route(p.i, p.j) || []; canvas().focus({ preventScroll: true }); } : null }); return; } if (busy) return; wantPerson = p || null; if (p && next(p)) { meet(p); return; } path = route(p ? p.i : i, p ? p.j : j) || []; });
  // Signs: point at one (or hold a finger on it) to see what it says.
  let over = null; cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(), a = (e.clientX - r.left) / view.z + view.cx, b = (e.clientY - r.top) / view.z + view.cy, s = S.jp.hover === 'off' ? null : (SIGNS[world.map] || []).findLast(s => a >= s[1] - 2 && a <= s[1] + s[3] + 2 && b >= s[2] - 2 && b <= s[2] + s[4] + 2);
    if (s === over) return; over = s; hide(); if (!s) return; const ws = (s[0].match(/[ぁ-ゖァ-ヺー々〆一-龥]+/g) || []).flatMap(t => wordsIn(t) || []).filter(w => w.length > 1); if (!ws.length) return;
    const all = k => ws.map(w => w[k]).filter(Boolean).join(k === 1 ? '' : ' '), z = view.z; show({ left: r.left + (s[1] - view.cx) * z, top: r.top + (s[2] - view.cy) * z, width: s[3] * z, bottom: r.top + (s[2] + s[4] - view.cy) * z }, ws.length === 1 ? ws[0] : [s[0], all(1), all(2), ws.map(w => w[3]).filter(Boolean).join(' + ')]);
  });
  cv.addEventListener('pointerleave', () => { if (over) { over = null; hide(); } });
  requestAnimationFrame(loop);
}
function step(dt) {
  const tx = me.i * T, ty = me.j * T, v = 118 * dt; let moving = me.x !== tx || me.y !== ty;
  if (moving) { me.x += Math.max(-v, Math.min(v, tx - me.x)); me.y += Math.max(-v, Math.min(v, ty - me.y)); moving = true; }
  if (me.x === tx && me.y === ty && !busy) {
    if (doors) { const d = doors.at.find(d => d.xy[0] === me.i && d.xy[1] === me.j); if (!d) doors.left = true; else if (doors.left) { doors.out(d.id); return false; } }
    if (goal && !goal.ch && goal.i === me.i && goal.j === me.j) { then(); return false; }
    if (wantPerson && !path.length && next(wantPerson)) { const p = wantPerson; wantPerson = null; meet(p); return false; }
    const held = [...keys].pop(), d = path.length ? path.shift() : held;
    if (d !== undefined) { me.dir = d; const i = me.i + DIR[d][0], j = me.j + DIR[d][1]; if (!taken(i, j)) { me.i = i; me.j = j; moving = true; } else { const p = world.people.find(p => p.i === i && p.j === j); if (p && p === goal) meet(p); path = []; } }
  }
  me.step = moving ? me.step + dt * 10 : 0; return moving;
}
const drops = Array.from({ length: 90 }, () => [Math.random(), Math.random(), .7 + Math.random() * .6]);
function loop(now) {
  requestAnimationFrame(loop); const cv = canvas(), cw = cv.clientWidth, ch = cv.clientHeight, dt = Math.min(.05, (now - last) / 1000); last = now; if (!cw || $('game').hidden || !me.ch) return;
  step(dt); const m = MAPS[world.map], bg = painted(world.map), z = Math.max(1.25, Math.min(3, Math.round(Math.max(ch / (10.5 * T), cw / (m.w * T)) * 4) / 4)), w = Math.ceil(cw / z), hh = Math.ceil(ch / z);
  if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; const lim = (v, size, full) => full <= size ? (full - size) / 2 : Math.max(0, Math.min(full - size, v)), cx = Math.round(lim(me.x + 16 - w / 2, w, bg.width)), chat = !$('talk').hidden, free = chat ? Math.max(3 * T, $('talk').offsetTop / z) : hh, cy = Math.round(chat ? Math.max(0, Math.min(me.y + 8 - free * .55, bg.height - free)) : lim(me.y - hh / 2, hh, bg.height)); view = { cx, cy, z };
  x.fillStyle = m.indoor ? '#2a2334' : m.stop || world.map === 'platform' ? '#5d6172' : '#8fcb6b'; x.fillRect(0, 0, w, hh); if (!m.indoor && cy < 0) { x.fillStyle = '#a9dcf5'; x.fillRect(0, 0, w, -cy); }
  x.save(); x.translate(-cx, -cy); x.drawImage(bg, 0, 0); if (world.trainAt !== null) train(x, world.trainAt, world.trainOpen);
  if (goal) { const a = goal.i * T + 16, b = goal.j * T + (goal.ch ? -34 : 6) + (calm ? 0 : Math.sin(now / 220) * 3); if (!goal.ch) { x.fillStyle = '#d3344e55'; x.beginPath(); x.ellipse(a, goal.j * T + 22, 13, 6, 0, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.moveTo(a - 9, b - 13); x.lineTo(a + 9, b - 13); x.lineTo(a, b + 1); x.fill(); x.fillStyle = '#d3344e'; x.beginPath(); x.moveTo(a - 6, b - 11); x.lineTo(a + 6, b - 11); x.lineTo(a, b - 2); x.fill(); }
  if (doors) for (const d of doors.at) { const a = d.xy[0] * T + 16, b = d.xy[1] * T; if (a < cx - 16 || a > cx + w + 16) continue; x.fillStyle = '#d3344e55'; x.beginPath(); x.ellipse(a, b + 22, 13, 6, 0, 0, 7); x.fill(); if (d.label) { x.font = '12px "DotGothic16",sans-serif'; const tw = Math.ceil(x.measureText(d.label).width) + 12, lx = Math.max(cx + 2, Math.min(cx + w - tw - 2, a - tw / 2)); x.fillStyle = '#2b3560'; x.fillRect(lx, b - 14, tw, 18); x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(d.label, lx + 6, b - 4); } }
  const all = [...world.people.map(p => ({ ch: p.ch, x: p.i * T, y: p.j * T, dir: p.dir, col: 0, off: p.off, small: /^young/.test(p.who) })), { ch: me.ch, x: me.x, y: me.y, dir: me.dir, col: me.step ? 1 + Math.floor(me.step) % 8 : 0, off: 0 }].sort((a, b) => a.y - b.y);
  for (const p of all) { x.fillStyle = '#23264a30'; x.beginPath(); x.ellipse(p.x + 16, p.y + 27, 12, 4, 0, 0, 7); x.fill(); x.drawImage(frame(p.ch, p.dir, p.col, look.wear, !calm && !p.col && (now + p.off) % 4300 < 130 ? 'closed' : ''), Math.round(p.x) - 16 + (p.small ? 5 : 0), Math.round(p.y) - 34 + (p.small ? 9 : 0), p.small ? 54 : 64, p.small ? 54 : 64); }
  for (const [a, b, ow, oh] of m.over || []) x.drawImage(bg, a, b, ow, oh, a, b, ow, oh);   // gates people walk under
  x.restore();
  const tint = m.indoor ? { evening: '#ffb45c14', night: '#1c245044' }[world.light] : { evening: '#ff8a3c38', night: m.lit ? '#141a4a30' : '#141a4a88' }[world.light]; if (tint) { x.fillStyle = tint; x.fillRect(0, 0, w, hh); }
  if (nowSeason() === 'snow' && !m.indoor) { x.fillStyle = '#ffffff'; for (const d of drops) { if (!calm) { d[1] += dt * .12 * d[2]; if (d[1] > 1) { d[1] = 0; d[0] = Math.random(); } } x.fillRect(Math.round(d[0] * w + Math.sin(d[1] * 9 + d[0] * 20) * 6), Math.round(d[1] * hh), 2, 2); } } else if (world.rain && !m.indoor) { x.fillStyle = '#4a5a8a30'; x.fillRect(0, 0, w, hh); x.fillStyle = '#dcebfa99'; for (const d of drops) { if (!calm) { d[1] += dt * 1.5 * d[2]; if (d[1] > 1) { d[1] = 0; d[0] = Math.random(); } } x.fillRect(Math.round(d[0] * w), Math.round(d[1] * hh), 1, 7); } }
}
/** Slides the train in, or away. */
let rail = 0;
export function trainMove(from, to, ms) { const mine = ++rail; play(from > 900 ? 'train-in' : 'train-out'); return new Promise(r => { if (calm || catching()) { world.trainAt = to; r(); return; } const t0 = performance.now(); const f = n => { if (mine !== rail) { r(); return; } const k = Math.min(1, (n - t0) / ms), e = to > from && to > 900 || from < to && to >= 1000 ? k * k : 1 - (1 - k) ** 2; world.trainAt = from + (to - from) * e; if (k < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); }

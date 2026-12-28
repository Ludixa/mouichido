// Music, the school bell and everyday sounds. Voices are in audio.js, and always come first: everything here drops low while someone speaks.
// Files are in sound/ (made by tools/build_sound.py) and are only loaded when a place first needs them.
import { S } from './state.js';
import { catching } from './resume.js';
import { MUSIC_KIND } from './config.js';

/** What plays where: [music, background sound]. Platforms and trains have no music, so announcements are easy to hear. */
const PLACE = {
  title: ['park', 'birds'], home: ['home'], town: ['town', 'street'], lane: ['town', 'birds'], route: ['town', 'birds'],
  gate: ['school', 'birds'], hall: ['school'], class: ['school'], clubs: ['school'], roof: ['school', 'birds'], kitchen: ['school'], library: ['cafe'],
  konbini: ['shop'], drug: ['shop'], clothes: ['shop'], games: ['city'], books: ['cafe'], antique: ['cafe'], cafe: ['cafe'], ramen: ['ramen'], sento: ['sento'],
  park: ['park', 'birds'], garden: ['park', 'birds'], ueno: ['park', 'birds'], shrine: ['shrine', 'birds'], meiji: ['shrine', 'birds'], asakusa: ['shrine', 'street'],
  nishiogi: ['city', 'street'], ogikubo: ['city', 'street'], asagaya: ['city', 'street'], koenji: ['city', 'street'], nakano: ['city', 'street'], shibuya: ['city', 'street'],
  shimokita: ['city', 'street'], shinjuku: ['city', 'street'], harajuku: ['city', 'street'], akihabara: ['city', 'street'], odaiba: ['park', 'birds'], tokyotower: ['city', 'birds'], skytree: ['city', 'street'], stadium: [null, 'street'],
  kamakura: ['shrine', 'birds'], yokohama: ['city', 'street'], nikko: ['shrine', 'birds'], matsuri: ['evening', 'street'], records: ['cafe'], retro: ['shop'], purikura: ['shop'], karaoke: [null], cinema: ['cafe'], bowling: ['shop'], museum: ['cafe'], aquarium: ['sento'], towerdeck: ['cafe'], skydeck: ['cafe'], bakery: ['cafe'],
  tr_tokyo: ['city'], tr_shinkansen: [null, 'carriage'], tr_kyoto: ['city', 'street'], tr_coach: [null, 'street'], tr_inn: ['sento'], tr_room: ['home'],
  tr_nara: ['park', 'birds'], tr_buddha: ['shrine'], tr_castle: ['park', 'birds'], tr_dotonbori: ['city', 'street'], tr_kiyomizu: ['shrine', 'birds'], tr_inari: ['shrine', 'birds'], tr_bamboo: ['shrine', 'birds'],
  tr_bridge: ['park', 'birds'], tr_nijo: ['shrine'], tr_sweets: ['cafe'], tr_kinkaku: ['shrine', 'birds'], tr_arcade: ['shop', 'street'], tr_river: ['park'],
  tr_view: ['shrine', 'birds'], tr_ice: ['shrine', 'birds'], tr_moss: ['shrine'], tr_lion: ['shrine', 'birds'], tr_monkeys: ['shrine', 'birds'], tr_faces: ['shrine', 'birds'], tr_navel: ['shrine', 'birds'], tr_delta: ['park', 'birds'],
  tn_train: [null, 'carriage'], tn_hachinohe: ['evening', 'street'], tn_shop: ['shop'], tn_aomori: ['evening', 'street'], tn_akita: ['evening', 'street'], tn_plaza: ['city', 'street'], tn_smoke: ['park', 'birds'], tn_omagari: ['evening', 'street'],
  su_tanabata: ['shop', 'street'], su_awa: ['evening', 'street'], su_ice: ['cafe'], ja_rink: ['city', 'street'],
  platform: [null, 'street'], carriage: [null, 'carriage'],
};
const SCHOOL = ['hall', 'class', 'clubs', 'library', 'kitchen'];
/** Background sounds, as a share of the sounds volume. */
const LEVEL = { birds: .3, street: .3, carriage: .5, rain: .6, fry: .4 };
/** Effects that stop when somebody starts speaking, instead of only getting quieter. */
const GIVEWAY = ['bell', 'bell-short', 'chime-depart', 'star'];

let ctx = null, bus = {}, here = null, mood = null, lesson = false, extra = null, talking = false, mic = false, rest = 0;
const buffers = {}, tracks = {}, layers = {}, live = new Set(), wanted = new Set();
const file = n => fetch(`sound/${n}.${n.startsWith('music-') ? MUSIC_KIND : 'mp3'}`).then(r => { if (!r.ok) throw Error(r.status); return r; });
const curve = v => (v / 100) ** 1.6;   // so the middle of a slider sounds like the middle
const glide = (p, v, s = .3) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + s); };

function open() {
  if (ctx || !globalThis.AudioContext) return !!ctx;
  ctx = new AudioContext(); for (const k of ['music', 'back', 'effects']) { bus[k] = ctx.createGain(); bus[k].gain.value = 0; bus[k].connect(ctx.destination); }
  // Browsers only allow sound after the player has clicked or pressed something.
  const wake = () => { if (ctx.state !== 'running' && !document.hidden) ctx.resume(); if (S.sound.on) for (const n of wanted) tracks[n]?.el.play().catch(() => 0); };
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ctx.suspend(); for (const t of Object.values(tracks)) t.el.pause(); } else wake(); });
  document.addEventListener('mic', e => { mic = e.detail; mix(.15); });
  mix(0); return true;
}
/** Sets every volume. Call it after a setting changes. */
export function mix(s = .3) {
  if (!ctx) return; const v = S.sound, on = v.on && !mic ? 1 : 0, low = talking ? 1 : 0;
  glide(bus.music.gain, on * curve(v.music) * (low ? .16 : 1), s); glide(bus.back.gain, on * curve(v.effects) * (low ? .3 : 1), s); glide(bus.effects.gain, on * curve(v.effects) * (low ? .35 : 1), s);
}
/** audio.js calls this when a voice starts and stops. */
export function voice(on) {
  clearTimeout(rest); if (!on) { rest = setTimeout(() => { talking = false; mix(.9); }, 500); return; }
  talking = true; mix(.15); for (const x of live) if (GIVEWAY.includes(x.name)) hushOne(x, .5);
}
const hushOne = (x, s) => { live.delete(x); glide(x.gain.gain, 0, s); x.src.stop(ctx.currentTime + s); };

/* ---- effects ---- */
const buffer = n => buffers[n] ||= file(n).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(e => { delete buffers[n]; throw e; });
/** Plays a sound from sound/. Resolves when it ends, or after `wait` seconds, so a voice can follow a chime. Never fails and never holds the game up. */
export async function play(name, wait) {
  if (catching()) return;
  try {
    if (!open() || !S.sound.on || !S.sound.effects || ctx.state !== 'running' || document.hidden) return;
    const asked = performance.now(), b = await buffer(name); if (performance.now() - asked > 2500) return; // too late to make sense
    const src = ctx.createBufferSource(), gain = ctx.createGain(), x = { name, src, gain }; src.buffer = b; src.connect(gain); gain.connect(bus.effects); live.add(x); src.start();
    await new Promise(r => { src.onended = () => { live.delete(x); r(); }; setTimeout(r, (wait ?? b.duration) * 1000); });
  } catch (e) { /* the game is fine without it */ }
}
let rang = -1e9;
/** The school bell. The long one starts the day; the last two phrases mark the other lessons. */
export function ring(long) { if (performance.now() - rang < 15000) return; rang = performance.now(); for (const x of live) if (x.name.startsWith('bell')) hushOne(x, .3); play(long ? 'bell' : 'bell-short'); }

/* ---- music and background ---- */
function track(n) {
  return tracks[n] ||= (() => { const el = new Audio(), gain = ctx.createGain(), t = { el, gain }; el.loop = true; gain.gain.value = 0; ctx.createMediaElementSource(el).connect(gain); gain.connect(bus.music);
    t.ready = file('music-' + n).then(r => r.blob()).then(b => { el.src = URL.createObjectURL(b); }).catch(() => { delete tracks[n]; }); return t; })();
}
function music(n) {
  for (const [k, t] of Object.entries(tracks)) if (k !== n && wanted.delete(k)) { glide(t.gain.gain, 0, 1.4); t.off = setTimeout(() => t.el.pause(), 1500); }
  if (!n || wanted.has(n) || !S.sound.on || !S.sound.music) return;
  const t = track(n); wanted.add(n); clearTimeout(t.off); t.ready.then(() => { if (!wanted.has(n) || !tracks[n]) return; if (!document.hidden) t.el.play().catch(() => 0); glide(t.gain.gain, 1, 1.6); });
}
function back(list) { // list: { name: level }
  for (const [n, l] of Object.entries(layers)) if (!list[n]) { delete layers[n]; l.over = true; if (l.src) { glide(l.gain.gain, 0, .8); l.src.stop(ctx.currentTime + .9); } }
  for (const [n, v] of Object.entries(list)) {
    if (layers[n]) { layers[n].level = v; if (layers[n].src) glide(layers[n].gain.gain, v, .8); continue; }
    const l = layers[n] = { gain: ctx.createGain(), level: v }; l.gain.gain.value = 0; l.gain.connect(bus.back);
    buffer('loop-' + n).then(b => { if (l.over) return; const s = l.src = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .06; s.loopEnd = b.duration - .06; s.connect(l.gain); s.start(); glide(l.gain.gain, l.level, .8); }).catch(() => { if (layers[n] === l) delete layers[n]; });
  }
}
/** Works out what should be playing now. */
function update() {
  if (!here || !open()) return; const { map, light, rain, indoor } = here, [tune, sound] = PLACE[map] || (map.startsWith('stop_') ? PLACE.platform : map.startsWith('rs_') ? PLACE.nakano : map.startsWith('rsin_') ? PLACE.cafe : map.startsWith('c_') ? PLACE[indoor ? 'class' : 'gate'] : [null])   /* c_: the clubs */;
  let m = tune; if (map === 'home' && light === 'night') m = 'night'; else if (tune === 'town' || tune === 'city') m = light === 'night' ? 'night' : light === 'evening' ? 'evening' : tune; else if (tune === 'school' && rain) m = 'schoolrain';
  music(mood || (lesson ? null : m));
  const b = {}; if (rain) b.rain = LEVEL.rain * (indoor ? .25 : 1); if (sound && !(sound === 'birds' && (rain || light === 'night'))) b[sound] = LEVEL[sound] * (light === 'day' || sound !== 'birds' ? 1 : .5); if (extra) b[extra] = LEVEL[extra]; back(S.sound.on && S.sound.effects ? b : {});
}
/** The player has moved somewhere. Called by place() in engine.js. */
export function scene(map, light, rain, indoor) {
  const from = here?.map; here = { map, light, rain, indoor }; mood = null; extra = null; update();
  if (from && from !== map) { if (map === 'konbini') play('chime-shop'); else if (map === 'home' || from === 'home') play('door'); else if ((SCHOOL.includes(map) || map.startsWith('c_') && indoor) && map !== 'hall') play('slide'); }
}
/** Something happening on top of the place, such as 'fry' for a hot pan. null ends it. */
export const layer = n => { extra = n; update(); };
/** Music for a moment rather than a place, such as 'heart'. null goes back. */
export const feel = n => { if (mood !== n) { mood = n; update(); } };
/** Lessons are listening practice, so the music stops. */
export const study = on => { lesson = on; update(); };
/** After the player changes a volume or mutes everything. */
export function changed() { if (!ctx) { update(); return; } if (!S.sound.on || !S.sound.music) music(null); update(); mix(.1); }

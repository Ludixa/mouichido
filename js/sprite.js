// Turns a character description into pixel art, one 64x64 frame at a time.
import { PARTS, HAIR, PALETTES } from './parts.js';
// Eyes: [the colour, its light, the white at the corners]. The original art tints only the corners, which hides the colour at this size.
PALETTES.eye = [['brown', '#744624', '#a9743f'], ['gray', '#76808f', '#aeb9c6'], ['blue', '#2b7fd6', '#7cc8fa'], ['green', '#2c9a4b', '#7ddb7a'], ['purple', '#8a3fc4', '#c994ee'], ['red', '#c8303a', '#f2837a'], ['orange', '#d8741c', '#f5b464'], ['yellow', '#c79b12', '#f3dc62']].map(([n, a, b]) => [n, [a, b, '#e6edf1']]);

const W = 576;
const sheets = {};
export async function loadArt(onProgress) {
  const names = Object.keys(PARTS); let done = 0;
  await Promise.all(names.map(async n => {
    const bin = Uint8Array.from(atob(PARTS[n].d), c => c.charCodeAt(0));
    const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'));
    sheets[n] = new Uint8Array(await new Response(stream).arrayBuffer());
    PARTS[n].d = ''; onProgress?.(++done / names.length);
  }));
}

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const INK = [32, 22, 38], ramps = new Map();
// Six shades, outline to highlight, from one colour.
export function ramp(hex) {
  if (!ramps.has(hex)) {
    const c = rgb(hex), light = (c[0] * 3 + c[1] * 6 + c[2]) / 10;
    const lift = light < 70 ? .14 : 0; // keep folds visible on very dark cloth
    const base = mix(c, [255, 255, 255], lift);
    ramps.set(hex, [mix(c, INK, .86), mix(c, INK, .55), mix(base, INK, .34), mix(base, INK, .15), base, mix(base, [255, 255, 255], light < 70 ? .16 : .38)]);
  }
  return ramps.get(hex);
}
const named = kind => id => { const p = PALETTES[kind].find(p => p[0] === id); return p ? p[1].map(rgb) : null; };
const skinRamp = named('skin'), eyeRamp = named('eye'), hairNamed = named('hair');
export const skinOf = id => PALETTES.skin.find(p => p[0] === id)?.[1] || PALETTES.skin[1][1];
export const hairRamp = id => id[0] === '#' ? ramp(id) : hairNamed(id);

// What the character is wearing, back to front.
export function layers(ch, season = 'winter', face = '') {
  const l = ch.look, sum = season === 'summer', U = ch.uniform, q = U.sum || {}, out = [];
  // Summer: short sleeves, no jacket, and any lighter colours chosen for it.
  const u = sum ? { ...U, shirt: q.shirt || U.shirt, main: q.main || U.main, bottomColor: q.bottomColor || U.bottomColor, neck: q.neck === false ? 'none' : U.neck, top: U.top === 'sailor' ? 'sailor' : q.over === 'vest' ? 'vest' : q.over === 'blazer' && q.on !== false ? 'blazer' : 'shirt' } : U;
  const add = (part, m, a, pat, clear) => PARTS[part] && out.push({ part, m, a, pat, clear });
  const hair = hairRamp(l.hairColor), tie = ramp(l.tieColor);
  const main = ramp(u.main), shirt = ramp(u.shirt), acc = ramp(u.accent), neck = ramp(u.neckColor);
  add('hair_' + l.hair + '_bg', hair, tie);
  add('body');
  if (u.tights && !sum) add('tights', ramp(u.tightsColor || '#23232b'));
  if (u.socks !== 'none') add(u.socks, ramp(u.socksColor));
  add(u.shoes, ramp(u.shoesColor));
  add(u.bottom, ramp(u.bottomColor), null, u.pattern === 'plain' ? null : { type: u.pattern, ramp: ramp(u.patternColor) });
  if (U.top === 'yukata') { add('shirt_long', main, null, { type: U.pattern, ramp: ramp(U.patternColor) }); Object.assign(out.at(-1), { obi: ramp(U.obi), collar: shirt }); }
  const neckPat = u.neckStripe ? { type: 'stripe', ramp: ramp(u.neckColor2) } : null;
  const wear = () => u.neck !== 'none' && add(u.neck, neck, null, neckPat);
  if (U.top === 'yukata') { /* drawn above, in one piece */ } else if (u.top === 'sailor') {
    add(sum ? 'sailor_short' : 'sailor_long', sum ? shirt : main);
    add('sailor_collar', main, acc); wear();
  } else if (u.top === 'gakuran') {
    add('gakuran', main, acc);
  } else {
    add(sum || u.top === 'tee' ? 'shirt_short' : 'shirt_long', shirt);
    const outer = u.top === 'shirt' || u.top === 'tee' ? null : u.top === 'blazer' && u.open ? 'blazer_open' : u.top;
    const over = u.neck === 'ribbon' || u.neck === 'bow' || u.neck === 'scarf';
    if (!over) wear();
    if (outer) add(outer, main, acc);
    if (over) wear();
  }
  add(l.gender === 'boy' ? 'head_b' : 'head_a');
  if (face) add('face_' + face);
  if (l.studs) add('stud', ramp(l.studColor));
  if (l.brows !== 'none') add('brow_' + l.brows, hair);
  if (l.glasses !== 'none' && l.glasses !== 'halfmoon') add('glasses', ramp(l.glassesColor), null, null, l.lens === 'clear');
  if (l.glasses === 'halfmoon') add('halfmoon', ramp(l.glassesColor));
  add('hair_' + l.hair + '_mg', hair, tie);
  add('hair_' + l.hair + '_fg', hair, tie);
  if (l.band) add('band', ramp(l.bandColor));
  if (U.hat) out.hat = true;
  return out;
}

/** The dancers' flower hat of the Nebuta festival: a wide straw brim, covered in paper flowers. */
function flowerHat(x) { const bit = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; bit('#5b3b2a', 18, 21, 28, 4); bit('#d9b46a', 19, 21, 26, 3); bit('#5b3b2a', 21, 14, 22, 8); bit('#e8d28a', 22, 15, 20, 7); bit('#5b3b2a', 24, 12, 16, 3); bit('#e8d28a', 25, 13, 14, 3); for (let i = 0; i < 16; i++) { const a = 19 + i * 7 % 24, b = i % 3 === 0 ? 20 : 13 + i * 5 % 8; bit(['#ee6a92', '#fff', '#f3c23b', '#c7343f', '#7fb2dc'][i % 5], a, b, 4, 3); bit('#ffffff99', a + 1, b, 1, 1); } }
const LENS = new Set(['#73bed3ff', '#8abec9ff', '#a4dddbff', 'm3', 'm4', 'm5', '#867e7fff']); // glass and glare, left out for clear lenses
const cache = new Map();
/** row: 0 up, 1 left, 2 down, 3 right. col 0 is standing, 1 to 8 walk. */
export function frame(ch, row, col, season, face) {
  const key = JSON.stringify([ch.look, ch.uniform, row, col, season, face]);
  let c = cache.get(key); if (c) return c;
  if (cache.size > 900) cache.clear();
  c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), im = x.createImageData(64, 64), d = im.data;
  const skin = skinRamp(ch.look.skin), eye = eyeRamp(ch.look.eyes);
  for (const L of layers(ch, season, face)) {
    const src = sheets[L.part], cols = PARTS[L.part].k.map(k => {
      const n = +k[1]; if (k[0] === '#') return [...rgb(k), parseInt(k.slice(7), 16) / 255];
      return [...(k[0] === 's' ? skin : k[0] === 'e' ? eye : k[0] === 'a' ? L.a || L.m : L.m)[n], 1];
    }), kinds = PARTS[L.part].k;
    for (let py = 0; py < 64; py++) for (let px = 0; px < 64; px++) {
      const v = src[(row * 64 + py) * W + col * 64 + px]; if (!v) continue;
      let q = cols[v - 1]; const k = kinds[v - 1];
      // A yukata: a sash round the waist, and the collar crossing in front, left over right.
      const sash = L.obi && py > 41 && px > 24 && px < 39 && k[0] === 'm' && +k[1] > 0, neck = L.collar && row === 2 && py > 34 && py < 42 && (px === 35 - (py - 35 >> 1) - (py > 38) || py < 40 && px === 28 + (py - 35 >> 1));
      if (sash || neck) { const c = sash ? L.obi[py === 42 || py === 46 ? 2 : +k[1]] : L.collar[4], o = (py * 64 + px) * 4; [d[o], d[o + 1], d[o + 2], d[o + 3]] = [...c, 255]; continue; }
      if (L.clear && LENS.has(k)) continue;
      if (L.pat && k[0] === 'm' && +k[1] > 1) {
        const t = L.pat.type, a = (px + 1) % 5 === 0, b = py % 4 === 0;
        const on = t === 'dot' ? py % 4 === 1 && (px + (py >> 2) * 3) % 6 < 2 || py % 4 === 2 && (px + (py >> 2) * 3) % 6 === 0 : t === 'stripe' ? (py + px) % 3 === 0 : t === 'check' ? a || b : t === 'lines' ? a : py % 5 === 0;
        if (on) q = t === 'check' && !(a && b) ? [...mix(q.slice(0, 3), L.pat.ramp[+k[1]], .62), 1] : [...L.pat.ramp[+k[1]], 1];
      }
      const o = (py * 64 + px) * 4, al = q[3];
      if (al === 1 || !d[o + 3]) { d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = Math.round(al * 255); }
      else { for (let i = 0; i < 3; i++) d[o + i] = Math.round(q[i] * al + d[o + i] * (1 - al)); d[o + 3] = Math.max(d[o + 3], Math.round(al * 255)); }
    }
  }
  x.putImageData(im, 0, 0); if (ch.uniform.hat) flowerHat(x);
  cache.set(key, c); return c;
}
export { HAIR, PALETTES };

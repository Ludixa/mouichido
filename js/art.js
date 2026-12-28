// Loads the licensed art pack if it's here. Without it, and always in the two-week version, the street is drawn by js/street-art.js.
// The pack may not be taken out and used elsewhere, so it's never a picture anywhere: it's kept as shuffled scraps, masked, and only
// one piece at a time is put together, for as long as it takes to paint it into a scene. That makes it hard to lift, not impossible: nothing a browser shows can be.
import { TWO_WEEKS } from './config.js';
import { ours } from './street-art.js';
let keep = null, draw = null;
const mill = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }; };
export async function loadPacks() {
  if (keep || TWO_WEEKS) return;
  try {
    const { P, Q } = await import('./art-packs.js'), b = Uint8Array.from(atob(P), c => c.charCodeAt(0)), next = mill(Q ^ b.length * 2654435761); for (let i = 0; i < b.length; i++) b[i] ^= next() >>> 11;
    const all = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), n = all[0] | all[1] << 8, about = JSON.parse(new TextDecoder().decode(all.subarray(2, 2 + n)));
    const mask = crypto.getRandomValues(new Uint8Array(251)), bits = all.slice(2 + n); for (let i = 0; i < bits.length; i++) bits[i] ^= mask[i % 251]; all.fill(0); b.fill(0);
    keep = { about, bits, mask }; draw = new OffscreenCanvas(1, 1).getContext('2d');
  } catch (e) { console.info('Playing with our own street art.'); }
}
/** Paints one piece. False if it isn't here, so that something else can be drawn. */
export function piece(x, name, px, py) {
  const at = keep?.about.at[name]; if (!at) return ours(x, name, px, py);
  const { about: { wide, order, colours }, bits, mask } = keep, [a, b, w, h] = at, im = new ImageData(w, h), d = im.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = a + i, Y = b + j, k = order[(Y >> 3) * wide + (X >> 3)] * 64 + (Y & 7) * 8 + (X & 7), c = colours[bits[k] ^ mask[k % 251]], o = (j * w + i) * 4;
    d[o] = c >>> 24; d[o + 1] = c >>> 16 & 255; d[o + 2] = c >>> 8 & 255; d[o + 3] = c & 255;
  }
  draw.canvas.width = w; draw.canvas.height = h; draw.putImageData(im, 0, 0); x.drawImage(draw.canvas, Math.round(px), Math.round(py)); draw.canvas.width = draw.canvas.height = 1; d.fill(0); return true;
}

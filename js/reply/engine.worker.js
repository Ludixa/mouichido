// Turns speech into Japanese text on the player's own computer. Runs in a worker so the game stays smooth.
// Model: ReazonSpeech k2 v2 (Apache-2.0), run by ONNX Runtime Web (MIT). tools/get_speech.py puts both in speech/.
// Sound arrives, is turned into text and is let go. Nothing is written to disk or sent anywhere.
import { segments, features } from './sound.js';
const DIR = new URL('../../speech/', import.meta.url).href;
let ready;
const load = async () => {
  const ort = await import(DIR + 'ort.wasm.min.mjs');
  ort.env.wasm.wasmPaths = DIR; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1; ort.env.logLevel = 'error';
  const get = async n => { const r = await fetch(DIR + n); if (!r.ok) throw new Error(`${n}: ${r.status}`); return r; };
  const open = async n => ort.InferenceSession.create(new Uint8Array(await (await get(n)).arrayBuffer()), { executionProviders: ['wasm'] });
  const tokens = []; for (const l of (await (await get('tokens.txt')).text()).split('\n')) { const m = l.match(/^(.*?)\s+(\d+)\s*$/); if (m) tokens[+m[2]] = m[1]; }
  return { ort, tokens, encoder: await open('encoder.onnx'), decoder: await open('decoder.onnx'), joiner: await open('joiner.onnx') };
};
async function one(m, sound) {
  const { ort } = m, { data, frames } = features(sound), T = ort.Tensor;
  const enc = await m.encoder.run({ [m.encoder.inputNames[0]]: new T('float32', data, [1, frames, 80]), [m.encoder.inputNames[1]]: new T('int64', BigInt64Array.of(BigInt(frames)), [1]) });
  const out = enc[m.encoder.outputNames[0]], [, steps, dim] = out.dims, len = Number(enc[m.encoder.outputNames[1]].data[0]);
  const said = [0, 0]; let dec = null;
  for (let t = 0; t < Math.min(len, steps); t++) {
    dec ??= (await m.decoder.run({ [m.decoder.inputNames[0]]: new T('int64', BigInt64Array.from(said.slice(-2), BigInt), [1, 2]) }))[m.decoder.outputNames[0]];
    const r = await m.joiner.run({ [m.joiner.inputNames[0]]: new T('float32', out.data.slice(t * dim, (t + 1) * dim), [1, dim]), [m.joiner.inputNames[1]]: dec });
    const p = r[m.joiner.outputNames[0]].data; let best = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[best]) best = i;
    if (best && m.tokens[best] !== '<unk>') { said.push(best); dec = null; }
  }
  return said.slice(2).map(i => m.tokens[i]).join('').replace(/▁/g, ' ').trim();
}
self.onmessage = async ({ data: { id, sound } }) => {
  try {
    const m = await (ready ??= load().catch(e => { ready = undefined; throw e; })); let text = '';
    if (sound) { const parts = []; for (const s of segments(sound)) { const w = await one(m, s); if (w) parts.push(w); } text = parts.join('、'); }
    self.postMessage({ id, text });
  } catch (e) { self.postMessage({ id, error: String(e?.message || e) }); }
};

// Speech to text. Uses the engine in speech/ when it is there (sound never leaves the computer),
// or else the browser's own speech service, which may send sound to the browser's maker, so the player is asked first.
import { RATE, loudness } from './sound.js';

// ---- The bundled engine
const HERE = new URL('./', import.meta.url).href;
let found, worker, count = 0; const waiting = new Map();
/** 'own' (bundled engine), 'browser', or 'none'. */
export const engine = () => found ??= (async () => {
  try { const r = await fetch(new URL('../../speech/ready.json', HERE)); if (r.ok && (await r.json()).engine) return 'own'; } catch (e) { /* not bundled here */ }
  return globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition ? 'browser' : 'none';
})();
function ask(sound) {
  if (!worker) {
    worker = new Worker(HERE + 'engine.worker.js', { type: 'module' });
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); data.error ? w?.no(new Error(data.error)) : w?.yes(data.text); };
    worker.onerror = e => { for (const w of waiting.values()) w.no(new Error(e.message || 'The speech engine stopped')); waiting.clear(); worker = null; };
  }
  return new Promise((yes, no) => { const id = ++count; waiting.set(id, { yes, no }); worker.postMessage({ id, sound }, sound ? [sound.buffer] : []); });
}
/** Loads the engine ahead of time, so the first reply isn't slow. */
export const warm = async () => { if (await engine() === 'own') await ask(); };
/** Sound (Float32Array at 16 kHz) to text. Also used by the tests. */
export const transcribe = sound => ask(sound);

// ---- The microphone
const QUIET = 1.8, NOTHING = 9, LONGEST = 20;   // seconds: a pause that ends a reply, no speech at all, and the most we listen
async function own({ onLevel, onState, signal }) {
  onState('opening');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  let ctx, parts = [];
  try {
    if (signal.stopped) return '';
    ctx = new AudioContext(); await ctx.audioWorklet.addModule(HERE + 'tap.worklet.js');
    if (ctx.state === 'suspended') await ctx.resume();
    const src = ctx.createMediaStreamSource(stream), tap = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 1 });
    let length = 0, floor = 1, heard = 0, last = 0, spoke = false;
    onState('listening');
    await new Promise(end => {
      signal.end = end; if (signal.stopped) return end();
      stream.getAudioTracks()[0].onended = end;
      tap.port.onmessage = ({ data }) => {
        parts.push(data); length += data.length; const now = length / ctx.sampleRate;
        let s = 0; for (const v of data) s += v * v; const level = Math.sqrt(s / data.length);
        heard = Math.max(level, heard * .97); floor = Math.min(floor * 1.0005 + 1e-7, Math.max(level, .0005));
        const talking = heard > Math.max(.008, floor * 4); if (talking) { spoke = true; last = now; }
        onLevel(Math.min(1, heard * 8));
        if (now > LONGEST || (spoke ? now - last > QUIET : now > NOTHING)) end();
      };
      src.connect(tap); tap.connect(ctx.destination);   // the tap puts out silence; it only runs while connected
    });
    tap.port.onmessage = null; src.disconnect(); tap.disconnect(); stream.getTracks().forEach(t => t.stop());
    if (signal.cancelled || !length || !spoke) return '';
    onState('thinking');
    const all = ctx.createBuffer(1, length, ctx.sampleRate); let at = 0; for (const p of parts) { all.copyToChannel(p, 0, at); at += p.length; } parts = [];
    const off = new OfflineAudioContext(1, Math.ceil(length / ctx.sampleRate * RATE), RATE), node = off.createBufferSource(); node.buffer = all; node.connect(off.destination); node.start();
    const sound = (await off.startRendering()).getChannelData(0).slice(), peak = Math.max(...loudness(sound));
    if (peak < .004) return '';
    const up = Math.min(20, .12 / peak); if (up > 1) for (let i = 0; i < sound.length; i++) sound[i] = Math.max(-1, Math.min(1, sound[i] * up));   // quiet microphones
    return await ask(sound);
  } finally { parts = []; stream.getTracks().forEach(t => t.stop()); ctx?.close(); }
}

function browser({ onText, onState, signal }) {
  return new Promise((yes, no) => {
    const R = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition, r = new R(); let got = '';
    r.lang = 'ja-JP'; r.interimResults = true; r.continuous = false;
    r.onstart = () => onState('listening');
    r.onresult = e => { got = [...e.results].map(x => x[0].transcript).join(''); onText(got); };
    r.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') no(Object.assign(new Error(e.error), { name: ['not-allowed', 'service-not-allowed'].includes(e.error) ? 'NotAllowedError' : e.error === 'audio-capture' ? 'NotFoundError' : 'Error' })); };
    r.onend = () => yes(got); signal.end = () => r.stop(); r.start();
  });
}

/** Listens once. onText is only called with a finished or growing text, never with sound. Returns { done, stop, cancel }.
 *  done resolves to the text ('' if nothing was heard) or rejects: name 'NotAllowedError' or 'NotFoundError' for the microphone. */
export function listen({ onText = () => {}, onLevel = () => {}, onState = () => {} } = {}) {
  const signal = {}, mic = on => document.dispatchEvent(new CustomEvent('mic', { detail: on })); mic(true); // the game quietens its music while the microphone is open
  const done = engine().then(kind => { if (signal.cancelled) return ''; if (kind === 'none') throw new Error('no engine'); return (kind === 'own' ? own : browser)({ onText, onLevel, onState, signal }); }).finally(() => mic(false));
  const stop = () => { signal.stopped = true; signal.end?.(); };
  return { done, stop, cancel: () => { signal.cancelled = true; stop(); } };
}

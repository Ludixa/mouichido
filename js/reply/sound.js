// Prepares sound for the speech engine: 16,000 samples a second, values from -1 to 1.
export const RATE = 16000;
const BLOCK = 320, PAD = 8000;

/** Loudness of each 20 ms block. */
export function loudness(x) { const out = new Float32Array(Math.floor(x.length / BLOCK)); for (let i = 0; i < out.length; i++) { let s = 0; for (let j = i * BLOCK; j < (i + 1) * BLOCK; j++) s += x[j] * x[j]; out[i] = Math.sqrt(s / BLOCK); } return out; }

/** Cuts at pauses and pads each piece with silence. Without this the engine drops the first of two short sentences. */
export function segments(x) {
  const e = loudness(x), sorted = [...e].sort((a, b) => a - b), floor = sorted[Math.floor(sorted.length * .1)] || 0, peak = sorted[sorted.length - 1] || 0;
  const gate = Math.max(.004, peak * .04, Math.min(floor * 2.5, peak * .25)), cuts = []; let from = -1, quiet = 0;
  for (let i = 0; i < e.length; i++) {
    if (e[i] > gate) { if (from < 0) from = i; quiet = 0; } else if (from >= 0 && ++quiet >= 11) { cuts.push([from, i - quiet + 1]); from = -1; quiet = 0; }
  }
  if (from >= 0) cuts.push([from, e.length]);
  return cuts.filter(([a, b]) => b - a > 4).map(([a, b]) => { const s = x.subarray(Math.max(0, a * BLOCK - 1600), b * BLOCK + 1600), out = new Float32Array(s.length + PAD * 2); out.set(s, PAD); return out; });
}

// ---- 80 log-mel features every 10 ms, the same recipe as Kaldi's, which the model was trained on
const WIN = 400, HOP = 160, FFT = 512, MELS = 80;
const mel = f => 1127 * Math.log(1 + f / 700);
let tables;
function setup() {
  const win = new Float64Array(WIN); for (let i = 0; i < WIN; i++) win[i] = (.5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1))) ** .85;
  const lo = mel(20), step = (mel(RATE / 2 - 400) - lo) / (MELS + 1), bank = [];
  for (let b = 0; b < MELS; b++) { const l = lo + b * step, c = l + step, r = c + step, w = []; for (let k = 0; k < FFT / 2; k++) { const m = mel(k * RATE / FFT); if (m > l && m < r) w.push([k, m <= c ? (m - l) / step : (r - m) / step]); } bank.push(w); }
  const cos = new Float64Array(FFT / 2), sin = new Float64Array(FFT / 2); for (let i = 0; i < FFT / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / FFT); sin[i] = -Math.sin(2 * Math.PI * i / FFT); }
  return { win, bank, cos, sin };
}
function fft(re, im, { cos, sin }) {
  for (let i = 1, j = 0; i < FFT; i++) { let bit = FFT >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let n = 2; n <= FFT; n <<= 1) for (let i = 0; i < FFT; i += n) for (let k = 0; k < n / 2; k++) {
    const w = k * FFT / n, a = i + k, b = a + n / 2, r = re[b] * cos[w] - im[b] * sin[w], m = re[b] * sin[w] + im[b] * cos[w];
    re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m;
  }
}
export function features(x) {
  const t = tables ??= setup(), frames = Math.floor((x.length + HOP / 2) / HOP), data = new Float32Array(frames * MELS), N = x.length;
  const at = i => x[i < 0 ? -i - 1 : i >= N ? 2 * N - 1 - i : i] || 0;
  const re = new Float64Array(FFT), im = new Float64Array(FFT);
  for (let f = 0; f < frames; f++) {
    const start = f * HOP + HOP / 2 - WIN / 2; re.fill(0); im.fill(0); let mean = 0;
    for (let i = 0; i < WIN; i++) mean += re[i] = at(start + i); mean /= WIN;
    for (let i = 0; i < WIN; i++) re[i] -= mean;
    for (let i = WIN - 1; i > 0; i--) re[i] -= .97 * re[i - 1]; re[0] -= .97 * re[0];
    for (let i = 0; i < WIN; i++) re[i] *= t.win[i];
    fft(re, im, t);
    for (let b = 0; b < MELS; b++) { let s = 0; for (const [k, w] of t.bank[b]) s += w * (re[k] * re[k] + im[k] * im[k]); data[f * MELS + b] = Math.log(Math.max(s, 1.1920929e-7)); }
  }
  return { data, frames };
}

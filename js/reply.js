// Turns what the player typed or said into one of the replies a conversation offers.
// The rest of the game only uses the three functions below, so this file can be replaced on its own.
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
const plainJa = s => hira(s.normalize('NFKC')).replace(/[^\u3041-\u3096\u4e00-\u9fff々ー]/g, '');
const plainRo = s => s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '').replace(/tch/g, 'cch').replace(/si/g, 'shi').replace(/ti/g, 'chi').replace(/tu/g, 'tsu').replace(/ttsu/g, 'tsu').replace(/hu/g, 'fu').replace(/zi|di/g, 'ji').replace(/sy/g, 'sh').replace(/ty/g, 'ch').replace(/zy|jy/g, 'j').replace(/wo/g, 'o').replace(/ha/g, 'wa').replace(/ou|oo/g, 'o').replace(/uu/g, 'u').replace(/m(?=[bp])/g, 'n').replace(/nn/g, 'n');
const words = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w && !['a', 'an', 'the', 'to', 'is', 'it', 'im', 'i', 'please'].includes(w));
function near(a, b) { if (!a || !b) return 0; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } const full = 1 - p[b.length] / Math.max(a.length, b.length); return Math.max(full, b.length > 3 && a.length > 3 && (b.includes(a) || a.includes(b)) ? .6 + .3 * Math.min(a.length, b.length) / Math.max(a.length, b.length) : 0); }
/** opts: [{ ja, kana, romaji, en }]. Returns { i, score } for the closest option, or null if nothing is close. */
export function readReply(text, opts) {
  const isJa = /[\u3041-\u30ff\u4e00-\u9fff]/.test(text), said = words(text);
  const score = o => {
    if (isJa) return Math.max(near(plainJa(text), plainJa(o.kana)), near(plainJa(text), plainJa(o.ja)));
    const en = words(o.en), hit = said.filter(w => en.includes(w)).length;
    return Math.max(near(plainRo(text), plainRo(o.romaji)), said.length && en.length ? 2 * hit / (said.length + en.length) : said.length ? 0 : near(text.toLowerCase(), o.en.toLowerCase()));
  };
  const best = opts.map((o, i) => ({ i, score: score(o) })).sort((a, b) => b.score - a.score)[0];
  return best && best.score >= .5 ? best : null;
}
const Rec = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const canListen = () => !!Rec();
/** Call from a click. onText(text) as words arrive, onEnd(problem) once: '' , 'blocked', 'nothing' or 'failed'. Returns { stop }. Nothing is recorded or kept. */
export function listen({ onText, onEnd }) {
  const mic = on => document.dispatchEvent(new CustomEvent('mic', { detail: on })); mic(true); // music and sounds go quiet
  let r, done = false; const end = why => { if (!done) { done = true; mic(false); onEnd(why); } };
  try {
    r = new (Rec())(); r.lang = 'ja-JP'; r.interimResults = true; r.continuous = false; let got = '';
    r.onresult = e => { got = [...e.results].map(x => x[0].transcript).join(''); onText(got); };
    r.onerror = e => end(['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error) ? 'blocked' : e.error === 'no-speech' ? 'nothing' : 'failed');
    r.onend = () => end(got ? '' : 'nothing'); r.start();
  } catch (e) { end('failed'); }
  return { stop: () => { try { r.stop(); } catch (e) { /* already stopped */ } } };
}

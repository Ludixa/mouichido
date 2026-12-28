// Plays the recorded voices. Each file holds one person's lines in one voice; AUDIO says where each line starts.
import { AUDIO, VOICES } from './story.js';
import { WORDS } from './words.js';
import { S } from './state.js';
import { VOICE_KIND, VOICE_PACKS, VOICE_SETS, VOICE_HEAD } from './config.js';
import { voice as speaking } from './sound.js';
import { catching } from './resume.js';
/** The voices were recorded clear and careful. This much faster is how people really talk, so it's what 100% means. */
const RATE = 1.15;
const files = {}, el = new Audio(); let url = '', turn = 0;
const get = g => files[g] ||= fetch(`voices/${g}.${VOICE_KIND}`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { delete files[g]; throw e; });
export const load = g => get(VOICE_PACKS[g] || g);
let row = 0; export const stop = () => { row++; el.pause(); };
/** The voices someone has here, as numbers into their list. */
export const voicesFor = slot => VOICE_SETS[slot] || (VOICES[slot] || [0]).map((_, n) => n);
/** The voice chosen for someone. One that isn't here is stood in for by one that is, and the choice is kept for where it is. */
export const voiceOf = slot => { const n = S.voices[slot] || 0, list = voicesFor(slot); return list.includes(n) ? n : list[n % list.length]; };
/** One recording out of a file. Where they share a header, it goes in front, and the recording's own start time, ten bytes in, goes back to 0. */
function cut(buf, start, length) {
  const one = buf.slice(start, start + length); if (!VOICE_HEAD) return [one];
  new DataView(one).setUint32(10, 0); return [buf.slice(0, VOICE_HEAD), one];
}
/** Resolves true when the sound has finished, false if it could not play. */
async function sound(group, start, length, rate) {
  if (typeof start === 'string') { const [update, at] = start.split(':'); group += '-' + update; start = +at; }   // added later, in a file of its own: tools/voice_files.py
  try {
    const buf = await load(group); el.pause(); URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(cut(buf, start, length), { type: VOICE_KIND === 'mp3' ? 'audio/mpeg' : `audio/${VOICE_KIND}` }));
    el.src = url; el.preservesPitch = true; el.defaultPlaybackRate = el.playbackRate = rate;
    el.volume = S.sound.voice / 100; speaking(true); const me = ++turn; const over = ok => { if (me === turn) speaking(false); return ok; };
    try { await el.play(); return over(await new Promise(r => { el.onended = () => r(true); el.onpause = () => r(true); el.onerror = () => r(false); })); } catch (e) { return over(false); }
  } catch (e) { return false; }
}
/** Says a recorded line. Several joined with + are said one after another, as one person talking. */
export async function say(key, slow = false, voice) {
  const mine = ++row; for (const k of key?.split('+') || ['']) { if (!await one(k, slow, voice)) return false; if (mine !== row) return true; } return true;
}
/** Whether the chosen voice has this recording itself, with nobody standing in. */
export const recorded = key => { const c = AUDIO[key]; return !!c?.[3 + voiceOf(c[0]) * 2]; };
async function one(key, slow, voice) {
  if (catching()) return true;
  const c = AUDIO[key]; if (!c) return false;
  const [slot, part] = c, want = voice ?? voiceOf(slot), n = c[3 + want * 2] ? want : 0; if (!c[3 + n * 2]) return false; // a line not recorded in this voice yet uses their first one
  return sound(part === 'sample' ? part : `${part}-${slot}-${n}`, c[2 + n * 2], c[3 + n * 2], S.jp.speed / 100 * RATE * (slow ? .68 : 1));
}
/** How many women, and how many men, there are to choose from for single words. */
export const wordVoices = Math.max(1, (Object.values(WORDS)[0].length - 1) >> 2);
/** Says one word, [written, kana, ...], in the chosen woman's voice ('f') or man's ('m'). Words follow the talking speed, but never race. A word that voice doesn't have is said by the first one who does. */
export async function sayWord(w, g = 'f') {
  const c = WORDS[`${w[0]}|${w[1]}`]; if (!c) return false; const at = v => 1 + v * 4 + (g === 'm' ? 2 : 0), v = [S.word[g], ...Array(wordVoices).keys()].find(v => c[at(v) + 1]); if (v === undefined) return false;
  return sound(`word-${g}${v || ''}-${c[0]}`, c[at(v)], c[at(v) + 1], Math.max(.7, Math.min(1.1, S.jp.speed / 100 * 1.05)));
}
export const canSay = w => !!WORDS[`${w[0]}|${w[1]}`];

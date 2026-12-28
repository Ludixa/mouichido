// Everyone whose work is in the game. The lists come from data/, which the tools write.
import { h } from './ui.js';
import { TWO_WEEKS } from './config.js';
import { VOICE_CREDITS } from './story.js';
export const creditsText = () => 'Characters are built from Liberated Pixel Cup art, recoloured, with some uniform pieces drawn for this game. ' + (TWO_WEEKS ? '' : 'Some buildings and street furniture: GuttyKreum. ') + 'Voices: ' + VOICE_CREDITS.join(', ') + '. Offline speech in the Windows app: ReazonSpeech k2 v2 (Apache 2.0) and ONNX Runtime (MIT). Japanese keyboard words: IPA dictionary (NAIST), notice in js/reply/KEYBOARD-LICENCE.txt.';
/** Every piece of art, music, sound and map data, with its makers, its licence and where it came from. */
export async function creditsList() {
  const list = (await Promise.all(['credits', 'sound-credits', 'rail-credits', 'word-credits'].map(async f => { const r = await fetch(`data/${f}.json`); if (!r.ok) throw Error(r.status); return r.json(); }))).flat();
  return list.map(c => h('p', { className: 'note' }, h('b', {}, c.piece), ` by ${c.authors}. ${c.licence}. `, c.source.map((u, i) => h('a', { href: u, target: '_blank', rel: 'noopener' }, `Source ${i + 1} `)), c.notes && h('span', {}, c.notes)));
}

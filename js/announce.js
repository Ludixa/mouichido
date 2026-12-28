// Station names, doors and chimes on the train. The lines are in content/announcements.txt, picked by position.
// Nothing here says which side the doors open: that hasn't been checked for each station.
import { STORY } from './story.js';
import { S } from './state.js';
import { say } from './audio.js';
import { play } from './sound.js';
import { toast, pause, plain, wordsOf } from './ui.js';

/** Where each station's name is in the list. 0 to 5 count east from Kichijoji. */
const AT = { doors: 0, 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, mitaka: 7, kokubunji: 8, tachikawa: 9, takao: 10, asakusa: 11, ueno: 12, shibuya: 13, meiji: 14, mitakaEnd: 15, phones: 16, sakai: 17,
  shimokita: 18, shinjuku: 19, akihabara: 20, odaiba: 21, tokyotower: 22, skytree: 23, stadium: 24, matsuri: 25, kamakura: 26, yokohama: 27, nikko: 28, harajuku: 14, yamate: 27, takaosan: 29, yokocho: 30, kagurazaka: 31, kichijoji: 1 };
export const line = key => STORY.x_annc[0].lines[AT[key]];
const text = key => plain(wordsOf(line(key).w, 'annc'), S.jp.script === 'romaji' ? 2 : S.jp.script === 'kana' ? 1 : 0);
/** Says a line, and shows it when the player reads along or the recording is missing. */
async function speak(key, show) {
  const caption = () => toast(`${text(key)} (${line(key).en})`), mute = S.jp.mode === 'text'; if (show && S.jp.mode !== 'voice') caption();
  if (!mute && !await say(line(key).v.x) && show && S.jp.mode === 'voice') caption();
}
/** The doors open and the platform speaker says where you are. Doesn't hold the game up. */
export async function arrived(key) { await play('train-doors', .9); if (key in AT) await speak(key); }
/** The departure tune ends, the doors close. Takes about three seconds. */
export async function leaving() { await Promise.race([speak('doors', true), pause(2800)]); play('chime-doors'); await pause(700); }

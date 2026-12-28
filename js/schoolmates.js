// First-years in the player's own year at school, to get to know or not, as the player likes. What they say is in content/schoolmates-girls.txt and -boys.txt; how meetings work is in regulars.js.
import { body, clothes } from './people.js';

/** mine: which single-sex school has them too. at: where the first, second and third meetings are; after that they turn up in any of the three. love: a quiet place to talk. seen: how they look to someone who hasn't met them. */
export const MATES = {
  mizuki: { mine: 'girls', at: ['hall', 'class', 'field'], love: 'roof', seen: 'A girl doing stretches by the door', hint: 'In your class. Somewhere she can run', look: body('girl', 'relm_ponytail', 'black'), out: clothes('tee', '#d8463c', '#d8463c', 'shorts', '#23232b') },
  chinatsu: { mine: 'girls', at: ['class', 'library', 'hall'], love: 'class', seen: 'A girl with a very neat pile of paper', hint: 'In your class, being organised', look: body('girl', 'lob', 'black', { glasses: 'glasses' }), out: clothes('cardigan', '#2b3560', '#f4f2ea', 'skirt_knee', '#8d929c') },
  koharu: { mine: 'girls', at: ['class', 'roof', 'library'], love: 'roof', seen: 'A girl fast asleep on her arms', hint: 'In your class, somewhere warm enough to nap', look: body('girl', 'wavy', 'dark_brown'), out: clothes('sweater', '#f4f2ea', '#f4f2ea', 'skirt_long', '#7fb2dc') },
  akane: { mine: 'girls', at: ['hall', 'clubs', 'roof'], love: 'park', seen: 'A girl telling jokes to a wall', hint: 'Follow the laughing, or the silence', look: body('girl', 'half_up', 'chestnut'), out: clothes('cardigan', '#e0792b', '#f4f2ea', 'shorts', '#2b3560') },
  kasumi: { mine: 'girls', at: ['library', 'clubs', 'library'], love: 'library', seen: 'A girl listening to a bookcase', hint: 'In the quietest corner of the library', look: body('girl', 'xlong', 'black'), out: clothes('sweater', '#4b3b63', '#4b3b63', 'skirt_long', '#23232b') },
  natsume: { mine: 'girls', at: ['hall', 'clubs', 'route'], love: 'clubs', seen: 'A girl sitting up extremely straight', hint: 'Holding a door open for somebody', look: body('girl', 'high_ponytail', 'black'), out: clothes('shirt', '#f4f2ea', '#f4f2ea', 'skirt_long', '#2b3560') },
  honoka: { mine: 'girls', at: ['hall', 'roof', 'class'], love: 'route', seen: 'A girl laying out cards', hint: 'Telling somebody’s fortune, wrongly', look: body('girl', 'bangs_bun', 'dark_brown'), out: clothes('cardigan', '#b48ad0', '#f4f2ea', 'skirt_knee', '#4b3b63') },
  tomoe: { mine: 'girls', at: ['route', 'clubs', 'field'], love: 'lane', seen: 'A girl taking a pencil sharpener to bits', hint: 'Wherever something’s broken', look: body('girl', 'page2', 'dark_brown'), out: clothes('tee', '#5f7f5a', '#5f7f5a', 'trousers', '#4a4d57') },
  yuzuki: { mine: 'girls', at: ['roof', 'clubs', 'library'], love: 'garden', seen: 'A girl humming very quietly', hint: 'Listen, up on the roof', look: body('girl', 'long_center_part', 'chestnut'), out: clothes('sweater', '#a9d0c4', '#f4f2ea', 'skirt_knee', '#f4f2ea') },
  marina: { mine: 'girls', at: ['class', 'library', 'roof'], love: 'class', seen: 'A girl with an English dictionary', hint: 'In your class, practising her English', look: body('girl', 'shoulderl', 'chestnut'), out: clothes('blazer', '#3558b0', '#f4f2ea', 'trousers', '#ecdcb4') },
  kosuke: { mine: 'boys', at: ['class', 'hall', 'class'], love: 'route', seen: 'A boy looking for his other chopstick', hint: 'In your class, looking for something', look: body('boy', 'relm_short', 'dark_brown'), out: clothes('tee', '#5f9f72', '#5f9f72', 'shorts', '#b98d5a') },
  tetsuya: { mine: 'boys', at: ['route', 'class', 'roof'], love: 'route', seen: 'A boy drawing long, straight lines', hint: 'In your class. Anywhere you can hear trains', look: body('boy', 'page', 'black', { glasses: 'glasses' }), out: clothes('shirt', '#5f9f72', '#5f9f72', 'trousers', '#8d929c') },
  seiji: { mine: 'boys', at: ['hall', 'class', 'clubs'], love: 'field', seen: 'A boy shaking everyone’s hand', hint: 'In your class. You’ll hear him first', look: body('boy', 'parted_side_bangs2', 'black'), out: clothes('blazer', '#2b3560', '#f4f2ea', 'trousers', '#8d929c') },
  ryuji: { mine: 'boys', at: ['route', 'field', 'hall'], love: 'lane', seen: 'A frightening boy, smiling at his phone', hint: 'Near a cat', look: body('boy', 'halfmessy', 'black'), out: clothes('tee', '#23232b', '#23232b', 'trousers', '#4a4d57') },
  subaru: { mine: 'boys', at: ['roof', 'library', 'roof'], love: 'roof', seen: 'A boy looking out of the window, upwards', hint: 'As high up as you can go', look: body('boy', 'parted_side_bangs', 'dark_brown'), out: clothes('sweater', '#23305a', '#f4f2ea', 'trousers', '#4a4d57') },
  kenji: { mine: 'boys', at: ['field', 'field', 'class'], love: 'field', seen: 'A boy with a bandaged ankle and a football', hint: 'Watching the football', look: body('boy', 'natural', 'black'), out: clothes('tee', '#3558b0', '#3558b0', 'shorts', '#f4f2ea') },
  toma: { mine: 'boys', at: ['clubs', 'hall', 'route'], love: 'park', seen: 'A boy with playing cards falling out of his sleeve', hint: 'Follow the trail of playing cards', look: body('boy', 'curly_short', 'dark_brown'), out: clothes('vest', '#7a2638', '#f4f2ea', 'trousers', '#23232b') },
  eita: { mine: 'boys', at: ['library', 'class', 'roof'], love: 'library', seen: 'A boy reading an encyclopedia and eating a sandwich', hint: 'Among the reference books', look: body('boy', 'plain', 'chestnut', { glasses: 'halfmoon' }), out: clothes('cardigan', '#d6a63a', '#f4f2ea', 'trousers', '#6b4632') },
  asahi: { mine: 'boys', at: ['clubs', 'library', 'class'], love: 'class', seen: 'A boy threading a needle at the first try', hint: 'Where the needles and thread are', look: body('boy', 'parted3', 'chestnut'), out: clothes('cardigan', '#c98fa6', '#f4f2ea', 'trousers', '#ecdcb4') },
  umito: { mine: 'boys', at: ['roof', 'route', 'class'], love: 'park', seen: 'A tanned boy with his eyes closed, smiling', hint: 'In your class, or listening to the wind', look: body('boy', 'curly_short2', 'dark_brown', { skin: 'tan' }), out: clothes('shirt', '#48b0b8', '#48b0b8', 'shorts', '#f4f2ea') },
};
/** Where they can stand, in order, so nobody blocks a door. */
export const TILES = {
  class: [[5, 6], [10, 8], [12, 6], [3, 8], [8, 10], [15, 8]], hall: [[12, 5], [3, 6], [18, 6], [1, 4], [21, 6]], library: [[11, 5], [4, 5], [7, 6], [16, 9], [3, 8]], clubs: [[9, 5], [15, 5], [4, 5], [22, 5], [12, 6]],
  roof: [[9, 5], [16, 5], [11, 8], [18, 8], [15, 8], [7, 8]], route: [[11, 9], [22, 9], [3, 10], [24, 10], [8, 10]], field: [[9, 9], [14, 11], [19, 9], [22, 12], [5, 12]],
  park: [[17, 7], [9, 11], [23, 9]], lane: [[17, 13], [8, 9]], garden: [[11, 9]],
};
const IDS = Object.keys(MATES);
export const isMate = id => id in MATES;
/** Half of them are about on any one day; the others are at clubs, at home, or somewhere nobody's looked. */
export const about = (id, day) => (day + IDS.indexOf(id)) % 2 === 0;

// Who's who: a card about someone, opened by clicking them in the world, in a conversation or on the Friends page. Their voice can be changed there.
import * as M from './state.js';
import { JOBS } from './content.js';
import { VOICES } from './story.js';
import { $, h, sex, label, lineNodes, NAMES } from './ui.js';
import { portrait } from './people.js';
import { bond, standing } from './talk.js';
import { slotOf, voiceMenu } from './voices.js';
import { stop } from './audio.js';
import { partner } from './romance.js';
import { hide } from './bubble.js';
import { clubHere } from './clubs.js';
import { grade, schoolYear } from './calendar.js';

/** The list a person's name comes from, where the player can choose it. */
const TOKEN = { a: 'A', b: 'B', older: 'O', older2: 'o', young: 'Y', young2: 'y', teacher: 'T', nihongo: 'N', okada: 'K', hist: 'H', cook: 'C', senpai: 'P', mgr: 'G', kohai: 'J', newkid: 'X' };
const FAMILY = { mum: 'MUM', dad: 'DAD', grand: 'GMA', gma: 'GMA', gmb: 'GMB', gpa: 'GPA', gpb: 'GPB' };
const MINE = ['kanon', 'tsumugi', 'daichi', 'hibiki'], AWAY = ['rio', 'nana', 'tsubasa', 'shun', 'sena', 'minato'], CLASS = ['mizuki', 'chinatsu', 'koharu', 'marina', 'kosuke', 'tetsuya', 'seiji', 'umito'];
/** Friends who go to another school, so they don't come on school trips. */
export const elsewhere = who => AWAY.includes(who);
/** What each friend is into, from their own scenes. Shown once you've met. */
const INTO = { rio: 'Books', nana: 'Clothes and fashion', tsubasa: 'Photography', shun: 'Sport, and ramen after practice', kanon: 'The lunchtime broadcast', tsumugi: 'Plants and small flowers', daichi: 'Baking', hibiki: 'Rhythm. In a band, and often late', sena: 'Making short films', minato: 'Building robots',
  mizuki: 'Running, and racing you to the stairs', chinatsu: 'Lists and being organised', koharu: 'Naps in warm places', akane: 'Comedy', kasumi: 'Ghost stories, and scared of them', natsume: 'Swordsmanship and good manners', honoka: 'Fortune-telling', tomoe: 'Mending things', yuzuki: 'Writing songs', marina: 'English, and studying abroad',
  kosuke: 'Losing things and finding them again', tetsuya: 'Trains and rail maps', seiji: 'School politics and handshakes', ryuji: 'Cats', subaru: 'Stars and the moon', kenji: 'Football', toma: 'Magic tricks', eita: 'Facts and quizzes', asahi: 'Sewing', umito: 'The sea. From Okinawa' };
/** Grown-ups: [age, who they are to you, their work]. */
const ADULTS = { nihongo: ['In her thirties', 'Your Japanese teacher', 'Teaches the class for exchange students'], okada: ['In his thirties', 'Your teacher', 'Teaches Japanese language and literature'], hist: ['In her fifties', 'Your teacher', 'Teaches history'], cook: ['In her thirties', 'Your teacher', 'Teaches cooking'],
  coach: ['In his forties', 'The coach of the club', 'Teacher and club coach'], head: ['In his sixties', 'The head of your school', 'Head teacher'], schoolnurse: ['In her thirties', 'Looks after everyone at school', 'School nurse'], librarian: ['In her thirties', 'You know her from the library', 'School librarian'], guard: ['In his forties', '', 'Security guard'], officer: ['In his twenties', '', 'Police officer at the police box'],
  clerk: ['In her twenties', '', 'Shop assistant'], shop: ['In his twenties', '', 'Shop assistant'], staff: ['In his thirties', '', 'Station staff'], nurse: ['In her thirties', '', 'Pharmacist at the drugstore'], ramen: ['In his forties', '', 'Ramen cook'], waiter: ['In his twenties', '', 'Waiter at the café'], food: ['In her forties', '', 'Runs a food stall'],
  owner: ['In her forties', '', 'Owns the bakery'], dealer: ['In her fifties', '', 'Antique dealer'], gamer: ['In his twenties', '', 'Works at the arcade'], gardener: ['In his sixties', '', 'Looks after the garden'], miko: ['In her twenties', '', 'Works at the shrine'], geek: ['In his thirties', '', 'Sells old video games'], dj: ['In her twenties', '', 'Sells records'],
  attendant: ['In her twenties', '', 'Guide'], guide: ['In her twenties', 'Shows your class around on the school trip', 'Coach guide'], okami: ['In her fifties', '', 'Runs the inn'], ski: ['In his forties', 'Taught you to fall over', 'Ski instructor'], sanshin: ['In her sixties', 'You met her in Naha', 'Runs a little shop, and teaches the sanshin'], bgran: ['In her seventies', 'Your friend’s grandmother, on the island', 'Retired'], panel: ['In her fifties', 'She asked you the questions at your interview', ''], cracker: ['In her sixties', '', 'Sells crackers for the deer'], sweets: ['In her fifties', '', 'Makes Japanese sweets'], tako: ['In his thirties', '', 'Makes octopus balls'], monk: ['In his fifties', '', 'Monk'],
  fan: ['In his fifties', 'Someone you sat near at the baseball', ''], singer: ['In her twenties', '', 'Singer'], oldman: ['In his seventies', '', 'Retired. Plays shogi in the park'], stranger: ['In her sixties', '', ''], granny: ['In her seventies', '', 'Retired'], passer: ['In her twenties', '', ''] };

/** { name, ja, rows: [[what, answer]] } */
export function about(who) {
  const s = M.S, H = s.home, kin = M.adult(who), g = sex(who), school = M.schoolName(s), host = M.hasHost(s), rows = [], add = (k, v) => v && rows.push([k, v]), r = s.story.flags.pals?.[who], met = !!r?.n;
  const tok = FAMILY[kin] || TOKEN[who], home = t => add('To you', (host ? 'Your host ' : 'Your ') + t), student = (age, year) => { add('Age', age); add('School', `${year} at ${school}`); };
  const n = schoolYear() - 1, YEARS = grade(), TEEN = ['15 or 16', '16 or 17', '17 or 18'][n];   // everyone gets older with the player
  let ja = tok && M.nameOf(tok);
  if (FAMILY[kin]) { const old = /^g/.test(kin), t = { mum: 'mum', dad: 'dad' }[kin] || (kin[1] === 'p' ? 'grandpa' : 'grandma'); add('Age', `In ${sex(who) === 'dad' || kin[1] === 'p' ? 'his' : 'her'} ${kin === 'grand' ? 'sixties' : old ? 'seventies' : 'forties'}`); home(t + (/^g[mp]/.test(kin) ? `, on ${kin[2] === 'a' ? 'mum' : 'dad'}’s side` : '')); add('Job', old ? 'Retired' : JOBS.find(j => j[0] === H.jobs[kin])?.[1]); }
  else if (who === 'sib') { add('Age', TEEN); home(g === 'f' ? 'sister' : 'brother'); add('School', `${YEARS} at ${school}, ${H.sibClass === 'same' ? 'in your class' : 'in the class next door'}`); if (H.sibKana) ja = [0, H.sibKana, H.sibKana, H.sibName]; }
  else if (/^(older|young)/.test(who)) { add('Age', { older: ['19 or 20', '20 or 21', '21 or 22'][n], older2: 'In ' + (g === 'f' ? 'her' : 'his') + ' twenties', young: `${7 + n} or ${8 + n}`, young2: String(5 + n) }[who]); home((who[0] === 'o' ? 'older ' : 'little ') + (g === 'f' ? 'sister' : 'brother')); add(who === 'older2' ? 'Job' : 'School', { older: ['Second', 'Third', 'Fourth'][n] + ' year at university', older2: 'Works at a company', young: ['Second', 'Third', 'Fourth'][n] + ' year of primary school', young2: n ? ['First', 'Second'][n - 1] + ' year of primary school' : 'Kindergarten' }[who]); }
  else if (who === 'a' || who === 'b') { add('To you', 'Your classmate and friend'); student(TEEN, YEARS); }
  else if (who in INTO) { add('To you', !met ? 'You haven’t met yet' : partner() === who ? 'You’re going out' : CLASS.includes(who) ? 'Your classmate' : bond(who) < 25 ? 'Someone you’re getting to know' : 'Your friend'); if (AWAY.includes(who)) { add('Age', TEEN); add('School', YEARS + ' at another high school'); } else student(TEEN, CLASS.includes(who) ? YEARS + ', in your class,' : YEARS); if (met) add('Into', INTO[who]); }
  else if (who === 'teacher') { add('Age', `In ${g === 'f' ? 'her thirties' : 'his forties'}`); add('To you', 'Your homeroom teacher'); add('Job', `Teacher at ${school}`); }
  else if (who === 'kohai') { add('To you', 'Your kohai: a younger student'); student(['14 or 15', '15 or 16', '16 or 17'][n], grade(Math.max(1, n))); add('Club', clubHere(s)?.name); }
  else if (who === 'newkid') { add('To you', 'The exchange student you’re helping'); student('15 or 16', 'First-year exchange student'); }
  else if (who === 'rival') { add('To you', 'Your rival, and nearly a friend'); add('Age', TEEN); add('School', `${YEARS} at North High`); }
  else if (/^mgr/.test(who)) { add('To you', 'A manager of the club'); add('School', `${who === 'mgr' ? grade(Math.min(3, n + 2)) : 'Student'} at ${school}`); }
  else if (/^(senpai|captain|club\d|senior)$/.test(who)) { const c = clubHere(s); add('To you', who === 'captain' || who === 'senpai' && n === 1 ? 'Captain of the club' : who === 'senpai' && n ? 'Your senpai, who has left school' : who[0] === 'c' ? 'Someone in the club' : 'Your senpai: an older student'); if (who[0] === 'c' && who !== 'captain') add('School', `Student at ${school}`); else student(...who === 'captain' ? ['17 or 18', 'Third-year'] : n ? ['17 or 18', 'Third-year'] : ['16 or 17', 'Second-year']); add('Club', c?.name || c?.en); }
  else if (who === 'pup') { add('To you', 'Another student'); add('School', `Student at ${school}`); }
  else if (ADULTS[who]) { const [age, to, job] = ADULTS[who]; add('Age', age); add('To you', to || (met ? 'You know each other by now' : 'Someone you’ve run into')); add('Job', job); }
  if (M.S.story.day > 0 && (FAMILY[kin] || who === 'sib' || /^(older|young|a$|b$)/.test(who)) || met && who in INTO) add('Friendship', `${standing(bond(who))}, ${bond(who)} out of 100`);
  const order = ['To you', 'Age']; rows.sort((a, b) => (order.indexOf(a[0]) + 1 || 9) - (order.indexOf(b[0]) + 1 || 9)); return { name: label(who).split(',')[0], ja, rows };
}
/** Opens the card. talk: what the "Go and talk" button does, if there is one. after: runs when it's closed. */
export function profile(who, { talk, after } = {}) {
  const box = $('who'), { name, ja, rows } = about(who), slot = slotOf(who), from = document.activeElement; stop(); hide();
  const shut = then => { box.hidden = true; box.replaceChildren(); stop(); hide(); if (then) then(); else { after?.(); if (from?.isConnected) from.focus({ preventScroll: true }); } };
  box.hidden = false; box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') shut(); }; box.onclick = e => { if (e.target === box) shut(); };
  box.replaceChildren(h('div', { className: 'sheet' }, h('div', { className: 'heard' }, portrait(who), h('div', { className: 'body' }, h('h2', {}, name), ja && h('p', { className: 'line', lang: 'ja' }, lineNodes([[ja[1], ja[2], ja[3], 'a name']], sex(who) === 'm' ? 'm' : 'f')),
    h('dl', { className: 'facts' }, rows.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])))),
    VOICES[slot] && h('div', { className: 'sub voice' }, h('span', { className: 'grow' }, 'Voice', h('small', {}, 'Choosing one plays it')), voiceMenu(who, name, slot, 'pv')),
    h('div', { className: 'row end' }, h('button', { id: 'pshut', className: talk ? '' : 'go', onclick: () => shut() }, 'Close'), talk && h('button', { id: 'ptalk', className: 'go', onclick: () => shut(talk) }, 'Go and talk'))));
  $(talk ? 'ptalk' : 'pshut').focus({ preventScroll: true });
}
/** Someone's face, as a button that opens their card. */
export const faceButton = (who, face = NAMES[who] ? portrait(who) : h('div', { className: 'face icon' }, '♪'), opts) => who === 'letter' || who === 'me' || !NAMES[who] ? face : h('button', { className: 'facebtn', title: 'Profile and voice', aria: { label: `About ${label(who)}` }, onclick: () => profile(who, opts?.()) }, face);

// The second week, days 8 to 14. The words are in content/week2.txt. Needs the maps in js/places.js, so list "places" first in data/extras.json.
import { MAPS } from './maps.js';
import { STORY } from './story.js';
import { TALENTS, chooseTalents, good, bad, talent } from './talents.js';
import { canLike } from './romance.js';
import { EXTRA } from './week.js';
import { byId } from './clubs.js';
import { visit, called, pickClub, offerMove, clubLabel, CRUMB } from './club-places.js';
export { chooseTalents };

export const RECAP = ['Friday’s speech was announced: a place you like. You promised to practise together.', 'The clubs showed off, and you met some very keen older students.', 'Somebody at home had a cold. You bought the medicine.', 'You ate ramen in Koenji with your friends.', 'You gave your speech, and so did your friend.', 'You had a slow, happy Saturday.', 'You visited the shrine.'];

export default function week2(kit) {
  if (!['library', 'clubs', 'roof', 'lane', 'drug', 'sento', 'shrine', 'koenji', 'ramen', 'games'].every(m => MAPS[m])) { console.warn('Week two needs js/places.js.'); return []; }
  const { place, go, talk, card, lessons, bed, morning, evening, toSchool, arrive, changeShoes, toast, NAMES, friend, sib, sex, st, S, h, M } = kit;
  const seat = { a: ['a', [5, 8], 1], b: ['b', [5, 10], 1] }, romance = () => canLike('b');
  const family = dress => [['host', 'host', 0, dress], ...(S().home.parents === 'both' ? [['other', 'sofa', 0, dress]] : []), ...(sib() ? [['sib', 'sib', 0, dress]] : [])].filter(p => p[0] !== 'other' || p[0] in NAMES);
  const wake = async () => { place('home', 'bed', { people: [['host', 'host', 2, 'home']] }); await go('door', 'Set off for school.'); };
  const intoSchool = async () => { await arrive(); await changeShoes(); await go('class', 'Off to class.'); };

  /* ---- "What are you good at?" ---- */
  const lines = name => STORY[name][0].lines, answer = (line, k, c, chosen) => ({ k, w: line.w, en: line.en, v: line.v, get c() { chosen?.(); return c; } }); // c, the comment, is only read once that answer is given
  async function talents(who) {
    let group = ''; const spoken = (kind, id) => lines('d8_' + kind)[TALENTS.findIndex(t => t[0] === id)], other = lines('d8_other');
    await talk(who === 'host' ? 'd8_dinner' : 'd8_lunchtalk'); await chooseTalents(kit);
    const g = S().talents.good.map((id, i) => answer(spoken('good', id), i ? '~' : '+', '', () => { group = talent(id)[4]; })), b = S().talents.bad.map((id, i) => answer(spoken('bad', id), i ? '~' : '+', 'Saying so is a good way to make friends.'));
    if (!g.length) g.push(answer(other[0], '+', 'Nothing wrong with that. You have a whole year to find out.')); if (g.length < 3) g.push(answer(other[2], '~', 'Good answer. This is the right place for it.')); if (g.length < 3) g.push(answer(other[1], '-', 'A rare gift. But is there anything else?'));
    b.push(answer(other[4], b.length ? '~' : '+', 'Very confident! You’ll be reminded of that one day.'), answer(other[5], '~', 'It won’t stay secret for long. It never does.')); if (b.length < 3) b.push(answer(other[3], '-', 'Good to know. But the question was what you’re not good at.'));
    STORY.d8_tell = [{ t: 'ask', q: 'What do you say you’re good at?', hint: '〜が得意です (ga tokui desu) is “I’m good at”.', opts: g }]; await talk('d8_tell');
    if (group) await talk(`d8_${group}_${who}`); await talk('d8_ask_' + who);
    STORY.d8_tellbad = [{ t: 'ask', q: 'And what do you say to that?', hint: '〜は苦手です (wa nigate desu) is “I’m not very good at”.', opts: b }]; await talk('d8_tellbad'); await talk('d8_end_' + who);
  }

  /* ---- the club fair ---- */
  async function visits() {
    const seen = []; if (Object.values(M.seventh(S())).includes(1)) await talk('k_late');
    while (true) {
      const id = await pickClub(card, seen.length ? 'Who’s next?' : 'Which club will you visit?', 'You can visit up to three today. Nobody joins for real until the end of April.', seen); await visit(kit, byId(id), seen.length); seen.push(id);
      if (seen.length === 3 || await card([h('h2', {}, `You visited the ${called(byId(id))} club`), h('p', {}, 'There’s time for another, if you’re not tired.')], [['Visit one more', 1], ['That’s enough for today', 0, true]]) === 0) break;
    }
    const best = byId(seen.length === 1 ? seen[0] : await card([CRUMB(), h('h2', {}, 'Which one did you like best?'), h('p', { className: 'note' }, 'You can still change your mind before the end of April.')], seen.map(id => clubLabel(byId(id))))), next = best.days.find(d => d > 2) || best.days[0];
    st().club = best.name; await offerMove(card); toast(`The ${called(best)} club hopes to see you again on ${['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][next]}.`);
  }
  /** For anyone who skipped Monday or Tuesday: a quick way to catch up, asked once. */
  const catchUp = async () => { if (!st().flags.fair) { st().flags.fair = 1; const id = await pickClub(card, 'Which club did you like?', 'While the days flew by, you looked round the clubs. You can still change your mind before the end of April.', [], [['Not sure yet', 'unsure']]); st().club = id === 'unsure' ? st().club || '' : byId(id).name; await offerMove(card); } };

  return [
    [morning('d8_morning'), () => toSchool(), async () => { await intoSchool(); place('class', 'door', { people: [['teacher', 'teacher'], ['a', 'a', 0], ['b', 'b', 0]], dir: 1 }); await go('seat', 'Take your seat. Your teacher has news.'); await talk('d8_speech'); },
      () => lessons(8, 0), async () => { place('class', 'seat', { people: [['a', [7, 6], 1], seat.b], dir: 3 }); await go('b', `${friend('b')} is staring at a blank page.`); await talk('d8_worry'); if (!M.hasHost(S())) { await go('a', `${friend('a')} wants to know more about you.`); await talents('a'); } }, () => lessons(8, 1), evening('d8_home'),
      async () => { if (M.hasHost(S())) { place('home', 'in', { people: family('home'), light: 'evening', dress: 'home' }); await go('host', 'Dinner’s ready, and there are questions.'); await talents('host'); } }, () => bed()],

    [wake, () => toSchool(), intoSchool, () => lessons(9, 0), async () => { place('library', 'door', { people: [['librarian', 'librarian', 1], ['b', [7, 8], 1]], dir: 3 }); await go('b', `${friend('b')} is waiting at a table.`); await talk('d9_library'); }, () => lessons(9, 1),
      async () => { place('gate', 'door', { people: [['a', [12, 8], 3], ['senior', 'tree', 2]], dir: 2 }); await go('a', 'There’s music and shouting outside.'); await talk('d9_fair'); }, async () => { await visits(); st().flags.fair = 1; }, evening('d9_home'), () => bed()],

    [async () => { place('home', 'bed', { people: [['host', 'host', 2, 'home']], dir: 2 }); await go('host', 'Your host doesn’t look well.'.replace('Your host', NAMES.host())); await talk('d10_ill'); await go('door', 'Set off for school.'); }, () => toSchool(), intoSchool, () => lessons(10, 0), () => lessons(10, 1),
      async () => { place('lane', 'town', { light: 'evening', dir: 1 }); await go('drug', 'Stop at the chemist’s for the medicine: 薬 (kusuri).'); place('drug', 'door', { people: [['nurse', 'keeper']], dir: 3 }); await go('counter', 'Ask the pharmacist.'); await talk('d10_pharmacy'); place('lane', 'drug', { light: 'evening', dir: 1 }); await go('home', 'Take the medicine home.'); },
      async () => { place('home', 'door', { people: [['host', 'sofa', 0, 'home'], ...(sib() ? [['sib', 'kitchen', 3, 'home']] : [])], light: 'evening' }); await go('host', 'Hand over the medicine.'); await card([h('h2', {}, 'Your turn to look after someone'), h('p', {}, `Rice, plenty of water, low heat.${sib() ? ` ${NAMES.sib()} chops the spring onions.` : ''} An hour later you carry a steaming bowl to the sofa.`)], [['Serve it', 1, true]]); await talk('d10_care'); if (good('cooking', 'baking')) await talk('d10_cookgood'); else if (bad('cooking', 'baking')) await talk('d10_cookbad'); }, () => bed()],

    [morning('d11_morning'), () => toSchool(), async () => { await intoSchool(); place('class', 'door', { people: [['a', [7, 6], 2], seat.b], dir: 1 }); await go('a', `${friend('a')} has a plan.`); await talk('d11_invite'); }, () => lessons(11, 0),
      async () => { place('roof', 'door', { people: [['a', 'a', 1], ['b', 'b', 1]], dir: 3 }); await go('a', 'Lunch on the roof today.'); await talk('d11_lunch'); await go('b', `${friend('b')} has the speech out again.`); await talk('d11_practice'); }, () => lessons(11, 1),
      async () => { await card([h('p', { className: 'crumb', lang: 'ja' }, '掃除当番 (Cleaning duty)'), h('h2', {}, 'It’s your turn to clean'), h('p', {}, 'Students take turns to sweep the classroom and wipe the board. ' + M.placed('Your friends go on ahead to Koenji. You have time to phone home.'))], [['Phone home', 1, true]]); place('gate', 'door', { light: 'evening', dir: 0 }); await talk('d11_phone'); await go('gate', 'Off to Koenji.'); },
      M.area().code ? async () => { const eve = { light: 'evening', dir: 2 }; place('town', 'station', eve); await go('start', 'Now, which way? Come out of the station.'); await talk('d11_exit'); if (bad('directions')) await talk('d11_lostbad'); await go('station', 'Go back through the station.'); place('town', 'station', { people: [['a', [36, 8], 1], ['b', [37, 8], 1]], ...eve }); await go('a', 'The right exit, at last! There they are!'); toast('On to the ramen shop.'); await go('shop2', 'Follow the smell of ramen.'); } :
      async () => { place('koenji', 'station', { light: 'evening', dir: 0 }); await go('start', 'Koenji. Now, which way? Come out of the station.'); await talk('d11_exit'); if (bad('directions')) await talk('d11_lostbad'); await go('station', 'Go back through the station.'); place('koenji', 'station', { people: [['a', [6, 8], 1], ['b', [7, 8], 1]], light: 'evening', dir: 0 }); await go('a', 'The north exit, at last. There they are!'); toast('On to the ramen shop.'); await go('ramen', 'Follow the smell of ramen.'); },
      async () => { place('ramen', 'door', { people: [['ramen', 'keeper', 0], ['a', [8, 6], 3], ['b', [6, 6], 3]], light: 'evening', dir: 3 }); await go('machine', 'Everyone’s sitting down. What’s this machine for?'); await go('seat', 'Sit down with your friends.'); await talk('d11_ramen'); },
      async () => { place('home', 'door', { people: [['host', 'host', 0]], light: 'night' }); await go('sofa', 'It was a lovely evening. So why do you feel a bit flat?'); await talk('d11_home'); }, () => bed()],

    [morning('d12_morning'), () => toSchool(), async () => { place('gate', 'gate', {}); await go('door', 'Go into school.'); place('hall', 'door', { people: [['b', 'friend'], ['a', [12, 4], 1]], dir: 0 }); await changeShoes(); await go('b', `${friend('b')} is very pale.`); await talk('d12_charm'); await go('class', 'Time to go in.'); },
      async () => { place('class', 'seat', { people: [['teacher', [11, 4], 0], ['a', 'a', 0], ['b', 'b', 0]], dir: 3 }); await go('front', 'It’s your turn. Walk to the front of the class.'); await talk('d12_speech'); }, () => lessons(12, 0),
      async () => { place('class', 'seat', { people: [['b', 'front', 0], ['teacher', [11, 4], 0], ['a', 'a', 0]], dir: 3 }); await card([h('h2', {}, `And now, ${friend('b')}`), h('p', {}, 'The last speech of the day. The room goes quiet.')], [['Listen', 1, true]]); await talk('d12_bspeech'); }, () => lessons(12, 1),
      async () => { if (S().life.romance && Object.keys(st().marks).some(k => k.startsWith('d5_letter'))) { place('hall', 'class', { people: [['a', [8, 5], 1]], dir: 1, light: 'evening' }); await go('a', `${friend('a')} is waving something.`); await talk('d12_letter'); st().flags.letter2 = 1; } }, evening('d12_home'),
      async () => { const picnic = (st().plan || 'friends') !== 'friends'; st().flags.plan2 = await card([h('p', { className: 'crumb', lang: 'ja' }, '週末 (The weekend)'), h('h2', {}, 'What are you doing tomorrow?')], [[picnic ? 'The picnic with friends, at last' : M.placed('The arcade in Nakano, with friends'), 'friends', true], [`The public bath with your ${M.hasHost(S()) ? 'host ' : ''}family`, 'family'], ...(sib() ? [[`A secret shopping trip with ${NAMES.sib()}`, 'sib']] : []), ...(EXTRA.explore ? [['Explore Tokyo on your own', 'explore']] : [])]); }, () => bed()],

    [catchUp, async () => {
      const p = st().flags.plan2 || 'friends';
      if (p === 'friends' && (st().plan || 'friends') !== 'friends') { place('park', 'gate', { people: [['a', 'a', 1, 'out'], ['b', 'b', 3, 'out']], dress: 'out', dir: 3 }); await go('a', 'Join the picnic.'); await talk('d13_picnic'); if (good('photography', 'video')) await talk('d13_photo'); }
      else if (p === 'friends') { place('games', 'door', { people: [['a', [3, 5], 2, 'out'], ['b', [5, 5], 1, 'out']], dress: 'out', dir: 3 }); await go('a', `${friend('a')} is glued to a crane game.`); await talk('d13_arcade'); if (good('gaming', 'crane')) await talk('d13_gamer'); }
      else if (p === 'family') { place('lane', 'home', { people: [['host', [7, 8], 0], ...(sib() ? [['sib', [8, 9], 0]] : [])], dress: 'out', light: 'evening', dir: 0 }); await go('host', 'The whole family is waiting outside.'); place('sento', 'door', { people: [['granny', 'keeper']], dress: 'out', light: 'evening', dir: 3 }); await go('counter', 'Say hello at the front desk.'); await talk('d13_family'); await card([h('h2', {}, 'An hour later'), h('p', {}, 'Hot, clean, and pink as a prawn, you meet everyone back in the lounge.')], [['Find a seat', 1, true]]); place('sento', 'look', { people: [['host', 'sofa', 0], ...(sib() ? [['sib', [6, 5], 0]] : []), ['granny', 'keeper']], dress: 'home', light: 'evening', dir: 3 }); await go('milk', 'There’s a fridge in the corner.'); await talk('d13_milk'); }
      else if (p === 'explore') { place('town', 'home', { dress: 'out', dir: 3 }); if (EXTRA.explore) await EXTRA.explore(); }
      else { place('town', 'home', { people: [['sib', 'shop2', 1, 'out']], dress: 'out', dir: 3 }); await go('sib', `${NAMES.sib()} is waiting by the shops, looking mysterious.`); await talk('d13_sib'); place('home', 'door', { people: [['host', 'host', 0, 'home'], ['sib', 'in', 2, 'out']], dress: 'out', light: 'evening' }); await go('host', 'Give the present, with both hands.'); await talk('d13_gift'); } },
      async () => { if ((st().flags.plan2 || 'friends') === 'friends' && romance()) { place('park', 'bridge', { people: [['b', 'b2', 0, 'out']], dress: 'out', light: 'evening', dir: 1 }); await go('b', `${friend('b')} is walking home the same way.`); await talk('d13_walk'); if (st().flags.letter2) await talk('d13_secret'); } }, () => bed()],

    [async () => { place('home', 'bed', { people: [['host', 'host', 2, 'home']], dress: 'home', dir: 2 }); await go('host', 'Good morning. It’s Sunday.'); await talk('d14_morning'); },
      async () => { place('shrine', 'gate', { people: [['host', [10, 8], 0], ['miko', 'miko', 0]], dress: 'out', dir: 3 }); await go('wash', 'Rinse your hands at the basin first.'); await go('box', 'Walk up to the offering box.'); await talk('d14_shrine'); },
      async () => { place('home', 'door', { people: family('home'), dress: 'out', light: 'evening' }); await go('host', 'Tea’s ready.'); await talk('d14_evening'); }, () => kit.summary('Your second week in Japan')]];
}

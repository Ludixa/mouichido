// The things to do around Tokyo: karaoke, the cinema, bowling, photo stickers, the aquarium quiz, a baseball game, goldfish, fireworks and the bakery till.
// Nothing here can go badly wrong: a mistake is just another try, and every game with a knack to it can also be played without the knack.
import * as M from './state.js';
import { STORY } from './story.js';
import { $, h, en, shuffle, wordsOf, lineNodes, clip, plain, band } from './ui.js';
import { say, stop } from './audio.js';
import { board } from './lessons.js';
import { play, study } from './sound.js';
import { keep } from './resume.js';
import { person } from './people.js';
import { frame } from './sprite.js';
import { lines, count, next, heard, pickRounds, over } from './yeargames.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const before = l => l.en.split(':')[0], after = l => l.en.slice(l.en.indexOf(':') + 1).trim(), big = t => t[0].toUpperCase() + t.slice(1);
const fits = name => lines(name).filter(l => !l.b || l.b === band());
const canvas = (w, hgt, label) => h('canvas', { width: w, height: hgt, style: `width:100%;max-width:${w * 1.5}px;display:block;margin:0 auto 12px;border-radius:10px;image-rendering:pixelated;touch-action:none`, role: 'img', aria: { label } });
/** Runs draw(seconds since the start) on every frame until it's told to stop, or the canvas has gone. */
function loop(c, draw) { let on = true; const t0 = performance.now(), f = n => { if (!on || !c.isConnected) return; draw((n - t0) / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); return () => on = false; }

/* ---- the bakery till, and the cinema seats ---- */
const BREAD = [['red bean bun', 'あんパン', 'anpan', '#a8643a'], ['melon bun', 'メロンパン', 'meronpan', '#e3c257'], ['curry bun', 'カレーパン', 'karee pan', '#c9803a']];
const wanted = line => BREAD.map(([name]) => +(line.en.match(new RegExp(`(\\d) ${name}`))?.[1] || 0));
/** Hear an order, put the right number of each on the tray. Gives back how many were right the first time. */
export const orders = (n = 4) => keep('game bakery', async () => {
  const b = board('At the till', 'レジ (reji)'), deck = shuffle(fits('tk_g_bread')).slice(0, n); let first = 0;
  for (let k = 0; k < deck.length; k++) await new Promise(go => {
    const line = deck[k], want = wanted(line), put = [0, 0, 0], ear = heard(line, 'passer'), said = h('p', { className: 'note', role: 'status' }, 'Put the order on the tray.'), rows = h('div', { className: 'stall' }); let clean = true;
    const paint = () => rows.replaceChildren(...BREAD.map(([name, ja, ro, c], i) => h('div', { className: 'row' }, h('button', { aria: { label: 'One less: ' + name }, disabled: !put[i], onclick: () => { put[i]--; paint(); } }, '−'), h('b', {}, String(put[i])), h('button', { id: 'add' + i, aria: { label: 'One more: ' + name }, disabled: put[i] > 8, onclick: () => { put[i]++; paint(); } }, '+'), h('span', { style: `width:22px;height:16px;border-radius:50% 50% 40% 40%;background:${c};border:2px solid #6b4632` }), h('span', { lang: 'ja' }, ja), h('small', {}, ` ${ro}, ${name}`))));
    const serve = h('button', { id: 'serve', className: 'go', onclick: () => {
      if (put.join() !== want.join()) { clean = false; play('again'); said.textContent = 'The customer looks at the tray, then at you. Listen once more.'; ear.start(); return; }
      if (clean) first++; play('till'); serve.remove(); rows.querySelectorAll('button').forEach(x => x.disabled = true); ear.reveal(); said.textContent = `Just right. ${line.en}`; next(b, k === deck.length - 1 ? 'Finish' : 'Next customer', go);
    } }, 'Wrap it up');
    globalThis.__order = want; /* for the automatic test */ b.body.replaceChildren(count(k, deck.length), ear.show, ear.tools, rows, said, h('div', { className: 'row end' }, serve)); paint(); ear.start();
  });
  await over(b, 'The queue’s gone', first === n ? 'Every order right the first time. The bakery owner pretends not to be impressed, badly.' : 'Everybody left with the right bread in the end, and most of them left smiling.'); return first;
});

const ROWS = 'ABCDEFGH';
/** Find the seat you hear: first your own, then two for people who can't read their ticket in the dark. */
export const seats = () => keep('game seats', async () => {
  const b = board('Finding the seats', '座席 (zaseki)'), deck = shuffle(fits('tk_g_seat')).slice(0, 3); let first = 0;
  for (let k = 0; k < deck.length; k++) await new Promise(go => {
    const line = deck[k], ear = heard(line, 'waiter'), said = h('p', { className: 'note', role: 'status' }, k ? 'The lights are down, and someone asks you to help with their ticket.' : 'The usher reads out your ticket. Find your seat.'); let clean = true;
    const pick = (e, id) => {
      if (id !== line.en) { clean = false; play('again'); e.currentTarget.disabled = true; said.textContent = `That’s ${id}. Somebody’s already put their coat on it. Listen once more.`; ear.start(); return; }
      if (clean) first++; play('yes'); e.currentTarget.style.background = '#f3c23b'; grid.querySelectorAll('button').forEach(x => x.disabled = true); ear.reveal(); said.textContent = `Yes: ${id}.`; next(b, k === deck.length - 1 ? 'Sit down' : 'Next', go);
    };
    const grid = h('div', { role: 'group', aria: { label: 'Seats' }, style: 'display:grid;grid-template-columns:22px repeat(6,1fr) 10px repeat(6,1fr);gap:4px;max-width:520px;margin:0 auto 12px' },
      h('div', { style: 'grid-column:2/-1;background:#23264a;color:#fff;text-align:center;border-radius:4px;margin-bottom:6px', lang: 'ja' }, 'スクリーン'),
      [...ROWS].map(r => [h('b', { style: 'align-self:center;text-align:center' }, r), Array.from({ length: 12 }, (_, i) => [i === 6 && h('span'), h('button', { title: r + (i + 1), aria: { label: r + (i + 1) }, style: 'padding:0;min-width:0;min-height:30px;font-size:13px;border-radius:7px 7px 3px 3px', onclick: e => pick(e, r + (i + 1)) }, String(i + 1))])]));
    globalThis.__seat = line.en; b.body.replaceChildren(count(k, deck.length), ear.show, ear.tools, grid, said); ear.start();
  });
  await over(b, 'The lights go down', first === 3 ? 'Three seats, no mistakes. The usher gives you a small bow with the torch.' : 'Everyone’s sitting where they should be, just in time for the adverts.'); return first;
});

/* ---- karaoke ---- */
const SONGS = [['tk_song1', '黄色い電車', 'The yellow train', 'bright and quick'], ['tk_song2', '赤信号', 'Red light', 'slow and a little lovesick'], ['tk_song3', 'おかわりの歌', 'The second-helping song', 'very silly, very loud']];
const solid = w => w.length > 3 && w[3] && !w[4] && w[1].length > 1 && !/^\(/.test(w[3]);
/** Pick a song and sing along: the guide voice sings each line, and one word on the screen is missing. Gives back the machine's score. */
export const karaoke = () => keep('game karaoke', async () => {
  const b = board('Karaoke', 'カラオケ (karaoke)'); study(true);
  const [name, ja, title] = await new Promise(r => b.body.replaceChildren(h('p', {}, 'What will you sing? The machine’s guide voice sings along with you.'), h('div', { className: 'grid4' }, SONGS.map((s, i) => h('button', { id: 'song' + i, onclick: () => r(s) }, h('span', { lang: 'ja' }, s[1]), h('small', {}, `${s[2]}: ${s[3]}`))))));
  const deck = lines(name), pool = SONGS.flatMap(s => lines(s[0])).flatMap(l => wordsOf(l.w, 'singer').filter(solid)); let right = 0;
  for (let k = 0; k < deck.length; k++) await new Promise(go => {
    const line = deck[k], ws = wordsOf(line.w, 'singer'), can = ws.filter(solid), gap = can[Math.floor(M.rnd() * can.length)] || ws[0], at = ws.indexOf(gap), text = M.S.jp.mode === 'text';
    const opts = shuffle([gap, ...shuffle(pool.filter((w, i) => w[1] !== gap[1] && w[3] !== gap[3] && !ws.includes(w) && pool.findIndex(x => x[1] === w[1]) === i)).slice(0, 2)]), said = h('p', { className: 'note', role: 'status' }, text ? en(line.en) : 'Which word is missing from the screen?'); let clean = true;
    const show = full => h('p', { className: 'line', lang: 'ja', style: 'color:#fff;font-size:26px;margin:0;text-shadow:0 2px 0 #23264a' }, full ? ws.map(w => w[M.S.jp.script === 'romaji' ? 2 : M.S.jp.script === 'kana' ? 1 : 0] || w[0]).join(M.S.jp.script === 'romaji' ? ' ' : '') : [plain(ws.slice(0, at), M.S.jp.script === 'romaji' ? 2 : M.S.jp.script === 'kana' ? 1 : 0), h('span', { style: 'color:#f3c23b' }, ' ＿＿＿ '), plain(ws.slice(at + 1), M.S.jp.script === 'romaji' ? 2 : M.S.jp.script === 'kana' ? 1 : 0)]);
    const screen = h('div', { style: 'background:linear-gradient(#3f6fc0,#a03f8f);border-radius:12px;padding:30px 16px;text-align:center;margin-bottom:12px;min-height:110px;display:grid;align-content:center' }, show(false));
    const pick = (e, w) => {
      if (w !== gap) { clean = false; e.currentTarget.disabled = true; play('again'); said.textContent = 'A little flat there. Listen to the line once more.'; if (!text) say(clip(line, 'singer')); return; }
      if (clean) right++; play('yes'); b.body.querySelectorAll('.grid4 button').forEach(x => x.disabled = true); screen.replaceChildren(show(true)); said.replaceChildren(en(line.en)); next(b, k === deck.length - 1 ? 'Last note' : 'Next line', go);
    };
    b.body.replaceChildren(h('p', { className: 'note' }, `${title} (${ja}), line ${k + 1} of ${deck.length}`), screen, h('div', { className: 'row' }, h('button', { id: 'replay', onclick: () => say(clip(line, 'singer')) }, 'Listen'), h('button', { id: 'slowly', onclick: () => say(clip(line, 'singer'), true) }, 'Slowly')), h('div', { className: 'grid4' }, opts.map(w => h('button', { lang: 'ja', onclick: e => pick(e, w) }, M.S.jp.script === 'romaji' ? w[2] : M.S.jp.script === 'kana' ? w[1] : w[0], M.S.jp.hints && h('small', {}, w[3])))), said); if (!text) say(clip(line, 'singer'));
  });
  study(false); const score = (76 + right / deck.length * 20 + M.rnd() * 3.9).toFixed(3); await over(b, `${score} points`, right === deck.length ? 'The machine plays a fanfare and shows fireworks. Nobody can sing the next song for clapping.' : 'The machine says your vibrato is “full of feeling”. It says that to everyone, but still.'); return +score;
});

/* ---- bowling ---- */
const PINS = [[0, 0], [1, 0], [2, 0], [3, 0], [.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2], [1.5, 3]];
/** Five frames. Stop the marker in the middle for a straight ball, or just roll it and see. Gives back the score. */
export const bowling = () => keep('game bowling', async () => {
  const b = board('Bowling', 'ボウリング (bouringu)'), frames = [], c = canvas(320, 220, 'A bowling lane with ten pins'), x = c.getContext('2d'), said = h('p', { className: 'note', role: 'status' }, 'Roll when the marker is over the middle.'), table = h('div', { className: 'row', style: 'justify-content:center;gap:6px' }), row = h('div', { className: 'row end' }); let up, ball = null, aim = null, stopLoop;
  const box = (c, a, b, w, hh) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, hh); };
  const paint = t => {
    box('#2b3560', 0, 0, 320, 220); for (let y = 0; y < 190; y++) box(y % 24 < 12 ? '#e4b87c' : '#dcae70', 110 - y * .3, y + 10, 100 + y * .6, 1); box('#23264a', 90, 0, 140, 12);
    up.forEach(i => { const [p, q] = PINS[i], a = 124 + p * 24, d = 16 + q * 9; box('#23264a30', a - 4, d + 21, 9, 3); box('#fff', a - 3, d, 6, 7); box('#c7343f', a - 3, d + 7, 6, 2); box('#fff', a - 5, d + 9, 10, 13); });
    if (ball) { const k = Math.min(1, ball.k), y = 186 - k * 150, r = 13 - k * 5; x.fillStyle = '#3558b0'; x.beginPath(); x.arc(160 + ball.off * k * 60, y, r, 0, 7); x.fill(); x.fillStyle = '#ffffff88'; x.fillRect(157 + ball.off * k * 60, y - r + 4, 3, 3); }
    box('#4a5270', 60, 202, 200, 12); box('#5fae69', 146, 202, 28, 12); box('#f3c23b', 157, 202, 6, 12); if (aim === null && !ball) box('#fff', 158 + Math.sin(t * 2.6) * 96, 198, 5, 20); else if (aim !== null) box('#c7343f', 158 + aim * 96, 198, 5, 20);
  };
  const score = () => frames.reduce((n, f, i) => { const roll = frames.slice(i).flat(), sum = f.reduce((a, b) => a + b, 0); return n + sum + (f[0] === 10 ? (roll[1] || 0) + (roll[2] || 0) : sum === 10 ? roll[2] || 0 : 0); }, 0);
  const marks = f => f[0] === 10 ? 'X' : f.length > 1 && f[0] + f[1] === 10 ? `${f[0]} /` : f.join(' '), board5 = () => table.replaceChildren(...Array.from({ length: 5 }, (_, i) => h('span', { style: 'border:2px solid #8790ad;border-radius:6px;min-width:46px;text-align:center;padding:2px 4px' }, frames[i]?.length ? marks(frames[i]) : '–')), h('b', {}, `${score()}`));
  const shout = async key => { const l = lines('tk_g_' + key)[0]; said.textContent = `${plain(wordsOf(l.w, 'gamer'), M.S.jp.script === 'romaji' ? 2 : M.S.jp.script === 'kana' ? 1 : 0)} (${l.en})`; play(key === 'gutter' ? 'again' : 'yes'); await say(clip(l, 'gamer')); };
  let now = 0; for (let f = 0; f < 5; f++) {
    up = PINS.map((_, i) => i); frames.push([]);
    for (let r = 0; r < 2 && up.length; r++) {
      aim = null; ball = null; b.body.replaceChildren(count(f, 5), table, c, said, row); board5(); stopLoop?.(); stopLoop = loop(c, t => paint(now = t));
      const off = await new Promise(go => { row.replaceChildren(h('button', { id: 'easy', onclick: () => go((M.rnd() + M.rnd() - 1) * .7) }, 'Just roll'), h('button', { id: 'go', className: 'go', onclick: () => go(Math.sin(now * 2.6)) }, 'Roll!')); $('go').focus({ preventScroll: true }); });
      row.replaceChildren(); aim = off; ball = { k: 0, off: off * 1.1 }; const t0 = performance.now(); while (ball.k < 1) { ball.k = calm ? 1 : (performance.now() - t0) / 800; await wait(16); }
      const a = Math.abs(off), gutter = a > .72, power = gutter ? 0 : a < .13 ? 1 : Math.max(.25, 1 - a * 1.15), left = up.filter(i => gutter || M.rnd() > power * (Math.abs((PINS[i][0] - 1.5) / 2.2 - off) < .75 ? 1 : .55)), hit = up.length - left.length; up = left; frames[f].push(hit); board5();
      if (!r && hit === 10) await shout('strike'); else if (r && !up.length) await shout('spare'); else if (gutter) await shout('gutter'); else if (up.length < 3) await shout('near'); else { said.textContent = `${hit} pin${hit === 1 ? '' : 's'}: ${hit}本 (${['0', 'ippon', 'nihon', 'sanbon', 'yonhon', 'gohon', 'roppon', 'nanahon', 'happon', 'kyuuhon', 'juppon'][hit]}).`; await wait(calm ? 200 : 700); }
      ball = null;
    }
  }
  stopLoop?.(); const n = score(); await over(b, `${n} points`, n > 90 ? 'Your name goes up on the screen, in katakana, with stars round it.' : 'Your shoes were rented, your style was all your own.'); return n;
});

/* ---- photo stickers ---- */
const FRAMES = [['ピンク', 'Pink', '#ee9ab2', '#fdeef3'], ['空色', 'Sky blue', '#7fb2dc', '#e8f3fb'], ['黄色', 'Yellow', '#f3c23b', '#fff6d8'], ['紫', 'Purple', '#a48fd0', '#f0eafa']];
const WORDS = [['最高！', 'The best!'], ['大好き', 'Love it'], ['ずっと友だち', 'Friends for ever'], ['初めて！', 'First time!'], ['東京', 'Tokyo']];
/** Draws a sticker from what was saved: the people as they look now, the frame, the word. */
export function sticker(p) {
  const c = document.createElement('canvas'); c.width = 200; c.height = 150; const x = c.getContext('2d'), F = FRAMES[p.frame], who = ['me', ...p.who]; x.imageSmoothingEnabled = false;
  x.fillStyle = F[3]; x.fillRect(0, 0, 200, 150); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? F[2] : '#fff'; x.beginPath(); x.arc((i * 61) % 196, (i * 37) % 120, 3 + i % 4, 0, 7); x.fill(); }
  const w = Math.min(64, 190 / who.length); who.forEach((id, i) => { x.drawImage(frame(person(id, 'out', p.dress), 2, 0, p.wear || 'winter', 'happy'), 8, 6, 48, 46, Math.round(100 + (i - (who.length - 1) / 2) * w - 60), i % 2 ? 10 : 17, 120, 115); });
  x.strokeStyle = F[2]; x.lineWidth = 9; x.strokeRect(4, 4, 192, 142); x.strokeStyle = '#fff'; x.lineWidth = 2; x.strokeRect(9, 9, 182, 132);
  x.font = '22px "DotGothic16",sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.strokeText(WORDS[p.word][0], 100, 134); x.fillStyle = p.frame === 2 ? '#d95f8f' : '#a03f6f'; x.fillText(WORDS[p.word][0], 100, 134);
  Object.assign(c.style, { width: '100%', maxWidth: '300px', imageRendering: 'pixelated', borderRadius: '8px' }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `A photo sticker that says ${WORDS[p.word][1]}`); return c;
}
/** Four poses by ear, then the drawing screen. The sticker is kept in the album. */
export const purikura = (who, dress, wear, place) => keep('game purikura', async () => {
  const b = board('Photo stickers', 'プリントシール (purinto shiiru)');
  const n = await pickRounds(b, 'tk_g_pose', 'annc', 4, { face: l => l.en, tries: 'Everyone else is doing something different. Listen once more.', done: l => `Hold it! ${big(after(l))}.`, button: 'Flash!' });
  const l = lines('tk_g_count')[0]; b.body.replaceChildren(h('p', { className: 'line big', lang: 'ja', style: 'text-align:center' }, '三、二、一！')); if (M.S.jp.mode !== 'text') await Promise.race([say(clip(l, 'annc')), wait(4000)]); play('page'); await wait(calm ? 100 : 500);
  const p = { who, dress, wear, place, frame: 0, word: 0, day: M.S.story.day }; await new Promise(done => {
    const paint = () => b.body.replaceChildren(h('p', {}, '落書き (rakugaki), “scribbling”: decorate your picture.'), h('div', { style: 'text-align:center' }, sticker(p)), h('div', { className: 'row', role: 'group', aria: { label: 'Frame' } }, FRAMES.map((f, i) => h('button', { aria: { pressed: String(p.frame === i) }, onclick: () => { p.frame = i; paint(); } }, h('span', { lang: 'ja' }, f[0]), ` ${f[1]}`))), h('div', { className: 'row', role: 'group', aria: { label: 'Words' } }, WORDS.map((w, i) => h('button', { aria: { pressed: String(p.word === i) }, onclick: () => { p.word = i; paint(); } }, h('span', { lang: 'ja' }, w[0]), ` ${w[1]}`))), h('div', { className: 'row end' }, h('button', { id: 'go', className: 'go', onclick: done }, 'Print it'))); paint();
  });
  const F = M.S.story.flags; F.purikura = [...(F.purikura || []), p].slice(-12); await over(b, 'Your stickers are ready', n > 2 ? 'Everyone’s eyes are open. That almost never happens. It’s in your album now.' : 'In one of them you’re all looking in different directions. It’s the best one. It’s in your album now.'); return n;
});

/* ---- the aquarium quiz and the baseball game ---- */
export const fishQuiz = () => keep('game fish', async () => {
  const b = board('What am I?', '海の生き物クイズ (umi no ikimono kuizu)'), n = await pickRounds(b, 'tk_g_fish', 'attendant', 5, { face: before, tries: 'Not that one. Listen for the legs, or the lack of them.', done: l => `${before(l)}: ${after(l)}.` });
  await over(b, n > 3 ? 'The guide claps' : 'Well swum', n > 3 ? 'You know your sea creatures. A small boy asks for your autograph.' : 'The octopus watched the whole quiz. It knew all the answers.'); return n;
});
export const baseball = () => keep('game baseball', async () => {
  const b = board('At the ball game', '野球 (yakyuu)'), n = await pickRounds(b, 'tk_g_ball', 'annc', 6, { face: before, tries: 'The man next to you shakes his head. Listen once more.', done: l => `${before(l)}: ${after(l)}.`, button: 'Next play' });
  await over(b, n > 4 ? 'You followed the whole game' : 'What a game', n > 4 ? 'By the last inning you’re explaining the rules to the row in front.' : 'You weren’t always sure what happened, but you sang at all the right moments, with an umbrella.'); return n;
});

/* ---- goldfish scooping ---- */
/** Scoop until the paper tears. The slower the fish and the closer the scoop, the better it holds. Gives back how many. */
export const goldfish = () => keep('game goldfish', async () => {
  const b = board('Goldfish scooping', '金魚すくい (kingyo sukui)'), c = canvas(320, 200, 'A shallow tank with goldfish in it'), x = c.getContext('2d'), said = h('p', { className: 'note', role: 'status' }, 'Tap a fish to scoop it up. The paper gets weaker every time it’s wet.'), COUNT = ['', '一匹 (ippiki)', '二匹 (nihiki)', '三匹 (sanbiki)', '四匹 (yonhiki)', '五匹 (gohiki)', '六匹 (roppiki)', '七匹 (nanahiki)', '八匹 (happiki)'];
  const fish = Array.from({ length: 9 }, (_, i) => ({ x: 40 + M.rnd() * 240, y: 40 + M.rnd() * 120, a: M.rnd() * 6, v: 12 + M.rnd() * 26, black: i === 4 })); let paper = 100, got = 0, scoop = null, last = 0, end; const done = new Promise(r => end = r);
  const draw = t => {
    const dt = Math.min(.05, t - last); last = t; x.fillStyle = '#5aaad0'; x.fillRect(0, 0, 320, 200); x.fillStyle = '#7cc4e2'; for (let i = 0; i < 26; i++) x.fillRect((i * 47 + (calm ? 0 : t * 8)) % 320, (i * 31) % 200, 16, 2); x.strokeStyle = '#3f6fc0'; x.lineWidth = 10; x.strokeRect(5, 5, 310, 190);
    for (const f of fish) { if (!calm) { f.a += (Math.sin(t * 1.3 + f.v) * .8) * dt; f.x += Math.cos(f.a) * f.v * dt; f.y += Math.sin(f.a) * f.v * dt; if (f.x < 24 || f.x > 296) { f.a = Math.PI - f.a; f.x = Math.max(24, Math.min(296, f.x)); } if (f.y < 24 || f.y > 176) { f.a = -f.a; f.y = Math.max(24, Math.min(176, f.y)); } } x.save(); x.translate(f.x, f.y); x.rotate(f.a); x.fillStyle = f.black ? '#3b3a52' : '#e8502f'; x.beginPath(); x.ellipse(0, 0, 10, 5.5, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-8, 0); x.lineTo(-18, -7 + Math.sin(t * 9 + f.v) * 2); x.lineTo(-18, 7 + Math.sin(t * 9 + f.v) * 2); x.fill(); x.fillStyle = '#fff'; x.fillRect(4, -3, 2, 2); x.restore(); }
    if (scoop) { x.strokeStyle = '#d95f8f'; x.lineWidth = 3; x.beginPath(); x.arc(scoop.x, scoop.y, 19, 0, 7); x.stroke(); x.fillStyle = `rgba(255,255,255,${paper > 0 ? .55 : .1})`; x.fill(); x.beginPath(); x.moveTo(scoop.x + 14, scoop.y + 14); x.lineTo(scoop.x + 40, scoop.y + 40); x.stroke(); }
    x.fillStyle = '#23264a'; x.fillRect(100, 184, 120, 8); x.fillStyle = paper > 40 ? '#fff' : '#ee9ab2'; x.fillRect(101, 185, 118 * Math.max(0, paper) / 100, 6);
  };
  const dip = (px, py) => {
    if (paper <= 0) return; scoop = { x: px, y: py }; const f = fish.map(f => [Math.hypot(f.x - px, f.y - py), f]).sort((a, b) => a[0] - b[0])[0]; paper -= 9 + M.rnd() * 11;
    if (f && f[0] < 24 && M.rnd() < 1 - f[0] / 60 - (f[1].v > 28 ? .15 : 0)) { fish.splice(fish.indexOf(f[1]), 1); got++; play('yes'); paper -= 4; said.textContent = `Got one! That’s ${COUNT[Math.min(8, got)]}.`; } else { play('again'); said.textContent = 'It slips off the edge. 惜しい (oshii), so close!'; }
    if (paper <= 0 || !fish.length) { said.textContent += paper <= 0 ? ' And the paper tears: 破れた (yabureta).' : ''; row.replaceChildren(); next(b, 'Count your fish', end); }
  };
  c.onpointerdown = e => { const r = c.getBoundingClientRect(); dip((e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * 200 / r.height); }; c.onpointermove = e => { if (paper > 0) { const r = c.getBoundingClientRect(); scoop = { x: (e.clientX - r.left) * 320 / r.width, y: (e.clientY - r.top) * 200 / r.height }; } };
  const row = h('div', { className: 'row' }, h('button', { id: 'dip', onclick: () => { const f = shuffle(fish)[0]; if (f) dip(f.x + (M.rnd() - .5) * 24, f.y + (M.rnd() - .5) * 24); } }, 'Scoop for me')); b.body.replaceChildren(c, said, row); const off = loop(c, draw); await done; off();
  await over(b, got ? COUNT[Math.min(8, got)] : 'Not this time', got ? 'You let them all go again, except in your heart. Small animals are counted with 匹 (hiki).' : 'The stall keeper gives you a sympathy sweet. Small animals are counted with 匹 (hiki): one would have been 一匹 (ippiki).'); return got;
});

/* ---- fireworks ---- */
const FIRE = { red: '#ff5a4a', blue: '#5ab4ff', gold: '#ffd35a', golden: '#ffd35a', green: '#6be08a', pink: '#ff9ac8', yellow: '#ffee6a', purple: '#c48aff' };
/** One firework, from the words that describe it. */
const spark = (text, cx = 160) => { const cols = Object.keys(FIRE).filter(k => new RegExp(`\\b${k}\\b`).test(text)).map(k => FIRE[k]); return { t: null, cx, cy: 70, cols: cols.length ? cols : ['#fff'], size: /small/.test(text) ? 34 : 62, shape: /heart/.test(text) ? 'heart' : /star/.test(text) ? 'star' : /willow/.test(text) ? 'willow' : /two rings/i.test(text) ? 'rings' : 'round' }; };
const dots = f => { const out = [], N = f.size > 40 ? 40 : 26; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2;
  if (f.shape === 'heart') out.push([Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16, 0]);
  else if (f.shape === 'star') { const k = i / N * 10, s = Math.floor(k), u = k - s, p = n => { const r = n % 2 ? .42 : 1, q = n * Math.PI / 5 - Math.PI / 2; return [Math.cos(q) * r, Math.sin(q) * r]; }, [A, B] = [p(s), p(s + 1)]; out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, 0]); }
  else if (f.shape === 'rings') out.push([Math.cos(a), Math.sin(a), 0], [Math.cos(a) * .5, Math.sin(a) * .5, 1]);
  else out.push([Math.cos(a), Math.sin(a), 0], [Math.cos(a) * .66, Math.sin(a) * .66, 0], [Math.cos(a) * .33, Math.sin(a) * .33, 0]); } return out; };
function sky(c, live) {
  const x = c.getContext('2d'); return loop(c, t => {
    x.fillStyle = '#141a40'; x.fillRect(0, 0, 320, 200); x.fillStyle = '#fff'; for (let i = 0; i < 30; i++) x.fillRect((i * 83) % 320, (i * 47) % 120, 1, 1);
    for (const f of live) { f.t ??= t; const s = calm ? 1.2 : t - f.t; if (s < 0 || s > 3.6) continue; if (s < .7) { x.fillStyle = '#ffe9b0'; x.fillRect(f.cx - 1, 180 - (180 - f.cy) * s / .7, 3, 8); continue; }
      const k = Math.min(1, (s - .7) / .6), r = f.size * (1 - (1 - k) ** 2), fall = Math.max(0, s - 1.3); x.globalAlpha = Math.max(0, Math.min(1, (3.6 - s) / 1.5));
      for (const [a, b, n] of dots(f)) { x.fillStyle = f.cols[n % f.cols.length]; const px = f.cx + a * r, py = f.cy + b * r + fall * fall * (f.shape === 'willow' ? 16 : 5); x.fillRect(px - 1, py - 1, 3, 3); if (f.shape === 'willow') { x.fillRect(px, py - 7, 1, 7); } } x.globalAlpha = 1; }
    x.fillStyle = '#0b0f28'; x.fillRect(0, 172, 320, 28); for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(i * 8.4, 176 + (i * 7) % 6, 5, 0, 7); x.fill(); } x.fillStyle = '#2b3560'; x.fillRect(0, 190, 320, 10);
  });
}
/** The announcer says what's coming next. Pick it, then watch it go up. */
export const fireworks = () => keep('game fireworks', async () => {
  study(true); const b = board('Fireworks over the river', '花火大会 (hanabi taikai)'), c = canvas(320, 200, 'The night sky over the river'), live = [], all = lines('tk_g_fire'), deck = shuffle(all).slice(0, 6), low = h('div'); let first = 0; b.body.replaceChildren(c, low); const off = sky(c, live), part = { body: low };
  for (let k = 0; k < deck.length; k++) await new Promise(go => {
    const line = deck[k], opts = shuffle([line, ...shuffle(all.filter(l => l !== line)).slice(0, 3)]), ear = heard(line, 'annc'), said = h('p', { className: 'note', role: 'status' }, 'What’s going up next?'); let clean = true;
    low.replaceChildren(count(k, deck.length), ear.show, ear.tools, h('div', { className: 'grid4' }, opts.map(o => h('button', { onclick: e => {
      if (o !== line) { clean = false; e.currentTarget.disabled = true; play('again'); said.textContent = 'Not that one. Listen once more.'; ear.start(); return; }
      if (clean) first++; low.querySelectorAll('.grid4 button').forEach(q => q.disabled = q !== e.currentTarget); ear.reveal(); live.splice(0, live.length, spark(line.en)); play('yes'); said.textContent = `${line.en}. たまや！(Tamaya!)`; next(part, k === deck.length - 1 ? 'The finale' : 'Next one', go);
    } }, o.en))), said); ear.start();
  });
  low.replaceChildren(h('p', { className: 'line', lang: 'ja', style: 'text-align:center' }, 'たまやー！')); live.length = 0; for (let i = 0; i < 9; i++) { live.push({ ...spark(all[i].en, 60 + (i * 83) % 210), cy: 50 + (i * 29) % 50 }); if (!calm) await wait(330); } await wait(calm ? 600 : 1900);
  const l = lines('tk_g_finale')[0], ear = heard(l, 'annc'); await new Promise(go => { low.replaceChildren(ear.show, ear.tools); ear.start(); next(part, 'What a night', go); }); off(); study(false);
  await over(b, 'The smoke drifts away', first > 4 ? 'You called nearly every one before it burst. The people on the next sheet think you work here.' : 'For a moment nobody says anything, in any language.'); return first;
});

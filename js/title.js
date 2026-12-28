// The title screen: carry on, start, load, settings, how to play and credits. The picture behind it is js/title-scene.js.
// It's in the two-week version for now. TITLE_SCREEN in js/config.js turns it on for the whole game.
import * as M from './state.js';
import { GAME, TWO_WEEKS } from './config.js';
import { h, $, toast } from './ui.js';
import { panel } from './panel.js';
import { openButtons, saveToFile } from './savefile.js';
import { feedback } from './feedback.js';
import { creditsText, creditsList } from './credits.js';
import { playSettings } from './notebook.js';
import { drawTitle, hourLook } from './title-scene.js';
import { scene } from './sound.js';
import * as slots from './slots.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, day = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const small = t => h('p', { className: 'note' }, t), row = (...k) => h('div', { className: 'row' }, ...k);
/** A button that asks again before it does something that can't be taken back. */
const sure = (id, text, again, act) => h('button', { id, onclick: e => { const b = e.currentTarget; if (b.dataset.sure) return act(); b.dataset.sure = 1; b.textContent = again; } }, text);

/* ---- the sheets ---- */
/** A sheet that can draw itself again, keeping its place. */
function sheet(title, body) {
  const box = h('div', {}), draw = () => { const top = box.closest('.sheet'), y = top?.scrollTop, held = document.activeElement?.id; box.replaceChildren(...[body(draw)].flat(9).filter(Boolean)); if (top) top.scrollTop = y; if (held) $(held)?.focus({ preventScroll: true }); };
  draw(); return panel(title, box);
}
const go = () => slots.reopen(slots.started() ? 'story' : 'edit');
/** The story being played, three places to keep others, and files. Also opened from the notebook. */
export const saves = () => sheet('Saved stories', draw => {
  const now = slots.started(), keep = n => { toast(slots.put(n) ? 'Kept.' : 'There’s no room for it here. Save it to a file instead.'); draw(); };
  const line = (title, text, ...buttons) => h('div', { className: 'slot' }, h('div', {}, h('b', {}, title), h('span', {}, text)), row(...buttons));
  return [line('Playing now', now ? slots.about(M.S) : 'Nothing yet', now && h('button', { id: 'slot-now', className: 'go', onclick: go }, 'Carry on')),
    slots.SLOTS.map(n => {
      const s = slots.look(n), load = () => { if (slots.open(n)) go(); else toast('That save couldn’t be opened.'); };
      return line('Slot ' + n, s ? `${slots.about(s.save)}, kept ${day(s.when)}` : 'Empty',
        s && (now ? sure('slot-load-' + n, 'Load', 'Replace the story you’re playing?', load) : h('button', { id: 'slot-load-' + n, onclick: load }, 'Load')),
        now && (s ? sure('slot-keep-' + n, 'Save here', 'Replace this one?', () => keep(n)) : h('button', { id: 'slot-keep-' + n, onclick: () => keep(n) }, 'Save here')),
        s && sure('slot-clear-' + n, 'Delete', 'Delete for good?', () => { slots.clear(n); draw(); }));
    }),
    small('The story you’re playing saves by itself after every line. A slot keeps a copy of it as it is now, on this device.'),
    h('h3', {}, 'From somewhere else'), row(...openButtons()), small('A save file works on any computer or phone, and in the Windows app.')];
});
const settings = () => sheet('Settings', draw => playSettings(() => { M.save(); draw(); }));
const credits = () => {
  const list = h('div', {}, h('p', {}, 'Loading the full list…')), load = () => creditsList().then(l => list.replaceChildren(...l)).catch(() => list.replaceChildren(h('p', {}, 'The full list could not load.'), h('button', { onclick: load }, 'Try again')));
  load(); panel('Credits', h('p', {}, creditsText()), h('h3', {}, 'Art, music, sound and maps'), list);
};
const how = () => panel('How to play', ...[['Listen, then answer', 'People speak Japanese to you. Play a line again, slow it down, or show the text and the English when you need them. A wrong answer never ends anything.'], ['Click any Japanese word', 'You’ll hear it and see what it means, and it’s kept in your notebook.'], ['Get around', 'Tap or click where you want to go, or use the arrow keys. “Take me there” skips the walk.'], ['The notebook', 'Words, grammar, friends, your timetable and every setting are in the notebook, at the top of the screen.'], ['Saving', 'The game saves by itself after every line. Close it whenever you like.']].map(([t, d]) => h('div', {}, h('h3', {}, t), h('p', {}, d))));

/* ---- the screen ---- */
let running = false;
export const showing = () => running;
/** tools: resume() goes back into the story, create() opens the character pages, fresh() clears the character for a new one. */
export function title({ resume, create, fresh }) {
  const box = $('title'), on = slots.started(), making = !on && M.restored && (M.S.far > 0 || !!M.S.me.first); running = true; box.hidden = false; $('app').hidden = true;
  const leave = then => () => { running = false; box.hidden = true; box.replaceChildren(); scene('none'); then(); };
  const startNew = () => {
    if (!on) return leave(making ? () => { fresh(); create(); } : create)();
    const n = slots.free(), begin = shut => { shut(); leave(() => { fresh(); create(); })(); };
    const shut = panel('Start a new story?', h('p', {}, `You’re in the middle of one: ${slots.about(M.S)}. A new story takes its place.`),
      row(n && h('button', { id: 'new-keep', className: 'go', onclick: () => { if (slots.put(n)) begin(shut); else toast('There’s no room for it here. Save it to a file first.'); } }, `Keep the old one in slot ${n}, then start`), h('button', { id: 'new-file', onclick: saveToFile }, 'Save it to a file'), sure('new-lose', 'Start without keeping it', 'Yes, lose the old story', () => begin(shut))),
      !n && small('Your three slots are full. You can make room under Load.'));
  };
  const item = (id, t, act, note, cls = '') => h('button', { id, className: 'item ' + cls, onclick: act }, h('span', {}, t), note && h('small', {}, note));
  const items = [on ? item('t-continue', 'Continue', leave(resume), slots.about(M.S), 'big') : making && item('t-continue', 'Continue', leave(create), 'Carry on making your character', 'big'),
    item('t-new', on || making ? 'New story' : 'Start', startNew, '', 'big'), item('t-load', 'Load', saves), item('t-settings', 'Settings', settings), item('t-how', 'How to play', how), item('t-credits', 'Credits', credits), TWO_WEEKS && item('t-tell', 'Feedback', feedback)].filter(Boolean);
  const view = h('canvas', { role: 'img', aria: { label: 'Two students on a riverbank under a cherry tree, looking out over the town' } });
  box.replaceChildren(view, h('div', { className: 'front' }, h('header', {}, h('h1', { style: `--n:${GAME.nameJa.length}` }, h('span', { lang: 'ja' }, GAME.nameJa), h('small', {}, GAME.name)), h('p', {}, TWO_WEEKS ? 'Two weeks at a Japanese high school' : GAME.tagline)), h('nav', { aria: { label: 'Main menu' } }, items)));
  box.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const at = items.indexOf(document.activeElement); items[(at + d + items.length) % items.length].focus(); };
  items[0].focus({ preventScroll: true }); scene('title', 'day', false, false);
  const pair = [{ look: M.S.look, uniform: M.S.uniform }, M.classmate(M.S)], time = hourLook();
  const step = now => { if (!running) return; drawTitle(view, pair, { now, calm, look: box.dataset.look || time, season: M.S.season }); requestAnimationFrame(step); }; requestAnimationFrame(step);
}

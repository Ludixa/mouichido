// The first page of the two-week version: enough to start playing in a minute. Everything else has a sensible choice made already, and the full character pages are one button away.
import * as M from './state.js';
import { h, $ } from './ui.js';
import { openButtons } from './savefile.js';
const LEVELS = [['new', 'None yet', 'People speak slowly, and words are spelled in English letters'], ['n51', 'A little', 'Greetings, numbers, hiragana'], ['n42', 'I can chat', 'About N4, with some kanji'], ['n32', 'Quite a lot', 'N3 and up, near natural speed']];
/** tools: what the character pages lend. set(change), begin(), all() opens the full pages, setLevel(s, id), setGender(s, g), presets, usePreset(s, id). */
export function welcome({ set, begin, all, setLevel, setGender, presets, usePreset, using }) {
  const s = M.S, card = (id, on, act, t, d) => h('button', { id, aria: { pressed: String(on) }, onclick: act }, h('span', {}, t), d && h('small', {}, d));
  const name = h('input', { type: 'text', id: 'first', value: s.me.first, placeholder: 'Alex', maxLength: 24, autocomplete: 'off', spellcheck: false, oninput: e => set(s => { s.me.first = e.target.value; s.me.kana = e.target.value ? M.toKatakana(e.target.value) : ''; }, false) });
  return [h('p', { className: 'crumb', lang: 'ja' }, 'はじめまして！ (Nice to meet you!)'), h('h2', {}, 'Two weeks at a Japanese high school'),
    h('p', {}, 'You’re an exchange student, and you’ve just landed. Listen to what people say, answer them, make friends, and find your way around Tokyo. A wrong answer never ends anything.'),
    h('div', { className: 'fields' }, h('label', { className: 'field' }, 'Your first name', name), h('div', { className: 'field', role: 'group', aria: { label: 'Play as' } }, 'Play as', h('div', { className: 'row' }, [['girl', 'A girl'], ['boy', 'A boy']].map(([g, t]) => h('button', { id: 'as-' + g, aria: { pressed: String(s.look.gender === g) }, onclick: () => set(s => setGender(s, g)) }, t))))),
    h('h3', {}, 'How much Japanese do you know?'), h('div', { className: 'cards two' }, LEVELS.map(([v, t, d]) => card('lv-' + v, s.jp.level === v, () => set(s => setLevel(s, v)), t, d))),
    h('h3', {}, 'How would you like to play?'), h('div', { className: 'cards two' }, presets.map(([v, t, d]) => card('how-' + v, using() === v, () => set(s => usePreset(s, v)), t, d))),
    h('p', { className: 'note', style: 'margin-top:12px' }, 'You can change all of this while you play. Sound on, and headphones if you have them.'),
    h('div', { className: 'row start' }, h('button', { id: 'begin', className: 'go', onclick: begin }, 'Start the story'), h('button', { id: 'full', onclick: all }, 'Choose everything myself')),
    h('p', { className: 'note', style: 'margin-top:8px' }, 'Your look, host family, school, uniform, home and lessons can all be yours: that’s ten minutes of choices, or none.'),
    h('details', {}, h('summary', {}, 'I’ve played before'), h('p', {}, 'The game saves by itself on this device. If you saved it somewhere else, open it here.'), h('div', { className: 'row' }, ...openButtons()))];
}
/** What a first game starts with here: a line you can see as well as hear, and replies to pick from. */
export const firstSettings = ({ setLevel, usePreset }) => { setLevel(M.S, 'n51'); usePreset(M.S, 'both'); };

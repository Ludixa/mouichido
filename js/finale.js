// The end of the two-week version: what the player did, a way to keep the story, and what the full game has after this. Only used when TWO_WEEKS is on.
import * as M from './state.js';
import { h, NAMES } from './ui.js';
import { portrait } from './people.js';
import { saveToFile, saveAsText } from './savefile.js';
import { feedback } from './feedback.js';
/** Pictures of places in the full game, made by tools/make_previews.py: [file, title, text]. */
const COMING = [['clubs', 'Join a club for real', '53 of them. Train, be the manager, and play for the school'], ['festivals', 'A summer of festivals', 'Yukata, fireworks, and the giant lanterns up north'], ['trip', 'The school trip', 'Three days in Kyoto, Osaka and Nara with your class'], ['winter', 'All the way to spring', 'The culture festival, first snow, exams and graduation day']];
/** kit: the story's tools. people: everyone the player has met. standing(who): how close they are, in words. Resolves with 'explore', 'again' or 'edit'. */
export function finale({ ask, people, standing, club, canExplore }) {
  const st = M.S.story, words = Object.keys(st.words).length, count = (n, one, many = one + 's') => h('div', {}, h('b', {}, n), h('span', {}, n === 1 ? one : many));
  const close = people.map(k => [k, ...standing(k)]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  return ask([h('p', { className: 'crumb', lang: 'ja' }, 'また明日！ (See you tomorrow!)'), h('h2', {}, 'Two weeks in Japan'),
    h('p', {}, `You got off the plane with one suitcase. Now somebody asks where you’ve been when you’re late home.${club ? ` The ${club} club is keeping a place for you.` : ''}`),
    h('div', { className: 'tally' }, count(words, 'word collected', 'words collected'), count(Object.keys(st.gram).length, 'grammar point'), count(st.stars, 'lesson star')),
    h('div', { className: 'pals' }, close.map(([k, , how]) => h('div', {}, portrait(k), h('b', {}, NAMES[k]()), h('span', {}, how)))),
    h('section', { className: 'keepit' }, h('h3', {}, 'Keep your story'), h('p', {}, 'This is where the web version stops. The full game carries on from tomorrow morning, with the same friends, words and choices, so save this and hold on to it.'),
      h('div', { className: 'row' }, h('button', { id: 'end-save', className: 'go', onclick: saveToFile }, 'Save my story'), h('button', { id: 'end-copy', onclick: saveAsText }, 'Copy it as text'))),
    h('h3', {}, 'Next, in the full game'), h('div', { className: 'coming' }, COMING.map(([f, t, d]) => h('figure', {}, h('img', { src: `preview/${f}.png`, alt: '', width: 320, height: 180, loading: 'lazy' }), h('figcaption', {}, h('b', {}, t), d)))),
    h('section', { className: 'keepit' }, h('h3', {}, 'You’re one of the first to finish'), h('p', {}, 'What was good, and what wasn’t? Two lines from you would really help.'), h('button', { id: 'end-notes', onclick: feedback }, 'Write some feedback'))],
  [...(canExplore ? [['Keep exploring Tokyo', 'explore', true]] : []), ['Play again from the start', 'again', !canExplore], ['Change my character', 'edit']]);
}

// Notes for the people making the game. Only in the two-week version. A page can't send anything by itself, so the notes are copied,
// with the place in the story they were written at, and the player sends them to whoever shared the link.
import * as M from './state.js';
import { h, $ } from './ui.js';
import { panel, copyButton } from './panel.js';
import { FEEDBACK_LINK, GAME } from './config.js';
const KEY = 'exchange-student-notes', ASK = [['good', 'What did you enjoy?'], ['odd', 'Was anything confusing, boring or hard to use?'], ['bug', 'Did anything break or sound wrong? What were you doing?']];
const kept = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
/** Where the player is and how they play. No name, and nothing about them. */
export function whereabouts() {
  const { story: s, jp: j, look, school, home } = M.S, last = s.trail.at(-1)?.[0];
  return [`day ${s.day}, step ${s.step}${s.at ? `, in ${s.at.name} line ${s.at.i}` : last ? `, after ${last}` : ''}`, `${$('place')?.textContent || 'character pages'}`, `level ${j.level}, ${j.mode}, replies ${j.replies.join('+')}, written in ${j.script}, speed ${j.speed}`,
    `${look.gender}, ${school.type} ${school.mix}, ${home.area}, started in ${s.start}`, `${innerWidth}x${innerHeight}, ${navigator.userAgent}`].join('\n');
}
export function feedback() {
  const was = kept(), at = whereabouts(), boxes = ASK.map(([k, t]) => [t, h('textarea', { id: 'note-' + k, rows: 2, value: was[k] || '', oninput: e => { const n = kept(); n[k] = e.target.value; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch (x) { /* it can still be copied */ } } })]);
  const text = () => `Notes on ${GAME.name}\n\n${boxes.filter(([, b]) => b.value.trim()).map(([t, b]) => `${t}\n${b.value.trim()}`).join('\n\n') || '(nothing written)'}\n\nWhere I was\n${at}`;
  const all = h('textarea', { className: 'offscreen', readOnly: true, tabIndex: -1, aria: { hidden: 'true' } });
  panel('Tell us what you think', h('p', {}, 'You’re one of the first people to play this, so anything helps, even one line.'), ...boxes.map(([t, b]) => h('label', { className: 'field' }, t, b)),
    h('details', {}, h('summary', {}, 'What gets added to your notes'), h('p', { className: 'note', style: 'white-space:pre-wrap' }, at)), all,
    h('p', { className: 'note' }, 'Nothing is sent by itself. Copy your notes, then ', FEEDBACK_LINK ? h('a', { href: FEEDBACK_LINK, target: '_blank', rel: 'noopener' }, 'paste them here') : 'send them to the person who gave you the link', '.'),
    h('div', { className: 'row end' }, copyButton('copy-notes', text, () => { all.value = text(); return all; }, 'Copied. Now paste them into a message.')));
}

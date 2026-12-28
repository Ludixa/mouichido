// A sheet over whatever is on screen, with a Close button. For things that can be opened from the creator as well as from the story: saves, notes for the makers.
import { h, toast } from './ui.js';
export function panel(title, ...kids) {
  const back = document.activeElement, shut = () => { box.remove(); removeEventListener('keydown', esc, true); back?.focus?.({ preventScroll: true }); }, esc = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
  const box = h('div', { className: 'panel', role: 'dialog', aria: { label: title, modal: 'true' } }, h('div', { className: 'sheet' }, h('div', { className: 'row top' }, h('h2', {}, title), h('button', { id: 'panel-shut', onclick: shut }, 'Close')), ...kids));
  addEventListener('keydown', esc, true); document.body.append(box); box.querySelector('textarea,input,.go')?.focus({ preventScroll: true }); return shut;
}
/** A button that copies text. If the browser won't, the words in the box are selected, ready to copy by hand. */
export const copyButton = (id, text, box, done) => h('button', { id, className: 'go', onclick: async e => {
  const b = e.currentTarget, was = b.textContent;
  try { await navigator.clipboard.writeText(text()); b.textContent = 'Copied'; toast(done); setTimeout(() => { b.textContent = was; }, 2500); }
  catch (x) { const t = box(); t.focus(); t.select(); toast('It’s selected. Copy it with your browser’s own copy.'); }
} }, 'Copy');

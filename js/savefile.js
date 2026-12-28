// Save files: everything about the player and the story in one file that opens in the browser version and in the Windows app.
// Some places don't let a page hand over a file, such as a shared link opened without an account. There the same save can be copied and pasted as text.
import * as M from './state.js';
import { h, toast } from './ui.js';
import { panel, copyButton } from './panel.js';
import { GAME } from './config.js';
import { reopen, started } from './slots.js';

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'save';
/** Hands over a file, or shows the save as text where that isn't possible. */
export async function saveToFile() {
  const filename = `${slug(GAME.name)}-${slug(M.S.me.first || 'save')}-${new Date().toISOString().slice(0, 10)}.json`, data = M.saveFile();
  if (globalThis.claude?.use) {   // on claude.ai a page can only save files through this, and it isn't there for everyone
    const d = await Promise.race([globalThis.claude.use('downloads').catch(() => null), new Promise(r => setTimeout(r, 4000, null))]); if (!d) return saveAsText();
    try { await d.save({ filename, data }); } catch (e) { if (e?.name !== 'AbortError') { toast('The file wasn’t saved. You can copy your save as text instead.'); saveAsText(); } } return;
  }
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' })), a = h('a', { href: url, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export function saveAsText() {
  const box = h('textarea', { id: 'save-text', readOnly: true, rows: 5, spellcheck: false, value: M.saveFile(), aria: { label: 'Your save' }, onfocus: e => e.target.select() });
  panel('Your save, as text', h('p', {}, 'Copy all of it and keep it somewhere safe, such as a note or an email to yourself. To carry on later, or on another device, choose “Paste a save”.'), box, h('div', { className: 'row end' }, copyButton('copy-save', () => box.value, () => box, 'Your save is copied. Paste it somewhere safe.')));
}
const open = t => { if (M.openFile(t)) reopen(started() ? 'story' : 'edit'); else toast('That isn’t a whole save from this game. Check that you have all of it.'); };
export function pasteSave() {
  const box = h('textarea', { id: 'paste-text', rows: 5, spellcheck: false, placeholder: '{"game":"hajimemashite", …', aria: { label: 'Paste your save here' } });
  panel('Paste a save', h('p', {}, started() ? 'This replaces the game you have here.' : 'Paste the text you copied, all of it.'), box, h('div', { className: 'row end' }, h('button', { id: 'open-text', className: 'go', onclick: () => open(box.value.trim()) }, 'Open this save')));
}
/** Opening a save replaces what's here, so it asks first. */
export function openButtons() {
  const pick = h('input', { type: 'file', accept: '.json,.txt,application/json,text/plain', hidden: true, id: 'savefile', onchange: async () => { const f = pick.files[0]; pick.value = ''; if (f) open(await f.text().catch(() => '')); } });
  const file = h('button', { id: 'loadfile', onclick: () => { if (started() && !file.dataset.sure) { file.dataset.sure = 1; file.textContent = 'Replace this game with a file? Choose it'; return; } pick.click(); } }, 'Open a save file');
  return [file, h('button', { id: 'loadtext', onclick: pasteSave }, 'Paste a save'), pick];
}
export const saveButtons = () => h('div', { className: 'row' }, h('button', { id: 'savefile-go', onclick: saveToFile }, 'Save to a file'), h('button', { id: 'savetext-go', onclick: saveAsText }, 'Copy my save'), ...openButtons());

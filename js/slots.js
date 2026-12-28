// Three places to keep a story on this device, beside the one being played, which saves by itself.
import * as M from './state.js';
import { GAME } from './config.js';
export const SLOTS = [1, 2, 3];
const key = n => `${GAME.saveKey}-slot-${n}`;
/** What a menu says about a save: whose it is, and how far they are. */
export const about = s => `${s.me?.first || 'Alex'}, ${s.story.day ? `day ${s.story.day}` : 'the day you arrive'}`;
export const started = (s = M.S) => s.story.on || s.story.day + s.story.step + (s.story.trail?.length || 0) > 0;
/** { when, save } or null. */
export function look(n) { try { const f = JSON.parse(localStorage.getItem(key(n))); return f?.save?.v === 1 ? { when: new Date(f.saved), save: f.save } : null; } catch (e) { return null; } }
/** False when the browser has no room for it, or doesn't let the game save. */
export function put(n) { try { localStorage.setItem(key(n), M.saveFile()); return true; } catch (e) { return false; } }
export function clear(n) { try { localStorage.removeItem(key(n)); } catch (e) { /* nothing to remove */ } }
export const free = () => SLOTS.find(n => !look(n));
export const open = n => M.openFile(localStorage.getItem(key(n)));

/* ---- opening the page again ---- */
const NEXT = 'exchange-student-next';
/** Loads the page afresh and goes straight to 'story' or 'edit' (the character pages) instead of stopping at the title screen. */
export function reopen(where) { try { if (where) sessionStorage.setItem(NEXT, where); } catch (e) { /* then it opens on the title screen */ } location.reload(); }
/** Where the page was asked to go, once. */
export function whereTo() { try { const w = sessionStorage.getItem(NEXT); sessionStorage.removeItem(NEXT); return w || ''; } catch (e) { return ''; } }

// The little bubble beside a Japanese word. Pointing at a word shows what it means; clicking it says it too.
// It works on every bit of Japanese on screen: conversations, signs, menus, titles, the timetable and explanations.
import { S, nameOf } from './state.js';
import { PARTICLES } from './story.js';
import { UI } from './ui-words.js';
import { sayWord } from './audio.js';

const words = new WeakMap(); let box = null, on = null, timer = 0;
const JA = 'ぁ-ゖァ-ヺー々〆一-龥', RUN = new RegExp(`[${JA}](?:[、。！？・「」〜…]*[${JA}])*`, 'g');   // the build splits the same runs, in tools/build_story.py
const line = (cls, text) => { const p = document.createElement('p'); p.className = cls; p.textContent = text; return p; };
/** What to show for a word. full: after a click, everything the player's settings allow. */
function inside(w, full) {
  const j = S.jp, [ja, kana, ro, en, sense] = w, out = [], kanji = ja !== kana, how = j.click;
  if (!full && j.hover === 'reading') return [line('br', kana), line('bs', ro)];
  if (kanji || j.script === 'romaji') out.push(line('br', kana)); if (how !== 'english') out.push(line('bs', ro)); if (en && how !== 'romaji') out.push(line('bm', en));
  if (sense && PARTICLES[sense] && j.tint) out.push(line('bp', `${PARTICLES[sense][2]}: ${PARTICLES[sense][3]}`));
  return out;
}
export function show(at, w, full) {
  box ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bubble', role: 'tooltip' })); const inner = inside(w, full); if (!inner.length) return;
  box.replaceChildren(...inner); box.hidden = false; const r = at.getBoundingClientRect ? at.getBoundingClientRect() : at, b = box.getBoundingClientRect(), up = r.top - b.height - 8;
  box.style.left = Math.max(6, Math.min(innerWidth - b.width - 6, r.left + r.width / 2 - b.width / 2)) + 'px'; box.style.top = (up > 6 ? up : Math.min(innerHeight - b.height - 6, r.bottom + 8)) + 'px';
}
export function hide() { on = null; clearTimeout(timer); if (box) box.hidden = true; }
/** Ties a word to an element. who: 'f' or 'm', the voice that says it when clicked. */
export function tie(el, w, who = 'f', tapped) { words.set(el, { w, who, tapped }); el.classList.add('jw'); return el; }
const at = e => { const el = e.target.closest?.('.jw'); return el && words.has(el) ? el : null; };
addEventListener('pointerover', e => { const el = at(e); if (el === on) return; if (!el) { if (e.pointerType !== 'touch' && on) hide(); return; } if (S.jp.hover === 'off' && !el.matches('.held')) { on = null; return; } hide(); on = el; show(el, words.get(el).w); if (e.pointerType === 'touch') timer = setTimeout(hide, 4000); });
addEventListener('focusin', e => { const el = at(e); if (!el || S.jp.hover === 'off' || !el.matches(':focus-visible')) return; hide(); on = el; show(el, words.get(el).w); });
addEventListener('focusout', e => { if (at(e) === on) hide(); });
addEventListener('pointerdown', e => { if (!at(e)) hide(); }); addEventListener('scroll', hide, true);
addEventListener('click', e => {
  const el = at(e); if (!el) return; const press = el.closest('button,summary,label,a'); if (press && press !== el) return;   // a word inside a button: the button does its own job
  const { w, who, tapped } = words.get(el); on = el; show(el, w, true); sayWord(w, who); tapped?.(w);
});
/** Splits any Japanese in ordinary text into words that can be pointed at. */
function dress(node) {
  const text = node.nodeValue; RUN.lastIndex = 0; if (!RUN.test(text)) return; const up = node.parentElement; if (!up || up.closest('.jw,rt,option,textarea,script,style,.face,[data-plain]')) return;
  const out = document.createDocumentFragment(); let from = 0, any = false;
  for (const m of text.matchAll(RUN)) {
    const list = UI[m[0]] || mine(m[0]); if (!list) continue; any = true; out.append(text.slice(from, m.index)); from = m.index + m[0].length;
    for (const w of list) { if (w.length === 1) { out.append(w[0]); continue; } const s = document.createElement('span'); s.textContent = w[0]; tie(s, w); out.append(s); }
  }
  if (any) { out.append(text.slice(from)); node.replaceWith(out); }
}
const mine = run => { const n = nameOf('S'); return run === n[1] ? [[n[1], n[2], n[3], 'a first name']] : run === S.me.kana ? [[run, run, S.me.first || 'Alex', 'your name']] : run === S.school.ja ? [[run, run, S.school.name || run, 'your school']] : null; };
/** The words in a run of Japanese, for signs painted on the maps. */
export const wordsIn = run => UI[run];
function walk(root) { if (root.nodeType === 3) return dress(root); if (root.nodeType !== 1) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) list.push(w.currentNode); list.forEach(dress); }
new MutationObserver(list => { for (const m of list) m.addedNodes.forEach(n => n.isConnected && walk(n)); if (on && !on.isConnected) hide(); }).observe(document.body, { childList: true, subtree: true });
walk(document.body);

// A name for an animal: three to choose from, three others, or one she writes herself.
import { NAMES } from './words.js';
const clean = s => String(s || '').replace(/[^\p{L}\p{N} '.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
let at = {};
export function ask(G, kind, then, was = '', lines = null, who = null) {
  const L = NAMES[kind].filter(n => n !== was), i = at[kind] = ((at[kind] ?? -3) + 3) % L.length, three = [0, 1, 2].map(j => L[(i + j) % L.length]);
  G.ui.dialog(lines || [['', 'What is its name?']], [...three.map(n => [`${n}.`, () => then(n)]), ['Something else.', () => ask(G, kind, then, was)], ['I will write it down.', () => write(G, kind, then, was)]], G, who);
}
// a small sheet with one line to write on. While it is open the keys belong to it
function write(G, kind, then, was) {
  const b = document.createElement('form'); b.className = 'name9'; b.innerHTML = '<label>Its name</label><input maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button type="submit">That is it</button>'; if (!document.getElementById('name9')) { const s = document.createElement('style'); s.id = 'name9'; s.textContent = '.name9{position:fixed;left:50%;top:26%;transform:translateX(-50%);z-index:60;display:flex;gap:10px;align-items:center;padding:14px 18px;background:#f4e6c8;color:#4a2a1c;border:2px solid #8d5a34;border-radius:10px;box-shadow:0 10px 30px #0006;font:600 17px/1.2 Georgia,serif}.name9 input{width:190px;font:600 18px Georgia,serif;padding:7px 10px;border:1px solid #b98d5d;border-radius:6px;background:#fffaf0;color:#3a2016;outline:none;user-select:text;-webkit-user-select:text}.name9 button{font:600 16px Georgia,serif;padding:8px 12px;border:0;border-radius:6px;background:#8d2f1d;color:#fff4dd}'; document.head.append(s); }
  const i = b.querySelector('input'), stop = e => e.stopPropagation(), end = () => { const n = clean(i.value); b.remove(); G.ui.talking = null; if (n) then(n); else ask(G, kind, then, was); }; for (const k of ['keydown', 'keyup', 'keypress', 'pointerdown', 'touchstart', 'mousedown', 'click']) b.addEventListener(k, stop); b.onsubmit = e => { e.preventDefault(); end(); }; G.inp.x = G.inp.y = 0; G.ui.talking = true; document.body.append(b); setTimeout(() => i.focus(), 30);
}

import { coarse } from './side.js';
// A phone can throw the page out without a word, and nothing is left that could tell why. So the game keeps a short diary of its last runs in the browser: when it was last alive and what it was doing.
// A run that ended without a goodbye makes the next one lighter on phones and tablets (EASE): smaller pictures first, then a coarser shadow too. The address with ?notes shows the diary.
const NAME = 'saebyeok-runs', MAX = 12, LEAN = coarse(); let all = []; try { all = JSON.parse(localStorage.getItem(NAME)) || []; } catch { /* first visit */ } if (!Array.isArray(all)) all = [];
const before = all.at(-1), now = Date.now(), broke = !!before && (!before.bye || before.lost) && now - before.t < 3 * 864e5, step = LEAN ? Math.min(2, (before?.ease || 0) + (broke ? 1 : 0)) : 0;
export const EASE = { step, dpr: [2, 1.5, 1.2][step], sun: LEAN ? [2048, 2048, 1024][step] : 4096 }, BEFORE = { broke, doing: before?.doing || '', lived: before ? Math.round((before.t - before.at) / 1000) : 0 };
const me = { at: now, t: now, ease: step, doing: 'loading', bye: 0, bad: [] }; all.push(me); while (all.length > MAX) all.shift();
const write = () => { me.t = Date.now(); try { localStorage.setItem(NAME, JSON.stringify(all)); } catch { /* full or forbidden */ } }; write();
export const lost = () => { me.lost = 1; me.bad.push('the graphics card let go of the picture'); write(); }; // counts as a sudden stop too
export const doing = text => { if (me.doing !== text) { me.doing = text; write(); } };
export function start(G, PLACE) { // looks every two seconds what is going on
  setInterval(() => { if (document.hidden) return; const s = G.save; me.doing = G.lost ? 'the picture had gone' : G.film ? 'a film in ' + (PLACE[G.W.zone] || G.W.zone) : G.playing ? `${PLACE[G.W.zone] || G.W.zone}, part ${s?.stage} of the story` : /^on the way/.test(me.doing) ? me.doing : 'the title page'; me.bad = (globalThis.FAULTS || []).slice(-4).map(f => `${f.name}: ${f.text.slice(0, 160)}`); write(); }, 2000);
  if (new URLSearchParams(location.search).has('notes')) notes();
}
const bye = on => { me.bye = on; write(); }; addEventListener('pagehide', () => bye(1)); addEventListener('pageshow', () => bye(0)); document.addEventListener('visibilitychange', () => bye(document.hidden ? 1 : 0));
function notes() { const p = document.createElement('pre'); p.style.cssText = 'position:fixed;inset:0;z-index:99;margin:0;padding:1.2rem 4rem;overflow:auto;background:#160d14;color:#f4e8cd;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap;user-select:text;-webkit-user-select:text'; p.textContent = `${navigator.userAgent}\n${innerWidth} x ${innerHeight}, ${devicePixelRatio} dots\n\n` + [...all].reverse().map(r => `${new Date(r.at).toLocaleString()}  ${Math.round((r.t - r.at) / 1000)} s  ${r === me ? 'this run' : r.lost ? 'THE PICTURE WENT AWAY' : r.bye ? 'closed' : 'STOPPED BY ITSELF'}  step ${r.ease}\n   ${r.doing}${r.bad?.length ? '\n   ' + r.bad.join('\n   ') : ''}`).join('\n'); document.body.append(p); }

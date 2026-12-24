import { coarse } from './side.js';
// A connection that comes and goes, as on a phone on the way: whatever was asked for is asked for again after a pause, and the pause grows. off says that the last try found no way out
export const NET = { off: 0, since: 0 };
const TRIES = coarse() ? 4 : 30, pause = i => new Promise(r => setTimeout(r, Math.min(8000, 500 * 2 ** i))), out = e => e?.name === 'TypeError' && /fetch|network|load|connection|stream/i.test(e.message || '');
export async function insist(f, tries = TRIES) { for (let i = 0; ; i++) try { const r = await f(i); NET.off = 0; return r; } catch (e) { if (!out(e)) throw e; if (!NET.off) NET.since = performance.now(); NET.off = 1; if (i >= tries) throw e; await pause(i); } }
export const call = url => insist(() => fetch(url));
// a file of the game's own code. A browser may remember that a file did not come, so the next try asks for it under another name. Everybody who asks gets the same one
const HAVE = new Map();
export const code = name => { if (!HAVE.has(name)) { const p = insist(i => import(i > 1 ? `${name}?${i}` : name), 999); HAVE.set(name, p); p.catch(() => HAVE.delete(name)); } return HAVE.get(name); };
// whoever waits for a place gives up after ten seconds without a way out. The files are still asked for, so the place may be there at the next try
export function orElse(p) { let t; const t0 = performance.now(); return Promise.race([p, new Promise((_, no) => { t = setInterval(() => { if (NET.off && performance.now() - Math.max(NET.since, t0) > 10e3) no(new Error('no internet')); }, 400); })]).finally(() => clearInterval(t)); }

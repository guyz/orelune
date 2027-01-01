// How movements are written and strung together: one flows into the next without a gap, each time a little slower or faster, so nothing looks like a loop
import { K } from '../../../rig.js';
import { ACTS } from '../../../acting.js';
const rr = (a, b) => a + Math.random() * (b - a);
export { K, ACTS };
export const DOWN = [0, 0, -1], act = (name, o) => { ACTS[name] = { name, own: 1, work: 1, in: 7, ...o }; return name; };
// ---------- ways to sit and lean: what the rest of a movement is laid upon ----------
// hip: where the hips go from standing (x to the left hand, -y in front, z up), sp and ch: lower and upper back, fL and fR: feet, lh and rh: where the hands rest
const TH = { palmL: [.05, .15, -1], dirL: [-.12, -1, -.18], hL: 'relaxed', poL: [.8, .55, .1] }, THR = { palmR: [-.05, .15, -1], dirR: [.12, -1, -.18], hR: 'relaxed', poR: [-.8, .55, .1] };
export const POSE = {
  stand: {},
  bench: { hip: [0, .40, -.545], hr: [0, 0, 0], sp: [.05, 0, 0], ch: [.07, 0, 0], hd: [-.02, 0, 0], lh: [.135, -.235, .985], ...TH, rh: [-.135, -.235, .985], ...THR },
  ground: { hip: [0, .34, -.715], sp: [.24, 0, 0], ch: [.30, 0, 0], hd: [-.22, 0, 0], lh: [.085, -.335, 1.02], palmL: [-.3, .6, -.7], dirL: [-.85, -.6, -.1], hL: 'loose', poL: [.9, .2, -.2], rh: [-.085, -.325, 1.045], palmR: [.3, .6, -.7], dirR: [.85, -.6, -.1], hR: 'loose', poR: [-.9, .2, -.2] },
  // one leg stretched out, one hand behind on the grass
  loll: { hip: [0, .36, -.725], hr: [0, .05, 0], sp: [-.06, 0, 0], ch: [-.10, -.04, .06], hd: [.10, 0, 0], fL: [.05, -.24, 0], lh: [.10, -.32, 1.00], palmL: [-.1, .3, -1], dirL: [-.3, -1, -.1], hL: 'relaxed', poL: [.9, .3, -.1], rh: [-.30, .26, .74], palmR: [0, .1, -1], dirR: [-.5, .75, -.2], hR: 'open', poR: [-.7, .4, -.2] },
  wall: { hip: [0, .11, -.030], sp: [-.07, 0, 0], ch: [-.07, 0, 0], hd: [.07, 0, 0], fL: [.02, -.07, 0], fR: [-.02, -.04, 0] },
};
// a step before a house and the rim of a well: the same as on a bench, a little lower and a little higher
POSE.step = { ...POSE.bench, hip: [0, .44, -.590], sp: [.10, 0, 0], ch: [.12, 0, 0], hd: [-.05, 0, 0], lh: [.115, -.275, .99], rh: [-.115, -.275, .99] }; POSE.rim = { ...POSE.bench, hip: [0, .42, -.455] };
const ADD = ['hip', 'hr', 'sp', 'ch', 'hd', 'fL', 'fR'], sum = (a, b) => a && b ? a.map((v, i) => v + b[i]) : a || b, HANDS = [['lh', 'palmL', 'dirL', 'hL', 'poL'], ['rh', 'palmR', 'dirR', 'hR', 'poR']];
export const upon = (key, b) => { const k = { ...key }; for (const n of ADD) { const v = sum(k[n], b[n]); if (v) k[n] = v; } if (!k.tp) for (const H of HANDS) if (!k[H[0]] && b[H[0]]) for (const n of H) if (b[n] !== undefined) k[n] = b[n]; return k; };
// the same movement by somebody who sits or leans: hone@bench
export const sat = (n, pose) => { if (pose === 'stand' || !pose) return n; const name = `${n}@${pose}`; if (!ACTS[name]) { const m = ACTS[n]; if (!m) return n; ACTS[name] = { ...m, name, own: 1, work: 1, in: 7, free: 0, keys: m.keys.map(k => { const q = upon(k, POSE[pose]); q.t = k.t; q.e = k.e; if (k.ev) q.ev = k.ev; return q; }) }; } return name; };
// ---------- one after the other ----------
export const start = (p, n, tool, o = {}) => { const g = p.a.ges, m = ACTS[n]; if (!m) return null; if (!g.mine9) { g.wear0 = g.wear; g.mine9 = 1; } g.wear = tool || null; const q = g.play(n, { tag: 'toil', slow: o.exact ? 1 : (p.pace9 ||= rr(.94, 1.10)) * rr(.94, 1.08) * (o.slow || 1), in: o.in, loop: o.loop }); if (q) p.toil = 1; return q; };
export const stop = p => { const g = p.a?.ges; if (g) { for (const q of g.L) if (q.tag === 'toil') q.out = 1; if (g.mine9) { g.wear = g.wear0; g.mine9 = 0; } } p.toil = 0; p.tick = rr(.1, .7); };
// the movement that is on now, if it is one of ours. ends: how long it still goes
export const on = p => { const q = p.a.ges.now; return q && q.tag === 'toil' ? q : null; }, left = p => { const q = on(p); return q ? q.dur - q.t : 0; };

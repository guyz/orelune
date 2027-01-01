// Building a place a few milliseconds at a time. The islands, the Drowned Hall, the theatre and the caves were raised in one go: on a phone the picture stood still for up to half a second, lantern and all.
// A place is now a generator that says `yield` wherever it may rest. raise() works on it in slices (load.js), and what the makers keep in W.tall and W.later is only there while they work, as in world.js build
import * as T from '../../vendor/three.module.js';
import { slices } from '../load.js';
export async function raise(W, zone, make) {
  if (W.places[zone]) return W.places[zone]; return W.places[zone] = await calm(W, make(W));
}
export function calm(W, it) { let mine = null; return slices({ next: () => { const t = W.tall, l = W.later; W.tall = mine; W.later = null; try { return it.next(); } finally { mine = W.tall; W.tall = t; W.later = l; } } }); }
// the three steps of Place.finish, with rests. names: the kinds of ground, when the gaps between bent squares are to be closed
export function* soil(f, names) { const G = yield* f.meshing(); if (names) yield* strips(f, names, G); return G; }
export function* done(P, names) { const f = P.f; P.group.add(yield* soil(f, names)); yield; yield* P.W.committing(P.zone); yield; yield* f.gridding(); yield; }
// small upright strips between squares that meet at different heights: the same as seal() in look_coast.js, without a list and a word for every square
const FLAT = { path: [0, 1, 0, 0], rock: [0, 0, 1, 0], floor: [0, 0, 0, 1], wood: [0, 1, 0, 0] }, SIDES = [[1, 0, 3, 2], [2, 0, 3, 1]];
function* strips(f, names, G) {
  const { w, h, C, K, X, Y } = f, W1 = w + 1, had = new Set(), P = [], N = [], A = [], B = [], Q = [], I = []; for (const e of f.E) { const a = Math.min(e.hi, e.lo); had.add(a * 2 + (Math.max(e.hi, e.lo) - a === 1 ? 0 : 1)); } yield;
  for (let j = 0; j < h; j++) { if (!(j & 15)) yield; for (let i = 0; i < w; i++) { const k = j * w + i; if (!K[k]) continue; for (let n = 0; n < 2; n++) {
    const q = n ? j + 1 < h ? k + w : -1 : i + 1 < w ? k + 1 : -1; if (q < 0 || !K[q]) continue; const c = SIDES[n], a0 = C[k * 4 + c[0]], b0 = C[q * 4 + c[1]], a1 = C[k * 4 + c[2]], b1 = C[q * 4 + c[3]]; if (Math.max(Math.abs(a0 - b0), Math.abs(a1 - b1)) < .01 || had.has(k * 2 + n)) continue; const o = P.length / 3, m = FLAT[names[K[k]]] || [0, 0, 0, 0];
    for (let s = 0; s < 2; s++) { const a = c[s * 2], u = s ? a1 : a0, v = s ? b1 : b0, p = (j + (a >> 1)) * W1 + i + (a & 1); for (const z of [Math.max(u, v) + .004, Math.min(u, v) - .1]) { P.push(X[p] + f.ox, Y[p], z); N.push(-.3, -.35, .88); A.push(m[0], m[1], m[2]); B.push(m[3], 0, 0, 0); Q.push(0, 0); } } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } }
  if (!I.length) return; const g = new T.BufferGeometry(); for (const [n, a, q] of [['position', P, 3], ['normal', N, 3], ['ka', A, 3], ['kb', B, 4], ['kc', Q, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(a, q)); g.setIndex(I); g.computeBoundingSphere(); const m = new T.Mesh(g, f.mat); m.renderOrder = 1; G.add(m);
}

// The six small caves in 3D. There is one of them at a time: it is built when she goes in and given back when she has come out. They lie 60 steps apart on the long line of x (plan.js).
import { Place } from '../../places.js';
import { MOOD, PLACE } from '../../game.js';
import { pack } from '../../load.js';
import { raise, done } from '../slow.js';
import { CAVES, mid, ground } from './plan.js';
import { LOOK } from './looks.js';
export const ZONE = 'cave';
const PI = Math.PI, hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random();
// the line around the ground of a cave, walked once along its edge: points with the direction that leads out
function rim(n, gap) {
  const S = .5, P = new Map(), key = (i, j) => i + ',' + j, inn = (i, j) => ground(n, i * S, j * S), L = []; for (let j = -56; j <= 56; j++) for (let i = -56; i <= 56; i++) { if (!inn(i, j)) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inn(i + a, j + b)) { const k = key(i, j), q = P.get(k) || { x: i * S, y: j * S, nx: 0, ny: 0 }; q.nx += a; q.ny += b; P.set(k, q); } }
  // smooth directions out of all neighbours, then only points that lie gap apart
  const A = [...P.values()]; for (const q of A) { let x = 0, y = 0; for (const o of A) if (hyp(o.x - q.x, o.y - q.y) < 1.7) { x += o.nx; y += o.ny; } const l = hyp(x, y) || 1; q.ax = x / l; q.ay = y / l; } A.sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x)); for (const q of A) if (L.every(o => hyp(o.x - q.x, o.y - q.y) > gap || o.ax * q.ax + o.ay * q.ay < -.2)) L.push(q); return L;
}
export class Cave {
  constructor(G, n, name) { this.G = G; this.n = n; this.name = name; this.ox = mid(n); }
  async raise() {
    const G = this.G, W = G.W, Z = LOOK[this.n]; this.names = []; PLACE[ZONE] = this.name; MOOD[ZONE] = Z.mood; for (const f of Z.packs) { const K = await pack('more/cave_' + f); for (const k in K) { if (!Z.uses.test(k)) { K[k].geo?.dispose?.(); continue; } W.kit[k] = K[k]; this.names.push(k); } }
    this.P = await raise(W, ZONE, w => this.build(w, Z)); G.S.add(W[ZONE]); if (G.ui.charts) delete G.ui.charts[ZONE]; return this.P;
  }
  *build(W, Z) {
    const n = this.n, P = this.P = new Place(W, ZONE, this.ox, [-28, -28, 28, 28], { theme: Z.theme || 'choir', warp: 0, smooth: 1, tier: .55, low: -.5, cool: Z.cool ?? 1, seed: 11 + n, ink: {}, ...(Z.field || {}) }), f = P.f; P.town = 1;
    // rock all around: high at the back and at the sides, knee-high where the camera looks in. Under the high rock the floor runs on, at the low rock it ends
    const over = q => [1.6, 2.6, 3.8, 5].some(d => [.9, 1.6, 2.4].some(e => ground(n, q.x + q.ax * e, q.y + q.ay * .9 + d))), R = rim(n, Z.gap || 1.9).map(q => ({ ...q, back: q.ay > -.32 && !over(q) })), B = R.filter(q => q.back); f.lay({ b: [-28, -28, 28, 28], in: (x, y) => ground(n, x, y, -.45) || ground(n, x, y, -2.1) && B.some(q => hyp(q.x - x, q.y - y) < 2.7) }, { z: 0, t: Z.ground, f: Z.brick ? 'temple' : undefined, warp: 0 }); yield* f.finishing();
    const free = (x, y) => CAVES[n].ways.some(w => hyp(w[0] - x, w[1] - y) < 2.4); R.forEach((q, i) => { const back = q.back, r = Math.atan2(-q.ax, q.ay), out = back ? .75 : .1, x = q.x + q.ax * out, y = q.y + q.ay * out, w = back ? Z.wayWalls && y < Z.wayTo ? Z.wayWalls : Z.walls : Z.lows || ['cv_low1', 'cv_low2', 'cv_low3']; if (Z.skip?.(x, y, back)) return; const k = w[(i * 7 + 3) % w.length]; if (free(x, y) && !back) return; P.put(k, x, y, { z: 0, r: back ? r : r + PI, s: 1, sz: back ? (Z.high || 1) * (q.ay > .35 ? 1 : .86) : 1, t: Z.tint }); });
    for (let j = -56; j <= 56; j++) for (let i = -56; i <= 56; i++) { const x = i / 2, y = j / 2; if (ground(n, x, y) || !ground(n, x, y, -.9) || (i + j) & 1) continue; W.block(this.ox + x, y, .55); } // what is not ground cannot be walked on
    const put = (k, x, y, o = {}) => { if (W.kit[k]) P.put(k, x, y, { z: 0, ...o }); }; Z.fill(put, P, this); for (const s of CAVES[n].not) { if (s.length === 4) for (let a = 0; a < 12; a++) W.block(this.ox + s[0] + Math.cos(a * PI / 6) * Math.max(0, s[2] - .35), s[1] + Math.sin(a * PI / 6) * Math.max(0, s[3] - .35), .4); else for (let t = 0; t <= 1.001; t += .12) W.block(this.ox + s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t, s[4] - .1); }
    this.lights = Z.lamps.map(([x, y, h, r, c, i], k) => P.lamp(x, y, h, r, c, i, 'cv' + k)); this.base = Z.lamps.map(l => l[5]); const w = CAVES[n].ways[0]; P.start = { x: this.ox + w[0], y: w[1], yaw: w[2] }; P.name = () => PLACE[ZONE]; P.mood = () => ZONE; yield* done(P); return P;
  }
  enter() { const G = this.G, Z = LOOK[this.n], bg = G.P.mL?.uniforms.uBg?.value; this.t = 0; if (bg) { this.bg = bg.clone(); bg.set(.0004, .0003, .0006); } /* around the cave it is as black as the top of the rock */ G.snd.bed?.(Z.bed); G.cine = { x: this.ox + (Z.see?.[0] || 0), y: Z.see?.[1] ?? 1, t: 0, dur: 2.6, zoom: 16.5 }; this.pools = (Z.pools || []).map(([x, y, r, c]) => G.fx.decal('glow', this.ox + x, y, r, { c, fade: .01, z: 0 })); }
  tick(dt) { if (!this.P || this.t === undefined) return; this.t += dt; const t = this.t, G = this.G; if (G.place !== this.name) { G.place = this.name; G.ui.place(this.name); } this.lights.forEach((l, i) => { l.i = this.base[i] * (1 + .05 * Math.sin(t * 2.1 + i * 2)); }); LOOK[this.n].tick?.(this.G, dt, t, this, rr); }
  leave() { if (this.bg) this.G.P.mL.uniforms.uBg.value.copy(this.bg); this.bg = null; for (const p of this.pools || []) this.G.fx.drop(p); this.pools = null; this.G.snd.bed?.({}); }
  // everything goes back: pictures, shapes, walls, names
  free() {
    const G = this.G, W = G.W, g = W[ZONE]; if (g && W.places[ZONE] === this.P) { G.S.remove(g); const done = new Set(), end = o => { if (o && !done.has(o)) { done.add(o); o.dispose?.(); } }; g.traverse(m => { if (!m.isMesh) return; end(m.geometry); if (m.isInstancedMesh) end(m); if (m.material && !Object.values(W.mats).includes(m.material)) end(m.material); }); delete W[ZONE]; delete W.items[ZONE]; delete W.lamps[ZONE]; delete W.places[ZONE]; }
    for (const k of [...W.col.keys()]) { const x = (Math.floor(k / 4096) - 1000) * 4; if (x > this.ox - 34 && x < this.ox + 32) W.col.delete(k); } for (const n of this.names || []) { const q = W.kit[n]; q?.geo?.userData?.cast?.dispose?.(); q?.geo?.dispose?.(); delete W.kit[n]; } this.names = []; this.P = null; W.lit = W.lit?.filter(a => a) || []; if (G.ui.charts) delete G.ui.charts[ZONE];
  }
}

// The round door in the cliff beside the mountain road, and the lamps along that road. door(G) builds both once, in the land of the first chapters. After that it only follows what the journey has reached.
import * as T from '../../../vendor/three.module.js';
import { pack } from '../../load.js';
import { EMBER } from '../../fx.js';
import { BOX } from '../../world.js';
import { where } from './hall.js';
// the door, where she stands in front of it, and where the two wait
export const DOOR = { x: -39.5, y: 61.2 }, FRONT = { x: -39.5, y: 58.5 }, BY = { captain: [-41.9, 58.3, .75], iseul: [-37.3, 58.1, -.7] };
// the lamps of the road that can be seen from here, from the door down to the village
export const POSTS = [[-33.9, 55.2], [-38.6, 51.4], [-34.7, 48.3], [-38.0, 41.9], [-32.5, 35.2], [-37.8, 29.8]];
const RD = 1.62, ZC = RD + .28, FAR = 3.36, TREES = /^(green|bamboo|pine|gold|pink|bush|rock|boulder)/, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, hyp = Math.hypot;
// trodden earth: the mountain road from the end of the old one up to the cliff, and the way that leaves it for the door. The last number is half its width
const WAYS = [[[-36, 30], [-34.5, 32], [-34.1, 36.5], [-36.2, 41.5], [-36.5, 47.5], [-36.7, 51], [-35.2, 54.6], [-32.2, 57.4], [-31.0, 60.6], [-30.4, 65], .80], [[-36.5, 52.6], [-38.8, 56.8], [-39.5, 59.8], .62]];
const off = (x, y) => { let d = 99; for (const W of WAYS) { const w = W.at(-1); for (let q = 1; q < W.length - 1; q++) { const [a, b] = W[q - 1], [c, e] = W[q], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, hyp(x - a - (c - a) * u, y - b - (e - b) * u) - w); } } return d; };
export class Door {
  constructor(G) { this.G = G; this.a = 0; this.want = 0; this.k = POSTS.map(() => 0); this.lit = POSTS.map(() => 0); }
  async build() {
    const G = this.G, W = G.W, K = await pack(where('den_door')), { x, y } = DOOR, z = this.z = W.z(x, y - 1.6), add = (n, geo) => { const m = new T.Mesh(geo || K[n].geo, W.mats.plain); m.layers.enable(1); W.land.add(m); return m; };
    this.clear(x, y + 2.6); const crag = add('dencrag'); crag.position.set(x, y, z); W.box(x, y + 3, 11, 5.9); for (const [a, b, r] of [[-6.4, .9, 1.6], [6.3, .9, 1.6], [-7.6, .2, 1.1], [7.7, .4, 1.1], [-8, 2.8, 1.8], [8, 2.8, 1.8], [-5.1, -.3, .35], [2.35, -.3, .35]]) W.block(x + a, y + b, r);
    this.stone = add('dendoor'); this.lamp = add('denlamp'); this.glow = add('denglow'); this.lamp.position.set(x, y - .16, z + ZC + RD + .66); this.glow.position.set(x, y + .48, z + ZC); this.light = { x, y: y - .9, z: z + 2.6, r: 7, c: [.30, .95, .85], i: 0, tag: 'cold' }; this.inner = { x, y: y - .6, z: z + 1.4, r: 5, c: [.25, .80, .74], i: 0, tag: 'cold' }; W.lamps.land.push(this.light, this.inner);
    const g0 = W.kit.lantern?.geo, n = POSTS.length; if (g0) { const g = new T.BufferGeometry(); for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); g.setIndex(g0.index); this.tint = new T.InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4); g.setAttribute('iTint', this.tint); const m = this.row = new T.InstancedMesh(g, W.mats.plain, n), M = new T.Matrix4(); POSTS.forEach(([x, y], i) => { this.tint.array[i * 4 + 3] = 0; m.setMatrixAt(i, M.makeRotationZ(i * 1.7).setPosition(x, y, W.z(x, y) - .03)); }); m.layers.enable(1); m.computeBoundingSphere(); W.land.add(m); }
    this.posts = POSTS.map(([x, y]) => { const z = W.z(x, y), l = { x, y, z: z + 1.7, r: 5, c: [1, .62, .28], i: 0, tag: 'road' }; W.block(x, y, .34); W.lamps.land.push(l); return { x, y, z, l }; });
    this.path(); this.ready = 1; this.pose(0); W.tall = null; W.land.userData.still = 0; return this;
  }
  // trees and bushes that stood where the rock lies now: they are made as small as nothing, because the groups they belong to are drawn as one
  clear(x, y) {
    const W = this.G.W, L = (W.items.land || []).filter(i => TREES.test(i.as || i.n) && (Math.abs(i.x - x) < 10.4 && Math.abs(i.y - y) < 4.6 || POSTS.some(p => hyp(p[0] - i.x, p[1] - i.y) < 1.5) || hyp(i.x - FRONT.x, i.y - FRONT.y) < 4.2 || off(i.x, i.y) < .55)); if (!L.length) return; const f = Math.fround, at = new Set(L.map(i => `${f(i.x)}|${f(i.y)}`)), done = new Set(); for (const i of L) if (i.col) i.col.on = 0;
    W.land.traverse(m => { if (!m.isInstancedMesh || done.has(m.instanceMatrix)) return; done.add(m.instanceMatrix); const a = m.instanceMatrix.array; let any = 0; for (let i = 0; i < a.length; i += 16) if (at.has(`${a[i + 12]}|${a[i + 13]}`)) { for (let k = 0; k < 11; k++) a[i + k] = 0; any = 1; } if (any) m.instanceMatrix.needsUpdate = true; }); this.gone = L.length;
  }
  // the same picture tells the ground where earth lies and the grass where it does not grow
  path() {
    const W = this.G.W, m = W.mask, k = m?.k; if (!m) return; const x0 = -43, x1 = -28, y0 = 28, y1 = 66; for (let j = (y0 - BOX[1]) * k | 0; j < (y1 - BOX[1]) * k; j++) for (let i = (x0 - BOX[0]) * k | 0; i < (x1 - BOX[0]) * k; i++) { const x = BOX[0] + i / k, y = BOX[1] + j / k, d = Math.min(hyp((x - DOOR.x) / 1.5, y - 59.3) - 1.1, off(x, y)); const v = 255 * ss(.45, -.35, d + .22 * Math.sin(x * 2.1) * Math.sin(y * 1.7)) | 0, o = (j * m.w + i) * 4; if (v > m.d[o]) m.d[o] = v; }
    for (const o of W.land.children) { const u = o.material?.uniforms; if (u?.uMask?.value && u.uMore) u.uMask.value.needsUpdate = true; } for (const [q, g] of W.grass) { if (g) { g.userData.par.remove(g); g.geometry.dispose(); } W.grass.delete(q); } W.warm = 0;
  }
  set(open, lit) { this.want = open ? 1 : 0; if (Array.isArray(lit)) this.lit = lit; else this.lit.fill(lit ? 1 : 0); if (!this.near) { this.a = this.want; this.k = [...this.lit]; } }
  get near() { const f = this.G.focus; return this.G.W.zone === 'land' && Math.abs(f.x - DOOR.x) < 26 && Math.abs(f.y - 46) < 34; }
  pose() {
    const u = ss(0, 1, this.a), q = u * FAR, { x, y } = DOOR; this.stone.position.set(x - q, y - .33, this.z + ZC + .20 * u - (u > 0 && u < 1 ? Math.abs(Math.sin(q * 9)) * .012 : 0)); this.stone.rotation.y = -q / RD;
  }
  tick(dt) {
    const G = this.G; if (!this.ready || !this.near) { if (this.ready) { this.a = this.want; this.k = [...this.lit]; } return; } const t = G.time, fx = G.fx, { x, y } = DOOR; if (this.a !== this.want) { this.a = this.want > this.a ? Math.min(1, this.a + dt / 3.4) : Math.max(0, this.a - dt / 3); if ((this.grind = (this.grind || 0) - dt) < 0) { this.grind = .34; G.snd.play('clank', .12); G.shake(.05); } } this.pose();
    const g = ss(.05, .7, this.a), f = .88 + .12 * Math.sin(t * 5.1) * Math.sin(t * 3.3); this.lamp.visible = this.glow.visible = g > .02; this.lamp.scale.setScalar(Math.max(.01, g) * (1 + .04 * Math.sin(t * 7))); this.light.i = 1.05 * g * f; this.inner.i = .7 * g * f; if (g > .02) { fx.halo(x, y - .2, this.lamp.position.z + .3, 1.5 * g, [.25, .95, .82], .55 * g); fx.halo(x, y - .4, this.z + ZC, 2.3 * g, [.20, .75, .70], .30 * g); }
    this.posts.forEach((p, i) => { const k = this.k[i] += (this.lit[i] - this.k[i]) * Math.min(1, dt * 4); if (this.tint && Math.abs(this.tint.array[i * 4 + 3] - k) > .01) { this.tint.array[i * 4 + 3] = k; this.tint.needsUpdate = true; } p.l.i = .95 * k * (.94 + .06 * Math.sin(t * 8 + i)); if (k > .05 && Math.abs(G.focus.x - p.x) < 17 && Math.abs(G.focus.y - p.y) < 15) { fx.halo(p.x, p.y - .15, p.z + 1.45, 1.5 * k, [1, .62, .26], .5 * k, .1 + .13 * i); if (Math.random() < dt * 1.5) fx.one(p.x, p.y, p.z + 1.6, { shape: EMBER, c: [1, .74, .36], s: .05, s1: 0, life: 1.4, vz: .6 }); } });
  }
}

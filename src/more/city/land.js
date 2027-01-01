import * as T from '../../../vendor/three.module.js';
import { height, BOX } from '../../world.js';
// Changes the finished land: takes old things away, sets new ones, paints ways and paving, and redraws the map.
// The land is drawn in groups (one kind of thing in one patch of ground). Only the groups that change are built again.
const small = /slab|flower|rock|bush|reeds|lily|shroom|boulder|drift|heather|tuft|sedge|duckweed|drygrass|succulent|kelp|nightgrass|nightfern/;
export class Land {
  constructor(W) { this.W = W; this.dirty = new Set(); this.paves = []; this.rounds = []; }
  name(i) { return i.as && this.W.kit[i.as] ? i.as : i.n; }
  key(i) { const n = this.name(i), s = small.test(n) ? 10 : 11; return `${n}|${Math.floor(i.x / s)}|${Math.floor(i.y / s)}|${i.over || 0}`; }
  // take away everything that `gone` says yes to, with its collision
  take(gone) { const W = this.W; W.items.land = W.items.land.filter(i => { if (!gone(i)) return true; if (i.col) i.col.on = 0; this.dirty.add(this.key(i)); return false; }); }
  put(n, x, y, o) { const i = this.W.put(n, x, y, o); this.dirty.add(this.key(i)); return i; }
  // build the changed groups again
  commit() {
    const W = this.W, all = W.items.land, first = new Map(), f = Math.fround; for (const i of this.was) { const k = this.key(i); first.has(k) || first.set(k, `${this.name(i)}|${f(i.x)}|${f(i.y)}`); } const old = new Map([...first].map(([k, v]) => [v, k])), out = new Set();
    for (const m of W.land.children) if (m.isInstancedMesh && m.name) { const a = m.instanceMatrix.array, k = old.get(`${m.name}|${a[12]}|${a[13]}`); if (k && this.dirty.has(k)) out.add(m.instanceMatrix); }
    for (const m of [...W.land.children]) if (m.isInstancedMesh && out.has(m.instanceMatrix)) { W.land.remove(m); const t = m.geometry.attributes.iTint, n = W.lit.indexOf(t); if (n >= 0) W.lit.splice(n, 1); m.dispose?.(); }
    W.items.land = all.filter(i => this.dirty.has(this.key(i))); W.commit('land'); W.items.land = all; this.dirty.clear(); this.start(); W.tall = null; W.veilZ = undefined; W.land.userData.still = 0; if (W.stonesLit !== undefined) W.lightStones(W.stonesLit);
  }
  start() { this.was = this.W.items.land.slice(); }
  // paint into the picture that tells the ground where roads, paving and bare soil are
  paint([x0, y0, x1, y1], kind, draw, blur = 3.5) {
    const W = this.W, m = W.mask, k = m.k, w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k), mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, c = mk(), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; draw(g, x => (x - x0) * k, y => (y - y0) * k, k);
    const e = mk(), q = e.getContext('2d', { willReadFrequently: true }); q.filter = `blur(${blur}px)`; q.drawImage(c, 0, 0); const d = q.getImageData(0, 0, w, h).data, [A, ch] = { road: [m.d, 0], wood: [m.d, 2], marks: [W.soil, 0], soil: [W.soil, 1], paved: [W.soil, 2] }[kind], ox = Math.round((x0 - BOX[0]) * k), oy = Math.round((y0 - BOX[1]) * k);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = ((oy + j) * m.w + ox + i) * 4 + ch, v = d[(j * w + i) * 4]; if (kind === 'wood') A[a] = Math.min(A[a], 255 - v); else if (v > A[a]) A[a] = v; }
  }
  // the marks of wheels end where stones are laid
  wipeMarks(x, y, r) { const W = this.W, m = W.mask, k = m.k, ox = Math.round((x - BOX[0]) * k), oy = Math.round((y - BOX[1]) * k), R = Math.round(r * k); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j < R * R) W.soil[((oy + j) * m.w + ox + i) * 4] = 0; }
  show() { // hand the changed pictures to the graphics card and let the grass grow anew
    const W = this.W; for (const o of W.land.children) { const u = o.material?.uniforms; if (u?.uMask?.value && u.uMore?.value) { u.uMask.value.needsUpdate = true; u.uMore.value.needsUpdate = true; } } for (const [k, m] of W.grass) { if (m) { m.userData.par.remove(m); m.geometry.dispose(); } W.grass.delete(k); } W.warm = 0;
  }
  // stones in rounds and rows, a little worn at the edge
  pave() {
    const W = this.W, R = this.rounds, Q = this.paves, was = W.paved.bind(W), inR = (x, y, e = 0) => R.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < (r - e) ** 2), inQ = (x, y) => Q.some(([a, b, c, d]) => x > a && x < c && y > b && y < d); W.paved = (x, y) => was(x, y) || inQ(x, y) || inR(x, y, .1); return { inR, inQ };
  }
  slab(rnd, x, y, w, d, r, t) { this.put('slab' + (rnd() * 4 | 0), x, y, { z: height(x, y) + rnd() * .03 - .018, s: 1, sx: w * 2.02, sz: 1, r, t }).sy = d * 2.02; }
}
export const dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

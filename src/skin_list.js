import * as T from '../vendor/three.module.js';
// Which things of the present place wear the plain paint, and which the one that can open a hole in front of her (look.js, skin).
// Every thing that stands directly in the place has a record of its own, so that a coin that falls or a creature that leaves costs one record and not a walk through the whole land.
// A few records are read again in every picture, the whole place in about two seconds: what was added further in, or got another paint, is found that way
const CAN = new WeakMap(), able = m => { let c = CAN.get(m); if (c === undefined) { const s = m.fragmentShader; c = !s?.includes('ifndef PLAIN') ? 0 : s.includes('vW.z<vCut') ? 2 : 1; CAN.set(m, c); } return c; };
const B = new T.Box3(), topOf = q => { // how high the highest piece of a thing that stands in many places reaches
  const g = q.geometry, b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox) || B, A = q.instanceMatrix.array; let top = 0; for (let i = 0, n = A.length; i < n; i += 16) { if (A[i + 14] > 2.2) q.userData.high = 1; /* what lies high up may hang over her */ top = Math.max(top, Math.max(A[i + 2] * b.min.x, A[i + 2] * b.max.x) + Math.max(A[i + 6] * b.min.y, A[i + 6] * b.max.y) + Math.max(A[i + 10] * b.min.z, A[i + 10] * b.max.z)); } return q.instanceMatrix.usage === T.DynamicDrawUsage ? 99 : top; };
export class Skins {
  constructor(r, bare) { this.r = r; this.bare = bare; this.home = null; this.n = -1; this.recs = new Map(); this.wait = []; this.at = 0; this.on = false; this.stage = new T.Scene(); this.made = 0; this.read = q => this.look(q); }
  paint(e) { const m = this.on && !e.low ? e.m : e.t; if (e.q.material !== m) e.q.material = m; }
  look(q) { // one thing: has it the right paint, and is it known
    let m = q.material; if (!q.isMesh || !m || Array.isArray(m)) return; m = m.userData.of || m; const c = able(m); if (!c) return; const i = this.k++, L = this.cur; let e = L[i];
    if (e && e.q === q && e.m === m) { if (e.ok) this.paint(e); return; }
    let low = c === 2 && !m.defines.OVER; if (low && q.isInstancedMesh) { if (q.userData.top === undefined) q.userData.top = topOf(q); low = q.userData.top < .88 && !q.userData.high; }
    e = L[i] = { q, m, t: this.bare(m), low, ok: 0, gone: 0 }; if (e.t.userData[q.isInstancedMesh ? 'inst' : 'one'] === 2) { e.ok = 1; this.paint(e); } else this.wait.push(e);
  }
  scan(c, L) { this.cur = L; this.k = 0; c.traverse(this.read); for (let i = this.k; i < L.length; i++) L[i].gone = 1; L.length = this.k; this.cur = null; }
  list(Z) {
    const C = Z.children, R = this.recs; if (Z !== this.home) { this.home = Z; this.n = -1; R.clear(); this.wait.length = 0; this.at = 0; }
    if (C.length !== this.n) { this.n = C.length; for (let i = 0; i < C.length; i++) if (!R.has(C[i])) { const L = []; R.set(C[i], L); this.scan(C[i], L); } if (R.size > C.length) for (const [c, L] of R) if (c.parent !== Z) { for (const e of L) e.gone = 1; R.delete(c); } }
    for (let n = Math.ceil(C.length / 120); n > 0 && C.length; n--) { const c = C[this.at = (this.at + 1) % C.length]; let L = R.get(c); if (!L) R.set(c, L = []); this.scan(c, L); }
  }
  find(f) { for (const L of this.recs.values()) for (const e of L) if (f(e)) return e; } // the grown town asks for the record of its grass
  ready(R) { const P = this.r.properties.get(R).programs; if (P) for (const p of P.values()) if (!p.isReady()) return false; return true; }
  run(Z, on, cam, to) {
    this.list(Z); if (this.on !== on) { this.on = on; for (const L of this.recs.values()) for (const e of L) if (e.ok) this.paint(e); }
    const W = this.wait; if (!W.length) return; let made = 0, k = 0; for (let i = 0; i < W.length; i++) { const e = W[i]; if (e.gone) continue; const key = e.q.isInstancedMesh ? 'inst' : 'one', D = e.t.userData; if (D[key] === 2) { e.ok = 1; this.paint(e); continue; } W[k++] = e;
      if (!D[key]) { if (made++ > 1) continue; D[key] = 1; const r = this.r, was = r.getRenderTarget(), old = e.q.material; r.setRenderTarget(to); e.q.material = e.t; try { r.compile({ traverse: f => f(e.q), traverseVisible() { } }, cam, this.stage); } finally { e.q.material = old; r.setRenderTarget(was); } } else if (this.ready(e.t)) D[key] = 2; } W.length = k;
  }
}

import * as T from '../vendor/three.module.js';
import { fault } from './safe.js';
// Who is in the scene. three.js walks through every object of the scene for each pass, and a land has 2,400 of them, of which a hundred are drawn.
// Here every land keeps a flat list of what can be drawn, with a ball round each thing. For a pass only the things whose ball touches the view are handed to three.js, which then looks at them as it always does, so the picture is the same.
// Places in a land are worked out again only for what was moved: the position, turn and size of each thing tell when somebody writes into them. What is added or taken away later is told by add and remove.
// Everything else at the top of the scene (figures, effects) keeps a small list of its own, without the bones.
const O = T.Object3D.prototype, NONE = [], draws = o => o.isMesh || o.isPoints || o.isLine || o.isSprite || o.isLight || o.isLOD;
{ const add = O.add, remove = O.remove, attach = O.attach;
  O.add = function (o) { const r = add.apply(this, arguments), h = this.inList; if (h && arguments.length === 1 && o?.parent === this) h.came(o); return r; };
  O.remove = function (o) { const h = this.inList, had = h && arguments.length === 1 && o?.parent === this, r = remove.apply(this, arguments); if (had) h.went(o); return r; };
  O.attach = function (o) { const r = attach.apply(this, arguments), h = this.inList; if (h && o?.parent === this) h.came(o); return r; }; }
// a position or size that tells when it changes. It is the same object as before, so whoever holds it can go on writing into it
class Told extends T.Vector3 { get x() { return this._x; } set x(v) { if (v !== this._x) { this._x = v; tell(this.of); } } get y() { return this._y; } set y(v) { if (v !== this._y) { this._y = v; tell(this.of); } } get z() { return this._z; } set z(v) { if (v !== this._z) { this._z = v; tell(this.of); } } }
Object.defineProperty(Told.prototype, 'constructor', { value: T.Vector3 });
const tell = o => { if (!o || o.toldMove || o.heard === 2) return; const h = o.inList; if (h?.moved) { o.toldMove = true; h.moved.push(o); } };
const ear = (v, o) => { if (v.of) { v.of = o; return; } const { x, y, z } = v; delete v.z; delete v.y; delete v.x; Object.setPrototypeOf(v, Told.prototype); v._x = x; v._y = y; v._z = z; v.of = o; };
const plain = v => { const { _x, _y, _z } = v; delete v.of; delete v._z; delete v._y; delete v._x; Object.setPrototypeOf(v, T.Vector3.prototype); v.x = _x; v.y = _y; v.z = _z; };
const turnEar = (q, o) => { const was = q._onChangeCallback; q._onChangeCallback = function () { was.call(this); tell(o); }; };
const open = up => { for (let i = 0; i < up.length; i++) if (!up[i].visible) return false; return true; };
// calls f with each thing below o that can be drawn, and with the things above it that could hide it
const each = (o, up, h, f) => { o.inList = h; if (draws(o)) f(o, up); const c = o.children; if (c.length) { const u = [...up, o]; for (let i = 0; i < c.length; i++) each(c[i], u, h, f); } };
const leave = (o, h) => { if (o.inList === h) { o.inList = null; o.toldMove = false; } for (const c of o.children) leave(c, h); };
class Few { // a figure or another group at the top of the scene
  constructor(o) { this.o = o; this.stale = 1; this.L = []; this.U = []; }
  came() { this.stale = 1; } went(o) { leave(o, this); this.stale = 1; }
  fresh() { if (!this.stale) return; this.stale = 0; this.L.length = this.U.length = 0; each(this.o, [], this, (o, up) => { this.L.push(o); this.U.push(up); }); }
  all(f) { this.fresh(); for (let i = 0; i < this.L.length; i++) { const o = this.L[i]; if (o.visible && open(this.U[i])) f(o, false); } }
  seen(cam, take) { const m = cam.layers.mask; this.fresh(); for (let i = 0; i < this.L.length; i++) { const o = this.L[i]; if (o.visible && o.layers.mask & m && open(this.U[i])) take(o); } }
  settle() { this.o.updateMatrixWorld(); }
}
const ball = new T.Sphere();
class Land { // a land: many things that hardly ever move
  constructor(o) { this.o = o; this.moved = []; this.fresh = []; this.build(); }
  build() { this.L = []; this.U = []; this.free = []; this.groups = []; this.n = 0; this.at = this.gat = 0; this.B = new Float32Array(4 * 3000); this.fresh.length = 0; for (const o of this.moved) o.toldMove = false; this.moved.length = 0; this.o.updateMatrixWorld(true); this.o.inList = this; for (const c of this.o.children) this.enter(c, []); }
  enter(o, up) { // free: what sets its own matrix, and what has bones, is worked out for every picture as before
    const free = o.isSkinnedMesh || o.isBone || !o.matrixAutoUpdate && !o.isInstancedMesh; if (free) { this.free.push(o); each(o, up, this, (q, u) => this.put(q, u, 1)); return; }
    o.inList = this; if (o.heard === 2) this.free.push(o); else if (o.matrixAutoUpdate && o.heard !== 1) { o.heard = 1; ear(o.position, o); ear(o.scale, o); turnEar(o.quaternion, o); turnEar(o.rotation, o); } if (draws(o)) this.put(o, up, 0);
    const c = o.children; if (c.length) { const u = [...up, o]; this.groups.push([o, c.length]); for (let i = 0; i < c.length; i++) this.enter(c[i], u); }
  }
  restless(o) { if (o.heard === 1) { plain(o.position); plain(o.scale); } o.heard = 2; this.free.push(o); } // what moves in every picture is worked out in every picture, without being told
  put(o, up, free) { const i = this.n++; if (i * 4 >= this.B.length) { const b = new Float32Array(this.B.length * 2); b.set(this.B); this.B = b; } this.L[i] = o; this.U[i] = up; o.listAt = free ? -1 : i; if (free) this.B[i * 4 + 3] = 1e9; else this.round(i); }
  round(i) { // the ball round one thing. Without one yet, or when it may change at any time, the thing always counts as in view
    const o = this.L[i], B = this.B, k = i * 4, s = o.boundingSphere !== undefined ? o.boundingSphere : o.geometry?.boundingSphere; if (!o.frustumCulled || !s || o.isSprite || o.isLight || o.isLOD || o.isSkinnedMesh || o.isInstancedMesh && o.instanceMatrix.usage === T.DynamicDrawUsage) { B[k + 3] = 1e9; return; }
    ball.copy(s).applyMatrix4(o.matrixWorld); const c = ball.center; B[k] = c.x; B[k + 1] = c.y; B[k + 2] = c.z; B[k + 3] = ball.radius >= 0 ? ball.radius + .5 : ball.radius < 0 ? .5 : 1e9;
  }
  came(o) { this.fresh.push(o); } went(o) { const out = q => { const i = q.listAt; if (this.L[i] === q) this.drop(i); else { const j = this.L.indexOf(q); if (j >= 0) this.drop(j); } for (const c of q.children) out(c); }; if (o.inList === this) { out(o); if (o.children.length) this.groups = this.groups.filter(g => g[0].inList === this && g[0] !== o); leave(o, this); if (this.free.some(f => f.inList !== this)) this.free = this.free.filter(f => f.inList === this); } this.count = 1; }
  drop(i) { const n = --this.n; if (i !== n) { const o = this.L[n]; this.L[i] = o; this.U[i] = this.U[n]; if (o.listAt >= 0) o.listAt = i; this.B.copyWithin(i * 4, n * 4, n * 4 + 4); } this.L.length = this.U.length = n; }
  settle() {
    if (this.count) { this.count = 0; for (const g of this.groups) g[1] = g[0].children.length; }
    if (this.fresh.length) { const F = this.fresh; this.fresh = []; for (const o of F) { if (o.inList === this) continue; const up = []; let p = o.parent; while (p && p !== this.o) { up.unshift(p); p = p.parent; } if (!p) continue; o.updateMatrixWorld(true); this.enter(o, up); o.traverse(q => { q.stirred = true; }); const g = this.groups.find(g => g[0] === o.parent); if (g) g[1] = o.parent.children.length; else if (o.parent !== this.o) this.groups.push([o.parent, o.parent.children.length]); } }
    if (this.moved.length) { const M = this.moved; this.moved = []; for (const o of M) { o.toldMove = false; if (o.inList !== this) continue; if ((o.moves = (o.moves || 0) + 1) > 200) { this.restless(o); continue; } o.updateMatrixWorld(); this.again(o); } }
    for (const o of this.free) { o.updateMatrixWorld(); if (o.heard === 2) this.again(o); }
    const n = this.n; for (let k = Math.ceil(n / 12); k-- > 0;) { if (this.at >= n) this.at = 0; const i = this.at++, o = this.L[i]; if (o?.listAt !== i) continue; if (!o.matrixAutoUpdate && !o.isInstancedMesh && o.heard !== 2) this.restless(o); this.round(i); } // a shape may have been exchanged meanwhile, or somebody sets the matrix by hand from now on
    const G = this.groups; if (G.length) for (let k = Math.ceil(G.length / 40); k-- > 0;) { if (this.gat >= G.length) this.gat = 0; const g = G[this.gat++]; if (!g[0].matrixAutoUpdate && g[0].heard === 1) this.restless(g[0]); if (g[0].children.length !== g[1]) { this.build(); break; } }
  }
  again(o) { if (o.listAt >= 0 && this.L[o.listAt] === o) { this.round(o.listAt); o.stirred = true; } const c = o.children; for (let i = 0; i < c.length; i++) this.again(c[i]); }
  all(f, scan) { for (let i = 0, n = this.n; i < n; i++) { const o = this.L[i]; if (o.visible && open(this.U[i])) { f(o, o.listAt === i && !o.stirred); if (scan) o.stirred = false; } } }
  seen(cam, take) { const m = cam.layers.mask, B = this.B, P = planes; out: for (let i = 0, n = this.n; i < n; i++) { const k = i * 4, r = B[k + 3]; if (r < 1e8) { const x = B[k], y = B[k + 1], z = B[k + 2]; for (let j = 0; j < 24; j += 4) if (P[j] * x + P[j + 1] * y + P[j + 2] * z + P[j + 3] < -r) continue out; } const o = this.L[i]; if (o.visible && o.layers.mask & m && open(this.U[i])) take(o); } }
}
const fr = new T.Frustum(), vp = new T.Matrix4(), planes = new Float64Array(24);
export class Roster {
  constructor(P, scene) {
    this.P = P; this.S = scene; this.test = []; const me = this, r = P.r, render = r.render; this.told = { seen: 0, idle: 0 };
    r.render = function (s, cam) {
      if (me.broken || s !== me.S || !me.land || s.matrixWorldAutoUpdate) return render.call(this, s, cam); let L; try { L = me.seen(cam); } catch (e) { me.end(e); return render.call(this, s, cam); }
      const was = s.children, n = L.length, kids = []; for (const o of L) if (o.children.length) { kids.push(o, o.children); o.children = NONE; } s.children = L;
      try { return render.call(this, s, cam); } finally { s.children = was; for (let i = n; i < L.length; i++) was.push(L[i]); for (let i = 0; i < kids.length; i += 2) kids[i].children = kids[i + 1]; for (const o of me.test) if (r.properties.get(o.material).currentProgram) o.ranDry = o.material; me.test.length = 0; }
    };
  }
  end(e) { this.broken = 1; this.land = null; fault('list of things', e); }
  of(c) { return c.inList?.o === c ? c.inList : c.inList = new Few(c); }
  settle(S, Z) { // for the game, once for each picture: where everything stands. True when it is done
    if (this.broken || S !== this.S || !Z?.children) return false; try {
      if (!(Z.inList instanceof Land)) Z.inList = new Land(Z); this.land = Z.inList;
      for (const c of S.children) if (c.visible && !(c.children[0]?.isSkinnedMesh && c.children.every(k => !k.visible))) { if (c.inList instanceof Land) c.inList.settle(); else c.updateMatrixWorld(); } return true;
    } catch (e) { this.end(e); return false; }
  }
  seen(cam) {
    if (cam.parent === null && cam.matrixWorldAutoUpdate) cam.updateMatrixWorld(); fr.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth); for (let i = 0; i < 6; i++) { const p = fr.planes[i], n = p.normal; planes[i * 4] = n.x; planes[i * 4 + 1] = n.y; planes[i * 4 + 2] = n.z; planes[i * 4 + 3] = p.constant; }
    const L = [], C = this.S.children, m = cam.layers.mask; let idle = 0;
    // Stores of sparks, leaves and the like that are empty right now: three.js would still choose their program and bind their lists, to draw nothing. They are left out once their program exists
    const take = o => { const g = o.geometry; if (g && (o.isInstancedMesh ? o.count === 0 : g.isInstancedBufferGeometry ? g.instanceCount === 0 : g.drawRange.count === 0) && !o.frustumCulled && o.onBeforeRender === O.onBeforeRender) { if (o.ranDry === o.material) { idle++; return; } this.test.push(o); } L.push(o); };
    for (let i = 0; i < C.length; i++) { const c = C[i]; if (!c.visible) continue; if (c.children.length || c.inList) this.of(c).seen(cam, take); else if (c.layers.mask & m && draws(c)) take(c); } this.told.seen = L.length; this.told.idle = idle; return L;
  }
  all(f, scan) { const C = this.S.children; for (let i = 0; i < C.length; i++) { const c = C[i]; if (!c.visible) continue; if (c.children.length || c.inList) this.of(c).all(f, scan); else if (draws(c)) f(c, false); } } // everything that is not hidden, in view or not. The second word says: has not moved since the last time
  bare(L) { const kids = []; for (const o of L) if (o.children.length) { kids.push(o, o.children); o.children = NONE; } return kids; }
}

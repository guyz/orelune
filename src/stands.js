import * as T from '../vendor/three.module.js';
import { pack } from './load.js';
import { WEAPONS } from './armory.js';
// Stands for the seven kinds of weapons, as furniture for a smithy or a room of her own. Models: art/stands.py. World size, floor at z 0, front to -y.
// const s = await stand('great', ['quarry', null, 'clock'], W.mats.plain); s.position.set(x, y, z); s.rotation.z = turn; group.add(s);
// stand_blades hangs on a wall: put its y at the face of the wall. All others stand on the floor. box: width and depth to keep people out of it.
const S = 1.6, a = 11 * Math.PI / 180, cn = Math.cos(a), sn = Math.sin(a), out = (q, k) => { const c = q * Math.PI / 180, d = k * Math.PI / 180; return [Math.cos(c) * Math.sin(d), Math.sin(c) * Math.sin(d), Math.cos(d)]; };
// slots: p where the weapon is, z the way it points, x the way its own +x looks. at: 'lo' its lower end is at p, 'hi' its tip is at p, else the middle of the grip
export const STANDS = {
  staff: { model: 'stand_staff', box: [1.98, .80], slots: [-.58, 0, .58].map(x => ({ p: [x, -.055, .236], z: [0, 0, 1], x: [1, 0, 0], at: 'lo' })) },
  blades: { model: 'stand_blades', box: [2.12, .22], wall: 1, slots: [0, 1, 2].map(k => ({ two: [0, 1].map(j => ({ p: [j ? .42 : -.42, -.125, 2.415 - .222 * (k * 2 + j)], z: [j ? -1 : 1, 0, 0], x: [0, j ? 1 : -1, 0] })) })) },
  bow: { model: 'stand_bow', box: [2.44, .80], slots: [-.80, -.08, .64].map((x, i) => ({ p: [x, -.045, .600], z: [0, 0, 1], x: [0, -1, 0], at: 'lo', bag: i < 2 ? { p: [x + .47, -.160, 2.03], z: [0, 0, 1], x: [1, 0, 0] } : null })) },
  shield: { model: 'stand_shield', box: [1.10, .86], slots: [{ p: [0, -.115, 1.66], z: [0, .07, .9975], x: [1, 0, 0], sword: { p: [-.52, -.125, .625], z: [1, 0, 0], x: [0, -1, 0] } }] },
  great: { model: 'stand_great', box: [2.90, .90], slots: [-.88, 0, .88].map(x => ({ p: [x, -.10, .115], z: [0, -sn, -cn], x: [0, cn, -sn], at: 'hi' })) },
  // turn: so that one basket hangs in front and two behind
  chain: { model: 'stand_chain', turn: Math.PI / 3, box: [1.30, 1.30], slots: [0, 1, 2].map(k => { const q = k * 120 - 30, r = q * Math.PI / 180, h = r + Math.PI / 3; return { p: [Math.cos(r) * .578, Math.sin(r) * .578, 1.918], hook: [Math.cos(h) * .150, Math.sin(h) * .150, 1.700], turn: r + Math.PI / 2 }; }) },
  glaive: { model: 'stand_glaive', box: [.90, .90], slots: [[200, 8, .10, -25], [330, 9, .10, 20], [80, 7, .10, 10], [265, 3, .06, -10]].map(([q, k, r, f]) => { const d = out(q, k), c = q * Math.PI / 180; return { p: [Math.cos(c) * r, Math.sin(c) * r, .16], z: d, x: [Math.sin(f * Math.PI / 180), -Math.cos(f * Math.PI / 180), 0], at: 'lo' }; }) },
};
const books = new Map(), read = f => { if (!books.has(f)) { const j = pack(f).catch(e => { books.delete(f); throw e; }); books.set(f, j); j.then(() => setTimeout(() => books.delete(f), 5000), () => 0); } return books.get(f); }; // a file is let go again after a while, only what is drawn stays
const V = v => new T.Vector3(...v), M4 = new T.Matrix4();
function set(m, s, lo, hi) { // puts a mesh where a slot says
  const z = V(s.z).normalize(), x = V(s.x); x.addScaledVector(z, -x.dot(z)).normalize(); const y = z.clone().cross(x); m.quaternion.setFromRotationMatrix(M4.makeBasis(x, y, z)); m.scale.setScalar(S); m.position.copy(V(s.p)).addScaledVector(z, s.at === 'lo' ? -lo * S : s.at === 'hi' ? -hi * S : 0); return m;
}
// kind: one of the seven. ids: which weapon lies in which place, null for an empty one. mat: the material for everything, normally W.mats.plain
export async function stand(kind, ids = [], mat) {
  const D = STANDS[kind], all = new T.Group(), g = new T.Group(); if (!D) return all; all.name = D.model; all.add(g); g.rotation.z = D.turn || 0; const put = (geo, par = g) => { const m = new T.Mesh(geo, mat); m.layers.enable(1); par.add(m); return m; };
  put((await read('stands'))[D.model].geo); if (!ids.some(q => q)) return all; const B = await read('weapons_' + kind);
  D.slots.forEach((s, i) => {
    const id = ids[i], n = `${kind}_${id}`, geo = q => B[n + q]?.geo, end = q => { q.boundingBox || q.computeBoundingBox(); return [q.boundingBox.min.z, q.boundingBox.max.z]; }; if (!id) return;
    if (kind === 'blades') { const R = geo('_R') || geo(''), L = geo('_L') || geo(''); if (R) set(put(R), s.two[0], 0, 0); if (L) set(put(L), s.two[1], 0, 0); }
    else if (kind === 'shield') { if (geo('_shield')) set(put(geo('_shield')), s, 0, 0); if (geo('_sword')) set(put(geo('_sword')), s.sword, 0, 0); }
    else if (kind === 'chain') { if (geo('_head')) chain(g, put, s, geo('_head'), geo('_handle'), geo('_link')); }
    else if (geo('')) { const m = set(put(geo('')), s, ...end(geo(''))); if (kind === 'bow') { m.position.x -= foot(geo('')) * S; const c = B[n + '_string']?.geo || B.bow_ember_string?.geo; if (c) { const t = put(c, m); t.position.set(0, -.113, -.505); t.scale.set(1, 1, 1.01); } if (s.bag && geo('_quiver')) set(put(geo('_quiver')), s.bag, 0, 0); } }
  });
  return all;
}
const foot = g => { const P = g.attributes.position; let k = 0; for (let i = 1; i < P.count; i++) if (P.getZ(i) < P.getZ(k)) k = i; return P.getY(k); }; // how far its lowest point is from the line of the grip
function chain(g, put, s, head, hand, link) { // the basket hangs from the hook, the chain sags to the small hook where its handle hangs
  const h = put(head); h.position.set(...s.p); h.rotation.z = s.turn; h.scale.setScalar(S); const A = V(s.p), Bv = V(s.hook); if (hand) { const m = put(hand); m.position.copy(Bv).z -= .1235 * S; m.scale.setScalar(S); } if (!link) return;
  const step = .0336 * S, P = new T.CatmullRomCurve3([0, .2, .4, .5, .6, .8, 1].map(u => A.clone().lerp(Bv, u).add(new T.Vector3(0, 0, -.42 * 4 * u * (1 - u)))), false, 'centripetal'), n = Math.max(2, Math.round(P.getLength() / step)), Z = new T.Vector3(0, 0, 1), q = new T.Quaternion(), r = new T.Quaternion();
  const L = []; for (let i = 0; i < n; i++) L.push(new T.Matrix4().compose(P.getPointAt((i + .5) / n), q.setFromUnitVectors(Z, P.getTangentAt((i + .5) / n)).multiply(r.setFromAxisAngle(Z, i % 2 ? Math.PI / 2 : 0)), new T.Vector3(S, S, S))); put(many(link, L));
}
function many(geo, L) { // one mesh out of many copies, so a whole chain is drawn in one go
  const g = new T.BufferGeometry(), c = geo.attributes.position.count, v = new T.Vector3(), R = new T.Matrix3(); for (const k in geo.attributes) { const o = geo.attributes[k], w = o.itemSize, B = new o.array.constructor(o.array.length * L.length); L.forEach((_, i) => B.set(o.array, i * o.array.length)); g.setAttribute(k, new T.BufferAttribute(B, w, o.normalized)); }
  const P = g.attributes.position, N = g.attributes.normal; L.forEach((M, i) => { R.setFromMatrix4(new T.Matrix4().extractRotation(M)); for (let j = i * c; j < (i + 1) * c; j++) { v.fromBufferAttribute(P, j).applyMatrix4(M); P.setXYZ(j, v.x, v.y, v.z); v.fromBufferAttribute(N, j).applyMatrix3(R); N.setXYZ(j, v.x, v.y, v.z); } });
  const ix = geo.index.array, I = new Uint32Array(ix.length * L.length); L.forEach((_, i) => { for (let j = 0; j < ix.length; j++) I[i * ix.length + j] = ix[j] + i * c; }); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
// the weapons of one kind she owns, for a stand in her own room
export const owned = (save, kind) => { const L = WEAPONS.filter(w => w.kind === kind && save.own?.includes(`${kind}_${w.id}`)).map(w => w.id); return STANDS[kind].slots.map((_, i) => L[i] || null); };
// takes a stand away again and frees what it held on the graphics card
export const clear = s => { s?.removeFromParent(); s?.traverse(m => m.geometry?.dispose()); };

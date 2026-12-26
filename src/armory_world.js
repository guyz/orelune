import * as T from '../vendor/three.module.js';
import { pack } from './load.js';
import { WEAPON, KINDS, modelFile } from './armory.js';
import { STEPS, stepOf, atkOf, giftOf } from './armory_gifts.js';
import { clamp, lerp, ss, damp, wrap, TOOL } from './rig.js';
import { PUFF, STREAK, RING, STAR, EMBER } from './fx.js';
// Where weapons come from: long coffers off the road, racks beside people who sell, bosses who leave one behind. What happens when she finds one, glimmers, and the smith.
const { V, Q, TAU } = TOOL, rr = (a, b) => a + (b - a) * Math.random(), hyp = Math.hypot, yawTo = (x, y) => Math.atan2(x, -y), PI = Math.PI;
const said = {}, fault = (n, e) => { if ((said[n] = (said[n] || 0) + 1) < 3) console.warn('armory ' + n, e?.stack || e); };
const GOLD = [1, .84, .52], ROSE = [1, .66, .56], HOT = [1, .52, .16], SM = 1.5;

// ---------- where things stand. x is counted from the middle of the place ----------
export const COFFERS = [
  ['w_bow_crag', 'rise', -37.5, 35.0, 0, { coins: 40 }], ['w_glaive_halberd', 'keep', 16.1, 39.0, 0, { coins: 45 }],
  ['w_staff_choir', 'choir', -29.7, 7.0, 3, { coins: 60 }], ['w_shield_tide', 'choir', -14.5, 23.0, 6, { coins: 55 }], ['w_chain_censer', 'choir', -16.3, -21.8, 3, { coins: 50 }], ['w_glaive_glass', 'furnace', -11.5, 25.9, 3, { coins: 70 }],
  ['w_blades_mask', 'umbrel', -54.2, 20.0, 12, { coins: 90 }], ['w_great_clock', 'umbrel', 38.5, -7.3, 6, { coins: 90 }], ['w_staff_dusk', 'palace', 30.5, 31.8, 6, { coins: 110 }], ['w_shield_mirror', 'palace', 35.5, -7.0, 3, { coins: 110 }],
].map(([id, zone, x, y, z, loot]) => ({ id, zone, x, y, z, loot: { ...loot, glim: 1, weapon: id.slice(2) } }));
const RACKS = [
  { who: 'hesk', name: "Hesk's rack", zone: 'rise', x: -16.2, y: 13.0, z: 0, on: () => true, tell: 'See what Hesk has on the rack', goods: ['shield_gate', 'great_quarry', 'chain_bell'], lines: ['My father bought these from a man in a hurry.', 'The bell is loud. That is the good part of it.', 'Take your time. The mountain does.'] },
  { who: 'tamsin', name: "Tamsin's rack", zone: 'fen', x: 14.4, y: 27.4, z: 3, on: s => !!s.wilds?.blades, tell: 'See what Tamsin has on the rack', goods: ['chain_brazier', 'great_anchor', 'glaive_heron'], lines: ['The anchor came up in a net. Two of us sat down to look at it.', 'Lift it with your knees.', 'Two of the three float.'] },
];
const PLAIN = 160; // the first weapon of a calling, for everybody who began with another
const SMITHS = [
  { id: 'cross', who: 'captain', name: "The guard's forge", zone: 'land', x: 5.8, y: -16.6, z: null, yard: 1, tub: [1.52, -.98], wheel: [-1.62, -.86], lines: ['The guard has a forge and nobody who enjoys it. Go ahead.', 'I hold the light. You hold the hammer.', 'Three times is all the iron will take. I asked it.'] },
  { id: 'cinder', who: 'orsel', name: "Orsel's anvil", zone: 'flats', x: 49.75, y: 26.25, z: 3, fire: 1, tub: [-1.16, -.96], wheel: [-2.16, -1.40], lines: ['Glass forgives nothing. Iron forgives you three times.', 'A glimmer is only light that lost its way. We give it a place to stay.', 'Hit it as if you meant it, and then stop.'] },
];
// the same guard's forge has a room of its own behind the door of the smithy; anvil, fire and tools there belong to places_inside.js
const ROOM = { id: 'room', who: 'captain', name: "The guard's forge", zone: 'inside', fire: 1, X: 3658.3, y: -33.05, Z: 0, iron: [3658.3, -33.05, 1.02], face: PI, stand: [3658.45, -34.25], lines: SMITHS[0].lines };
// what a boss leaves behind. at: the foe that drops it where it falls; owed: from when on it is hers in any case
const SPOILS = [
  { id: 'shield_varrow', owed: s => s.climb?.beacon, glim: 3 }, { id: 'great_crucible', at: 'unfinished', owed: s => s.wilds?.glass }, { id: 'blades_shard', owed: s => s.wilds?.glass },
  { id: 'bow_crescent', owed: s => s.stage >= 23 }, { id: 'chain_star', owed: s => s.stage >= 23 },
];
// ---------- the price of a step ----------
export const costOf = (id, n) => { const k = 1 + (WEAPON[id]?.atk || 0) / 16; return { coins: Math.round([90, 180, 320][n] * k / 10) * 10, glim: [2, 4, 7][n] }; };
const NTH = ['first', 'second', 'third'];
// how she holds a new weapon up to the light, by the way it is held. Times are shares of the move
const Kf = (t, o, e) => ({ t, ...(e ? { e } : 0), ...o });
const STAND = { fL: [.02, -.10, 0], fR: [-.02, .10, 0] };
const SHOW = {
  staff: [Kf(0, { g: [-.34, -.16, 1.04], ax: [-.02, .02, 1] }), Kf(.26, { g: [-.16, -.36, 1.02], ax: [-.62, -.10, .78], two: 1, ch: [.06, 0, .10], hd: [.16, .06, .16], hip: [0, 0, -.03], ...STAND }, 'out'), Kf(.62, { g: [-.10, -.38, 1.12], ax: [-.80, -.16, .58], two: 1, ch: [-.02, 0, .22], hd: [.06, .10, .30], hip: [0, .01, -.02], ...STAND }), Kf(.86, { g: [-.18, -.36, 1.06], ax: [-.40, -.12, .90], two: 1, ch: [.02, 0, .04], hd: [-.04, .04, .10], ...STAND }), Kf(1, { g: [-.30, -.20, 1.04], ax: [-.10, 0, 1], two: .4 })],
  one: [Kf(0, { R: [-40, .36, .98, -30, 20] }), Kf(.26, { R: [-14, .44, 1.06, 60, 34], L: [30, .40, 1.06, 40, 20], ch: [.06, 0, .06], hd: [.16, .04, .10], hip: [0, 0, -.03], ...STAND }, 'out'), Kf(.62, { R: [-10, .43, 1.20, 20, 78], L: [38, .38, 1.04, 60, 20], ch: [-.03, 0, -.06], hd: [-.08, -.04, -.10], hip: [0, .01, -.02], ...STAND }), Kf(.86, { R: [-24, .42, 1.12, -30, 58], L: [46, .36, 1.0, 60, 10], ch: [0, 0, -.10], hd: [0, 0, -.06], ...STAND }), Kf(1, { R: [-46, .36, 1.0, -30, 24], L: [60, .34, .96, 40, 0] })],
  bow: [Kf(0, { L: [40, .38, 1.0, 40, 20] }), Kf(.26, { L: [16, .44, 1.10, 80, 40], R: [-20, .36, 1.05, 0, 0], ch: [.05, 0, .05], hd: [.14, 0, .10], hip: [0, 0, -.03], ...STAND }, 'out'), Kf(.62, { L: [12, .45, 1.22, 70, 84], R: [-14, .34, 1.12, 0, 0], ch: [-.03, 0, .10], hd: [-.04, .04, .10], ...STAND }), Kf(1, { L: [36, .38, 1.02, 40, 30], R: [-50, .32, 1.0, 0, 0] })],
  shaft: [Kf(0, { S: [-30, .36, 1.0, 70, 20], H: [-.22, .22] }), Kf(.26, { S: [0, .40, 1.02, 78, 14], H: [-.26, .26], ch: [.07, 0, 0], hd: [.18, 0, .06], hip: [0, 0, -.04], ...STAND }, 'out'), Kf(.62, { S: [0, .40, 1.14, 62, 38], H: [-.24, .24], ch: [-.03, 0, .12], hd: [0, .06, .22], hip: [0, .01, -.03], ...STAND }), Kf(.86, { S: [-6, .39, 1.08, 40, 62], H: [-.22, .22], ch: [0, 0, .04], hd: [-.04, .03, .08], ...STAND }), Kf(1, { S: [-20, .38, 1.02, 60, 40], H: [-.22, .22] })],
};
// how far a lamp may reach in a close-up: it ends before her hair and face (.62 from the middle of her head), since even its outermost edge adds a third of its light. Skin brighter than white blooms red over her eyes
// the close camera turns her own lantern up to full. By day her skin is lit already, so there it stays as bright as in the usual view
const calm = (G, c) => { if (c?.on && c === G.magic?.cam) { let v = c.glow || 0; Object.defineProperty(c, 'glow', { configurable: true, get: () => Math.min(v, Math.max(G.mood.lamp * .55, 1.05 - Math.max(...G.mood.lit))), set: q => { v = q; } }); } return c; };
const shy = (a, x, y, z, r) => { const h = a.shown('head'); return Math.min(r, Math.max(.25, Math.hypot(x - h.x, y - h.y, (z - h.z - .12) * .8) - .62)); };
const HOLD = { staff: 'staff', blades: 'one', shield: 'one', chain: 'one', bow: 'bow', great: 'shaft', glaive: 'shaft' };

export class Armory {
  constructor(G) { this.G = G; this.bins = {}; this.want = {}; this.geo = {}; this.stood = new Set(); this.queue = []; this.drops = []; this.racks = []; this.smithies = []; this.free = 0; this.owe = 0; this.wrap(); }
  get s() { return this.G.save; }
  get k() { return this.G.items?.k; }
  // ---------- the calls of the game this file listens to ----------
  wrap() {
    const G = this.G, me = this, on = (o, n, f) => { const old = o?.[n]?.bind(o); if (old) o[n] = (...q) => f(old, ...q); };
    on(G, 'own', (old, id, quiet) => { const w = WEAPON[id], first = w && !G.save.arms.includes(w.kind), was = w && G.save.model?.[w.kind], r = old(id, true); if (r && !quiet) { me.queue.push({ id, first, was, w: 0 }); me.warm(id); } return r; });
    on(G, 'slain', (old, f) => { old(f); try { me.slain(f); } catch (e) { fault('slain', e); } });
    on(G, 'player', (old, dt) => { const I = G.inp, m = me.now || me.work; if (m && (I.roll || I.attack || I.use || I.flask || I.skill !== null && I.skill !== undefined || m.t > .5 && hyp(I.x, I.y) > .5 && !m.pushed)) { m.skip = 1; I.attack = I.use = false; G.a.buf = 0; } if (m) m.pushed = hyp(I.x, I.y) > .5; old(dt); });
    on(G.ui, 'shop', (old, o, ...z) => old(z[0] && z[0] !== 'Shop' ? o : me.stock(o), ...z)); // people who sell things also sell weapons
    for (const site of new Set([G.climb, G.wilds, G.night])) on(site, 'use', (old, add, ...q) => { old(add, ...q); me.spots(add); }); on(G.climb, 'pass', (old, add, ...q) => { old(add, ...q); me.spots(add); });
    const H = G.a.fingers; if (H) on(H, 'finish', (old, ...q) => { old(...q); try { me.hammer(); } catch (e) { fault('hammer', e); } });
  }
  // ---------- models that lie, lean or float in the world ----------
  load(id) { // keeps only the weapons somebody can see; the rest of a file is let go
    const w = WEAPON[id], k = w && (w.uni ? id : w.kind); if (!k || this.geo[id] !== undefined) return this.geo[id] || null; (this.want[k] ||= new Set()).add(id); if (this.bins[k] === undefined) { this.bins[k] = 1; pack(modelFile(w.kind, w.id)).then(b => { for (const n of this.want[k]) { const L = {}; for (const q in b) if (q === n || q.startsWith(n + '_')) L[q.slice(n.length)] = b[q].geo; this.geo[n] = Object.keys(L).length ? L : null; } this.bins[k] = undefined; this.want[k].clear(); }).catch(() => { this.bins[k] = false; }); } return null;
  }
  warm(id) { const w = WEAPON[id], A = this.G.arms; if (w && A?.fetch && this.can(w.kind)) A.fetch(w.kind, w.id).catch(() => 0); } // her own copy is read before she has it in hand
  figure(id) { // the weapon as a thing of its own: it runs along +z, its middle at the origin, its face to -y
    const g = new T.Group(), i = new T.Group(); g.add(i); g.userData = { id, i, len: 1 }; this.fill(g); return g;
  }
  fill(g) {
    const u = g.userData, L = u.done ? null : this.load(u.id); if (!L) return; u.done = 1; const k = WEAPON[u.id].kind, P = this.G.W.mats.plain, put = (geo, x = 0, y = 0, z = 0, r) => { if (!geo) return null; const m = new T.Mesh(geo, P); m.layers.enable(1); m.position.set(x, y, z); if (r) m.rotation.set(...r); u.i.add(m); return m; }, box = q => { q.computeBoundingBox(); return q.boundingBox; };
    if (k === 'blades') { const R = L._R || L[''], S = L._L || L['']; put(R, -.10, 0, 0); put(S, .10, 0, 0); }
    else if (k === 'shield') { put(L._shield, 0, .02, 0); const b = L._sword && box(L._sword); put(L._sword, .02, -.13, b ? -(b.min.z + b.max.z) / 2 : 0, [0, .55, 0]); }
    else if (k === 'chain' && L._head) { const h = box(L._head), l = L._link && box(L._link), step = l ? Math.max(.02, (l.max.z - l.min.z) * .78) : .05, n = Math.min(22, Math.round(.62 / step)); put(L._handle || L[''], -.16, 0, -.34); for (let j = 0; j < n; j++) { const e = j / (n - 1); put(L._link, -.16 + .30 * Math.sin(e * PI * .5) + .05 * Math.sin(e * TAU), 0, lerp(-.20, .34, e), [0, lerp(.7, .1, e), j % 2 ? PI / 2 : 0]); } put(L._head, .14, 0, .34 + 0 * h.min.z); }
    else for (const q in L) if (!/quiver|arrow|sheath/.test(q)) put(L[q]);
    u.i.removeFromParent(); u.i.position.set(0, 0, 0); const b = new T.Box3().setFromObject(u.i), s = b.getSize(V()); u.i.position.copy(b.getCenter(V())).negate(); g.add(u.i); u.len = Math.max(.2, s.z); u.wide = s.x; g.userData.fit?.(u); // measured by itself: the figure may hang in the world already when its file comes
  }
  drop(g) { g?.removeFromParent(); }
  // ---------- everything that stands somewhere ----------
  stand() { // a place is only built when she goes there for the first time
    const G = this.G, W = G.W; for (const c of COFFERS) { if (this.stood.has(c.id)) continue; const P = W.places?.[c.zone]; if (!P?.group) continue; this.stood.add(c.id); if (G.chests.some(q => q.id === c.id)) continue; const m = W.piece('chest'), l = W.piece('lid'), x = c.x + P.ox; m.position.set(x, c.y, c.z); m.scale.setScalar(1.15); l.position.set(0, .33, .52); m.add(l); P.group.add(m); Object.assign(W.box(x, c.y, 2.3, .8), { z0: c.z, z1: c.z + 1 }); const o = this.s.chest?.[c.id] ? 1 : 0; l.rotation.x = o ? -1.75 : 0; G.chests.push({ id: c.id, zone: c.zone, x, y: c.y, z: c.z, yaw: 0, loot: c.loot, lid: l, open: o, long: 1 }); }
    if (!this.k?.forge) return; for (const r of RACKS) { if (r.g || !W.places?.[r.zone]?.group) continue; const P = W.places[r.zone], g = r.g = this.group(P.group, r.x + P.ox, r.y, r.z); this.mesh(g, 'rack', 0, 0, 0); r.X = r.x + P.ox; r.box = Object.assign(W.box(r.X, r.y + .15, 2.9, .9), { z0: r.z, z1: r.z + 1.6 }); r.figs = r.goods.map((id, i) => { const f = this.figure(id); f.position.set((i - 1) * .58, -.02, .62); f.rotation.set(-.20, 0, 0); f.scale.setScalar(1.6 / SM); f.userData.fit = u => { const k = Math.min(1.6 / SM, 1.5 / u.len); f.scale.setScalar(k); f.position.z = .13 + u.len * k * .49; f.position.y = -.10 + u.len * k * .06; }; g.add(f); return f; }); this.racks.push(r); }
    for (const r of SMITHS) {
      if (r.g) continue; const land = r.zone === 'land', P = land ? null : W.places?.[r.zone]; if (!land && !P?.group) continue; r.X = r.x + (P?.ox || 0); r.Z = r.z ?? W.z(r.X, r.y); const g = r.g = this.group(land ? W.land : P.group, r.X, r.y, r.Z), up = (x, y) => land ? (W.z(r.X + x * SM, r.y + y * SM) - r.Z) / SM : 0, [tx, ty] = r.tub, [wx, wy] = r.wheel; r.iron = [r.X - .10 * SM, r.y - 1.80 * SM, r.Z + .86 * SM + .07]; r.face = 0; r.stand = [r.X - .10 * SM, r.y - 1.78 * SM + 1.02];
      const B = (x, y, w, d) => { const b = W.box(r.X + x * SM, r.y + y * SM, w * SM, d * SM); if (P) Object.assign(b, { z0: r.Z, z1: r.Z + 2 }); };
      if (!r.fire) { this.mesh(g, 'forge', 0, 0, 0); r.bel = this.mesh(g, 'bellows', 1.16, .06, up(1.6, 0), .10); B(0, 0, 1.7, 1.1); B(1.62, .06, 1.0, .5); } // at Cinder Row Orsel's own hearth stands behind the anvil
      if (r.yard && this.k.yard) { const m = this.mesh(g, 'yard', 0, 0, 0), q = m.geometry = m.geometry.clone(), A = q.attributes.position; for (let i = 0; i < A.count; i++) A.setZ(i, A.getZ(i) + up(A.getX(i), A.getY(i))); A.needsUpdate = true; q.computeBoundingSphere(); }
      const az = up(-.10, -1.78); this.mesh(g, 'anvil', -.10, -1.78, az, -.12); r.ham = this.mesh(g, 'hammer', .27, -1.86, .893 + az); { const z = V(-.96, .28, .02).normalize(), x = V(0, 0, 1).addScaledVector(z, -z.z).normalize(); r.ham.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); } // it lies across the face with its handle over the edge
      this.mesh(g, 'tub', tx, ty, up(tx, ty), .4); this.mesh(g, 'grind', wx, wy, up(wx, wy), .42); this.mesh(g, 'grindw', wx, wy, .70 + up(wx, wy), .42); B(-.10, -1.78, .62, .5); B(tx, ty, .68, .68); B(wx, wy, .72, .5); this.smithies.push(r);
    }
  }
  bald() { // no grass grows through the floor of a forge or the tray of a rack
    const G = this.G, W = G.W, z = W.zone, f = G.focus; for (const r of [...this.racks, ...this.smithies]) {
      if (r.zone !== z || r.fire || !r.g.visible || hyp(r.X - f.x, r.y - f.y) > 34) continue; const Y = r.yard, cx = r.X, cy = r.y + (Y ? -1.5 : -.35), w = Y ? 3.15 : 1.75, h = Y ? 2.6 : 1.25, inside = (x, y) => { const a = Math.abs(x - cx) / w, b = Math.abs(y - cy) / h; return Y ? a ** 4 + b ** 4 < 1 : a < 1 && b < 1; };
      for (let j = Math.floor((cy - h) / 9); j <= Math.floor((cy + h) / 9); j++) for (let i = Math.floor((cx - w) / 9); i <= Math.floor((cx + w) / 9); i++) { const m = W.grass.get(`${i}|${j}`); if (!m || (m.userData.bald ||= {})[r.name]) continue; m.userData.bald[r.name] = 1; const A = m.geometry.attributes.iPos?.array, C = m.geometry.attributes.iTint; if (!A || !C) continue; for (let k = 0; k < C.count; k++) if (inside(A[k * 4], A[k * 4 + 1])) C.array[k * 4 + 3] = 0; C.needsUpdate = true; }
      if (!r.bald) { r.bald = 1; const S = G.items?.things?.soft?.(); if (S) for (let j = Math.floor((cy - h) / 4); j <= Math.floor((cy + h) / 4); j++) for (let i = Math.floor((cx - w) / 4); i <= Math.floor((cx + w) / 4); i++) for (const e of S.get(i * 4096 + j) || []) { if (!inside(e.x, e.y)) continue; e.off = 1; const A = e.m.instanceMatrix; for (let u = 0; u < 12; u++) A.array[e.i * 16 + u] = 0; A.needsUpdate = true; } }
    }
  }
  group(par, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(SM); par.add(g); return g; }
  mesh(g, n, x, y, z, r = 0) { const q = this.k[n], m = new T.Mesh(q?.geo || this.k.cork.geo, this.G.W.mats.plain); m.layers.enable(1); m.position.set(x, y, z); m.rotation.z = r; m.visible = !!q; g.add(m); return m; }
  inside() { // the anvil in the smithy, as soon as that room exists
    const L = this.G.inside?.more; if (this.roomed || !L?.push) return; this.roomed = 1; L.push((add, room) => { if (room === 'smith' && !this.work) add(...ROOM.stand, 1.5, 'Work on a weapon at the anvil', () => this.smith(ROOM)); });
  }
  spots(add) {
    const G = this.G, z = G.W.zone, s = this.s; for (const r of this.racks) if (r.zone === z && r.on(s)) add(r.X, r.y - .9, 1.9, r.tell, () => this.sell(r)); for (const r of this.smithies) if (r.zone === z && !this.work) add(r.X + 1.0, r.y - 2.2, 2.0, 'Work on a weapon at the anvil', () => this.smith(r));
    for (const d of this.drops) if (d.zone === z) add(d.x, d.y, 1.9, `Take ${WEAPON[d.id].name}`, () => this.lift(d));
  }
  // ---------- buying ----------
  row(id) { const w = WEAPON[id], G = this.G; return { id, weapon: 1, icon: w.kind, name: w.name, text: w.text, price: w.price || PLAIN, have: +G.save.own.includes(id), max: 1, gift: giftOf(id, 0), atk: w.atk, kind: w.kind, buy: () => { G.own(id); } }; }
  stock(o) {
    const s = this.s, ids = o?.who === 'haddy' ? ['staff_kiln'] : o?.who === 'dalha' && s.stage >= 15 && this.G.W.zone !== 'well' && !o.well ? RACKS[0].goods : null; if (!ids) return o; const more = ids.map(id => this.row(id)), g = o.goods; return { ...o, goods: typeof g === 'function' ? () => [...g(), ...ids.map(id => this.row(id))] : [...(g || []), ...more] };
  }
  sell(r) { const G = this.G; G.ui.shop({ who: r.who, name: r.name, title: 'On the rack', lines: r.lines, goods: () => r.goods.map(id => this.row(id)) }); }
  // ---------- glimmers ----------
  glims(x, y, z, n = 1) { for (let i = 0; i < n; i++) this.G.loot('glimmer', x + rr(-.2, .2), y + rr(-.2, .2), 1, z); }
  slain(f) {
    const D = f.D || {}, p = f.a.pos, own = this.s.own || []; for (const q of SPOILS) if (q.at && q.at === f.kind && !own.includes(q.id) && !this.drops.some(d => d.id === q.id)) this.fall(q.id, p.x, p.y, p.z); if (!this.k?.glimmer) return;
    if (D.boss) this.glims(p.x, p.y, p.z, 3); else if ((D.xp || 0) >= 40 && Math.random() < .10) this.glims(p.x, p.y, p.z);
  }
  // ---------- what a boss leaves: it stands in the light until she takes it ----------
  fall(id, x, y, z) { const G = this.G, g = this.figure(id); this.warm(id); g.scale.setScalar(1.6); g.position.set(x, y, z + 1.5); G.S.add(g); this.drops.push({ id, x, y, z, g, t: 0, zone: G.W.zone, visit: G.visit, seed: Math.random() }); }
  lift(d) { const i = this.drops.indexOf(d); if (i < 0) return; this.drops.splice(i, 1); const p = d.g.position.clone(), q = d.g.quaternion.clone(); this.drop(d.g); if (this.G.own(d.id)) Object.assign(this.queue.at(-1) || {}, { from: p, turn: q }); }
  falling(dt) {
    const G = this.G, a = G.a; for (const d of [...this.drops]) {
      if (d.visit !== G.visit || d.zone !== G.W.zone) { this.drops.splice(this.drops.indexOf(d), 1); this.drop(d.g); if (!this.s.own.includes(d.id)) G.own(d.id); continue; } // she left it: somebody carries it after her
      d.t += dt; if (!d.g.userData.done) this.fill(d.g); const u = ss(0, .9, d.t), bob = .06 * Math.sin(d.t * 2.1); d.g.position.z = d.z + lerp(3.6, 1.55, u) + bob; d.g.rotation.set(.12, .10, d.t * 1.3); if (d.t > .85 && !d.hit) { d.hit = 1; G.fx.decal('wave', d.x, d.y, 1, { life: .5, grow: [.3, 2.0], c: [...GOLD, .8], fade: .01 }); G.snd.play('it_rare') || G.snd.play('level', .6); } const I = G.items; I?.sign?.(d.x, d.y, d.z, 4, u, d.seed); I?.card?.(8, d.x, d.y + .1, d.z + 1.5, 1.5 * u, 0, d.seed, .72, GOLD, .40 * u); G.lights.push({ x: d.x, y: d.y - .4, z: d.z + 1.6, r: 4.6, c: GOLD, i: 1.0 * u }); if (Math.random() < dt * 9) G.fx.one(d.x + rr(-.5, .5), d.y + rr(-.3, .3), d.z + rr(.2, 1.2), { shape: EMBER, c: GOLD, s: rr(.03, .06), s1: 0, life: rr(.9, 1.6), vz: rr(.4, 1.1), sway: .25 });
      if (d.t > 1.1 && !G.fighting && !a.dead && hyp(d.x - a.pos.x, d.y - a.pos.y) < 1.25 && Math.abs(d.z - a.pos.z) < 1.2 && this.calm()) this.lift(d);
    }
  }
  // ---------- she has a new weapon in her hands ----------
  calm() { const G = this.G, a = G.a, m = a.act; return G.playing && !G.film && !G.ui.talking && !G.ui.menu && !G.items?.sc && !G.items?.use && !G.going && !G.cine && !a.dead && !a.hop && !G.fighting && (!G.bossFoe || G.bossFoe.dead || G.bossFoe.over) && !(G.fade > .3) && !this.work && (!m || m.t > m.dur * .8 && !/^(spin|cast|raise)$/.test(m.name)); }
  can(k) { const A = this.G.arms; return !!A && (A.holds ? A.holds(k) : k === 'staff' || k === 'blades' || k === 'bow'); }
  tell(q) { if (q.told) return; q.told = 1; const G = this.G, w = WEAPON[q.id]; if (G.ui.gotWeapon) G.ui.gotWeapon(q.id, q.first); else G.ui.title(w.name, q.first ? KINDS[w.kind].name : 'New weapon'); }
  eye(yaw, s = 1, far = 1) { // a free place in front of her from which her face and the weapon can be seen
    const G = this.G, a = G.a, W = G.W, z0 = a.pos.z; for (const [d, R0] of [[.5, 2.9], [-.5, 2.9], [.9, 2.8], [-.9, 2.8], [.15, 3.0], [.5, 2.2], [-.5, 2.2]]) { const R = R0 * far, f = yaw + d * s, sx = Math.sin(f), sy = -Math.cos(f); let ok = true; for (let i = 1; ok && i <= 6; i++) { const x = a.pos.x + sx * R * i / 6, y = a.pos.y + sy * R * i / 6; if (!W.free(x, y, i > 4 ? .28 : .12) || Math.abs(W.z(x, y, W.place ? z0 : undefined) - z0) > .7) ok = false; } if (ok) return { x: a.pos.x + sx * R, y: a.pos.y + sy * R, z: z0 + 1.55 }; } return null;
  }
  find(q) {
    const G = this.G, a = G.a, s = this.s, w = WEAPON[q.id], A = G.arms; q.t = 0; q.kind = w.kind; q.visit = G.visit; q.had = G.arm; q.pushed = 1; this.now = q; a.want.set(0, 0, 0); a.buf = 0; G.holdAttack = false; q.yaw = clamp(wrap(a.yaw), -.7, .7); q.off = q.had === 'staff' && w.kind !== 'staff' ? .30 : 0; // her staff is on her back before the picture comes close
    const c = G.chests.find(c => c.loot?.weapon === q.id && c.fig); if (c) { q.from = c.fig.getWorldPosition(V()); q.turn = c.fig.getWorldQuaternion(Q()); this.drop(c.fig); c.fig = null; } if (this.can(w.kind) && (A.has?.(w.kind) ?? true)) { s.model[w.kind] = w.id; A.model?.(w.kind, w.id); q.fit = 1; } G.snd.play('weaponfind') || G.snd.play('level');
    if (q.from) { q.g = this.figure(q.id); q.g.scale.setScalar(1.6); q.g.position.copy(q.from); q.g.quaternion.copy(q.turn); G.S.add(q.g); } G.magic?.dim?.(.24, 1.5); G.fx.decal('wave', a.pos.x, a.pos.y, 1, { life: .6, grow: [.3, 1.9], c: [...GOLD, .7], fade: .01 });
  }
  look(q) { const G = this.G, a = G.a; q.seen = 1; const tall = ['great', 'glaive', 'staff'].includes(q.kind), wide = tall && this.eye(q.yaw, 1, 1.34), e = wide || this.eye(q.yaw, q.kind === 'blades' ? -1 : 1); /* a long weapon needs room above her */ if (e) { const x = a.pos.x, y = a.pos.y, z = a.pos.z, up = tall ? .42 : 0; q.lens = calm(G, G.magic?.shot?.({ eye: [e.x, e.y, e.z], at: [x, y, z + 1.75 + up], eye2: [lerp(e.x, x, .10), lerp(e.y, y, .10), e.z + .12], at2: [x, y, z + 1.85 + up], fov: tall ? wide ? 44 : 52 : 40, t: (q.from ? 1.56 : 1.40) - q.t + .04, in: .24, slow: 0 })); } }
  hold(q) { // the weapon goes into her hands and is held up
    const G = this.G, a = G.a, k = q.kind, A = G.arms; if (q.g) { this.drop(q.g); q.g = null; } if (!q.fit) return; this.s.arm = k; if (A) { A.out = 1; A.calmT = 0; } a.yawT = q.yaw; const keys = SHOW[HOLD[k]], M = { dur: 1.30, hit: [9, 9], mid: .5, next: 9, free: 9, arm: 'find', w: '', keys }; if (k !== 'staff' && A?.moves && A.go) q.act = A.go(M, { find: 1 }); else q.act = a.play('itfind', 1.30, keys, { find: 1 }); G.snd.play('equip', .6);
  }
  finding(dt) {
    const q = this.now, G = this.G, a = G.a; if (!q) return; q.t += dt; const t = q.t, T0 = q.from ? .26 : .10, T1 = T0 + 1.30; if (a.dead || G.film || G.visit !== q.visit || a.hop || q.skip || a.act?.name === 'hurt' || a.act?.name === 'roll') { this.found(true); return; }
    if (t < T1) { a.want.set(0, 0, 0); G.turn(a, q.yaw, 9, dt); } if (q.g) { this.fill(q.g); const u = ss(0, T0, t), c = a.shown('chest'), f = a.yaw; q.g.position.set(lerp(q.from.x, c.x + Math.sin(f) * .7, u), lerp(q.from.y, c.y - Math.cos(f) * .7, u), lerp(q.from.z, c.z - .1, u) + .25 * Math.sin(PI * u)); }
    if (t >= q.off && !q.seen) this.look(q); if (t >= T0 && !q.up) { q.up = 1; this.hold(q); } const k = ss(T0, T0 + .35, t) * (1 - ss(T1 + .1, T1 + .5, t)); if (k > 0) this.shine(q, k, clamp((t - T0 - .42) / .62), dt); if (t > T0 + .42 && !q.rung) { q.rung = 1; G.snd.play('it_pickup', .5); }
    if (t >= T1 && !q.cut) { q.cut = 1; q.act = null; a.act = null; if (q.fit) { G.holdAttack = false; a.yawT = a.yaw; G.attack(0, 0); q.act = a.act; } } if (t >= T1 + .12) this.tell(q); if (t >= T1 + .85 || q.cut && t > T1 + .30 && (!a.act || a.act !== q.act)) this.found(false);
  }
  shine(q, k, run, dt) { // light behind the weapon, and one gleam that runs from the grip to the tip
    const G = this.G, a = G.a, A = G.arms, at = u => { const p = (A?.point ? A : G.gifts)?.point?.(u, q.kind === 'bow' ? 'L' : 'R'); if (p) return p.clone ? p.clone() : V(p.x, p.y, p.z); const g = a.shown(q.kind === 'bow' ? 'gripL' : 'gripR').clone(); return g.add(V(0, 0, 1.1 * (u - .1))); }, m = at(.55), I = G.items; if (q.kind === 'shield' || q.kind === 'blades') k *= .42; /* these are held close to her face */ G.lights.push({ x: m.x, y: m.y - .5, z: m.z + .4, r: shy(a, m.x, m.y - .5, m.z + .4, 3.6), c: GOLD, i: .50 * k }); I?.card?.(8, m.x, m.y + .5, m.z, 1.45 * k, 0, .3, .72, GOLD, .38 * k); G.fx.halo(m.x, m.y + .3, m.z, 1.1, GOLD, .26 * k, 7);
    if (run > 0 && run < 1) { const p = at(run), s = Math.sin(PI * run); I?.card?.(4, p.x, p.y - .05, p.z, .13 + .17 * s, .4 + run, 0, 1, [1, .93, .72], .95 * s ** .5); G.lights.push({ x: p.x, y: p.y - .3, z: p.z, r: shy(a, p.x, p.y - .3, p.z, 1.2), c: [1, .95, .8], i: .45 * s }); } if (Math.random() < dt * 12 * k) G.fx.one(m.x + rr(-.7, .7), m.y + rr(-.1, .3), m.z + rr(-.8, .7), { shape: EMBER, c: GOLD, s: rr(.025, .055), s1: 0, life: rr(.8, 1.4), vz: rr(.3, .9), sway: .2 });
  }
  found(cut) { // however it ends, she has the weapon and her hands are free
    const q = this.now, G = this.G, s = this.s, a = G.a; if (!q) return; this.now = null; this.tell(q); if (q.g) this.drop(q.g); if (a.act && (a.act === q.act && !q.cut || a.act.find)) { a.act = null; } if (cut && q.lens?.on) q.lens.end?.(); if (!q.fit) return; const k = q.kind; this.back(q); if (q.up && q.had !== k && s.arm === k) { if (!cut && !G.fighting && !G.film && G.wield(q.had)) { /* she puts it away and takes her own again */ } else s.arm = q.had; } G.store();
  }
  ready(q, dt) { // the model of the new weapon is there before she lifts it. She plays on while it loads
    const A = this.G.arms, k = WEAPON[q.id].kind, id = WEAPON[q.id].id; if (q.set || !this.can(k)) return true; this.s.model[k] = id; q.r = (q.r || 0) + dt; const there = A.has?.(k) ?? true, miss = (A.miss?.[k] || 0) > this.G.time; if (!A.model?.(k, id) && !(miss && there) && q.r < (there ? 2.5 : 12)) return false; q.set = 1; return true;
  }
  back(q) { const s = this.s, k = WEAPON[q.id].kind, best = q.had === k || !q.first ? q.was : null; if (best && (q.had !== k || atkOf(this.G, `${k}_${best}`) >= atkOf(this.G, q.id))) { s.model[k] = best; this.G.arms?.model?.(k, best); } } // she goes back to the one she knows, unless the new one of the same kind is better
  waiting(dt) {
    const q = this.queue[0]; if (!q || this.now) return; if (this.calm()) this.free += dt; else { this.free = 0; if (!this.G.ui.menu && !this.G.film) q.w += dt; } if (q.w > 30) { this.queue.shift(); if (q.r) { q.had = this.G.arm; this.back(q); } this.tell(q); return; } if (this.free > (q.n ? .8 : .12) && this.ready(q, dt)) { this.queue.shift(); if (this.queue[0]) this.queue[0].n = 1; this.free = 0; this.find(q); }
  }
  // ---------- the smith ----------
  rows() { const s = this.s, G = this.G, now = G.weapon && `${G.weapon.kind}_${G.weapon.id}`; return [...(s.own || [])].filter(id => WEAPON[id]).sort((a, b) => (b === now) - (a === now)).map(id => { const w = WEAPON[id], n = stepOf(G, id), up = n < STEPS, c = up ? costOf(id, n) : null; return { id, kind: w.kind, name: w.name, icon: w.kind, step: n, atk: atkOf(G, id), next: up ? atkOf(G, id, n + 1) : null, gift: w.gift || null, giftNow: giftOf(id, n), giftNext: up ? giftOf(id, n + 1) : null, coins: c?.coins ?? null, glim: c?.glim ?? null, can: !!c && s.coins >= c.coins && (s.glim || 0) >= c.glim }; }); }
  temper(id) { const s = this.s, G = this.G, n = stepOf(G, id), c = n < STEPS && s.own.includes(id) ? costOf(id, n) : null; if (!c || s.coins < c.coins || (s.glim || 0) < c.glim) { G.snd.play('no'); return false; } s.coins -= c.coins; s.glim -= c.glim; (s.temper ||= {})[id] = n + 1; this.iron = { id, n: n + 1, r: this.at }; G.store(); return true; }
  smith(r) {
    const G = this.G; this.at = r; const o = { who: r.who, name: r.name, title: 'At the anvil', lines: r.lines, rows: () => this.rows(), glimmers: () => this.s.glim || 0, temper: id => this.temper(id) }; if (G.ui.smith) { G.ui.smith(o); return; }
    const L = this.rows(), can = L.filter(q => q.step < STEPS).slice(0, 4), g = this.s.glim || 0; r.said = (r.said || 0) + 1; G.ui.dialog([[r.who, r.lines[r.said % r.lines.length]], ['', `You have ${this.s.coins} coins and ${g} glimmer${g === 1 ? '' : 's'}.`]], [...can.map(q => [`${q.name}, ${NTH[q.step]} time: attack ${q.atk} to ${q.next}. ${q.coins} coins, ${q.glim} glimmers`, () => { if (!q.can) { G.ui.toast(this.s.coins < q.coins ? 'Not enough coins' : 'Not enough glimmers'); G.snd.play('no'); return; } this.temper(q.id); }]), ['Another time.', null]], G);
  }
  forge(q) { // three blows on the hot iron, by her own hand
    const G = this.G, a = G.a, r = q.r; this.iron = null; if (!r || r.zone !== G.W.zone) return; const w = this.work = { ...q, t: 0, ph: 'walk', visit: G.visit, r, pushed: 1, gx: r.stand[0], gy: r.stand[1], g: this.figure(q.id), blow: 0, heat: 1 }; w.g.scale.setScalar(1.45); const f = w.g.userData.fit = u => { const k = Math.min(1.45, 1.9 / u.len); w.g.scale.setScalar(k); }; const x = V(0, -1, 0), y = V(0, 0, -1), z = V(1, 0, 0); w.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); w.g.position.set(...r.iron); w.g.visible = false; G.S.add(w.g); if (w.g.userData.done) f(w.g.userData); if (r.ham) r.ham.visible = false; a.act = null; a.buf = 0;
  }
  forging(dt) {
    const w = this.work, G = this.G, a = G.a; if (!w) return; const r = w.r, I = G.items; w.t += dt; if (a.dead || G.film || G.visit !== w.visit || a.hop || w.skip || a.act?.name === 'hurt' || G.fighting) { this.forged(); return; } if (!w.g.userData.done) this.fill(w.g); const face = r.face, away = face ? 1 : -1;
    if (w.ph === 'walk') { const X = r.X, ay = r.y - 1.78 * SM, px = a.pos.x, py = a.pos.y, low = !face && py < w.gy - .35, side = low && px < X + .78, tx = low ? X + .98 : w.gx, ty = side && py < ay - .7 ? py : low ? w.gy : w.gy, dx = tx - a.pos.x, dy = ty - a.pos.y, d = hyp(dx, dy), v = Math.min(3.8, d * 6 + .4) * Math.exp(17 * Math.min(dt, .05)); if (hyp(w.gx - a.pos.x, w.gy - a.pos.y) > .12) { a.want.set(dx / (d || 1) * v, dy / (d || 1) * v, 0); G.turn(a, yawTo(dx, dy), 11, dt); } else { a.want.set(0, 0, 0); G.turn(a, face, 14, dt); if (Math.abs(wrap(a.yaw - face)) < .1) { w.ph = 'work'; w.t = 0; } } if (w.t > 2.4 && w.ph === 'walk') { if (hyp(w.gx - a.pos.x, w.gy - a.pos.y) < .8) { w.ph = 'work'; w.t = 0; } else { this.forged(); return; } }
      if (w.ph === 'work') { a.yaw = face; w.g.visible = true; if (I) I.bare = 1; const B = [.42, .98, 1.54], D = 2.0, K = [Kf(0, {})]; for (const b of B) K.push(Kf((b - .20) / D, { hip: [0, .03, .01], hr: [0, 0, -.10], sp: [-.05, 0, -.12], ch: [-.12, 0, -.26], hd: [.18, 0, .20], ...STAND }, 'out'), Kf((b + .02) / D, { hip: [0, -.04, -.10], hr: [.03, 0, .06], sp: [.14, 0, .08], ch: [.26, 0, .12], hd: [.10, 0, -.06], ...STAND }, 'in'), Kf((b + .10) / D, { hip: [0, -.03, -.08], sp: [.12, 0, .06], ch: [.22, 0, .10], hd: [.12, 0, -.04], ...STAND }, 'out')); K.push(Kf(1, {})); w.B = B; w.act = a.play('itforge', D, K, { find: 1 }); const x = a.pos.x, y = a.pos.y, z = r.Z, side = G.W.free(x + 1.9, y + away * 2.5, .3) ? 1 : -1; w.lens = calm(G, r.zone === 'inside' ? G.magic?.shot?.({ eye: [x + 4.4, y + .78, z + 2.5], at: [x - .05, y + .62, z + 1.62], eye2: [x + 4.1, y + .74, z + 2.4], at2: [x - .05, y + .60, z + 1.60], fov: 34, t: 1.6, in: .22, slow: 0 }) : G.magic?.shot?.({ eye: [x + side * 2.0, y + away * 2.9, z + 2.55], at: [x, y + away * .5, z + 1.68], eye2: [x + side * 1.65, y + away * 2.85, z + 2.4], at2: [x, y + away * .5, z + 1.68], fov: 43, t: 1.6, in: .22, slow: 0 })); G.snd.play('equip', .5); }
      return; }
    a.want.set(0, 0, 0); a.yaw = face; const p = w.g.position, t = w.t, next = w.B[w.blow]; const u = clamp((t - (next ?? 9) + .20) / .20); w.arm = next === undefined ? 1 - ss(1.62, 1.95, t) : u; // 1: the hammer is down
    if (next !== undefined && t >= next) { w.blow++; w.flash = 1; const x = p.x + (w.blow - 2) * .22, last = w.blow === 3; G.snd.play('smithblow', last ? 1 : .85) || G.snd.play('clank'); if (last) G.snd.play('it_rare'); G.shake(last ? .22 : .12); G.magic?.play?.('sparkburst', x, p.y, p.z + .1, { s: last ? 1.3 : .85, t: .26 }); G.fx.burst({ x, y: p.y, z: p.z + .1 }, last ? 22 : 13, { shape: STREAK, c: [1, .74, .34], v: last ? 5.6 : 4.2, up: 3, g: 11, s: .045, life: .42, drag: 2 }); G.fx.burst({ x, y: p.y, z: p.z + .1 }, 8, { shape: EMBER, c: HOT, v: 1.6, up: 2.6, g: 5, s: .05, life: .8 }); w.hx = x; }
    w.flash = Math.max(0, (w.flash || 0) - dt * 5); w.heat = 1 - .75 * ss(1.6, 2.0, t); const h = w.heat * (.8 + .2 * Math.sin(t * 13)) + .5 * w.flash; for (let i = -2; i <= 2; i++) G.fx.halo(p.x + i * .24, p.y, p.z + .04, .30 + .1 * w.flash, HOT, .34 * h, 20 + i); G.lights.push({ x: p.x, y: p.y - .3, z: p.z - .2, r: shy(a, p.x, p.y - .3, p.z - .2, 3.4 + w.flash), c: [1, .62, .28], i: 1.1 * h });
    if (t > 1.62 && !w.wet) { w.wet = 1; (G.snd.play('smithquench', .9) || G.snd.play('splash', .5)); for (let i = 0; i < 16; i++) G.fx.one(p.x + rr(-.6, .6), p.y + rr(-.1, .1), p.z + .05, { shape: PUFF, c: [.92, .93, .95], a: .42, add: 0, s: .10, s1: rr(.3, .5), life: rr(.7, 1.2), vz: rr(.6, 1.5), vx: rr(-.3, .3) }); } if (t > 2.05) this.forged();
  }
  hammer() { // the hammer in her fist, once the body stands
    const w = this.work, G = this.G, a = G.a, k = this.k; if (!this.ham && k?.hammer && G.items?.mat) { const m = this.ham = new T.Mesh(k.hammer.geo, G.items.mat); m.frustumCulled = false; m.layers.enable(1); m.visible = false; a.root.add(m); } const m = this.ham; if (!m) return; m.visible = !!w && w.ph === 'work' && a.act === w.act; if (!m.visible) { if (this.grip) { this.grip = 0; a.grips = null; } return; }
    const u = ss(0, 1, w.arm || 0), up = [-.27, -.10, 1.46], dn = [-.13, -.33, 1.00], A = V(.10, .50, .86), B = V(.10, -.96, -.16), at = up.map((v, i) => lerp(v, dn[i], u)); at[1] -= .10 * Math.sin(PI * u); const ax = A.lerp(B, u).normalize(); this.grip = 1; a.grips = { R: { at, ax: [ax.x, ax.y, ax.z], r: .016 } }; a.fingers.spot('R', 'grip', m.position, m.quaternion);
  }
  forged() { const w = this.work, G = this.G, a = G.a; if (!w) return; this.work = null; this.drop(w.g); if (w.r.ham) w.r.ham.visible = true; if (this.ham) this.ham.visible = false; if (this.grip) { this.grip = 0; a.grips = null; } if (G.items && !G.items.sc) G.items.bare = 0; if (a.act?.find) a.act = null; const W_ = WEAPON[w.id]; G.ui.toast(`${W_.name}, ${NTH[w.n - 1]} step`, W_.kind); if (w.n >= STEPS && !a.dead && !G.film) this.queue.push({ id: w.id, was: this.s.model[W_.kind], w: 0, told: 1, strong: 1 }); }
  // ---------- a weapon of the third step carries a small light ----------
  mark(dt) { const G = this.G, a = G.a, w = G.weapon; if (!w || G.film || a.dead || !a.root.visible || stepOf(G, `${w.kind}_${w.id}`) < STEPS) return; const p = G.arms?.point?.(.80, w.kind === 'bow' ? 'L' : 'R'); if (!p) return; const k = .75 + .25 * Math.sin(G.time * 2.3); G.fx.halo(p.x, p.y - .05, p.z, .17, ROSE, .55 * k, 31); G.items?.card?.(4, p.x, p.y - .08, p.z, .10 + .05 * k, G.time * .5, 0, 1, [1, .90, .78], .9 * k); if (Math.random() < dt * 3.2) G.fx.one(p.x, p.y, p.z, { shape: EMBER, c: ROSE, s: rr(.02, .035), s1: 0, life: .7, vz: rr(.1, .4), sway: .15 }); }
  // ---------- one step ----------
  tick(dt) {
    const G = this.G, s = this.s, a = G.a, W = G.W; if (this.last !== s) { this.last = s; this.fresh = 1; s.temper ||= {}; s.glim ??= 0; this.wipe(); for (const c of G.chests) if (c.long) { c.open = s.chest?.[c.id] ? 1 : 0; c.lid.rotation.x = c.open ? -1.75 : 0; if (c.fig) { this.drop(c.fig); c.fig = null; } } }
    if ((this.st = (this.st || 0) - dt) < 0) { this.st = .5; this.stand(); this.inside(); } for (const c of G.chests) { if (!c.long) continue; const here = c.zone === W.zone && !s.own.includes(c.loot.weapon); if (here && c.suit && !c.fig) { const f = c.fig = this.figure(c.loot.weapon); this.warm(c.loot.weapon); f.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, -1), V(1, 0, 0))); f.position.set(0, 0, .31); f.scale.setScalar(1.39); f.userData.fit = u => f.scale.setScalar(Math.min(1.39, 1.74 / u.len)); c.suit.box.add(f); } if (c.fig) { if (!here && !this.queue.some(q => q.id === c.loot.weapon)) { this.drop(c.fig); c.fig = null; } else { if (!c.fig.userData.done) this.fill(c.fig); c.fig.visible = c.open > 0; } } }
    for (const r of this.racks) { const near = r.zone === W.zone; r.g.visible = r.on(s); r.box.on = r.g.visible ? 1 : 0; if (near) r.figs.forEach((f, i) => { if (!f.userData.done) this.fill(f); f.visible = !s.own.includes(r.goods[i]); }); } for (const r of this.smithies) if (r.zone === W.zone) this.glow(r, dt); if ((this.mown = (this.mown || 0) - dt) < 0) { this.mown = .2; this.bald(); }
    if (this.drops.length) this.falling(dt); this.waiting(dt); this.finding(dt); if (this.iron && this.calm()) this.forge(this.iron); this.forging(dt); this.mark(dt);
    if ((this.owe += dt) > 1 && this.fresh && G.playing && this.calm()) { this.owe = this.fresh = 0; for (const q of SPOILS) if (!s.own.includes(q.id) && q.owed(s)) { const first = !s.arms.includes(WEAPON[q.id].kind); if (q.glim) s.glim += q.glim; if (G.own(q.id, true)) G.ui.gotWeapon ? G.ui.gotWeapon(q.id, first) : G.ui.toast(WEAPON[q.id].name, WEAPON[q.id].kind); } } // a journey that is already past those fights: no film, she has had them for long
    if (this.owe > 1) { this.owe = 0; if (G.playing && !this.queue.length && !this.now && this.calm()) for (const q of SPOILS) if (!s.own.includes(q.id) && !this.drops.some(d => d.id === q.id) && q.owed(s)) { if (q.glim) { s.glim += q.glim; G.ui.toast(`${q.glim} glimmers`, 'glimmer'); } G.own(q.id); break; } }
  }
  glow(r, dt) { // coals, sparks up the flue, a bellows that breathes
    const G = this.G, x = r.X, y = r.y, z = r.Z, t = G.time, d = hyp(G.a.pos.x - x, G.a.pos.y - y); if (d > 22 || r.fire) return; const br = .5 + .5 * Math.sin(t * 1.5), k = .72 + .22 * br + .06 * Math.sin(t * 9.7); G.lights.push(this.work?.r === r ? { x, y: y + .3, z: z + 1.1, r: shy(G.a, x, y + .3, z + 1.1, 5.2), c: [1, .60, .26], i: 1.15 * k } : { x, y: y - .7, z: z + 1.9, r: 5.2, c: [1, .60, .26], i: 1.15 * k }); G.fx.halo(x, y - .05, z + 1.32, .95, HOT, .42 * k, 11); r.bel.scale.z = 1 - .10 * br; if (Math.random() < dt * 7) G.fx.one(x + rr(-.45, .45), y + rr(-.3, .3), z + 1.3, { shape: EMBER, c: Math.random() < .5 ? HOT : [1, .80, .40], s: rr(.025, .05), s1: 0, life: rr(.7, 1.4), vz: rr(.7, 1.6), sway: .25 }); if (Math.random() < dt * 2.2) G.fx.one(x + rr(-.1, .1), y + .41, z + 3.7, { shape: PUFF, c: [.36, .34, .38], a: .30, add: 0, s: .14, s1: rr(.4, .7), life: rr(1.6, 2.6), vz: rr(.5, .9), vx: rr(-.05, .25) });
  }
  wipe() { if (this.now) { const q = this.now; this.now = null; if (q.g) this.drop(q.g); } if (this.work) { const w = this.work; this.work = null; this.drop(w.g); if (w.r.ham) w.r.ham.visible = true; if (this.ham) this.ham.visible = false; if (this.grip) { this.grip = 0; this.G.a.grips = null; } if (this.G.items) this.G.items.bare = 0; } for (const d of this.drops) this.drop(d.g); this.drops.length = 0; this.queue.length = 0; this.iron = null; this.free = 0; }
  clear() { if (this.now) this.found(true); if (this.work) this.forged(); }
}
let A = null;
export const init = G => { A = G.armory = new Armory(G); }, tick = (G, dt) => { try { A?.tick(dt); } catch (e) { fault('tick', e); try { A.wipe(); } catch { /* nothing left to put away */ } } }, clear = () => { try { A?.clear(); } catch (e) { fault('clear', e); } };

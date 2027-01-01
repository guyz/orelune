// The boats: hull, sails, goods on deck, lanterns, the rocking in the swell, and the people who sit and stand in them.
// All boats of a kind are drawn together. The colour of the owner is a piece of its own that is dyed for each boat.
// Use: const F = await new Fleet(G).ready(); const s = F.put({ id, kind, name, colour, x, y, yaw, v, sail }); then change s.x, s.y, s.yaw, s.v and call F.tick(dt) for each picture
import * as T from '../../../../vendor/three.module.js';
import { seaBed } from '../lands/sea_plan.js';
import { U } from '../../../look.js';
import { LEAN } from '../../../shelf.js';
import { PUFF } from '../../../fx.js';
import { fetch9, has, many, enter, drop } from './kit.js';
import { KINDS, COLOURS } from './plan.js';
import { swellZ, hulls, Wakes, Collars, waterOf, weather, SKY9 } from './water.js';
import { Deck } from './deck.js';
const { sin, cos, min, max, hypot, abs, PI } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), wrap = a => Math.atan2(sin(a), cos(a)), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const M4 = () => new T.Matrix4(), _m = M4(), _n = M4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = V(), _s = V(1, 1, 1), _u = V(), UP = V(0, 0, 1);
const RGB = COLOURS.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
// ---------- pieces that are drawn many times, their number grows by itself ----------
export class Stock {
  constructor(G, group, mat = 'plain') { this.G = G; this.group = group; this.mat = mat; this.L = new Map(); }
  begin() { for (const s of this.L.values()) s.n = 0; }
  put(name, m, tint, a = 1) {
    let s = this.L.get(name); if (!s) { if (!has(name)) return; this.L.set(name, s = { n: 0, cap: 0, m: null }); }
    if (s.n >= s.cap) { const old = s.m, cap = max(4, s.cap * 2), k = many(this.G, name, cap, this.mat); if (!k) return; k.frustumCulled = k.userData.shade.frustumCulled = false; k.instanceMatrix.setUsage(T.DynamicDrawUsage); if (old) { k.instanceMatrix.array.set(old.instanceMatrix.array); k.userData.tint.array.set(old.userData.tint.array); drop(this.G, old); } this.group.add(k); this.group.add(k.userData.shade); enter(this.G, k); s.m = k; s.cap = cap; }
    const i = s.n++, A = s.m.instanceMatrix.array, e = m.elements, o = i * 16; for (let j = 0; j < 16; j++) A[o + j] = e[j]; const t = s.m.userData.tint.array, c = tint || ONE3; t[i * 4] = c[0]; t[i * 4 + 1] = c[1]; t[i * 4 + 2] = c[2]; t[i * 4 + 3] = a;
  }
  end() { for (const s of this.L.values()) { const m = s.m; if (!m) continue; const on = s.n > 0; m.visible = m.userData.shade.visible = on; m.count = m.userData.shade.count = s.n; if (!on) continue; m.instanceMatrix.needsUpdate = true; m.userData.tint.needsUpdate = true; m.boundingSphere ||= new T.Sphere(V(), 1e5); m.userData.shade.boundingSphere ||= m.boundingSphere; } }
  free() { for (const s of this.L.values()) if (s.m) drop(this.G, s.m); this.L.clear(); }
}
const ONE3 = [1, 1, 1];
// ---------- names on the boards at the bow and at the stern ----------
const R9 = LEAN ? .5 : 1; // on a phone the writing needs a quarter of the memory
class Names {
  constructor(G, group) {
    this.G = G; this.n = 16; const c = this.c = document.createElement('canvas'); c.width = 512 * R9; c.height = 1024 * R9; this.x = c.getContext('2d'); this.x.scale(R9, R9); this.t = new T.CanvasTexture(c); this.t.anisotropy = 4; this.t.colorSpace = T.NoColorSpace; this.rows = Array(this.n).fill(null); const g = new T.PlaneGeometry(1, 1, 8, 1), P9 = g.attributes.position; for (let i = 0; i < P9.count; i++) P9.setZ(i, 1 - 4 * P9.getX(i) ** 2); /* bent like the planks it lies on, see BEND */ this.uv = new T.InstancedBufferAttribute(new Float32Array(this.n * 3), 1); g.setAttribute('iRow', this.uv);
    this.m = new T.InstancedMesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8, uniforms: { tN: { value: this.t }, uLit: U.uLit, uShd: U.uShd, uDim: U.uDim }, vertexShader: 'attribute float iRow; varying vec2 q; void main(){ q=vec2(uv.x,1.-(iRow+1.-uv.y)/16.); gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; uniform sampler2D tN; uniform vec3 uLit,uShd; uniform float uDim; varying vec2 q; void main(){ float a=texture2D(tN,q).a; if(a<.05) discard; oC=vec4(vec3(.90,.84,.70)*mix(uShd*.8,uLit,.65)*uDim,a); oI=vec4(0.); }' }), this.n * 3); this.m.frustumCulled = false; this.m.count = 0; this.m.renderOrder = 4; group.add(this.m);
  }
  row(name, now) { let i = this.rows.findIndex(r => r?.name === name); if (i < 0) { i = this.rows.findIndex(r => !r); if (i < 0) i = this.rows.reduce((b, r, k) => r.t < this.rows[b].t ? k : b, 0); this.rows[i] = { name }; const x = this.x, y = i * 64; x.clearRect(0, y, 512, 64); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 58; do { x.font = `600 ${s}px Alegreya, Georgia, serif`; } while (x.measureText(name).width > 496 && (s -= 3) > 16); x.fillText(name, 256, y + 34); this.t.needsUpdate = true; } this.rows[i].t = now; return i; }
}
// the boards at the bow, measured on the models: the lower end toward the stern, the lower end at the bow, the upper end toward the stern (x for the left side)
const BOARD = { skiff: [[.869, -.955, .383], [.627, -1.973, .503], [.879, -.956, .518]], cutter: [[1.282, -1.826, .747], [.821, -3.459, .973], [1.298, -1.829, .964]], barge: [[1.349, -2.914, .667], [.731, -4.808, .910], [1.365, -2.927, .907]], ferry: [[1.423, -2.185, .773], [.838, -4.053, 1.018], [1.439, -2.191, 1.004]], tideboat: [[1.419, -1.310, .642], [1.078, -2.794, .789], [1.436, -1.313, .860]] };
// how far the planks stand out there: at both ends of the name, and how much more in its middle
const BEND = { skiff: [.006, .026], cutter: [-.012, .038], barge: [.040, .043], ferry: [-.006, .046], tideboat: [.032, .036] };
export const PLATE = Object.fromEntries(Object.entries(BOARD).map(([k, [a, b, c]]) => [k, [1, -1].map(e => { const A = V(a[0] * e, a[1], a[2]), B = V(b[0] * e, b[1], b[2]), up = V(c[0] * e, c[1], c[2]).sub(A), right = e > 0 ? A.clone().sub(B) : B.clone().sub(A), n = V().crossVectors(right, up).normalize(), mid = A.clone().add(B).multiplyScalar(.5).addScaledVector(up, .5).addScaledVector(n, BEND[k][0] + .014); return new T.Matrix4().makeBasis(right.multiplyScalar(.94), up.multiplyScalar(.90), n.multiplyScalar(BEND[k][1])).setPosition(mid); })]));
// and on the board at the stern: how far back, the middle height, width and height of the writing
for (const [k, [y, z, w, h]] of Object.entries({ skiff: [2.853, .50, .82, .24], cutter: [4.483, .98, 1.40, .42], barge: [5.603, .85, 1.90, .36], ferry: [4.992, .97, 1.62, .42], tideboat: [4.279, .88, 1.66, .34] })) PLATE[k].push(new T.Matrix4().makeBasis(V(-w, 0, 0), V(0, 0, h), V(0, .0005, 0)).setPosition(0, y, z));
// ---------- one boat ----------
export class Ship {
  constructor(o) { Object.assign(this, { id: '', kind: 'skiff', name: '', colour: 0, x: 0, y: 0, yaw: 0, v: 0, sail: 0, cargo: [], crew: [], hull: 100, eye: 0 }, o); this.K = KINDS[this.kind] || KINDS.skiff; this.set = this.sail; this.side = 1; this.swing = this.jib = 0; this.belly = 0; this.heel = this.heelV = 0; this.pitch = 0; this.z = 0; this.rud = 0; this.yawV = 0; this.yaw0 = this.yaw; this.ox = this.oy = this.ovx = this.ovy = 0; this.t0 = Math.random() * 60; this.M = M4(); this.fade = 1; this.jolt = 0; }
  get len() { return this.K.len; } get beam() { return this.K.beam; }
  // a point of the boat in the world, with its rocking
  at(x, y, z, out = V()) { return out.set(x, y, z).applyMatrix4(this.M); }
  // everything that follows from where it is, how fast it goes and how the wind blows
  move(dt, G) {
    const K = this.K, t = G.time + this.t0 * 0, S = SKY9, now = this.yaw; if (dt > 0) { this.yawV = damp(this.yawV, clamp(wrap(now - this.yaw0) / dt, -3, 3), 8, dt); this.yaw0 = now; }
    if (this.aim) { const a = this.aim; a.x += sin(a.yaw) * a.v * dt; a.y -= cos(a.yaw) * a.v * dt; const X9 = a.x + (this.px || 0), Y9 = a.y + (this.py || 0), far = hypot(X9 - this.x, Y9 - this.y); if (far > 24) { this.x = X9; this.y = Y9; this.yaw = this.yaw0 = a.yaw; this.trail && (this.trail.length = 0); } else { const k = 1 - Math.exp(-dt * 3.2); this.x += (X9 - this.x) * k; this.y += (Y9 - this.y) * k; this.yaw += wrap(a.yaw - this.yaw) * (1 - Math.exp(-dt * 2.6)); this.v = damp(this.v, a.v, 2, dt); } }
    // a push of the water: it gives way and comes back
    this.ovx += (-this.ox * 5 - this.ovx * 2.2) * dt; this.ovy += (-this.oy * 5 - this.ovy * 2.2) * dt; this.ox += this.ovx * dt; this.oy += this.ovy * dt;
    const X = this.x + this.ox, Y = this.y + this.oy, fx = sin(this.yaw), fy = -cos(this.yaw), h = K.len * .36, b = K.beam * .40, wet = this.wet, zf = swellZ(X + fx * h, Y + fy * h, t, wet), za = swellZ(X - fx * h, Y - fy * h, t, wet), zl = swellZ(X - fy * b, Y + fx * b, t, wet), zr = swellZ(X + fy * b, Y - fx * b, t, wet), calm = clamp(8 / K.len, .7, 1.3);
    const wr = wrap((this.windYaw ?? S.yaw) - this.yaw), side = sin(wr), full = clamp(S.k * (1 + S.storm * .4)); if (abs(side) > .12) this.side = Math.sign(side); // where the wind blows to, seen from the boat: 0 from astern, +: over the side of +x
    this.set += clamp(this.sail - this.set, -dt / 2.2, dt / 2.6); const open = lerp(.24, 1.32, ((1 + cos(wr)) / 2) ** .8), luff = clamp((-.80 - cos(wr)) / .14); this.swing = damp(this.swing, this.set > .1 ? -this.side * open : this.state === 'quay' && this.tie?.edge ? (this.tie.edge[2] * cos(now) + this.tie.edge[3] * sin(now) > 0 ? .16 : -.16) : -this.side * .16, 2.2, dt); this.jib = damp(this.jib, this.side, 3, dt); const flap = (luff * .5 + .05) * sin(G.time * 9 + this.t0) * (.4 + full); this.belly = damp(this.belly, this.side * (.26 + .74 * full * (1 - luff)), 3.2, dt); this.bell = this.belly + flap * this.set;
    // it leans with the wind, leans out in a turn, and swings back slowly
    const want = clamp(side * K.heel * this.set * (.35 + .9 * full) - this.yawV * this.v * .022, -.42, .42) * (this.anchor ? .4 : 1); this.heelV += ((want - this.heel) * 7.5 - this.heelV * 3.0 + this.jolt * 6) * dt; this.heel += this.heelV * dt; this.jolt = damp(this.jolt, 0, 5, dt); const still = .012 * (1 + S.storm * 2) * calm * sin(G.time * 1.3 + this.t0) + .006 * sin(G.time * 2.1 + this.t0 * 3);
    const roll = this.heel + clamp((zl - zr) / (2 * b), -.3, .3) * .8 + still, pitch = clamp((zf - za) / (2 * h), -.25, .25) * .9 - .012 * clamp(this.v / 6) - (this.dip || 0); this.roll = damp(this.roll ?? roll, roll, 9, dt); this.pitch = damp(this.pitch, pitch, 8, dt); this.dip = damp(this.dip || 0, 0, 1.4, dt); const z = (zf + za + zl + zr) / 4 + abs(sin(this.roll)) * K.beam * .30; this.z = damp(this.z || z, z, 12, dt) - (this.sink || 0);
    // model: bow at -y, x to its left. Rolling turns about y, pitching about x (bow up when it is negative)
    this.M.makeRotationZ(this.yaw); _m.makeRotationFromEuler(_e.set(-this.pitch, this.roll, 0, 'XYZ')); this.M.multiply(_m).setPosition(X, Y, this.z);
  }
}
// ---------- all of them ----------
export class Fleet {
  constructor(G) { this.G = G; this.L = new Map(); this.group = new T.Group(); this.group.name = 'boats'; this.zone = ''; this.seen = []; this.drift = new Map(); }
  async ready() { await Promise.all(['boat_a', 'boat_b', 'boat_c'].map(fetch9)); if (this.dead) return this; const G = this.G; this.S = new Stock(G, this.group); this.up = new Stock(G, this.group, 'over'); this.wakes = new Wakes(G); this.group.add(this.wakes.m); this.collars = new Collars(G); this.group.add(this.collars.m); this.names = new Names(G, this.group); this.deck = new Deck(this); this.ok = 1; return this; }
  // the boats are drawn in the land where the user is
  home() { const G = this.G, W = G.W, p = W.place?.group || W[W.zone]; if (p && this.group.parent !== p) p.add(this.group); this.zone = W.zone; }
  put(o) { let s = this.L.get(o.id); if (s) { Object.assign(s, o); return s; } s = new Ship(o); this.L.set(s.id, s); return s; }
  get(id) { return this.L.get(id); }
  take(id) { const s = this.L.get(id); if (!s) return; this.L.delete(id); this.deck?.leave(s); }
  wind(yaw, k, storm = 0, at = 1) { weather(0, yaw, k, storm, at); }
  free() { this.dead = 1; this.deck?.free(); this.S?.free(); this.up?.free(); this.group.removeFromParent(); this.wakes?.g.dispose(); this.wakes?.m.material.dispose(); this.collars?.g.dispose(); this.collars?.m.material.dispose(); this.L.clear(); }
  // The server moves every boat along its own line and knows nothing of the others. Here they give way to each other: px, py is how far one lies beside its line, never on a rock, and it goes back when there is room
  apart(dt) {
    const L = this.A9 ||= []; L.length = 0; for (const s of this.L.values()) if (s.aim && !s.play && s.state !== 'quay' || s.me && this.zone === 'sea') { s.px ||= 0; s.py ||= 0; s.free9 = 1; L.push(s); } const q = 1 - Math.exp(-5.5 * dt); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], pos = s => s.aim && !s.me ? [s.aim.x + s.px, s.aim.y + s.py] : [s.x, s.y], [ax, ay] = pos(a), [bx, by] = pos(b); if (abs(ax - bx) > 14 || abs(ay - by) > 14) continue; const fa = [sin(a.yaw), -cos(a.yaw)], fb = [sin(b.yaw), -cos(b.yaw)], ha = a.K.len * .42, hb = b.K.len * .42; let m = 99, nx = 0, ny = 0;
      for (let k = -1; k <= 1; k += .5) { let x = ax + fa[0] * ha * k, y = ay + fa[1] * ha * k, e = clamp((x - bx) * fb[0] + (y - by) * fb[1], -hb, hb), dx = x - bx - fb[0] * e, dy = y - by - fb[1] * e, l = hypot(dx, dy); if (l < m) { m = l; nx = dx; ny = dy; } x = bx + fb[0] * hb * k; y = by + fb[1] * hb * k; e = clamp((x - ax) * fa[0] + (y - ay) * fa[1], -ha, ha); dx = ax + fa[0] * e - x; dy = ay + fa[1] * e - y; l = hypot(dx, dy); if (l < m) { m = l; nx = dx; ny = dy; } }
      const need = (a.K.beam + b.K.beam) / 2 + 1.5, n = need - m; if (n > -1.2) a.free9 = b.free9 = 0; if (n <= 0) continue; let l = hypot(nx, ny); if (l < .5) { const e = (ax - bx) * -fb[1] + (ay - by) * fb[0] + (a.id < b.id ? .01 : -.01) > 0 ? 1 : -1; nx = -fb[1] * e; ny = fb[0] * e; l = 1; } nx /= l; ny /= l;
      const fixed = s => s.me || !s.aim, w = fixed(a) ? 0 : fixed(b) ? 1 : .5, go = (s, k) => { if (!k) return; const x = clamp(s.px + nx * n * q * k, -9, 9), y = clamp(s.py + ny * n * q * k, -9, 9); if (seaBed(s.aim.x + x + nx * k * 2, s.aim.y + y + ny * k * 2) > -s.K.draft - .5) return; s.px = x; s.py = y; }; go(a, w); go(b, -(1 - w)); }
    const back = Math.exp(-.3 * dt); for (const s of L) if (s.free9) { s.px *= back; s.py *= back; }
  }
  // where somebody stands or sits now
  seat(s, i) { const q = this.deck.place(s, i); return { x: q.x, y: q.y, z: q.z, yaw: q.yaw, do: q.do }; }
  tick(dt) {
    if (!this.ok) return; const G = this.G, f = G.focus, w = (G.wide || 22) / 2, h = w / (G.asp || 1.78) / .809, S = this.S, O = this.up; this.home(); if (dt > 0 && !this.told) weather(dt, SKY9.yaw, SKY9.k, SKY9.storm); this.told = 0; const near = []; if (this.zone === 'sea') { if (this.sea0 !== 1) { this.sea0 = 1; for (let i = 0; i < 40; i++) this.apart(.06); for (const s of this.L.values()) if (s.aim && !s.me && s.px !== undefined) { s.x = s.aim.x + s.px; s.y = s.aim.y + s.py; } } else this.apart(dt); } else this.sea0 = 0; S.begin(); O.begin(); this.nn = 0; const night = 1 - clamp((G.mood?.lit?.[1] ?? 1) * 1.15 - .15), lamp = [];
    for (const s of this.L.values()) {
      const dx = abs(s.x - f.x) - w, dy = s.y - f.y; s.out = max(dx, dy > 0 ? dy - h : -dy - h - s.K.tall * .75, 0); if (s.away || s.out > 14) { if (s.aim || s.v) { s.move(dt, G); } s.trail && (s.trail.length = 0); s.shown = 0; if (s.crew.length) this.deck.crew(s, dt, 0); continue; }
      if (s.fresh) s.fresh = 0; else s.move(dt, G); near.push(s); s.shown = s.out < 7 ? 1 : 0; s.d = hypot(dx + w, dy); if (s.crew.length) this.deck.crew(s, dt, s.shown); if (s.shown) this.draw(s, S, s.me ? O : S, dt); if (night > .3 && s.shown && s.state !== 'slip') for (const l of s.K.lamps) lamp.push([s.d, s, l]);
    }
    near.sort((a, b) => a.d - b.d); this.near = near; hulls(near.filter(s => s.out < 8 && !s.sink).map(s => [s.x + s.ox, s.y + s.oy, s.yaw, s.len * .97, s.beam * .84, clamp(abs(s.v) / 6)])); const Q = near.filter(s => s.state !== 'slip' && !s.sink); this.wakes.tick(Q, G.W.place?.ox || 0); this.collars.tick(waterOf(this.zone) ? [] : Q); this.seen.length = 0; for (const s of near) this.seen.push(s);
    lamp.sort((a, b) => a[0] - b[0]); for (const [, s, l] of lamp.slice(0, 5)) { const p = s.at(...l, _p); G.lights.push({ x: p.x, y: p.y - .3, z: p.z - .2, r: 4.6, c: [1, .66, .32], i: .85 * night }); }
    for (const d of this.drift.values()) { const x = d.x, y = d.y; if (abs(x - f.x) > w + 2 || abs(y - f.y) > h + 3) continue; const z = swellZ(x, y); _q.setFromEuler(_e.set(.10 * sin(G.time * 1.1 + d.t), .12 * sin(G.time * .9 + d.t * 2), d.t + G.time * .08)); S.put('c_' + d.what, _m.compose(_p.set(x, y, z - .16), _q, _s.setScalar(1.05))); S.put('c_corks', _m.compose(_p.set(x, y, z + .02), _q, _s.setScalar(1.25))); } _s.setScalar(1);
    this.quay?.(S, dt); this.extra?.(S, dt); // ropes and boards of the harbour, and whatever others want to draw with these pieces
    this.names.m.count = this.nn; if (this.nn) { this.names.m.instanceMatrix.needsUpdate = true; this.names.uv.needsUpdate = true; } S.end(); O.end();
  }
  // R: the stock for what may hang over the user, with a hole round them
  draw(s, S, R, dt) {
    const K = s.K, c = RGB[s.colour] || RGB[0], M = s.M; S.put('b_' + s.kind, M); S.put(`b_${s.kind}_o`, M, c); _n.makeRotationZ(-(s.rud || 0) * .42).setPosition(0, K.len / 2 + .10, 0); S.put('t_' + s.kind, _m.copy(M).multiply(_n)); if (K.helm[3] === 'wheel') { _n.makeRotationY((s.rud || 0) * 1.6).setPosition(...K.helm.slice(0, 3)); S.put('w_wheel', _m.copy(M).multiply(_n)); }
    const set = s.set, B = max(.12, abs(s.bell)) * (s.bell < 0 ? -1 : 1);
    for (const [on, off, my, jib] of K.sails) { const up = clamp((set - .06) / .94), foot = K.boom[0]; _n.makeTranslation(0, my, 0).multiply(_m.makeRotationZ(jib ? up > 0 ? -s.jib * .10 : 0 : s.swing)); const L = _m.copy(M).multiply(_n);
      if (up > 0) { const e = .16 + .84 * up; _n.makeScale(jib ? B * .9 : B, 1, e); _n.elements[14] = foot * (1 - e); L.multiply(_n); R.put(on, L); R.put(on + '_o', L, c); } else if (off) { R.put(off, L); R.put(off + '_o', L, c); } }
    // goods: a pile for every six loads, as many as there is room for
    let n = 0; for (const [what, k] of s.cargo) for (let i = 0; i < k && n < K.stow.length; i += 6) { const [x, y, z, r] = K.stow[n++]; _n.makeRotationZ(r).setPosition(x, y, z); S.put('c_' + (has('c_' + what) ? what : 'box'), _m.copy(M).multiply(_n)); }
    if (s.eye) for (const e of [-1, 1]) { _n.makeScale(1, 1, 1).setPosition(e * K.beam * .20, -K.len * .44, K.floor + .5); S.put('c_amber', _m.copy(M).multiply(_n.scale(_u.setScalar(.22)))); }
    // the sheet: from the end of the boom to the hand that holds it, or to the stern
    if (set > .2) { const a = s.swing, l = K.boom[1], my = K.sails[0][2], from = s.at(-sin(a) * l * .94, my + cos(a) * l * .94, K.boom[0] + .05, _u.clone()), to = s.hand || s.at(0, K.len * .44, K.floor + .5, V()); this.rope(from, to, .10); } s.hand = null;
    if (s.name && s.out < 1 && this.nn < 46) { const i = this.names.row(s.name, this.G.time); for (const g of PLATE[s.kind]) { this.names.m.setMatrixAt(this.nn, _m.copy(M).multiply(g)); this.names.uv.array[this.nn++] = i; } }
  }
  // a rope between two points that hangs a little
  rope(a, b, sag = .1, n = 5) { let p = a; const l = a.distanceTo(b); for (let i = 1; i <= n; i++) { const u = i / n, q = V().lerpVectors(a, b, u); q.z -= sin(PI * u) * sag * l * .3; const d = _p.copy(q).sub(p), k = d.length() || .01; _q.setFromUnitVectors(UP, d.divideScalar(k)); this.S.put('h_line', _m.compose(p, _q, _s.set(1, 1, k))); p = q; } _s.set(1, 1, 1); }
  // ---------- small pictures ----------
  splash(x, y, z, n = 14, k = 1) { this.G.fx.burst({ x, y, z }, n, { shape: PUFF, c: [.80, .90, .92], a: .85, add: 0, v: 2.6 * k, up: 2.8 * k, g: 8, s: .07, s1: .03, life: .7 }); this.G.fx.burst({ x, y, z }, n >> 1, { shape: PUFF, c: [.86, .92, .92], a: .5, add: 0, v: 1.6 * k, up: 1.0 * k, g: 2, s: .16 * k, s1: .40 * k, life: .6 }); }
}

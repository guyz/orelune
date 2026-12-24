import * as T from '../vendor/three.module.js';
import { Actor, CARRY, move, clamp, lerp, damp, ss, wrap } from './rig.js';
import { EMBER, PETAL, PUFF, RING, SOFT, STREAK } from './fx.js';
import { pack } from './load.js';
import { PEOPLE } from './story.js';
import { FOES } from './foes.js';
import { portraits } from './pictures.js';
import { Pet, guests, peek } from './life.js';
import { drawn } from './look.js';
import { fault, safe } from './safe.js';
// What a side story needs to put things and people into the world. Everything made here belongs to one visit of one story and goes away with it.
export const PI = Math.PI, hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), pick = L => L[Math.random() * L.length | 0], yawTo = (dx, dy) => Math.atan2(dx, -dy), say = (G, n, k = 1) => G.snd.play(n, k);
export { clamp, lerp, damp, ss, wrap, move, EMBER, PETAL, PUFF, SOFT, STREAK, RING, T };
// kinds of marks on the ground, as life.js draws them
export const MARK = { BOOT: 0, PAW: 1, RIPPLE: 2, FISH: 3, BLOB: 4, WET: 5, TICK: 6, HOLE: 7, POOL: 8, GLOW: 9, CLAW: 10 };
export const print = (k, x, y, z, yaw, sx, sy, c, a, seed) => peek()?.marks?.now(k, x, y, z, yaw, sx, sy, c, a, seed);
// our own small models (art/tales.py); until they have arrived, or without them, a piece is simply not drawn
export const TALES = {}; let asked = null; export const loadTales = G => asked ||= pack('tales').then(p => { for (const k in p) { TALES[k] = p[k]; G.W.kit['t_' + k] = p[k]; } }).catch(e => console.info('no small things for the stories', e.message));
const POOL = {}, WALLS = new Map(), O = new T.Object3D();
// a single thing whose light and colour can be changed. They are used again and again and never thrown away
const single = (G, n) => { const g0 = G.W.kit[n]?.geo; if (!g0) return null; const q = (POOL[n] ||= []).pop(); if (q) return q; const g = new T.BufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere; g.boundingBox = g0.boundingBox; const t = new T.InstancedBufferAttribute(new Float32Array([1, 1, 1, 0]), 4); g.setAttribute('iTint', t); const m = new T.InstancedMesh(g, G.W.mats.plain, 1); m.setMatrixAt(0, new T.Matrix4()); m.layers.enable(1); m.frustumCulled = false; m.userData = { n, t }; return m; };
// ---------- tones: the note of a bell, a whistle ----------
export function tone(G, f, o = {}) { // o: k loudness, at seconds from now, dur, kind: bell, glass, whistle or voice
  const S = G.snd; if (!S.on || !S.c || !S.s) return; try {
    const C = S.c, t = C.currentTime + (o.at || 0), k = (o.k ?? 1) * .16, P = { bell: [[.5, .5, 3.2], [1, 1, 2.6], [1.19, .55, 1.9], [1.5, .35, 1.4], [2, .5, 1.1], [2.74, .28, .7], [4.1, .14, .35]], glass: [[1, 1, 1.5], [2.76, .24, .6], [5.4, .10, .25]], whistle: [[1, 1, 1], [2, .05, 1]], voice: [[1, 1, 1], [2, .42, 1], [3, .20, 1], [4, .08, 1]] }[o.kind || 'bell'], held = o.kind === 'whistle' || o.kind === 'voice';
    for (const [m, v, d] of P) { const s = C.createOscillator(), g = C.createGain(), D = held ? o.dur || .5 : d * (o.dur || 1); s.type = 'sine'; s.frequency.setValueAtTime(f * m, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to * m, t + D * (o.bend || .8)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k * v, t + (held ? .05 : .006)); if (held) { g.gain.setValueAtTime(k * v, t + D * .7); g.gain.linearRampToValueAtTime(0, t + D); } else g.gain.exponentialRampToValueAtTime(.0004, t + D); s.connect(g); g.connect(S.s); s.start(t); s.stop(t + D + .05); s.onended = () => g.disconnect(); }
  } catch (e) { fault('tone', e); }
}
const scaleOf = m => Object.values(PEOPLE).find(p => p.model === m)?.scale || FOES[m]?.scale || 1.5, leanOf = m => FOES[m]?.lean || .62;
export class Kit {
  constructor(G) { this.G = G; this.root = new T.Group(); G.S.add(this.root); this.folk = []; this.pool = []; this.walls = []; this.fires = []; this.lamps = []; this.later = []; this.ends = []; this.t = 0; this.far = 0; }
  z(x, y, ref) { return this.G.W.z(x, y, ref); }
  // a thing that stands somewhere. o: z, yaw, s size, lit 0 to 1, tint [r, g, b], tilt, r solid within this distance
  put(n, x, y, o = {}) {
    const G = this.G, m = single(G, n), g = new T.Group(); if (m) { g.add(m); this.pool.push(m); const c = o.tint || [1, 1, 1]; m.userData.t.array.set([c[0], c[1], c[2], o.lit ?? 0]); m.userData.t.needsUpdate = true; } g.thing = m; g.lit = v => { if (!m || m.userData.t.array[3] === v) return; m.userData.t.array[3] = v; m.userData.t.needsUpdate = true; };
    g.position.set(x, y, o.z ?? this.z(x, y, o.ref)); g.rotation.set(o.tilt || 0, o.roll || 0, o.yaw || 0); g.scale.setScalar(o.s || 1); (o.on || this.root).add(g); if (o.r) this.block(x, y, o.r); return g;
  }
  block(x, y, r) { const k = [this.G.W.zone, x.toFixed(2), y.toFixed(2), r].join(), w = WALLS.get(k) || this.G.W.block(x, y, r); WALLS.set(k, w); w.on = 1; this.walls.push(w); return w; }
  fire(x, y, z, k = 1, cold = 0, dim = 1) { const f = { x, y, z, k, cold, dim, on: 1 }; this.fires.push(f); return f; }
  lamp(x, y, z, r = 5, i = .9, c = [1, .68, .34]) { const l = { x, y, z, r, i, c, on: 1 }; this.lamps.push(l); return l; }
  after(t, f) { this.later.push({ t, f }); }
  end(f) { this.ends.push(f); }
  // somebody. o: scale, yaw, z, name, who (key of the name and face), carry, tint, talk(p), r, sp
  who(model, x, y, o = {}) {
    const G = this.G, m = G.models[model]; if (!m) throw new Error('no model ' + model); const a = new Actor(m, o.scale || scaleOf(model), o.lean ?? leanOf(model)); if (o.carry) a.carry = CARRY[o.carry]; if (o.sheath && a.ix.wp !== undefined) a.bones[a.ix.wp].scale.setScalar(.001); if (o.size) { a.root.scale.multiplyScalar(o.size); a.scale *= o.size; }
    Object.assign(a, { kb: new T.Vector3(), want: new T.Vector3(), r: o.r ?? .4, sp: o.sp || 1.6, home: { yaw: o.yaw || 0 }, who: o.who, name: o.name, talk1: o.talk, heed: o.heed ?? 1, alpha: o.alpha ?? 1, path: null, ghost: o.ghost, reach: o.reach || 2.6 }); a.pos.set(x, y, o.z ?? this.z(x, y, o.ref)); a.yaw = o.yaw || 0;
    if (!o.bare) a.shade = G.fx.decal('shade', x, y, .62 * (o.shade || 1), { c: [.06, .03, .12, .28], fade: .01, z: a.pos.z + .13 }); this.root.add(a.root); this.folk.push(a); return a;
  }
  // an animal: dog, sheep, cat or dfox
  pet(k, x, y, o) { const p = new Pet(k, x, y, o); guests.add(p); (this.pets ||= []).push(p); return p; }
  // one of our small models in somebody's hand. o: at, ax in figure space, r thickness, s size, side R or L
  hold(a, n, o = {}) {
    const p = TALES[n]; if (!p) return null; const g = new T.BufferGeometry(); for (const k in p.geo.attributes) g.setAttribute(k, p.geo.attributes[k]); g.setIndex(p.geo.index); const mat = drawn({ fig: 1, lean: a.lean }); for (const k of ['uFeet', 'uFlash', 'uFade', 'uLean']) mat.uniforms[k] = a.mat.uniforms[k]; const m = new T.Mesh(g, mat), S = o.side || 'L'; m.frustumCulled = false; m.layers.enable(1); a.root.add(m); const h = { m, a, S, at: o.at || [.30, -.28, 1.0], ax: o.ax || [.05, -.25, 1], r: o.r || .02, s: o.s || 1, on: 1 }; (this.held ||= []).push(h); return h;
  }
  grip(h) { const a = h.a, n = new T.Vector3(...h.ax).normalize(); if (h.on) { a.grips = { ...(a.grips || {}), [h.S]: { at: h.at, ax: [n.x, n.y, n.z], r: h.r } }; h.m.visible = true; h.m.position.set(...h.at); h.m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); h.m.scale.setScalar(h.s); } else if (h.m.visible) { h.m.visible = false; a.grips = null; } }
  drop(a) { const i = this.folk.indexOf(a); if (i < 0) return; this.folk.splice(i, 1); this.root.remove(a.root); a.mat.dispose(); a.mesh.skeleton.dispose(); if (a.shade) this.G.fx.drop(a.shade); a.gone = 1; }
  // sends somebody along some points: [[x, y, z], ...]
  walk(a, pts, sp, then) { a.path = pts.map(p => [...p]); a.sp = sp || a.sp; a.then = then; }
  // through a place with walls, by the way the game itself would show
  lead(a, x, y, z, sp, then) { a.goal = { x, y, z: z ?? this.z(x, y) }; a.sp = sp || a.sp; a.then = then; a.path = null; }
  stand(a, yaw) { a.path = a.goal = null; if (yaw !== undefined) a.home.yaw = yaw; }
  face(who, model, scale, o) { const G = this.G, P = G.ui.pics; if (!P?.big || P[who] || !G.models[model]) return; safe('faces', { f() { const L = portraits(G, { [model]: { scale: scale || scaleOf(model), ...o } }); P[who] = L[model]; P.big[who] = L.big[model]; } }, 'f'); }
  step(a, dt) {
    const G = this.G, p = a.pos, me = G.a.pos, d = hyp(me.x - p.x, me.y - p.y), near = Math.abs(p.x - G.focus.x) < 19 && Math.abs(p.y - G.focus.y) < 15, busy = G.ui.talking === a; let yaw = a.home.yaw, q = null; if (a.path?.length) q = { x: a.path[0][0], y: a.path[0][1], z: a.path[0][2] }; else if (a.goal) { q = a.goal; const f = G.W.place?.f; if (f && hyp(q.x - p.x, q.y - p.y) > 1.2) { a.wayT = (a.wayT || 0) - dt; if (a.wayT <= 0 || !a.wayN) { a.wayT = .3; a.wayN = f.way(p, a.goal, G.site.links?.(G.W.place) || []).next || a.goal; } q = a.wayN; } }
    if (q && !busy) { const dx = q.x - p.x, dy = q.y - p.y, l = hyp(dx, dy); if (l < (a.path?.length > 1 ? .5 : .16)) { if (a.path) a.path.shift(); if (!a.path?.length && (!a.goal || hyp(a.goal.x - p.x, a.goal.y - p.y) < .3)) { a.path = a.goal = null; const f = a.then; a.then = null; f?.(a); } a.want.multiplyScalar(.5); } else { const v = Math.min(a.sp, l * 5 + .4); a.want.x = damp(a.want.x, dx / l * v, 9, dt); a.want.y = damp(a.want.y, dy / l * v, 9, dt); yaw = yawTo(dx, dy); if (l < .5) yaw = a.yaw; else a.home.yaw = yaw; } } else a.want.multiplyScalar(Math.exp(-10 * dt));
    if (busy || a.heed > 1 && d < 7) yaw = yawTo(me.x - p.x, me.y - p.y); if (!a.act?.hold || a.act.turns) G.turn(a, yaw, busy ? 6 : a.quick || 7, dt); const rel = wrap(yawTo(me.x - p.x, me.y - p.y) - a.yaw); if (!a.eyes) { a.look.set(rel, 0, 0); a.lookW = damp(a.lookW, a.heed && d < 5.5 && Math.abs(rel) < 1.7 ? 1 : 0, 4, dt); }
    if (!a.ghost && !a.held && d < a.r + .5 && d > .01) { me.x += (me.x - p.x) / d * (a.r + .5 - d) * .5; me.y += (me.y - p.y) / d * (a.r + .5 - d) * .5; } if (!a.held) G.shift(a, dt); const f = a.mat.uniforms.uFade; if (f && Math.abs(f.value - a.alpha) > .002) f.value = damp(f.value, a.alpha, a.fadeK || 4, dt); a.fade = f ? f.value : 1; a.root.visible = near && a.fade > .02; if (near) a.update(dt, .6); else a.root.position.set(p.x, p.y, p.z); if (a.pale) { a.paleK = Math.min(1, (a.paleK || 0) + dt * .8); a.mat.uniforms.uFlash.value.set(...a.pale, ss(0, 1, a.paleK) * .94); if (a.paleK >= 1) { a.alpha = 0; a.fadeK = 6; } } if (a.shade) { a.shade.m.position.set(p.x, p.y, p.z + .13); a.shade.m.visible = a.root.visible && this.root.visible; a.shade.u.uC.value.w = a.shade.a = .26 * a.fade; }
  }
  uses(add) { for (const a of this.folk) if (a.talk1 && a.fade > .3 && !a.path && !a.goal) add(a.pos.x, a.pos.y, a.reach, a.label || `Talk to ${a.name.replace(/^The /, 'the ')}`, () => a.talk1(a), { look: a.pos ? a : null, z: a.pos.z }); }
  tick(dt) {
    const G = this.G, F = G.focus; this.t += dt; if (this.quiet && this.t > (this.qt || 0)) { this.qt = this.t + .6; const [x, y, r] = this.quiet(); for (const f of [...G.foes]) if (!f.dead && !f.hunt && f !== G.bossFoe && !this.raid?.includes?.(f) && hyp(f.a.pos.x - x, f.a.pos.y - y) < r) G.remove(f); } if (this.held) for (const h of this.held) this.grip(h); for (const a of [...this.folk]) this.step(a, dt); for (const q of [...this.later]) if ((q.t -= dt) <= 0) { this.later.splice(this.later.indexOf(q), 1); q.f(); if (this.dead) return; }
    for (const f of this.fires) if (f.on && Math.abs(f.x - F.x) < 20 && Math.abs(f.y - F.y) < 16) { const n = G.lights.length; G.climb.fire(f.x, f.y, f.z, f.k * (f.on === 1 ? 1 : f.on), dt, f.cold); if (f.dim !== 1) for (let i = n; i < G.lights.length; i++) G.lights[i].i *= f.dim; } for (const l of this.lamps) if (l.on && Math.abs(l.x - F.x) < 20 && Math.abs(l.y - F.y) < 16) G.lights.push({ x: l.x, y: l.y, z: l.z, r: l.r, c: l.c, i: l.i * l.on * (1 + .06 * Math.sin(this.t * 7 + l.x)) });
  }
  clear() { this.dead = 1; for (const f of this.ends) safe('story ends', { f }, 'f'); for (const h of this.held || []) { h.m.parent?.remove(h.m); h.m.material.dispose(); h.a.grips = null; } for (const p of this.pets || []) guests.delete(p); for (const a of [...this.folk]) this.drop(a); for (const w of this.walls) w.on = 0; for (const m of this.pool) { m.parent?.remove(m); m.userData.t.array.set([1, 1, 1, 0]); (POOL[m.userData.n] ||= []).push(m); } this.G.S.remove(this.root); this.later.length = this.fires.length = this.lamps.length = this.pool.length = this.walls.length = 0; }
}
// where somebody's head is, for words above it
export const headOf = a => a.shown('head', new T.Vector3(0, 0, .3));
export const puff = (G, p, n = 8, c = [.86, .82, .74], o = {}) => G.fx.burst({ x: p.x, y: p.y, z: (p.z || 0) + (o.z ?? .2) }, n, { shape: PUFF, c, a: .6, add: 0, v: 1.6, up: 1.2, g: 1.4, s: .1, s1: .24, life: .5, ...o });
export const sparks = (G, p, n = 16, c = [1, .8, .4], o = {}) => G.fx.burst({ x: p.x, y: p.y, z: (p.z || 0) + (o.z ?? .8) }, n, { shape: EMBER, c, v: 1.5, up: 2.6, g: 2, s: .06, life: .9, ...o });

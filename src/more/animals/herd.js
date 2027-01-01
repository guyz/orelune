// The animals with their bodies: what one looks like, how it goes along with her, what it does while she stands, and how it keeps out of the way.
// quad.js moves four legs, raven.js the bird, rider.js whoever sits in a saddle. All three came over from the agents' game as they are.
import * as T from '../../../vendor/three.module.js';
import { pack } from '../../load.js';
import { EMBER, PUFF } from '../../fx.js';
import { COATS, coatsOf, dye } from './coats.js';
import { Quad } from './quad.js';
import { Raven, shoulder } from './raven.js';
import { Sounds } from './sound.js';
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, hyp = Math.hypot, sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(sin(a), cos(a)), yawTo = (x, y) => Math.atan2(x, -y), rr = (a, b) => a + Math.random() * (b - a), pick = L => L[Math.random() * L.length | 0];
const _a = V(), _b = V(), TALL = 1.28, SCALE = 1.58;
export const RIDE = { pony: 1, stag: 1 };
// the lands under the open sky. Everywhere else (houses, strongholds, boats, islands) an animal waits at the door
export const OPEN = { land: 1, rise: 1, fen: 1, flats: 1, coast: 1, night: 1, umbrel: 1 };
// how each kind goes along: where (behind, to the side), from which distance it starts and stops, how fast it can be, how fast it turns, what it does while she stands
export const WAY = {
  pony: { b: 1.7, s: -1.25, go: 4.6, stop: 2.1, top: 11, turn: 2.4, r: .5, len: .95, idle: ['', '', 'graze', 'graze', 'rest', 'alert'] }, stag: { b: 1.8, s: -1.35, go: 4.8, stop: 2.2, top: 12, turn: 2.4, r: .5, len: .95, idle: ['', 'graze', 'graze', 'alert', 'alert', 'rest'] },
  hound: { b: .7, s: 1.15, go: 2.5, stop: 1.25, top: 11, turn: 4.4, r: .3, len: .4, idle: ['sit', 'sit', '', 'alert', 'lie', 'graze'] }, goat: { b: 1.3, s: 1.05, go: 2.7, stop: 1.4, top: 9.5, turn: 3.4, r: .32, len: .42, idle: ['', 'graze', 'graze', 'alert', ''] },
  otter: { b: .8, s: -.85, go: 2.2, stop: 1.0, top: 8.5, turn: 5, r: .22, len: .25, idle: ['sit', '', 'alert', 'lie', 'graze'] }, raven: { b: .6, s: .9, go: 2, stop: .9, top: 11, turn: 5, r: .2, len: .1, idle: ['', 'graze', 'alert', 'sit'] },
};
const CRY = { stag: ['stagcry', .25], hound: ['bark', .35], goat: ['sheep', .3], otter: ['plip', .4], raven: ['crow', .35] }, WIDTH = { pony: 1.0, stag: 1.0, goat: .62, hound: .52, otter: .34, raven: .22 }, BAD = { none: 1, pit: 1, deep: 1 }, DOOR = /^(enter|go |step|climb|open|unlock|leave|return|back|down|up |into|out|knock|take the|cross|follow|ride the|rest|set the)/i;
export class Herd {
  constructor(G) { this.G = G; this.packs = {}; this.geos = new Map(); this.L = new Set(); this.sounds = new Sounds(this); this.told = { ms: 0 }; for (const k of ['climb', 'court', 'magic']) G.snd.chapter?.(k); }
  say(n, k = 1, p = null) { const G = this.G, d = p ? hyp(p.x - G.a.pos.x, p.y - G.a.pos.y) : 0; if (d > 17 || G.film) return; G.snd.play(n, k * (1 - d / 18)); }
  // ---------- shapes ----------
  model(kind) { return this.packs[kind] ||= pack('more/animal_' + kind).then(p => (this.packs[kind].p = p)).catch(e => { console.error('animal ' + kind, e); setTimeout(() => { delete this.packs[kind]; }, 8000); return null; }); }
  geo(kind, coat) { const k = kind + coat, old = this.geos.get(k); if (old) return old; const p = this.packs[kind].p[kind], I = p.info, g = new T.BufferGeometry(), C = coatsOf(kind); for (const n in p.geo.attributes) g.setAttribute(n, p.geo.attributes[n]); g.setIndex(p.geo.index); g.setAttribute('col', new T.BufferAttribute(dye(p.geo.attributes.col.array, I.fur, COATS[kind][C[coat % C.length]]), 4, true)); g.boundingBox = p.geo.boundingBox; g.boundingSphere = p.geo.boundingSphere; this.geos.set(k, g); return g; }
  body(r) { const P = this.packs[r.kind].p, m = { geo: this.geo(r.kind, r.coat || 0), info: P[r.kind].info }, q = r.kind === 'raven' ? new Raven(m, SCALE, TALL) : new Quad(m, r.kind, SCALE, TALL); if (r.tack && P[r.kind + '_tack']) q.part('tack', P[r.kind + '_tack'].geo); if (r.bags && P[r.kind + '_bags']) q.part('bags', P[r.kind + '_bags'].geo); q.size = r.size || 1; return q; }
  // r: { kind, coat, tack, bags, size }. Gives it a body at that place. The model must have come already
  make(r, x, y, yaw = 0, z) {
    if (r.f || !this.packs[r.kind]?.p) return r.f || null; const G = this.G, q = this.body(r), f = r.f = { r, q, v: 0, om: 0, t: rr(0, 3), fade: 0, go: 0, vel: V(), want: V(), kb: V(), w: WAY[r.kind], still: 0, here: 1 }; q.floor = (a, b, c) => G.W.z(a, b, c); q.put(x, y, z ?? G.W.z(x, y), yaw); G.S.add(q.root); q.onStep = (L, un) => this.tread(f, L, un); q.mat.uniforms.uFade.value = 0; const k = f.sr = WIDTH[r.kind] * q.size; f.shade = G.fx.decal('shade', x, y, k * 1.15, { h: k * .78, c: [.06, .03, .12, .3], fade: .01 }); this.L.add(f); return f;
  }
  free(r) { const f = r?.f; if (!f) return; r.f = null; this.L.delete(f); if (f.shade) this.G.fx.drop(f.shade); f.q.drop(); }
  tread(f, L, un) { // a hoof comes down
    const G = this.G, q = f.q; if (G.film || !q.root.visible) return; const k = this.sounds.hoof(f, L, un, f.rider); if (un > 1.35 && Math.random() < .8 || un > 5) G.fx.burst({ x: L.plant.x, y: L.plant.y, z: L.plant.z + .06 }, un > 5 ? 4 : 2, { shape: PUFF, c: k === 'snow' ? [.94, .96, 1] : k === 'stone' ? [.80, .77, .74] : [.76, .72, .58], a: k === 'stone' || k === 'wood' ? .28 : .5, add: 0, v: 1.1, up: .9, g: 1.4, s: .08 * q.size, s1: .24 * q.size, life: .45 });
  }
  // the body as the numbers say, its shadow, and how much of it is there
  show(f, dt) {
    const q = f.q, G = this.G, W = G.W, p = q.pos; f.fade = clamp(f.fade + (f.here ? dt / .5 : -dt / .4)); const F = G.focus, near = f.rider || Math.abs(p.x - F.x) < 24 && Math.abs(p.y - F.y) < 20; q.root.visible = near && f.fade > 0 && !G.film && !f.under; if (!near) { f.shade.m.visible = false; if (q.air || q.hop) q.update(dt, .5); return; } q.update(dt, .5); q.mat.uniforms.uFade.value = f.fade; const s = f.shade.m; s.position.set(p.x, p.y, W.z(p.x, p.y, p.z) + .13); s.rotation.z = q.yaw + PI / 2; s.visible = q.root.visible && q.does !== 'perch'; f.shade.u.uC.value.w = f.shade.a = .28 * f.fade * (1 - .5 * clamp((q.zoff || 0) + (q.air ? p.z - W.z(p.x, p.y) : 0))); const c = q.body?.cast; if (c) c.visible = f.fade > .5;
  }
  // ---------- where it may stand ----------
  ok(x, y, z, r = .4) { const W = this.G.W; if (!W.free(x, y, r)) return false; if (W.place) { const f = W.place.f; if (BAD[f.kind(x, y)] || f.wet !== undefined && f.sunk?.(x, y)) return false; return z === undefined || Math.abs(W.z(x, y, z) - z) < 1.1; } return W.freeH(x, y); }
  flank(x, y, yaw, w, k = 1, z) { for (const m of [k, k * .7, k * 1.5]) for (const s of [w.s, -w.s, 0]) { const X = x - sin(yaw) * w.b * m + cos(yaw) * s * m, Y = y + cos(yaw) * w.b * m + sin(yaw) * s * m; if (this.ok(X, Y, z, w.r)) return { x: X, y: Y }; } return { x, y }; }
  // the nearest free place around a point, in rings
  around(x, y, r0, r1, z, r = .5) { for (let d = r0; d <= r1; d += .6) for (let i = 0, s = Math.random() * 6; i < 10; i++) { const w = s + i * .628, X = x + cos(w) * d, Y = y + sin(w) * d; if (this.ok(X, Y, z, r)) return { x: X, y: Y }; } return null; }
  // ---------- walking ----------
  // goes to a point: turns its head and then its body, and slows down before it has to
  steer(f, x, y, v, dt, solid = 0) { const q = f.q, e = wrap(yawTo(x - q.pos.x, y - q.pos.y) - q.yaw), k = f.w.turn * lerp(1, .55, ss(3, 10, f.v)), om = clamp(e * 4, -k, k); v *= lerp(1, .30, ss(.5, 1.9, Math.abs(e))); f.v += clamp(v - f.v, -9 * dt, (f.haste || 5) * dt); f.om = damp(f.om || 0, om, 8, dt); q.does = ''; q.look.x = clamp(e, -.8, .8); q.lookW = damp(q.lookW, .7, 4, dt); this.step(f, dt, solid); }
  // the same through a place with walls and stairs, by the way the game itself would show
  lead(f, x, y, v, dt, z) { const W = this.G.W, p = f.q.pos, n = W.place?.f; let q = { x, y }; if (n && hyp(x - p.x, y - p.y) > 1.4) { f.wt = (f.wt || 0) - dt; if (f.wt <= 0 || !f.wn) { f.wt = .35; f.wn = n.way(p, { x, y, z: z ?? W.z(x, y) }, []).next || null; } q = f.wn || q; } this.steer(f, q.x, q.y, v, dt, 1); return hyp(x - p.x, y - p.y); }
  step(f, dt, solid) {
    const q = f.q, W = this.G.W, p = q.pos; if (q.hop) { const h = q.hop, u = clamp((h.t += dt) / h.dur); f.v = h.v; f.om = 0; q.zoff = 4 * u * (1 - u) * h.h; if (u >= 1 && !h.down) { h.down = 1; q.zoff = 0; this.say('land', .3, p); } if (h.t > h.dur * 1.12) { q.hop = null; q.zoff = 0; } }
    const ox = p.x, oy = p.y; q.yaw = wrap(q.yaw + f.om * dt); q.om = f.om; q.v = f.v; p.x += sin(q.yaw) * f.v * dt; p.y -= cos(q.yaw) * f.v * dt;
    if (f.thru > 0) f.thru -= dt; else if (solid) { const x = p.x, y = p.y; W.slide(p, f.w.r, f); if (f.v > 1) { f.jam = hyp(p.x - x, p.y - y) > f.v * dt * .5 ? (f.jam || 0) + dt : 0; if (f.jam > .22) { f.jam = 0; f.thru = .6; f.jams = (f.jams || 0) + 1; } } if (W.place && BAD[W.place.f.kind(p.x, p.y)]) { p.x = ox; p.y = oy; f.v *= .5; f.held = (f.held || 0) + dt; } } // whoever is held by a post for a moment slips past it, but nobody walks out over nothing
    p.z = damp(p.z, W.z(p.x, p.y, p.z), 12, dt); f.vel.set(sin(q.yaw) * f.v, -cos(q.yaw) * f.v, 0);
  }
  stand(f, dt, yaw, calm = 0) { // stands, and after a while thinks of something to do
    const q = f.q; f.v = f.v > .02 ? damp(f.v, 0, 7, dt) : 0; let om = 0; if (yaw !== undefined && f.v < .3) { const e = wrap(yaw - q.yaw); f.tn = Math.abs(e) > (f.tn ? .06 : .7); if (f.tn) om = clamp(e * 2.2, -1.3, 1.3); } f.om = damp(f.om || 0, om, 7, dt); if ((q.w?.lie > .1 || q.w?.sit > .1) && !f.tn) f.om = 0; this.step(f, dt, 0);
    if (f.t < 0 && f.v < .05 && !f.tn) { const soft = !['stone', 'wood'].includes(this.sounds.under(q.pos)); let n = pick(f.w.idle); if (n === 'graze' && !soft) n = RIDE[f.r.kind] ? 'rest' : ''; if (calm && RIDE[f.r.kind] && !f.r.tack && Math.random() < .18) n = 'lie'; /* nobody lies down under a saddle */ q.does = n; f.t = n === 'lie' ? rr(14, 30) : n === 'graze' ? rr(5, 13) : n === 'sit' || n === 'rest' ? rr(6, 14) : rr(2, 5); if (Math.random() < .03) this.cry(f); } if (f.tn) q.does = '';
    if (!f.face && (f.lt = (f.lt || 0) - dt) < 0) { f.lt = rr(1.5, 5); f.lx = rr(-.7, .7); } if (f.face) f.lx = clamp(wrap(yawTo(f.face.x - q.pos.x, f.face.y - q.pos.y) - q.yaw), -1.1, 1.1); q.look.x = damp(q.look.x, f.lx || 0, 3, dt); q.lookW = damp(q.lookW, q.does === 'graze' || q.does === 'lie' ? .2 : .8, 3, dt);
  }
  cry(f, k = 1) { const c = CRY[f.r.kind]; if (f.r.kind === 'pony') this.sounds.whicker(f.q.pos, .8 * k); else if (c) this.say(c[0], c[1] * k, f.q.pos); f.q.caw?.(1); }
  joy(f) { f.joy = 2; f.q.does = 'alert'; this.cry(f, 1.4); const p = f.q.pos; for (let i = 0; i < 9; i++) this.G.fx.one(p.x + rr(-.6, .6), p.y + rr(-.4, .4), p.z + rr(.6, 1.9), { shape: EMBER, c: [1, .82, .46], s: rr(.04, .08), s1: 0, life: rr(.7, 1.4), vz: rr(.4, 1) }); }
  // ---------- beside her ----------
  // up: she rides, so it keeps more room, on the side that one sees
  heel(f, o, yaw, v, dt, up = 0) {
    const G = this.G, at = o.pos, k9 = sin(yaw); if (Math.abs(k9) > .3) f.side = k9 > 0 ? -1 : 1; const q = f.q, d = hyp(at.x - q.pos.x, at.y - q.pos.y), dz = Math.abs(at.z - q.pos.z), w = up ? { ...f.w, go: 3.6, stop: 1.9, b: 1.3, s: (f.side || 1) * 1.9, top: f.w.top + 3 + clamp((d - 3) * .8, 0, 6) } : { ...f.w, s: Math.abs(f.w.s) * (f.side || 1) }; f.haste = up ? 13 : 5;
    // the way is blocked, too far or on another level: it finds its own way and is there
    f.lost = d > 3.4 && (dz > 1.2 || f.held > .5 || d > (f.ld ?? 99) - .2) && !(v < .6 && !f.go) ? (f.lost || 0) + dt : 0; f.ld = Math.min(d + .01, (f.ld ?? 99) + dt * 1.2); if (d > (v > 4 ? 26 : 17) || f.lost > 2.6 && !o.hop && !o.on) { f.lost = f.held = 0; f.ld = 99; if (f.fade > .05 && d < 17) { f.here = 0; f.again = 1; } else this.beside(f, o, yaw, w); return; } if (f.again && f.fade <= 0) { f.again = 0; f.here = 1; this.beside(f, o, yaw, w); return; } if (v < .6 && !f.go) f.held = 0;
    if (d > w.go + (f.still < .5 && v < 1 ? .6 : 0)) f.go = 1; else if (f.go && d < w.stop + w.b * .5 && v < .6) { f.go = 0; f.t = rr(.8, 3); } f.still = f.go ? 0 : f.still + dt; f.face = f.joy > 0 || f.still > 0 && f.still < 2.5 ? at : null; if (!f.go) { this.stand(f, dt); this.aside(f, dt); return; }
    const X = at.x - sin(yaw) * w.b + cos(yaw) * w.s, Y = at.y + cos(yaw) * w.b + sin(yaw) * w.s, e = hyp(X - q.pos.x, Y - q.pos.y), far = v > .6 ? .55 : 0; if (G.W.place && (dz > .5 || f.jams > 1 || f.held > .1) && d > 2) { f.jams = Math.max(0, (f.jams || 0) - dt * .4); this.lead(f, at.x, at.y, clamp(v * .75 + d * 1.2, .9, w.top), dt, at.z); return; }
    if (e < .45 && v > .6) { const g = clamp(v + (sin(yaw) * (X - q.pos.x) - cos(yaw) * (Y - q.pos.y)) * 1.4, 0, w.top); this.steer(f, q.pos.x + sin(yaw) * 3 + (X - q.pos.x), q.pos.y - cos(yaw) * 3 + (Y - q.pos.y), g, dt, 1); } else this.steer(f, X + sin(yaw) * v * far, Y - cos(yaw) * v * far, clamp(v * .75 + e * 1.5, .9, w.top), dt, 1); if (e < .4 && v < .6) { f.go = 0; f.t = rr(.6, 2.5); }
  }
  beside(f, o, yaw, w) { const p = this.flank(o.pos.x, o.pos.y, yaw, w, 1.9, o.pos.z), q = f.q; q.stop?.(); q.air = 0; q.fl = null; q.hop = null; q.zoff = 0; q.put(p.x, p.y, this.G.W.z(p.x, p.y, o.pos.z), yaw); f.v = 0; f.go = 1; f.fade = Math.min(f.fade, .1); }
  // it does not stand in front of a door, nor where she wants to go. She never walks around a companion, it steps aside
  aside(f, dt) {
    if ((f.at9 = (f.at9 || 0) - dt) > 0) return; f.at9 = .35; const G = this.G, p = f.q.pos, a = G.a, big = RIDE[f.r.kind], d = hyp(p.x - a.pos.x, p.y - a.pos.y), door = (G.usable || []).find(o => o.label && !o.mine9 && DOOR.test(o.label) && hyp(o.x - p.x, o.y - p.y) < (big ? 2.3 : 1.5)); if (!door && (big || d > .62)) return; const c = door || a.pos; let best = null, m = 1e9; for (let i = 0; i < 12; i++) { const w = i * .5236, l = door ? big ? 3.4 : 2.4 : 1.5, x = c.x + cos(w) * l, y = c.y + sin(w) * l, k = hyp(x - p.x, y - p.y) + (hyp(x - a.pos.x, y - a.pos.y) < 1 ? 3 : 0); if (k < m && this.ok(x, y, p.z, f.w.r)) { m = k; best = { x, y }; } } if (best) f.off = { ...best, t: 2.2 };
  }
  shove(f, dt) { const o = f.off; if (!o) return false; const d = hyp(o.x - f.q.pos.x, o.y - f.q.pos.y); if ((o.t -= dt) < 0 || d < .3) { f.off = null; f.go = 0; f.t = rr(.5, 2); return false; } this.steer(f, o.x, o.y, clamp(d * 2, .9, 3.4), dt, 1); return true; }
  // she does not walk through a pony
  pushed(f) { const G = this.G, a = G.a, q = f.q, w = f.w; if (f.rider || a.hop || !RIDE[f.r.kind] || Math.abs(a.pos.z - q.pos.z) > 1.2) return; const dx = a.pos.x - q.pos.x, dy = a.pos.y - q.pos.y; if (Math.abs(dx) > 2.4 || Math.abs(dy) > 2.4) return; const l = w.len * q.size, u = clamp(dx * sin(q.yaw) - dy * cos(q.yaw), -l, l), x = dx - sin(q.yaw) * u, y = dy + cos(q.yaw) * u, d = hyp(x, y), m = .32 + .30 * q.size; if (d < m + .05 && !f.off) { // she walks against it: after a moment it makes room, to the side that is free
      const w = a.want, n = hyp(w.x, w.y); if (n > .8 && -(w.x * x + w.y * y) > .35 * n * d) { if (G.time - (f.pl || -9) > .3) f.p0 = G.time; f.pl = G.time; if (G.time - f.p0 > .3) { f.p0 = G.time; const e = dx * w.y - dy * w.x > 0 ? 1 : -1; for (const k of [e * 2.4, -e * 2.4, e * 1.6, -e * 1.6]) { const X = q.pos.x + w.y / n * k + w.x / n * .8, Y = q.pos.y - w.x / n * k + w.y / n * .8; if (this.ok(X, Y, q.pos.z, .5)) { f.off = { x: X, y: Y, t: 1.8 }; break; } } f.off ||= { x: q.pos.x + w.x / n * 2.6, y: q.pos.y + w.y / n * 2.6, t: 1.2 }; } } }
    if (d < m && d > .01) { const X = a.pos.x + x / d * (m - d), Y = a.pos.y + y / d * (m - d); if (this.ok(X, Y, a.pos.z, .36)) { a.pos.x = X; a.pos.y = Y; } } } // never into a wall: there she may walk through it
  // a fight: it goes to the side that is away from the foes and lets her work
  clearOf(f, dt) {
    const G = this.G, a = G.a, p = f.q.pos; if ((f.ft = (f.ft || 0) - dt) < 0 || !f.fp) { // of the places around her the one that is farthest from every foe and not behind one
      f.ft = .6; let best = -99; f.fp = null; const E = []; for (const e of G.foes) if (!e.dead && !e.hidden && !e.ally && hyp(e.a.pos.x - a.pos.x, e.a.pos.y - a.pos.y) < 16) E.push(e.a.pos);
      for (let i = 0; i < 12; i++) { const w = i * PI / 6, r = i % 2 ? 6.4 : 5, X = a.pos.x + cos(w) * r, Y = a.pos.y + sin(w) * r; let k = 7; for (const e of E) { const u = clamp(((e.x - p.x) * (X - p.x) + (e.y - p.y) * (Y - p.y)) / ((X - p.x) ** 2 + (Y - p.y) ** 2 || 1)); k = Math.min(k, hyp(e.x - X, e.y - Y), hyp(e.x - p.x - (X - p.x) * u, e.y - p.y - (Y - p.y) * u) * 2 + 1); } k -= hyp(X - p.x, Y - p.y) * .18; if (k > best && this.ok(X, Y, a.pos.z, f.w.r)) { best = k; f.fp = { x: X, y: Y }; } } }
    if (!f.fp) { this.stand(f, dt); return; } const d = hyp(f.fp.x - p.x, f.fp.y - p.y); if (d > (f.go ? .6 : 1.8)) { f.go = 1; this.steer(f, f.fp.x, f.fp.y, clamp(d * 2.2, 1.2, f.w.top * .8), dt, 1); } else { f.go = 0; f.t = 1; this.stand(f, dt, yawTo(a.pos.x - p.x, a.pos.y - p.y)); f.q.does = 'alert'; }
  }
  // ---------- the raven: on her shoulder while she stands or walks, in the air while she runs, rides or fights ----------
  // it sits on the shoulder that one sees, and hops across when she turns around
  perch(f, a, dt) { const k = sin(a.yaw), to = Math.abs(k) > .4 ? k < 0 ? 0 : 1 : f.sh > .5 ? 1 : 0; f.sh = f.sh === undefined || !dt ? to : damp(f.sh, to, 7, dt); shoulder(a, 'L', _a); if (f.sh > .01) _a.lerp(shoulder(a, 'R', _b), f.sh); _a.z += .16 * sin(PI * f.sh); return _a; }
  bird(f, v, dt, up) {
    const q = f.q, G = this.G, a = G.a, d = hyp(a.pos.x - q.pos.x, a.pos.y - q.pos.y), hot = G.fightT > 0 && G.fighting; if (f.trip > 0) { f.trip -= dt; if (!q.flying) f.trip = 0; else if (d < 30) return; } if (d > 24 || Math.abs(a.pos.z - q.pos.z) > 7) { this.beside(f, a, a.yaw, f.w); f.on9 = 0; }
    const calm = !up && v < 5.6 && !hot && !a.act?.hit && !a.hop && !G.fishing?.on; if (f.on9 && calm) { this.perch(f, a, dt); q.pos.copy(_a); q.yaw = a.yaw; q.v = 0; q.does = 'perch'; if (Math.random() < dt * .012) { q.caw(1); this.say('crow', .2, q.pos); } return; }
    if (hot && !q.flying) { f.on9 = 0; f.trip = 5; q.circle(a.pos.x, a.pos.y, a.pos.z + 4.6, 3, 5); return; } if (f.on9) { f.on9 = 0; q.does = ''; const g = this.flank(a.pos.x, a.pos.y, a.yaw, f.w, 1.5, a.pos.z); f.trip = 1.6; q.fly({ x: g.x + sin(a.yaw) * v * .6, y: g.y - cos(a.yaw) * v * .6, z: G.W.z(g.x, g.y, a.pos.z) }); return; }
    if (calm && !q.flying && d < 7 && (f.wait = (f.wait || 0) + dt) > .8) { f.wait = 0; f.trip = 6; q.fly({ to: () => { this.perch(f, a, 0); return _a.clone(); }, yaw: a.yaw, perch: 1, then: () => { f.on9 = 1; f.trip = 0; } }); return; } if (q.flying) return; this.heel(f, up || a, a.yaw, v, dt, up ? 1 : 0);
  }
}

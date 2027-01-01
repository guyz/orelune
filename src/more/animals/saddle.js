// She on horseback. Keys, stick and buttons stay the ones for walking: push to ride, run to gallop, roll to jump over something low, the whistle or the button for using things to get off.
// The animal has weight: it gathers speed and slows down, turns in a wider curve the faster it goes, and stops before it turns back. The ram (ride.js) stays as it was; herd and whistle are shared with it in index.js.
import { PUFF, STREAK } from '../../fx.js';
import { Rider, Reins } from './rider.js';
import { V, PI, hyp, sin, cos, clamp, lerp, damp, ss, wrap, yawTo, rr } from './herd.js';
// how fast each one walks, trots and gallops, how far and high it jumps, and how much water slows it down. The stag comes from the marsh
const GO = { pony: { walk: 2.4, trot: 5.4, run: 11, far: 1, high: 1.1, wet: .62 }, stag: { walk: 2.6, trot: 5.8, run: 10.4, far: 1.28, high: 1.5, wet: .96 } };
// what may be done from the saddle. For everything else she gets off first
const ROAD = /^(To |Go |Take the|Back|Down|Up|Climb|Cross|Follow|Leave|Into|Out|Ride|Rest|Read)/;
export class Saddle {
  constructor(P) { this.P = P; this.H = P.herd; this.G = P.G; this.r = null; this.R = null; this.st = ''; this.v = 0; this.om = 0; this.back = null; this.hook(); }
  get on() { return !!this.r; }
  hook() {
    const G = this.G, me = this, player = G.player; G.player = function (dt) {
      if (!me.on) return player.call(this, dt); const I = this.inp, q = { x: I.x, y: I.y, roll: I.roll, attack: I.attack, sprint: I.sprint, use: I.use }, a = this.a; I.roll = I.attack = I.use = I.flask = I.sprint = false; I.skill = null; if (this.film) { me.end(); return player.call(this, dt); }
      if (me.st === 'come') { me.come(dt, I); try { player.call(this, dt); } finally { I.x = q.x; I.y = q.y; I.sprint = q.sprint; } return; } I.x = I.y = 0; try { me.drive(dt, q); } catch (e) { me.P.sick(e); me.end(); } if (!me.on) { I.x = q.x; I.y = q.y; I.sprint = q.sprint; return player.call(this, dt); }
      const own = Object.getOwnPropertyDescriptor(this, 'shift'); this.shift = () => {}; a.hop = null; a.vel.set(0, 0, 0); a.want.set(0, 0, 0); try { player.call(this, dt); } finally { if (own) Object.defineProperty(this, 'shift', own); else delete this.shift; I.x = q.x; I.y = q.y; I.sprint = q.sprint; } try { me.after(dt); } catch (e) { me.P.sick(e); me.end(); }
    };
    const harm = G.harm; G.harm = function (...L) { const r = harm.apply(this, L); if (r && me.on) { if (this.a.dead) me.end(); else me.off(1); } return r; };
  }
  arms() { const A = this.G.arms; if (!A || this.arms9 === A) return; this.arms9 = A; const show = A.show.bind(A); A.show = () => this.R && !this.G.film ? 'staff' : show(); } // whatever weapon she carries is put away, the staff with the lantern hangs at the saddle
  // ---------- up ----------
  up(r) { const G = this.G, f = r?.f; if (this.on || !f || !this.P.open() || G.a.dead || G.a.hop || G.going || G.fishing?.on) return; this.arms(); this.r = r; f.rider = 1; f.off = null; this.st = 'come'; this.t = 0; this.v = 0; this.om = 0; f.v = 0; f.go = 0; const q = f.q; q.does = ''; const a = G.a; this.side = (a.pos.x - q.pos.x) * cos(q.yaw) + (a.pos.y - q.pos.y) * sin(q.yaw) >= 0 ? 1 : -1; a.act = null; G.holdAttack = false; }
  come(dt, I) { // on foot to the side of the animal. If something stands there, from where she is
    const G = this.G, f = this.r.f; this.t += dt; I.x = I.y = 0; if (!f) { this.end(); return; } const q = f.q, a = G.a, x = q.pos.x + cos(q.yaw) * .98 * this.side, y = q.pos.y + sin(q.yaw) * .98 * this.side, dx = x - a.pos.x, dy = y - a.pos.y, d = hyp(dx, dy); if (d < .20 || this.t > 1.5) { if (d > 3.8) { this.end(); return; } this.seat(0); return; } const k = clamp(d * 1.1, .28, .75); I.x = dx / d * k; I.y = dy / d * k;
  }
  seat(now) {
    const G = this.G, f = this.r.f, q = f.q; this.arms(); this.reins ||= new Reins(G.S, 1); f.rider = 1; G.a.want.set(0, 0, 0); G.a.vel.set(0, 0, 0); this.R = new Rider(G.a, q, { now, side: this.side || 1, up: () => { G.snd.play('guardmetal', .25) || G.snd.play('step', .4); } }); this.a = G.a; this.st = now ? 'ride' : 'up'; this.body ||= { pos: null, vel: V(), want: V(), kb: V(), r: .5, on: null, hop: null, edge: null, chains: [] }; this.body.pos = q.pos; this.zoom ??= G.zoomT; if (!now) { this.H.sounds.say('bridle', 1); G.snd.play('step', .5); }
    const s = this.P.s; if (!s.rode) { s.rode = 1; G.ui.toast(G.touch?.on ? 'Push the stick far to gallop. Roll jumps over low things' : 'Sprint to gallop. Space jumps. F gets off'); }
  }
  // ---------- down ----------
  off(quick = 0) { if (!this.R || this.R.way < 0) { if (this.st === 'come') this.end(); return; } if (this.st === 'up') return; if (!quick && (this.v > 1.4 || this.r.f.q.hop)) { this.st = 'halt'; return; } this.down(); }
  down() {
    const G = this.G, q = this.r.f.q, W = G.W; q.hop = null; q.zoff = 0; let to = null, side = 1; for (const s of [1, -1]) for (const k of [.98, 1.25]) { if (to) break; const x = q.pos.x + cos(q.yaw) * k * s, y = q.pos.y + sin(q.yaw) * k * s; if (this.H.ok(x, y, q.pos.z, .34) && Math.abs(W.z(x, y, q.pos.z) - q.pos.z) < .8) { to = { x, y }; side = s; } } to ||= { x: q.pos.x, y: q.pos.y }; to.z = W.z(to.x, to.y, q.pos.z); this.st = 'down'; this.R.o.down = () => { G.snd.play('land', .45); G.fx.burst({ x: to.x, y: to.y, z: to.z + .1 }, 5, { shape: PUFF, c: [.82, .78, .66], a: .5, add: 0, v: 1.3, up: .7, g: 1.4, s: .09, s1: .2, life: .4 }); }; this.R.off(side, to);
  }
  end() { // the end, however it came: she stands on the ground again and the animal waits
    const G = this.G, r = this.r, f = r?.f; if (this.R && !this.R.gone) this.R.end(); if (this.reins) { this.reins.zero(); this.reins.done(); } if (f) { f.rider = 0; f.v = 0; f.go = 0; f.t = 2; f.q.hop = null; f.q.zoff = 0; } this.r = null; this.R = null; this.st = ''; this.v = 0; if (this.zoom !== undefined && this.zoom !== null) { G.zoomT = this.zoom; this.zoom = null; } this.a = null; const a = G.a; if (!a.dead && !a.hop && !G.W.free(a.pos.x, a.pos.y, .34)) { const g = this.H.around(a.pos.x, a.pos.y, .4, 4, a.pos.z, .36); if (g) a.pos.set(g.x, g.y, G.W.z(g.x, g.y, a.pos.z)); } a.act = null; a.want.set(0, 0, 0); if (a.shade) a.shade.m.visible = true; if (r) this.P.left(r);
  }
  // ---------- riding ----------
  drive(dt, I) {
    const G = this.G, a = G.a, r = this.r, f = r.f, W = G.W; if (!f || a.dead || !this.P.open() || this.a !== a) { this.end(); return; } const q = f.q, S = GO[r.kind] || GO.pony; if (this.st === 'up' && this.R.u >= 1) this.st = 'ride'; if (this.st === 'down') { this.v = damp(this.v, 0, 8, dt); this.om = damp(this.om, 0, 8, dt); this.move(dt); return; }
    const lock = G.ui.talking || G.going || G.cine || this.st === 'up', x = lock ? 0 : I.x, y = lock ? 0 : I.y, il = Math.min(1, hyp(x, y)); if (!lock) { if (I.use) { const n = G.nearest; if (n && (ROAD.test(n.label || '') || n.saddle)) n.fn(); else { this.off(); if (n) this.then = n; } if (!this.on || G.going) return; } if (I.attack && G.foes.some(e => !e.dead && !e.hidden && !e.ally && hyp(e.a.pos.x - q.pos.x, e.a.pos.y - q.pos.y) < 7)) { this.off(1); return; } if (I.roll) this.v < 2.6 ? this.jump(2) : this.jump(); }
    if (q.hop) { this.fly(dt); return; } const push = il > .12 && this.st !== 'halt', want = push ? yawTo(x, y) : q.yaw, d = wrap(want - q.yaw), ad = Math.abs(d); let goal = push ? I.sprint ? S.run : il < .5 ? S.walk : S.trot : 0; if (this.st === 'halt' && this.v < 1.2) { this.down(); return; }
    // in the way: it slows down by itself before a wall, and it does not turn round at full speed. At a gallop it takes whatever is low and thin
    if (goal > 0) { goal *= lerp(1, .30, ss(.7, 2.0, ad)); if (this.v > 4) { const l = .9 + this.v * .30; if (!W.free(q.pos.x + sin(q.yaw) * l, q.pos.y - cos(q.yaw) * l, .45)) { if (this.v > 6 && ad < .5 && this.jump(1)) { this.fly(dt); return; } goal = Math.min(goal, 4.2); } } } if (push && ad > 1.2 && this.v < 1.3) goal = Math.max(goal, 1.1);
    if (push && goal > 0 && this.v < 1.2 && ad < .6) { if ((this.edge = (this.edge || 0) + dt) > .4) { this.edge = 0; if (this.jump(2)) { this.fly(dt); return; } } } else this.edge = 0; // it stands at an edge and she wants on: down it goes
    if (goal > 0) goal = Math.min(goal, this.crowd(q)); const wet = W.place?.f; if (wet?.wet !== undefined && wet.wet - q.pos.z > .2) goal *= S.wet;
    const up = this.v < S.trot ? 5.2 : 4.0, dn = this.st === 'halt' ? 9 : push ? 8 : 6.5; this.v += clamp(goal - this.v, -dn * dt, up * dt); if (goal === 0 && this.v < .05) this.v = 0;
    const k = lerp(2.7, 1.45, ss(3, 11, this.v)), om = push ? clamp(d * 4.5 + (this.give || 0) * 1.1, -k, k) : 0; this.give = 0; this.om = damp(this.om, om, 7.5, dt); this.move(dt); if (this.v > 8.5 && Math.random() < dt * 14) G.fx.one(q.pos.x + rr(-1.8, 1.8), q.pos.y + rr(-1.1, 1.1), q.pos.z + rr(.4, 2.8), { shape: STREAK, c: [.95, .96, 1], a: .22, add: 0, s: rr(.07, .14), w: .14, life: .28, vx: -sin(q.yaw) * 7, vy: cos(q.yaw) * 7 });
    for (const e of G.foes) { if (this.v < 7 || e.dead || e.hidden || e.ally || e.bumped > G.time) continue; const dx = e.a.pos.x - q.pos.x, dy = e.a.pos.y - q.pos.y; if (hyp(dx, dy) < e.a.r + .9 && Math.abs(e.a.pos.z - q.pos.z) < 1.3) { e.bumped = G.time + 1.2; G.hit(e, .6, { x: dx + sin(q.yaw), y: dy - cos(q.yaw) }, 7, 1.2, { free: 1 }); this.v *= .6; } } // whoever stands in the way of a gallop is pushed aside
  }
  // people ahead: it falls to a walk by itself, and before somebody it stops
  crowd(q) {
    const G = this.G, s = sin(q.yaw), c = cos(q.yaw), far = 3.2 + this.v * .62; let m = 99, side = 0; for (const p of this.P.folk()) { const o = p.pos, dx = o.x - q.pos.x, dy = o.y - q.pos.y; if (dx > far || dx < -far || dy > far || dy < -far || Math.abs(o.z - q.pos.z) > 1.4) continue; const f = dx * s - dy * c, r = dx * c + dy * s, l = Math.abs(r); if (f < -.4 || f > far || l > 1.5) continue; m = Math.min(m, f < 1.75 && f > .4 && l < .62 ? .55 : f < 1.5 ? 1.9 : 2.6); if (f < 2.4 && l < .75) side -= (r < 0 ? -1 : 1) * (1 - l); }
    this.give = clamp(side, -1, 1); return m;
  }
  move(dt) {
    const G = this.G, f = this.r.f, q = f.q, b = this.body, ox = q.pos.x, oy = q.pos.y; q.yaw = wrap(q.yaw + this.om * dt); const s = sin(q.yaw), c = cos(q.yaw); b.want.set(s * this.v, -c * this.v, 0); b.kb.set(0, 0, 0); b.r = .5; b.hop = null; G.constructor.prototype.shift.call(G, b, dt);
    // the breast, the croup and the head do not go through walls either
    for (const [l, w] of [[.95, .36], [-.85, .36], [1.5, .14]]) { const t = V(q.pos.x + s * l, q.pos.y - c * l, q.pos.z), x = t.x, y = t.y; G.W.slide(t, w, b); const dx = t.x - x, dy = t.y - y, m = hyp(dx, dy); if (m > .001 && m < 1.4) { q.pos.x += dx * .9; q.pos.y += dy * .9; } } const real = hyp(q.pos.x - ox, q.pos.y - oy) / Math.max(dt, .001); if (real < this.v * .5 && this.v > 1) this.v = Math.max(real, this.v - 26 * dt); f.v = this.v; f.om = this.om; q.v = this.v; q.om = this.om; q.does = ''; f.go = 0;
  }
  // over a fence, a ditch or a step, straight ahead. Whatever is thin may be jumped, a house or a tree may not
  jump(own = 0) {
    const G = this.G, r = this.r, q = r.f.q, W = G.W, S = GO[r.kind] || GO.pony; const down = own === 2; if (q.hop || this.v < 2.6 && !down) return false; const s = sin(q.yaw), c = cos(q.yaw), z0 = q.pos.z, ok = (x, y) => { for (const k of W.col.get(W.hash(x, y)) || []) { if (!k.on || k.z0 !== undefined && (z0 > k.z1 - .3 || z0 < k.z0 - 1.6)) continue; if (k.r ? hyp(x - k.x, y - k.y) < k.r + .34 : Math.abs(x - k.x) < k.w + .34 && Math.abs(y - k.y) < k.d + .34) { const thin = k.low || k.rail || (k.r ? k.r < .36 : Math.min(k.w, k.d) < .36); if (!thin) return false; } } return true; };
    for (const m of down ? [2.5, 3.1, 3.8] : [1, .8, .62]) { const l = down ? m : clamp(this.v * .66, 2.4, 6.6) * m * S.far, x = q.pos.x + s * l, y = q.pos.y - c * l, z = W.z(x, y, W.place ? z0 + 1.2 : undefined), f = W.place?.f; if (!W.free(x, y, .6) || z - z0 > S.high || z0 - z > 3.4 || down && z0 - z < .7 || f && (f.wet !== undefined && f.sunk(x, y) || ['none', 'pit', 'deep'].includes(f.kind(x, y))) || !f && !W.freeH(x, y)) continue; let good = 1; for (let u = .1; u < 1; u += .1) if (!ok(q.pos.x + s * l * u, q.pos.y - c * l * u)) { good = 0; break; } if (!good) continue;
      const dur = clamp(l / Math.max(this.v, 4.2), .42, .78) + Math.max(0, z0 - z - 1) * .07; q.hop = { t: 0, dur, h: clamp(.55 + l * .06, .6, 1.05), x0: q.pos.x, y0: q.pos.y, z0, x1: x, y1: y, z1: z }; this.H.say('hop', .5); this.H.sounds.say('bridle', .9); return true; }
    if (own) return false; this.v *= .86; this.H.sounds.say('bridle', .7); return false;
  }
  fly(dt) { const G = this.G, f = this.r.f, q = f.q, h = q.hop; h.t += dt; const u = clamp(h.t / h.dur); q.pos.x = lerp(h.x0, h.x1, u); q.pos.y = lerp(h.y0, h.y1, u); q.pos.z = lerp(h.z0, h.z1, h.z0 - h.z1 > 1 ? u * u * (1.6 - .6 * u) : u); q.zoff = 4 * u * (1 - u) * h.h; this.om = damp(this.om, 0, 6, dt); q.v = this.v = Math.max(this.v, hyp(h.x1 - h.x0, h.y1 - h.y0) / h.dur * .92); q.om = 0; f.v = this.v; if (u >= 1 && !h.down) { h.down = 1; q.zoff = 0; this.H.say('land', .55); this.H.sounds.say('hoofgrass', 1); G.shake(.08); G.fx.burst({ x: q.pos.x, y: q.pos.y, z: q.pos.z + .1 }, 9, { shape: PUFF, c: [.80, .76, .64], a: .55, add: 0, v: 2, up: .9, g: 1.5, s: .11, s1: .28, life: .5 }); } if (h.t > h.dur * 1.18) q.hop = null; else if (u >= 1) { q.pos.x += sin(q.yaw) * this.v * dt; q.pos.y -= cos(q.yaw) * this.v * dt; } }
  after(dt) { // both bodies, once their numbers for this picture are known
    const G = this.G, f = this.r?.f; if (!f || !this.R) return; const q = f.q, a = G.a; f.fade = 1; this.H.sounds.ride(q, this.v, dt); this.H.show(f, dt); this.R.step(dt); if (a.shade) a.shade.m.visible = false; if (this.R.gone) { const n = this.then; this.then = null; this.end(); if (n && G.nearest?.label === n.label) G.use(); return; } this.reins.zero(); this.R.reins(this.reins); this.reins.done(); if (G.arms?.bits?.staff && G.arms.pose) G.arms.pose(G.arms.bits.staff); /* the wood of the staff lies where the lantern hangs */
    a.vel.set(sin(q.yaw) * this.v, -cos(q.yaw) * this.v, 0); a.yaw = q.yaw; const w = ss(5, 10, this.v) * .55; G.focus.x += a.vel.x * dt * w; G.focus.y += a.vel.y * dt * w; if (this.zoom !== null && this.zoom !== undefined) G.zoomT = Math.max(this.zoom, lerp(this.zoom, Math.max(this.zoom + 1.4, 14), ss(5, 10, this.v))); a.inv = Math.max(a.inv || 0, q.hop ? .05 : 0);
  }
}

// What the six finds of the great beasts do in play. The words and numbers stand in uniques.js. They are laid round the ways of deeds.js, which knows nothing of them.
import { Deeds } from '../../deeds.js';
import { SOFT, RING } from '../../fx.js';
const P = Deeds.prototype, rr = (a, b) => a + (b - a) * Math.random(), lay = (n, f) => { const old = P[n]; P[n] = function (...a) { return f.call(this, () => old.apply(this, a), ...a); }; }, gone = f => !f || f.dead || f.removed || f.hidden, small = f => !f.D.boss && f.a.r < .9;
if (!P.beasts9) {
  P.beasts9 = 1;
  // One From Every Crate: three flames stay where she dashed
  lay('rolled', function (old) { old(); const q = this.has('vixenlamp'), p = this.G.a.pos; if (!q || !this.ready('vixen', 1)) return; const f = this.closest(8, p); if (!f) return; for (let i = 0; i < 3; i++) this.send('candle', { x: p.x + rr(-.5, .5), y: p.y + rr(-.4, .4), z: p.z + .4 }, this.pickOf(8, i, p) || f, q.v, { v: 4, wait: .25 + i * .22, i }); this.G.snd.play('fire', .35); });
  // Nobody Rings It
  lay('harmed', function (old) { old(); const q = this.has('quietbell'), G = this.G, p = G.a.pos; if (!q || G.save.hp <= 0 || !this.ready('qbell', 4)) return; G.snd.play('bell_low', .7) || G.snd.play('bell', .7); this.ring(p, 4.4, [1, .88, .60], .55); G.magic?.wave(p.x, p.y, p.z, { kind: 'dust', r0: .6, r1: 4.2, h: .7, t: .5 }); G.shake(.2); this.near(4.2, f => { this.strike(f, q.v, 3); if (!gone(f) && small(f)) f.stun?.(.7); }); });
  // Uncle's Field
  lay('hurt', function (old) { const d = old(), q = this.has('deadwillow'), G = this.G, p = G.a.pos; if (!q || d <= 0 || this.still < .7) return d; if (this.ready('willow', .6)) { G.snd.play('robefall', .5); G.magic?.play('dustring', p.x, p.y, p.z, { s: 1.2 }); for (let i = 0; i < 7; i++) G.fx.one(p.x + rr(-.5, .5), p.y + rr(-.4, .4), p.z + rr(.1, .9), { shape: SOFT, c: [.56, .66, .34], add: 0, a: .9, s: .10, s1: .03, life: .7, vz: rr(.3, 1) }); } return d * (1 - q.v); });
  // Handle With Care, The Last Rent
  lay('landed', function (old, f, dmg, crit, skill) {
    old(); const G = this.G, a = G.a.pos; let q; if (skill) return;
    if ((q = this.has('slowglass')) && this.every('slow9', 6) && !gone(f)) { const c = f.center(), v = q.v; G.snd.play('glasstap', .6); G.fx.one(c.x, c.y, c.z, { shape: RING, c: [1, .70, .34], a: .7, s: .9, s1: .2, ease: 1, life: 1.1 }); G.after(1.1, () => { const d = f.removed ? c : f.center(), g = f.a.pos; G.snd.play('glassbreak', .7); G.magic?.shards(d.x, d.y, g.z + .2, { n: 9, r: 1.3, h: .9, t: .4, kind: 'glass', out: 1, c: [1, .52, .20] }); this.pop({ x: d.x, y: d.y, z: g.z }, 2.3, v, 'sparkburst', 1.7); }); }
    if ((q = this.has('lastanchor')) && this.every('anchor9', 7)) { G.snd.play('chainwhirl', .6) || G.snd.play('greatswing', .6); G.magic?.arc({ x: a.x, y: a.y, z: a.z + .7, yaw: G.a.yaw, r: 3.8, a0: -3.1, a1: 2.9, t: .4, kind: 'stone', a: .85, w: 1 }); G.shake(.25); this.near(3.9, g => { this.strike(g, q.v, 0); if (gone(g) || !small(g)) return; const x = a.x - g.a.pos.x, y = a.y - g.a.pos.y, l = Math.hypot(x, y) || 1; if (l > 1.3) g.a.kb.set(x / l * 8, y / l * 8, 0); }); }
  });
  // Somewhere Else
  lay('cast', function (old, id) { const G = this.G, was = G.cds[id] || 0, r = old(), q = this.has('mothtrain'), p = G.a.pos; if (!q || (G.cds[id] || 0) <= was + .31 || !this.ready('train9', 6)) return r; G.snd.play('moths', .7) || G.snd.play('gust', .5); for (let i = 0; i < 22; i++) { const e = rr(0, 6.28), d = rr(.3, 1.6); G.fx.one(p.x + Math.cos(e) * d, p.y + Math.sin(e) * d, p.z + rr(.3, 1.8), { shape: SOFT, c: [.90, .88, 1], a: .7, s: rr(.10, .2), s1: .02, life: rr(.8, 1.6), vx: Math.cos(e) * 1.4, vy: Math.sin(e) * 1.4, vz: rr(.1, .8) }); } this.near(5.5, f => this.hold(f, .12, q.v)); return r; });
}

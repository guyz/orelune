// What a companion does, one thing each. The hound warns, the goat carries, the raven finds, the otter fishes.
// A gift answers true while the animal is busy with it and moves by itself. Nothing here starts in a fight or keeps her waiting.
import { FISH } from '../../fish.js';
import { wet } from '../../life.js';
import { roomy } from '../../loot_table.js';
import { PUFF, EMBER } from '../../fx.js';
import { SAYS } from './words.js';
import { hyp, clamp, yawTo, rr, pick, sin, cos } from './herd.js';
const WATER = { land: 'river', rise: 'tarn', fen: 'marsh', coast: 'river', umbrel: 'canal' }, ROOM = 12;
export class Gifts {
  constructor(P) { this.P = P; this.G = P.G; this.H = P.herd; this.t = 0; this.next = {}; this.seen = new WeakSet(); }
  due(k) { return this.G.time > (this.next[k] ?? 0); }
  wait(k, s) { this.next[k] = this.G.time + s; }
  // the bag has more room while the goat is with her
  pack() { const on = this.P.s.pet === 'goat' ? ROOM : 0; if (on !== this.room) { this.room = on; roomy(on); } }
  tick(f, dt) { if (this.nod(f, dt)) return true; const g = this[f.r.kind]; return g ? !!g.call(this, f, dt) : false; }
  // ---------- something hidden is near (the signs of the caves call G.beasts.point): whoever walks with her looks that way and goes a little towards it. Quietly, and when it has nothing else to do ----------
  point(x, y) { if (!this.P.s.pet || !isFinite(x + y)) return; this.hint = { x, y, zone: this.G.W.zone, till: this.G.time + 40 }; }
  nod(f, dt) {
    const G = this.G, a = G.a.pos, q = f.q, h = this.hint, n = f.nod9; if (G.fightT > 0) { if (n) { f.nod9 = null; f.go = 1; } return false; }
    if (n) { n.t += dt; const d = hyp(n.x - q.pos.x, n.y - q.pos.y); if (n.t > 4.2 || hyp(a.x - q.pos.x, a.y - q.pos.y) > 8) { f.nod9 = null; f.go = 1; return false; } if (n.t < 1.5 && d > 2 && hyp(n.x0 - q.pos.x, n.y0 - q.pos.y) < 2.6) this.H.steer(f, n.x, n.y, 2.2, dt, 1); else { this.H.stand(f, dt, yawTo(n.x - q.pos.x, n.y - q.pos.y)); q.does = f.r.kind === 'otter' && f.v < .1 ? 'sit' : 'alert'; f.t = 1; } return true; }
    if (!h) return false; const d = hyp(h.x - a.x, h.y - a.y); if (h.zone !== G.W.zone || G.time > h.till || d > 30) { this.hint = null; return false; } if (this.P.saddle.on || G.ui.talking || f.catch9 || f.warn || f.trip > 0 || f.go > 1 || d < 2) return false;
    if (f.r.kind === 'raven') { if (!f.on9) return false; this.hint = null; const k = Math.min(1, 7 / d), x = a.x + (h.x - a.x) * k, y = a.y + (h.y - a.y) * k; f.on9 = 0; f.trip = 7; q.circle(x, y, G.W.z(x, y, a.z) + 3, 1.3, 3.4); return true; }
    this.hint = null; f.nod9 = { x: h.x, y: h.y, x0: q.pos.x, y0: q.pos.y, t: 0 }; return true;
  }
  // ---------- the hound: stops, looks at it and barks, before whatever it is has noticed her ----------
  hound(f, dt) {
    const G = this.G, a = G.a, q = f.q; if (f.warn) { const w = f.warn; w.t -= dt; if (w.t < 0 || G.fightT > 0) { f.warn = null; f.go = 1; return false; } this.H.stand(f, dt, yawTo(w.x - q.pos.x, w.y - q.pos.y)); q.does = 'alert'; f.t = 1; if (w.n && w.t < w.n * .55) { w.n--; this.H.say('bark', .5, q.pos); } return true; }
    if ((this.t -= dt) > 0) return false; this.t = .35; if (G.fightT > 0 || !this.due('hound') || this.P.saddle.on) return false; let b = null, m = 17; for (const e of G.foes) { if (e.dead || e.ally || e.hunt || this.seen.has(e) || !(e.hidden || e.st === 'idle' || e.st === 'sleep') || Math.abs(e.a.pos.z - a.pos.z) > 3.2) continue; const d = hyp(e.a.pos.x - a.pos.x, e.a.pos.y - a.pos.y); if (d < m) { m = d; b = e; } }
    if (!b) return false; const p = b.a.pos; for (const e of G.foes) if (hyp(e.a.pos.x - p.x, e.a.pos.y - p.y) < 7) { this.seen.add(e); if (!e.dead && !e.ally) G.fx.decal('ring', e.a.pos.x, e.a.pos.y, e.a.r + .55, { z: e.a.pos.z + .14, c: [.30, .86, .80, .8], life: 4.5, fade: .5 }); }
    this.wait('hound', 9); f.warn = { x: p.x, y: p.y, t: 1.7, n: 2 }; this.H.say('bark', .6, q.pos); const s = this.P.s; if (!s.warned) { s.warned = 1; G.ui.toast(`${this.P.name('hound')} smells something`, 'quest'); } return true;
  }
  // ---------- the goat: twelve more finds in its bags, and one red flask for when hers are gone ----------
  goat(f) { const G = this.G, s = G.save; if (s.flask > 0 || s.hp > G.maxHp * .7 || G.fightT > 0 || !this.due('goat') || f.go || G.ui.talking) return false; this.wait('goat', 420); s.flask++; this.H.cry(f); G.snd.play('item'); G.ui.toast(`${this.P.name('goat')} had one more red flask`, 'flask'); G.store(); return false; }
  // ---------- the raven: flies to what is hidden and circles over it ----------
  hidden() { const G = this.G, a = G.a.pos, done = this.P.s.shown ||= {}; let b = null, m = 48; for (const c of G.chests) { if (c.open || G.save.chest?.[c.id] || c.zone !== G.W.zone || (done[c.id] || 0) > 2) continue; const d = hyp(c.x - a.x, c.y - a.y); if (d > 9 && d < m) { m = d; b = c; } } return b; }
  raven(f) {
    const G = this.G, q = f.q, s = this.P.s; if (G.fightT > 0 || this.P.saddle.on || !f.on9 || !this.due('raven') || G.ui.talking) return false; if (this.next.raven === undefined) { this.wait('raven', 14); return false; } const c = this.hidden();
    if (c) { this.wait('raven', 75); s.shown[c.id] = (s.shown[c.id] || 0) + 1; f.on9 = 0; f.trip = 16; q.circle(c.x, c.y, (c.z ?? G.W.z(c.x, c.y)) + 3.4, 2.2, 7); this.H.say('crow', .5); const d = hyp(c.x - G.a.pos.x, c.y - G.a.pos.y); G.fx.decal('ring', c.x, c.y, 1.1, { z: (c.z ?? G.W.z(c.x, c.y)) + .14, c: [.30, .86, .80, .7], life: 16, fade: .6 }); if (!s.pointed) { s.pointed = 1; G.ui.toast(`${this.P.name('raven')} has seen something. Follow it`, 'quest'); } void d; return true; }
    if (!this.due('find')) { this.wait('raven', 20); return false; } if (this.next.find === undefined) { this.wait('find', 150); return false; } this.wait('find', 480); this.wait('raven', 30); const n = Math.round(rr(6, 11) + G.save.lvl); G.save.coins += n; q.caw(1); this.H.say('crow', .4); G.snd.play('coin'); G.ui.toast(`+${n} coins`, 'coin'); G.ui.bubble(G.a, pick(SAYS.find)); G.store(); return false;
  }
  // ---------- the otter: slips into the next water and comes back with a fish ----------
  otter(f, dt) {
    const G = this.G, q = f.q, c = f.catch9, a = G.a; if (c) {
      c.t += dt; if (G.fightT > 0 || G.going) { this.dry(f); return false; } const d = hyp(c.x - q.pos.x, c.y - q.pos.y);
      if (c.st === 'to') { this.H.steer(f, c.x, c.y, clamp(d * 2, 1.2, 5), dt, 0); if (d < .35 || c.t > 5) { c.st = 'in'; c.t = 0; f.under = 1; this.splash(c); this.wait('otter', 330); } return true; }
      if (c.st === 'in') { f.v = 0; if (c.t > .6 && c.t < 2.6 && Math.random() < dt * 5) G.fx.one(c.x + rr(-.7, .7), c.y + rr(-.5, .5), c.z + .05, { shape: PUFF, c: [.86, .94, 1], a: .6, add: 0, s: .05, s1: .12, life: .6, vz: .4 }); if (c.t > 3.2) { f.under = 0; c.st = 'back'; c.t = 0; this.splash(c); } return true; }
      const e = hyp(a.pos.x - q.pos.x, a.pos.y - q.pos.y); this.H.steer(f, a.pos.x, a.pos.y, clamp(e * 2, 1.2, 7), dt, c.t > .8 ? 1 : 0); if (e < 1.2 || c.t > 6) { f.catch9 = null; f.go = 0; f.t = 2; this.fish(f); } return true;
    }
    if (G.fightT > 0 || this.P.saddle.on || !this.due('otter') || G.ui.talking || G.fishing?.on || f.go) return false; if (this.next.otter === undefined) { this.wait('otter', 8); return false; } this.wait('otter', 2.5); const w = WATER[G.W.zone]; if (!w) return false; const p = q.pos; let b = null, m = 9; for (let i = 0; i < 40; i++) { const u = i * 2.4, d = 1 + i * .2, x = p.x + cos(u) * d, y = p.y + sin(u) * d, z = wet(x, y); if (z === null || d > m || Math.abs(z - p.z) > 1.6) continue; m = d; b = { x, y, z }; } if (!b) return false; f.catch9 = { ...b, st: 'to', t: 0 }; return true;
  }
  dry(f) { f.catch9 = null; f.under = 0; f.go = 1; }
  splash(c) { const G = this.G; this.H.say('plip', .8, c); G.fx.burst({ x: c.x, y: c.y, z: c.z + .05 }, 12, { shape: PUFF, c: [.88, .95, 1], a: .8, add: 0, v: 1.5, up: 2.2, g: 6, s: .05, s1: .1, life: .6 }); }
  fish(f) {
    const G = this.G, w = WATER[G.W.zone], L = FISH.filter(q => q.water === w && !q.night && q.coins), k = pick(L); if (!k) return; const S = G.save, seen = (S.fish ||= {}).seen ||= {}, e = seen[k.id] ||= { n: 0, best: 0 }; e.n++; e.best = Math.max(e.best, Math.round(rr(k.cm[0], (k.cm[0] + k.cm[1]) / 2))); S.coins += k.coins; S.hp = Math.min(G.maxHp, S.hp + G.maxHp * .2); const h = f.q.pos; G.fx.burst({ x: h.x, y: h.y, z: h.z + .5 }, 8, { shape: EMBER, c: [.7, .9, 1], v: .9, up: 1.4, g: 2, s: .05, life: .7 }); G.snd.play('coin'); G.ui.toast(`${k.name} from ${this.P.name('otter')}: +${k.coins} coins`, 'coin'); G.store(); void sin;
  }
}

// A great beast that shows itself: before anybody goes for it, it stands in its land, breathes, and lets people look at it. When the hunt begins, chase.js takes it over in the same place.
// index.js makes one Lair. It asks the part which beast has shown itself (part.seen), so nobody has to call it.
import { LEAN } from '../../shelf.js';
import { PUFF } from '../../fx.js';
import { Shy } from './shy.js';
import { beast } from './beasts.js';
import { Field } from '../cold/clash/field.js';
const hyp = Math.hypot, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), rr = (a, b) => a + (b - a) * Math.random(), NEAR = 46, FAR = 58;
export class Lair {
  constructor(G, part) { this.G = G; this.part = part; this.b = null; this.busy = 0; this.over = ''; G.extras.push(this); }
  get key() { const b = this.part.seen; return b && b.zone === this.G.W.zone ? b : null; }
  tag(b) { return b.key + (b.day ?? ''); }
  // where it stands, for whoever begins the hunt. After that this file lets go of it
  here(key) { const q = this.b; return q && q.D.key === key ? { x: q.x, y: q.y, yaw: q.B.yaw, shown: q.body.fade > .6 } : null; }
  tick(G, dt) {
    const b = this.key, me = G.a.pos, q = this.b, on = this.part.stage.on; if (q && (!b || b.key !== q.D.key || q.zone !== G.W.zone || hyp(q.x - me.x, q.y - me.y) > FAR)) { this.free(); return; }
    if (!q) { if (b && !on && !this.busy && G.playing && !G.film && this.tag(b) !== this.over && !(this.rest > G.time) && hyp(b.x - me.x, b.y - me.y) < NEAR) this.come(b); return; } if (on) return; this.live(q, dt);
  }
  async come(b) {
    const G = this.G, D = beast(b.key), zone = b.zone; if (!D) return; this.busy = 1; try {
      const [{ Chase, PARTS }, { Body }, { Loose, Moths }] = await Promise.all([import('./chase.js'), import('./body.js'), import('./loose.js')]), { model, bits } = await Chase.warm(G, b.key); if (G.W.zone !== zone || this.b || this.part.stage.on) return; const s = new Field(G).find(b.x, b.y, 1), body = new Body(G, D, model), z = G.W.z(s.x, s.y, G.a.pos.z + .5);
      const q = { D, zone, x: s.x, y: s.y, z, body, B: { yaw: ((b.day || 0) * 1.7 % 1.8) - .9, vx: 0, vy: 0, air: 0 }, cry: rr(4, 9) }; body.fade = 0; G.S.add(body.a.root); if (D.key === 'hart') { q.loose = new Loose(G, bits, PARTS.hart); q.moths = new Moths(LEAN ? 60 : 110); } this.b = q; if (G.folks && !G.folks.ring) G.folks.ring = q.ring = { x: q.x, y: q.y, r: D.r + D.long * .8 + .6 };
    } catch (e) { console.error('lair', e); this.rest = G.time + 20; } finally { this.busy = 0; }
  }
  live(q, dt) {
    Shy.of(this.G).hold('lair', q.x, q.y); const G = this.G, D = q.D, b = q.body, a = b.a, me = G.a.pos, d = hyp(q.x - me.x, q.y - me.y); q.z = G.W.z(q.x, q.y, q.z + .5); if (b.fade < 1) b.fade = Math.min(1, b.fade + dt * .9); const f = G.focus, w = (G.wide || 22) / 2 + 7, seen = Math.abs(q.x - f.x) < w && Math.abs(q.y - f.y) < w; a.root.visible = seen; if (seen) { b.tick(dt, q.B, q.x, q.y, q.z, {}); if (b.doing !== 'still') b.act('still', 5); if (q.moths) q.moths.tick(dt, { at: { x: q.x, y: q.y, z: a.pos.z }, yaw: q.B.yaw, put: (...v) => q.loose.put(...v) }); } if (q.loose) q.loose.show();
    // a call from time to time, the louder the nearer. Dust falls out of the old coat
    if ((q.cry -= dt) < 0) { q.cry = rr(11, 22); G.snd.play(D.cry, .32 * clamp(1.2 - d / 34)); if (seen) G.fx.burst({ x: q.x, y: q.y, z: q.z + D.tall * .4 }, 5, { shape: PUFF, c: [.7, .66, .58], a: .3, add: 0, v: .8, up: .3, g: .6, s: .16, s1: .5, life: 1.4, r: D.r }); }
    // nobody walks through it. A blow against it begins the hunt
    const s = Math.sin(q.B.yaw), c = -Math.cos(q.B.yaw), x = me.x - q.x, y = me.y - q.y, l = clamp(x * s + y * c, -D.long, D.long), nx = x - s * l, ny = y - c * l, n = hyp(nx, ny) || .01, R = D.r + .42; if (n < R && Math.abs(me.z - q.z) < 4) { me.x += nx / n * (R - n); me.y += ny / n * (R - n); }
    const h = G.a.act, to = Math.atan2(q.x + s * l - me.x, -(q.y + c * l - me.y)), aim = h && Math.abs(Math.atan2(Math.sin(to - G.a.yaw), Math.cos(to - G.a.yaw))) < 1.2; /* every weapon has blows of its own, and all of them carry arm */ if (n < R + 1.5 && aim && b.fade >= 1 && (h.arm || /sweep|slam|spin|thrust|lunge/.test(h.name)) && !(q.told > G.time) && G.playing) { q.told = G.time + 6; this.part.begin(D.key); }
  }
  // the hunt has been won: this one does not come again
  won(key) { const b = this.key; if (b && b.key === key) this.over = this.tag(b); }
  // the other lands and films empty the picture
  clear() { if (this.b && this.b.zone !== this.G.W.zone) this.free(); }
  free() { const q = this.b, G = this.G; if (!q) return; this.b = null; G.shy9?.release('lair'); q.body.free(); q.loose?.free(); if (G.folks?.ring === q.ring) G.folks.ring = null; this.rest = G.time + 5; }
}

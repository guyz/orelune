// Hunting grounds: more creatures in the emptier parts of the old lands, and four kinds that are smaller kin of ones she knows. Strengths and places are in wild.js, which a simulation can read without a page.
// A pack is there when she comes near and is given back when she has left, so a phone never carries more than a few. A slain pack comes back after some minutes.
import { FOES } from '../../foes.js';
import { tint } from '../../well_foes.js';
import { KIN, PACKS, BACK } from './wild.js';
const hyp = Math.hypot, NEAR = 30, SEEN = 17, GONE = 42;
export class Grounds {
  constructor(G) { this.G = G; this.out = new Map(); this.rest = {}; this.t = 0; }
  // the kin's body, with its own size and strength
  put(k, zone, x, y) {
    const G = this.G, K = KIN[k], like = K?.like || k, D = FOES[like]; if (!D || !G.models[D.model]) return null; if (!K) return G.spawn(like, x, y, { respawn: 0 });
    const s = K.size, n = K.at[zone], r = Math.max(.34, D.r * (.35 + .65 * s)); let f = null;
    FOES[like] = { ...D, name: K.name, scale: D.scale * s, r, tag: D.tag * s, mid: (D.mid || 1) * s, hp: n[0], dmg: n[1], xp: n[2], sp: K.sp || D.sp, aggro: K.aggro || D.aggro, coins: 1, flask: n[3] ?? .08, tough: K.tough ?? D.tough };
    try { f = G.spawn(like, x, y, { respawn: 0 }); } finally { FOES[like] = D; } if (f) { f.wild9 = k; if (K.coat) this.coat(f, K.coat, 0); } return f;
  }
  // on a phone its colours may still be on their way from the file. Then it gets its coat a moment later
  coat(f, c, n) { try { tint(f, c); } catch (e) { console.error('coat', c, e); return; } if (f.tinted !== c && n < 6) this.G.after(.8, () => { if (!f.removed && !f.dead) this.coat(f, c, n + 1); }); }
  // nothing new comes while something else has the floor: a film, a talk, a great fight
  quiet() { const G = this.G; return G.film || G.cine || G.going || G.bossFoe || G.a.dead || G.more?.parts?.beasts?.stage.on || G.ui.talking; }
  tick(dt) {
    if ((this.t -= dt) > 0) return; this.t = .5; const G = this.G, z = G.W.zone, p = G.a.pos, now = G.time, LEAN = G.lean || matchMedia('(pointer: coarse)').matches;
    for (const [q, L] of this.out) {
      const left = L.filter(f => !f.dead && !f.removed); if (q.z !== z) { this.out.delete(q); continue; }
      if (!left.length) { this.out.delete(q); this.rest[q.id] = now + BACK; continue; }
      if (left.every(f => hyp(f.a.pos.x - p.x, f.a.pos.y - p.y) > GONE)) { for (const f of left) G.remove(f); this.out.delete(q); if (left.length < L.length) this.rest[q.id] = now + BACK * .5; }
    }
    if (this.quiet() || (G.save.stage || 0) < 3) return;
    for (const q of PACKS) {
      if (q.z !== z || this.out.has(q) || (this.rest[q.id] || 0) > now || this.out.size >= (LEAN ? 2 : 4)) continue; const d = hyp(q.x - p.x, q.y - p.y); if (d > NEAR || d < SEEN) continue;
      const L = []; for (const [k, x, y] of q.who) { const v = G.W.slide({ x: q.x + x, y: q.y + y, z: G.W.z(q.x + x, q.y + y) }, .6), f = this.put(k, z, v.x, v.y); if (f) L.push(f); } if (L.length) { this.out.set(q, L); return; }
    }
  }
  clear() { const G = this.G; for (const L of this.out.values()) for (const f of L) if (!f.removed && G.foes.includes(f)) G.remove(f); this.out.clear(); }
}

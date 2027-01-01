// The corner of Dobb's field where the animals stand that do not walk with her. He did not offer it. They were there one morning, and he has put out water.
import { RIDE, WAY, hyp, yawTo, V } from './herd.js';
import { Kit } from '../../quests_kit.js';
export const AT = { x: 9.2, y: -38.6 }, SPOT = { hound: [-1.9, .1, .5], goat: [1.5, -.6, -.5], raven: [-.3, 1.0, 0], otter: [-.3, -.9, .6], pony: [3.4, -2.6, -.9], stag: [-2.6, -2.6, .9] };
export class Home {
  constructor(P) { this.P = P; this.G = P.G; this.out = {}; }
  clear() { for (const k in this.out) this.drop(k); this.kit?.clear(); this.kit = null; }
  drop(k) { const r = this.out[k]; if (!r) return; delete this.out[k]; if (r.f) r.f.here = 0; }
  // who stands here: everybody who is hers and neither walks with her nor was whistled for
  who() { const P = this.P, s = P.s; return Object.keys(s.L).filter(k => k !== s.pet && !(RIDE[k] && P.m.st && P.m.k === k) && P.saddle.r?.kind !== k); }
  tick(dt) {
    const G = this.G, P = this.P, H = P.herd, a = G.a.pos, near = G.W.zone === 'land' && hyp(a.x - AT.x, a.y - AT.y) < 34; if (!near || !Object.keys(P.s.L).length) { if (this.kit) this.clear(); return; } if (!this.kit) { const K = this.kit = new Kit(G); K.put('t_fishpail', AT.x + .6, AT.y - 1.9, { s: 1.9 }); K.put('t_fishpail', AT.x + 1.25, AT.y - 2.2, { s: 1.7, yaw: 1 }); K.put('penfence', AT.x - .4, AT.y - 4.4, { s: 1.1, yaw: .04 }); } this.kit.tick(dt); const L = this.who(); for (const k in this.out) if (!L.includes(k)) this.drop(k);
    for (const k of L) { let r = this.out[k]; if (!r) { const o = P.s.L[k]; r = this.out[k] = { kind: k, coat: o.coat || 0, tack: 0, bags: 0, size: 1 }; } if (!r.f) { if (!H.packs[k]?.p) { H.model(k); continue; } const q = SPOT[k], X = AT.x + q[0], Y = AT.y + q[1], g = H.ok(X, Y, undefined, .3) ? { x: X, y: Y } : H.around(X, Y, .4, 3) || { x: X, y: Y }; r.at = [g.x, g.y]; H.make(r, g.x, g.y, q[2]); } const f = r.f; f.t -= dt; f.face = hyp(a.x - f.q.pos.x, a.y - f.q.pos.y) < 4 ? G.a.pos : null; if (!H.shove(f, dt)) { const [x, y] = r.at, d = hyp(x - f.q.pos.x, y - f.q.pos.y); if (d > (f.go ? .3 : 1.2)) { f.go = 1; H.steer(f, x, y, Math.min(2, d * 1.4), dt); } else { f.go = 0; H.stand(f, dt, undefined, 1); } } }
  }
  uses(add) { const P = this.P; if (!this.kit) return; for (const k in this.out) { const f = this.out[k].f; if (!f || f.fade < .5) continue; const p = f.q.pos; add(p.x, p.y, RIDE[k] ? 2.4 : 1.7, RIDE[k] ? `Ride ${P.name(k)}` : `Take ${P.name(k)} along`, () => RIDE[k] ? this.ride(k) : this.swap(k), { z: p.z }); } }
  swap(k) { const P = this.P, f = this.out[k].f, p = f.q.pos.clone(), y = f.q.yaw; P.take(k); const r = P.rec(k); P.herd.free(this.out[k]); delete this.out[k]; P.herd.free(r); const n = P.herd.make(r, p.x, p.y, y); if (n) { n.fade = 1; P.herd.joy(n); } }
  ride(k) { const P = this.P, f = this.out[k].f, p = f.q.pos.clone(), y = f.q.yaw; P.s.mount = k; P.away(); P.herd.free(this.out[k]); delete this.out[k]; const r = P.rec(k); P.herd.free(r); const n = P.herd.make(r, p.x, p.y, y); if (!n) return; n.fade = 1; P.m = { st: 'wait', k, t: 0, rest: 60 }; P.saddle.up(r); void yawTo; void WAY; void V; }
}

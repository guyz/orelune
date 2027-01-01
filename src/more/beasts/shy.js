// The small animals of a land hide while a great beast stands near, and during a hunt for it. They come back when it is over and the user has gone a little way.
// People who wait there for the others would be bitten all the time otherwise. In the Night Garden the dark does not drain them there either.
const hyp = Math.hypot;
export class Shy {
  // one for the whole page: the standing beast (lair.js) and the hunt (chase.js) both hold it
  static of(G) { if (!G.shy9) { G.shy9 = new Shy(G); G.extras.push(G.shy9); } return G.shy9; }
  constructor(G) { this.G = G; this.hid = new Map(); this.by = new Map(); this.t = 0; }
  // who: any name. all: also those that are fighting the user right now
  hold(who, x, y, r = 18, all = 0) { if (this.by.has(who)) return; this.by.set(who, { x, y, r, all }); this.t = 0; const G = this.G, P = G.W.place; this.visit = G.visit; if (P && (P.posts || P.warm) && !this.warm) { const w = [x - (P.ox || 0), y, r, G.W.z(x, y, G.a.pos.z + 1)], L = P.warm ||= []; L.push(w); this.warm = () => { const i = L.indexOf(w); if (i >= 0) L.splice(i, 1); this.warm = null; }; } }
  release(who) { this.by.delete(who); this.off = this.G.time; if (!this.by.size) this.warm?.(); }
  tick(G, dt) {
    for (const [f, h] of this.hid) if (h.k > 0) { h.k = Math.max(0, h.k - dt * 1.6); f.a.mat.uniforms.uFade.value = h.k; if (!h.k) { f.a.root.visible = false; if (f.a.shade?.m) f.a.shade.m.visible = false; } }
    if ((this.t -= dt) > 0) return; this.t = .25;
    if (this.by.size) { for (const { x, y, r, all } of this.by.values()) for (const f of [...G.foes]) { if (f.S || f.dead || f.alone || f.ally || f.D?.boss || G.bossFoe === f || !f.a?.pos) continue; const d = hyp(f.a.pos.x - x, f.a.pos.y - y); if (d < r && (all || d < 9 || !/chase|attack|stagger|roar/.test(f.st))) this.hide(f); } return; }
    if (!this.hid.size) return; const p = G.a.pos, late = G.time - (this.off || 0) > 60; for (const [f] of [...this.hid]) { const h = f.home || f.a.pos, d = hyp(h.x - p.x, h.y - p.y); if (d > 17 || late && d > 12) this.show(f); }
  }
  hide(f) { const G = this.G, i = G.foes.indexOf(f); if (i < 0) return; G.foes.splice(i, 1); G.ui.untag?.(f); this.hid.set(f, { k: f.a.root.visible ? 1 : .001 }); }
  show(f) { const G = this.G; this.hid.delete(f); if (f.removed || f.dead) return; f.st = 'idle'; f.cd = Math.max(f.cd || 0, 1.5); if (f.home) f.a.pos.set(f.home.x, f.home.y, G.W.z(f.home.x, f.home.y, f.home.z ?? f.a.pos.z)); f.a.chains?.forEach(c => { c.p = null; }); f.a.want?.set(0, 0, 0); f.a.act = null; f.a.mat.uniforms.uFade.value = 1; f.a.root.visible = true; if (f.a.shade?.m) f.a.shade.m.visible = true; G.foes.push(f); }
  // before the user comes to a land the game removes all its animals. The hidden ones go back into its list for that. It also calls this when somebody was held for too long: then nobody arrives anywhere, and they stay hidden
  clear() { if (this.visit === this.G.visit) return; this.visit = this.G.visit; for (const f of [...this.hid.keys()]) this.show(f); this.by.clear(); this.warm?.(); }
}

// What stands in the lands at a hidden place: the mouths of the caves that have been found, and the things one can look at, such as a cairn, a cold kiln or a nesting box. A land that was given back gets them again.
import { pack } from '../../load.js';
const KIND = { 2: 'cv_mouthroot', 6: 'cv_hatch' }, LATE = /^hd_(panes|shell|oven|dial|well|drain|crate|bales|salt|float|watch|antlers|lamp|loft)/, LIT = { hd_lamp: [.31, -.1, 1.4], hd_grave: [0, -.1, .8] }, SOFT9 = /hd_(claypit|herbs|rambed|peat|drain|float|roothole|trunks)/;
export const mouthOf = n => KIND[n] || 'cv_mouth';
export class Doors {
  constructor(G) { this.G = G; this.t = 0; this.L = new Map(); this.K = {}; }
  // the pieces of one file, fetched when something of it is needed for the first time
  kit(f) { const K = this.K; if (K[f]) return K[f] === 1 ? null : K[f]; K[f] = 1; pack('more/cave_' + f).then(M => { for (const k in M) this.G.W.kit[k] = M[k]; K[f] = M; }).catch(e => { K[f] = null; console.warn('hidden places', e.message); }); return null; }
  // list: [id, model, x, y]. Puts up what is missing near her
  look(list) {
    const G = this.G, W = G.W, z = W.zone, g = W[z]; if (!g || z === 'cave') return; const p = G.a.pos;
    for (const [id, n, x, y] of list) {
      if (Math.hypot(x - p.x, y - p.y) > 42) continue; const old = this.L.get(id); if (old?.g === g && old.m.parent === g && old.n === n) continue; const cv = n.startsWith('cv_'), K = this.kit(cv ? 'c' : LATE.test(n) ? 'e' : 'd'); if (!K || !W.kit[n]) continue;
      const m = W.piece(n), up = cv ? .5 : .35; m.position.set(x, y + up, W.z(x, y)); g.add(m); if (old && old.g === g) old.m.removeFromParent(); this.L.set(id, { g, m, x, y, n }); if (old?.g === g && old.n === n) continue;
      if (cv) for (const [a, b, r] of [[-1.15, 1, .75], [1.15, 1, .75], [0, 1.5, .9]]) W.block(x + a, y + up + b, r); else if (!SOFT9.test(n)) W.block(x, y + up + .15, .7);
    }
  }
  tick(dt, list) {
    const G = this.G; if ((this.t -= dt) < 0) { this.t = .4; if (!G.going) this.look(list()); } const p = G.a.pos; for (const d of this.L.values()) { if (!d.m.parent || !d.g.visible || Math.hypot(d.x - p.x, d.y - p.y) > 24) continue; const l = d.n.startsWith('cv_') ? [1.05, -.65, 1.1] : LIT[d.n]; if (l) G.fx.halo?.(d.m.position.x + l[0], d.m.position.y + l[1], d.m.position.z + l[2], .42, [1, .66, .30], .30); }
  }
}

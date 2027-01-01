// Who stands where while the town gets ready for the night. People of the valley really go there (their place is moved, and given back later), so that arrows and talks find them. Friends from other
// places have their home elsewhere. Here they get a body of their own (../folks.js) while she is near, and it is given back when she walks away
import { folksOf } from '../folks.js';
import { GATES, OUTER, KEYS } from './night/gates.js';
import { PAIRS, FRIENDS5 } from './rules.js';
import { LEAN } from '../../shelf.js';
import { yawTo } from '../../game.js';
const hyp = Math.hypot, NEAR = LEAN ? 21 : 26, FAR = NEAR + 9, MOST = LEAN ? 5 : 9, HOME = ['captain', 'iseul', 'sorin', 'farmer', 'muryeong'];
// around the Hearth, in the order in which they come
const RING = { hesk: [109.0, -7.4], merrit: [115.8, -5.0], tamsin: [104.9, -2.2], bram: [116.8, -1.6], orsel: [103.7, -4.0], elsby: [117.7, -3.7], sable: [118.6, -.1], captain: [111, -8.8], farmer: [107.2, -7.0], sorin: [105.6, -6.9], iseul: [115.0, -7.0], muryeong: [113.4, -7.4] };
export class Posts {
  constructor(part) { this.P = part; this.G = part.G; this.L = []; this.had = new Map(); this.dirty = 1; this.in = new Set(); this.t = 0; }
  // the list for the step that is due: [who, x, y, where to look]
  list() {
    const s = this.P.s, n = s.n, L = []; if (s.done) return L; const ring = id => L.push([id, ...RING[id], yawTo(0, -1)]), two = (k, ids) => { const g = GATES[k], f = g.from[0]; ids.forEach((id, i) => { const q = k === 'great' ? RING[id] : g.stand[i % g.stand.length]; const x = q[0] + (k === 'great' ? 0 : i * .2), y = q[1]; L.push([id, x, y, yawTo(f.x - x, f.y - y)]); }); };
    if (n === 3) L.push(['captain', 122.6, 67.6, yawTo(0, 1)]); if (n === 5) for (const f of FRIENDS5) if (s.got?.[f[0]]) ring(f[0]);
    if (n === 6) for (const id of ['captain', 'hesk', 'merrit', 'tamsin', 'bram', 'orsel', 'elsby', 'sable']) ring(id);
    if (n === 9 && s.night) { for (const id of this.P.last()) ring(id); return L; } // whoever still stands has gone to the Hearth
    if (n >= 7 && s.pairs) { for (const k of KEYS) two(k, PAIRS[s.pairs[k]].ids); const g = GATES[s.gate]; L.push(['captain', g.rest[0] - 1.1, g.rest[1] + .2, 0], ['muryeong', ...RING.muryeong, 0]); } return L;
  }
  at(id) { return this.L.some(q => q[0] === id); }
  tick(dt) {
    if ((this.t -= dt) > 0 && !this.dirty) return; this.t = .4; const G = this.G, a = G.a.pos, here = this.P.home && !G.film; if (this.dirty) { this.dirty = 0; this.L = this.list(); } if (!here) { this.leave([...this.in]); return; }
    const seen = (x, y) => hyp(x - a.x, y - a.y) < 15 && G.fade < .6, W = new Map(this.L.map(q => [q[0], q]));
    for (const id of HOME) { const p = G.people[id], q = W.get(id); if (!p || id === 'iseul' && G.save.join) continue; const had = this.had.get(id); if (q) { if (had?.x === q[1] && had.y === q[2]) { if (hyp(p.home.x - q[1], p.home.y - q[2]) > .1) this.move(p, q); continue; } if (seen(p.pos.x, p.pos.y)) continue; if (!had) this.had.set(id, { home: { ...p.home }, info: p.info, x: q[1], y: q[2] }); else { had.x = q[1]; had.y = q[2]; } this.move(p, q); } else if (had && !seen(p.pos.x, p.pos.y)) this.back(id); }
    if (this.hush) { this.leave([...this.in]); return; } // in a fight, and in a film, others take care of them
    const L = this.L.filter(q => !HOME.includes(q[0])).map(q => [hyp(q[1] - a.x, q[2] - a.y), q]).sort((p, q) => p[0] - q[0]), want = new Set(); L.forEach(([d, q], i) => { if (i < MOST && d < (this.in.has(q[0]) ? FAR : NEAR)) want.add(q[0]); }); this.leave([...this.in].filter(id => !want.has(id)));
    const F = folksOf(G); for (const id of want) { const q = W.get(id), p = F.get(id); if (!p) continue; const far = p.a && !this.in.has(id); p.to = { x: q[1], y: q[2] }; p.yaw = null; p.goal9 = q[3]; if (!this.in.has(id)) { this.in.add(id); F.need([id]).then(() => { if (p.a && this.in.has(id)) { p.a.pos.set(q[1], q[2], G.W.z(q[1], q[2], 5)); p.a.yaw = p.a.yawT = q[3]; } }); } void far; }
  }
  move(p, q) { const G = this.G; p.posted9 = 1; p.home = { x: q[1], y: q[2], yaw: q[3] }; if (p.info.path) p.info = { ...p.info, path: null }; p.pos.set(q[1], q[2], G.W.z(q[1], q[2], 5)); p.yaw = q[3]; p.chains?.forEach(c => { c.p = null; }); }
  back(id) { const h = this.had.get(id), p = this.G.people[id]; this.had.delete(id); if (!h || !p) return; p.posted9 = 0; p.home = h.home; p.info = h.info; p.pos.set(h.home.x, h.home.y, this.G.W.z(h.home.x, h.home.y)); p.yaw = h.home.yaw; p.chains?.forEach(c => { c.p = null; }); }
  leave(L) { if (!L.length) return; for (const id of L) this.in.delete(id); this.G.folks?.free(L); }
  // a talk with those who have come from far away
  use(add) { const G = this.G, n = this.P.s.n; if (this.hush) return; for (const id of this.in) { const p = G.folks.get(id), a = p?.a; if (a) add(a.pos.x, a.pos.y, 2.5, `Talk to ${p.name}`, () => n >= 7 ? this.P.chat(id, a) : this.P.say([[id, this.P.hello(id)]], null, a), a); } }
  clear() { this.leave([...this.in]); this.dirty = 1; }
}
void OUTER;

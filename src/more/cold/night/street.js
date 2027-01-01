// The five fires of the town, as everybody sees them on every day: the bowls with their fire, what people have laid ready at the gates, and after the night what is broken, until somebody repairs it.
// Lamps that went out are really dark here. The fight (night.js) uses the same pieces and says for its own gate how things stand. It is there only while the switch of the season is on.
import * as T from '../../../../vendor/three.module.js';
import { LEAN } from '../../../shelf.js';
import { bits, load } from './kit.js';
import { dark } from '../../city/town.js';
import { GATES, KEYS, OUTER, FULL } from './gates.js';
const hyp = Math.hypot, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647, FAR = LEAN ? 26 : 34;
const _m = new T.Matrix4(), _p = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'ZYX');
// how many of each piece can be seen at once. size: how large it is in the world
const WANT = { fire1: [2, 1.12], fire0: [2, 1.12], gate0: [2, 1.12], gate1: [2, 1.12], gate2: [2, 1.12], stakes: [12, 1.16], stakes1: [12, 1.16], torch: [8, 1.12], torch0: [8, 1.12], jar: [16, .92], loaves: [12, .92], chest: [8, .92], logs: [16, 1.0], ore: [8, 1.0], wreck: [2, 1.1] };
export const BOWL = 1.12, TOP = 1.16; // where the fire begins over the ground of the bowl, and the basket of a torch
// Lamplight on grass and stones ends softly. The first game draws it in three steps with hard edges, and in a dark town every lamp then stands in a hard round disc. The steps stay, but each one fades. People and creatures keep their clear edges
const STEP = 'float b=flatk<0.&&uKey.w>0.?min(1.,k*1.35):.30*smoothstep(0.,.05,k)+.32*smoothstep(.30,.34,k)+.38*smoothstep(.58,.63,k);', SOFT9 = 'float b=flatk<0.&&uKey.w>0.?min(1.,k*1.35):.30*smoothstep(0.,.42,k)+.32*smoothstep(.16,.56,k)+.38*smoothstep(.42,.86,k);';
export function soften(S) { let n = 0; const done = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) { if (done.has(m)) continue; done.add(m); if (!m.fragmentShader?.includes(STEP) || m.defines && 'FIG' in m.defines) continue; m.fragmentShader = m.fragmentShader.replace(STEP, SOFT9); m.needsUpdate = true; n++; } }); return n; }
class Pieces {
  constructor(G, kit) { this.G = G; this.of = {}; for (const n in WANT) { const k = kit[n]; if (!k) continue; const [N, s] = WANT[n], g = new T.BufferGeometry(); for (const a in k.geo.attributes) g.setAttribute(a, k.geo.attributes[a]); g.setIndex(k.geo.index); const c = new T.InstancedBufferAttribute(new Float32Array(N * 4).fill(1), 4); g.setAttribute('iTint', c); const m = new T.InstancedMesh(g, G.W.mats.plain, N); m.count = 0; m.visible = false; m.layers.enable(1); G.S.add(m); this.of[n] = { m, c, N, s, n: 0 }; } }
  put(n, x, y, z, yaw = 0, o = {}) { const p = this.of[n]; if (!p || p.n >= p.N) return; const s = p.s * (o.s || 1); _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, yaw)); _m.compose(_p.set(x, y, z), _q, _s.set(s * (o.sx || 1), s, s * (o.sz ?? 1))); p.m.setMatrixAt(p.n, _m); const t = o.t || [1, 1, 1, 1]; p.c.setXYZW(p.n, t[0], t[1], t[2], t[3] ?? 1); p.n++; }
  show() { for (const n in this.of) { const p = this.of[n]; p.m.count = p.n; p.m.visible = p.n > 0; if (p.n) { p.m.boundingSphere = null; /* counted anew, so that a close camera knows where they stand */ p.m.instanceMatrix.needsUpdate = true; p.c.needsUpdate = true; } p.n = 0; } }
  hide(on) { for (const n in this.of) this.of[n].m.visible = on && this.of[n].m.count > 0; }
}
export class Street {
  constructor(G) {
    this.G = G; this.C = null; this.kit = null; this.t = 0; this.near = null; this.dirty = 1; this.fight = null; this.off = new Map(); this.posts = new Map(); this.walls = {}; this.ash = []; this.grow = {}; bits().then(k => { this.kit = k; this.pieces = new Pieces(G, k); this.dirty = 1; }).catch(e => console.error('coldnight', e));
    for (const k of OUTER) { const [x, y] = GATES[k].hearth; G.W.block(x, y, 1.22); } this.soft = soften(G.S);
  }
  set(m) { const was = this.C; this.C = m; this.dirty = 1; if (was && was.stage !== 'eve' && m.stage === 'eve') this.grow = {}; }
  clear() { this.dirty = 1; }
  get home() { return this.G.W.zone === 'land'; }
  gate(k) { return this.C?.gates?.find(g => g.key === k); } harm(k, kind) { return (this.C?.harm || []).filter(h => h.at === k && h.kind === kind); }
  // ---------- lamps ----------
  // a street lamp has two lights and a paper shade that glows. All of them belong together
  lamp(x, y) {
    const k = x.toFixed(1) + '_' + y.toFixed(1); let L = this.posts.get(k); if (L) return L; const G = this.G, w = G.W.lamps.land.filter(l => l.tag !== 'fire' && hyp(l.x - x, l.y - y) < 1.7), at = []; const e = new T.Matrix4(); G.W.land.traverse(m => { if (!m.isInstancedMesh || !m.geometry.attributes.iTint || !/lamp|lantern|post/i.test(m.name || m.userData.key || 'lamp')) return; const s = m.geometry.boundingSphere, r = m.geometry.boundingBox; if (r && r.max.z - r.min.z > 6 || m.count > 4000) return; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, e); if (hyp(e.elements[12] - x, e.elements[13] - y) < .5 && (r ? r.max.z > 1.6 : 1)) at.push({ t: m.geometry.attributes.iTint, i, a: m.geometry.attributes.iTint.getW(i) }); } void s; });
    L = { x, y, w: w.map(l => ({ l, i: l.i })), at, k: 1, z: w[0]?.z ?? G.W.z(x, y) + 2.9 }; this.posts.set(k, L); return L;
  }
  // how bright a lamp is, 0 to 1
  shine(x, y, k) { const L = this.lamp(x, y); if (Math.abs(L.k - k) < .01) return L; L.k = k; for (const q of L.w) q.l.i = q.i * k; for (const q of L.at) if (q.a > 0) { q.t.setW(q.i, q.a * k); q.t.needsUpdate = true; } return L; }
  // every lamp that is dark now: harmed ones, and those along the roads before the night
  lamps() {
    const C = this.C || {}, D = new Set(), key = (x, y) => x.toFixed(1) + '_' + y.toFixed(1), F = this.fight, own = F ? new Set(F.g.lamps.map(q => key(...q))) : null; for (const h of C.harm || []) if (h.kind === 'lamp') { const q = this.nearest(h.x, h.y); if (q) D.add(key(...q)); }
    for (const [x, y, r] of C.dark || []) for (const l of this.G.W.lamps.land) if (l.tag !== 'fire' && hyp(l.x - x, l.y - y) < (r || 3)) D.add(key(l.x, l.y)); for (const k of D) if (!own?.has(k)) { const [x, y] = k.split('_').map(Number); this.shine(x, y, 0); this.off.set(k, [x, y]); } for (const [k, [x, y]] of this.off) if (!D.has(k) && !own?.has(k)) { this.shine(x, y, 1); this.off.delete(k); }
  }
  nearest(x, y) { let b = null, w = 1.8; for (const k of KEYS) for (const q of GATES[k].lamps) { const d = hyp(q[0] - x, q[1] - y); if (d < w) { w = d; b = q; } } return b; }
  // ---------- what stands there ----------
  // colliders of gate and stakes, switched on and off
  firm(k, list) { const W = this.walls[k] ||= {}; const g = GATES[k]; const make = (x, y, yaw, w, r) => { const L = [], n = Math.ceil(w * 2 / (r * 1.5)); for (let i = 0; i < n; i++) { const u = -w + r * .7 + (2 * w - r * 1.4) * (n > 1 ? i / (n - 1) : .5); L.push(this.G.W.block(x + Math.cos(yaw) * u, y + Math.sin(yaw) * u, r)); } return L; }; const want = new Set(list); for (const i of want) if (!W[i]) W[i] = i === 0 ? make(...g.gate, 2.75, .42) : make(...g.stakes[i - 1], 1.3, .46); for (const i in W) for (const c of W[i]) c.on = want.has(+i) ? 1 : 0; }
  // the ground of a place, also where a bridge goes over something
  z(x, y, z0) { return this.G.W.z(x, y, z0 + .6); }
  lay() {
    const P = this.pieces, G = this.G; this.dirty = 0; if (!this.home) { P.show(); return; } const f = G.focus, C = this.C || {}, S = this.fight; this.shown = []; for (const k of KEYS) {
      const g = GATES[k], mine = S?.key === k; if (hyp(g.at[0] - f.x, g.at[1] - f.y) > FAR + 14) { if (this.walls[k]) this.firm(k, []); continue; } this.shown.push(k); const z0 = this.z0(k), Z = (x, y) => this.z(x, y, z0), G9 = this.gate(k), have = q => G9?.need?.[q]?.[0] || 0, rnd = dice(17 + KEYS.indexOf(k) * 31), up = [], harm = C.harm || [];
      if (k !== 'great') { const out = mine ? S.F.fire.k <= .02 : !!this.harm(k, 'fire').length; P.put(out ? 'fire0' : 'fire1', ...g.hearth, Z(...g.hearth), .3); }
      // the gate stands in the evening and in the night. Afterwards only what is left of it
      const war = C.stage === 'eve' || C.stage === 'on' || mine, h = this.harm(k, 'gate')[0]; if (g.gate) { const [x, y, a] = g.gate, w = mine ? S.F.walls[0] : null, st = w ? (w.up ? w.hp < .5 ? 1 : 0 : 2) : h ? h.mild ? 1 : 2 : war ? 0 : -1; if (st >= 0) { const q = w?.shake || 0; P.put('gate' + st, x + Math.sin(a) * -q * .12, y + Math.cos(a) * q * .12, Z(x, y), a, { rx: q * .05 }); if (st < 2) up.push(0); } }
      const wall = Math.min(1, have('wood') / FULL.wood) * (.66 + .34 * Math.min(1, have('ore') / FULL.ore)), n = mine ? 0 : ['signs', 'eve', 'on'].includes(C.stage) ? Math.round(g.stakes.length * wall) : 0; g.stakes.forEach(([x, y, a], i) => { const w = mine ? S.F.walls.find(q => q.i === i + 1) : null; if (w) { const q = w.shake || 0; P.put(w.up ? w.hp < .5 ? 'stakes1' : 'stakes' : 'stakes1', x - Math.sin(a) * q * .1, y + Math.cos(a) * q * .1, Z(x, y) - (w.up ? 0 : .55), a, { rx: (w.up ? 0 : .5) + q * .06 }); if (w.up) up.push(i + 1); } else if (i < n) { P.put('stakes', x, y, Z(x, y), a); up.push(i + 1); } }); this.firm(k, up);
      const oil = Math.min(1, have('oil') / FULL.oil), T9 = mine ? S.F.lamps.filter(l => l.torch) : null, m = mine ? T9.length : ['signs', 'eve', 'on'].includes(C.stage) ? Math.round(4 * oil) : 0; for (let i = 0; i < m; i++) { const [x, y] = g.torch[i], lit = mine ? T9[i].lit : 1; P.put(lit ? 'torch' : 'torch0', x, y, Z(x, y), i * 1.7); }
      // bread and medicine at the stall, oil beside the fire, wood and ore on the pile
      const [sx, sy, sa] = g.stall, broke = this.harm(k, 'stall').length || mine && S.F.stall9; if (broke) P.put('wreck', sx, sy, Z(sx, sy), sa); else if (['signs', 'eve', 'on'].includes(C.stage) || mine) { const row = (n, c, dx, dy, d) => { for (let i = 0; i < c; i++) { const u = (i % 4 - 1.5) * d + rnd() * .1, v = Math.floor(i / 4) * d, X = sx + (dx + u) * Math.cos(sa) - (dy + v) * Math.sin(sa), Y = sy + (dx + u) * Math.sin(sa) + (dy + v) * Math.cos(sa); P.put(n, X, Y, Z(X, Y), sa + rnd() * .5); } }; row('loaves', Math.ceil(have('bread') / 2), 0, -.4, .74); row('chest', Math.ceil(have('medicine') / 2), 0, 1.1, .82); const [px, py] = g.pile; for (let i = 0; i < Math.ceil(have('wood') / 2); i++) { const X = px + (i % 3 - 1) * 1.05, Y = py + (i / 3 | 0) * .55; P.put('logs', X, Y, Z(X, Y) + (i > 2 ? .02 : 0), rnd() * .16); } for (let i = 0; i < Math.ceil(have('ore') / 2); i++) { const X = px + (i - 1) * .9, Y = py - .95; P.put('ore', X, Y, Z(X, Y), rnd() * 6); } const j = Math.min(8, have('oil')); for (let i = 0; i < j; i++) { const a = 2.4 + i * .34, X = g.hearth[0] + Math.cos(a) * 1.95, Y = g.hearth[1] + Math.sin(a) * 1.95; P.put('jar', X, Y, Z(X, Y), rnd() * 6); } } void harm;
    }
    for (const [n, x, y, a] of C.extra || []) if (hyp(x - f.x, y - f.y) < FAR) P.put(n, x, y, this.z(x, y, 2.4), a || 0);
    P.show();
  }
  z0(k) { return (this.z9 ||= {})[k] ??= this.G.W.z(...GATES[k].hearth, k === 'west' ? 1 : 9); }
  // where one of them fell, soot lies on the ground for a while
  soot(x, y, z, s = 1) { this.G.magic?.mark?.('soot', x, y, .55 + .62 * s, { z, t: 16 }); }
  // ---------- each picture ----------
  tick(G, dt) {
    if (!this.pieces) return; this.t += dt; const f = G.focus, here = this.home, spot = here ? Math.round(f.x / 9) + '_' + Math.round(f.y / 9) : ''; if (spot !== this.near) { this.near = spot; this.dirty = 1; } if ((this.lt = (this.lt || 0) - dt) < 0) { this.lt = 1.2; if (here) this.lamps(); } if (this.dirty) this.lay(); if (!here) return;
    if (this.C?.stage === 'eve' && !this.early && this.shown?.length) { this.early = 1; load().catch(() => { this.early = 0; }); G.snd.chapter?.('court'); G.snd.want?.('boss'); } // what the fight needs comes while people gather
    const S = this.fight; for (const k of this.shown || []) { const g = GATES[k], mine = S?.key === k; if (Math.abs(g.hearth[0] - f.x) > 24 || Math.abs(g.hearth[1] - f.y) > 20) { if (!mine) continue; } const [x, y] = g.hearth, z = this.z(x, y, this.z0(k)); if (mine) continue; if (k === 'great') continue; const out = this.harm(k, 'fire').length, war = ['eve', 'on'].includes(this.C?.stage), s = out ? 0 : war ? 1.5 : .95; if (!s) { if (Math.random() < dt * 2) G.fx.one(x + (Math.random() - .5) * .5, y, z + 1.3, { shape: 2, c: [.35, .34, .40], a: .3, add: 0, s: .2, s1: .8, life: 1.8, vz: .6, sway: .3 }); continue; } this.blaze(x, y, z, s, dt); const n = Math.round(4 * Math.min(1, (this.gate(k)?.need?.oil?.[0] || 0) / FULL.oil)); if (war || this.C?.stage === 'signs' && dark(G) > .5) for (let i = 0; i < n; i++) { const [tx, ty] = g.torch[i]; this.torch(tx, ty, this.z(tx, ty, z), 1, dt); } }
  }
  // the fire in a bowl. s: how high it burns
  blaze(x, y, z, s, dt, cold = 0) { const G = this.G, seed = x * 3 + y; void cold; if (s > .04) { G.fx.fire(x, y - .02, z + BOWL, s, dt, { seed, wild: 1 }); if (s > .7) { G.fx.fire(x - .42, y + .1, z + BOWL - .06, s * .62, dt, { seed: seed + .4, glow: 0, sparks: 0 }); G.fx.fire(x + .40, y + .06, z + BOWL - .06, s * .56, dt, { seed: seed + .7, glow: 0, sparks: 0 }); } } G.lights.push({ x, y: y - .5, z: z + 1.9, r: 4 + 5.2 * Math.min(1.8, s), c: [1, .60, .27], i: (.32 + .62 * Math.min(1.6, s)) * (.96 + .04 * Math.sin(this.t * 9 + seed)) * (s > .04 ? 1 : .15) }); }
  torch(x, y, z, k, dt) { if (k <= .02) return; const G = this.G; G.fx.fire(x, y, z + TOP * 1.55, .46 * k, dt, { sparks: .5 }); if (G.lights.length < 11) G.lights.push({ x, y: y - .2, z: z + 2.0, r: 5.4, c: [1, .64, .30], i: .62 * k }); }
}

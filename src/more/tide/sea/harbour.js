// The harbours of the three islands: walls of the quays, landing stages, posts, cranes, the hut of the harbour keeper, slips with boats in their building steps, ropes and boards to the boats.
// Only the harbour where she is exists. It is put in again whenever she comes, because the islands are given back when she leaves. The people stand in ../people.js
import * as T from '../../../../vendor/three.module.js';
import { fault } from '../../../safe.js';
import { has, many, enter, drop } from './kit.js';
import { QUAY } from '../lands/sea_plan.js';
import { PORTS } from './plan.js';
const { sin, cos, min, max, abs, hypot, PI } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = V(), _s = V(1, 1, 1), _x = V(), _y = V(), _z = V(), LAMPC = [1, .66, .32], LINES = ['barge', 'ferry', 'tideboat'];
const E = PI / 2, RAIL = { skiff: .50, cutter: 1.02, barge: .92, ferry: 1.0, tideboat: .84 }, ONSLIP = { skiff: .34 + 1.02 - .50, cutter: .40 + 2.0 - 1.02 };
export class Harbours {
  constructor(S) { this.S = S; this.G = S.G; this.k = null; this.g = null; this.L = []; this.slipL = []; this.posts = []; this.edges = []; this.t = 0; }
  // ---------- pieces that stand still ----------
  lay(list) {
    const G = this.G, by = new Map(), out = []; for (const [n, x, y, z, r = 0, sx = 1, sy = 1, tilt = 0, sz = 1] of list) { if (!has(n)) continue; if (!by.has(n)) by.set(n, []); by.get(n).push(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(tilt, 0, r, 'ZYX')), V(sx, sy, sz))); }
    for (const [n, M] of by) { const m = many(G, n, M.length); if (!m) continue; M.forEach((q, i) => m.setMatrixAt(i, q)); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.userData.shade.boundingSphere = m.boundingSphere; this.g.add(m, m.userData.shade); enter(G, m); out.push(m); } return out;
  }
  lift(L) { for (const m of L) drop(this.G, m); L.length = 0; }
  // ---------- the user comes to a land ----------
  came(z) { if (this.k && this.k !== z) this.leave(); if (QUAY[z] && this.k !== z) { this.k = z; this.wait = 1; } }
  leave() { const G = this.G; this.lift(this.L); this.lift(this.slipL); this.slipKey = ''; this.g?.removeFromParent(); this.g = null; for (const m of this.lampL || []) m.removeFromParent(); this.lampL = []; const pool = G.W.lamps[this.k]; if (pool) for (const l of this.lit || []) { const i = pool.indexOf(l); if (i >= 0) pool.splice(i, 1); } this.lit = []; this.k = null; this.S.F.quay = null; }
  put() {
    const G = this.G, W = G.W, k = this.k, P = PORTS[k], B = W.places[k], home = B?.group || W[k], f = B?.f; if (!home || k !== 'land' && !f) return false; const q = QUAY[k], Zq = this.Z = q?.z ?? W.z(P.quay[0], P.quay[1]); this.g = new T.Group(); this.g.name = 'harbour'; home.add(this.g); const L = [], posts = this.posts = [], edges = this.edges = [], lit = this.lit = [], lamp = (x, y, z, r = 6.5, i = .9) => { const l = { x, y, z, r, c: LAMPC, i, tag: 'paper' }; lit.push(l); W.lamps[k]?.push(l); };
    if (q) { // the islands have no wall yet
      const n = Math.round((q.x1 - q.x0) / 4), w = (q.x1 - q.x0) / n, a = k === 'hulls' ? 'h_wallT' : 'h_wallS'; for (let i = 0; i < n; i++) L.push([a + (1 + (i * 7 + 3) % 5 % 2), q.x0 + (i + .5) * w, q.y, Zq + .055, 0, w / 4]); for (let x = q.x0 + 2.4; x < q.x1 - 1; x += (q.x1 - q.x0 - 4.8) / Math.round((q.x1 - q.x0 - 4.8) / 5.2)) if (!P.jetty.some(j => abs(j[0] - x) < j[3] + .5)) { L.push(['h_post', x, q.y + .55, Zq]); posts.push([x, q.y + .55, Zq + .45]); }
      edges.push({ y: q.y, x0: q.x0, x1: q.x1 }); for (const x of [q.x0 + (q.x1 - q.x0) * .30, ...(q.x1 - q.x0 > 60 ? [q.x0 + (q.x1 - q.x0) * .475] : []), q.x0 + (q.x1 - q.x0) * .72]) this.light(x, q.y + 1.1, Zq, lamp);
    }
    // the landing stages
    for (const [x, y0, y1, w] of P.jetty) { const l = y0 - y1, n = Math.round(l / 4), d = l / n; for (let i = 0; i < n; i++) { const y = y0 - (i + .5) * d; L.push(['h_jetty', x, y, Zq, 0, w * 2 / 2.7, d / 4]); for (const s of [-1, 1]) for (const e of [-1.2, 1.2]) posts.push([x + s * (w + .04), y + e * d / 4, Zq + .3]); } L.push(['h_jend', x, y1, Zq, 0, w * 2 / 2.7]); edges.push({ x, w, y0, y1 }); lamp(x + w + .10, y1 - .3, Zq + 2.6, 7.5, 1); }
    // the hut and the crane
    const [hx, hy] = P.hut, hz = W.z(hx, hy); this.hut = [hx, hy, hz]; L.push(['h_hut', hx, hy, hz]); lamp(hx - 1.28, hy - 1.5, hz + 1.9, 6, .95); if (P.crane.length) { const [x, y] = P.crane, z = W.z(x, y); L.push(['h_derrick', x, y, z]); for (const [n, dx, dy, r] of [['c_box', -2.3, .4, .2], ['c_wool', -2.5, 1.4, 1.5], ['c_box', 2.2, 1.2, 1.3], ['c_ore', 2.4, .3, .1], [k === 'tithe' ? 'c_feather' : k === 'ebb' ? 'c_amber' : 'c_wood', -1.7, 2.2, .6]]) L.push([n, x + dx, y + dy, z, r]); }
    for (const [n, dx, dy, r] of [['c_fish', 2.1, -.5, .3], ['c_box', 2.2, .5, 1.2]]) L.push([n, hx + dx, hy + dy, hz, r]);
    // slips run down to the water
    this.slips = P.slips.map(([x, y]) => { const a = W.z(x, y + 3.4), b = W.z(x, y - 3.4), top = b, tilt = Math.atan2(a - top, 6.8); return { x, y, z: (a + top) / 2 + .02, tilt }; }); for (const s of this.slips) L.push(['h_slip', s.x, s.y, s.z, 0, 1, 1, s.tilt]);
    this.L = this.lay(L); if (!(this.done ||= new WeakSet()).has(f || W)) { this.done.add(f || W); this.solid(P, B, f, Zq); } this.S.F.quay = (S9, dt) => this.draw(S9, dt); this.slipKey = ''; G.P.open = -1; return true;
  }
  light(x, y, z, lamp) { const W = this.G.W; if (!W.kit.quaylamp1) return; const m = W.piece('quaylamp1'); m.position.set(x, y, z); this.g.add(m); (this.lampL ||= []).push(m); lamp(x, y - .3, z + 2.5); }
  // where one can walk and where one cannot
  solid(P, B, f, Z) {
    const W = this.G.W, wall = (x, y, w, d, z, h) => B ? B.wall(x - f.ox, y, w, d, z, h) : W.box(x, y, w, d); wall(P.hut[0], P.hut[1], 2.9, 2.3, Z, 4); if (P.crane.length) { wall(P.crane[0], P.crane[1], 3.1, .5, Z, 3); wall(P.crane[0], P.crane[1] + 2, 1.6, .7, Z, 1.4); } if (f) for (const [x, y0, y1, w] of P.jetty) f.plat(x - w - f.ox, y1, x + w - f.ox, y0 + .25, Z, 'wes', { thick: .4 });
  }
  // ---------- boats on the slips ----------
  yard() {
    if (!this.slips?.length) return; const A = [...this.S.boats.values()].filter(r => r.port === this.k && (r.state === 'slip' || r.state === 'wreck') && this.slips[r.berth]), key = A.map(r => `${r.id}${r.berth}${r.step}${r.part > .5 ? 1 : 0}${r.part > .05 ? 1 : 0}${r.state}`).join('|'); if (key === this.slipKey) return; this.slipKey = key; this.lift(this.slipL); const L = [];
    for (const r of A) { const s = this.slips[r.berth], big = r.kind === 'cutter' ? 'cutter' : 'skiff', st = r.state === 'wreck' ? 2 : r.step + (r.part > .5 ? .5 : r.part > .05 ? .2 : 0), o = [s.x, s.y, s.z + .30, 0, 1, 1, s.tilt]; if (st > .1) L.push(['h_shore_' + big, ...o]); if (st >= .5 && st < 1.5) L.push([`bk_${big}0`, ...o]); else if (st >= 1.5 && st < 2.5) L.push([`bk_${big}1`, ...o]); else if (st >= 2.5) L.push(['b_' + big, s.x, s.y, s.z + .30 + ONSLIP[big], 0, 1, 1, s.tilt], [`b_${big}_o`, s.x, s.y, s.z + .30 + ONSLIP[big], 0, 1, 1, s.tilt]); const e = (big === 'cutter' ? 2.5 : 1.9); if (st < 2.9) L.push(['c_wood', s.x - e, s.y + 2.6, s.z + .02 + sin(s.tilt) * 2.6, 1.5]); }
    this.slipL = this.lay(L);
  }
  // ---------- what moves: ropes, boards, the storm sign ----------
  draw(S, dt) {
    const F = this.S.F, G = this.G; if (!this.g) return; for (const s of F.near) {
      if (s.state !== 'quay' || s.play || !s.shown) { s.tie = null; continue; } const K = s.K; if (!s.tie || s.tie.x !== s.x || s.tie.y !== s.y) s.tie = this.tie(s); s.tieK = min(1, (s.tieK ?? 1) + dt / .42); for (const [q, lx, ly, lz] of s.tie.L) { const a0 = s.at(lx, ly, lz, V()), b0 = V(...q); if (s.tieK < 1) { b0.lerpVectors(a0, b0, s.tieK); b0.z += 1.1 * sin(PI * s.tieK); } /* thrown over the post */ F.rope(a0, b0, .16, 5); }
      const low = this.gang(s), E = s.tie.edge; if (low && (LINES.includes(s.id) || s.me || s.crew.length || this.S.boats.get(s.id)?.mine)) this.rungs(S, low); else if (!low && E && (LINES.includes(s.id) || s.me || s.crew.length || this.S.boats.get(s.id)?.mine)) { const [ex, ey, nx, ny] = E, a = _p.set(ex + nx * .75, ey + ny * .75, this.Z + .06), u = -(nx * cos(s.yaw) + ny * sin(s.yaw)), side = u > 0 ? -1 : 1, off = (ex - s.x) * sin(s.yaw) - (ey - s.y) * cos(s.yaw), b = s.at(side * (K.beam * .5 - .30), -off, RAIL[s.kind] + .05, _z).clone(), d = _y.copy(a).sub(b), l = d.length(); if (l < 4.6) { d.divideScalar(l); _x.set(d.y, -d.x, 0).normalize(); const up = _z.crossVectors(_x, d); if (up.z < 0) { up.negate(); _x.negate(); } _m.makeBasis(_x, _y.copy(d).multiplyScalar(l / 2.6), up).setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); S.put('h_plank', _m); } } }
  }
  // at low water the deck lies deep below the stage, and a ladder stands there instead of the board: its foot on the deck where nobody sits, its head at the edge, n from the boat to the stage
  gang(s) {
    const K = s.K; if (!this.g || this.k !== 'ebb' || this.Z - s.z - K.floor < 1.6) return null; if (!s.tie || s.tie.x !== s.x || s.tie.y !== s.y) s.tie = this.tie(s); const E = s.tie.edge; if (!E) return null; const [ex, ey, nx, ny, y1, y0] = E, side = nx * cos(s.yaw) + ny * sin(s.yaw) > 0 ? 1 : -1, x = side * (K.beam * .5 - .34);
    if (s.tie.ly === undefined) { let m = -9; for (let y = -.26 * K.len; y < .28 * K.len; y += .2) { const w = s.at(x, y, 0, _z); if (!ny && (w.y < y1 || w.y > y0)) continue; let d = 1.3; for (const q of K.seats) d = Math.min(d, hypot(q[0] - x, q[1] - y)); d += y * .05; if (d > m) { m = d; s.tie.ly = y; } } s.tie.ly ??= 0; }
    const foot = s.at(x, s.tie.ly, K.floor, V()); return { foot, head: V(ny ? foot.x : ex, ny ? ey : foot.y, this.Z), n: [nx, ny], y0: ny ? null : y0, ex };
  }
  rungs(S, { foot, head }) { const d = _y.copy(head).sub(foot), l = d.length(); d.divideScalar(l); _x.set(d.y, -d.x, 0).normalize(); const up = _z.crossVectors(_x, d); if (up.z < 0) { up.negate(); _x.negate(); } _m.makeBasis(_x, _y.copy(d).multiplyScalar((l + .8) / 4), up).setPosition(foot); S.put('h_ladder', _m); }
  // the two nearest posts, and the nearest edge for the board
  tie(s) {
    const K = s.K, L = [], c = cos(s.yaw), n = sin(s.yaw); for (const e of [-1, 1]) { let best = null, d = 5.2; for (const q of this.posts) { const x = q[0] - s.x, y = q[1] - s.y, ly = -x * n + y * c, lx = x * c + y * n, l = hypot(abs(lx) - K.beam * .4, ly - e * K.len * .40); if (l < d && abs(lx) > K.beam * .5) { d = l; best = [q, Math.sign(lx) * K.beam * .30, e * K.len * .40, RAIL[s.kind] + (e < 0 ? .16 : .06)]; } } if (best) L.push(best); }
    let edge = null, m = 3; for (const e of this.edges) { if (e.w === undefined) { if (s.x < e.x0 || s.x > e.x1) continue; const g = abs(s.y - e.y) - abs(c) * K.len / 2 - abs(n) * K.beam / 2; if (g < m && abs(n) > .7) { m = g; edge = [s.x + .9 * (s.kind === 'skiff' ? 0 : 1), e.y, 0, e.up ? -1 : Math.sign(e.y - s.y)]; } } else { if (s.y > e.y0 || s.y < e.y1 - 1) continue; const g = abs(s.x - e.x) - e.w - K.beam / 2; if (g < m && abs(c) > .7) { m = g; const sd = Math.sign(e.x - s.x); edge = [e.x - sd * e.w, max(e.y1 + .6, s.y - .2), sd, 0, e.y1 + .7, e.y0 - .4]; } } } return { x: s.x, y: s.y, L, edge };
  }
  // the nearest dry place to a point on a deck, on the quay or on a landing stage: [x, y]
  shore(x, y) { let best = null, m = 8; for (const e of this.edges) { const q = e.w === undefined ? [max(e.x0 + .6, Math.min(e.x1 - .6, x)), e.y + (e.up ? -1.05 : 1.05)] : [e.x + (Math.sign(x - e.x) || 1) * (e.w - .75), max(e.y1 + .7, Math.min(e.y0 - .2, y))], l = hypot(q[0] - x, q[1] - y); if (l < m) { m = l; best = q; } } return best; }
  // somebody stands behind the hut: the page opens a hole in it
  hides(x, y) { const h = this.g && this.hut; return !!h && abs(x - h[0]) < 1.9 && y > h[1] + .9 && y < h[1] + 3.7; }
  tick(dt) { if (this.wait && this.S.F.ok) { try { if (this.put()) this.wait = 0; } catch (e) { this.wait = 0; fault('harbour', e); } } if ((this.t -= dt) > 0) return; this.t = .35; if (this.g) this.yard(); }
}

// The way to any point of the valley and of the shrine: around houses, hedges, water and cliffs, over the bridge and
// through gates that stand open. The high places have their own way finder in terrain.js.
// The ground is a net of squares of half a unit. Each square knows how much room there is on it: 0 none, 1 she just fits,
// 2 comfortable, 3 wide. A search runs outward from the goal, a little per picture, and is kept until the goal changes.
import { DX } from './world.js';
import { whole } from './load.js';
const Q = .5, ROOM = [.42, .62, .95], NONE = 1e9, STEP = [[0, 0], [19, 27], [12, 17], [10, 14]], TIGHT = [[0, 0], [22, 31], [12, 17], [10, 14]];
const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1], hyp = Math.hypot;
export class Ways {
  constructor(W, zones) { this.W = W; this.zones = zones; this.nets = {}; this.old = new Map(); this.last = new Map(); this.tick = -1; this.wall = 0; this.left = 0; }
  // ---------- the net ----------
  net(zone) { return this.nets[zone] ||= whole(this.netting(zone)); }
  // the same with rests (load.js: slices). Whoever builds it this way puts it into nets himself when it is finished
  *netting(zone) {
    const [x0, y0, x1, y1] = this.zones[zone], w = Math.round((x1 - x0) / Q), h = Math.round((y1 - y0) / Q), N = w * h, g = { zone, x0, y0, w, h, N, C: new Uint8Array(N), L: new Int32Array(N), Q: new Int32Array(N), F: new Map(), free: [], B: [], S: null, at: 0 };
    for (let j = 0; j < h; j++) { if (!(j & 3)) yield; for (let i = 0; i < w; i++) g.C[j * w + i] = this.room(x0 + (i + .5) * Q, y0 + (j + .5) * Q); } yield;
    for (let j = Math.floor(y0 / 4); j <= Math.floor((y1 - .01) / 4); j++) for (let i = Math.floor(x0 / 4); i <= Math.floor((x1 - .01) / 4); i++) g.B.push([i, j, (i + 1000) * 4096 + j + 1000]); g.S = new Float64Array(g.B.length); g.B.forEach((b, n) => { g.S[n] = this.mark(b[2]); }); yield; this.parts(g); return g;
  }
  // People who stand still push her out of a circle of one unit, so they are part of the ground until they walk on
  folk(g, G, time) {
    const M = this.body ||= new Map(); for (const k in G.people) { const p = G.people[k], x = p.pos.x, y = p.pos.y; let b = M.get(k); if (!b) M.set(k, b = { x, y, t: time, on: 0, X: 0, Y: 0 }); if (Math.abs(x - b.x) + Math.abs(y - b.y) > .06 || time < b.t) { b.x = x; b.y = y; b.t = time; } const on = !p.away && !p.info?.path && !(k === 'iseul' && G.save.join) && time - b.t > .5 && this.cell(g, x, y) >= 0;
      if (b.on && (!on || hyp(x - b.X, y - b.Y) > .25)) { b.on = 0; this.stir(g, b.X, b.Y); } if (on && !b.on) { b.on = 1; b.X = x; b.Y = y; this.stir(g, x, y); } } let n = 0; const L = this.still ||= []; for (const b of M.values()) if (b.on) L[n++] = b; L.length = n;
  }
  stir(g, x, y) { for (let a = 0; a < g.B.length; a++) { const b = g.B[a]; if (Math.abs(b[0] * 4 + 2 - x) < 3.7 && Math.abs(b[1] * 4 + 2 - y) < 3.7) g.S[a] = NaN; } }
  room(x, y) { if (x > 200 && !this.W.inside(x - DX, y)) return 0; let top = 3; for (const b of this.still || []) { const d = hyp(x - b.X, y - b.Y); if (d < 1.55) top = Math.min(top, d < 1.02 ? 0 : d < 1.25 ? 1 : 2); } const p = this.p ||= { x: 0, y: 0, z: 0 }; for (let k = top; k > 0; k--) { p.x = x; p.y = y; p.z = 0; this.W.slide(p, ROOM[k - 1]); if (Math.abs(p.x - x) + Math.abs(p.y - y) < .012) return k; } return 0; }
  mark(k) { let v = 0; for (const c of this.W.col.get(k) || []) if (c.on) v = Math.imul(v, 31) + (c.x * 64 | 0) + Math.imul(c.y * 64 | 0, 977) + ((c.r || c.w * 7 + c.d * 3) * 512 | 0) | 0; return v; }
  parts(g) { // which squares hang together: everything with the same number can be reached from one another. Pockets of a few squares between a stall and a wall get no number and count as no ground
    const { C, L, Q: S, w, N } = g; L.fill(0); let n = 0; for (let s = 0; s < N; s++) { if (!C[s] || L[s]) continue; n++; let e = 0, b = 0; S[e++] = s; L[s] = n; while (b < e) { const a = S[b++], i = a % w; if (i + 1 < w && C[a + 1] && !L[a + 1]) { L[a + 1] = n; S[e++] = a + 1; } if (i && C[a - 1] && !L[a - 1]) { L[a - 1] = n; S[e++] = a - 1; } if (a + w < N && C[a + w] && !L[a + w]) { L[a + w] = n; S[e++] = a + w; } if (a >= w && C[a - w] && !L[a - w]) { L[a - w] = n; S[e++] = a - w; } } if (e < 60) for (let q = 0; q < e; q++) L[S[q]] = -1; }
  }
  // A gate opens, a forge is set up, a barrel breaks: the blocks of 4 by 4 units are looked through in turn, all of them within a third of a second
  watch(g, all) {
    const n = g.B.length, m = all ? n : Math.ceil(n / 20); let hit = 0; for (let k = 0; k < m; k++) { const a = g.at = (g.at + 1) % n, [bi, bj, key] = g.B[a], v = this.mark(key); if (v === g.S[a]) continue; g.S[a] = v; const i0 = Math.max(0, Math.round((bi * 4 - g.x0) / Q)), j0 = Math.max(0, Math.round((bj * 4 - g.y0) / Q)), i1 = Math.min(g.w, Math.round((bi * 4 + 4 - g.x0) / Q)), j1 = Math.min(g.h, Math.round((bj * 4 + 4 - g.y0) / Q)); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const c = this.room(g.x0 + (i + .5) * Q, g.y0 + (j + .5) * Q), q = j * g.w + i; if (g.C[q] !== c) { g.C[q] = c; hit = 1; } } }
    if (hit) { this.parts(g); for (const f of g.F.values()) g.free.push(f); g.F.clear(); this.old.clear(); this.renewed = (this.renewed || 0) + 1; } return hit;
  }
  dark(zone) { if (this.zones[zone]) { const g = this.nets[zone]; g ? this.watch(g, 1) : this.net(zone); this.last.clear(); } } // while the picture is black
  // ---------- squares ----------
  cell(g, x, y) { const i = Math.floor((x - g.x0) / Q), j = Math.floor((y - g.y0) / Q); return i < 0 || j < 0 || i >= g.w || j >= g.h ? -1 : j * g.w + i; }
  spot(g, n) { return { x: g.x0 + (n % g.w + .5) * Q, y: g.y0 + ((n / g.w | 0) + .5) * Q }; }
  // the nearest square she can stand on, in the part `part` when that is given. south: for a goal inside a house its front side counts as nearer
  near(g, x, y, part = 0, south = 0) {
    const { C, L, w, h } = g, u = (x - g.x0) / Q - .5, v = (y - g.y0) / Q - .5, i0 = Math.round(u), j0 = Math.round(v); let best = -1, m = 1e9;
    for (let r = 0; r <= 400; r++) { if (best >= 0 && (r - 1) > m) break; for (let j = j0 - r; j <= j0 + r; j++) { if (j < 0 || j >= h) continue; const edge = j === j0 - r || j === j0 + r; for (let i = i0 - r; i <= i0 + r; i += edge ? 1 : 2 * r || 1) { if (i < 0 || i >= w) continue; const n = j * w + i; if (part ? L[n] !== part : L[n] < 1) continue; const d = hyp(i - u, j - v) + (south && j > v ? 8 : 0); if (d < m) { m = d; best = n; } } } } return best;
  }
  // ---------- the search ----------
  field(g, n, tight) {
    const key = n * 2 + tight; let f = g.F.get(key); if (f) { g.F.delete(key); g.F.set(key, f); return f; } if (g.F.size > 9) { const [k, o] = g.F.entries().next().value; g.F.delete(k); g.free.push(o); }
    f = g.free.pop() || { D: new Int32Array(g.N), B: Array.from({ length: 32 }, () => []) }; f.D.fill(NONE); for (const b of f.B) b.length = 0; f.D[n] = 0; f.B[0].push(n); f.d = 0; f.n = 1; f.goal = n; f.cost = tight ? TIGHT : STEP; f.ans = null; g.F.set(key, f); return f;
  }
  run(g, f, stop) { // goes on until the square `stop` is reached or the time for this picture is used up
    const { C, w, h } = g, { D, B, cost } = f; let k = 0; while (f.n > 0) { if (D[stop] <= f.d) return true; const b = B[f.d & 31]; if (!b.length) { f.d++; continue; } if ((++k & 255) === 0 && this.spent()) return false; const a = b.pop(); f.n--; if (D[a] !== f.d) continue; const i = a % w, j = a / w | 0, c = cost[C[a]], s = f.d + c[0], t = f.d + c[1], W1 = i + 1 < w && C[a + 1] > 0, W0 = i > 0 && C[a - 1] > 0, H1 = j + 1 < h && C[a + w] > 0, H0 = j > 0 && C[a - w] > 0;
      if (W1 && s < D[a + 1]) { D[a + 1] = s; B[s & 31].push(a + 1); f.n++; } if (W0 && s < D[a - 1]) { D[a - 1] = s; B[s & 31].push(a - 1); f.n++; } if (H1 && s < D[a + w]) { D[a + w] = s; B[s & 31].push(a + w); f.n++; } if (H0 && s < D[a - w]) { D[a - w] = s; B[s & 31].push(a - w); f.n++; }
      if (W1 && H1 && C[a + w + 1] && t < D[a + w + 1]) { D[a + w + 1] = t; B[t & 31].push(a + w + 1); f.n++; } if (W1 && H0 && C[a - w + 1] && t < D[a - w + 1]) { D[a - w + 1] = t; B[t & 31].push(a - w + 1); f.n++; } if (W0 && H1 && C[a + w - 1] && t < D[a + w - 1]) { D[a + w - 1] = t; B[t & 31].push(a + w - 1); f.n++; } if (W0 && H0 && C[a - w - 1] && t < D[a - w - 1]) { D[a - w - 1] = t; B[t & 31].push(a - w - 1); f.n++; } }
    return D[stop] < NONE;
  }
  spent() { const n = performance.now(), u = n - this.wall; this.wall = n; this.left -= u; return this.left <= 0; }
  // is the straight line between two points free, with that much room? own: the first unit is not judged by the squares but by the walls themselves, since she can stand closer to them than a square tells
  sight(g, ax, ay, bx, by, need, own) { const l = hyp(bx - ax, by - ay), n = Math.ceil(l / .18), m = own ? Math.min(n, 5) : 0; for (let i = m + 1; i <= n; i++) { const c = this.cell(g, ax + (bx - ax) * i / n, ay + (by - ay) * i / n); if (c < 0 || g.C[c] < need) return false; } for (let i = 1; i <= m; i++) if (!this.fits(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; return true; }
  fits(x, y, r = .4) { const p = this.p; p.x = x; p.y = y; p.z = 0; this.W.slide(p, r); return Math.abs(p.x - x) + Math.abs(p.y - y) < .02; }
  start(g, x, y) { this.esc = null; // the square she stands on, or the nearest one that she can walk to in a straight line
    const c = this.cell(g, x, y); if (c >= 0 && g.L[c] > 0) return c; const i0 = Math.floor((x - g.x0) / Q), j0 = Math.floor((y - g.y0) / Q), T = []; for (let j = Math.max(0, j0 - 6); j <= Math.min(g.h - 1, j0 + 6); j++) for (let i = Math.max(0, i0 - 6); i <= Math.min(g.w - 1, i0 + 6); i++) { const n = j * g.w + i; if (g.L[n] > 0) T.push([hyp(g.x0 + (i + .5) * Q - x, g.y0 + (j + .5) * Q - y), n]); } T.sort((a, b) => a[0] - b[0]);
    for (const [d, n] of T) { const q = this.spot(g, n), k = Math.ceil(d / .2); let ok = 1; for (let i = 1; i <= k && ok; i++) ok = this.fits(x + (q.x - x) * i / k, y + (q.y - y) * i / k); if (ok) return n; } return this.slot(g, x, y) ?? (T.length ? T[0][1] : this.near(g, x, y));
  }
  slot(g, x, y) { // a slot too narrow for the squares: the way out of it is looked for in steps of a tenth
    const q = .1, S = [[0, 0, -1]], seen = new Set([0]); for (let k = 0; k < S.length && k < 1500; k++) { const [i, j] = S[k], c = this.cell(g, x + i * q, y + j * q); if (c >= 0 && g.L[c] > 0) { const T = []; for (let a = k; a > 0; a = S[a][2]) T.unshift({ x: x + S[a][0] * q, y: y + S[a][1] * q }); this.esc = T; return c; } for (let d = 0; d < 4; d++) { const u = i + DI[d], v = j + DJ[d], id = u * 4096 + v; if (seen.has(id)) continue; seen.add(id); if (this.fits(x + u * q, y + v * q, .418)) S.push([u, v, k]); } } return null;
  }
  pull(x, y, T, out) { let i = 0, len = 0; while (i < T.length) { let far = i; for (let k = i; k < T.length; k++) { const l = hyp(T[k].x - x, T[k].y - y), n = Math.ceil(l / .1); let ok = 1; for (let a = 1; a <= n && ok; a++) ok = this.fits(x + (T[k].x - x) * a / n, y + (T[k].y - y) * a / n, .418); if (ok) far = k; else if (k > far + 3) break; } const t = T[far]; len += hyp(t.x - x, t.y - y); out.push(t); x = t.x; y = t.y; i = far + 1; } return len; }
  line(g, f, s, p, end) { // the squares from s to the goal, pulled straight: from each bend to the farthest square one can see from there
    const { C, w, h, N } = g, { D, cost } = f, P = [s]; let n = s; for (let k = 0; k < 4000 && n !== f.goal; k++) { const i = n % w, j = n / w | 0; let to = -1, m = D[n]; for (let q = 0; q < 8; q++) { const u = i + DI[q], v = j + DJ[q]; if (u < 0 || v < 0 || u >= w || v >= h) continue; const a = v * w + u; if (!C[a] || q > 3 && (!C[j * w + u] || !C[v * w + i])) continue; const d = D[a] + cost[C[a]][q > 3 ? 1 : 0]; if (d <= m && D[a] < D[n]) { m = d; to = a; if (d === D[n]) break; } } if (to < 0) break; P.push(n = to); }
    const out = [], T = this.esc; let x = p.x, y = p.y, i = P.length > 1 && (T || this.cell(g, p.x, p.y) === s) ? 1 : 0, len = 0; if (T?.length) { len = this.pull(x, y, T, out); x = T[T.length - 1].x; y = T[T.length - 1].y; } const X = P.length, xy = P.map(a => this.spot(g, a)); if (end) xy.push(end); const M = xy.length;
    while (i < M) { let far = i, room = 3, miss = 0; for (let k = i; k < M; k++) { room = Math.min(room, k < X ? C[P[k]] : 1); if (k > i + 8 && k < M - 1 && (k - i) % 3) continue; if (this.sight(g, x, y, xy[k].x, xy[k].y, Math.min(room, 2), !out.length)) { far = k; miss = 0; } else if (++miss > 4) break; } const t = xy[far]; len += hyp(t.x - x, t.y - y); out.push(t); x = t.x; y = t.y; i = far + 1; } return { all: out, len };
  }
  // the whole way from p to the goal: next is the farthest point of it that she can see, all are its bends, lost says that it ends short of the goal
  way(zone, p, goal, time = 0, r = .42, G = null) {
    if (!this.zones[zone]) return null; const g = this.net(zone), T0 = performance.now(); if (time !== this.tick || T0 - this.fresh > 12) { this.tick = time; this.fresh = T0; this.left = 1.8; if (G) this.folk(g, G, time); this.watch(g); this.left -= performance.now() - T0; } this.wall = performance.now();
    const id = `${goal.kind}|${goal.to}|${goal.who || ''}`, s = this.start(g, p.x, p.y); if (s < 0) return null; let e = this.old.get(id); if (!e || e.part !== g.L[s] || e.zone !== zone || (hyp(e.x - goal.x, e.y - goal.y) > .3 && (time - e.t > .5 || time < e.t || hyp(e.x - goal.x, e.y - goal.y) > 3))) {
      const c = this.cell(g, goal.x, goal.y), here = c >= 0 && g.L[c] === g.L[s]; let house = 0; if (!here) for (const [bx, by, bw, bd] of this.W.buildings || []) if (zone === 'land' && Math.abs(goal.x - bx) < bw / 2 && Math.abs(goal.y - by) < bd / 2 + .3) house = 1; const n = here ? c : this.near(g, goal.x, goal.y, g.L[s], house), q = this.spot(g, n), d = hyp(q.x - goal.x, q.y - goal.y);
      this.old.set(id, e = { zone, x: goal.x, y: goal.y, t: time, n, part: g.L[s], short: here ? 0 : d }); if (this.old.size > 60) this.old.delete(this.old.keys().next().value); }
    const f = this.field(g, e.n, r > .5 ? 1 : 0), A = f.ans, go = A ? hyp(A.x - p.x, A.y - p.y) : 9; if (A && time >= A.t && (go < .2 && time - A.t < .5 || /* she runs: the next bend is still far, so a tenth of a second changes nothing */ G && A.own && go < .9 && time - A.t < .1 && hyp(A.r.all[0]?.x - p.x, A.r.all[0]?.y - p.y) > 2.5)) return this.done(A.r, goal, p, e);
    if (!this.run(g, f, s)) { const o = this.last.get(id); return o && hyp(o.next.x - p.x, o.next.y - p.y) > .6 ? o : { next: goal, len: hyp(goal.x - p.x, goal.y - p.y), wait: 1 }; }
    const L = this.line(g, f, s, p, e.short ? null : { x: goal.x, y: goal.y }); f.ans = { x: p.x, y: p.y, t: time, r: L, own: G ? 1 : 0 }; this.wall = performance.now(); return this.done(L, goal, p, e, id);
  }
  done(L, goal, p, e, id) { // near the end of the way, and when she sees it, the answer is the goal itself
    const all = L.all, n = all[0], one = all.length < 2, at = one && (!e.short || e.short < 1.3 || hyp(n.x - p.x, n.y - p.y) < .5), r = { next: at ? goal : n, len: L.len + (one && e.short ? at ? e.short : 0 : 0), all: at ? [goal] : e.short ? all : [...all.slice(0, -1), goal] }; if (e.short) r.short = e.short; if (e.short > 2.5) r.lost = 1; if (id) { this.last.set(id, r); if (this.last.size > 60) this.last.delete(this.last.keys().next().value); } return r;
  }
}

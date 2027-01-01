// The ground of the cold night as a net of small squares: where one can stand, how far the next wall is, and for every goal which way leads there. No pictures in here.
// A way is found once for a goal and then read by everybody who goes there, so thirty creatures cost no more than one.
const hyp = Math.hypot;
export class Ways {
  // on: n x n squares, 1 where one can stand. size: how far the field reaches from its middle
  constructor(on, n, size) { this.on = on; this.n = n; this.size = size; this.q = size * 2 / n; this.fields = new Map(); this.extra = new Uint16Array(n * n); this.near = this.edges(); }
  i(v) { return Math.floor((v + this.size) / this.q); } at(i) { return (i + .5) * this.q - this.size; }
  cell(x, y) { const n = this.n, i = this.i(x), j = this.i(y); return i < 0 || j < 0 || i >= n || j >= n ? -1 : j * n + i; }
  firm(x, y) { const k = this.cell(x, y); return k >= 0 && this.on[k] > 0; }
  // how far it is from each square to the next one where nobody can stand, in steps
  edges() {
    const { n, on, q } = this, D = new Float32Array(n * n), a = q, b = q * 1.414; for (let k = 0; k < n * n; k++) D[k] = on[k] ? 9 : 0; const g = (i, j) => i < 0 || j < 0 || i >= n || j >= n ? 0 : D[j * n + i];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (D[k]) D[k] = Math.min(D[k], g(i - 1, j) + a, g(i, j - 1) + a, g(i - 1, j - 1) + b, g(i + 1, j - 1) + b); }
    for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) { const k = j * n + i; if (D[k]) D[k] = Math.min(D[k], g(i + 1, j) + a, g(i, j + 1) + a, g(i + 1, j + 1) + b, g(i - 1, j + 1) + b); } return D;
  }
  gap(x, y) { const { n, near } = this, u = (x + this.size) / this.q - .5, v = (y + this.size) / this.q - .5, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; if (i < 0 || j < 0 || i >= n - 1 || j >= n - 1) return 0; const k = j * n + i; return (near[k] * (1 - f) + near[k + 1] * f) * (1 - g) + (near[k + n] * (1 - f) + near[k + n + 1] * f) * g; }
  // out of walls and away from edges
  keep(m, r) {
    const d = this.gap(m.x, m.y), want = r + this.q * .5; if (d >= want) { m.gx = m.x; m.gy = m.y; return false; } const e = .3, x = this.gap(m.x + e, m.y) - this.gap(m.x - e, m.y), y = this.gap(m.x, m.y + e) - this.gap(m.x, m.y - e), l = hyp(x, y);
    if (l > .02) { const k = Math.min(want - d, .22) / l; m.x += x * k; m.y += y * k; } if (!this.firm(m.x, m.y) && m.gx !== undefined) { m.x = m.gx; m.y = m.gy; } return true;
  }
  // the nearest square where somebody has room
  spot(x, y, r = .5) { if (this.gap(x, y) > r) return { x, y }; let b = null, w = 1e9; for (let d = .5; d < 6 && !b; d += .5) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, X = x + Math.sin(a) * d, Y = y + Math.cos(a) * d; if (this.gap(X, Y) > r && d < w) { w = d; b = { x: X, y: Y }; } } return b || { x, y }; }
  // is the way between two places free
  sees(x0, y0, x1, y1) { const l = hyp(x1 - x0, y1 - y0), n = Math.ceil(l / (this.q * .9)); for (let i = 1; i < n; i++) { const u = i / n; if (!this.firm(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u)) return false; } return true; }
  // the distance of every square from a goal (or from several). extra: what stands in the way for those who cannot climb
  field(key, goals, heavy = 0) { let F = this.fields.get(key); if (!F) this.fields.set(key, F = this.reach(goals, heavy)); return F; }
  forget(f) { for (const k of [...this.fields.keys()]) if (f(k)) this.fields.delete(k); }
  reach(goals, heavy) {
    const { n, on, near, extra } = this, D = new Float32Array(n * n).fill(1e9), B = [[]], put = (k, d) => { if (d >= D[k]) return; D[k] = d; (B[d | 0] ||= []).push(k); };
    for (const g of goals) { const s = this.spot(g.x, g.y, .1), k = this.cell(s.x, s.y); if (k >= 0) put(k, 0); }
    for (let d = 0; d < B.length; d++) { const L = B[d]; if (!L) continue; for (let a = 0; a < L.length; a++) { const k = L[a]; if ((D[k] | 0) !== d) continue; const i = k % n, j = (k - i) / n; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { if (!u && !v) continue; const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= n || J >= n) continue; const q = J * n + I; if (!on[q] || u && v && (!on[j * n + I] || !on[J * n + i])) continue; put(q, D[k] + (u && v ? 7 : 5) + (near[q] < .6 ? 34 : near[q] < .8 ? 14 : near[q] < 1.3 ? 3 : 0) + (heavy ? extra[q] : 0)); } } B[d] = null; } return D;
  }
  far(F, x, y) { const k = this.cell(x, y); return k < 0 ? 1e9 : F[k] / 5 * this.q; }
  // the direction in which the way goes on from here. A few squares are read ahead, so nobody walks in a zigzag
  toward(F, x, y, out, ahead = 4) {
    const { n } = this; let k = this.cell(x, y); if (k < 0) { out.x = -x; out.y = -y; } else { if (F[k] >= 1e9) { const s = this.spot(x, y, .1); k = this.cell(s.x, s.y); if (k < 0) k = 0; } for (let a = 0; a < ahead; a++) { const i = k % n, j = (k - i) / n; let b = k, w = F[k]; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= n || J >= n) continue; const q = J * n + I; if (F[q] < w) { w = F[q]; b = q; } } if (b === k) break; k = b; } const i = k % n; out.x = this.at(i) - x; out.y = this.at((k - i) / n) - y; }
    const l = hyp(out.x, out.y); if (l < .3) { out.x = out.y = 0; return out; } out.x /= l; out.y /= l; return out;
  }
}

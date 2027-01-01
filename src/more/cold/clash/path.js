// Is there a straight way between two spots, and if not, which points lead round
import { wet } from '../../city/water.js';
const { hypot, min, abs } = Math;
const open9 = (W, a, b, r) => { const d = hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / .25); for (let i = 1; i < n; i++) if (!W.free(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, r) || wet(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) !== null) return false; return true; };
// points to walk over from a to b, [] when nothing is in the way, null when there is no way within a few steps round both
export function path(G, a, b, r = .24) {
  const W = G.W; if (open9(W, a, b, r)) return []; const q = .5, m = 9, x0 = min(a.x, b.x) - m, y0 = min(a.y, b.y) - m, w = Math.ceil((abs(a.x - b.x) + 2 * m) / q), h = Math.ceil((abs(a.y - b.y) + 2 * m) / q); if (w * h > 9000) return null;
  const C = new Int8Array(w * h), ok = (i, j) => { if (i < 0 || j < 0 || i >= w || j >= h) return 0; const k = j * w + i; if (!C[k]) { const x = x0 + i * q, y = y0 + j * q; C[k] = W.free(x, y, r) && wet(x, y) === null ? 1 : -1; } return C[k] > 0; }, si = Math.round((a.x - x0) / q), sj = Math.round((a.y - y0) / q), ti = Math.round((b.x - x0) / q), tj = Math.round((b.y - y0) / q), P = new Int32Array(w * h).fill(-2), Q = [[]], D = new Float32Array(w * h).fill(1e9); C[sj * w + si] = C[tj * w + ti] = 1;
  // rings of equal length, a tenth of a step wide
  const put = (k, d) => { const n = Math.round(d * 5); (Q[n] ||= []).push(k); }; D[sj * w + si] = 0; P[sj * w + si] = -1; put(sj * w + si, 0); const goal = tj * w + ti; let done = 0;
  for (let n = 0; n < Q.length && !done; n++) for (const k of Q[n] || []) { if (Math.round(D[k] * 5) !== n) continue; if (k === goal) { done = 1; break; } const i = k % w, j = k / w | 0; for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { if (!di && !dj || !ok(i + di, j + dj) || di && dj && (!ok(i + di, j) || !ok(i, j + dj))) continue; const e = D[k] + (di && dj ? 1.414 : 1), u = (j + dj) * w + i + di; if (e < D[u] - .01) { D[u] = e; P[u] = k; put(u, e); } } }
  if (!done) return null; const L = []; for (let k = goal; k >= 0; k = P[k]) L.push({ x: x0 + (k % w) * q, y: y0 + (k / w | 0) * q }); L.reverse(); L[0] = a; L[L.length - 1] = b; const o = []; let i = 0; while (i < L.length - 1) { let j = min(L.length - 1, i + 40); while (j > i + 1 && !open9(W, L[i], L[j], r)) j--; if (j < L.length - 1) o.push(L[j]); i = j; } return o;
}

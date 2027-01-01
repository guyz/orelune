// The ground of a gate. It is measured from the fire outward, step by step: so a bridge with a high back belongs to it, and the far bank that nobody can reach does not.
import * as T from '../../../../vendor/three.module.js';
import { LEAN } from '../../../shelf.js';
import { Field, SIZE, N } from '../clash/field.js';
const rest = () => new Promise(r => requestAnimationFrame(r)), KEPT = new Map();
export class Ground extends Field {
  stands(x, y, z, r) { const W = this.G.W; if (!W.free(x, y, r)) return false; const p = this.p; p.x = x; p.y = y; p.z = W.z(x, y, z + .4); if (Math.abs(p.z - z) > .62) return false; W.slide(p, r); return Math.hypot(p.x - x, p.y - y) < .12; }
  async survey(x, y, key, from) {
    const W = this.G.W, half = T.DataUtils.toHalfFloat, n = N, H = this.h = new Float32Array(n * n), D = this.on = new Uint8Array(n * n), z0 = this.z = W.z(x, y, this.G.a.pos.z + .5); this.x = x; this.y = y; const at = i => ((i + .5) / n * 2 - 1) * SIZE, old = KEPT.get(key); let t = performance.now();
    if (old) { H.set(old.H); D.set(old.D); } else {
      const seen = new Uint8Array(n * n), Q = []; for (const [fx, fy] of from) { const i = Math.floor(((fx - x) / SIZE + 1) / 2 * n), j = Math.floor(((fy - y) / SIZE + 1) / 2 * n); for (let r = 0, ok = 0; r < 5 && !ok; r++) for (let v = -r; v <= r && !ok; v++) for (let u = -r; u <= r; u++) { const k = (j + v) * n + i + u, X = x + at(i + u), Y = y + at(j + v), z = W.z(X, Y, z0 + .5); if (i + u < 0 || j + v < 0 || i + u >= n || j + v >= n || seen[k] || Math.abs(z - z0) > 1.6 || !this.stands(X, Y, z, .1)) continue; seen[k] = 1; D[k] = 1; H[k] = z - z0; Q.push(k); ok = 1; break; } }
      for (let a = 0; a < Q.length; a++) { const k = Q[a], i = k % n, j = (k - i) / n, z = H[k] + z0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= n || J >= n) continue; const q = J * n + I; if (seen[q]) continue; const X = x + at(I), Y = y + at(J); if (!this.stands(X, Y, z, .1)) continue; seen[q] = 1; D[q] = 1; H[q] = W.z(X, Y, z + .4) - z0; Q.push(q); } if (!(a & 15) && performance.now() - t > (LEAN ? 2.5 : 4)) { await rest(); t = performance.now(); } }
      // around what can be walked on the height goes on, so that light and marks do not end in a step
      for (let r = 0; r < 3; r++) for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; if (D[k] || seen[k] > 1) continue; let s = 0, c = 0; for (const q of [k - 1, k + 1, k - n, k + n]) if (D[q] || seen[q] === r + 2 - 1 && r) { s += H[q]; c++; } if (c) { H[k] = s / c; seen[k] = r + 2; } } KEPT.set(key, { H: H.slice(), D: D.slice() });
    }
    const A = new Uint16Array(n * n * 2); for (let k = 0; k < n * n; k++) { A[k * 2] = half(H[k]); A[k * 2 + 1] = half(D[k]); } const m = this.map = new T.DataTexture(A, n, n, T.RGFormat, T.HalfFloatType); m.minFilter = m.magFilter = T.LinearFilter; m.needsUpdate = true; return this;
  }
  // the height of a place, read from what was measured
  up(x, y) { const n = N, u = Math.max(0, Math.min(n - 1.001, (x / SIZE + 1) / 2 * n - .5)), v = Math.max(0, Math.min(n - 1.001, (y / SIZE + 1) / 2 * n - .5)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * n + i, H = this.h; return this.z + (H[k] * (1 - f) + H[k + 1] * f) * (1 - g) + (H[k + n] * (1 - f) + H[k + n + 1] * f) * g; }
}

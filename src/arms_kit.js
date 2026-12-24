import * as T from '../vendor/three.module.js';
import { clamp, lerp, damp, ss, wrap } from './rig.js';
// The plain tools all weapons share: how a move is written down and how one moment of it is read. A new kind of weapon imports from here, see arms.js
export { clamp, lerp, damp, ss, wrap };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), rr = (a, b) => a + (b - a) * Math.random(), yawTo = (dx, dy) => Math.atan2(dx, -dy), DEG = Math.PI / 180, TAU = Math.PI * 2;
export const E = { in: t => t * t * t, out: t => 1 - (1 - t) ** 3, io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, lin: t => t, snap: t => 1 - (1 - t) ** 5 };
// R, L: where a hand is (angle round the body in degrees, 0 in front and plus toward her left, distance, height) and where its weapon points (angle, rise)
// S: the same for a shaft that both hands hold, and H: where along the shaft they hold it
export const K = (t, o, e) => ({ t, e, ...o });
export const BODY = ['hip', 'hr', 'sp', 'ch', 'hd', 'fR', 'fL', 'pt', 'kn'], LAST = ['R', 'L', 'N', 'S', 'H', 'F', 'E', 'two', 'g', 'ax'];
export const polar = (c, o = V()) => o.set(Math.sin(c[0] * DEG) * c[1], -Math.cos(c[0] * DEG) * c[1], c[2]), axis = (c, o = V()) => { const e = c[4] * DEG, k = Math.cos(e); return o.set(Math.sin(c[3] * DEG) * k, -Math.cos(c[3] * DEG) * k, Math.sin(e)); };
export const near = (a, b) => { while (a - b > 180) a -= 360; while (a - b < -180) a += 360; return a; };
const spot = (A, t) => { const L = A.keys; let i = 0; while (i < L.length - 2 && t > L[i + 1].t) i++; const a = L[i], b = L[i + 1] || a; return [a, b, b === a ? 0 : E[b.e || 'io'](clamp((t - a.t) / (b.t - a.t)))]; };
export const sample = (A, n, t = A.t / A.dur) => { if (A.keys[0][n] === undefined) return null; const [a, b, u] = spot(A, t); return typeof a[n] === 'number' ? lerp(a[n], b[n], u) : a[n].map((v, j) => lerp(v, b[n][j], u)); };
export const spun = (A, t) => { if (A.keys[0].spin === undefined) return 0; const [a, b, u] = spot(A, t); return lerp(a.spin || 0, b.spin || 0, u); };
// what a key leaves out about the hands and the weapon stays as it was in the key before
export const fill = m => { if (m.filled) return m; for (const n of LAST) { let last = m.keys.find(k => k[n] !== undefined)?.[n]; if (last === undefined) continue; for (const k of m.keys) k[n] !== undefined ? last = k[n] : k[n] = last; } m.filled = 1; return m; };
// the same move seen in a mirror: right becomes left
export const flip = m => { const x = v => v && [-v[0], v[1], v[2]], h = v => v && [-v[0], v[1], v[2], -v[3], v[4]], yz = v => v && [v[0], -v[1], -v[2]], put = (o, n, v) => { if (v !== undefined) o[n] = v; }; return { ...m, filled: 0, w: m.w && [...m.w].map(c => c === 'R' ? 'L' : c === 'L' ? 'R' : c).join(''), keys: m.keys.map(k => { const o = { t: k.t, e: k.e }; put(o, 'R', h(k.L)); put(o, 'L', h(k.R)); put(o, 'S', h(k.S)); put(o, 'H', k.H); put(o, 'two', k.two); put(o, 'E', x(k.E)); for (const n of ['hr', 'sp', 'ch', 'hd']) put(o, n, yz(k[n])); put(o, 'hip', x(k.hip)); put(o, 'fL', x(k.fR)); put(o, 'fR', x(k.fL)); put(o, 'pt', k.pt && [k.pt[1], k.pt[0], k.pt[2]]); put(o, 'kn', k.kn); put(o, 'spin', k.spin === undefined ? undefined : -k.spin); return o; }) }; };
// across her back, leaning the other way from the staff
export const CROSS = { on: 'chest', p: [.010, .232, .020], z: [.40, .05, .92], x: [1, .12, 0] };

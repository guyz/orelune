// One stride, taken from how people really move: the angles of thigh, knee and ankle over a step, once for walking and once for an easy run (after the usual gait studies).
// From them come the way of the foot, how high the hips are, and how the sole rolls from heel to toe. acting.js plants the feet with it, rig.js uses it while a move plays.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, PI = Math.PI, DEG = PI / 180;
// ---------- how long a stride takes and how much of it one foot is on the ground, by speed (body lengths of the figure) ----------
const PACE = [[0, 1.24, .66], [.9, 1.10, .62], [1.4, .97, .58], [1.8, .87, .52], [2.2, .77, .43], [2.7, .715, .368], [3.1, .68, .334], [3.95, .625, .285], [4.5, .60, .262], [5.5, .55, .23], [7, .50, .20]];
export const pace = sp => { let i = 0; while (i < PACE.length - 2 && sp > PACE[i + 1][0]) i++; const a = PACE[i], b = PACE[i + 1], u = clamp((sp - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
export const running = sp => ss(1.65, 2.75, sp);
// share of a step that lies before the hips
export const ahead = sp => lerp(.350, .325, running(sp));
// ---------- the leg in the air, from the push of the toes to the next touch: moment, thigh, knee, ankle (degrees; thigh forward, knee bent, toes down are positive) ----------
const WALK = [[0, -16.5, 28, 14], [.16, -6, 50, 13], [.32, 8, 59, 6], [.50, 20, 47, 1], [.68, 26, 24, 0], [.86, 27, 6, 0], [1, 25, 5, 0]];
const RUN = [[0, -19, 18, 26], [.14, -18, 38, 24], [.30, -7, 64, 14], [.46, 9, 76, 7], [.62, 25, 68, 3], [.77, 32, 44, 0], [.90, 30, 21, 2], [1, 25, 13, 6]];
const at = (K, u, j) => { // a smooth way through the points
  const n = K.length - 1; let i = 0; while (i < n - 1 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], t = clamp((u - a[0]) / h), sl = k => k <= 0 ? (K[1][j] - K[0][j]) / (K[1][0] - K[0][0]) : k >= n ? (K[n][j] - K[n - 1][j]) / (K[n][0] - K[n - 1][0]) : (K[k + 1][j] - K[k - 1][j]) / (K[k + 1][0] - K[k - 1][0]), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * h * sl(i) + (3 * t2 - 2 * t3) * b[j] + (t3 - t2) * h * sl(i + 1);
};
// where the ankle is, seen from the hip: how far ahead, how far below, and how the foot is tilted (toes down is positive)
export function swing(u, sp, l1, l2, o = {}) { const r = running(sp), small = lerp(.60, 1, ss(.3, 1.2, sp)), th = lerp(at(WALK, u, 1), at(RUN, u, 1), r) * DEG, kn = lerp(at(WALK, u, 2), at(RUN, u, 2), r) * DEG * small, an = lerp(at(WALK, u, 3), at(RUN, u, 3), r) * DEG, sh = th - kn; o.y = l1 * Math.sin(th) + l2 * Math.sin(sh); o.z = l1 * Math.cos(th) + l2 * Math.cos(sh); o.pt = an - sh; return o; }
// ---------- how high the hips are, from where they are with straight legs. Walking: highest over the standing leg. Running: lowest there, highest in the air ----------
export function hips(p, S, sp, k = 1) { const r = running(sp), slow = ss(.2, 1.3, sp), w = -.024 - .013 * slow * Math.cos(4 * PI * p), q = -.029 - .017 * Math.cos(4 * PI * (p - S * .36)); return lerp(w, q, r) * k; }
// ---------- the sole on the ground ----------
export const touch = sp => lerp(-.30, -.13, running(sp)); // toes up at the first touch
export const push = (u, sp) => { const r = running(sp); return lerp(1.02, 1.12, r) * lerp(ss(.55, 1.07, u) ** 1.15, ss(.36, 1.07, u) ** 1.4, r) * ss(.10, 1.3, sp); }; // the heel leaves the ground, the foot rolls over its ball
// a tilted foot turns about its ball or about its heel: how far that moves the ankle ahead and up. k: size of the foot
export function roll(pt, k = 1, o = {}) { if (pt >= 0) { const s = Math.sin(pt), c = Math.cos(pt); o.y = (.140 * (1 - c) + .075 * s) * k; o.z = (.140 * s - .075 * (1 - c)) * k; } else { const s = Math.sin(-pt), c = Math.cos(pt); o.y = (-.055 * (1 - c) - .092 * s) * k; o.z = (.055 * s - .092 * (1 - c)) * k; } return o; }
// a correction that starts with error e0 and speed v0, fades over the share a, and comes back over the last share b to e1 and v1 (speeds per unit of u). In between the leg moves as measured
export const ease = (u, e0, v0, e1, v1, a = .46, b = .46) => { let r = 0; if (u < a) { const t = u / a, t2 = t * t, t3 = t2 * t; r += (2 * t3 - 3 * t2 + 1) * e0 + (t3 - 2 * t2 + t) * v0 * a; } if (u > 1 - b) { const t = (u - 1 + b) / b, t2 = t * t, t3 = t2 * t; r += (3 * t2 - 2 * t3) * e1 + (t3 - t2) * v1 * b; } return r; };
// ---------- the whole stride at once, for a body that does not plant its feet by itself. p: 0 is the first touch ----------
const _s = {}, _a = {}, _b = {}, _r = {};
export function cycle(p, sp, Tc, S, reach, l1, l2, hipZ, footZ, o = {}) {
  const k = (l1 + l2) / .767, f0 = ahead(sp), high = hipZ + hips(p, S, sp, k); if (p < S) { const u = p / S, pt = touch(sp) * (1 - ss(0, .16, u)) + push(u, sp); roll(pt, k, _r); o.y = (f0 - u) * reach + _r.y; o.z = _r.z; o.pt = pt; return o; }
  const u = (p - S) / (1 - S), e = 1e-3, q = (1 - S) / S, v = reach * q; swing(u, sp, l1, l2, _s); swing(0, sp, l1, l2, _a); swing(e, sp, l1, l2, _b); const p0 = push(1, sp), pe = push(1 - e, sp), y0 = _a.y, z0 = hipZ + hips(S, S, sp, k) - _a.z - footZ, t0 = _a.pt, dy = (_b.y - _a.y) / e, dz = -(_b.z - _a.z) / e; roll(pe, k, _r); const ye = _r.y, ze = _r.z; roll(p0, k, _r); // the foot leaves the ground with the speed it has there
  const ey0 = (f0 - 1) * reach + _r.y - y0, ez0 = _r.z - z0, v0 = (-v + (_r.y - ye) / e * q) * .6 - dy, w0 = (_r.z - ze) / e * q - dz; swing(1, sp, l1, l2, _a); swing(1 - e, sp, l1, l2, _b); const v1 = -v * .30 - (_a.y - _b.y) / e, p1 = touch(sp); roll(p1, k, _r); const ey1 = f0 * reach + _r.y - _a.y, ez1 = _r.z - (hipZ + hips(1, S, sp, k) - _a.z - footZ), w1 = (_a.z - _b.z) / e;
  o.y = _s.y + ease(u, ey0, v0, ey1, v1); o.z = Math.max(0, high - _s.z - footZ + ease(u, ez0, w0, ez1, w1 * .5)); o.pt = _s.pt + ease(u, p0 - t0, 0, p1 - _a.pt, 0); return o;
}
export { ss as smooth };
// how fast the ankle moves over the ground at the moment the toes push off, seen from the body, per unit of the step in the air
export function leave(sp, S, reach, k = 1, o = {}) { const e = 1e-3, q = (1 - S) / S; roll(push(1 - e, sp), k, _a); roll(push(1, sp), k, _b); o.y = (-reach + (_b.y - _a.y) / e) * q; o.z = (_b.z - _a.z) / e * q; return o; }
// The leg in the air for a foot that was really standing somewhere and must come down somewhere else. f: { u0, y0, h0, pt0, v0, w0 } where it left, y1: where it lands (ahead of the hips), high: hips above the ground
export function fly(u, f, sp, S, y1, high, l1, l2, footZ, k, o = {}) {
  const g = 1 - f.u0, x = f.u0 + u * g, e = 1e-3; swing(x, sp, l1, l2, _s); swing(f.u0, sp, l1, l2, _a); swing(f.u0 + e, sp, l1, l2, _b); const v0 = f.v0 * .6 * g - (_b.y - _a.y) / e * g, w0 = f.w0 * g + (_b.z - _a.z) / e * g, ey0 = f.y0 - _a.y, ez0 = f.h0 - (f.high - _a.z - footZ), et0 = f.pt0 - _a.pt; swing(1, sp, l1, l2, _a); swing(1 - e, sp, l1, l2, _b); const p1 = touch(sp); roll(p1, k, _r); const wide = lerp(.46, .85, ss(0, .25, f.u0)), v1 = (-f.v * .30 - (_a.y - _b.y) / e) * g, w1 = (_a.z - _b.z) / e * g * .5;
  o.y = _s.y + ease(u, ey0, v0, y1 + _r.y - _a.y, v1, wide); o.z = high - _s.z - footZ + ease(u, ez0, w0, _r.z - (high - _a.z - footZ), w1, wide); o.pt = _s.pt + ease(u, et0, 0, p1 - _a.pt, 0, wide); const t = roll(Math.max(0, o.pt), k, _r); o.z = Math.max(o.z, t.z * .96 + .012 * Math.sin(PI * clamp(u))); return o;
}

// Ways in and out of the harbours. A boat comes along the road outside the landing stages, runs up a free channel and lies down at its berth, and it leaves the same way.
// A way is a list of points [x, y, yaw] from the open water to the berth. path() makes a smooth line of it, along() says where the boat is after so and so many units
import { PORTS, KINDS } from './plan.js';
const { sin, cos, abs, max, min, hypot, atan2, PI } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), wrap = a => atan2(sin(a), cos(a)), lerp = (a, b, t) => a + (b - a) * t;
const ROAD = { land: -47.6, coast: -36, hulls: -46, tithe: -57, ebb: -76 };
// at a wall a boat swings round and then runs forward to its place: how far. Where there is little room it is less
const FORE = { 'land:0': -1.4, 'land:barge': .6, 'tithe:ferry': .4, 'coast:5': .4, 'coast:6': 2, 'coast:ferry': 3, 'coast:barge': 1.8, 'hulls:tideboat': .2, 'ebb:4': .8 };
// the berths behind the arm of the mole at Lantern Steps are reached through its mouth in the west
const HOOK = [[3905.8, -31, PI], [3906.6, -23.4, PI - .35], [3911.4, -18.5, PI / 2 + .12]], VIA = {
  'coast:0': [...HOOK, [3916.2, -15.4, PI - .4], [3917, -9.8, PI - .35], [3915.4, -5.4, PI / 2]], 'coast:2': [[3910, -33, PI], [3910, -20, PI]], 'coast:3': [...HOOK, [3916.6, -16, PI - .5], [3918.9, -10, PI], [3919.8, -7.6, PI]], 'coast:4': [...HOOK, [3916.4, -17.2, PI - .7], [3919.2, -15.6, PI]] };
const BACK = new Set(['coast:barge', 'coast:0', 'coast:3', 'coast:4', 'coast:5', 'land:0', 'tithe:ferry']); // these leave stern first, as they came
// south: somebody lies in the berth between this one and the open water. sd: on which side of the stage the boat lies
export function lane(port, key, kind, [x, y, yaw], south, sd, out) {
  const K = KINDS[kind], R = ROAD[port], id = port + ':' + key, stage = cos(yaw) > .7, f = sin(yaw) > 0 ? 1 : -1, L = []; let xr = x;
  if (VIA[id]) { L.push(...VIA[id]); xr = VIA[id][0][0]; }
  else if (stage) { xr = x + sd * (south ? 3.8 : .4); L.push([xr, R + 3, PI], [xr, y - (south ? 2.4 : 5), PI]); }
  else if (out && !BACK.has(id)) L.push([xr = x + f * .9, y - K.len * .5 - 4.5, 0], [x + f * .9, y - K.len * .5 - .7, .15 * f], [x + f * .5, y - 2.6, yaw - .5 * f]);
  else { const k = FORE[id] ?? 3.6; xr = x - f * (k + .8); L.push([xr, y - K.len * .5 - 4.5, PI], [xr, y - K.len * .5 - .7, PI - .12 * f], [x - f * k, y - .9, yaw]); }
  L.push([x, y, stage ? PI : yaw]); const away = L[0][2] > 1 ? 1 : 0, land = port === 'land';
  if (out) return [...L.reverse(), ...(land ? [...(away ? [[xr, R - .6, PI]] : [[xr + 1.2, R + 1, .6]]), [xr + 8, R - .6, PI / 2], [xr + 34, R - .2, PI / 2]] : away ? [[xr, R - 1, PI], [xr + 3, R - 8, PI / 2], [xr + 4, R - 22, 0]] : [[xr, R, 0], [xr, R - 20, 0]])];
  return [...(land ? [[xr + 32, R - .4, -PI / 2], [xr + 8, R - .9, -PI / 2], [xr + 1.2, R - .6, -PI * .78]] : [[xr, R - 18, PI], [xr, R, PI]]), ...L];
}
export function path(L) {
  const S = []; let l = 0; for (let i = 0; i < L.length - 1; i++) {
    const a = L[max(0, i - 1)], b = L[i], c = L[i + 1], d = L[min(L.length - 1, i + 2)], n = hypot(c[0] - b[0], c[1] - b[1]) || .01, v = (p, q, r) => { const h = hypot(r[0] - p[0], r[1] - p[1]) || 1, k = .8 * min(n, hypot(q[0] - p[0], q[1] - p[1]) || n, hypot(r[0] - q[0], r[1] - q[1]) || n) / h; return [(r[0] - p[0]) * k, (r[1] - p[1]) * k]; }, m0 = v(a, b, c), m1 = v(b, c, d), y1 = wrap(c[2] - b[2]);
    for (let j = i ? 1 : 0; j <= 14; j++) { const t = j / 14, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, x = h0 * b[0] + (t3 - 2 * t2 + t) * m0[0] + (1 - h0) * c[0] + (t3 - t2) * m1[0], y = h0 * b[1] + (t3 - 2 * t2 + t) * m0[1] + (1 - h0) * c[1] + (t3 - t2) * m1[1], q = S.at(-1); if (q) l += hypot(x - q[1], y - q[2]); S.push([l, x, y, b[2] + y1 * t2 * (3 - 2 * t)]); }
  }
  return S;
}
export function along(S, l) { let i = 1; while (i < S.length - 1 && S[i][0] < l) i++; const a = S[i - 1], b = S[i], t = clamp((l - a[0]) / (b[0] - a[0] || 1)); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), a[3] + wrap(b[3] - a[3]) * t]; }

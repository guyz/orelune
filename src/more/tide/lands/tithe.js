// Tithe Rock: a rock of dark columns, white with birds. A small quay in the south, then three steps of four each, with rope ladders between them, and the round with the top nest on the highest.
import { rect, disc, line, poly, KIND } from '../../../terrain.js';
import { Place } from '../../../places.js';
import { done } from '../../slow.js';
import { PETAL } from '../../../fx.js';
import { EDGE, BOX, QUAY, OX, HIGHZ, NEST, SPOTS, STEP } from './sea_plan.js';
import { STONE, within, rim, ladder } from './isle_ground.js';
// free ground of one height all round
const W_free = (P, x, y) => { const z = P.z(x, y); return P.W.free(x + X0, y, .5) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => Math.abs(P.z(x + a, y + b) - z) < .3); };
const PI = Math.PI, hyp = Math.hypot, sin = Math.sin, cos = Math.cos, X0 = OX.tithe, E = EDGE.tithe, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), at = k => [SPOTS[k].x - X0, SPOTS[k].y, SPOTS[k].r];
// the front of the second and the third step: how far north the rock begins at each x
const f5 = x => 6.2 + 1.5 * sin(x * .16 + .6) + .7 * sin(x * .43) + (x < -26 ? (-26 - x) * .5 : 0) - 1.2 * Math.exp(-((x - 24) ** 2) / 40), f9 = x => 20 + 1.3 * sin(x * .14 + 2) + .6 * sin(x * .5 + 1) - 4.6 * Math.exp(-((x - 22) ** 2) / 46);
const N = [NEST[0] - X0, NEST[1]], R13 = [1, 43.5, 14.4];
export function* build(W, { seaOf }, G) {
  const P = new Place(W, 'tithe', X0, BOX.tithe, { warp: .9, rough: .2, smooth: 5, seed: 77, theme: 'tithe', wet: HIGHZ, low: -6, own: STONE, ink: { deep: [92, 150, 178], grass: [138, 148, 108], path: [170, 165, 152], rock: [96, 104, 118], floor: [150, 148, 142] } }), f = P.f, q = QUAY.tithe;
  yield* f.bending(); f.lay(rect(-64, -60, 64, 88), { z: -3.4, t: 'deep' });
  // foot of the rock under water, then the first step with the quay
  yield; f.lay(within(E, -2.2, (x, y) => y > -21.5 || x < -17 || x > 17), { z: (x, y) => -3.4 + 2.2 * clamp((rim(E, x, y) + 2.2) / 2.2), t: 'rock', f: 'foot', walk: false, warp: .5 });
  yield; f.lay(within(E, 0), { z: 1, t: 'rock', f: 'sea', warp: .7 }).lay(within(E, 2.6, (x, y) => y > -16 && (x < -7 || x > 11) && y < 6), { t: 'grass', warp: 1.6 });
  yield; f.lay(rect(q.x0 - X0, q.y, q.x1 - X0, q.y + q.back + 1), { z: 1, t: 'floor', f: 'quay', warp: 0 });
  // the steps
  yield; f.lay(within(E, 5, (x, y) => y > f5(x)), { z: 5, t: 'rock', f: 'col', warp: .6 }).lay(within(E, 7.4, (x, y) => y > f5(x) + 3), { t: 'grass', warp: 1.8 });
  yield; f.lay(within(E, 9.8, (x, y) => y > f9(x)), { z: 9, t: 'rock', f: 'col', warp: .6 }).lay(within(E, 11.6, (x, y) => y > f9(x) + 2.6), { t: 'grass', warp: 1.6 });
  // the highest step: the round, and behind it the rock on which the nest lies
  yield; f.lay({ b: [-22, 26, 24, 69], in: (x, y) => hyp(x - R13[0], y - R13[1]) < R13[2] || hyp(x - N[0], (y - N[1]) * 1.05) < 7 || Math.abs(x - 1) < 9 && y > 50 && y < 62 }, { z: 13, t: 'rock', f: 'col', warp: .5 }).lay(disc(1, 43.5, 10.6, 9.6), { t: 'path', warp: 1.6 });
  // towers behind the nest and at the sides, nobody stands on them
  for (const [x, y, a, b, z] of [[-8.6, 64.4, 4.6, 3.6, 17.2], [10.8, 64, 4.4, 3.8, 16.4], [-15.6, 58, 3.4, 4, 14.6], [18, 57, 3, 3.6, 13.8]]) f.lay(disc(x, y, a, b), { z, t: 'rock', f: 'col', walk: false, warp: .8 });
  // a cleft in the second step, open to the south: a rope bridge leads over it, below lies a quiet corner
  yield; f.lay(poly([-5.9, 17], [-2.6, 17], [-2.5, 22], [-3.0, 26.4], [-4.6, 27], [-5.6, 25], [-5.7, 21]), { z: 5, t: 'rock', f: 'col', warp: .25 });
  // paths, trodden to the bare ground
  const PATH = [line(2, [0, -19], [4, -8], [6, 2]), line(1.6, [-8, -17], [-15, -10], [-18.4, -8.4]), line(1.5, [6, 9], [-2, 13], [-12, 16]), line(1.5, [6, 9], [14, 9.4], [22, 9.6]), line(1.5, [-12, 23], [-6.4, 23.6], [-1.8, 23.6], [4, 25.4]), line(1.4, [-12, 24], [-20, 27]), line(1.4, [5, 25], [18, 28], [22, 40], [20, 50]), line(1.4, [-20, 28], [-22, 40], [-18, 50]), disc(...at('rest_tithe').slice(0, 2), 4.2, 3.4)]; for (const l of PATH) f.lay(l, { t: 'path', warp: .7, only: (h, k) => k === 'grass' || k === 'rock' });
  // rope ladders: [x, height at the foot]. The cliff steps back for each of them
  const up = (x, y, z, F) => { f.lay(rect(x - 1.2, y - 1.8, x + 1.2, y + 1.8), { z, t: 'rock', warp: 0 }).lay(rect(x - 2.4, y + 1.7, x + 2.4, y + 4), { z: z + 4, t: 'path', f: 'col', warp: 0 }).lay(rect(x - 1.8, y - 4.4, x + 1.8, y - 1.7), { z, t: 'path', warp: 0 }); ladder(P, x, y, z); };
  up(6, f5(6) + .5, 1); up(-23.4, f5(-23.4) + .5, 1); up(-12, f9(-12) + .5, 5); up(24.6, f9(24.6) + .6, 5); up(4, 28.4, 9);
  const BR = f.plat(-6.0, 22.6, -2.1, 24.5, (x, y) => 9.02 - .34 * sin(PI * clamp((x + 6) / 3.9)), 'sn', { thick: .3 });
  P.dirt = (x, y) => PATH.some(l => l.in(x, y)); yield* f.finishing(); dress(P, f);
  P.start = { x: STEP.tithe[0], y: STEP.tithe[1], yaw: PI }; P.mood = () => 'tithe';
  P.name = (x, y) => { const z = P.z(x, y); return hyp(x - 1, y - 43.5) < 15 || y > 54 && z > 11 ? 'The Top Nest' : x < -13 && z > 7 ? 'The Hawk Ledges' : x > 13 && y < 16 && z > 3 ? 'The Lower Nests' : y < 5 && z < 3 ? y < -13 ? 'The Quay of Tithe Rock' : 'The Lee' : 'Tithe Rock'; };
  P.gust = [5, 9, 2.2]; P.tick = (Q, dt) => { // loose down drifts over the round, always the same way
    const a = Q.focus; if (hyp(a.x - X0 - 1, a.y - 46) > 26 || Math.random() > dt * 9) return; const x = X0 - 15 + Math.random() * 26, y = 32 + Math.random() * 30; Q.fx.one(x, y, 13.2 + Math.random() * 1.6, { shape: PETAL, c: Math.random() < .7 ? [.95, .95, .92] : [.80, .84, .88], s: .06 + Math.random() * .08, life: 4 + Math.random() * 3, vx: 1.5 + Math.random(), vy: .3, vz: .12, sway: .7, spin: Math.random() * 3 - 1.5, add: 0, fadeIn: 5, a: .95 }); }; yield* done(P, Object.keys(KIND)); seaOf(f, { zone: 'tithe', ox: X0, box: BOX.tithe, step: .6, swell: .75, bed: () => -3.4, G }); return P;
}
function dress(P, f) {
  const put = (n, x, y, o = {}) => P.put('tr_' + n, x, y, o), R = (x, y, z, r, k, c = [1, .70, .38], t = 'cloth') => P.lamp(x, y, z, r, c, k, t), COL = ['col1', 'col2', 'col3', 'col4'], SEAC = ['sea1', 'sea2'], onq = (x, y) => y < -21 && Math.abs(x) < 16, near = (x, y) => (P.ladders || []).some(([a, b]) => Math.abs(x - a) < 1.5 && Math.abs(y - b) < 2.4), sits = P.sits = [], air = P.air = []; let n = 0; P.birdsit = 'tr_bird'; P.birdfly = 'tr_birdfly';
  // cliffs: one piece for each step of four, turned to every side that the camera can see
  P.faces({
    col: { gap: 3.5, put: (x, y, a, hz, lz, m, k) => {
      if (near(x, y)) return; const low = Math.max(lz, -3.4); let z = hz - 4.18; put(COL[n++ % 4], x - m[0] * .30, y - m[1] * .30, { z, r: a, sx: k * 1.04 }); if (hz - low > 5.2) put(COL[(n + 2) % 4], x + m[0] * .1, y + m[1] * .1, { z: z - 3.9, r: a, sx: k * 1.05 });
      if (m[1] < -.3) { if (P.rnd() < .34 && low < 1.4 && !near(x + m[0] * 2, y + m[1] * 2)) put(P.pick(['low1', 'low2']), x + m[0] * P.r(1.5, 2.1), y + m[1] * P.r(1.5, 2.1), { z: low, r: a + P.r(-.4, .4), c: 1.1, h: 1 }); if (P.rnd() < .5) sits.push([x + P.r(-1, 1), y - m[1] * .5, hz, P.r(0, 6)]); } } },
    sea: { gap: 3.6, min: .8, back: 1, put: (x, y, a, hz, lz, m, k) => { if (onq(x, y)) return; put(SEAC[n++ % 2], x, y, { z: hz - 4.36, r: a, sx: k * 1.05 }); if (P.rnd() < .4) put(P.pick(['low1', 'low2', 'stack3']), x + m[0] * P.r(1.8, 3), y + m[1] * P.r(1.8, 3), { z: P.r(-1.0, -.4), r: P.r(0, 6), s: P.r(.8, 1.1) }); } },
    foot: { gap: 9, put() {} }, quay: { gap: 9, put() {} } });
  // towers in the sea all round, highest where the wind comes from
  for (const [k, x, y, s, r] of [['stack1', -43, -6, 1, .4], ['stack2', -38, -15, .9, 2], ['stack3', -33, -20, 1, 1], ['stack1', 44, 6, .95, 2.2], ['stack2', 41, -7, 1, .5], ['stack3', 36, -14, 1.1, 3], ['stack2', 46, 24, 1.1, 4], ['stack1', 42, 50, 1, 1.2], ['stack2', -45, 26, 1, 5], ['stack1', -43, 50, 1.05, 3], ['stack3', -47, 12, 1.2, 2]]) put(k, x, y, { z: -3.2, s, r });
  // the lee: house of the climbers, fire place with a wall against the wind, scale house, drying poles
  const [ix, iy] = [SPOTS.inn_tithe.x - X0, SPOTS.inn_tithe.y], [mx, my] = at('market_tithe'), [rx, ry] = at('rest_tithe'), [wx, wy] = at('work_tithe'), [hx, hy] = at('hunt_tithe'), [fx, fy] = at('fish_tithe');
  put('house', ix, iy + 3.0, { b: [6.2, 4], h: 5 }); R(ix, iy + .4, 2.8, 5, .9); put('scale', mx, my + 1.6, { b: [4, 1.6], h: 3 }); R(mx, my, 2.6, 5, .8);
  put('fire', rx, ry, { c: .6, h: .8 }); P.fires = [[rx, ry]]; R(rx, ry, 1.8, 5.4, .9, [1, .55, .24], 'fire'); put('windbreak', rx - .4, ry + 2.8, { b: [4, .7], h: 2 }); put('dryrack', 15, -10.6, { b: [3.4, .4], h: 2 }); put('dryrack', 16.4, -7.4, { b: [3.4, .4], h: 2, r: .06 }); put('basketwork', 11.4, -10.2, { c: .9, h: 1 }); put('hoist', 14.6, f5(14.6) + 1.7, { z: 5, c: .4 }); put('hoist', 9.4, f9(9.4) + 1.6, { z: 9, c: .4 }); put('bridge', -4.05, 23.55, { z: 9.02, over: 1 });
  // the lower nests where down is gathered, and the western ledges
  put('nestpen', wx - 2.6, wy + 2.7, { b: [3.2, .8], h: 1 }); put('nestpen', wx + 2.6, wy + 2.9, { b: [3.2, .8], h: 1, r: -.05 }); put('basketwork', wx + 5, wy - .4, { c: .9, h: 1, r: 1.2 }); put('feathers', wx - .4, wy + .8, { z: 5.03 });
  for (const [x, y, k] of [[hx - 4.4, hy + 3.4, 1], [hx + 4.2, hy + 3.8, 2], [hx - 3.6, hy - 3.4, 2], [24, 45, 1], [20.6, 47.4, 2], [22, 34, 2], [-16, 45, 1], [-19, 40, 2], [28.4, 24, 1], [-31, 15, 1], [-29, 21, 2], [17, 12, 2], [9, 13.6, 1]]) put('nests' + k, x, y, { r: P.r(0, 6), c: .7, h: .6 });
  // the top nest at the northern rim of the round
  const [nx, ny, nz] = [N[0], N[1], 13]; put('topnest', nx, ny, { z: nz }); for (let i = 0; i < 9; i++) { const a = PI * (i / 8) * 1.24 - .38; P.W.block(X0 + nx + cos(a) * 4.1, ny + sin(a) * 3.5, .7); } for (const [x, y] of [[-3.4, 57], [6.2, 56.6], [-9, 50], [11.6, 51], [-10.4, 41], [13, 38]]) put('feathers', x, y, { r: P.r(0, 6), z: 13.03 });
  // large things that one sees from far: the drying frames, columns that fell over together, a heap of stones by the climbers
  put('bigrack', 15.8, 22.6, { z: 9, b: [6, 1.6], h: 3.2 }); put('bigrack', -13, 11.6, { z: 5, b: [6, 1.6], h: 3.2, r: .06 }); put('fallen', 24, -5.4, { b: [6.2, 2.6], h: 1.4, r: -.12 }); put('fallen', -27.4, -3.6, { b: [6, 2.6], h: 1.4, r: .2 }); put('fallen', 14.2, 15.4, { b: [6, 2.4], h: 1.4 }); put('fallen', -15.4, 33, { b: [6, 2.4], h: 1.4, r: .5 }); put('cairn', -17.6, 44, { c: .6, h: 1.6 }); put('cairn', 1.6, 12.4, { c: .6, h: 1.6 }); put('cairn', 19.4, 36.6, { c: .6, h: 1.6 });
  // the round: bones of what she ate, shells of those who hatched long ago
  put('shell1', -7.2, 56.8, { z: 13, c: 1.05, h: 2.2 }); put('shell2', 8.8, 57.2, { z: 13, c: 1.1, h: 2, r: .4 }); put('shell2', 18.4, 47.6, { c: 1.1, h: 2, r: 2.4, s: .9 }); for (const [x, y, a, k] of [[-8.6, 51.6, .5, 1], [10.6, 50.4, 2.6, .9], [-10.4, 38.4, 1.9, 1], [11.4, 37.4, -.7, 1.05], [-1.6, 31.8, .1, .8], [-5.4, 54.4, 2.9, .7], [6.6, 54.2, -.3, .75]]) put('fishbone', x, y, { z: 13.02, r: a, s: k });
  // ropes and strips of red cloth where the paths run near an edge
  for (const [x, y, r] of [[-2, 31.4, .2], [9.6, 31.4, -.2], [-8.2, 34, .9], [13.4, 36.4, -1]]) put('handrope', x, y, { r }); for (const [x, y, k] of [[8.6, f5(8.6) + 2, 1], [-21, f5(-21) + 2, 2], [-9.6, f9(-9.6) + 2.2, 1], [27, f9(27) + 2.4, 2], [7.4, 31.6, 1], [-12.6, -19.4, 2], [13, 53.6, 2]]) put('windflag' + k, x, y, { c: .25, h: 3 });
  put('tree', 27, 2.6, { c: .5, r: .2 }); put('tree', -28.6, 33.6, { c: .5, r: -.3 }); put('tree', 21.4, 43, { c: .5, s: .9 });
  P.scatter(26, 900, (x, y, k) => k === 'rock' && !near(x, y) && hyp(x - 1, y - 43.5) > 14.8 && P.z(x, y) > .9, () => ({ n: P.pick(['tr_low1', 'tr_low2', 'tr_rubble']), r: P.r(0, 6), s: P.r(.7, 1), c: .9, h: .8, gap: 1.6, edge: 1.2 }));
  const step = (a, b) => (x, y, k) => k === 'grass' && !P.dirt(x, y) && P.z(x, y) > a && P.z(x, y) < b; P.scatter(150, 2600, step(0, 3), () => ({ n: 'tr_rushes', r: P.r(-.5, .5), s: P.r(.8, 1.4), gap: .4 })); P.scatter(26, 900, step(0, 3), () => ({ n: 'tr_flower', r: P.r(0, 6), s: P.r(.8, 1.2), gap: .6 }));
  P.scatter(120, 2600, step(4, 6), () => ({ n: P.pick(['tr_heather1', 'tr_heather2']), r: P.r(0, 6), s: P.r(.9, 1.7), gap: .5 })); P.scatter(24, 900, step(4, 6), () => ({ n: P.pick(['tr_low2', 'tr_rubble']), r: P.r(0, 6), s: P.r(.5, .8), c: .6, h: .5, gap: 1.2, edge: 1 })); P.scatter(170, 2600, step(8, 10), () => ({ n: P.rnd() < .5 ? 'tr_tuft1' : 'tr_tuft2', r: P.r(-.35, .35), s: P.r(1, 1.7), t: [1.32, 1.16, .92], gap: .4 }));
  // flocks: when one of them rises, all rise
  for (const [k, x, y, n] of [[1, -20, 31, 11], [2, 12, 20.4, 12], [3, 20, -13, 9], [4, -4, 14.6, 10], [5, 22.6, 38, 9]]) for (let i = 0, m = 0; i < 90 && m < n; i++) { const a = P.r(0, 6.28), d = P.r(.4, 3.6), u = x + cos(a) * d, v = y + sin(a) * d * .8; if (!W_free(P, u, v)) continue; m++; sits.push([u, v, P.z(u, v), P.r(-.6, .6), k]); }
  P.scatter(46, 700, (x, y, k) => k !== 'floor' && P.z(x, y) > 4 && hyp(x - 1, y - 43.5) > 12, (x, y) => { sits.push([x, y, P.z(x, y), P.r(0, 6)]); return null; });
  for (const [x, y, z, r, v] of [[-10, 0, 9, 7, .5], [12, 6, 10, 9, -.42], [-20, 26, 15, 8, .46], [18, 30, 16, 10, .4], [2, 44, 21, 12, -.34], [4, 58, 20, 8, .5], [-26, 44, 15, 8, -.45], [28, 12, 11, 7, .5], [0, -22, 7, 11, .36], [22, 50, 18, 9, -.4], [-4, 20, 14, 8, .48], [30, -10, 8, 8, -.44], [-30, -8, 8, 9, .4]]) air.push([x, y, z, r, v]);
}

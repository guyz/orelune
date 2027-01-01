// The Low Orchard: rows of trees that turned to stone. Twice a day the sea goes away and one can walk between them. Only the sill in the south, with the quay, the house on stilts and the bell, never goes under.
import { rect, disc, line, poly, KIND } from '../../../terrain.js';
import { Place } from '../../../places.js';
import { done } from '../../slow.js';
import { SOFT } from '../../../fx.js';
import { EDGE, SILL, BOX, QUAY, OX, HIGHZ, LOWZ, SPOTS, STEP, coming } from './sea_plan.js';
import { SILT, TIDE9, WAYS9, within, rim, inside } from './isle_ground.js';
const PI = Math.PI, hyp = Math.hypot, sin = Math.sin, cos = Math.cos, X0 = OX.ebb, E = EDGE.ebb, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, at = k => [SPOTS[k].x - X0, SPOTS[k].y, SPOTS[k].r];
// the two furrows through which the water leaves and comes back: points, and half their width
const FURROW = [[4.2, [60, -3], [46, 3], [30, 12], [19, 20], [14, 29], [18, 41], [30, 50]], [2.6, [-62, -4], [-44, 1], [-33, 10], [-26, 22], [-30, 34], [-40, 46]]];
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)); return hyp(x - a[0] - dx * t, y - a[1] - dy * t); };
const furrow = (x, y) => { let m = 9; for (const [w, ...L] of FURROW) for (let i = 1; i < L.length; i++) m = Math.min(m, seg(x, y, L[i - 1], L[i]) / w); return m; }; // 0 in its middle, 1 at its edge
const bed = (x, y) => -1.5 + .10 * sin(x * .13 + 1) * cos(y * .11) + .05 * sin(x * .37 + y * .29) - .62 * smooth((1.25 - furrow(x, y)) / .75);
const STAIR = [-4, -21.3], WAY = WAYS9[0].slice(1), offway = (x, y) => { let m = 99; for (const [w, ...L] of WAYS9) for (let i = 1; i < L.length; i++) m = Math.min(m, seg(x, y, L[i - 1], L[i]) - w); return m; };
export function* build(W, { seaOf }, G) {
  const P = new Place(W, 'ebb', X0, BOX.ebb, { warp: .9, rough: .12, smooth: 5, seed: 53, theme: 'ebb', wet: HIGHZ, low: -6, own: SILT, ink: { deep: [92, 150, 178], grass: [92, 100, 74], path: [138, 132, 128], rock: [120, 118, 124], floor: [146, 144, 146], wood: [130, 126, 128] } }), f = P.f, q = QUAY.ebb, onq = x => x > q.x0 - X0 - 1.5 && x < q.x1 - X0 + 1.5;
  yield* f.bending(); f.lay(rect(-74, -74, 74, 70), { z: -3.4, t: 'deep' });
  const floor = (x, y) => { const r = rim(E, x, y); return r > 5 ? Math.max(-2.17, bed(x, y)) : r > -.5 ? Math.max(-2.17, bed(x, y)) - (5 - r) * .07 : Math.max(-3.4, Math.max(-2.17, bed(x, y)) - .385 - (-.5 - r) * .34); };
  yield; f.lay(within(E, -5.4, (x, y) => !(onq(x) && y < -40)), { z: floor, t: 'path', walk: false, warp: .4 }).lay(within(E, -.4, (x, y) => !(onq(x) && y < -40)), { z: floor, t: 'path', walk: true, warp: .4 });
  // meadows of weed between the rows
  for (const [x, y, a, b] of [[-14, -8, 9, 4.6], [15, -9, 8, 4], [-30, -8, 7, 5], [34, -12, 6.4, 4.4], [-16, 12, 6.6, 5], [12, 6, 6, 4.4], [-10, 26, 6.6, 4.4], [-40, 20, 5, 6], [30, 26, 7, 5.4], [40, 12, 5, 4], [-18, 40, 8, 4.4], [20, 45, 5, 3], [-46, -12, 4, 5]]) f.lay(disc(x, y, a, b), { t: 'grass', warp: 2.2, only: (h, k) => k === 'path' });
  // the sill: old masonry with turf on it, the quay at its southern edge, shingle in the west where the sea puts people ashore
  yield; f.lay({ b: [-41, -47, 41, -20], in: (x, y) => inside(SILL, x, y) }, { z: 1, t: 'grass', f: 'sill', walk: true, warp: .25 });
  yield; f.lay(poly([[-41, -39], [-34, -39.4], [-26, -44.2], [-29, -47.4], [-43, -41]]), { z: (x, y) => 1 - 1.5 * smooth(-(x * .62 + y * .79 + 53) / 7 + .15), t: 'path', walk: true, warp: .2 });
  yield; f.lay(rect(q.x0 - X0, q.y, q.x1 - X0, q.y + q.back), { z: 1, t: 'floor', f: 'quay', warp: 0 });
  const PATH = [line(1.9, [-4, -38], [-5, -31], [-4, -24.6]), line(1.7, [-20.4, -33.4], [-6, -31], [9.4, -36], [22, -32.6]), line(1.5, [-20, -34], [-29, -39]), disc(-6, -30.4, 4.4, 3.4), disc(9.4, -36, 3.4, 2.4)]; for (const l of PATH) f.lay(l, { t: 'path', warp: .7, only: (h, k) => k === 'grass' && h > .5 });
  yield; f.lay(rect(STAIR[0] - 1.6, STAIR[1] - 2.2, STAIR[0] + 1.6, STAIR[1] + 2.4), { z: -1.5, t: 'path', walk: true, warp: 0 }).ramp(...STAIR, 3, 4.4, 's', -1.5, 1, 'rock');
  P.dirt = (x, y) => PATH.some(l => l.in(x, y)); yield* f.finishing(); dress(P, f, bed);
  P.start = { x: STEP.ebb[0], y: STEP.ebb[1], yaw: PI }; P.mood = () => 'ebb';
  P.name = (x, y) => P.z(x, y) > .4 ? y < -37.6 ? 'The Quay of the Low Orchard' : 'The Sill' : hyp(x - 2, y - 38) < 11 ? 'The Oldest Tree' : furrow(x, y) < 1.1 ? 'The Furrow' : hyp(x + 12, y - 2) < 8 ? 'The Broken Row' : 'The Low Orchard';
  // the stair is barred as long as water stands on the ground below
  const bar = Object.assign(P.W.box(X0 + STAIR[0], STAIR[1] - 1.2, 3.4, .3), { z0: -9, z1: 9 }); P.gate = k => { const a = G.a.pos, wet = f.wet > -1.05; bar.on = wet && a.y < STAIR[1] - .6 ? 1 : 0; };
  // the way back of the water shows long before it arrives: streams run in from the rim, the lamps on the posts turn from green to red, the bell swings and the light gets colder
  P.come = 0; let ring = 0, rise = 0; P.tick = (Q, dt, I) => {
    const c = P.come = coming(Q.minute || 0, I.clock), up = c > 0 && f.wet > -1.2; TIDE9.uCome.value = c; const beat = .5 + .5 * sin(Q.time * (2.2 + 2.6 * c)), k = clamp(c * 6);
    for (const l of P.signs) { l.c[0] = .62 + .38 * k; l.c[1] = 1 - .74 * k; l.c[2] = .66 - .50 * k; l.i = .72 + k * (.12 + .55 * beat); l.r = 3.2 + 1.3 * k * beat; }
    if (c > 0 && f.wet < .2 && (ring -= dt) < 0) { ring = c < 1 ? 5.2 - 2.4 * c : 2.4; const d = hyp(Q.a.pos.x - X0 - 3.6, Q.a.pos.y + 26.6); Q.snd.play('bell_low', clamp(1 - d / 110, .16, .8)); Q.fx.one(X0 + 3.6, -26.8, 3.9, { c: [1, .86, .55], s: .3, s1: 2.6, life: 1.1, a: .5, add: 1 }); }
    // small lights rise from the pools and from the breaks, slowly, as if they were under water
    if ((rise -= dt) < 0) { rise = .34; const a = Q.focus, L = P.glow, g = L[Math.random() * L.length | 0]; if (hyp(a.x - X0 - g[0], a.y - g[1]) < 17 && f.wet < g[2]) Q.fx.one(X0 + g[0] + (Math.random() - .5) * g[4], g[1] + (Math.random() - .5) * g[4] * .6, g[2] + .1, { shape: SOFT, c: g[3], s: .05 + Math.random() * .06, life: 4.5, vz: .28 + Math.random() * .2, vx: (Math.random() - .5) * .12, sway: .35, add: 1, a: .8, fadeIn: 4 }); }
    if (up && Math.random() < dt * 7) { const a = Q.focus, x = a.x + (Math.random() - .5) * 26, y = a.y + (Math.random() - .5) * 15; if (P.z(x - X0, y) < f.wet) Q.fx.one(x, y, f.wet + .05, { c: [.93, .96, .92], s: .12, s1: .7, life: 1.2, a: .45, add: 0 }); } };
  yield* done(P, Object.keys(KIND)); seaOf(f, { zone: 'ebb', ox: X0, box: BOX.ebb, step: .6, swell: .45, bed: (x, y) => inside(SILL, x, y) ? 1 : onq(x) && y < -40 ? -3.4 : rim(E, x, y) > -5.4 ? floor(x, y) : -3.4, G }); return P;
}

function dress(P, f, bed) {
  const put = (n, x, y, o = {}) => P.put('lo_' + n, x, y, o), R = (x, y, z, r, k, c = [1, .70, .38], t = 'cloth') => P.lamp(x, y, z, r, c, k, t), sits = P.sits = [], air = P.air = [], TEAL = [.36, .90, .78], GOLD = [1, .60, .22], glow = P.glow = [], z0 = (x, y) => P.z(x, y); P.signs = []; P.birdsit = 'lo_bird'; P.birdfly = 'lo_birdfly';
  let n = 0; P.faces({ sill: { gap: 3.5, min: .8, back: 1, put: (x, y, a, hz, lz, m, k) => { if (Math.abs(x - STAIR[0]) < 3 && y > -26 || y < -43 && Math.abs(x) < 27 || x < -27 && y < -36) return; put('cope' + (1 + n++ % 2), x - m[0] * .40, y - m[1] * .40, { z: hz - .06, r: a, sx: k * 1.02 }); } }, quay: { gap: 9, put() {} } });
  // the sill
  const [ix, iy] = at('inn_ebb'), [mx, my] = at('market_ebb'), [rx, ry] = at('rest_ebb'); put('house', ix, iy + 5.8, { b: [8.2, 5.6], h: 6 }); R(ix, iy + 2, 3.4, 4.4, .9); P.smoke = [[ix + 2, iy + 6.5, 7.6, 0], [26.6, -25.7, 7.2, .4]];
  put('house', 25.4, -26.2, { b: [7.4, 5], h: 6, s: .9 }); R(25.4, -30, 3.2, 4, .8); put('table', mx, my + 2.5, { b: [3.8, 1.7], h: 2.4 }); R(mx, my + 1, 2.4, 3.8, .8); put('bell', 3.6, -26.6, { b: [3.4, .8], h: 4 }); R(4.6, -27.2, 2.8, 3.6, .8);
  put('fire', rx, ry, { c: .6, h: .8 }); P.fires = [[rx, ry]]; R(rx, ry, 1.8, 5.4, .9, [1, .55, .24], 'fire');
  for (const [a, d] of [[.4, 3], [1.57, 2.7], [2.74, 3], [4.0, 3], [5.4, 3]]) put('bench', rx + cos(a) * d, ry + sin(a) * d * .84, { r: a - PI / 2, c: .5, h: .7 });
  for (const x of [-13, -17.4]) put('bench', x, -37.6, { b: [1.9, .5], h: .7 }); // for those who wait for a boat
  put('stair', STAIR[0], STAIR[1], { z: 1, r: 0 }); for (const [x, y, r] of [[-31.4, -33.4, .2], [16.4, -28.2, 0], [31.6, -34.6, -.4]]) put('sapling1', x, y, { r, c: .3, s: 1.3 });
  // the safe way: posts with green lamps, ropes between them, and the gate of two trees that grew together
  put('gate', 0, -11.4, { r: .04, over: 1 }); for (const s of [-2.75, 2.75]) P.W.block(X0 + s, -11.4, .62); R(0, -11.8, -.2, 3.6, .6, GOLD, 'fruit');
  for (const [x, y] of [[-6.4, -17.8], [2.9, -5.6], [-3.6, 4.4], [2.6, 13.6], [-2.8, 22.6], [5.6, 29.4]]) { const z = z0(x, y); put('post', x, y, { z, c: .28, h: 4 }); P.signs.push(P.lamp(x + .5, y - .4, z + 2.6, 3.2, [.62, 1, .66], .72, 'sign')); }
  for (const [x, y, r] of [[-3.4, -.6, 1.62], [3.2, 4.2, 1.5], [-3.4, 14.4, 1.7], [3.6, 21.4, 1.45], [2.7, -15.4, 1.3]]) put('ropeway', x, y, { r, over: 1 });
  // places that have to stay free: the way, the furrows, the spots
  const [wx, wy] = at('work_ebb'), [hx, hy] = at('hunt_ebb'), [lx, ly] = at('lair_ebb'), free = (x, y, k = 0) => { let m = 9; for (let i = 1; i < WAY.length; i++) m = Math.min(m, seg(x, y, WAY[i - 1], WAY[i])); return m > 3.4 + k && offway(x, y) > 1.1 + k * .5 && furrow(x, y) > 1.12 && hyp(x - wx, y - wy) > 6.4 + k && hyp(x - hx, y - hy) > 6.6 && hyp(x - lx, (y - ly) * 1.0) > 9.4 + k && hyp(x - lx, y - 45.6) > 9 + k && [[-48, 6, 4], [-32, 36, 4], [40, 36, 4], [46, -8, 4], [4, 14, 4.6], [-23, -14, 3]].every(([a, b, r]) => hyp(x - a, y - b) > r + k); };
  // the rows. Here and there a tree has fallen, or a young one stands in the gap
  const T = ['tree1', 'tree2', 'tree3', 'tree4'], rows = []; for (let j = 0; j < 8; j++) for (let i = -6; i <= 6; i++) { const x = i * 8.6 + (j % 2 ? 1.2 : -1.2) + P.r(-.8, .8), y = -13.4 + j * 8.6 + P.r(-.7, .7), r = rim(E, x, y); if (r < 5.5 || y < -17 && Math.abs(x + 4) < 6 || !free(x, y)) continue; rows.push([x, y]); const u = P.rnd(), z = z0(x, y) - .02;
    if (u < .10) put('stump', x, y, { z, r: P.r(0, 6), c: .7, h: 1 }); else if (u < .17) put(P.pick(['sapling1', 'sapling2']), x, y, { z, r: P.r(0, 6), c: .3, s: P.r(1, 1.6) }); else { put(T[(i * 3 + j * 5 + 40) % 4], x, y, { z, r: P.r(-.6, .6) + (P.rnd() < .5 ? PI : 0), s: P.r(.86, 1.08), c: .62, h: 4 }); if (P.rnd() < .16) sits.push([x, y - .2, z + 5.3, P.r(0, 6)]); } }
  // the oldest tree, and amber light in its hollow
  put('oldest', lx, 45.6, { z: z0(lx, 45.6) }); for (const [x, y, c] of [[-1.5, 45.2, 1.1], [1.5, 45.2, 1.1], [0, 47, 1.5], [-3.2, 45, .5], [3.2, 45, .5]]) P.W.block(X0 + lx + x, y, c); R(lx, 43.8, .2, 7, 1.1, GOLD, 'fruit'); R(lx, 41, -1.1, 4.6, .5, GOLD, 'fruit'); glow.push([lx, 43.4, -1.3, GOLD, 5], [lx - 3, 41, -1.4, TEAL, 5], [lx + 3.4, 40.6, -1.4, TEAL, 5]);
  // the broken row, where the good amber lies
  for (const [k, x, y, r] of [['fallen1', wx - 1.4, wy + 5, .10], ['fallen2', wx - 6.2, wy - 1.8, 1.25], ['fallen2', wx + 1.6, wy - 5.6, -.14], ['fallen1', 34.6, 21, .5], ['fallen1', -38.6, -14.6, -.2], ['fallen2', 22, 38.4, .9]]) { put(k, x, y, { z: z0(x, y), r, b: Math.abs(sin(r)) > .75 ? [1.6, 5] : [5.6, 1.6], h: 1.2 }); R(x + cos(r) * .6, y - 1, -1.1, 3.2, .62, GOLD, 'fruit'); glow.push([x, y - .8, -1.4, GOLD, 4]); }
  // pools that the sea left behind. They are lit from below, and small fish stand in them
  for (const [k, x, y, r] of [[2, 9.6, -5.4, 0], [1, -21.4, -4.6, .4], [2, -9.2, 19.4, -.2], [3, 7.2, 7.4, 1], [1, 38, -5.6, .2], [2, -41.4, -4.4, .1], [3, -15.6, -14.6, 0], [1, 24.4, -14.6, -.3], [1, 11.6, 33.4, .3], [3, -8, 34.8, 0], [2, -22.6, 41.2, .2], [1, -40.4, 27.6, 0], [3, 44, 19.4, 0], [3, 6.4, -17, .3]]) { put('pool' + k, x, y, { z: z0(x, y), r }); R(x, y - .2, -1.15, 3.5, .74, TEAL, 'shroom'); glow.push([x, y, -1.45, TEAL, 2.4]); }
  // things to find, each a little odd: a leaning tree, a clam as big as a cart, a ring of stones, a stair that leads nowhere, a hollow trunk
  put('lean', -50, 8.2, { z: z0(-50, 8.2), c: .7, h: 4 }); put('clam', -32, 38.2, { z: z0(-32, 38.2), c: 1.2, h: 1.8 }); for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI; put('rock1', 40 + cos(a) * 2.3, 36.6 + sin(a) * 1.9, { z: z0(40, 36), s: .30 + .06 * (i % 3), r: i * 2 }); } put('stairno', 46, -5.6, { z: z0(46, -5.6), b: [2.1, 3.2], h: 2 }); put('hollow', 7.6, 15.8, { z: z0(7.6, 15.8), r: .16, b: [4.6, 1.5], h: 1.5 }); R(6, 14.8, -1, 2.6, .5, GOLD, 'fruit');
  // what is left of the walls that parted the orchard
  for (const [x, y, r] of [[-26.4, -9.4, 0], [-22.6, -9.6, 0], [-18.8, -9.4, .05], [17.4, -4.6, 0], [21.2, -4.4, -.04], [25, -4.7, 0], [-25.8, 16.4, 1.57], [-25.6, 5.4, 1.57], [-17, 21, 0], [-13.2, 21.2, 0], [10.6, 24.4, 0], [26, 31, 0], [29.8, 31.2, .05], [-36, 24, 0], [-39.8, 24.2, 0], [-15, 32.4, 1.57], [36.4, 3.4, 0], [-9.4, 9.6, 0], [41, 26, 1.57]]) if (furrow(x, y) > 1.05) put('wall' + (1 + n++ % 3), x, y, { z: z0(x, y), r, b: r > 1 ? [.6, 3.3] : [3.3, .6], h: 1 });
  P.scatter(150, 2600, (x, y, k) => k === 'grass' && P.z(x, y) < 0 && offway(x, y) > 1, (x, y) => ({ n: P.pick(['lo_weed1', 'lo_weed2', 'lo_weed3', 'lo_weed1']), r: P.r(-.35, .35), s: P.r(.8, 1.5), gap: .3 })); P.scatter(46, 1200, (x, y, k) => k === 'path' && P.z(x, y) < 0 && rim(E, x, y) > 2 && offway(x, y) > .8, () => ({ n: P.pick(['lo_weed1', 'lo_weed3', 'lo_urchins', 'lo_snail', 'lo_urchins']), r: P.r(-.6, .6), s: P.r(.7, 1.3), gap: .8 }));
  P.scatter(70, 1500, (x, y, k) => k === 'grass' && P.z(x, y) > .5 && !P.dirt(x, y), () => ({ n: P.pick(['lo_thrift1', 'lo_thrift2']), r: P.r(0, 6), s: P.r(.8, 1.4), gap: .5 }));
  P.scatter(46, 1500, (x, y) => rim(E, x, y) < 3 && rim(E, x, y) > -2 && y > -34 && furrow(x, y) > 1.3, (x, y) => ({ n: P.pick(['lo_rock1', 'lo_rock2']), r: P.r(0, 6), s: P.r(.7, 1.2), c: 1, h: 1, gap: 1.8 }));
  for (const [x, y, z, r, v] of [[0, -30, 9, 12, .3], [10, 30, 14, 14, -.26]]) air.push([x, y, z, r, v]); for (const [k, x, y, m] of [[1, 15, -40.4, 6], [2, -14, -26, 5]]) for (let i = 0, c = 0; i < 90 && c < m; i++) { const a = P.r(0, 6.28), d = P.r(.4, 2.6), u = x + cos(a) * d, v = y + sin(a) * d * .7; if (!P.W.free(u + X0, v, .5) || P.z(u, v) < .8) continue; c++; sits.push([u, v, P.z(u, v), P.r(-.6, .6), k]); }
}

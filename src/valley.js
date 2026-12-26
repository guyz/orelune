import * as T from '../vendor/three.module.js';
// What people have built and left lying around in the valley: mill, landing, orchard, vineyard, dry stone walls, and one small still life per household.
// Pieces come from the pack extra_a. World calls VALLEY once, after its own trees and rocks are placed.
let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd(), pick = a => a[rnd() * a.length | 0];
// trodden footpaths (only drawn): width, points
export const PATHS = [[1.1, [-16.3, 2.2], [-15.8, .4], [-15.0, -1.6]], [1.0, [-6.6, -7.4], [-5.2, -6.6], [-.4, -6.4]], [1.2, [23.4, -28.2], [24.9, -25], [24.9, -17]], [1.1, [5.2, 40.6], [8.4, 40.0]], [1.1, [14.6, 16.9], [14.4, 20.4]], [1.0, [6, 17.2], [14.6, 17.4], [17.4, 17.0]], [.9, [5.1, 9.6], [6.6, 10.2]], [1.0, [3.4, 21.2], [2.2, 20.2], [-.6, 19.4]], [1.0, [.6, -13.4], [4.2, -14.2], [8.4, -13.9]], [1.0, [-.2, -18.2], [-3.2, -18.4], [-5.4, -17.4]], [1.1, [54.4, 11.0], [58.6, 8.4], [63.8, 6.4], [70.4, 5.6]]];
// tilled soil: x0, y0, x1, y1
export const SOIL = [[-9.4, 60.9, 1.0, 63.9], [8.4, 60.9, 28.6, 63.9]];
export function VALLEY(W, P) {
  seed = 41; const items = W.items.land, set = (n, x, y, o = {}) => { const [a, b] = o.w || [1.6, 1.1]; W.wipe(x - a, y - b, x + a, y + b); return P(n, x, y, o); };
  // the mill on the west bank, its wheel in a side channel cut into the bank (world.js, ground)
  W.wipe(-19.6, 1.4, -10.8, 9.6); W.wipe(-11.8, .4, -9.3, 5.6, /reeds/); P('mill', -16.15, 5.8, { z: 0, b: [4.9, 4.7] }); W.buildings.push([-16.15, 5.8, 4.9, 4.6]); W.block(-15.5, 2.8, .45); W.box(-12.6, 5.8, 2.5, 4.8); Object.assign(W.box(-12.1, 5.8, 3.4, 4.8), { z0: -2, z1: .9 }); /* the bank ends at the wheel: nobody wades through it */ const w = W.wheel = W.piece('millwheel'); w.position.set(-13.20, 5.8, 1.45); W.land.add(w); P('weir', -12.3, 8.9, { z: -.1, r: 1.1 });
  for (const [x, y, k, n] of [[-13.9, 3.0, 1.5, 'rock1'], [-13.1, 2.85, 1.2, 'rock3'], [-12.3, 2.9, 1.5, 'rock2'], [-11.5, 2.75, 1.2, 'rock1'], [-14.2, 3.5, 1, 'rock2'], [-13.8, 8.8, 1.4, 'rock2'], [-14.1, 9.3, 1.1, 'rock1'], [-13.1, 9.0, 1.2, 'rock3']]) P(n, x, y, { s: k, r: x * 3 + y, z: -.25 });
  W.lamps.land.push({ x: -16.3, y: 3.2, z: 2.2, r: 4.6, c: [1, .62, .28], i: .5, tag: 'paper' });
  // the landing under the willow, where lanterns are set on the water
  W.wipe(-9.6, -9.9, -5.0, -5.4); P('greenW1', -4.9, -9.7, { c: .5, s: .92 }); P('pink1', -8.0, -10.4, { c: .42, s: .82, r: .6 }); P('landing', -7.75, -7.1, { z: 0 }); W.lamps.land.push({ x: -8.4, y: -7.2, z: .4, r: 3.6, c: [1, .66, .30], i: .5, tag: 'paper' });
  W.wipe(-16.4, 11.8, -12.4, 15.4); P('greenW2', -14.6, 13.8, { c: .5 });
  // blossom trees keep the river violet and rose
  W.wipe(-13.6, -8.4, -11.2, -6.0); for (const [n, x, y, k, r] of [['pink2', -12.6, -7.3, .95, 1.2], ['pink2', -13.6, -13.4, 1, 2.4], ['pink1', -20.2, 8.6, 1, .3], ['pink2', -7.9, 16.6, .9, 2], ['pink1', -13.2, 19.0, 1, 1]]) { W.wipe(x - 1.5, y - 1.5, x + 1.5, y + 1.5, /^(green1|green2|greenB|pine|gold|bush|pink)/); P(n, x, y, { s: k, r, c: .42 }); }
  // one still life per household
  set('lifeLamp', 22.5, 4.0, { b: [3.1, .9], w: [2, 1.2] }); set('washline', 8.6, 10.1, { b: [5.1, .3], w: [2.9, 1] }); set('lifeWood', 16.4, 13.2, { b: [2.8, 1.2], w: [2, 1.2] }); set('bed1', 1.65, 12.2, { b: [2.6, 1.2] }); set('bed2', 1.65, 14.2, { b: [2.6, 1.2] }); set('bed3', 1.65, 16.2, { b: [2.6, 1.2] }); set('lifeHens', -8.1, 12.4, { b: [1.7, 1.3], w: [1.4, 1.6] });
  set('lifeFish', -6.2, -18.2, { b: [3.8, 1.2], w: [2.4, 1.2] }); set('lifeDye', 10.2, -13.7, { b: [3.2, 1.2], w: [2, 1.2] }); set('lifeBees', 24.6, -12.6, { b: [2.8, 1], w: [1.8, 1.2] }); set('lifePots', 1.35, 20.9, { b: [2.2, .8], w: [2, 1.2], s: .95 }); set('tables', 14.6, 18.7, { b: [4.6, 1.7], w: [2.6, 1.4] }); W.lamps.land.push({ x: 14.6, y: 19.0, z: 2.2, r: 5, c: [1, .62, .28], i: .5, tag: 'paper' }, { x: 14.6, y: 21.2, z: 2.4, r: 5, c: [1, .58, .26], i: .5, tag: 'paper' });
  // market corner
  set('fruitcrates', 14.7, -4.15, { b: [2.8, 1], w: [1.5, .8] }); set('bolts', 19.9, 1.35, { b: [2.2, 1], w: [1.2, .8] });
  // flower strips against the house fronts
  for (const [x, y, s] of [[-5.0, 2.15, .8], [6.6, 2.55, .7], [-5.2, 10.7, .8], [21.0, -11.9, .8]]) { W.wipe(x - 1.2, y - .5, x + 1.2, y + .4, /^(rock|bush|flower)/); P('flowerbed', x, y, { s }); }
  // orchard south of the village
  W.wipe(17.6, -27.4, 33.4, -13.6); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = [18.6, 22.0, 28.0, 31.5][i] + (j % 2) * (i < 2 ? -.3 : .3) + rr(-.2, .2), y = -16.0 - j * 4.2 + rr(-.25, .25); P((i + j) % 3 ? 'greenA1' : 'goldA2', x, y, { c: .42, r: rr(-.6, .6), s: rr(.82, .96) }); } /* the lane between the rows stays open */ P('scarecrow', -6.4, -26.4, { r: .15 }); set('lifeBees', 29.4, -13.4, { b: [2.8, 1], w: [1.8, 1.2] });
  // dry stone walls: start, end; a gap is left where a path passes
  const wall = (x0, y0, x1, y1, gap = -1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 2.95), r = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < n; i++) { if (i === gap) continue; const t = (i + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; W.wipe(x - 1.5, y - .7, x + 1.5, y + .7, /^(rock|bush|flower)/); P(rnd() < .16 ? 'drywall3' : pick(['drywall1', 'drywall2']), x, y, { r: r + (rnd() < .5 ? Math.PI : 0), s: 1, sx: L / n / 3 * 1.02 }); for (const k of [-1.15, -.4, .4, 1.15]) W.block(x + Math.cos(r) * k, y + Math.sin(r) * k, .34); } };
  wall(17.2, -27.4, 32, -27.7, 2); wall(-22, 1.1, -34, 5.4, 2); wall(-20, -4.4, -36, 1.2, 3); wall(27, 14.0, 27, 5.2, 1); wall(-1.4, 31.4, -10.2, 31.8); wall(9.8, 30.2, 18.6, 29.2);
  // lookout beside the road to the shrine
  W.wipe(7.4, 38.6, 12.8, 43.6); P('lookout', 10.2, 41.2, {}); for (let i = 0; i < 9; i++) { const a = -.55 + (Math.PI + 1.1) * i / 8; W.block(10.2 + Math.cos(a) * 1.85, 41.2 + Math.sin(a) * 1.85, .32); } W.block(9.65, 42.15, .5); W.block(11.15, 41.75, .4);
  // vineyard on the terrace above the shrine road, fruit trees over it
  W.wipe(-12, 60.6, 31, 64.0); for (const y of [61.5, 62.7]) for (let x = -7.6; x < 28; x += 3.2) { if (Math.abs(x - 4.2) < 4.4) continue; P('vinesB', x + (y > 62 ? .5 : 0), y, { r: rr(-.04, .04) }); }
}
// ---------- more of the valley, with pieces of extra_b: cliff lips, meadow flowers, crossroads ----------
export function HILLS(W, P, HILL) {
  seed = 97; const h1 = HILL[0]; P('shrineroots', 4.2, 58.4, { z: 0 });
  HILL.forEach((t, k) => { let n = 0; for (let x = -22.4; x < 47; x += 2.55) { const h = t.h(x); if (h < .5 || !k && Math.abs(x - 4.2) < 3.6) continue; const y = t.y(x), top = (k ? h1.h(x) : 0) + h; P(n++ & 1 ? 'turflip1' : 'turflip2', x, y + .02, { z: top + .02, r: Math.atan2(t.y(x + .8) - t.y(x - .8), 1.6) + rr(-.08, .08), s: rr(.94, 1.08) }); } for (const s of [-1, 1]) { let x = s < 0 ? -23 : 47; while (t.h(x) < .5 && x > -24 && x < 48) x -= s * .3; P(s < 0 ? 'cragend1' : 'cragend2', x + s * .4, t.y(x) + .1, { r: rr(-.3, .3), s: 1.15 }); P('cragend1', x - s * 2.6, t.y(x - s * 2.6) - .75, { r: rr(0, 6), s: .7 }); } });
  // stands of wild flowers, each region its own colours
  const ok = (x, y, r) => W.meadowAt(x, y) && W.free(x, y, r); for (let i = 0; i < 1500; i++) { const x = rr(-66, 72), y = rr(-49, 56), q = Math.sin(x * .21 + 1.3) * Math.cos(y * .17 - .6) + Math.sin(x * .07 - y * .09); if (q < .62 || !ok(x, y, .8) || Math.abs(x - 2.5) < 4.5 && y < -13 && y > -31) continue; const n = x > 24 ? pick(['flowerM3', 'flowerM2']) : x < -14 ? pick(['flowerM2', 'flowerM2', 'flowerM3']) : y < -14 ? pick(['flowerM1', 'flowerM1', 'flowerM3']) : pick(['flowerM3', 'flowerM1', 'flowerM2']); P(n, x, y, { r: rr(-.5, .5) + (rnd() < .5 ? Math.PI : 0), s: rr(.85, 1.25) }); }
  const set = (n, x, y, o = {}) => { const [a, b] = o.w || [1, .9]; W.wipe(x - a, y - b, x + a, y + b); return P(n, x, y, o); };
  for (const [x, y, s, r] of [[10.8, -32.6, 1, 0], [12.6, -33.6, .86, 1], [18.8, -36.4, 1.05, 2], [-13.4, -27.4, .95, 3]]) set('haystack', x, y, { s, r, c: .9 * s, w: [1.4, 1.3] });
  for (const [x, y, r] of [[8.3, 34.9, 0], [44.2, 5.2, .1], [-36.0, 7.4, 0], [9.0, -26.2, -.1], [57.6, 11.0, .1]]) set('signB', x, y, { r, c: .22 });
  for (const [x, y] of [[33.6, -4.7], [44.2, -.6], [-27.2, -3.2], [-35.0, 1.4], [-43.9, 12.4], [8.7, -35.2], [3.4, -46.6], [38.2, -32.2], [50.2, 23.6], [-38.4, 26.4], [-34.6, 45.2]]) { set('waylamp', x, y, { c: .45 }); W.lamps.land.push({ x, y: y - .3, z: 1.3, r: 4.6, c: [1, .62, .28], i: .7, tag: 'paper' }); }
  for (const [x, y, r] of [[20.4, 18.2, Math.PI / 2], [-8.4, 21.4, Math.PI / 2], [22.9, -6.6, Math.PI / 2]]) { set('hedgeB1', x, y, { r, w: [.7, 1.6] }); W.box(x, y, .7, 3); }
  set('ladderB', 22.3, -21.6, { r: .15, c: .3 }); set('barrowB', 26.6, -26.9, { r: .3, c: .6 });
}
// ---------- Whisper Blossom Wood: the road runs through a giant that fell long ago and still flowers; the lantern bearers rest where it forks ----------
export function WOOD(W, P) {
  seed = 311; const ROAD = [[32, -2.5], [46, 3], [57, 14], [52, 28], [36, 33]], glow = (x, y, z, r, i, tag = 'paper', c = [1, .64, .30]) => W.lamps.land.push({ x, y, z, r, c, i, tag }), clear = (x, y, a, b = a) => W.wipe(x - a, y - b, x + a, y + b);
  const at = (a, b, t, off) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] + dx * t - dy / l * off, a[1] + dy * t + dx / l * off]; }, turn = Math.atan2(5.5, 14);
  for (const [n, off, r] of [['giantA', 2.75, turn], ['giantB', -2.75, turn + Math.PI]]) { // the two halves, the sawn ends toward the road
    const [x, y] = at(ROAD[0], ROAD[1], .42, off), ux = -Math.sin(r), uy = Math.cos(r); for (let q = 0; q < 8; q += 1.2) clear(x + ux * q, y + uy * q, 2.3); P(n, x, y, { r }); for (const [q, k] of n === 'giantA' ? [[.7, 1.1], [2, 1.15], [3.3, 1.2], [4.6, 1.3], [5.5, 1.5]] : [[.7, 1], [2, .95], [3.3, .85], [4.6, .7], [5.7, .4]]) W.block(x + ux * q, y + uy * q, k);
    const s = n === 'giantA' ? .62 : -.62; glow(x + Math.cos(r) * s - ux * .5, y + Math.sin(r) * s - uy * .5, 1.7, 5.4, .85); }
  clear(51.6, 3.5, 2.5, 2.2); P('bearerfire', 51.6, 3.5, {}); W.block(51.6, 3.5, 1.1); for (const a of [.35, 1.35, 2.45, 3.75, 5.70]) W.block(51.6 + Math.cos(a) * 1.55, 3.5 + Math.sin(a) * 1.3, .34); glow(51.6, 3.4, .7, 6.4, 1.05, 'fire', [1, .56, .24]); glow(52.5, 2.2, .7, 3.2, .5);
  W.spots.windtubes = [[54.4, 5.6, 0], [33.4, 1.5, .3], [49.0, 25.4, -.2]]; for (const [x, y, r] of W.spots.windtubes) { clear(x, y, 1.2, .8); P('windtubes', x, y, { r }); W.block(x - .75, y, .3); }
  for (const [x, y, r] of [[30.6, 5.8, .4], [43.8, 10.6, -.5], [48.4, -5.8, .2], [58.6, 21.4, .9]]) { clear(x, y, 1.7, 1); P('mosslog', x, y, { r }); for (const q of [-.85, 0, .85]) W.block(x + Math.cos(r) * q, y + Math.sin(r) * q, .4); }
  for (const [x, y] of [[48.0, 13.2], [60.4, -3.2], [66.8, 7.9], [59.4, 6.2]]) { clear(x, y, 1.2); P('stumplight', x, y, { r: rr(-.3, .3) }); W.block(x, y, .55); glow(x, y - .2, 1, 4, .75); }
  for (const [x, y] of [[41.4, 14.6], [54.4, -11.4], [63.6, 9.4]]) { clear(x, y, 1.6); P('shroomring', x, y, { r: rr(0, 6) }); glow(x, y, .5, 3.4, .5, 'shroom', [.62, .56, .95]); }
  for (const [i, t, off] of [[0, .08, 3], [0, .74, -3], [0, .93, 3.2], [1, .34, 3], [1, .66, -3], [2, .16, -3], [2, .52, 3], [2, .86, -3], [3, .40, 3], [3, .80, -3]]) { const [x, y] = at(ROAD[i], ROAD[i + 1], t, off); if (!W.free(x, y, .3)) continue; const r = off > 0 ? -Math.PI / 2 + Math.atan2(ROAD[i + 1][1] - ROAD[i][1], ROAD[i + 1][0] - ROAD[i][0]) : Math.PI / 2 + Math.atan2(ROAD[i + 1][1] - ROAD[i][1], ROAD[i + 1][0] - ROAD[i][0]); clear(x, y, .8); P('branchlamp', x, y, { r }); W.block(x, y, .2); glow(x + Math.cos(r) * .6, y + Math.sin(r) * .6, 1.8, 4.4, .7); }
}
// ---------- the Sunken Shrine: a lamp road through the rooms, seals in the floor, lights left by the bearers, living rock outside ----------
export function SHRINE(W, ROOMS, DX, dark) {
  seed = 23; const P = (n, x, y, o = {}) => W.put(n, x + DX, y, { z: 0, ...o }, 'deep'), R2 = Math.PI / 2, lamp = (x, y, z, r, i, c = [1, .60, .28], tag = 'paper') => W.lamps.deep.push({ x: x + DX, y, z, r, c, i, tag }), solidAt = (x, y, w, d) => W.box(x + DX, y, w, d);
  for (let y = -24; y < 52; y += 2) for (let x = -32; x < 32; x += 2) {
    const a = x + 1, b = y + 1, I = (i, j) => W.inside(a + i * 2, b + j * 2);
    if (!I(0, 0)) { // rock: high behind and beside a room, low in front of it, darker with distance
      let d = 9, vx = 0, vy = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (I(i, j)) { const q = Math.max(Math.abs(i), Math.abs(j)); if (q < d) d = q; if (q === 1) { vx -= i; vy -= j; } } if (d > 2) continue; const low = I(-1, 1) || I(0, 1) || I(1, 1), low2 = !low && (I(-1, 2) || I(0, 2) || I(1, 2)), k = d === 1 ? 1 : .55, l = Math.hypot(vx, vy) || 1, m = d === 1 ? .42 : .2;
      P(rnd() < .5 ? 'dmass1' : 'dmass2', a + vx / l * m, b + vy / l * m, { z: low ? -2.35 : low2 ? -1.6 : d === 1 ? -.25 : .15, r: (rnd() * 4 | 0) * R2 + rr(-.12, .12), t: [.74 * k, .70 * k, .86 * k] }); continue;
    }
    for (const [dx, dy, r] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, -R2], [-1, 0, R2]]) if (!I(dx, dy)) { const s = dy < 0, h = s ? .30 : 1.06; P(rnd() < .5 ? 'wall1' : 'wall2', a + dx, b + dy, { r, sz: h, t: dy > 0 ? [1.30, 1.22, 1.32] : [1.08, 1.04, 1.14] }); P(s ? 'dcope2' : pick(['dcope1', 'dcope2', 'dcope2', 'dcope3']), a + dx, b + dy, { r, z: 2.8 * h - 2.8 }); }
    P('dflag' + (1 + (rnd() * 4 | 0)), a, b, { r: (rnd() * 4 | 0) * R2, z: rr(-.012, 0), t: pick(['#ffffff', '#f2eef4', '#fbf4f0', '#ece8f2']) });
  }
  // the lamp road
  const way = (x, y, r, i) => P(i % 3 === 1 ? 'dpath1' : 'dpath2', x, y, { r, z: .012 }); let n = 0; for (let y = -19; y < 24; y += 2) if (y < 4 || y > 12) way(0, y, 0, n++); for (let x = -17; x < 18; x += 2) if (Math.abs(x) > 4) way(x, 8, R2, n++); for (const y of [25, 27]) way(0, y, 0, n++);
  P('dround', 0, 8, { z: .012, s: 1.28, sz: 1 }); P('dround', 0, 35, { z: .012, s: 1.95, sz: 1 }); for (const x of [-20, 20]) P('dround', x, 8, { z: .012, s: .84, sz: 1 });
  for (const [i, [x, y]] of [[-7, 3], [7, 3], [-7, 9], [7, 9], [-3.6, 13], [3.6, 13], [-4, -17.5], [4, -17.5], [-4, -10.5], [4, -10.5], [-10.5, 28], [10.5, 28], [-10.5, 35], [10.5, 35], [-10.5, 42], [10.5, 42]].entries()) P('pillar', x, y, { c: .62, as: [7, 11, 14].includes(i) ? 'pillarC' : 'pillarB', r: [7, 11, 14].includes(i) ? rr(-.5, .5) : 0 });
  W.spots.braziers = [[-8.4, 14], [8.4, 14], [-20, 11.8], [20, 11.8]].map(([x, y]) => [x + DX, y]); for (const [x, y] of W.spots.braziers) P('brazier', x - DX, y, { c: .5 }); W.spots.torch = [[-2.8, -9.2], [2.8, -9.2], [-4.6, 25.2], [4.6, 25.2]].map(([x, y]) => [x + DX, y]); for (const [x, y] of W.spots.torch) { P('brazier', x - DX, y, { c: .5, s: .8 }); lamp(x - DX, y, 1.2, 6.5, 1, [1, .58, .26], 'fire'); }
  // niches with a light, shelves of lanterns that went out
  for (const [x, y] of [[-5, -8], [5, -8], [-24, 14], [-16, 14], [16, 14], [24, 14], [-12, 10], [12, 10], [-6, 46], [0, 46], [6, 46]]) { P('dniche', x, y); lamp(x, y - .7, 1.2, 4.4, .75); } for (const [x, y] of [[-4.0, 16], [4.0, 16], [-20, 14], [20, 14], [-11.4, 46], [11.4, 46]]) { P('dshelf', x, y); solidAt(x, y - .35, 2.1, .8); lamp(x - .1, y - .9, .8, 3.2, .5); }
  for (const [x, y, s] of [[-9, 1.2, .9], [9.1, 1.1, 1], [-25, 3, .9], [15.2, 3, .8], [-5.2, -19, .8], [-13, 25.2, 1.05], [13, 25.3, .95], [12.9, 40, .8], [-13, 38, .7]]) P(rnd() < .5 ? 'drubble1' : 'drubble2', x, y, { s, r: rr(0, 6), c: .55 * s }); P('dbasin', -17.2, 3.6, { c: 1.0 }); P('dbasin', 17.6, 3.6, { c: 1.0 });
  for (let i = 0; i < 260; i++) { const x = rr(-25, 25), y = rr(-19, 45); if (!W.inside(x, y) || Math.abs(x) < 3 || !W.free(x + DX, y, .5)) continue; let e = 9; for (const [dx, dy] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) if (!W.inside(x + dx, y + dy)) e = 0; if (e) continue; const n = pick(['shroom', 'shroom', 'rock2', 'rock1']); P(n, x, y, { s: rr(.8, 1.4), r: rr(0, 6) }); if (n === 'shroom') lamp(x, y, .5, 3, .55, [.30, .78, .85], 'shroom'); }
  P('jars', -4.6, -9.4, { c: .7 }); P('jars', 24, 4, { c: .7 }); P('jars', -24, 4, { c: .7, r: 1 }); for (const [x, y] of [[-3.4, -8.5], [3.4, -8.5], [-6, 15.4], [6, 15.4], [-9, 45.4], [-3, 45.4], [3, 45.4], [9, 45.4]]) P('banner', x, y, { s: .82, c: .3 });
  W.gates.seal = W.box(DX, 20, 4, .8); const g = new T.PlaneGeometry(90, 100, 40, 45); g.translate(DX, 13, -.42); g.setAttribute('aux', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); W.deep.add(new T.Mesh(g, dark));
}

// The lanes at the edge of the grown town: Thistle Rise with its cottages, Kite Row above it, and the road on the south bank. x runs east, y runs north, yaw 0 looks south, toward the camera.
// Only numbers and names: the ground, the page, the map and the checks read the same plan
const hyp = Math.hypot, r2 = v => +v.toFixed(2);
// key, name, half the width of the way, what covers it, and its points: x, y and on the new ground also the height
export const LANES = {
  thistle: { name: 'Thistle Rise', half: 1.6, ground: 'setts', path: [[84.6, 56.6, 1.8], [85.2, 60, 2.2], [88.2, 64, 3.2], [94, 66.6, 4.4], [103, 67.2, 5.5], [113, 66.0, 6.2], [124, 66.4, 6.5], [134, 67.8, 6.4], [144, 66.8, 5.8], [153, 65.2, 5.0], [162, 66.0, 4.6], [171, 67.4, 4.4], [180, 66.4, 4.3], [188, 67.0, 4.3], [193, 70.6, 4.6]] },
  kite: { name: 'Kite Row', half: 1.5, ground: 'dirt', path: [[90, 65.0, 3.6], [87.4, 70, 4.9], [88.4, 76.4, 6.7], [94, 82, 8.3], [104, 85.4, 9.5], [115, 86.0, 10.3], [126, 84.8, 10.8], [138, 86.2, 10.8], [149, 87.6, 10.3], [160, 86.4, 9.4], [171, 84.8, 8.4], [182, 84.4, 7.2], [190.6, 80.6, 5.9], [194, 75.4, 5.0], [193, 70.6, 4.6]] },
  thistlew: { name: 'Thistle Rise', half: 1.6, ground: 'setts', path: [[88.2, 64, 3.2], [81, 65.6, 3.7], [72, 66.6, 4.0], [65, 66.0, 4.0]] },
  stair: { name: 'Thistle Rise', half: 1.15, ground: 'flags', path: [[124, 60.4, 6.3], [124, 66.4, 6.5], [124.5, 72, 7.0], [125.3, 78.5, 9.0], [126, 84.8, 10.8]] },
  apple: { name: 'Thistle Rise', half: 1.1, ground: 'dirt', path: [[154.6, 45.6, 1.8], [155.7, 51, 1.8], [155.6, 57.4, 1.8], [156.6, 61.4, 3.1], [157.6, 65.6, 4.8]] },
  kitew: { name: 'Kite Row', half: 1.5, ground: 'dirt', path: [[92.6, 80.8, 8.0], [86, 84.2, 8.2], [76, 85.4, 7.9], [67.4, 83.8, 7.0], [63.4, 79, 5.8], [62.8, 72, 4.7], [65, 66.0, 4.0]] },
  farbank: { name: 'Farbank', half: 1.7, ground: 'dirt', path: [[181, -49.6, .4], [181.2, -56, .7], [179.4, -64.6, .9], [170, -66.8, 1.0], [159, -65.5, 1.0], [148, -66.8, 1.0], [137, -67.0, 1.0], [126, -65.6, 1.0], [115, -66.8, 1.0], [105, -66.0, 1.0], [96, -67.4, .9]] },
};
export const SIZE = { w: 8.9, d: 8.4 }, LARGE = { w: 13.6, d: 10.6 };
export const along = (path, s) => { let i = 1, l = 0; for (; i < path.length; i++) { l = hyp(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (s <= l || i === path.length - 1) break; s -= l; } const a = path[i - 1], b = path[i], k = s / l; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, z: (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * k, dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l }; };
// lane, letter of its plots, and for each plot: x and y of its middle, how it is turned, and 1 for a large one
const SET = [
  ['thistle', 'a', [[96.5, 73.3, .09], [106.5, 73.7, -.07], [116.1, 72.7, -.02], [132.8, 74.2, .18], [143.4, 73.8, -.07], [153.4, 72.7, -.18], [163.7, 73.3, .10], [173.9, 74.0, -.16], [184.0, 74.0, .03]]],
  ['thistlew', 'a', [[81.4, 71.9, -.10], [70.9, 72.6, .10]]],
];
const COUNT = {}; // two lanes with the same letter share one row of numbers
export const PLOTS = SET.flatMap(([lane, k, L]) => L.map(([x, y, yaw, big]) => { const q = big ? LARGE : SIZE, s = Math.sin(yaw), c = Math.cos(yaw), f = q.d / 2 + .9; return { id: k + (COUNT[k] = (COUNT[k] || 0) + 1), lane: LANES[lane].name, x, y, yaw, w: q.w, d: q.d, door: [r2(x + s * f), r2(y - c * f)], big: big ? 1 : 0 }; }));
export const ORDERS = { x: 0, y: -999, r: 1.8, post: [0, -999] }; // no board here
// the lane somebody is in, or null
export const laneAt = (x, y) => { let n = null, m = 4.2; for (const p of PLOTS) { const d = hyp(x - p.x, y - p.y) - (p.big ? 7 : 5); if (d < m) { m = d; n = p.lane; } } if (n) return n; for (const l of Object.values(LANES)) for (let i = 1; i < l.path.length; i++) { const a = l.path[i - 1], b = l.path[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))), d = hyp(x - a[0] - dx * t, y - a[1] - dy * t) - l.half; if (d < m) { m = d; n = l.name; } } return n; };

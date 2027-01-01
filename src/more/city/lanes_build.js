import * as PLAN from './plan.js';
import { LANES, PLOTS, ORDERS, along } from './lanes.js';
import { dress } from './lanes_dress.js';
// The lanes at the edge of the town: ways, the long bridge, walls, trees, lamps and benches. The houses themselves stand in town/homes.js
const PI = Math.PI, Q = PI / 2, hyp = Math.hypot, NEW = 58;
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return hyp(x - a[0] - dx * t, y - a[1] - dy * t); };
export const wayD = (x, y) => { let m = 99; for (const k in LANES) { const l = LANES[k]; for (let i = 1; i < l.path.length; i++) { const d = seg(x, y, l.path[i - 1], l.path[i]) - l.half; if (d < m) m = d; } } return m; }; // how far from the nearest lane
export const plotD = (x, y) => { let m = 99; for (const p of PLOTS) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), dx = x - p.x, dy = y - p.y, u = Math.abs(dx * c + dy * s) - p.w / 2, v = Math.abs(dy * c - dx * s) - p.d / 2, d = u > 0 && v > 0 ? hyp(u, v) : Math.max(u, v); if (d < m) m = d; } return m; }; // how far from the nearest plot, under 0 inside
export function lanes(tool) {
  const { W, L, P, thing, tree, rr, rnd, pick, ground, lampAt, bench, row, rim } = tool, near = (x, y, r) => wayD(x, y) < r || plotD(x, y) < r;
  // what grew or lay where the lanes run now
  L.take(i => (/^(pink|green|gold|pine|birch|bamboo|willow|bush|flower|rock|crag|reeds|shroom|boulder|slab|tuft)/.test(i.n)) && (i.x < NEW || i.y > 44 || i.y < -26 || i.x < 68 && i.y > 30 && i.y < 40) && near(i.x, i.y, /^(flower|shroom|slab|tuft)/.test(i.n) ? .15 : /^(bush|rock|reeds)/.test(i.n) ? .5 : 1.0));
  // ---------- the ways ----------
  const NEWP = [], OLDP = []; for (const l of Object.values(LANES)) { if (l.old) continue; const p = l.path; if (p.every(q => q[0] >= NEW)) NEWP.push([l.ground, 'l', l.half * 2, ...p.map(q => [q[0], q[1]])]); else { OLDP.push(l); const e = p.filter((q, i) => q[0] >= NEW - 6 || p[i + 1]?.[0] >= NEW || p[i - 1]?.[0] >= NEW); if (e.some(q => q[0] >= NEW)) NEWP.push(['dirt', 'l', l.half * 2, ...e.map(q => [q[0], q[1]])]); } }
  NEWP.push(['brick', 'l', 1.7, [122.6, 47.4], [124, 51], [124, 57.4]], ['dirt', 'l', 1.6, [188.4, -68], [185, -71], [182, -74]], ['dirt', 'l', 1.6, [188.6, -81.4], [184, -82.4], [179, -81.4]], ['dirt', 'l', 3, [181, -30], [181.6, -26], [182, -20]]); ground.lay(NEWP);
  L.paint([-68, -56, 58.5, 56], 'road', (g, X, Y, k) => { for (const l of OLDP) { g.lineWidth = l.half * 2 * k; const p = l.path; g.beginPath(); g.moveTo(X(p[0][0]), Y(p[0][1])); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(X(p[i][0]), Y(p[i][1]), X((p[i][0] + p[i + 1][0]) / 2), Y((p[i][1] + p[i + 1][1]) / 2)); g.lineTo(X(p.at(-1)[0]), Y(p.at(-1)[1])); g.stroke(); } }, 5);
  // ---------- the long bridge ----------
  const B = PLAN.LONG, n = 5, len = (B.y1 - B.y0) / n, bz = y => B.z + B.h * Math.sin(PI * (y - B.y0) / (B.y1 - B.y0)); for (let i = 0; i < n; i++) { const a = B.y0 + i * len, b = a + len; P('cg_pier', B.x, (a + b) / 2, { z: (bz(a) + bz(b)) / 2, tilt: Math.atan2(bz(b) - bz(a), len) }); } for (const s of [-1, 1]) W.box(B.x + s * 1.95, (B.y0 + B.y1) / 2, .3, B.y1 - B.y0);
  // ---------- woods on the hill and in the south ----------
  const wood = (x, y, kinds, s) => { if (near(x, y, 2.1) || ground.at(x, y) < .1) return; tree(pick(kinds), x, y, s, 0); };
  for (let y = 100; y < 118; y += 4.4) for (let x = 60; x < 212; x += 4.7) wood(x + rr(-1.5, 1.5), y + rr(-1.5, 1.5), ['pine', 'pine', 'birch', 'green'], rr(.95, 1.25)); for (let y = 62; y < 100; y += 4.8) for (let x = 198.5; x < 213; x += 4.8) wood(x + rr(-1.3, 1.3), y + rr(-1.4, 1.4), ['pine', 'birch', 'green'], rr(.95, 1.2)); for (let y = 61; y < 100; y += 4.4) wood(59.6 + rr(-.6, .8), y + rr(-1, 1), ['pine', 'birch'], rr(.9, 1.1));
  for (let y = 78; y < 116; y += 4.6) for (let x = 36; x < 59; x += 4.6) { const a = x + rr(-1.4, 1.4), b = y + rr(-1.4, 1.4); tree(pick(['pine', 'pine', 'birch']), a, b, rr(.95, 1.2), 0).z = Math.max(0, b - 84) * .12; }
  for (let y = -94; y < -86; y += 4) for (let x = 84; x < 212; x += 4.8) wood(x + rr(-1.4, 1.4), y + rr(-1.2, 1.2), ['green', 'pine', 'birch', 'green'], rr(.95, 1.2)); for (let y = -84; y < -34; y += 4.8) for (let x = 199; x < 213; x += 4.8) wood(x + rr(-1.4, 1.4), y + rr(-1.4, 1.4), ['green', 'birch', 'pine'], rr(.95, 1.15));
  dress(tool, near);
}

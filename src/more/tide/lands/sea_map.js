// The map of the open sea, in ink and wash like the other maps: water, rocks, shores, harbour mouths, wrecks and fishing grounds. chart() is the sheet for the menu, mini() draws the small round map, which shows more of the sea than of a land because boats are fast
import { letters, measure } from '../../../skin.js';
import { SEA, BOX, OX, ISLE_NAME } from './sea_plan.js';
const INK = '#2a1610', TW = Math.PI * 2, PORT = { land: 'Mistwater', coast: 'Lantern Steps', hulls: ISLE_NAME.hulls, tithe: ISLE_NAME.tithe, ebb: ISLE_NAME.ebb };
const oval = (g, X, Y, k, [a, b, w, h], grow = 0) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const t = i / 48 * TW, q = 1 + .05 * Math.sin(t * 3 + a) + .035 * Math.sin(t * 7 + b); g.lineTo(X(a) + Math.cos(t) * (w + grow) * q * k, Y(b) - Math.sin(t) * (h + grow) * q * k); } g.closePath(); };
const anchor = (g, x, y, r) => { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r * 1.25, 0, TW); g.fillStyle = '#f0d28a'; g.fill(); g.lineWidth = r * .22; g.strokeStyle = INK; g.stroke(); g.lineWidth = r * .24; g.lineCap = 'round'; g.beginPath(); g.arc(0, -r * .62, r * .2, 0, TW); g.moveTo(0, -r * .4); g.lineTo(0, r * .72); g.moveTo(-r * .4, -r * .12); g.lineTo(r * .4, -r * .12); g.stroke(); g.beginPath(); g.arc(0, r * .05, r * .68, .35, Math.PI - .35); g.stroke(); g.restore(); };
// everything that lies still. k: how many points a step takes
function lie(g, X, Y, k, big) {
  for (const [i, c] of big ? [[9, '#7db6cc'], [4.5, '#9accd2']] : [[9, '#86aeb4'], [4.5, '#9cc0bf']]) for (const n in SEA.lands) { oval(g, X, Y, k, SEA.lands[n], i); g.fillStyle = c; g.fill(); }
  for (const [x, y, r] of SEA.rocks) { g.beginPath(); g.arc(X(x), Y(y), (r + 2.6) * k, 0, TW); g.fillStyle = big ? '#8ac0cf' : '#8fb6b9'; g.fill(); }
  g.setLineDash([k * 2.2, k * 1.8]); for (const [x, y, r] of SEA.grounds) { g.beginPath(); g.arc(X(x), Y(y), r * k, 0, TW); g.fillStyle = 'rgba(214,232,222,.28)'; g.fill(); g.lineWidth = Math.max(1.2, k * .45); g.strokeStyle = 'rgba(240,246,236,.85)'; g.stroke(); } g.setLineDash([]);
  for (const n in SEA.lands) { oval(g, X, Y, k, SEA.lands[n]); g.fillStyle = '#d8c79c'; g.fill(); g.lineWidth = Math.max(1.6, k * .7); g.strokeStyle = INK; g.stroke(); oval(g, X, Y, k, SEA.lands[n], -4); g.fillStyle = n === 'tithe' ? '#a7a5a2' : n === 'ebb' ? '#8fa79b' : '#a9b07a'; g.fill(); }
  for (const [x, y, r, h] of SEA.rocks) { g.beginPath(); for (let i = 0; i < 7; i++) { const t = i / 7 * TW + x, q = r * (.82 + .22 * Math.sin(i * 2.4 + y)); g.lineTo(X(x) + Math.cos(t) * q * k, Y(y) - Math.sin(t) * q * k); } g.closePath(); g.fillStyle = h > 2 ? '#7d7a83' : '#94919a'; g.fill(); g.lineWidth = Math.max(1.3, k * .55); g.strokeStyle = INK; g.stroke(); }
  for (const [x, y, t, , l] of SEA.wrecks) { g.save(); g.translate(X(x), Y(y)); g.rotate(-t); g.lineWidth = Math.max(1.6, k * .8); g.strokeStyle = '#6d2d1f'; g.beginPath(); g.moveTo(-l * k, 0); g.lineTo(l * k, 0); for (const i of [-.6, -.2, .2, .6]) { g.moveTo(i * l * k, -2.2 * k); g.lineTo(i * l * k, 2.2 * k); } g.stroke(); g.restore(); }
  for (const [x, y, n] of SEA.buoys) { g.beginPath(); g.arc(X(x), Y(y), Math.max(2, k * (n === 'lamp' ? 1.1 : .8)), 0, TW); g.fillStyle = n === 'lamp' ? '#ffc65a' : n === 'bell' ? '#d9a05a' : '#e8e0cc'; g.fill(); g.lineWidth = Math.max(1, k * .35); g.strokeStyle = INK; g.stroke(); }
  for (const n in SEA.ports) { const [x, y] = SEA.ports[n]; anchor(g, X(x), Y(y), big ? k * 3.4 : 9); }
}
let sheet = null;
export function chart(s = 2) {
  if (sheet) return sheet; const [x0, , x1] = [OX.sea + BOX.sea[0], 0, OX.sea + BOX.sea[2]], y0 = SEA.bounds[1] - 14, y1 = SEA.bounds[3] + 16, c = document.createElement('canvas'); c.width = (x1 - x0) * s; c.height = (y1 - y0) * s; const g = c.getContext('2d'), X = x => (x - x0) * s, Y = y => (y1 - y) * s; g.fillStyle = '#5a9cc0'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(226,240,236,.30)'; g.lineWidth = 1.2; g.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = (i * 137.5) % c.width, y = (i * 71.3 + (i % 7) * 19) % c.height; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 7, y - 4, x + 14, y); g.quadraticCurveTo(x + 21, y + 3, x + 27, y - 1); g.stroke(); }
  g.strokeStyle = 'rgba(250,244,224,.5)'; g.lineWidth = 1.3; g.setLineDash([5, 6]); for (const n in SEA.ways) { g.beginPath(); SEA.ways[n].forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); } g.setLineDash([]); lie(g, X, Y, s, 1); return sheet = { c, s, X, Y };
}
const name = (g, t, x, y, s, fill = '#3a1c18') => { g.save(); g.shadowColor = 'rgba(255,246,222,.95)'; g.shadowBlur = s * .5; for (let i = 0; i < 3; i++) letters(g, t, x, y, s, { align: 'center', fill }); g.restore(); };
// the names on the big sheet. Each one looks for a free line below or above its place. W is the width of the sheet, H its height
export function names(g, X, Y, s, W = 1e9, H = 1e9) {
  const used = [], big = t => t[0].toUpperCase() + t.slice(1), put = (t, x, y, k, c, near) => { const w = measure(t, k).w / 2 + k * .3; x = Math.min(W - w - k, x); for (const d of near) { const v = y + d * s; if (v < k || v > H - k * .4 || used.some(q => Math.abs(q[1] - v) < (q[3] + k) * .56 && Math.abs(q[0] - x) < q[2] + w)) continue; used.push([x, v, w, k]); name(g, t, x, v, k, c); return; } };
  for (const n in SEA.ports) { const [x, y] = SEA.ports[n]; put(PORT[n], X(x), Y(y), s, '#3a1c18', [1.9, 2.4]); } for (const [x, y, , n] of SEA.grounds) put(big(n), X(x), Y(y), s * .74, '#1e4a55', [.3, 1.2, -.7, 2.1, -1.5]); for (const [x, y, , n] of SEA.wrecks) put(big(n), X(x), Y(y), s * .70, '#6d2d1f', [1.5, -1.0, 2.3, -1.8, 3.1]);
}
const K9 = 2.7;
export function mini(ui, G) {
  const g = ui.mg, W = ui.mc.width, R = W / 2, k = K9 * W / 300, px = G.a.pos.x, py = G.a.pos.y, X = x => R + (x - px) * k, Y = y => R - (y - py) * k; g.fillStyle = '#6f9ba6'; g.fillRect(0, 0, W, W); lie(g, X, Y, k, 0);
  // the great beast, when it is up, and the boats one can see
  const B = G.sea8?.reef?.B; if (B) { g.beginPath(); g.arc(X(B.x), Y(B.y), 9 + 2 * Math.sin(G.time * 3), 0, TW); g.fillStyle = '#a83a2a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  for (const s of G.sea9?.F?.values?.() || []) { if (s === G.sea9.mine || !Number.isFinite(s.x) || s.x < 7700 || Math.hypot(X(s.x) - R, Y(s.y) - R) > R) continue; g.save(); g.translate(X(s.x), Y(s.y)); g.rotate(Math.PI - s.yaw); g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(6, 0, 3.6, 8); g.lineTo(-3.6, 8); g.quadraticCurveTo(-6, 0, 0, -9); g.fillStyle = '#f2e6c8'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.restore(); }
  // harbours outside of the round stand at its rim
  for (const n in SEA.ports) { const [a, b] = SEA.ports[n], x = X(a) - R, y = Y(b) - R, d = Math.hypot(x, y), lim = R - 16; if (d > lim) anchor(g, R + x / d * lim, R + y / d * lim, 7); } ui.hero(g, R, R, G.sea9?.mine?.yaw ?? G.a.yaw, 12);
}

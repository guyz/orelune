// The way over the open sea from a boat to a point: along the safe ways between the harbours, and straight on as soon as nothing shallow lies between
import { SEA, seaBed } from '../lands/sea_plan.js';
const hyp = Math.hypot, N = [], E = new Map(), link = (a, b) => { const l = hyp(N[a][0] - N[b][0], N[a][1] - N[b][1]); for (const [i, j] of [[a, b], [b, a]]) (E.get(i) || E.set(i, []).get(i)).push([j, l]); };
for (const k in SEA.ways) SEA.ways[k].forEach((p, i, w) => { let n = N.findIndex(q => q[0] === p[0] && q[1] === p[1]); if (n < 0) n = N.push(p) - 1; if (i) link(N.findIndex(q => q[0] === w[i - 1][0] && q[1] === w[i - 1][1]), n); });
const open = (x, y, u, v) => { const d = hyp(u - x, v - y); for (let t = 1.5; t < d; t += 2) for (const s of [-1.6, 1.6]) if (seaBed(x + (u - x) * t / d - (v - y) * s / d, y + (v - y) * t / d + (u - x) * s / d) > -1) return false; return true; };
// how far it is from every point of the ways to the goal. Kept for the last few goals
const memo = new Map(), field = (x, y) => { const key = Math.round(x) + '|' + Math.round(y); if (memo.has(key)) return memo.get(key); const D = N.map(p => open(p[0], p[1], x, y) ? hyp(p[0] - x, p[1] - y) : 1e9), todo = new Set(N.keys()); while (todo.size) { let b = -1; for (const i of todo) if (b < 0 || D[i] < D[b]) b = i; todo.delete(b); if (D[b] > 1e8) break; for (const [j, l] of E.get(b) || []) if (D[b] + l < D[j]) D[j] = D[b] + l; } if (memo.size > 5) memo.clear(); memo.set(key, D); return D; };
export function seaRoute(p, a) {
  const len = hyp(a.x - p.x, a.y - p.y); if (len < 6 || open(p.x, p.y, a.x, a.y)) return { next: a, len }; const D = field(a.x, a.y); let b = null, m = 1e9, near = null, l9 = 1e9;
  N.forEach(([x, y], i) => { const l = hyp(x - p.x, y - p.y), d = l + D[i]; if (l < l9) { l9 = l; near = { x, y }; } if (l > 4 && d < m && open(p.x, p.y, x, y)) { m = d; b = { x, y }; } }); return { next: b || near || a, len: b ? m : len };
}

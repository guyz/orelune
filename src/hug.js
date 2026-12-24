import { U } from './look.js';
// Figures are drawn leaning back, so that one sees more than the tops of their heads. Close to a wall on their north side the wall
// used to swallow head and shoulders. This says for the figures that stand so close how far the wall is; the figure shader does the rest.
const MANY = 8, NEAR = 1.35, TALL = 1.2, L = U.uHug?.value;
function gap(W, x, y, z) { // steps from the feet to the nearest tall face in the north, 9 for none
  let d = 9; const f = W.place?.f;
  if (f?.around) for (const e of f.around(x, y) || []) { if (e.ny > -.3 || e.hz - z < TALL || e.ramp) continue; const a = Math.min(e.ax, e.bx), b = Math.max(e.ax, e.bx); if (x < a - .15 || x > b + .15) continue; const k = b - a < .01 ? 0 : Math.max(0, Math.min(1, (x - e.ax) / (e.bx - e.ax))), q = e.ay + (e.by - e.ay) * k - y; if (q > -.4 && q < d) d = q; }
  for (const c of W.col.get(W.hash(x, y)) || []) { if (!c.on || (c.z1 ?? 99) - z < TALL || (c.z0 ?? -99) > z + 1) continue; let q; if (c.r) { const w = x - c.x; if (Math.abs(w) >= c.r) continue; q = c.y - Math.sqrt(c.r * c.r - w * w) - y; } else { if (Math.abs(x - c.x) > c.w + .15) continue; q = c.y - c.d - y; } if (q > -.4 && q < d) d = q; }
  return d;
}
export function hug(W, list) {
  if (!L) return; let n = 0; for (const a of list) { if (n >= MANY) break; if (!a.mesh.visible || !a.root.visible || !(a.lean > 0)) continue; const p = a.root.position, d = gap(W, p.x, p.y, p.z); if (d < NEAR) L[n++].set(p.x, p.y, Math.max(0, d - .3), 1); }
  for (; n < MANY; n++) L[n].w = 0;
}

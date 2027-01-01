// Walls that run north show no face from above, so one could not tell which floor is the higher one. Their sides lean out at the foot: coursed stone with a buttress now and then, on the lower floor.
import * as T from '../../../vendor/three.module.js';
import { forge, weld } from '../../fx.js';
import { dice } from './land.js';
export const OUT = .82; const TALL = 1.5, LONG = 4, TONE = ['#aea7b2', '#a39cab', '#b8b1b6', '#99929f', '#b0a8a4'];
// one piece: LONG wide along x, TALL high, leaning out toward -y, its upper edge at y 0
function side(seed) {
  const rnd = dice(seed), L = [], n = 4, h = TALL / n, lean = Math.atan2(OUT, TALL), box = (w, d, t, x, y, z, rx, col) => L.push({ geo: new T.BoxGeometry(w, d, t), mat: 'stone', col, id: .2 + rnd() * .5, m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, 0)), new T.Vector3(1, 1, 1)) });
  box(LONG, .10, Math.hypot(OUT, TALL), 0, -OUT / 2 + .10, TALL / 2, -lean, '#6f6878');
  for (let j = 0; j < n; j++) { let x = -LONG / 2; const z = (j + .5) * h, y = -OUT * (1 - z / TALL); while (x < LONG / 2 - .05) { let w = .62 + rnd() * .55; if (LONG / 2 - x - w < .4) w = LONG / 2 - x; box(w - .05, .16 + rnd() * .05, h / Math.cos(lean) - .05, x + w / 2, y, z, -lean, TONE[rnd() * TONE.length | 0]); x += w; } }
  box(LONG, .24, .16, 0, -OUT - .06, .05, 0, '#8d8695'); return forge(L);
}
function stay(seed) { const rnd = dice(seed), L = [], n = 3; for (let j = 0; j < n; j++) { const h = TALL / n, d = OUT * (1.28 - .30 * j); L.push({ geo: new T.BoxGeometry(.86 - j * .07, d, h - .02), mat: 'stone', col: TONE[rnd() * TONE.length | 0], id: .3 + rnd() * .4, m: new T.Matrix4().setPosition(0, -d / 2 + .04, h * (j + .5)) }); } return forge(L); }
// runs: [x, from y, to y, side (1 east, -1 west), upper and lower height]
export function sides(W, P, runs) {
  const own = q => { const geo = weld(q.geo); geo.computeBoundingBox(); geo.computeBoundingSphere(); return { ...q, geo }; }, K = W.kit; K.cg_side1 ||= own(side(91)); K.cg_side2 ||= own(side(177)); K.cg_stay ||= own(stay(33));
  for (const [x, y0, y1, s, hz, lz] of runs) {
    const l = y1 - y0, n = Math.max(1, Math.round(l / LONG)), sz = (hz - lz) / TALL, r = s * Math.PI / 2; for (let i = 0; i < n; i++) P('cg_side' + (1 + i % 2), x, y0 + l * (i + .5) / n, { z: lz, sz, sx: l / n / LONG, r });
    const m = Math.max(1, Math.round(l / 6)); for (let i = 0; i <= m; i++) P('cg_stay', x, Math.min(y1 - .45, Math.max(y0 + .45, y0 + l * i / m)), { z: lz, sz, r }); W.box(x + s * OUT / 2, (y0 + y1) / 2, OUT + .1, l);
  }
}

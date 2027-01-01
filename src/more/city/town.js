// Mistwater has grown: the great square with the Hearth, the docks, the craft street, the garden hill, the canal side, the yard and the orchards. All of it lies east of the old village, which stays as it was.
// grow(G) builds it onto the land of the running game, once. A journey in which it has not grown yet never loads it. Taken from the agents' game (town/city.js), without markets, guilds and plots for players
import * as T from '../../../vendor/three.module.js';
import { pack, turn, slices } from '../../load.js';
import { calm } from '../slow.js';
import { LEAN } from '../../shelf.js';
import { PUFF } from '../../fx.js';
import { Land } from './land.js';
import { Ground } from './ground.js';
import { build } from './build.js';
import { PLACES, TAGS, area } from './places.js';
import * as PLAN from './plan.js';
import { wayD, plotD } from './lanes_build.js';
const { X0, EDGE } = PLAN, hyp = Math.hypot;
export const FILES = ['city_kit', 'city_a', 'city_b', 'lanes', 'extra'].map(n => 'more/cold_' + n);
export const SQUARE = PLAN.HEARTH, AREA = [X0, -97, 200, 119];
let coming = null;
export const grow = G => G.city ? Promise.resolve(G.city) : coming ||= make(G).catch(e => { coming = null; throw e; });
// how dark it is: 0 day, 1 night
export const dark = G => ({ day: 0, dusk: .6, dream: .6, night: 1, cold: 1 })[G.moodName] ?? 0;
async function make(G) {
  const t0 = performance.now(), W = G.W; for (const k of await Promise.all(FILES.map(n => pack(n)))) Object.assign(W.kit, k); const t1 = performance.now(); await turn();
  // ---------- the old things east of the seam go away ----------
  const L = new Land(W); L.start(); const stone = i => i.n === 'tablet' && hyp(i.x - 58, i.y - 18.4) < 1; L.take(i => i.x > X0 - .5 && !stone(i)); for (const l of W.col.values()) for (const c of l) if (c.x > X0 && c.x < 200) c.on = 0; W.lamps.land = W.lamps.land.filter(l => l.x < X0); W.buildings = W.buildings.filter(b => b[0] < X0);
  // ---------- the ground ----------
  await turn(); const ground = new Ground(); await turn(); ground.painter = G.P; const base = { z: W.z.bind(W), slide: W.slide.bind(W), paved: W.paved.bind(W), meadow: W.meadow.bind(W), only: W.only.bind(W), hides: W.hides.bind(W) }, here = x => x >= X0 && x <= 200;
  L.paint([42, -5, 61, 7], 'road', (g, X, Y, k) => { g.lineWidth = 3.3 * k; g.beginPath(); [[44.6, 2.6], [47.6, 1.2], [52, .3], [58.8, .6], [61, .6]].forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); }, 5); // the old road runs on to the new street
  await turn(); ground.paint(W); await turn();
  W.z = (x, y, ref) => here(x) ? ground.z(x, y) : base.z(x, y, ref); W.paved = (x, y) => here(x) ? false : base.paved(x, y);
  W.slide = (p, r, a) => { if (!(p.x > X0 + 2 && p.x <= 200)) return base.slide(p, r, a); for (let n = 0; n < 3; n++) for (const c of W.col.get(W.hash(p.x, p.y)) || []) { if (!c.on || c.z0 !== undefined && (p.z > c.z1 - .3 || p.z < c.z0 - 1.6)) continue; const dx = p.x - c.x, dy = p.y - c.y; if (c.r) { const d = hyp(dx, dy), m = c.r + r; if (d < m) { const k = d > 1e-4 ? m / d : 1; p.x = c.x + (d > 1e-4 ? dx * k : m); p.y = c.y + dy * k; } } else { const ex = c.w + r - Math.abs(dx), ey = c.d + r - Math.abs(dy); if (ex > 0 && ey > 0) { if (ex < ey) p.x += Math.sign(dx) * ex; else p.y += Math.sign(dy) * ey; } } } return ground.push(p, r); };
  const S = await calm(W, build(G, L, ground)); await turn(); ground.shades(W); await turn(); L.commit(); await turn(); await slices(ground.mesh(W)); await turn();
  // the old ground ends at the seam
  const row = W.rows[0], old = W.land.children.find(o => o.isMesh && o.geometry === row.g), g = row.g, nx = 345, cut = (X0 + 84) / .5, rows = g.index.count / 6 / (nx - 1), ix = new Uint32Array(rows * cut * 6); let q = 0; for (let j = 0; j < rows; j++) { const o = j * (nx - 1) * 6; ix.set(g.index.array.subarray(o, o + cut * 6), q); q += cut * 6; } g.setIndex(new T.BufferAttribute(ix, 1)); row.per = cut * 6;
  W.only = (f, half) => { base.only(f, half); if (W.zone === 'land' && old) old.visible = !(half !== undefined && f.x - half * 2.4 > X0 + 1); };
  const GS = 9, far0 = Math.ceil(54 / GS); W.meadow = (f, R = 2) => {
    if (W.zone === 'land' && f.x > X0 - 34) ground.grass(W, f, R); if (W.zone !== 'land') return base.meadow(f, R); if (f.x >= X0 + 30) { W.warm = 1; if (W.grass.size > 110) base.meadow(f, -1); return; }
    // the old rule must not sow its grass over the new town while the new patches still wait for their turn
    const cx = Math.floor(f.x / GS), cy = Math.floor(f.y / GS), hold = []; for (let i = Math.max(cx - R, far0); i <= cx + R; i++) for (let j = cy - R; j <= cy + R; j++) { const k = i + '|' + j; if (!W.grass.has(k)) { W.grass.set(k, null); hold.push(k); } }
    const land = W.land, turf = ground.lawn(W), n = turf.children.length; W.land = turf; try { base.meadow(f, R); } finally { W.land = land; } for (const k of hold) W.grass.delete(k); if (turf.children.length > n) { const e = G.P.skins?.find(e => e.m === W.gm && e.ok); if (e) for (const m of turf.children) if (m.material === W.gm) m.material = e.t; }
  };
  W.hides = (x, y, z) => base.hides(x, y, z) || W.zone === 'land' && x > X0 && S.tall.some(h => Math.abs(x - h.x) < h.w / 2 + .7 && y > h.y && y < h.y + h.d / 2 + (h.h - 1.2) * .72 - h.d * .3);
  L.show(); W.seenAt = new Map(); const zone = W.ways.zones.land; W.ways.zones.land = [zone[0], -88, EDGE + .5, 105]; const t2 = performance.now(); W.ways.nets.land = await slices(W.ways.netting('land')); W.ways.old.clear(); W.ways.last.clear(); const t3 = performance.now();
  // ---------- what moves: fires, and smoke from the chimneys and the kiln ----------
  const near = (x, y, r = 26) => Math.abs(G.focus.x - x) < r && Math.abs(G.focus.y - y) < r * .8, out = new Set(), tick = dt => { if (W.zone !== 'land' || G.focus.x < X0 - 26) return; const k = dark(G); for (const f of S.fires) { const [x, y, z, s, big] = f; if (near(x, y) && !out.has(f)) G.fx.fire(x, y, z, s * (big ? .85 + .15 * k : 1), dt, { glow: .5 + .5 * k, sparks: big ? .5 + k : .4, wild: big ? .7 : .4 }); } smoke(dt); };
  const stacks = PLAN.HOUSES.flatMap(([n, x, y, k]) => { const c = PLAN.SMOKE[n]; return c ? [{ x: x + c[0] * k, y: y + c[1] * k, z: ground.at(x, y) + c[2] * k, w: 0 }] : []; }); stacks.push({ x: 172.4, y: -11.4, z: PLAN.TOWN + 7.1, w: 0, big: 1 }, { x: 157.6, y: -9.7, z: PLAN.TOWN + 3.4, w: 0 });
  const smoke = dt => { for (const q of stacks) if ((q.w -= dt) < 0) { q.w = (q.big ? .42 : .75 + Math.random() * .3) * (LEAN ? 1.6 : 1); if (Math.abs(G.focus.x - q.x) < 17 && Math.abs(G.focus.y - q.y) < 17) G.fx.one(q.x, q.y, q.z, { shape: PUFF, c: q.big ? [.62, .58, .60] : [.90, .90, .94], a: .34, add: 0, s: .28, s1: 1.25, life: 3.4, vx: .30, vy: .05, vz: .95, drag: .1, rot: Math.random() * 6, spin: .2 }); } };
  // ---------- no wild animals inside the new town ----------
  const inside = (x, y) => x > 48 && x < 200 && y > -36 || x > X0 && (wayD(x, y) < 6 || plotD(x, y) < 5), fill = G.fillLand; G.fillLand = function () { const was = Object.getOwnPropertyDescriptor(this, 'spawn'), s = this.spawn; this.spawn = (k, x, y, o) => inside(x, y) ? null : s.call(this, k, x, y, o); try { return fill.call(this); } finally { delete this.spawn; if (was) Object.defineProperty(this, 'spawn', was); } }; for (const f of [...G.foes]) if (W.zone === 'land' && inside(f.home?.x ?? f.a.pos.x, f.home?.y ?? f.a.pos.y)) G.remove(f);
  // ---------- the map ----------
  const chart0 = W.chart.bind(W); let sheet = null; W.chart = z => { const p = chart0(z); if (z !== 'land' || !p?.c) return p; if (sheet?.of !== p) { sheet = ground.chart(p, W); sheet.of = p; } return sheet; }; if (G.ui?.charts) delete G.ui.charts.land;
  W.land.userData.still = 0; const was = G.update; G.update = function (dt, ...a) { const r = was.call(this, dt, ...a); try { tick(dt); } catch (e) { if (!tick.bad) { tick.bad = 1; console.error('the grown town stands still', e); } } return r; };
  return G.city = { wet: (x, y) => ground.wet(x, y), area, tags: TAGS, places: PLACES, ground, plan: PLAN, tools: S, out, times: { models: Math.round(t1 - t0), build: Math.round(t2 - t1), ways: Math.round(t3 - t2) }, missing: [...W.missing || []] };
}

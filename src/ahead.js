// What lies ahead of her goes to the graphics card before it comes into the picture. A piece of land that is drawn for the first time has to be sent first, and while she runs a whole row of them came into view at once.
// Here the next pieces are sent one at a time, the nearest ones in her direction first, for about BIT milliseconds of a picture. They are "drawn" with no triangles at all, so the card gets the points and nothing is seen.
// Only pieces whose paint is already in use are sent: a new shader is never built here. Nothing goes that she would not meet within a few steps, so the card does not fill up.
import * as T from '../vendor/three.module.js';
import { part } from './safe.js';
import { sides } from './shelf.js';
const BIT = 2, STEPS = 90, AGAIN = 900, MARGIN = 9, LOOK = 1.5, sent = g => g._listeners?.dispose?.length > 0, hyp = Math.hypot, at = new T.Vector3();
const here = g => { for (const k in g.attributes) { const a = g.attributes[k]; if (a.gone || a.blank) return false; } return !sides(g.index).some(l => l.gone || l.blank); };
export function ahead(G) {
  const P = G.P, r = P.r, W = G.W, S = new T.Scene(), told = { sent: 0, late: 0, most: 0, looked: 0 }, me = { told, on: 1 }; S.matrixWorldAutoUpdate = false; let zone = '', stack = [], found = [], wait = [], next = [], done = 1, n = 0, rest = 0, lx = 0, ly = 0, vx = 0, vy = 0, lt = 0;
  // which paint has been in use, for single things and for things that stand by the hundred
  const used = { 1: new WeakSet(), 2: new WeakSet() }, cast = { 1: 0, 2: 0 }, kind = o => o.isInstancedMesh ? 2 : 1;
  // the whole place is looked through a few things at a time, when she comes in and again after a while
  const look = () => { for (let k = 0; k < STEPS && stack.length; k++) { const o = stack.pop(); told.looked++; if (!o.visible) continue; for (const c of o.children) stack.push(c); const g = o.geometry; if (!o.isMesh || o.isSkinnedMesh || !g || Array.isArray(o.material)) continue; const K = kind(o); if (sent(g)) { if (o.layers.mask & 1) used[K].add(o.material); if (o.layers.mask & 2) cast[K] = 1; continue; } if (!o.frustumCulled) continue; const b = o.boundingSphere || g.boundingSphere; if (!b) continue; at.copy(b.center).applyMatrix4(o.matrixWorld); found.push({ o, x: at.x, y: at.y, r: b.radius * o.matrixWorld.getMaxScaleOnAxis() }); } if (!stack.length) { wait = found; found = []; done = 1; rest = AGAIN; } };
  const choose = (f, half) => { const x = f.x + vx * LOOK, y = f.y + vy * LOOK, L = []; wait = wait.filter(e => !sent(e.o.geometry)); for (const m of W.grass.values()) if (m) { /* a patch of grass that has just grown */ if (sent(m.geometry)) used[1].add(m.material); else if (m.parent) { const b = m.geometry.boundingSphere, d = hyp(b.center.x - x, b.center.y - y) - b.radius; if (d < half + MARGIN) L.push({ o: m, d }); } } for (const e of wait) { const d = Math.min(hyp(e.x - x, e.y - y), hyp(e.x - f.x, e.y - f.y)) - e.r; if (d < half + MARGIN) { e.d = hyp(e.x - x, e.y - y) - e.r; L.push(e); } } L.sort((a, b) => b.d - a.d); next = L; };
  const send = (o, cam) => { const g = o.geometry, K = kind(o), d = g.drawRange, c = d.count, m = o.layers.mask, up = o.parent; if (!up || sent(g) || !o.visible || !here(g)) return; const a = m & 1 && used[K].has(o.material), b = m & 2 && cast[K]; if (!a && !b) return; const cull = o.frustumCulled; o.frustumCulled = false; d.count = 0; S.children = [o];
    try { if (a) { S.overrideMaterial = null; r.setRenderTarget(P.g); r.render(S, cam); } if (b) { S.overrideMaterial = P.cast; r.setRenderTarget(P.sh); r.render(S, P.sc); } } finally { S.children = []; S.overrideMaterial = null; d.count = c; o.frustumCulled = cull; } told.sent++; };
  const step = (cam, f) => {
    if (W.zone !== zone) { zone = W.zone; stack = []; found = []; wait = []; next = []; done = 1; rest = 0; lt = 0; } const root = W[zone], t0 = performance.now(); if (!root || G.film || G.going || !G.playing || t0 < (P.calm || 0) || r.getContext().isContextLost()) { lt = 0; return; }
    const dt = (t0 - lt) / 1000; if (lt && dt > 0 && dt < .5) { const k = Math.min(1, dt * 4); let a = (f.x - lx) / dt, b = (f.y - ly) / dt; const l = hyp(a, b); if (l > 14) { a *= 14 / l; b *= 14 / l; } vx += (a - vx) * k; vy += (b - vy) * k; } lx = f.x; ly = f.y; lt = t0;
    if (done && --rest < 0) { stack = [root]; done = 0; } if (!done) look(); if (n++ % 8 === 0) choose(f, P.span || 18); if (!next.length) return;
    const was = r.getRenderTarget(); try { while (next.length && performance.now() - t0 < BIT) send(next.pop().o, cam); } finally { r.setRenderTarget(was); told.most = Math.max(told.most, performance.now() - t0); }
  };
  const render = P.render; P.render = function (scene, fx, cam, focus, ...a) { const n = r.info.memory.geometries, o = render.call(this, scene, fx, cam, focus, ...a); told.late += Math.max(0, r.info.memory.geometries - n); if (me.on && scene === G.S && focus && !cam.isPerspectiveCamera) part('ahead', () => step(cam, focus)); return o; };
  return globalThis.AHEAD = me;
}

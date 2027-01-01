import * as T from '../vendor/three.module.js';
import { turn } from './load.js';
import { fault } from './safe.js';
// The first pictures of a place are slow: its shapes go to the graphics card, its shaders are built, its shadows are drawn. So they are drawn while it is still dark, with everything in them,
// and the picture lights up only when nothing waits any more and the time between two pictures is even again. After MOST milliseconds it lights up in any case.
const MOST = 4200, LEAST = 3; // one clock for everything between the arrival and the light: shaders, shapes, first pictures, and what prepare.js waits for
export function dawn(G, then) {
  mark('there'); if (G.film) return then(); // a film that begins on arrival has its own light
  const t0 = performance.now(), left = () => MOST - (performance.now() - t0); blind(G, 1); let on = 0; const go = () => { if (on) return; on = 1; blind(G, 0); mark('sent'); first(G, left, then); }; setTimeout(go, 3000);
  paint(G, () => on).then(() => { mark('shaders'); return on ? 0 : send(G, () => on); }).catch(e => fault('first pictures', e)).then(go);
}
// The shapes of a new place go to the graphics card a few at a time. Left to the first picture, all of them went at once, and the page stood still for up to two seconds.
// They are drawn into the picture that the next one wipes away, only those that are in view and only with finished shaders, so nothing has to be waited for
async function send(G, stop) {
  const P = G.P, r = P.r, S = new T.Scene(), L = [], sent = o => o.geometry._listeners?.dispose?.length > 0, done = o => { const A = [...r.properties.get(o.material).programs?.values() || []]; return A.length && A.every(p => p.isReady()); }; if (!G.cam || r.getContext().isContextLost()) return;
  G.mute = 1; try { G.draw(); } finally { G.mute = 0; } /* the camera comes to the new place */ S.matrixWorldAutoUpdate = false; G.S.updateMatrixWorld(); const box = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(G.cam.projectionMatrix, G.cam.matrixWorldInverse));
  G.S.traverseVisible(o => { if (o.isMesh && o.geometry && o.material && !Array.isArray(o.material) && o.material.visible !== false && o.layers.test(G.cam.layers) && !sent(o) && (!o.frustumCulled || box.intersectsObject(o))) L.push(o); });
  while (L.length && !stop()) { const t = performance.now(), was = r.getRenderTarget(); r.setRenderTarget(P.g); try { while (L.length && performance.now() - t < 24) { const o = L.pop(); if (sent(o) || !done(o)) continue; S.children = [o]; r.render(S, G.cam); } } finally { S.children = []; r.setRenderTarget(was); } await new Promise(q => setTimeout(q, 4)); }
}
// Shaders that a place needs for the first time are started together and built by the graphics card beside the game. Left to the first picture, the page would stand still for each of them, two seconds in the night town
async function paint(G, stop) {
  if (G.prep?.on && G.cam) return G.prep.settle(stop); // prepare.js knows them all
  const r = G.P.r, D = G.drip, seen = new Set(), L = []; if (!D || !G.cam || r.getContext().isContextLost()) return;
  G.S.traverseVisible(o => { const m = o.material; if (!m || Array.isArray(m) || m.visible === false || seen.has(m)) return; seen.add(m); if (!r.properties.get(m).programs?.size) L.push(o); });
  let t = performance.now(); for (const o of L) { if (stop()) return; const was = r.getRenderTarget(); r.setRenderTarget(G.P.g); try { r.compile({ traverse: f => f(o), traverseVisible() { } }, G.cam, D.stage); } finally { r.setRenderTarget(was); } if (performance.now() - t > 30) { await turn(); t = performance.now(); } }
  while (!stop() && L.some(o => [...r.properties.get(o.material).programs?.values() || []].some(p => !p.isReady()))) await new Promise(q => setTimeout(q, 30));
}
function first(G, left, then) {
  let last = performance.now(), n = 0, calm = 0, was = 1e9, geo = -1; const shapes = () => G.P?.r.info.memory.geometries ?? 0, f = () => {
    const t = performance.now(), d = t - last, g = shapes(); last = t; n++; calm = n > 1 && d < 130 && d < was * 1.5 && g - geo < 12 ? calm + 1 : 0; was = Math.max(d, 20); geo = g;
    if (G.film || n >= LEAST && calm >= 2 && !G.P?.shy && !G.prep?.hold || left() < 0 || document.hidden) { mark('light'); if (G.prep) G.prep.hold = 0; then(); } else requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
// As long as it is dark and the next place is still being read, nothing is drawn: a black picture stays black. The clock of the game goes on, but only ten times a second, and the rest of the time goes to the reading
export function blind(G, on) {
  G.unseen = !!on; if (!on || G.eyed || !G.tick) return; G.eyed = 1; const P = G.P, render = P.render; P.render = function (scene, ...a) { if (G.mute && scene === G.S) return; return render.call(this, scene, ...a); }; const tick = G.tick; let due = 0;
  G.tick = (dt, draw) => { if (!(G.unseen && G.going && G.fade > .985 && !G.film)) { due = 0; return tick(dt, draw); } due += dt; if (due < .09) return; const d = Math.min(.1, due) / 2; due = 0; tick(d, false); tick(d, false); };
}
// when what was done on the last way, for tests (WAY in the page)
export const WAY = []; export const mark = k => { if (k === 'go') WAY.length = 0; WAY.push([k, Math.round(performance.now())]); }; globalThis.WAY = WAY;

import * as T from '../vendor/three.module.js';
import { bare, drawn } from './look.js';
import { fault, part } from './safe.js';
// Shader programs ahead of time, for the whole journey (drip.js does it only while the files of the game come in).
// A new program stops the picture of a phone for 30 to 300 ms when it is asked for before the card has finished it. So every paint in the world is looked up here as soon as it exists, long before it is seen,
// its program is started, and nobody asks for the result before the card says by itself that it is finished.
// In the light one program is started at a time. In the dark between two places all of them are started together, and the dark stays until they are finished, two seconds at the most.
// A thing whose program is not finished is left out of the picture (r.patient, setProgram in three.module.js).
const DARK = 2000, CRAWL = 90, PAUSE = 2500, cut = new WeakMap();
const holed = m => { let k = cut.get(m); if (k === undefined) cut.set(m, k = !!(m.fragmentShader && m.fragmentShader.includes('ifndef PLAIN'))); return k; }; // a paint that look.js exchanges for its plain twin
const form = o => 1 << ((o.isInstancedMesh ? 1 : 0) + (o.isInstancedMesh && o.instanceColor ? 2 : 0) + (o.isSkinnedMesh ? 4 : 0) + (o.geometry?.morphAttributes?.position ? 8 : 0) + (o.geometry?.attributes.normal ? 16 : 0)); // what makes another program of the same paint
const shown = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
export class Prepare {
  constructor(G) {
    Object.assign(this, { G, P: G.P, had: new WeakMap(), known: new WeakSet(), wait: [], path: [], rest: 0, stage: new T.Scene(), dark0: 0, hold: 0, zone: null, film: null, doubles: [], jobs: [], on: 1, told: { programs: 0, held: 0, longest: 0, scan: 0 } });
    const me = this, P = G.P, render = P.render; P.render = function (scene, fx, cam, ...a) { if (me.on && scene === G.S) try { me.turn(cam); } catch (e) { me.on = 0; fault('shaders', e); } return render.call(this, scene, fx, cam, ...a); };
    const sow = () => { for (const o of seeds(G)) this.look(o, !!o.home); }; sow();
    P.r.domElement.addEventListener('webglcontextrestored', () => { this.had = new WeakMap(); this.known = new WeakSet(); this.wait.length = this.path.length = 0; sow(); });
  }
  places() { const W = this.G.W, L = new Set([W.land, W.deep]); for (const z in W.places) L.add(W[z]); return L; }
  // one paint in one form is looked up once. vis: somebody who stands in the picture wears it
  put(o, m, twin, vis) { const k = form(o); let h = this.had.get(m); if (!h) this.had.set(m, h = { k: 0, e: {} }); if (!(h.k & k)) { h.more = h.k !== 0; h.k |= k; this.wait.push(h.e[k] = { o, m, k, h, t: 0, seen: 0, L: null, twin, vis }); } else if (vis && h.e[k]) h.e[k].vis = true; }
  look(o, home, vis) { const m = o.material; if (!m || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; if (Array.isArray(m)) { for (const q of m) this.put(o, q, 0, vis); return; } if (m.visible === false) return; const a = m.userData.of || m; if (home && holed(a)) { this.put(o, a, 0, vis && m === a); this.put(o, bare(a), 1, vis && m !== a); } else this.put(o, m, 0, vis); }
  // new things in the scene stand at the end of its list
  fresh() { for (const R of [this.G.S, this.G.F]) { const c = R.children; for (let i = c.length - 1; i >= 0 && !this.known.has(c[i]); i--) { this.known.add(c[i]); this.path.push([c[i], this.homes.has(c[i])]); } } }
  // the whole scene, a few things for every picture, since new ones are also hung into groups that were there before
  crawl(n) { const L = this.path; while (L.length && n-- > 0) { const [o, home] = L.pop(); this.look(o, home); for (const c of o.children) L.push([c, home]); } }
  all() { const go = (o, home, vis) => { vis &&= o.visible; this.look(o, home, vis); for (const c of o.children) go(c, home, vis); }; for (const R of [this.G.S, this.G.F]) for (const c of R.children) go(c, this.homes.has(c), true); }
  start(e, cam) { const r = this.P.r, o = e.o, was = o.material, n0 = r.info.programs.length; if (was !== e.m) o.material = e.m; try { r.compile({ traverse: f => f(o), traverseVisible() { } }, cam, this.stage); } finally { if (was !== e.m) o.material = was; } e.t = performance.now(); e.L = [...r.properties.get(e.m).programs?.values() || []]; const n = r.info.programs.length - n0; this.told.programs += n; return n; }
  // for whoever draws his things once beforehand: then() is called as soon as their programs are finished
  ahead(L, then) { const M = []; for (const o of L) o.traverse(q => { if (!q.material) return; this.look(q, false); for (const m of [].concat(q.material)) { const h = this.had.get(m); if (h) M.push(h); } }); this.jobs.push({ M, then, t: performance.now() }); }
  // three.js throws a program away with the last thing that wore it, and the next creature of that kind would need it again. So every paint gets a double that nobody wears and nobody throws away
  keep(e, p, cam) {
    const m = e.m, o = e.o, r = this.P.r; if (!m.isShaderMaterial || m.onBeforeCompile !== T.Material.prototype.onBeforeCompile) { p.usedTimes++; return; } const k = new T.ShaderMaterial({ glslVersion: m.glslVersion, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, defines: { ...m.defines }, uniforms: {} });
    for (const q of ['side', 'transparent', 'blending', 'premultipliedAlpha', 'alphaToCoverage', 'alphaTest', 'vertexColors', 'forceSinglePass']) k[q] = m[q]; const was = o.material; o.material = k; try { r.compile({ traverse: f => f(o), traverseVisible() { } }, cam, this.stage); } finally { o.material = was; } this.doubles.push(k);
  }
  // all that can be seen in this place is finished. dawn.js waits for it in the dark, and then there is no second wait (hold) for the same place
  async settle(stop) { this.another(); this.hold = 0; for (const t = performance.now(); this.on && !stop?.() && performance.now() - t < 5000;) { this.turn(this.G.cam, 1); if (!this.wait.some(e => this.seen(e))) break; await new Promise(q => setTimeout(q, 16)); } }
  seen(e) { return e.vis || e.o.material === e.m && shown(e.o); }
  get key() { const G = this.G; return G.playing ? G.W.zone + '+' : G.W.zone; }
  another() { const G = this.G, t = performance.now(); this.zone = this.key; this.film = G.film; this.homes = this.places(); this.fresh(); this.path.length = 0; this.all(); this.hold = G.fade > .85 && !G.going ? 1 : 0; this.dark0 = t; this.rest = t + PAUSE; this.told.scan = Math.max(this.told.scan || 0, performance.now() - t); }
  turn(cam, night) {
    const G = this.G, r = this.P.r, now = performance.now(); if (r.getContext().isContextLost()) return; this.homes ||= this.places(); if (this.jobs.length) { const j = this.jobs[0]; if (now - j.t > 4000 || j.M.every(h => !Object.values(h.e).some(Boolean))) { this.jobs.shift(); part('ahead', j.then); } }
    // another place, another film or the first step of a journey: everything in the scene is looked through at once, and if the picture is dark (or nearly), it stays so until all that is to be seen is finished
    if (!night && (this.zone !== this.key || this.film !== G.film)) this.another(); const dark = night || this.hold || G.fade > .975;
    this.fresh(); if (!this.path.length && now > this.rest) { this.rest = now + PAUSE; this.homes = this.places(); for (const R of [G.S, G.F]) for (const c of R.children) this.path.push([c, this.homes.has(c)]); } if (this.path.length) this.crawl(dark ? 1e5 : CRAWL);
    const L = this.wait; if (!L.length) { this.hold = 0; return; } const was = r.getRenderTarget(), rest = []; let made = 0, busy = 0, asked = 0, open = 0; for (const e of L) if (e.t) busy++; const go = performance.now();
    r.setRenderTarget(this.P.g); // the same kind of target as in the real picture, since the program depends on it
    try {
      for (const e of L) { if (e.t) continue; if (!this.seen(e) && (performance.now() - go > (dark ? 10 : 2) || !dark && (made || busy > 1))) continue; if (this.start(e, cam)) { made++; busy++; } }
      for (const e of L) {
        const t = performance.now(); if (e.t && e.L.every(p => p.isReady()) && (dark || asked < 2 && t - go < 8)) { for (const p of e.L) { p.getUniforms(); if (!p.kept) { p.kept = 1; this.keep(e, p, cam); } } asked++; e.h.e[e.k] = null; this.told.longest = Math.max(this.told.longest, t - e.t); continue; }
        rest.push(e); if (this.hold && this.seen(e)) open++;
      }
    } finally { r.setRenderTarget(was); }
    this.wait = rest; if (this.hold && (!open || now - this.dark0 > DARK)) this.hold = 0; if (this.hold && !G.manual) { G.fade = 1; this.told.held = Math.max(this.told.held, now - this.dark0); }
  }
}
// paints that come back again and again, in every form they are used in: the finishing passes, people with and without a face, the three paints of all scenery, single and in crowds, and the shadow of each form
export function seeds(G) {
  if (G.P.seeds) return G.P.seeds; const P = G.P, g = new T.BufferGeometry(), M = G.W.mats, one = m => new T.Mesh(g, m), many = m => new T.InstancedMesh(g, m, 1), skin = m => new T.SkinnedMesh(g, m), home = o => { o.home = 1; return o; }; for (const k of ['position', 'normal']) g.setAttribute(k, new T.BufferAttribute(new Float32Array(9), 3)); P.small();
  return P.seeds = [...Object.values(P).filter(m => m?.isShaderMaterial && m !== P.cast && m !== P.mA).map(m => new T.Mesh(P.q.geometry, m)), skin(drawn({ fig: 1, face: 1 })), skin(drawn({ fig: 1 })), one(drawn({ fig: 1 })), many(drawn({ fig: 1 })), one(P.cast), many(P.cast), skin(P.cast), ...[M.plain, M.sway, M.over].flatMap(m => [home(one(m)), home(many(m))])];
}
// Before the title: the programs of everything that stands in the scene are started together, and the page goes on moving until the card has finished them. step: how far it is, 0 to 1
export async function early(G, step) {
  const P = G.P, r = P.r, gl = r.getContext(), t0 = performance.now(); if (!P.W) P.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); const cam = P.sc, stage = new T.Scene(), was = r.getRenderTarget(), make = o => r.compile({ traverse: f => f(o), traverseVisible() { } }, cam, stage);
  try { r.setRenderTarget(P.g); for (const o of seeds(G)) make(o); for (const R of [G.S, G.F]) R.traverseVisible(o => { if (o.material && !Array.isArray(o.material)) make(o); }); r.setRenderTarget(null); make(new T.Mesh(P.q.geometry, P.mA)); } finally { r.setRenderTarget(was); } gl.flush();
  const L = [...r.info.programs]; for (;;) { const n = L.filter(p => p.isReady()).length; step?.(n / L.length); if (n === L.length || gl.isContextLost() || performance.now() - t0 > 15e3) break; await new Promise(q => setTimeout(q, 40)); }
}

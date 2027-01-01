import * as T from '../vendor/three.module.js';
import { fault, part } from './safe.js';
import { Prepare } from './prepare.js';
// New shaders while the rest of the game loads. The first time something is drawn, the page stands still until the graphics card has built the program for it, and a new file often brings ten of them at once.
// So a new thing in the scene waits out of sight. Its program is started ahead, no more than two for one picture, the card builds it beside the game, and the thing is drawn as soon as the program is ready, some pictures later.
// Once the whole game is loaded and nothing waits any more, this file does nothing.
// P.shy says how many still wait: whoever draws things once beforehand (magic.js, skills_climb.js, skills_echo.js) counts only the pictures in which nobody waits.
// Nobody in the story, no foe and not the hero ever waits: whoever has bones is drawn at once. Anything else that could be seen in the lit picture waits a quarter of a second at the most.
const LATE = 3000, SEEN = 250, shown = (o, S, F) => { while (o && o !== S && o !== F) { if (!o.visible) return false; o = o.parent; } return !!o; };
export class Drip {
  constructor(P, S, F) {
    this.P = P; this.S = S; this.F = F; this.known = new WeakSet(); this.seen = new WeakSet(); this.wait = []; this.stage = new T.Scene(); this.told = { things: 0, programs: 0, longest: 0, seen: 0, forced: 0 }; this.lit = () => true; this.calm = 0; P.shy = 0;
    for (const root of [S, F]) for (const o of root.children) { this.known.add(o); o.traverse(q => { if (q.material) this.seen.add(q.material); }); } this.on = 1;
    const me = this, render = P.render; P.render = function (scene, fx, cam, ...a) {
      if (!me.on || scene !== me.S) return render.call(this, scene, fx, cam, ...a); let hid = null; // portraits and other small pictures have a scene of their own and see everything
      try { hid = me.turn(cam); } catch (e) { me.end(); fault('shaders', e); } if (!hid?.length) return render.call(this, scene, fx, cam, ...a);
      for (const q of hid) q.m.visible = false; try { return render.call(this, scene, fx, cam, ...a); } finally { for (const q of hid) q.m.visible = true; }
    };
    const G = globalThis.GAME; if (G) part('programs', () => { G.prep = new Prepare(G); }); // from here on and for the whole journey
  }
  end() { this.on = 0; this.P.shy = 0; this.wait.length = 0; }
  take(o) { let bones = false; o.traverse(q => { bones ||= !!q.isSkinnedMesh; }); o.traverse(q => { const m = q.material; if (!m || Array.isArray(m) || m.visible === false || this.seen.has(m)) return; this.seen.add(m); this.wait.push({ o: q, m, t: performance.now(), on: 0, bones, now: false, seen: 0 }); this.told.things++; }); }
  turn(cam) {
    if (this.P.r.getContext().isContextLost()) return null; // the browser gives the card back soon, and then everything is built anew
    for (const root of [this.S, this.F]) { const c = root.children; for (let i = 0; i < c.length; i++) if (!this.known.has(c[i])) { this.known.add(c[i]); this.take(c[i]); } } const L = this.wait; if (!L.length) { this.P.shy = 0; if (this.done && ++this.calm > 120) this.end(); return null; } this.calm = 0;
    const r = this.P.r, t0 = performance.now(), lit = this.lit(), n0 = r.info.programs.length, was = r.getRenderTarget(); for (const q of L) { const s = (q.bones || lit && !q.seen) && shown(q.o, this.S, this.F); if (s && lit && !q.seen) q.seen = t0; q.now = q.bones && s; } L.sort((a, b) => b.now - a.now);
    r.setRenderTarget(this.P.g); // the same kind of target as in the real picture, since the program depends on it
    try { for (const q of L) { if (q.on) continue; if (!q.now && (r.info.programs.length - n0 >= 2 || performance.now() - t0 > 4)) break; q.on = 1; r.compile({ traverse: f => f(q.o), traverseVisible() { } }, cam, this.stage); } } finally { r.setRenderTarget(was); } this.told.programs += r.info.programs.length - n0;
    const rest = []; for (const q of L) {
      const w = performance.now(), late = q.now || w - q.t > LATE || q.seen && w - q.seen > SEEN, A = q.on ? [...r.properties.get(q.m).programs?.values() || []] : []; if (!late && (!q.on || w - t0 > 7 || !A.every(p => p.isReady()))) { rest.push(q); continue; }
      if (late && !q.now) this.told.forced++; else for (const p of A) if (p.isReady()) p.getUniforms(); this.told.longest = Math.max(this.told.longest, w - q.t); if (q.seen) this.told.seen = Math.max(this.told.seen, w - q.seen);
    }
    this.wait = rest; this.P.shy = rest.length; return rest;
  }
}

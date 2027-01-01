import * as T from '../vendor/three.module.js';
import { U, SUN } from './look.js';
import { fault } from './safe.js';
import { SUNMAP, SUNBITS, LEAN } from './shelf.js';
import { Roster } from './roster.js';
// The sun's shadow map, cheaper. What stands still is drawn once into a larger map (a "still map") and copied from there into the real one for every picture; only what moves is drawn anew on top.
// The still map is good as long as she stays inside its margin and nothing in it has moved. While she walks, the next one is drawn a part at a time, so that no single picture has to pay for all of it.
// Bones: three.js sends the bones of every figure to the card in the middle of the drawing, once for each pass. That breaks a pass into pieces and cost 2 to 4 ms per picture. Here they are worked out and sent once, before anything is drawn.
// The result is the same as drawing everything: same grid, same depth. If things change too often, or in any other scene (portraits), it says false and the Painter draws everything as before.
const N = SUNMAP, PAD = N / 16, M = N + 2 * PAD, REST = 90, PARTS = 6, DEEP = 6, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const R = V().crossVectors(SUN, V(0, 0, 1)).normalize(), Q = V().crossVectors(R, SUN).normalize(), abs = Math.abs, round = Math.round;
const plain = (r, rt) => { const gl = r.getContext(), t = r.properties.get(rt.texture).__webglTexture; gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); if (t) gl.deleteTexture(t); };
class Still { // one still map: where it is, what is in it
  constructor(i) { const d = new T.DepthTexture(M, M, SUNBITS); d.minFilter = d.magFilter = T.NearestFilter; this.i = i; this.rt = new T.WebGLRenderTarget(M, M, { depthTexture: d, format: T.RedFormat }); this.c = new T.OrthographicCamera(-1, 1, 1, -1, 1, 90); this.c.up.set(0, 0, 1); this.c.layers.set(1); this.vp = new T.Matrix4(); this.set = 0; this.none(); }
  bare(r) { // only the depth is wanted: the colour that three.js insists on is taken off again (21 MB)
    r.setRenderTarget(this.rt); if (this.set) return; this.set = 1; plain(r, this.rt);
  }
  none() { this.gen = 0; this.n = this.seen = 0; this.bad = 0; this.list = null; this.half = 0; }
  holds(a, b, d, half) { return this.gen > 0 && this.half === half && abs(a - this.a) <= PAD && abs(b - this.b) <= PAD && abs(d - this.d) <= DEEP; }
}
export class Shadows {
  constructor(P, scene) {
    this.P = P; this.scene = scene; this.S = new T.Scene(); this.S.matrixWorldAutoUpdate = false; this.maps = [new Still(0), new Still(1)]; this.cur = this.next = null; this.f = 0; this.g = 0; this.all = []; this.live = []; this.forced = []; this.off = 0; this.va = this.vb = 0; this.told = { full: 0, part: 0, plain: 0, all: 0, live: 0 };
    P.r.domElement.addEventListener('webglcontextrestored', () => { for (const m of this.maps) m.set = 0; this.bared = 0; this.forget(); }); this.list = P.list = new Roster(P, scene); this.bones();
  }
  bones() {
    const P = this.P, r = P.r, up = T.Skeleton.prototype.update, render = P.render; let n = 0, on = 0; T.Skeleton.prototype.update = function () { if (on) { if (this.at === n) return; this.at = n; } up.call(this); };
    const bone = o => { if (!o.isSkinnedMesh) return; const s = o.skeleton; if (!s.boneTexture) s.computeBoneTexture(); s.update(); r.initTexture(s.boneTexture); }, go = o => { if (!o.visible) return; if (o.isSkinnedMesh) { const s = o.skeleton; if (!s.boneTexture) s.computeBoneTexture(); s.update(); r.initTexture(s.boneTexture); } const c = o.children; if (!o.isBone) for (let i = 0; i < c.length; i++) go(c[i]); };
    P.render = function (scene, fx, ...a) { n++; on = 1; try { if (!r.getContext().isContextLost()) { if (scene === P.list.S && P.list.land) P.list.all(bone); else go(scene); go(fx); } return render.call(P, scene, fx, ...a); } finally { on = 0; } };
  }
  forget() { for (const m of this.maps) m.none(); this.cur = this.next = null; }
  // ---------- who is there, and who has changed since the last picture ----------
  one(o, jump, sure) { // what has not moved is looked at closely in every fourth picture only (another shape, another number of pieces)
    if (!(o.layers.mask & 2) || !o.isMesh) return; const k = o.still, f = this.f; if (!sure || !k || k.ch || k.f !== f - 1 || (++k.turn & 3) === 0 || k.dyn) { this.scan(o, jump, sure); return; }
    k.f = f; const s = k.s, A = this.maps[0], B = this.maps[1]; if (A.gen && s[0] === A.gen) A.seen++; if (B.gen && s[1] === B.gen) B.seen++; this.all.push(o);
  }
  scan(o, jump, sure) {
    if (!o.visible) return; if (!o.isMesh || !(o.layers.mask & 2)) { const c = o.children; for (let i = 0; i < c.length; i++) this.scan(c[i], jump); return; }
    if (o.isSkinnedMesh || sure === undefined && o.children.length) { this.live.push(o); return; } if (o.count === 0 || o.material.visible === false) return;
    const g = o.geometry, p = g.attributes.position, e = o.matrixWorld.elements, iv = o.isInstancedMesh ? o.instanceMatrix.version : 0, n = o.isInstancedMesh ? o.count : 1, pv = p.version ?? p.data?.version ?? 0; let k = o.still, ch = 0;
    if (!k) { k = o.still = { e: new Float64Array(16), iv, n, g, pv, dr: g.drawRange.count, t: jump ? -1e9 : this.f, hits: 0, f: 0, s: [0, 0], w: 0, turn: this.born = (this.born | 0) + 1, dyn: o.isInstancedMesh && o.instanceMatrix.usage === T.DynamicDrawUsage }; for (let i = 0; i < 16; i++) k.e[i] = e[i]; k.w = Math.min(g.index ? g.index.count : p.count, g.drawRange.count) / 3 * n; }
    else { if (!sure || k.f < this.f - 1) for (let i = 0; i < 16; i++) if (k.e[i] !== e[i]) { ch = 1; k.e[i] = e[i]; } if (k.iv !== iv || k.n !== n || k.g !== g || k.pv !== pv || k.dr !== g.drawRange.count) { ch = 1; k.iv = iv; k.n = n; k.g = g; k.pv = pv; k.dr = g.drawRange.count; k.w = Math.min(g.index ? g.index.count : p.count, g.drawRange.count) / 3 * n; } if (ch) k.t = this.f; else if (k.hits && this.f - k.t > 1800) k.hits = 0; }
    k.f = this.f; k.ch = ch; for (const m of this.maps) if (m.gen && k.s[m.i] === m.gen) { if (ch) { m.bad = 1; k.hits++; } else m.seen++; } this.all.push(o);
  }
  rests(k) { return k.f === this.f && !k.ch && this.f - k.t > REST && k.hits < 3; }
  // ---------- drawing a still map ----------
  begin(m, a, b, d, half) {
    m.gen = ++this.g; m.a = a; m.b = b; m.d = d; m.half = half; m.n = m.seen = m.bad = m.at = 0; const s = half * 2 / N, h = half * M / N, c = m.c; if (c.right !== h) { c.left = c.bottom = -h; c.right = c.top = h; c.updateProjectionMatrix(); } this.stand(c, a * s, b * s, d); m.vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    m.list = this.all.filter(o => this.rests(o.still)); m.part = m.list.reduce((x, o) => x + o.still.w, 0) / PARTS; m.bare(this.P.r); this.P.r.clear();
  }
  stand(c, x, y, d) { const p = V().addScaledVector(R, x).addScaledVector(Q, y).addScaledVector(SUN, d); c.position.copy(p).addScaledVector(SUN, 45); c.lookAt(p); c.updateMatrixWorld(); }
  step(m, all) { // draws the next part, or all that is left. True when it is complete
    const L = []; let w = 0; while (m.at < m.list.length && (all || w < m.part)) { const o = m.list[m.at++], k = o.still; if (!this.rests(k)) continue; k.s[m.i] = m.gen; m.n++; w += k.w; L.push(o); }
    if (L.length) { U.uSunVP.value.copy(m.vp); this.put(L, m.c, m.rt); } if (m.at < m.list.length) return false; m.list = null; return true;
  }
  put(L, c, rt) { const r = this.P.r, S = this.S; S.children = L; S.overrideMaterial = this.P.cast; r.setRenderTarget(rt); const kids = this.list.land ? this.list.bare(L) : []; try { r.render(S, c); } finally { S.children = []; for (let i = 0; i < kids.length; i += 2) kids[i].children = kids[i + 1]; } }
  draw(scene, focus) { // for the Painter: true when the shadow map is ready
    if (this.broken || scene !== this.scene) return false; try { return this.paint(scene, focus); } catch (e) { this.broken = 1; this.S.children = []; fault('shadows', e); return false; }
  }
  paint(scene, focus) {
    const P = this.P, r = P.r, half = P.reach || 18, s = half * 2 / N, a = round(focus.dot(R) / s), b = round(focus.dot(Q) / s), d = focus.dot(SUN), f = ++this.f, T0 = this.told; if (f < this.off) { T0.plain++; return false; }
    if (this.next && !this.next.list && !this.next.bad) { this.cur = this.next; this.next = null; } // the one drawn in parts is complete
    const jump = !this.cur?.holds(a, b, d, half) && !this.next?.holds(a, b, d, half); this.va += ((abs(a - this.la) < 200 ? a - this.la : 0) - this.va) * .15 || 0; this.vb += ((abs(b - this.lb) < 200 ? b - this.lb : 0) - this.vb) * .15 || 0; this.la = a; this.lb = b;
    this.all.length = this.live.length = 0; for (const m of this.maps) m.seen = 0; if (this.list.land) this.list.all((o, sure) => this.one(o, jump, sure), 1); else this.scan(scene, jump); for (const m of this.maps) if (m.gen && m.seen !== m.n) m.bad = 1;
    if (this.next && (this.next.bad || !this.next.holds(a, b, d, half))) { this.next.none(); this.next = null; }
    if (!this.cur || this.cur.bad || !this.cur.holds(a, b, d, half)) { // everything at once: as dear as every picture used to be
      let m = this.next; if (!m) { m = this.cur || this.maps[0]; this.begin(m, a, b, d, half); } this.step(m, 1); this.cur = m; this.next = null; T0.full++; if (LEAN && m.part * PARTS > 2.5e5 && f - (this.heldAt || -99) > 40) { this.heldAt = f; this.heavy = 1; } this.forced.push(f); while (this.forced[0] < f - 120) this.forced.shift(); if (this.forced.length > 14) { this.off = f + 240; this.forced.length = 0; this.forget(); T0.plain++; return false; }
    } else if (this.next) { this.step(this.next); T0.part++; } else {
      const far = Math.max(abs(a - this.cur.a), abs(b - this.cur.b)); let w = 0; if (far <= PAD * .4 && f % 30 === 0) for (const o of this.all) if (o.still.s[this.cur.i] !== this.cur.gen && this.rests(o.still)) w += o.still.w;
      if (far > PAD * .4 || w > 2e4) { const m = this.maps[1 - this.cur.i], q = x => Math.max(-PAD * .55, Math.min(PAD * .55, x * 80)) | 0; this.begin(m, a + q(this.va), b + q(this.vb), d, half); this.next = m; this.step(m); T0.part++; }
    }
    const m = this.cur, c = P.sc, L = this.live; for (const o of this.all) if (o.still.s[m.i] !== m.gen) L.push(o); T0.all = this.all.length; T0.live = L.length;
    if (c.right !== half) { c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); } this.stand(c, a * s, b * s, m.d); U.uSunVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const gl = r.getContext(), x = PAD + m.a - a, y = PAD + b - m.b; r.setRenderTarget(P.sh); if (!this.bared) { this.bared = 1; plain(r, P.sh); } r.clear(false, true, false); /* so that the chip need not fetch the map of the last picture, all of it is written anew */ gl.bindFramebuffer(gl.READ_FRAMEBUFFER, r.properties.get(m.rt).__webglFramebuffer); gl.blitFramebuffer(x, y, x + N, y + N, 0, 0, N, N, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    this.put(L, c, P.sh); return true;
  }
}

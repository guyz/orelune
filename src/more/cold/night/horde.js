// The Unlit on the screen. All creatures of one kind are drawn in one go: the card gets a place, a movement, a colour and how bright the flame in the chest is for each of them.
import * as T from '../../../../vendor/three.module.js';
import { drawn } from '../../../look.js';
import { lite } from '../../../load.js';
import { LEAN } from '../../../shelf.js';
import { bake, FPS } from './puppet.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
// tall: how large it is in the world. pace: the speed at which the steps of its walk fit the ground. chest: where a blow meets it, head: where a word would stand over it
export const SHAPE = { snuff: { n: LEAN ? 20 : 26, tall: 1.62, lean: .52, pace: 3.5, chest: .95, head: 1.5, ember: .30 }, taper: { n: LEAN ? 14 : 18, tall: 1.55, lean: .60, pace: 1.9, chest: 2.2, head: 3.3, ember: .26 }, bellows: { n: 6, tall: 1.55, lean: .52, pace: 1.05, chest: 1.1, head: 2.0, ember: .32 }, curfew: { n: 2, tall: 1.86, lean: .62, pace: 1.25, chest: 3.2, head: 5.4, ember: .5 } };
const baked = new Map();
const PARS = `attribute vec4 skinIndex,skinWeight,iAnim; attribute vec2 iFx; uniform highp sampler2D uBake; varying vec2 vFx;
mat4 bone(float b,int r){ int c=int(b)*3; vec4 x=texelFetch(uBake,ivec2(c,r),0),y=texelFetch(uBake,ivec2(c+1,r),0),z=texelFetch(uBake,ivec2(c+2,r),0); return mat4(x.x,y.x,z.x,0.,x.y,y.y,z.y,0.,x.z,y.z,z.z,0.,x.w,y.w,z.w,1.); }
mat4 bones(int r){ mat4 m=skinWeight.x*bone(skinIndex.x,r); if(skinWeight.y>0.) m+=skinWeight.y*bone(skinIndex.y,r); if(skinWeight.z>0.) m+=skinWeight.z*bone(skinIndex.z,r); if(skinWeight.w>0.) m+=skinWeight.w*bone(skinIndex.w,r); return m; }`;
const SIDE = { value: new T.Vector3(0, -.588, .809) }; // where the eye is, seen from the creatures
// the paint of all figures, with three things of its own: bones from the texture, a flash and a fading for each one, and a thin cold edge, because dark creatures come on a dark evening
function paint(lean, tex) {
  const m = drawn({ fig: 1, lean }), one = (s, a, b) => { if (!s.includes(a)) throw new Error('the paint has changed: ' + a.slice(0, 40)); return s.replace(a, b); };
  let v = m.vertexShader; v = one(v, '#include <skinning_pars_vertex>', PARS); v = one(v, '#include <skinbase_vertex>', 'mat4 sk=bones(int(iAnim.x+.5)); if(iAnim.z>.001) sk=sk*(1.-iAnim.z)+bones(int(iAnim.y+.5))*iAnim.z; vFx=iFx;'); v = one(v, '#include <skinnormal_vertex>', 'objectNormal=mat3(sk)*objectNormal;'); v = one(v, '#include <skinning_vertex>', 'transformed=(sk*vec4(transformed,1.)).xyz;');
  const at = v.indexOf('if(uLean>0.)'), end = v.indexOf('\n', at); v = v.slice(0, at) + v.slice(at, end).replaceAll('uFeet', 'mm[3].xyz') + v.slice(end); m.vertexShader = v;
  let f = m.fragmentShader; f = one(f, 'in vec3 vN,vW,vO;', 'in vec3 vN,vW,vO; in vec2 vFx; uniform float uRim; uniform vec3 uSide;'); f = one(f, 'void main(){', 'void main(){ if(vFx.y<1. && h2(floor(gl_FragCoord.xy*.5))>vFx.y) discard;');
  f = one(f, 'o=mix(o,uFlash.rgb,uFlash.a);', '{ float r=1.-max(0.,dot(n,uSide)); o+=vec3(.30,.46,.72)*uRim*smoothstep(.66,.84,r)*(.35+.65*smoothstep(-.2,.6,n.z)); } o=mix(o,vec3(1.,.72,.50),vFx.x);'); m.fragmentShader = f; m.uniforms.uBake = { value: tex }; m.uniforms.uRim = { value: 1 }; m.uniforms.uSide = SIDE; return m;
}
const _m = new T.Matrix4(), _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
export class Horde {
  constructor(G, kit) {
    this.G = G; this.t = 0; this.K = {}; this.ghosts = []; for (const k in SHAPE) {
      const S = SHAPE[k], M = kit[k], geo = M.geo; let B = baked.get(k); if (!B) baked.set(k, B = bake(k, M.info)); const mat = paint(S.lean, B.tex), g = new T.BufferGeometry(), N = S.n; for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); g.setIndex(geo.index); const at = (n, s) => { const b = new T.InstancedBufferAttribute(new Float32Array(N * s), s); b.setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; }, tint = at('iTint', 4), anim = at('iAnim', 4), fx = at('iFx', 2);
      const m = new T.InstancedMesh(g, mat, N); m.frustumCulled = false; m.renderOrder = 3; m.count = 0; m.visible = false; G.S.add(m); const far = geo.index.far?.[0] || null; // from above the first lighter list looks the same
      // the shadow is that of a creature that stands still. It is only there for the light, nobody sees it by itself
      const sg = new T.BufferGeometry(); for (const a of ['position', 'normal']) sg.setAttribute(a, geo.attributes[a]); sg.setIndex(geo.userData.cast9 ||= lite(geo, (geo.boundingBox.max.z - geo.boundingBox.min.z) / 34)); const c = new T.InstancedMesh(sg, G.W.mats.plain, N); c.frustumCulled = false; c.layers.set(1); c.count = 0; c.visible = false; G.S.add(c); this.K[k] = { S, m, c, g, mat, B, N, tint, anim, fx, n: 0, near: geo.index, far };
    }
  }
  // ---------- what somebody does ----------
  // clip: which movement. dur: how long it takes here, the movement is stretched to that
  play(e, clip, dur) { const v = this.of(e), c = this.K[e.kind].B.clips[clip]; if (!c) return; this.change(v, clip, .10); v.once = 1; v.rate = dur ? c.d / dur : 1; v.t = 0; }
  of(e) { return e.v9 ||= { clip: 'idle', t: Math.random() * 3, rate: 1, w: 1, a0: 0, once: 0, flash: 0, fade: 0, glow: 0, tint: [.94 + .12 * Math.random(), .95 + .1 * Math.random(), .95 + .1 * Math.random()], z: 0, low: 1 }; }
  change(v, clip, over) { if (v.clip === clip && !v.once) return; v.a0 = v.row || 0; v.clip = clip; v.t = 0; v.w = 0; v.over = over; v.once = 0; v.rate = 1; }
  loop(e, clip, rate = 1) { const v = this.of(e); if (v.once) return; if (v.clip !== clip) this.change(v, clip, .16); v.rate = rate; }
  hit(e, k = 1) { const v = this.of(e); v.flash = Math.max(v.flash, .75 * k); }
  // it is over for this one: it falls in on itself, and ash stays
  die(e, done) { const v = this.of(e), D = this.K[e.kind].B.clips.die.d; this.play(e, 'die'); this.ghosts.push({ e, v, t: 0, d: D + .45, done, x: e.x, y: e.y, yaw: e.yaw }); }
  // ---------- each picture ----------
  begin() { for (const k in this.K) this.K[k].n = 0; }
  // one creature at a place of the world. o: { glow, low (how much is left of its height), up (how high it has climbed), fade }
  put(e, x, y, z, yaw, dt, o = {}) {
    const K = this.K[e.kind], v = this.of(e); if (K.n >= K.N) return; const c = K.B.clips[v.clip]; v.t += dt * v.rate; v.w = Math.min(1, v.w + dt / (v.over || .12)); let f; if (c.loop) f = (v.t / c.d % 1) * c.n; else { f = clamp(v.t / c.d) * (c.n - 1); if (v.t >= c.d && v.clip !== 'die') v.once = 0; }
    const i = Math.floor(f), r = c.at + i, u = f - i; v.row = c.at + Math.round(f); v.flash = Math.max(0, v.flash - dt * 5); v.fade = lerp(v.fade, o.fade ?? 1, 1 - Math.exp(-(o.fade === 0 ? 3 : 4) * dt)); v.glow = lerp(v.glow, o.glow ?? 0, 1 - Math.exp(-7 * dt)); v.low = lerp(v.low, o.low ?? 1, 1 - Math.exp(-3 * dt)); v.z = lerp(v.z, o.up || 0, 1 - Math.exp(-9 * dt)); if (v.fade < .02) return;
    const n = K.n++, s = K.S.tall * (o.size || 1); _q.setFromAxisAngle(Z, yaw); _m.compose(_p.set(x, y, z + v.z), _q, _s.set(s, s, s * v.low)); K.m.setMatrixAt(n, _m); if (v.z > .05) _m.compose(_p.set(x, y, z), _q, _s); K.c.setMatrixAt(n, _m); K.tint.setXYZW(n, ...v.tint, v.glow); if (v.w < 1) K.anim.setXYZW(n, v.a0, v.row, v.w, 0); else K.anim.setXYZW(n, r, Math.min(r + 1, K.B.rows - 1), c.loop || i < c.n - 1 ? u : 0, 0); K.fx.setXY(n, v.flash, v.fade > .985 ? 1 : v.fade);
  }
  end() { const G = this.G, close = !!(G.film?.eye || G.magic?.cam?.on), V = SIDE.value; if (close && G.lens) { G.lens.getWorldDirection(V).negate(); } else V.set(0, -.588, .809); for (const k in this.K) { const K = this.K[k], on = K.n > 0; K.m.visible = on; K.c.visible = on && k !== 'x'; K.m.count = K.c.count = K.n; if (!on) continue; for (const b of [K.m.instanceMatrix, K.c.instanceMatrix, K.tint, K.anim, K.fx]) b.needsUpdate = true; const I = close || !K.far ? K.near : K.far; if (K.g.index !== I) K.g.setIndex(I); K.mat.uniforms.uRim.value = close ? .30 : 1; K.mat.uniforms.uLean.value = close ? 0 : K.S.lean; } }
  // the dead ones fall in by themselves
  fall(dt, Z0) { for (const q of [...this.ghosts]) { q.t += dt; const e = q.e; this.put(e, ...Z0(q.x, q.y), q.yaw, dt, { glow: 0, fade: q.t > q.d - .4 ? 0 : 1, low: q.v.low }); if (q.t > q.d) { this.ghosts.splice(this.ghosts.indexOf(q), 1); } else if (q.done && q.t > q.d - .5) { q.done(); q.done = null; } } }
  free() { for (const k in this.K) { const K = this.K[k]; for (const m of [K.m, K.c]) { m.removeFromParent(); m.dispose(); } K.g.dispose(); K.c.geometry.dispose(); K.mat.dispose(); } this.K = {}; this.ghosts = []; }
}
void FPS;

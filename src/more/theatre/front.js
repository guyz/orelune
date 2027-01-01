// The front of the Silk Theatre in the Mask Market of Umbrel. front(G) builds it once the city stands. It may be called at any time, the second call for the same city does nothing.
// The three round windows over the door are dark while the moth sleeps in there, and shine when the chapter is over.
import * as T from '../../../vendor/three.module.js';
import { pack } from '../../load.js';
import { SOFT } from '../../fx.js';
import { U } from '../../look.js';
import { where } from './hall.js';
const AT = [2709, 13.35], LENS = [['choir', -1.95, .60], ['furnace', 0, .76], ['light', 1.95, .60]], rr = (a, b) => a + (b - a) * Math.random();
// The model has its doors shut. Their two leaves are cut out of it and turned outward, each on its own hinge
const HINGE = [1.30, -.42];
function leaves(front, mat) {
  const g = front.geometry, p = g.attributes.position, I = g.index.array, L = [[], [], []]; for (let i = 0; i < I.length; i += 3) { let x = 0, lo = 9, hi = -9, z = 0, m = 0; for (let k = 0; k < 3; k++) { const v = I[i + k], X = p.getX(v), Y = p.getY(v); m += X; x = Math.max(x, Math.abs(X)); lo = Math.min(lo, Y); hi = Math.max(hi, Y); z = Math.max(z, p.getZ(v)); } L[x < 1.5 && z < 3.6 && lo > -.75 && hi < -.25 ? m < 0 ? 1 : 2 : 0].push(I[i], I[i + 1], I[i + 2]); }
  const part = l => { const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new T.BufferAttribute(new I.constructor(l), 1)); q.computeBoundingSphere(); return q; }; front.geometry = part(L[0]);
  return [-1, 1].map((s, i) => { const o = new T.Group(), m = new T.Mesh(part(L[i + 1]), mat); m.layers.enable(1); m.position.set(-s * HINGE[0], -HINGE[1], 0); o.add(m); o.rotation.z = s * 1.62; return o; });
}
// what shows in the open door: moonlight in the house, curtains on both sides, and the heads of the rows that nobody has left
function inside() {
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uSeen: U.uSeen, uTime: U.uTime, tZ: U.tZ }, vertexShader: 'out vec2 p; out float dz; flat out vec3 pr; void main(){ p=uv; vec4 v=modelViewMatrix*vec4(position,1.); dz=-v.z; pr=vec3(projectionMatrix[2][2],projectionMatrix[3][2],projectionMatrix[2][3]); gl_Position=projectionMatrix*v; }',
    fragmentShader: `precision highp float; uniform highp sampler2D tZ; uniform float uSeen,uTime; in vec2 p; in float dz; flat in vec3 pr; out vec4 o; void main(){ float d=texelFetch(tZ,ivec2(gl_FragCoord.xy),0).r*2.-1.,far=pr.z>-.5?-(d-pr.y)/pr.x:pr.y/(d+pr.x); if(far<dz-.12) discard; float x=p.x*2.-1.,y=p.y; vec3 c=mix(vec3(.96,.95,.90),vec3(.50,.58,.92),smoothstep(.05,.95,y+.25*abs(x))); c*=.86+.10*sin(uTime*.7)+.10*smoothstep(.5,.0,abs(x-.1));
      for(int i=0;i<2;i++){ float f=float(i),n=5.+f,u=(x*.5+.5)*n+f*.5,k=floor(u),q=fract(u)-.5,h=.30-.14*f+.03*sin(k*7.3+f); float e=min(length(vec2(q,(y-h)*n*1.32))-.30,max(abs(q)-.42,y-h+.07)); c=mix(c,vec3(.16,.13,.27)*(1.+.5*f),smoothstep(.03,-.03,e)); }
      float w=.70-.30*(1.-y)*(1.-y)+.20*smoothstep(.35,.0,y)+.03*sin(y*9.),r=smoothstep(w-.02,w+.02,abs(x)); c=mix(c,vec3(.50,.12,.17)*(.62+.42*sin(abs(x)*34.)*sin(abs(x)*34.)),r); c=mix(c,vec3(.46,.11,.16),smoothstep(.86,.88,y+.03*cos(x*16.))); o=vec4(c*uSeen,uSeen); }` }); const q = new T.Mesh(new T.PlaneGeometry(2.56, 3.2), m); q.rotation.x = Math.PI / 2; q.frustumCulled = false; q.renderOrder = 2; return q;
}
// the stall and the barrels right in front of the steps make room
function room(W, x, y) {
  const at = (X, Y) => Math.abs(X - x) < 2.9 && Y > y - 7.2 && Y < y - 2.4, M = new T.Matrix4(); W.umbrel.traverse(m => { if (!m.isInstancedMesh || !/^(stallmask|cratesC|barrelC)/.test(m.name)) return; let n = 0; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); const e = M.elements; if (at(e[12], e[13]) && Math.abs(e[14] - 6) < 1) { M.makeScale(0, 0, 0).setPosition(e[12], e[13], -50); m.setMatrixAt(i, M); n++; } } if (n) m.instanceMatrix.needsUpdate = true; });
  for (const L of W.col.values()) for (const o of L) if (at(o.x, o.y) && Math.abs((o.z0 ?? 6) - 6) < 1) o.on = 0;
}
export const DOOR = { x: AT[0], y: AT[1] - 2.0, z: 6 };
export async function front(G, P = G.W.places?.umbrel) {
  if (!P || P.silk9) return; P.silk9 = 1; const W = G.W, K = await pack(where('theatre_front')), z = W.z(...AT, 7), [x, y] = AT, add = (n, X, Y, Z, s = 1) => { const m = new T.Mesh(K['tf_' + n].geo, W.mats.plain); m.position.set(X, Y, Z); m.scale.setScalar(s); P.group.add(m); return m; };
  const face = add('front', x, y, z), [l, r] = leaves(face, W.mats.plain); l.position.set(x - HINGE[0], y + HINGE[1], z); r.position.set(x + HINGE[0], y + HINGE[1], z); P.group.add(l, r); const see = inside(); see.position.set(x, y - .27, z + 1.62); G.fx.over.add(see); const pool = G.fx.decal('glow', x, y - 2.3, 2.3, { c: [.80, .86, 1, .42], fade: .01, z: z + .05 }); room(W, x, y); add('stone', x, y, z); add('dome', x, y + 6.6, z + 7.4); const eyes = LENS.map(([k, dx, s]) => { const m = add('lens', x + dx, y + .02, z + 7.58, s); m.visible = false; return [k, m]; });
  const ox = P.ox || 0; P.wall(x - ox, y + .5, 11.3, 1.3, z, z + 7); for (const s of [-1, 1]) W.block(x + s * 1.75, y - 1.5, .28); const over = P.lamp(x - ox, y - 1.6, z + 5.4, 6.5, [.70, .78, 1], .34, 'silkdoor');
  const me = { t: 0, tick: (g, dt) => { if (G.W.places?.umbrel !== P) { const i = G.extras.indexOf(me); if (i >= 0) G.extras.splice(i, 1); G.fx.over.remove(see); G.fx.drop(pool); return; } see.visible = pool.m.visible = W.zone === 'umbrel' && !G.film; if (W.zone !== 'umbrel') return; if ((me.t -= dt) < 0) { me.t = 1; const on = !!G.save.more?.theatre?.done; for (const [, m] of eyes) m.visible = on; over.i = on ? 1.15 : .9; }
    const h = G.a.pos; if (Math.abs(h.x - x) > 20 || Math.abs(h.y - y) > 20) return; for (const [k, m] of eyes) if (m.visible) G.fx.halo(m.position.x, y - .3, m.position.z, 1.7, [.76, .84, 1], .30 + .05 * Math.sin(G.time * 1.3 + m.position.x), .2 + .1 * k.length); if (Math.random() < dt * 5) G.fx.one(x + rr(-5, 5), y - rr(.6, 3), z + rr(3, 7), { shape: SOFT, c: [.90, .92, 1], a: .6, add: 0, s: rr(.03, .06), s1: .01, life: 5, vz: -rr(.35, .7), vx: rr(-.2, .2) }); /* dust falls out of the silk */ } }; G.extras.push(me);
}

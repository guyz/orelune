// The Drowned Hall: a round cistern inside the mountain. Shallow water, a ring walk of stone, six broken pillars, four braziers, and a hole in the roof where cold light falls in.
// It is a zone of its own like the places of the first game. All of it is made when the raid goes in and given back when it comes out.
import * as T from '../../../vendor/three.module.js';
import { Place } from '../../places.js';
import { disc, rect } from '../../terrain.js';
import { MOOD, PLACE } from '../../game.js';
import { pack } from '../../load.js';
import { raise, done } from '../slow.js';
import { LEAN } from '../../shelf.js';
import { U } from '../../look.js';
import { PUFF, SOFT, EMBER, STREAK } from '../../fx.js';
import { HALL } from './fight.js';
const PI = Math.PI, D = PI / 180, rr = (a, b) => a + (b - a) * Math.random(), lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const OX = 4600, ZONE = 'den', where = n => 'more/' + n;
MOOD.den = { lit: [.40, .54, .61], shd: [.24, .35, .52], dim: .36, tone: [.96, 1.01, 1.02], vig: .92, lamp: 1.25 };
MOOD.dennight = { lit: [.13, .17, .25], shd: [.09, .12, .21], dim: .10, tone: [.94, .97, 1.08], vig: 1.28, lamp: 1.15 };
MOOD.denangry = { lit: [.62, .62, .58], shd: [.38, .38, .52], dim: .38, tone: [1.03, .99, .95], vig: 1.02, lamp: 1.3 };
MOOD.denwon = { lit: [.90, .76, .70], shd: [.40, .40, .54], dim: .50, tone: [1.05, .99, .96], vig: .82, lamp: 1.25 };
PLACE.den = 'The Drowned Hall';
const K0 = (kit, n) => kit[n]?.geo;
const nm = n => n.replace('rock', 'crag'); // the world thins out what is called a rock on phones
function* build(W) {
  const P = new Place(W, ZONE, OX, [-24, -24, 24, 26], { theme: 'choir', warp: 0, smooth: 0, tier: .55, low: -6, cool: 1, seed: 11, wet: HALL.wet, wetMax: HALL.wet, snap: [[0, 0, 13.4], [0, 0, 16.3]], out: { reach: 3.2 }, ink: {} }), f = P.f, put = (n, x, y, o) => P.put('dh_' + n, x, y, { z: 0, ...o });
  f.lay(disc(0, 0, 16.3), { z: HALL.walk, t: 'floor', f: 'temple' }).lay(disc(0, 0, 13.35), { z: 0, t: 'snowfloor', f: 'temple' }); f.lay(rect(-2.2, -17.6, 2.2, -14.6), { z: HALL.walk, t: 'floor', f: 'temple' }); yield* f.finishing();
  for (let k = 0; k < 18; k++) { const t = k * 20, q = -t * D, side = Math.min(t, 360 - t); put('ring' + (1 + k % 3), 0, 0, { r: q }); if (k) put(side < 70 ? k % 2 ? 'wall1' : 'wall2' : side < 85 ? 'wall3' : side < 105 ? 'mid' : 'low' + (1 + k % 2), 0, 0, { r: q }); put(side < 85 ? 'crag' + (1 + k % 2) : 'craglow', 0, 0, { r: q, z: side < 70 ? 8.7 : side < 85 ? 5 : side < 105 ? 3 : .9 }); if (side < 75) put('pier', 0, 0, { r: q + 10 * D }); }
  put('north', 0, 0); put('chains', 0, 0); put('gate', 0, 0);
  for (const p of HALL.pillars) put('pillar' + p.n, p.x, p.y, { r: p.t, c: p.r, h: 5 }); for (const b of HALL.lamps) { put('brazier', b.x, b.y, { r: b.x, c: b.r - .1, h: 2 }); }
  const [bell, dr1, dr2, l1, l2] = HALL.loose; put('bell', bell.x, bell.y, { r: .6, c: bell.r, h: 2.6 }); put('drums', (dr1.x + dr2.x) / 2, (dr1.y + dr2.y) / 2, { r: .4 }); P.W.block(OX + dr1.x, dr1.y, dr1.r); P.W.block(OX + dr2.x, dr2.y, dr2.r); put('rubble1', l1.x, l1.y, { c: l1.r, h: 1 }); put('rubble2', l2.x, l2.y, { c: l2.r, h: 1 }); put('lost1', 3, -14.6, { z: HALL.walk }); put('lost2', -9.4, 11.3, { z: HALL.walk });
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; if (Math.abs(Math.sin(a)) < .13 && Math.cos(a) < 0) continue; W.block(OX + Math.sin(a) * 17.3, Math.cos(a) * 17.3, 1.42); } P.wall(0, -17.4, 5, .8, 0, 6); // the wall as something solid
  P.fires = HALL.lamps.map((b, i) => P.lamp(b.x, b.y, 2.5, 6.4, [1, .60, .44], 0, 'fire' + i)); P.moon = P.lamp(0, 3.0, 6.0, 12.5, [.52, .82, .92], .58, 'roof'); P.low = P.lamp(0, -13.4, 3.4, 5, [.55, .72, .82], .32, 'door');
  P.start = { x: OX, y: -14.4, yaw: PI }; P.arena = { x: OX, y: 0, r: 15.6, z: 0 }; P.name = () => PLACE.den; P.mood = () => 'den'; yield* done(P); return P;
}
// a pale shaft from the hole in the roof: an open cone, brightest along its edges, with slow stripes and dust in it
function shaft() {
  const n = 40, P = [], A = [], I = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, w = 1 + .10 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 7), r = (j ? 2.7 : 4.8) * w; P.push(Math.cos(a) * r - (j ? 1.2 : 0), Math.sin(a) * r + (j ? 1.6 : 0), j ? 15 : .4); A.push(i / n, j); } for (let i = 0; i < n; i++) I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(A, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uSeen: U.uSeen, uTime: U.uTime, tZ: U.tZ, uK: { value: 1 } }, vertexShader: `in vec2 q; out vec2 p; out float e,dz; flat out vec3 pr; void main(){ p=q; vec4 v=modelViewMatrix*vec4(position,1.); dz=-v.z; vec3 n=normalize(normalMatrix*normal); e=abs(n.z); pr=vec3(projectionMatrix[2][2],projectionMatrix[3][2],projectionMatrix[2][3]); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `precision highp float; uniform highp sampler2D tZ; uniform float uSeen,uTime,uK; in vec2 p; in float e,dz; flat in vec3 pr; out vec4 o; float h(float n){ return fract(sin(n*91.7)*4375.5); } float v(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
    void main(){ float d=texelFetch(tZ,ivec2(gl_FragCoord.xy),0).r*2.-1.,far=pr.z>-.5?-(d-pr.y)/pr.x:pr.y/(d+pr.x); float near=smoothstep(0.,1.2,far-dz); float s=v(p.x*17.+uTime*.05)*.6+v(p.x*41.-uTime*.09)*.4; s=.35+.65*smoothstep(.35,.62,s); float a=s*smoothstep(0.,.22,p.y)*smoothstep(1.,.55,p.y)*(.25+.75*e)*.115*uK*near*uSeen; o=vec4(vec3(.62,.90,.98)*a,a*.35); }` });
  const M = new T.Mesh(g, m); M.position.set(OX, 3.4, 0); M.renderOrder = 4; M.frustumCulled = false; return M;
}
export class Hall {
  constructor(G) { this.G = G; this.k = [0, 0, 0, 0]; this.lit = [0, 0, 0, 0]; this.dark = 0; this.drip = 0; }
  async raise() {
    const G = this.G, W = G.W, K = await pack(where('den_hall')); this.names = []; for (const n in K) { const q = nm(n); W.kit[q] = K[n]; this.names.push(q); }
    this.P = await raise(W, ZONE, build); G.S.add(W[ZONE]); this.coal(); this.sh = shaft(); this.sh.visible = false; G.fx.over.add(this.sh); return this.P;
  }
  // the coals are pieces of their own: they glow only while the brazier burns
  coal() {
    const G = this.G, g = K0(G.W.kit, 'dh_coals'); this.coals = []; if (!g) return; let cold = null; try { const m = g.attributes.meta.array, c = g.attributes.col.array; if (m?.length) { cold = g.clone(); const M = cold.attributes.meta.array, C = cold.attributes.col.array; for (let i = 0; i < M.length; i += 4) if (m[i] === 18) { M[i] = 24; const k = .5 + .5 * (c[i + 1] / 255); C[i] = 46 * k; C[i + 1] = 46 * k; C[i + 2] = 54 * k; } } } catch { /* then a cold brazier is empty */ } this.cold = cold;
    HALL.lamps.forEach((b, i) => { const L = [g, cold].map(q => { if (!q) return null; const m = new T.Mesh(q, G.W.mats.plain); m.position.set(OX + b.x, b.y, 0); m.rotation.z = b.y; G.S.add(m); return m; }); this.coals.push(L); });
  }
  // the light and the weather of the hall. fires: which braziers burn, night: how dark it is
  enter() { this.sh.visible = true; this.pool = this.G.fx.decal('glow', OX + .2, 3.2, 5.2, { c: [.50, .84, .92, .30], fade: .01, z: 0 }); this.G.snd.bed?.({ drips: .8, cave: .35 }); }
  tick(dt, night = 0) {
    const G = this.G, P = this.P, fx = G.fx, t = G.time; if (!P) return; this.dark = night; for (let i = 0; i < 4; i++) { const k = this.k[i] = damp(this.k[i], this.lit[i], this.lit[i] ? 3 : 5, dt), b = HALL.lamps[i], x = OX + b.x, y = b.y, l = P.fires[i]; l.i = k * (1.02 + .06 * Math.sin(t * 9 + i * 2) + .05 * Math.sin(t * 14.3 + i)); l.r = 5.6 + 1.2 * k; const c = this.coals[i]; if (c) { c[0].visible = k > .25; if (c[1]) c[1].visible = k <= .25; } if (k > .04) { fx.fire(x, y, 1.90, 1.35 * k + .12, dt, { sparks: k > .5 ? 1 : 0, seed: .13 + .22 * i, glow: .8 }); fx.halo(x, y, 2.2, 3.4 * k, [1, .56, .22], .34 * k, .13 + .22 * i); } else if (Math.random() < dt * 1.4) fx.one(x + rr(-.4, .4), y + rr(-.3, .3), 1.9, { shape: PUFF, c: [.42, .46, .50], a: .22, add: 0, s: .2, s1: .55, life: 1.8, vz: .7 }); }
    P.moon.i = .58 * (1 - .93 * night); P.low.i = .32 * (1 - .8 * night); this.sh.material.uniforms.uK.value = 1 - .96 * night; if (this.pool) this.pool.a = .30 * (1 - night);
    if ((this.drip -= dt) < 0) { this.drip = rr(.25, .8); const a = rr(0, 6.28), r = rr(1, 12.4), x = OX + Math.sin(a) * r, y = Math.cos(a) * r; fx.decal('denring', x, y, .1, { life: 1.5, grow: [.1, .75], c: [.75, .94, .92, .30], z: HALL.wet }); } if (Math.random() < dt * 5 * (1 - night)) fx.one(OX + rr(-3.4, 3), 3.2 + rr(-2.8, 3.4), rr(1, 7), { shape: SOFT, c: [.70, .92, .96], s: .035, s1: 0, life: 3, vz: -.18, vx: rr(-.1, .1), a: .8 });
  }
  leave() { if (this.sh) this.sh.visible = false; if (this.pool) { this.G.fx.drop(this.pool); this.pool = null; } }
  // everything goes back: pictures, shapes, walls, names
  free() {
    const G = this.G, W = G.W, g = W[ZONE]; if (!g) return; G.S.remove(g); for (const c of this.coals || []) for (const m of c) if (m) G.S.remove(m); this.coals = null; this.cold?.dispose(); const done = new Set(), end = o => { if (o && !done.has(o)) { done.add(o); o.dispose?.(); } }; g.traverse(m => { if (!m.isMesh) return; end(m.geometry); if (m.isInstancedMesh) end(m); if (m.material && !Object.values(W.mats).includes(m.material)) end(m.material); }); if (this.sh) { G.fx.over.remove(this.sh); this.sh.geometry.dispose(); this.sh.material.dispose(); this.sh = null; }
    for (const [k, L] of W.col) { const x = (Math.floor(k / 4096) - 1000) * 4; if (x >= 4400 && x < 4800) W.col.delete(k); void L; } for (const n of this.names) { const q = W.kit[n]; q?.geo?.dispose?.(); delete W.kit[n]; } delete W[ZONE]; delete W.items[ZONE]; delete W.lamps[ZONE]; delete W.places[ZONE]; this.P = null; W.lit = W.lit?.filter(a => a) || [];
  }
}
void LEAN; void EMBER; void STREAK;

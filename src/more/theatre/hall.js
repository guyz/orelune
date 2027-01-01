// The Silk Theatre: a round floor, a stage in the north, boxes and rows of seats round it, three stage lamps with a chandelier over each, and moonlight that falls through the broken dome.
// It is a zone of its own like the den. All of it is made when the raid goes in and given back when it comes out.
import * as T from '../../../vendor/three.module.js';
import { Place } from '../../places.js';
import { disc, rect } from '../../terrain.js';
import { MOOD, PLACE } from '../../game.js';
import { pack } from '../../load.js';
import { raise, done } from '../slow.js';
import { LEAN } from '../../shelf.js';
import { U, drawn } from '../../look.js';
import { PUFF, SOFT, EMBER } from '../../fx.js';
import { HALL } from './fight.js';
const PI = Math.PI, D = PI / 180, rr = (a, b) => a + (b - a) * Math.random(), lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const OX = 5200, ZONE = 'theatre', UP = .035, HANG = 8.6, where = n => 'more/' + n; // UP: the boards lie a little above the bare ground. HANG: how high the chandeliers hang
MOOD.theatre = { lit: [.56, .54, .70], shd: [.27, .26, .46], dim: .40, tone: [1.0, .985, 1.03], vig: .95, lamp: 1.25 };
MOOD.theatrenight = { lit: [.12, .13, .23], shd: [.08, .09, .19], dim: .10, tone: [.95, .96, 1.09], vig: 1.30, lamp: 1.15 };
MOOD.theatreangry = { lit: [.66, .60, .78], shd: [.36, .30, .54], dim: .42, tone: [1.03, .97, 1.03], vig: 1.05, lamp: 1.3 };
MOOD.theatrewon = { lit: [.92, .92, 1.06], shd: [.40, .42, .62], dim: .56, tone: [1.0, 1.0, 1.03], vig: .80, lamp: 1.2 };
PLACE.theatre = 'The Silk Theatre';
const SEATS = [[52, 0, 1], [64, 1, 2], [97, 0, 2], [112, 1, 1], [233, 1, 1], [251, 0, 2], [285, 1, 2], [306, 0, 1], [148, 0, 2], [205, 1, 1], [269, 0, 1], [276, 1, 1], [292, 0, 2], [263, 1, 2]]; // where somebody sits under the silk: degrees, row, which of the two shapes
function* build(W) {
  const P = new Place(W, ZONE, OX, [-24, -24, 24, 26], { theme: 'choir', warp: 0, smooth: 0, tier: .55, low: -6, cool: 1, seed: 21, snap: [[0, 0, 13.4]], out: { reach: 3.2 }, ink: {} }), f = P.f, put = (n, x, y, o) => P.put('th_' + n, x, y, { z: UP, ...o });
  f.lay(disc(0, 0, 13.4), { z: 0, t: 'floor', f: 'temple' }).lay(rect(-1.6, -17.6, 1.6, -12), { z: 0, t: 'floor', f: 'temple' }).lay(rect(-9.8, HALL.edge - .1, 9.8, 17.8), { z: HALL.high, t: 'floor', f: 'temple' }); yield* f.finishing();
  for (let k = 0; k < 18; k++) {
    const t = k * 20, r = -t * D, side = Math.min(t, 360 - t); put('floor' + (1 + k % 3), 0, 0, { r }); if (side < 30) continue; put(k === 9 ? 'seatsgap' : 'seats' + (1 + k % 2), 0, 0, { r }); put(k === 9 ? 'gate' : side > 130 ? 'low' : side > 90 ? side < 110 ? 'mid1' : 'mid2' : 'wall' + (1 + k % 2), 0, 0, { r }); put(side < 90 ? 'out' : 'outlow', 0, 0, { r, z: side < 90 ? 8.7 : 0 });
    if (side < 125) put(side < 85 ? 'pier' : side < 105 ? 'pierlow' : 'pierstub', 0, 0, { r: r - 10 * D * (k < 9 ? 1 : -1) }); if (side < 90) { put(k % 2 ? 'hang1' : 'hang2', 0, 0, { r }); put(k % 2 ? 'swag1' : 'swag2', 0, 0, { r }); } if ([3, 6, 13, 15].includes(k)) put(k % 2 ? 'web1' : 'web2', 0, 0, { r });
  }
  for (const n of ['rose', 'carpet', 'stage', 'arch', 'drapes', 'scene', 'flats', 'nest']) put(n, 0, 0); 
  HALL.lamps.forEach(q => put('lamp', q.x, q.y, { r: q.x, c: q.r - .1, h: 2 })); HALL.ropes.forEach(q => put('winch', q.x, q.y, { r: Math.atan2(q.x, -q.y) + PI, c: q.r, h: 2 })); const [piano, heap, moon] = HALL.loose; put('piano', piano.x, piano.y, { r: .5, c: piano.r, h: 2 }); put('heap', heap.x, heap.y, { c: heap.r, h: 1.4 }); put('moonprop', moon.x, moon.y, { r: .2, c: moon.r, h: 1.2 });
  for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2, x = Math.sin(a) * 13.98, y = Math.cos(a) * 13.98; if (y > 7 || Math.abs(x) < 1.7 && y < 0) continue; W.block(OX + x, y, 1.05); } P.wall(0, -14.2, 4, .8, 0, 6); for (const s of [-1, 1]) { P.wall(s * 9.7, HALL.edge + 4.4, 4.2, 8.4, 0, 9); P.wall(s * 12, 8.9, 4, 1.2, 0, 9); } P.wall(0, 16.6, 20, 2, 0, 9); // the walls as something solid
  P.fires = HALL.lamps.map((q, i) => P.lamp(q.x, q.y - .3, 2.3, 7.2, [1, .80, .52], 0, 'stage' + i)); P.moon = P.lamp(0, 3.4, 7.0, 14.5, [.70, .76, 1], .62, 'roof'); P.back = P.lamp(0, 12.4, 4.2, 7.5, [.66, .66, .96], .42, 'back'); P.low = P.lamp(0, -13.0, 3.0, 5, [1, .70, .40], .38, 'door');
  P.start = { x: OX, y: -11.4, yaw: PI }; P.arena = { x: OX, y: 0, r: 13, z: 0 }; P.name = () => PLACE.theatre; P.mood = () => 'theatre'; yield* done(P); return P;
}
// light that stands in the air as an open cone, brightest along its edges, with slow stripes in it
function shaft({ x, y, z, r0, r1, h, dx = 0, dy = 0, c, k, n = 40 }) {
  const P = [], A = [], I = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, w = 1 + .08 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 7), r = (j ? r1 : r0) * w; P.push(Math.cos(a) * r + (j ? dx : 0), Math.sin(a) * r + (j ? dy : 0), j ? h : 0); A.push(i / n, j); } for (let i = 0; i < n; i++) I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(A, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uSeen: U.uSeen, uTime: U.uTime, tZ: U.tZ, uK: { value: 1 }, uC: { value: new T.Vector3(...c) } }, vertexShader: `in vec2 q; out vec2 p; out float e,dz; flat out vec3 pr; void main(){ p=q; vec4 v=modelViewMatrix*vec4(position,1.); dz=-v.z; vec3 n=normalize(normalMatrix*normal); e=abs(n.z); pr=vec3(projectionMatrix[2][2],projectionMatrix[3][2],projectionMatrix[2][3]); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `precision highp float; uniform highp sampler2D tZ; uniform float uSeen,uTime,uK; uniform vec3 uC; in vec2 p; in float e,dz; flat in vec3 pr; out vec4 o; float h(float n){ return fract(sin(n*91.7)*4375.5); } float v(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
    void main(){ float d=texelFetch(tZ,ivec2(gl_FragCoord.xy),0).r*2.-1.,far=pr.z>-.5?-(d-pr.y)/pr.x:pr.y/(d+pr.x); float near=smoothstep(0.,1.2,far-dz); float s=v(p.x*17.+uTime*.05)*.6+v(p.x*41.-uTime*.09)*.4; s=.35+.65*smoothstep(.35,.62,s); float a=s*smoothstep(0.,.10,p.y)*smoothstep(1.,.45,p.y)*(.25+.75*e)*${k.toFixed(3)}*uK*near*uSeen; o=vec4(uC*a,a*.35); }` });
  const M = new T.Mesh(g, m); M.position.set(OX + x, y, z); M.renderOrder = 4; M.frustumCulled = false; M.visible = false; return M;
}
// the paint of the game on cloth that hangs: the farther below its upper edge, the more it moves
export function hanging(top) { const m = drawn({}); m.vertexShader = m.vertexShader.replace('void main(){', `uniform float uTop,uSwing; vec3 hang(vec3 p,vec3 o){ float d=max(0.,uTop-p.z); float a=uTime*1.35+o.x*.7+o.y*.4; p.y+=d*(.050*sin(a+p.x*1.1-p.z*.8)+.022*sin(a*2.3+p.x*2.9)+uSwing); p.x+=d*.022*sin(a*.8+p.z); return p; } void main(){`).replace('mm*vec4(transformed,1.)', 'mm*vec4(hang(transformed,mm[3].xyz),1.)'); m.uniforms.uTop = { value: top }; m.uniforms.uSwing = { value: 0 }; return m; }
export class Hall {
  constructor(G) { this.G = G; this.k = [0, 0, 0]; this.lit = [0, 0, 0]; this.dark = 0; this.silver = 0; this.silk = 0; this.silkTo = 0; }
  async raise() {
    const G = this.G, W = G.W, K = await pack(where('theatre_hall')); this.kit = K; this.names = []; for (const n in K) { W.kit[n] = K[n]; this.names.push(n); }
    this.P = await raise(W, ZONE, build); G.S.add(W[ZONE]); const plain = W.mats.plain, add = (n, m = plain) => { const q = new T.Mesh(K['th_' + n].geo, m); G.S.add(q); (this.own ||= []).push(q); return q; };
    this.lens = HALL.lamps.map(q => [0, 1].map(k => { const m = add('lens' + k); m.position.set(OX + q.x, q.y, UP); m.rotation.z = q.x; return m; }));
    this.husks = SEATS.map(([t, row, n]) => { const a = t * D, r = 14.15 + row * 1.18, m = add('husk' + n), h = { m, x: OX + Math.sin(a) * r, y: Math.cos(a) * r, z: .24 + .36 * row }; m.position.set(h.x, h.y, h.z); m.rotation.z = -a; return h; });
    this.mats = []; const mat = () => { const m = drawn({}); this.mats.push(m); return m; }; // the chandeliers grow thin when somebody stands behind them
    this.irons = HALL.lamps.map((q, i) => { const R = HALL.ropes[i], m = add('chandelier', mat()), c = add('cord', m.material), w = add('cord'); m.position.set(OX + q.x, q.y, HANG); w.position.set(OX + R.x - Math.sign(R.x) * .16, R.y + .04, 1.0); w.scale.set(1.2, 1.2, 15); return { m, c, w, z: HANG, vz: 0, sw: 0, sv: 0, r: i }; });
    this.cloth = hanging(3.7); this.mats.push(this.cloth); this.sheets = HALL.silks.map(q => { const m = add('sheet', this.cloth); m.position.set(OX + q.x, q.y, 20); m.rotation.z = q.a; m.visible = false; return { m, k: 0, to: 0, w: rr(0, .5) }; });
    this.sh = shaft({ x: .2, y: 2.6, z: .5, r0: 5.6, r1: 3.2, h: 15, dx: -1.2, dy: 1.6, c: [.74, .80, 1], k: .125 }); this.beams = HALL.lamps.map(q => shaft({ x: q.x, y: q.y, z: 1.7, r0: .42, r1: 1.7, h: 7.5, c: [1, .84, .56], k: .22, n: 24 })); for (const m of [this.sh, ...this.beams]) G.fx.over.add(m); return this.P;
  }
  enter() { this.sh.visible = true; this.pool = this.G.fx.decal('glow', OX + .2, 2.8, 6.2, { c: [.70, .78, 1, .30], fade: .01, z: UP + .02 }); this.G.snd.bed?.({ cave: .22 }); }
  // night: how dark it is. behind: somebody stands behind this chandelier
  tick(dt, night = 0, F = null) {
    const G = this.G, P = this.P, fx = G.fx, t = G.time; if (!P) return; this.dark = night; const S = this.silver; this.moth9 = F?.moth;
    for (let i = 0; i < 3; i++) {
      const drunk = F && F.moth.mode === 'sit' && F.moth.lamp === i, oil = F ? .45 + .55 * F.lamps[i].oil : 1, k = this.k[i] = damp(this.k[i], this.lit[i] * oil, this.lit[i] ? 4 : 7, dt), q = HALL.lamps[i], x = OX + q.x, l = P.fires[i], fl = 1 + .04 * Math.sin(t * 8 + i * 2) + .03 * Math.sin(t * 13.1 + i) - (drunk ? .16 + .12 * Math.sin(t * 6.3) : 0); l.i = k * 1.12 * fl; l.r = 5.4 + 2.2 * k; this.lens[i][1].visible = k > .12; this.lens[i][0].visible = k <= .12; const b = this.beams[i]; b.visible = k > .05; b.material.uniforms.uK.value = k * fl * (drunk ? .5 : 1);
      if (k > .05) { fx.halo(x, q.y, 1.65, 3.0 * k, [1, .80, .46], .42 * k * fl, .13 + .22 * i); fx.halo(x, q.y, 1.62, 1.0, [1, .97, .86], .55 * k * fl, .4 + .15 * i); if (Math.random() < dt * 5 * k) fx.one(x + rr(-.4, .4), q.y + rr(-.2, .2), 1.9, { shape: EMBER, c: [1, .84, .5], s: .05, s1: 0, life: 1.4, vz: rr(.5, 1.3), vx: rr(-.2, .2) }); }
    }
    for (let i = 0; i < 3; i++) this.iron(this.irons[i], F?.irons[i], dt); this.silks(dt); P.moon.i = lerp(.62, 1.15, S) * (1 - .95 * night); P.back.i = lerp(.42, .75, S) * (1 - .90 * night); P.low.i = .38 * (1 - .75 * night); this.sh.material.uniforms.uK.value = (1 + 1.3 * S) * (1 - .97 * night); if (this.pool) this.pool.a = (.30 + .25 * S) * (1 - night);
    if (Math.random() < dt * (LEAN ? 5 : 11) * (1 - night * .7)) fx.one(OX + rr(-9, 9), rr(-9, 12), rr(3, 9), { shape: SOFT, c: [.88, .90, 1], s: rr(.03, .06), s1: .01, life: 5, vz: -rr(.35, .7), vx: rr(-.15, .15), a: .65 }); // dust that falls without an end
  }
  // a chandelier: it hangs and sways, it falls when the rope is let go, it lies, and it is pulled up again
  iron(q, c, dt) {
    const L = HALL.lamps[q.r], G = this.G; let to = HANG; if (c) { if (c.st === 'fall') { q.vz -= 34 * dt; q.z += q.vz * dt; if (q.z < q.low) { q.z = q.low; q.vz = 0; } } else if (c.st === 'down') { q.z = q.low ?? .1; q.vz = 0; } else { to = c.st === 'climb' ? lerp(.1, HANG, c.up) : HANG; q.z = damp(q.z, to, 5, dt); q.vz = 0; } } q.sv += (-q.sw * 9 - q.sv * .9) * dt; q.sw += q.sv * dt; const m = q.m, low = q.z < 2.5; m.position.set(OX + L.x, L.y + (low ? 0 : q.sw * .9), q.z); m.rotation.set(low ? q.tilt || 0 : q.sw * .11, 0, q.r * 1.3 + .04 * Math.sin(G.time * .5 + q.r)); q.c.position.set(OX + L.x, L.y + (low ? 0 : q.sw * .5), q.z + 2.8); q.c.scale.set(1.5, 1.5, 17 - q.z); q.c.visible = c?.st !== 'fall' && c?.st !== 'down'; q.w.visible = c?.st !== 'fall' && c?.st !== 'down';
    let thin = 1; if (q.r === 2 && q.z > 6 && !G.magic?.cam?.on && c) { const B = this.moth9; thin = B && (B.mode === 'sit' && B.lamp === 2 || B.act?.lamp === 2) ? 1 : 0; } /* the one in the middle hangs before the whole hall: it is drawn only when it counts */ q.f = damp(q.f ?? 1, thin, 6, dt); m.material.uniforms.uFade.value = q.f; m.visible = q.f > .04 && !q.gone; if (!m.visible) q.c.visible = false;
  }
  // the sheets come down one after the other and go up again
  silks(dt) { for (const s of this.sheets) { s.k = damp(s.k, s.to, s.to ? 2.6 : 3.2, dt); if (Math.abs(s.k - s.to) < .004) s.k = s.to; s.m.visible = s.k > .02; s.m.position.z = UP + 15 * (1 - s.k); } this.cloth.uniforms.uSwing.value = damp(this.cloth.uniforms.uSwing.value, .02 * Math.sin(this.G.time * .9) + (this.wind || 0), 3, dt); this.wind = damp(this.wind || 0, 0, 1.5, dt); }
  leave() { if (this.sh) this.sh.visible = false; for (const b of this.beams || []) b.visible = false; if (this.pool) { this.G.fx.drop(this.pool); this.pool = null; } }
  // everything goes back: pictures, shapes, walls, names
  free() {
    const G = this.G, W = G.W, g = W[ZONE]; for (const m of this.own || []) G.S.remove(m); this.own = null; for (const m of [this.sh, ...(this.beams || [])]) if (m) { G.fx.over.remove(m); m.geometry.dispose(); m.material.dispose(); } this.sh = this.beams = null; for (const m of this.mats || []) m.dispose(); this.mats = null; const done = new Set(), end = o => { if (o && !done.has(o)) { done.add(o); o.dispose?.(); } };
    if (g) { G.S.remove(g); g.traverse(m => { if (!m.isMesh) return; end(m.geometry); if (m.isInstancedMesh) end(m); if (m.material && !Object.values(W.mats).includes(m.material)) end(m.material); }); } for (const k of [...W.col.keys()]) if ((Math.floor(k / 4096) - 1000) * 4 > OX - 100 && k < (5700 / 4 + 1000) * 4096) W.col.delete(k); for (const n of this.names || []) { const q = W.kit[n]; q?.geo?.userData?.cast?.dispose?.(); q?.geo?.dispose?.(); delete W.kit[n]; } delete W[ZONE]; delete W.items[ZONE]; delete W.lamps[ZONE]; delete W.places[ZONE]; this.P = null; W.lit = W.lit?.filter(a => a) || [];
  }
}
void PUFF; void ss;

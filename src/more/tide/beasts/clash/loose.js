// Everything around a great beast that is no part of its body: rocks, mud and glass that fall, moths, the anchor on its chain, and the wave with a gap.
// What there are many of is drawn in one go: put() writes one piece down for this picture, and show() hands all of them over.
import * as T from '../../../../../vendor/three.module.js';
import { LEAN } from '../../../../shelf.js';
import { U } from '../../../../look.js';
import { paint, NEAR, MAP } from '../../../cold/clash/field.js';
const hyp = Math.hypot, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), rr = (a, b) => a + (b - a) * Math.random();
const _m = new T.Matrix4(), _p = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), _a = new T.Vector3(), _b = new T.Vector3(), DOWN = new T.Vector3(0, 0, -1), UP = new T.Vector3(0, 0, 1), Y1 = new T.Vector3(0, 1, 0), _e = new T.Euler(0, 0, 0, 'ZYX');
export const MOTHS = LEAN ? 90 : 170;
export class Loose {
  // kit: the pieces of clash_bits.bin. want: which of them, and how many
  constructor(G, kit, want) {
    this.G = G; this.of = {}; for (const n in want) { const k = kit[n]; if (!k) continue; const g = new T.BufferGeometry(), N = want[n]; for (const a in k.geo.attributes) g.setAttribute(a, k.geo.attributes[a]); g.setIndex(k.geo.index); const c = new T.InstancedBufferAttribute(new Float32Array(N * 4).fill(1), 4); g.setAttribute('iTint', c); const m = new T.InstancedMesh(g, G.W.mats.plain, N); m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = true; G.S.add(m); this.of[n] = { m, c, N, n: 0 }; }
  }
  put(n, x, y, z, q, s = 1, tint, sx) { const o = this.of[n]; if (!o || o.n >= o.N) return; _s.set(s * (sx ?? 1), s, s); _m.compose(_p.set(x, y, z), q, _s); o.m.setMatrixAt(o.n, _m); if (tint) { o.c.setXYZW(o.n, tint[0], tint[1], tint[2], tint[3] ?? 1); o.dirty = 1; } o.n++; }
  // a link chain between two points that hangs through by sag
  chain(a, b, sag, n = 11) { const o = this.of.chain; if (!o) return; let x0 = a.x, y0 = a.y, z0 = a.z; for (let i = 1; i <= n; i++) { const u = i / n, x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), z = lerp(a.z, b.z, u) - sag * 4 * u * (1 - u), dx = x - x0, dy = y - y0, dz = z - z0, l = hyp(dx, dy, dz) || .01; if (o.n < o.N) { _q.setFromUnitVectors(DOWN, _a.set(dx / l, dy / l, dz / l)); _m.compose(_p.set(x0, y0, z0), _q, _s.set(1.35, 1.35, l)); o.m.setMatrixAt(o.n++, _m); } x0 = x; y0 = y; z0 = z; } }
  show() { for (const n in this.of) { const o = this.of[n]; o.m.count = o.n; o.m.visible = o.n > 0; if (o.n) { o.m.instanceMatrix.needsUpdate = true; if (o.dirty) o.c.needsUpdate = true; } o.dirty = 0; o.n = 0; } }
  free() { for (const n in this.of) { const m = this.of[n].m; m.removeFromParent(); m.geometry.dispose(); m.dispose(); } this.of = {}; }
}
// ---------- moths ----------
// Each has a place it wants to be, and gets there on wings, late and never on a straight line
export class Moths {
  constructor(n = MOTHS) { this.L = Array.from({ length: n }, (_, i) => ({ i, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: rr(.75, 1.35), a: rr(0, TAU), w: rr(11, 17), k: Math.random(), k2: Math.random(), k3: Math.random(), yaw: 0, on: 0 })); this.t = 0; this.mode = 'train'; this.trail = []; this.k = 1; }
  // o: { at: where the stag stands with its height, yaw, clouds: [{ x, y, z, on }], fires: [{ x, y, z }], put }
  tick(dt, o) {
    this.t += dt; const t = this.t, A = o.at, T0 = this.trail; if (!T0.length || hyp(T0[0].x - A.x, T0[0].y - A.y) > .3) { T0.unshift({ x: A.x, y: A.y, z: A.z }); if (T0.length > 40) T0.pop(); } const s = Math.sin(o.yaw), c = -Math.cos(o.yaw), F = o.fires || [], C = o.clouds || [], h = Math.min(dt, .04);
    for (const m of this.L) {
      let x, y, z, k = 5, d = 3.2; const w = t * (1 + m.k * .8) + m.a;
      if (this.mode === 'rise') { x = m.x + Math.sin(w) * 1.2; y = m.y + 1.2 + Math.cos(w) * .6; z = m.z + 2.6; k = 2; d = 1.6; }
      else if (C.length && m.i % 5) { const q = C[m.i % C.length], r = .5 + 1.5 * m.k; x = q.x + Math.cos(w * 1.7) * r; y = q.y + Math.sin(w * 1.7) * r; z = q.z + .4 + 3.6 * m.k2 + .3 * Math.sin(w * 2.3); k = 9; d = 4; }
      else if (F.length && m.i % 6) { const q = F[m.i % F.length]; x = q.x + (m.k - .5) * 1.7 + .2 * Math.sin(w * 2); y = q.y + (m.k3 - .5) * 1.4 + .2 * Math.cos(w * 1.6); z = q.z + .25 + 2.1 * m.k2 + .2 * Math.sin(w * 3); k = 10; d = 5; }
      else { // behind the stag, the further back the wider, on the way it has gone
        const u = m.k ** .8, b = 1.2 + 6.5 * u, q = T0[Math.min(T0.length - 1, Math.floor(u * 16))], e = clamp(hyp(q.x - A.x, q.y - A.y) / (b + .1)); x = lerp(A.x - s * b, q.x, e) + c * (m.k2 - .5) * (1 + 2.6 * u) + .5 * Math.sin(w * .9); y = lerp(A.y - c * b, q.y, e) - s * (m.k2 - .5) * (1 + 2.6 * u) + .35 * Math.cos(w * .8); z = A.z + lerp(2.9, .9, u) + (m.k3 - .5) * 1.5 + .35 * Math.sin(w * 1.3); k = 7 - 4 * u; d = 3.4; }
      if (!m.on) { m.on = 1; m.x = x; m.y = y; m.z = z; } m.vx += ((x - m.x) * k - m.vx * d + Math.sin(w * 5.1) * 3) * h; m.vy += ((y - m.y) * k - m.vy * d + Math.cos(w * 4.3) * 3) * h; m.vz += ((z - m.z) * k - m.vz * d + Math.sin(w * 6.7) * 4) * h; m.x += m.vx * h; m.y += m.vy * h; m.z += m.vz * h; const v = hyp(m.vx, m.vy); if (v > .4) m.yaw += Math.atan2(Math.sin(Math.atan2(m.vx, -m.vy) - m.yaw), Math.cos(Math.atan2(m.vx, -m.vy) - m.yaw)) * Math.min(1, 7 * h);
      const f = Math.sin(t * m.w + m.a * 9); _q.setFromEuler(_e.set(.45 + .15 * f, .55 * f, m.yaw)); o.put('moth', m.x, m.y, m.z, _q, m.s * 1.55 * this.k, null, .30 + .70 * Math.abs(f));
    }
  }
  // all of them fly apart from one place
  burst(x, y, z, v = 7) { for (const m of this.L) { const a = rr(0, TAU), b = rr(.3, 1) * v; m.on = 1; m.x = x + rr(-1, 1); m.y = y + rr(-1.4, 1.4); m.z = z + rr(.4, 3.4); m.vx = Math.cos(a) * b; m.vy = Math.sin(a) * b; m.vz = rr(-.2, 1) * v * .6; } }
}
// ---------- the anchor ----------
export class Anchor {
  constructor() { this.p = new T.Vector3(); this.v = new T.Vector3(); this.set = 0; this.a = 0; this.lie = 1; this.d = new T.Vector3(1, 0, 0); }
  // hand: where the claw holds the chain. B: the crab { x, y, z, yaw, tall }. act: { t, wind, close } while it swings. floor(x, y): how high the ground is
  tick(dt, hand, B, act, floor, put, chain) {
    const p = this.p, s = 1.35; if (!this.set) { this.set = 1; p.set(hand.x - 1.4, hand.y - 1.2, floor(hand.x - 1.4, hand.y - 1.2) + .2); }
    if (act) {
      const k = act.t / act.wind, far = act.close ? 3.5 : 6.9, up = ss(.05, .30, k), low = ss(.80, .97, k), out = ss(1.12, 1.35, k); if (this.lie) { this.lie = 0; this.a = Math.atan2(p.x - B.x, -(p.y - B.y)); this.r0 = hyp(p.x - B.x, p.y - B.y); this.h0 = p.z - B.z; }
      // around over the roof, faster and faster, then down and once round the whole crab just over the ground
      const w = lerp(3, 9, up) + 5 * low; this.a += w * dt * (1 - out * .92); const r = lerp(lerp(this.r0, 2.6, up), far, low), z = lerp(lerp(this.h0, B.tall + .7, up), .75, low); p.set(B.x + Math.sin(this.a) * r, B.y - Math.cos(this.a) * r, B.z + lerp(z, .25, out)); this.fast = w * r * (1 - out); this.v.set(Math.cos(this.a), Math.sin(this.a), 0).multiplyScalar(this.fast * .25);
    } else { // it lies there and is dragged along when the crab walks away
      this.lie = 1; this.fast = 0; const L = 3.0, dx = hand.x - p.x, dy = hand.y - p.y, l = hyp(dx, dy) || 1; if (l > L) { p.x += dx / l * (l - L); p.y += dy / l * (l - L); this.drag = 1; } else this.drag = 0; p.x += this.v.x * dt; p.y += this.v.y * dt; this.v.multiplyScalar(Math.exp(-7 * dt)); p.z = damp(p.z, floor(p.x, p.y) + .28, 16, dt); }
    const d = _a.set(p.x - hand.x, p.y - hand.y, this.lie ? -.16 * hyp(p.x - hand.x, p.y - hand.y) - .1 : (p.z - hand.z) * .5).normalize(); this.d.lerp(d, 1 - Math.exp(-14 * dt)).normalize(); _q.setFromUnitVectors(DOWN, this.d); _qa.setFromAxisAngle(UP, .6); _q.multiply(_qa); put('anchor', p.x, p.y, p.z, _q, s); const l = p.distanceTo(hand); chain(hand, p, this.lie ? clamp((hand.z - p.z) * .16, .1, .8) : Math.max(.05, .5 - l * .05)); return p;
  }
}
const _qa = new T.Quaternion(); void Y1; void _b;
// ---------- the wave ----------
const PROFILE = `vec2 curl(float v){ if(v<.6){ float t=v/.6,u=1.-t; return u*u*u*vec2(.95,0.)+3.*u*u*t*vec2(-.25,.12)+3.*u*t*t*vec2(-.35,1.12)+t*t*t*vec2(.62,.98); } float t=(v-.6)/.4,u=1.-t; return u*u*vec2(.62,.98)+2.*u*t*vec2(-.9,1.34)+t*t*vec2(-2.7,0.); }`;
const NOISE = `float hh(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y); }`;
export class Tide {
  constructor(G, F, marks) {
    this.G = G; this.F = F; this.u = { uMap: marks.map, uMid: marks.mid, uWet: marks.wet, uTime: marks.time, uLit: U.uLit, uDir: { value: new T.Vector2(0, 1) }, uF: { value: 0 }, uGap: { value: 0 }, uG: { value: 1.55 }, uHalf: { value: 9.5 }, uUp: { value: 0 } }; const g = this.g = new T.PlaneGeometry(1, 1, LEAN ? 72 : 120, LEAN ? 12 : 18);
    const m = this.mat = new T.ShaderMaterial({ ...paint, depthWrite: true, side: T.DoubleSide, uniforms: this.u, vertexShader: `${MAP} ${NEAR} ${NOISE} ${PROFILE} uniform vec2 uDir; uniform float uF,uGap,uG,uHalf,uUp,uTime; out vec3 q; out float up;
      void main(){ float l=position.x*2.*uHalf,v=position.y+.5; float h=smoothstep(uG-.10,uG+.65,abs(l-uGap))*smoothstep(uHalf,uHalf-3.6,abs(l))*uUp; h*=.86+.28*vn(vec2(l*.55,uTime*1.1)); vec2 p=curl(v); float f=uF+p.x*(.55+.45*h)+.35*(vn(vec2(l*.4+7.,uTime*.7))-.5); vec2 w=uMid.xy+uDir*f+vec2(-uDir.y,uDir.x)*-l; q=vec3(l,v,h); up=p.y*h; gl_Position=lay(vec3(w,uMid.z+ground(w).x+.04+p.y*h*2.35)); }`,
      fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec3 q; in float up; uniform float uTime; uniform vec3 uLit; ${NOISE}
      void main(){ oI=vec4(0.); if(q.z<.10) discard; float v=q.y,n=vn(vec2(q.x*2.2,v*5.-uTime*3.2)),m=vn(vec2(q.x*6.,v*9.-uTime*4.)); float front=step(v,.6); vec3 c=mix(vec3(.06,.19,.21),vec3(.20,.44,.42),smoothstep(.02,.58,v+n*.10)); c=mix(vec3(.13,.32,.32),c,front); c=mix(c,vec3(.33,.60,.56),front*smoothstep(.62,.66,n)*.55); c=mix(c,vec3(.05,.13,.16),front*smoothstep(.70,.73,m)*smoothstep(.5,.1,v)*.5); float foam=smoothstep(.055,.035,abs(v-.60)-m*.035)+smoothstep(.10,.04,v-n*.07)+(1.-front)*smoothstep(.66,.70,m)*.7+front*smoothstep(.44,.58,v)*smoothstep(.60,.66,vn(vec2(q.x*4.,v*3.-uTime*2.))); foam=max(foam,smoothstep(.30,.14,q.z)); c=mix(c,vec3(.84,.92,.86),clamp(step(.5,foam)*.95,0.,1.)); c*=mix(vec3(1.),min(uLit*1.05,vec3(1.1)),.75); if(v>.86+n*.12) discard; oC=vec4(c,.94); }` });
    const M = this.m = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 4; G.fx.world.add(M); M.visible = true; this.warm = 3; this.w = null; this.up = 0;
  }
  on(w) { this.w = w; this.up = 0; this.out = 0; } off() { this.out = 1; }
  tick(dt) {
    const w = this.w, u = this.u; if (!w) { this.m.visible = this.warm-- > 0; u.uUp.value = 0; return null; } this.up = this.out ? this.up - dt * 2.2 : Math.min(1, this.up + dt * 1.1); if (this.up <= 0) { this.w = null; this.m.visible = false; return null; } if (this.out) this.f9 += dt * w.v * .5; else this.f9 = w.f; this.m.visible = true; u.uDir.value.set(w.s, w.c); u.uF.value = this.f9; u.uGap.value = w.gap; u.uG.value = w.g; u.uHalf.value = w.half; u.uUp.value = ss(0, 1, this.up); return w;
  }
  // a point of its crest, from the middle of the field
  crest(l) { const w = this.w; return { x: w.s * this.f9 + w.c * l, y: w.c * this.f9 - w.s * l }; }
  free() { this.m.removeFromParent(); this.mat.dispose(); this.g.dispose(); }
}

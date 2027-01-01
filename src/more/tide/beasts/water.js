// What the reef draws on the water: foam that lies on the swell, and the ring that shows where a blow comes up. Both follow the height of the water that town/sea/water.js tells.
import * as T from '../../../../vendor/three.module.js';
import { U, NOISE as FB, LIGHT } from '../../../look.js';
import { LEAN } from '../../../shelf.js';
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), rr = (a, b) => a + (b - a) * Math.random(), hyp = Math.hypot;
const paint = { glslVersion: T.GLSL3, transparent: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, depthWrite: false, side: T.DoubleSide };
const NOISE = `vec2 h2(vec2 q){ q=vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))); return fract(sin(q)*43758.5453); } float vn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h2(i).x,h2(i+vec2(1.,0.)).x,f.x),mix(h2(i+vec2(0.,1.)).x,h2(i+vec2(1.,1.)).x,f.x),f.y); }`;
const MAX = LEAN ? 70 : 130;
// ---------- patches of foam: each is born, spreads, tears into pieces and is gone ----------
export class Foam {
  constructor(G, z) {
    this.G = G; this.z = z; this.L = []; const p = new T.PlaneGeometry(2, 2, 2, 2), g = this.g = new T.InstancedBufferGeometry(); g.index = p.index; g.setAttribute('position', p.attributes.position); this.A = {}; for (const k of ['iA', 'iB']) { const a = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); this.A[k] = a; } g.instanceCount = 0;
    const m = new T.ShaderMaterial({ ...paint, uniforms: { ...U }, vertexShader: `in vec4 iA,iB; out vec2 p; out vec3 vW; flat out vec4 b; void main(){ p=position.xy; b=iB; float c=cos(iB.z),s=sin(iB.z); vec2 q=vec2(p.x*c-p.y*s,p.x*s+p.y*c)*iA.w; vW=vec3(iA.xy+q,iA.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); gl_Position.z-=.0012*gl_Position.w; }`,
      fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 p; in vec3 vW; flat in vec4 b; uniform float uSeen; ${FB}${LIGHT}
      void main(){ oI=vec4(0.); float u=b.x,ri=step(1.,b.w); vec2 q=vW.xy; float r=length(p); r+=(v2(q*.62+b.y*9.)-.5)*.42*(1.-ri)*smoothstep(.1,.7,r); if(r>1.) discard; float n=v2(q*1.15+b.y*17.)*.50+v2(q*2.9+b.y*31.)*.32+v2(q*6.7)*.18,cut=mix(.26,.80,pow(u,.8)); // drawn like the foam of the water and the wakes: whole patches with a clear edge that tear into flecks
       float body=ri>.5?1.-abs(r-.88+.22*(n-.5))/.085:1.-r*1.02,e=n+.42*min(body,.6)-.16-cut-ri*.14; float a=step(0.,e)*step(.02,body); if(a<.5) discard; vec3 c=mix(vec3(.62,.75,.78),vec3(.83,.88,.80),step(.055,e)); a=(ri>.5?b.w-1.:b.w)*2.; a*=smoothstep(0.,.08,u)*smoothstep(1.,.80,u);
       float v=shade(vW,vec3(0.,0.,1.)); oC=vec4(mix(c*vec3(.55,.66,.86)*uShd,c*uLit,smoothstep(.28,.60,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.)*1.1,clamp(a,0.,1.)*uSeen); }` });
    const M = this.m = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 3; G.fx.world.add(M);
  }
  // o: r0 r1 how large it is at first and at last, life, a how strong, vx vy, ring: only its edge
  put(x, y, o = {}) { if (this.L.length >= MAX) this.L.shift(); this.L.push({ x, y, t: 0, life: o.life ?? 2.2, r0: o.r0 ?? .6, r1: o.r1 ?? 2, a: clamp(o.a ?? .8, 0, .98), vx: o.vx || 0, vy: o.vy || 0, seed: Math.random(), yaw: rr(0, TAU), ring: o.ring ? 1 : 0, in: o.in }); }
  tick(dt) {
    const { iA, iB } = this.A; let n = 0; for (let i = this.L.length; i--;) { const f = this.L[i]; if ((f.t += dt) > f.life) this.L.splice(i, 1); }
    for (const f of this.L) { if (f.t < 0) continue; const u = f.t / f.life; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.in) { f.vx *= 1 - 1.1 * dt; f.vy *= 1 - 1.1 * dt; } iA.setXYZW(n, f.x, f.y, this.z(f.x, f.y) + .05, f.r0 + (f.r1 - f.r0) * (1 - (1 - u) ** 2)); iB.setXYZW(n, u, f.seed, f.yaw, f.ring + f.a * .5); n++; } this.g.instanceCount = n; this.m.visible = n > 0; if (n) iA.needsUpdate = iB.needsUpdate = true;
  }
  free() { this.m.removeFromParent(); this.g.dispose(); this.m.material.dispose(); }
}
// ---------- the ring of danger: the same sign as in every fight on land, laid over the waves ----------
const NA = LEAN ? 40 : 56, NR = 6;
export class Ring {
  constructor(G, z) {
    this.G = G; this.z = z; const N = 1 + NA * NR, g = this.g = new T.BufferGeometry(), a = this.a = new T.BufferAttribute(new Float32Array(N * 3), 3), I = []; a.setUsage(T.DynamicDrawUsage); g.setAttribute('position', a); this.q = [[0, 0]]; for (let j = 1; j <= NR; j++) for (let i = 0; i < NA; i++) { const w = i / NA * TAU, r = Math.sqrt(j / NR); this.q.push([Math.cos(w) * r, Math.sin(w) * r]); } for (let i = 0; i < NA; i++) { const k = (i + 1) % NA; I.push(0, 1 + i, 1 + k); for (let j = 0; j < NR - 1; j++) { const o = 1 + j * NA; I.push(o + i, o + NA + i, o + k, o + k, o + NA + i, o + NA + k); } } g.setIndex(I); const uv = new Float32Array(N * 2); this.q.forEach((q, i) => { uv[i * 2] = q[0]; uv[i * 2 + 1] = q[1]; }); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    this.u = { uSeen: U.uSeen, uK: { value: 0 }, uA: { value: 0 }, uR: { value: 9 }, uTime: U.uTime, uMe: { value: 0 } }; const m = new T.ShaderMaterial({ ...paint, uniforms: this.u, vertexShader: `out vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position.z-=.0010*gl_Position.w; }`,
      fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 q; uniform float uK,uA,uR,uTime,uSeen,uMe; ${NOISE} void main(){ oI=vec4(0.); float r=length(q)*uR,e=uR-r,an=atan(q.y,q.x),n=vn(q*uR*1.3+3.); vec3 red=vec3(1.,.40,.17); float line=smoothstep(0.,.05,e-n*.08)*smoothstep(.34,.22,e+n*.08); float f=uR*uK,a=.03+.05*uMe+.26*smoothstep(f-1.3,f,r)*step(r,f); a=max(a,.95*line);
        float s=fract((r/uR)*2.4+uTime*.75+.12*sin(an*5.)),st=smoothstep(.86,.95,s)*smoothstep(1.,.97,s)*smoothstep(.10,.28,r/uR)*smoothstep(1.,.86,r/uR)*step(.42,vn(vec2(an*7.,floor((r/uR)*2.4+uTime*.75)*3.))); vec3 c=mix(red,vec3(.95,.98,1.),st*.9); a=max(a,st*.72*(1.-uK*.5)); oC=vec4(c,clamp(a,0.,1.)*uA*uSeen); }` });
    const M = this.m = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 3; M.visible = false; G.fx.world.add(M); this.on = 0;
  }
  show(x, y, r = 9) { this.x = x; this.y = y; this.u.uR.value = r; this.on = 1; this.u.uK.value = 0; }
  tick(dt, k, me) { const u = this.u; u.uA.value = clamp(u.uA.value + (this.on ? dt * 4 : -dt * 5)); this.m.visible = u.uA.value > .01; if (!this.m.visible) return; u.uK.value = k; u.uMe.value = me ? 1 : 0; const R = u.uR.value, a = this.a.array; let i = 0; for (const q of this.q) { const x = this.x + q[0] * R, y = this.y + q[1] * R; a[i++] = x; a[i++] = y; a[i++] = this.z(x, y) + .10; } this.a.needsUpdate = true; }
  free() { this.m.removeFromParent(); this.g.dispose(); this.m.material.dispose(); }
}
// ---------- the water that is thrown up: a crown of torn sheets that rises round the place, leans outward and falls back ----------
const CA = LEAN ? 56 : 96, CV = LEAN ? 6 : 9;
export class Crown {
  constructor(G, n = 3) {
    const P = [], I = []; for (let j = 0; j <= CV; j++) for (let i = 0; i <= CA; i++) P.push(i / CA, j / CV, 0); for (let j = 0; j < CV; j++) for (let i = 0; i < CA; i++) { const a = j * (CA + 1) + i; I.push(a, a + 1, a + CA + 1, a + 1, a + CA + 2, a + CA + 1); } const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
    this.L = Array.from({ length: n }, () => { const u = { ...U, uAt: { value: new T.Vector4() }, uBig: { value: new T.Vector4(3, 3, 0, 6) }, uGo: { value: new T.Vector4(9, 0, 1, 0) } }; const m = new T.ShaderMaterial({ ...paint, uniforms: u, vertexShader: `uniform vec4 uAt,uBig,uGo; out vec2 q; out vec3 vW; out float vT; ${FB}
      void main(){ float a=position.x*6.2832,v=position.y,t=uGo.y,c=cos(uAt.w),s=sin(uAt.w); vec2 o=vec2(cos(a),sin(a)); float n=v2(o*1.5+uGo.w)*.7+v2(o*3.6+uGo.w)*.3,k=.70+.52*n,V=uGo.x*k; // the foot stays in the sea, the rim is thrown up, leans out and falls back
        float z=max(0.,V*t-5.2*t*t)*v*(1.12-.12*v); vec2 e=o*uBig.xy; e+=normalize(o/uBig.xy)*(uBig.w*t*(.16+.62*v*v)*k-.5*v*(1.-v)); e=vec2(e.x*c-e.y*s,e.x*s+e.y*c); vW=vec3(uAt.xy+e,uAt.z+z-.35*(1.-v)); q=vec2(position.x,v); vT=t/uGo.z; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
      fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 q; in vec3 vW; in float vT; uniform float uSeen; uniform vec4 uGo; ${FB}${LIGHT}
      void main(){ oI=vec4(0.); float R=uGo.w*3.7,an=q.x*6.2832; vec2 o=vec2(cos(an),sin(an)); // one sheet of water with a round, uneven rim. White only where it tears: at the rim, in holes that grow, and in drops
       float lob=v2(o*3.4+R)*.62+v2(o*8.5+R)*.38,rim=.66+.42*lob-.22*vT-q.y,ho=v2(o*5.5+vec2(R,q.y*1.8-vT*.9))*.62+v2(o*13.+vec2(q.y*4.-vT*2.,R))*.38,tear=ho-(-.10+.92*vT*(.30+.70*q.y)+.10*q.y),e=min(rim,tear*.9); if(e<0.) discard;
       float run=v2(vec2(an*9.+R,q.y*1.2-vT*2.2)),deep=q.y*.55+run*.45; vec3 c=mix(vec3(.050,.215,.275),vec3(.075,.275,.335),step(.42,deep)); c=mix(c,vec3(.115,.350,.395),step(.68,deep)); // the colours of the sea itself, a little lighter where the sheet is thin
       float fl=v2(vec2(an*21.+R,q.y*2.6-vT*3.4)),vein=step(.70-.20*vT-.06*q.y,fl)*smoothstep(.06,.24,q.y),w=max(step(e,.035+.075*vT+.045*lob),vein*step(.45,ho)); c=mix(c,vec3(.40,.59,.62),step(e,.085+.10*vT)*.8); c=mix(c,vec3(.84,.89,.84),w); float a=smoothstep(1.,.84,vT)*mix(.70+.12*deep,.96,w)*smoothstep(0.,.10,q.y+.04);
       float v=shade(vW,vec3(0.,0.,1.)); oC=vec4(mix(c*vec3(.55,.66,.86)*uShd,c*uLit,smoothstep(.28,.60,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.)*1.1,a*uSeen); }` }); const M = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 4; M.visible = false; G.fx.world.add(M); return { M, u, t: 9 }; });
  }
  // rx ry: the size of the place, yaw: how it lies, v: how fast the water goes up, out: how far it leans outward
  burst(x, y, z, o = {}) { const q = this.L.reduce((a, b) => a.t / a.u.uGo.value.z > b.t / b.u.uGo.value.z ? a : b), u = q.u; u.uAt.value.set(x, y, z, o.yaw || 0); u.uBig.value.set(o.rx ?? 3, o.ry ?? 3, 0, o.out ?? 6); u.uGo.value.set(o.v ?? 9, 0, o.life ?? 1.3, Math.random() * 40); q.t = -(o.late || 0); }
  tick(dt) { for (const q of this.L) { const g = q.u.uGo.value; q.t += dt; q.M.visible = q.t > 0 && q.t < g.z; g.y = Math.max(0, q.t); } }
  free() { for (const q of this.L) { q.M.removeFromParent(); q.M.material.dispose(); } this.g.dispose(); }
}
void hyp;

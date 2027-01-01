// What is drawn on the floor of the Silk Theatre: where the moth comes down and strikes, what its eyes can see, where silk and dust fall, and in gold what helps.
// A mark that reaches over the edge of the stage lies twice, on the floor and on the boards above.
import * as T from '../../../vendor/three.module.js';
import { HALL } from './fight.js';
import { OX, UP } from './hall.js';
const HEAD = `vec2 v2(vec2 q){ q=vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))); return fract(sin(q)*43758.5453); } float vn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(v2(i).x,v2(i+vec2(1.,0.)).x,f.x),mix(v2(i+vec2(0.,1.)).x,v2(i+vec2(1.,1.)).x,f.x),f.y); }
  float line(float e,vec2 q){ float n=vn(q*3.1+uSeed)*.05; return smoothstep(.0,.03,e-n*.4)*smoothstep(.17,.10,e+n); }`;
const FRAG = {
  // a circle that fills from the middle
  circle: `float r=length(q),e=uR-r; a=.13+.30*step(r,uR*uK)+.10*smoothstep(uR*.4,uR,r); a=max(a,.95*line(e,wp)); a*=smoothstep(0.,.02,e);`,
  // the reach of both wings
  cone: `float r=length(q),y=atan(q.x,-q.y)-uYaw; y=abs(atan(sin(y),cos(y))); float e=min(uR-r,(uH-y)*r); a=.12+.30*step(r,uR*uK)+.12*smoothstep(uR*.5,uR,r); a=max(a,.95*line(e,wp)); a*=smoothstep(0.,.02,e);`,
  // here dust comes down: a soft ring of grains that closes
  snow: `float r=length(q),e=uR-r,g=vn(wp*7.+uSeed); a=.10+.16*uK+.55*smoothstep(.56,.72,g)*(.25+.75*uK); a=max(a,.8*line(e,wp)*(.55+.45*step(.42,vn(wp*5.)))); a*=smoothstep(0.,.02,e);`,
  // dust that lies in the air: slow curls, and a rim one can see
  haze: `float r=length(q),an=atan(q.y,q.x),R=uR*(.93+.07*sin(an*5.+uTime*.7+uSeed)),e=R-r; vec2 f=wp*.9+vec2(uTime*.12,-uTime*.07); float n=vn(f+vn(f*2.1+uSeed)*1.3)*.62+vn(wp*3.4-uTime*.15)*.38; a=(.30+.42*smoothstep(.35,.72,n))*smoothstep(0.,uR*.30,e)+.34*smoothstep(0.,.05,e)*smoothstep(.34,.08,e); a*=uK;`,
  // the light of the eyes: six parts of the hall. Behind a sheet of silk the floor stays dark
  gaze: `float r=length(q),y=atan(q.x,-q.y); float n=(y+1.5)/.5,i=clamp(floor(n),0.,5.),f=fract(clamp(n,0.,5.999)); float on=0.,nx=0.; for(int j=0;j<6;j++){ if(float(j)==i) on=uE[j]; } float s=0.; for(int j=0;j<6;j++){ if(uSil[j].w<.5) continue; vec2 c=uSil[j].xy,u=vec2(cos(uSil[j].z),sin(uSil[j].z)),m=vec2(sin(uSil[j].z),-cos(uSil[j].z)); float F=dot(c-uO,m),g=dot(q,m); if(g<=F) continue; float x=abs(dot(uO+q*(F/g)-c,u)); s=max(s,smoothstep(${(1.5).toFixed(1)}+.05,${(1.5).toFixed(1)}-.05,x)); }
    float st=smoothstep(.45,.95,vn(vec2(y*26.,r*.5-uTime*1.6))),ri=smoothstep(.80,.98,fract(r*.30-uTime*.55)); a=on*(.30+.20*st+.16*ri)*(1.-.92*s); float ed=min(f,1.-f)*.5*r; a=max(a,on*.8*smoothstep(.10,.03,ed)*(1.-s)); float hem=smoothstep(.0,.5,s)*smoothstep(1.,.5,s); a=max(a,hem*.9*step(.2,on)); a*=step(abs(y),1.52)*smoothstep(1.,2.2,r); c=mix(c,vec3(.62,.50,1.),.45*(1.-st)); c=mix(c,vec3(1.,.80,.45),s*step(uO.y-r*cos(y),20.)*0.);`,
  // it listens: rings run in from the walls towards everybody who stands still or not
  hark: `float r=length(q); float w=smoothstep(.55,.95,fract(r*.42+uTime*2.2))*smoothstep(1.,.96,fract(r*.42+uTime*2.2)); a=(.05+.20*w)*uK*smoothstep(15.,5.,r);`,
  // where the light of the lantern reaches in the dark
  lit: `float r=length(q),n=vn(wp*.9+vec2(uTime*.25,0.))*.3,e=uR-r; a=.26*smoothstep(0.,uR*.9,e)+.12*step(0.,e); a=max(a,.55*smoothstep(.0,.03,e-n*.15)*smoothstep(.20,.06,e)); a*=step(0.,e);`,
  // work that is done here: a ring that fills
  work: `float r=length(q),an=fract(atan(q.x,q.y)/6.28318+1.),e=uR-r; float on=step(an,uK); a=.10+.10*on; a=max(a,smoothstep(.0,.03,e)*smoothstep(.30,.24,e)*mix(.35,1.,on)); a*=smoothstep(0.,.02,e);`,
  // look here: a golden ring that breathes, with four points towards the middle
  hint: `float r=length(q),e=uR*(1.+.05*sin(uTime*4.))-r,an=atan(q.y,q.x); a=.16*smoothstep(0.,uR*.7,e); a=max(a,.95*smoothstep(.0,.03,e)*smoothstep(.17,.11,e)); float p=abs(fract(an/1.5708+.5+uTime*.10)-.5)*1.5708*r,k=e-.24; a=max(a,.95*step(0.,k)*step(k,.42)*smoothstep(.02,.0,p-.20*(1.-k/.42))); a*=step(0.,e);`,
  // the shadow of the moth from high above, with beating wings
  moth: `vec2 u=vec2(q.x*cos(uYaw)+q.y*sin(uYaw),-(q.x*-sin(uYaw)+q.y*cos(uYaw)))/uR; float x=abs(u.x)/max(.25,uH),y=u.y; float fw=length(vec2((x-.52)/.50,(y-.16-.34*x)/.27)),hw=length(vec2((x-.36)/.34,(y+.36)/.34)),b=length(vec2(u.x/.10,(y+.08)/.52)); float m=min(min(fw,hw),b); a=smoothstep(1.+uF,1.-uF,m);`,
  // a patch that grows bright and goes
  glow: `float r=length(q)/uR; a=pow(max(0.,1.-r),1.5);`,
};
const vert = `out vec2 wp; void main(){ vec4 w=modelMatrix*vec4(position,1.); wp=w.xy-vec2(${OX}.,0.); gl_Position=projectionMatrix*viewMatrix*w; }`;
const both = { glslVersion: T.GLSL3, transparent: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, depthWrite: false };
const UNI = 'uniform float uK,uTime,uR,uYaw,uH,uF,uSeed; uniform vec2 uO; uniform vec4 uC; uniform float uE[6]; uniform vec4 uSil[6];', WHOLE = { gaze: 1, hark: 1 };
export class Marks {
  constructor(G) { this.G = G; this.g = new T.PlaneGeometry(2, 2); this.L = new Set(); this.time = { value: 0 }; this.eyes = { value: [0, 0, 0, 0, 0, 0] }; this.sil = { value: HALL.silks.map(s => new T.Vector4(s.x, s.y, s.a, 0)) }; this.kept = Object.keys(FRAG).map(k => { const m = this.mesh(k, this.uni({ r: 1 }), 0); m.position.set(OX, 0, -40); m.frustumCulled = false; return m; }); this.old = 0; } // every kind is drawn once behind the curtain, so that nothing has to be made ready in the middle of the fight
  uni(o) { return { uK: { value: 0 }, uTime: this.time, uR: { value: o.r || 1 }, uYaw: { value: o.yaw || 0 }, uH: { value: o.h || 1 }, uF: { value: o.f || .1 }, uSeed: { value: Math.random() * 9 }, uO: { value: new T.Vector2(o.x || 0, o.y || 0) }, uC: { value: new T.Vector4(...(o.c || [.86, .84, 1, 1])) }, uE: this.eyes, uSil: this.sil }; }
  mesh(kind, u, high) { const m = new T.ShaderMaterial({ ...both, uniforms: u, vertexShader: vert, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 wp; ${UNI} ${HEAD} void main(){ oI=vec4(0.); if(${high ? 'wp.y<8.1||abs(wp.x)>8.7' : 'wp.y>8.1||length(wp)>13.1'}) discard; vec2 q=wp-uO; float a=0.; vec3 c=uC.rgb; ${FRAG[kind]} oC=vec4(c,clamp(a,0.,1.)*uC.a); }` }); const M = new T.Mesh(this.g, m); M.renderOrder = 2; this.G.fx.world.add(M); return M; }
  // kind, place, r how far it reaches, h how wide, c colour with strength. The caller sets k (0 to 1, how close the blow is) and may move it
  add(kind, o) { const u = this.uni(o), d = { kind, u, t: 0, on: 1, x: o.x || 0, y: o.y || 0, r: o.r, yaw: o.yaw || 0, a: o.c?.[3] ?? 1, life: o.life, fade: o.fade ?? .16, out: o.out, M: [this.mesh(kind, u, 0)] }; if (WHOLE[kind] || o.both || d.y + o.r > 8) d.M.push(this.mesh(kind, u, 1)); this.L.add(d); this.lay(d); return d; }
  lay(d) { const u = d.u, W = WHOLE[d.kind], s = W ? 16 : d.r * (d.kind === 'moth' ? 1.4 : 1) + .2; u.uO.value.set(d.x, d.y); u.uYaw.value = d.yaw; u.uR.value = d.r; if (!W && d.M.length < 2 && d.y + d.r > 8) d.M.push(this.mesh(d.kind, u, 1)); d.M.forEach((m, i) => { m.position.set(OX + (W ? 0 : d.x), W ? 0 : d.y, i ? HALL.high + UP + .03 : UP + .025); m.scale.set(s, s, 1); }); }
  // the mark goes: at once, or with a bright moment when the blow has landed
  end(d, hit) { if (!d || !d.on) return; d.on = 0; d.off = hit ? .22 : d.out || .12; d.hit = hit; d.t1 = 0; }
  drop(d) { this.L.delete(d); for (const m of d.M) { this.G.fx.world.remove(m); m.material.dispose(); } }
  tick(dt) {
    this.time.value += dt; if (this.kept && ++this.old > 6) { for (const m of this.kept) this.G.fx.world.remove(m); this.hold = this.kept; this.kept = null; }
    for (const d of [...this.L]) { d.t += dt; if (d.life && d.t > d.life && d.on) this.end(d); let a = d.a * Math.min(1, d.t / d.fade); if (!d.on) { d.t1 += dt; const u = d.t1 / d.off; if (u >= 1) { this.drop(d); continue; } a *= d.hit ? 1.5 * (1 - u) : 1 - u; if (d.hit) d.u.uK.value = 1; } d.u.uC.value.w = a; this.lay(d); }
  }
  free() { for (const d of [...this.L]) this.drop(d); for (const m of [...(this.kept || []), ...(this.hold || [])]) { m.removeFromParent(); m.material.dispose(); } this.kept = this.hold = null; this.g.dispose(); }
}
// a thread of silk between two places: a thin bright line that hangs a little, always turned towards the eye
export class Thread {
  constructor(G, w = .05) { this.G = G; const n = this.n = 14, P = [], A = [], I = []; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { P.push(0, 0, 0); A.push(i / n, s); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(A, 2)); g.setIndex(I);
    const m = new T.ShaderMaterial({ ...both, depthTest: true, side: T.DoubleSide, uniforms: { uA: { value: new T.Vector3() }, uB: { value: new T.Vector3() }, uW: { value: w }, uSag: { value: .2 }, uT: { value: 0 }, uK: { value: 1 }, uC: { value: new T.Vector3(.93, .94, 1) } }, vertexShader: `in vec2 q; out vec2 p; uniform vec3 uA,uB; uniform float uW,uSag,uT; vec3 at(float u){ vec3 c=mix(uA,uB,u); c.z-=uSag*4.*u*(1.-u); c+=vec3(0.,.02,.03)*sin(u*19.+uT*9.)*4.*u*(1.-u); return c; } void main(){ p=q; vec3 c=at(q.x),d=at(min(1.,q.x+.04))-at(max(0.,q.x-.04)); vec4 v=viewMatrix*vec4(c,1.); vec3 e=(viewMatrix*vec4(d,0.)).xyz; vec2 nn=normalize(vec2(-e.y,e.x)+1e-5); v.xy+=nn*q.y*uW; gl_Position=projectionMatrix*v; }`, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 p; uniform float uK,uT; uniform vec3 uC; void main(){ oI=vec4(0.); float e=1.-abs(p.y),s=.75+.25*sin(p.x*60.+p.y*3.-uT*12.); oC=vec4(mix(vec3(.40,.38,.60),uC*s*1.15,smoothstep(.12,.42,e)),uK*smoothstep(0.,.12,e)); }` });
    this.m = new T.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 3; G.fx.world.add(this.m); }
  set(a, b, sag, t, k = 1) { const u = this.m.material.uniforms; u.uA.value.set(a.x, a.y, a.z); u.uB.value.set(b.x, b.y, b.z); u.uSag.value = sag; u.uT.value = t; u.uK.value = k; } tint(r, g, b) { this.m.material.uniforms.uC.value.set(r, g, b); }
  free() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}

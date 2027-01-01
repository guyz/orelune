// What is drawn on the floor of the Drowned Hall: where the bird will strike, where its feathers come down, how far the fire keeps the dark away.
// Every mark lies twice, on the water and on the ring walk, which is a little higher. Danger is cold white with a touch of violet, help is warm.
import * as T from '../../../vendor/three.module.js';
import { HALL } from './fight.js';
import { OX } from './hall.js';
const EDGE = 13.36, PIL = HALL.pillars.map(p => new T.Vector3(p.x, p.y, p.r));
const HEAD = `vec2 v2(vec2 q){ q=vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))); return fract(sin(q)*43758.5453); } float vn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(v2(i).x,v2(i+vec2(1.,0.)).x,f.x),mix(v2(i+vec2(0.,1.)).x,v2(i+vec2(1.,1.)).x,f.x),f.y); }
  float behind(vec2 a,vec2 b,float w){ vec2 d=b-a; float l=length(d)+1e-4; d/=l; float s=0.; for(int i=0;i<6;i++){ vec2 q=uPil[i].xy-a; float f=dot(q,d); float e=uPil[i].z+.05-abs(q.x*d.y-q.y*d.x); s=max(s,smoothstep(0.,w,e)*step(0.,f)*step(f,l-.1)); } return s; }`;
// a thin uneven border like a brush line: e is the distance from the edge in units, positive inside
const LINE = `float line(float e,vec2 q){ float n=vn(q*3.1+uSeed)*.05; return smoothstep(.0,.03,e-n*.4)*smoothstep(.17,.10,e+n); }`;
const FRAG = {
  // a circle that fills from the middle
  circle: `float r=length(q),e=uR-r; a=.13+.30*step(r,uR*uK)+.10*smoothstep(uR*.4,uR,r); a=max(a,.95*line(e,wp)); a*=smoothstep(0.,.02,e);`,
  // the line of the beak, filling from the bird outward, with a point at its end
  lane: `float s=sin(uYaw),k=-cos(uYaw),f=q.x*s+q.y*k,g=abs(q.x*k-q.y*s),tip=uR-1.1,w=uH*(f>tip?max(0.,1.-(f-tip)/1.1):1.); float e=min(w-g,min(f+.4,uR-f)); a=.13+.34*step(f,uR*uK); a+=.16*smoothstep(.55,.95,fract(f*.55-uTime*1.7))*smoothstep(.0,.3,e); a=max(a,.95*line(e*1.05,wp)); a*=smoothstep(0.,.02,e);`,
  // the reach of the wing
  cone: `float r=length(q),y=atan(q.x,-q.y)-uYaw; y=abs(atan(sin(y),cos(y))); float e=min(uR-r,(uH-y)*r); a=.12+.30*step(r,uR*uK)+.12*smoothstep(uR*.5,uR,r); a=max(a,.95*line(e,wp)); a*=smoothstep(0.,.02,e)*(1.-.92*behind(uO,wp,.12));`,
  // quills will fly everywhere. Behind the pillars the floor stays dark
  storm: `float r=length(q),b=behind(uO,wp,.16),an=atan(q.y,q.x); float st=smoothstep(.62,.95,vn(vec2(an*15.,r*.55-uTime*(1.5+4.*uK)))); a=(.13+.17*uK+.24*st*smoothstep(1.,4.,r))*(1.-b)*smoothstep(uR+.6,uR-1.5,length(wp)); float eb=smoothstep(.0,.35,b)*smoothstep(1.,.65,b); a=max(a,.60*eb*smoothstep(uR+.4,uR-.8,length(wp)));`,
  // several have to stand in it: one part of the ring lights up for each. The inner circle closes until the feather lands
  feather: `float r=length(q),an=fract(atan(q.x,q.y)/6.28318+.5),n=an*uN,i=floor(n),g=min(fract(n),1.-fract(n))*6.28318/uN*uR; float on=step(i+.5,uF),e=uR-r; float seg=smoothstep(.0,.03,e)*smoothstep(.36,.30,e)*smoothstep(.10,.16,g); vec3 warm=vec3(1.,.76,.36); float full=step(uN-.5,uF); a=.13+.10*full; c=mix(c,warm,full); a=max(a,seg*(on>.5?.98:.42)); c=mix(c,mix(uC.rgb,warm,on),step(.05,seg)); float k=uR*(1.-uK)*.94; a=max(a,.75*smoothstep(.10,.04,abs(r-k))*step(r,uR-.36)); a*=smoothstep(0.,.02,e);`,
  // where the light holds
  lit: `float r=length(q),n=vn(wp*.9+vec2(uTime*.25,0.))*.3,e=uR-r; a=.30*smoothstep(0.,uR*.9,e)+.16*step(0.,e); a=max(a,.62*smoothstep(.0,.03,e-n*.15)*smoothstep(.20,.06,e)); a*=step(0.,e);`,
  // a patch that grows bright and goes
  glow: `float r=length(q)/uR; a=pow(max(0.,1.-r),1.5);`,
};
const vert = `out vec2 wp; void main(){ vec4 w=modelMatrix*vec4(position,1.); wp=w.xy-vec2(${OX}.,0.); gl_Position=projectionMatrix*viewMatrix*w; }`;
const both = { glslVersion: T.GLSL3, transparent: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, depthWrite: false };
const UNI = 'uniform float uK,uTime,uR,uYaw,uH,uN,uF,uSeed; uniform vec2 uO; uniform vec4 uC; uniform vec3 uPil[6];';
// rings on the water: two thin unbroken lines. The game's own ring turns and has gaps, which looks like a sign to stand in
export const rings = fx => { fx.kinds.denring ||= () => { const m = fx.kinds.wave(); m.fragmentShader = m.fragmentShader.replace(/(vec3 c=uC\.rgb;)[^]*(oC=vec4\(c,a\*uC\.a\);)/, '$1 float r=length(p),e=max(fwidth(r)*1.2,.012); a=smoothstep(.93-e,.945,r)*smoothstep(.975+e,.96,r); a=max(a,.55*smoothstep(.70-e,.715,r)*smoothstep(.745+e,.73,r)); $2').replace('uniform vec4 uC;', 'uniform vec4 uC; uniform float uDim;').replace('a*uC.a', 'a*uC.a*clamp(uDim*2.6,.16,.85)'); return m; }; };
export class Marks {
  constructor(G) { this.G = G; this.g = new T.PlaneGeometry(2, 2); this.L = new Set(); this.time = { value: 0 }; this.pil = { value: PIL }; this.wg = null; this.kept = Object.keys(FRAG).map(k => { const m = this.mesh(k, this.uni({ r: 1 }), 0); m.position.set(OX, 0, -40); m.frustumCulled = false; return m; }); this.kept.push(this.waveMesh({ x: 0, y: 0, r: 1 })); this.old = 0; }
  uni(o) { return { uK: { value: 0 }, uTime: this.time, uR: { value: o.r || 1 }, uYaw: { value: o.yaw || 0 }, uH: { value: o.h || 1 }, uN: { value: o.n || 3 }, uF: { value: 0 }, uSeed: { value: Math.random() * 9 }, uO: { value: new T.Vector2(o.x || 0, o.y || 0) }, uC: { value: new T.Vector4(...(o.c || [.86, .84, 1, 1])) }, uPil: this.pil }; }
  mesh(kind, u, high) { const m = new T.ShaderMaterial({ ...both, uniforms: u, vertexShader: vert, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 wp; ${UNI} ${HEAD} ${LINE} void main(){ oI=vec4(0.); if(length(wp)${high ? '<' : '>'}${EDGE}) discard; vec2 q=wp-uO; float a=0.; vec3 c=uC.rgb; ${FRAG[kind]} oC=vec4(c,clamp(a,0.,1.)*uC.a); }` }); const M = new T.Mesh(this.g, m); M.renderOrder = 2; this.G.fx.world.add(M); return M; }
  // kind, place, r how far it reaches, h how wide, c colour with strength. The caller sets k (0 to 1, how close the blow is) and may move it
  add(kind, o) { const u = this.uni(o), d = { kind, u, t: 0, on: 1, w: 0, x: o.x, y: o.y, r: o.r, yaw: o.yaw || 0, a: o.c?.[3] ?? 1, life: o.life, fade: o.fade ?? .16, rise: o.rise, M: [this.mesh(kind, u, 0)] }; if (kind === 'storm' || Math.hypot(o.x, o.y) + o.r > EDGE) d.M.push(this.mesh(kind, u, 1)); this.L.add(d); this.lay(d); return d; }
  lay(d) { const u = d.u, s = d.kind === 'storm' ? 16 : d.r + .2, x = d.kind === 'storm' ? 0 : d.x, y = d.kind === 'storm' ? 0 : d.y; u.uO.value.set(d.x, d.y); u.uYaw.value = d.yaw; u.uR.value = d.r; d.M.forEach((m, i) => { m.position.set(OX + x, y, i ? HALL.walk + .035 : HALL.wet + .03); m.scale.set(s, s, 1); }); }
  // the mark goes: at once, or with a bright moment when the blow has landed
  end(d, hit) { if (!d || !d.on) return; d.on = 0; d.off = hit ? .22 : .12; d.hit = hit; d.t1 = 0; }
  drop(d) { this.L.delete(d); for (const m of d.M) { this.G.fx.world.remove(m); m.material.dispose(); } }
  // a wave: a low ridge of water that runs outward, with foam on its crest. It breaks at the pillars
  waveMesh(w) {
    if (!this.wg) { const n = 120, R = [-1, -.55, -.2, 0, .18, .5, 1], P = [], I = []; for (let i = 0; i <= n; i++) for (const q of R) P.push(i / n * Math.PI * 2, q, 0); for (let i = 0; i < n; i++) for (let j = 0; j < R.length - 1; j++) { const a = i * R.length + j, b = a + R.length; I.push(a, b, a + 1, b, b + 1, a + 1); } this.wg = new T.BufferGeometry(); this.wg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); this.wg.setIndex(I); }
    const u = { ...this.uni({ x: w.x, y: w.y, r: w.r }), uA: { value: 1 } }, m = new T.ShaderMaterial({ ...both, side: T.DoubleSide, uniforms: u, vertexShader: `out vec2 wp; out float q; uniform vec2 uO; uniform float uR,uTime; void main(){ q=position.y; float an=position.x,h=.52*pow(max(0.,1.-abs(q)),.8)*(1.+.22*sin(an*13.+uTime*3.)+.14*sin(an*29.-uTime*5.)); vec2 d=vec2(cos(an),sin(an)); wp=uO+d*(uR+q*.62+.10*sin(an*9.+uTime*2.)); gl_Position=projectionMatrix*viewMatrix*vec4(wp.x+${OX}.,wp.y,${HALL.wet}+.02+h*smoothstep(.6,2.2,uR),1.); }`, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 wp; in float q; uniform float uA; ${UNI} ${HEAD} void main(){ oI=vec4(0.); if(length(wp)>${EDGE}) discard; float f=vn(wp*4.+uTime),s=1.-behind(uO,wp,.4); vec3 deep=vec3(.20,.42,.50),foam=vec3(.93,.97,1.); float k=smoothstep(.10,.34,q+.30*f)*smoothstep(.62,.30,q-.2*f); vec3 c=mix(deep,vec3(.52,.78,.84),smoothstep(-.8,.1,q)); c=mix(c,foam,k); float a=smoothstep(-1.,-.45,q)*smoothstep(1.,.62,q)*mix(.62,.97,k)*s*uA; oC=vec4(c,a); }` }); const M = new T.Mesh(this.wg, m); M.frustumCulled = false; M.renderOrder = 3; this.G.fx.world.add(M); return M;
  }
  tick(dt) {
    this.time.value += dt; if (this.kept && ++this.old > 6) { for (const m of this.kept) { this.G.fx.world.remove(m); this.hold = this.hold || []; this.hold.push(m); } this.kept = null; }
    for (const d of [...this.L]) { d.t += dt; if (d.life && d.t > d.life && d.on) this.end(d); let a = d.a * Math.min(1, d.t / d.fade); if (d.life && d.rise) { a = d.a * (1 - d.t / d.life); d.r += d.rise * dt; } if (!d.on) { d.t1 += dt; const u = d.t1 / d.off; if (u >= 1) { this.drop(d); continue; } a *= d.hit ? 1.5 * (1 - u) : 1 - u; if (d.hit) d.u.uK.value = 1; } d.u.uC.value.w = a; this.lay(d); }
  }
  free() { for (const d of [...this.L]) this.drop(d); for (const m of [...(this.kept || []), ...(this.hold || [])]) { m.removeFromParent(); m.material.dispose(); } this.kept = this.hold = null; this.g.dispose(); this.wg?.dispose(); }
}

// The ground of an open fight. It is measured once: where people can stand and how high it is. From that comes a small picture of heights,
// so that every mark, ring and wave lies on hills and hollows as they are. Nothing here belongs to one land, it works wherever W.z does.
import * as T from '../../../../vendor/three.module.js';
import { VIEW } from '../../../look.js';
import { LEAN } from '../../../shelf.js';
import { path } from './path.js';
const hyp = Math.hypot, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const SIZE = 19, N = 76; // the picture of heights reaches SIZE units each way and has N x N dots
const rest = () => new Promise(r => requestAnimationFrame(r));
export class Field {
  constructor(G) { this.G = G; this.x = this.y = this.z = 0; this.p = { x: 0, y: 0, z: 0 }; }
  // can somebody stand here, and is it on the same level as the place where it began
  open(x, y, z, r = .5) { const W = this.G.W; if (!W.free(x, y, r)) return false; const p = this.p; p.x = x; p.y = y; p.z = W.z(x, y, z); if (Math.abs(p.z - z) > 1.5) return false; W.slide(p, r); return hyp(p.x - x, p.y - y) < .12; }
  // looks for the best ground near a place: for two lines (long 9, half as wide), for a round one (1), or for the ring of a duel (2)
  find(x, y, round = 0) {
    const G = this.G, z0 = G.W.z(x, y, G.a.pos.z + .5), OPEN = new Map(), ok = (X, Y) => { const k = Math.round(X * 1.25) * 4096 + Math.round(Y * 1.25); let v = OPEN.get(k); if (v === undefined) { v = this.open(Math.round(X * 1.25) / 1.25, Math.round(Y * 1.25) / 1.25, z0) ? 1 : 0; OPEN.set(k, v); } return v; }; let best = null, w = -1;
    for (const r of [0, 2.4, 4.8, 7.2]) for (let i = 0; i < (r ? 8 : 1); i++) { const cx = x + Math.cos(i / 8 * TAU) * r, cy = y + Math.sin(i / 8 * TAU) * r; if (!ok(cx, cy)) continue; if (round) { let n = 0, k = 0; for (const q of round === 2 ? [1.2, 2.4, 3.6, 4.8, 6, 7] : [2, 4, 6, 8, 10, 12]) for (let j = 0; j < 12; j++) { const m = q < 9 ? 1.5 : .6; k += m; n += m * ok(cx + Math.cos(j / 12 * TAU) * q, cy + Math.sin(j / 12 * TAU) * q); } const s = n / k - r * .012; if (s > w) { w = s; best = { x: cx, y: cy, ang: 0, s: n / k }; } continue; }
      // the lines run slantwise through the picture where they can: then the fewest people hide behind others
      for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI, sx = Math.sin(a), sy = -Math.cos(a); let n = 0, k = 0, bad = 0; for (let f = -9.6; f <= 9.7; f += 1.2) for (let l = -4.8; l <= 4.9; l += 1.2) { const m = Math.abs(f) < 5 ? 1.6 : 1, o = ok(cx + sx * f + sy * l, cy + sy * f - sx * l); k += m; n += m * o; if (!o && Math.abs(f) < 6.5) bad++; } const s = n / k - bad * .012 - r * .012 + .07 * Math.abs(Math.sin(2 * a)); if (s > w) { w = s; best = { x: cx, y: cy, ang: a, s: n / k }; } } }
    return best || { x, y, ang: Math.PI / 2, s: 0 };
  }
  // the ring of a duel: a round place that is open all over, within some twenty steps of the user, and with a way there. x, y: where the two stand.
  // The nearest one wins, but a wide ring may be a little further than a narrow one. The training yard has a ring of its own. Gives { x, y, r } or null
  async ring(x, y) {
    const G = this.G, W = G.W, me = { x: G.a.pos.x, y: G.a.pos.y }, z0 = W.z(me.x, me.y, G.a.pos.z + .5), q = .8, FAR = 23, n = Math.ceil((FAR + 9) / q) * 2 + 1, h = n >> 1, B = new Uint8Array(n * n), SPOTS = W.zone === 'land' ? [[184, -1.4]] : []; let t = performance.now();
    for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) B[j * n + i] = this.open(me.x + (i - h) * q, me.y + (j - h) * q, z0) ? 1 : 0; if (performance.now() - t > (LEAN ? 1.6 : 2.4)) { await rest(); t = performance.now(); } }
    for (const k in G.people || {}) { const p = G.people[k]?.pos; if (!p || G.people[k].person) continue; const i = Math.round((p.x - me.x) / q) + h, j = Math.round((p.y - me.y) / q) + h; if (i >= 0 && j >= 0 && i < n && j < n) B[j * n + i] = 0; } /* those who stand at their place and never step aside */
    const BAD = (G.foes || []).filter(f => !f.dead && f.a?.pos && hyp(f.a.pos.x - me.x, f.a.pos.y - me.y) < FAR + 16).map(f => f.a.pos), wild = (x, y, r) => { let k = 0; for (const q of BAD) if (hyp(q.x - x, q.y - y) < r + 6) k += 6; return k; }; /* wild animals take no part */ const O = []; for (let j = -11; j < 12; j++) for (let i = -11; i < 12; i++) { const d = hyp(i, j) * q; if (d < 8.6) O.push([d, i, j]); } O.sort((a, b) => a[0] - b[0]); const L = []; await rest(); t = performance.now();
    for (let j = 11; j < n - 11; j++) { for (let i = 11; i < n - 11; i++) { const X = (i - h) * q, Y = (j - h) * q, d = hyp(X, Y); if (d > FAR || !B[j * n + i]) continue; let c = 8.6; for (const [e, a, b] of O) if (!B[(j + b) * n + i + a]) { c = e; break; } const r = Math.min(6.8, c - .1); if (r < 3.9) continue; const cx = me.x + X, cy = me.y + Y; L.push({ x: cx, y: cy, r, w: Math.max(0, d - r + 1.6) + hyp(cx - x, cy - y) * .15 + (6.8 - r) * 4.5 + wild(cx, cy, r) - (SPOTS.some(s => hyp(s[0] - cx, s[1] - cy) < 4) ? 9 : 0) }); } if (performance.now() - t > 2.4) { await rest(); t = performance.now(); } }
    L.sort((a, b) => a.w - b.w); for (let i = 0, k = 0, last = null; i < L.length && k < 6; i++) { const c = L[i]; if (last && hyp(c.x - last.x, c.y - last.y) < 3) continue; last = c; k++; const w = path(G, me, c, .42); if (w) { const P = [me, ...w, c]; let l = 0; for (let j = 1; j < P.length; j++) l += hyp(P[j].x - P[j - 1].x, P[j].y - P[j - 1].y); if (l < hyp(c.x - me.x, c.y - me.y) * 1.5 + 8) return c; } await rest(); }
    return null;
  }
  // measures the ground a few rows in each picture
  async survey(x, y) {
    const W = this.G.W, z0 = this.z = W.z(x, y, this.G.a.pos.z + .5); this.x = x; this.y = y; const A = new Uint16Array(N * N * 2), half = T.DataUtils.toHalfFloat, H = this.h = new Float32Array(N * N), D = this.on = new Uint8Array(N * N); let t = performance.now();
    for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) { const X = x + ((i + .5) / N * 2 - 1) * SIZE, Y = y + ((j + .5) / N * 2 - 1) * SIZE, z = W.z(X, Y, z0), k = j * N + i, ok = isFinite(z) && Math.abs(z - z0) < 3.4; H[k] = ok ? z - z0 : 0; A[k * 2] = half(H[k]); const on = ok && this.open(X, Y, z0, .1) ? 1 : 0; A[k * 2 + 1] = half(on); D[k] = on; } if (performance.now() - t > (LEAN ? 1.6 : 2.4)) { await rest(); t = performance.now(); } }
    const m = this.map = new T.DataTexture(A, N, N, T.RGFormat, T.HalfFloatType); m.minFilter = m.magFilter = T.LinearFilter; m.needsUpdate = true; return this;
  }
  // the height of a place in the field, told from its middle
  up(x, y) { return this.G.W.z(this.x + x, this.y + y, this.z + 1); }
  // where people wade, the picture ends at the water, and the sea rises and falls
  water() { const w = this.G.W.place?.f?.wet; return w === undefined ? -999 : w + .05; }
  top(x, y) { const z = this.up(x, y), w = this.water(); return w > z && w - z < 2.5 ? w : z; }
  // is this a place to stand on. Outside of the measured picture nobody knows, so the game's own walls count there
  firm(x, y) { const i = Math.floor((x / SIZE + 1) / 2 * N), j = Math.floor((y / SIZE + 1) / 2 * N); return i < 0 || j < 0 || i >= N || j >= N ? 1 : this.on[j * N + i]; }
  // nobody walks through a tent, and nobody is pushed over an edge
  slide(m, r = .36) { const p = this.p; p.x = this.x + m.x; p.y = this.y + m.y; p.z = this.G.W.z(p.x, p.y, this.z + .6); this.G.W.slide(p, r); m.x = p.x - this.x; m.y = p.y - this.y; if (this.firm(m.x, m.y)) { m.gx = m.x; m.gy = m.y; return; } if (m.gx === undefined) return; if (this.firm(m.x, m.gy)) m.y = m.gy; else if (this.firm(m.gx, m.y)) m.x = m.gx; else { m.x = m.gx; m.y = m.gy; } }
  free() { this.map?.dispose(); this.map = null; }
}
// ---------- what is drawn on the ground ----------
const HEAD = `vec2 v2(vec2 q){ q=vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))); return fract(sin(q)*43758.5453); } float vn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(v2(i).x,v2(i+vec2(1.,0.)).x,f.x),mix(v2(i+vec2(0.,1.)).x,v2(i+vec2(1.,1.)).x,f.x),f.y); }
  float line(float e,vec2 q){ float n=vn(q*3.1+uSeed)*.05; return smoothstep(.0,.03,e-n*.4)*smoothstep(.17,.10,e+n); }`;
const KIND = {
  // danger fills from where the blow comes from. When it is full the blow falls
  circle: `float r=length(q),e=uR-r; a=.13+.30*step(r,uR*uK)+.10*smoothstep(uR*.4,uR,r); a=max(a,.95*line(e,q)); a*=smoothstep(0.,.02,e);`,
  ring: `float r=length(q),e=min(uR-r,r-uH),m=mix(uH,uR,uK); a=.13+.30*step(r,m); a=max(a,.95*line(e,q)); a*=smoothstep(0.,.02,e);`,
  lane: `float s=sin(uYaw),k=-cos(uYaw),f=q.x*s+q.y*k,g=abs(q.x*k-q.y*s),tip=uR-1.1,w=uH*(f>tip?max(0.,1.-(f-tip)/1.1):1.); float e=min(w-g,min(f+.4,uR-f)); a=.13+.34*step(f,uR*uK); a+=.16*smoothstep(.55,.95,fract(f*.55-uTime*1.7))*smoothstep(.0,.3,e); a=max(a,.95*line(e*1.05,q)); a*=smoothstep(0.,.02,e);`,
  cone: `float r=length(q),y=atan(q.x,-q.y)-uYaw; y=abs(atan(sin(y),cos(y))); float e=min(uR-r,(uH-y)*r); a=.12+.30*step(r,uR*uK)+.12*smoothstep(uR*.5,uR,r); a=max(a,.95*line(e,q)); a*=smoothstep(0.,.02,e);`,
  // the ray of heat: white in the middle
  beam: `float s=sin(uYaw),k=-cos(uYaw),f=q.x*s+q.y*k,g=abs(q.x*k-q.y*s)/uH; float n=vn(vec2(f*1.6-uTime*9.,g*3.)); a=smoothstep(1.15,.55,g+n*.3)*smoothstep(.6,1.6,f)*smoothstep(uR,uR-1.2,f)*uK; c=mix(c,vec3(1.,.96,.84),smoothstep(.62,.16,g+n*.25)); a*=.95;`,
  // work that somebody does here: the ring closes
  work: `float r=length(q),an=fract(atan(q.x,q.y)/6.28318+.5),e=uR-r; float seg=smoothstep(.0,.03,e)*smoothstep(.26,.20,e); a=.10*step(0.,e)+seg*(an<uK?.98:.34); a*=smoothstep(0.,.02,e);`,
  // mud, or ground that burns
  mud: `float r=length(q)/uR,n=vn(q*2.2+uSeed),e=1.-r-n*.28; a=.80*smoothstep(0.,.05,e); c=mix(c*.72,c,smoothstep(.35,.38,vn(q*3.+uSeed+vec2(uTime*.12,0.)))); c=mix(c,c*1.7,smoothstep(.66,.70,vn(q*5.+uSeed)));`,
  glow: `float r=length(q)/uR; a=pow(max(0.,1.-r),1.5);`,
  // a wave that runs outward: a bright crest, and the ground behind it still stirred
  wave: `float r=length(q),d=r-uR,n=vn(vec2(atan(q.y,q.x)*9.,uTime*3.+uSeed))*.16; a=smoothstep(.30,.24,abs(d)+n*.5)*.95; a=max(a,.42*smoothstep(-1.5,-.1,d)*step(d,0.)*(.6+.4*vn(q*3.-uTime))); c=mix(c,vec3(1.),smoothstep(.16,.08,abs(d)+n*.4)*.7);`,
  // the ring of a duel, drawn with chalk by hand
  chalk: `float r=length(q),an=atan(q.y,q.x),n=vn(vec2(an*7.,r*2.)+uSeed),w=vn(vec2(an*2.5,3.)+uSeed); float d=abs(r-uR+.16+(w-.5)*.16); a=smoothstep(.085,.045,d+n*.03)*(.45+.55*smoothstep(.28,.5,vn(q*7.+uSeed))); a+=.10*smoothstep(.34,.0,d);`,
  // the shadow of something that falls from above
  shade: `float r=length(q)/uR; a=smoothstep(1.,.2,r)*.6*uK; c=vec3(.05,.03,.10);`,
};
export const paint = { glslVersion: T.GLSL3, transparent: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, depthWrite: false };
// the picture in depth is made a little nearer to the eye than the ground, or grass and small stones would cut holes into every mark
const lay = far => `vec4 lay(vec3 w){ vec4 a=projectionMatrix*viewMatrix*vec4(w,1.),b=projectionMatrix*viewMatrix*vec4(w+vec3(${VIEW.toArray().map(v => (v * far).toFixed(4)).join(',')}),1.); return vec4(a.xy,b.z/b.w*a.w,a.w); }`;
export const NEAR = lay(.26), MAP = `uniform sampler2D uMap; uniform vec3 uMid; uniform float uWet; vec2 ground(vec2 p){ vec2 g=texture(uMap,(p-uMid.xy)/${(SIZE * 2).toFixed(1)}+.5).rg; if(uWet>g.x&&uWet-g.x<2.5) g.x=uWet; return g; }`;
export class Marks {
  constructor(G, F) {
    this.G = G; this.F = F; this.L = new Set(); this.time = { value: 0 }; this.map = { value: F.map }; this.mid = { value: new T.Vector3(F.x, F.y, F.z) }; this.wet = { value: -99 }; const s = LEAN ? 22 : 34; this.g = new T.PlaneGeometry(2, 2, s, s); this.g9 = new T.PlaneGeometry(2, 2, 6, 6); this.mats = {}; this.spare = {};
    for (const k in KIND) { this.spare[k] = []; if (k !== 'chalk') this.spare[k].push(this.mesh(k)); } this.feet(24);
  }
  // In Umbrel and in the palace the floor is painted with thin sheets (lead plates, chalk) that come after everything solid. There the marks have to come after them, and so after the bodies too: they lie only a little nearer to the eye, or they would cover the shoes
  top(M) { if (!/umbrel|palace/.test(this.G.W.zone)) return M; const m = M.material; m.transparent = true; m.vertexShader = m.vertexShader.replace(NEAR, lay(.06)); M.renderOrder += 1; return M; }
  mesh(kind) {
    const u = { uMap: this.map, uMid: this.mid, uWet: this.wet, uK: { value: 0 }, uTime: this.time, uR: { value: 1 }, uYaw: { value: 0 }, uH: { value: 1 }, uSeed: { value: Math.random() * 9 }, uO: { value: new T.Vector2() }, uC: { value: new T.Vector4(.9, .9, 1, 1) } };
    const m = new T.ShaderMaterial({ ...paint, uniforms: u, vertexShader: `${MAP} ${NEAR} uniform vec2 uO; out vec2 q; out float on; void main(){ vec2 w=(modelMatrix*vec4(position,1.)).xy; q=w-uO; vec2 g=ground(w); on=g.y; gl_Position=lay(vec3(w,uMid.z+g.x+.07)); }`, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 q; in float on; uniform float uK,uTime,uR,uYaw,uH,uSeed; uniform vec4 uC; ${HEAD} void main(){ oI=vec4(0.); if(on<.45) discard; float a=0.; vec3 c=uC.rgb; ${KIND[kind]} oC=vec4(c,clamp(a,0.,1.)*uC.a); }` }), M = new T.Mesh(this.g, m); M.renderOrder = 2; M.frustumCulled = false; M.visible = false; this.G.fx.world.add(this.top(M)); M.u = u; return M;
  }
  // x and y from the middle of the field, r how far it reaches, h how wide (or the inner edge of a ring), c the colour with its strength
  add(kind, o) { const m = this.spare[kind].pop() || this.mesh(kind), d = { kind, m, u: m.u, t: 0, on: 1, yaw: 0, h: 1, a: o.c?.[3] ?? 1, fade: .16, ...o, k: o.k ?? 0 }; m.u.uC.value.set(...(o.c || [.9, .9, 1]).slice(0, 3), 0); m.visible = true; this.L.add(d); this.lay(d); return d; }
  lay(d) { const F = this.F, u = d.u, s = (d.kind === 'wave' ? d.r + .6 : d.r) + .2; u.uO.value.set(F.x + d.x, F.y + d.y); u.uYaw.value = d.yaw; u.uR.value = d.r; u.uH.value = d.h; u.uK.value = d.k; d.m.position.set(F.x + d.x, F.y + d.y, F.z); d.m.scale.set(s, s, 1); }
  end(d, hit) { if (!d || !d.on) return; d.on = 0; d.off = hit ? .22 : .14; d.hit = hit; d.t1 = 0; }
  drop(d) { this.L.delete(d); d.m.visible = false; this.spare[d.kind].push(d.m); }
  // the rings at the feet, all in one drawing. The own side has a whole ring, the other side one that is cut into four, so nobody needs to tell two colours apart
  feet(n) {
    const g = this.fg = new T.InstancedBufferGeometry(); g.setAttribute('position', this.g9.attributes.position); g.setIndex(this.g9.index); this.fa = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.fc = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('at', this.fa); g.setAttribute('tint', this.fc); g.instanceCount = 0;
    const m = new T.ShaderMaterial({ ...paint, uniforms: { uMap: this.map, uMid: this.mid, uWet: this.wet, uTime: this.time }, vertexShader: `${MAP} ${NEAR} in vec4 at,tint; out vec2 q; out vec4 k; flat out float s; void main(){ q=position.xy*1.3; k=tint; s=at.w; vec2 w=at.xy+q*at.z; gl_Position=lay(vec3(w,uMid.z+ground(w).x+.05)); }`, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 q; in vec4 k; flat in float s; uniform float uTime; void main(){ oI=vec4(0.); float r=length(q),e=max(fwidth(r),.012),a=smoothstep(.80-e,.80+e,r)*smoothstep(1.+e,1.-e,r); float in1=smoothstep(1.,.3,r)*.30; vec3 c=k.rgb;
      if(s<.5){ float y=atan(q.y,q.x)/1.5708+.5; y=abs(fract(y)-.5); a*=smoothstep(.17,.21,y); a=max(a,.55*smoothstep(.62+e,.62,r)*smoothstep(.55-e,.55,r)*smoothstep(.17,.21,y)); } float w=smoothstep(1.20+e,1.12,r)*smoothstep(.98,1.02,r)*(s<.5?0.:1.); c=mix(c,vec3(.08,.05,.10),w*.8); a=max(max(a,in1*step(r,1.)),w*.45); oC=vec4(c,a*k.a); }` });
    const M = this.fm = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 1; this.G.fx.world.add(this.top(M)); this.fn = 0;
  }
  foot(x, y, r, own, c, a) { const i = this.fn; if (i >= this.fa.count) return; this.fn++; this.fa.array.set([x, y, r, own ? 1 : 0], i * 4); this.fc.array.set([c[0], c[1], c[2], a], i * 4); }
  tick(dt) {
    this.time.value += dt; this.wet.value = this.F.water() - this.F.z; this.fg.instanceCount = this.fn; this.fa.needsUpdate = this.fc.needsUpdate = true; this.fm.visible = this.fn > 0; this.fn = 0;
    for (const d of [...this.L]) { d.t += dt; if (d.life && d.t > d.life && d.on) this.end(d); let a = d.a * clamp(d.t / d.fade); if (!d.on) { d.t1 += dt; const u = d.t1 / d.off; if (u >= 1) { this.drop(d); continue; } a *= d.hit ? 1.5 * (1 - u) : 1 - u; if (d.hit) d.k = 1; } d.u.uC.value.w = Math.min(1, a); this.lay(d); }
  }
  free() { for (const d of [...this.L]) this.drop(d); for (const k in this.spare) for (const m of this.spare[k]) { m.removeFromParent(); m.material.dispose(); } this.fm.removeFromParent(); this.fm.material.dispose(); this.fg.dispose(); this.g.dispose(); this.g9.dispose(); }
}

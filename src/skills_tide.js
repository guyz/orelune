import * as T from '../vendor/three.module.js';
import { MOVES, clamp, lerp, damp, ss, wrap } from './rig.js';
import { U } from './look.js';
import { STREAK, EMBER } from './fx.js';
import { ARTS, K, LINK, G3, NOISE, OUT, TAU, V, busy, facing, flow, fly, full, hint, kit, lead, level, mg, nip, reachTo, roll, rr, say, sheetMat, small, solid, steam, tier, tilt, upright, water, yawTo, zAt } from './skills_climb.js';
import { brighten, brush, warm, warming } from './calling_kit.js';
// Tide Hook, from the cave on the Lamp Coast. Water winds round the lantern, flies over a line of foes as a hook and lands behind them.
// There it opens to both sides, comes back as a breaking wave with everything in it, and claps together in front of the hero.
// The ground stays wet: a heavy blow on one foe runs through the water to the others, and frost turns the whole puddle to ice.
// Everything runs by its own clock in tick(), so a hero who is struck or rolls away leaves a wave that still comes to its end.
const LONG = 7.2, NEAR = 1.75, GO = .20, FLY = .17, OPEN = .08, PULL = .42, TEAL = [.42, .86, .90], FOAM = [.86, 1, 1];
export const SKILLS = [{ id: 'tidehook', name: 'Tide Hook', cost: 15, cd: 7, found: 'Lies in a cave on the Lamp Coast', text: 'You throw a hook of sea water over your foes. It comes back as a wave, drags them together and leaves wet ground. There a heavy blow or frost on one foe reaches all the others.' }];
// ---------- what the body does ----------
const REST = { g: [-.36, -.19, 1.04], ax: [-.02, .02, 1] };
const M = {
  // the lantern dips to the ground and draws the water up, swings behind the back, and the whole body throws it over
  tide: { dur: .72, hit: [.50, .56], keys: [
    K(0, { ...REST, lh: [.24, -.16, 1.02] }),
    K(.15, { g: [-.26, -.38, .88], ax: [-.42, -.84, -.02], ch: [.32, 0, .20], sp: [.22, 0, .12], hr: [.12, 0, .06], hd: [-.16, 0, 0], hip: [-.02, .02, -.30], two: 1, lh: [-.02, -.24, .92], fL: [.05, -.26, 0], fR: [-.05, .20, 0], pt: [.35, 0, 0] }, 'out'),
    K(.30, { g: [-.42, -.02, 1.06], ax: [-.90, .22, .16], ch: [-.04, 0, -.50], sp: [-.02, 0, -.28], hr: [0, 0, -.22], hd: [-.04, 0, .34], hip: [-.03, .07, -.20], two: 1, lh: [-.14, -.18, 1.02], fL: [.04, -.22, 0], fR: [-.05, .22, 0] }, 'io'),
    K(.43, { g: [-.30, .06, 1.46], ax: [-.46, .70, .52], ch: [-.30, 0, -.42], sp: [-.18, 0, -.22], hr: [-.04, 0, -.16], hd: [-.10, 0, .26], hip: [-.02, .10, -.04], two: 1, lh: [-.10, -.14, 1.30], fL: [.03, -.24, .05], fR: [-.04, .20, 0], pt: [0, -.2, 0] }, 'out'),
    K(.53, { g: [-.12, -.46, 1.24], ax: [.02, -.98, .22], ch: [.38, 0, .16], sp: [.26, 0, .10], hr: [.10, 0, .08], hd: [-.18, 0, 0], hip: [0, -.15, -.25], two: 1, lh: [-.10, -.16, 1.18], fL: [.04, -.42, 0], fR: [-.04, .28, .03], pt: [.6, 0, 0] }, 'in'),
    K(.70, { g: [-.08, -.47, 1.10], ax: [.12, -.99, .06], ch: [.42, 0, .22], sp: [.28, 0, .14], hr: [.12, 0, .10], hd: [-.22, 0, 0], hip: [0, -.17, -.29], two: 1, lh: [-.10, -.17, 1.09], fL: [.04, -.42, 0], fR: [-.04, .30, .03], pt: [.65, 0, 0] }, 'out'),
    K(1, { g: [-.08, -.46, 1.08], ax: [.12, -.98, .10], ch: [.38, 0, .20], sp: [.26, 0, .12], hr: [.12, 0, .08], hd: [-.22, 0, 0], hip: [0, -.15, -.29], two: 1, lh: [-.10, -.16, 1.05], fL: [.04, -.42, 0], fR: [-.04, .30, .03], pt: [.6, 0, 0] })] },
  // both hands draw it home, hip first, and the foot of the staff comes down as the wave claps together
  tidehaul: { dur: .92, hit: [.60, .66], keys: [
    K(0, { g: [-.08, -.46, 1.08], ax: [.12, -.98, .10], two: 1, lh: [-.10, -.16, 1.05], hip: [0, -.15, -.29], fL: [.04, -.42, 0], fR: [-.04, .30, .03] }),
    K(.13, { g: [-.14, -.40, 1.12], ax: [.10, -.92, .34], ch: [.10, 0, .10], sp: [.06, 0, .06], hr: [.02, 0, 0], hd: [-.10, 0, 0], hip: [0, .06, -.32], two: 1, lh: [-.17, -.13, 1.02], fL: [.05, -.46, 0], fR: [-.05, .20, 0], pt: [.1, .3, 0] }, 'out'),
    K(.36, { g: [-.24, -.14, 1.14], ax: [.02, -.76, .62], ch: [-.20, 0, -.18], sp: [-.12, 0, -.10], hr: [-.05, 0, -.10], hd: [.06, 0, .14], hip: [0, .17, -.34], two: 1, lh: [-.24, .06, .96], fL: [.05, -.44, 0], fR: [-.05, .30, 0], pt: [0, .4, 0] }, 'io'),
    K(.52, { g: [-.28, .02, 1.40], ax: [-.10, -.10, .99], ch: [-.32, 0, -.26], sp: [-.20, 0, -.14], hr: [-.06, 0, -.12], hd: [.02, 0, .16], hip: [0, .14, -.14], two: 1, lh: [-.25, .05, 1.10], fL: [.04, -.34, .02], fR: [-.05, .28, 0], pt: [0, .2, 0] }, 'out'),
    K(.61, { g: [-.26, -.28, 1.00], ax: [-.04, .06, 1], ch: [.24, 0, .04], sp: [.16, 0, .02], hr: [.08, 0, 0], hd: [-.20, 0, 0], hip: [0, -.02, -.30], two: 1, lh: [-.25, -.30, .70], fL: [.05, -.28, 0], fR: [-.05, .20, 0], pt: [.4, 0, 0] }, 'in'),
    K(.78, { g: [-.28, -.27, 1.02], ax: [-.04, .05, 1], ch: [.18, 0, .04], sp: [.12, 0, .02], hr: [.06, 0, 0], hd: [-.16, 0, 0], hip: [0, -.02, -.24], two: .8, lh: [-.20, -.30, .76], fL: [.04, -.24, 0], fR: [-.04, .18, 0], pt: [.3, 0, 0] }, 'out'),
    K(1, { ...REST, hip: [0, 0, -.03], lh: [.26, -.16, 1.02] })] },
};
for (const m of Object.values(M)) full(m.keys);
Object.assign(MOVES, M);
// ---------- water ----------
const VERT = `in vec3 aux; out vec3 q,w; void main(){ q=aux; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const TONE = `const vec3 INK=vec3(.030,.085,.135),DEEP=vec3(.055,.205,.290),MID=vec3(.110,.385,.465),LIT=vec3(.330,.690,.720),FOAM=vec3(.900,1.020,1.010),SHADE=vec3(.560,.790,.830);`;
// the rope. q: metres from the lantern, share of the way round, how much it faces the eye
const ROPE = `${OUT} in vec3 q,w; uniform float uTime,uE,uDim; ${NOISE} ${TONE} void main(){ float s=q.x*1.7-uTime*6.,n=fb(vec2(s,q.y*5.)),m=v2(vec2(s*2.7,q.y*11.)); if(uE>0.&&n*.7+m*.3<uE*1.15) discard; float f=q.z+(n-.5)*.62; vec3 c=MID; if(f<.42) c=DEEP; if(f>.74) c=LIT; if(n>.66) c=m>.40?FOAM:SHADE; if(q.z>.55&&m>.74) c=FOAM*1.12; if(q.z<.20) c=INK; oC=vec4(c*(uDim*.55+.45),1.); oI=vec4(.5,.5,.31,.25); }`;
// the wave. q: from one end to the other -1..1, from its back over the crest to the lip 0..1, a number for the column
const WAVE = `${OUT} in vec3 q,w; uniform float uTime,uE,uS,uDim; ${NOISE} ${TONE} void main(){ float x=q.x,v=q.y,t=uTime,n=fb(vec2(x*3.1+uS,v*2.3-t*2.4)),m=v2(vec2(x*10.+uS,v*7.-t*6.5)),e=1.-abs(x);
 float lip=v-(.93+(n-.5)*.46+(m-.5)*.16),end=.015+.09*n*n-e,gone=uE*1.25-(n*.66+m*.34+.12*v),k=max(max(lip,end),uE>0.?gone:-1.); if(k>0.) discard;
 vec2 g=vec2(x*4.2+uS+(v2(vec2(v*2.6-t,x*3.+uS))-.5)*.9,v*1.5-t*1.7); float r1=abs(v2(g*vec2(1.6,.8))-.5),r2=abs(v2(g*vec2(3.7,1.3)+11.)-.5),b=v+(n-.5)*.34; vec3 c=b<.26?DEEP:b<.52?MID:mix(MID,LIT,.45); if(n<.37&&b>.26) c=DEEP; if(r1<.045+.05*v) c=LIT; if(r2<.030+.06*v*v) c=SHADE;
 float f=v+(n-.5)*.62+(m-.5)*.14; if(f>.52) c=SHADE; if(f>.58) c=FOAM; if(f>.58&&r2<.07) c=SHADE; float foot=v+(m-.5)*.12+(n-.5)*.16; if(foot<.10) c=m>.42?FOAM:SHADE; float tip=abs(x)+(n-.5)*.34+(m-.5)*.10; if(tip>.74) c=SHADE; if(tip>.80) c=FOAM; if(k>-.030) c=mix(INK,DEEP,step(.74,tip)); oC=vec4(c*(uDim*.55+.45),1.); oI=vec4(.5,.5,.32,.25); }`;
// wet ground. q: across -1..1, along 0..1, 1 where there is ground. uP: half width, length, how it lies, a number. uK: wet from here on, uE: how dry, uS: how far the ice has grown, uQ: where the ice began, its own clock. uA: a spark in the water: from where, how far it has run, how strong
const WET = `${TONE} void main(){ oI=vec4(0.); if(q.z<.5) discard; vec2 wp=w+vec2(v2(w*1.4+uP.w),v2(w*1.4+uP.w+31.))*1.1; float n=fb(wp*.9+uP.w),m=v2(wp*3.9+uP.w),a; vec2 g=vec2(abs(q.x)*uP.x,abs(q.y-.5)*uP.y); float d=length(vec2(g.x,max(0.,g.y-(uP.y*.5-uP.x))))/uP.x,h=d*.86+(n-.5)*.70+(m-.5)*.06+uE*1.05+smoothstep(.72,1.,max(abs(q.x),abs(q.y-.5)*2.))*.55; if(h>.80||q.y<uK+(n-.5)*.10) discard;
 vec3 c=vec3(.030,.070,.105); a=h>.765?.24:.44; float t=uTime;
 if(h<.47){ float r=v2(w*1.5+vec2(t*.20,-t*.16)),s=v2(vec2(w.x*1.1+t*.30,w.y*4.4)); c=r>.52?vec3(.170,.375,.450):vec3(.105,.255,.335); a=.80; if(s>.71){ c=vec3(.560,.790,.830); a=.88; } if(s>.80){ c=vec3(.93,1.03,1.02); a=.95; } } if(abs(h-.47)<.018){ c=vec3(.46,.72,.77); a=.85; }
 if(q.y<uK+.16+(n-.5)*.10&&uK>.01){ float l=abs(v2(wp*2.9+uTime*.6)-.5),z=(q.y-uK)/.16; if(l<.13*(1.-z)+.02||q.y<uK+.02+(n-.5)*.10){ c=l<.05?FOAM:SHADE; a=.95; } }
 if(uS>0.&&length(w-uQ.xy)<uS*(uP.y+1.)+(n-.5)*1.4&&h<.72){ vec2 e0=w*1.25,i=floor(e0),f=fract(e0); float A=9.,B=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 e=vec2(x,y),o=vec2(h2(i+e),h2(i+e+57.))*.8+.1; float D=length(e+o-f); if(D<A){B=A;A=D;id=h2(i+e+3.);}else if(D<B)B=D; } float gap=B-A; c=id>.62?vec3(.66,.86,1.02):id>.28?vec3(.52,.75,.96):vec3(.42,.66,.90); if(v2(vec2(w.x*2.+id*9.,w.y*6.))>.72) c=vec3(.92,1.05,1.14); if(gap<.045) c=vec3(1.05,1.16,1.22); a=.93; if(h>.68||length(w-uQ.xy)>uS*(uP.y+1.)+(n-.5)*1.4-.16) c=vec3(1.05,1.15,1.20); }
 if(uA.w>0.&&h<.78){ float r=length(w-uA.xy),b=1.-smoothstep(.1,1.5,abs(r-uA.z)),l=abs(v2(w*2.7+uP.w+3.)-.5)+.45*abs(v2(w*6.3+uP.w)-.5); if(l<.050*b*uA.w){ c=vec3(1.75,1.62,1.10); a=1.; } else if(l<.105*b*uA.w){ c=vec3(.55,1.15,1.30); a=1.; } }
 oC=vec4(c*(uDim*.6+.4),a); }`;
const solidMat = f => new T.ShaderMaterial({ ...G3, side: T.DoubleSide, uniforms: { uTime: U.uTime, uDim: U.uDim, uE: { value: 0 }, uS: { value: 0 } }, vertexShader: VERT, fragmentShader: f });
const grid = (nu, nv) => { const g = new T.BufferGeometry(), n = (nu + 1) * (nv + 1), I = [], P = new T.BufferAttribute(new Float32Array(n * 3), 3), X = new T.BufferAttribute(new Float32Array(n * 3), 3); for (const b of [P, X]) b.setUsage(T.DynamicDrawUsage); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; I.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); } g.setAttribute('position', P); g.setAttribute('aux', X); g.setIndex(I); return { g, P, X }; };
const RN = 46, RM = 10, WN = 44, PN = 38, PM = 13, PROFILE = [[-1.35, 0], [-.98, .07], [-.66, .26], [-.42, .52], [-.22, .76], [-.02, .93], [.18, 1.0], [.38, .97], [.54, .86], [.62, .69], [.58, .52], [.46, .40]], WM = PROFILE.length - 1;
const top = (G, x, y, z) => water(G, x, y, z) ?? zAt(G, x, y, z); // on open water the wave runs over the water
const _a = V(), _b = V(), _d = V(), _n = V(), _e = V(), _f = V();
class Rope { // a round body of water along a line of points, thick or thin where the line says so
  constructor(G) { const q = grid(RM, RN); Object.assign(this, q); this.m = new T.Mesh(q.g, solidMat(ROPE)); this.m.frustumCulled = false; this.m.visible = false; G.S.add(this.m); warm(this.m); this.L = Array.from({ length: RN + 1 }, () => ({ p: V(), r: 0 })); }
  set(e = 0) { // the points are in this.L
    const L = this.L, P = this.P, X = this.X, back = _f.crossVectors(U.uRt.value, U.uUp.value).normalize(); let s = 0; _n.copy(U.uUp.value); for (let j = 0; j <= RN; j++) { const c = L[j], a = L[Math.max(0, j - 1)].p, b = L[Math.min(RN, j + 1)].p; if (j) s += c.p.distanceTo(a); _d.copy(b).sub(a); if (_d.lengthSq() < 1e-8) _d.set(0, 0, 1); _d.normalize(); _n.addScaledVector(_d, -_n.dot(_d)); if (_n.lengthSq() < 1e-6) _n.set(_d.z, 0, -_d.x); _n.normalize(); _e.crossVectors(_d, _n); for (let i = 0; i <= RM; i++) { const q = i / RM * TAU, x = Math.cos(q), y = Math.sin(q), nx = _n.x * x + _e.x * y, ny = _n.y * x + _e.y * y, nz = _n.z * x + _e.z * y, k = j * (RM + 1) + i, w = c.r * (1 + .16 * Math.sin(s * 9 - U.uTime.value * 26 + q * 2)); P.setXYZ(k, c.p.x + nx * w, c.p.y + ny * w, c.p.z + nz * w); X.setXYZ(k, s, i / RM, Math.abs(nx * back.x + ny * back.y + nz * back.z)); } } P.needsUpdate = X.needsUpdate = true; this.m.material.uniforms.uE.value = e; this.m.visible = e < 1;
  }
}
class Surf { // the breaking wave: a wall with a crest that leans over, its two ends reaching forward like arms
  constructor(G) { const q = grid(WN, WM); Object.assign(this, q); this.m = new T.Mesh(q.g, solidMat(WAVE)); this.m.frustumCulled = false; this.m.visible = false; G.S.add(this.m); warm(this.m); this.on = 0; }
  open(w) { Object.assign(this, w); this.on = 1; this.e = 0; this.t = 0; this.m.material.uniforms.uS.value = rr(0, 30); }
  set(G) { // x, y: the middle of its foot. dx, dy: where it goes. w: half its width, h: its height, curl: how far the crest has come over
    const { x, y, z, dx, dy, w, h, curl, e } = this, P = this.P, X = this.X, sx = -dy, sy = dx, t = G.time; for (let i = 0; i <= WN; i++) { const u = i / WN * 2 - 1, c = u * w, f = u * u * w * .62, bx = x + sx * c + dx * f, by = y + sy * c + dy * f; let g = top(G, bx, by, z + .3); if (Math.abs(g - z) > 1.2) g = z; let vx = dx - sx * u * .8, vy = dy - sy * u * .8; const l = Math.hypot(vx, vy); vx /= l; vy /= l; const hh = h * (.10 + .90 * Math.max(0, 1 - Math.abs(u) ** 2.2) ** .85) * (.90 + .10 * Math.sin(u * 9 + t * 11) + .05 * Math.sin(u * 21 - t * 17)); for (let j = 0; j <= WM; j++) { const p = PROFILE[j], q = Math.max(0, p[0]) * curl + Math.min(0, p[0]) * .8, up = p[0] > .2 ? lerp(.99, p[1], curl) : p[1], k = j * (WN + 1) + i; P.setXYZ(k, bx + vx * q * hh, by + vy * q * hh, g + .02 + up * hh); X.setXYZ(k, u, j / WM, u * w); } } P.needsUpdate = X.needsUpdate = true; this.m.material.uniforms.uE.value = e; this.m.visible = e < 1;
  }
  off() { this.on = 0; this.m.visible = false; }
}
class Pool { // the wet ground
  constructor(G) { const q = grid(PM, PN); Object.assign(this, q); this.m = new T.Mesh(q.g, sheetMat(WET)); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 1; G.S.add(this.m); warm(this.m); this.on = 0; this.u = this.m.material.uniforms; }
  open(G, o) { // from x, y along dx, dy for L metres, W to each side
    Object.assign(this, { on: 1, t: 0, ice: 0, iced: null, spark: null, next: 0, step: 0, front: 1, ...o }); const { x, y, z, dx, dy, L, W } = this, u = this.u; for (let j = 0; j <= PN; j++) for (let i = 0; i <= PM; i++) { const v = j / PN, c = (i / PM * 2 - 1) * W, px = x + dx * L * v - dy * c, py = y + dy * L * v + dx * c, g = zAt(G, px, py, z + .4), k = j * (PM + 1) + i, ok = Math.abs(g - z) < 1.3 && water(G, px, py, z) === null ? 1 : 0; this.P.setXYZ(k, px, py, (ok ? g : z) + .022); this.X.setXYZ(k, i / PM * 2 - 1, v, ok); }
    this.P.needsUpdate = this.X.needsUpdate = true; u.uP.value.set(W, L, 0, rr(0, 50)); u.uK.value = 1; u.uE.value = 0; u.uS.value = 0; u.uA.value.set(0, 0, 0, 0); this.m.visible = true;
  }
  has(p, more = 0) { if (!this.on || this.t > this.life + .6 || Math.abs(p.z - this.z) > 1.4) return false; const x = p.x - this.x, y = p.y - this.y, l = x * this.dx + y * this.dy, c = Math.abs(-x * this.dy + y * this.dx); return l > this.L * this.front - more && l < this.L + more && c < this.W * .82 + more; }
  off() { this.on = 0; this.m.visible = false; }
}
// ---------- the skill ----------
let late = 0, Z = null; // everything that is drawn, made once: rope, two waves, three pools
const make = G => Z ||= { rope: new Rope(G), surf: [new Surf(G), new Surf(G)], pools: [new Pool(G), new Pool(G), new Pool(G)], run: null, film: false, rope0: 0 };
const reachable = (G, f) => !f.dead && !f.hidden && !f.ally && !f.removed && level(G, f);
const drops = (G, x, y, z, n, v, up, o = {}) => { G.fx.burst({ x, y, z }, n, { shape: EMBER, c: TEAL, v, up, g: 13, s: .055, s1: .02, life: .7, a: .95, add: 0, r: .3, ...o }); G.fx.burst({ x, y, z }, n >> 1, { shape: EMBER, c: FOAM, v: v * .8, up: up * 1.1, g: 13, s: .045, s1: .01, life: .6, r: .3, ...o }); };
const splash = (G, x, y, z, s, t = .6) => mg(G, 'play', 'splash', x, y, z, { s, t, c: [.80, .97, .98], c2: [.14, .40, .50] });
const wets = f => { f.wetU = 0; };
export const TIDE = {
  tidehook(G) {
    const a = G.a, S = kit(G); if (S.hook || busy(a) || Z?.run && !Z.run.over) return false; make(G); let dir = facing(G); const f = G.target(dir, LONG - .4, .8) || (G.time - G.mouse.t < 1.2 ? null : G.target(null, 6.4, 9)); if (f) dir = yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y);
    const lv = tier(G), dx = Math.sin(dir), dy = -Math.cos(dir), W = lv >= 1 ? 2.55 : 2.1; let far = 0; for (const q of G.foes) { if (!reachable(G, q)) continue; const x = q.a.pos.x - a.pos.x, y = q.a.pos.y - a.pos.y, l = x * dx + y * dy, c = Math.abs(-x * dy + y * dx); if (l > 0 && l < LONG - .3 && c < W + .3) far = Math.max(far, l); }
    let L = clamp((far || 4.6) + 1.15, 3.6, LONG); const eye = V(a.pos.x, a.pos.y, a.pos.z + .9), t = reachTo(G, eye, V(a.pos.x + dx * L, a.pos.y + dy * L, a.pos.z + .9)); if (t < 1) L = Math.max(2.4, L * t - .5);
    const R = Z.run = { t: 0, k: 'wind', lv, dir, dx, dy, W, L, x: a.pos.x, y: a.pos.y, z: a.pos.z, tip: S.tip(), side: Math.random() < .5 ? 1 : -1, got: [], hit: new Set(), seen: new Set(), w: 0, spin: 0 }; R.ex = R.x + dx * L; R.ey = R.y + dy * L; R.ez = top(G, R.ex, R.ey, R.z + .4); if (Math.abs(R.ez - R.z) > 1.4) R.ez = R.z;
    a.yawT = dir; const drive = (dt, mt) => { a.want.multiplyScalar(Math.exp(-12 * dt)); G.turn(a, dir, 18, dt); if (R.k === 'pull') a.inv = Math.max(a.inv, .08); if (mt > .97 && R.act === a.act && R.k !== 'fall') a.act.t = Math.min(a.act.t, a.act.dur * .97); }; R.drive = drive; R.act = flow(a, 'tide', { hold: true, slow: .56, drive }); say(G, 'tidegather', 'splash', .7); brighten(G, 'tidehook'); return true;
  },
};
const ropeTo = (R, f) => { const L = Z.rope.L; for (let j = 0; j <= RN; j++) f(j / RN, L[j]); };
function windRope(G, R) { // it climbs out of the ground, round and round the lantern
  const tip = R.tip, u = clamp(R.t / GO), g = zAt(G, tip.x, tip.y, R.z + .4), low = Math.min(tip.z - .1, g + .05), n = 1 + 1.6 * u; ropeTo(R, (s, c) => { const v = Math.max(0, 1 - (1 - s) * (.25 + .95 * u)), q = R.spin - (1 - v) * TAU * n, r = lerp(.62, .20, v) * (.55 + .45 * u); c.p.set(tip.x + Math.cos(q) * r, tip.y + Math.sin(q) * r * .9, lerp(low, tip.z + .02, v ** .8)); c.r = (.030 + .075 * u) * Math.sin(Math.PI * clamp(.06 + s * .90)) ** .7; }); Z.rope.set(0);
}
const course = (R, s, o) => { const b = Math.sin(Math.PI * Math.min(1, s)); return o.set(lerp(R.fx, R.ex, s) - R.dy * R.side * .75 * b, lerp(R.fy, R.ey, s) + R.dx * R.side * .75 * b, lerp(R.fz, R.ez + .25, s) + (1.15 + .16 * R.L) * b); };
function flyRope(G, R, u) { // it flies along its course, and its front end is rolled in like the crest of a wave
  const tip = R.tip, h = course(R, u, _a), k = .70, big = .30 + .34 * u; ropeTo(R, (s, c) => { if (s < k) { const v = s / k; course(R, u * v, c.p); const w = (1 - v) ** 2; c.p.x += (tip.x - R.fx) * w; c.p.y += (tip.y - R.fy) * w; c.p.z += (tip.z - R.fz) * w; c.r = lerp(.055, .19, v ** 1.4) * (.7 + .4 * u); } else { const v = (s - k) / (1 - k), q = v * 4.4, r = big * (1 - .62 * v); c.p.set(h.x + R.dx * Math.sin(q) * r, h.y + R.dy * Math.sin(q) * r, h.z - big + Math.cos(q) * r); c.r = .20 * (.7 + .4 * u) * (1 - v) ** .55; } }); Z.rope.set(0);
}
function pullRope(G, R, w, e) { const tip = R.tip, sag = .30 + 1.0 * e; ropeTo(R, (s, c) => { const b = Math.sin(Math.PI * s); c.p.set(lerp(tip.x, w.x, s), lerp(tip.y, w.y, s), Math.max(lerp(tip.z, w.z + w.h * .8, s) - sag * b + .05 * Math.sin(s * 22 - G.time * 30) * b, R.z + .06)); c.r = lerp(.050, .13, s) * (1 - .4 * e); }); Z.rope.set(e); }
const front = R => { const w = Z.surf[0]; return (w.x - R.x) * R.dx + (w.y - R.y) * R.dy; };
function grab(G, R, f, l, c) { // the wave has reached this one
  R.hit.add(f); const p = f.a.pos; f.wetU = G.time + 7; if (f.burn) { f.burn = null; steam(G, p.x, p.y, p.z + .5, .6, 3); } drops(G, p.x, p.y, p.z + .5, 8, 2.6, 3.2); splash(G, p.x, p.y, p.z + .1, .62, .4); const heavy = !small(f); G.hit(f, (heavy ? .6 : .35) * G.mul, { x: -R.dx, y: -R.dy }, 0, heavy ? 1 : .6, { soft: 1, free: 1, tide: 1 }); if (f.dead || f.D.boss || f.ice > 0 || f.a.hop) return; if (heavy) { f.a.kb.set(-R.dx * 5.5, -R.dy * 5.5, 0); return; }
  if (R.got.length >= 8) return; f.stun?.(1.2); f.stT = 1.5; f.a.hop = ARTS; f.clean?.(); R.got.push({ f, c, l, n: R.got.length, turn: rr(-1, 1) });
}
function carry(G, R, dt, w) { // ahead of the crest, turned over and over, closer together with every step
  const s = front(R); for (const q of R.got) { const f = q.f, a = f.a; if (q.out) continue; if (f.dead || f.removed || !G.foes.includes(f) || f.ice > 0) { let_(q); continue; } const n = R.got.length, slot = n > 1 ? ((q.n * 2 + 1) / n - 1) * Math.min(.95, .30 * n) : 0, to = Math.max(NEAR - .1 + .32 * (q.n % 2), Math.min(q.l, s - .40)), c = damp(q.c, clamp(slot, -w.w, w.w), 6.5, dt), x = R.x + R.dx * to - R.dy * c, y = R.y + R.dy * to + R.dx * c, g = zAt(G, x, y, a.pos.z + .4); if (solid(G, x, y, a.pos.z + .6) || Math.abs(g - a.pos.z) > .8 || G.W.place?.f.sunk?.(x, y) && !G.W.place.f.sunk(a.pos.x, a.pos.y)) { let_(q); continue; }
    q.l = to; q.c = c; a.pos.set(x, y, g); G.W.slide(a.pos, a.r, a); a.pos.z = zAt(G, a.pos.x, a.pos.y, g + .3); a.want.set(0, 0, 0); a.kb.set(0, 0, 0); a.air = .10 + .16 * Math.abs(Math.sin(G.time * 9 + q.n * 2)); a.yaw = wrap(a.yaw + q.turn * 5 * dt); f.st = 'stagger'; f.stT = 1; tilt(f, -R.dx, -R.dy, .55 + .25 * Math.sin(G.time * 11 + q.n * 1.7)); fly(G, a); if (Math.random() < dt * 14) drops(G, a.pos.x, a.pos.y, a.pos.z + .3, 3, 1.6, 2.6); }
}
const let_ = q => { if (q.out) return; q.out = 1; const f = q.f; if (f.a.hop === ARTS) f.a.hop = null; f.a.air = 0; upright(f); };
const freeAll = R => { for (const q of R.got) let_(q); R.got.length = 0; };
function land(G, R) { // it breaks open behind them
  const a = G.a; R.k = 'pull'; R.t = 0; say(G, 'tidefall', 'splash', .8); G.shake(.22); splash(G, R.ex, R.ey, R.ez, 1.15, .5); for (const s of [-1, 1]) splash(G, R.ex - R.dy * s * 1.1, R.ey + R.dx * s * 1.1, R.ez, .75, .42); drops(G, R.ex, R.ey, R.ez + .3, 26, 4.2, 5); mg(G, 'wind', R.ex, R.ey, 3.4, .9, .5); kit(G).glow(R.ex, R.ey, R.ez + .6, 4.5, [.50, .86, .92], .8, .4);
  Z.surf[0].open({ x: R.ex, y: R.ey, z: R.ez, dx: -R.dx, dy: -R.dy, w: .5, h: .3, curl: 0 }); if (R.lv >= 4) Z.surf[1].open({ x: R.x + R.dx * .2, y: R.y + R.dy * .2, z: R.z, dx: R.dx, dy: R.dy, w: .4, h: .1, curl: 0 }); if (a.act && a.act === R.act) R.act = flow(a, 'tidehaul', { slow: .85, drive: R.drive, free: .66 }); else R.loose = 1;
  let P = Z.pools.find(p => !p.on); if (!P) P = Z.pools.reduce((m, p) => p.t > m.t ? p : m); const L0 = .55; P.open(G, { x: R.x + R.dx * L0, y: R.y + R.dy * L0, z: R.z, dx: R.dx, dy: R.dy, L: R.L - L0 + 1.0, W: R.W + .35, life: R.lv >= 3 ? 12 : 8 }); R.pool = P; R.say = 0;
}
function close(G, R) { // both arms meet, and it claps together
  const a = G.a, hx = R.x + R.dx * NEAR, hy = R.y + R.dy * NEAR, z = top(G, hx, hy, R.z + .4); R.k = 'fall'; R.t = 0; if (!G.snd.play('tideclose', 1)) { say(G, 'splash', 'land', .8); G.snd.play('big', .8); } G.shake(.36); mg(G, 'kick', -R.dx, -R.dy, .5); mg(G, 'punch', .32, .35, hx, hy); G.stop = Math.max(G.stop, .07); splash(G, hx, hy, z, 1.8, .7); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + .4; splash(G, hx + Math.cos(q) * 1.25, hy + Math.sin(q) * 1.05, z, .62 + .2 * (i % 2), .5); } drops(G, hx, hy, z + .7, 34, 4.8, 7.5, { life: 1.05 }); G.fx.burst({ x: hx, y: hy, z: z + .8 }, 10, { shape: STREAK, c: [.80, 1, 1], v: 8, up: 4, g: 10, s: .045, life: .34, drag: 3 }); mg(G, 'mark', 'ripple', hx, hy, 1.5); mg(G, 'wind', hx, hy, 4, 1.2, .6); kit(G).glow(hx, hy, z + .9, 5.5, [.60, .92, .96], 1.15, .45);
  const got = R.got.map(q => q.f); freeAll(R); if (!R.fell) for (const f of [...G.foes]) { if (!reachable(G, f)) continue; const x = f.a.pos.x - hx, y = f.a.pos.y - hy, d = Math.hypot(x, y), mine = got.includes(f); if (!mine && d > 1.7 + f.a.r) { if (R.lv >= 2 && d < 3.9 + f.a.r) G.hit(f, .5 * G.mul, { x, y }, small(f) ? 6 : 2, .8, { soft: 1, free: 1, tide: 1 }); continue; } G.hit(f, (mine ? 1.45 : 1.0) * G.mul, { x: x || .1, y: y || .1 }, mine ? 1.2 : 2.5, 2, { free: 1, tide: 1 }); if (!f.dead) { f.wetU = G.time + 7; if (!f.D.boss) { f.stun?.(1.3); f.stT = Math.max(f.stT || 0, 1.3); } } }
  if (R.lv >= 2) mg(G, 'wave', hx, hy, z, { kind: 'light', r0: .7, r1: 3.8, h: .85, t: .55, c: [.42, .84, .88], c2: [.08, .30, .40] }); brush(G, hx, hy, 2.0, R.seen, 0, 0, 1.2); if (got.length) hint(G, 'tide', 'The ground is wet now. A heavy blow or frost on one foe reaches every foe that stands in the water.', 'tidehook');
}
function runStep(G, R, dt) {
  const a = G.a, S = kit(G), mine = a.act && a.act === R.act && !a.dead; R.t += dt; R.spin += dt * (9 + 26 * clamp(R.t / GO)); R.tip = S.tip(); const ro = Z.rope;
  if (R.k === 'wind') { if (!mine) { R.over = 1; Z.rope0 = .001; return; } R.x = a.pos.x; R.y = a.pos.y; R.z = a.pos.z; R.ex = R.x + R.dx * R.L; R.ey = R.y + R.dy * R.L; windRope(G, R); G.lights.push({ x: R.tip.x, y: R.tip.y, z: R.tip.z, r: 3.4, c: [.55, .86, .90], i: .7 * clamp(R.t / GO) }); if (Math.random() < dt * 40) { const q = rr(0, TAU); drops(G, R.tip.x + Math.cos(q) * .5, R.tip.y + Math.sin(q) * .4, R.tip.z - .3, 2, 1.2, 1.8, { r: .1 }); }
    if (R.t >= GO) { R.k = 'out'; R.t = 0; R.fx = R.tip.x; R.fy = R.tip.y; R.fz = R.tip.z; R.x = a.pos.x; R.y = a.pos.y; say(G, 'tidethrow', 'swing', .8); G.shake(.08); roll(G, a.pos.x + R.dx * .4, a.pos.y + R.dy * .4, a.pos.z, 3, 1.3, { dir: Math.atan2(R.dy, R.dx), spread: .9, s: .7 }); mg(G, 'wind', a.pos.x + R.dx, a.pos.y + R.dy, 2.6, .7, .4); } return; }
  if (R.k === 'out') { const u = clamp(R.t / FLY); lead(G, R.ex, R.ey, dt, .45, .3); flyRope(G, R, Math.max(.05, u ** .9)); const h = course(R, u, _b); G.lights.push({ x: h.x, y: h.y, z: h.z, r: 3.8, c: [.55, .86, .90], i: .8 }); if (Math.random() < dt * 70) drops(G, h.x, h.y, h.z, 2, 1.4, .8); if (u >= 1) land(G, R); return; }
  if (R.k === 'pull') {
    const w = Z.surf[0], o = clamp(R.t / OPEN), p = clamp((R.t - OPEN * .6) / PULL), u = p * p * (1.6 - .6 * p), s = lerp(R.L, NEAR + .25, u); w.x = R.x + R.dx * s; w.y = R.y + R.dy * s; w.z = damp(w.z, top(G, w.x, w.y, w.z + .4), 18, dt); w.w = lerp(lerp(.5, R.W, 1 - (1 - o) ** 2), .95, ss(.35, 1, p)); w.h = lerp(.5, 1.42, ss(0, .4, p)) * (1 + .16 * ss(.6, 1, p)); w.curl = ss(.05, .7, p); w.set(G); const P = R.pool; if (P?.on) { P.front = clamp((s - .8 - .55) / P.L); P.u.uK.value = P.front; }
    if (R.lv >= 4) { const v = Z.surf[1], k = clamp((p - .30) / .70), s2 = lerp(-.4, NEAR - .55, k * k); if (v.on) { v.x = R.x + R.dx * s2; v.y = R.y + R.dy * s2; v.z = R.z; v.w = lerp(.5, 1.25, Math.min(1, k * 2)); v.h = 1.05 * ss(0, .5, k); v.curl = ss(.2, .9, k); if (k > .02) v.set(G); } }
    if (!R.say && R.t > .01) { R.say = 1; say(G, 'tidepull', 'gale', .9); } if (!mine) R.loose = Math.min(1, (R.loose || 0) + dt * 5); pullRope(G, R, w, R.loose || 0); lead(G, w.x, w.y, dt, .35, .3); G.lights.push({ x: w.x, y: w.y, z: w.z + .8, r: 4.2, c: [.50, .82, .88], i: .55 });
    for (const f of [...G.foes]) { if (R.hit.has(f) || !reachable(G, f)) continue; const x = f.a.pos.x - R.x, y = f.a.pos.y - R.y, l = x * R.dx + y * R.dy, c = -x * R.dy + y * R.dx; if (l > s - .55 - f.a.r * .4 && l < s + 1.4 && Math.abs(c) < w.w + f.a.r) grab(G, R, f, l, c); } carry(G, R, dt, w); brush(G, w.x, w.y, w.w * .8, R.seen, -R.dx, -R.dy, .9); if ((R.gust = (R.gust || 0) + dt) > .13) { R.gust = 0; mg(G, 'wind', w.x - R.dx, w.y - R.dy, 2.6, .8, .4); const c = rr(-1, 1) * w.w; splash(G, w.x - R.dy * c - R.dx * .5, w.y + R.dx * c - R.dy * .5, w.z, rr(.42, .66), .36); } if (Math.random() < dt * 60) { const c = rr(-.9, .9) * w.w; drops(G, w.x - R.dy * c - R.dx * .6, w.y + R.dx * c - R.dy * .6, w.z + w.h * .8, 2, 1.5, 1.2); }
    if (p >= 1) close(G, R); return;
  }
  // the wave has no strength left: it sinks, tears and runs away over the ground
  const e = clamp(R.t / .34); for (const w of Z.surf) if (w.on) { w.t += dt; w.h *= Math.exp(-5.5 * dt); w.w += dt * 1.6; w.e = ss(0, 1, e); w.set(G); if (e >= 1) w.off(); } if ((R.loose || 0) < 1) { R.loose = Math.min(1, (R.loose || 0) + dt * 4.5); pullRope(G, R, { x: R.x + R.dx * NEAR, y: R.y + R.dy * NEAR, z: R.z, h: .5 * (1 - e) }, R.loose); } if (R.pool?.on) { R.pool.front = damp(R.pool.front, 0, 9, dt); R.pool.u.uK.value = R.pool.front < .02 ? 0 : R.pool.front; } if (e >= 1 && R.loose >= 1) { R.over = 1; ro.m.visible = false; if (R.pool) { R.pool.front = 0; R.pool.u.uK.value = 0; } }
}
// ---------- the wet ground ----------
function poolStep(G, P, dt) {
  P.t += dt; const u = P.u, e = clamp((P.t - P.life) / 2.6); u.uE.value = e; if (P.iced) { P.ice = Math.min(1, P.ice + dt / .42); u.uS.value = P.ice; } if (P.spark) { const s = P.spark; s.t += dt; u.uA.value.set(s.x, s.y, s.t * 15, clamp(1.25 - s.t / .42)); if (s.t > .55) { P.spark = null; u.uA.value.w = 0; } } if (e >= 1) { P.off(); return; }
  if (!P.iced && (P.step -= dt) <= 0) { P.step = .22; const L = [G.a, ...G.foes.filter(f => !f.dead && !f.hidden).map(f => f.a)].filter(a => a.air < .1 && Math.hypot(a.vel?.x || 0, a.vel?.y || 0) > 1 && P.has(a.pos)); const a = L[Math.random() * L.length | 0]; if (a) { mg(G, 'mark', 'ripple', a.pos.x, a.pos.y, .8); drops(G, a.pos.x, a.pos.y, a.pos.z + .05, 3, 1.1, 1.7, { r: .1 }); } }
}
const poolAt = p => Z?.pools.find(q => q.has(p, .25));
// frost on something wet: it freezes at once, and the cold runs through the puddle to everybody who stands in it. Answers true when this foe is to freeze now
function freezeOver(G, P, x, y, first) { // the ice grows from x, y, and whoever stands in the water is caught when it arrives
  P.iced = new Set(); P.ice = .02; P.u.uQ.value.set(x, y, 0, 0); P.life = Math.max(P.life, P.t + 4.5); say(G, 'sp_iceform', 'frost', .8); G.fx.burst({ x, y, z: P.z + .2 }, 12, { shape: EMBER, c: [.80, .94, 1], v: 4, up: 1.4, g: 3, s: .05, life: .6, r: .4 });
  for (const g of [...G.foes]) if (g !== first && reachable(G, g) && P.has(g.a.pos, .25)) G.after(.06 + Math.hypot(g.a.pos.x - x, g.a.pos.y - y) * .055, () => { if (!g.dead && !g.removed && !(g.ice > 0) && G.foes.includes(g)) nip(G, g, 3.5); });
}
function cold(G, f) {
  const P = poolAt(f.a.pos), wet = f.wetU > G.time; if (!P && !wet) return false; if (P && !P.iced) freezeOver(G, P, f.a.pos.x, f.a.pos.y, f);
  if (P?.iced) { if (P.iced.has(f)) return false; P.iced.add(f); } wets(f); return !f.D.boss;
}
// a fan of frost over a puddle turns it to ice even when the fan itself touches nobody
function fan(G, x, y, dir, R, half) { for (const P of Z?.pools || []) { if (!P.on || P.iced || P.t > P.life) continue; for (let i = 1; i < 6; i++) { const px = P.x + P.dx * P.L * i / 6 - x, py = P.y + P.dy * P.L * i / 6 - y, d = Math.hypot(px, py); if (d < R && Math.abs(wrap(yawTo(px, py) - dir)) < half) { freezeOver(G, P, px + x, py + y, null); break; } } } }
// a heavy blow, or lightning (o.shock), on a foe that stands in the water
function struck(G, f, k, poise, o) {
  if (!Z || o.spark || o.tide || o.worn || !(poise >= 1.5 || o.shock)) return; const P = poolAt(f.a.pos); if (!P || P.iced || G.time < P.next) return; const L = G.foes.filter(g => g !== f && reachable(G, g) && P.has(g.a.pos, .25)).slice(0, 7); P.next = G.time + .5; P.spark = { x: f.a.pos.x, y: f.a.pos.y, t: 0 }; say(G, 'tidespark', 'bolt', .6); if (!L.length) return; const x = f.a.pos.x, y = f.a.pos.y;
  for (const g of L) { const dx = g.a.pos.x - x, dy = g.a.pos.y - y, d = Math.hypot(dx, dy); G.after(.03 + d * .05, () => { if (g.dead || g.removed || !G.foes.includes(g)) return; const c = g.center(); G.snd.play('tidespark', .5); mg(G, 'play', 'lightning', c.x, c.y, c.z - .35, { s: 1.25, t: .26, c: [1.0, .96, .72], c2: [.24, .62, .74] }); kit(G).glow(c.x, c.y, c.z, 3.4, [.86, .96, .80], 1, .22); G.hit(g, Math.max(.35, k * .42), { x: dx || .1, y: dy }, 1.2, .8, { soft: 1, free: 1, spark: 1, shock: 1 }); }); }
}
// ---------- called by the game ----------
export function init(G) { kit(G); make(G); LINK.cold = cold; LINK.struck = struck; LINK.fan = fan; }
export function tick(G, dt) {
  if ((late += dt) > 3) { late = 0; const s = G.save; if (s?.chest?.lc_cave && s.know && !s.know.includes('tidehook') && G.playing && !G.film && !G.cine && !G.items?.sc && !G.ui.menu) G.learn('tidehook'); } // whoever opened that chest before the skill was there
  if (!Z) return; warming(); if (Z.film !== !!G.film) { Z.film = !!G.film; if (Z.film) clear(G); } const R = Z.run; if (R && !R.over) { if (G.a.dead && !R.fell) { R.fell = 1; freeAll(R); R.hit = { has: () => true, add() { } }; } if (dt > 0) runStep(G, R, dt); if (R.over) { freeAll(R); Z.run = null; } }
  if (Z.rope0 > 0) { Z.rope0 += dt; const e = Z.rope0 / .22; if (e >= 1 || Z.run) { Z.rope0 = 0; if (!Z.run) Z.rope.m.visible = false; } else { for (const c of Z.rope.L) c.p.z = Math.max(c.p.z - dt * 5 * e, G.a.pos.z + .04); Z.rope.set(e); } } // a hero who was struck while gathering it lets the water drop
  for (const P of Z.pools) if (P.on && dt > 0) poolStep(G, P, dt);
}
export function clear(G) { if (!Z) return; if (Z.run) { freeAll(Z.run); if (G.a.act && G.a.act === Z.run.act) { G.a.act = null; if (G.a.hop === ARTS) G.a.hop = null; } Z.run = null; } Z.rope0 = 0; Z.rope.m.visible = false; for (const w of Z.surf) w.off(); for (const P of Z.pools) P.off(); }
export const tide = { get now() { return Z; } }; // for tests

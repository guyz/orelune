import { EMBER, PETAL, STAR, STREAK, T, TAU, U, V, alive, away, clamp, common, cord, cry, damp, dust, floor, from, ground, has, later, lay, lead, lerp, mild, near, room, rr, runs, slowed, small, ss, tools, warm, wrap, yawTo } from './calling_kit.js';
import { GIFTS, gifts, keptFlame } from './calling_gifts.js';
// The Lantern Warden. Her four skills are in skills_first.js; this file holds her path, and every step on it changes one of those skills.
// W is everything her path has running. It is thrown away with the place, in a film and when she falls.
const W = { back: [], burns: [], rings: [], buds: [], cracks: [], shield: null, noon: null, counter: 0, dodge: -9, vigil: -999, side: 1, visit: -1 };
const LIGHTC = [1, .80, .42], HOT = [1, .95, .78];
const lamp = G => G.a.shown('lt', V(0, 0, -.2));
// ---------- the shield of light: a curved pane that turns toward whoever threatens her ----------
class Shell {
  constructor(G) {
    const nu = 26, nv = 14, P = [], q = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, a = u * 1.12, r = 1.06 + .10 * Math.sin(v * Math.PI); P.push(Math.sin(a) * r, -Math.cos(a) * r, .22 + v * 1.62); q.push(u, v * 2 - 1); if (i < nu && j < nv) { const k = j * (nu + 1) + i; I.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 2)); g.setIndex(I);
    this.u = { tZ: U.tZ, uSeen: U.uSeen, uTime: U.uTime, uOn: { value: 0 }, uHit: { value: 0 }, uCr: { value: 0 }, uGone: { value: 0 }, uFeet: { value: V() }, uLean: { value: 0 } };
    this.m = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: this.u, vertexShader: `in vec2 q; out vec2 p; out float dz; flat out vec3 pr; uniform vec3 uFeet; uniform float uLean; void main(){ p=q; vec4 w=modelMatrix*vec4(position,1.); { float c=cos(uLean),s=sin(uLean); vec3 h=w.xyz-uFeet; w.xyz=uFeet+vec3(h.x,h.y*c+h.z*s,-h.y*s+h.z*c); } vec4 v=viewMatrix*w; // leaned toward the camera like every figure
  dz=-v.z; pr=vec3(projectionMatrix[2][2],projectionMatrix[3][2],projectionMatrix[2][3]); gl_Position=projectionMatrix*v; }`, fragmentShader: `precision highp float; uniform highp sampler2D tZ; uniform float uSeen,uTime,uOn,uHit,uCr,uGone; in vec2 p; in float dz; flat in vec3 pr; out vec4 o;
      float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float v2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      vec2 cell(vec2 x){ vec2 n=floor(x),f=fract(x); float a=9.,b=9.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),r=g+vec2(h2(n+g),h2(n+g+17.))-f; float d=dot(r,r); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return vec2(sqrt(a),sqrt(b)); }
      void main(){ float d=texelFetch(tZ,ivec2(gl_FragCoord.xy),0).r*2.-1.,far=pr.z>-.5?-(d-pr.y)/pr.x:pr.y/(d+pr.x); float x=p.x,y=p.y,W=mix(.10,.94,pow(smoothstep(-1.08,.10,y),.62)),top=.93-.13*x*x,e=min((W-abs(x)),(top-y)*.85); if(e<0.) discard;
      float f=fwidth(x)*1.4,open=uOn*2.2-abs(y+.1)-abs(x)*.6; if(open<0.) discard; vec3 rim=vec3(.40,.15,.08),gld=vec3(.98,.72,.32),hot=vec3(1.,.95,.78),c=gld; float a=.13+.05*step(.5,fract((x+y)*3.-uTime*.35));
      if(e<.115){ a=.95; c=e<.030?rim:e<.082?gld:rim; if(e>.045&&e<.066) c=hot; }
      vec2 l=vec2(x*1.25,y-.04); float r=length(l*vec2(1.,.80)),k=1.-smoothstep(.0,f*1.5,abs(r-.34)-.020); for(int i=-1;i<=1;i++) k=max(k,(1.-smoothstep(0.,f*1.5,abs(l.x-float(i)*.17*sqrt(max(0.,1.-r*r*8.)))-.011))*step(r,.34)); k=max(k,(1.-smoothstep(0.,f*1.5,abs(abs(l.y)-.46)-.020))*step(abs(l.x),.15)); k=max(k,(1.-smoothstep(0.,f*1.5,abs(l.x)-.012))*step(.46,abs(l.y))*step(abs(l.y),.64)); if(k>.01&&e>.115){ a=max(a,k*.92); c=mix(gld,hot,.6); }
      float g=abs(x*.8+y-2.6+5.2*fract(uTime*.22)); if(g<.10&&e>.115){ a=max(a,.42); c=hot; } if(e>.115&&r<.34) a=max(a,.24);
      if(uCr>0.){ vec2 q=cell(p*vec2(2.6,3.1)+3.); float w=q.y-q.x; if(w<.055*uCr+.01&&h2(floor(p*3.))<uCr*1.4){ a=.95; c=w<.02?rim:hot; } } if(uHit>0.){ a=max(a,.75*uHit); c=mix(c,hot,uHit*.8); }
      if(uGone>0.){ vec2 q=cell(p*vec2(2.6,3.1)+3.); float n=h2(floor(q.x*9.)+floor(p*2.7)); if(n<uGone*1.2) discard; c=mix(c,hot,.4); }
      a*=uSeen*(far<dz-.04?.22:1.); o=vec4(c*a,a); }` })); this.m.renderOrder = 6; G.F.add(this.m); warm(this.m); this.yaw = 0; this.gone = 0;
  }
}
// a small light that leaves a place and goes home into the lantern
const home = (G, p, n, f) => { const X = G.magic; if (!X) { f?.(); return; } X.swarm(n, { from: [p.x, p.y, p.z], to: () => { const L = lamp(G); return [L.x, L.y, L.z]; }, kind: 'lantern', t: .85, spread: .5, hit: f }); };
const give = (G, hp, lt) => { const s = G.save; if (hp && s.hp < G.maxHp) { const h = Math.max(1, Math.round(hp)); s.hp = Math.min(G.maxHp, s.hp + h); G.ui.number(G.a.shown('head', V(0, 0, .2)), `+${h}`, 'heal'); } if (lt) s.lt = Math.min(G.maxLt, s.lt + lt); };
const singe = (G, f, k, o = {}) => { if (alive(G, f)) G.hit(f, k * G.mul, from(f, o.x ?? G.a.pos.x, o.y ?? G.a.pos.y), o.kb ?? .4, o.poise ?? .2, { soft: 1, free: 1, fire: 1, own: 'path', ...o.o }); };

// ---------- light ----------
// ground that goes on burning where a coal has burst
function burn(G, x, y, z, k = 1) { const I = G.arms?.ink; if (W.burns.length > 5) W.burns.shift(); const b = { x, y, z, r: 1.45 * k, t: 0, life: 3.1, next: .35 }; W.burns.push(b); for (let i = 0; i < 6; i++) { const a = i * 2.4 + rr(-.3, .3), r = b.r * Math.sqrt((i + .4) / 6), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .9; later(G, .18 + i * .05, () => I?.fire(px, py, floor(G, px, py, z), rr(2.3, 2.9), rr(.62, 1.05) * k)); } }
// the second coal swings out to the side, passes the foe and comes back at it from behind
function second(G, s) { const a = G.a, dir = Math.atan2(s.vx, -s.vy); W.side = -W.side; W.back.push({ t: -.16, x0: s.x, y0: s.y, z0: s.z, hx: s.hx, hy: s.hy, hz: s.hz, dir, side: W.side, f: s.aim, dmg: s.dmg * .75, g: s.g, sd: rr(0, 9), D: s.aim ? Math.hypot(s.aim.a.pos.x - s.x, s.aim.a.pos.y - s.y) : 6.5, seen: new Set() }); if (a.act?.first === 'coal') cry(G, .5, 'bolt'); }
function backStep(G, dt) { // drawn with the other coals, so it is called from skills_first.js
  const S = G.first, X = G.magic; for (let i = W.back.length - 1; i >= 0; i--) {
    const b = W.back[i]; if (away(G)) { b.r1?.end(); b.r2?.end(); W.back.splice(i, 1); continue; } b.t += dt; if (b.t < 0) continue; const foe = alive(G, b.f) ? b.f : null, T0 = .52 + b.D * .045, u = clamp(b.t / T0), ux = Math.sin(b.dir), uy = -Math.cos(b.dir), nx = -uy * b.side, ny = ux * b.side, e = foe ? foe.a.pos : G.a.pos, D = b.D + 2.6;
    const A = [b.x0, b.y0], B = [b.x0 + ux * D * .45 + nx * 3.3, b.y0 + uy * D * .45 + ny * 3.3], C = [b.x0 + ux * (D + 2.2) + nx * 1.3, b.y0 + uy * (D + 2.2) + ny * 1.3], E = [e.x, e.y], q = 1 - u, x = q * q * q * A[0] + 3 * q * q * u * B[0] + 3 * q * u * u * C[0] + u * u * u * E[0], y = q * q * q * A[1] + 3 * q * q * u * B[1] + 3 * q * u * u * C[1] + u * u * u * E[1], z = lerp(b.hz ?? b.z0, (foe ? foe.a.pos.z : G.a.pos.z) + 1.1, u) + .5 * Math.sin(u * Math.PI);
    if (!b.r1 && X) { b.r1 = X.ribbon({ kind: 'fire', w: .50, t: .30 }); b.r2 = X.ribbon({ kind: 'light', w: .15, t: .20 }); } const w = ss(0, .10, b.t); b.r1?.add(x, y, z, w); b.r2?.add(x, y, z, w); S.coals.put(x, y, z, .13 + .03 * Math.sin(b.t * 50), b.t * -18 + b.sd); G.lights.push({ x, y, z, r: 5, c: [1, .6, .25], i: 1.1 }); if (Math.random() < dt * 60) G.fx.one(x, y, z, { shape: EMBER, c: [1, .68, .28], s: rr(.05, .10), s1: 0, life: rr(.3, .6), vx: rr(-.6, .6), vy: rr(-.6, .6), vz: rr(-.2, 1), g: 2 });
    const vx = (x - (b.lx ?? x)) / Math.max(dt, .001), vy = (y - (b.ly ?? y)) / Math.max(dt, .001); b.lx = x; b.ly = y; if (u > .34 && u < .60 && !b.turned) { b.turned = 1; cry(G, .4, 'flare'); }
    const at = u > .5 && G.foes.find(f => !f.dead && !f.hidden && !f.ally && Math.abs(f.a.pos.z + 1 - z) < 2.2 && Math.hypot(f.a.pos.x - x, f.a.pos.y - y) < .32 + f.a.r); if (at || u >= 1) { b.r1?.end(); b.r2?.end(); W.back.splice(i, 1); if (at || foe) { G.shake(.10); G.boom({ kind: 'coal', x, y, z, vx, vy, dmg: b.dmg, g: b.g, r: .35, back: 1 }); } else { give(G, 0, 4); const L = lamp(G); X?.play('sparkburst', L.x, L.y, L.z, { s: .5, t: .18 }); cry(G, .4, 'fire'); } }
  }
}
// the ring stays on the ground for eight seconds
function noon(G, x, y, z, R) { W.noon?.mark?.stop(); W.noon = { x, y, z, R, t: 0, life: 8, next: 1, mark: lay(G, 'noon', x, y, R, 8.4, [1, .80, .42, .92]) }; const I = G.arms?.ink, n = 12; for (let i = 0; i < n; i++) { const a = i / n * TAU + .13, px = x + Math.cos(a) * R * .955, py = y + Math.sin(a) * R * .955; later(G, .34 + .03 * i, () => I?.fire(px, py, floor(G, px, py, z), 7.2, i % 3 ? .62 : 1.0)); } cry(G, .5, 'sp_bloom'); }
function noonStep(G, dt) {
  const N = W.noon; if (!N) return; N.t += dt; if (N.t >= N.life) { N.mark.stop(); W.noon = null; return; } const X = G.magic, a = G.a, k = Math.min(1, N.t * 3) * Math.min(1, (N.life - N.t) * 1.5); G.lights.push({ x: N.x, y: N.y, z: N.z + 2.2, r: N.R * 1.55, c: [1, .78, .44], i: .85 * k }); if (Math.random() < dt * 14) { const q = rr(0, TAU), r = N.R * Math.sqrt(Math.random()); G.fx.one(N.x + Math.cos(q) * r, N.y + Math.sin(q) * r, N.z + .1, { shape: EMBER, c: LIGHTC, s: rr(.03, .06), s1: 0, life: rr(1.2, 2.2), vz: rr(.5, 1.1), sway: .4 }); }
  for (const s of [...G.shots]) if (s.foe && Math.hypot(s.x - N.x, s.y - N.y) < N.R) { X?.play('sparkburst', s.x, s.y, s.z, { s: .6, t: .2 }); G.fx.burst(s, 6, { shape: EMBER, c: LIGHTC, v: 2, up: 2, g: -.4, s: .06, life: .7 }); G.kill(s, true); }
  for (const f of G.foes) if (!f.dead && !f.ally && Math.hypot(f.a.pos.x - N.x, f.a.pos.y - N.y) < N.R) slowed(G, f, 5, dt); const inside = Math.hypot(a.pos.x - N.x, a.pos.y - N.y) < N.R; N.next -= dt; if (N.next <= 0) { N.next = .8; if (inside && !a.dead) give(G, G.maxHp * .02, 0); for (const f of near(G, N.x, N.y, N.R, N.z, 1.8)) { mild(G, f, .16, from(f, N.x, N.y), { fire: 1, own: 'path' }); G.arms?.ink.burn(f, f.a.pos.x, f.a.pos.y); } }
}
// ---------- staff ----------
// the third blow splits the ground in front of her, and light comes up through the split
function split(G) { const a = G.a, yaw = a.yawT ?? a.yaw, X = G.magic, I = G.arms?.ink, seen = new Set(), x0 = a.pos.x, y0 = a.pos.y, z0 = a.pos.z, L = room(G, x0, y0, z0, yaw, 6.6, 1.2, 1.0), ux = Math.sin(yaw), uy = -Math.cos(yaw); cry(G, .6, 'sp_firewave', 'ground'); for (let i = 0; i < 5; i++) { const d = 2.4 + i * .92; if (d > L) break; later(G, .03 + i * .05, () => { if (away(G)) return; const w = (i % 2 ? .22 : -.22) * (i ? 1 : 0), x = x0 + ux * d - uy * w, y = y0 + uy * d + ux * w, z = floor(G, x, y, z0); X?.mark('crack', x, y, .95 - .05 * i, { hot: 1, t: 3.4, grow: .08, rot: yaw + rr(-.5, .5) }); X?.play('flame', x, y, z, { s: .95 - .08 * i, t: .42, loop: 0 }); X?.light(x, y, z + .6, 3.6, [1, .64, .28], .9, .32); dust(G, x, y, z, 3, 1.8); G.fx.burst({ x, y, z: z + .2 }, 6, { shape: STREAK, c: [1, .76, .34], v: 2.6, up: 5.5, g: 11, s: .05, life: .4 }); I?.fire(x, y, z, rr(1.0, 1.7), rr(.5, .75)); G.shake(.05); for (const f of near(G, x, y, .9, z)) if (!seen.has(f)) { seen.add(f); singe(G, f, .7, { x: x0, y: y0, kb: 3, poise: 1 }); } }); } }
// a low ring of fire where the lantern went round
function halo(G, x, y, z, R) { const X = G.magic; if (W.rings.length > 1) { const r = W.rings.shift(); r.mark.stop(); r.wall?.stop(); } W.rings.push({ x, y, z, R, t: 0, life: 4.2, hit: new Map(), mark: lay(G, 'halo', x, y, R * 1.12, 4.6, [1, .74, .34, 1]), wall: X?.wave(x, y, z, { kind: 'light', yaw: Math.PI, r0: R * .985, r1: R * 1.0, h: .42, t: 4.2, a: .8, quiet: 1 }) }); cry(G, .5, 'sp_lightring', 'ring'); }
function haloStep(G, dt) { for (let i = W.rings.length - 1; i >= 0; i--) { const r = W.rings[i]; r.t += dt; if (r.t >= r.life) { W.rings.splice(i, 1); continue; } for (let j = 0; j < 4; j++) { const q = j * TAU / 4 + G.time * .7; G.lights.push({ x: r.x + Math.cos(q) * r.R, y: r.y + Math.sin(q) * r.R, z: r.z + .5, r: 2.8, c: [1, .68, .30], i: .45 }); } if (Math.random() < dt * 26) { const q = rr(0, TAU); G.fx.one(r.x + Math.cos(q) * r.R, r.y + Math.sin(q) * r.R, r.z + .15, { shape: EMBER, c: [1, .72, .32], s: rr(.03, .07), s1: 0, life: rr(.5, 1), vz: rr(.8, 1.8), sway: .4 }); }
  for (const f of near(G, r.x, r.y, r.R + .5, r.z)) { const dx = f.a.pos.x - r.x, dy = f.a.pos.y - r.y, d = Math.hypot(dx, dy) || .1; if (Math.abs(d - r.R) > .35 + f.a.r || G.time - (r.hit.get(f) ?? -9) < .8 || r.t < .12) continue; r.hit.set(f, G.time); const out = d > r.R - .1 ? 1 : -1; G.hit(f, .45 * G.mul, { x: dx * out, y: dy * out }, 4.5, .8, { soft: 1, free: 1, fire: 1, own: 'path' }); G.magic?.play('flame', r.x + dx / d * r.R, r.y + dy / d * r.R, r.z, { s: .9, t: .4, loop: 0 }); } } }
// ---------- care ----------
function raiseShield(G) { const h = Math.round(G.maxHp * .33); W.shield = { hp: h, max: h, t: 0, life: 12, hit: 0 }; const M = W.mesh; if (M) { M.gone = 0; M.yaw = G.a.yaw; } cry(G, .7, 'glasstap', 'sp_iceform'); cry(G, .4, 'sp_lightring', 'ring'); }
function shatter(G) { const s = W.shield, a = G.a, M = W.mesh, X = G.magic; if (!s) return; W.shield = null; if (M) M.gone = .001; const y = M?.yaw ?? a.yaw, x = a.pos.x + Math.sin(y) * 1.1, q = a.pos.y - Math.cos(y) * 1.1, z = a.pos.z; X?.play('glassbreak', x, q, z + 1.2, { s: 1.3, c: [1, .84, .50] }); for (let i = 0; i < 12; i++) X?.chip(x + rr(-.6, .6), q + rr(-.3, .3), z + rr(.5, 1.9), { k: 1, s: rr(.10, .2), v: 3.4, up: 3, dir: Math.atan2(-Math.cos(y), Math.sin(y)) + rr(-1, 1), c: [1, .80, .42], t: 1, floor: z }); X?.wave(a.pos.x, a.pos.y, z, { kind: 'light', yaw: Math.PI, r0: .7, r1: 2.8, h: .7, t: .45 }); X?.light(x, q, z + 1, 6, [1, .82, .48], 1.4, .4); G.shake(.2); cry(G, .8, 'glassbreak', 'shatter'); for (const f of near(G, a.pos.x, a.pos.y, 2.6)) { singe(G, f, .5, { kb: 6, poise: 2 }); if (alive(G, f)) f.stun?.(.9); } }
function shieldStep(G, dt) {
  const M = W.mesh; if (!M) return; const s = W.shield, a = G.a, u = M.u; if (s) { s.t += dt; s.hit = Math.max(0, s.hit - dt * 6); if (s.t > s.life || away(G)) { W.shield = null; M.gone = .001; return; } }
  if (!s && !M.gone) { if (M.m.visible && M.seen) { M.m.visible = false; M.seen = 0; } return; } M.seen = 1; if (!s) { M.gone += dt * 3.2; if (M.gone >= 1) { M.gone = 0; M.m.visible = false; M.seen = 0; return; } }
  let b = null, d = 9; for (const f of G.foes) if (!f.dead && !f.hidden && !f.ally && (f.dist ?? 99) < d) { d = f.dist; b = f; } for (const q of G.shots) if (q.foe) { const l = Math.hypot(q.x - a.pos.x, q.y - a.pos.y) * .6; if (l < d) { d = l; b = { a: { pos: q } }; } } const want = b ? yawTo(b.a.pos.x - a.pos.x, b.a.pos.y - a.pos.y) : a.yaw; M.yaw += wrap(want - M.yaw) * (1 - Math.exp(-7 * dt));
  M.m.visible = a.root.visible; M.m.position.set(a.pos.x, a.pos.y, a.pos.z + a.air + .03 * Math.sin(G.time * 2.4)); M.m.rotation.z = M.yaw; u.uFeet.value.copy(a.mat.uniforms.uFeet.value); u.uLean.value = a.mat.uniforms.uLean.value; M.m.scale.setScalar(1); u.uOn.value = s ? ss(0, .30, s.t) : 1; u.uHit.value = s ? s.hit : 0; u.uCr.value = s ? clamp((1 - s.hp / s.max) * 1.1) + ss(s.life - 2, s.life, s.t) * .25 : 1; u.uGone.value = M.gone; if (s) G.lights.push({ x: a.pos.x + Math.sin(M.yaw), y: a.pos.y - Math.cos(M.yaw), z: a.pos.z + 1, r: 3.4, c: [1, .80, .46], i: .5 + .8 * s.hit });
}
// flowers of fire that heal her and burst at whoever comes near
function garden(G) { const p = G.a.pos, S = G.first; for (const b of W.buds) wilt(b); W.buds.length = 0; W.bed = { x: p.x, y: p.y, z: p.z, t: 0, life: 9, next: 1 }; const n = 6, a0 = rr(0, 6); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, l = room(G, p.x, p.y, p.z, Math.atan2(Math.cos(a), -Math.sin(a)), 2.0, .8, .7); if (l < 1.0) continue; const x = p.x + Math.cos(a) * Math.min(l, 1.9), y = p.y + Math.sin(a) * Math.min(l, 1.9), z = floor(G, x, y, p.z); later(G, .12 + i * .06, () => { if (away(G)) return; const L = S.lily.open(x, y, z + .02, .46, { n: 4, hold: 8.6 }); W.buds.push({ x, y, z, L, t: 0, sd: rr(0, 6) }); dust(G, x, y, z, 2, .8); G.magic?.play('sparkburst', x, y, z + .4, { s: .4, t: .16 }); cry(G, .25, 'glasstap'); }); } }
const wilt = b => { for (const p of b.L || []) p.hold = Math.min(p.hold, Math.max(.28, p.t)); };
function gardenStep(G, dt) {
  const B = W.bed; if (!B) return; B.t += dt; if (B.t > B.life) { W.bed = null; W.buds.length = 0; return; } const a = G.a, X = G.magic; B.next -= dt; if (B.next <= 0 && W.buds.length) { B.next = 1; if (Math.hypot(a.pos.x - B.x, a.pos.y - B.y) < 2.5) give(G, G.maxHp * .025, 1.5); }
  for (let i = W.buds.length - 1; i >= 0; i--) { const b = W.buds[i]; b.t += dt; const k = Math.min(1, b.t * 3) * Math.min(1, (B.life - B.t) * 1.4), up = .46 + .05 * Math.sin(G.time * 2.2 + b.sd); G.fx.halo(b.x, b.y - .02, b.z + up, .62, [1, .66, .28], .55 * k, b.sd % 1); G.fx.one(b.x, b.y - .04, b.z + up, { shape: EMBER, c: [1, .80, .42], s: .16 * k, s1: .12 * k, life: .04 }); G.lights.push({ x: b.x, y: b.y, z: b.z + .6, r: 2.8, c: [1, .66, .30], i: .55 * k }); if (Math.random() < dt * 1.6) G.fx.one(b.x, b.y, b.z + up, { shape: EMBER, c: [1, .78, .4], s: .04, s1: 0, life: 1.1, vz: .7, sway: .5 });
    if (b.t < .4) continue; const f = near(G, b.x, b.y, .72, b.z)[0]; if (!f) continue; W.buds.splice(i, 1); wilt(b); G.first.lily.open(b.x, b.y, b.z, .98, { n: 5, life: .8 }); X?.light(b.x, b.y, b.z + .8, 5.5, [1, .6, .25], 1.4, .45); X?.mark('scorch', b.x, b.y, 1, { t: 4 }); X?.wind(b.x, b.y, 2.4, .8, .5); G.shake(.12); cry(G, .7, 'sp_bloom', 'boom'); for (const g of near(G, b.x, b.y, 1.5, b.z)) singe(G, g, 1.0, { x: b.x, y: b.y, kb: 5, poise: 1.4 }); }
}
// once in two minutes the light refuses to go out
function vigil(G) { const a = G.a, s = G.save, X = G.magic; W.vigil = G.time + 120; s.hp = Math.min(G.maxHp, Math.ceil(G.maxHp * .34) + 1); G.slow = Math.max(G.slow, .5); X?.dim(.55, .5); cry(G, 1, 'sp_charge', 'wardshot'); later(G, .10, () => { if (away(G)) return; a.inv = Math.max(a.inv, 1.8); G.dawn(a.pos.x, a.pos.y, 4.6, 1.2 * G.mul); G.ui.number(a.shown('head', V(0, 0, .4)), 'Not yet', 'heal'); X?.pillar(a.pos.x, a.pos.y, a.pos.z, { kind: 'light', r: 1.0, h: 5.5, t: .5, a: .35, follow: a }); }); }

// ---------- what her path hears and does ----------
const CUTS = ['cut1', 'cut2', 'crash'];
function listen(G) { // looks at her own moves and sends the steps of the path after them
  const a = G.a, m = a.act, S = G.first; if (m?.first && !m.path) m.path = {}; const P = m?.path; if (P) {
    if (m.first === 'crash' && m.boom && !P.split) { P.split = 1; if (has(G, 'warden_split')) split(G); }
    if (m.first === 'whirl' && m.b3 && !P.halo) { P.halo = 1; if (has(G, 'warden_halo')) halo(G, a.pos.x, a.pos.y, a.pos.z, m.far ? 4.4 : 3.1); }
    if (m.first === 'mend' && m.healed && !P.mend) { P.mend = 1; if (has(G, 'warden_shield')) raiseShield(G); if (has(G, 'warden_garden')) garden(G); }
    if (m.first === 'dawn' && m.did && !P.dawn && m.name === 'raise' && S.sun.m.visible) { P.dawn = 1; const x = a.pos.x, y = a.pos.y, z = a.pos.z; if (has(G, 'warden_beacon')) for (const f of near(G, x, y, 6.2, z, 3)) { f.wLit = G.time + 6.5; later(G, .35, () => { if (alive(G, f)) { G.magic?.status(f, 'marked', 6); if (f.mg) f.mg.pulse = 99; } }); } if (has(G, 'warden_noon')) later(G, .30, () => { if (!away(G)) noon(G, x, y, z, 5.2); }); }
  }
  if (has(G, 'warden_return')) for (const s of G.shots) if (s.kind === 'coal' && !s.path) { s.path = 1; second(G, s); }
  if ((G.dodgeAt || -9) !== W.dodge) { W.dodge = G.dodgeAt || -9; if (G.time - W.dodge < .2 && has(G, 'warden_turn')) { W.counter = G.time + 2.6; cry(G, .5, 'sp_charge', 'flare'); } }
  if (W.counter > G.time) { const L = lamp(G); G.fx.halo(L.x, L.y, L.z, .85, [1, .78, .40], .7); G.lights.push({ x: L.x, y: L.y, z: L.z, r: 5, c: [1, .76, .40], i: 1.1 }); if (Math.random() < dtNow * 30) G.fx.one(L.x + rr(-.2, .2), L.y, L.z + rr(-.2, .2), { shape: STAR, c: HOT, s: rr(.07, .15), s1: 0, life: .25, rot: rr(0, 1) }); }
}
let dtNow = 0;
const mod = {
  tick(G, dt) { dtNow = dt; if (!W.tied) W.tie?.(); common(G, dt); if (W.visit !== G.visit) { mod.clear(G); W.visit = G.visit; } if (away(G)) { if (W.live) { mod.clear(G); W.live = 0; } shieldStep(G, dt); return; } W.live = 1; if (G.save.calling === 'warden' || !G.save.calling) listen(G); noonStep(G, dt); haloStep(G, dt); shieldStep(G, dt); gardenStep(G, dt);
    for (let i = W.burns.length - 1; i >= 0; i--) { const b = W.burns[i]; b.t += dt; if (b.t > b.life) { W.burns.splice(i, 1); continue; } b.next -= dt; if (b.next <= 0) { b.next = .5; for (const f of near(G, b.x, b.y, b.r, b.z)) { mild(G, f, .15, from(f, b.x, b.y), { fire: 1, own: 'path' }); G.arms?.ink.burn(f, f.a.pos.x, f.a.pos.y); } } } },
  clear(G) { for (const b of W.back) { b.r1?.end(); b.r2?.end(); } for (const b of W.buds) wilt(b); for (const r of W.rings) { r.mark?.stop(); r.wall?.stop(); } W.noon?.mark?.stop(); W.back.length = W.burns.length = W.rings.length = W.buds.length = 0; W.shield = W.noon = W.bed = null; W.counter = 0; if (W.mesh) { W.mesh.gone = 0; if (W.mesh.seen) { W.mesh.m.visible = false; W.mesh.seen = 0; } } },
};

const step = (id, name, text, more) => ({ id: 'warden_' + id, name, text, ...more });
export default {
  id: 'warden', gift: GIFTS.warden,
  path: [
    { id: 'light', name: 'Light', text: 'Coals and dawn. For a Warden who strikes from afar.', steps: [
      step('tinder', 'Dry Tinder', 'The ground goes on burning for three seconds where an Ember Bolt bursts.', { cost: 1 }),
      step('wick', 'Long Wick', 'The lantern holds 20 more light, and every skill costs a tenth less.', { cost: 1, stat: { lt: 20 }, times: { cost: .9 } }),
      step('return', 'The Coal Comes Back', 'A second coal flies out beside the first, swings round behind the foe and returns. If it finds nobody it comes home and gives back a little light.', { cost: 2 }),
      step('beacon', 'Beacon', 'Foes that the Dawn Ring has touched glow for six seconds. Every blow on them does a quarter more.', { cost: 2 }),
      step('noon', 'Standing Dawn', 'The Dawn Ring stays on the ground for eight seconds. Inside it you heal, foes walk slowly and burn, and dark bolts go out.', { cost: 3 })] },
    { id: 'staff', name: 'Staff', text: 'Wood, iron and good footwork. For a Warden who stands close.', steps: [
      step('split', 'Split Ground', 'The third blow of the staff splits the ground five steps ahead of you, and light comes up through it.', { cost: 1 }),
      step('ash', 'Seasoned Ash', 'Four more attack, and one blow in twenty more is a critical one.', { cost: 1, stat: { atk: 4, crit: .05 } }),
      step('halo', 'Ring of Light', 'The Crescent Sweep leaves a low ring of fire for four seconds. It burns and pushes back whoever crosses it.', { cost: 2 }),
      step('turn', 'Turn With It', 'After a clean dodge the lantern flares, and the next blow of the staff does almost twice the harm.', { cost: 2 }),
      step('comet', 'The Long Chain', 'On the second turn of the Crescent Sweep you let the chain run out. The lantern flies round you and strikes everything within five steps.', { cost: 3 })] },
    { id: 'care', name: 'Care', text: 'Closed wounds and open doors. For a Warden who means to come home.', steps: [
      step('share', 'Kindly Light', 'When a foe falls nearby, a small light leaves it, flies to the lantern and gives back some health.', { cost: 1 }),
      step('heart', 'Stout Heart', 'You have 25 more health.', { cost: 1, stat: { hp: 25 } }),
      step('shield', 'Pane of Light', 'Mend also raises a shield that turns toward whoever threatens you. It takes blows worth a third of your health, and it stuns those nearby when it breaks.', { cost: 2 }),
      step('vigil', 'Not Yet', 'Once in two minutes a blow that would end you leaves you standing with a third of your health, and light bursts out of the lantern.', { cost: 2 }),
      step('garden', 'Lantern Garden', 'Mend plants six flowers of fire. They heal you while you stand among them and burst when a foe comes near.', { cost: 3 })] },
  ],
  init(G) {
    tools(G); gifts(G); W.mesh = new Shell(G);
    ground(G, 'noon', `float g=smoothstep(0.,.035,uK),n=gn(vec2(cos(t),sin(t))*7.+uTime*.25),er=smoothstep(.90,1.,uK),h=gn(p*9.); float R=.955,l1=abs(r-R),l2=abs(r-R+.045); a=smoothstep(1.,.99,r)*(.10+.05*step(.5,gn(p*3.+uTime*.05))); float w=.013+.010*n; if(l1<w){ a=1.; c=mix(vec3(1.,.95,.78),c,step(w*.5,l1)); } if(l2<.0045) a=.8;
      float s=t+uTime*.03,q=abs(fract(s*12./6.28319)-.5)*6.28319/12.*r,k=.030*(1.-smoothstep(.40,.86,r))*step(.36,r); if(q<k){ a=.62; if(q<k*.45) c=vec3(1.,.95,.78); } float s2=t-uTime*.05,q2=abs(fract(s2*24./6.28319)-.5)*6.28319/24.*r; if(abs(r-.885)<.010&&q2<.014) a=.9; float l3=abs(r-.335); if(l3<.006) a=.75; if(abs(r-.31)<.0035) a=.6; vec2 e=p/vec2(.075,.10); float L=length(e); if(abs(L-1.)<.10||(L<1.&&abs(fract(e.x*1.6+.5)-.5)<.07)) a=.8;
      a*=step(r,g*1.02); if(h<er*1.1-.05) a=0.;`);
    ground(G, 'halo', `float n=gn(vec2(cos(t),sin(t))*6.+vec2(uTime*.7,-uTime*.4)),n2=gn(vec2(cos(t),sin(t))*17.-uTime*1.3),er=smoothstep(.80,1.,uK),R=.893,w=(.030+.060*n*n2+.012)*smoothstep(0.,.05,uK)*(1.-.55*er),d=r>R?w*1.35-(r-R):w*.55-(R-r); if(d<0.||gn(p*13.)<er*1.1-.05) a=0.; else { a=1.; c=d<.010?vec3(.62,.20,.08):d<.028?vec3(.96,.48,.16):vec3(1.,.82,.44); if(abs(r-R)<.008) c=vec3(1.,.95,.78); } a=max(a,.16*smoothstep(.28,.0,abs(r-R))*step(r,1.)*(1.-er)); if(a<.2&&a>0.) c=uC.rgb;`);
    const tie = () => { if (W.tied || !G.first) return; W.tied = 1; G.first.more.push(dt => { if (W.back.length) backStep(G, dt); }); const boom = G.boom; G.boom = function (s) { const r = boom.call(this, s); if (s.kind === 'coal' && has(this, 'warden_tinder') && this.save.calling === 'warden' && !away(this)) burn(this, s.x, s.y, floor(this, s.x, s.y, s.z - 1), s.big ? 1.3 : 1); return r; }; }; W.tie = tie; tie(); G.loading2?.then(tie, tie); runs(G, mod);
  },
  tick(G) { runs(G, mod); },
  clear(G) { mod.clear(G); },
  // how much heavier a blow gets
  weigh(G, f, k, o) { let w = 1; if (f.wLit > G.time) w *= 1.25; if (W.counter > G.time && CUTS.includes(G.a.act?.first) && !o.own) w *= 1.9; return w; },
  hit(G, f, d, crit, o) { if (G.a.act?.first === 'crash' && !o?.own && (f.dist ?? 0) < 6) keptFlame(G, f); if (W.counter > G.time && CUTS.includes(G.a.act?.first) && !o?.own) { W.counter = 0; const c = f.center(), X = G.magic; G.first?.lily.open(c.x, c.y, c.z - .5, .85, { n: 5, life: .6 }); X?.punch(.16, .3, c.x, c.y); X?.light(c.x, c.y, c.z, 6, [1, .72, .34], 1.5, .4); X?.wind(c.x, c.y, 3, 1, .5); G.stop = Math.max(G.stop, .10); cry(G, .8, 'sp_greathit', 'crit'); } },
  hurt(G, d) {
    const s = W.shield; if (s && d > 0) { const take = Math.min(d, s.hp); s.hp -= take; s.hit = 1; d -= take; const a = G.a, y = W.mesh?.yaw ?? a.yaw; G.fx.burst({ x: a.pos.x + Math.sin(y) * 1.1, y: a.pos.y - Math.cos(y) * 1.1, z: a.pos.z + 1.2 }, 9, { shape: STREAK, c: HOT, v: 5, up: 2, g: 6, s: .05, life: .3 }); cry(G, .7, 'glasstap', 'clank'); G.shake(.14); a.inv = Math.max(a.inv, .35); if (s.hp <= 0) shatter(G); if (d <= 0) return 0; }
    if (d >= G.save.hp && has(G, 'warden_vigil') && G.time > W.vigil && !G.a.dead) { vigil(G); return 1; } return d;
  },
  slain(G, f) { if (has(G, 'warden_share') && !away(G) && (f.dist ?? 0) < 12) { const c = f.center(); home(G, c, 1, () => { if (!away(G)) { give(G, G.maxHp * .045, 3); cry(G, .35, 'heal'); } }); } },
};
export const path = W;

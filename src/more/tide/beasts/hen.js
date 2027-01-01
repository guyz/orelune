// The Tithe Hen as she is seen and heard in a hunt. town/clash/chase.js shows the fight, this file adds what only she has: eggs, feathers, wind, her shadow, and the small birds that fly up before she comes back.
import * as T from '../../../../vendor/three.module.js';
import { LEAN } from '../../../shelf.js';
import { SOFT, STREAK, PUFF, RING, STAR } from '../../../fx.js';
import { LOOK, PARTS, Chase } from './clash/chase.js';
import { MORE } from './clash/body.js';
import { HEN } from './hen_body.js';
import { EGGS } from './hen_fight.js';
import { Flock } from './birds.js';
import { voices } from './voice.js';
const hyp = Math.hypot, yawTo = (x, y) => Math.atan2(x, -y), TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), rr = (a, b) => a + (b - a) * Math.random();
const _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'ZYX'), NEVER = Chase.prototype;
MORE.tithehen = HEN;
PARTS.tithehen = { egg: 9, broken: 5, scrape: 5, quill0: LEAN ? 14 : 26, quill1: LEAN ? 14 : 26, quill2: LEAN ? 10 : 18, tern: 27, ternR: 27, ternL: 27, rock0: 12, rock1: 12 };
// how the eggs stand in their scrapes, always the same: also town/seabeast.js draws them, before and after a hunt
export const STAND = EGGS.map(([x, y], i) => ({ x, y, yaw: i * 2.4, lean: .10 + .05 * (i % 3), s: .94 + .05 * (i * 7 % 4) }));
export const lay = (put, i, x, y, z, whole = 1, shake = 0) => { const q = STAND[i]; put('scrape', x, y, z - .02, _q.setFromEuler(_e.set(0, 0, q.yaw)), 1.12); if (whole) put('egg', x, y, z + .03, _q.setFromEuler(_e.set(q.lean + shake, shake * .7, q.yaw * 1.7)), q.s); else put('broken', x, y, z + .02, _q.setFromEuler(_e.set(0, 0, q.yaw)), 1); };
// Her shadow has her own shape, so nobody takes it for a cloud. It is one more kind of mark on the ground (town/clash/field.js draws them): uH is how far the wings are spread
// It has the feathers of a bird: six quills at each wing tip that stand apart, the row behind the arm, and an opened tail
const RIM = 13.2; // so far from the middle of her nest a fighter can go
const CAP = `float cap(vec2 p,vec2 a,vec2 b,float r0,float r1){ vec2 d=b-a; float t=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*t)-mix(r0,r1,t); } `;
const BIRD = `float s=sin(uYaw),k=-cos(uYaw); vec2 p=vec2(q.x*k-q.y*s,q.x*s+q.y*k)/uR; float soft=mix(.075,.020,uC.a),X=abs(p.x),h=uH; vec2 w=vec2(X/mix(.60,1.,h),p.y+(1.-h)*X*.16);
  float m=(length((vec2(X,p.y-.02))/vec2(.145,.29))-1.)*.145; m=min(m,cap(vec2(X,p.y),vec2(0.,.22),vec2(0.,.45),.082,.055)); m=min(m,cap(vec2(X,p.y),vec2(0.,.50),vec2(0.,.62),.060,.002));
  m=min(m,cap(w,vec2(.08,.15),vec2(.40,.24),.110,.085)); m=min(m,cap(w,vec2(.40,.24),vec2(.58,.20),.085,.050));
  for(int i=0;i<6;i++){ float n=float(i); m=min(m,cap(w,vec2(.10+.082*n,.18+.010*n),vec2(.13+.098*n,-.17+.040*n),.050,.036)); }
  for(int i=0;i<6;i++){ float n=float(i),an=.46-.29*n-(1.-h)*.25,l=.40-.012*n*n; m=min(m,cap(w,vec2(.555,.20),vec2(.555,.20)+l*vec2(cos(an),sin(an)),.034,.016)); }
  for(int i=0;i<4;i++){ float n=float(i),an=.27*n; m=min(m,cap(vec2(X,p.y),vec2(0.,-.20),vec2(0.,-.20)+(.40-.012*n*n)*vec2(sin(an),-cos(an)),.030,.050)); }
  a=smoothstep(soft,-soft,m)*.72*uK; c=vec3(.05,.03,.10);`;
// The marks of her blows are thin: a clear edge, almost nothing inside, and one narrow band that runs outward. When the band reaches the edge the blow falls. What comes shows on herself
const EDGE = `float thin(float e,vec2 q){ float n=vn(q*3.1+uSeed)*.04; return smoothstep(.0,.025,e-n*.4)*smoothstep(.115,.065,e+n); } `;
const THIN = {
  circle: `float r=length(q),e=uR-r,f=uR*uK; a=.03+.24*smoothstep(f-.8,f,r)*step(r,f); a=max(a,.92*thin(e,q)); a*=smoothstep(0.,.02,e);`,
  cone: `float r=length(q),y=atan(q.x,-q.y)-uYaw; y=abs(atan(sin(y),cos(y))); float e=min(uR-r,(uH-y)*r),f=uR*uK; a=.025+.24*smoothstep(f-.9,f,r)*step(r,f); a=max(a,.92*thin(e,q)*smoothstep(uR*.18,uR*.5,r)); a*=smoothstep(0.,.02,e);`,
  // the wind: thin lines that run along the ground, first toward her, then away from her
  wind: `float r=length(q),y=atan(q.x,-q.y)-uYaw; y=atan(sin(y),cos(y)); float e=min(uR-r,(uH-abs(y))*r),f=uR*uK,g=y*9.+uSeed,o=floor(g),v=fract(vn(vec2(o*7.3,uSeed))*5.+r*.16+uTime*(1.1+.5*vn(vec2(o,3.)))),l=smoothstep(.62,.80,v)*smoothstep(1.,.93,v)*smoothstep(.055*9./max(r,1.),.02*9./max(r,1.),abs(fract(g)-.5+.10*sin(r*1.3+o)))*smoothstep(1.4,3.,r); a=.02+.14*smoothstep(f-1.1,f,r)*step(r,f); a=max(a,.85*thin(e,q)*smoothstep(uR*.3,uR*.7,r)); c=mix(c,vec3(.93,.95,.97),l*(1.-step(.5,a))); a=max(a,l*.55); a*=smoothstep(0.,.02,e);`,
  lane: `float s=sin(uYaw),k=-cos(uYaw),f=q.x*s+q.y*k,g=abs(q.x*k-q.y*s),e=min(uH-g,min(f+.4,uR-f)),n=uR*uK; a=.025+.26*smoothstep(n-1.4,n,f)*step(f,n); float d=fract(f*.36+g*.30-uTime*1.1); a=max(a,.34*smoothstep(.80,.86,d)*smoothstep(1.,.94,d)*smoothstep(.2,.7,e)*smoothstep(uH*.86,uH*.5,g)); a=max(a,.92*thin(e,q)); a*=smoothstep(0.,.02,e);`,
};
const paintOf = (S, base, name, fn, code) => { if (S.marks.spare[name]) return name; const M = S.marks.mesh(base), f = M.material.fragmentShader, i = f.indexOf('vec3 c=uC.rgb;') + 14, j = f.indexOf('oC=vec4(c', i); if (i < 14 || j < 0) { M.removeFromParent(); return base; } M.material.fragmentShader = f.slice(0, i).replace('void main()', fn + 'void main()') + code + f.slice(j); S.marks.spare[name] = [M]; const mesh = S.marks.mesh, me = S.marks; if (!me.own9) { me.own9 = {}; me.mesh = function (kind) { const o = this.own9[kind]; if (!o) return mesh.call(this, kind); const N = mesh.call(this, o[0]); N.material.fragmentShader = o[1]; return N; }; } me.own9[name] = [base, M.material.fragmentShader]; return name; };
const shadow = S => S.marks.add(paintOf(S, 'shade', 'bird9', CAP, BIRD), { x: 0, y: 0, r: 3, h: 1 });
// feathers that come loose: they swing down like a leaf and lie for a while
class Down {
  constructor() { this.L = []; }
  shed(x, y, z, n, o = {}) { for (let i = 0; i < n; i++) { const a = o.yaw === undefined ? rr(0, TAU) : o.yaw + rr(-.6, .6), v = rr(.4, 1) * (o.v ?? 3); this.L.push({ n: 'quill' + (Math.random() * 3 | 0), x: x + rr(-1, 1) * (o.r ?? 1), y: y + rr(-1, 1) * (o.r ?? 1), z: z + rr(-.4, .6), vx: sin(a) * v, vy: -cos(a) * v, vz: rr(.4, 1) * (o.up ?? 2.4), a: rr(0, TAU), w: rr(1.6, 3), b: rr(0, TAU), t: 0, life: rr(5, 8), s: rr(.55, 1.15) * (o.s ?? 1) }); } if (this.L.length > (LEAN ? 34 : 64)) this.L.splice(0, this.L.length - (LEAN ? 34 : 64)); }
  tick(dt, floor, put) { for (const f of [...this.L]) { f.t += dt; if (f.t > f.life) { this.L.splice(this.L.indexOf(f), 1); continue; } if (!f.lie) { const g = floor(f.x, f.y) + .05, sw = sin(f.t * f.w * 2 + f.b); f.vx *= 1 - 1.6 * dt; f.vy *= 1 - 1.6 * dt; f.vz = Math.max(-1.05 - .35 * cos(f.t * f.w * 4), f.vz - 7 * dt); f.x += (f.vx + cos(f.a) * sw * .9) * dt; f.y += (f.vy + sin(f.a) * sw * .9) * dt; f.z += f.vz * dt; f.roll = sw * .8; if (f.z < g) { f.z = g; f.lie = 1; f.roll = .1; } } const k = f.s * clamp((f.life - f.t) / .7); put(f.n, f.x, f.y, f.z, _q.setFromEuler(_e.set(1.45 + (f.lie ? .1 : .35 * f.roll), f.roll || 0, f.a + f.t * (f.lie ? 0 : .8))), k); if (f.lie && !f.still) { f.still = 1; f.a += f.t * .8; } } }
}
const make = S => {
  const G = S.G, B = () => S.F.beast, a = S.beast.a, down = S.down = new Down(), birds = S.birds = new Flock(), old = n => NEVER[n], stones = []; let eggs = [], shade = null, windT = 0; voices(G, 'hen'); G.snd.chapter?.('climb'); G.snd.chapter?.('coast'); G.snd.chapter?.('wilds');
  const at = (x, y) => [S.X(x), S.Y(y), S.Z(x, y)], feathers = (n, o = {}) => { const p = S.beast.at('chest'); down.shed(p.x, p.y, p.z, LEAN ? Math.ceil(n * .6) : n, { r: 1.2, ...o }); };
  // stones that fly along the ground when she scratches
  const fling = (x, y, yaw, n, v = 9) => { for (let i = 0; i < n; i++) { const b = yaw + rr(-.55, .55), w = v * rr(.55, 1.1); stones.push({ n: 'rock' + (i & 1), x: x + rr(-.5, .5), y: y + rr(-.4, .4), z: rr(.1, .5), vx: sin(b) * w, vy: -cos(b) * w, vz: rr(2, 5), t: 0, s: rr(.14, .34), a: rr(0, 6), w: rr(4, 11) }); } if (stones.length > 22) stones.splice(0, stones.length - 22); };
  S.on_eggs = ({ L }) => { eggs = L.map((e, i) => ({ e, i, shake: 0 })); };
  S.on_egg = ({ e, m, x, y }) => {
    const [X, Y, Z] = at(x, y); S.hear('eggcrack', { x, y }, 1) || S.hear('glasscrack', { x, y }, .8); S.hear('hencry', B(), 1); G.fx.burst({ x: X, y: Y, z: Z + .5 }, LEAN ? 10 : 18, { shape: SOFT, c: [.96, .72, .22], a: .95, add: 0, v: 2.6, up: 3, g: 9, s: .13, s1: .04, life: .8, r: .3 }); G.fx.burst({ x: X, y: Y, z: Z + .5 }, 12, { shape: STREAK, c: [.82, .92, .86], a: .9, add: 0, v: 3.6, up: 3, g: 8, s: .07, life: .6, r: .3 }); S.jolt(x, y, .15); a.anger = 1; a.flash = Math.max(a.flash, .5); feathers(5, { up: 3.5 });
    if (m.me) G.ui.toast('You stepped on an egg. She has seen it');
  };
  // ---------- her own blows ----------
  S.on_act = q => { const n = q.name, b = S.beast; b.act(n, q.dur, { wind: q.wind }); if (n === 'peck9') S.hear('hencluck', B(), .7); if (n === 'kick9') { S.hear('hencluck', B(), .8); S.soon(q.wind * .5, () => { const p = b.at('R2'); S.dust(p.x - S.L.x, p.y - S.L.y, 1, 4); S.hear('sandrun', B(), .7) || S.hear('stone', B(), .6); fling(B().x, B().y, B().yaw + Math.PI, 3, 5); }); } if (n === 'wake') { S.hear('henwind', B(), .9); S.soon(1.15, () => S.hear('henbeat', B(), .8)); S.soon(1.5, () => S.hear('henbeat', B(), .7)); } if (n === 'gust') { windT = q.wind; S.hear('hencry', B(), .55); S.hear('wings', B(), .8); S.gusts = q.n; } if (n === 'leaptup') { S.hear('hencluck', B(), .8); S.hear('robefall', B(), .5); } if (n === 'leaptdown') S.hear('gannetdive', B(), 1); if (n === 'thump') S.hear('wings', B(), .5); };
  S.on_struck = q => { const f0 = a.flash; old('on_struck').call(S, q); if (a.flash > f0) { a.flash = Math.max(f0, .17); const u = a.mat?.uniforms.uFlash?.value; if (u) u.w = a.flash; } }; // her pale feathers would turn white as a ghost at every strike
  S.on_blow = q => {
    const X = G.magic, s = sin(q.yaw), c = -cos(q.yaw), r = q.name === 'peck9' ? 3.4 : 2.6, [x, y, z] = at(q.x + s * r, q.y + c * r); if (q.name === 'peck9') { S.hear('beakstab', B(), 1); S.hear('hit_stone', B(), .7); X.punch?.(.25, .25, x, y); X.rubble(x, y, z + .1, { n: LEAN ? 7 : 12, s: .11, v: 4.4, up: 4, r: .3 }); G.fx.one(x, y, z + .5, { shape: STAR, c: [1, .95, .84], s: 1.2, s1: .1, life: .15, rot: rr(0, 1.5) }); G.fx.one(x, y, z + .15, { shape: RING, c: [.95, .90, .80], a: .5, s: .4, s1: 1.8, ease: 1, life: .22 }); X.crater(x, y, z, .9, { t: 3 }); S.dust(q.x + s * r, q.y + c * r, 1.1, 6); S.jolt(q.x, q.y, .25); return; }
    S.hear('greatswing', B(), .7); S.hear('rockfall', B(), .5); fling(q.x - s * -.8, q.y - c * -.8, q.yaw, LEAN ? 8 : 12, 11); for (let i = 1; i < 6; i++) { const b = q.yaw + rr(-.45, .45); S.dust(q.x + sin(b) * i, q.y - cos(b) * i, 1.1, 2); } S.jolt(q.x, q.y, .2); };
  S.on_gust = q => {
    const [x, y, z] = at(q.x, q.y), n = LEAN ? 26 : 48; S.hear('gust', B(), 1); S.hear('gale', B(), .8); S.hear('henbeat', B(), 1); S.jolt(q.x, q.y, .22); G.magic.wave(x, y, z + .1, { kind: 'dust', yaw: q.yaw, arc: q.half, r0: 1.4, r1: q.r, h: 1.3, t: .7 });
    for (let i = 0; i < n; i++) { const b = q.yaw + rr(-q.half, q.half) * .95, d = rr(1.4, 6), v = rr(11, 17), X = x + sin(b) * d, Y = y - cos(b) * d, st = i % 3; G.fx.one(X, Y, z + rr(.2, 2.6), { shape: st ? STREAK : PUFF, c: st ? [.93, .95, .97] : S.C.dust, a: st ? .42 : .38, add: 0, s: st ? .05 : rr(.25, .5), s1: st ? .02 : 1.1, w: st ? 13 : 1, rot: Math.atan2(-cos(b) * .8, sin(b)), life: rr(.35, .65), vx: sin(b) * v, vy: -cos(b) * v, vz: rr(-.2, .8), drag: 1.2 }); } feathers(4, { yaw: q.yaw, v: 11, up: 2 }); fling(q.x + sin(q.yaw) * 2.4, q.y - cos(q.yaw) * 2.4, q.yaw, 3, 8); if (S.F.me && S.F.inside({ kind: 'cone', x: q.x, y: q.y, r: q.r, half: q.half, yaw: q.yaw }, S.F.me.x, S.F.me.y)) G.shake(.3);
  };
  // up, along and down
  S.on_off = q => { const [x, y, z] = at(q.x, q.y); S.hear('henbeat', q, 1); S.hear('gust', q, .7); S.soon(.42, () => S.hear('henbeat', q, .8)); S.soon(.86, () => S.hear('henbeat', q, .55)); G.magic.wave(x, y, z, { kind: 'dust', r0: .8, r1: 5.6, h: 1, t: .6, quiet: 1 }); S.dust(q.x, q.y, 1.7, 11); S.jolt(q.x, q.y, .2); feathers(6, { up: 1 }); };
  S.on_stoop = q => { S.hear('gale', q, .7); S.hear('hencry', q, .8); };
  S.on_thump = q => { const [x, y, z] = at(q.x, q.y); S.dust(q.x, q.y, q.soft ? 1.3 : 2.1, q.soft ? 8 : 15); feathers(q.soft ? 3 : 7, { up: 3.4, v: 5 }); if (q.soft) { S.hear('giantstep', q, .9); S.jolt(q.x, q.y, .25); return; } S.hear('greatslam', q, 1); S.hear('rockfall', q, .6); S.jolt(q.x, q.y, .75); G.magic.wave(x, y, z, { kind: 'dust', r0: .8, r1: q.r + 1, h: 1.1, t: .55 }); S.stone(q.x, q.y, 1); G.magic.crater(x, y, z, q.r * .7, { t: 4 }); for (const o of eggs) if (o.e.ok) o.shake = clamp(1 - hyp(o.e.x - q.x, o.e.y - q.y) / 9); };
  S.on_under = q => { S.hear('gust', q, .7); S.dust(q.x, q.y, 1.2, 5); };
  S.on_edge = q => { const [x, y, z] = at(q.x, q.y), s = sin(q.yaw), c = -cos(q.yaw); birds.rise(x, y, z, undefined, { r: 1.6, yaw: q.yaw, from: 1 }); S.hear('gull', q, 1); S.hear('rockfall', q, .35); const t = [.4, .8, 1.1]; for (const d of t) S.soon(d, () => { S.dust(q.x + rr(-1.6, 1.6) * c, q.y + rr(-1.6, 1.6) * s, 1, 3); if (d > 1) { S.hear('henbeat', q, .8); S.hear('gust', q, .7); } }); };
  S.on_pass = q => { S.hear('gannetdive', q, 1); S.hear('greatswing', q, .9); S.jolt(q.x, q.y, .3); S.passing = 1; feathers(3); };
  S.on_phase = q => { old('on_phase').call(S, q); a.anger = Math.max(a.anger, .5 * q.n - .5); feathers(12, { up: 4, v: 4 }); };
  // ---------- each picture ----------
  S.things = dt => {
    old('things').call(S, dt); const L = S.loose, F = S.F, put = (...q) => L.put(...q), b = B(), T0 = S.t; for (const o of eggs) { const [x, y, z] = at(o.e.x, o.e.y); o.shake = Math.max(0, o.shake - dt * 1.4); lay(put, o.i, x, y, z, o.e.ok, o.shake * .22 * sin(T0 * 31 + o.i)); }
    down.tick(dt, (x, y) => G.W.z(x, y, S.L.z + 1), put); birds.tick(dt, put);
    for (const q of [...stones]) { q.t += dt; if (q.t > 2.2) { stones.splice(stones.indexOf(q), 1); continue; } q.vz -= 15 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.z < .06) { q.z = .06; q.vz = Math.abs(q.vz) > 1.6 ? -q.vz * .34 : 0; q.vx *= .62; q.vy *= .62; q.w *= .6; } q.a += q.w * dt; put(q.n, S.X(q.x), S.Y(q.y), S.Z(q.x, q.y) + q.z, _q.setFromEuler(_e.set(q.a, q.a * .7, q.a * .3)), q.s * clamp((2.2 - q.t) / .4)); }
    // her anger cools down slowly, and the ruff with it
    const calm = b.wrath > F.t ? 1 : F.over ? 0 : (b.phase - 1) * .28; a.anger = damp(a.anger, calm, 1.4, dt); a.look.x = 0; if (F.on && !F.over && b.eye && !b.act) { const e = b.eye, d = Math.atan2(e.x - b.x, -(e.y - b.y)) - b.yaw; a.look.x = Math.atan2(sin(d), cos(d)); a.lookW = damp(a.lookW, 1, 5, dt); } else a.lookW = damp(a.lookW, 0, 5, dt);
    // before the wind goes out, it is drawn in: dust and down run along the ground to her
    if (S.F.over && !S.said9) { S.said9 = 1; document.querySelector('.place')?.classList.remove('on'); } // the name of the land does not come up again behind her bar
    if (!S.F.on && !S.F.over && (S.wind9 = (S.wind9 ?? .25) - dt) < 0) { S.wind9 = rr(6, 9); S.hear('henwind', B(), .85); } // up here one hears the wind before one sees her move
    if (windT > 0) { windT -= dt; for (let i = 0; i < (LEAN ? 1 : 2); i++) { const w = b.yaw + rr(-1, 1), d = rr(4, 10), x = b.x + sin(w) * d, y = b.y - cos(w) * d, [X, Y, Z] = at(x, y); G.fx.one(X, Y, Z + rr(.1, .8), { shape: i ? STREAK : PUFF, c: i ? [.93, .95, .97] : S.C.dust, a: i ? .34 : .30, add: 0, s: i ? .04 : .22, s1: .06, w: i ? 9 : 1, rot: Math.atan2(cos(w) * .8, -sin(w)), life: .55, vx: -sin(w) * d * 1.4, vy: cos(w) * d * 1.4, vz: .3 }); } }
    // her shadow while she is out of sight
    const s = F.shade; if (s && s.k > .02) { if (!shade) { shade = shadow(S); shade.yaw = b.yaw; shade.x = s.x; shade.y = s.y; } const vx = (s.x - shade.x) / dt, vy = (s.y - shade.y) / dt, near = clamp((s.r - 1.9) / 1); if (hyp(vx, vy) > 1.2) { const d = Math.atan2(vx, -vy) - shade.yaw; shade.yaw += Math.atan2(sin(d), cos(d)) * Math.min(1, dt * 5); } shade.x = s.x; shade.y = s.y; const bt = sin(T0 * 3.3), was = shade.bt ?? 0; shade.bt = bt; if (bt > 0 !== was > 0 && bt > 0 && near < .05) S.hear('henbeat', s, .62); /* one hears each beat of the wings that one sees on the ground */ shade.r = 2.7 + 1.9 * near * near + .12 * bt; shade.h = near > .05 ? lerp(shade.h, 1 - near * .30, Math.min(1, dt * 9)) : .5 + .5 * Math.sign(bt) * Math.abs(bt) ** .7; shade.a = .56 + .44 * near; shade.k = s.k * (.88 + .12 * near); } else if (shade) { S.marks.end(shade); shade = null; }
    if (S.passing) { if (b.mode !== 'pass9' || b.gone || F.over) S.passing = 0; else { S.dust(b.x + rr(-2, 2), b.y + rr(-1, 1), 1.2, LEAN ? 1 : 2); for (const k of ['wR2', 'wL2']) { const p = a.shown(k); G.fx.one(p.x, p.y, p.z, { shape: SOFT, c: [.92, .95, .98], a: .28, add: 0, s: .30, s1: .7, life: .35 }); } } }
    if (!F.over && F.me && !G.a.dead) { const m = G.a.pos, x = m.x - S.L.x, y = m.y - S.L.y, l = hyp(x, y), k = G.a.kb; if (l > 12.9 && k && (k.x * x + k.y * y) > 0) k.set(0, 0, 0); // the wind blows nobody over the edge
      // and nobody rolls over it either: below it they would stand behind the wall, and the hunt would go on without them. Whoever wants to leave walks to the ladder in the south
      if (F.on && l < RIM + .1) S.on9 = 1; const ladder = Math.abs(x - 3) < 1.6 && y < 0 && G.a.act?.name !== 'roll'; if (S.on9 && l > RIM && l < RIM + 2.4 && !ladder && !G.a.hop) { const v = G.a.vel, o = (v.x * x + v.y * y) / l; m.x = S.L.x + x / l * RIM; m.y = S.L.y + y / l * RIM; m.z = S.L.up(x / l * RIM, y / l * RIM); if (o > 0) { v.x -= x / l * o; v.y -= y / l * o; } } else if (l > RIM + 2.4) S.on9 = 0; }
  };
  paintOf(S, 'shade', 'bird9', CAP, BIRD); for (const k in THIN) paintOf(S, k === 'wind' ? 'cone' : k, k + '9', EDGE, THIN[k]); // made now, hidden, so that no picture has to wait for them at the first blow
  S.on_mark = z => { if (z.beam || z.fall || !['circle', 'cone', 'lane'].includes(z.kind)) return old('on_mark').call(S, z); const k = z.wind ? 'wind' : z.kind, m = S.marks.add(paintOf(S, z.kind, k + '9', EDGE, THIN[k]), { x: z.x, y: z.y, r: z.L || z.r, h: z.w ?? z.half ?? 1, yaw: z.yaw || 0, c: [...S.C.red, .95] }); S.zones.set(z, [m]); };
  // beaten she is only tired: she sits down, gets up again, and lets the wind have her over the northern edge. Lost: the same way, without the rest
  S.dissolve = dt => {
    const F = S.F, b = B(), T9 = S.done; if (!S.away9 && T9 > (F.over === 'won' ? 2.9 : .4)) { S.away9 = 1; /* the picture goes with her */ let k = 0; S.look = (x, y) => { const p = S.G.a.pos, H = S.G.zoomT, W = H * (S.G.asp || 1.78); k += (1 - k) * .03; return [clamp(x + (S.X(b.x) - x) * .6 * k, p.x - W * .36, p.x + W * .36), clamp(y + (S.Y(b.y) - y) * .6 * k, p.y - H * .40, p.y + H * .40)]; }; } const t0 = F.over === 'won' ? 4.7 : 1.2, t = T9 - t0; if (t <= 0) return; if (!S.fly) { S.fly = 1; S.beast.act('leaptup', 1.6, { wind: .55 }); S.hear('hencry', b, .7); S.soon(.55, () => S.on_off({ x: b.x, y: b.y })); }
    // won: she comes low over the lantern once more before she goes. She always flies as she is turned, and turns as fast as such wings can
    const u = t - .55; if (S.fly === 1 && u < 0) { S.goal = F.over === 'won' ? { x: F.me.x + (b.x > F.me.x ? 3.6 : -3.6), y: F.me.y + 1.5 } : null; if (S.goal && hyp(S.goal.x - b.x, S.goal.y - b.y) < 6) S.goal = null; }
    const g = S.goal, tx = g ? g.x - b.x : Math.max(-3, Math.min(3, -b.x * .2)), ty = g ? g.y - b.y : 12, d = yawTo(tx, ty) - b.yaw, q = Math.atan2(sin(d), cos(d)); b.yaw += clamp(q * 3, -2.5, 2.5) * dt; if (u < 0) return; if (S.fly === 1) { S.fly = 2; S.beast.act('leaptpass', 6); }
    if (g && (hyp(tx, ty) < 3.4 || u > 2.6)) { S.goal = null; S.gone9 = 0; } if (!g) S.gone9 = (S.gone9 || 0) + dt; const w = S.gone9 || 0, v = 10.5 * ss(0, .9, u) + 4 * ss(.3, 1.6, w); b.x += sin(b.yaw) * v * dt; b.y -= cos(b.yaw) * v * dt; b.air = 3.4 * ss(0, 1.0, u) + 5 * ss(.3, 2, w);
    if (S.shadow && w > 1.2) { S.marks.end(S.shadow); S.shadow = null; } if ((u < .5 || g) && Math.random() < dt * (u < .5 ? 40 : 9)) { const p = S.beast.at('chest'); down.shed(p.x, p.y, p.z, 1, { r: 1.5, v: 2, up: 2 }); } S.beast.fade = 1 - ss(2.0, 2.9, w); if (w > 2.9) S.beast.hide(1);
  };
};
LOOK.tithehen = { red: [1, .32, .18], hit: [.90, .84, .74], shape: SOFT, dust: [.68, .66, .62], roar: ['hencry', 1], foot: 'giantstep', make };

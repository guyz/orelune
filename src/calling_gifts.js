import { EMBER, PUFF, STAR, STREAK, T, TAU, U, V, alive, away, clamp, cry, floor, has, lerp, rr, runs, solid, ss, small } from './calling_kit.js';
import { mg, steam, water } from './skills_climb.js';
import { chainOf } from './arms_chain.js';
// Every calling has one gift from the first day. Here are the words of five of them (the Dancer's stands in her own file),
// and the three that are worked out in this file: the Warden's kept flame, the Breaker's loose stones and the Bearer's live coals.
// Each of them is a thing in the world that one can see and hear. None of them writes a number over anybody.
export const GIFTS = {
  warden: { name: 'Kept Flame', text: 'When the last blow of a chain lands, a flame flies home from it and gives back a little light.' },
  hunter: { name: 'Red Mark', text: 'A fully drawn arrow marks the foe for six seconds, and your hawk goes for it first.' },
  keeper: { name: 'Good Hands', text: 'Every blow you catch at the last moment brings all your skills back a second and a half sooner.' },
  breaker: { name: 'Loose Stones', text: 'A foe you knock off balance with the great weapon takes a seventh more harm for four seconds. The strongest foes only lose it at your third blow.' },
  bearer: { name: 'Live Coals', text: 'A foe that falls while it burns leaves a coal. Walk over it, and it gives back a little light.' },
};
const FLAME = 3, LOOSE = 1.15, LOOSE_T = 4, COAL = 4, COAL_T = 9, COALS = 5, HERDS = 4; // light, harm, seconds, light, seconds, at most, at most
const Q = { hands: [], flames: [], flare: 0, herds: [], coals: [], live: 0, visit: -1, g: 0, mesh: null };
const lamp = G => G.a.shown('lt', V(0, 0, -.2)), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = V(), _s = V(), _v = V();
const light = (G, n) => { const s = G.save; s.lt = Math.min(G.maxLt, s.lt + n); };
// a point on the bow from a to e that swings up by h and aside by w
const bow = (a, e, u, h, w, o) => { const dx = e.x - a.x, dy = e.y - a.y, l = Math.hypot(dx, dy) || 1, k = 4 * u * (1 - u); return o.set(lerp(a.x, e.x, u) - dy / l * w * k, lerp(a.y, e.y, u) + dx / l * w * k, lerp(a.z, e.z, u) + h * k); };
// a flame that flies: its foot sits on the point p and its tongue streams back along the way it came (v: how fast).
// A second, very short one looks the other way and makes the round nose, for the foot of a flame is cut off flat
const flying = (G, p, v, len, w, seed, cold = 0) => { const x = v.dot(U.uRt.value), y = v.dot(U.uUp.value), l = Math.hypot(x, y) || 1; G.arts?.now({ x: p.x, y: p.y, z: p.z, h: len * clamp(l / 9, .45, 1), w, seed, cold, turn: Math.atan2(x / l, -y / l) }); G.arts?.now({ x: p.x, y: p.y - .01, z: p.z, h: len * .34, w: w * 1.5, seed: seed + 3.1, cold, turn: Math.atan2(-x / l, y / l) }); G.fx.halo(p.x, p.y, p.z, len * .85, cold ? [.55, .80, 1] : [1, .74, .34], .42); };

// ---------- the Warden: a flame stands up where her last blow landed and flies home into the lantern ----------
export function keptFlame(G, f) {
  const m = G.a.act, s = G.save; if (!m || m.kept || away(G) || !(s.lt < G.maxLt - .5)) return; m.kept = 1; const c = f.center(); if (Q.flames.length > 2) { light(G, FLAME); return; } // she has struck faster than it can fly
  Q.flames.push({ t: -.07, p0: V(c.x, c.y - .06, c.z - .1), p: V(c.x, c.y, c.z), v: V(), side: Math.random() < .5 ? 1 : -1, seed: rr(0, 9) });
}
const STAND = .17;
function flameStep(G, dt) {
  const X = G.magic, S = G.arts; for (let i = Q.flames.length - 1; i >= 0; i--) {
    const b = Q.flames[i]; b.t += dt; if (b.t < 0) continue; const p = b.p0; if (!b.on) { b.on = 1; cry(G, .16, 'flare', 'fire'); }
    if (b.t < STAND) { const k = ss(0, STAND * .8, b.t); S?.now({ x: p.x, y: p.y, z: p.z + .18 * k, h: .62 * k, w: .54, seed: b.seed, bend: -b.side * .22 * k }); G.lights.push({ x: p.x, y: p.y, z: p.z + .4, r: 3, c: [1, .70, .32], i: .7 * k }); b.p.set(p.x, p.y, p.z + .18 * k + .1); b.v.set(b.side * 2.1, -.5, 4.6); continue; }
    const L = lamp(G), T_ = b.t - STAND; _v.copy(L).sub(b.p); const d = _v.length() || 1; _v.multiplyScalar((4.5 + 17 * T_) / d).sub(b.v); b.v.addScaledVector(_v, 1 - Math.exp(-(3.5 + 34 * T_) * dt)); const st = Math.min(d, b.v.length() * dt); _p.copy(b.p); b.p.addScaledVector(b.v, dt); if (T_ > .3) b.p.lerp(L, 1 - Math.exp(-34 * (T_ - .3) * dt)); // it sets off upward and aside, and turns harder toward the lantern the longer it flies
    flying(G, b.p, b.v, .66, .46, b.seed); for (let j = 0; j < 2; j++) if (Math.random() < dt * 42) { const q = Math.random(); G.fx.one(lerp(_p.x, b.p.x, q), lerp(_p.y, b.p.y, q), lerp(_p.z, b.p.z, q), { shape: EMBER, c: [1, .80 + .1 * q, .42], s: rr(.035, .07), s1: 0, life: rr(.25, .6), vx: b.v.x * .08, vy: b.v.y * .08, vz: rr(-.2, .5), sway: .4 }); } G.lights.push({ x: b.p.x, y: b.p.y, z: b.p.z, r: 3.4, c: [1, .74, .36], i: .9 });
    if (d - st < .22 || T_ > .9) { Q.flames.splice(i, 1); light(G, FLAME); Q.flare = .62; Q.seed = b.seed; X?.play('sparkburst', L.x, L.y, L.z, { s: .42, t: .16 }); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + b.seed; G.fx.one(L.x, L.y, L.z, { shape: STAR, c: [1, .90, .60], s: rr(.05, .09), s1: 0, life: rr(.35, .6), vx: Math.cos(a) * 1.1, vy: Math.sin(a) * .5, vz: rr(.4, 1.3), g: 2.4, rot: a }); } cry(G, .24, 'lightfree', 'heal'); }
  }
  if (Q.flare > 0) { // the lantern takes it in: three tongues lick out of it and it burns brighter for a moment
    Q.flare -= dt; const k = clamp(Q.flare / .62), L = lamp(G), n = Math.sin(Math.min(1, (1 - k) * 5) * Math.PI / 2) * k ** .7; for (let j = 0; j < 3; j++) G.arts?.now({ x: L.x + (j - 1) * .07, y: L.y - .02, z: L.z - .06, h: (j === 1 ? .46 : .30) * n, w: .5, seed: Q.seed + j * 2.3, bend: (j - 1) * .34 }); G.fx.halo(L.x, L.y, L.z, .92, [1, .78, .40], .66 * k); G.lights.push({ x: L.x, y: L.y, z: L.z, r: 4.8, c: [1, .78, .42], i: 1.1 * k });
  }
}

// ---------- the Breaker: stones of that ground hang round whoever has lost its balance ----------
export const looseWeight = (G, f) => f.bkLoose > G.time ? LOOSE : 1;
// called after every blow of hers: d the harm, o how it was dealt
export function loosen(G, f, o = {}) {
  if (away(G)) return; const was = f.bkLoose > G.time, m = G.a.act, tips = G.arm === 'great' && o.own !== 'path' && (f.D.boss ? m?.name === 'grdown' : f.st === 'stagger' && f.stT > .2), h = Q.herds.find(q => q.f === f && !q.end);
  if (was && h && o.own !== 'path' && G.time - h.hit > .12) { h.hit = G.time; h.k = 1; const c = f.center(); G.magic?.rubble(c.x, c.y - .1, c.z, { n: 3, s: .045, v: 2.4, up: 2.2, r: f.a.r * .6, heat: .5, E: h.E, t: .9 }); cry(G, .30, 'hit_stone'); }
  if (!tips || f.dead) return; f.bkLoose = G.time + LOOSE_T; if (h) return; const X = G.magic; if (!X?.stone) return; if (Q.herds.length >= HERDS) let_go(G, Q.herds.shift());
  const p = f.a.pos, z = floor(G, p.x, p.y, p.z), n = f.D.boss ? 4 : 3, E = X.matter(p.x, p.y, z), hz = clamp((f.center().z - p.z) * .98, .46, 2.0), R = f.a.r + (f.D.boss ? .50 : .36), q = { f, E, t: 0, k: 0, hit: G.time, end: 0, hz, R, L: [], turn: Math.random() < .5 ? -1 : 1 };
  for (let i = 0; i < n; i++) { const s = (f.D.boss ? .27 : clamp(.13 + f.a.r * .09, .15, .20)) * rr(.80, 1.12), h1 = X.boulder(p.x, p.y, z - 1, s, { E }); if (!h1) break; h1.g = Q.g++ % 2; h1.sq = rr(.72, .95); q.L.push({ h: h1, a: i / n * TAU + rr(-.25, .25), dz: rr(-.12, .26), wait: i * .045, vz: 0, w: V(rr(-1, 1), rr(-1, 1), rr(-.4, .4)).normalize(), sp: rr(.8, 1.7), s }); }
  Q.herds.push(q); X.mark('crack', p.x, p.y, .55 + f.a.r * .55, { t: 3, hot: .22 }); X.rubble(p.x, p.y, z + .08, { n: 5, s: .05, v: 1.8, up: 2.8, r: f.a.r, E }); G.fx.burst({ x: p.x, y: p.y, z: z + .08 }, 5, { shape: PUFF, c: E.dust, a: .6, add: 0, v: 1.6, up: .8, drag: 3, s: .08, s1: .26, life: .6, r: f.a.r }); cry(G, .34, 'rockfall', 'hit_stone');
}
const let_go = (G, q) => { if (q) for (const s of q.L) s.h.stop(); }; // all at once and without a sound
function herdStep(G, dt) {
  const X = G.magic; for (let i = Q.herds.length - 1; i >= 0; i--) {
    const q = Q.herds[i], f = q.f; if (q.L.every(s => !s.h.on)) { Q.herds.splice(i, 1); continue; } // the place has been cleared
    if (!alive(G, f) && !q.end) { Q.herds.splice(i, 1); for (const s of q.L) { X.rubble(s.h.p.x, s.h.p.y, s.h.p.z, { n: 3, s: s.s * .55, v: 2.2, up: 2.4, dir: Math.atan2(Math.sin(s.a), Math.cos(s.a)), spread: .5, E: q.E, t: 1.1 }); s.h.stop(); } continue; }
    q.t += dt; q.k = Math.max(0, q.k - dt * 3.4); if (!q.end && !(f.bkLoose > G.time)) q.end = q.t; const p = f.a.pos; if (!q.end) { q.x = p.x; q.y = p.y; q.z = p.z + (f.a.air || 0); }
    for (const s of q.L) {
      const h = s.h; if (s.down) { s.down += dt; h.s = s.s * (1 - ss(.35, .7, s.down)); h.heat = 0; if (s.down > .7) h.stop(); continue; }
      if (q.end) { s.vz -= 15 * dt; h.p.x += Math.cos(s.a) * .5 * dt; h.p.y += Math.sin(s.a) * .5 * dt; h.p.z += s.vz * dt; const g = floor(G, h.p.x, h.p.y, h.p.z) + s.s * .55; h.heat *= Math.exp(-6 * dt); _q.setFromAxisAngle(s.w, dt * 5); h.q.premultiply(_q); if (h.p.z <= g || s.vz < -14) { h.p.z = Math.max(g, h.p.z); s.down = .001; G.fx.one(h.p.x, h.p.y, h.p.z, { shape: PUFF, c: q.E.dust, a: .6, add: 0, s: .05, s1: .2, life: .45, vz: .4 }); if (s === q.L[0]) cry(G, .14, 'hit_stone'); } continue; }
      const t = q.t - s.wait, u = clamp(t / .30), up = u < 1 ? 1 - (1 - u) ** 3 : 1, over = u < 1 ? 0 : Math.exp(-(t - .30) * 7) * Math.sin((t - .30) * 15) * .10, kick = q.k ** 1.5 * .30, a = s.a += dt * q.turn * (.75 + 3.2 * q.k * q.k), r = q.R + s.s + kick; // up out of the ground, a little too high, then they hang
      h.p.set(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * .92, q.z + lerp(-s.s * 1.4, q.hz + s.dz, up) + over + .035 * Math.sin(q.t * 2.6 + s.a * 2) + kick * .4); _q.setFromAxisAngle(s.w, dt * s.sp * (1 + 7 * q.k)); h.q.premultiply(_q); h.heat = .30 + .12 * Math.sin(q.t * 5 + s.wait * 60) + .58 * q.k; if (Math.random() < dt * 1.6) G.fx.one(h.p.x, h.p.y, h.p.z - s.s * .8, { shape: PUFF, c: q.E.dust, a: .5, add: 0, s: .025, s1: .05, life: .5, vz: -.3, g: 4 });
    }
    if (q.k > .1) G.lights.push({ x: q.x, y: q.y, z: q.z + q.hz, r: 2.6, c: [1, .62, .28], i: .5 * q.k });
  }
}

// ---------- the Bearer: a coal jumps out of whoever falls burning ----------
export function dropCoal(G, f, cold = 0) {
  if (away(G)) return; const p = f.a.pos, q = rr(0, TAU); while (Q.coals.length >= COALS) { const o = Q.coals.find(c => !c.take) || Q.coals[0]; if (o.take) light(G, o.n); Q.coals.splice(Q.coals.indexOf(o), 1); } // the oldest one that lies there goes out
  Q.coals.push({ t: -.26, x: p.x, y: p.y, z: p.z + .5, vx: Math.cos(q) * 1.0, vy: Math.sin(q) * .8, vz: small(f) ? 4.2 : 5.2, still: 0, n: has(G, 'bearer_back') ? COAL / 2 : COAL, cold, seed: rr(0, 9), id: Math.random(), rx: rr(0, 6), ry: rr(0, 6), next: 0, p: V() });
}
// a lump of coal: a ball cut by many planes, so that it has broad broken faces
function lump() {
  const g = new T.IcosahedronGeometry(1, 7), p = g.attributes.position, N = []; for (let i = 0; i < 15; i++) { const z = 1 - (i + .5) / 15 * 2, r = Math.sqrt(1 - z * z), a = i * 2.39996 + .4; N.push([Math.cos(a) * r, Math.sin(a) * r, z, .70 + .20 * Math.abs(Math.sin(i * 5.3))]); }
  for (let i = 0; i < p.count; i++) { _p.fromBufferAttribute(p, i).normalize(); let k = 1.05; for (const [x, y, z, d] of N) { const c = _p.x * x + _p.y * y + _p.z * z; if (c > .2) k = Math.min(k, d / c); } k += .018 * Math.sin(_p.x * 23 + _p.y * 17) * Math.sin(_p.z * 19); p.setXYZ(i, _p.x * k * 1.08, _p.y * k * .94, _p.z * k * .80); } g.computeVertexNormals(); return g;
}
const PARTS = [[0, 0, 0, 1], [1.25, .35, -.35, .48], [-.95, .8, -.42, .40]];
function coalMesh(G) { // made once, out of sight, with the shader that the coals of her basket already have
  const C = G.coals; if (Q.mesh || !C?.m?.material) return; const n = COALS * PARTS.length, g = lump(), m = new T.InstancedMesh(g, C.m.material, n), t = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('iTint', t); for (const b of [t, m.instanceMatrix]) b.setUsage(T.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.layers.enable(1); G.S.add(m); Q.mesh = m; Q.tint = t;
}
const basket = (G, o) => { const C = G.arm === 'chain' && G.arms ? chainOf(G.arms) : null, R = C?.rope; if (R?.live) return o.set(R.b.x, R.b.y, R.b.z); return o.copy(lamp(G)); };
const REST = 7, HOP = .46;
function coalStep(G, dt) {
  coalMesh(G); const M = Q.mesh; if (!Q.coals.length) { if (M && M.count) M.count = 0; return; } const S = G.arts, X = G.magic, a = G.a.pos; let n = 0;
  for (let i = Q.coals.length - 1; i >= 0; i--) {
    const c = Q.coals[i]; c.t += dt; if (c.t < 0) continue; let s = .135, heat = 1, flame = 1; if (!c.out) { c.out = 1; cry(G, .34, 'cinderpop', 'fire'); G.fx.burst({ x: c.x, y: c.y, z: c.z }, 7, { shape: STREAK, c: c.cold ? [.6, 1, .7] : [1, .70, .28], v: 2.2, up: 3, g: 9, s: .035, life: .35 }); }
    if (c.take) { // it hops off the ground and falls into the basket
      const u = clamp((c.t - c.take) / HOP), e = basket(G, _s); _p.copy(c.p); bow(c, e, u * u * (1.6 - .6 * u), .95 * (1 - .4 * u), c.id > .5 ? .35 : -.35, c.p); s *= 1 - .35 * u; c.rx += 9 * dt; c.ry += 6 * dt; flying(G, c.p, _v.copy(c.p).sub(_p).multiplyScalar(1 / Math.max(dt, .001)), .72, .5, c.seed, c.cold); G.lights.push({ x: c.p.x, y: c.p.y, z: c.p.z, r: 3.2, c: c.cold ? [.45, .95, .6] : [1, .56, .24], i: .9 }); if (Math.random() < dt * 40) G.fx.one(c.p.x, c.p.y, c.p.z, { shape: EMBER, c: c.cold ? [.5, 1, .66] : [1, .66, .26], s: rr(.03, .06), s1: 0, life: rr(.25, .5), vz: rr(0, .6) });
      if (u >= 1) { Q.coals.splice(i, 1); light(G, c.n); cry(G, .50, 'coals', 'cinderpop'); cry(G, .22, 'flare'); if (S) for (let j = 0; j < 5; j++) S.card({ x: e.x + rr(-.10, .10), y: e.y + rr(-.05, .05), z: e.z + rr(-.05, .1), h: rr(.45, .8), w: .5, life: rr(.26, .42), rise: .05, cold: c.cold, bend: (j - 2) * .20, vz: .8 }); X?.play('sparkburst', e.x, e.y, e.z, { s: .5, t: .16 }); X?.light(e.x, e.y, e.z, 4.6, c.cold ? [.5, 1, .66] : [1, .62, .28], 1.2, .4); G.fx.burst(e, 8, { shape: EMBER, c: c.cold ? [.5, 1, .66] : [1, .74, .34], v: 1.3, up: 2.2, g: 3, s: .05, life: .7 }); continue; }
    } else {
      if (!c.still) { c.vz -= 16 * dt; const x = c.x + c.vx * dt, y = c.y + c.vy * dt; if (!solid(G, x, y, c.z + .1)) { c.x = x; c.y = y; } c.z += c.vz * dt; c.rx += 11 * dt; c.ry += 7 * dt; const g = floor(G, c.x, c.y, c.z) + s * .62; if (c.z <= g && c.vz < 0) { const wet = water(G, c.x, c.y, c.z); if (wet !== null) { steam(G, c.x, c.y, wet + .1, .4, 2); c.p.set(c.x, c.y, wet + .2); c.z = wet + .2; c.take = c.t; continue; } c.z = g; if (c.vz < -2.2 && !c.hop) { c.hop = 1; c.vz *= -.36; c.vx *= .5; c.vy *= .5; cry(G, .16, 'hit_stone'); G.fx.burst({ x: c.x, y: c.y, z: g }, 5, { shape: EMBER, c: [1, .66, .26], v: 1.4, up: 1.6, g: 5, s: .04, life: .4 }); } else { c.still = c.t; c.vx = c.vy = c.vz = 0; mg(G, 'mark', 'scorch', c.x, c.y, .42, { t: Math.max(1, COAL_T - c.t) }); } } }
      const left = COAL_T - c.t; heat = lerp(.34, 1, ss(0, COAL_T - REST, left)) + .05 * Math.sin(c.t * 5 + c.seed); flame = ss(.3, COAL_T - REST, left); s *= ss(0, .30, left); // for its last two seconds it goes grey and the flame dies
      if (left < .5 && !c.ash) { c.ash = 1; S?.puff({ x: c.x, y: c.y, z: c.z + .1, h: .22, h1: .55, kind: 6, life: .8, vz: .5, a: .7 }); cry(G, .12, 'cinderstep', 'fire'); } if (left <= 0) { Q.coals.splice(i, 1); continue; }
      const k = .5 + .5 * Math.sin(c.t * 3.1 + c.seed), d = Math.hypot(a.x - c.x, a.y - c.y), near = 1 - ss(1.1, 2.6, d); // it burns higher when she comes near
      if (flame > .02 && S) S.now({ x: c.x, y: c.y - .02, z: c.z + .02, h: (.42 + .10 * k + .20 * near) * flame * (c.still ? 1 : .6), w: .56, seed: c.seed, cold: c.cold, bend: .10 * Math.sin(c.t * 2.3) }); if (c.still) G.fx.halo(c.x, c.y, c.z + .12, .62 + .10 * k, c.cold ? [.4, 1, .6] : [1, .58, .24], (.30 + .16 * k + .20 * near) * flame); G.lights.push({ x: c.x, y: c.y, z: c.z + .4, r: 2.8, c: c.cold ? [.45, .95, .6] : [1, .54, .22], i: (.55 + .12 * k + .25 * near) * (.25 + .75 * flame) });
      if ((c.next -= dt) < 0) { c.next = rr(.22, .5); if (flame > .2) G.fx.one(c.x + rr(-.08, .08), c.y, c.z + .2, { shape: EMBER, c: c.cold ? [.5, 1, .66] : [1, .72, .32], s: rr(.03, .05), s1: 0, life: rr(.8, 1.3), vz: rr(.6, 1.1), sway: .5 }); }
      if (c.still && c.t - c.still > .12 && d < 1.05 && Math.abs(a.z - c.z) < 1.3 && !G.a.dead && G.save.lt < G.maxLt - .5) { c.take = c.t; c.p.set(c.x, c.y, c.z); cry(G, .20, 'cinderpop', 'fire'); G.fx.burst({ x: c.x, y: c.y, z: c.z }, 6, { shape: PUFF, c: [.34, .30, .32], a: .6, add: 0, v: 1.1, up: .7, drag: 3, s: .05, s1: .18, life: .5 }); }
    }
    if (!M) continue; const at = c.take ? c.p : _p.set(c.x, c.y, c.z); for (const [px, py, pz, ps] of PARTS) { if (ps < 1 && (c.take || !c.still)) continue; if (n >= M.instanceMatrix.count) break; _q.setFromEuler(_e.set(c.rx + px * 2, c.ry + py * 3, c.id * 6)); const w = c.id * TAU, sx = Math.cos(w) * px - Math.sin(w) * py, sy = Math.sin(w) * px + Math.cos(w) * py; M.setMatrixAt(n, _m.compose(_s.set(at.x + sx * s, at.y + sy * s, at.z + pz * s), _q, _v.setScalar(Math.max(.0005, s * ps)))); Q.tint.setXYZW(n, clamp(heat * (ps < 1 ? .72 : 1), 0, 1.1), c.id + ps, c.cold ? 1 : 0, 0); n++; }
  }
  if (M) { M.count = n; if (n) { M.instanceMatrix.needsUpdate = true; Q.tint.needsUpdate = true; } }
}

// ---------- the Keeper: one small light for every skill that comes back sooner jumps out of the shield and lands in the hand that holds the sword ----------
export function goodHands(G, c, n) {
  if (away(G)) return; for (let i = 0; i < n && Q.hands.length < 8; i++) Q.hands.push({ t: -.05 - i * .05, i, p: V(), r: null });
}
function handStep(G, dt) { // out of the hand behind the shield, in a low bow before her chest, into the hand that strikes
  const X = G.magic; for (let i = Q.hands.length - 1; i >= 0; i--) {
    const b = Q.hands[i]; b.t += dt; if (b.t < 0) continue; if (!b.p0) { b.p0 = V().copy(G.a.shown('haL')); b.p0.z -= .24; b.r = X?.ribbon?.({ kind: 'light', c: [1, .80, .44], t: .15, w: .055 }); }
    const u = clamp(b.t / .24), h = G.a.shown('haR'); bow(b.p0, h, u * (.45 + .55 * u), -.07 * (b.i % 3), (h.x > b.p0.x ? -1 : 1) * (.10 + .05 * b.i), b.p); b.r?.add(b.p.x, b.p.y - .02, b.p.z); G.fx.one(b.p.x, b.p.y - .04, b.p.z, { shape: EMBER, c: [1, .86, .54], s: .13, s1: .06, life: .05 }); G.lights.push({ x: b.p.x, y: b.p.y, z: b.p.z, r: 1.8, c: [1, .80, .44], i: .4 });
    if (u >= 1) { Q.hands.splice(i, 1); b.r?.end(); cry(G, .13 + .03 * b.i, 'glasstap', 'bell_high'); G.fx.halo(h.x, h.y, h.z, .5, [1, .80, .44], .6); G.fx.burst(h, 4, { shape: STAR, c: [1, .88, .56], v: 1.1, up: .8, g: 2, s: .05, life: .35 }); }
  }
}

// ---------- all three run in here; they end with the place, in a film and when she falls ----------
const mod = {
  tick(G, dt) { if (Q.visit !== G.visit) { mod.clear(G); Q.visit = G.visit; } if (away(G)) { if (Q.live) { mod.clear(G); Q.live = 0; } return; } Q.live = 1; if (Q.hands.length) handStep(G, dt); if (Q.flames.length || Q.flare > 0) flameStep(G, dt); if (Q.herds.length) herdStep(G, dt); coalStep(G, dt); if (G.arts?.nowF?.length) G.arts.late?.(); },
  clear(G) { for (const q of Q.herds) let_go(G, q); for (const b of Q.hands) b.r?.end(); Q.hands.length = Q.flames.length = Q.herds.length = Q.coals.length = 0; Q.flare = 0; if (Q.mesh) Q.mesh.count = 0; },
};
export const gifts = G => runs(G, mod); // from the init of a calling
export { Q as giftState };

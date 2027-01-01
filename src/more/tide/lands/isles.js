// The three islands and the open sea: how they are fetched, built and given back, their light, birds and wind, and the tide of the Low Orchard.
// What lies where is written in sea_plan.js, the ground of each land in tithe.js, hulls.js, ebb.js and sea.js. The water comes from town/sea/water.js
import { pack } from '../../../load.js';
import { LEAN } from '../../../shelf.js';
import { MOOD } from '../../../game.js';
import { STREAK } from '../../../fx.js';
import { part, fault } from '../../../safe.js';
import { insist } from '../../../net.js';
import { SEA as SHORE } from '../../../look_coast.js';
import { ISLES, OX, HIGHZ, waterZ, dry } from './sea_plan.js';
import COVER from '../../../cover.js';
import TALL from './isle_cover.js';
const hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), PI = Math.PI, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const CODE = { tithe: () => import('./tithe.js'), hulls: () => import('./hulls.js'), ebb: () => import('./ebb.js'), sea: () => import('./sea.js') };
// Lamps on the islands fade out softly. The first game draws them in three steps, which looks like a pile of discs where many small ones hang close together
const BAND = '.30*smoothstep(0.,.05,k)+.32*smoothstep(.30,.34,k)+.38*smoothstep(.58,.63,k)', SOFTL = '.86*k*k*(3.-2.*k)', softer = s => s.replaceAll(BAND, SOFTL), KIN = new Map(), LAMPR = 1.35;
const kin = m => { if (!m?.fragmentShader?.includes(BAND)) return m; let c = KIN.get(m); if (!c) { c = m.clone(); c.uniforms = m.uniforms; c.onBeforeCompile = m.onBeforeCompile; c.fragmentShader = softer(m.fragmentShader); KIN.set(m, c); } return c; };
// high water over the orchard: its floor lies just where the water changes its colour, and the noise at that edge drew square patches
const PATCH = 'sh=d0+(b2-.5)*.5;', EVEN = 'sh=d0+(fb(q*.17+uTime*.01)-.5)*.5+.42*smoothstep(-.9,.1,uWet);';
export const isIsle = z => ISLES.includes(z);
// the light: each has its own, the hour of the day is laid over it (town/game.js, light)
Object.assign(MOOD, {
  tithe: { lit: [.97, .98, .96], shd: [.74, .83, 1.0], dim: .92, tone: [.99, 1.0, 1.01], vig: .36, lamp: .5 },
  hulls: { lit: [1.03, .97, .87], shd: [.82, .80, .93], dim: .92, tone: [1.02, 1.0, .97], vig: .38, lamp: .6 },
  ebb: { lit: [.95, 1.0, .93], shd: [.66, .82, .95], dim: .90, tone: [1.0, 1.02, .99], vig: .44, lamp: .66 },
  sea: { lit: [.95, .97, .95], shd: [.74, .84, 1.0], dim: .91, tone: [.99, 1.0, 1.0], vig: .38, lamp: .6 } });
// at night the ground is blue and dark and the lamps carry the light. What the islands have by day fades into this between six and half past nine in the evening
const DARK = { lit: [.80, .93, 1.08], shd: [.68, .84, 1.06], dim: .92, tone: [.97, 1.0, 1.05], vig: .34, lamp: .26 }, DAY = Object.fromEntries(ISLES.map(z => [z, structuredClone(MOOD[z])])), NIGHT9 = z => z === 'ebb' ? { ...DARK, lit: [.74, .98, 1.02], shd: [.60, .86, 1.02], dim: .90, lamp: .36 } : DARK;
const dusk9 = h => { const u = h > 12 ? (h - 18) / 3.5 : (7 - h) / 1.8, k = clamp(u, 0, 1); return k * k * (3 - 2 * k); };
const shade9 = (z, h) => { const k = dusk9(h), A = DAY[z], B = NIGHT9(z), M = MOOD[z]; for (const n of ['lit', 'shd', 'tone']) for (let i = 0; i < 3; i++) M[n][i] = A[n][i] + (B[n][i] - A[n][i]) * k; for (const n of ['dim', 'vig', 'lamp']) M[n] = A[n] + (B[n] - A[n]) * k; };
Object.assign(COVER, TALL); // the page cuts a hole into what stands before somebody
export class Isles {
  constructor(G) { this.G = G; this.job = {}; this.t = 0; this.minute = 0; this.hour = { hulls: 14, tithe: 11, ebb: 18.8, sea: 15 }; } // the hour of each place, and the minute the tide of the Low Orchard has come to (orchard.js moves both)
  // ---------- building and giving back ----------
  make(zone) { return this.job[zone] ||= this.build(zone).catch(e => { this.job[zone] = null; fault('island ' + zone, e); throw e; }); }
  async build(zone) {
    const G = this.G, W = G.W, [code, sea, ...K] = await Promise.all([insist(CODE[zone]), insist(() => import('../sea/water.js')), insist(() => pack('more/tide_' + zone))]); this.names ||= {}; this.names[zone] = [];
    for (const k of K) for (const n in k) { W.kit[n] = k[n]; this.names[zone].push(n); } if (this.stray !== zone && !LEAN && this.stray && this.stray !== W.zone) this.free(this.stray); const P = W.raise(zone, w => code.build(w, sea, G)); if (W.later?.includes(P)) { W.later = W.later.filter(q => q !== P); P.group.add(P.f.mesh()); W.commit(zone); P.f.grid?.(); } this.soft(P); if (zone !== 'ebb' && zone !== 'sea') this.shallow(P); G.S.add(W[zone]); this.wet(P); this.life(P, code); return P;
  }
  // before the first picture: the things of this land get the soft lamps, and the lamps reach a little farther because their rim is faint now
  soft(P) {
    const W = this.G.W, own = new Set(Object.values(W.mats)); P.group.traverse(m => { const a = m.material; if (!a?.fragmentShader) return; if (own.has(a)) m.material = kin(a); else if (a.fragmentShader.includes(BAND)) { a.fragmentShader = softer(a.fragmentShader); a.needsUpdate = true; } if (m.userData.sea && P.zone === 'ebb') { if (!a.fragmentShader.includes(PATCH)) console.warn('the water has a new colour rule, look at the Low Orchard at high tide'); a.fragmentShader = a.fragmentShader.replace(PATCH, EVEN); a.needsUpdate = true; } }); for (const l of P.lamps) l.r *= LAMPR;
  }
  // our own water height goes to the painted ground too: it draws the wet line and the foam where the sea ends
  wet(P) { const f = P.f, set = f.setWet?.bind(f); f.setWet = z => { set ? set(z) : f.wet = z; SHORE.uSea.value = z; }; }
  // where a beach runs out into the sea she goes in up to the waist and no farther, and walks along the depth there
  shallow(P) {
    const f = P.f, slide = f.slide.bind(f), low = HIGHZ - .95, z = (x, y) => f.floor(x, y)[0]; f.slide = (p, r, a) => {
      const x = a?.sx, y = a?.sy; slide(p, r, a); if (x === undefined || a.on?.on || hyp(p.x - x, p.y - y) > 1.5 || p.z > low + 1.4 || z(p.x, p.y) > low || z(x, y) <= low) return p; const X = p.x, Y = p.y; for (const [u, v] of [[X, y], [x, Y], [x, y]]) if (z(u, v) > low) { p.x = u; p.y = v; break; } a.sx = p.x; a.sy = p.y; return p; };
  }
  free(zone) {
    const G = this.G, W = G.W, g = W[zone]; if (!g || W.zone === zone) return; this.job[zone] = null; if (this.stray === zone) this.stray = null; const stay = new Set(); for (const n in W.kit) if (!this.names[zone].includes(n)) stay.add(W.kit[n].geo); const P = W.places[zone]; P?.f?.sea?.userData.sea?.free?.(); G.S.remove(g);
    g.traverse(m => { if (!m.isMesh) return; if (m.isInstancedMesh) m.dispose(); if (m.geometry && !stay.has(m.geometry)) m.geometry.dispose(); if (m.material && !Object.values(W.mats).includes(m.material) && ![...KIN.values()].includes(m.material)) m.material.dispose?.(); }); const box = P && [OX[zone] + P.f.x0 - 8, OX[zone] + P.f.x1 + 8];
    if (box) for (const k of [...W.col.keys()]) { const x = (Math.floor(k / 4096) - 1000) * 4; if (x > box[0] && x < box[1]) W.col.delete(k); } for (const n of this.names[zone]) { const q = W.kit[n]; q?.geo?.dispose?.(); delete W.kit[n]; } delete W[zone]; delete W.items[zone]; delete W.lamps[zone]; delete W.places[zone]; this.birds = null;
  }
  // ---------- while somebody is there ----------
  enter(zone) { const G = this.G, P = this.P = G.W.places[zone]; if (!P) return; if (this.stray && this.stray !== zone) { const z = this.stray; this.stray = null; G.after(1.2, () => { if (G.W.zone !== z) this.free(z); }, 1); } this.stray = zone; G.minute = this.minute; G.hour = this.hour[zone]; shade9(zone, G.hour); this.tide(P, 1); }
  // she has gone where none of our places is: the last one is given back as well
  left() { const z = this.stray; if (!z || z === this.G.W.zone) return; this.stray = null; this.free(z); }
  tide(P, now) { if (P.zone !== 'ebb') { if (now) P.f.setWet(HIGHZ); return; } const z = waterZ('ebb', this.minute); if (now || Math.abs(z - P.f.wet) > .004) P.f.setWet(z); this.dry = dry(this.minute); P.gate?.(this.dry); }
  tick(dt) {
    const G = this.G, P = this.P; if (!P || G.W.zone !== P.zone) return; this.t += dt; G.minute = this.minute; G.hour = this.hour[P.zone]; shade9(P.zone, G.hour); this.tide(P); part('birds', () => this.fly(dt, P)); part('wind', () => this.wind(dt, P)); for (const [x, y] of P.fires || []) if (hyp(x + P.ox - G.focus.x, y - G.focus.y) < 24) G.flame(x + P.ox, y, 1, dt, P.z(x, y) + .42); P.tick?.(G, dt, this);
    if ((this.nt = (this.nt || 0) - dt) < 0) { this.nt = .4; const n = P.name?.(G.a.pos.x - P.ox, G.a.pos.y); if (n && n !== G.place && !G.film) { if (G.playing && !(P.zone === 'ebb' && this.minute > 500)) G.ui.place(n); /* the clock stands there */ G.place = n; } const high = P.zone === 'tithe'; G.snd.bed?.({ surf: high ? .35 : P.zone === 'sea' ? .45 : .6, gale: high ? .35 : .12, village: P.zone === 'hulls' ? .25 : 0 }); }
  }
  // birds: some sit and rise when somebody comes near, some circle. Lists from the land: sits [x, y, z, turn], air [x, y, z, r, speed]
  life(P) { const n = P.birdsit && this.G.W.kit[P.birdsit]; if (!n) return; const one = k => { const m = this.G.W.piece(k); P.group.add(m); return m; }, few = LEAN ? .55 : 1; this.birds = { P, sit: (P.sits || []).filter((q, i) => q[4] ? i % 9 < 9 * (few + .2) : i % 9 < 9 * few * .7).map(([x, y, z, r, k = 0]) => { const m = one(P.birdsit); m.position.set(x + P.ox, y, z); m.rotation.z = r; return { x, y, z, r, k, o: rr(0, 6), m, up: 0 }; }), air: (P.air || []).filter((q, i) => i % 9 < 9 * few).map(([x, y, z, r, v]) => ({ x, y, z, r, v, o: rr(0, 6), m: one(P.birdfly) })), pool: [] }; }
  fly(dt, P) {
    const B = this.birds, G = this.G; if (!B || B.P !== P) return; const f = G.focus, a = G.a.pos, t = this.t, far = (x, y, m = 24) => hyp(x + P.ox - f.x, y - f.y) > m, flap = (m, u, k) => { m.scale.z = .75 + (Math.sin(u * 11) * 1.15 - .5) * k; };
    for (const g of B.sit) {
      if (!g.up) { g.m.visible = !far(g.x, g.y); if (!g.m.visible) continue; g.m.rotation.z = g.r + (Math.sin(t * .23 + g.o) > .3 ? .5 * Math.sin(t * .4 + g.o) : 0); if (G.playing && (g.go && t > g.go || hyp(a.x - P.ox - g.x, a.y - g.y) < (g.k ? 4.6 : 3) && Math.abs(a.z - g.z) < 3)) { if (g.k && !g.go) for (const q of B.sit) if (q.k === g.k && !q.up && !q.go) q.go = t + rr(.03, .7); g.go = 0; g.up = 1; g.t = 0; g.a = Math.atan2(g.y - a.y, g.x + P.ox - a.x) + rr(-.5, .5); g.m.visible = false; g.f = B.pool.pop() || G.W.piece(P.birdfly); P.group.add(g.f); if ((this.cry || 0) < t) { this.cry = t + 1.5; G.snd.play('gull', .35); } } continue; }
      g.t += dt; const back = 24, q = g.t < back ? g.t : back + 3 - g.t; if (g.t > back + 3) { g.up = 0; g.f.visible = false; B.pool.push(g.f); g.f = null; continue; } g.f.visible = q < 8; const d = 2.2 * q + q * q * .35, A = g.a + .12 * q; g.f.position.set(g.x + P.ox + Math.cos(A) * d, g.y + Math.sin(A) * d, g.z + Math.min(14, 1.6 * q + .25 * q * q)); g.f.rotation.z = A + (g.t < back ? 0 : PI); flap(g.f, t + g.o, g.t < back ? clamp(1.4 - q * .12) : 1);
    }
    for (const g of B.air) { g.o += g.v * dt; const x = g.x + Math.cos(g.o) * g.r, y = g.y + Math.sin(g.o) * g.r * .7, z = g.z + Math.sin(t * .5 + g.r), dy = y - a.y + (z - a.z) * .73; g.m.visible = !far(x, y, 22) && (hyp(x + P.ox - a.x, dy) > 3.2 || !!G.cine); if (!g.m.visible) continue; const s = Math.sign(g.v); g.m.position.set(x + P.ox, y, z); g.m.rotation.set(-s * .28, 0, Math.atan2(Math.cos(g.o) * .7 * s, -Math.sin(g.o) * s), 'ZYX'); flap(g.m, t + g.r * 3, ss(.4, .8, Math.sin(t * .7 + g.r * 2))); }
  }
  // the wind of a place, drawn as thin lines that run over the ground: P.gust [how many a second, x, y]
  wind(dt, P) { const w = P.gust; if (!w || Math.random() > dt * w[0] * (LEAN ? .5 : 1)) return; const G = this.G, f = G.focus, x = f.x + rr(-12, 12), y = f.y + rr(-8, 9), z = G.W.z(x, y); if (z < .2) return; G.fx.one(x, y, z + rr(.5, 2.4), { shape: STREAK, c: [.93, .96, .98], a: .30, s: rr(.05, .09), s1: .02, life: rr(.5, .9), vx: w[1] * rr(.8, 1.2), vy: w[2] * rr(.8, 1.2), vz: rr(-.2, .5), fadeIn: 5, add: 0 }); }
}

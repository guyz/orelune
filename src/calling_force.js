import { ARTS, PUFF, V, alive, away, clamp, cry, dust, filled, lerp, play, rr, small, solid, ss } from './calling_kit.js';
// What the Gate Keeper and the Stone Breaker share: foes that are thrown through the air, the walls they strike, and moves with a heavy weapon in hand.
export const F = { flying: [], at: -1, wards: [], ready: 0 };
const S16 = 1.6;
// starts a move of ours. The empty during keeps the weapon's own table from striking along. With the table of weapons in arms.js the weapon follows the keys; without it only her body does
export const start = (G, moves, name, o = {}) => { const A = G.arms; if (A?.moves) { if (!moves.$in) { Object.defineProperty(moves, '$in', { value: 1 }); A.moves(moves); } return A.go(name, { skill: 1, during() { }, ...o }); } return play(G, moves[name], name, { skill: 1, ...o }); };
export const table = M => filled(M);
// where the head of her weapon is in the world. ahead: used as long as no weapon is there to ask
export const tip = (G, u = .92, ahead = 1.9, h = .15) => { const a = G.a, p = G.arms?.point?.(u); return p && Number.isFinite(p.x) ? p : V(a.pos.x + Math.sin(a.yaw) * ahead, a.pos.y - Math.cos(a.yaw) * ahead, a.pos.z + a.air + h); };
export const give = (G, hp, lt = 0) => { const s = G.save; if (hp > 0 && s.hp < G.maxHp && !G.a.dead) { const h = Math.max(1, Math.round(hp)); s.hp = Math.min(G.maxHp, s.hp + h); G.ui.number(G.a.shown('head', V(0, 0, .2)), `+${h}`, 'heal'); } if (lt) s.lt = Math.min(G.maxLt, s.lt + lt); };

// ---------- thrown through the air ----------
const lean = (f, x, y, q) => { const R = f.a.root.rotation; if (f.a.kind !== 'human') { const s = Math.sin(f.a.yaw), c = -Math.cos(f.a.yaw), side = -c * x + s * y > 0 ? 1 : -1; x = -c * side; y = s * side; } R.x = -y * q; R.y = x * q; }, up = f => { const R = f?.a?.root?.rotation; if (R) R.x = R.y = 0; };
export const lift = (f, x, y, q) => q ? lean(f, x, y, q) : up(f); // somebody who hangs on a shield or in front of a gate
const done = (q, i) => { const a = q.f.a; up(q.f); a.air = 0; if (a.hop === ARTS) a.hop = null; F.flying.splice(i, 1); };
export const thrown = f => F.flying.find(q => q.f === f);
// o: {v speed 7, up 7, wall .9 (harm when a wall or another foe stops it), gen}. false: too heavy to throw
export function toss(G, f, dx, dy, o = {}) {
  const a = f?.a; if (!a || f.removed || !small(f) && !f.dead || a.swims || f.ice > 0 || a.hop && a.hop !== ARTS || !G.foes.includes(f)) return false; const l = Math.hypot(dx, dy) || 1, old = thrown(f), q = old || { f, air: Math.max(0, a.air || 0) }; Object.assign(q, { x: dx / l, y: dy / l, v: (o.v ?? 7) * rr(.92, 1.08), vz: (o.up ?? 7) * rr(.94, 1.06), wall: o.wall ?? .9, gen: o.gen || 0, t: 0, n: 0, lie: 0, turn: rr(-2.4, 2.4), met: new Set([f]) }); if (!old) F.flying.push(q); f.clean?.(); a.kb.set(0, 0, 0); a.want.set(0, 0, 0); a.hop = ARTS; if (!f.dead) { f.st = 'stagger'; f.stT = Math.max(f.stT || 0, .6); } return true;
}
export function slam(G, q, x, y) { // a wall, a tree or a boulder ends the flight
  const f = q.f, a = f.a, X = G.magic, z = a.pos.z + a.air + .7; cry(G, .8, 'hit_stone', 'land'); cry(G, .35, 'rockfall'); G.shake(.24); X?.rubble(x, y, z, { n: 7, s: .08, v: 3, up: 2.6, dir: Math.atan2(-q.y, -q.x), spread: 1.1 }); X?.play('dustring', x - q.x * .1, y - q.y * .1, z, { s: .9, t: .4, flat: 0, a: .8, ...X.dusty(x, y, z) }); X?.kick(q.x, q.y, .3); G.fx.burst({ x, y, z }, 8, { shape: PUFF, c: [.86, .80, .70], a: .7, add: 0, v: 2.4, up: 1, g: 1, drag: 3, s: .10, s1: .32, life: .6 });
  if (!f.dead) { G.hit(f, q.wall * G.mul, { x: -q.x, y: -q.y }, 0, 1.5, { free: 1, own: 'throw' }); if (alive(G, f)) f.stun?.(1.4); } q.slammed?.(f); q.v *= -.22; q.vz = Math.min(q.vz, 1); q.wall = 0;
}
export function forceTick(G, dt) {
  if (F.at === G.time) return; F.at = G.time;
  for (let i = F.flying.length - 1; i >= 0; i--) {
    const q = F.flying[i], f = q.f, a = f.a; if (!G.foes.includes(f) || f.removed) { F.flying.splice(i, 1); continue; } if (f.ice > 0 || a.hop && a.hop !== ARTS) { up(f); a.air = 0; F.flying.splice(i, 1); continue; } q.t += dt; a.hop = ARTS; if (!f.dead) { f.st = 'stagger'; f.stT = Math.max(f.stT || 0, .35); } a.want.set(0, 0, 0);
    if (!q.lie) { q.vz -= 23 * dt; q.air += q.vz * dt; const go = q.v * dt, n = Math.max(1, Math.ceil(Math.abs(go) / .15)); for (let j = 0; j < n; j++) { const x = a.pos.x + q.x * go / n, y = a.pos.y + q.y * go / n, s = Math.sign(go) || 1, wx = x + q.x * s * a.r * .8, wy = y + q.y * s * a.r * .8, g = G.W.z(x, y, a.pos.z + .6); if (solid(G, wx, wy, a.pos.z + .7)) { if (q.wall && q.v > 2.2) slam(G, q, wx, wy); else q.v = 0; break; } if (G.W.place?.f.sunk?.(x, y) || !(Math.abs(a.pos.z - g) <= .75)) { q.v = 0; break; } a.pos.x = x; a.pos.y = y; } if (Math.abs(q.v) > .5) G.W.slide(a.pos, a.r, a); const g = G.W.z(a.pos.x, a.pos.y, a.pos.z + .6); if (Number.isFinite(g)) a.pos.z = g;
      if (q.gen < 2 && q.v > 2.5) for (const o of G.foes) { if (o.dead || o.hidden || o.ally || q.met.has(o) || Math.abs(o.a.pos.z - a.pos.z) > 1.2 || Math.hypot(o.a.pos.x - a.pos.x, o.a.pos.y - a.pos.y) > o.a.r + a.r + .1) continue; q.met.add(o); cry(G, .7, 'hit_flesh', 'hit'); G.shake(.14); const dx = o.a.pos.x - a.pos.x + q.x, dy = o.a.pos.y - a.pos.y + q.y; G.hit(o, .6 * G.mul, { x: dx, y: dy }, 3, 1.2, { free: 1, soft: 1, own: 'throw' }); if (alive(G, o)) toss(G, o, dx, dy, { v: q.v * .7, up: 4.6, wall: .6, gen: q.gen + 1 }); q.v *= .55; } }
    if (q.air <= 0 && q.vz < 0 && !q.lie) { q.air = 0; dust(G, a.pos.x, a.pos.y, a.pos.z, q.n ? 4 : 9, q.n ? 1.3 : 2.4, { s: .08, s1: .26 }); cry(G, q.n ? .35 : .7, 'land'); if (!q.n && G.a.pos.distanceTo(a.pos) < 14) G.shake(.08); if (q.n || Math.abs(q.v) < 1) { q.lie = .001; } else { q.n = 1; q.vz = 2.7; q.v *= .5; } }
    if (q.lie) { q.lie += dt; q.v *= Math.exp(-9 * dt); } const flat = f.dead ? .3 : a.kind === 'human' ? 1.42 : 1.25, k = q.lie ? 1 - ss(.22, .55, q.lie) : ss(0, .26, q.t), w = flat * k; a.air = Math.max(0, q.air) + Math.sin(Math.min(1.5, w)) * .26 * (a.scale || S16) / S16; lean(f, q.x, q.y, w); if (!q.lie) a.yaw += q.turn * dt; a.root.position.set(a.pos.x, a.pos.y, a.pos.z + a.air); if (q.lie > .55 || q.t > 2.6) done(q, i);
  }
}
export function forceClear(G) { for (let i = F.flying.length - 1; i >= 0; i--) done(F.flying[i], i); }

// ---------- what reaches her ----------
// a ward(d, dir, kb, o) may answer false (nothing reaches her) or a number (this much instead). after(before) runs when a blow has landed
export function guard(G) {
  if (F.ready) return; F.ready = 1; const harm = G.harm; G.harm = function (d, dir, kb = 5, o = {}) { const a = this.a, was = a.act, hop = a.hop; if (!a.dead && this.playing && !(a.inv > 0)) for (const w of F.wards) { let r; try { r = w.stop?.(d, dir, kb, o); } catch { r = undefined; } if (r === false) return false; if (typeof r === 'number') d = r; } const hit = harm.call(this, d, dir, kb, o); if (hit && !a.dead) for (const w of F.wards) if (w.firm?.(d)) { if (a.act?.name === 'hurt') { a.act = was; a.hop = hop; } a.kb.multiplyScalar(.15); break; } return hit; };
}
export { away, clamp, lerp };

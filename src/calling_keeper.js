import { brighten, EMBER, K, STREAK, T, TAU, V, alive, away, clamp, common, cry, damp, drawn, dust, facing, floor, from, has, later, lay, lerp, near, push, room, rr, runs, small, solid, ss, tools, warm, wrap, yawTo } from './calling_kit.js';
import { GIFTS, gifts, goodHands } from './calling_gifts.js';
import { F, forceClear, forceTick, give, guard, lift, slam, start, table, thrown, toss } from './calling_force.js';
import { BOW, HALF, Light, Veil, fenceGeo, floors, gateGeo } from './calling_gate.js';
import { slices } from './load.js';
// the gates, the fences and the ring of light are shaped here one after the other with a pause between them: import() of this file waits until they are done
const GEO = await slices(function* () { const M = {}; for (const [k, f, ...a] of [['gate', gateGeo, HALF], ['wide', gateGeo, HALF * 1.5], ['front', fenceGeo, 1.16, 1.0, 1.62, 9], ['fence', fenceGeo, 1.30, 1.75, 1.25, 15], ['ring', fenceGeo, 1, Math.PI, 1.1, 42]]) { yield; M[k] = f(...a); } return M; }());
// The Gate Keeper. A shield that is swung, thrown and planted, and a gate of light that is the same thing made large.
const Q = { ram: null, discs: [], gate: null, oath: null, rings: [], load: 0, visit: -1, live: 0, twice: 0, L: null };
const GOLD = [1, .78, .40], WARM = [1, .66, .28], S16 = 1.6;
const G0 = { R: [-62, .33, 1.02, -16, 30], L: [22, .35, 1.07, 8, 84], F: [14, 6] };
const LOW = { R: [-128, .42, .90, -166, -10], L: [4, .47, 1.06, 0, 86], F: [0, 0], hr: [.26, 0, -.16], sp: [.20, 0, -.12], ch: [.24, 0, -.24], hd: [-.52, 0, .36] };
export const MOVES = table({
  // she folds up behind the shield and runs; the legs change four times, the shield stays where it is
  kp_ram: { dur: 1.06, hit: [.24, .66], mid: .4, next: .80, free: .86, arm: 'shield', w: '', keys: [
    K(0, { ...G0 }),
    K(.15, { R: [-106, .37, 1.00, -146, 6], L: [34, .22, 1.04, 18, 84], F: [14, 8], hr: [.14, 0, .28], sp: [.14, 0, .18], ch: [.20, -.05, .38], hd: [-.32, 0, -.36], hip: [.03, .14, -.36], fL: [.04, -.12, .02], fR: [-.05, .36, 0], pt: [0, .6, 0] }, 'out'),
    K(.22, { ...LOW, hip: [0, -.24, -.30], fL: [.05, -.56, .05], fR: [-.05, .44, .10], pt: [1, 0, 0] }, 'in'),
    K(.32, { ...LOW, hip: [0, -.22, -.26], fL: [.04, .42, .12], fR: [-.05, -.52, .05], pt: [0, 1, 0] }, 'lin'),
    K(.42, { ...LOW, hip: [0, -.24, -.30], fL: [.05, -.54, .05], fR: [-.05, .44, .12], pt: [1, 0, 0] }, 'lin'),
    K(.52, { ...LOW, hip: [0, -.22, -.26], fL: [.04, .42, .12], fR: [-.05, -.52, .05], pt: [0, 1, 0] }, 'lin'),
    K(.62, { ...LOW, hip: [0, -.26, -.32], fL: [.05, -.56, .02], fR: [-.05, .42, .04], pt: [1, 0, 0] }, 'lin'),
    K(.70, { R: [-130, .44, 1.02, -166, 6], L: [-4, .56, 1.24, 0, 80], F: [-2, 20], hr: [.10, 0, -.34], sp: [.06, 0, -.26], ch: [.02, .03, -.44], hd: [-.16, 0, .62], hip: [0, -.38, -.22], fL: [.05, -.60, 0], fR: [-.05, .30, .02], pt: [1, 0, 0] }, 'in'),
    K(.80, { R: [-126, .43, 1.02, -160, 8], L: [0, .54, 1.22, 0, 82], F: [0, 16], hr: [.12, 0, -.30], sp: [.10, 0, -.22], ch: [.08, .02, -.38], hd: [-.22, 0, .56], hip: [0, -.36, -.24], fL: [.05, -.60, 0], fR: [-.05, .28, 0], pt: [.8, 0, 0] }, 'out'),
    K(1, { ...G0, hr: [.05, 0, -.08], sp: [.04, 0, -.06], ch: [.07, 0, -.10], hd: [-.14, 0, .16], hip: [0, -.12, -.15], fL: [.04, -.30, 0], fR: [-.05, .18, 0] }, 'io')] },
  // wound up to the left like somebody who throws a discus: hips, waist, chest and then the arm
  kp_toss: { dur: .86, hit: [.40, .56], mid: .46, next: .66, free: .74, arm: 'shield', w: '', keys: [
    K(0, { ...G0 }),
    K(.24, { R: [-34, .42, 1.06, -20, 20], L: [112, .40, 1.10, 150, 62], F: [118, 34], hr: [.06, 0, .46], sp: [.06, .03, .34], ch: [.08, .06, .62], hd: [-.12, 0, -1.10], hip: [.07, .15, -.20], fL: [.05, .20, 0], fR: [-.03, -.16, 0], pt: [0, 0, 0] }, 'out'),
    K(.36, { R: [-52, .40, 1.04, -44, 16], L: [122, .44, 1.12, 160, 58], F: [126, 40], hr: [.10, 0, .20], sp: [.10, .02, .34], ch: [.12, .06, .72], hd: [-.18, 0, -.98], hip: [.03, -.06, -.26], fL: [.06, -.52, .02], fR: [-.04, .22, 0], pt: [.3, 0, 0] }, 'in'),
    K(.46, { R: [-104, .42, 1.02, -128, 10], L: [6, .60, 1.24, -30, 34], F: [-20, 60], hr: [.12, 0, -.30], sp: [.10, 0, -.14], ch: [.12, -.04, -.26], hd: [-.22, 0, .44], hip: [-.01, -.28, -.24], fL: [.06, -.56, 0], fR: [-.06, .34, .03], pt: [1, 0, 0] }, 'in'),
    K(.62, { R: [-128, .42, 1.02, -160, 8], L: [-58, .44, 1.04, -96, 24], F: [-70, 40], hr: [.12, 0, -.46], sp: [.14, 0, -.36], ch: [.22, -.06, -.74], hd: [-.26, 0, 1.08], hip: [-.02, -.32, -.24], fL: [.06, -.56, 0], fR: [-.05, .20, .08], pt: [1, 0, 0] }, 'out'),
    K(1, { ...G0, R: [-70, .34, 1.02, -28, 26], hip: [0, -.08, -.12], fL: [.04, -.22, 0], fR: [-.05, .14, 0], ch: [.06, 0, -.10], hd: [-.12, 0, .14] }, 'io')] },
  // the rim of the shield goes into the ground and she stays behind it on one knee
  kp_gate: { dur: 1.08, hit: [.36, .5], mid: .4, next: .80, free: .86, arm: 'shield', w: '', keys: [
    K(0, { ...G0 }),
    K(.22, { R: [-70, .36, 1.36, -40, 70], L: [8, .42, 1.46, 0, 88], F: [0, 26], hr: [-.05, 0, -.08], sp: [-.10, 0, -.06], ch: [-.18, 0, -.10], hd: [.10, 0, .12], hip: [0, .06, .03], fL: [.03, -.20, .06], fR: [-.04, .12, 0], pt: [.7, .5, 0] }, 'out'),
    K(.36, { R: [-88, .42, .84, -66, 44], L: [5, .50, .70, 0, 86], F: [0, -4], hr: [.24, 0, -.10], sp: [.26, 0, -.08], ch: [.30, 0, -.12], hd: [-.46, 0, .16], hip: [0, -.12, -.50], fL: [.06, -.50, 0], fR: [-.07, .40, 0], pt: [1, 0, 0] }, 'in'),
    K(.70, { R: [-90, .42, .86, -68, 46], L: [5, .49, .72, 0, 87], F: [0, -2], hr: [.22, 0, -.10], sp: [.22, 0, -.08], ch: [.22, 0, -.12], hd: [-.52, 0, .16], hip: [0, -.12, -.47], fL: [.06, -.50, 0], fR: [-.07, .40, 0], pt: [1, 0, 0] }, 'out'),
    K(1, { ...G0, hip: [0, -.06, -.13], fL: [.04, -.22, 0], fR: [-.05, .16, 0] }, 'io')] },
  // the oath: shield in front, the sword straight up behind it
  kp_oath: { dur: .42, next: 99, free: 99, arm: 'shield', w: '', keys: [
    K(0, { ...G0 }),
    K(.55, { R: [-96, .30, 1.62, -20, 84], L: [26, .30, 1.22, 10, 86], F: [16, 12], hr: [-.02, 0, .06], sp: [-.08, 0, .06], ch: [-.16, 0, .10], hd: [.08, 0, -.04], hip: [0, .03, .0], fL: [.03, -.14, .04], fR: [-.05, .12, 0], pt: [.3, .3, 0] }, 'out'),
    K(1, { R: [-104, .36, 1.40, -76, 74], L: [4, .44, 1.16, 0, 87], F: [0, 6], hr: [.10, 0, -.16], sp: [.08, 0, -.12], ch: [.10, 0, -.20], hd: [-.22, 0, .34], hip: [0, -.08, -.27], fL: [.06, -.34, 0], fR: [-.07, .30, 0], pt: [.3, 0, 0] }, 'in')] },
  // everything she has kept goes into the blade, and the blade into the ground
  kp_vow: { dur: 1.10, hit: [.34, .5], mid: .4, next: .84, free: .88, arm: 'shield', w: 'R', keys: [
    K(0, { R: [-104, .36, 1.40, -76, 74], L: [4, .44, 1.16, 0, 87], F: [0, 6], hip: [0, -.08, -.27], fL: [.06, -.34, 0], fR: [-.07, .30, 0] }),
    K(.24, { R: [-38, .24, 1.74, 170, 66], L: [70, .40, 1.24, 60, 74], F: [70, 20], hr: [-.06, 0, .16], sp: [-.14, 0, .12], ch: [-.26, .04, .20], hd: [.12, 0, -.16], hip: [0, .10, .02], fL: [.04, -.16, 0], fR: [-.05, .18, 0], pt: [.4, .8, 0] }, 'out'),
    K(.35, { R: [-6, .50, .92, 0, -66], L: [88, .42, 1.02, 80, 62], F: [90, 10], hr: [.20, 0, .10], sp: [.26, 0, .06], ch: [.36, 0, .10], hd: [-.44, 0, -.10], hip: [0, -.24, -.44], fL: [.07, .30, 0], fR: [-.05, -.56, 0], pt: [0, 1, 0] }, 'in'),
    K(.66, { R: [-6, .50, .90, 0, -68], L: [90, .42, 1.00, 80, 60], F: [90, 8], hr: [.20, 0, .10], sp: [.26, 0, .06], ch: [.34, 0, .10], hd: [-.36, 0, -.10], hip: [0, -.24, -.45], fL: [.07, .30, 0], fR: [-.05, -.56, 0], pt: [0, 1, 0] }, 'out'),
    K(1, { ...G0, hip: [0, -.10, -.14], fL: [.04, -.10, 0], fR: [-.05, -.20, 0], ch: [.06, 0, 0], sp: [.05, 0, 0] }, 'io')] },
});
const by = G => G.time - G.mouse.t < 1.2;
// where she turns: to the mouse or the way she walks, and then to somebody who stands near that line
const aimed = (G, r, cone) => { const a = G.a, m = by(G), d = facing(G), f = G.target(d, r, m ? Math.min(.6, cone) : cone) || (m ? null : G.target(null, r * .6, 9)); return f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : d; };
// bars bent round her, and the curtain between them
const round = (L, x, y, z, yaw, r) => { const v = L.veil; L.show(x, y, z, yaw); v.k.set(L.k.x, L.k.y, 0, 0); v.u.uHit.value.copy(L.u.uHit.value); v.show(x + Math.sin(yaw) * r, y - Math.cos(yaw) * r, z, yaw); }, gone_ = L => { L.hide(); L.veil?.hide(); };
const go = (G, name, o) => { home(G); return start(G, MOVES, name, o); }, boss = (G, k = .1) => { const a = G.a, y = a.yaw; return V(a.pos.x + Math.sin(y) * (.62 + k), a.pos.y - Math.cos(y) * (.62 + k), a.pos.z + a.air + 1.15); };
const blade = (G, u = .9) => { const p = G.arms?.point?.(u, 'R') || G.arms?.point?.(u); return p && Number.isFinite(p.x) ? p : G.a.shown('chest'); };

// ---------- 1. the charge ----------
function ram(G) {
  const a = G.a, X = G.magic, dir = aimed(G, 7, .8), ux = Math.sin(dir), uy = -Math.cos(dir), P = Q.ram = { held: [], seen: new Set(), ux, uy, dir, gone: 0, end: 0, wall: 0, step: 0, far: Math.max(.6, room(G, a.pos.x, a.pos.y, a.pos.z, dir, 7, 1, .7)) }; a.yawT = dir; const T0 = .235, T1 = .66;
  const act = go(G, 'kp_ram', { drive: (dt, t) => {
    G.turn(a, dir, 22, dt); if (t < T0) { const k = 1.6 * ss(0, .1, t); push(G, -ux, -uy, k * dt, dt); return true; } if (!P.on) { P.on = 1; cry(G, .9, 'v_heavy', 'swing'); cry(G, .7, 'bash', 'big'); dust(G, a.pos.x, a.pos.y, a.pos.z, 10, 2.6, { dir: Math.atan2(-uy, -ux), spread: 1.4, s: .09, s1: .30 }); X?.wind(a.pos.x, a.pos.y, 3.2, .9, .5); X?.lines(.35, .3, a.pos.x + ux * 5, a.pos.y + uy * 5, a.pos.z + 1); P.rib = [-1, 1].map(() => X?.ribbon({ kind: 'light', w: .26, t: .26 })); Q.L.front.k.set(1, 0, 0, .5); }
    if (P.end) { P.end += dt; return true; } const v = lerp(17, 14, ss(T0, T1, t)) * ss(T0 - .02, T0 + .05, t), s = Math.min(v * dt, P.far - P.gone); push(G, ux, uy, Math.max(0, s), dt); P.gone += Math.max(0, s); const c = boss(G, .1);
    for (let i = 0; i < 2; i++) { const q = i ? 1 : -1; P.rib[i]?.add?.(c.x - uy * q * .62, c.y + ux * q * .62, c.z - .15, 1); } if ((P.step += dt) > .085) { P.step = 0; cry(G, .30, 'mailstep', 'step'); dust(G, a.pos.x, a.pos.y, a.pos.z, 4, 1.8, { dir: Math.atan2(-uy, -ux), spread: 1.2, s: .07, s1: .22 }); X?.wind(c.x, c.y, 2, .6, .3); G.shake(.05); } G.fx.one(c.x - uy * rr(-.7, .7), c.y + ux * rr(-.7, .7), c.z + rr(-.7, .5), { shape: STREAK, c: GOLD, s: .05, s1: 0, w: 7, life: .16, rot: Math.atan2(uy * .82, ux), vx: -ux * 3, vy: -uy * 3 });
    for (const f of near(G, c.x, c.y, .80, a.pos.z, 1.5)) { if (P.seen.has(f)) continue; P.seen.add(f); const p = f.center(), hard = !small(f); X?.play('sparkburst', p.x, p.y, p.z, { s: hard ? 1.3 : .9, t: .22, rot: Math.atan2(uy * .82, ux) }); G.hit(f, (hard ? 1.7 : .8) * G.mul, { x: ux, y: uy }, hard ? 1.5 : .2, hard ? 3 : 1.6, { free: 1, own: 'keeper_ram' }); G.stop = Math.max(G.stop, hard ? .09 : .04); G.shake(hard ? .34 : .16); cry(G, 1, 'bash', 'block'); if (hard) { X?.kick(ux, uy, .5); P.hard = f; land(G, P, 0); return true; } if (alive(G, f)) P.held.push({ f, s: clamp((p.x - c.x) * -uy + (p.y - c.y) * ux, -.7, .7), d: P.held.length * .16 }); }
    if (P.gone >= P.far - .02 && P.far < 6.95) { land(G, P, 1); return true; } if (t >= T1) land(G, P, 0); return true;
  }, end: () => { if (Q.ram === P) stop(G, P); } }); P.act = act; act.free = .92;
}
const stop = (G, P) => { for (const q of P.held) if (alive(G, q.f)) { lift(q.f, 0, 0, 0); if (!thrown(q.f)) toss(G, q.f, P.ux, P.uy, { v: 3, up: 3 }); } P.held.length = 0; for (const r of P.rib || []) r?.end?.(); P.rib = null; P.off = 1; if (Q.ram === P) Q.ram = null; };
function land(G, P, wall) { // the end of the charge: into a wall, against somebody heavy, or a last push into the open
  if (P.end) return; P.end = .001; const a = G.a, X = G.magic, act = P.act || a.act, c = boss(G, .35), { ux, uy } = P; if (act) act.t = Math.max(act.t, .64 * act.dur); for (const r of P.rib || []) r?.end?.(); P.rib = null; P.off = 1; Q.L.front.struck(0, .6, 1); cry(G, .7, 'v_great', 'v_heavy'); const some = P.held.length;
  X?.wave(c.x - ux * .5, c.y - uy * .5, a.pos.z, { kind: 'light', yaw: P.dir, arc: .75, r0: .5, r1: some ? 3.4 : 2.6, h: 1, t: .4 }); X?.wind(c.x, c.y, 3.4, 1.1, .5); X?.light(c.x, c.y, c.z, 6, GOLD, 1.5, .4);
  if (wall && some) { G.shake(.6); G.stop = Math.max(G.stop, .12); cry(G, 1, 'ramcrash', 'greatslam', 'bash'); cry(G, .6, 'rockfall', 'hit_stone'); X?.kick(ux, uy, .8); X?.punch(.3, .35, c.x, c.y); X?.warp(c.x, c.y, c.z, 3, .9, .35); X?.rubble(c.x + ux * .6, c.y + uy * .6, c.z, { n: 18, s: .12, v: 4.4, up: 4, dir: Math.atan2(-uy, -ux), spread: 1.2 }); X?.cloud(c.x, c.y, a.pos.z, 1.5, .7, 1.4); X?.mark('crack', c.x, c.y, 1.7, { hot: .8, t: 3 }); if (some > 1) X?.ink?.(.034); }
  else if (wall) { G.shake(.34); cry(G, .9, 'ramcrash', 'bash'); cry(G, .5, 'hit_stone'); X?.kick(ux, uy, .5); X?.rubble(c.x + ux * .4, c.y + uy * .4, c.z, { n: 8, s: .09, v: 3.4, up: 3, dir: Math.atan2(-uy, -ux), spread: 1.2 }); X?.play('dustring', c.x, c.y, a.pos.z + .05, { s: 1.8, t: .5, ...X.dusty(c.x, c.y, a.pos.z) }); }
  else if (some) { G.shake(.36); G.stop = Math.max(G.stop, .07); cry(G, 1, 'bash', 'big'); X?.kick(ux, uy, .5); X?.play('dustring', c.x, c.y, a.pos.z + .05, { s: 2.2, t: .55 }); }
  let any = 0; for (const q of P.held) { const f = q.f; if (!alive(G, f)) continue; lift(f, 0, 0, 0); if (wall) { any = 1; G.hit(f, 2.0 * G.mul, { x: -ux, y: -uy }, .5, 3, { free: 1, own: 'keeper_ram' }); if (alive(G, f)) { toss(G, f, -ux + rr(-.3, .3), -uy + rr(-.3, .3), { v: 1.6, up: 3.4, wall: 0 }); f.stun?.(1.8); X?.status?.(f, 'stunned', 1.8); } } else { G.hit(f, 1.1 * G.mul, { x: ux, y: uy }, 2, 2, { free: 1, own: 'keeper_ram' }); toss(G, f, ux * 2 - uy * q.s, uy * 2 + ux * q.s, { v: 9.5, up: 5.6, wall: 1.3 }); const g = thrown(f); if (g && has(G, 'keeper_fresh')) g.slammed = () => fresh(G); } }
  P.held.length = 0; if (any && has(G, 'keeper_fresh')) fresh(G); if (P.hard && alive(G, P.hard)) { P.hard.stun?.(1.2); X?.play('blossom', c.x, c.y, c.z, { s: 1.1, t: .4 }); } if (Q.ram === P) Q.ram = null; Q.fade = P;
}
function fresh(G) { if (Q.freshAt === G.time) return; Q.freshAt = G.time; if (G.cds.keeper_ram > 0) { G.cds.keeper_ram = 0; const p = G.a.shown('chest'); cry(G, .5, 'bell_mid', 'equip'); G.magic?.play('sparkburst', p.x, p.y, p.z + .3, { s: .8, t: .24 }); G.ui.number(G.a.shown('head', V(0, 0, .3)), 'Again', 'dodge'); } }

// ---------- 2. the thrown shield ----------
const piece = G => G.arms?.piece?.('shield', 'shield');
function disc(G) {
  const a = G.a, X = G.magic, dir = aimed(G, 11, by(G) ? .7 : 1.4), ux = Math.sin(dir), uy = -Math.cos(dir); a.yawT = dir; const act = go(G, 'kp_toss', { drive: (dt, t) => { G.turn(a, dir, 20, dt); const k = 5.5 * Math.exp(-(((t - .36) / .07) ** 2)); push(G, ux, uy, k * dt, dt); if (t > .30 && !act.foot) { act.foot = 1; dust(G, a.pos.x + ux * .8, a.pos.y + uy * .8, a.pos.z, 5, 1.6, { s: .07, s1: .2 }); cry(G, .7, 'greatswing', 'swing'); } if (t > .385 && !act.out) { act.out = 1; act.free = .60; const f = pickNext(G, a.pos, null, 11, dir, by(G) ? .7 : 1.4); fling(G, dir, f, 0); if (has(G, 'keeper_kin')) { const used = new Set(f ? [f] : []); for (let i = 1; i < 3; i++) { const g = pickNext(G, a.pos, used, 11, dir, 2.4) || f; if (g) used.add(g); fling(G, dir + (i === 1 ? .55 : -.55), g, i); } } } return true; } }); act.out = 0;
}
function pickNext(G, p, not, r, dir = null, cone = 9) { let b = null, m = 1e9; for (const f of G.foes) { if (f.dead || f.hidden || f.ally || f.removed || not?.has(f) || Math.abs(f.a.pos.z - p.z) > 2.6) continue; const dx = f.a.pos.x - p.x, dy = f.a.pos.y - p.y, d = Math.hypot(dx, dy) - f.a.r; if (d > r) continue; const q = dir === null ? 0 : Math.abs(wrap(yawTo(dx, dy) - dir)); if (q > cone) continue; const s = d + q * 3; if (s < m) { m = s; b = f; } } return b; }
function fling(G, dir, f, light) {
  const a = G.a, X = G.magic, c = V(a.pos.x + Math.sin(dir) * .9, a.pos.y - Math.cos(dir) * .9, a.pos.z + 1.2), geo = piece(G)?.geometry, m = light ? Q.L.kin[light - 1] : Q.L.disc; if (!light && geo) { m.geometry = geo; hidden(G, true); } if (light && geo) m.m.geometry = geo; const o = light ? .5 : f ? rr(-.35, .35) : 0;
  const D = { m, light, p: c, dir: dir + o, v: 19, f, t: 0, leg: 0, left: (has(G, 'keeper_far') ? 5 : 3) - (light ? 2 : 0), met: new Set(), n: 0, spin: 0, walls: 0, back: 0, rib: X?.ribbon({ kind: 'light', w: light ? .42 : .56, t: light ? .22 : .28 }), thin: light ? null : X?.ribbon({ kind: 'fire', w: .16, t: .40 }), hum: 0 }; Q.discs.push(D); if (!light) { cry(G, 1, 'shieldthrow', 'sp_vanish', 'swing'); cry(G, .5, 'v_heavy'); X?.wind(c.x, c.y, 2.4, .8, .4); G.shake(.14); X?.play('slash', c.x, c.y, c.z, { s: 1, rot: Math.atan2(-Math.cos(dir) * .82, Math.sin(dir)), t: .18 }); }
}
const hidden = (G, on) => { const m = piece(G); if (m) m.scale.setScalar(on ? .0001 : 1); }; // the one on her arm is away as long as this one flies
function put(G, D) { // both kinds lie almost flat and turn, the outer face up
  const M = D.light ? D.m.m : D.m, s = S16 * 1.22 * Math.min(1, .5 + D.t * 6), tilt = .22 * Math.sin(D.t * 5); D.spin += 0; M.visible = true; M.position.copy(D.p); M.rotation.set(0, 0, 0); M.quaternion.setFromAxisAngle(X1, -Math.PI / 2 + .30).premultiply(q1.setFromAxisAngle(Z1, D.spin)).premultiply(q2.setFromAxisAngle(Y1, tilt)); M.scale.setScalar(s); if (D.light) D.m.k.set(1, D.fade || 0, 0, .6); }
const X1 = V(1, 0, 0), Y1 = V(0, 1, 0), Z1 = V(0, 0, 1), q1 = new T.Quaternion(), q2 = new T.Quaternion();
function drop(G, D) { const i = Q.discs.indexOf(D); if (i >= 0) Q.discs.splice(i, 1); D.rib?.end?.(); D.thin?.end?.(); if (D.light) D.m.hide(); else { D.m.visible = false; hidden(G, false); } }
// calls it back at once: it comes as light and is on her arm again
function home(G) { for (const D of [...Q.discs]) { if (!D.light) { const c = boss(G); G.magic?.swarm?.(5, { from: [D.p.x, D.p.y, D.p.z], to: () => { const b = boss(G); return [b.x, b.y, b.z]; }, kind: 'spark', t: .22, gap: .01 }); G.magic?.play('sparkburst', c.x, c.y, c.z, { s: .5, t: .16 }); cry(G, .4, 'equip'); } drop(G, D); } }
function fly(G, D, dt) {
  const a = G.a, X = G.magic; D.t += dt; D.leg += dt; D.spin += dt * (D.light ? 24 : 30); if (D.f && !alive(G, D.f)) { D.f = pickNext(G, D.p, D.met, 6.5); D.leg = 0; if (!D.f) D.back = 1; } if (!D.f && !D.back && D.leg > .44) D.back = 1; if (D.t > 3.4) { D.light ? drop(G, D) : home(G); return; }
  const home1 = D.back, to = home1 ? boss(G, -.1) : D.f ? D.f.center() : null; if (to) { const w = Math.atan2(to.x - D.p.x, -(to.y - D.p.y)), r = 5 + 46 * D.leg, e = wrap(w - D.dir); D.dir = wrap(D.dir + clamp(e, -r * dt, r * dt)); D.p.z = damp(D.p.z, D.back ? to.z : clamp(to.z, D.f.a.pos.z + .5, D.f.a.pos.z + 1.6), 9, dt); }
  const n = 3, v = D.v * dt / n; for (let i = 0; i < n; i++) {
    const nx = D.p.x + Math.sin(D.dir) * v, ny = D.p.y - Math.cos(D.dir) * v; if (!D.back && solid(G, nx, ny, D.p.z)) { D.walls++; cry(G, .9, 'hit_metal', 'clank'); X?.play('sparkburst', D.p.x, D.p.y, D.p.z, { s: .9, t: .2 }); X?.rubble(D.p.x, D.p.y, D.p.z, { n: 4, s: .05, v: 2.6, up: 2 }); G.shake(.12); const g = pickNext(G, D.p, D.met, 7); D.dir = g ? yawTo(g.a.pos.x - D.p.x, g.a.pos.y - D.p.y) : wrap(D.dir + Math.PI + rr(-.4, .4)); D.f = g; D.leg = .1; if (!g || D.walls > 2) D.back = 1; break; } D.p.x = nx; D.p.y = ny;
    for (const f of G.foes) { if (f.dead || f.hidden || f.ally || f.removed || D.met.has(f) || Math.abs(f.a.pos.z + .9 - D.p.z) > 1.7 || Math.hypot(f.a.pos.x - D.p.x, f.a.pos.y - D.p.y) > f.a.r + .42) continue; clash(G, D, f); break; }
    if (home1 && D.back && Math.hypot(to.x - D.p.x, to.y - D.p.y) < .55) { // it turned home in an earlier frame, so `to` is her arm
      D.light ? drop(G, D) : caught(G, D); return; } }
  bolts(G, (x, y, z) => Math.hypot(x - D.p.x, y - D.p.y) < .75 && Math.abs(z - D.p.z) < 1.1, (x, y, z) => { cry(G, .6, 'hit_metal', 'clank'); X?.play('sparkburst', x, y, z, { s: .5, t: .15 }); });
  put(G, D); D.rib?.add?.(D.p.x, D.p.y, D.p.z, 1); D.thin?.add?.(D.p.x + Math.cos(D.spin) * .30, D.p.y + Math.sin(D.spin) * .30, D.p.z + .05, 1); G.lights.push({ x: D.p.x, y: D.p.y, z: D.p.z, r: 3.2, c: GOLD, i: D.light ? .5 : .8 }); if (Math.random() < dt * 40) G.fx.one(D.p.x + rr(-.3, .3), D.p.y + rr(-.3, .3), D.p.z, { shape: EMBER, c: GOLD, s: rr(.04, .08), s1: 0, life: .35, vz: .3 }); if ((D.hum -= dt) < 0 && !D.light) { D.hum = .16; cry(G, .22, 'chainwhirl', 'swing'); }
}
function clash(G, D, f) {
  const X = G.magic, c = f.center(), ux = Math.sin(D.dir), uy = -Math.cos(D.dir), k = (D.light ? .55 : 1.35) * .94 ** D.n; D.n++; D.met.add(f); G.hit(f, k * G.mul, { x: ux, y: uy }, small(f) ? 3.4 : 1, D.light ? .8 : 2, { free: 1, own: 'keeper_toss' }); if (!D.light) { cry(G, 1, 'hit_metal', 'bash'); cry(G, .45, 'bash', 'clank'); G.stop = Math.max(G.stop, .045); G.shake(.16); X?.kick(ux, uy, .2); } X?.play('sparkburst', c.x, c.y, c.z, { s: D.light ? .7 : 1.15, t: .22, rot: Math.atan2(uy * .82, ux) }); X?.light(c.x, c.y, c.z, 4, GOLD, 1.1, .25); G.fx.burst(c, D.light ? 5 : 10, { shape: STREAK, c: GOLD, v: 7, up: 2, g: 9, dir: Math.atan2(uy, ux), spread: 1.8, s: .05, life: .28 });
  let g = D.left > 1 ? pickNext(G, D.p, D.met, 6.8) : null; if (!g && D.left > 1 && alive(G, f) && !small(f) && !D.again) { D.again = 1; D.met.delete(f); D.f = f; D.dir = wrap(D.dir + rr(-.5, .5)); D.leg = -.16; D.left--; D.p.x += ux * (f.a.r * 2 + .9); D.p.y += uy * (f.a.r * 2 + .9); return; } // alone with somebody large: it goes round and strikes the back as well
  if (--D.left > 0 && g) { D.f = g; D.leg = .02; D.dir = wrap(yawTo(g.a.pos.x - D.p.x, g.a.pos.y - D.p.y) + rr(-.5, .5)); } else { D.f = null; D.back = 1; D.leg = 0; D.dir = wrap(D.dir + Math.PI + rr(-.7, .7)); }
}
function caught(G, D) { const a = G.a, X = G.magic, c = boss(G), ux = Math.sin(D.dir), uy = -Math.cos(D.dir); drop(G, D); a.kb.set(ux * 2.6, uy * 2.6, 0); cry(G, .9, 'block', 'equip'); cry(G, .3, 'bell_high'); X?.play('sparkburst', c.x, c.y, c.z, { s: .7, t: .18 }); X?.light(c.x, c.y, c.z, 3.4, GOLD, 1, .25); dust(G, a.pos.x, a.pos.y, a.pos.z, 4, 1.3, { dir: Math.atan2(uy, ux), spread: 1, s: .06, s1: .18 }); G.shake(.08); if (has(G, 'keeper_twice') && D.n) { Q.twice = G.time + 4; Q.used = 0; cry(G, .4, 'bell_mid'); } }

// ---------- what foes throw ----------
const FALL = new Set(['gob', 'coldlamp', 'plate', 'hand', 'palm']);
function bolts(G, inside, met, back) { // back: they fly home to the one who sent them
  for (const s of [...G.shots]) { if (!s.foe || !inside(s.x, s.y, s.z, s.vx, s.vy)) continue; G.kill(s, true); met(s.x, s.y, s.z, 8); if (back) back(s.x, s.y, s.z, s.vx, s.vy, s.from); }
  for (const f of G.foes) { if (!f.balls?.length) continue; for (const b of [...f.balls]) { if (b.mine || b.soft || FALL.has(b.kind) || !Number.isFinite(b.x) || !inside(b.x, b.y, b.z, b.vx || 0, b.vy || 0)) continue; met(b.x, b.y, b.z, 12); if (back && f.sendBack && /bubble|crucible/.test(b.kind)) { const l = Math.hypot(b.vx, b.vy) || 1; f.sendBack(b, [-b.vx / l, -b.vy / l]); continue; } if (back) back(b.x, b.y, b.z, b.vx || 0, b.vy || 0, f); if (f.splinter && b.kind !== 'wisp') f.splinter(b, 6); if (f.lose) f.lose(b); else if (f.pop) f.pop(b); } }
}

// ---------- 3. the gate ----------
function gate(G) {
  const a = G.a, X = G.magic, dir = aimed(G, 6, by(G) ? .5 : 1.3), ux = Math.sin(dir), uy = -Math.cos(dir); a.yawT = dir; const act = go(G, 'kp_gate', { drive: (dt, t) => { G.turn(a, dir, 18, dt); a.want.set(0, 0, 0); if (t > .10 && !act.up) { act.up = 1; const p = a.pos; X?.mark('sigil', p.x + ux * 1.9, p.y + uy * 1.9, 1.5, { t: .8, spin: 2 }); X?.wind(p.x + ux * 1.9, p.y + uy * 1.9, 3, -.6, .3); cry(G, .5, 'sp_charge'); } if (t > .375 && !act.down) { act.down = 1; const c = boss(G, 0); cry(G, 1, 'bash', 'big'); cry(G, .8, 'gaterise', 'rockfall'); cry(G, .5, 'v_heavy'); G.shake(.36); G.stop = Math.max(G.stop, .05); X?.kick(ux, uy, .3); X?.play('dustring', c.x, c.y, a.pos.z + .05, { s: 1.6, t: .5 }); raise(G, a.pos.x + ux * 1.95, a.pos.y + uy * 1.95, a.pos.z, dir); act.free = .72; } return true; } });
}
function raise(G, x, y, z, yaw) {
  if (Q.gate) fold(G, Q.gate, 1); const X = G.magic, wide = has(G, 'keeper_wide'), L = wide ? Q.L.wide : Q.L.gate, half = HALF * (wide ? 1.5 : 1), g = Q.gate = { x, y, z: floor(G, x, y, z), yaw, nx: Math.sin(yaw), ny: -Math.cos(yaw), tx: Math.cos(yaw), ty: Math.sin(yaw), half, R: BOW(half), t: 0, life: wide ? 9 : 6, hp: 95 + 16 * (G.save.power || 0) + G.save.lvl * 6, max: 0, L, side: new Map(), burnt: new Map(), met: new Set(), press: 0, gone: 0, shut: 0, hush: 0 }; g.max = g.hp; { let lo = g.z; for (const q of [-1, -.5, .5, 1]) { const w = spot(g, half * q); lo = Math.min(lo, floor(G, w.x, w.y, z)); } g.z0 = Math.max(lo, g.z - .7); }
  for (const f of near(G, x, y, half + .4, g.z, 2)) { const [u, d, ox, oy] = rel(g, f.a.pos); if (Math.abs(u) > half + f.a.r || Math.abs(d) > f.a.r + .55) continue; g.side.set(f.a, 1); G.hit(f, 1.0 * G.mul, { x: ox, y: oy }, 5, 2.4, { free: 1, own: 'keeper_gate' }); if (alive(G, f)) toss(G, f, ox, oy, { v: 6, up: 6.4 }); } // whoever stands on the spot is lifted out of the way
  X?.light(x, y, g.z + 1, 9, GOLD, 1.7, .7); X?.wind(x, y, 4.5, 1, .6); X?.punch(.14, .35); for (let i = 0; i < 7; i++) { const { x: px, y: py } = spot(g, (i / 6 * 2 - 1) * half); X?.rubble(px, py, floor(G, px, py, g.z) + .1, { n: 2, s: .07, v: 1.8, up: 4.4 }); if (i % 2 === 0) X?.cloud(px, py, g.z, .8, .5, 1.1); } { const q = (g.R + .9); g.foot = lay(G, 'gatefoot', x - g.nx * g.R, y - g.ny * g.R, q, g.life + .6, [half / g.R / Math.PI, g.R / q, 0, 1], { rot: yaw, z: g.z + .06 }); } X?.warp(x, y, g.z + 1.4, 4, .6, .4); return g;
}
// the gate is a bow round a middle behind it. rel: how far along the bow somebody is, how far in front of it, and which way is out there
const rel = (g, p) => { const x = p.x - g.x + g.nx * g.R, y = p.y - g.y + g.ny * g.R, l = Math.hypot(x, y) || .01, u = Math.atan2(x * g.tx + y * g.ty, x * g.nx + y * g.ny) * g.R; return [u, l - g.R, x / l, y / l]; };
const spot = (g, u, d = 0) => { const f = u / g.R, w = Math.sin(f), c = Math.cos(f), nx = g.nx * c + g.tx * w, ny = g.ny * c + g.ty * w; return { x: g.x - g.nx * g.R + nx * (g.R + d), y: g.y - g.ny * g.R + ny * (g.R + d), nx, ny }; };
function press(p, r, a) { // called for every body that moves: nobody but Ara and her friends goes through
  const g = Q.gate; if (!g || g.gone || a.dead || Math.abs(p.z - g.z) > 2.2 || g.t < .05) return; const [u, d, ox, oy] = rel(g, p), s0 = g.side.get(a); if (Math.abs(u) > g.half + r * .7 + .2 || Math.abs(d) > 2.6) { if (s0) g.side.delete(a); return; } const s = s0 || (d >= 0 ? 1 : -1); if (!s0) g.side.set(a, s); const m = r + .20; if (d * s < m) { p.x += ox * (s * m - d); p.y += oy * (s * m - d); g.touch = a; }
}
function wear(G, g, d, x, y, z) { // the gate takes a blow
  const [u] = rel(g, { x, y }), k = clamp(d / 22, .35, 1); g.hp -= d; g.L.struck(clamp(u, -g.half, g.half), clamp(z - g.z, .4, 2.2), k); if (Q.L.veil) Q.L.veil[g.half > HALF ? 1 : 0].u.uHit.value.set(clamp(u, -g.half, g.half), clamp(z - g.z, .4, 2.2), 0, k); const X = G.magic, { x: px, y: py } = spot(g, clamp(u, -g.half, g.half)); if (g.hush <= 0) { g.hush = .10; cry(G, .5 + .4 * k, 'block', 'clank'); cry(G, .25, 'bell_mid', 'glasstap'); X?.play('sparkburst', px, py, z, { s: .5 + .5 * k, t: .18 }); X?.light(px, py, z, 3.6, GOLD, 1, .25); G.shake(.05 + .08 * k); } if (g.hp <= 0) fold(G, g, 0, 1);
}
function fold(G, g, quiet, broken) { // it goes: sunk back, or broken
  if (g.gone) return; g.gone = .001; g.broken = broken; g.foot?.stop(); const X = G.magic; if (quiet) { g.L.hide(); veil(g).visible = false; if (Q.gate === g) Q.gate = null; return; }
  if (broken) { cry(G, 1, 'gatefall', 'glassbreak'); cry(G, .7, 'glassbreak', 'guardbreak'); G.shake(.4); X?.light(g.x, g.y, g.z + 1.2, 8, GOLD, 1.8, .5); for (let i = 0; i < 26; i++) { const w = spot(g, rr(-1, 1) * g.half), z = rr(.2, 2.5); X?.chip(w.x, w.y, g.z + z, { s: rr(.10, .24), v: rr(1.5, 4), up: rr(1, 4), dir: Math.atan2(w.ny, w.nx) + rr(-1.4, 1.4), t: rr(.6, 1.1), c: GOLD, k: 1, floor: g.z }); } } else { cry(G, .6, 'gatefall', 'bell_low'); } for (let i = 0; i < 26; i++) { const w = spot(g, rr(-1, 1) * g.half); G.fx.one(w.x, w.y, g.z + rr(.1, 2.6), { shape: EMBER, c: GOLD, s: rr(.05, .12), s1: 0, life: rr(.6, 1.4), vz: rr(.4, 1.8), vx: rr(-.5, .5), vy: rr(-.5, .5) }); }
}
const veil = g => Q.L.veil[g.half > HALF ? 1 : 0].m;
function march(G, g) { // the gate leaves its place and walks
  if (g.walk || g.gone) return; g.walk = { d: 0, far: Math.max(1, room(G, g.x, g.y, g.z, g.yaw, 9, 1.1, .7)), held: [], seen: new Set() }; g.life = Math.max(g.life, g.t + 1.4); const X = G.magic; cry(G, 1, 'gaterise', 'ramcrash'); cry(G, .7, 'giantstep', 'stomp'); G.shake(.4); X?.kick(g.nx, g.ny, .5); X?.wave(g.x, g.y, g.z, { kind: 'light', yaw: g.yaw, arc: .9, r0: g.half * .6, r1: g.half + 3, h: .8, t: .5 }); X?.light(g.x, g.y, g.z + 1, 8, GOLD, 1.6, .5); X?.wind(g.x, g.y, 5, 1.2, .6); }
function walk(G, g, dt) {
  const w = g.walk, X = G.magic, v = lerp(4, 13, ss(0, .25, w.d / 3)) * dt, s = Math.min(v, w.far - w.d); w.d += s; g.x += g.nx * s; g.y += g.ny * s; g.z = damp(g.z, floor(G, g.x, g.y, g.z), 14, dt); g.z0 = Math.min(g.z, g.z0 + (g.z - g.z0) * .2); g.foot?.move(g.x - g.nx * g.R, g.y - g.ny * g.R); if ((w.step = (w.step || 0) - dt) < 0) { w.step = .12; G.shake(.12); cry(G, .4, 'gatefall', 'hit_stone'); for (let i = 0; i < 5; i++) { const q = spot(g, rr(-1, 1) * g.half); X?.rubble(q.x, q.y, g.z + .1, { n: 1, s: .08, v: 2, up: 3 }); dust(G, q.x, q.y, g.z, 2, 1.4, { s: .10, s1: .3 }); } }
  for (const f of G.foes) { if (f.dead || f.hidden || f.ally || f.removed || w.seen.has(f) || Math.abs(f.a.pos.z - g.z) > 1.8) continue; const [u, d] = rel(g, f.a.pos); if (Math.abs(u) > g.half + f.a.r * .6 || d < -.7 || d > f.a.r + .5) continue; w.seen.add(f); const c = f.center(), h = !small(f); X?.play('sparkburst', c.x, c.y, c.z, { s: 1, t: .2 }); cry(G, .8, 'bash', 'block'); G.shake(.2); G.hit(f, (h ? 2.4 : 1.2) * G.mul, { x: g.nx, y: g.ny }, h ? 2 : .2, h ? 4 : 2, { free: 1, own: 'keeper_gate' }); if (!h && alive(G, f)) w.held.push({ f, u }); }
  for (let i = w.held.length - 1; i >= 0; i--) { const q = w.held[i], f = q.f; if (!alive(G, f)) { w.held.splice(i, 1); continue; } const p = f.a.pos, o = spot(g, clamp(q.u, -g.half * .8, g.half * .8), f.a.r + .30); p.x = o.x; p.y = o.y; p.z = floor(G, p.x, p.y, p.z); hold(f, g.nx, g.ny); }
  if (w.d >= w.far - .01) { const wall = w.far < 8.9; for (const q of w.held) { if (!alive(G, q.f)) continue; lift(q.f, 0, 0, 0); G.hit(q.f, (wall ? 2.6 : 1.5) * G.mul, { x: g.nx, y: g.ny }, 1, 3, { free: 1, own: 'keeper_gate' }); if (alive(G, q.f)) { toss(G, q.f, g.nx * (wall ? -1 : 1), g.ny * (wall ? -1 : 1), wall ? { v: 1.6, up: 4, wall: 0 } : { v: 10, up: 7, wall: 1.4 }); if (wall) q.f.stun?.(1.8); } } w.held.length = 0; G.shake(.55); cry(G, 1, 'ramcrash', 'greatslam'); X?.kick(g.nx, g.ny, .7); X?.wave(g.x, g.y, g.z, { kind: 'light', yaw: g.yaw, arc: 1, r0: .8, r1: g.half + 2.6, h: 1.2, t: .5 }); X?.punch(.2, .3); fold(G, g, 0, 1); }
}
function gateTick(G, g, dt) {
  const X = G.magic; g.t += dt; g.hush -= dt; const L = g.L, vm = veil(g), vu = Q.L.veil[g.half > HALF ? 1 : 0].u; L.u.uHit.value.z += dt; vu.uHit.value.z += dt;
  if (g.gone) { g.gone += dt; const k = g.broken ? g.gone / .35 : g.gone / .8; if (g.broken) { L.k.set(1, Math.min(1, k), 1, .8); vu.uK.value.set(1, Math.min(1, k), 0, 0); } else { L.k.set(1 - ss(0, 1, k), .0, L.k.z, 0); vu.uK.value.set(1 - ss(0, .7, k), .2, 0, 0); } L.show(g.x, g.y, g.z0, g.yaw); if (k >= 1) { L.hide(); vm.visible = false; if (Q.gate === g) Q.gate = null; } return; }
  const up = g.t / .30, k = up < 1 ? 1 - (1 - up) ** 3 : 1 + .03 * Math.exp(-(up - 1) * 5) * Math.sin((up - 1) * 16); L.k.set(k, 0, clamp(1 - g.hp / g.max) * 1.1, .45 * Math.exp(-g.t * 2.2)); L.show(g.x, g.y, g.z0, g.yaw); vm.visible = true; vm.position.set(g.x, g.y, g.z0); vm.rotation.set(0, 0, g.yaw); vu.uK.value.set(Math.min(1, ss(.12, .5, g.t)), 0, 0, 0); if (g.walk) { walk(G, g, dt); if (g.gone) return; }
  for (let i = -1; i < 2; i++) { const w = spot(g, g.half * .7 * i, .25); G.lights.push({ x: w.x, y: w.y, z: g.z + 1.1, r: 3.6, c: GOLD, i: .62 * Math.min(1, k) }); } if (Math.random() < dt * 14) { const w = spot(g, rr(-1, 1) * g.half); G.fx.one(w.x, w.y, g.z + rr(0, 1.8), { shape: EMBER, c: GOLD, s: rr(.03, .07), s1: 0, life: rr(.7, 1.3), vz: rr(.4, 1) }); }
  const hot = has(G, 'keeper_hot'); let push_ = 0; for (const f of G.foes) { if (f.dead || f.hidden || f.ally || f.removed || Math.abs(f.a.pos.z - g.z) > 2.2) continue; const [u, d, ox, oy] = rel(g, f.a.pos); if (Math.abs(u) > g.half + f.a.r * .6 || Math.abs(d) > f.a.r + .42) continue; push_ += f.D.boss ? 3.4 : f.a.r > .7 ? 2 : 1; const b = g.burnt.get(f) || 0; if (hot && G.time - b > .55) { g.burnt.set(f, G.time); const s = Math.sign(d) || 1; G.hit(f, .34 * G.mul, { x: ox * s, y: oy * s }, 2.4, .5, { free: 1, soft: 1, fire: 1, own: 'path' }); X?.status?.(f, 'burning', 1.4); const c = f.center(); X?.play('flame', c.x - ox * s * f.a.r, c.y - oy * s * f.a.r, g.z, { s: .7, t: .4 }); cry(G, .4, 'fire'); } }
  if (push_) { g.hp -= push_ * 5 * dt; if (g.hush <= 0 && Math.random() < dt * 3) { const w = spot(g, rr(-1, 1) * g.half); wear(G, g, 1, w.x, w.y, g.z + 1); } if (g.hp <= 0 && !g.gone) { fold(G, g, 0, 1); return; } }
  for (const q of F.flying) if (q.wall && q.v > 2.4 && !q.f.dead) { const p = q.f.a.pos, [u, d, ox, oy] = rel(g, p); if (Math.abs(u) < g.half && Math.abs(d) < q.f.a.r + .45 && (q.x * ox + q.y * oy) * d < 0) { slam(G, q, p.x, p.y); wear(G, g, 6, p.x, p.y, g.z + 1); if (g.gone) return; } }
  const back = has(G, 'keeper_back') ? (x, y, z, vx, vy, who) => { const l = Math.hypot(vx, vy) || 1, f = who?.a && alive(G, who) ? who : pickNext(G, { x, y, z: g.z }, null, 14, yawTo(-vx, -vy), 1); const d = f ? V(f.a.pos.x - x, f.a.pos.y - y) : V(-vx / l, -vy / l), n = Math.hypot(d.x, d.y) || 1; G.shoot({ x, y, z, vx: d.x / n * 17, vy: d.y / n * 17, life: 1.2, kind: 'ember', aim: f || null, dmg: 1.5 * G.mul, r: .35 }); cry(G, .7, 'parry', 'bolt'); } : null;
  bolts(G, (x, y, z, vx, vy) => { const [u, d, ox, oy] = rel(g, { x, y }), n = vx * ox + vy * oy; return Math.abs(u) < g.half + .15 && z < g.z + 3 && Math.abs(d) < .30 + Math.abs(n) * .035; }, (x, y, z, d) => { if (!g.gone) wear(G, g, d, x, y, z); }, back); if (g.gone) return;
  if (g.t > g.life) { if (has(G, 'keeper_walk') && !g.walk) march(G, g); else if (!g.walk) fold(G, g); }
}

// ---------- 4. the oath ----------
function oath(G) {
  const a = G.a, X = G.magic, dur = has(G, 'keeper_long') ? 7 : 5, O = Q.oath = { t: 0, life: dur, kept: 0, n: 0, gems: [], back: 0, dir: aimed(G, 7, 3), on: 0 }; a.yawT = O.dir; const call = has(G, 'keeper_call');
  const act = go(G, 'kp_oath', { hold: true, drive: (dt, t, ix, iy) => {
    if (Q.oath !== O) return false; O.t += dt; O.back = Math.max(0, O.back - dt * 5); if (!O.on && t > .20) { O.on = 1; vowOn(G, O, call); } const il = Math.min(1, Math.hypot(ix, iy)), sp = 2.6 * il * G.worn('speed', 1), f = G.target(null, 8, 9); let d = a.yawT; if (by(G)) { const p = G.aim(); d = yawTo(p.x - a.pos.x, p.y - a.pos.y); } else if (f) d = yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y); else if (il > .2) d = yawTo(ix, iy); a.yawT = O.dir = d; G.turn(a, d, 12, dt); if (t > .2 && il > .1) { push(G, ix / (il || 1), iy / (il || 1), sp * dt, dt); a.vel.set(ix * sp, iy * sp, 0); if ((O.step = (O.step || 0) + dt) > .34) { O.step = 0; cry(G, .3, 'mailstep', 'step'); dust(G, a.pos.x, a.pos.y, a.pos.z, 2, 1, { s: .05, s1: .14 }); } }
    { const b = O.back, k = act.keys[2]; k.L = [4 + 3 * b, .44 - .13 * b, 1.16 + .02 * b, 0, 87 - 8 * b]; k.F = [0, 6 + 12 * b]; k.hip = [0, -.08 + .11 * b, -.27 - .05 * b]; k.ch = [.10 - .14 * b, 0, -.20 + .08 * b]; } if (O.t > O.life || O.t > .8 && (G.holdAttack || O.now)) vow(G, O); return true; }, end: () => { if (Q.oath === O && !O.done) breakOath(G, O); } }); O.act = act; cry(G, .8, 'v_heavy'); cry(G, .7, 'sp_charge', 'equip');
}
function vowOn(G, O, call) { const a = G.a, X = G.magic, p = a.pos; cry(G, 1, 'bell_low', 'sp_lightring'); cry(G, .7, 'ironstep', 'stomp'); G.shake(.24); O.ring = lay(G, 'oathring', p.x, p.y, 1.9, 60, [0, 0, 0, 1], { z: p.z + .07 }); X?.play('dustring', p.x, p.y, p.z + .05, { s: 1.8, t: .5, ...X.dusty(p.x, p.y, p.z) }); X?.wave(p.x, p.y, p.z, { kind: 'light', r0: .5, r1: 2.6, h: .8, t: .5 }); X?.light(p.x, p.y, p.z + 1, 6, GOLD, 1.4, .6); X?.wind(p.x, p.y, 3.4, .8, .5); if (call) { X?.warp(p.x, p.y, p.z + 1, 6, .7, .5); X?.wave(p.x, p.y, p.z, { kind: 'wind', r0: 1, r1: 7, h: .6, t: .8, a: .7 }); cry(G, .8, 'v_great'); } }
function keep(G, O, d, x, y) { // one more blow kept: it becomes a small light that circles her
  const X = G.magic, a = G.a, c = boss(G, .1); O.kept += d * (has(G, 'keeper_call') ? 1.5 : 1); O.n++; O.back = 1; if (O.gems.length < 9) { const g = X?.orb(c.x, c.y, c.z, .10 + Math.min(.10, d * .004), { kind: 'light', light: .35 }); if (g) O.gems.push({ h: g, a: Math.atan2(c.y - a.pos.y, c.x - a.pos.x), p: c.clone() }); } if (O.ring?.d) O.ring.d.u.uC.value.x = fill(G, O); void x; void y; }
const fill = (G, O) => 1 - Math.exp(-O.kept / 60);
const load = (G, O) => 1.7 + 4.6 * fill(G, O); // what the ring strikes with
function vow(G, O, saved) {
  if (O.done) return; O.done = 1; const a = G.a, X = G.magic, last = has(G, 'keeper_last'), k = load(G, O), n = O.n; const act = start(G, MOVES, 'kp_vow', { drive: (dt, t) => { a.want.set(0, 0, 0); O.t += dt; const p = blade(G, .8); if (t < .37) { for (const g of O.gems) { g.p.lerp(p, 1 - Math.exp(-dt * (6 + 40 * t))); g.h.move(g.p.x, g.p.y, g.p.z); } if (Math.random() < dt * 60) G.fx.one(p.x + rr(-.5, .5), p.y + rr(-.5, .5), p.z + rr(-.4, .6), { shape: EMBER, c: GOLD, s: rr(.05, .10), s1: 0, life: .22, vx: 0, vz: .4 }); } else if (!act.did) { act.did = 1; loose(G, O, k, n, last, saved); act.free = .74; } return true; }, end: () => { clearOath(G, O); } }); act.did = 0; O.last = act; a.inv = Math.max(a.inv, .55); cry(G, .6, 'sp_release', 'swing'); G.after(.12, () => { if (a.act === act) cry(G, .9, 'v_great'); });
  if (X && n > 3) { X.dim?.(.45, .6); X.wind(a.pos.x, a.pos.y, 4, -.8, .35); } return act;
}
function loose(G, O, k, n, last, saved) {
  const a = G.a, X = G.magic, x = a.pos.x + Math.sin(a.yaw) * .8, y = a.pos.y - Math.cos(a.yaw) * .8, z = a.pos.z, big = n > 3 || k > 4; for (const g of O.gems) g.h.stop(); O.gems.length = 0; O.ring?.stop(); cry(G, 1, 'sp_great', 'dawnring', 'ring'); cry(G, .9, 'greatslam', 'boom'); cry(G, .7, 'bell_low', 'bell_mid'); G.shake(.4 + .25 * fill(G, O)); G.stop = Math.max(G.stop, big ? .12 : .06); if (big) X?.ink?.(.034); X?.punch(.2 + .1 * Math.min(3, n) / 3, .4, x, y); X?.warp(x, y, z + .6, 5, 1, .5); X?.pillar(x, Math.max(y, a.pos.y + .55), z, { r: .30 + .03 * Math.min(8, n), h: 5, t: .55, kind: 'light' }); X?.mark('sigil', x, y, 2.6, { t: 1.6 }); X?.mark('crack', x, y, 1.5 + .1 * Math.min(8, n), { hot: 1, t: 4 }); X?.light(x, y, z + 1, 11, GOLD, 2.2, .8); X?.wind(x, y, 7, 1.4, .8); X?.play('sparkburst', x, y, z + .5, { s: 1.3 + .10 * Math.min(8, n), t: .3 });
  const R = 4.6 + 2.4 * fill(G, O); for (let i = 0; i < (last ? 3 : 1); i++) later(G, i * .34, () => { if (away(G)) return; Q.rings.push({ x, y, z, t: 0, R: R * (1 + i * .06), k: k * (i ? .55 : 1), seen: new Set(), L: Q.L.rings[i], i }); if (i) { cry(G, .9, 'sp_lightring', 'ring'); G.shake(.26); X?.light(x, y, z + 1, 8, GOLD, 1.4, .4); } X?.wave(x, y, z, { kind: 'light', r0: .8, r1: R, h: .9, t: .5 }); });
  if (has(G, 'keeper_bread') && O.kept > 0) give(G, Math.min(G.maxHp * .5, O.kept / (has(G, 'keeper_call') ? 1.5 : 1) / 3)); void saved;
}
function breakOath(G, O) { O.done = 1; clearOath(G, O); }
function clearOath(G, O) { for (const g of O.gems) g.h.stop(); O.gems.length = 0; O.ring?.stop(); if (Q.oath === O) Q.oath = null; }
function oathTick(G, O, dt) {
  const a = G.a, X = G.magic, m = O.ring?.d?.m; if (m && O.ring.on) { O.ring.move(a.pos.x, a.pos.y); m.position.z = a.pos.z + .07; } if (O.done && a.act !== O.last) { clearOath(G, O); return; } if (!O.done) { if (a.act !== O.act) { breakOath(G, O); return; } O.gems.forEach((g, i) => { const q = G.time * 2.4 + i / O.gems.length * TAU, w = V(a.pos.x + Math.cos(q) * 1.15, a.pos.y + Math.sin(q) * .95, a.pos.z + 1.15 + .16 * Math.sin(q * 2 + i)); g.p.lerp(w, 1 - Math.exp(-9 * dt)); g.h.move(g.p.x, g.p.y, g.p.z); });
    const p = blade(G, rr(.35, 1)); if (Math.random() < dt * (12 + 50 * fill(G, O))) G.fx.one(p.x, p.y, p.z, { shape: EMBER, c: Math.random() < .4 ? [1, .95, .75] : GOLD, s: rr(.04, .08 + .06 * fill(G, O)), s1: 0, life: .4, vz: rr(.3, 1) }); G.lights.push({ x: a.pos.x, y: a.pos.y, z: a.pos.z + 1.2, r: 3.4 + 2 * fill(G, O), c: GOLD, i: .5 + .7 * fill(G, O) });
    if (O.on && has(G, 'keeper_call')) { O.beat = (O.beat || 0) - dt; if (O.beat <= 0) { O.beat = .5; for (const f of near(G, a.pos.x, a.pos.y, 7, a.pos.z, 2.2)) if (!f.D.boss && f.cd > .5) f.cd = .5; } const c = boss(G); for (const s of G.shots) if (s.foe && Math.hypot(s.x - c.x, s.y - c.y) < 6) { const v = Math.hypot(s.vx, s.vy), e = Math.atan2(s.vy, s.vx), w = Math.atan2(c.y - s.y, c.x - s.x), q = e + clamp(wrap(w - e), -5 * dt, 5 * dt); s.vx = Math.cos(q) * v; s.vy = Math.sin(q) * v; } } }
}
function ringTick(G, q, dt) { // the bars that stood round her run outward
  q.t += dt; const u = Math.min(1, q.t / .52), e = 1 - (1 - u) ** 2.2, r = lerp(.7, q.R, e), L = q.L; L.k.set(ss(0, .12, u), ss(.55, 1, u), 0, .6); L.u.uGrow.value = r - 1; L.show(q.x, q.y, q.z, q.t * .8 * (q.i % 2 ? -1 : 1), 1); L.m.scale.z = 1.0 + .35 * Math.sin(u * Math.PI); for (const f of G.foes) { if (f.dead || f.hidden || f.ally || f.removed || q.seen.has(f) || Math.abs(f.a.pos.z - q.z) > 2) continue; const d = Math.hypot(f.a.pos.x - q.x, f.a.pos.y - q.y); if (d - f.a.r > r) continue; q.seen.add(f); const D = from(f, q.x, q.y), c = f.center(); G.magic?.play('sparkburst', c.x, c.y, c.z, { s: 1, t: .22, rot: Math.atan2(D.y * .82, D.x) }); G.hit(f, q.k * G.mul, D, 5, 4, { free: 1, own: 'keeper_oath' }); if (alive(G, f)) { toss(G, f, D.x, D.y, { v: 7.5, up: 6, wall: 1.1 }); f.stun?.(1.2); } } for (const s of [...G.shots]) if (s.foe && Math.hypot(s.x - q.x, s.y - q.y) < r) G.kill(s, true); return u < 1;
}

// ---------- blows that reach her ----------
const ward = G => ({
  firm: d => !!Q.ram && !Q.ram.end || !!Q.oath && !Q.oath.done || /^kp_(gate|vow)/.test(G.a.act?.name || '') && d < G.maxHp * .22,
  stop(d, dir, kb, o) {
    if (G.save.calling !== 'keeper') return; const a = G.a, s = o?.from, at = s?.a?.pos || (s && Number.isFinite(s.x) && Number.isFinite(s.y) ? s : null), l = Math.hypot(dir.x, dir.y) || 1, X = G.magic, g = Q.gate, P = at || { x: a.pos.x - dir.x / l * 1.4, y: a.pos.y - dir.y / l * 1.4 };
    if (g && !g.gone && g.t > .12) { const [u0, d0] = rel(g, a.pos), [u1, d1] = rel(g, P); if (d0 * d1 < 0) { const k = d0 / (d0 - d1), e = { x: lerp(a.pos.x, P.x, k), y: lerp(a.pos.y, P.y, k) }, u = rel(g, e)[0]; void u0; void u1; if (Math.abs(u) < g.half + .25) { wear(G, g, d, e.x, e.y, g.z + 1.1); a.inv = Math.max(a.inv, .12); return false; } } }
    const face = Math.abs(wrap(yawTo(P.x - a.pos.x, P.y - a.pos.y) - a.yaw)); if (Q.ram && Q.ram.on && !Q.ram.end && face < 1.3) { const c = boss(G); cry(G, .7, 'block', 'clank'); X?.play('sparkburst', c.x, c.y, c.z, { s: .6, t: .16 }); return false; }
    const O = Q.oath; if (O && !O.done && O.t > .12) { const c = boss(G, .1), front = face < 1.75; keep(G, O, d); a.inv = Math.max(a.inv, .10); if (front) { const ux = dir.x / l, uy = dir.y / l; cry(G, .9, 'block', 'clank'); cry(G, .35, O.n % 3 === 0 ? 'bell_high' : 'bell_mid', 'bell_low'); a.kb.set(ux * 1.6, uy * 1.6, 0); G.stop = Math.max(G.stop, .04); G.shake(.14); X?.kick(ux, uy, .2); X?.play('sparkburst', c.x, c.y, c.z, { s: .9, t: .2, rot: Math.atan2(-uy * .82, -ux) }); X?.light(c.x, c.y, c.z, 4, GOLD, 1.2, .25); Q.L.fence.struck(0, .7, 1); G.fightT = 5; G.calling.tell('caught', s?.a ? s : null, false, d); return false; } const h = Math.max(1, Math.round(d * .5)); if (G.save.hp - h * G.level.hurt <= 1 && has(G, 'keeper_last')) { save(G, O); return false; } return h; }
    if (O && has(G, 'keeper_last') && d * G.level.hurt >= G.save.hp) { save(G, O); return false; }
  } });
function save(G, O) { if (O.done) return; const a = G.a; a.inv = Math.max(a.inv, 1.2); O.now = 1; G.ui.number(a.shown('head', V(0, 0, .3)), 'Not yet', 'dodge'); cry(G, 1, 'bell_low', 'guardbreak'); G.slow = Math.max(G.slow || 0, .3); vow(G, O, 1); }
const hold = (f, x, y) => { f.st = 'stagger'; f.stT = Math.max(f.stT || 0, .3); f.a.want.set(0, 0, 0); f.a.kb.set(0, 0, 0); lift(f, x, y, .34); };

// ---------- every frame ----------
const mod = {
  tick(G, dt) {
    common(G, dt); if (Q.visit !== G.visit) { mod.clear(G); Q.visit = G.visit; } forceTick(G, dt); if (!Q.L) return; if (away(G)) { if (Q.live) { Q.live = 0; mod.clear(G, 1); } return; } Q.live = 1; if (G.save.calling !== 'keeper') { if (Q.gate || Q.discs.length || Q.oath || Q.ram) mod.clear(G); } const a = G.a, X = G.magic, act = a.act;
    { const P = Q.ram; if (P && a.act !== P.act) stop(G, P); else if (P) for (const q of P.held) { const f = q.f; if (!alive(G, f)) continue; const p = f.a.pos, m = 1.42 + f.a.r * .85 + q.d; q.s = damp(q.s, clamp(q.s, -.45, .45), 6, dt); p.x = lerp(p.x, a.pos.x + P.ux * m - P.uy * q.s, 1 - Math.exp(-40 * dt)); p.y = lerp(p.y, a.pos.y + P.uy * m + P.ux * q.s, 1 - Math.exp(-40 * dt)); if (!solid(G, p.x, p.y, a.pos.z + .8)) p.z = floor(G, p.x, p.y, p.z); G.W.slide(p, f.a.r, f.a); hold(f, P.ux, P.uy); }
      const L = Q.L.front, on = P && P.on && !P.end; if (on || L.k.y > 0 || P?.end || Q.fade) { const w = P || Q.fade; if (!on) L.k.y = Math.min(1, L.k.y + dt / .28); L.u.uHit.value.z += dt; if (L.k.y >= 1 || !L.k.x) { gone_(L); Q.fade = null; } else round(L, a.pos.x + (w?.ux || 0) * .22, a.pos.y + (w?.uy || 0) * .22, a.pos.z + a.air + .06, a.yaw, 1.14); } }
    for (const D of [...Q.discs]) fly(G, D, dt); if (Q.discs.some(D => !D.light)) { if (/^sh(3|guard|parry|swap)/.test(act?.name || '') || G.arms?.raised > 0) home(G); else hidden(G, true); }
    if (Q.gate) gateTick(G, Q.gate, dt); { const O = Q.oath, L = Q.L.fence; if (O) oathTick(G, O, dt); const on = O && O.on && !O.done; if (on || L.k.x > 0) { if (on) L.k.set(ss(.2, .5, O.t), 0, 0, .3 * fill(G, O)); else L.k.y += dt / .30; L.u.uHit.value.z += dt; if (L.k.y >= 1) gone_(L); else round(L, a.pos.x, a.pos.y, a.pos.z + a.air + .04, a.yaw, 1.27); } }
    for (let i = Q.rings.length - 1; i >= 0; i--) if (!ringTick(G, Q.rings[i], dt)) { Q.rings[i].L.hide(); Q.rings.splice(i, 1); }
    if (Q.twice > G.time) { const p = blade(G, rr(.3, 1)); if (Math.random() < dt * 45) G.fx.one(p.x, p.y, p.z, { shape: EMBER, c: [1, .90, .62], s: rr(.05, .09), s1: 0, life: .3, vz: .5 }); G.lights.push({ x: p.x, y: p.y, z: p.z, r: 2.4, c: GOLD, i: .6 }); }
  },
  clear(G, soft) { for (const D of [...Q.discs]) drop(G, D); hidden(G, false); if (Q.ram) { for (const q of Q.ram.held) lift(q.f, 0, 0, 0); Q.ram.held.length = 0; for (const r of Q.ram.rib || []) r?.end?.(); Q.ram = null; } if (Q.gate) { for (const q of Q.gate.walk?.held || []) lift(q.f, 0, 0, 0); const g = Q.gate; g.foot?.stop(); g.L.hide(); veil(g).visible = false; Q.gate = null; } if (Q.oath) { Q.oath.done = 1; clearOath(G, Q.oath); } for (const q of Q.rings) q.L.hide(); Q.rings.length = 0; Q.fade = null; Q.twice = 0; if (Q.L) { gone_(Q.L.front); gone_(Q.L.fence); } if (!soft) forceClear(G); if (/^kp_/.test(G.a.act?.name || '')) { G.a.act = null; if (G.a.hop?.arts) G.a.hop = null; } },
};
function build(G) {
  if (Q.L) return; floors(G); const L = Q.L = {}; L.gate = new Light(G, GEO.gate, 3.2); L.wide = new Light(G, GEO.wide, 3.2); L.gate.u.uBend.value = 1 / BOW(HALF); L.wide.u.uBend.value = 1 / BOW(HALF * 1.5); L.veil = [new Veil(G, HALF), new Veil(G, HALF * 1.5)]; L.front = new Light(G, GEO.front, 2); L.fence = new Light(G, GEO.fence, 1.6); L.front.veil = new Veil(G, 1.12, 1.14, .92, .34); L.fence.veil = new Veil(G, 2.16, 1.27, .62, .42); const ring = GEO.ring; L.rings = [0, 1, 2].map(() => new Light(G, ring, 1.3)); const blank = new T.CylinderGeometry(.27, .27, .03, 40); L.kin = [0, 1].map(() => new Light(G, blank, 0, 0)); L.disc = new T.Mesh(blank, drawn({ fig: 1 })); L.disc.frustumCulled = false; L.disc.layers.enable(1); L.disc.position.z = -30; G.S.add(L.disc); warm(L.disc);
  const W = G.W, slide = W.slide; W.slide = function (p, r, a) { const o = slide.call(this, p, r, a); if (Q.gate && a && a !== G.a && !a.ally) press(p, r, a); return o; }; // the gate stands in the way of whoever moves, but not in hers
  const player = G.player; G.player = function (dt) { const i = this.inp.skill; if (Q.gate && !Q.gate.gone && !Q.gate.walk && Q.gate.t > .5 && i !== null && i !== undefined && this.save.kit[i] === 'keeper_gate' && has(this, 'keeper_walk') && !this.a.hop) { this.inp.skill = null; march(this, Q.gate); } else if (Q.oath && !Q.oath.done && Q.oath.t > .8 && i !== null && i !== undefined && this.save.kit[i] === 'keeper_oath') { this.inp.skill = null; Q.oath.now = 1; } return player.call(this, dt); };
}
const step = (id, name, text, o = {}) => ({ id: 'keeper_' + id, name, text, ...o });
export default {
  id: 'keeper', gift: GIFTS.keeper,
  skills: [
    { id: 'keeper_ram', name: 'Through the Gate', cost: 10, cd: 5, lvl: 1, arm: 'shield', icon: 'keeper_ram', text: 'You run behind your shield and carry along whoever stands in the way. A wall at the end strikes them a second time and leaves them dazed.' },
    { id: 'keeper_toss', name: 'Homing Shield', cost: 9, cd: 4, lvl: 1, arm: 'shield', icon: 'keeper_toss', text: 'You throw the shield. It leaps to three foes, breaks bolts on its way and comes back to your arm.' },
    { id: 'keeper_gate', name: 'Gate of Light', cost: 18, cd: 11, lvl: 2, arm: 'shield', icon: 'keeper_gate', text: 'A gate rises in front of you and stands for six seconds. Foes and bolts stay on their side. You can walk through it.' },
    { id: 'keeper_oath', name: 'Oath of the Gate', cost: 24, cd: 15, lvl: 3, arm: 'shield', icon: 'keeper_oath', text: 'For five seconds you keep every blow that your shield catches. Then you let all of them go in one ring. Press again to let go early.' },
  ],
  cast: { keeper_ram: ram, keeper_toss: disc, keeper_gate: gate, keeper_oath: oath },
  path: [
    { id: 'gate', name: 'Gate', text: 'Decide who comes through. For a Keeper who likes to choose the ground.', steps: [
      step('wide', 'Town Gate', 'The gate is half as wide again and stands three seconds longer.', { cost: 1 }),
      step('post', 'Gatepost', 'You have 20 more health and 2 more attack.', { cost: 1, stat: { hp: 20, atk: 2 } }),
      step('hot', 'Hot Bars', 'Foes that push against the gate catch fire.', { cost: 2 }),
      step('back', 'Return to Sender', 'Bolts that strike the gate fly back at whoever sent them.', { cost: 2 }),
      step('walk', 'The Gate Walks', 'When its time is up, or when you press the skill again, the gate runs forward nine steps and takes everybody along.', { cost: 3 })] },
    { id: 'answer', name: 'Answer', text: 'The shield as a weapon. For a Keeper who does not wait.', steps: [
      step('far', 'Two More', 'The thrown shield leaps to two more foes.', { cost: 1 }),
      step('edge', 'Ground Edge', 'Three more attack.', { cost: 1, stat: { atk: 3 } }),
      step('fresh', 'Second Wind', 'A charge that brings a foe against a wall is ready again at once.', { cost: 2 }),
      step('twice', 'Well Caught', 'After the shield has struck somebody and come back, the next blow within four seconds is twice as hard.', { cost: 2 }),
      step('kin', 'Three Shields', 'Two shields of light fly along with the thrown one, each at a foe of its own.', { cost: 3 })] },
    { id: 'oath', name: 'Oath', text: 'Take the blows and remember them. For a Keeper who stands still.', steps: [
      step('long', 'Long Oath', 'The oath lasts two seconds longer.', { cost: 1 }),
      step('lamp', 'Lamp in the Tower', 'The lantern holds 12 more light.', { cost: 1, stat: { lt: 12 } }),
      step('bread', 'Bread for the Watch', 'When the oath ends, a third of the harm you have caught comes back as health.', { cost: 2 }),
      step('call', 'Here I Stand', 'During the oath foes nearby strike sooner, bolts bend toward the shield, and every kept blow counts half as much again.', { cost: 2 }),
      step('last', 'The Last Gate', 'The ring goes out three times. A blow that would fell you during the oath ends it instead, and you live.', { cost: 3 })] },
  ],
  init(G) {
    gifts(G); build(G); tools(G); guard(G); F.wards.unshift(ward(G)); runs(G, mod); },
  tick(G) { runs(G, mod); },
  clear(G) { mod.clear(G); },
  skill(G, id) { if (id.startsWith('keeper_')) brighten(G, id); },
  weigh(G, f) { const w = G.arm === 'shield' ? 1.35 + .05 * clamp(G.save.lvl - 5, 0, 7) : 1; if (Q.twice <= G.time) return w; if (!Q.used) { Q.used = G.time; Q.twice = G.time + .14; const c = f?.center?.(); if (c) { G.magic?.play('blossom', c.x, c.y, c.z, { s: 1.2, t: .4 }); G.magic?.light(c.x, c.y, c.z, 5, GOLD, 1.5, .35); cry(G, .8, 'sp_greathit', 'crit'); } } return 2 * w; },
  caught(G, foe, perfect) { if (!perfect) return; let n = 0; for (const k of G.save.kit) if (k?.startsWith('keeper_') && G.cds[k] > 0) { G.cds[k] = Math.max(0, G.cds[k] - 1.5); n++; } goodHands(G, boss(G), n); }, // a perfect catch shortens the wait for all her skills
};
export const state = Q;

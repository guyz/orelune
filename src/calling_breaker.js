import { brighten, EMBER, K, PUFF, STREAK, TAU, V, alive, away, clamp, common, cry, dust, facing, floor, from, has, later, lead, lerp, near, room, rr, runs, slowed, small, solid, ss, tools, wrap, yawTo } from './calling_kit.js';
import { GIFTS, gifts, loosen, looseWeight } from './calling_gifts.js';
import { F, forceClear, forceTick, give, guard, start, table, thrown, tip, toss } from './calling_force.js';
// The Stone Breaker. Everything this calling does, it does with real ground: magic_stone.js breaks it, this file decides who stands on it.
const B = { rows: [], ball: null, bits: [], dust: [], held: [], fires: [], skin: null, shell: null, visit: -1, live: 0, big: 1 };
const AMBER = [1, .66, .28], S16 = 1.6;

// S: where the shaft begins (angle round the body, distance, height) and where its head points (angle, rise). H: the two hands on the shaft
const READY = { S: [-46, .30, .95, -152, -20], H: [.04, -.30] };
export const MOVES = table({
  // the head is dragged through the ground beside her and torn up in front
  bk_row: { dur: 1.04, hit: [.36, .58], mid: .44, next: .80, free: .86, arm: 'great', w: 'S', keys: [
    K(0, { ...READY, hip: [0, -.02, -.10], fL: [.03, -.12, 0], fR: [-.04, .14, 0] }),
    K(.20, { S: [-122, .30, .86, -186, -36], H: [.16, -.28], hr: [.06, .02, -.44], sp: [.10, .04, -.28], ch: [.14, .10, -.46], hd: [-.20, 0, .84], hip: [-.07, .13, -.22], fL: [.03, -.12, .03], fR: [-.08, .28, 0], pt: [0, .5, 0] }, 'out'),
    K(.34, { S: [-112, .32, .74, -178, -40], H: [.10, -.30], hr: [.16, 0, -.10], sp: [.18, .02, -.30], ch: [.24, .06, -.56], hd: [-.34, 0, .60], hip: [-.02, -.10, -.36], fL: [.06, -.56, 0], fR: [-.08, .30, 0], pt: [.4, 0, 0] }, 'in'),
    K(.43, { S: [-40, .42, .64, -66, -40], H: [.04, -.31], hr: [.20, 0, .28], sp: [.22, 0, .02], ch: [.34, 0, -.16], hd: [-.46, 0, .04], hip: [.01, -.22, -.42], fL: [.06, -.56, 0], fR: [-.08, .32, .02], pt: [.8, 0, 0] }, 'in'),
    K(.485, { S: [2, .46, .76, 4, -24], H: [.03, -.31], hr: [.16, 0, .44], sp: [.14, 0, .18], ch: [.18, -.02, .14], hd: [-.34, 0, -.20], hip: [.03, -.26, -.36], fL: [.06, -.56, 0], fR: [-.07, .30, .04], pt: [1, 0, 0] }, 'lin'),
    K(.57, { S: [22, .42, 1.22, 24, 42], H: [.04, -.30], hr: [.02, 0, .52], sp: [-.06, -.02, .30], ch: [-.16, -.06, .34], hd: [-.06, 0, -.40], hip: [.05, -.28, -.18], fL: [.06, -.56, 0], fR: [-.06, .24, .05], pt: [1.05, 0, 0] }, 'lin'),
    K(.70, { S: [44, .30, 1.46, 74, 92], H: [.10, -.28], hr: [-.02, 0, .50], sp: [-.12, -.04, .32], ch: [-.24, -.10, .38], hd: [.04, 0, -.50], hip: [.06, -.26, -.12], fL: [.06, -.54, 0], fR: [-.05, .20, .04], pt: [.9, 0, 0] }, 'out'),
    K(1, { ...READY, hr: [.05, 0, -.05], sp: [.06, 0, -.04], ch: [.08, 0, -.10], hd: [-.14, 0, .12], hip: [0, -.06, -.14], fL: [.05, -.24, 0], fR: [-.05, .16, 0], pt: [.2, 0, 0] })] },
  // down into the knees, up with the weight behind her head, and all of it comes down at once
  bk_leap: { dur: 1.42, hit: [.435, .485], mid: .46, next: .86, free: .90, arm: 'great', w: 'S', keys: [
    K(0, { ...READY, hip: [0, -.02, -.10] }),
    K(.095, { S: [-74, .30, .74, -188, -22], H: [.10, -.30], hr: [.26, 0, -.16], sp: [.34, 0, -.12], ch: [.36, 0, -.22], hd: [-.58, 0, .30], hip: [0, .06, -.42], fL: [.05, -.18, 0], fR: [-.06, .18, 0], pt: [.25, .25, 0], kn: [.10, -.2, 0] }, 'out'),
    K(.15, { S: [-40, .26, 1.16, -160, 24], H: [.18, -.28], hr: [.06, 0, -.10], sp: [.02, 0, -.10], ch: [-.06, 0, -.16], hd: [-.10, 0, .14], hip: [0, -.06, .02], fL: [.05, .02, -.04], fR: [-.06, .20, -.04], pt: [1.1, 1.1, 0] }, 'in'),
    K(.27, { S: [-18, .13, 1.60, 4, 132], H: [.24, -.28], hr: [-.14, 0, -.08], sp: [-.20, 0, -.10], ch: [-.32, 0, -.14], hd: [.16, 0, .10], hip: [0, .04, .04], fL: [.05, -.14, .30], fR: [-.06, .24, .24], pt: [1.1, 1.2, 0], kn: [.14, -.3, 0] }, 'out'),
    K(.40, { S: [-14, .10, 1.66, 2, 158], H: [.20, -.28], hr: [.02, 0, -.04], sp: [-.20, 0, -.06], ch: [-.38, 0, -.10], hd: [.14, 0, .06], hip: [0, .02, .02], fL: [.06, -.36, .26], fR: [-.08, .26, .20], pt: [.6, 1.0, 0] }, 'io'),
    K(.442, { S: [-3, .36, 1.50, 0, 66], H: [.08, -.30], hr: [.24, 0, .06], sp: [.18, 0, 0], ch: [.12, 0, 0], hd: [-.20, 0, 0], hip: [0, -.12, -.12], fL: [.08, -.50, .06], fR: [-.10, .30, .04], pt: [.6, 0, 0] }, 'in'),
    K(.468, { S: [0, .50, .60, 0, -32], H: [.02, -.31], hr: [.38, 0, .04], sp: [.44, 0, 0], ch: [.54, 0, 0], hd: [-.70, 0, 0], hip: [0, -.22, -.54], fL: [.09, -.54, 0], fR: [-.12, .36, .02], pt: [1.1, 0, 0] }, 'lin'),
    K(.52, { S: [0, .49, .70, 0, -26], H: [.02, -.31], hr: [.32, 0, .04], sp: [.36, 0, 0], ch: [.44, 0, 0], hd: [-.58, 0, 0], hip: [0, -.21, -.46], fL: [.09, -.54, 0], fR: [-.12, .36, .02], pt: [1.1, 0, 0] }, 'out'),
    K(.60, { S: [0, .50, .61, 0, -31], H: [.02, -.31], hr: [.34, 0, .04], sp: [.40, 0, 0], ch: [.48, 0, 0], hd: [-.62, 0, 0], hip: [0, -.21, -.48], fL: [.09, -.54, 0], fR: [-.12, .36, .02], pt: [1, 0, 0] }, 'io'),
    K(.76, { S: [-6, .47, .70, -4, -30], H: [.10, -.30], hr: [.24, 0, 0], sp: [.28, 0, 0], ch: [.32, 0, -.06], hd: [-.46, 0, .04], hip: [0, -.18, -.34], fL: [.08, -.50, 0], fR: [-.10, .30, 0], pt: [.7, 0, 0] }, 'io'),
    K(1, { ...READY, hr: [.05, 0, -.05], sp: [.06, 0, -.04], ch: [.08, 0, -.10], hd: [-.14, 0, .12], hip: [0, -.06, -.14], fL: [.05, -.24, 0], fR: [-.05, .16, 0], pt: [.2, 0, 0] })] },
  // the head goes in like a wedge, she leans on the shaft, the floor gives, and she strikes what comes up
  bk_ball: { dur: 1.52, hit: [.655, .75], mid: .68, next: .90, free: .92, arm: 'great', w: 'S', keys: [
    K(0, { ...READY, hip: [0, -.02, -.10] }),
    K(.10, { S: [-22, .30, 1.30, -30, 82], H: [.20, -.28], hr: [-.04, 0, -.08], sp: [-.10, 0, -.06], ch: [-.16, 0, -.10], hd: [.02, 0, .08], hip: [0, .06, -.06], fL: [.05, -.16, .08], fR: [-.06, .20, 0], pt: [0, .4, 0] }, 'out'),
    K(.185, { S: [-4, .48, .66, 0, -40], H: [.06, -.31], hr: [.30, 0, .04], sp: [.36, 0, 0], ch: [.42, 0, 0], hd: [-.56, 0, 0], hip: [0, -.18, -.44], fL: [.07, -.46, 0], fR: [-.08, .30, 0], pt: [.8, 0, 0] }, 'in'),
    K(.24, { S: [-4, .48, .70, 0, -36], H: [.10, -.30], hr: [.28, 0, .03], sp: [.32, 0, 0], ch: [.38, 0, 0], hd: [-.50, 0, 0], hip: [0, -.14, -.46], fL: [.07, -.46, 0], fR: [-.08, .30, 0], pt: [.5, 0, 0] }, 'io'),
    K(.36, { S: [-6, .34, .84, 0, 4], H: [.14, -.31], hr: [.02, 0, 0], sp: [-.08, 0, 0], ch: [-.18, 0, -.02], hd: [-.06, 0, .02], hip: [0, .12, -.34], fL: [.07, -.44, 0], fR: [-.08, .30, 0], pt: [0, .2, 0] }, 'in'),
    K(.43, { S: [-30, .32, 1.00, -40, 26], H: [.18, -.30], hr: [0, 0, -.14], sp: [-.06, 0, -.10], ch: [-.10, 0, -.20], hd: [-.06, 0, .22], hip: [-.03, .13, -.22], fL: [.06, -.34, 0], fR: [-.08, .30, 0], pt: [0, .3, 0] }, 'out'),
    K(.55, { S: [-94, .33, 1.12, -208, 10], H: [.26, -.28], hr: [.03, .03, -.46], sp: [.03, .03, -.30], ch: [.02, .08, -.46], hd: [-.06, 0, .88], hip: [-.08, .15, -.17], fL: [.03, -.14, .05], fR: [-.08, .30, 0], pt: [0, .6, 0] }, 'io'),
    K(.625, { S: [-86, .35, 1.08, -196, 4], H: [.22, -.28], hr: [.10, 0, .10], sp: [.07, .02, -.28], ch: [.10, .06, -.54], hd: [-.18, 0, .56], hip: [-.01, -.10, -.28], fL: [.06, -.56, 0], fR: [-.08, .30, 0], pt: [.4, 0, 0] }, 'in'),
    K(.685, { S: [-6, .48, 1.02, -26, -4], H: [.06, -.31], hr: [.14, 0, .50], sp: [.13, 0, .20], ch: [.20, .02, -.02], hd: [-.32, 0, -.20], hip: [.03, -.24, -.33], fL: [.06, -.56, 0], fR: [-.07, .32, .02], pt: [.9, 0, 0] }, 'in'),
    K(.75, { S: [66, .47, 1.12, 90, 6], H: [.04, -.31], hr: [.10, 0, .66], sp: [.10, -.02, .40], ch: [.10, -.06, .54], hd: [-.20, 0, -.74], hip: [.07, -.29, -.28], fL: [.06, -.56, 0], fR: [-.05, .22, .05], pt: [1, 0, 0] }, 'lin'),
    K(.83, { S: [112, .38, 1.28, 168, 24], H: [.04, -.30], hr: [.05, 0, .74], sp: [.03, -.05, .50], ch: [-.02, -.10, .80], hd: [-.10, 0, -.90], hip: [.11, -.25, -.18], fL: [.06, -.54, 0], fR: [-.02, -.02, .03], pt: [.6, 0, 0] }, 'out'),
    K(1, { ...READY, hr: [.05, 0, .10], sp: [.04, 0, .06], ch: [.06, 0, .06], hd: [-.12, 0, -.06], hip: [.02, -.08, -.15], fL: [.05, -.26, 0], fR: [-.05, .12, 0], pt: [.2, 0, 0] })] },
  // she takes the shaft across her body, goes down over it, and comes up with everything her lungs hold
  bk_hide: { dur: 1.16, hit: [.40, .44], mid: .42, next: .80, free: .84, arm: 'great', w: '', keys: [
    K(0, { ...READY, hip: [0, -.02, -.10] }),
    K(.20, { S: [-58, .36, .80, 92, 2], H: [.52, .10], hr: [.20, 0, 0], sp: [.34, 0, 0], ch: [.42, 0, 0], hd: [-.10, 0, 0], hip: [0, .05, -.36], fL: [.10, -.06, 0], fR: [-.10, .06, 0], pt: [.1, .1, 0], kn: [.22, -.1, 0] }, 'io'),
    K(.33, { S: [-58, .34, .74, 92, 0], H: [.52, .10], hr: [.24, 0, 0], sp: [.40, 0, 0], ch: [.48, 0, 0], hd: [.02, 0, 0], hip: [0, .06, -.42], fL: [.12, -.06, 0], fR: [-.12, .06, 0], pt: [.1, .1, 0], kn: [.26, -.1, 0] }, 'io'),
    K(.42, { S: [-52, .40, 1.30, 92, 4], H: [.62, .02], hr: [-.04, 0, 0], sp: [-.12, 0, 0], ch: [-.24, 0, 0], hd: [.26, 0, 0], hip: [0, -.01, -.20], fL: [.14, -.08, 0], fR: [-.14, .08, 0], kn: [.22, -.1, 0] }, 'snap'),
    K(.68, { S: [-52, .39, 1.27, 92, 4], H: [.62, .02], hr: [-.03, 0, 0], sp: [-.11, 0, 0], ch: [-.22, 0, 0], hd: [.22, 0, 0], hip: [0, -.01, -.22], fL: [.14, -.08, 0], fR: [-.14, .08, 0], kn: [.22, -.1, 0] }, 'io'),
    K(1, { ...READY, ch: [.08, 0, -.10], sp: [.06, 0, -.05], hd: [-.12, 0, .12], hip: [0, -.03, -.13], fL: [.05, -.18, 0], fR: [-.05, .14, 0] })] },
});

const strike = (G, f, k, x, y, kb, poise, o = {}) => { if (alive(G, f)) G.hit(f, k * G.mul, from(f, x, y), kb, poise, { free: 1, ...o }); };
// the foe she means: the one the mouse points at, else the nearest in front
const aim = (G, range) => { const dir = facing(G), by = G.time - G.mouse.t < 1.2; return [dir, G.target(dir, range, by ? .55 : 1.2) || (by ? null : G.target(null, range * .7, 9))]; };

// ---------- a row of stone teeth ----------
export function row(G, x, y, z, yaw, o = {}) {
  const X = G.magic, ux = Math.sin(yaw), uy = -Math.cos(yaw), L = Math.min(o.len ?? 6.4, room(G, x, y, z, yaw, o.len ?? 6.4, 1, .75) + .2); if (L < .8) return; const seen = o.seen || new Set(), k = o.k ?? 1, stay = o.t ?? 1.25, n = Math.max(2, Math.round(L / .98)), S = { x, y, ux, uy, L, t: 0, end: stay + L / 18, z, w: .7 * (o.size ?? 1) }; if (!o.bare) X.seam(x - ux * .2, y - uy * .2, z, yaw, { len: L + .7, v: 18, t: stay, hot: .7 }); B.rows.push(S); let zi = z;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, d = (i + .55) * L / n, s = (i % 2 ? .24 : -.24) * (last ? 0 : 1), px = x + ux * d - uy * s, py = y + uy * d + ux * s, g = floor(G, px, py, zi); if (Math.abs(g - zi) > .8) break; const zt = zi = g, h = (1.25 + 1.25 * ((i + 1) / n) ** 1.3 + (last ? .45 : 0)) * (o.size ?? 1) * lerp(.58, 1, clamp(L / 4.6)), wait = d / 18;
    X.tooth(px, py, zt, { h, w: h * .70, yaw: yaw + rr(-.28, .28), lean: .26 + .16 * i / n, t: stay - i * .015, wait, hot: 1, fall: 'sink' });
    later(G, wait + .05, () => { if (away(G)) return; if (last && !o.quiet) { G.shake(.34); X.punch(.14, .3, px, py); X.wind(px, py, 2.8, .9, .5); cry(G, .8, 'greatslam', 'boom'); X.light(px, py, zt + .5, 5, AMBER, 1, .4); X.rubble(px, py, zt + .2, { n: 8, s: .10, v: 3.4, up: 5, heat: .5 }); } else { G.shake(.07); if (i % 2 === 0) cry(G, .34, 'hit_stone', 'rockfall'); X.light(px, py, zt + .3, 2.8, AMBER, .7, .25); }
      for (const f of near(G, px, py, last ? 1.05 : .72, zt)) { if (seen.has(f)) continue; seen.add(f); const D = { x: ux + (f.a.pos.x - px) * .7, y: uy + (f.a.pos.y - py) * .7 }; G.hit(f, (last ? 2.5 : 1.9) * k * G.mul, D, 3.4, 2.6, { free: 1, soft: !last }); if (!alive(G, f)) { toss(G, f, D.x, D.y, { v: 4, up: 7 }); continue; } f.stun?.(1); toss(G, f, D.x, D.y, { v: 3.4, up: 7.4 + h }); }
      if (last && o.hold && !o.quiet) later(G, .30, () => fist(G, px, py, zt)); });
  }
  return S;
}
// the end of the row closes round whoever is small enough
function fist(G, x, y, z) { if (away(G)) return; const X = G.magic; let any = 0; for (const f of near(G, x, y, 1.7, z)) { if (f.D.boss || f.D.hard) { f.stun?.(1.1); continue; } if (any++ > 2) break; const q = thrown(f); if (q) { q.lie = .56; } const p = f.a.pos, r = f.a.r + .34; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rr(-.2, .2), px = p.x + Math.cos(a) * r, py = p.y + Math.sin(a) * r; X.tooth(px, py, floor(G, px, py, z), { h: rr(.85, 1.15) * (1 + f.a.r), w: .62, yaw: yawTo(-Math.cos(a), -Math.sin(a)), lean: .50, wait: i * .02, t: 2.5, fall: 'break', hot: .7, quiet: i % 2 }); } B.held.push({ f, x: p.x, y: p.y, t: 2.5 }); f.stun?.(2.5); } if (any) { cry(G, .8, 'rockfall', 'hit_stone'); G.shake(.16); } }
// whoever stands where the hammer comes down is struck by it and thrown forward
function under(G, x, y, z, ux, uy, R, k, seen, o = {}) { for (const f of near(G, x, y, R, z)) { if (seen?.has(f)) continue; seen?.add(f); const D = { x: ux + (f.a.pos.x - x) * .8, y: uy + (f.a.pos.y - y) * .8 }; G.hit(f, k * G.mul, D, 3.4, 2.6, { free: 1, soft: 1 }); if (alive(G, f)) f.stun?.(o.stun ?? .9); toss(G, f, D.x, D.y, { v: o.v ?? 4.2, up: o.up ?? 7.6 }); } }
function teeth(G) {
  const a = G.a, X = G.magic; if (!X || !G.arms) return false; const [d0, f] = aim(G, 8.5), dir = f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : d0; a.yawT = dir; const ux = Math.sin(dir), uy = -Math.cos(dir), long = has(G, 'breaker_long');
  start(G, MOVES, 'bk_row', { free: .74, dir, drive: (dt, t) => {
    const m = a.act; G.turn(a, dir, 18, dt); const go = t > .22 && t < .42 ? 3.6 : 0; a.want.set(ux * go, uy * go, 0); lead(G, a.pos.x + ux * 3.4, a.pos.y + uy * 3.4, dt, .8, .5);
    if (t > .30 && !m.foot) { m.foot = 1; cry(G, .4, 'land'); cry(G, .7, 'v_great', 'v_heavy'); dust(G, a.pos.x + ux * .7, a.pos.y + uy * .7, a.pos.z, 6, 1.7, { s: .08, s1: .22 }); G.shake(.06); }
    if (t > .30 && t < .47) { const p = tip(G, .95, 1.4), z = floor(G, p.x, p.y); if (!m.air) { m.air = 1; cry(G, 1, 'greatswing', 'big'); } if (p.z < z + .7) { for (let i = 0; i < 2; i++) G.fx.one(p.x + rr(-.1, .1), p.y, z + .08, { shape: STREAK, c: [1, .76, .36], s: rr(.03, .05), s1: 0, w: 4, life: rr(.15, .32), vx: rr(-2, 2), vy: rr(-2, 2), vz: rr(1, 4.5), g: 12 }); if (Math.random() < dt * 40) { X.rubble(p.x, p.y, z + .05, { n: 1, s: .07, v: 2.2, up: 3.4, heat: .6 }); dust(G, p.x, p.y, z, 1, 1.2, { s: .09, s1: .28 }); } G.lights.push({ x: p.x, y: p.y, z: z + .3, r: 2.6, c: AMBER, i: .7 }); } }
    if (t >= .46 && !m.did) { m.did = 1; const x = a.pos.x + ux * .95, y = a.pos.y + uy * .95, z = floor(G, x, y), o = { len: long ? 9.2 : 6.7, t: long ? 1.9 : 1.25, seen: new Set(), hold: has(G, 'breaker_fist') }; cry(G, 1, 'sp_great', 'greatslam', 'boom'); cry(G, .6, 'rockfall'); G.stop = Math.max(G.stop, .05); G.shake(.26); X.kick(ux, uy, .5); X.wind(x, y, 3.2, 1.1, .5); X.cloud(x, y, z, .9, .6, 1.1); X.lines?.(.35, .2, x + ux * 5, y + uy * 5, z); under(G, x, y, z, ux, uy, 1.15, 2.1, o.seen); row(G, x, y, z, dir, o); if (has(G, 'breaker_hand')) for (const s of [1, -1]) later(G, .05 + (s < 0 ? .05 : 0), () => { if (!away(G)) row(G, x, y, z, dir + s * .52, { ...o, quiet: 1, k: .85, size: .86, len: o.len * .84 }); }); }
    return false;
  } }); return true;
}

// ---------- the leap ----------
function crash(G, x, y, z, R, k, o = {}) {
  const X = G.magic; X.crater(x, y, z, R, { t: 1.5, hot: o.soft ? .5 : .8 }); X.rubble(x, y, z + .1, { n: o.soft ? 9 : 20, r: R * .4, s: .13, v: 4.4, up: 6.4, heat: .6 }); X.cloud(x, y, z, R * .8, o.soft ? .7 : 1.1, 2); X.wind(x, y, R * 2.4, 1.4, .7); X.light(x, y, z + .8, R * 2.8, AMBER, 1.5, .5); X.warp(x, y, z + .4, R * 1.5, .8, .4); G.shake(o.soft ? .4 : .75); cry(G, 1, 'greatslam', 'boom'); cry(G, .8, 'rockfall');
  for (const f of near(G, x, y, R, z)) { const D = from(f, x, y), d = Math.max(0, Math.hypot(D.x, D.y) - f.a.r), q = k * (1 - .32 * clamp(d / R)); G.hit(f, q * G.mul, D, 6, 3, { free: 1, soft: 1 }); if (alive(G, f)) f.stun?.(o.stun ?? 1); toss(G, f, D.x, D.y, { v: 5.4 - d * .8, up: 8 - d * .6 }); }
  for (const s of [...G.shots]) if (s.foe && Math.hypot(s.x - x, s.y - y) < R) G.kill(s, true); if (has(G, 'breaker_dust')) haze(G, x, y, z, R * 1.05); if (B.ball?.st === 'rest' && Math.hypot(B.ball.h.p.x - x, B.ball.h.p.y - y) < R + 1) again(G, yawTo(B.ball.h.p.x - x, B.ball.h.p.y - y));
}
function leap(G) {
  const a = G.a, X = G.magic; if (!X || !G.arms) return false; const [d0, f] = aim(G, 8), by = G.time - G.mouse.t < 1.2, want = f ? Math.max(1.4, Math.hypot(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) - 1.5) : by ? clamp(Math.hypot(G.aim().x - a.pos.x, G.aim().y - a.pos.y) - 1.4, .5, 6.4) : 4.4, dir = f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : d0, ux = Math.sin(dir), uy = -Math.cos(dir), D = room(G, a.pos.x, a.pos.y, a.pos.z, dir, Math.min(6.4, want), .7, 1), T0 = .20, T1 = .655; a.yawT = dir; let gone = 0; const x0 = a.pos.x, y0 = a.pos.y, z0 = a.pos.z;
  start(G, MOVES, 'bk_leap', { free: .95, dir, drive: dt => {
    const m = a.act, t = m.t; G.turn(a, dir, 22, dt); a.want.set(0, 0, 0); a.kb.set(0, 0, 0); lead(G, x0 + ux * (D + 1), y0 + uy * (D + 1), dt, .9, t < T1 ? 1.6 : 0);
    if (t < T0) { if (!m.crouch) { m.crouch = 1; cry(G, .6, 'v_heavy'); X.wind(a.pos.x, a.pos.y, 1.8, -.5, .25); } return false; }
    if (t < T1 || !m.did) { const u = clamp((t - T0) / (T1 - T0)), e = u < .5 ? u * .92 : .46 + (u - .5) * 1.08; if (!m.up) { m.up = 1; cry(G, .8, 'hop', 'swing'); cry(G, .9, 'greatswing', 'big'); dust(G, a.pos.x, a.pos.y, a.pos.z, 12, 2.6, { s: .10, s1: .30, life: .6 }); X.mark('crack', a.pos.x, a.pos.y, .9, { t: 2, hot: .3 }); X.rubble(a.pos.x, a.pos.y, a.pos.z + .1, { n: 5, s: .08, v: 2, up: 3 }); } a.inv = Math.max(a.inv, .14); const step = Math.max(0, e - gone) * D; gone = e; if (step > 0) { a.want.set(ux * step / dt, uy * step / dt, 0); G.shift(a, dt); a.want.set(0, 0, 0); } a.air = 1.95 * 4 * u * (1 - u) * (1 + .25 * (u - .5)); a.vel.set(ux * 5, uy * 5, 0);
      if (u < 1) { const p = tip(G, .9, 1); if (u > .5) { (m.rib ||= X.ribbon({ kind: 'dust', w: .42, t: .22, a: .7 }))?.add(p.x, p.y, p.z, u); } if (u > .72 && !m.down) { m.down = 1; cry(G, .9, 'v_great', 'v_heavy'); } return true; }
      m.did = 1; m.rib?.end(); a.air = 0; const x = a.pos.x + ux * 1.35, y = a.pos.y + uy * 1.35, z = floor(G, x, y), cx = lerp(a.pos.x, x, .75), cy = lerp(a.pos.y, y, .75), R = 2.55; G.stop = Math.max(G.stop, .10); X.ink(.034); X.punch(.30, .38, x, y); X.kick(0, -1, .9); crash(G, cx, cy, z, R, 3.0); if (has(G, 'breaker_second')) later(G, .95, () => { if (away(G)) return; crash(G, cx, cy, z, R * 1.12, 1.35, { soft: 1, stun: 1.3 }); }); return true; }
    a.air = 0; if (Math.random() < dt * 12 && t < 1.1) { const p = tip(G, .9, 1.6); G.fx.one(p.x + rr(-.2, .2), p.y, p.z + .1, { shape: EMBER, c: AMBER, s: rr(.03, .06), s1: 0, life: rr(.3, .7), vz: rr(.4, 1.2) }); } return false;
  }, end: () => { a.air = 0; } }); return true;
}

// ---------- the boulder ----------
const dropBall = (G, how) => { const b = B.ball; if (!b) return; B.ball = null; b.rib?.end(); b.h?.stop(); if (how) burst(G, b, how); };
function burst(G, b, how) {
  const X = G.magic, p = b.h.p, x = p.x, y = p.y, z = floor(G, x, y, p.z), hot = b.hot; X.rubble(x, y, p.z, { n: 24, s: .20, v: 5, up: 5, r: .4, heat: hot ? 1 : .3, E: b.h.E, t: 1.8 }); X.cloud(x, y, z, 1.5, 1.1, 1.8); G.shake(.42); cry(G, 1, 'rockfall', 'boom'); cry(G, .8, 'gargbreak', 'greatslam', 'boom'); X.wind(x, y, 4, 1.2, .6); X.warp(x, y, z + .8, 2.8, .7, .35); X.punch(.16, .3, x, y);
  if (hot) { X.play('blossom', x, y, z + 1, { s: 2.3 }); X.mark('scorch', x, y, 2.1, { t: 5 }); X.light(x, y, z + 1, 9, [1, .6, .25], 2, .7); X.wave(x, y, z, { kind: 'fire', r0: .5, r1: 3.2, h: 1.1, t: .5 }); cry(G, 1, 'sp_bloom', 'boom'); B.fires.push({ x, y, z, r: 1.9, t: 3.4, next: .3 }); for (let i = 0; i < 7; i++) { const q = i * 2.4, r = 1.8 * Math.sqrt((i + .4) / 7); later(G, .12 + i * .04, () => G.arms?.ink.fire?.(x + Math.cos(q) * r, y + Math.sin(q) * r, floor(G, x + Math.cos(q) * r, y + Math.sin(q) * r, z), rr(2.4, 3), rr(.6, 1.05))); } }
  const R = hot ? 2.9 : 1.9; for (const f of near(G, x, y, R, z)) { if (b.last === f && how !== 'end') continue; const D = from(f, x, y); G.hit(f, (hot ? 1.7 : 1.1) * G.mul, D, 5, 2, { free: 1, soft: 1, ...(hot ? { fire: 1 } : {}) }); if (alive(G, f)) f.stun?.(.6); toss(G, f, D.x, D.y, { v: 4.6, up: 6 }); }
  if (has(G, 'breaker_shards')) { const L = G.foes.filter(f => alive(G, f) && !f.hidden && !f.ally && f !== b.last && Math.hypot(f.a.pos.x - x, f.a.pos.y - y) < 7).sort((q, w) => q.dist - w.dist); for (let i = 0; i < 3; i++) { const f = L.length ? L[i % L.length] : null, q = rr(0, TAU), h = X.boulder(x, y, p.z, .26, { E: b.h.E }); if (!h) break; h.heat = hot ? 1 : .7; B.bits.push({ h, f, t: -.02 * i, x, y, z: p.z, tx: x + Math.cos(q) * 3, ty: y + Math.sin(q) * 3, T: .42 + .04 * i }); } }
  if (has(G, 'breaker_dust')) haze(G, x, y, z, 2.3);
}
function launch(G, yaw, k = 1) { const b = B.ball, X = G.magic; if (!b) return; const p = b.h.p, ux = Math.sin(yaw), uy = -Math.cos(yaw); b.st = 'fly'; b.t = 0; b.v = V(ux * 17, uy * 17, 2.2); b.seen = new Set(); b.last = null; b.k = k; b.n = 0; b.rib?.end(); b.rib = X.ribbon({ kind: b.hot ? 'fire' : 'dust', w: b.hot ? 1.1 : .9, t: b.hot ? .34 : .24, a: b.hot ? 1 : .6 }); if (p.z < floor(G, p.x, p.y, p.z) + .75) p.z = floor(G, p.x, p.y, p.z) + .78;
  G.stop = Math.max(G.stop, .10); G.shake(.5); X.ink(.034); X.punch(.24, .32, p.x, p.y); X.kick(ux, uy, .8); X.play('sparkburst', p.x - ux * .7, p.y - uy * .7, p.z, { s: 1.5, t: .2 }); X.rubble(p.x - ux * .5, p.y - uy * .5, p.z, { n: 9, s: .10, v: 4, up: 3, dir: Math.atan2(-uy, -ux), spread: 1.3, heat: .8, E: b.h.E }); X.wind(p.x, p.y, 3.4, 1.2, .5); X.warp(p.x, p.y, p.z, 2, .8, .3); X.lines(.5, .22, p.x + ux * 6, p.y + uy * 6, p.z); X.light(p.x, p.y, p.z, 5, AMBER, 1.3, .3); cry(G, 1, 'sp_greathit', 'crit'); cry(G, .9, 'hit_stone', 'boom'); }
// the boulder goes where a foe will be when it gets there
function lineUp(G, p, dir) { let best = null, m = 9; for (const f of G.foes) { if (!alive(G, f) || f.hidden || f.ally || Math.abs(f.a.pos.z - p.z) > 2.6) continue; const T = Math.hypot(f.a.pos.x - p.x, f.a.pos.y - p.y) / 17, dx = f.a.pos.x + (f.a.vel?.x || 0) * T - p.x, dy = f.a.pos.y + (f.a.vel?.y || 0) * T - p.y, d = Math.hypot(dx, dy); if (d > 13) continue; const w = yawTo(dx, dy), q = Math.abs(wrap(w - dir)); if (q > (d < 3 ? 1.15 : .8)) continue; const c = q * 2 + d * .12; if (c < m) { m = c; best = [w, f]; } } return best || [dir, null]; }
function again(G, yaw) { const b = B.ball; if (!b || b.st !== 'rest') return; const f = G.target(yaw, 12, .7); if (f) yaw = yawTo(f.a.pos.x - b.h.p.x, f.a.pos.y - b.h.p.y); launch(G, yaw, .85); }
function boulder(G) {
  const a = G.a, X = G.magic; if (!X?.stone || !G.arms) return false; const [d0, f] = aim(G, 12); let dir = f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : d0; const ux = Math.sin(dir), uy = -Math.cos(dir), px = a.pos.x + ux * 1.75, py = a.pos.y + uy * 1.75; if (solid(G, px, py, a.pos.z + .6) || Math.abs(floor(G, px, py) - a.pos.z) > .8) { G.ui.toast?.('There must be open ground ahead'); return false; } a.yawT = dir; if (B.ball) dropBall(G, 'end');
  const act = start(G, MOVES, 'bk_ball', { slow: .84, free: 1.11, dir, drive: (dt, t) => {
    const m = a.act, b = B.ball; G.turn(a, dir, 18, dt); const go = t > .56 && t < .66 ? 2.6 : 0; a.want.set(ux * go, uy * go, 0); lead(G, a.pos.x + ux * 3.6, a.pos.y + uy * 3.6, dt, .85, .5);
    if (t > .16 && !m.stab) { m.stab = 1; const z = floor(G, px, py); X.crater(px, py, z, 1.35, { t: 1.5, hot: .8, wave: .04 }); X.rubble(px, py, z + .1, { n: 7, s: .08, v: 2.4, up: 3.4 }); X.cloud(px, py, z, .8, .6, 1.2); G.shake(.28); G.stop = Math.max(G.stop, .04); cry(G, 1, 'greatslam', 'hit_stone'); cry(G, .5, 'v_heavy'); const h = X.boulder(px, py, z - .9, .84, { cap: 1 }); under(G, px, py, z, ux, uy, .8, .9, null, { v: 3.6, up: 6.4, stun: .7 }); if (h) { h.heat = 0; B.ball = { h, st: 'rise', t: 0, x: px, y: py, z, act: m, hot: has(G, 'breaker_heart'), n: 0 }; } }
    if (t > .27 && !m.pry) { m.pry = 1; cry(G, .9, 'rockfall', 'crackopen'); cry(G, .7, 'v_great', 'v_heavy'); G.shake(.2); X.wind(px, py, 2, .6, .4); }
    if (b?.st === 'rise') { const u = ss(.25, .46, t), z = b.z; b.h.p.set(px, py, lerp(z - .95, z + 1.02, u) + (u >= 1 ? .03 * Math.sin(G.time * 9) : 0)); b.h.q.setFromAxisAngle(V(ux * .3 - uy, uy * .3 + ux, .25).normalize(), Math.sin(Math.min(1, u) * 2.6) * .34); b.h.heat = (b.hot ? .75 : .32) * ss(.3, .5, t); if (u > .05 && u < 1 && Math.random() < dt * 40) { X.rubble(px + rr(-.5, .5), py - .2, b.h.p.z - .4, { n: 1, s: .06, v: .8, up: .4, E: b.h.E }); dust(G, px + rr(-.5, .5), py - .1, b.h.p.z - .5, 1, .4, { vz: -1, s: .06, s1: .18 }); } }
    if (t > .60 && !m.air) { m.air = 1; cry(G, 1, 'greatswing', 'big'); dust(G, a.pos.x + ux * .6, a.pos.y + uy * .6, a.pos.z, 5, 1.5, {}); }
    if (t >= .678 && !m.did) { m.did = 1; for (const f of near(G, a.pos.x + ux * 1.3, a.pos.y + uy * 1.3, 1.5)) { const D = { x: f.a.pos.x - a.pos.x, y: f.a.pos.y - a.pos.y }; G.hit(f, .9 * G.mul, D, 4, 1.4, { free: 1, soft: 1 }); } if (B.ball?.act === m) { B.ball.act = null; const [w, q] = lineUp(G, B.ball.h.p, dir); launch(G, w); if (B.ball) B.ball.aim = q; } else { X.arc({ x: a.pos.x, y: a.pos.y, z: a.pos.z + 1.1, yaw: dir, r: 2.2, w: .7, kind: 'dust', t: .3 }); } }
    return false;
  } }); return true;
}
function ballTick(G, dt) {
  const b = B.ball, X = G.magic; if (!b) return; if (!b.h?.on) { b.rib?.end(); B.ball = null; return; } b.t += dt; const p = b.h.p;
  if (b.st === 'rise') { if (b.act && G.a.act !== b.act) { b.act = null; b.st = 'rest'; b.life = 1.2; b.fall = 1; } return; }
  const spinBy = (vx, vy, l) => { const v = Math.hypot(vx, vy); if (v < .05) return; b.h.q.premultiply(new b.h.q.constructor().setFromAxisAngle(V(-vy / v, vx / v, 0), l / b.h.s)); };
  if (b.st === 'rest') { const g = floor(G, p.x, p.y, p.z) + b.h.s * .72; if (p.z > g + .01) { b.vz = (b.vz || 0) - 16 * dt; p.z = Math.max(g, p.z + b.vz * dt); if (p.z === g) { cry(G, .6, 'land'); G.shake(.12); dust(G, p.x, p.y, g - .5, 8, 2, {}); } } b.h.heat = (b.hot ? .5 : .16) + .10 * Math.sin(G.time * 3.4); G.lights.push({ x: p.x, y: p.y, z: p.z, r: 2.6, c: AMBER, i: .35 }); if (b.t > b.life - .7) b.h.s = Math.max(.02, b.h.s - dt * 1.2); if (b.t > b.life) { X.rubble(p.x, p.y, p.z, { n: 8, s: .12, v: 1.4, up: 1.6, E: b.h.E }); X.cloud(p.x, p.y, p.z - .5, .8, .4, 1); dropBall(G); return; }
    const a = G.a, m = a.act, t = m ? m.t / m.dur : 0; if (m?.M?.arm === 'great' && m.hit && t > m.hit[0] && t < m.hit[1] && !m.sent && b.t > .35) { const dx = p.x - a.pos.x, dy = p.y - a.pos.y, d = Math.hypot(dx, dy); if (d < 2.7 && Math.abs(wrap(yawTo(dx, dy) - a.yaw)) < 1.5) { m.sent = 1; again(G, G.time - G.mouse.t < 1.2 ? facing(G) : lerp(0, wrap(yawTo(dx, dy) - a.yaw), .35) + a.yaw); } } return; }
  // it flies, drops, rolls and takes along what is lighter than itself
  const v = b.v, sp = Math.hypot(v.x, v.y); if (b.aim && b.t < .8 && sp > 5) { if (!alive(G, b.aim) || b.seen.has(b.aim)) b.aim = null; else { const w = Math.atan2(b.aim.a.pos.y - p.y, b.aim.a.pos.x - p.x), c = Math.atan2(v.y, v.x), q = c + clamp(wrap(w - c), -2.4 * dt, 2.4 * dt); v.x = Math.cos(q) * sp; v.y = Math.sin(q) * sp; } } v.z -= 15 * dt; const n = Math.max(1, Math.ceil(sp * dt / .3)); for (let i = 0; i < n && B.ball === b && b.st === 'fly'; i++) { const h = dt / n; p.x += v.x * h; p.y += v.y * h; p.z += v.z * h; const g = floor(G, p.x, p.y, p.z), ux = v.x / (sp || 1), uy = v.y / (sp || 1);
    if (solid(G, p.x + ux * b.h.s * .8, p.y + uy * b.h.s * .8, p.z + .1) || g > p.z + .5) { p.x -= v.x * h * 1.5; p.y -= v.y * h * 1.5; X.kick(ux, uy, .6); if (has(G, 'breaker_again') && b.n++ < 2 && sp > 5) { v.x *= -.3; v.y *= -.3; X.rubble(p.x + ux * .6, p.y + uy * .6, p.z, { n: 10, s: .1, v: 3, up: 3 }); cry(G, .9, 'hit_stone', 'boom'); G.shake(.3); continue; } dropBall(G, 'wall'); return; }
    if (p.z < g + b.h.s * .78) { p.z = g + b.h.s * .78; if (v.z < -2.4) { X.rubble(p.x, p.y, g + .1, { n: 5, s: .09, v: 2.6, up: 3, heat: b.hot ? .8 : .2 }); X.cloud(p.x, p.y, g, .7, .4, .9); X.mark('crack', p.x, p.y, .8, { t: 2.4, hot: b.hot ? .8 : .25 }); cry(G, .7, 'hit_stone', 'land'); G.shake(.16); } v.z = v.z < -2.4 ? -v.z * .34 : 0; }
    for (const f of near(G, p.x, p.y, b.h.s * .86, p.z - .8, 1.7)) { if (b.seen.has(f)) continue; b.seen.add(f); b.last = f; const D = { x: ux + (f.a.pos.x - p.x) * .5, y: uy + (f.a.pos.y - p.y) * .5 }, heavy = !small(f), c = f.center(); G.hit(f, (heavy ? 3.6 : 3.0) * b.k * G.mul, D, 8, 3.4, { free: 1, ...(b.hot ? { fire: 1 } : {}) }); G.stop = Math.max(G.stop, .06); X.play('sparkburst', c.x, c.y, c.z, { s: 1.1, t: .2 }); cry(G, .9, 'sp_greathit', 'crit'); if (alive(G, f)) f.stun?.(heavy ? .9 : 1.2); toss(G, f, D.x, D.y, { v: 9.5, up: 6.4, wall: 1.3 }); if (heavy) { dropBall(G, 'foe'); return; } v.x *= .84; v.y *= .84; } }
  if (B.ball !== b || b.st !== 'fly') return; const g = floor(G, p.x, p.y, p.z), low = p.z < g + b.h.s; const k = Math.exp(-(low ? 1.15 : .15) * dt); v.x *= k; v.y *= k; spinBy(v.x, v.y, sp * dt); b.h.heat = Math.max(b.hot ? .85 : .12, b.h.heat - dt * .4); b.rib?.add(p.x, p.y, p.z - (b.hot ? 0 : .3), clamp(sp / 12)); if (b.hot) { G.lights.push({ x: p.x, y: p.y, z: p.z + .3, r: 5, c: [1, .58, .24], i: 1.1 }); if (Math.random() < dt * 50) G.fx.one(p.x + rr(-.5, .5), p.y, p.z + rr(-.4, .5), { shape: EMBER, c: [1, .64, .26], s: rr(.05, .10), s1: 0, life: rr(.4, .8), vz: rr(.6, 1.6), vx: -v.x * .1, vy: -v.y * .1 }); if (low && Math.random() < dt * 9) G.arms?.ink.fire?.(p.x, p.y, g, rr(.8, 1.3), rr(.4, .65)); } if (low && Math.random() < dt * 26) { dust(G, p.x + rr(-.3, .3), p.y - .1, g, 1, 1.1, { s: .10, s1: .34, life: .7 }); if (Math.random() < .3) X.rubble(p.x, p.y, g + .1, { n: 1, s: .07, v: 1.6, up: 2.6, E: b.h.E }); } for (const s of [...G.shots]) if (s.foe && Math.hypot(s.x - p.x, s.y - p.y) < b.h.s + .3) G.kill(s, true);
  if (sp < 3.2 || b.t > 2.6) { if (has(G, 'breaker_again') && !b.hot || has(G, 'breaker_again') && b.k === 1) { b.st = 'rest'; b.t = 0; b.life = 8; b.vz = 0; b.rib?.end(); b.rib = null; cry(G, .4, 'land'); } else dropBall(G, 'end'); }
}
function bitTick(G, dt) { const X = G.magic; for (let i = B.bits.length - 1; i >= 0; i--) { const q = B.bits[i]; q.t += dt; if (q.t < 0) continue; const u = clamp(q.t / q.T), f = alive(G, q.f) ? q.f : null; if (f) { q.tx = f.a.pos.x; q.ty = f.a.pos.y; } const tz = f ? f.a.pos.z + .8 : floor(G, q.tx, q.ty, q.z), x = lerp(q.x, q.tx, u), y = lerp(q.y, q.ty, u), z = lerp(q.z, tz, u) + 1.7 * 4 * u * (1 - u) * .7; q.h.p.set(x, y, z); q.h.q.premultiply(new q.h.q.constructor().setFromAxisAngle(V(.6, .8, 0), dt * 14)); (q.rib ||= X.ribbon({ kind: 'fire', w: .22, t: .2 }))?.add(x, y, z, 1); if (u < 1) continue; q.rib?.end(); q.h.stop(); B.bits.splice(i, 1); X.rubble(x, y, z, { n: 6, s: .08, v: 2.6, up: 2.6, E: q.h.E, heat: .6 }); X.play('sparkburst', x, y, z, { s: .7, t: .18 }); cry(G, .5, 'hit_stone', 'hit'); if (f) { strike(G, f, .9, q.x, q.y, 3, 1.2, { soft: 1 }); if (alive(G, f)) f.stun?.(.4); } } }

// ---------- dust that hangs: foes inside it walk slowly and begin no blow ----------
function haze(G, x, y, z, r) { if (B.dust.length > 2) B.dust.shift(); B.dust.push({ x, y, z, r, t: 4.2, next: .5, e: 0 }); }
function hazeTick(G, dt) { const X = G.magic; for (let i = B.dust.length - 1; i >= 0; i--) { const q = B.dust[i]; q.t -= dt; if (q.t <= 0) { B.dust.splice(i, 1); continue; } q.e -= dt; if (q.e <= 0 && q.t > .8) { q.e = .42; const a = rr(0, TAU), d = q.r * rr(.1, .85); X.play('smoke', q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, q.z + .7, { s: rr(.7, 1.05), t: 1.7, a: .5, ...(q.c ||= X.dusty(q.x, q.y, q.z)), vz: .16, vx: rr(-.2, .2), grow: [.7, 1.25] }); } for (const f of near(G, q.x, q.y, q.r, q.z)) { if (f.D.boss) continue; slowed(G, f, 7, dt); if (f.st !== 'attack' && Number.isFinite(f.cd)) f.cd = Math.max(f.cd, .45); } } }

// ---------- the skin of stone ----------
const height = (G, k) => { const a = G.a; if (Math.abs(B.big - k) < .001) return; B.big = k; a.scale = S16 * k; a.root.scale.setScalar(S16 * k); };
function hide(G) {
  const a = G.a, X = G.magic; if (!X || !G.arms) return false; a.yawT = a.yaw;
  start(G, MOVES, 'bk_hide', { free: .92, drive: (dt, t) => {
    const m = a.act, p = a.pos; a.want.multiplyScalar(Math.exp(-14 * dt)); a.inv = Math.max(a.inv, t < .5 ? .12 : 0);
    if (!m.down) { m.down = 1; cry(G, .7, 'sp_charge', 'rockfall'); X.wind(p.x, p.y, 2.6, -.8, .45); X.crater(p.x, p.y, p.z, 1.5, { t: 1.1, hot: .55, lift: .55, deep: .4, wave: .22 }); G.shake(.12); }
    if (t < .42 && Math.random() < dt * 55) { const q = rr(0, TAU), r = rr(.7, 1.7), h = rr(0, .3); G.fx.one(p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, p.z + h, { shape: PUFF, c: (X.matter?.(p.x, p.y, p.z)?.rock || [.55, .5, .55]), a: .95, add: 0, s: rr(.05, .10), s1: .03, life: .34, vx: -Math.cos(q) * r * 2.4, vy: -Math.sin(q) * r * 2.4, vz: rr(1, 4) }); }
    if (t > .20 && !B.skin) { B.skin = { t: 0, life: 7 + (has(G, 'breaker_thick') ? 3 : 0), grow: 0, act: m }; }
    if (t > .40 && !m.did) { m.did = 1; cry(G, 1, 'v_great', 'ramcall'); cry(G, .8, 'gargoyle', 'rockfall'); cry(G, .7, 'sp_release', 'boom'); G.shake(.5); G.stop = Math.max(G.stop, .05); X.punch(.28, .5, p.x, p.y); X.warp(p.x, p.y, p.z + 1.2, 3.4, .9, .5); X.wind(p.x, p.y, 5, 1.3, .6); X.play('dustring', p.x, p.y, p.z + .05, { s: 3.1, t: .8, a: .75, ...X.dusty(p.x, p.y, p.z) }); X.cloud(p.x, p.y, p.z, 1.4, .8, 1.4); X.light(p.x, p.y, p.z + 1.2, 6, AMBER, 1.3, .6); for (const f of near(G, p.x, p.y, 3)) { strike(G, f, .7, p.x, p.y, 7, 2, { soft: 1 }); if (alive(G, f)) { f.stun?.(.6); toss(G, f, f.a.pos.x - p.x, f.a.pos.y - p.y, { v: 5, up: 4 }); } } }
    return false;
  } }); return true;
}
function skinTick(G, dt) {
  const a = G.a, X = G.magic; if (!B.shell && X?.stone && a.mesh) B.shell = X.stone.hide(a); const h = B.shell, s = B.skin; if (!h) return; const giant = has(G, 'breaker_giant');
  if (s) { if (!s.c) { const E = X.matter?.(a.pos.x, a.pos.y, a.pos.z); s.c = E ? E.rock.map((v, i) => lerp(v, [.58, .53, .52][i], .5)) : [.58, .54, .56]; h.c = s.c; h.gone = 0; } s.t += dt; s.grow = Math.min(1, s.grow + dt * 2.6); h.k = s.grow; h.hot = Math.max(.10 + .06 * Math.sin(G.time * 3), 1 - s.t * 1.1, s.t > s.life - 1.4 ? .35 + .3 * Math.sin(s.t * 18) : 0); h.gone = 0; if (giant) height(G, 1 + .20 * ss(.2, .8, s.t));
    if (a.step !== s.foot && Math.hypot(a.vel.x, a.vel.y) > 1 && !a.air) { s.foot = a.step; dust(G, a.pos.x, a.pos.y, a.pos.z, 3, 1.1, { s: .07, s1: .2 }); G.shake(giant ? .05 : .025); cry(G, .22, 'giantstep', 'land'); } if (Math.random() < dt * 4) X.rubble(a.pos.x + rr(-.3, .3), a.pos.y, a.pos.z + rr(.8, 1.8), { n: 1, s: .045, v: .5, up: .3 });
    if (giant) { const m = a.act, t = m ? m.t / m.dur : 0; if (m?.M?.arm === 'great' && !m.skill && m.hit && t > (m.M.mid ?? .5) && t < m.hit[1] + .05 && !m.split && /^gr(1|2|down)$/.test(m.name)) { m.split = 1; const x = a.pos.x + Math.sin(a.yaw) * 1.5, y = a.pos.y - Math.cos(a.yaw) * 1.5; row(G, x, y, a.pos.z, a.yaw, { len: 3.2, t: .8, k: .42, size: .72, quiet: 1 }); } }
    if (s.t > s.life || away(G)) shed(G); }
  else if (h.k > 0) { h.gone = Math.min(1.02, h.gone + dt * 2.2); height(G, lerp(B.big, 1, 1 - Math.exp(-7 * dt))); if (h.gone > 1) { h.k = 0; h.gone = 0; height(G, 1); } }
  h.step(dt);
}
function shed(G, quiet) { const s = B.skin, a = G.a, X = G.magic; if (!s) return; B.skin = null; if (quiet || !X) { if (B.shell) B.shell.k = 0; height(G, 1); return; } const p = a.pos, far = has(G, 'breaker_shed') && !away(G); for (let i = 0; i < 3; i++) X.rubble(p.x, p.y, p.z + .5 + i * .55, { n: far ? 14 : 6, s: far ? .15 : .09, v: far ? 7.5 : 1.6, up: far ? 3.4 : 1, r: .3, heat: far ? .8 : .1, t: far ? 1.3 : 1.6 }); cry(G, .9, 'gargbreak', 'rockfall'); X.cloud(p.x, p.y, p.z, far ? 1.9 : .8, far ? 1.2 : .5, 1.3); if (far) { G.shake(.5); X.play('dustring', p.x, p.y, p.z + .05, { s: 3.6, t: .6, a: .8, ...X.dusty(p.x, p.y, p.z) }); X.warp(p.x, p.y, p.z + 1, 3.6, .8, .35); X.light(p.x, p.y, p.z + 1, 7, AMBER, 1.4, .4); X.punch(.18, .3, p.x, p.y); cry(G, .9, 'sp_greathit', 'boom'); for (const f of near(G, p.x, p.y, 3.6)) { strike(G, f, 2.0, p.x, p.y, 7, 2.4, { soft: 1 }); if (alive(G, f)) f.stun?.(.9); toss(G, f, f.a.pos.x - p.x, f.a.pos.y - p.y, { v: 8, up: 6 }); } } }

const mod = {
  tick(G, dt) {
    common(G, dt); if (B.visit !== G.visit) { mod.clear(G); B.visit = G.visit; } forceTick(G, dt); if (away(G) && B.live) { B.live = 0; dropBall(G); shed(G, G.film); for (const q of B.bits) { q.rib?.end(); q.h.stop(); } B.bits.length = B.rows.length = B.held.length = B.fires.length = B.dust.length = 0; } if (!away(G)) B.live = 1; if (B.skin && G.save.calling !== 'breaker') shed(G);
    ballTick(G, dt); bitTick(G, dt); hazeTick(G, dt); skinTick(G, dt);
    for (let i = B.rows.length - 1; i >= 0; i--) { const r = B.rows[i]; r.t += dt; if (r.t > r.end) { B.rows.splice(i, 1); continue; } for (const s of [...G.shots]) { if (!s.foe) continue; const dx = s.x - r.x, dy = s.y - r.y, d = dx * r.ux + dy * r.uy, w = Math.abs(dx * r.uy - dy * r.ux); if (d > 0 && d < Math.min(r.L, r.t * 18) && w < r.w && s.z < r.z + 2) { G.magic.rubble(s.x, s.y, s.z, { n: 3, s: .06, v: 2, up: 2 }); cry(G, .4, 'hit_stone'); G.kill(s, true); } } }
    for (let i = B.held.length - 1; i >= 0; i--) { const q = B.held[i]; q.t -= dt; if (q.t <= 0 || !alive(G, q.f)) { B.held.splice(i, 1); continue; } q.f.a.pos.x = lerp(q.f.a.pos.x, q.x, .3); q.f.a.pos.y = lerp(q.f.a.pos.y, q.y, .3); q.f.a.want.set(0, 0, 0); if (q.f.st !== 'stagger') { q.f.st = 'stagger'; q.f.stT = q.t; } }
    for (let i = B.fires.length - 1; i >= 0; i--) { const b = B.fires[i]; b.t -= dt; b.next -= dt; if (b.t <= 0) { B.fires.splice(i, 1); continue; } G.lights.push({ x: b.x, y: b.y, z: b.z + .6, r: 4, c: [1, .6, .26], i: .5 }); if (b.next <= 0) { b.next = .5; for (const f of near(G, b.x, b.y, b.r, b.z)) strike(G, f, .16, b.x, b.y, 0, .1, { soft: 1, fire: 1, own: 'path' }); } }
  },
  clear(G) { const b = B.ball; B.ball = null; b?.rib?.end(); b?.h?.stop(); for (const q of B.bits) { q.rib?.end(); q.h.stop(); } B.bits.length = B.rows.length = B.dust.length = B.held.length = B.fires.length = 0; B.skin = null; if (B.shell) { B.shell.k = 0; B.shell.gone = 0; B.shell.m.visible = false; } height(G, 1); forceClear(G); if (/^bk_/.test(G.a.act?.name || '')) { G.a.act = null; G.a.air = 0; if (G.a.hop?.arts) G.a.hop = null; } },
};

const step = (id, name, text, more) => ({ id: 'breaker_' + id, name, text, ...more });
export default {
  id: 'breaker', gift: GIFTS.breaker,
  skills: [
    { id: 'breaker_teeth', name: 'Row of Teeth', cost: 11, cd: 5, lvl: 1, arm: 'great', icon: 'breaker_teeth', text: 'You drag the weapon through the ground and tear it up. A row of stone teeth runs forward, throws foes into the air and stops bolts.' },
    { id: 'breaker_leap', name: 'Quarry Leap', cost: 13, cd: 7, lvl: 1, arm: 'great', icon: 'breaker_leap', text: 'A high leap that ends in a crater. Whoever stands there is thrown away from you.' },
    { id: 'breaker_boulder', name: 'Struck Boulder', cost: 17, cd: 9, lvl: 2, arm: 'great', icon: 'breaker_boulder', text: 'You break a boulder out of the floor and strike it away. It rolls through small foes and bursts against large ones.' },
    { id: 'breaker_hide', name: 'Skin of Stone', cost: 20, cd: 18, lvl: 3, arm: 'great', icon: 'breaker_hide', text: 'With a roar your skin turns to stone for seven seconds. You take half of every blow, cannot be pushed, and hit a fifth harder.' },
  ],
  cast: { breaker_teeth: teeth, breaker_leap: leap, breaker_boulder: boulder, breaker_hide: hide },
  path: [
    { id: 'quake', name: 'Quake', text: 'The ground does the work. For a Breaker who faces many at once.', steps: [
      step('long', 'Long Vein', 'The Row of Teeth runs three steps farther and stands longer.', { cost: 1 }),
      step('weight', 'More Weight', 'Four more attack.', { cost: 1, stat: { atk: 4 } }),
      step('second', 'Second Shock', 'The crater of the Quarry Leap breaks open once more a second later, and stuns whoever is still there.', { cost: 2 }),
      step('fist', 'Stone Fist', 'The end of the row closes like a hand and holds small foes for two and a half seconds.', { cost: 2 }),
      step('hand', 'Three Veins', 'Three rows run out from one blow, like the fingers of a hand.', { cost: 3 })] },
    { id: 'stone', name: 'Stone', text: 'Boulders and dust. For a Breaker who likes to see them roll.', steps: [
      step('shards', 'Splinters', 'When a boulder bursts, three pieces of it fly at the foes nearby.', { cost: 1 }),
      step('breath', 'Quarry Lungs', 'The lantern holds 15 more light, and every skill costs a tenth less.', { cost: 1, stat: { lt: 15 }, times: { cost: .9 } }),
      step('dust', 'Blind Dust', 'The dust of craters and boulders hangs for four seconds. Foes inside walk slowly and begin no blow.', { cost: 2 }),
      step('again', 'Once More', 'A boulder that meets nobody stays where it stops for eight seconds. Any heavy blow sends it on its way again.', { cost: 2 }),
      step('heart', 'Fire at Heart', 'The boulder has a heart of fire. It leaves flames where it rolls and bursts like a coal.', { cost: 3 })] },
    { id: 'fury', name: 'Fury', text: 'Skin of stone and a loud voice. For a Breaker who does not step aside.', steps: [
      step('thick', 'Slow to Crumble', 'The Skin of Stone holds three seconds longer.', { cost: 1 }),
      step('bones', 'Heavy Bones', 'You have 25 more health.', { cost: 1, stat: { hp: 25 } }),
      step('shed', 'Shed Skin', 'When the skin ends, its plates fly off in all directions and strike whoever stands near.', { cost: 2 }),
      step('fed', 'Fed by Falling', 'Every foe that falls while the skin is on keeps it there a second longer and gives back some health.', { cost: 2 }),
      step('giant', 'Giant of Hollin', 'In your stone skin you stand a head taller, and every swing of the great weapon sends a short row of teeth ahead.', { cost: 3 })] },
  ],
  init(G) { tools(G); gifts(G); guard(G); F.wards.push({ firm: d => !!B.skin || /^bk_/.test(G.a.act?.name || '') && d < G.maxHp * .24 }); runs(G, mod); },
  tick(G) { runs(G, mod); },
  clear(G) { mod.clear(G); },
  skill(G, id) { if (id.startsWith('breaker_')) brighten(G, id); },
  weigh(G, f) { return (G.arm === 'great' ? 1.22 + .026 * clamp(G.save.lvl - 5, 0, 11) : 1) * (B.skin ? 1.2 : 1) * looseWeight(G, f); }, // few blows, so each one counts for more
  hit(G, f, d, crit, o) { loosen(G, f, o); },
  hurt(G, d) { const s = B.skin; if (!s || !(d > 0)) return d; const a = G.a, X = G.magic, c = a.shown('chest'); if (B.shell) B.shell.hit = 1; X.rubble(c.x, c.y, c.z, { n: 6, s: .08, v: 3, up: 2.4 }); G.fx.burst(c, 7, { shape: STREAK, c: [1, .86, .6], v: 5, up: 2, g: 8, s: .05, life: .28 }); cry(G, .9, 'hit_stone', 'clank'); G.shake(.12); return Math.max(1, Math.round(d * .5)); },
  slain(G, f) { const s = B.skin; if (s && has(G, 'breaker_fed') && !away(G)) { s.life = Math.min(s.t + 14, s.life + 1); s.grow = Math.min(s.grow, .92); give(G, G.maxHp * .03); if (B.shell) B.shell.hit = .7; cry(G, .4, 'rockfall'); } },
};
export const state = B;

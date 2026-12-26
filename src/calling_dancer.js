import { brighten, brush, mild, touch, CHIP, EMBER, GLINT, GOLD, K, LEAF, PETAL, PUFF, REED, STAR, STREAK, T, TAU, U, V, S as KEY, alive, away, busy, clamp, common, cord, cry, damp, drawn, dust, facing, filled, floor, from, has, later, lead, lerp, near, pay, play, push, quit, room, rr, runs, slowed, small, solid, ss, tools, wanted, warm, wrap, yawTo } from './calling_kit.js';
import { F, guard } from './calling_force.js';
// The Reed Dancer: twin blades, quick and thin-skinned. Four skills: Heron Step, Eel Lines, Undertow and the Long Dance.
// D is everything she has running; clear() throws it away with the place, in a film and when she falls.
const D = { heron: null, eels: null, dance: null, storm: null, bleeds: new Map(), row: 0, bite: 0, dusk: 0, dodge: -9, visit: -1, live: 0, reed: -9, told: 1, leaf: null };
const PALE = [.93, .94, .90], JADE = [.46, .74, .66], REEDC = [1, .78, .38];
// ---------- moves ----------
// R and L: where a hand is (angle round the body, distance, height) and where its blade points (angle, rise). spin turns the whole body
const M = filled({
  // she coils over the back foot, goes up on her toes and turns once through the foe with both blades out flat, like a bird landing
  heron: { dur: .46, hit: [.14, .70], w: 'RL', arm: 'own', free: .33, keys: [
    K(0, { R: [-60, .35, 1.02, -30, 20], L: [55, .34, 1.02, 28, 22], spin: 0 }),
    K(.13, { R: [96, .40, .98, 134, -2], L: [-30, .38, .94, -70, 0], ch: [.26, 0, .54], sp: [.16, 0, .30], hr: [.12, 0, .12], hd: [-.28, 0, -.24], hip: [0, -.02, -.38], fR: [0, -.14, 0], fL: [.03, .22, 0], pt: [0, .4, 0], spin: .40 }, 'out'),
    K(.36, { R: [-52, .56, 1.26, -60, 8], L: [66, .55, 1.12, 84, -4], ch: [.04, .10, -.20], sp: [.03, .06, -.12], hr: [.02, 0, -.06], hd: [-.10, 0, -.2], hip: [-.02, 0, -.02], fR: [-.02, -.02, 0], fL: [.10, .10, .36], pt: [.9, .7, 0], spin: -2.6 }, 'lin'),
    K(.62, { R: [-80, .57, 1.20, -90, 6], L: [90, .56, 1.04, 104, -8], ch: [.08, .12, -.30], sp: [.05, .06, -.18], hr: [.04, 0, -.06], hd: [-.12, 0, -.2], hip: [-.03, 0, -.16], fR: [-.02, -.02, 0], fL: [.20, .14, .20], pt: [.6, .5, 0], spin: -5.3 }, 'lin'),
    K(.78, { R: [-106, .52, 1.10, -118, 4], L: [100, .52, 1.20, 108, 14], ch: [.22, 0, -.20], sp: [.16, 0, -.12], hr: [.16, 0, -.06], hd: [-.30, 0, .1], hip: [0, -.04, -.42], fR: [-.06, .40, .03], fL: [.06, -.42, 0], pt: [.9, 0, 0], spin: -TAU }, 'out'),
    K(1, { R: [-92, .42, 1.06, -112, 10], L: [84, .42, 1.06, 96, 12], ch: [.12, 0, -.10], sp: [.08, 0, -.05], hr: [.08, 0, -.02], hd: [-.14, 0, 0], hip: [0, -.03, -.24], fR: [-.04, .24, 0], fL: [.04, -.24, 0], spin: -TAU })] },
  // both arms go back over the shoulders, both knives leave the hands at once; she sits back against the cords and tears them home
  eels: { dur: 1.22, arm: 'own', free: 1.00, keys: [
    K(0, { R: [-60, .35, 1.02, -30, 20], L: [55, .34, 1.02, 28, 22] }),
    K(.10, { R: [-138, .38, 1.42, 170, 40], L: [138, .38, 1.36, -170, 40], ch: [-.22, 0, .06], sp: [-.14, 0, .03], hr: [-.04, 0, 0], hd: [.10, 0, 0], hip: [0, .11, -.12], fL: [.02, -.20, .10], fR: [-.03, .22, 0], pt: [-.1, 0, 0] }, 'out'),
    K(.165, { R: [-12, .57, 1.26, -8, 2], L: [14, .57, 1.18, 10, -2], ch: [.36, 0, 0], sp: [.24, 0, 0], hr: [.16, 0, 0], hd: [-.36, 0, 0], hip: [0, -.20, -.28], fL: [.03, -.50, 0], fR: [-.03, .30, .04], pt: [.8, 0, 0] }, 'in'),
    K(.26, { R: [-34, .53, .98, -20, -10], L: [36, .53, .92, 22, -10], ch: [.40, 0, 0], sp: [.26, 0, 0], hr: [.18, 0, 0], hd: [-.44, 0, 0], hip: [0, -.21, -.33], fL: [.03, -.50, 0], fR: [-.03, .34, .06], pt: [.95, 0, 0] }, 'out'),
    K(.42, { R: [-18, .50, 1.18, -10, 10], L: [20, .50, 1.12, 12, 10], ch: [-.06, 0, 0], sp: [-.04, 0, 0], hr: [-.06, 0, 0], hd: [-.02, 0, 0], hip: [0, .12, -.36], fL: [.05, -.46, 0], fR: [-.05, .30, 0], pt: [0, -.1, 0] }, 'io'),
    K(.50, { R: [-14, .52, 1.16, -8, 8], L: [16, .52, 1.10, 10, 8], ch: [.04, 0, 0], sp: [.02, 0, 0], hr: [-.02, 0, 0], hd: [-.08, 0, 0], hip: [0, .08, -.38], fL: [.05, -.46, 0], fR: [-.05, .30, 0], pt: [0, -.1, 0] }),
    K(.58, { R: [-122, .44, 1.16, -100, 26], L: [118, .44, 1.24, 100, 30], ch: [-.30, 0, .10], sp: [-.20, 0, .06], hr: [-.12, 0, 0], hd: [.10, 0, 0], hip: [0, .22, -.30], fL: [.05, -.42, .06], fR: [-.06, .34, 0], pt: [-.3, 0, 0] }, 'in'),
    K(.72, { R: [-66, .46, 1.26, -40, 54], L: [62, .46, 1.26, 40, 54], ch: [-.06, 0, 0], sp: [-.04, 0, 0], hd: [0, 0, 0], hip: [0, .08, -.16], fL: [.04, -.30, 0], fR: [-.04, .26, 0] }, 'io'),
    K(.78, { R: [-96, .44, 1.20, -126, 30], L: [92, .44, 1.20, 124, 30], ch: [-.12, 0, 0], sp: [-.06, 0, 0], hd: [.04, 0, 0], hip: [0, .14, -.22], fL: [.04, -.30, 0], fR: [-.04, .26, 0] }, 'snap'),
    K(1, { R: [-60, .35, 1.03, -30, 20], L: [55, .34, 1.03, 28, 22], hip: [0, 0, -.06] })] },
  // knees out from under her: she goes past on one hip, leaning away from the blow, with one blade along the ground
  under: { dur: .88, hit: [.18, .60], w: 'R', arm: 'own', free: .62, keys: [
    K(0, { R: [-60, .35, 1.02, -30, 20], L: [55, .34, 1.02, 28, 22], spin: 0 }),
    K(.10, { R: [-118, .42, .92, -156, -4], L: [96, .40, 1.10, 130, 14], ch: [.34, 0, -.20], sp: [.22, 0, -.12], hr: [.20, 0, 0], hd: [-.40, 0, 0], hip: [0, -.04, -.36], fL: [.03, -.36, 0], fR: [-.04, .30, .02], pt: [.7, 0, 0], spin: 0 }, 'out'),
    K(.20, { R: [-84, .52, .30, -108, -4], L: [124, .44, .56, 156, 6], ch: [-.30, .20, -.30], sp: [-.26, .12, -.18], hr: [-.52, .10, -.12], hd: [.62, 0, .16], hip: [.05, .30, -.74], fL: [.04, -.78, .06], fR: [-.10, -.06, .02], pt: [.5, -.5, 0], kn: [.9, 0, 0], spin: 0 }, 'in'),
    K(.38, { R: [10, .58, .26, 14, -4], L: [126, .46, .44, 158, 2], ch: [-.30, .16, .14], sp: [-.26, .10, .08], hr: [-.56, .08, .04], hd: [.62, 0, .02], hip: [.05, .32, -.76], fL: [.04, -.80, .05], fR: [-.10, -.08, .02], pt: [.5, -.5, 0], kn: [.9, 0, 0], spin: 0 }, 'lin'),
    K(.56, { R: [88, .52, .40, 118, 0], L: [124, .44, .60, 154, 8], ch: [-.10, .12, .46], sp: [-.12, .06, .28], hr: [-.34, .04, .14], hd: [.36, 0, -.10], hip: [.02, .22, -.68], fL: [.04, -.66, .02], fR: [-.07, .04, .01], pt: [.4, -.2, 0], kn: [.6, 0, 0], spin: .30 }, 'lin'),
    K(.74, { R: [-98, .52, 1.02, -108, 2], L: [92, .52, 1.10, 100, 12], ch: [.22, 0, -.14], sp: [.16, 0, -.08], hr: [.18, 0, -.04], hd: [-.30, 0, 0], hip: [0, -.04, -.40], fL: [.06, -.44, 0], fR: [-.06, .40, .04], pt: [.9, 0, 0], spin: Math.PI }, 'io'),
    K(1, { R: [-60, .35, 1.03, -34, 18], L: [57, .34, 1.03, 32, 20], hip: [0, 0, -.08], spin: Math.PI })] },
  // the opening of the dance: low with the blades crossed, once round on her toes with both arms up, and down into the stance
  dance: { dur: .92, hit: [.30, .74], w: 'RL', arm: 'own', free: .70, keys: [
    K(0, { R: [-60, .35, 1.02, -30, 20], L: [55, .34, 1.02, 28, 22], spin: 0 }),
    K(.18, { R: [24, .36, .74, 66, -36], L: [-24, .36, .82, -66, -36], ch: [.36, 0, .10], sp: [.24, 0, .06], hr: [.14, 0, .06], hd: [.10, 0, 0], hip: [0, .02, -.42], fL: [.06, -.18, 0], fR: [-.06, .16, 0], spin: .36 }, 'out'),
    K(.28, { R: [26, .36, .74, 70, -36], L: [-26, .36, .82, -70, -36], ch: [.38, 0, .12], sp: [.25, 0, .07], hr: [.14, 0, .07], hd: [.12, 0, 0], hip: [0, .02, -.44], fL: [.06, -.18, 0], fR: [-.06, .16, 0], spin: .46 }),
    K(.50, { R: [-24, .24, 1.80, -84, 52], L: [24, .24, 1.80, 84, 52], ch: [-.16, 0, 0], sp: [-.10, 0, 0], hr: [0, 0, 0], hd: [-.20, 0, 0], hip: [0, 0, .06], fR: [0, 0, 0], fL: [.14, .14, .42], pt: [1.0, .8, 0], spin: -3.4 }, 'in'),
    K(.70, { R: [-96, .57, 1.34, -98, 12], L: [96, .57, 1.34, 98, 12], ch: [-.04, .06, -.06], sp: [-.02, .03, 0], hr: [0, 0, 0], hd: [0, 0, 0], hip: [0, 0, .01], fR: [0, 0, 0], fL: [.20, .10, .22], pt: [.9, .6, 0], spin: -5.9 }, 'lin'),
    K(1, { R: [-106, .48, 1.02, -132, 4], L: [70, .46, 1.26, 46, 30], ch: [.14, 0, -.16], sp: [.10, 0, -.08], hr: [.08, 0, -.04], hd: [-.16, 0, .16], hip: [0, -.03, -.30], fL: [.06, -.32, 0], fR: [-.06, .28, 0], pt: [.3, 0, 0], spin: -TAU }, 'out')] },
});
const ready = G => { const A = G.arms; return A && !busy(G.a) && !(G.arts?.hook) ? A : null; };
const cut = (G, f, k, dir, o = {}) => G.arms.slash(f, k * G.mul, dir, o.kb ?? .8, o.poise ?? .7, { free: 1, stop: .03, shake: .13, ...o });
const feathers = (G, x, y, z, n, ux, uy) => { for (let i = 0; i < n; i++) G.fx.one(x + rr(-.4, .4), y + rr(-.3, .3), z + rr(.3, 1.7), { shape: PETAL, c: i % 3 ? PALE : [.62, .68, .70], add: 0, s: rr(.07, .13), s1: .03, life: rr(.6, 1.2), vx: -ux * rr(.4, 2.6) + rr(-.8, .8), vy: -uy * rr(.4, 2.6) + rr(-.6, .6), vz: rr(.3, 1.8), g: 1.4, drag: 2.2, sway: .7, rot: rr(0, 6), spin: rr(-6, 6) }); };
const reeds = (G, x, y, z, n, r, h, ux = 0, uy = 0) => { for (let i = 0; i < n; i++) { const q = i / n * TAU + rr(-.3, .3), d = r * rr(.6, 1.1), cx = Math.cos(q), cy = Math.sin(q); G.arms.ink.reed(x + cx * d, y + cy * d * .85, z - .05, h * rr(.8, 1.2), cx * .35 + ux, cy * .35 + uy, { t: -rr(0, .05), life: rr(.34, .55) }); } };

// ---------- 1. Heron Step ----------
const HERON = 'dancer_heron', turns = G => has(G, 'dancer_fourth') ? 4 : 3;
function heron(G) {
  const A = ready(G); if (!A) return false; const H = D.heron, k = G.SKILL[HERON]; if (H && G.time < H.till && H.n < turns(G)) H.n++; else D.heron = { n: 1, till: 0, last: null }; step(G); if (D.heron.n < turns(G)) G.cds[HERON] = .01; else G.cds[HERON] = k.cd; return true;
}
function step(G) {
  const A = G.arms, a = G.a, X = G.magic, H = D.heron, n = H.n, dir0 = facing(G), end = n >= turns(G); H.till = G.time + 1.7; let f = null, best = 1e9; for (const g of near(G, a.pos.x, a.pos.y, 6.2)) { const dx = g.a.pos.x - a.pos.x, dy = g.a.pos.y - a.pos.y, d = Math.hypot(dx, dy) - g.a.r, q = Math.abs(wrap(yawTo(dx, dy) - dir0)); if (q > (d < 2 ? 1.9 : 1.0)) continue; const s = d + q * 2 + (g === H.last ? 2.4 : 0); if (s < best) { best = s; f = g; } }
  H.last = f; const yaw = f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : dir0, big = f && f.a.r > 1.15; let L = f ? Math.hypot(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) + f.a.r + 1.05 : 3.9; let ux = Math.sin(yaw), uy = -Math.cos(yaw); if (big) { const s = n % 2 ? 1 : -1, tx = f.a.pos.x - uy * s * (f.a.r + .75) + ux * .8, ty = f.a.pos.y + ux * s * (f.a.r + .75) + uy * .8; ux = tx - a.pos.x; uy = ty - a.pos.y; L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; } L = Math.min(L, 5.4); const go = yawTo(ux, uy), p0 = a.pos.clone(), seen = new Set(); let done = 0, laid = 0;
  A.ghost?.(.26, [.80, .84, .78]); feathers(G, p0.x, p0.y, p0.z, 7, ux, uy); cry(G, .8, 'heronstep', 'gale', 'swing'); a.yaw = a.yawT = go; a.yawV = 0;
  play(G, M.heron, 'heron', { slow: end ? 1.1 : 1, drive: (dt, t) => {
    const m = a.act, u = clamp((t - .13) / .49), e = u < 1 ? u * u * (3 - 2 * u) * .4 + u * .6 : 1, st = Math.max(0, e - done) * L; done = e; a.yaw = go; a.inv = Math.max(a.inv, t < .9 ? .26 : 0);
    if (t > .10 && !m.up) { m.up = 1; cry(G, .9, 'bladeswing', 'swing'); X?.wind(p0.x + ux * 1.4, p0.y + uy * 1.4, 2.2, .9, .45); dust(G, p0.x, p0.y, p0.z, 7, 2.6, { dir: Math.atan2(-uy, -ux), spread: 1, s: .06, s1: .20, a: .5, life: .4 }); }
    if (st > 0) { push(G, ux, uy, st, dt); brush(G, a.pos.x, a.pos.y, .95, m.things ||= new Set(), ux, uy); lead(G, a.pos.x + ux * 1.4, a.pos.y + uy * 1.4, dt, .6, .4); while (laid < e * L) { laid += .85; const w = laid % 1.7 < .85 ? .5 : -.5; A.ink.cards.put({ kind: LEAF, x: a.pos.x - uy * w, y: a.pos.y + ux * w, z: a.pos.z + rr(.4, 1.3), s: rr(.12, .20), w: .8, k2: rr(-.7, .7), rot: rr(0, TAU), spin: rr(-8, 8), vx: -uy * w * 4 + ux, vy: ux * w * 4 + uy, vz: rr(1, 2.6), g: 4, life: rr(.5, .9) }); } }
    if (u > .06 && u < 1 || u >= 1 && !m.fin) for (const g of near(G, a.pos.x, a.pos.y, 1.05)) { if (seen.has(g)) continue; seen.add(g); const d = { x: ux * .7 - uy * .5, y: uy * .7 + ux * .5 }; cut(G, g, .62, d, { rot: Math.atan2(uy * .81, ux) + .25, crit: .05, kb: .6 }); later(G, .07, () => alive(G, g) && cut(G, g, .46, d, { rot: Math.atan2(uy * .81, ux) - .4, last: 1, stop: .045, kb: 2.2, shake: .2 })); if (has(G, 'dancer_wet')) { G.save.lt = Math.min(G.maxLt, G.save.lt + 4); a.rollAt = G.time; } }
    if (u >= 1) { if (!m.fin) { m.fin = 1; H.till = G.time + 1.7; a.want.set(ux * 4, uy * 4, 0); cry(G, .4, 'land'); dust(G, a.pos.x, a.pos.y, a.pos.z, 5, 2, { dir: Math.atan2(uy, ux), spread: 1.4, s: .06, s1: .18, a: .45, life: .35 }); if (has(G, 'dancer_wet')) a.rollAt = G.time; if (end && has(G, 'dancer_fourth')) whirl(G); }
      a.want.multiplyScalar(Math.exp(-11 * dt)); if (m.t > .24 && !end && D.heron === H && wanted(G, HERON) && pay(G, HERON)) { KEY.want = null; H.n++; if (H.n >= turns(G)) G.cds[HERON] = G.SKILL[HERON].cd; quit(G); step(G); } }
    return st > 0 && u < 1;
  } });
}
// the last of four turns throws a ring of reeds round her
function whirl(G) { const a = G.a, X = G.magic, p = a.pos; cry(G, .9, 'sp_bladerush', 'gale'); reeds(G, p.x, p.y, p.z, 16, 1.9, 1.7); X?.arc({ x: p.x, y: p.y, z: p.z + .8, yaw: a.yaw, r: 2.6, w: .8, a0: 0, a1: -6.28, t: .4, kind: 'light' }); X?.wind(p.x, p.y, 3.6, 1.1, .6); G.shake(.14); for (const f of near(G, p.x, p.y, 2.7)) cut(G, f, .7, from(f, p.x, p.y), { kb: 4, poise: 1.3, last: 1, rot: rr(-.3, .3), stop: .05 }); }

// ---------- 2. Eel Lines ----------
class Knives { // the real knives while they are out of her hands
  constructor(G) { this.G = G; this.k = [0, 1, 2, 3].map(() => { const m = new T.Mesh(G.arms?.bl?.R?.geometry || new T.BoxGeometry(.01, .04, .4), drawn({ fig: 1 })); m.layers.enable(1); G.S.add(m); return warm(m); }); }
  hide() { for (const m of this.k) m.visible = false; }
}
const _x = V(), _y = V(), _z = V(), _m = new T.Matrix4();
function eels(G) {
  const A = ready(G); if (!A) return false; const a = G.a, by = G.time - G.mouse.t < 1.2, dir = facing(G), f = G.target(dir, 7.2, by ? .5 : 1.1) || (by ? null : G.target(null, 4.8, 9)), yaw = f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : dir, want = f ? clamp(Math.hypot(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) + 1.5, 4.4, 7.4) : 6.2; a.yawT = yaw; endEels(G);
  play(G, M.eels, 'eels', { drive: (dt, t, ix, iy) => {
    const m = a.act; a.want.x = damp(a.want.x, m.t > .34 && m.t < .60 || m.t > .80 ? ix * 1.7 : 0, 10, dt); a.want.y = damp(a.want.y, m.t > .34 && m.t < .60 || m.t > .80 ? iy * 1.7 : 0, 10, dt); G.turn(a, yaw, 20, dt);
    if (m.t > .10 && !m.w0) { m.w0 = 1; cry(G, .7, 'bladeswing', 'swing'); G.magic?.wind(a.pos.x, a.pos.y, 1.8, -.4, .3); }
    if (t >= .165 && !m.gone) { m.gone = 1; const four = has(G, 'dancer_net'), F = D.eels = { t: 0, yaw, x: a.pos.x, y: a.pos.y, z: a.pos.z, D: room(G, a.pos.x, a.pos.y, a.pos.z, yaw, want, 1.5, 2.2), L: [], T: 0, tight: 0 }; for (const [s, w, i] of four ? [[1, 1.25, 0], [-1, 1.25, 1], [1, 2.9, 2], [-1, 2.9, 3]] : [[1, 1.45, 0], [-1, 1.45, 1]]) F.L.push({ s, w, i, hand: s > 0 ? 'L' : 'R', out: new Set(), back: new Set(), light: i > 1, line: cord(G, i > 1 ? .030 : .042, i > 1 ? [.44, .74, .62] : [.96, .62, .24]), r: G.magic?.ribbon({ kind: 'light', w: .15, t: .12, c: i > 1 ? [.50, .82, .68] : [1, .70, .30] }), p: V() }); cry(G, .9, 'eellines', 'arrowfly', 'swing'); G.shake(.08); dust(G, a.pos.x, a.pos.y, a.pos.z, 5, 2, { s: .06, s1: .18, a: .45, life: .35 }); }
    if (t > .52 && !m.yank) { m.yank = 1; cry(G, .8, 'cordpull', 'sp_chain', 'big'); G.shake(.16); G.magic?.kick(-Math.sin(yaw), Math.cos(yaw), .4); dust(G, a.pos.x, a.pos.y, a.pos.z, 6, 2.2, { dir: Math.atan2(-Math.cos(yaw), Math.sin(yaw)), spread: 1, s: .06, s1: .2, a: .5, life: .4 }); }
    lead(G, a.pos.x + Math.sin(yaw) * 2.2, a.pos.y - Math.cos(yaw) * 2.2, dt, m.t < .8 ? .5 : 0, .3); return false;
  } }); return true;
}
function endEels(G) { const F = D.eels; if (!F) return; for (const k of F.L) { k.line.end(); k.r?.end(); } D.eels = null; D.knives?.hide(); }
function eelStep(G, dt) {
  const F = D.eels, A = G.arms, a = G.a; if (!F) return; const m = a.act; if (away(G) || m?.name !== 'eels' || !D.knives) { endEels(G); return; } F.t += dt; const OUT = .27, HANG = .43, BACK = .30, ux = Math.sin(F.yaw), uy = -Math.cos(F.yaw), I = A.ink, tt = F.t; if (tt > OUT + HANG - .16 + BACK) { cry(G, .8, 'bladecross', 'glasstap'); for (const S of ['R', 'L']) { const b = A.bl[S]; I.glint(A.at(b.position.clone().addScaledVector(V(0, 0, 1).applyQuaternion(b.quaternion), .3)), 1.2); } endEels(G); return; }
  const back0 = OUT + HANG - .16, u = tt < OUT ? 1 - (1 - tt / OUT) ** 1.8 : tt < back0 ? 1 : 1 - clamp((tt - back0) / BACK) ** 1.5, ret = tt >= back0, hang = tt >= OUT && !ret; if (hang && !F.tight && tt > OUT + .10) { F.tight = 1; cry(G, .6, 'bowdraw', 'glasstap'); }
  A.bl.R.visible = A.bl.L.visible = false; // while they are out there is nothing in her hands but the cords
  for (const k of F.L) {
    const S = k.hand, h = A.at(A.bl[S].position.clone()), swing = Math.sin(Math.PI * Math.min(1, u * 1.02)) * k.w * (ret ? -.8 : 1), lat = k.s * (swing + .16 * (1 - Math.abs(2 * u - 1))), gx = F.x + ux * F.D * u - uy * -lat, gy = F.y + uy * F.D * u + ux * -lat, gz = F.z + 1.12, near_ = ss(0, .25, u), px = lerp(h.x, gx, near_), py = lerp(h.y, gy + .68, near_), pz = lerp(h.z, gz + .10 + .10 * Math.sin(tt * 30 + k.i), near_), old = k.p.clone(); k.p.set(px, py, pz); const g = k.on ||= { n: 0 };
    const mesh = D.knives.k[k.i], from_ = A.bl[S]; if (mesh.geometry !== from_.geometry) mesh.geometry = from_.geometry; mesh.visible = true; if (hang) { const w = tt * 9 + k.i; _z.set(ux + Math.sin(w) * .10, uy, .10 * Math.cos(w)); } else if (ret) _z.set(old.x - px, old.y - py, (old.z - pz) + .02); else { const q = F.yaw + k.s * tt * 34; _z.set(Math.sin(q), -Math.cos(q), .12); } if (_z.lengthSq() < 1e-8) _z.set(ux, uy, 0); _z.normalize(); _x.crossVectors(V(0, 0, 1), _z).normalize(); _y.crossVectors(_z, _x); mesh.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); mesh.position.copy(k.p).addScaledVector(_z, -.12); mesh.scale.setScalar(a.scale * 1.12); mesh.material.uniforms.uFlash.value.set(...(k.light ? [.62, .92, .76] : [1, .84, .5]), k.light ? .62 : .10);
    if (!hang) k.r?.add(px, py, pz); // the cord swims like an eel and goes straight when she sets her weight against it
    const wave = (ret ? .05 : hang ? .30 * (1 - ss(OUT, OUT + .12, tt)) : .30) * (.4 + .6 * u), P = [], n = 13; for (let i = 0; i <= n; i++) { const e = i / n, w = Math.sin(e * 9 - tt * 26 + k.i) * wave * Math.sin(e * Math.PI), q = Math.sin(e * Math.PI) * lat * .35; P.push({ x: lerp(h.x, px, e) + uy * (w + q), y: lerp(h.y, py, e) - ux * (w + q), z: lerp(h.z, pz, e) - Math.sin(e * Math.PI) * (hang ? .02 : .10), w: 1 }); } k.line.set(P);
    G.lights.push({ x: px, y: py - .5, z: pz, r: 2.6, c: k.light ? [.7, 1, .8] : [1, .76, .40], i: .45 }); if (Math.random() < dt * 34) G.fx.one(px, py, pz, { shape: EMBER, c: k.light ? JADE : REEDC, s: rr(.03, .06), s1: 0, life: rr(.2, .45), vz: rr(-.2, .8), vx: rr(-.5, .5), vy: rr(-.5, .5) });
    if (hang) continue; touch(G, gx, gy, gz, .5, ret ? -ux : ux, ret ? -uy : uy); brush(G, gx, gy, .4, F.things ||= new Set(), ret ? -ux : ux, ret ? -uy : uy); const set = ret ? k.back : k.out; for (const f of near(G, gx, gy, .62)) { if (set.has(f)) continue; set.add(f); const d = ret ? { x: -ux, y: -uy } : { x: ux, y: uy }; cut(G, f, (ret ? .58 : .46) * (k.light ? .6 : 1), d, { kb: ret ? 1.2 : .6, poise: ret ? .9 : .5, rot: k.s * .5 + (ret ? .5 : 0), last: ret && !k.light ? 1 : 0, stop: ret ? .04 : .02 }); if (!alive(G, f)) continue; if (has(G, 'dancer_barb')) bleed(G, f, 5); if (ret && has(G, 'dancer_haul') && small(f)) { const l = Math.hypot(a.pos.x - f.a.pos.x, a.pos.y - f.a.pos.y) - f.a.r - a.r - .5; f.stun?.(.7); if (l > 0) f.a.kb.set(-ux * l * 7, -uy * l * 7, 0); dust(G, f.a.pos.x, f.a.pos.y, f.a.pos.z, 4, 1.6); } }
  }
}
// ---------- wounds that stay open ----------
function bleed(G, f, t) { const b = D.bleeds.get(f) || { next: .5 }; b.t = Math.max(b.t || 0, t); D.bleeds.set(f, b); G.magic?.status(f, 'bleeding', t); }
function bleedStep(G, dt) { for (const [f, b] of D.bleeds) { b.t -= dt; if (b.t <= 0 || !alive(G, f)) { D.bleeds.delete(f); continue; } b.next -= dt; if (b.next > 0) continue; b.next = .6; mild(G, f, .16, { x: 0, y: .01 }, { own: 'bleed' }); } }

// ---------- 3. Undertow ----------
function under(G) {
  const A = ready(G); if (!A) return false; const a = G.a, X = G.magic, dir0 = facing(G), f = G.target(dir0, 5.4, 1.0), yaw = f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : dir0; let ux = Math.sin(yaw), uy = -Math.cos(yaw), L = f ? clamp(Math.hypot(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) + f.a.r + 1.3, 3.2, 6.2) : 4.6; if (f && f.a.r > 1.15) { const tx = f.a.pos.x - uy * (f.a.r + .7) + ux * .9, ty = f.a.pos.y + ux * (f.a.r + .7) + uy * .9; ux = tx - a.pos.x; uy = ty - a.pos.y; L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; L = Math.min(L, 6.4); }
  const go = yawTo(ux, uy), seen = new Set(), p0 = a.pos.clone(), shade = has(G, 'dancer_shade'), way = []; let done = 0, spray = 0, marks = 0; a.yaw = a.yawT = go; a.yawV = 0; cry(G, .7, 'undertow', 'gale', 'swing');
  play(G, M.under, 'under', { drive: (dt, t) => {
    const m = a.act, u = clamp((t - .08) / .54), e = 1 - (1 - u) ** 1.9, st = Math.max(0, e - done) * L; done = e; a.yaw = go; if (u < 1) a.inv = Math.max(a.inv, .12);
    if (t > .08 && !m.up) { m.up = 1; cry(G, .8, 'bladeswing', 'swing'); X?.wind(p0.x + ux, p0.y + uy, 2.2, .9, .5); dust(G, p0.x, p0.y, p0.z, 9, 3, { dir: Math.atan2(-uy, -ux), spread: 1, s: .07, s1: .24, a: .55, life: .45 }); }
    if (st > 0 && u < 1) { push(G, ux, uy, st, dt); brush(G, a.pos.x, a.pos.y, .8, m.things ||= new Set(), ux, uy); lead(G, a.pos.x + ux * 1.6, a.pos.y + uy * 1.6, dt, .6, .4); spray += st; if (spray > .34) { spray = 0; for (const s of [1, -1]) dust(G, a.pos.x + ux * .6 - uy * s * .25, a.pos.y + uy * .6 + ux * s * .25, a.pos.z, 1, 2.6, { dir: Math.atan2(uy + ux * s * 1.1, ux - uy * s * 1.1), spread: .3, up: 1.1, s: .07, s1: .24, a: .5, life: .45 }); if (shade && way.length < 4) { const g = A.ghost?.(.40, [.40, .62, .60], { x: a.pos.x, y: a.pos.y, z: a.pos.z, yaw: go }); if (g) { g.t = -.42; g.m.visible = false; way.push({ g, x: a.pos.x, y: a.pos.y }); } } }
      if (Math.floor(e * 5) > marks) { marks++; X?.mark('ripple', a.pos.x, a.pos.y, .7, { t: .8 }); } }
    if (u > .08 && !m.fin) for (const g of near(G, a.pos.x + ux * .35, a.pos.y + uy * .35, 1.05)) { if (seen.has(g)) continue; seen.add(g); trip(G, g, ux, uy, m); }
    if (u >= 1 && !m.fin) { m.fin = 1; a.want.set(ux * 3, uy * 3, 0); cry(G, .4, 'land'); if (has(G, 'dancer_dusk') && seen.size) dusk(G); if (way.length) again(G, way, ux, uy); }
    if (u >= 1) a.want.multiplyScalar(Math.exp(-9 * dt)); return st > 0 && u < 1;
  } }); return true;
}
// everything that is drawn for a blow opens low and a step farther on, where her feet are going, so that it does not lie over her
function ahead(g, x, y, f) { const own = Object.hasOwn(g, 'center'), was = g.center; g.center = function () { const q = was.call(this); q.x += x; q.y += y; q.z = lerp(this.a.pos.z, q.z, .5); return q; }; try { f(); } finally { if (own) g.center = was; else delete g.center; } }
// the blade at ankle height: small ones lose their feet, and whoever was in the middle of a blow falls hardest
function trip(G, g, ux, uy, m) {
  const A = G.arms, X = G.magic, c = g.center(), was = g.st === 'attack', d = { x: ux * .5 - uy * .4, y: uy * .5 + ux * .4 }; ahead(g, ux * .8, uy * .8, () => cut(G, g, was ? 1.7 : .95, d, { rot: .05, kb: was ? 3 : 1.4, poise: was ? 3 : 1.6, stop: was ? .09 : .05, crit: was ? .2 : 0, shake: .24 })); dust(G, g.a.pos.x, g.a.pos.y, g.a.pos.z, 7, 2.4, { s: .07, s1: .22, a: .5, life: .4 });
  if (was) { G.slow = Math.max(G.slow, .22); X?.lines(.5, .25, c.x, c.y, c.z); X?.punch(.14, .3, c.x, c.y); cry(G, .8, 'crit'); if (has(G, 'dancer_under')) { const s = G.save; s.lt = Math.min(G.maxLt, s.lt + G.SKILL.dancer_under.cost); G.cds[HERON] = 0; D.heron = null; G.fx.one(...G.a.shown('lt').toArray(), { shape: STAR, c: [1, .92, .66], s: .34, s1: .06, life: .2 }); } }
  if (alive(G, g) && small(g)) { g.stun?.(was ? 1.8 : 1.1); G.first?.lifts.push({ f: g, t: 0, dur: .36, h: .55 }); } else if (alive(G, g) && was && !g.D.boss) g.stun?.(1.2);
}
// the second dancer goes the same way a moment later
function again(G, way, ux, uy) { const seen = new Set(); way.forEach((w, i) => later(G, .24 + i * .085, () => { if (away(G)) return; w.g.m.visible = true; w.g.t = 0; w.g.life = .17; if (!i) cry(G, .5, 'bladeswing', 'swing'); for (const f of near(G, w.x, w.y, 1.2)) if (!seen.has(f)) { seen.add(f); cut(G, f, .55, { x: -uy, y: ux }, { rot: -.4, kb: .8, own: 'shade' }); } })); later(G, 1.1, () => { for (const w of way) w.g.m.visible = true; }); }
function dusk(G) { D.dusk = 1.3; cry(G, .5, 'sp_vanish'); const p = G.a.pos; for (let i = 0; i < 8; i++) G.fx.one(p.x + rr(-.4, .4), p.y + rr(-.3, .3), p.z + rr(.2, 1.6), { shape: PUFF, c: [.30, .32, .38], a: .5, add: 0, s: .12, s1: .34, life: rr(.4, .8), vz: rr(.2, .8), vx: rr(-.6, .6) }); }

// ---------- 4. the Long Dance ----------
const FULL = 10, LAST = 7;
function dance(G) {
  const A = ready(G); if (!A) return false; const a = G.a, X = G.magic, p = a.pos; endDance(G); a.yawT = facing(G); cry(G, .7, 'longdance', 'sp_charge'); X?.dim(.30, .7);
  play(G, M.dance, 'dance', { drive: (dt, t) => { const m = a.act; a.want.multiplyScalar(Math.exp(-12 * dt)); if (t > .28 && !m.up) { m.up = 1; cry(G, .8, 'gale', 'swing'); X?.wind(p.x, p.y, 3.4, 1, .7); X?.wave(p.x, p.y, p.z, { kind: 'light', yaw: Math.PI, r0: .4, r1: 2.2, h: .34, t: .5, c: [.96, .66, .28] }); feathers(G, p.x, p.y, p.z, 6, 0, 0); start(G); brush(G, p.x, p.y, 1.9, new Set()); for (const f of near(G, p.x, p.y, 2.1)) cut(G, f, .6, from(f, p.x, p.y), { kb: 2.4, last: 1 }); } if (t > .96 && !m.dn) { m.dn = 1; dust(G, p.x, p.y, p.z, 5, 1.6); } return false; } }); return true;
}
function start(G) { D.dance = { t: LAST, n: 0, rot: 0, beat: 0, wave: 0, L: Array.from({ length: FULL }, (_, i) => G.arms.ink.cards.put({ kind: REED, x: G.a.pos.x, y: G.a.pos.y, z: G.a.pos.z, s: .01, lx: 0, ly: 0, k2: 0, thin: .20, hide: 1, life: 1e6, u: .30, seed: i * .137 % 1, a: .0 })) }; }
function endDance(G) { const Q = D.dance; if (!Q) return; for (const c of Q.L) { c.u = undefined; c.life = .5; c.t = .22; } D.dance = null; }
function danceStep(G, dt) {
  const Q = D.dance; if (!Q) return; const a = G.a, p = a.pos, m = a.act; Q.t -= dt; if (away(G) || G.arm !== 'blades') { endDance(G); return; } if (Q.t <= 0) { const full = Q.n >= FULL; endDance(G); if (full && has(G, 'dancer_storm')) storm(G); else { reeds(G, p.x, p.y, p.z, 8, .8, 1.0); cry(G, .4, 'gale'); } return; }
  Q.rot += dt * (1.2 + Q.n * .34); Q.beat = Math.max(0, Q.beat - dt * 5); const R = .98 + .10 * Q.beat, end = Q.t < 1.6 ? .5 + .5 * Math.sin(Q.t * 22) : 1; Q.L.forEach((c, i) => { const lit = i < Q.n, q = Q.rot + i / FULL * TAU, x = Math.cos(q), y = Math.sin(q), tall = lit ? 1.16 + (i === Q.n - 1 ? .5 * Q.beat : 0) : .50; c.s = damp(c.s, tall, 12, dt); c.a = damp(c.a, (lit ? 1 : .42) * end, 12, dt); c.x = p.x + x * R; c.y = p.y + y * R; c.z = p.z + a.air - .03; c.lx = -y * .22 + x * .10; c.ly = x * .22 + y * .10; c.k2 = clamp(c.lx * 1.4, -.8, .8); c.t = 0; }); if (Q.n) G.lights.push({ x: p.x, y: p.y, z: p.z + .5, r: 3.2 + Q.n * .16, c: [1, .80, .46], i: .10 * Q.n });
  if (m && (m.arm === 'cut' || m.arm === 'leap' || m.name === 'heron') && !m.quick && Q.n) { const k = 1 + .05 * Q.n; m.quick = 1; m.dur /= k; if (m.lunge) m.lunge *= k; if (m.free && m.arm !== 'own') m.free /= k; }
}
function beat(G, f) { const Q = D.dance; if (!Q) return; if (Q.n < FULL) { Q.n++; const c = Q.L[Q.n - 1]; if (c) G.arms.ink.glint({ x: c.x, y: c.y, z: c.z + .8 }, .7); if (Q.n === FULL) { cry(G, .7, 'sp_charge'); G.magic?.wave(G.a.pos.x, G.a.pos.y, G.a.pos.z, { kind: 'light', yaw: Math.PI, r0: .8, r1: 2.4, h: .5, t: .45 }); } } else if (G.time - Q.wave > .16) { Q.wave = G.time; const a = G.a, y = yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y), p = a.pos; G.magic?.wave(p.x, p.y, p.z, { kind: 'light', yaw: y, arc: .55, r0: .9, r1: 3.6, h: .62, t: .36, quiet: 1 }); for (const g of near(G, p.x, p.y, 3.5)) { if (g === f || Math.abs(wrap(yawTo(g.a.pos.x - p.x, g.a.pos.y - p.y) - y)) > .6) continue; cut(G, g, .32, from(g, p.x, p.y), { kb: 1.4, own: 'wave', shake: .05, stop: 0 }); } } Q.beat = 1; }
// all ten reeds leave their ring and go out in a storm
function storm(G) { const a = G.a, p = a.pos, X = G.magic; D.storm = { t: 0, life: .95, x: p.x, y: p.y, z: p.z, rot: rr(0, 6), hit: new Map(), next: 0 }; cry(G, 1, 'reedstorm', 'sp_bladerush', 'gale'); cry(G, .6, 'sp_release'); X?.dim(.35, .9); X?.wind(p.x, p.y, 6.4, 1.3, 1); X?.punch(-.16, .5, p.x, p.y); if (!a.act && !a.hop) play(G, M.heron, 'reedout', { slow: 1.15, free: .30, drive: dt => { a.want.multiplyScalar(Math.exp(-12 * dt)); return false; } }); }
function stormStep(G, dt) {
  const Q = D.storm; if (!Q) return; Q.t += dt; if (Q.t >= Q.life || away(G)) { D.storm = null; return; } const u = Q.t / Q.life, R = .9 + 5.3 * (1 - (1 - u) ** 1.7), I = G.arms.ink; brush(G, Q.x, Q.y, R, Q.things ||= new Set()); Q.rot += dt * (11 - 5 * u); Q.next -= dt; const put = Q.next <= 0; if (put) Q.next = .034; for (let i = 0; i < FULL; i++) { const q = Q.rot + i / FULL * TAU, cx = Math.cos(q), cy = Math.sin(q), x = Q.x + cx * R, y = Q.y + cy * R; if (put) I.reed(x, y, floor(G, x, y, Q.z) - .05, rr(1.5, 2.2) * (1 - .35 * u), -cy * .7 + cx * .3, cx * .7 + cy * .3, { life: .24 }); if (i % 3 === 0) G.lights.push({ x, y, z: Q.z + .6, r: 3, c: [1, .78, .42], i: .8 * (1 - u) }); } if (Math.random() < dt * 50) { const q = rr(0, TAU); dust(G, Q.x + Math.cos(q) * R, Q.y + Math.sin(q) * R, Q.z, 1, 2.4, { dir: q + 1.2, spread: .5 }); }
  for (const f of near(G, Q.x, Q.y, R + .5, Q.z, 1.8)) { const h = Q.hit.get(f) || { n: 0, t: -9 }; if (h.n > 2 || G.time - h.t < .16 || Math.hypot(f.a.pos.x - Q.x, f.a.pos.y - Q.y) < R - 1.6 - f.a.r) continue; h.n++; h.t = G.time; Q.hit.set(f, h); cut(G, f, .55, from(f, Q.x, Q.y), { rot: rr(-1, 1), kb: 2.2, poise: 1, last: h.n === 1, own: 'storm', stop: .02 }); }
}

// ---------- what her path hears and does ----------
const OWN = new Set(['bleed', 'shade', 'wave', 'storm', 'twice', 'path']);
// ---------- her gift: Bend Like Reed ----------
// While she moves, one blow every seven seconds goes past her. The bend lies on top of whatever her body is doing, so her step or her cut goes on under it.
const REST = 7, GIFT = { name: 'Bend Like Reed', text: 'While you move, one blow every few seconds passes you by.' }, B = { t: 9, x: 0, y: 0 };
const stalk = t => t < .055 ? ss(0, .055, t) : t < .19 ? 1 : Math.exp(-6.5 * (t - .19)) * Math.cos(7.5 * (t - .19)); // a stalk that the wind lets go of
function supple(a) { if (a.supple) return; a.supple = 1; const gait = a.gait; a.gait = function (...q) { const r = gait.apply(this, q); if (B.t < .95) { const k = stalk(B.t), d = r.add = { ...r.add }, put = (n, x, y, z) => { const v = d[n] || [0, 0, 0]; d[n] = [(v[0] || 0) + x * k, (v[1] || 0) + y * k, (v[2] || 0) + z * Math.abs(k)]; }; put('hr', -B.y * .20, B.x * .20, 0); put('sp', -B.y * .32, B.x * .32, 0); put('ch', -B.y * .36, B.x * .36, 0); put('hd', B.y * .42, -B.x * .42, 0); put('hip', -B.x * .13, -B.y * .13, -.07); } return r; }; }
const ward = G => ({ stop(d, dir, kb, o = {}) { // only a blow counts: no fumes, no falling ice, nothing as big as a cart
  const a = G.a; if (G.save.calling !== 'dancer' || G.time < D.reed || o.ground || o.heavy || !o.from && !(kb > 0) || G.ui.talking || G.cine || G.film || G.holdGuard || a.hop && !a.hop.arts || a.act?.name === 'hurt' || Math.hypot(a.vel.x, a.vel.y) < 1) return; past(G, dir); return false; } });
function past(G, dir) {
  const a = G.a, c = a.shown('chest'), l = Math.hypot(dir.x, dir.y) || 1, ux = dir.x / l, uy = dir.y / l, yaw = a.yaw + (a.pose?.spin || 0) * a.blend; D.reed = G.time + REST; D.told = 0; a.inv = Math.max(a.inv, .5); G.fightT = 5; G.stop = Math.max(G.stop, .04);
  // aside from the line of the blow, on the side she is going to; a blow from the side makes her bend back and not forward
  let px = -uy, py = ux; if (a.vel.x * px + a.vel.y * py < 0) { px = uy; py = -ux; } const cs = Math.cos(yaw), sn = Math.sin(yaw); B.x = px * cs + py * sn; B.y = -px * sn + py * cs; if (B.y < -.35) { B.x = -B.x; B.y = -B.y; } B.t = 0;
  for (let i = 0; i < 8; i++) { const w = rr(-.16, .16), b = rr(-1.0, .25), v = rr(3, 7); G.arms?.ink?.cards.put({ kind: LEAF, x: c.x + ux * b - uy * w, y: c.y + uy * b + ux * w, z: c.z + rr(-.22, .20), s: rr(.12, .21), w: .8, k2: rr(-.7, .7), rot: rr(0, TAU), spin: rr(-9, 9), vx: ux * v - uy * w * 3, vy: uy * v + ux * w * 3, vz: rr(.2, 1.5), g: 4, floor: a.pos.z + .03, life: rr(.5, .95) }); }
  G.fx.burst({ x: c.x - ux * .7, y: c.y - uy * .7, z: c.z }, 5, { shape: STREAK, c: PALE, v: 8, up: 0, g: 0, dir: Math.atan2(uy, ux), spread: .10, s: .04, life: .20, drag: 2 }); G.snd.play('heal', .8); cry(G, .45, 'gale', 'swing');
}
function reedStep(G, dt, mine) { // one leaf goes once round her belt when the gift is ready again
  const a = G.a, L = D.leaf; supple(a); if (B.t < 2) B.t += dt; if (mine && !D.told && G.time >= D.reed) { D.told = 1; const p = a.shown('hips', V()); D.leaf = G.arms.ink.cards.put({ kind: LEAF, x: p.x, y: p.y, z: p.z, s: .20, w: .9, k2: .5, life: 1.15 }); } if (!L) return;
  if (L.off || L.t >= L.life) { D.leaf = null; return; } const q = a.yaw - Math.PI / 2 + L.t / L.life * TAU, p = a.shown('hips', V()); L.x = p.x + Math.cos(q) * .40; L.y = p.y + Math.sin(q) * .34; L.z = p.z + .04; L.rot = q; L.a = Math.sin(q) > .3 ? .3 : 1;
}

const mod = {
  tick(G, dt) {
    common(G, dt); if (D.visit !== G.visit) { mod.clear(G); D.visit = G.visit; } if (away(G)) { if (D.live) { mod.clear(G); D.live = 0; } return; } D.live = 1; if (!G.arms?.ink) return; const mine = G.save.calling === 'dancer', a = G.a;
    { const H = D.heron, k = G.SKILL?.[HERON]; if (H && k && a.act?.name !== 'heron' && (G.time > H.till || H.n >= turns(G))) { if (H.n < turns(G) && G.cds[HERON] < .1) G.cds[HERON] = k.cd * H.n / turns(G); D.heron = null; } }
    if (mine) { if ((G.dodgeAt || -9) !== D.dodge) { D.dodge = G.dodgeAt || -9; if (G.time - D.dodge < .2 && has(G, 'dancer_thin')) D.bite = G.time + 2; } if (D.bite > G.time) { const b = G.arms.bl.R; if (b.visible && Math.random() < dt * 16) G.arms.ink.glint(G.arms.at(b.position.clone().addScaledVector(V(0, 0, 1).applyQuaternion(b.quaternion), rr(.2, .5))), .6, { life: .16 }); } }
    if (D.dusk > 0) { D.dusk = Math.max(0, D.dusk - dt); const u = a.mat.uniforms.uFade, on = D.dusk > 0; a.inv = Math.max(a.inv, on ? .06 : 0); u.value = on ? .64 : 1; if (Math.random() < dt * 14) G.fx.one(a.pos.x + rr(-.3, .3), a.pos.y, a.pos.z + rr(.2, 1.5), { shape: PUFF, c: [.30, .32, .38], a: .4, add: 0, s: .08, s1: .24, life: .5, vz: .3 }); }
    reedStep(G, dt, mine); eelStep(G, dt); bleedStep(G, dt); danceStep(G, dt); stormStep(G, dt);
  },
  clear(G) { if (D.leaf) { D.leaf.off = 1; D.leaf = null; } B.t = 9; endEels(G); if (D.dance) { for (const c of D.dance.L) c.off = 1; D.dance = null; } D.storm = null; D.heron = null; D.bleeds.clear(); D.row = 0; D.bite = 0; if (D.dusk > 0) { D.dusk = 0; G.a.mat.uniforms.uFade.value = 1; } D.knives?.hide(); },
};

const st = (id, name, text, more) => ({ id: 'dancer_' + id, name, text, ...more });
export default {
  id: 'dancer', gift: GIFT, text: `Learned among the stilts of the marsh. ${GIFT.name}: ${GIFT.text[0].toLowerCase()}${GIFT.text.slice(1)}`,
  skills: [
    { id: HERON, name: 'Heron Step', arm: 'blades', cost: 6, cd: 5, lvl: 1, text: 'You spin through a foe and come out behind it. You can do it three times in a row before you have to rest.' },
    { id: 'dancer_eels', name: 'Eel Lines', arm: 'blades', cost: 12, cd: 4.5, lvl: 1, text: 'You throw both knives on long cords. They cut on the way out and again on the way back.' },
    { id: 'dancer_under', name: 'Undertow', arm: 'blades', cost: 10, cd: 4, lvl: 2, text: 'A low slide that cuts the legs. Nothing can hit you while you slide, and a foe in the middle of its own blow falls hardest.' },
    { id: 'dancer_dance', name: 'Long Dance', arm: 'blades', cost: 24, cd: 16, lvl: 3, text: 'For seven seconds every blow makes the next one faster. Ten reeds of light round your feet show how fast you are.' },
  ],
  cast: { [HERON]: heron, dancer_eels: eels, dancer_under: under, dancer_dance: dance },
  path: [
    { id: 'flow', name: 'Flow', text: 'Never stand still. For a Dancer who counts in fives.', steps: [
      st('wet', 'Wet Stones', 'The Heron Step gives back four light for every foe you pass, and the cut right after it does half as much again.', { cost: 1 }),
      st('light', 'Light Feet', 'You walk and run a twelfth faster, and you can roll again sooner.', { cost: 1, times: { speed: 1.08 } }),
      st('fourth', 'The Fourth Turn', 'You can take a fourth Heron Step, and at its end a ring of reeds cuts everybody around you.', { cost: 2 }),
      st('count', 'Nobody Counts', 'As long as no blow lands on you, every fifth cut strikes twice.', { cost: 2 }),
      st('storm', 'Reed Storm', 'If all ten reeds are lit when the Long Dance ends, they fly outward and cut everything within six steps.', { cost: 3 })] },
    { id: 'wounds', name: 'Wounds', text: 'Small cuts add up. For a Dancer who can wait a moment.', steps: [
      st('barb', 'Barbed Lines', 'The Eel Lines leave wounds that bleed for five seconds.', { cost: 1 }),
      st('edge', 'Fresh Edge', 'Three more attack, and one blow in twelve more is a critical one.', { cost: 1, stat: { atk: 3, crit: .08 } }),
      st('open', 'Old Wounds', 'Blows on a bleeding foe do a third more. When it falls, the foes next to it bleed as well.', { cost: 2 }),
      st('haul', 'Haul In', 'On the way back the knives drag small foes to your feet.', { cost: 2 }),
      st('net', 'Four Lines', 'Two knives of light fly beside your own two, far out to the sides, and all four cross behind the foe.', { cost: 3 })] },
    { id: 'shadow', name: 'Shadow', text: 'Be somewhere else. For a Dancer who does not like to be looked at.', steps: [
      st('under', 'Under the Blow', 'Undertow costs nothing when it cuts a foe in the middle of its own blow, and the Heron Step is ready again at once.', { cost: 1 }),
      st('thin', 'Thin Air', 'After a clean dodge your next blow is always a critical one.', { cost: 1 }),
      st('shade', 'The Second Dancer', 'A shade follows Undertow along the same way a moment later and cuts once more.', { cost: 2 }),
      st('dusk', 'Gone at Dusk', 'After you have slid through a foe nobody can see or hit you for a little more than a second, and the first blow out of hiding does twice the harm.', { cost: 2 }),
      st('pair', 'Dance for Two', 'During the Long Dance a shade dances on the other side of the foe and repeats every blow.', { cost: 3 })] },
  ],
  init(G) { tools(G); guard(G); F.wards.push(ward(G)); D.knives = new Knives(G); runs(G, mod); },
  tick(G) { runs(G, mod); },
  clear(G) { mod.clear(G); },
  stat(G, n) { return n === 'speed' ? 1.05 * (D.dance ? 1 + .012 * D.dance.n : 1) : n === 'crit' || n === 'atk' || n === 'hp' || n === 'lt' ? 0 : 1; },
  skill(G, id) { if (id.startsWith('dancer_')) brighten(G, id); },
  weigh(G, f, k, o) { let w = G.arm === 'blades' ? 1.4 : 1; if (D.bite > G.time && !OWN.has(o.own)) o.crit = 2; if (D.dusk > 0 && !OWN.has(o.own)) w *= 2; if (has(G, 'dancer_open') && (D.bleeds.has(f) || (f.mg?.T?.bleeding || 0) > 0) && o.own !== 'bleed') w *= 1.33; return w; },
  hit(G, f, d, crit, o) {
    if (OWN.has(o?.own) || G.arm !== 'blades' || !G.arms?.ink) return; if (D.bite > G.time) { D.bite = 0; G.magic?.punch(.12, .25); G.arms.ink.glint(f.center(), 2, { life: .2 }); } if (D.dusk > 0 && G.a.act?.name !== 'under') D.dusk = .0001;
    beat(G, f); if (has(G, 'dancer_count') && ++D.row % 5 === 0) { const c = f.center(); later(G, .08, () => { if (alive(G, f) && !away(G)) { cut(G, f, .55, from(f, G.a.pos.x, G.a.pos.y), { rot: rr(.8, 1.4), last: 1, own: 'twice', stop: .02 }); G.arms.ink.glint(c, 1.1); } }); }
    if (D.dance && has(G, 'dancer_pair')) { const a = G.a, x = f.a.pos.x * 2 - a.pos.x, y = f.a.pos.y * 2 - a.pos.y; if (!(D.pair > G.time)) { D.pair = G.time + .10; later(G, .16, () => { if (away(G) || !G.arms) return; G.arms.ghost?.(.30, [.44, .66, .62], { x, y, z: a.pos.z, yaw: a.yaw + Math.PI }); if (alive(G, f)) cut(G, f, .34, { x: a.pos.x - f.a.pos.x || .1, y: a.pos.y - f.a.pos.y }, { rot: rr(-.9, .9), own: 'shade', kb: .3, stop: 0, shake: .05 }); }); } }
  },
  hurt(G, d) { D.row = 0; return d * 1.35; }, // thin-skinned
  rolled(G) { G.a.rollCd = has(G, 'dancer_light') ? .30 : .38; },
  slain(G, f) { if (has(G, 'dancer_open') && D.bleeds.has(f)) { for (const g of near(G, f.a.pos.x, f.a.pos.y, 2.6, f.a.pos.z)) if (g !== f) bleed(G, g, 4); D.bleeds.delete(f); } },
};
export const state = D;

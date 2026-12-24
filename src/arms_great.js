import { K, V, TAU, clamp, lerp, damp, ss, rr, wrap, yawTo, spun } from './arms_kit.js';
import { SWEEP } from './arms_ink.js';
import { dust } from './skills_climb.js';
import { STREAK, EMBER, PUFF } from './fx.js';
// The great weapon: both hands on one long haft. Her hips turn first, the chest follows, the head of the weapon comes last and pulls her along after it.
// Two swings and a blow from above. The last one is loaded while the button is held; then it splits the ground.
const moves = {
  // from behind the right hip flat round to the left: weight on the back leg, a step, then everything at once
  gr1: { dur: .96, hit: [.46, .62], mid: .47, next: .74, free: .82, arm: 'great', w: 'S', keys: [
    K(0, { S: [-46, .30, .95, -152, -20], H: [.04, -.30], hip: [0, -.02, -.10], fL: [.03, -.12, 0], fR: [-.04, .14, 0] }),
    K(.26, { S: [-92, .33, 1.10, -204, 10], H: [.26, -.28], hr: [.03, .03, -.42], sp: [.03, .03, -.26], ch: [.02, .08, -.42], hd: [-.06, 0, .78], hip: [-.07, .13, -.15], fL: [.03, -.10, .02], fR: [-.07, .26, 0], pt: [0, .55, 0] }, 'out'),
    K(.41, { S: [-84, .35, 1.08, -196, 6], H: [.22, -.28], hr: [.10, 0, .06], sp: [.07, .02, -.26], ch: [.10, .06, -.50], hd: [-.18, 0, .52], hip: [-.01, -.08, -.25], fL: [.05, -.52, 0], fR: [-.07, .28, 0], pt: [.35, 0, 0] }, 'in'),
    K(.52, { S: [-8, .47, 1.05, -34, -5], H: [.08, -.31], hr: [.12, 0, .44], sp: [.12, 0, .16], ch: [.18, .02, -.06], hd: [-.30, 0, -.16], hip: [.02, -.22, -.31], fL: [.05, -.52, 0], fR: [-.06, .30, .02], pt: [.9, 0, 0] }, 'in'),
    K(.62, { S: [62, .47, 1.12, 84, 4], H: [.04, -.31], hr: [.10, 0, .58], sp: [.10, -.02, .34], ch: [.10, -.06, .46], hd: [-.20, 0, -.62], hip: [.06, -.27, -.27], fL: [.05, -.52, 0], fR: [-.05, .22, .05], pt: [1, 0, 0] }, 'lin'),
    K(.76, { S: [104, .40, 1.24, 158, 20], H: [.04, -.30], hr: [.05, 0, .66], sp: [.03, -.05, .46], ch: [-.02, -.10, .74], hd: [-.10, 0, -.80], hip: [.10, -.24, -.18], fL: [.05, -.50, 0], fR: [-.02, -.02, .03], pt: [.6, 0, 0] }, 'out'),
    K(1, { S: [100, .38, 1.16, 150, 12], H: [.04, -.30], hr: [.05, 0, .46], sp: [.04, 0, .32], ch: [.04, -.04, .52], hd: [-.10, 0, -.60], hip: [.06, -.16, -.17], fL: [.05, -.40, 0], fR: [-.04, .02, 0], pt: [.2, 0, 0] })] },
  // the first swing does not stop: it takes her right round, and she leans away from the weight to hold it
  gr2: { dur: 1.06, hit: [.22, .70], mid: .42, next: .80, free: .86, arm: 'great', w: 'S', keys: [
    K(0, { S: [100, .38, 1.16, 150, 12], H: [.04, -.30], spin: 0 }),
    K(.16, { S: [106, .38, .98, 160, -8], H: [.06, -.30], hr: [.12, 0, .50], sp: [.10, 0, .34], ch: [.16, -.04, .60], hd: [-.22, 0, -.30], hip: [.05, -.10, -.30], fL: [.06, -.34, 0], fR: [-.04, .16, 0], pt: [.4, 0, 0], spin: .15 }, 'out'),
    K(.32, { S: [58, .48, .98, 74, -5], H: [.02, -.31], hr: [.02, .04, .22], sp: [-.04, .06, .14], ch: [-.10, .08, .20], hd: [.02, 0, .40], hip: [-.05, .06, -.24], fL: [.04, -.06, 0], fR: [-.10, -.08, .12], pt: [.4, .5, 0], spin: 1.9 }, 'in'),
    K(.62, { S: [30, .50, 1.05, 40, 0], H: [.02, -.31], hr: [-.02, .06, .10], sp: [-.07, .08, .06], ch: [-.14, .10, .08], hd: [.05, 0, .42], hip: [-.07, .10, -.20], fL: [.04, -.02, 0], fR: [-.14, -.14, .10], pt: [.3, .5, 0], spin: 5.5 }, 'lin'),
    K(.74, { S: [52, .47, 1.10, 72, 4], H: [.04, -.31], hr: [.08, 0, .30], sp: [.06, 0, .20], ch: [.08, -.02, .34], hd: [-.18, 0, -.36], hip: [.06, -.14, -.26], fL: [.10, -.36, 0], fR: [-.10, .26, 0], pt: [.7, 0, 0], spin: TAU }, 'out'),
    K(.86, { S: [92, .41, 1.16, 134, 14], H: [.05, -.30], hr: [.06, 0, .46], sp: [.04, -.03, .32], ch: [.02, -.07, .56], hd: [-.12, 0, -.62], hip: [.09, -.17, -.22], fL: [.10, -.38, 0], fR: [-.09, .22, 0], pt: [.6, 0, 0], spin: TAU }, 'out'),
    K(1, { S: [90, .39, 1.12, 130, 10], H: [.04, -.30], hr: [.06, 0, .34], sp: [.05, 0, .24], ch: [.05, 0, .40], hd: [-.12, 0, -.48], hip: [.05, -.12, -.19], fL: [.08, -.32, 0], fR: [-.07, .18, 0], pt: [.3, 0, 0], spin: TAU })] },
  // up over her head, on the back leg, as long as she can hold it
  grup: { dur: .52, next: 9, free: 9, arm: 'great', w: '', keys: [
    K(0, { S: [90, .39, 1.12, 130, 10], H: [.04, -.30], hip: [.02, -.08, -.18], fL: [.05, -.24, 0], fR: [-.06, .18, 0] }),
    K(.34, { S: [44, .40, 1.02, 74, 48], H: [.18, -.29], hr: [.10, 0, .10], sp: [.10, 0, .06], ch: [.16, 0, .14], hd: [-.24, 0, -.10], hip: [.02, -.08, -.28], fL: [.05, -.26, 0], fR: [-.06, .22, 0], pt: [.4, 0, 0] }, 'out'),
    K(.74, { S: [-14, .12, 1.60, 4, 122], H: [.24, -.28], hr: [-.06, 0, -.10], sp: [-.14, 0, -.10], ch: [-.22, 0, -.14], hd: [.06, 0, .10], hip: [-.02, .10, -.04], fL: [.05, -.22, .10], fR: [-.08, .26, 0], pt: [0, .5, 0] }, 'io'),
    K(1, { S: [-18, .11, 1.61, 4, 146], H: [.22, -.28], hr: [-.06, 0, -.14], sp: [-.16, 0, -.12], ch: [-.26, 0, -.16], hd: [.12, 0, .18], hip: [-.03, .13, -.08], fL: [.05, -.20, .05], fR: [-.08, .28, 0], pt: [0, .6, 0] }, 'out')] },
  // the front foot stamps, the hips drop, the arms come after them, the stone last
  grdown: { dur: .98, hit: [.20, .335], mid: .24, next: .80, free: .84, arm: 'great', w: 'S', keys: [
    K(0, { S: [-18, .11, 1.61, 4, 146], H: [.22, -.28], hr: [-.06, 0, -.14], sp: [-.16, 0, -.12], ch: [-.26, 0, -.16], hd: [.12, 0, .18], hip: [-.03, .13, -.08], fL: [.05, -.20, .05], fR: [-.08, .28, 0], pt: [0, .6, 0] }),
    K(.15, { S: [-14, .10, 1.66, 2, 150], H: [.16, -.29], hr: [.10, 0, .04], sp: [-.10, 0, -.06], ch: [-.30, 0, -.12], hd: [.16, 0, .08], hip: [0, -.10, -.12], fL: [.06, -.56, 0], fR: [-.08, .30, 0], pt: [.6, 0, 0] }, 'in'),
    K(.245, { S: [-3, .36, 1.56, 0, 74], H: [.08, -.30], hr: [.20, 0, .10], sp: [.16, 0, 0], ch: [.12, 0, 0], hd: [-.20, 0, 0], hip: [0, -.22, -.24], fL: [.06, -.56, 0], fR: [-.08, .32, .02], pt: [.9, 0, 0] }, 'in'),
    K(.315, { S: [0, .50, .60, 0, -31], H: [.02, -.31], hr: [.34, 0, .06], sp: [.40, 0, 0], ch: [.50, 0, 0], hd: [-.62, 0, 0], hip: [0, -.27, -.44], fL: [.06, -.56, 0], fR: [-.08, .38, .04], pt: [1.1, 0, 0] }, 'lin'),
    K(.40, { S: [0, .50, .70, 0, -26], H: [.02, -.31], hr: [.30, 0, .06], sp: [.36, 0, 0], ch: [.44, 0, 0], hd: [-.56, 0, 0], hip: [0, -.26, -.40], fL: [.06, -.56, 0], fR: [-.08, .38, .04], pt: [1.1, 0, 0] }, 'out'),
    K(.50, { S: [0, .50, .60, 0, -31], H: [.02, -.31], hr: [.32, 0, .05], sp: [.38, 0, 0], ch: [.46, 0, 0], hd: [-.58, 0, 0], hip: [0, -.26, -.42], fL: [.06, -.56, 0], fR: [-.08, .37, .03], pt: [1, 0, 0] }, 'io'),
    K(.70, { S: [-4, .48, .68, -2, -30], H: [.10, -.30], hr: [.24, 0, 0], sp: [.30, 0, 0], ch: [.36, 0, -.06], hd: [-.50, 0, .04], hip: [0, -.20, -.34], fL: [.06, -.54, 0], fR: [-.07, .30, 0], pt: [.7, 0, 0] }, 'io'),
    K(1, { S: [-30, .40, .92, -40, -24], H: [.06, -.30], hr: [.10, 0, -.08], sp: [.12, 0, -.06], ch: [.14, 0, -.14], hd: [-.24, 0, .16], hip: [0, -.10, -.18], fL: [.05, -.34, 0], fR: [-.06, .20, 0], pt: [.3, 0, 0] })] },
  // off her back: the right hand over the shoulder, the head swings up and over
  grdraw: { dur: .62, arm: 'swap', w: '', keys: [
    K(0, { S: [-205, .24, .92, -97, 66], H: [.42, .10], two: 0, R: [-150, .20, 1.44, 90, -48], L: [150, .20, 1.40, -90, -48], g: [-.36, -.19, 1.04], ax: [-.02, .02, 1] }),
    K(.30, { S: [-205, .24, .92, -97, 66], g: [-.24, .04, 1.40], ax: [-.36, .20, .91], ch: [-.10, 0, -.14], sp: [-.05, 0, -.08], hip: [0, .03, -.05] }, 'io'),
    K(.46, { S: [-190, .24, 1.10, -120, 76], H: [.34, .02], two: 0, g: [-.22, .10, 1.40], ax: [-.34, .05, .94], ch: [-.16, .04, -.16], sp: [-.08, .03, -.08], hd: [.06, 0, .10], hip: [-.02, .06, -.02], fL: [.02, -.06, 0], fR: [-.03, .12, 0] }, 'out'),
    K(.72, { S: [-52, .36, 1.18, -60, 58], H: [.12, -.24], two: 1, g: [-.2, -.2, 1.2], ax: [0, 0, 1], ch: [.14, 0, .02], sp: [.10, 0, 0], hr: [.08, 0, 0], hd: [-.18, 0, 0], hip: [0, -.06, -.20], fL: [.04, -.26, 0], fR: [-.05, .20, 0], pt: [.3, 0, 0] }, 'io'),
    K(1, { S: [-46, .30, .97, -150, -14], H: [.04, -.30], two: 1, ch: [.08, 0, -.12], sp: [.06, 0, -.06], hr: [.05, 0, -.06], hd: [-.12, 0, .16], hip: [0, -.02, -.12], fL: [.03, -.14, 0], fR: [-.04, .14, 0] }, 'io')] },
};
moves.grswap = { ...moves.grdraw, dur: .84, hit: [.44, .57], mid: .48, w: 'S', keys: [moves.grdraw.keys[0], { ...moves.grdraw.keys[1], t: .16 }, { ...moves.grdraw.keys[2], t: .26 }, K(.38, { S: [-14, .10, 1.62, 0, 132], H: [.20, -.28], two: 1, g: [-.2, -.2, 1.2], ax: [0, 0, 1], ch: [-.28, 0, -.06], sp: [-.16, 0, -.04], hd: [.14, 0, .06], hip: [0, .08, -.02], fL: [.05, -.26, .10], fR: [-.06, .24, 0], pt: [0, .3, 0] }, 'io'), { ...moves.grdown.keys[2], t: .48 }, { ...moves.grdown.keys[3], t: .55 }, { ...moves.grdown.keys[4], t: .64 }, { ...moves.grdown.keys[7], t: 1 }] };

const NAMES = ['gr1', 'gr2'];
// how a loaded blow runs through the ground: cracks that glow, stones that stand up, fire in the crack once her light is strong enough
function split(A, m, x, y, dir, p) {
  const G = A.G, X = G.magic, a = A.a, T = A.tier, dx = Math.sin(dir), dy = -Math.cos(dir), L = 2.6 + 5.2 * p + .25 * T, n = Math.round(L / .85), z0 = a.pos.z, seen = m.seen, visit = G.visit; let z = z0;
  const hitAt = (px, py, r, k) => { for (const f of [...G.foes]) { if (f.dead || f.hidden || f.ally || seen.has(f) || Math.abs(f.a.pos.z - z0) > 1.6 || Math.hypot(f.a.pos.x - px, f.a.pos.y - py) - f.a.r > r) continue; seen.add(f); const D = { x: dx + (f.a.pos.x - px) * .8, y: dy + (f.a.pos.y - py) * .8 }; A.thud(f, k, D, 6.5, 2, { last: 1, stop: .05, shake: .2, sound: 'hit_stone' }); A.fly2(f, D, .8); } };
  const way = []; for (let i = 0; i < n; i++) { const d = .85 * (i + .6), w = Math.sin(i * 2.3 + 1) * .16, px = x + dx * d - dy * w, py = y + dy * d + dx * w, zi = G.W.z(px, py, z + .6); if (!isFinite(zi) || Math.abs(zi - z) > .7) break; z = zi; way.push([px, py, zi]); }
  if (way.length > 1) G.after(.02, () => G.visit === visit && X?.seam?.(x, y, z0, dir, { len: .85 * way.length, v: 27, t: 1.5 + .5 * p, hot: .45 + .55 * p, lift: .8 + .4 * p }));
  way.forEach(([px, py, zi], i) => { G.after(.030 * i + .02, () => { if (G.visit !== visit || G.film && !G.film.choice) return; const k = 1 - .35 * i / n;
    let h; for (const s of i % 2 ? [1] : T > 1 ? [1, -1] : [-1]) X?.tooth?.(px - dy * s * .42, py + dx * s * .42, zi, { h: (h = (.36 + .34 * p) * k * rr(.7, 1.2)), w: h * rr(1.7, 2.2), yaw: dir + s * Math.PI / 2 + rr(-.5, .5), lean: .75, t: .45 + .3 * p, fall: 'sink', hot: .5 * p, quiet: 1 }); A.ink.chips({ x: px, y: py, z: zi + .1 }, 4, [.55, .50, .50], { v: 3.4, up: 4.4, s: .07, floor: zi }); dust(G, px, py, zi, 4, 1.8, { s: .10, s1: .30, life: .5 }); if (T > 1) A.ink.fire(px, py, zi, rr(.7, 1.3), rr(.55, .85) * k); G.lights.push({ x: px, y: py, z: zi + .3, r: 3.4, c: [1, .60, .26], i: .9 }); hitAt(px, py, .95 + .1 * T, 1.7 + 1.3 * p); }); });
  if (T > 2) for (const s of [1, -1]) { const d2 = dir + s * .62, ex = Math.sin(d2), ey = -Math.cos(d2); for (let i = 0; i < 3; i++) { const px = x + ex * (.9 + .9 * i), py = y + ey * (.9 + .9 * i), zi = G.W.z(px, py, z0 + .6); if (!isFinite(zi) || Math.abs(zi - z0) > .7) break; G.after(.05 + .035 * i, () => { if (G.visit !== visit) return; if (i === 0) X?.seam?.(x + ex * .5, y + ey * .5, z0, d2, { len: 2.8, v: 24, t: 1.4, hot: .7, lift: .8 }); dust(G, px, py, zi, 3, 1.5, {}); if (T > 1) A.ink.fire(px, py, zi, rr(.5, .9), .5); hitAt(px, py, .8, 1.2); }); } }
  if (T > 3 && way.length) G.after(.030 * way.length + .06, () => { if (G.visit !== visit) return; const [px, py, zi] = way.at(-1); X?.play('blossom', px, py, zi + .9, { s: 1.7 }); X?.light(px, py, zi + 1, 7, [1, .6, .26], 1.6, .5); for (let i = 0; i < 5; i++) { const q = dir + (i - 2) * .62; X?.tooth?.(px + Math.sin(q) * .75, py - Math.cos(q) * .75, zi, { h: rr(.8, 1.1), w: rr(1.4, 1.8), yaw: q, lean: .6, t: .8, fall: 'break', hot: .5, quiet: i > 0 }); } hitAt(px, py, 1.7, 2.0); });
}
export default {
  kind: 'great', icon: 'great', verbs: ['Two wide swings, then a blow from above', 'Keep the button down to load the last blow. It splits the ground', 'Light blows do not stop a swing'], sound: 'greatswing',
  hands: 'shaft', grip: .0176, slide: [-.38, .42], model(A, id) { this.slide = [-.38, id === 'cleaver' || id === 'crucible' ? .12 : .42]; }, pieces: { '': 'shaft' }, trail: [.70, 1.0], band: SWEEP, more: .30, near: 1.15, over: 'right', moves, show: ['gr1', 'gr2'],
  draw: { to: 'grdraw', at: .40, swap: 'grswap', swapAt: .24 },
  rest: { '': { on: 'chest', p: [.105, .228, -.46], z: [-.40, .05, .92], x: [.2, 1, 0] } },
  hold: {
    ready: { S: [-46, .30, .95, -152, -20], H: [.04, -.30] }, calm: { S: [-34, .27, 1.09, -172, 40], H: [.02, -.27] }, run: { S: [-74, .33, .98, -174, -14], H: [.06, -.20], two: 0 },
    roll: { S: [-40, .24, .74, -140, -6], H: [.10, -.22] }, hurt: { S: [-34, .34, .98, -70, 26], H: [.08, -.28] }, any: { S: [-40, .30, 1.02, -150, 24], H: [.06, -.28] },
  },
  attack(A, ix, iy) {
    const G = A.G, a = A.a, m = a.act; if (m?.name === 'grup') return; if (!A.may()) return; const chain = m?.name === 'gr1' || m?.name === 'gr2' || G.time - (A.gt ?? -9) < .40, n = A.gn = chain ? ((A.gn ?? -1) + 1) % 3 : 0, q = A.face(ix, iy, n === 2 ? 5.2 : 3.9);
    if (n === 2) { const act = A.go('grup', { hold: true, load: 0, dir: a.yawT, end: () => { A.gt = -9; } }); act.w0 = undefined; G.snd.play('greatheave', .8); G.snd.play('v_heavy', .45); return; }
    const act = A.go(NAMES[n], { lunge: clamp((q.gap - .55) * [6.6, 5.4][n], q.f ? 0 : 3, 11), turn: 15, end: () => { A.gt = G.time; } }); if (n === 0) G.snd.play('greatheave', .6); G.after(act.dur * [.40, .20][n], () => { if (a.act === act) G.snd.play('greatswing', 1) || G.snd.play('big', .8); });
  },
  during(A, m, t, dt, ix, iy, il) {
    const G = A.G, a = A.a, n = m.name, X = G.magic, fx = Math.sin(a.yawT), fy = -Math.cos(a.yawT);
    if (n === 'grup') { // she holds the weight up: slow steps, and she turns to the one she means
      const sp = 1.25 * Math.min(1, il); a.want.x = damp(a.want.x, ix * sp, 9, dt); a.want.y = damp(a.want.y, iy * sp, 9, dt); const [d0, by] = A.aimDir(ix, iy), f = A.pick(by || il > .2 ? d0 : a.yawT, by ? .8 : 1.2, 5.4); a.yawT = f ? yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : by || il > .2 ? d0 : a.yawT; G.turn(a, a.yawT, 9, dt);
      m.held = (m.held || 0) + dt; const p = m.load = clamp((m.held - .50) / .95), T = A.tier, h = A.point(.86); if (p > 0 && h) { m.keys[3].S = [-18, .11, 1.61, 4, 146 + 8 * p + Math.sin(G.time * 47) * p * 1.1]; m.keys[3].hip = [-.03, .13 + .02 * p, -.08 - .07 * p + Math.sin(G.time * 39) * .003 * p];
        G.lights.push({ x: h.x, y: h.y, z: h.z, r: 2.4 + 2 * p, c: [1, .62, .28], i: .25 + .75 * p }); G.fx.one(h.x, h.y, h.z, { shape: EMBER, c: [1, .56, .20], s: .20 + .42 * p + .04 * Math.sin(G.time * 31), s1: .16 + .3 * p, life: .045 }); if (Math.random() < dt * (18 + 40 * p)) { const q = rr(0, TAU), r = rr(.5, 1.0); G.fx.one(h.x + Math.cos(q) * r, h.y, h.z + Math.sin(q) * r, { shape: STREAK, c: [1, .74, .36], s: rr(.018, .03), s1: .008, w: 5, life: .18, vx: -Math.cos(q) * r * 5, vz: -Math.sin(q) * r * 5, rot: null }); }
        if (Math.random() < dt * 26 * p) { const q = rr(0, TAU), r = rr(.4, 1.3); G.fx.one(a.pos.x + Math.cos(q) * r, a.pos.y + Math.sin(q) * r, a.pos.z + .06, { shape: PUFF, c: [.50, .44, .42], a: .9, add: 0, s: rr(.03, .06), s1: .02, life: rr(.35, .7), vz: rr(.8, 1.8) }); }
        if (!m.hum) { m.hum = 1; G.snd.play('greatload', .8) || G.snd.play('sp_charge', .55); X?.mark('crack', a.pos.x, a.pos.y, .9, { hot: .35, t: 2.2, grow: .9 }); } if (p >= 1 && !m.full) { m.full = 1; A.ink.glint(h, 2.2, { life: .36 }); A.ink.ring(h, { x: 0, y: 1, z: .2 }, .15, .95, .26); G.snd.play('glasstap', .6); G.shake(.10); X?.wind(a.pos.x, a.pos.y, 2.4, .6, .4); X?.punch(.06, .3); } }
      if ((!G.holdAttack && m.held > .44) || m.held > 5) { const p1 = m.load, act = A.go('grdown', { load: p1, lunge: 0, end: () => { A.gt = -9; } }); const f1 = A.pick(a.yawT, .7, 5); act.gap = f1 ? Math.max(0, Math.hypot(f1.a.pos.x - a.pos.x, f1.a.pos.y - a.pos.y) - f1.a.r - a.r) : 1.2; act.lunge = clamp((act.gap - .9) * 8.5, 0, 13); G.snd.play('greatswing', .8 + .4 * p1); } return;
    }
    if (n === 'gr1') { A.lunge(m, t, dt, .15); if (t > .41 && !m.foot) { m.foot = 1; dust(G, a.pos.x + fx * .7, a.pos.y + fy * .7, a.pos.z, 5, 1.5, { s: .07, s1: .2 }); G.snd.play('land', .28); } if (t > .47 && !m.air) { m.air = 1; X?.wind(a.pos.x + fx, a.pos.y + fy, 2.4 + .3 * A.tier, .9, .45); }
      if (t > m.hit[0] && t < m.hit[1] + .05) { const h = A.head(), w = Math.atan2(h.x, -h.y); A.reach(m, { r: 2.35, half: 1.75, ok: (f, q) => w > wrap(q + a.yawT - a.yaw) - .30 || t > m.hit[1] }, (f, D) => blow(A, f, D, 1.7, .55, 3.0)); } A.leave(m, t, il); return; }
    if (n === 'gr2') { A.lunge(m, t, dt, .20); if (t > .66 && !m.foot) { m.foot = 1; dust(G, a.pos.x, a.pos.y, a.pos.z, 7, 1.9, { s: .08, s1: .24 }); G.snd.play('land', .35); } if (t > .26 && !m.air) { m.air = 1; X?.wind(a.pos.x, a.pos.y, 3 + .3 * A.tier, 1.1, .5); } if (t > .24 && t < .70 && Math.random() < dt * 30) { const q = a.yaw + spun(m, t) + rr(-.4, .4); dust(G, a.pos.x + Math.sin(q) * 1.6, a.pos.y - Math.cos(q) * 1.6, a.pos.z, 1, 1.6, { s: .07, s1: .2, a: .5 }); }
      if (t > m.hit[0] && t < m.hit[1] + .04) { const h = A.head(), w = Math.atan2(h.x, -h.y); A.reach(m, { r: 2.35, half: 9, ok: (f, q) => { const d = wrap(q + a.yawT - a.yaw - w); return Math.abs(d) < .55 || t > m.hit[1] - .02; } }, (f, D) => blow(A, f, D, 1.9, .10, 4.4)); } A.leave(m, t, il); return; }
    if (n === 'grdown') { const p = m.load || 0; A.lunge(m, t, dt, .09); if (t > .15 && !m.foot) { m.foot = 1; dust(G, a.pos.x + fx * .8, a.pos.y + fy * .8, a.pos.z, 6, 1.7, { s: .08, s1: .22 }); G.shake(.08); }
      if (t >= .312 && !m.boom) { m.boom = 1; const d = 1.72, x = a.pos.x + fx * d, y = a.pos.y + fy * d, z = G.W.z(x, y, a.pos.z + .6), T = A.tier, big = p > .35; let any = 0; A.reach(m, { x, y, r: 1.05 + .55 * p, half: 9 }, (f, D) => { any = 1; const o = { x: fx + D.x * .7, y: fy + D.y * .7 }; A.thud(f, 2.6 + 2.0 * p, o, 6 + 3 * p, 2, { last: 1, stop: .10 + .04 * p, shake: .34, rot: 1.45, size: 1.7, sound: 'sp_greathit' }); A.fly2(f, o, .7 + .6 * p); });
        { const E = X?.matter?.(x, y, z), g = E?.snd; G.snd.play(g === 'wood' ? 'greatwood' : g === 'ice' || g === 'stone' && !E.turf ? 'greatstone' : 'greatearth', .9 - .5 * p); G.snd.play('greatslam', .4 + .2 * p) || G.snd.play('boom', .6); if (big) G.snd.play('greatsplit', .85); } G.stop = Math.max(G.stop, .05 + .04 * p); G.shake(.30 + .35 * p); X?.kick(0, -1, .4 + .4 * p); X?.punch(.10 + .25 * p, .3); X?.crater?.(x, y, z, 1.25 + .75 * p, { t: 1.1 + .9 * p, hot: .25 + .75 * p }); X?.rubble?.(x, y, z, { n: 6 + 3 * T + (8 * p | 0), s: .10 + .05 * p, v: 3.4 + 1.6 * p, up: 4.4 + 1.8 * p, heat: .6 * p }); X?.play('dustring', x, y, z, { s: 1.7 + 1.1 * p }); X?.wind(x, y, 3.4 + 1.6 * p, 1.3, .6); X?.light(x, y, z + .5, 5 + 3 * p, [1, .62, .28], .9 + .9 * p, .4); A.ink.chips({ x, y, z: z + .1 }, 9 + 5 * T, [.55, .51, .52], { v: 4.2, up: 4.6, s: .08, floor: z }); dust(G, x, y, z, 14, 3.0, { s: .12, s1: .34, life: .6 }); if (big) { X?.warp(x, y, z + .5, 2.6 + 1.6 * p, .8, .4); split(A, m, x, y, a.yawT, p); } }
      if (m.boom && Math.random() < dt * 14 * (1 - t)) { const h = A.point(.86); if (h) G.fx.one(h.x + rr(-.3, .3), h.y, h.z + .1, { shape: EMBER, c: [1, .62, .26], s: rr(.03, .06), s1: 0, life: rr(.3, .7), vz: rr(.4, 1.2) }); } A.leave(m, t, il); }
  },
  steady(A, d) { const m = A.a.act; return !!m && /^gr(1|2|up|down)$/.test(m.name) && d < A.G.maxHp * .24; },
  clear(A) { A.gn = -1; A.gt = -9; },
};
// the flat of the head meets a foe on its way round: it is pushed the way the head goes
function blow(A, f, D, k, rot, kb) { const l = Math.hypot(D.x, D.y) || 1, ox = D.x / l, oy = D.y / l, o = { x: ox * .60 - oy * .80, y: oy * .60 + ox * .80 }; A.thud(f, k, o, kb, 1.6, { rot, stop: .085, shake: .30, size: 1.6, sound: 'sp_greathit', vol: .7 }); A.fly2(f, o, .55 + .1 * A.tier); }

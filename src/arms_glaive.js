import { K, V, DEG, TAU, CROSS, clamp, lerp, damp, ss, rr, wrap, yawTo } from './arms_kit.js';
import { SWEEP, FLIGHT } from './arms_ink.js';
import { dust, lead, say, solid } from './skills_climb.js';
import { STREAK, EMBER, PUFF } from './fx.js';
// The glaive: a long blade on a long pole. The right hand sits far back and drives, the left hand steers, and the blade is always the last thing to arrive.
// Two sweeps that go wide round her, then a thrust that goes through two foes. Held, she plants the foot of the pole, goes over the foe in front of her and cuts as she comes down behind it.
const FOOT = .73; // from the point her hands are counted from to the foot of the pole, in her own size. Every model is moved along its pole until its foot is there
const more = A => clamp(((A.len.glaive || 1.25) - 1.25) * 1.5, 0, .4); // a longer blade reaches further
const READY = { S: [-52, .27, .97, 16, 7], H: [-.19, .21], two: 1 };
const moves = {
  // from behind the right hip, flat, past the front and out to the left: hips, then chest, then the long pole
  gl1: { dur: .74, hit: [.42, .62], mid: .40, next: .66, free: .74, arm: 'glaive', w: 'S', keys: [
    K(0, { ...READY, hip: [0, -.02, -.10], fL: [.03, -.12, 0], fR: [-.04, .14, 0] }),
    K(.24, { S: [-104, .29, 1.06, -172, 14], H: [-.33, .06], hr: [.03, .02, -.40], sp: [.03, .03, -.26], ch: [.04, .08, -.46], hd: [-.08, 0, .78], hip: [-.07, .12, -.15], fL: [.03, -.14, .03], fR: [-.06, .28, 0], pt: [0, .5, 0] }, 'out'),
    K(.36, { S: [-92, .32, 1.02, -146, 5], H: [-.33, .05], hr: [.08, 0, .04], sp: [.07, .02, -.22], ch: [.10, .05, -.50], hd: [-.18, 0, .52], hip: [-.01, -.10, -.24], fL: [.05, -.54, 0], fR: [-.06, .30, 0], pt: [.4, 0, 0] }, 'in'),
    K(.47, { S: [-14, .64, .90, -24, -7], H: [-.35, 0], hr: [.12, 0, .42], sp: [.12, 0, .14], ch: [.16, .02, -.04], hd: [-.28, 0, -.12], hip: [.02, -.23, -.29], fL: [.05, -.54, 0], fR: [-.05, .32, .02], pt: [.9, 0, 0] }, 'in'),
    K(.58, { S: [44, .62, .94, 74, -3], H: [-.35, 0], hr: [.10, 0, .56], sp: [.10, -.02, .32], ch: [.10, -.06, .44], hd: [-.20, 0, -.58], hip: [.05, -.27, -.25], fL: [.05, -.54, 0], fR: [-.05, .26, .05], pt: [1, 0, 0] }, 'lin'),
    K(.74, { S: [98, .38, 1.13, 146, 13], H: [-.32, .04], hr: [.05, 0, .64], sp: [.03, -.05, .44], ch: [-.02, -.09, .72], hd: [-.10, 0, -.78], hip: [.09, -.24, -.17], fL: [.05, -.52, 0], fR: [-.02, .04, .03], pt: [.6, 0, 0] }, 'out'),
    K(1, { S: [92, .35, 1.05, 134, 6], H: [-.31, .04], hr: [.05, 0, .46], sp: [.05, 0, .30], ch: [.05, -.04, .52], hd: [-.12, 0, -.58], hip: [.06, -.16, -.18], fL: [.05, -.42, 0], fR: [-.04, .08, 0], pt: [.3, 0, 0] })] },
  // it comes back low over the ground, the other foot passes, and the blade climbs out over her right shoulder
  gl2: { dur: .80, hit: [.35, .60], mid: .38, next: .70, free: .78, arm: 'glaive', w: 'S', keys: [
    K(0, { S: [92, .35, 1.05, 134, 6], H: [-.31, .04] }),
    K(.16, { S: [104, .35, .80, 158, -10], H: [-.32, .04], hr: [.12, 0, .52], sp: [.12, 0, .34], ch: [.24, -.04, .62], hd: [-.30, 0, -.60], hip: [.05, .02, -.33], fL: [.06, -.22, 0], fR: [-.04, .16, 0], pt: [.3, .3, 0] }, 'out'),
    K(.30, { S: [62, .55, .74, 98, -9], H: [-.34, 0], hr: [.16, 0, .06], sp: [.20, 0, .16], ch: [.30, 0, .42], hd: [-.42, 0, -.36], hip: [.02, -.14, -.42], fL: [.06, .12, 0], fR: [-.06, -.50, 0], pt: [0, .5, 0] }, 'in'),
    K(.42, { S: [2, .68, .72, 4, -9], H: [-.35, 0], hr: [.18, 0, -.34], sp: [.20, 0, -.10], ch: [.28, 0, 0], hd: [-.44, 0, .14], hip: [-.01, -.24, -.42], fL: [.06, .26, .02], fR: [-.06, -.52, 0], pt: [0, .9, 0] }, 'lin'),
    K(.56, { S: [-50, .60, .80, -86, -4], H: [-.34, 0], hr: [.10, 0, -.52], sp: [.10, .02, -.30], ch: [.08, .06, -.42], hd: [-.18, 0, .56], hip: [-.05, -.24, -.24], fL: [.05, .24, .05], fR: [-.06, -.52, 0], pt: [0, 1, 0] }, 'lin'),
    K(.74, { S: [-92, .40, 1.24, -146, 34], H: [-.31, .04], hr: [.03, 0, -.56], sp: [0, .05, -.40], ch: [-.08, .10, -.64], hd: [-.04, 0, .74], hip: [-.08, -.20, -.12], fL: [.03, .10, .04], fR: [-.05, -.50, 0], pt: [0, .7, 0] }, 'out'),
    K(1, { S: [-84, .30, 1.10, -120, 28], H: [-.26, .10], hr: [.04, 0, -.40], sp: [.03, .02, -.28], ch: [.02, .04, -.44], hd: [-.10, 0, .56], hip: [-.05, -.10, -.14], fL: [.03, .02, 0], fR: [-.05, -.36, 0], pt: [0, .3, 0] })] },
  // everything goes back along one line and then forward along the same line
  gl3: { dur: .86, hit: [.41, .56], mid: .42, next: .80, free: .82, arm: 'glaive', w: '', keys: [
    K(0, { S: [-84, .30, 1.10, -120, 28], H: [-.26, .10] }),
    K(.22, { S: [-138, .30, 1.06, 2, 4], H: [-.22, .30], hr: [.05, 0, -.50], sp: [.03, .03, -.32], ch: [.04, .07, -.52], hd: [-.10, 0, .98], hip: [-.03, .17, -.25], fL: [.02, -.26, .02], fR: [-.05, .30, 0], pt: [0, .3, 0] }, 'io'),
    K(.33, { S: [-144, .36, 1.05, 2, 3], H: [-.22, .30], hr: [.06, 0, -.54], sp: [.04, .03, -.34], ch: [.05, .08, -.56], hd: [-.12, 0, 1.06], hip: [-.03, .20, -.29], fL: [.02, -.30, .10], fR: [-.05, .32, 0], pt: [0, .3, 0] }, 'io'),
    K(.41, { S: [-24, .40, 1.05, 1, 0], H: [-.30, .10], hr: [.14, 0, -.10], sp: [.12, 0, -.12], ch: [.16, .02, -.26], hd: [-.28, 0, .46], hip: [0, -.18, -.30], fL: [.04, -.66, 0], fR: [-.05, .36, .02], pt: [.7, 0, 0] }, 'in'),
    K(.47, { S: [-5, .96, 1.04, 0, -3], H: [-.40, -.08], hr: [.22, 0, .30], sp: [.18, 0, .16], ch: [.24, -.02, .24], hd: [-.44, 0, -.40], hip: [.02, -.40, -.37], fL: [.05, -.70, 0], fR: [-.06, .46, .05], pt: [1.1, 0, 0] }, 'lin'),
    K(.60, { S: [-5, .99, 1.02, 0, -3], H: [-.40, -.08], hr: [.22, 0, .34], sp: [.18, 0, .18], ch: [.24, -.02, .28], hd: [-.44, 0, -.44], hip: [.02, -.41, -.38], fL: [.05, -.70, 0], fR: [-.06, .47, .05], pt: [1.1, 0, 0] }, 'out'),
    K(.80, { S: [-42, .36, 1.02, 4, 4], H: [-.25, .18], hr: [.10, 0, -.12], sp: [.08, 0, -.10], ch: [.10, .02, -.18], hd: [-.20, 0, .34], hip: [0, -.18, -.22], fL: [.04, -.50, 0], fR: [-.05, .28, 0], pt: [.5, 0, 0] }, 'io'),
    K(1, { ...READY, hr: [.03, 0, -.06], ch: [.04, 0, -.10], hd: [-.08, 0, .14], hip: [0, -.04, -.12], fL: [.03, -.22, 0], fR: [-.04, .18, 0] })] },
  // two steps, the foot of the pole goes into the ground, and it carries her over (S of the middle keys is written while it runs, see planted)
  glvault: { dur: 1.20, hit: [.53, .68], mid: .5, next: .82, free: .84, arm: 'glaive', w: 'S', keys: [
    K(0, { ...READY }),
    K(.12, { S: [-34, .34, 1.12, 176, 46], H: [.02, .26], hr: [.10, 0, -.10], sp: [.10, 0, -.08], ch: [.16, 0, -.12], hd: [-.28, 0, .12], hip: [0, -.06, -.26], fL: [.03, -.46, 0], fR: [-.05, .30, .03], pt: [.5, 0, 0] }, 'io'),
    K(.22, { S: [-10, .36, 1.12, 178, 74], H: [.10, .34], hr: [-.10, 0, .04], sp: [-.10, 0, 0], ch: [-.18, 0, .06], hd: [.04, 0, 0], hip: [0, -.04, 0], fL: [.05, -.40, .30], fR: [-.05, .28, .05], pt: [-.3, .9, 0] }, 'out'),
    K(.36, { S: [-10, .34, 1.02, 0, 84], H: [.12, .36], hr: [.46, 0, .16], sp: [.16, 0, .08], ch: [.10, 0, .10], hd: [-.44, 0, 0], hip: [0, .02, .04], fL: [.12, -.20, .46], fR: [-.10, .10, .40], pt: [-.4, -.2, 0], kn: [.3, 0, 0] }, 'io'),
    K(.47, { S: [-22, .14, 1.62, 6, 132], H: [-.24, .06], hr: [.14, 0, -.06], sp: [-.12, 0, -.08], ch: [-.30, 0, -.14], hd: [.06, 0, .10], hip: [0, .06, .05], fL: [.10, -.24, .34], fR: [-.10, .24, .42], pt: [-.3, .2, 0], kn: [.3, 0, 0] }, 'io'),
    K(.55, { S: [-8, .44, 1.52, 0, 70], H: [-.31, .03], hr: [.16, 0, .04], sp: [.12, 0, 0], ch: [.08, 0, 0], hd: [-.20, 0, 0], hip: [0, -.06, -.06], fL: [.08, -.42, .08], fR: [-.10, .26, .10], pt: [0, .2, 0] }, 'in'),
    K(.63, { S: [0, .70, .70, 0, -17], H: [-.35, 0], hr: [.32, 0, .06], sp: [.36, 0, 0], ch: [.44, 0, 0], hd: [-.60, 0, 0], hip: [0, -.20, -.46], fL: [.08, -.56, 0], fR: [-.10, .36, .03], pt: [1, 0, 0] }, 'lin'),
    K(.74, { S: [2, .70, .66, 2, -18], H: [-.35, 0], hr: [.32, 0, .06], sp: [.36, 0, 0], ch: [.44, 0, 0], hd: [-.60, 0, 0], hip: [0, -.20, -.47], fL: [.08, -.56, 0], fR: [-.10, .36, .03], pt: [1, 0, 0] }, 'out'),
    K(1, { ...READY, hr: [.06, 0, -.06], sp: [.05, 0, 0], ch: [.06, 0, -.10], hd: [-.14, 0, .12], hip: [0, -.06, -.16], fL: [.04, -.30, 0], fR: [-.05, .20, 0], pt: [.2, 0, 0] })] },
  // from her back: she takes it low behind the hip, and the blade swings up and over to the front
  gldraw: { dur: .56, arm: 'swap', w: '', keys: [
    K(0, { S: [-182, .24, 1.20, 97, 66], H: [-.42, -.2], two: 0, R: [-150, .24, .86, 97, 66], L: [70, .30, 1.0, 30, 0], g: [-.36, -.19, 1.04], ax: [-.02, .02, 1] }),
    K(.34, { S: [-176, .25, 1.18, 92, 68], g: [-.24, .04, 1.40], ax: [-.36, .20, .91], ch: [.03, .06, -.30], sp: [.02, .03, -.18], hd: [-.04, 0, .20], hip: [-.02, .03, -.07], fL: [.02, -.08, 0], fR: [-.03, .12, 0] }, 'io'),
    K(.52, { S: [-108, .33, 1.16, 60, 84], H: [-.26, .02], g: [-.22, .10, 1.40], ax: [-.34, .05, .94], ch: [-.04, .06, -.34], sp: [-.02, .03, -.20], hd: [.02, 0, .22], hip: [-.03, .06, -.04], fL: [.02, -.10, 0], fR: [-.04, .16, 0] }, 'out'),
    K(.78, { S: [-44, .32, 1.02, 14, 20], H: [-.20, .20], two: 1, g: [-.2, -.2, 1.2], ax: [0, 0, 1], ch: [.12, 0, .06], sp: [.08, 0, .04], hr: [.06, 0, .04], hd: [-.18, 0, 0], hip: [0, -.07, -.17], fL: [.04, -.28, 0], fR: [-.05, .20, 0], pt: [.3, 0, 0] }, 'io'),
    K(1, { ...READY, hip: [0, -.03, -.11], fL: [.03, -.18, 0], fR: [-.04, .15, 0] }, 'io')] },
};
// a change in the middle of a fight: out from behind her back straight into a sweep
moves.glswap = { ...moves.gl1, dur: .84, hit: [.44, .66], mid: .46, keys: [{ ...moves.gldraw.keys[0] }, { ...moves.gldraw.keys[1], t: .16 }, { ...moves.gl1.keys[2], t: .36, two: 1, g: [-.22, .10, 1.40], ax: [-.34, .05, .94] }, ...[3, 4, 5, 6].map((i, j) => ({ ...moves.gl1.keys[i], t: [.50, .61, .78, 1][j], two: 1, g: [-.2, -.2, 1.2], ax: [0, 0, 1] }))] };

const NAMES = ['gl1', 'gl2', 'gl3'], _p = V(), _q = V(), _z = V(), HIT = [[1.15, 3.6, .9], [1.10, 3.0, .9]];
const dirOf = a => [Math.sin(a.yawT), -Math.cos(a.yawT)];
// from the world to her own space, in her own size, and back
const inward = (a, x, y, z, o) => { const R = a.pos, cy = Math.cos(a.yaw), sy = Math.sin(a.yaw), dx = (x - R.x) / a.scale, dy = (y - R.y) / a.scale; return o.set(dx * cy + dy * sy, -dx * sy + dy * cy, (z - R.z - a.air) / a.scale); };
const numbers = (p, z) => [Math.atan2(p.x, -p.y) / DEG, Math.hypot(p.x, p.y), p.z, Math.atan2(z.x, -z.y) / DEG, Math.asin(clamp(z.z, -1, 1)) / DEG];
// how far the way is free, and where the ground is at its end
function way(G, x, y, z, dx, dy, D, up = 1.3) { let d = 0, g = z; for (let s = .25; s <= D + .001; s += .25) { const px = x + dx * s, py = y + dy * s, q = G.W.z(px, py, G.W.place ? g + .6 : undefined); if (!Number.isFinite(q) || Math.abs(q - g) > .55 || solid(G, px, py, Math.max(q, z) + up)) break; g = q; if (!solid(G, px, py, q + .5)) d = s; } return [d, G.W.z(x + dx * d, y + dy * d, G.W.place ? g + .6 : undefined)]; }
// a blow at something low goes down to it, a blow at something tall goes up
function dip(A, act, f) { if (!f || f.dead) return; const h = f.center().z - A.a.pos.z, e = clamp(Math.atan2(h - 1.45, 2.5) / DEG, -19, 7); if (Math.abs(e) < 2) return; const [t0, t1] = act.hit; for (const k of act.keys) { if (!k.S) continue; const w = ss(t0 - .20, t0 - .02, k.t) * (1 - ss(t1 + .04, t1 + .22, k.t)); if (w > 0) { k.S = [...k.S]; k.S[2] += w * clamp((h - 1.4) * .16, -.13, .05); k.S[4] += w * e; } } }
// the head of the pole goes by a foe: it is thrown the way the blade goes
function sweep(A, f, D, side, n) { const l = Math.hypot(D.x, D.y) || 1, x = D.x / l, y = D.y / l, o = { x: x * .80 - y * .60 * side, y: y * .80 + x * .60 * side }, [k, kb, poise] = HIT[n]; A.slash(f, k, o, kb, poise, { rot: side * (n ? .42 : -.14), stop: .055, shake: .20 }); if (n) A.fly2(f, o, .25 + .08 * A.tier); }
function thrust(A, m) { // through the first and into the second
  const G = A.G, a = A.a, [dx, dy] = dirOf(a), L = [], far = 3.75 + more(A); for (const f of G.foes) { if (f.dead || f.hidden || f.ally || m.seen.has(f) || Math.abs(f.a.pos.z - a.pos.z) > 1.6) continue; const x = f.a.pos.x - a.pos.x, y = f.a.pos.y - a.pos.y, u = x * dx + y * dy, w = Math.abs(x * dy - y * dx); if (u < -.2 || u - f.a.r > far || w > f.a.r + .46) continue; L.push([u - f.a.r, f]); }
  L.sort((p, q) => p[0] - q[0]); for (const [, f] of L.slice(0, 2 - m.seen.size)) { const n = m.seen.size; m.seen.add(f); A.slash(f, n ? 1.6 : 2.0, { x: dx, y: dy }, n ? 3.4 : 1.6, 1.5, { rot: Math.atan2(dy * .81, dx), last: 1, stop: n ? .05 : .09, shake: .26 }); const c = f.center(); A.scar(c, dx, dy, 1.15 + .10 * A.tier, .16); G.fx.burst(c, 9, { shape: STREAK, c: [1, .82, .48], v: 8, up: 1.6, g: 9, dir: Math.atan2(dy, dx), spread: .35, s: .045, life: .28 }); if (!n) { say(G, 'halbhit', 'bladehit', .8); G.magic?.punch(.10, .25); } }
}
// ---------- over the foe ----------
function vault(A, ix, iy) {
  const G = A.G, a = A.a, q = A.face(ix, iy, 5.2), f = q.f, dir = q.dir, dx = Math.sin(dir), dy = -Math.cos(dir), z0 = a.pos.z, d = f ? Math.hypot(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) : 0, huge = f && f.a.r > 1.5; let over = !!f && !huge, D = f ? huge ? Math.max(.9, d - f.a.r - 1.9) : d + f.a.r + 1.45 : 4.6, [r, z1] = way(G, a.pos.x, a.pos.y, z0, dx, dy, D); if (over && r < D - .5) { over = false; D = Math.max(.6, d - f.a.r - 1.8); [r, z1] = way(G, a.pos.x, a.pos.y, z0, dx, dy, D); } // no room behind it: she comes down in front of it instead
  const s = { x: a.pos.x, y: a.pos.y, z: z0, D: r, z1, over, foe: f, dir, h: over ? 2.05 + Math.min(.9, Math.max(0, f.a.r - .6)) : 1.7, foot: null, air: 0 };
  const act = A.go('glvault', { vault: s, free: 1.02, half: over ? 2.1 : 1.0, end: () => { a.air = 0; A.gt = -9; }, drive: (dt, t) => fly(A, act, s, dt, t) }); a.yawT = dir; G.snd.play('land', .2); return act;
}
const UP = .17, DOWN = .615; // when her feet leave the ground and when they are back
function fly(A, m, s, dt, t) {
  const G = A.G, a = A.a, dx = Math.sin(s.dir), dy = -Math.cos(s.dir); a.want.set(0, 0, 0); a.kb.set(0, 0, 0); a.vel.set(0, 0, 0);
  if (t < DOWN) { const u = clamp((t - UP) / (DOWN - UP)), run = clamp(t / UP), e = .20 * run * run + .80 * (u < .5 ? u * (1 + .16 * Math.sin(u * TAU)) : u), w = clamp(e); a.pos.x = s.x + dx * s.D * w; a.pos.y = s.y + dy * s.D * w; const g = lerp(s.z, s.z1, w); a.pos.z = g; a.air = u > 0 ? s.h * (1 - Math.abs(2 * Math.pow(u, .86) - 1) ** 2.3) : 0; a.on = null; if (u > 0) { a.inv = Math.max(a.inv, .10); if (!s.foot) plant(A, s, dx, dy); }
    if (s.over) { const v = ss(.36, .84, u); a.yaw = a.yawT = wrap(s.dir + Math.PI * v); } else G.turn(a, s.dir, 20, dt); planted(A, m, s, t); lead(G, s.x + dx * s.D * .75, s.y + dy * s.D * .75, dt, .35, .4); if (t > .45 && !m.air) { m.air = 1; say(G, 'glaivesweep', 'greatswing', .8); }
    if (u > .1 && u < .85 && Math.random() < dt * 40) { const p = A.point(rr(.6, 1)); if (p) G.fx.one(p.x, p.y, p.z, { shape: STREAK, c: [1, .84, .55], s: .018, s1: .004, w: 7, life: .16, vx: dx * 2, vy: dy * 2, vz: rr(-1, 1), rot: null }); } }
  else { a.air = 0; if (!s.down) { s.down = 1; a.pos.z = s.z1; land(A, m, s); } if (s.back > 0) { s.back -= dt; } }
  strikeDown(A, m, s, t); return true;
}
function plant(A, s, dx, dy) { // the foot of the pole bites into the ground a little ahead of her
  const G = A.G, a = A.a, l = Math.min(1.25, s.D * .30), x = a.pos.x + dx * l, y = a.pos.y + dy * l, z = G.W.z(x, y, G.W.place ? a.pos.z + .6 : undefined); s.foot = { x, y, z }; dust(G, x, y, z, 6, 1.9, { s: .06, s1: .20 }); dust(G, a.pos.x, a.pos.y, a.pos.z, 6, 2.2, { dir: Math.atan2(-dy, -dx), spread: 1 }); A.ink.chips({ x, y, z: z + .06 }, 5, [.55, .48, .42], { v: 2.6, up: 3.2, s: .05, floor: z }); G.magic?.mark('crack', x, y, .55, { hot: .1, t: 2.6 }); G.magic?.wind(a.pos.x, a.pos.y, 2.0, .7, .4); if (!say(G, 'glaivevault', null, .9)) { say(G, 'staffplant', 'land', .5); say(G, 'gale', 'swing', .45); } G.shake(.08); }
function planted(A, m, s, t) { // while it stands in the ground, the pole points from its foot to her hands
  const a = A.a, k = m.keys; if (!s.foot || t > .36) { if (s.foot && !s.free) { s.free = 1; k[3].S = [...(s.last || k[3].S)]; } return; } const f = inward(a, s.foot.x, s.foot.y, s.foot.z, _p), u = clamp((t - UP) / .19), h = _q.set(-.04, lerp(-.36, -.24, u), lerp(1.16, .86, u)), l = _z.copy(h).sub(f).length() || 1; _z.multiplyScalar(1 / l); const o = V().copy(f).addScaledVector(_z, FOOT), n = numbers(o, _z), g = clamp(l - FOOT, -.2, .25); s.last = n; for (const i of [2, 3]) { const q = k[i], b = q.S, c = [...n]; for (const j of [0, 3]) { while (c[j] - b[j] > 180) c[j] -= 360; while (c[j] - b[j] < -180) c[j] += 360; } q.S = c; q.H = [g - .13, g + .11]; }
}
function strikeDown(A, m, s, t) { // the blade falls while she falls
  if (t < m.hit[0] || t > m.hit[1] + .02) return; const G = A.G, a = A.a, y = a.yaw; A.reach(m, { r: 2.75 + more(A), half: .62, dir: y, z: 2.6 }, (f, D) => { const back = s.over && f === s.foe; A.slash(f, back ? 2.2 : 1.9, D, 3.8, 2, { rot: 1.35, last: 1, crit: back ? .15 : .1, stop: .10, shake: .34 }); A.fly2(f, D, .6); const c = f.center(); A.scar(c, Math.sin(y) * .3, 1, 1.2, .24); say(G, 'halbhit', 'bladehit', .9); G.magic?.punch(.18, .3); G.fx.burst(c, 9, { shape: EMBER, c: [1, .72, .32], v: 3.8, up: 3, g: 6, s: .06, life: .5 }); });
}
function land(A, m, s) { // knees and blade come down together
  const G = A.G, a = A.a, X = G.magic, y = a.yaw, sx = Math.sin(y), sy = -Math.cos(y), x = a.pos.x + sx * 2.0, yy = a.pos.y + sy * 2.0, z = G.W.z(x, yy, G.W.place ? a.pos.z + .6 : undefined); a.yawT = y; dust(G, a.pos.x, a.pos.y, a.pos.z, 10, 2.5, { s: .09, s1: .26 }); X?.wind(a.pos.x, a.pos.y, 3.0 + .3 * A.tier, 1.1, .5); X?.kick(sx, sy, .35); G.shake(.24); say(G, 'landheavy', 'land', .6); say(G, 'halberd', 'greatslam', .4);
  if (Math.abs(z - a.pos.z) < .5) { A.furrow(a.pos.x + sx * .9, a.pos.y + sy * .9, a.pos.x + sx * 3.1, a.pos.y + sy * 3.1, A.tier > 1 ? .5 : 0); A.ink.chips({ x, y: yy, z: z + .1 }, 6 + A.tier, [.55, .50, .46], { v: 3.8, up: 3.8, s: .06, floor: z, dir: Math.atan2(sy, sx), spread: .9 }); G.fx.burst({ x, y: yy, z: z + .1 }, 8, { shape: STREAK, c: [1, .82, .46], v: 6, up: 3, g: 12, dir: Math.atan2(sy, sx), spread: .7, s: .035, life: .3 }); }
  if (A.tier > 2) X?.wave(a.pos.x + sx, a.pos.y + sy, a.pos.z, { kind: 'light', yaw: y, arc: .55, r0: .8, r1: 3.8, h: .8, t: .45 });
}
export default {
  kind: 'glaive', icon: 'glaive', sound: 'halberd', verbs: ['Two sweeps that keep a crowd away', 'The third blow is a thrust that goes through two foes', 'Hold: you vault over the foe on the pole and cut as you come down behind it'],
  hands: 'shaft', grip: .0150, slide: [-.58, .36], pieces: { '': 'shaft' }, trail: [.60, 1], band: SWEEP, more: .26, near: 1.35, over: 'right', moves, show: ['gl1', 'gl2', 'gl3'], rest: { '': CROSS },
  draw: { to: 'gldraw', at: .36, swap: 'glswap', swapAt: .20 },
  hold: {
    ready: READY, calm: { S: [-64, .31, .76, 0, 86], H: [.30, -.1], two: 0 }, run: { S: [-86, .30, .92, -176, 6], H: [-.02, .2], two: 0 },
    roll: { S: [-64, .24, .74, -150, -4], H: [-.06, .16] }, hurt: { S: [-40, .32, 1.0, 40, 24], H: [-.16, .20] }, any: { S: [-56, .29, 1.0, 10, 34], H: [-.16, .22] },
  },
  model(A, id, P) { const g = P?.['glaive_' + id]?.geo; if (!g) return; g.boundingBox || g.computeBoundingBox(); const d = -FOOT - g.boundingBox.min.z; if (Math.abs(d) > .004 && Math.abs(d) < .6) { g.translate(0, 0, d); g.computeBoundingBox(); g.boundingSphere && g.computeBoundingSphere(); } A.len.glaive = g.boundingBox.max.z; },
  attack(A, ix, iy) {
    const G = A.G, a = A.a, m = a.act; if (m?.name === 'glvault') { if (m.t < m.dur * .7) return; } if (!A.may()) return; if (G.holdAttack && A.gh > .26) { vault(A, ix, iy); return; }
    const chain = m && /^gl[123]$/.test(m.name) || G.time - (A.gt ?? -9) < .36, n = A.gn = chain ? ((A.gn ?? -1) + 1) % 3 : 0, q = A.face(ix, iy, n === 2 ? 5.0 : 4.0), act = A.go(NAMES[n], { lunge: n === 2 ? clamp((q.gap - 1.3) * 6.4, q.f ? .5 : 5, 13) : clamp((q.gap - 1.1) * 6.2, q.f ? 0 : 2.6, 11), turn: 18, end: () => { A.gt = G.time; } }); dip(A, act, q.f);
    G.after(act.dur * [.32, .22, .36][n], () => { if (a.act !== act) return; if (n === 2) say(G, 'glaivethrust', 'halberd', .9); else if (!say(G, 'glaivesweep', null, .85 + .1 * n)) { say(G, 'greatswing', 'big', .55); say(G, 'halberd', 'swing', .45); } });
  },
  during(A, m, t, dt, ix, iy, il) {
    const G = A.G, a = A.a, n = m.name, [dx, dy] = dirOf(a), X = G.magic; if (n === 'glvault') { A.leave(m, t, il); return; } if (n === 'gl1' && G.holdAttack && A.gh > .20 && t < .36) { vault(A, ix, iy); return; }
    if (n === 'gl1' || n === 'gl2') { const two = n === 'gl2' ? 1 : 0, s = two ? -1 : 1; A.lunge(m, t, dt, .15); if (t > [.36, .30][two] && !m.foot) { m.foot = 1; dust(G, a.pos.x + dx * .7, a.pos.y + dy * .7, a.pos.z, 5, 1.6, { s: .06, s1: .18 }); G.snd.play('land', .22); } if (t > [.42, .34][two] && !m.air) { m.air = 1; X?.wind(a.pos.x + dx * .8, a.pos.y + dy * .8, 2.9 + .3 * A.tier, .85, .45); }
      if (two && t > .30 && t < .52 && Math.random() < dt * 46) { const p = A.point(.95); if (p) dust(G, p.x, p.y, a.pos.z, 1, 1.5, { s: .05, s1: .16, a: .5 }); }
      if (t > m.hit[0] && t < m.hit[1] + .05) { const h = A.head(), w = Math.atan2(h.x, -h.y); A.reach(m, { r: 2.95 + more(A), half: 1.9, ok: (f, q) => { const d = wrap(q + a.yawT - a.yaw - w) * s; return d < .30 || t > m.hit[1]; } }, (f, D) => sweep(A, f, D, s, two)); } A.leave(m, t, il); return; }
    if (n === 'gl3') { A.lunge(m, t, dt, .10); if (t > .20 && t < .36 && !m.tell) { m.tell = 1; const p = A.point(.98); if (p) A.ink.glint(p, 1.3, { life: .28 }); G.snd.play('glasstap', .25); } if (t > .405 && !m.foot) { m.foot = 1; dust(G, a.pos.x + dx * .9, a.pos.y + dy * .9, a.pos.z, 7, 2.1, { s: .07, s1: .22 }); G.snd.play('land', .32); X?.wind(a.pos.x + dx * 1.6, a.pos.y + dy * 1.6, 2.2, .9, .4); }
      if (t > .40 && t < .56) line(A, m, t); if (t > m.hit[0] && t < m.hit[1] + .03) thrust(A, m); A.leave(m, t, il); return; }
    A.leave(m, t, il);
  },
  strike(A, m, t, dt) { const G = A.G, a = A.a; A.lunge(m, t, dt, .15); if (t > m.hit[0] && t < m.hit[1] + .05) A.reach(m, { r: 2.95 + more(A), half: 1.9 }, (f, D) => sweep(A, f, D, 1, 0)); if (t > .42 && !m.air) { m.air = 1; G.magic?.wind(a.pos.x, a.pos.y, 3, .85, .45); } },
  tick(A, dt, seen) { const G = A.G; A.gh = G.holdAttack && seen && !G.ui.talking ? (A.gh || 0) + dt : 0; const m = A.a.act; if (A.gl && (A.gl.act !== m)) { A.ink.bands.end(A.gl.r, .22); A.gl = null; } if (!m && A.gn === 9) A.gn = -1; },
  clear(A) { A.gn = -1; A.gt = -9; A.gh = 0; if (A.gl) { A.ink.bands.end(A.gl.r, .1); A.gl = null; } const a = A.a; if (a.act?.vault) a.air = 0; },
};
// the way of the point: a needle that runs ahead of the steel, and rings of air it goes through
function line(A, m, t) {
  const p = A.point(1), G = A.G, a = A.a, [dx, dy] = dirOf(a); if (!p) return; if (!A.gl || A.gl.act !== m) A.gl = { act: m, r: A.ink.bands.open(FLIGHT, { life: .30, grade: A.tier, more: .26 }), n: 0, p0: { ...p } }; const g = A.gl; A.ink.bands.line(g.r, _p.set(p.x, p.y, p.z), .15 + .015 * A.tier); const l = Math.hypot(p.x - g.p0.x, p.y - g.p0.y); while (g.n < 3 && l > .55 + g.n * .75) { const u = (.35 + g.n * .75) / Math.max(l, .01); A.ink.ring({ x: lerp(g.p0.x, p.x, u), y: lerp(g.p0.y, p.y, u), z: lerp(g.p0.z, p.z, u) }, { x: dx, y: dy * .82, z: .05 }, .12, .50 + .16 * g.n, .22); g.n++; }
  if (t > .47 && !g.tip) { g.tip = 1; A.ink.glint(p, 1.7, { life: .24 }); G.fx.burst(p, 6, { shape: STREAK, c: [1, .86, .56], v: 7, up: .8, g: 3, dir: Math.atan2(dy, dx), spread: .5, s: .035, life: .22 }); }
}
export { moves as GLAIVE, way as clearway }; void damp; void yawTo; void PUFF; void TAU;

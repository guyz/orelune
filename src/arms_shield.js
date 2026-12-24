import * as T from '../vendor/three.module.js';
import { K, V, Q, clamp, lerp, damp, ss, rr, wrap, yawTo, sample, near, polar, axis, DEG } from './arms_kit.js';
import { dust } from './skills_climb.js';
import { STREAK, EMBER } from './fx.js';
// Sword and shield. Two cuts that take turns with the shield, then the shield itself. Held up, it stops what comes from the front and pays with light;
// a blow caught in the first moment throws the one who struck off balance and opens a thrust.
// F: where the face of the shield looks (angle round her, rise). The hand carries it, the wrist turns it.
const G0 = { R: [-62, .33, 1.02, -16, 30], L: [22, .35, 1.07, 8, 84], F: [14, 6] };
const moves = {
  // from over the right shoulder down across: the right foot passes the left one, the shield swings back as the other end of the scale
  sh1: { dur: .50, hit: [.36, .56], mid: .42, next: .60, free: .70, arm: 'shield', w: 'R', keys: [
    K(0, { ...G0 }),
    K(.24, { R: [-124, .36, 1.40, -168, 38], L: [10, .41, 1.12, 4, 85], F: [2, 6], hr: [.02, 0, -.30], sp: [.02, .03, -.22], ch: [-.02, .05, -.44], hd: [-.04, 0, .50], hip: [-.03, .08, -.12], fL: [.03, -.16, 0], fR: [-.04, .22, 0], pt: [.4, 0, 0] }, 'out'),
    K(.35, { R: [-114, .38, 1.38, -158, 30], L: [18, .40, 1.12, 8, 85], F: [10, 6], hr: [.09, 0, .08], sp: [.06, .02, -.16], ch: [.06, .03, -.42], hd: [-.14, 0, .34], hip: [0, -.10, -.18], fL: [.03, .10, 0], fR: [-.02, -.42, 0], pt: [0, .3, 0] }, 'in'),
    K(.47, { R: [0, .53, 1.10, -8, -8], L: [58, .35, 1.08, 36, 80], F: [48, 4], hr: [.11, 0, .28], sp: [.11, 0, .10], ch: [.17, 0, .12], hd: [-.26, 0, -.08], hip: [0, -.21, -.23], fL: [.04, .24, .02], fR: [-.02, -.46, 0], pt: [0, .8, 0] }, 'in'),
    K(.63, { R: [78, .42, .86, 112, -30], L: [88, .35, 1.04, 66, 74], F: [80, 0], hr: [.09, 0, .38], sp: [.09, 0, .30], ch: [.16, -.03, .52], hd: [-.22, 0, -.56], hip: [.03, -.24, -.22], fL: [.04, .30, .03], fR: [-.02, -.48, 0], pt: [0, .95, 0] }, 'out'),
    K(1, { R: [70, .37, .94, 96, -16], L: [74, .34, 1.06, 50, 78], F: [62, 4], hr: [.07, 0, .26], sp: [.07, 0, .20], ch: [.10, 0, .36], hd: [-.16, 0, -.40], hip: [.02, -.16, -.17], fL: [.03, .22, 0], fR: [-.02, -.36, 0], pt: [0, .5, 0] })] },
  // back the other way and upward: hips to the right, the left foot takes the ground in front, the shield closes the door behind the blade
  sh2: { dur: .50, hit: [.32, .54], mid: .38, next: .58, free: .70, arm: 'shield', w: 'R', keys: [
    K(0, { R: [70, .37, .94, 96, -16], L: [74, .34, 1.06, 50, 78], F: [62, 4] }),
    K(.20, { R: [96, .36, .90, 146, -22], L: [94, .33, 1.04, 74, 74], F: [90, 0], hr: [.09, 0, .36], sp: [.09, 0, .30], ch: [.16, 0, .56], hd: [-.22, 0, -.62], hip: [.03, -.08, -.24], fL: [.03, .20, 0], fR: [-.03, -.26, 0], pt: [0, .5, 0] }, 'out'),
    K(.31, { R: [88, .39, .92, 136, -18], L: [80, .35, 1.06, 60, 78], F: [74, 2], hr: [.09, 0, -.04], sp: [.08, 0, .20], ch: [.14, 0, .50], hd: [-.22, 0, -.44], hip: [.02, -.18, -.24], fL: [.04, -.46, 0], fR: [-.05, .08, 0], pt: [.3, 0, 0] }, 'in'),
    K(.42, { R: [-2, .54, 1.12, 8, 6], L: [36, .37, 1.10, 18, 84], F: [30, 5], hr: [.07, 0, -.26], sp: [.05, 0, -.08], ch: [.07, 0, -.04], hd: [-.16, 0, .06], hip: [0, -.25, -.20], fL: [.04, -.50, 0], fR: [-.06, .24, .02], pt: [.8, 0, 0] }, 'in'),
    K(.58, { R: [-92, .47, 1.38, -118, 38], L: [6, .40, 1.12, 0, 86], F: [2, 6], hr: [.04, 0, -.36], sp: [.01, 0, -.28], ch: [-.05, .06, -.46], hd: [-.04, 0, .52], hip: [-.02, -.24, -.15], fL: [.04, -.50, 0], fR: [-.06, .28, .03], pt: [1, 0, 0] }, 'out'),
    K(1, { R: [-88, .40, 1.28, -112, 38], L: [10, .39, 1.10, 2, 86], F: [6, 6], hr: [.04, 0, -.24], sp: [.02, 0, -.18], ch: [0, .03, -.30], hd: [-.06, 0, .36], hip: [-.01, -.15, -.14], fL: [.03, -.36, 0], fR: [-.05, .22, 0], pt: [.5, 0, 0] })] },
  // she folds up behind the shield, stamps, and the whole body goes through it
  sh3: { dur: .66, hit: [.40, .56], mid: .42, next: .76, free: .78, arm: 'shield', w: '', keys: [
    K(0, { R: [-88, .40, 1.28, -112, 38], L: [10, .39, 1.10, 2, 86], F: [6, 6] }),
    K(.25, { R: [-104, .36, 1.02, -146, 4], L: [40, .23, 1.06, 24, 84], F: [18, 8], hr: [.12, 0, .30], sp: [.12, 0, .22], ch: [.18, -.04, .42], hd: [-.28, 0, -.40], hip: [.02, .06, -.27], fL: [.04, -.10, .02], fR: [-.05, .24, 0], pt: [0, .4, 0] }, 'out'),
    K(.36, { R: [-112, .38, 1.00, -152, 0], L: [34, .25, 1.10, 20, 84], F: [12, 8], hr: [.16, 0, -.06], sp: [.14, 0, .12], ch: [.20, -.03, .34], hd: [-.34, 0, -.20], hip: [.02, -.18, -.28], fL: [.05, -.56, 0], fR: [-.05, .26, 0], pt: [.6, 0, 0] }, 'in'),
    K(.45, { R: [-124, .42, .98, -160, -6], L: [4, .52, 1.19, 0, 87], F: [0, 4], hr: [.14, 0, -.32], sp: [.14, 0, -.24], ch: [.20, .02, -.42], hd: [-.34, 0, .60], hip: [0, -.36, -.24], fL: [.05, -.58, 0], fR: [-.06, .34, .03], pt: [1, 0, 0] }, 'in'),
    K(.60, { R: [-126, .43, .96, -164, -8], L: [2, .53, 1.21, 0, 87], F: [-2, 5], hr: [.13, 0, -.36], sp: [.13, 0, -.28], ch: [.18, .03, -.48], hd: [-.32, 0, .68], hip: [0, -.40, -.23], fL: [.05, -.58, 0], fR: [-.05, .24, .02], pt: [1, 0, 0] }, 'out'),
    K(1, { R: [-70, .34, 1.02, -30, 26], L: [18, .37, 1.09, 6, 85], F: [10, 6], hr: [.06, 0, -.10], sp: [.05, 0, -.08], ch: [.08, 0, -.12], hd: [-.14, 0, .16], hip: [0, -.14, -.16], fL: [.04, -.34, 0], fR: [-.05, .18, 0], pt: [.3, 0, 0] })] },
  shguard: { dur: .15, next: 9, free: 9, arm: 'shield', w: '', keys: [
    K(0, { ...G0 }), K(1, { R: [-82, .33, 1.06, -40, 34], L: [5, .42, 1.17, 0, 87], F: [0, 9], hr: [.05, 0, -.14], sp: [.07, 0, -.12], ch: [.11, 0, -.20], hd: [-.18, 0, .36], hip: [0, -.03, -.17], fL: [.04, -.17, 0], fR: [-.06, .16, 0] }, 'out')] },
  // caught in the first moment: the shield opens like a door and takes the blow with it, the sword is already drawn back
  shparry: { dur: .50, next: .34, free: .60, arm: 'shield', w: '', keys: [
    K(0, { R: [-82, .33, 1.06, -40, 34], L: [5, .42, 1.17, 0, 87], F: [0, 9] }),
    K(.18, { R: [-112, .38, 1.22, -20, 8], L: [54, .50, 1.30, 34, 80], F: [46, 14], hr: [.04, 0, .16], sp: [.02, 0, .16], ch: [-.04, .03, .34], hd: [-.06, 0, -.26], hip: [.02, -.10, -.14], fL: [.05, -.32, 0], fR: [-.06, .22, 0], pt: [.4, 0, 0] }, 'snap'),
    K(.45, { R: [-122, .40, 1.20, -14, 4], L: [84, .46, 1.24, 62, 78], F: [78, 10], hr: [.04, 0, .04], sp: [.02, 0, .02], ch: [-.05, .04, .06], hd: [-.06, 0, .0], hip: [.01, -.05, -.18], fL: [.05, -.32, 0], fR: [-.06, .24, 0], pt: [.4, 0, 0] }, 'out'),
    K(1, { R: [-72, .34, 1.04, -20, 28], L: [30, .36, 1.09, 12, 84], F: [22, 6], hip: [0, -.06, -.12], fL: [.04, -.20, 0], fR: [-.05, .16, 0] })] },
  // the answer: one long step and a straight arm
  shcount: { dur: .62, hit: [.27, .46], mid: .30, next: .74, free: .76, arm: 'shield', w: 'R', keys: [
    K(0, { R: [-122, .40, 1.20, -14, 4], L: [84, .46, 1.24, 62, 78], F: [78, 10] }),
    K(.17, { R: [-134, .40, 1.18, -8, 2], L: [16, .46, 1.18, 6, 84], F: [10, 6], hr: [.05, 0, -.40], sp: [.05, 0, -.28], ch: [.04, .04, -.50], hd: [-.10, 0, .80], hip: [-.02, .10, -.22], fL: [.04, -.12, 0], fR: [-.06, .28, 0], pt: [.3, 0, 0] }, 'out'),
    K(.25, { R: [-116, .38, 1.16, -6, 2], L: [30, .44, 1.16, 14, 84], F: [22, 6], hr: [.12, 0, .02], sp: [.09, 0, -.18], ch: [.08, .02, -.44], hd: [-.18, 0, .52], hip: [0, -.16, -.27], fL: [.04, .14, 0], fR: [-.02, -.60, 0], pt: [0, .5, 0] }, 'in'),
    K(.33, { R: [-5, .60, 1.16, -1, 3], L: [104, .42, 1.12, 84, 74], F: [100, 4], hr: [.17, 0, .40], sp: [.15, 0, .28], ch: [.18, 0, .46], hd: [-.34, 0, -.80], hip: [0, -.40, -.36], fL: [.05, .40, .04], fR: [-.02, -.68, 0], pt: [0, 1.1, 0] }, 'in'),
    K(.50, { R: [-3, .62, 1.17, 0, 4], L: [110, .43, 1.12, 90, 72], F: [106, 4], hr: [.18, 0, .44], sp: [.16, 0, .30], ch: [.18, 0, .50], hd: [-.35, 0, -.86], hip: [0, -.44, -.38], fL: [.05, .42, .05], fR: [-.02, -.68, 0], pt: [0, 1.15, 0] }, 'out'),
    K(1, { R: [-46, .38, 1.04, -14, 20], L: [46, .36, 1.08, 26, 82], F: [38, 6], hr: [.08, 0, .10], sp: [.07, 0, .06], ch: [.10, 0, .06], hd: [-.18, 0, -.10], hip: [0, -.18, -.20], fL: [.04, .20, 0], fR: [-.02, -.32, 0], pt: [0, .4, 0] })] },
  // the light is gone: the shield is knocked aside and she stumbles back
  shbreak: { dur: .95, next: .86, free: .90, arm: 'shield', w: '', keys: [
    K(0, { R: [-82, .33, 1.06, -40, 34], L: [5, .42, 1.17, 0, 87], F: [0, 9] }),
    K(.14, { R: [-104, .46, 1.24, -120, 40], L: [92, .46, 1.36, 80, 60], F: [90, 34], hr: [-.12, 0, .10], sp: [-.18, 0, .10], ch: [-.30, 0, .28], hd: [.24, 0, -.10], hip: [0, .20, -.06], fL: [.05, -.14, .06], fR: [-.05, .34, 0], pt: [0, .6, 0] }, 'snap'),
    K(.42, { R: [-96, .42, .92, -120, -20], L: [84, .40, .92, 70, 50], F: [84, -10], hr: [.14, 0, -.06], sp: [.22, 0, -.06], ch: [.32, 0, -.10], hd: [.10, 0, .06], hip: [0, .26, -.30], fL: [.06, .10, 0], fR: [-.06, .46, 0], pt: [.3, 0, 0] }, 'out'),
    K(1, { ...G0, hip: [0, .06, -.10], fL: [.03, -.08, 0], fR: [-.04, .14, 0] }, 'io')] },
  // both off her back: the sword over the right shoulder, the shield round the left side
  shdraw: { dur: .58, arm: 'swap', w: '', keys: [
    K(0, { R: [-150, .20, 1.44, 90, -48], L: [132, .24, 1.16, 60, 70], F: [170, 0], g: [-.36, -.19, 1.04], ax: [-.02, .02, 1] }),
    K(.30, { R: [-160, .20, 1.46, 90, -48], L: [146, .23, 1.18, 60, 76], F: [176, 0], g: [-.24, .04, 1.40], ax: [-.36, .20, .91], ch: [-.10, 0, -.12], sp: [-.05, 0, -.06], hip: [0, .03, -.04] }, 'io'),
    K(.46, { R: [-156, .20, 1.45, 90, -48], L: [140, .25, 1.20, 60, 80], F: [168, 0], g: [-.22, .10, 1.40], ax: [-.34, .05, .94], ch: [-.13, 0, .10], sp: [-.06, 0, .05], hip: [0, .03, -.05] }, 'out'),
    K(.74, { R: [-44, .47, 1.26, -104, 44], L: [30, .44, 1.18, 14, 82], F: [30, 8], g: [-.2, -.2, 1.2], ax: [0, 0, 1], ch: [.14, 0, -.04], sp: [.10, 0, 0], hr: [.06, 0, 0], hd: [-.18, 0, .06], hip: [0, -.06, -.17], fL: [.03, -.24, 0], fR: [-.04, .18, 0] }, 'out'),
    K(1, { ...G0, ch: [.06, 0, -.06], sp: [.05, 0, 0], hip: [0, -.02, -.10], fL: [.03, -.13, 0], fR: [-.04, .12, 0] }, 'io')] },
};
moves.shswap = { ...moves.shdraw, dur: .72, hit: [.52, .66], mid: .54, w: '', keys: [moves.shdraw.keys[0], { ...moves.shdraw.keys[1], t: .22 }, { ...moves.shdraw.keys[2], t: .36 }, { ...moves.sh3.keys[2], t: .47, g: [-.2, -.2, 1.2], ax: [0, 0, 1] }, { ...moves.sh3.keys[3], t: .56 }, { ...moves.sh3.keys[4], t: .70 }, { ...moves.sh3.keys[5], t: 1 }] };

const _p = V(), _z = V(), _y = V(), _x = V(), _f = V(), _g = V(), _m = new T.Matrix4(), CUTS = ['sh1', 'sh2', 'sh3'];
const face = (c, o) => axis([0, 0, 0, c[0], c[1]], o);
const own = m => m && m.kind === 'shield';
// the middle of the shield as it is drawn, k in front of it
function boss(A, k = .1) { const m = A.piece('shield', 'shield'); return m?.visible ? A.at(_g.set(0, -k, 0).applyQuaternion(m.quaternion).add(m.position)) : A.a.shown('chest'); }
function want(A) { // the right mouse button (G.holdGuard, set in main.js), or the attack button kept down
  const G = A.G; if (G.film || G.cine || G.ui.talking || G.ui.menu) return false; return !!G.holdGuard || !!G.holdAttack && (A.press || 0) > .34; }
function raise(A) { const a = A.a, m = a.act, t = m ? m.t / m.dur : 1; if (m && !(own(m) ? m.name !== 'shguard' && m.name !== 'shbreak' && t > Math.min(.86, m.M?.next ?? .7) : m.name === 'roll' ? t > .6 : m.arm === 'swap' ? t > .72 : m.name.startsWith('hurt') ? t > .72 : false)) return; if (a.hop || a.dead) return; A.go('shguard', { hold: true, held: 0, back: 0 }); A.out = 1; A.G.snd.play('shieldup', .7) || A.G.snd.play('equip', .5); }
function bash(A, m, k) { // the shield goes through what is in front of it
  const G = A.G, a = A.a, T_ = A.tier, X = G.magic, fx = Math.sin(a.yawT), fy = -Math.cos(a.yawT); if (!m.air) { m.air = 1; const p = boss(A, .25), u = V(fx, fy * .82, .05); A.ink.ring(p, u, .16, .62 + .06 * T_, .20); X?.wind(a.pos.x + fx, a.pos.y + fy, 2 + .2 * T_, .7, .4); if (T_ > 1) X?.wave(a.pos.x, a.pos.y, a.pos.z, { kind: 'light', yaw: a.yawT, arc: .55, r0: .6, r1: 2.1 + .35 * T_, h: .7, t: .34 }); }
  A.reach(m, { r: 1.55 + .12 * T_, half: 1.05 }, (f, D) => { const o = { x: fx + D.x * .4, y: fy + D.y * .4 }; A.thud(f, k, o, 7, 2, { last: 1, stop: .075, shake: .26, sound: 'shieldbash', vol: .9 }); f.stun?.(.8); A.fly2(f, o, .45); const p = boss(A, .3); G.fx.burst(p, 8, { shape: STREAK, c: [1, .82, .46], v: 6.5, up: 1.6, g: 9, dir: Math.atan2(fy, fx), spread: 1.6, s: .04, life: .26 }); A.ink.flash(p, 1.1); }); }

export default {
  kind: 'shield', icon: 'shield', verbs: ['Two cuts, then a blow with the shield', 'Hold the right mouse button, or keep the attack button down after a cut, to raise the shield. It stops blows from the front and costs light', 'Raise it just before a blow lands: the foe staggers, and your next attack is a thrust'],
  hands: 'RL', grip: .0148, pieces: { sword: 'R', shield: 'own' }, trail: [.52, 1], moves, show: ['sh1', 'sh2', 'sh3'],
  draw: { to: 'shdraw', at: .46, swap: 'shswap', swapAt: .36 },
  rest: { shield: { on: 'chest', p: [.01, .272, -.05], z: [.10, .04, 1], x: [-1, 0, .1] }, sword: { on: 'chest', p: [-.205, .175, .13], z: [.46, .14, -.88], x: [0, 1, .1] } },
  hold: {
    ready: G0, calm: { R: [-70, .30, .84, -34, -42], L: [58, .28, .92, 14, 62], F: [64, 4] }, run: { R: [-92, .34, .90, -152, -14], L: [40, .32, 1.02, 10, 76], F: [36, 6] },
    roll: { R: [-76, .30, .90, -140, -6], L: [30, .30, .96, 10, 80], F: [16, 10] }, hurt: { R: [-88, .38, .94, -110, -8], L: [58, .36, 1.12, 40, 70], F: [54, 8] }, any: { R: [-76, .35, .98, -70, 4], L: [48, .34, 1.02, 20, 78], F: [42, 4] },
  },
  attack(A, ix, iy) {
    const G = A.G, a = A.a, m = a.act, open = A.openT > G.time && A.openF && !A.openF.dead; if (m?.name === 'shguard') { if (!G.holdGuard || G.holdAttack && (A.press || 0) > .10) { a.buf = 0; return; } } else if (want(A) && !(open && (A.press || 0) < .2)) { a.buf = 0; return; }
    if (m?.name === 'shguard') { a.buf = 0; A.calmT = 0; } else if (!A.may()) return; const chain = own(m) && CUTS.includes(m.name) || G.time - (A.sh9 ?? -9) < .36, q = A.face(ix, iy, open ? 6 : 3.7);
    if (open) { const f = A.openF, dx = f.a.pos.x - a.pos.x, dy = f.a.pos.y - a.pos.y; a.yawT = yawTo(dx, dy); q.gap = Math.max(0, Math.hypot(dx, dy) - f.a.r - a.r); A.openT = 0; const act = A.go('shcount', { lunge: clamp((q.gap - .62) * 9.4, 0, 26), end: () => { A.shn = -1; } }); act.foe = f; G.snd.play('rapier', .9) || G.snd.play('bladeswing', 1); G.after(.1, () => { if (a.act === act) G.snd.play('v_great', .5); }); return; }
    const n = A.shn = m?.name === 'shguard' ? 2 : chain ? ((A.shn ?? -1) + 1) % 3 : 0, act = A.go(CUTS[n], { lunge: clamp((q.gap - [.50, .50, .34][n]) * [9.6, 9.6, 8.4][n], q.f ? 0 : 5, 18), end: () => { A.sh9 = G.time; } }); G.after(act.dur * [.32, .28, .34][n], () => { if (a.act !== act) return; if (n < 2) G.snd.play('swordcut', .9) || G.snd.play('bladeswing', .9) || G.snd.play('swing', .8); else { G.snd.play('swing', .9); G.snd.play('land', .3); } });
  },
  during(A, m, t, dt, ix, iy, il) {
    const G = A.G, a = A.a, n = m.name; if (n === 'shguard') {
      m.held += dt; m.back = Math.max(0, (m.back || 0) - dt * 4.2); const sp = 2.3 * Math.min(1, il) * (G.worn?.('speed', 1) ?? 1); a.want.x = damp(a.want.x, ix * sp, 12, dt); a.want.y = damp(a.want.y, iy * sp, 12, dt);
      const by = G.time - G.mouse.t < 1.2 && G.holdMouse !== false, f = A.pick(null, 9, 7); let dir = a.yawT ?? a.yaw; if (by) { const p = G.aim(); dir = yawTo(p.x - a.pos.x, p.y - a.pos.y); } else if (f) dir = yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y); else if (il > .2) dir = yawTo(ix, iy); a.yawT = dir; G.turn(a, dir, 13, dt);
      { const b = m.back, k = m.keys[1]; k.L = [5 + 4 * b, .42 - .17 * b, 1.17 + .03 * b, 0, 87 - 10 * b]; k.F = [0, 9 + 16 * b]; k.hip = [0, -.03 + .17 * b, -.17 - .08 * b]; k.ch = [.11 - .24 * b, 0, -.20 + .14 * b]; k.hd = [-.18 + .16 * b, 0, .36 - .10 * b]; k.fR = [-.06, .16 + .12 * b, 0]; } if (G.fighting) G.save.lt = Math.max(0, G.save.lt - dt * 2.2); // no light comes back in a fight while she hides behind it
      if (!want(A)) { a.act = null; A.shn = -1; } return; }
    if (n === 'shbreak') { const k = 3.2 * Math.exp(-(((t - .18) / .14) ** 2)); a.want.set(-Math.sin(a.yaw) * k, Math.cos(a.yaw) * k, 0); return; }
    if (n === 'shparry') { a.want.multiplyScalar(Math.exp(-10 * dt)); if (A.openF && !A.openF.dead) { a.yawT = yawTo(A.openF.a.pos.x - a.pos.x, A.openF.a.pos.y - a.pos.y); G.turn(a, a.yawT, 16, dt); } A.leave(m, t, il); return; }
    A.lunge(m, t, dt, n === 'shcount' ? .10 : .13); const fx = Math.sin(a.yawT), fy = -Math.cos(a.yawT); if (t > (n === 'sh3' ? .36 : .33) && !m.foot) { m.foot = 1; dust(G, a.pos.x + fx * .6, a.pos.y + fy * .6, a.pos.z, m.lunge > 8 || n === 'sh3' ? 5 : 2, 1.4, { s: .07, s1: .18, life: .4 }); }
    if (n === 'sh3') { if (t > m.hit[0] && t < m.hit[1] + .03) bash(A, m, 1.25); }
    else if (n === 'shcount') { if (t > m.hit[0] && t < m.hit[1]) { if (!m.air) { m.air = 1; const p = A.point(.7) || a.shown('chest'); A.ink.ring(p, V(fx, fy * .82, .05), .10, .55, .22); G.magic?.wind(a.pos.x + fx, a.pos.y + fy, 2.2, .8, .4); } A.reach(m, { r: 1.95, half: .55 }, (f, D) => { const T_ = A.tier, c = f.center(); A.slash(f, 3.0, D, 5, 3, { rot: Math.atan2(fy * .82, fx), stop: .11, shake: .34, last: 1, crit: .35 }); f.stun?.(.7); G.magic?.play('sparkburst', c.x, c.y, c.z, { s: 1.1 + .12 * T_, rot: Math.atan2(fy * .82, fx) }); G.magic?.punch(.16, .28); A.ink.lamp(c.x, c.y - .4, c.z, 5, [1, .72, .36], 1.6, .3); if (T_ > 1) A.scar(c, fx, fy, 1.3 + .1 * T_, .26); }); } }
    else if (CUTS.includes(n) && t > m.hit[0] - .02 && t < m.hit[1] + .03) A.reach(m, { r: 1.95, half: 1.35 }, (f, D) => A.slash(f, .92, D, 1.5, .8, { rot: n === 'sh1' ? -.65 : .5, stop: .045, shake: .14 }));
    A.leave(m, t, il);
  },
  strike(A, m, t, dt) { // changing to it in a fight is a blow with the shield
    const G = A.G, a = A.a, f = m.f; if (f && !f.dead && t < m.hit[0]) a.yawT = yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y); const k = clamp((m.gap - .34) * 9, 0, 15) * Math.exp(-(((t - m.M.mid + .04) / .11) ** 2)); a.want.set(Math.sin(a.yawT) * k, -Math.cos(a.yawT) * k, 0); G.turn(a, a.yawT, 22, dt); if (t > m.hit[0] && t < m.hit[1]) bash(A, m, .8); if (t > .80 && G.inp && Math.hypot(G.inp.x, G.inp.y) > .1) A.stopAct();
  },
  tick(A, dt, seen) {
    const G = A.G, a = A.a; A.press = G.holdAttack ? (A.press || 0) + dt : 0; if (!seen) { A.raised = 0; return; } const m = a.act; if (m?.name === 'shguard') A.raised = Math.min(1, A.raised + dt / .07); else { A.raised = Math.max(0, A.raised - dt / .12); if (G.playing && !G.film && !G.cine && !G.ui.talking && !G.ui.menu && want(A)) raise(A); }
    if (A.openT > G.time && A.openF && !A.openF.dead && Math.random() < dt * 22) { const h = A.point(1); if (h) G.fx.one(h.x + rr(-.05, .05), h.y, h.z + rr(-.05, .05), { shape: EMBER, c: [1, .78, .40], s: rr(.04, .07), s1: 0, life: .3, vz: .4 }); }
  },
  harm(A, d, dir, kb, o) {
    const G = A.G, a = A.a, m = a.act, X = G.magic; if (m?.name === 'shparry' && m.t < .3) return false; if (m?.name !== 'shguard') return; const s = o?.from, at = s?.a?.pos || (s && isFinite(s.x) && isFinite(s.y) ? s : null), q = at ? wrap(yawTo(at.x - a.pos.x, at.y - a.pos.y) - a.yaw) : wrap(yawTo(-dir.x, -dir.y) - a.yaw); if (Math.abs(q) > 1.4) return;
    const foe = s?.a ? s : s?.from?.a ? s.from : null, l = Math.hypot(dir.x, dir.y) || 1, ux = dir.x / l, uy = dir.y / l, c = boss(A, .12), T_ = A.tier; G.fightT = 5; A.calmT = 0;
    if (m.held <= .18) { // the last moment
      a.inv = Math.max(a.inv, .5); G.save.lt = Math.min(G.maxLt, G.save.lt + 10); A.openT = G.time + 1.5; A.openF = foe; A.shn = -1; A.go('shparry', {}); G.slow = Math.max(G.slow || 0, .30); G.stop = Math.max(G.stop, .09); G.snd.play('catch', 1) || G.snd.play('parry', 1); G.shake(.22); X?.kick(ux, uy, .35); X?.punch(.16, .3); X?.warp(c.x, c.y, c.z, 2.4, .9, .35); X?.light(c.x, c.y, c.z, 6.5, [1, .82, .50], 1.7, .4);
      A.ink.flash(c, 1.35); A.ink.ring(c, V(-ux, -uy * .82, .1), .2, 1.25 + .1 * T_, .30); A.ink.ring(c, V(-ux, -uy * .82, .1), .1, .75, .22, { t: -.04 }); A.ink.glint(c, 2.2, { life: .34 }); G.fx.burst(c, 16 + 3 * T_, { shape: STREAK, c: [1, .86, .52], v: 8, up: 3, g: 9, dir: Math.atan2(-uy, -ux), spread: 2.2, s: .05, life: .36, drag: 2 }); G.ui.number(a.shown('head', V(0, 0, .3)), 'Perfect catch', 'dodge');
      if (foe && !foe.dead) { foe.stun?.(1.5); foe.a.kb?.set(-ux * 5, -uy * 5, 0); if (foe.D?.boss) foe.cd = Math.max(foe.cd || 0, 1.2); X?.status?.(foe, 'stunned', 1.3); } if (T_ > 2) X?.wave(a.pos.x, a.pos.y, a.pos.z, { kind: 'light', yaw: a.yaw, arc: 1.1, r0: .5, r1: 3 + .4 * T_, h: .9, t: .4 }); G.calling?.tell('caught', foe, true, d); G.gifts?.caught?.(s, d); return false; }
    const cost = 4 + d * .34; if (G.save.lt < cost) { // nothing left to hold it with
      G.save.lt = 0; A.raised = 0; A.go('shbreak', {}); G.snd.play('guardbreak', 1); G.shake(.4); X?.kick(ux, uy, .5); A.ink.flash(c, 1.5); A.ink.chips(c, 9, [.50, .34, .22], { v: 4, up: 3, s: .06, dir: Math.atan2(uy, ux), spread: 2 }); G.ui.number(a.shown('head', V(0, 0, .3)), 'No light left', 'bad'); G.calling?.tell('caught', foe, false, d); return Math.max(1, Math.round(d * .4)); }
    G.save.lt -= cost; m.back = Math.min(1.3, .7 + d * .018); a.inv = Math.max(a.inv, .16); a.kb.set(ux * (2 + kb * .45), uy * (2 + kb * .45), 0); G.stop = Math.max(G.stop, .035); { const v = .75 + Math.min(.4, d * .01); G.snd.play(A.worn3.shield === 'gate' ? 'guardwood' : 'guardmetal', v) || G.snd.play('block', v); } G.shake(.10 + Math.min(.16, d * .004)); X?.kick(ux, uy, .18); A.ink.flash(c, .8); A.ink.ring(c, V(-ux, -uy * .82, .1), .14, .52, .16); A.ink.lamp(c.x, c.y - .3, c.z, 3, [1, .74, .40], .8, .2); G.fx.burst(c, 8, { shape: STREAK, c: [1, .82, .46], v: 6, up: 2.2, g: 10, dir: Math.atan2(-uy, -ux), spread: 1.9, s: .04, life: .28, drag: 2 }); dust(G, a.pos.x, a.pos.y, a.pos.z, 3, 1.3, { dir: Math.atan2(uy, ux), spread: 1, s: .06, s1: .16, life: .35 }); G.calling?.tell('caught', foe, false, d); return false;
  },
  steady(A, d) { const n = A.a.act?.name; return n === 'shbreak' || n === 'shcount'; },
  place(A, base, dt, seen) { // the hand carries it, but its face looks where the pose says
    const m = A.piece('shield', 'shield'), a = A.a; if (!m || !seen) { A.shF = null; return; } const H = this.hold, act = a.act; let c; if (act?.keys[0].F && act.arm) c = sample(act, 'F'); else if (act) c = (H[act.name] || (own(act) ? H.ready : H.any)).F || H.any.F; else { c = [...H.ready.F]; const g = 1 - (A.guard || 0), r = ss(2.6, 4.2, Math.hypot(a.vel.x, a.vel.y) / a.scale) * a.gw; for (let i = 0; i < 2; i++) c[i] = lerp(lerp(c[i], H.calm.F[i], g), H.run.F[i], r); }
    const f = face(c, _f); A.shF ||= f.clone(); A.shF.lerp(f, 1 - Math.exp(-(act ? 30 : 14) * dt)).normalize(); A.shaft('L', _p, _z, _y); _f.copy(A.shF); const an = _f.angleTo(_y); if (an > 1.15) _f.copy(_y).lerp(A.shF, 1.15 / an).normalize(); _f.addScaledVector(_z, -_f.dot(_z)); if (_f.lengthSq() < 1e-4) _f.copy(_y); _f.normalize(); _y.copy(_f).negate(); m.position.copy(_p); m.quaternion.setFromRotationMatrix(_m.makeBasis(_x.crossVectors(_y, _z), _y, _z)); m.visible = true;
  },
  clear(A) { A.openT = 0; A.openF = null; A.shn = -1; A.press = 0; A.raised = 0; if (A.a.act?.name === 'shguard') A.a.act = null; },
};

// The bodies of the six great beasts: how each stands, strikes, tires and lies down. The skeletons and their walk come from the first game, the models and the poses are their own.
// A pose is told with the names of the first game (hip, hr, ch, hd ...). Ours on top: rot (the whole body turns round itself), tl (tail: up, to the side), dp (how deep it has sunk, 0 to 1).
import { Actor, MOVES, TOOL, clamp, lerp, ss, damp } from '../../../../rig.js';
import { pack } from '../../../../load.js';
import { LEAN } from '../../../../shelf.js';
const { V, Q, E, eul } = TOOL, TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), NEW = ['rot', 'tl', 'dp'], UNIT = { glass: 1, lit: 1 };
// phones take the lighter copy of a model, like all pieces of our own lands
export const path = n => 'more/tidebeasts_' + n; // pack() takes the lighter copy on a phone by itself
// a beast that lives in a folder of its own (own and file in beasts.js) brings its model from there, and puts its poses into MORE: { DO, OPEN, LIE, lean }
export const MORE = {}, load = async (n, D) => pack(path(D?.file ? D.file.replace('beast_', '') : n));
const old = n => MOVES[n]?.keys || [], pose = (n, i) => { const { t, e, ...p } = old(n).at(i) || {}; void t; void e; return p; };
// a movement of the first game with its blow moved to another moment: hit is where it lies in the old one, w seconds until it, d seconds in all
const fit = (n, hit, w, d) => old(n).map(({ t, e, ...p }) => [t < hit ? t / hit * w : w + (t - hit) / (1 - hit) * (d - w), p, e]);
const all = (n, d) => old(n).map(({ t, e, ...p }) => [t * d, p, e]);
// The poses borrow from the first game, and it brings the movements of an animal only together with its land. So the table is made when the first body of a kind is
function poses() {
// ---------- the vixen: a fox's skeleton ----------
const VX = {
  sit: { hip: [0, .06, -.13], hr: [-.40, 0, 0], sp: [.06, 0, 0], ch: [.16, 0, 0], hd: [.20, 0, 0], HR: [0, -.10, 0], HL: [0, -.10, 0], FR: [0, .03, 0], FL: [0, .03, 0], tl: [.3, .7] },
  low: { hip: [0, .10, -.15], hr: [.05, 0, 0], ch: [.10, 0, 0], hd: [-.10, 0, 0], tl: [-.25, 0] },
  lie: { hip: [0, .02, -.29], hr: [0, .05, .06], ch: [.05, 0, .16], hd: [.30, .10, .45], FR: [.03, -.17, 0], FL: [-.05, -.22, 0], HR: [.02, -.12, 0], HL: [-.06, -.10, 0], tl: [-.35, 1.3] },
  open: { hip: [0, .04, -.08], hr: [.04, 0, 0], ch: [.12, 0, 0], hd: [.42, 0, 0], tl: [-.45, .2] },
};
// ---------- the bellwether: a ram's skeleton ----------
const BW = {
  graze: { hip: [0, .02, -.04], ch: [.16, 0, 0], hd: [1.05, 0, .10] }, open: { hip: [0, .10, -.16], hr: [-.14, 0, 0], ch: [.12, 0, 0], hd: [.72, .10, 0], fR: [.05, -.04, 0], fL: [.05, -.08, 0] },
  lie: { hip: [0, .02, -.47], hr: [.02, .05, 0], ch: [.05, 0, .08], hd: [.42, .10, .20], FR: [-.02, -.24, 0], FL: [.02, -.30, 0], HR: [-.06, -.20, 0], HL: [.06, -.16, 0] },
};
// ---------- the sunken acre: a mudback's skeleton ----------
const AC = { sunk: { ...pose('sink', -1), dp: [.55] }, open: { hip: [0, .02, -.17], hr: [.03, 0, 0], hd: [.10, 0, 0], jw: [.42], ey: [.55], sc: [.9], ft: [0] }, lie: { hip: [0, .02, -.30], hr: [.03, 0, .04], hd: [.12, .06, .05], jw: [.06], ey: [1], sc: [-.1], FR: [.12, -.10, 0], FL: [.12, -.06, 0], HR: [.10, .06, 0], HL: [.10, .06, 0] } };
// ---------- old clinker: a shardback's skeleton ----------
const CL = { open: { hip: [0, .02, -.16], hr: [.03, 0, 0], ch: [.10, 0, 0], hd: [.30, .06, 0], jaw: .32, tx: -.3, glass: .8 }, lie: { hip: [0, .02, -.27], hr: [.02, .06, .05], sp: [0, 0, .06], ch: [.10, 0, .10], hd: [.34, .10, .16], jaw: .05, tx: -.4, tz: .8, glass: .62, FR: [.10, -.12, 0], FL: [.10, -.06, 0], HR: [.10, .08, 0], HL: [.10, .04, 0] } };
// ---------- the last tenant: a hullback's skeleton ----------
const TN = { up: pose('hullwake', 4), hid: pose('hullwake', 0), open: { hip: [0, .10, -.26], hr: [.05, 0, 0], hs: [.05, .05, -.06], cR: [-.25, .1, -.32], cL: [.25, .1, -.32], wR: [.3, 0, 0], wL: [.3, 0, 0], jw: [.35, .4], ey: [.2, -.4] }, lie: pose('hullfall', -1) };
// ---------- the moth hart: a nightstag's skeleton ----------
const HT = {
  open: { hip: [0, .06, -.18], hr: [.03, 0, 0], nk: [.95, .1, .15], hd: [.40, 0, .05], er: [.5], FR: [.10, -.06, 0], FL: [.10, .04, 0], HR: [.06, 0, 0], HL: [.06, 0, 0] },
  lie: { hip: [0, .02, -1.18], hr: [.02, .10, .06], ch: [.02, 0, .10], nk: [.30, .1, .45], hd: [.35, .05, .30], er: [.2], FR: [.10, -.34, 0], FL: [.02, -.40, 0], HR: [.18, -.36, .02], HL: [.10, -.30, .02] },
  rear: { hip: [0, .02, .03], hr: [-.90, 0, 0], sp: [-.10, 0, 0], ch: [-.06, 0, 0], nk: [.34, 0, 0], hd: [.38, 0, 0], er: [.8], lf: [1, 0], FR: [.02, -.10, .46], FL: [.02, .06, .62], HR: [.06, .06, 0], HL: [.06, -.10, 0] },
};
// what each does for every act of hunt.js: a list of [second, pose, how it gets there]. w is the moment of the blow, d the whole length
const DO = {
  vixen: {
    still: (w, d) => [[0, VX.sit], [d * .5, { ...VX.sit, ch: [.18, 0, 0], hd: [.18, .05, .25] }], [d, VX.sit]],
    wake: () => [[0, VX.sit], [.45, { ...VX.sit, hd: [.02, 0, .1] }, 'out'], [1.0, { hip: [0, .08, -.07], ch: [.10, 0, 0], hd: [.46, 0, 0], tl: [.1, 0] }], [1.35, { hip: [0, .03, .02], hr: [-.06, 0, 0], ch: [-.16, 0, 0], hd: [-.80, 0, .05], tl: [.5, 0] }, 'back'], [1.85, { hip: [0, .03, .02], hr: [-.06, 0, 0], ch: [-.15, 0, 0], hd: [-.76, 0, -.05], tl: [.5, 0] }], [2.2, {}]],
    claw: (w, d) => [[0, {}], [w * .5, { hip: [0, .10, -.06], hr: [-.22, 0, -.12], ch: [-.10, 0, -.20], hd: [-.02, 0, .25], FR: [-.06, -.02, .24], tl: [.2, -.4] }, 'out'], [w * .93, { hip: [0, .12, -.05], hr: [-.30, -.05, -.16], ch: [-.14, 0, -.28], hd: [.04, 0, .36], FR: [-.15, .02, .36], tl: [.3, -.6] }], [w + .05, { hip: [0, -.15, -.05], hr: [.06, 0, .14], ch: [.12, 0, .26], hd: [.16, 0, -.18], FR: [.20, -.32, .05], FL: [0, -.05, 0], tl: [-.1, .8] }, 'in'], [w + .20, { hip: [0, -.13, -.07], hr: [.08, 0, .18], ch: [.12, 0, .32], hd: [.12, 0, -.24], FR: [.24, -.22, 0], tl: [-.1, .6] }, 'out'], [d, {}]],
    crouch: (w, d) => [[0, {}], [d * .55, VX.low, 'out'], [d, { ...VX.low, hip: [0, .15, -.18], tl: [-.2, .35] }]],
    leapt: () => [[0, VX.low], [.09, { hip: [0, -.06, .05], hr: [-.42, 0, 0], ch: [-.12, 0, 0], hd: [.10, 0, 0], fR: [0, -.10, .14], fL: [0, .20, .02], tl: [-.5, 0] }, 'out'], [.30, { hr: [-.04, 0, 0], ch: [-.04, 0, 0], hd: [.10, 0, 0], fR: [0, -.27, .22], fL: [0, .26, .20], tl: [.1, 0] }], [.50, { hr: [.36, 0, 0], ch: [.06, 0, 0], hd: [-.05, 0, 0], fR: [0, -.24, .05], fL: [0, .12, .24], tl: [.6, 0] }], [.60, { hip: [0, -.06, -.17], hr: [.16, 0, 0], ch: [.18, 0, 0], hd: [-.12, 0, 0], fR: [0, -.12, 0], fL: [0, -.06, 0], tl: [.5, 0] }, 'in'], [.80, { hip: [0, -.02, -.09], hr: [.04, 0, 0], hd: [.05, 0, 0], tl: [.1, .2] }, 'out'], [1.06, {}]],
    // the tail goes up and back, then she turns once round herself and the lantern flies out
    swing: (w, d) => [[0, {}], [w * .45, { hip: [0, .04, -.07], hr: [0, 0, -.22], ch: [.05, 0, -.25], hd: [0, 0, .40], tl: [.75, -1.0], rot: [-.25] }, 'out'], [w * .84, { hip: [0, .05, -.10], hr: [0, 0, -.30], ch: [.06, 0, -.30], hd: [0, 0, .50], tl: [.55, -1.35], rot: [-.40] }], [w + .10, { hip: [0, -.02, -.08], hr: [0, .08, .10], ch: [.04, 0, .20], hd: [.05, 0, .20], tl: [-.38, .30], rot: [TAU * .62] }, 'in'], [w + .30, { hip: [0, 0, -.07], hr: [0, .05, .16], ch: [.04, 0, .20], hd: [.05, 0, .10], tl: [-.30, .55], rot: [TAU] }, 'out'], [d, { rot: [TAU] }]],
    shake: (w, d) => [[0, {}], [.35, { hip: [0, .04, -.05], ch: [.08, 0, 0], hd: [.30, 0, 0], tl: [.6, 0] }, 'out'], ...[.5, .62, .74, .86, .98, 1.10].map((t, i) => [t, { hip: [(i % 2 ? .02 : -.02), .04, -.05], hr: [0, i % 2 ? .10 : -.10, i % 2 ? .08 : -.08], ch: [.08, 0, i % 2 ? -.16 : .16], hd: [.22, i % 2 ? .3 : -.3, i % 2 ? .22 : -.22], tl: [.75, i % 2 ? .9 : -.9] }]), [d, {}]],
    pant: (w, d) => [[0, {}], [.25, VX.open, 'out'], ...[.55, .85, 1.15, 1.45].filter(t => t < d - .2).map((t, i) => [t, { ...VX.open, ch: [i % 2 ? .12 : .20, 0, 0], hip: [0, .04, i % 2 ? -.08 : -.10] }]), [d, {}]],
  },
  bellwether: {
    still: (w, d) => [[0, BW.graze], [d * .3, { ...BW.graze, hd: [1.10, 0, -.12] }], [d * .6, { ...BW.graze, hd: [1.0, 0, -.05] }], [d, BW.graze]],
    wake: () => [[0, BW.graze], [.5, { hd: [.35, 0, .2] }, 'out'], [.85, { hd: [.30, 0, .1], hip: [0, .05, -.04] }], [1.2, { hd: [-.95, 0, .05], ch: [-.16, 0, 0], hr: [-.05, 0, 0], hip: [0, -.03, .02] }, 'back'], [1.75, { hd: [-1.0, .06, -.05], ch: [-.16, 0, 0], hr: [-.05, 0, 0], hip: [0, -.03, .02] }], [2.2, {}]],
    // the horn goes to one side, then across and back
    hook: (w, d) => [[0, {}], [w * .5, { hip: [0, .10, -.06], hr: [0, 0, -.10], ch: [.14, 0, -.24], hd: [.62, -.35, -.35] }, 'out'], [w * .92, { hip: [0, .13, -.08], hr: [0, 0, -.14], ch: [.16, 0, -.32], hd: [.74, -.45, -.50] }], [w + .05, { hip: [0, -.16, -.03], hr: [-.05, 0, .14], ch: [-.06, 0, .34], hd: [.10, .45, .70], fR: [0, -.10, 0] }, 'in'], [w + .24, { hip: [0, -.12, -.03], hr: [-.04, 0, -.08], ch: [-.02, 0, -.24], hd: [.05, -.35, -.55], fR: [0, -.08, 0] }, 'io'], [d, {}]],
    kick: (w, d) => [[0, {}], [w * .6, { hip: [0, -.04, -.10], hr: [-.05, 0, 0], ch: [.12, 0, 0], hd: [.35, 0, .6] }, 'out'], [w * .88, { hip: [0, -.08, -.05], hr: [.12, 0, 0], ch: [-.05, 0, 0], hd: [.40, 0, .5], fL: [0, -.06, .08] }], [w + .03, { hip: [0, -.16, .20], hr: [.50, 0, 0], ch: [-.32, 0, 0], hd: [.10, 0, .2], fL: [0, .62, .62], fR: [0, .05, 0] }, 'in'], [w + .20, { hip: [0, -.12, .14], hr: [.40, 0, 0], ch: [-.26, 0, 0], hd: [.10, 0, .1], fL: [0, .34, .36] }, 'out'], [w + .38, { hip: [0, 0, -.08], hr: [-.04, 0, 0] }, 'in'], [d, {}]],
    paw: (w, d) => all('rampaw', d), rush: () => [[0, pose('ramrush', 0)], [.4, pose('ramrush', 0)]],
    skid: (w, d) => [[0, pose('ramrush', 0)], [.12, { hip: [0, .20, -.14], hr: [-.16, 0, .10], ch: [-.05, 0, 0], hd: [-.10, 0, .1], fR: [.04, -.30, 0], fL: [.04, -.22, 0] }, 'out'], [d * .75, { hip: [0, .16, -.12], hr: [-.13, 0, .06], hd: [0, 0, .05], fR: [.04, -.24, 0], fL: [.04, -.18, 0] }], [d, {}]],
    dazed: (w, d) => [...all('ramdazed', 1.7).slice(0, -1), [1.75, pose('ramdazed', -1)], [d - .5, { ...pose('ramdazed', -1), hd: [.55, -.06, .06] }], [d, {}]],
    // the head swings, and the bell strikes at .95 and then every .85 seconds
    toll: (w, d) => { const n = Math.round((d - .9) / .85), L = [[0, {}], [.4, { hip: [0, .06, .02], hr: [-.05, 0, 0], ch: [-.10, 0, 0], hd: [-.10, 0, 0] }, 'out']]; for (let i = 0; i < n; i++) { const t = .95 + i * .85, s = i % 2 ? 1 : -1; L.push([t - .32, { hip: [0, .10, .03], hr: [-.09, 0, 0], ch: [-.16, 0, 0], hd: [-.62, s * .15, s * .12] }, 'out'], [t, { hip: [0, -.06, -.05], hr: [.02, 0, 0], ch: [.10, 0, 0], hd: [.42, 0, 0] }, 'in']); } L.push([d, {}]); return L; },
    pound: (w, d) => [[0, {}], [.34, { hip: [0, .10, -.12], hr: [-.06, 0, 0], ch: [.10, 0, 0], hd: [.2, 0, 0] }, 'out'], [.62, { hip: [0, .10, .06], hr: [-.55, 0, 0], ch: [-.10, 0, 0], hd: [.10, .2, 0], fR: [0, -.02, .45] }, 'out'], [.74, { hip: [0, .10, .07], hr: [-.60, 0, 0], ch: [-.12, 0, 0], hd: [0, .25, 0], fR: [0, 0, .50] }], [.86, { hip: [0, -.16, -.12], hr: [.14, 0, 0], ch: [.22, 0, 0], hd: [.85, .3, 0], fR: [0, -.18, 0] }, 'in'], [1.06, { hip: [0, -.12, -.10], hr: [.10, 0, 0], ch: [.18, 0, 0], hd: [.75, .2, 0], fR: [0, -.16, 0] }, 'out'], [d, {}]],
  },
  acre: {
    still: (w, d) => [[0, AC.sunk], [d * .5, { ...AC.sunk, ey: [.4] }], [d, AC.sunk]],
    wake: () => [[0, AC.sunk], [.35, { ...AC.sunk, hip: [0, .02, -.62] }], [.80, { hip: [0, -.04, .12], hr: [-.15, 0, 0], hd: [-.18, 0, 0], jw: [.25], sc: [1.0], dp: [0] }, 'out'], [1.0, { hip: [0, 0, -.06], hr: [.03, 0, 0], sc: [.5] }, 'in'], [1.25, { hip: [0, .10, -.04], hr: [-.12, 0, 0], hd: [-.22, 0, 0], jw: [.05], sc: [1.4] }], [1.5, { hip: [0, .06, .02], hr: [-.18, 0, 0], hd: [-.30, 0, 0], jw: [1.0], sc: [.9], ey: [.5] }, 'out'], [1.9, { hip: [0, .06, .02], hr: [-.16, 0, 0], hd: [-.28, 0, 0], jw: [.9], sc: [1.1], ey: [.5] }], [2.2, {}]],
    tongue: (w, d) => fit('tongue', .40, w, d), squat: (w, d) => [[0, {}], [d * .7, { hip: [0, .12, -.17], hr: [-.14, 0, 0], hd: [-.14, 0, 0], sc: [.9], ey: [.2] }, 'out'], [d, { hip: [0, .14, -.20], hr: [-.18, 0, 0], hd: [-.18, 0, 0], sc: [1.1], ey: [.35] }]],
    jump: () => { const L = old('leapslam').slice(3).map(({ t, e, ...p }) => [(t - .35) / .28 * .70 + .02, p, e]).filter(q => q[0] < 1.3); return [[0, { hip: [0, .14, -.20], hr: [-.18, 0, 0], hd: [-.18, 0, 0], sc: [1.1], ey: [.35] }], ...L.map(([t, p, e]) => [Math.max(.06, t), { ...p, dp: [0] }, e]), [1.4, {}]]; },
    sink: (w, d) => [[0, {}], [.30, { hip: [0, 0, .04], hd: [-.10, 0, 0], sc: [.8] }, 'out'], [.72, { ...AC.sunk, dp: [.7] }, 'in'], [d, { ...AC.sunk, dp: [1] }]], under: () => [[0, { ...AC.sunk, dp: [1] }], [1, { ...AC.sunk, dp: [1] }]],
    surface: (w, d) => [[0, { ...AC.sunk, dp: [1] }], [.16, { hip: [0, -.05, .34], hr: [-.42, 0, .05], ch: [-.10, 0, 0], hd: [-.10, .06, 0], jw: [.9], sc: [1.0], ft: [.8], FR: [.10, -.14, .12], FL: [.10, -.14, .12], dp: [0] }, 'out'], [.42, { hip: [0, -.08, -.14], hr: [.05, 0, 0], hd: [.10, 0, 0], jw: [.35], ey: [.9] }, 'in'], [.60, { hip: [0, -.04, -.04], hd: [-.04, 0, 0], jw: [.2] }, 'out'], [d, AC.open]],
    swallow: (w, d) => [[0, {}], [.45, { hip: [0, .08, -.08], hr: [-.06, 0, 0], hd: [.10, 0, 0], sc: [1.5], ey: [.6] }, 'out'], [.80, { hip: [0, .12, -.11], hr: [-.12, 0, 0], hd: [.02, 0, 0], sc: [2.0], ey: [.9] }], [.98, { hip: [0, .02, .08], hr: [-.34, 0, 0], hd: [-.34, 0, 0], jw: [1.1], sc: [.2], ey: [1] }, 'in'], [1.35, { hip: [0, .02, .05], hr: [-.28, 0, 0], hd: [-.30, 0, 0], jw: [.95], sc: [.1], ey: [.8] }, 'out'], [d, {}]],
  },
  clinker: {
    still: (w, d) => [[0, { ball: 1 }], [d, { ball: 1 }]], wake: () => [[0, { ball: 1 }], [.35, { ball: 1, shake: .4 }], [.75, { ball: 1, shake: 1 }], [1.05, { hip: [0, -.02, -.10], hr: [.04, 0, 0], ch: [.10, 0, 0], hd: [.14, 0, 0], glass: 1.1 }, 'in'], [1.40, { hip: [0, .06, .03], hr: [-.16, 0, 0], ch: [-.12, 0, 0], hd: [-.40, 0, 0], jaw: .8, tx: .5, glass: 1.35 }, 'out'], [1.85, { hip: [0, .06, .03], hr: [-.14, 0, 0], ch: [-.12, 0, 0], hd: [-.36, 0, .1], jaw: .7, tx: .5, glass: 1.3 }], [2.2, {}]],
    snap9: (w, d) => fit('snap', .42, w, d), slap9: (w, d) => [[0, {}], [w * .55, { hip: [0, .02, -.03], hr: [0, 0, -.22], sp: [0, 0, -.12], ch: [0, 0, -.12], hd: [0, 0, .5], tx: .45, tz: -2.4, glass: 1.12 }, 'out'], [w * .92, { hip: [0, .02, -.04], hr: [0, 0, -.30], sp: [0, 0, -.16], ch: [0, 0, -.14], hd: [0, 0, .6], tx: .5, tz: -3.0, glass: 1.15 }], [w + .06, { hip: [0, 0, -.02], hr: [0, .05, .42], sp: [0, 0, .20], ch: [0, 0, .16], hd: [0, 0, -.2], tx: .02, tz: 3.2 }, 'in'], [w + .24, { hip: [0, 0, -.02], hr: [0, .03, .50], sp: [0, 0, .22], ch: [0, 0, .16], hd: [0, 0, -.3], tx: .02, tz: 2.6 }, 'out'], [d, {}]],
    curl: (w, d) => all('curl', d), uncurl: (w, d) => all('uncurl', d).map((q, i) => i ? q : [0, { ball: 1 }]),
    shed: (w, d) => [[0, {}], [.32, { hip: [0, .02, -.10], hr: [.02, 0, 0], ch: [.10, 0, 0], hd: [.22, 0, 0], glass: 1.2, shake: .5 }, 'out'], [.68, { hip: [0, .02, -.08], ch: [.06, 0, 0], hd: [.15, 0, 0], glass: 1.45, shake: 1.7 }], [.77, { hip: [0, 0, .06], hr: [-.05, 0, 0], ch: [-.12, 0, 0], hd: [-.25, 0, 0], glass: .22, jaw: .6, tx: .4, shake: 1 }, 'lin'], [d, { glass: .3 }]],
    glow: (w, d) => [[0, {}], [.4, { hip: [0, .06, -.08], hr: [-.02, 0, 0], ch: [.08, 0, 0], hd: [.24, 0, 0], tx: .5, glass: 1.2, shake: .2 }, 'out'], [1.1, { hip: [0, .08, -.10], hr: [-.03, 0, 0], ch: [.10, 0, 0], hd: [.28, 0, 0], tx: .8, glass: 1.35, shake: .7 }], [d, { hip: [0, .02, -.05], ch: [-.04, 0, 0], hd: [-.22, 0, 0], jaw: 1.0, tx: .7, glass: 1.4, shake: .3 }, 'in']],
    beam: (w, d) => [[0, { hip: [0, .02, -.05], ch: [-.04, 0, 0], hd: [-.22, 0, 0], jaw: 1.0, tx: .7, glass: 1.4, shake: .3 }], [d, { hip: [0, .03, -.06], ch: [-.04, 0, 0], hd: [-.20, 0, 0], jaw: 1.0, tx: .7, glass: 1.4, shake: .35 }]],
  },
  tenant: {
    still: (w, d) => [[0, TN.hid], [d * .5, { ...TN.hid, hs: [.11, 0, -.205, -.46] }], [d, TN.hid]], wake: (w, d) => all('hullwake', d), snip: (w, d) => fit('hullsnip', .47, w, d), smash: (w, d) => fit('hullsmash', .47, w, d),
    // the big claw goes high above the roof and whirls the anchor, then the whole body turns with it
    anchor: (w, d) => [[0, {}], [w * .34, { hip: [0, .10, .08], hr: [-.12, .05, -.10], hs: [-.03, 0, .02], cR: [.10, .25, 1.15], wR: [-1.2, 0, -.2], cL: [.10, -.05, -.05], jw: [-.05, .3], ey: [0, .3] }, 'out'], [w * .62, { hip: [.05, .08, .10], hr: [-.10, -.05, .08], hs: [-.02, .04, .02], cR: [.24, .10, 1.25], wR: [-1.3, 0, .2], cL: [.10, -.05, -.05], jw: [-.05, .3], ey: [0, .3] }], [w * .84, { hip: [-.05, .10, .10], hr: [-.12, .05, -.22], hs: [-.02, -.04, .02], cR: [-.05, .30, 1.20], wR: [-1.3, 0, -.3], cL: [.10, -.05, -.05], jw: [-.05, .3], ey: [0, .2] }], [w + .04, { hip: [.05, -.14, -.12], hr: [.10, .02, .30], hs: [.04, .05, 0], cR: [-.30, -.05, .40], wR: [-.5, 0, .4], cL: [.1, .1, -.1], jw: [-.05, .1], ey: [.2, 0] }, 'in'], [w + .26, { hip: [.05, -.08, -.08], hr: [.06, .02, .36], hs: [.02, .04, 0], cR: [-.25, 0, .30], wR: [-.4, 0, .5], ey: [.1, 0] }, 'out'], [d, {}]],
    // both claws are lifted to the sea and pulled in
    call: (w, d) => [[0, {}], [.42, { ...TN.up }, 'out'], [.80, { ...TN.up, hip: [0, .10, .22], hr: [-.20, 0, 0] }], [1.05, { hip: [0, .02, -.16], hr: [.08, 0, 0], hs: [.05, 0, -.04], cR: [.30, .45, -.20], cL: [-.30, .45, -.20], wR: [.3, 0, .3], wL: [.3, 0, -.3], jw: [0, 0], ey: [.3, 0] }, 'in'], [d, {}]],
  },
  hart: {
    still: (w, d) => [[0, {}], [d * .5, { nk: [.15, 0, .1], hd: [.05, 0, .1] }], [d, {}]], wake: (w, d) => all('stagwake', d), toss: (w, d) => fit('stagtoss', .50, w, d), scrape: (w, d) => all('stagscrape', d), gallop: () => [[0, pose('stagcharge', 0)], [.25, pose('stagcharge', -1)], [.5, pose('stagcharge', -1)]],
    skid: (w, d) => [[0, pose('stagcharge', -1)], [.14, pose('stagskid', 1), 'out'], [d * .8, pose('stagskid', 2)], [d, {}]], scatter: (w, d) => [[0, {}], [.22, { hip: [0, .08, -.18], nk: [.4, 0, 0], hd: [.1, 0, 0], er: [.6] }, 'out'], [.62, HT.rear, 'out'], [d, { ...HT.rear, hr: [-.98, 0, 0] }]],
    // out of the cloud it comes down with both hooves
    appear: (w, d) => [[0, HT.rear], [.10, HT.rear], [.30, { hip: [0, -.30, -.18], hr: [.12, 0, 0], sp: [.05, 0, 0], ch: [.12, 0, 0], nk: [.60, 0, 0], hd: [.30, 0, 0], er: [.9], lf: [0, 0], FR: [.02, -.42, 0], FL: [.02, -.34, 0], HR: [.06, .06, 0], HL: [.06, -.10, 0] }, 'in'], [.50, { hip: [0, -.24, -.10], hr: [.07, 0, 0], ch: [.05, 0, 0], nk: [.35, 0, 0], hd: [.15, 0, 0], er: [.4], FR: [.02, -.36, 0], FL: [.02, -.28, 0] }, 'out'], [d, {}]],
    spent: (w, d) => [[0, {}], [.4, HT.open, 'out'], ...Array.from({ length: Math.max(0, Math.floor((d - .9) / .4)) }, (_, i) => [.8 + i * .4, { ...HT.open, hip: [0, .06, i % 2 ? -.18 : -.22], nk: [i % 2 ? .95 : 1.02, .1, .15] }]), [d, {}]],
    beat: (w, d) => [[0, {}], [.45, { hip: [0, .10, -.12], nk: [.55, 0, .3], hd: [.2, .2, .2], er: [.6] }, 'out'], [.95, { hip: [0, .10, -.14], nk: [.60, 0, -.3], hd: [.2, -.2, -.2], er: [.7] }], [Math.min(1.42, d * .9), { hip: [0, .02, .02], hr: [-.14, 0, 0], ch: [-.10, 0, 0], nk: [-.42, 0, 0], hd: [-.12, 0, 0], er: [1] }, 'in'], [d, {}]],
  },
};
return { DO, OPEN: { vixen: VX.open, bellwether: BW.open, acre: AC.open, clinker: CL.open, tenant: TN.open, hart: HT.open }, LIE: { vixen: VX.lie, bellwether: BW.lie, acre: AC.lie, clinker: CL.lie, tenant: TN.lie, hart: HT.lie } };
}
const SET = {}, FROM = { mudback: 'moves_fen', shardback: 'moves_kiln', hullback: 'moves_coast', nightstag: 'moves_court' };
export const learn = async D => { if (D.own) await import(D.own); if (FROM[D.kind]) await import(`../../../../${FROM[D.kind]}.js`); };
const HOLD = /still|crouch|squat|paw|rush|scrape|gallop|scatter|curl|sink|under|glow|beam|tired|lie|leapt/, LEANS = { vixen: .30, bellwether: .34, acre: .36, clinker: .28, tenant: .34, hart: .34 }, DEEP = 2.75;
export class Body {
  constructor(G, D, model) {
    this.G = G; this.D = D; this.key = D.key; this.S = SET[D.key] ||= MORE[D.key] || poses(); const a = this.a = new Actor(model, D.scale, LEANS[D.key] ?? this.S.lean); this.lean0 = a.lean; Object.assign(a, { kb: V(), want: V(), r: D.r }); a.yaw = 0; this.rot = 0; this.kick = V(); this.kickV = V(); this.sw = V(); this.sv = V(); this.glow = 1; this.fade = 1; this.heat = 0; this.steps = 0; a.onStep = (k, run) => this.onStep?.(k, run);
    // our own names of a pose are mixed like the others
    const was = a.sample; a.sample = A => { const o = was.call(a, A), t = A.t / A.dur, L = A.keys; let i = 0; while (i < L.length - 2 && t > L[i + 1].t) i++; const p = L[i], q = L[i + 1] || p, u = q === p ? 0 : (E[q.e] || E.io)(clamp((t - p.t) / (q.t - p.t))); for (const k of NEW) if (p[k] || q[k]) o[k] = [0, 1].map(j => lerp(p[k]?.[j] || 0, q[k]?.[j] || 0, u)); return o; };
    // between the pose and the hanging pieces: tail, bell, mast and sail
    const cloth = a.cloth; a.cloth = (dt, wind) => { this.loose(dt); cloth.call(a, dt, wind); };
    this.act('still', 5, { snap: 1 });
  }
  // the pose of this moment, so that the next movement begins where the last one is
  now() { const a = this.a, P = a.pose, b = a.blend, o = {}; if (!P || b < .02) return o; for (const k in P) { const v = P[k]; if (Array.isArray(v)) o[k] = v.map(x => x * b); else if (typeof v === 'number') o[k] = lerp(UNIT[k] ?? 0, v, b); } return o; }
  act(name, dur, o = {}) {
    const a = this.a, { DO, OPEN, LIE } = this.S, F = name === 'tired' ? (w, d) => [[0, {}], [.45, OPEN[this.key], 'out'], [d, OPEN[this.key]]] : name === 'lie' ? (w, d) => [[0, {}], [d * .45, { ...OPEN[this.key], hip: OPEN[this.key].hip.map((v, i) => (v + LIE[this.key].hip[i]) / 2) }], [d, LIE[this.key], 'io']] : DO[this.key][name]; if (!F) return null; const L = F(o.wind ?? dur * .5, dur), first = o.snap ? L[0][1] : this.now(); if (first.rot) first.rot = [wrap(first.rot[0])];
    const K = L.map(([t, p, e], i) => ({ ...(i ? p : { ...first }), t: clamp(t / dur), e })); if (K.at(-1).t < 1) K.push({ ...K.at(-1), t: 1 }); a.play(name, dur, K, { hold: HOLD.test(name) }); if (o.snap || a.blend > .02) a.blend = 1; return a.act;
  }
  get doing() { return this.a.act?.name || ''; }
  rest() { const a = this.a; if (a.act) { const p = this.now(); a.play('rest', .4, [{ t: 0, ...p }, { t: 1, e: 'io' }]); } }
  // a blow has met it: the body gives a little
  struck(x, y, k = 1) { this.kickV.x += x * 2.2 * k; this.kickV.y += y * 2.2 * k; }
  // ---------- what hangs and sways ----------
  loose(dt) {
    const a = this.a, X = a.ix, P = a.pose || {}, b = a.blend, h = Math.min(dt, .033), c = Math.cos(a.yaw), s = Math.sin(a.yaw), fx = a.acc.x * c + a.acc.y * s, fy = -a.acc.x * s + a.acc.y * c, S = this.sw, U = this.sv, t = a.t;
    if (this.key === 'vixen') { const up = (P.tl?.[0] || 0) * b, sd = (P.tl?.[1] || 0) * b; if (up || sd) for (let i = 0; i < 4; i++) a.fk('ta' + i, eul((i ? 0 : -.35 * ss(2, 4, Math.hypot(a.vel.x, a.vel.y) / a.scale) * a.gw) + up * [.55, .5, .3, .2][i], 0, .10 * Math.sin(t * 2.2 - i * .7) + sd * [.40, .34, .28, .22][i])); }
    if (X.bell !== undefined) { U.x += (-30 * S.x - 1.1 * U.x + fy * 1.1) * h; U.y += (-30 * S.y - 1.1 * U.y - fx * 1.1) * h; S.x = clamp(S.x + U.x * h, -1.2, 1.2); S.y = clamp(S.y + U.y * h, -1.2, 1.2); a.place(X.bell); a.mq[X.bell].copy(eul(S.x, S.y, 0)); }
    if (X.mast !== undefined) { const r = a.rat || 0; a.fk('mast', eul(.012 * Math.sin(t * .9) + .03 * r * Math.sin(t * 38) - clamp(fy * .006, -.08, .08), .016 * Math.sin(t * .7 + 1) + clamp(fx * .006, -.08, .08), 0)); a.fk('sail', eul(.10 + .05 * Math.sin(t * 1.3) + clamp(fy * .010, -.2, .2), .02 * Math.sin(t * 1.1 + 2), .05 * Math.sin(t * .8))); }
    // the give under a blow goes through the whole body
    const K = this.kick, W = this.kickV; W.x += (-K.x * 120 - W.x * 12) * h; W.y += (-K.y * 120 - W.y * 12) * h; K.x += W.x * h; K.y += W.y * h;
  }
  ring() { this.sv.x += 7; this.sv.y += (Math.random() - .5) * 2; }
  // ---------- each picture ----------
  // B is the beast of hunt.js, x y where the field lies, z how high the ground is
  tick(dt, B, x, y, z, o = {}) {
    const a = this.a, P = a.pose || {}, b = a.blend, rot = (P.rot?.[0] || 0) * b, deep = (P.dp?.[0] || 0) * b, yaw = (o.yaw ?? B.yaw) + rot, d = wrap(yaw - a.yaw); this.z = this.z === undefined || Math.abs(this.z - z) > 3 ? z : damp(this.z, z, 9, dt); a.yawV = damp(a.yawV || 0, clamp(d / Math.max(dt, .004), -4, 4) * (Math.abs(rot) > .01 ? .2 : 1), 8, dt); a.yaw = yaw; this.deep = deep; const kx = this.kick.x, ky = this.kick.y;
    a.pos.set(x + clamp(kx, -.3, .3), y + clamp(ky, -.3, .3), this.z - deep * DEEP); a.air = B.air || 0; a.vel.set(B.vx || 0, B.vy || 0, 0); const U = a.mat.uniforms; if (U.uGlow) U.uGlow.value = this.glow; U.uFade.value = this.fade; const L = this.doing === 'lie' ? this.lean0 * (1 - .45 * ss(.3, 1, a.act.t / a.act.dur)) : this.lean0; a.lean = L; U.uLean.value = L; a.update(dt, o.wind ?? .25); const sh = a.mesh.children.find(c => c.isSkinnedMesh); if (sh) sh.visible = this.fade > .5;
  }
  // where a point of the body stands in the picture
  at(n, x = 0, y = 0, z = 0) { return this.a.shown(n, V(x, y, z)); }
  hide(on) { this.a.root.visible = !on; }
  free() { this.a.root.removeFromParent(); this.a.mat.dispose?.(); this.a.mesh.skeleton?.dispose?.(); }
}
void Q;

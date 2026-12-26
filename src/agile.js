import { clamp, lerp, ss } from './rig.js';
// How free she is while a move plays. Without a key pressed every move runs to its end as it was made. With one she keeps walking, and leaves as soon as the spell is out of her hand.
export const PACE = 4.7, FAST = 6.8; // her walk and her run, metres a second
// share of her walk while the move gathers, share of it afterwards, and the moment between the two when it is not the moves own hit (0 to 1 of the move)
export const EASY = { sweep1: [.66, 1], sweep2: [.66, 1], slam: [.44, .90], cut1: [.70, 1], cut2: [.70, 1], cut3: [.64, 1], cut4: [.64, 1], gr1: [.38, .80], gr2: [.38, .80], grdown: [.16, .70], gl1: [.52, .95], gl2: [.52, .95], gl3: [.40, .90], ch1: [.54, .95], ch2: [.48, .90], ch3: [.38, .85], chloose: [.38, .85], sh1: [.64, 1], sh2: [.64, 1], sh3: [.50, .90], shcount: [.44, .90], cast: [.62, .95, .50], raise: [.55, .95, .44], swap: [.55, .95],
  brwall: [.30, .80, .62], brring: [.24, .80, .76], brbreath: [.58, .78, .50], brhearth: [.28, .75, .42], brrain: [.58, .85, .60] };
// skills that lead her themselves. out: the spell is on its way, free: she may walk, strike or cast on (both 0 to 1 of the move)
export const LED = {
  frost: { k: [.55, .85, .42], out: .42, free: .56 }, ward: { k: [.12, .85, .52], out: .52, free: .62 }, tide: { k: [.55, .30, .40], out: 1 }, tidehaul: { k: [.30, .70, .30], out: 0, free: .16 },
  kp_toss: { k: [.40, .85, .42], out: .40, free: .50 }, kp_gate: { k: [.20, .75, .40], out: .39, free: .50 }, kp_oath: { k: null, out: 0 }, kp_vow: { k: [.22, .70, .40], out: .38, free: .54 },
  bk_row: { k: [.22, .75, .48], out: .47, free: .57 }, bk_ball: { k: [0, .85, .68], out: .69, free: .73 }, bk_hide: { k: [.50, .85, .44], out: .41, free: .52 },
  eels: { k: [.55, .85, .20], out: .17, free: .62 }, dance: { k: [.50, .90, .32], out: .29, free: .44 }, hawk: { k: [.55, .85, .36], out: .36, free: .42 },
  bowdraw: { k: [.50, .60, .5], out: 1 }, bowhigh: { k: [.42, .55, .5], out: 1 },
};
const part = m => m ? m.t / m.dur : 1;
// the moment from which a move that game.js leads may be left
export const leave = m => m.name === 'cast' ? .57 : m.name === 'raise' ? Math.max(.5, (m.hit?.[0] ?? .4) + .13) : m.name === 'hurt' ? .60 : .66;
// a skill still leads her, but what is left of it is only its end
export const loose = a => { const m = a.act, F = a.hop?.arts && m?.drive && LED[m.name]; return !!(F && F.free && part(m) > F.free); };
// she drops the rest of it
export const letGo = (G, a = G.a) => { const m = a.act, q = G.gl; m?.wind?.end?.(); if (a.hop?.arts) a.hop = null; a.act = null; if (q) a.want.set(q.x, q.y, 0); };
// may a dodge cut into what she is doing? Never in the air or on a rope
export const breaks = a => { const m = a.act; return !!(a.hop?.arts && m?.drive && LED[m.name] && !(a.air > .05)); };
// has the spell of this move left her hand?
export const isOut = m => part(m) >= ((m.drive && LED[m.name]?.out) ?? EASY[m.name]?.[2] ?? m.hit?.[0] ?? 0);
export const share = (m, t) => { const k = m.drive ? LED[m.name]?.k : EASY[m.name] || (m.strike ? EASY.swap : null); if (!k || !(m.hit || k[2])) return null; const h = k[2] ?? m.hit[1]; return lerp(k[0], k[1], ss(h - .06, h + .12, clamp(t))); };

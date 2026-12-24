import { ARTS, EMBER, STREAK, T, TAU, U, V, alive, away, brighten, clamp, common, damp, dust, facing, floor, ground, has, later, lay, lead, lerp, near, rr, runs, slowed, small, solid, ss, tools, warm, wrap, yawTo } from './calling_kit.js';
import { GIFTS, dropCoal, gifts } from './calling_gifts.js';
import { F as FORCE, guard } from './calling_force.js';
import { BURN, alight, mg, roll, say, sear, sheet, sheetMat, steam, thawed, water } from './skills_climb.js';
import { chainOf, crash, forgeOf, target, whoosh } from './arms_chain.js';
import { DEG, K } from './arms_kit.js';
// The Cinder Bearer: four skills with the fire basket on its chain, and a path of fifteen steps.
// B is everything of hers that burns in the world. It is thrown away with the place, in a film and when she falls.
const B = { fires: [], hearths: [], rains: [], sheets: [], visit: -1, live: 0, cured: 0, haul: null, guard: 0 };
const HOT = [1, .56, .22], PALE = [1, .82, .46], REST = { R: [-52, .36, .98, -28, 12] }, _p = V(), _q = V();
const arts = G => G.arts, cold = G => G.arms && chainOf(G.arms).look?.cold || 0;
const give = (G, hp, lt = 0) => { const s = G.save; if (hp > 0 && s.hp < G.maxHp && !G.a.dead) { const h = Math.max(1, Math.round(hp)); s.hp = Math.min(G.maxHp, s.hp + h); G.ui.number(G.a.shown('head', V(0, 0, .2)), `+${h}`, 'heal'); } if (lt) s.lt = Math.min(G.maxLt, s.lt + lt); };
const belly = G => G.a.shown('chest', V(0, 0, 0));
// a small light that leaves a place and flies to her
const home = (G, p, n, f) => { if (!mg(G, 'swarm', n, { from: [p.x, p.y, p.z], to: () => { const c = belly(G); return [c.x, c.y, c.z]; }, kind: 'lantern', t: .8, spread: .6, hit: f })) f?.(); };
const burns = (G, f) => !!f && (f.burn?.t > 0 || f.brHot > G.time);

// ---------- moves ----------
const M = {
  // the chain runs along the ground in front of her, from her right side to her left
  brwall: { dur: 1.04, hit: [.29, .60], mid: .40, next: .78, free: .76, arm: 'chain', w: '', head: [[0, -60, 1.4, .6], [.13, -128, 1.9, 1.15], [.22, -112, 2.7, .75], [.29, -78, 3.05, .17], [.42, -14, 3.12, .17], [.60, 76, 3.05, .17], [.70, 108, 2.5, .8], [.84, 72, 1.6, .9], [1, 20, 1.2, .8]], keys: [
    K(0, { ...REST, two: .4, lh: [.30, -.22, 1.02] }),
    K(.19, { R: [-136, .42, 1.06, -174, 2], ch: [.16, .05, -.72], sp: [.10, 0, -.40], hr: [.05, 0, -.36], hd: [-.16, 0, .42], hip: [-.04, .13, -.26], two: 1, lh: [.18, -.46, 1.18], fL: [.03, -.34, .05], fR: [-.06, .27, 0], pt: [0, -.2, 0] }, 'out'),
    K(.31, { R: [-62, .55, .84, -76, -14], ch: [.36, 0, -.30], sp: [.24, 0, -.18], hr: [.11, 0, -.14], hd: [-.36, 0, .14], hip: [-.02, -.07, -.36], two: 1, lh: [.34, -.24, .98], fL: [.07, -.50, 0], fR: [-.07, .29, .02], pt: [.4, 0, 0] }, 'in'),
    K(.46, { R: [6, .58, .82, 4, -14], ch: [.38, 0, .16], sp: [.24, 0, .10], hr: [.12, 0, .10], hd: [-.38, 0, 0], hip: [.01, -.14, -.38], two: 1, lh: [.36, .06, .92], fL: [.07, -.50, 0], fR: [-.06, .26, .03], pt: [.7, 0, 0] }, 'lin'),
    K(.60, { R: [78, .54, .90, 90, -10], ch: [.30, -.05, .66], sp: [.18, 0, .40], hr: [.09, 0, .34], hd: [-.28, 0, -.30], hip: [.04, -.16, -.32], two: 1, lh: [.28, .28, .96], fL: [.07, -.50, 0], fR: [-.04, .20, .06], pt: [.9, 0, 0] }, 'lin'),
    K(.76, { R: [112, .44, 1.30, 140, 30], ch: [-.02, -.06, .82], sp: [0, 0, .48], hr: [0, 0, .40], hd: [-.04, 0, -.40], hip: [.05, -.12, -.12], two: 1, lh: [.24, .30, 1.10], fL: [.05, -.44, 0], fR: [-.02, .10, .04], pt: [.6, 0, 0] }, 'out'),
    K(1, { R: [50, .42, 1.10, 60, 10], ch: [.05, 0, .28], sp: [.03, 0, .16], hr: [.02, 0, .12], hd: [-.06, 0, -.10], hip: [.02, -.08, -.10], two: .6, lh: [.34, .06, 1.0], fL: [.03, -.28, 0], fR: [-.02, .13, 0], pt: [.2, 0, 0] })] },
  // the same all the way round: she turns once on her heel and the fire closes behind her
  brring: { dur: 1.30, hit: [.24, .76], mid: .40, next: .84, free: .82, arm: 'chain', w: '', head: 1, keys: [
    K(0, { ...REST, spin: 0, two: .4, lh: [.30, -.22, 1.02] }),
    K(.16, { R: [-130, .42, 1.00, -170, 0], spin: -.35, ch: [.16, .05, -.62], sp: [.10, 0, -.34], hr: [.05, 0, -.30], hd: [-.16, 0, .40], hip: [-.04, .10, -.28], two: 1, lh: [.18, -.46, 1.14], fL: [.03, -.30, .05], fR: [-.06, .25, 0], pt: [0, -.2, 0] }, 'out'),
    K(.28, { R: [-30, .57, .84, -40, -14], spin: .30, ch: [.30, 0, -.12], sp: [.20, 0, -.06], hr: [.10, 0, -.06], hd: [-.30, 0, .06], hip: [0, .10, -.36], two: 1, lh: [.36, -.24, .98], fL: [.08, -.36, 0], fR: [-.08, .28, 0], pt: [.3, .2, 0] }, 'in'),
    K(.72, { R: [-26, .57, .84, -34, -14], spin: TAU - .25, ch: [.30, 0, -.10], sp: [.20, 0, -.05], hr: [.10, 0, -.05], hd: [-.30, 0, .05], hip: [0, .12, -.38], two: 1, lh: [.36, -.24, .98], fL: [.08, -.34, 0], fR: [-.08, .30, 0], pt: [.3, .3, 0] }, 'lin'),
    K(.84, { R: [40, .46, 1.24, 60, 26], spin: TAU, ch: [0, -.05, .56], sp: [0, 0, .32], hr: [0, 0, .26], hd: [-.06, 0, -.28], hip: [.04, -.08, -.14], two: 1, lh: [.26, .22, 1.08], fL: [.05, -.40, 0], fR: [-.03, .14, .03], pt: [.5, 0, 0] }, 'out'),
    K(1, { ...REST, R: [30, .42, 1.06, 40, 10], spin: TAU, ch: [.05, 0, .20], sp: [.03, 0, .12], hip: [.02, -.07, -.10], two: .6, lh: [.34, .06, 1.0], fL: [.03, -.26, 0], fR: [-.02, .13, 0] })] },
  // she lifts the basket before her face, draws a long breath and blows
  brbreath: { dur: 1.22, mid: .5, next: .84, free: .82, arm: 'chain', w: '', flat: 1, head: [[0, -.8, .6, .7], [.16, -.10, .86, 1.36], [.26, 0, .84, 1.62], [.44, 0, .74, 1.70], [.52, 0, .98, 1.58], [.80, 0, 1.06, 1.50], [.92, -.3, .9, 1.0], [1, -.6, .7, .6]], keys: [
    K(0, { ...REST, two: .4, lh: [.30, -.22, 1.02] }),
    K(.18, { R: [-8, .30, 1.62, 4, 58], ch: [.06, 0, -.08], sp: [.04, 0, -.05], hr: [.02, 0, -.04], hd: [-.02, 0, .05], hip: [0, .02, -.08], two: 1, lh: [.20, -.40, 1.02], fL: [.05, -.22, 0], fR: [-.06, .16, 0] }, 'out'),
    K(.42, { R: [-4, .24, 1.74, 0, 64], ch: [-.30, 0, -.04], sp: [-.18, 0, -.02], hr: [-.04, 0, 0], hd: [-.20, 0, .02], hip: [0, .13, .02], two: 1, lh: [.24, -.34, 1.12], fL: [.05, -.26, 0], fR: [-.06, .24, 0], pt: [.3, 0, 0] }, 'io'),
    K(.50, { R: [-4, .40, 1.62, 0, 52], ch: [.28, 0, 0], sp: [.20, 0, 0], hr: [.10, 0, 0], hd: [-.22, 0, 0], hip: [0, -.12, -.14], two: 1, lh: [.30, -.26, 1.00], fL: [.05, -.42, 0], fR: [-.06, .26, .02], pt: [.5, 0, 0] }, 'in'),
    K(.80, { R: [-4, .42, 1.58, 0, 50], ch: [.40, 0, .02], sp: [.26, 0, 0], hr: [.12, 0, 0], hd: [-.30, 0, 0], hip: [0, -.17, -.20], two: 1, lh: [.32, -.22, .94], fL: [.05, -.44, 0], fR: [-.06, .28, .03], pt: [.6, 0, 0] }, 'out'),
    K(1, { ...REST, hip: [0, -.02, -.06], two: .4, lh: [.30, -.22, 1.02], fL: [.01, -.14, 0], fR: [-.01, .10, 0] })] },
  // over her head and far out; it lies there, she leans back into the chain, and the heap of coals draws the air in
  brhearth: { dur: 1.72, hit: [.33, .40], mid: .30, next: .90, free: .88, arm: 'chain', w: '', flat: 1, fall: .355, lift: .74, head: [[0, -1, -.6, .5], [.085, -1.5, -1.3, .7], [.155, -.9, -2.3, 1.9], [.215, -.2, -1.5, 3.7], [.27, 0, .9, 4.5], [.315, 0, 'c', 3.2], [.355, 0, 'd', .20], [.72, 0, 'd', .20], [.80, -.3, 'e', 1.0], [.87, -1.4, 1.0, 1.15], [.94, -2.0, -.4, .9], [1, -1.6, -.9, .5]], keys: [
    K(0, { ...REST, two: .4, lh: [.30, -.22, 1.02] }),
    K(.11, { R: [-128, .40, .94, -176, -16], ch: [.22, 0, -.54], sp: [.14, 0, -.30], hr: [.08, 0, -.26], hd: [-.22, 0, .30], hip: [-.03, .10, -.28], two: 1, lh: [.18, -.46, 1.24], fL: [.03, -.26, .04], fR: [-.05, .24, 0], pt: [0, -.2, 0] }, 'out'),
    K(.225, { R: [-20, .16, 1.80, 180, 40], ch: [-.34, .04, -.16], sp: [-.20, 0, -.08], hr: [-.05, 0, -.06], hd: [.04, 0, .06], hip: [0, .10, .06], two: 1, lh: [.12, -.10, 1.74], fL: [.02, -.22, .16], fR: [-.03, .22, 0], pt: [.7, .2, 0] }, 'out'),
    K(.325, { R: [-4, .58, 1.16, 0, 8], ch: [.46, 0, .10], sp: [.30, 0, .05], hr: [.18, 0, .04], hd: [-.44, 0, 0], hip: [0, -.18, -.27], two: 1, lh: [.10, -.54, 1.06], fL: [.03, -.48, 0], fR: [-.03, .32, .03], pt: [.7, 0, 0] }, 'in'),
    K(.45, { R: [-16, .40, 1.06, -4, 10], ch: [-.16, .02, -.34], sp: [-.12, 0, -.20], hr: [-.08, 0, -.20], hd: [.06, 0, .24], hip: [-.02, .24, -.32], two: 1, lh: [.10, -.42, 1.08], fL: [.05, -.40, 0], fR: [-.08, .42, 0], pt: [.3, 0, 0] }, 'io'),
    K(.72, { R: [-20, .36, 1.02, -4, 12], ch: [-.22, .02, -.40], sp: [-.16, 0, -.24], hr: [-.10, 0, -.24], hd: [.10, 0, .28], hip: [-.02, .30, -.38], two: 1, lh: [.08, -.38, 1.04], fL: [.05, -.38, 0], fR: [-.08, .46, 0], pt: [.3, 0, 0] }, 'io'),
    K(.83, { R: [-96, .40, 1.24, -30, 16], ch: [-.20, .04, -.62], sp: [-.12, 0, -.36], hr: [-.05, 0, -.30], hd: [.02, 0, .34], hip: [-.03, .16, -.18], two: 1, lh: [-.10, -.24, 1.18], fL: [.03, -.36, .10], fR: [-.04, .26, 0], pt: [0, -.3, 0] }, 'io'),
    K(1, { ...REST, ch: [.02, 0, -.12], sp: [0, 0, -.06], hip: [0, .03, -.06], two: .4, lh: [.30, -.16, 1.0], fL: [0, -.14, 0], fR: [0, .12, 0] })] },
  // three turns, each wider and higher, and then the basket goes straight up
  brrain: { dur: 2.60, hit: [.10, .53], mid: .5, next: .88, free: .86, arm: 'chain', w: '', head: 1, loose: .93, keys: [
    K(0, { ...REST, spin: 0, two: .4, lh: [.30, -.22, 1.02] }),
    K(.09, { R: [-134, .42, .92, -172, -6], spin: -.55, ch: [.20, .05, -.66], sp: [.12, 0, -.36], hr: [.06, 0, -.30], hd: [-.20, 0, .40], hip: [-.04, .10, -.32], two: 1, lh: [.18, -.46, 1.10], fL: [.03, -.28, .05], fR: [-.06, .25, 0], pt: [0, -.2, 0] }, 'out'),
    K(.27, { R: [-24, .57, 1.02, -40, 0], spin: TAU, ch: [-.06, 0, -.10], sp: [-.06, 0, -.05], hr: [-.02, 0, -.05], hd: [0, 0, .10], hip: [0, .16, -.26], two: 1, lh: [.34, -.30, 1.06], fL: [.10, -.24, 0], fR: [-.10, .22, 0], pt: [.3, .3, 0] }, 'in'),
    K(.41, { R: [-24, .58, 1.22, -40, 8], spin: TAU * 2, ch: [-.16, 0, -.10], sp: [-.12, 0, -.05], hr: [-.05, 0, -.05], hd: [.08, 0, .10], hip: [0, .22, -.22], two: 1, lh: [.34, -.30, 1.24], fL: [.10, -.20, 0], fR: [-.10, .22, 0], pt: [.4, .4, 0] }, 'lin'),
    K(.53, { R: [-24, .58, 1.44, -40, 18], spin: TAU * 3, ch: [-.22, 0, -.10], sp: [-.16, 0, -.05], hr: [-.06, 0, -.05], hd: [.10, 0, .10], hip: [0, .22, -.14], two: 1, lh: [.32, -.30, 1.44], fL: [.10, -.20, 0], fR: [-.10, .22, 0], pt: [.6, .6, 0] }, 'lin'),
    K(.565, { R: [-40, .44, .96, -40, 24], spin: TAU * 3, ch: [.26, 0, -.20], sp: [.18, 0, -.10], hr: [.10, 0, -.08], hd: [-.20, 0, .10], hip: [0, .02, -.38], two: 1, lh: [.24, -.32, .98], fL: [.08, -.22, 0], fR: [-.09, .18, 0], pt: [.1, .1, 0] }, 'out'),
    K(.63, { R: [-10, .24, 1.98, 0, 82], spin: TAU * 3, ch: [-.32, 0, 0], sp: [-.20, 0, 0], hr: [-.06, 0, 0], hd: [-.28, 0, 0], hip: [0, .08, .12], two: 1, lh: [.12, -.18, 1.92], fL: [.06, -.10, .02], fR: [-.07, .12, 0], pt: [.9, .9, 0] }, 'in'),
    K(.80, { R: [-10, .26, 1.90, 0, 78], spin: TAU * 3, ch: [-.30, 0, 0], sp: [-.18, 0, 0], hr: [-.05, 0, 0], hd: [-.30, 0, 0], hip: [0, .06, -.02], two: 1, lh: [.16, -.22, 1.78], fL: [.07, -.12, 0], fR: [-.08, .13, 0], pt: [.3, .3, 0] }, 'out'),
    K(1, { ...REST, spin: TAU * 3, ch: [.02, 0, -.08], sp: [0, 0, -.04], hip: [0, .02, -.08], two: .4, lh: [.30, -.18, 1.0], fL: [.02, -.14, 0], fR: [-.02, .12, 0] })] },
};
const SPINS = [[.09, -.55], [.27, TAU], [.41, TAU * 2], [.53, TAU * 3]];
const turned = (L, t, first) => { if (t <= L[0][0]) return L[0][1] * clamp(t / L[0][0]); for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const u = (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return lerp(L[i - 1][1], L[i][1], i === 1 && first ? u * u * u * .5 + u * .5 * u : u); } return L[L.length - 1][1]; };
// a way for the basket that starts where it is now and joins the move within a moment
const joined = (A, act, f) => { const C = chainOf(A), o = C.back(C.rope.b, [0, 0, 0]), p = [0, 0, 0]; f(0, p); const d = [o[0] - p[0], o[1] - p[1], o[2] - p[2]], w = .20 / act.dur; act.path = (t, q) => { f(t, q); const k = 1 - ss(0, w, t); q[0] += d[0] * k; q[1] += d[1] * k; q[2] += d[2] * k; }; };

// ---------- fire that stays ----------
// the same burning ground as in Flare Step, without her footprints
const LINE = BURN.split('\n').filter(l => !/^ float st=/.test(l)).join('\n').replace('oC=vec4(c,a);', 'if(uP.w>3.5) c=vec3(c.b*.8+c.g*.62,c.g*.80+c.r*.10,c.r*1.02+c.b*.2); else if(uP.w>2.5) c=vec3(c.b*.6+c.g*.45,c.r*.80+c.g*.12,c.g*.55+c.r*.10); oC=vec4(c,a);'), ROWS = 116;
function open(G) { // the next sheet for the ground, the one that has cooled longest first
  let s = B.sheets.find(q => !q.F); if (!s) { s = B.sheets.reduce((a, b) => a.F.t - a.F.life > b.F.t - b.F.life ? a : b); s.F.sheet = null; } return s;
}
const ember = F => F.life * 1.35 + .3; // the ground goes on burning until the last flame on it is gone
// o: life, k (harm of one touch), r (how near is too near), sheet (draws the ground too)
function fire(G, o) { const F = { pts: [], t: 0, life: 5.5, r: .42, k: .24, seen: new Map(), len: 0, last: null, cold: cold(G), ...o }; if (o.sheet) { const s = F.sheet = open(G), u = s.m.material.uniforms; s.F = F; s.n = 0; u.uP.value.set(.70, ember(F), 0, F.cold || 0); u.uS.value = 0; u.uE.value = 99; s.m.geometry.setDrawRange(0, 0); s.m.visible = true; } B.fires.push(F); let n = 0; for (let i = B.fires.length - 1; i >= 0; i--) if (B.fires[i].t < B.fires[i].life && B.fires[i].sheet && ++n > 2) B.fires[i].life = Math.min(B.fires[i].life, B.fires[i].t + .1); return F; }
const flame = (F, x, y, z, h, w = .54) => { F.pts.push({ x, y, z, h, w, t: F.t, s: rr(0, 9), d: rr(0, .5), b: rr(-.10, .10) }); };
// the next piece of the line. D: the way it runs
function draw(G, F, x, y, z, dx, dy, gap) {
  const S = arts(G), wet = water(G, x, y, z), q = F.last, d = q ? Math.hypot(x - q.x, y - q.y) : 0; if (q && d < .165) return; F.last = { x, y }; F.len += d; const s = F.sheet, grass = G.W.place ? /grass|moss|reed/.test(G.W.place.f.kind(x, y)) : G.W.zone === 'land', top = z + .02 + (s ? grass ? .17 : .04 : 0); if (s && s.n < ROWS) { const g = s.m.geometry, P = g.attributes.position, A = g.attributes.aux, w = .70; for (const e of [-1, 1]) { const i = s.n * 2 + (e > 0 ? 1 : 0), px = x - dy * w * e, py = y + dx * w * e; P.setXYZ(i, px, py, clamp(floor(G, px, py, z), z - .3, z + .3) + (grass ? .19 : .06)); A.setXYZ(i, e, F.len, wet !== null ? -99 : F.t); } s.n++; g.setDrawRange(0, Math.max(0, s.n - 1) * 6); P.needsUpdate = A.needsUpdate = true; }
  F.D ||= { ice: new Set(), seen: new Set() }; F.D.x = dx; F.D.y = dy; thawed(G, S, x, y, z, F.D); if (wet !== null) { steam(G, x, y, wet + .1, .7, 2); if (F.len % .8 < .17) mg(G, 'mark', 'ripple', x, y, .9); return; }
  if ((F.gap = (F.gap ?? 0) - d) > 0) return; F.gap = gap; const n = F.n = (F.n || 0) + 1, tall = n % 3 === 1, e = n % 2 ? 1 : -1, o = tall ? 0 : e * rr(.10, .22); flame(F, x - dy * o, y + dx * o, top, tall ? rr(1.30, 1.62) : rr(.72, 1.02), tall ? .50 : .60); S.card({ x, y, z: top, h: rr(1.3, 1.9), w: .46, life: rr(.30, .45), rise: .05, cold: F.cold, bend: -dx * .4, b1: dx * 1.2, vx: dx * 1.4, vy: dy * 1.4 });
}
function fireStep(G, dt) {
  const S = arts(G), foes = G.foes; if (!S) return; for (let i = B.fires.length - 1; i >= 0; i--) {
    const F = B.fires[i], s = F.sheet; F.t += dt; if (s) { s.m.visible = true; s.m.position.z = 0; const u = s.m.material.uniforms; u.uS.value = F.t; u.uE.value = F.len + (F.done ? .05 : .3); u.uP.value.y = ember(F); } const on = F.t < F.life + 1.1; if (!on && (!s || F.t > ember(F) + 5.3)) { if (s) { s.F = null; s.m.visible = false; } B.fires.splice(i, 1); continue; } if (!on) continue;
    const T0 = G.time, live = F.t < F.life; for (const p of F.pts) { const g = F.t - p.t, up = Math.min(1, g / .13) * (1 + .35 * Math.exp(-5 * g)), e = clamp((F.t - F.life + p.d) / .7); if (g < 0 || e >= 1) continue; const h = p.h * (F.grow ? F.grow(p, F.t) : 1); S.now({ x: p.x, y: p.y, z: p.z, h: h * up * (1 + .10 * Math.sin(T0 * 5.3 + p.s * 4)), w: p.w, seed: p.s, cold: F.cold, bend: (p.lean || 0) + p.b + .13 * Math.sin(T0 * 2.1 + p.s * 3), k: 1 - .4 * e, u: e }); }
    if (!live || !F.pts.length) continue; const n = F.pts.length, some = () => F.pts[Math.floor(Math.random() * n)], busy = Math.min(1, n / 18); if (Math.random() < dt * 15 * busy) { const p = some(); S.card({ x: p.x + rr(-.25, .25), y: p.y - rr(.02, .20), z: p.z, h: rr(.45, 1.15), w: rr(.44, .62), life: rr(.35, .6), rise: .09, cold: F.cold, bend: rr(-.3, .3), b1: rr(-.4, .4), vz: rr(0, .5) }); }
    if (Math.random() < dt * 24 * busy) { const p = some(); G.fx.one(p.x + rr(-.3, .3), p.y + rr(-.2, .2), p.z + rr(.2, p.h), { shape: EMBER, c: F.cold ? chainOf(G.arms).look.light : [1, rr(.46, .74), .20], s: rr(.03, .07), s1: 0, life: rr(.6, 1.4), vz: rr(1.0, 2.6), vx: rr(-.3, .3), sway: .6, spin: rr(-2, 2) }); } if (Math.random() < dt * 2.4 * busy) { const p = some(); S.puff({ kind: 6, x: p.x + rr(-.2, .2), y: p.y + .1, z: p.z + p.h, h: .14, h1: rr(.34, .52), vz: rr(.9, 1.4), vx: rr(-.2, .2), life: rr(.9, 1.3), drag: .6, a: .5 }); } if (Math.random() < dt * 2.2 * busy) G.snd.play('cinderpop', rr(.05, .14));
    const lc = F.cold ? chainOf(G.arms).look.light : [1, .50, .19], end = clamp((F.life - F.t) * 1.6) * Math.min(1, F.t * 5), stepL = Math.max(1, Math.ceil(n / 5)); for (let j = stepL >> 1; j < n; j += stepL) { const p = F.pts[j]; G.lights.push({ x: p.x, y: p.y - .1, z: p.z + .55, r: 3.9, c: lc, i: (.66 + .09 * Math.sin(T0 * 17 + j * 2) + .05 * Math.sin(T0 * 29 + j)) * end }); }
    for (const f of foes) { if (f.dead || f.hidden || f.ally || f.removed) continue; let hit = null; for (const p of F.pts) if (F.t - p.t > .10 && Math.hypot(p.x - f.a.pos.x, p.y - f.a.pos.y) < f.a.r + F.r && Math.abs(p.z - f.a.pos.z) < 1.4) { hit = p; break; } if (!hit) continue; slowed(G, f, 6, dt); if (F.t - (F.seen.get(f) ?? -9) < .5) continue; const first = !F.seen.has(f); F.seen.set(f, F.t); if (first) { alight(G, f); if (!f.dead) sear(G, f, F.k * 1.6 * G.mul); S.card({ x: hit.x, y: hit.y - .1, z: hit.z, h: 1.7, w: .5, life: .42, rise: .05, cold: F.cold, bend: rr(-.2, .2) }); say(G, 'cinderpop', 'fire', .4); } else { sear(G, f, F.k * G.mul); if (!f.dead) f.burn = { t: 1.6, n: .5 }; } }
  }
}
// a place that goes on burning where a throw came down
function bed(G, x, y, z) { if (water(G, x, y, z) !== null) return; const F = fire(G, { life: 4, r: .5, k: .20 }); for (let i = 0; i < 9; i++) { const q = i * 2.4 + .4, r = 1.15 * Math.sqrt((i + .3) / 9), px = x + Math.cos(q) * r, py = y + Math.sin(q) * r * .9, pz = floor(G, px, py, z); if (Math.abs(pz - z) < .5) { flame(F, px, py, pz + .02, i < 2 ? rr(1.0, 1.25) : rr(.5, .85)); F.pts[F.pts.length - 1].t = .10 + i * .03; } } }

// ---------- 1. Fire Line ----------
function wall(G) {
  const A = G.arms, a = G.a, dir = facing(G), ring = has(G, 'bearer_ring'), C = chainOf(A), S = arts(G); a.yawT = dir; const F = fire(G, { life: has(G, 'bearer_long') ? 8.5 : 5.5, sheet: 1 }), st = { t: ring ? .24 : .29, x: 0, y: 0 };
  const act = A.go(ring ? 'brring' : 'brwall', { skill: 1, own: 1, free: 1, B: { k: 1.1 * G.mul, kb: 3.4, p: 1.3 }, end: () => { F.done = 1; }, during(m, t, dt, ix, iy, il) {
    G.turn(a, dir, 22, dt); a.want.multiplyScalar(Math.exp(-13 * dt)); if (!ring) { const k = 2.4 * Math.exp(-(((t - .30) / .08) ** 2)); a.want.x += Math.sin(dir) * k * .4; a.want.y -= Math.cos(dir) * k * .4; } else a.inv = Math.max(a.inv, t < .72 ? .08 : 0);
    if (t > (ring ? .20 : .26) && !m.air) { m.air = 1; whoosh(G, 1, 1); say(G, 'chainrattle', 'sp_chain', .5); say(G, 'sp_firewave', 'flare', .7); roll(G, a.pos.x, a.pos.y, a.pos.z, 6, 1.9, { s: .8 }); mg(G, 'wind', a.pos.x, a.pos.y, 4, .9, .6); G.shake(.10); }
    const [t0, t1] = ring ? [.24, .755] : [.29, .60]; if (t > t0 && st.t < t1) { const o = [0, 0, 0], to = Math.min(t, t1), z0 = a.pos.z; let gone = 0; while (st.t < to && gone++ < 90) { st.t = Math.min(to, st.t + (ring ? .0036 : .0065)); ring ? act.path(st.t, o) : C.plan(act, st.t, o); C.where(o, _p); const g = floor(G, _p.x, _p.y, z0), dx = _p.x - st.x, dy = _p.y - st.y, l = Math.hypot(dx, dy) || 1; if (st.on && !(Math.abs(g - (st.z ?? z0)) > .6) && !solid(G, _p.x, _p.y, g + .5)) { draw(G, F, _p.x, _p.y, g, dx / l, dy / l, ring ? .38 : .25); st.z = g; } st.on = 1; st.x = _p.x; st.y = _p.y; }
      if (Math.random() < dt * 60) G.fx.one(_p.x, _p.y, a.pos.z + .12, { shape: STREAK, c: PALE, s: rr(.03, .05), s1: 0, w: 5, life: rr(.2, .35), vx: rr(-2, 2), vy: rr(-2, 2), vz: rr(2, 5), g: 12, rot: null }); if (Math.random() < dt * 40) dust(G, _p.x, _p.y, a.pos.z, 1, 1.6, { s: .06, s1: .2 }); }
    lead(G, a.pos.x + Math.sin(dir) * 1.8, a.pos.y - Math.cos(dir) * 1.8, dt, .3, .25); A.leave(m, t, il);
  } });
  if (ring) joined(A, act, (t, o) => { const q = -1.15 + turned([[.16, -.75], [.24, -.35], [.755, TAU - .30]], t), r = lerp(1.9, 3.05, ss(.08, .24, t)) - 1.2 * ss(.78, .95, t), up = 1 - ss(.14, .24, t) + ss(.755, .86, t) * .9; o[0] = Math.sin(q) * r; o[1] = Math.cos(q) * r; o[2] = .17 + .9 * up; }); void S; return true;
}

// ---------- 2. Stoke ----------
function breath(G) {
  const A = G.arms, a = G.a, C = chainOf(A), S = arts(G), long = has(G, 'bearer_deep'); let dir = facing(G); const f0 = G.target(dir, 5, .9); if (f0) dir = yawTo(f0.a.pos.x - a.pos.x, f0.a.pos.y - a.pos.y); a.yawT = dir; const ux = Math.sin(dir), uy = -Math.cos(dir), seen = new Set();
  A.go('brbreath', { skill: 1, own: 1, during(m, t, dt, ix, iy, il) {
    G.turn(a, dir, 20, dt); a.want.multiplyScalar(Math.exp(-13 * dt)); const b = C.rope.s;
    if (t < .46) { if (!m.a) { m.a = 1; say(G, 'bearbreath', 'sp_charge', .8); } if (t > .16) { mgOnce(G, m, 'pull', () => mg(G, 'wind', a.pos.x + ux * .8, a.pos.y + uy * .8, 3.2, -.9, .7)); if (Math.random() < dt * 90) { const q = rr(0, TAU), r = rr(1.1, 2.0); G.fx.one(b.x + Math.cos(q) * r, b.y + Math.sin(q) * r * .6, b.z + rr(-.4, .8), { shape: EMBER, c: Math.random() < .4 ? PALE : HOT, s: rr(.03, .06), s1: .01, life: .3, vx: -Math.cos(q) * r * 3, vy: -Math.sin(q) * r * 1.8, vz: rr(-.6, .4) }); } } }
    if (t >= .475 && !m.did) { m.did = 1; C.stoked = 10 + (long ? 5 : 0); if (!say(G, 'bearblow', null, .9)) { say(G, 'sp_firewave', 'flare', .9); G.snd.play('flare', .8); } S.puff({ kind: cold(G) ? 9 : 8, x: b.x, y: b.y, z: b.z + .05, h: .72, life: .12, a: 1 }); S.glow(b.x, b.y, b.z, 8, C.look.light, 1.5, .6); mg(G, 'light', b.x, b.y, b.z + .4, 9, C.look.light, 1.0, .9); G.shake(.16); mg(G, 'kick', ux, uy, .35); mg(G, 'punch', .12, .3, a.pos.x + ux * 2, a.pos.y + uy * 2); mg(G, 'wind', a.pos.x + ux * 2.2, a.pos.y + uy * 2.2, 3.4, 1.2, .7); roll(G, a.pos.x + ux * .6, a.pos.y + uy * .6, a.pos.z, 6, 2.6, { dir: Math.atan2(uy, ux), spread: .8 }); G.fx.burst(b, 22, { shape: EMBER, c: C.look.light, v: 6.5, up: 1.4, g: 1.5, dir: Math.atan2(uy, ux), spread: .8, s: .075, life: .9 }); if (long) { give(G, G.maxHp * .15); say(G, 'sp_heal', 'heal', .6); G.fx.burst({ x: a.pos.x, y: a.pos.y, z: a.pos.z + .15 }, 18, { shape: EMBER, c: [1, .84, .50], v: 1.0, up: 3.0, g: -1.2, s: .065, s1: .02, life: 1.0, r: .55 }); } }
    if (t >= .475 && t < .84) { // one long tongue out of the basket with smaller ones beside it; at the end it lets go and flies on
      const w = (t - .475) / .245, far = lerp(.9, 4.0, 1 - (1 - Math.min(1, w / 1.1)) ** 2.4), off = ss(.80, 1.45, w) * 2.6; for (const [i, [q, k, h]] of [[0, 1, .50], [-.20, .80, .34], [.19, .86, .35], [-.36, .56, .24], [.37, .60, .25]].entries()) { const g = dir + q * (1 + .12 * Math.sin(G.time * 27 + i * 2)), l = far * k * (1 + .06 * Math.sin(G.time * 37 + i * 3)), x = Math.sin(g), y = -Math.cos(g), v = _q.set(x * l, y * l, -.38 * l / 3.4 * 1.6), sx = v.dot(U.uRt.value), sy = v.dot(U.uUp.value), L = Math.hypot(sx, sy) || 1, e = Math.max(.25, 1 - off / (l + .6)); S.comet({ x: b.x + v.x, y: b.y + v.y - .1, z: b.z - .06 + v.z, len: (L + .30) * e, w: h * (1.1 - .25 * Math.max(0, w - 1)), seed: 1 + i * 2.3, cold: C.look.cold, dx: sx / L, dy: sy / L, k: 1 - .42 * ss(1.0, 1.5, w) }); }
      if (Math.random() < dt * 24) { const u = rr(.25, 1), s = rr(-.34, .34) * u, x = Math.sin(dir + s), y = -Math.cos(dir + s), l = far * u; S.card({ x: b.x + x * l, y: b.y + y * l, z: b.z - .45 * u, h: rr(.5, 1.15), w: .52, life: rr(.26, .44), rise: .07, cold: C.look.cold, bend: x * .5, b1: x * .8, vx: x * 2.6, vy: y * 2.6, vz: rr(.2, .9) }); } G.lights.push({ x: b.x + ux * far * .6, y: b.y + uy * far * .6, z: b.z, r: 5.5, c: C.look.light, i: 1.0 * (1 - ss(1.0, 1.5, w)) }); }
    if (t >= .475 && t < .74) { const w = (t - .475) / .265;
      const reach = .8 + 3.4 * Math.min(1, w * 1.8); for (const f of near(G, a.pos.x + ux * reach * .5, a.pos.y + uy * reach * .5, reach * .62)) { if (seen.has(f) || Math.abs(wrap(yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) - dir)) > .62) continue; seen.add(f); G.hit(f, 1.2 * G.mul, { x: ux, y: uy }, 5, 1.4, { fire: 1, soft: 1 }); if (!f.dead) alight(G, f); } for (const s of [...G.shots]) if (s.foe && Math.hypot(s.x - a.pos.x - ux * reach * .5, s.y - a.pos.y - uy * reach * .5) < reach * .6) G.kill(s, true); }
    lead(G, a.pos.x + ux * 1.6, a.pos.y + uy * 1.6, dt, .3, .2); A.leave(m, t, il);
  } }); return true;
}
const mgOnce = (G, m, id, f) => { if (!m[id]) { m[id] = 1; f(); } };

// ---------- 3. Hungry Hearth ----------
function draught(G) {
  const A = G.arms, a = G.a, I = G.inp, C = chainOf(A), [dir, d, f] = target(A, I.x, I.y, 7.5 * (has(G, 'bearer_reach') ? 1.2 : 1)); a.yawT = dir; let [D, gz] = C.far(dir, Math.max(2.4, d)); const act = A.go('brhearth', { skill: 1, own: 1, D, gz, foe: f, kk: 1.3, k: 1.3 * G.mul, boom: (x, y, z) => hearth(G, x, y, z, act), during(m, t, dt, ix, iy, il) {
    const aim = f && !f.dead && t < .24; if (aim) { a.yawT = yawTo(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y); [m.D, m.gz] = C.far(a.yawT, Math.max(1.6, Math.hypot(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y))); } if (aim || m.tx === undefined) { m.tx = a.pos.x + Math.sin(a.yawT) * m.D; m.ty = a.pos.y - Math.cos(a.yawT) * m.D; } else if (t < .72) m.D = Math.max(1.2, Math.hypot(m.tx - a.pos.x, m.ty - a.pos.y)); G.turn(a, a.yawT, 22, dt);
    const s = 4.0 * Math.exp(-(((t - .27) / .05) ** 2)) - 1.7 * Math.exp(-(((t - .42) / .06) ** 2)) - 3.0 * Math.exp(-(((t - .80) / .05) ** 2)); a.want.set(Math.sin(a.yawT) * s, -Math.cos(a.yawT) * s, 0); if (t < .72) lead(G, m.tx, m.ty, dt, .34, .45); mgOnce(G, m, 'zip', () => say(G, 'chainrattle', 'sp_chain', .5)); if (t > .19) mgOnce(G, m, 'swg', () => say(G, 'chainthrow', 'greatswing', 1) || G.snd.play('big', .7)); if (t > .74) mgOnce(G, m, 'haul', () => say(G, 'chainrattle', 'sp_chain', .6)); if (t > .95) mgOnce(G, m, 'home', () => say(G, 'chaincatch', null, .6)); if (t > .40 && t < .74 && Math.random() < dt * 14) dust(G, a.pos.x - Math.sin(a.yawT) * .5, a.pos.y + Math.cos(a.yawT) * .5, a.pos.z, 1, 1.1, { s: .05, s1: .16 });
    if (t > .50 && il > .1 && !G.holdAttack) { A.stopAct(); return; } A.leave(m, t, il);
  } }); return true;
}
function hearth(G, x, y, z, act) {
  const far = has(G, 'bearer_chimney'), wet = water(G, x, y, z) !== null, C = forgeOf(G), H = { x, y, z, t: 0, life: far ? 3.9 : 2.8, R: far ? 6.2 : 4.7, next: .3, gust: 0, wet, act }; while (B.hearths.length > 1) B.hearths.shift().mark?.stop(); B.hearths.push(H); if (wet) { H.life = .9; return; } H.mark = lay(G, 'draught', x, y, H.R, H.life + .3, [1, .56, .22, .95]);
  for (let i = 0; i < 17; i++) { const q = i * 2.4, r = .62 * Math.sqrt((i + .2) / 17); C.add({ x: x + Math.cos(q) * r, y: y + Math.sin(q) * r * .92, z: z + .10 + .22 * (1 - r / .62), s: rr(.10, .165), life: H.life + rr(.4, 1.4), hot: H.life * 1.9, still: 1, jump: 9, burn: 0, sp: 0, cold: cold(G) ? 1 : 0 }); }
  const F = H.F = fire(G, { life: H.life - .1, r: .75, k: .26, grow: (p, t) => .75 + .85 * ss(0, H.life, t) }); for (let i = 0; i < 10; i++) { const q = i / 9 * TAU, r = i ? (i % 2 ? .62 : .40) : 0; flame(F, x + Math.cos(q) * r, y + Math.sin(q) * r * .85 - .05, z + .04, i ? (i % 2 ? .72 : 1.05) : 1.75, i ? .56 : .46); const p = F.pts[i]; p.lean = i ? -Math.cos(q) * .55 : 0; p.t = .03 * i; } say(G, 'beaconfire', 'fire', far ? .7 : .4); // the roar of the draught is 2.8 s long and ends with the burst
  H.roar = H.life - 2.8;
}
function hearthStep(G, dt) {
  const S = arts(G); for (let i = B.hearths.length - 1; i >= 0; i--) {
    const H = B.hearths[i]; H.t += dt; if (H.roar !== undefined && H.t >= H.roar) { H.roar = undefined; say(G, 'beardraught', 'gale', .85); } const k = Math.min(1, H.t * 3), grow = ss(0, H.life, H.t); if (H.wet) { if (Math.random() < dt * 22) steam(G, H.x + rr(-.5, .5), H.y + rr(-.4, .4), H.z + .1, .8, 1); if (H.t > H.life) B.hearths.splice(i, 1); continue; }
    for (const f of near(G, H.x, H.y, H.R, H.z, 2.2)) { const a = f.a; if (f.D.boss || a.hop || a.swims) continue; const dx = H.x - a.pos.x, dy = H.y - a.pos.y, d = Math.hypot(dx, dy); if (d < .45 + a.r * .5) continue; const v = (small(f) ? 5.2 : 1.9) * k * (.55 + .45 * (1 - d / (H.R + a.r))) * (1 + .4 * grow) * Math.min(1, d); a.kb.x = damp(a.kb.x, dx / d * v, 9, dt); a.kb.y = damp(a.kb.y, dy / d * v, 9, dt); if (small(f) && d < 2) slowed(G, f, 9, dt); if (Math.random() < dt * 9) dust(G, a.pos.x - dx / d * a.r, a.pos.y - dy / d * a.r, a.pos.z, 1, 1.2, { s: .05, s1: .16 }); }
    if ((H.gust -= dt) < 0) { H.gust = .55; mg(G, 'wind', H.x, H.y, H.R, -1.1, .7); if (H.t > .3) G.snd.play('gale', .16 + .10 * grow); }
    if (Math.random() < dt * (34 + 30 * grow)) { const q = rr(0, TAU), r = H.R * rr(.45, 1), v = rr(4, 6.5), c = Math.cos(q), s = Math.sin(q); G.fx.one(H.x + c * r, H.y + s * r, H.z + rr(.08, .5), { shape: EMBER, c: Math.random() < .3 ? PALE : HOT, s: rr(.03, .065), s1: .01, life: r / v, vx: -c * v - s * 1.6, vy: -s * v + c * 1.6, vz: rr(.2, 1.0) }); } if (Math.random() < dt * 26) { const q = rr(0, TAU), r = H.R * rr(.5, .95), v = 9, c = Math.cos(q), s = Math.sin(q); G.fx.one(H.x + c * r, H.y + s * r, H.z + rr(.1, .4), { shape: STREAK, c: [1, .88, .68], a: .6, s: rr(.016, .03), s1: 0, w: rr(8, 13), life: .2, vx: -c * v, vy: -s * v, vz: .3, rot: null }); }
    if (Math.random() < dt * 12) S.card({ x: H.x + rr(-.35, .35), y: H.y - .1, z: H.z + .3, h: rr(.9, 1.5) * (1 + .6 * grow), w: .42, life: rr(.35, .5), rise: .08, cold: cold(G), bend: rr(-.15, .15), vz: rr(1.2, 2.6) }); G.lights.push({ x: H.x, y: H.y - .2, z: H.z + 1.1, r: 6 + 2.5 * grow, c: HOT, i: (.8 + .5 * grow) * k * (1 + .06 * Math.sin(G.time * 23)) });
    if (H.t > H.life - .16 && !H.dim) { H.dim = 1; H.mark?.stop(); say(G, 'sp_charge', null, .5); } if (H.t >= H.life) { B.hearths.splice(i, 1); burst(G, H); }
  }
}
function burst(G, H) { // everything that was drawn in goes out again at once
  const big = has(G, 'bearer_chimney'), S = arts(G), { x, y, z } = H; if (!big) { crash(G, x, y, z, 1.7, { k: 1.9 * G.mul, cold: cold(G), coals: 12, free: 1 }); S.puff({ kind: cold(G) ? 9 : 8, x, y, z: z + 1.1, h: 2.0, life: .15, a: 1 }); for (let i = 0; i < 18; i++) { const q = i / 18 * TAU + rr(-.1, .1), c = Math.cos(q), n = Math.sin(q), v = rr(3.4, 5); S.card({ x: x + c * .6, y: y + n * .5, z: z + .02, h: rr(1.1, 1.7), w: .56, life: rr(.32, .46), rise: .04, cold: cold(G), bend: -c * .5, b1: c * 1.1, vx: c * v, vy: n * v * .9 }); } for (let i = 0; i < 7; i++) S.card({ x: x + rr(-.45, .45), y: y + rr(-.3, .3), z: z + rr(0, .4), h: rr(1.7, 2.7), w: .42, life: rr(.40, .62), rise: .05, cold: cold(G), bend: rr(-.2, .2), vz: rr(1.5, 3.5), t: -.015 * i }); mg(G, 'light', x, y, z + 1.6, 10, HOT, 1.4, .6); return; }
  crash(G, x, y, z, 2, { k: 3.6 * G.mul, cold: cold(G), coals: 16, free: 1 }); for (let i = 0; i < 34; i++) { // all feet on the ground: the tall ones stand at the back, the low ones in front hide where they begin
    const w = i / 34, b = (i * 5 % 9) / 8, k = Math.min(1, .5 + w * 4) * (1 - .55 * ss(.62, 1, w)), h = lerp(1.7, rr(6.2, 7.8), b ** 1.5) * k, q = rr(-1, 1) * lerp(.95, .22, b); S.card({ x: x + q, y: y - .55 + b * .95 + Math.abs(q) * .2, z: z + .01, h, w: lerp(.52, .19, b), life: rr(.34, .50), rise: .09, cold: cold(G), bend: q * lerp(-.35, -.16, b) + rr(-.05, .05), b1: rr(-.10, .10), t: -.86 * w }); }
  S.puff({ kind: cold(G) ? 9 : 8, x, y, z: z + 1.3, h: 2.4, life: .15, a: 1 }); mg(G, 'light', x, y, z + 2.4, 13, HOT, 1.7, .9); G.shake(.3); say(G, 'blast', 'greatslam', .8); for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, r = rr(.2, .75); S.card({ x: x + Math.cos(q) * r, y: y + Math.sin(q) * r * .8, z: z + rr(0, .6), h: rr(1.6, 3.0), w: .40, life: rr(.5, .85), rise: .08, cold: cold(G), bend: Math.cos(q) * .25, vz: rr(2, 6), t: -.02 * (i % 5) }); } for (let i = 0; i < 26; i++) G.fx.one(x + rr(-.6, .6), y + rr(-.4, .4), z + rr(.3, 4), { shape: EMBER, c: i % 3 ? HOT : PALE, s: rr(.05, .11), s1: 0, life: rr(.8, 1.7), vz: rr(3, 9), vx: rr(-1.4, 1.4), vy: rr(-1, 1), g: 2, sway: .7 }); for (let i = 0; i < 6; i++) S.puff({ kind: 6, x: x + rr(-.6, .6), y: y + .2, z: z + 3 + i * .7, h: .5, h1: rr(1.1, 1.6), vz: rr(1.4, 2.4), vx: rr(-.5, .5), life: rr(1.1, 1.7), drag: .8, a: .55, t: -.25 - .05 * i });
}

// ---------- 4. Coal Rain ----------
function rain(G) {
  const A = G.arms, a = G.a, C = chainOf(A), S = arts(G), dir = facing(G); a.yawT = dir; mg(G, 'dim', .30, 2.8);
  const act = A.go('brrain', { skill: 1, own: 1, live: 0, B: { k: .7 * G.mul, kb: 4.2, p: 1, soft: 1, free: 1 }, during(m, t, dt, ix, iy, il) {
    a.want.multiplyScalar(Math.exp(-13 * dt)); if (t < .58) { a.inv = Math.max(a.inv, .10); C.big = 1.9 * ss(.1, .5, t); m.long = 1; C.long = 9.5 * ss(.10, .34, t) * (1 - .6 * ss(.54, .60, t)); C.stoked = Math.max(C.stoked, .2); } for (const [i, q] of [.12, .29, .42].entries()) if (t > q && (m.lap || 0) <= i) { m.lap = i + 1; m.seen.clear(); m.n = 0; whoosh(G, .7 + .15 * i, i !== 1); if (!i) say(G, 'chainrattle', 'sp_chain', .6); roll(G, a.pos.x, a.pos.y, a.pos.z, 7 + 2 * i, 2.6 + i, { s: .9 }); mg(G, 'wind', a.pos.x, a.pos.y, 3.4 + i, .9 + .2 * i, .6); G.shake(.08 + .05 * i); }
    if (t > .09 && t < .54) { const b = C.rope.s; if (Math.random() < dt * 90) G.fx.one(b.x, b.y, b.z, { shape: EMBER, c: C.look.light, s: rr(.05, .09), s1: 0, life: rr(.5, 1), vx: C.rope.bv.x * .2 + rr(-1, 1), vy: C.rope.bv.y * .2 + rr(-1, 1), vz: rr(.4, 2.2), g: 2 }); G.lights.push({ x: a.pos.x, y: a.pos.y - .5, z: a.pos.z + 1.4, r: 7, c: C.look.light, i: .7 * ss(.09, .3, t) }); }
    if (t > .585 && !m.up) { m.up = 1; say(G, 'sp_release', 'zip', .8); G.snd.play('big', .7); roll(G, a.pos.x, a.pos.y, a.pos.z, 12, 3.4); mg(G, 'wind', a.pos.x, a.pos.y, 5, 1.4, .8);  G.shake(.2); }
    if (t > .665 && !m.top) { m.top = 1; const b = C.rope.s, n = 30; S.puff({ kind: C.look.cold ? 9 : 8, x: b.x, y: b.y, z: b.z, h: 2.1, life: .16, a: 1 }); mg(G, 'play', 'blossom', b.x, b.y, b.z, { s: 1.7, t: .5 }); mg(G, 'light', a.pos.x, a.pos.y - .5, a.pos.z + 3.4, 15, C.look.light, 1.6, 1.0); say(G, 'blast', 'boom', .8); say(G, 'coals', 'clank', .8); G.shake(.3); mg(G, 'punch', -.12, .5); for (let i = 0; i < 18; i++) { const q = i / 18 * TAU, v = rr(3, 7); S.card({ x: b.x, y: b.y, z: b.z - .2, h: rr(.6, 1.1), life: rr(.3, .5), rise: .04, cold: C.look.cold, bend: Math.cos(q) * .5, turn: Math.atan2(-Math.cos(q), .6 + Math.sin(q)), vx: Math.cos(q) * v, vy: Math.sin(q) * v * .5, vz: Math.sin(q) * v * .8 }); } G.fx.burst(b, 40, { shape: EMBER, c: C.look.light, v: 9, up: 5, g: 7, s: .09, life: 1.1 }); pour(G, a.pos.x + Math.sin(dir) * 1.6, a.pos.y - Math.cos(dir) * 1.6, a.pos.z, n); }
    if (m.top && Math.random() < dt * 14 && t < .84) { const b = C.rope.s; G.fx.one(b.x, b.y, b.z, { shape: EMBER, c: C.look.light, s: .06, s1: 0, life: .6, vz: 1 }); } G.zoom += .5 * (1 - Math.exp(-2.4 * dt)); G.turn(a, dir, 8, dt); A.leave(m, t, il);
  } });
  joined(A, act, (t, o) => { const q = -2.1 + turned(SPINS, t, 1) + 1.55 * ss(.05, .16, t), r = lerp(lerp(1.5, 2.5, ss(.08, .24, t)), 3.7, ss(.26, .50, t)), z = lerp(lerp(.8, .55, ss(.02, .12, t)), 2.3, ss(.16, .50, t)), u = clamp((t - .535) / .12), e = 1 - (1 - u) ** 2, w = ss(.80, .93, t); o[0] = Math.sin(q) * r * (1 - ss(0, .7, u)) + .35 * w; o[1] = Math.cos(q) * r * (1 - ss(0, .7, u)) + .25 * ss(.3, 1, u) + .85 * w; o[2] = lerp(lerp(z, 5.7, e), .75, w * w * (3 - 2 * w)); }); return true;
}
function pour(G, x, y, z, n) { B.rains.push({ x, y, z, n, i: 0, t: -.12, gold: has(G, 'bearer_gold') ? 1 : 0, cold: cold(G) }); say(G, 'bearrain', 'sp_firewave', .8); }
function rainStep(G, dt) {
  for (let k = B.rains.length - 1; k >= 0; k--) { const R = B.rains[k]; R.t += dt; const want = Math.min(R.n, Math.floor(R.t / 1.45 * R.n)); while (R.i < want) one(G, R, R.i++); if (R.i >= R.n) B.rains.splice(k, 1); }
}
function one(G, R, i) { // one coal out of the sky. Every other one looks for a foe
  const C = forgeOf(G), foes = near(G, R.x, R.y, 7, R.z, 2.4), f = i % 5 < 3 && foes.length ? foes[i % foes.length] : null, q = i * 2.4 + rr(-.3, .3), r = 1.4 + 4.3 * Math.sqrt(((i * 7) % R.n + .5) / R.n); let x = f ? f.a.pos.x + f.a.vel.x * .4 + rr(-.4, .4) : R.x + Math.cos(q) * r, y = f ? f.a.pos.y + f.a.vel.y * .4 + rr(-.4, .4) : R.y + Math.sin(q) * r * .85; if (!Number.isFinite(x + y)) return; const g = floor(G, x, y, R.z), T0 = .62, vx = -2.6, gold = R.gold && i % 3 === 2;
  C.add({ x: x - vx * T0, y: y + .2, z: (Math.abs(g - R.z) < 2.5 ? g : R.z) + 9, vx, vy: -.3, vz: -9.2, s: gold ? .15 : rr(.13, .19), sky: rr(1.7, 2.5), life: 3.4, hot: 3.0, big: 1.2, cold: R.cold ? 1 : 0, burn: gold ? 0 : 1, fall: c => gold ? golden(G, c) : fell(G, c, i) });
}
function fell(G, c, i) {
  const S = arts(G), k = chainOf(G.arms).look; S.puff({ kind: c.cold ? 9 : 8, x: c.x, y: c.y, z: c.z + .3, h: .8, life: .12, a: 1 }); for (let j = 0; j < 4; j++) { const q = j / 4 * TAU + rr(-.4, .4); S.card({ x: c.x + Math.cos(q) * .28, y: c.y + Math.sin(q) * .24, z: c.z, h: rr(.6, 1.1), w: .5, life: rr(.28, .46), rise: .05, cold: k.cold, bend: Math.cos(q) * .7, vx: Math.cos(q) * 1.2, vy: Math.sin(q) }); } G.fx.burst(c, 9, { shape: EMBER, c: k.light, v: 3.4, up: 4, g: 7, s: .07, life: .6 }); if (i % 2 === 0) mg(G, 'mark', 'scorch', c.x, c.y, .55, { t: 3 }); S.glow(c.x, c.y, c.z + .5, 4.2, k.light, .9, .3); roll(G, c.x, c.y, c.z, 4, 1.9, { s: .7 }); G.shake(.07); say(G, i % 3 ? 'cinderpop' : 'boom', 'boom', i % 3 ? .5 : .32); for (let j = 0; j < 3; j++) mg(G, 'chip', c.x, c.y, c.z + .1, { s: rr(.04, .07), v: 2.4, up: 3, k: 2, c: [.55, .48, .42], floor: c.z });
  for (const f of near(G, c.x, c.y, .85, c.z, 1.7)) { G.hit(f, .75 * G.mul, { x: f.a.pos.x - c.x || .01, y: f.a.pos.y - c.y || .01 }, 1.6, .7, { soft: 1, free: 1, fire: 1 }); if (!f.dead) alight(G, f); }
}
function golden(G, c) { fell(G, c, 1); c.life = 0; const p = { x: c.x, y: c.y, z: c.z + .4 }; later(G, .12, () => { if (!away(G)) home(G, p, 1, () => { if (!away(G)) { give(G, G.maxHp * .025, 1); say(G, 'handbell', 'glasstap', .22); } }); }); }

// ---------- the path, step by step ----------
function pathStep(G, dt) {
  const a = G.a, m = a.act; if (!ready(G)) return;
  if (m && (m.name === 'ch3' || m.name === 'chloose') && m.hitDown && !m.br) { m.br = 1; if (has(G, 'bearer_bed')) bed(G, m.ax, m.ay, floor(G, m.ax, m.ay, a.pos.z + (m.gz || 0))); if (has(G, 'bearer_drag')) { const L = near(G, m.ax, m.ay, 1.5, a.pos.z + (m.gz || 0), 1.8).filter(f => small(f) && !f.a.hop && !f.a.swims).slice(0, 3); if (L.length) B.haul = { act: m, L, at: m.name === 'ch3' ? .58 : .50 }; } }
  const H = B.haul; if (H) { if (H.act !== m) B.haul = null; else if (m.t / m.dur > H.at) { B.haul = null; const ux = Math.sin(a.yawT), uy = -Math.cos(a.yawT); H.L.forEach((f, i) => { if (!alive(G, f) || f.a.hop) return; const w = (i - (H.L.length - 1) / 2) * 1.0, x = a.pos.x + ux * 1.5 - uy * w, y = a.pos.y + uy * 1.5 + ux * w, z = floor(G, x, y, a.pos.z); if (solid(G, x, y, z + .5) || Math.abs(z - a.pos.z) > .8) return; f.stun?.(1.0); G.hop(f.a, x, y, { z, h: .55, dur: .34, land: () => { if (!f.removed) { roll(G, f.a.pos.x, f.a.pos.y, f.a.pos.z, 6, 1.9); G.snd.play('land', .5); G.shake(.08); } } }); }); say(G, 'chainrattle', 'sp_chain', .9); } }
  if (has(G, 'bearer_own') && G.save.hp < G.maxHp && !a.dead) { let by = false; for (const F of B.fires) { if (F.t > F.life) continue; for (const p of F.pts) if (Math.hypot(p.x - a.pos.x, p.y - a.pos.y) < 2.2 && Math.abs(p.z - a.pos.z) < 1.5) { by = true; break; } if (by) break; } B.cured = by ? B.cured + dt : 0; if (by && Math.random() < dt * 9) { const c = belly(G); G.fx.one(c.x + rr(-.5, .5), c.y - .2, a.pos.z + .1, { shape: EMBER, c: [1, .80, .42], s: rr(.03, .06), s1: 0, life: rr(.7, 1.1), vz: rr(1, 1.8), sway: .5 }); } if (B.cured > 1) { B.cured = 0; give(G, G.maxHp * .022); } }
}
const mod = {
  tick(G, dt) {
    common(G, dt); if (B.visit !== G.visit) { mod.clear(G); B.visit = G.visit; } if (away(G)) { if (B.live) { mod.clear(G); B.live = 0; } return; } B.live = 1; if (!arts(G)) return; if (G.save.calling === 'bearer') pathStep(G, dt); rainStep(G, dt); hearthStep(G, dt); fireStep(G, dt); arts(G).late?.();
  },
  clear() { for (const s of B.sheets) { s.F = null; s.m.visible = false; } for (const h of B.hearths) h.mark?.stop(); B.fires.length = B.hearths.length = B.rains.length = 0; B.haul = null; B.cured = 0; },
};

const step = (id, name, text, more) => ({ id: 'bearer_' + id, name, text, ...more });
const ready = G => !!(G.arms?.go && G.arts && G.arms.moves);
const skill = f => G => { if (!ready(G) || G.arm !== 'chain') return false; if (!M.in) { Object.defineProperty(M, 'in', { value: 1 }); G.arms.moves(M); } return f(G); };
export default {
  id: 'bearer', gift: GIFTS.bearer,
  skills: [
    { id: 'bearer_wall', name: 'Fire Line', arm: 'chain', cost: 16, cd: 6, lvl: 1, icon: 'bearer_wall', text: 'You drag the basket along the ground in a wide bow. A wall of fire stands there for a while. Foes walk through it slowly and catch fire.' },
    { id: 'bearer_breath', name: 'Stoke', arm: 'chain', cost: 14, cd: 15, lvl: 1, icon: 'bearer_breath', text: 'You blow into the coals. A tongue of fire shoots forward, and for ten seconds the basket is white hot: it lights up the place, burns longer and strikes a third harder.' },
    { id: 'bearer_draught', name: 'Hungry Hearth', arm: 'chain', cost: 22, cd: 12, lvl: 2, icon: 'bearer_draught', text: 'You throw the basket far out and tip the coals into a heap. The fire draws in the air and every foe near it, and then it bursts.' },
    { id: 'bearer_rain', name: 'Coal Rain', arm: 'chain', cost: 38, cd: 26, lvl: 3, icon: 'bearer_rain', text: 'Three great turns, each wider than the last, then the basket goes straight up and empties itself. Burning coals rain on the foes around you.' },
  ],
  cast: { bearer_wall: skill(wall), bearer_breath: skill(breath), bearer_draught: skill(draught), bearer_rain: skill(rain) },
  path: [
    { id: 'embers', name: 'Embers', text: 'Fire that stays. For a Bearer who chooses the ground.', steps: [
      step('long', 'Long Embers', 'The Fire Line burns three seconds longer.', { cost: 1 }),
      step('bed', 'Bed of Coals', 'Where a throw comes down, the ground burns for four seconds.', { cost: 1 }),
      step('smoke', 'Smoke in the Eyes', 'Foes that burn hit a quarter less hard.', { cost: 2 }),
      step('house', 'House to House', 'When a burning foe falls, its fire jumps to every foe within three steps of it.', { cost: 2 }),
      step('ring', 'Closed Ring', 'The Fire Line runs all the way round you. Nothing reaches you while you turn.', { cost: 3 })] },
    { id: 'chain', name: 'Chain', text: 'Iron that pulls. For a Bearer who decides where the foe stands.', steps: [
      step('reach', 'Three More Links', 'Throws, circles and the Hungry Hearth reach a fifth further.', { cost: 1 }),
      step('forged', 'Forged Links', 'Four more attack, and one blow in twenty more is a critical one.', { cost: 1, stat: { atk: 4, crit: .05 } }),
      step('drag', 'Haul', 'When you heave the basket home after a throw, small foes come with it and land at your feet.', { cost: 2 }),
      step('firm', 'Rooted', 'The basket circles faster. As long as it circles, blows do half the harm and cannot stop you.', { cost: 2 }),
      step('chimney', 'Chimney', 'The Hungry Hearth pulls from further away and for longer, and ends as a pillar of fire as high as a house.', { cost: 3 })] },
    { id: 'warmth', name: 'Warmth', text: 'Coals for a cold house. For a Bearer who brings everybody home.', steps: [
      step('coat', 'Winter Coat', 'You have 25 more health.', { cost: 1, stat: { hp: 25 } }),
      step('own', 'By the Fire', 'Close to your own fire you heal a little every second.', { cost: 1 }),
      step('back', 'Fire Gives Back', 'When a burning foe falls, a warm light leaves it and gives you some health and light.', { cost: 2 }),
      step('deep', 'Deep Breath', 'Stoke lasts five seconds longer and closes wounds at once.', { cost: 2 }),
      step('gold', 'Golden Coals', 'Every third coal of the Coal Rain is golden. It flies to you and heals you.', { cost: 3 })] },
  ],
  init(G) {
    tools(G); gifts(G); if (!B.sheets.length) for (let i = 0; i < 3; i++) { const m = sheet(G, sheetMat(LINE), 1, ROWS - 1, () => [0, 0, -99, 0, 0, -99]); m.geometry.setDrawRange(0, 6); warm(m); B.sheets.push({ m, F: null, n: 0 }); }
    ground(G, 'draught', `float A=8.,w=t/6.28318*A+log(r+.07)*2.1,k=floor(w),u=abs(fract(w)-.5)*2.,h=gh(vec2(mod(k,A),3.)),g=fract(r*(1.5+.5*h)+uTime*(.95+.4*h)+h*7.),on=smoothstep(0.,.10,uK)*(1.-smoothstep(.90,1.,uK)),tip=smoothstep(.12,.30,g)*(1.-smoothstep(.62,.98,g)),W=.34*tip*(.45+.55*r); float wob=(gn(p*5.+uTime*.6)-.5)*.10; if(u+wob<W&&r>.17&&r<.97){ a=.92*(1.-smoothstep(.70,.97,r))*on; c=u+wob<W*.45?mix(vec3(1.25,.86,.42),vec3(1.1,.66,.30),r):mix(vec3(1.05,.42,.10),vec3(.86,.40,.16),r); } float e=abs(r-.965+wob*.12); if(e<.006) a=max(a,.40*on); if(r<.97) a=max(a,.07*on);`); runs(G, mod);
    guard(G); if (!B.guard) { B.guard = 1; FORCE.wards.push({ stop() { B.was = G.a.act?.name; }, firm: () => B.was === 'chcirc' && G.save.calling === 'bearer' && has(G, 'bearer_firm') }); }
  },
  tick(G) { runs(G, mod); },
  clear(G) { mod.clear(G); },
  skill(G, id) { if (id.startsWith('bearer_')) brighten(G, id); },
  weigh(G, f, k, o) { if (o.fire) f.brHot = G.time + .1; return G.arm !== 'chain' || !G.arms ? 1 : 1.62 * (chainOf(G.arms).stoked > 0 && !G.a.act?.skill ? 1.33 : 1); },
  hurt(G, d, from) { if (has(G, 'bearer_smoke') && burns(G, from)) d *= .75; if (has(G, 'bearer_firm') && G.a.act?.name === 'chcirc') d *= .5; return d; },
  slain(G, f) {
    if (away(G) || (f.dist ?? 0) > 14 || !burns(G, f)) return; const c = f.center(); dropCoal(G, f, cold(G)); if (has(G, 'bearer_back')) home(G, c, 1, () => { if (!away(G)) { give(G, G.maxHp * .04, 4); say(G, 'sp_heal', 'heal', .3); } });
    if (has(G, 'bearer_house') && !f.brGone) { f.brGone = 1; const L = near(G, f.a.pos.x, f.a.pos.y, 3.2, f.a.pos.z, 1.8).filter(q => q !== f && !burns(G, q)); if (L.length) { const S = arts(G); for (const q of L) { const dx = q.a.pos.x - f.a.pos.x, dy = q.a.pos.y - f.a.pos.y; for (let i = 0; i < 5; i++) S.card({ x: f.a.pos.x + rr(-.15, .15), y: f.a.pos.y + rr(-.1, .1), z: f.a.pos.z + .25, h: rr(.8, 1.3), w: .5, life: .20, rise: .03, cold: cold(G), bend: -Math.sign(dx) * .8, vx: dx / .2, vy: dy / .2, vz: rr(0, 1.2), t: -.022 * i }); } say(G, 'sp_firewave', 'flare', .4); later(G, .12, () => { if (!away(G)) for (const q of L) if (alive(G, q)) { sear(G, q, .5 * G.mul); alight(G, q); } }); } }
  },
};
export { B as bearer, M as BEARER }; void ARTS; void DEG; void T; void _q;

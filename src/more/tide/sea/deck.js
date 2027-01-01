// People on deck: who steers sits or stands at the tiller or the wheel with the hands on it, who sails holds the sheet, the others sit on the benches, stand at the rail and look ahead.
// The feet go along with the boat. Everybody is placed for each picture from the boat as it lies in the water at that moment
import * as T from '../../../../vendor/three.module.js';
import { act, K, POSE, upon, start, stop } from './moves.js';
const leave = () => {}; // in the agents' game somebody may be at work when they are called aboard
const { sin, cos, min, max, hypot, abs, PI } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => Math.atan2(sin(a), cos(a)), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), EL = 54 * PI / 180, SE = sin(EL), CE = cos(EL);
// ---------- how they sit and stand ----------
const keys = (dur, base, L) => ({ dur, keys: L.map(([t, k]) => K(t, upon(k, base))) }), B = POSE.bench, R = POSE.rim, H = z => ({ ...B, hip: [0, .41, z] });
const LOOKS = [[0, {}], [.18, { hd: [.02, 0, .34], ch: [0, 0, .05] }], [.36, { hd: [-.03, .04, .30], sp: [.03, 0, 0] }], [.52, { hd: [.08, 0, -.06], sp: [-.02, 0, 0] }], [.72, { hd: [0, -.04, -.36], ch: [.02, 0, -.06] }], [.86, { hd: [-.02, 0, -.22] }], [1, {}]];
act('deck_sit', keys(11, B, LOOKS)); act('deck_rim', keys(12, R, LOOKS));
act('deck_warm', keys(9, B, [[0, {}], [.2, { sp: [.10, 0, 0], ch: [.10, 0, 0], hd: [-.08, 0, .1] }], [.55, { sp: [.13, 0, 0], ch: [.12, 0, .04], hd: [-.12, 0, -.2] }], [.8, { sp: [.05, 0, 0], hd: [0, 0, .15] }], [1, {}]]));
act('deck_helm', keys(8, B, [[0, { ch: [-.02, 0, 0] }], [.3, { hd: [-.05, 0, .12], sp: [-.03, .02, 0] }], [.62, { hd: [-.02, 0, -.16], sp: [.02, -.02, 0] }], [1, { ch: [-.02, 0, 0] }]]));
const WIDE = { fL: [.085, -.10, 0], fR: [-.085, .08, 0], hip: [0, 0, -.045], sp: [.02, 0, 0] };
act('deck_stand', keys(9, WIDE, [[0, {}], [.25, { hip: [.02, 0, -.01], hd: [0, 0, .28] }], [.5, { hip: [0, 0, 0], hd: [-.04, 0, .10] }], [.75, { hip: [-.02, 0, -.012], hd: [0, 0, -.30] }], [1, {}]]));
act('deck_wheel', keys(7, { ...WIDE, fL: [.10, -.05, 0], fR: [-.10, .05, 0], hip: [0, .02, -.075], sp: [.10, 0, 0], ch: [.09, 0, 0], hd: [-.16, 0, 0] }, [[0, {}], [.3, { hip: [.015, 0, 0], hd: [0, 0, .16] }], [.7, { hip: [-.015, 0, -.01], hd: [0, 0, -.18] }], [1, {}]]));
act('deck_haul', keys(3.4, { fL: [.06, -.20, 0], fR: [-.08, .16, 0], hip: [0, .06, -.10], sp: [-.06, 0, 0], ch: [-.04, 0, 0], hd: [.02, 0, 0] }, [[0, {}], [.35, { hip: [0, .05, -.03], sp: [-.08, 0, .06], ch: [-.06, 0, .04] }], [.7, { hip: [0, -.02, .02], sp: [.05, 0, -.04] }], [1, {}]]));
act('deck_ease', keys(4.2, B, [[0, {}], [.4, { sp: [-.05, 0, .05], ch: [-.05, 0, .04], hd: [-.04, 0, .1] }], [.75, { sp: [.05, 0, -.03], hd: [-.08, 0, -.14] }], [1, {}]]));
act('deck_tiller', keys(7.5, { ...WIDE, fL: [.09, -.07, 0], fR: [-.09, .07, 0], hd: [-.08, 0, 0] }, [[0, {}], [.3, { hip: [.018, 0, -.006], hd: [0, 0, .2], ch: [0, 0, .05] }], [.7, { hip: [-.02, 0, -.012], hd: [0, 0, -.26], ch: [0, 0, -.05] }], [1, {}]]));
act('deck_climb', { dur: .5, in: 14, keys: [0, .125, .25, .375, .5, .625, .75, .875, 1].map(t => { const a = t * PI * 2, l = .5 + .5 * cos(a), r = 1 - l; return K(t, { fL: [.03, -.13, .30 * r], fR: [-.03, -.13, .30 * l], sp: [.10, 0, 0], ch: [.07, 0, .08 * cos(a)], hip: [.03 * cos(a), -.03, -.05], hd: [-.24, 0, 0] }, 'lin'); }) }); // the hands follow in rung()
act('deck_throw', { dur: .6, keys: [K(0, { ...WIDE, rh: [-.24, .04, 1.52], palmR: [0, -1, 0], dirR: [0, -.2, 1], hR: { r: .018 }, sp: [-.08, 0, -.30], ch: [-.10, 0, -.34], hd: [0, 0, .5] }), K(.42, { ...WIDE, rh: [-.26, .16, 1.60], palmR: [0, -1, 0], dirR: [0, .1, 1], hR: { r: .018 }, sp: [-.14, 0, -.42], ch: [-.14, 0, -.46], hd: [0, 0, .7] }), K(.60, { ...WIDE, rh: [-.10, -.48, 1.36], palmR: [0, 0, -1], dirR: [0, -1, .1], hR: 'open', sp: [.22, 0, .24], ch: [.20, 0, .30], hd: [-.18, 0, -.3], hip: [0, -.08, -.08] }, 'in'), K(1, { ...WIDE, rh: [-.05, -.40, 1.10], palmR: [0, 0, -1], dirR: [0, -1, -.3], hR: 'relaxed', sp: [.16, 0, .16], ch: [.12, 0, .2], hd: [-.12, 0, -.2] })] });
const DO = { tiller: ['deck_helm'], wheel: ['deck_wheel'], sheet: ['deck_haul'], sit: ['deck_sit', 'deck_warm'], rail: ['deck_stand', 'look', 'hip', 'deck_stand'], bow: ['deck_stand', 'shade', 'look', 'deck_stand'], stand: ['deck_stand', 'look', 'stretch'] };
const _a = V(), _b = V(), _c = V(), _d = V();
export class Deck {
  constructor(F) { this.F = F; this.G = F.G; this.on = new Map(); this.tmp = {}; }
  // the place i of a boat in the world, with its rocking. Whoever sits: the point of the seat, and the feet follow in lead()
  place(s, i, o = {}) {
    const S = s.K.seats, q = S[i % S.length]; let [x, y, z, t, what] = q; if (s.K.swap) { const w = s.lee = damp(s.lee ?? 1, sin(s.swing) > 0 ? 1 : -1, 2.4, this.dt || 0); x = x * w; t = t * w; if (what === 'tiller') y += (1 - abs(w)) * -.25; } // in the small boat both sit on the side where the wind comes from
    if (what === 'sit' && abs(x) > .9) x -= Math.sign(x) * .20 * max(0, -Math.sign(x) * sin(s.yaw)); // on the side toward the camera a skirt would hang over the rail
    if (what === 'wheel') y -= .27 * max(0, cos(s.yaw)) ** 1.5; // seen from the front the wheel lies lower in the picture, so one stands closer to reach it
    s.at(x, y, z, _a); o.x = _a.x; o.y = _a.y; o.z = _a.z; o.yaw = s.yaw + t; o.do = what; o.sits = what === 'sit' || what === 'tiller' && s.K.swap || what === 'sheet' && s.K.swap ? 1 : 0; o.high = z - s.K.floor; o.floor = s.at(x, y, s.K.floor, _b).z; return o;
  }
  // where a hand has to be so that one sees it on a point of the world. Figures are drawn leaning back, so only the place in the picture can agree: from all points that look right the one nearest to an easy hold c
  local(a, p, c, o = V()) { const k = 1 / a.scale, cy = cos(a.yaw), sy = sin(a.yaw), X = c[0] * cy - c[1] * sy, Y = c[0] * sy + c[1] * cy, A = EL - a.lean, u = sin(A), w = cos(A), dx = (p.x - a.pos.x) * k - X, dv = ((p.y - a.pos.y) * SE + (p.z - a.pos.z) * CE) * k - (u * Y + w * c[2]), y = Y + u * dv, x = X + dx; return o.set(x * cy + y * sy, -x * sy + y * cy, c[2] + w * dv); }
  dir(a, v, o = V()) { const c = cos(a.lean), n = sin(a.lean), Y = v.y * c - v.z * n, Z = v.y * n + v.z * c, cy = cos(-a.yaw), sy = sin(-a.yaw); return o.set(v.x * cy - Y * sy, v.x * sy + Y * cy, Z).normalize(); }
  // on a ladder: each hand holds a rung until the body has risen past it, then reaches two rungs higher. u: how many double rungs she has climbed, at(z): the middle of the ladder at a height
  rung(a, u, z, two, at) {
    const G9 = {}, c = cos(a.yaw), s = sin(a.yaw), ax = _d.set(-c, -s, 0), D = this.dir(a, ax).toArray(); for (const [S, e, o] of [['L', 1, 0], ['R', -1, .5]]) { const f = ((u + o) % 1 + 1) % 1, w = f < .62 ? 0 : (f - .62) / .38, h = f < .62 ? 1.44 - f * two : 1.44 - .62 * two + (.62 * two) * w * w * (3 - 2 * w), P = at(z + h, _c); P.x += c * e * .17; P.y += s * e * .17; const q = this.local(a, P, [e * .18, -.42, h / a.scale]); q.y += .07 * sin(PI * w); G9[S] = { at: q.toArray(), ax: D, r: .024 }; }
    a.grips = G9; a.held9 = 1;
  }
  // one figure at its place: feet, hands and the movement. me: the user's figure, whose own code has already moved it
  lead(s, i, a, p, dt) {
    const q = this.place(s, i, this.tmp), L = a.legs, k = a.scale; let X = q.x, Y = q.y, Z = q.floor; const yaw = p.look9 ?? q.yaw;
    if (q.sits) { // the hips have to be on the board as one sees it: the figure leans, so the feet are worked out from there
      const hip = q.high > .36 ? .42 : .40, hz = (a.b[0]?.z ?? .95) - (q.high > .36 ? .455 : .545), lx = 0, ly = hip * k, lz = hz * k, wx = lx * cos(yaw) - ly * sin(yaw), wy = lx * sin(yaw) + ly * cos(yaw), c = cos(a.lean), n = sin(a.lean); X = q.x - wx; Z = q.floor; const v = SE * q.y + CE * (q.z + .10 * k); Y = (v - CE * (Z - wy * n + lz * c)) / SE - wy * c - lz * n; }
    const far = hypot(X - a.pos.x, Y - a.pos.y) > 1.6 || p.new7 !== s.id; p.new7 = s.id; if (L) { if (far) { a.pos.set(X, Y, Z); a.yaw = yaw; a.floorZ = Z; L.reset(); L.was.copy(a.pos); a.chains?.forEach(c => { c.p = null; }); } else { const R9 = [L.f.R, L.f.L].map(f => [f, L.fig(f.x, f.y, {}), f.yaw - a.yaw]); a.pos.set(X, Y, Z); a.yaw = yaw; a.floorZ = Z; for (const [f, u, t] of R9) { const w = L.world(u.x, u.y); f.x = w.x; f.y = w.y; f.z = Z; f.yaw = yaw + t; } L.was.copy(a.pos); } } else { a.pos.set(X, Y, Z); a.yaw = yaw; }
    a.vel.set(0, 0, 0); a.want?.set?.(0, 0, 0); a.yawV = 0; const g = a.ges, w = p.throw9 > 0 ? null : q.do; if (p.throw9 > 0) p.throw9 -= dt;
    // the hands
    const G9 = {}, rud = s.rud || 0; if (q.do === 'tiller') { const [hx, hy, hz] = s.K.helm, [px, py] = s.K.pin, l = py - hy, t = -rud * .42, T9 = s.at(px + sin(t) * l + hx, py - cos(t) * l, hz, _c), D = s.at(px + sin(t) * (l + 1), py - cos(t) * (l + 1), hz, _d).sub(T9), S = this.local(a, T9, [0, -.24, q.sits ? .60 : .92]).x > 0 ? 'L' : 'R'; const h = { at: this.local(a, T9, [S === 'L' ? .24 : -.24, -.22, q.sits ? .60 : .92]).toArray(), ax: this.dir(a, D).toArray(), r: .017 }; G9[S] = h; p.hand9 = S; }
    else if (q.do === 'wheel') { const [hx, hy, hz, , r] = s.K.helm, o = clamp(rud * .75, -.62, .62); for (const [S, e] of [['L', 1], ['R', -1]]) { const t = e * .82 + o, T9 = s.at(hx + sin(t) * r * .86, hy + .03, hz + cos(t) * r * .86, _c), D = s.at(hx + sin(t) * r * .86 + cos(t), hy + .03, hz + cos(t) * r * .86 - sin(t), _d).sub(T9); G9[S] = { at: this.local(a, T9, [e * .20, -.36, .96]).toArray(), ax: this.dir(a, D).toArray(), r: .017 }; } p.hand9 = 'R'; }
    else if (q.do === 'sheet') { const z = q.sits ? .84 : 1.02, u = .03 * sin(this.G.time * 1.7); G9.R = { at: [-.05, -.34 + u, z], ax: [.2, -.9, .45], r: .013 }; G9.L = { at: [.05, -.47 + u, z + .09], ax: [.2, -.9, .45], r: .013 }; if (a.fingers && a.root.visible && s.set > .2) s.hand = a.shown('gripL', null, V()).clone(); }
    if (p.throw9 > 0) { delete G9.R; } a.grips = Object.keys(G9).length ? G9 : null; a.held9 = 1;
    if (g && !(p.throw9 > 0)) { const N = p.look9 !== undefined && DO[w]?.includes('deck_stand') ? ['deck_stand'] : DO[w] || DO.stand, now = g.now; /* who talks in a film keeps the hands away from the face */ if (!now || now.tag !== 'toil' || p.do9 !== w || !now.loop && now.t / now.dur > .9) { let n = N[(Math.random() * N.length) | 0]; if (w === 'sit' && q.high > .36) n = 'deck_rim'; if (w === 'tiller' && !q.sits) n = 'deck_tiller'; if (w === 'sheet' && q.sits) n = 'deck_ease'; if (!start(p, n, null, {})) start(p, 'deck_stand', null, {}); p.do9 = w; } }
  }
  // everybody aboard one boat. crew: ids in the order of the seats, 'me' is the user (sea.js moves them), null an empty seat
  crew(s, dt, shown) {
    this.dt = dt / max(1, s.crew.length); const F = this.G.folks; for (let i = 0; i < s.crew.length; i++) { const id = s.crew[i]; if (!id || id === 'me') continue; const p = typeof id === 'object' ? id : F.get(id); if (!p) continue; this.on.set(p, s.id); const q = this.place(s, i, this.tmp); p.to.x = q.x; p.to.y = q.y; p.lz = q.floor; p.yaw = q.yaw; const a = p.a; if (!a) continue; if (!p.mine) { leave(p); p.mine = 7; } if (p.throw9 && p.throw9 < 0) p.throw9 = 0;
      const near = shown && p.fade > 0; a.away = false; a.root.visible = !!near; if (a.shade) a.shade.m.visible = false; if (!near) { a.pos.set(q.x, q.y, q.floor); p.new7 = null; continue; } p.a = a; this.lead(s, i, a, p, dt); if (p.pole || p.sword) a.carry = null; const film = this.G.film; if (film?.crew9) this.G.film = null; /* the film of the day: hands stay at work */ try { a.update(dt, .5 + .5 * clamp((s.v || 0) / 6)); } finally { this.G.film = film; } }
  }
  // somebody goes ashore: the hands let go, the feet belong to them again
  loose(p) { this.on.delete(p); const a = p.a; if (a?.held9) { a.grips = null; a.held9 = 0; a.floorZ = undefined; stop(p); } if (p.mine === 7) p.mine = 0; p.new7 = null; p.do9 = null; p.new9 = 1; }
  leave(s) { for (const [p, id] of [...this.on]) if (id === s.id) this.loose(p); }
  // those who are no longer in any crew
  tidy() { for (const [p, id] of [...this.on]) { const s = this.F.L.get(id); if (!s || !s.crew.some(c => c === p || c === p.id)) this.loose(p); } }
  free() { for (const p of [...this.on.keys()]) this.loose(p); }
}

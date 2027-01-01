import * as T from '../vendor/three.module.js';
import { U } from './look.js';
// Hands. Finger poses that melt into each other, and arms that bring a hand to what it holds without breaking the wrist.
// Hand space, here and in art/hand.py: along the hand, toward the thumb, out of the palm.
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const MCP = [[.0650, .0232, .0002], [.0676, .0077, -.0010], [.0645, -.0077, -.0006], [.0578, -.0224, .0012]], LONG = [.0610, .0695, .0650, .0505], PART = [.45, .31, .24], THICK = [.0076, .0078, .0075, .0065];
// f: how far the three joints of the index, middle, ring and little finger bend. th: where the three bones of the thumb point.
// sp: how much the fingers spread (1 as modelled) and a turn all of them share.
export const FIST = {
  relaxed: { f: [[.24, .38, .22], [.30, .48, .28], [.38, .56, .32], [.46, .60, .34]], th: [[.80, .44, .40], [.93, .20, .30], [.98, .04, .20]], sp: [.30, -.02] },
  swing: { f: [[.40, .62, .34], [.48, .74, .40], [.56, .80, .44], [.62, .82, .46]], th: [[.74, .46, .49], [.90, .16, .40], [.95, -.06, .30]], sp: [.22, -.03] }, // half closed, the way a hand hangs when its owner runs
  open: { f: [[.00, .06, .04], [-.02, .05, .04], [.02, .07, .05], [.05, .10, .06]], th: [[.62, .74, .24], [.78, .60, .18], [.86, .50, .10]], sp: [1.15, .01] },
  hold: { f: [[.16, .22, .14], [.20, .24, .16], [.22, .28, .18], [.24, .34, .20]], th: [[.66, .75, .05], [.84, .54, -.04], [.91, .41, -.07]], sp: [.95, .0] },
  fist: { f: [[1.20, 1.45, .80], [1.28, 1.50, .85], [1.34, 1.50, .85], [1.38, 1.45, .85]], th: [[.52, .50, .69], [.62, -.38, .68], [.55, -.78, .30]], sp: [.10, -.05] },
  loose: { f: [[.66, .92, .50], [.76, 1.00, .56], [.84, 1.04, .58], [.90, 1.02, .58]], th: [[.66, .44, .60], [.84, .02, .54], [.88, -.30, .36]], sp: [.20, -.04] },
  point: { f: [[.02, .08, .05], [1.05, 1.35, .75], [1.25, 1.42, .80], [1.32, 1.40, .80]], th: [[.56, .46, .69], [.72, -.30, .62], [.68, -.66, .30]], sp: [.30, -.02] },
  draw: { f: [[.42, 1.42, .52], [.42, 1.46, .52], [.60, 1.42, .60], [1.20, 1.40, .80]], th: [[.78, .34, .52], [.93, -.02, .36], [.95, -.18, .26]], sp: [.15, -.03] },
  book: { f: [[.04, .18, 1.20], [.04, .20, 1.25], [.06, .24, 1.25], [.10, .30, 1.15]], th: [[.52, .80, .30], [.72, .62, .30], [.86, .42, .28]], sp: [.60, .0] },
  // for spells
  spread: { f: [[-.12, .03, .02], [-.16, .03, .02], [-.12, .05, .03], [-.04, .08, .05]], th: [[.42, .88, .20], [.50, .85, .12], [.58, .81, .06]], sp: [2.1, .0] },
  flat: { f: [[.02, .03, .02], [.00, .03, .02], [.02, .04, .02], [.05, .06, .04]], th: [[.80, .52, .26], [.93, .30, .18], [.97, .18, .12]], sp: [.22, .0] },
  cupped: { f: [[.42, .40, .26], [.46, .44, .28], [.50, .48, .30], [.54, .52, .32]], th: [[.62, .62, .48], [.78, .42, .46], [.86, .26, .42]], sp: [.15, .0] },
  claw: { f: [[-.05, .95, .62], [-.08, 1.00, .66], [-.04, 1.00, .66], [.04, .98, .62]], th: [[.50, .74, .45], [.72, .36, .60], [.80, -.04, .60]], sp: [1.7, .0] },
  two: { f: [[.02, .06, .04], [.00, .06, .04], [1.25, 1.42, .80], [1.32, 1.40, .80]], th: [[.56, .42, .71], [.70, -.36, .62], [.64, -.70, .30]], sp: [.12, -.02] },
  pinch: { f: [[.80, .86, .36], [.40, .46, .26], [.28, .36, .22], [.18, .28, .18]], th: [[.62, .50, .60], [.84, .10, .53], [.90, -.05, .43]], sp: [.80, .0] },
};
// a pinch that leaves room for a small round thing of radius r (seen at hand size 1)
const WIDE = { f: [.52, .72, .30], th: [[.62, .62, .48], [.80, .36, .48], [.86, .20, .47]] }, pinched = r => { const k = clamp((2 * r + .001) / .023, 0, 1.15), p = FIST.pinch, m = (a, b) => a.map((x, i) => lerp(x, b[i], k)); return { f: [m(p.f[0], WIDE.f), p.f[1], p.f[2], p.f[3]], th: p.th.map((v, j) => m(v, WIDE.th[j])), sp: p.sp }; };
const CLOSED = [[.30, .62, .73], [.52, -.40, .75], [.90, -.40, .14]];
const TAU = Math.PI * 2, v3 = a => V(a[0], a[1], a[2]), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _g = V(), _q = Q(), _q2 = Q(), _m = new T.Matrix4(), Z = V(0, 0, 1);
export class Hands {
  constructor(a, info) {
    this.a = a; this.H = {}; const X = a.ix, B = a.b; for (const S of ['R', 'L']) {
      const I = info[S], s = S === 'R' ? -1 : 1, d = v3(I.d), t = v3(I.a), n = v3(I.n), W = B[X['ha' + S]], at = (u, v, w) => V().addScaledVector(d, u).addScaledVector(t, v).addScaledVector(n, w); const [cu, cw, tl] = [.0555, I.shaft[1], I.shaft[2]];
      const H = this.H[S] = { S, s, k: I.k, d, t, n, at, I, ua: X['ua' + S], fa: X['fa' + S], ha: X['ha' + S], tw: X['tw' + S], fi: [0, 1, 2, 3, 4].map(f => [0, 1, 2].map(j => X[`fi${S}${f}${j}`])), lean: tl, cu, cw, wraps: {} };
      H.gd = at(Math.sin(tl), Math.cos(tl), 0); H.d1 = at(Math.cos(tl), -Math.sin(tl), 0); H.qi = Q().setFromRotationMatrix(_m.makeBasis(H.d1, H.gd, V().crossVectors(H.d1, H.gd))).invert(); H.qn = Q().setFromRotationMatrix(_m.makeBasis(d, n, V().crossVectors(d, n))).invert();
      H.l1 = B[H.fa].distanceTo(B[H.ua]); H.l2 = B[H.ha].distanceTo(B[H.fa]); H.arm = V().copy(B[H.ha]).sub(B[H.fa]).normalize(); H.axis = I.lean.map(l => V().crossVectors(at(Math.cos(l), Math.sin(l), 0), n).normalize()); H.th = [0, 1, 2].map(j => (j < 2 ? B[H.fi[0][j + 1]].clone() : v3(I.tips[0])).sub(B[H.fi[0][j]]).normalize());
      const p = FIST.relaxed; H.f = p.f.map(q => [...q]); H.p = p.th.map(q => [...q]); H.sp = [...p.sp]; H.st = { sw: 0, fl: 0 }; const u0 = V().copy(B[H.fa]).sub(B[H.ua]).normalize(), I0 = Q(); H.ra = this.roll(H.arm, H.t, I0).clone().invert(); H.ru = this.roll(u0, H.t, I0).clone().invert();
    }
  }
  centre(H, R) { return V().addScaledVector(H.d, H.cu * H.k).addScaledVector(H.n, H.cw * H.k + R); } // where a shaft of this thickness runs, seen from the wrist
  wrap(H, R, tilt = 0) { // bends each finger until its bones touch the shaft, which may lie across the palm at an angle
    R = Math.round(R / H.k * 2e4) / 2e4; const T = Math.round(tilt / .05), key = R + ':' + T; if (H.wraps[key]) return H.wraps[key]; const L_ = H.lean + T * .05, C = [H.cu, 0, H.cw + R], g = [Math.sin(L_), Math.cos(L_), 0], f = MCP.map(([u, v, w], i) => {
      const l = H.I.lean[i] * .25 - .15, e = [Math.cos(l), Math.sin(l)], p = [u, v, w], out = []; let c = 0; for (let j = 0; j < 3; j++) {
        const L = LONG[i] * PART[j]; let best = .05; for (let a = .05; a < 1.76; a += .01) { let m = 9; for (let q = 0; q <= 8; q++) { const t = L * q / 8, x = p[0] + e[0] * Math.cos(c + a) * t - C[0], y = p[1] + e[1] * Math.cos(c + a) * t, z = p[2] + Math.sin(c + a) * t - C[2], h = x * g[0] + y * g[1]; m = Math.min(m, Math.hypot(x - h * g[0], y - h * g[1], z)); } if (m < R + THICK[i] * (.90 - .08 * j) && a > .05) break; best = a; }
        out.push(best); c += best; p[0] += e[0] * Math.cos(c) * L; p[1] += e[1] * Math.cos(c) * L; p[2] += Math.sin(c) * L;
      } return out; });
    return H.wraps[key] = { f, th: CLOSED, sp: [.25, -.15] };
  }
  elbow(H, W, pole, sw, out) { // where the elbow sits when the arm is turned by sw round the line from shoulder to wrist
    const A = this.a.mp[H.ua], l1 = H.l1, l2 = H.l2; _d.copy(W).sub(A); const L = clamp(_d.length(), Math.abs(l1 - l2) + .01, (l1 + l2) * .9985); _d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); _e.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize(); if (sw) _e.applyAxisAngle(_d, sw * H.s); return out.copy(A).addScaledVector(_d, x).addScaledVector(_e, h);
  }
  clasp(H, f, ax, fl, back, q) { // a hand that carries on from the forearm f and closes round the shaft ax; returns how far the wrist is bent sideways
    const D = _a.copy(f).addScaledVector(ax, -f.dot(ax)), l = D.length(); if (l < .35) D.addScaledVector(back, (.35 - l) * 2); D.addScaledVector(ax, -D.dot(ax)).normalize(); let dev = Math.atan2(f.dot(ax), f.dot(D)) - H.lean; if (fl) D.applyAxisAngle(ax, fl * H.s); const N = _b.crossVectors(D, ax); q.setFromRotationMatrix(_m.makeBasis(D, ax, N)).multiply(H.qi); const t = Math.sign(dev) * clamp(Math.abs(dev) - .10, 0, dev > 0 ? .42 : .34); if (t) q.premultiply(_q.setFromAxisAngle(N, t)); this.tilt = t; return dev - t;
  }
  turnOf(H, q, f, E) { // how far the forearm is twisted from its easy position (thumb toward the shoulder)
    const u = _a.copy(this.a.mp[H.ua]).sub(E); u.addScaledVector(f, -u.dot(f)).normalize(); const t = _b.copy(H.t).applyQuaternion(q); t.addScaledVector(f, -t.dot(f)).normalize(); return Math.atan2(_c.crossVectors(u, t).dot(f), u.dot(t)) * H.s;
  }
  grab(S, g, ax, R, pole, base, dt, w = 1) { // closes a hand round a shaft that passes g along ax (thumb side)
    const a = this.a, H = this.H[S], c = this.centre(H, R), st = H.st, q = Q(), E = V(), f = V(), W = V(); a.place(H.ua); const back = V().copy(g).sub(a.mp[H.ua]).normalize(); back.addScaledVector(ax, -back.dot(ax)).normalize(); f.copy(g).sub(a.mp[H.ua]).add(_f.set(0, -.1, .05)).normalize(); const aim = (sw, fl) => { for (let i = 0; i < 5; i++) { this.clasp(H, f, ax, fl, back, q); W.copy(c).applyQuaternion(q).negate().add(g); this.elbow(H, W, pole, sw, E); _f.copy(W).sub(E).normalize(); if (i < 4) f.lerp(_f, i ? .6 : 1).normalize(); else f.copy(_f); } _f.copy(f).applyQuaternion(_q.copy(q).invert()); const u = _f.dot(H.d), v = _f.dot(H.t), n = _f.dot(H.n); return (Math.atan2(v, u) / .40) ** 2 + (Math.atan2(n, u) / .66) ** 2; };
    let best = 1e9, bs = 0, bf = 0; const f0 = f.clone(), at0 = st.at || 0; for (let n = -1; n < 40; n++) { const i = n < 0 ? at0 : n; if (n === at0) continue; /* last picture's place is tried first: where the cost of turning alone is already above the best, nothing needs to be tried */ const sw = SW[i / 5 | 0], fl = FL[i % 5]; if ((sw / .85) ** 2 + ((sw - st.sw) / 1.6) ** 2 + ((fl - st.fl) / 1.6) ** 2 >= best) continue; f.copy(f0); const bent = aim(sw, fl), tw = this.turnOf(H, q, f, E), far = Math.max(0, W.distanceTo(a.mp[H.ua]) - (H.l1 + H.l2) * .985), J = bent + (Math.max(0, Math.abs(tw - .1) - .5) / .55) ** 2 + (sw / .85) ** 2 + (far / .03) ** 2 + ((sw - st.sw) / 1.6) ** 2 + ((fl - st.fl) / 1.6) ** 2; if (J < best) { best = J; bs = sw; bf = fl; st.at = i; } }
    H.r = R; if (!st.on) { st.sw = bs; st.fl = bf; } st.on = 2; st.sw = damp(st.sw, bs, 15, dt); st.fl = damp(st.fl, bf, 15, dt); f.copy(f0); aim(st.sw, st.fl); H.tilt = this.tilt; W.copy(c).applyQuaternion(q).negate().add(g); this.set(H, W, q, pole, st.sw, base, w); return c.applyQuaternion(a.mq[H.ha]).add(a.mp[H.ha]);
  }
  set(H, W, q, pole, sw, base, w = 1) { // puts the wrist at W with the hand turned to q, or part of the way there
    const a = this.a, S = H.S; if (w < 1) { W = a.mp[H.ha].clone().lerp(W, w); q = a.mq[H.ha].clone().slerp(q, w); } const p = V().copy(pole); if (sw) p.applyAxisAngle(_g.copy(W).sub(a.mp[H.ua]).normalize(), sw * H.s); a.ik('ua' + S, 'fa' + S, 'ha' + S, W, p, base); a.mq[H.ha].copy(q);
    const A = a.mp[H.ua], E = a.mp[H.fa], e = _d.copy(a.mp[H.ha]).sub(A).normalize(), u = _e.copy(p).addScaledVector(e, -p.dot(e)).normalize().negate(); // both arm bones turn so the elbow folds the way an elbow does
    a.mq[H.fa].slerp(this.roll(_f.copy(a.mp[H.ha]).sub(E).normalize(), u, H.ra), w); a.mq[H.ua].slerp(this.roll(_f.copy(E).sub(A).normalize(), u, H.ru), w * .5);
  }
  roll(d, u, rest) { const b = _b.copy(u).addScaledVector(d, -u.dot(d)).normalize(); return _q.setFromRotationMatrix(_m.makeBasis(d, b, _c.crossVectors(d, b))).multiply(rest); }
  face(H, d, n, q = Q()) { const N = _b.copy(n).addScaledVector(d, -n.dot(d)).normalize(); return q.setFromRotationMatrix(_m.makeBasis(d, N, _c.crossVectors(d, N))).multiply(H.qn); } // a hand that points along d with its palm toward n
  rest(H) { H.tilt = 0; H.st.on = Math.max(0, (H.st.on || 0) - 1); }
  // ---------- once a frame ----------
  wield(P, b, g, ax, roll, dt) { // the weapon hand, and the other one when a move asks for both
    const a = this.a, X = a.ix, c = a.carry, S = c.hand || 'R', H = this.H[S], s = H.s, R = c.r || .0152, base = a.mq[X.chest], pl = (x, y, z) => V(x, y, z).applyQuaternion(base), q = _q2.setFromUnitVectors(Z, ax).clone(); if (X.lt) roll += this.hangRoll(q, ax, dt); q.multiply(_q.setFromAxisAngle(Z, roll)); const calm = 1 - (P.g ? b : 0), G = this.grab(S, g, ax, R, pl(s * lerp(.9, .42, calm), lerp(.55, .80, calm), lerp(-.55, -.60, calm)), base, dt); /* an arm that only carries hangs from the shoulder, with the elbow behind her and not out to the side */ a.mq[X.wp].copy(q); a.mp[X.wp].copy(G); (a.off ||= {})[X.wp] = 1; a.ax = ax; this.job = { [S]: 'grip' };
    const O = S === 'R' ? 'L' : 'R', h = this.H[O], two = clamp((P.two || 0) * b); if (two > .02) {
      const po = P['po' + O], pole = pl(-s * .9, .5, -.6); if (po) pole.lerp(_f.set(...po), b); if (P.lh) { const W = V(...P.lh); if (P.spin) W.applyAxisAngle(Z, P.spin * b); const hook = a.X2 && P.draw > 0; const pm = P['palm' + O], dr = P['dir' + O]; if (P.spin) for (const v of [pm, dr]) if (v) v.splice(0, 3, ...V(...v).applyAxisAngle(Z, P.spin * b)); this.offer(O, W, pole, base, ss(0, .9, two), hook ? { palm: [-h.s, .10, .05] } : { palm: pm || P.palm, up: P['up' + O] ?? P.up, dir: dr }); this.job[O] = hook ? 'draw' : 'open';
        const u = hook || P.open ? 0 : _f.copy(W).sub(G).dot(ax), k = Math.abs(u) > .12 ? ss(.12, .06, _f.copy(G).addScaledVector(ax, u).distanceTo(W)) * ss(.1, .6, two) : 0; if (k > .01) { this.grab(O, V().copy(G).addScaledVector(ax, u), ax, R, pole, base, dt, k); if (k > .35) this.job[O] = 'grip'; } else h.st.on = 0; } // a point on the shaft is a grip
      else { a.place(h.ua); const A = a.mp[h.ua], far = (h.l1 + h.l2) * .93; let t = -.27, m = 1e9; for (let u = -.52; u <= .36; u += .02) { if (Math.abs(u) < .13) continue; const d = _f.copy(G).addScaledVector(ax, u).distanceTo(A), J = ((u + .27) / .30) ** 2 + (Math.max(0, d - far) / .02) ** 2 + (Math.max(0, .17 - d) / .03) ** 2; if (J < m) { m = J; t = u; } } this.slide = this.slide === undefined ? t : damp(this.slide, t, 16, dt); this.grab(O, V().copy(G).addScaledVector(ax, this.slide), ax, R, pole, base, dt, ss(.1, .5, two)); if (two > .3) this.job[O] = 'grip'; }
    } else { this.slide = undefined; this.rest(h); }
  }
  hangRoll(q, ax, dt) { // a level staff turns until its crook points down, so the lantern hangs clear of the shaft
    const h = Math.sqrt(Math.max(0, 1 - ax.z * ax.z)), w = ss(.5, .9, h), c = _a.set(-1, 0, 0).applyQuaternion(q), d = _b.set(0, 0, -1).addScaledVector(ax, ax.z), o = this.hr ||= { a: 0, on: 0 }; let an = Math.atan2(_c.crossVectors(c, d).dot(ax), c.dot(d)); if (w < .02) an = 0; an += TAU * Math.round((o.a - an) / TAU); if (w < .02) o.a = Math.atan2(Math.sin(o.a), Math.cos(o.a)), an = 0; o.a = o.on ? damp(o.a, an * w, 13, dt) : an * w; o.on = 1; return o.a;
  }
  swing(dt, wind, W, I) { // the lantern on its hook: a weight on a short line, moved only by gravity, wind and the staff
    const a = this.a, X = a.ix, s = a.scale, lt = X.lt, o = this.lamp ||= { p: null, q: V(), v: V(), o: V(), h: 0 }, L = .20 * s, B = a.b, piv = W(_a.copy(B[lt]).sub(B[X.wp]).applyQuaternion(a.mq[X.wp]).add(a.mp[X.wp]), V()); if (!o.p || o.o.distanceToSquared(piv) > 4) { o.p = piv.clone(); o.p.z -= L; o.v.set(0, 0, 0); o.o.copy(piv); }
    const n = Math.max(1, Math.min(8, Math.ceil(dt * 170))), h = Math.max(dt, 1e-4) / n, m = V(), g0 = a.mp[X.wp], ax = _e.set(0, 0, 1).applyQuaternion(a.mq[X.wp]).clone(), P = V(), was = V(); for (let i = 1; i <= n; i++) {
      P.copy(o.o).lerp(piv, i / n); o.v.z -= 13 * h; o.v.x += wind * (.55 * Math.sin(a.t * 1.7) + .35 * Math.sin(a.t * 4.1 + 1) + .25) * h * 1.6; o.v.multiplyScalar(Math.exp(-1.15 * h)); was.copy(o.p); o.p.addScaledVector(o.v, h); _f.copy(o.p).sub(P).setLength(L); o.p.copy(P).add(_f);
      if (i === n) { I(o.p, m); _g.copy(m).sub(g0); const t = _g.dot(ax); if (t < .66) { _g.addScaledVector(ax, -t); const r = _g.length(); if (r < .128 && r > 1e-4) { m.addScaledVector(_g, (.128 - r) / r); W(m, o.p); } } _f.copy(o.p).sub(P).setLength(L); o.p.copy(P).add(_f); }
      _f.copy(o.p).sub(was).divideScalar(h); if (_f.length() > 11) _f.setLength(11); o.v.copy(_f);
    } o.o.copy(piv);
    a.place(lt); (a.off ||= {}); const dir = I(o.p, m).sub(a.mp[lt]).normalize(), x = _b.set(1, 0, 0).applyQuaternion(a.mq[X.wp]), fl = Math.hypot(x.x, x.y); if (fl > .3) { let an = Math.atan2(x.y, x.x); an += TAU * Math.round((o.h - an) / TAU); o.h = damp(o.h, an, 10 * fl, dt); } a.mq[lt].setFromUnitVectors(_c.set(0, 0, -1), dir).multiply(_q.setFromAxisAngle(Z, o.h));
    const c = _d.crossVectors(U.uRt.value, U.uUp.value), le = a.lean || 0, cy = Math.cos(le), sy = Math.sin(le), y = c.y * cy - c.z * sy, z = c.y * sy + c.z * cy, yw = a.yaw, cam = _f.set(c.x * Math.cos(yw) + y * Math.sin(yw), -c.x * Math.sin(yw) + y * Math.cos(yw), z).applyQuaternion(_q.copy(a.mq[lt]).invert()); a.mq[X.fl].copy(a.mq[lt]).multiply(_q.setFromAxisAngle(Z, Math.atan2(cam.x, -cam.y))); a.place(X.fl);
  }
  offer(S, W, pole, base, w, P = {}) { // an empty hand, or one that carries something, goes to a point; the hand carries on from the arm
    const a = this.a, H = this.H[S], s = H.s; a.place(H.ua); const E = this.elbow(H, W, pole, 0, V()), f = V().copy(W).sub(E).normalize(), n = V(-s * .55, -.35, -.55).applyQuaternion(base); if (P.palm) { _a.set(...P.palm); n.lerp(_a, Math.min(1, _a.length())); } const d = f.clone(); if (P.up) d.addScaledVector(n, -P.up).normalize(); if (P.dir) { _a.set(...P.dir); const k = Math.min(1, _a.length()), an = k > .02 ? f.angleTo(_a) : 0; if (an > .01) d.copy(f).applyAxisAngle(_b.crossVectors(f, _a).normalize(), Math.min(an, 1.2) * k); } this.set(H, W, this.face(H, d, n), pole, 0, base, w);
  }
  carryAt(S, W, w, base, both) { // palm up under a box or a lantern
    const a = this.a, H = this.H[S], s = H.s, pole = V(s * .8, .45, -.75).applyQuaternion(base); a.place(H.ua); const E = this.elbow(H, W, pole, 0, V()), f = V().copy(W).sub(E).normalize(), n = both ? V(-s * .50, -.05, .86) : V(-s * .16, .06, 1); const d = V(both ? -s * .42 : 0, -1, 0).lerp(f, both ? .30 : .55).normalize(); this.set(H, W, this.face(H, d.addScaledVector(n.normalize(), -d.dot(n)).normalize(), n), pole, 0, base, w);
  }
  grasp(dt) { // a hand closes round something in the world: a.grips = { L: { at: [x, y, z], ax: [x, y, z], r: .02 } }
    const a = this.a, base = a.mq[a.ix.chest]; for (const S of ['R', 'L']) {
      const g = a.grips?.[S], H = this.H[S], q = (a.gk ||= { R: { w: 0, p: V(), x: V() }, L: { w: 0, p: V(), x: V() } })[S]; if (g) { const e = q.w < .02 ? 1 : 1 - Math.exp(-(g.k || 16) * dt); q.p.lerp(_a.set(...g.at), e); q.x.lerp(_a.set(...(g.ax || [0, 0, 1])).normalize(), e); q.r = g.r || .0152; } q.w = damp(q.w, g ? 1 : 0, 9, dt); if (q.w < .01) { q.w = 0; continue; }
      this.grab(S, q.p.clone(), q.x.clone().normalize(), q.r, V(H.s * .9, .5, -.6).applyQuaternion(base), base, dt, ss(0, 1, q.w)); if (q.w > .45) (this.job ||= {})[S] = { r: q.r };
    }
  }
  reach(dt, br) { // hands sent to a point by a film or a talk (a.hands = { R: [x, y, z] })
    const a = this.a, X = a.ix; this.seats = null; if (a.grips || a.gk) this.grasp(dt); if (!a.hands && !a.hk) return; const hs = a.hands || {}, both = hs.R && hs.L; for (const S of ['R', 'L']) {
      const h = hs[S], H = this.H[S], q = (a.hk ||= { R: { w: 0, p: V() }, L: { w: 0, p: V() } })[S]; if (h) { if (q.w < .02) { q.p.set(...h); q.far = q.p.distanceTo(_a.copy(a.mp[H.ua])) > (H.l1 + H.l2) * 1.12; } q.p.lerp(_a.set(...h), 1 - Math.exp(-(a.handK || 5) * dt)); q.both = both; } q.w = damp(q.w, h ? 1 : 0, 6, dt); if (q.w < .01) { q.w = 0; continue; }
      const W = q.p.clone(), w = ss(0, 1, q.w), base = a.mq[X.chest]; W.z += .006 * br; const how = a.fist?.[S] || (q.far ? 'point' : 'hold'); (this.job ||= {})[S] = how; H.st.on = 0;
      if (how === 'hold') { this.carryAt(S, W, w, base, q.both); (this.seats ||= {})[S] = 1; } else this.offer(S, W, V(H.s * .8, .45, -.75).applyQuaternion(base), base, w, { palm: how === 'point' ? [-H.s * .25, 0, -1] : undefined });
    }
  }
  nock(S = 'R') { const a = this.a, H = this.H[S], i = H.fi[1][2], j = H.fi[2][2]; return V().copy(a.mp[i]).lerp(a.mp[j], .5).addScaledVector(_a.copy(H.n).applyQuaternion(a.mq[H.ha]), .002 * H.k).addScaledVector(_a.copy(H.d).applyQuaternion(a.mq[H.ha]), -.010 * H.k); } // where the bent fingers hold a string
  spot(S, kind = 'palm', p = V(), q = null) { // a place on the hand, in the figure's own space, for a prop that hangs in a.root. kind: palm, grip, pinch, tip
    const a = this.a, H = this.H[S], h = a.mq[H.ha], end = f => { const x = H.fi[f][2]; return v3(H.I.tips[f]).sub(a.b[x]).applyQuaternion(a.mq[x]).add(a.mp[x]); }; let z, x;
    if (kind === 'grip') { const L = H.lean + (H.tilt || 0); p.copy(this.centre(H, H.r || .0152)).applyQuaternion(h).add(a.mp[H.ha]); if (q) { z = V().addScaledVector(H.d, Math.sin(L)).addScaledVector(H.t, Math.cos(L)).applyQuaternion(h); x = H.d.clone().applyQuaternion(h); } }
    else if (kind === 'palm') { this.seat(S, p); if (q) { z = H.n.clone().applyQuaternion(h); x = H.d.clone().applyQuaternion(h); } }
    else { const y = H.fi[1][2], t = end(1), l = z = t.clone().sub(a.mp[y]).normalize(); x = H.n.clone().applyQuaternion(a.mq[y]); if (kind === 'pinch') { p.copy(end(0)).lerp(a.mp[H.fi[0][2]], .3); t.lerp(a.mp[y], .3); x = p.clone().sub(t); z = V().crossVectors(x, l).normalize(); if (z.dot(_a.copy(H.d).add(H.t).applyQuaternion(h)) < 0) z.negate(); p.lerp(t, .5); } else p.copy(t); }
    if (q) { x.addScaledVector(z, -x.dot(z)).normalize(); q.setFromRotationMatrix(_m.makeBasis(x, V().crossVectors(z, x), z)); } return p;
  }
  asked(S) { // the finger pose a move names in its keys (hR, hL): the fingers arrive together with that key
    const A = this.a.act, K = A?.keys, n = 'h' + S; if (!K) return; const t = A.t / A.dur; let p; for (let i = 0; i < K.length; i++) { if (K[i][n] !== undefined) { p = K[i][n]; if (K[i].hk) this.quick = K[i].hk; } if (K[i].t >= t) break; } return p === 'auto' ? undefined : p;
  }
  seat(S, out) { const H = this.H[S], a = this.a; return out.copy(H.d).multiplyScalar(.056 * H.k).addScaledVector(H.n, .0125 * H.k).applyQuaternion(a.mq[H.ha]).add(a.mp[H.ha]); } // the spot in the palm where a carried thing stands
  finish(dt, run) { // forearm twist, then every finger
    const a = this.a, act = a.act?.fist; for (const S of ['R', 'L']) {
      const H = this.H[S], c = a.carry; const r = _q.copy(a.mq[H.fa]).invert().multiply(a.mq[H.ha]), k = r.x * H.arm.x + r.y * H.arm.y + r.z * H.arm.z; let an = 2 * Math.atan2(k, r.w); if (an > Math.PI) an -= 2 * Math.PI; if (an < -Math.PI) an += 2 * Math.PI; a.mq[H.tw].copy(a.mq[H.fa]).multiply(_q2.setFromAxisAngle(H.arm, an)); a.mq[H.fa].multiply(_q2.setFromAxisAngle(H.arm, clamp(an * .3, -.5, .5))); a.place(H.tw);
      this.quick = 0; let p = this.asked(S) ?? act?.[S] ?? a.fist?.[S] ?? this.job?.[S] ?? H.I.keep ?? (run > .3 ? 'swing' : 'relaxed'); p = p === 'grip' ? this.wrap(H, a.gripR || c?.r || .0152, H.tilt) : typeof p === 'string' ? FIST[p] || FIST.relaxed : p.r ? this.wrap(H, p.r, H.tilt) : p.pinch !== undefined ? pinched(p.pinch / H.k) : p; const e = 1 - Math.exp(-(this.quick || a.fistK || 13) * dt); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) H.f[i][j] += (p.f[i][j] - H.f[i][j]) * e; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) H.p[j][i] += (p.th[j][i] - H.p[j][i]) * e; H.sp[0] += (p.sp[0] - H.sp[0]) * e; H.sp[1] += (p.sp[1] - H.sp[1]) * e;
      const B = H.I.bend; for (let f = 1; f < 5; f++) { const i = f - 1, l = H.I.lean[i], br = p === FIST.relaxed ? .02 * Math.sin(a.t * 1.3 + f) : 0; let up = a.mq[H.ha]; for (let j = 0; j < 3; j++) { const x = H.fi[f][j]; a.mq[x].copy(up); if (!j) a.mq[x].multiply(_q.setFromAxisAngle(H.n, H.s * (l * H.sp[0] + H.sp[1] - l))); a.mq[x].multiply(_q.setFromAxisAngle(H.axis[i], H.f[i][j] - B[j] + br)); a.place(x); up = a.mq[x]; } }
      for (let j = 0; j < 3; j++) { const x = H.fi[0][j], v = H.p[j]; _a.set(0, 0, 0).addScaledVector(H.d, v[0]).addScaledVector(H.t, v[1]).addScaledVector(H.n, v[2]).normalize(); a.mq[x].copy(a.mq[H.ha]).multiply(_q.setFromUnitVectors(H.th[j], _a)); a.place(x); }
    } this.job = null;
  }
}
const SW = [-1.6, -1.2, -.8, -.4, 0, .4, .8, 1.2], FL = [-.5, -.25, 0, .25, .5];

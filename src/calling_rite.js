import * as T from '../vendor/three.module.js';
import { clamp, lerp, damp, ss, wrap } from './rig.js';
import { EMBER, SOFT, STAR, RING, PUFF } from './fx.js';
import { CALLINGS } from './callings.js';
// The moment she takes up another calling, or the last step of a path: she kneels, light runs up through her, and out of that light the new weapon and the new clothes take shape.
// About three seconds, and any key ends it early. The rules have already changed when it begins, so nothing is lost if it is broken off.
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * Math.random(), RITE = { rite: 1 }, K = (t, o, e) => ({ t, e, ...o }), GOLD = [1, .78, .40];
const E = { io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out: t => 1 - (1 - t) ** 3, in: t => t * t * t };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), warm = c => c.map((v, i) => Math.min(1, v * .55 + [1, .86, .58][i] * .55));
const say = (G, v, ...n) => { for (const k of n) if (G.snd.play(k, v)) return true; return false; };
// ---------- poses ----------
// every key names the staff (g, ax) and both hands (R, L), so the same table works before and after the weapon has changed
const HAND = { g: [-.36, -.19, 1.04], ax: [-.02, .02, 1], R: [-34, .34, 1.02, 0, 80], L: [34, .34, 1.02, 0, 80] };
// what only some weapons have: the haft with the places of both hands (S, H), and the side to which the face of a shield looks (F)
const MORE = { shield: { F: [18, 8] }, great: { S: [-30, .30, 1.04, -150, 40], H: [.08, -.28] } };
const fill = (keys, arm, was) => { const B = { ...HAND, ...MORE[was], ...MORE[arm] }; for (const n in B) { let last = B[n]; for (const k of keys) { if (k[n]) last = k[n]; else k[n] = [...last]; } } return keys; };
const LOWER = { R: [-24, .37, .84, -24, -84], L: [68, .38, .54, 40, 84], F: [60, 10] };
const KNEEL = { g: [-.30, -.34, .74], ax: [0, .04, 1], S: [-6, .36, .70, -96, 6], H: [.16, -.22], F: [10, 4], ch: [.20, 0, 0], sp: [.14, 0, 0], hr: [.02, 0, 0], hd: [.40, 0, 0], hip: [0, .02, -.47], two: .9, fL: [.05, -.26, 0], fR: [-.03, .36, .05], pt: [1.05, 0, 0] };
const OPEN = { ch: [-.20, 0, 0], sp: [-.12, 0, 0], hr: [-.02, 0, 0], hd: [-.02, 0, .10], hip: [0, .01, .03], fL: [.02, -.10, .02], fR: [-.02, .10, .02], pt: [.4, .4, 0], two: 0 };
// how each weapon is met when the light becomes solid, and what she does with it before she is herself again
const WAKE = {
  staff: [{ g: [-.22, -.40, 1.42], ax: [0, 0, 1] }, { g: [-.28, -.38, 1.34], ax: [-.26, -.10, .96], ch: [-.08, 0, .1], hd: [.02, 0, 0] }, { g: [-.32, -.34, .96], ax: [0, 0, 1], ch: [.08, 0, 0], sp: [.05, 0, 0], hd: [.02, 0, 0], hip: [0, -.02, -.08], fL: [.02, -.14, 0], fR: [-.02, .12, 0] }],
  blades: [{ R: [-74, .50, 1.34, -84, 34], L: [74, .50, 1.34, 84, 34] }, { R: [26, .42, 1.16, 62, 40], L: [-26, .42, 1.12, -62, 40], ch: [.06, 0, 0], hd: [.02, 0, 0], hip: [0, -.02, -.10] }, { R: [-86, .52, 1.02, -112, 6], L: [84, .52, 1.10, 100, 14], ch: [.12, 0, -.1], sp: [.08, 0, 0], hd: [-.12, 0, 0], hip: [0, -.04, -.20], fL: [.03, -.26, 0], fR: [-.04, .24, .02], pt: [.4, 0, 0] }],
  shield: [{ R: [-46, .46, 1.40, -40, 62], L: [62, .44, .96, 40, 84], F: [54, 8] }, { R: [-22, .40, 1.62, -20, 72], L: [56, .46, .94, 34, 84], F: [48, 8], ch: [-.10, 0, .06], sp: [-.05, 0, 0], hd: [.02, 0, 0] }, { R: [-104, .46, .92, -118, 2], L: [26, .46, 1.0, 12, 86], F: [20, 5], ch: [.12, 0, -.16], sp: [.08, 0, -.08], hd: [-.12, 0, .16], hip: [0, -.05, -.20], fL: [.03, -.30, 0], fR: [-.04, .26, .02], pt: [.5, 0, 0] }],
  chain: [{ R: [-26, .46, 1.46, -10, 66] }, { R: [-14, .40, 1.68, -6, 76], ch: [-.12, 0, .06], sp: [-.06, 0, 0], hd: [-.02, 0, -.10], hip: [0, .01, .01] }, { R: [-58, .44, 1.14, -40, 24], ch: [.08, 0, -.12], sp: [.05, 0, -.06], hd: [-.06, 0, .10], hip: [0, -.04, -.16], fL: [.03, -.28, 0], fR: [-.04, .24, .02], pt: [.4, 0, 0] }],
  glaive: [{ S: [-10, .40, 1.10, -10, 84], H: [.22, -.12], two: 1 }, { S: [-20, .34, 1.20, -16, 76], H: [.20, -.12], two: 1, ch: [-.10, 0, -.06], sp: [-.06, 0, 0], hd: [.02, 0, .04] }, { S: [-60, .30, .98, 12, 14], H: [-.19, .21], two: 1, ch: [.08, 0, -.12], sp: [.05, 0, -.06], hd: [-.06, 0, .12], hip: [0, -.04, -.16], fL: [.03, -.28, 0], fR: [-.04, .24, .02], pt: [.4, 0, 0] }],
  great: [{ S: [-8, .40, 1.16, -20, 80], H: [.14, -.26], two: 1 }, { S: [-24, .30, 1.26, -40, 66], H: [.16, -.26], two: 1, ch: [-.10, 0, -.06], sp: [-.06, 0, 0], hd: [.02, 0, .04] }, { S: [-30, .30, 1.12, -156, 34], H: [.06, -.29], two: 1, ch: [.08, 0, -.10], sp: [.05, 0, -.06], hd: [-.06, 0, .12], hip: [0, -.04, -.17], fL: [.03, -.28, 0], fR: [-.04, .24, .02], pt: [.4, 0, 0] }],
  bow: [{ L: [22, .52, 1.36, -40, 74], R: [-40, .34, 1.10, 0, 70] }, { L: [8, .55, 1.40, -90, 74], R: [-12, .30, 1.38, 0, 70], ch: [-.08, .04, -.36], sp: [-.04, 0, -.2], hr: [0, 0, -.2], hd: [0, .02, .34] }, { L: [34, .46, 1.10, -10, 60], R: [-44, .34, .96, 0, 70], ch: [.04, 0, -.1], hip: [0, -.01, -.07], fL: [.02, -.16, 0], fR: [-.02, .14, 0] }],
};
const other = { R: [-20, .50, 1.36, -20, 70], L: [40, .40, 1.16, 20, 60], g: [-.18, -.42, 1.30], ax: [0, -.1, 1] }, wake = arm => WAKE[arm] || [other, { ...other, g: [-.20, -.44, 1.36], ch: [-.08, 0, .1], hd: [.02, 0, 0] }, { R: [-40, .42, 1.02, -30, 40], L: [44, .36, 1.02, 24, 40], g: [-.24, -.36, 1.04], ax: [-.1, -.2, .97], ch: [.08, 0, 0], hip: [0, -.02, -.10], fL: [.02, -.18, 0], fR: [-.02, .16, 0] }];
const PEAK = 1.30, DUR = 3.05;
class Rite {
  constructor(S, q) {
    const G = S.G, a = G.a; this.S = S; this.G = G; this.a = a; this.q = q; this.t = 0; this.on = true; this.visit = G.visit; this.c = hex(CALLINGS[q.id]?.tone || '#e8a24a'); this.w = warm(this.c); this.arm = q.arm; this.was = q.from || q.arm; this.p = a.pos.clone(); this.yaw0 = a.yaw; this.behind = V(0, 1, 0); this.beats = []; this.held = [];
    // she turns toward the picture, so the change is seen on her face
    this.yaw = wrap(this.yaw0 + clamp(wrap(-.42 - this.yaw0), -2.6, 2.6)); const W = wake(q.arm), KN = this.was === 'shield' ? { ...KNEEL, ...LOWER } : KNEEL, keys = fill([K(0, {}), K(.16, { ...KN, hip: [0, 0, -.22], hd: [.2, 0, 0], pt: [.6, 0, 0], g: [-.33, -.30, .92] }, 'io'), K(.25, KN, 'out'), K(.36, { ...KN, hd: [.46, 0, 0], ch: [.26, 0, 0] }), K(.43, { ...KN, hd: [.30, 0, 0], ch: [.12, 0, 0], hip: [0, .02, -.40], R: [-28, .40, 1.02, 0, 80], L: [28, .40, 1.02, 0, 80] }, 'io'), K(.55, { ...OPEN, ...W[0] }, 'out'), K(.66, { ...OPEN, ...W[0], hd: [.02, 0, .12] }), K(.78, { ...OPEN, hip: [0, 0, -.03], ...W[1] }, 'io'), K(.88, { ...W[2] }, 'out'), K(1, { ...HAND, R: [-56, .34, 1.0, -22, 22], L: [48, .36, 1.0, 10, 40], ...(q.arm === 'great' ? { S: [-46, .30, .95, -152, -20], H: [.04, -.30], two: 1 } : q.arm === 'shield' ? { R: [-62, .33, 1.02, -16, 30], L: [22, .35, 1.07, 8, 84], F: [14, 6] } : {}) })], q.arm, this.was);
    this.act = a.play('rite', DUR, keys, { hold: true, arm: 'rite', hit: null, w: '', M: { dur: DUR, keys, free: 9 }, seen: new Set(), skill: 1, end: null }); const A = G.arms; if (A) { A.out = 1; A.calmT = 0; A.swap = { act: this.act, now: t => t * DUR < PEAK - .30 ? this.was : t * DUR < PEAK + .10 ? 'none' : this.arm }; }
    a.hop = RITE; a.buf = 0; a.want.set(0, 0, 0); a.vel.set(0, 0, 0); a.kb.set(0, 0, 0); a.inv = Math.max(a.inv, DUR + .5); this.picture(); this.plan();
  }
  at(t, f) { this.beats.push([t, f]); }
  plan() {
    const { G, a, c, w, p } = this, X = G.magic, z = p.z, clothes = this.q.look;
    this.at(.05, () => { say(G, .8, 'kneel', 'cloth', 'equip'); });
    this.at(.40, () => { X?.mark?.('sigil', p.x, p.y, 1.9, { t: 2.3, c, spin: .5 }); say(G, .7, 'sp_charge', 'glasstap'); });
    // small lights come in from all sides, wind round her and go into her
    this.motes = Array.from({ length: 18 }, (_, i) => ({ t0: .30 + i * .042, an: i * 2.4 + rr(-.2, .2), r: rr(2.2, 3.4), z: rr(.1, 2.5), s: rr(.07, .12) }));
    this.at(PEAK - .42, () => { say(G, .7, 'v_light', 'sp_charge'); G.snd.duck?.(.8, .5); });
    this.at(PEAK - .30, () => { const q = this.hand(); if (this.arm !== this.was) { G.fx.burst(q, 16, { shape: EMBER, c: w, v: 2.4, up: 3, g: -1, s: .08, s1: .01, life: .8 }); G.arms?.ink?.flash?.(q, .8); } });
    this.at(PEAK, () => { this.shine = 1; clothes?.(); const h = a.shown('chest', V()); const d = this.behind; X?.pillar?.(p.x + d.x * 1.3, p.y + d.y * 1.3, z, { r: .62, h: 6.5, t: .62, kind: 'light', c: w, c2: c }); X?.wave?.(p.x, p.y, z, { kind: 'light', r0: .5, r1: 4.4, h: .42, t: .8, c: w, c2: c }); X?.play?.('healswirl', p.x + d.x, p.y + d.y, h.z, { s: 2.3, t: .9, c: w, c2: c }); X?.light?.(h.x, h.y - .4, h.z, 8, w, 1.8, .7); X?.punch?.(.16, .4); G.fx.burst({ x: p.x, y: p.y, z: z + .9 }, 30, { shape: EMBER, c: w, v: 4, up: 4, g: -.5, s: .09, s1: .01, life: 1.2, drag: 2 }); G.shake(.22); say(G, 1, 'sp_release', 'level'); say(G, .8, 'level'); });
    // a thread of light winds itself round the hands until there is something to hold
    this.at(PEAK + .04, () => { const L = []; for (const S of [0, 1]) { const r = X?.ribbon?.({ kind: 'light', w: .16, t: .34, c: w, c2: c }); if (r) L.push([r, S * Math.PI]); } if (!L.length) return; const t0 = this.t; this.held.push(() => { for (const [r] of L) r.end?.(); L.length = 0; }); this.wind = () => { const u = clamp((this.t - t0) / .55); if (u >= 1 || !L.length) { for (const [r] of L) r.end?.(); L.length = 0; this.wind = null; return; } for (const [r, o] of L) { const an = o + u * 9, k = lerp(1.5, .10, E.io(u)), h = this.hand(), y = lerp(z + .15, h.z, E.out(u)); r.add?.(lerp(p.x, h.x, u) + Math.cos(an) * k, lerp(p.y, h.y, u) + Math.sin(an) * k * .8, y + (o ? .12 : -.12) * (1 - u), 1); } }; });
    this.at(PEAK + .52, () => { for (const q of this.spots()) { G.arms?.ink?.flash?.(q, .7); G.fx.one(q.x, q.y, q.z, { shape: STAR, c: [1, .95, .8], s: 1.1, s1: .1, life: .2, rot: rr(0, 1.5) }); G.fx.one(q.x, q.y, q.z, { shape: RING, c: w, s: .1, s1: 1.1, ease: 1, life: .3 }); } const h = this.hand(); X?.light?.(h.x, h.y - .3, h.z, 4.5, w, 1.2, .4); say(G, .9, { blades: 'bladecross', bow: 'bowdraw' }[this.arm] || 'clank', 'equip'); });
    this.at(DUR * .80, () => say(G, .7, 'swing')); this.at(DUR * .88, () => { say(G, .7, this.arm === 'staff' ? 'stomp' : 'equip'); X?.play?.('dustring', p.x, p.y, z + .05, { s: 1.1, t: .45, a: .5, c: [.86, .80, .70], c2: [.5, .46, .4] }); if (this.arm === 'staff') { X?.wave?.(p.x, p.y, z, { kind: 'light', r0: .2, r1: 1.8, h: .3, t: .4, c: w, c2: c, quiet: 1 }); G.shake(.12); } });
    this.beats.sort((q, r) => q[0] - r[0]);
  }
  hand() { const a = this.a, b = V(); try { a.shown(this.arm === 'bow' ? 'haL' : 'haR', b); if (this.arm === 'blades' || this.arm === 'shield') b.lerp(a.shown('haL', V()), .5); } catch { a.shown('chest', b); } return b; }
  spots() { const a = this.a; try { return this.arm === 'blades' ? [a.shown('haR', V()), a.shown('haL', V())] : [this.hand()]; } catch { return [this.hand()]; } }
  picture() { // close to her, from the front, a slow drift; first her bowed head, then all of her
    const G = this.G, X = G.magic, p = this.p; if (!X?.shot || G.opt.shots === 0 || X.cam) return; const L0 = V(p.x, p.y, p.z), out = (th, d, h) => { const x = p.x + Math.cos(th) * d, y = p.y + Math.sin(th) * d; return [x, y, Math.max(p.z + h, (G.W.z(x, y, p.z + 2) || p.z) + .4)]; }, fine = e => !G.echo?.sees || G.echo.sees(e, L0); let th = null; for (const o of [0, .35, -.35, .7, -.7, 1.1, -1.1]) if (fine(out(-Math.PI / 2 + o, 4.6, 1.5)) && fine(out(-Math.PI / 2 + o + .2, 5.0, 1.2))) { th = -Math.PI / 2 + o; break; } if (th === null) return;
    const L = X.shot({ eye: out(th - .16, 4.3, 1.75), at: [p.x, p.y, p.z + .95], eye2: out(th + .14, 5.7, 1.10), at2: [p.x, p.y, p.z + 1.62], fov: 34, t: 1.6, in: .40, slow: 0 }); if (!L?.on || X.cam !== L) return; this.lens = L; this.behind = V(-Math.cos(th), -Math.sin(th), 0); L.home = .45; L.skip = () => { if (L.a > .3) this.S.skip = 1; }; document.body.classList.add('riteshot');
    L.t = DUR - .50; // outside of a fight the picture may stay until the weapon is there
  }
  lead(dt) { // before her body is posed
    const a = this.a; if (!this.on) return; this.t += dt * (this.fast || 1); a.hop = RITE; a.want.set(0, 0, 0); a.vel.set(0, 0, 0); a.kb.set(0, 0, 0); a.buf = 0; a.inv = Math.max(a.inv, .4); a.pos.x = this.p.x; a.pos.y = this.p.y; a.yaw = wrap(this.yaw0 + wrap(this.yaw - this.yaw0) * ss(0, .5, this.t)); a.yawV = 0; a.yawT = a.yaw; if (a.act !== this.act) a.act = this.act; this.act.t = clamp(this.t, 0, DUR * .999) - dt; a.lookW = damp(a.lookW, 0, 8, dt); if (!this.face && a.feel) { this.face = 1; a.feel('closed'); } if (this.face === 1 && this.t > PEAK + .25) { this.face = 2; a.feel('wonder'); } if (this.face === 2 && this.t > DUR * .74) { this.face = 3; a.feel(this.q.step ? 'stern' : 'smile'); }
  }
  after(dt) {
    const { G, a } = this; if (!this.on) return; if (G.film || G.cine || a.dead || !G.playing || G.visit !== this.visit || a.hop !== RITE || G.ui.talking) { this.stop(1); return; } if (this.S.skip) { this.S.skip = 0; this.fast = 3.2; if (this.lens?.on && !this.lens.back) this.lens.back = this.lens.a; }
    while (this.beats.length && this.beats[0][0] <= this.t) { const b = this.beats.shift(); try { b[1](); } catch (e) { console.warn('rite', b[0], e); } if (!this.on) return; } this.wind?.();
    // the light that goes up through her: a warm body light that rises, then a moment of pure light, then she is there again
    const t = this.t, h = a.shown('chest', V()), up = clamp((t - .45) / (PEAK - .45)), k = t < PEAK ? up * up * .30 + Math.max(0, up - .8) * 2.4 : Math.exp(-(t - PEAK) * 4.4); a.flash = clamp(k, 0, .92); a.mat.uniforms.uFlash.value.set(this.w[0], this.w[1], this.w[2], a.flash); this.glow = 1; G.lights.push({ x: h.x, y: h.y - .5, z: this.p.z + lerp(.2, 1.6, up), r: 2.4 + 3 * up, c: this.w, i: (.4 + .9 * up) * (t < PEAK ? 1 : Math.max(.25, Math.exp(-(t - PEAK) * 1.6))) });
    this.shape(t); for (const q of this.motes) { const u = (t - q.t0) / .80; if (u < 0 || u > 1) continue; const e = u * u * (2 - u), an = q.an + e * 3.4, r = lerp(q.r, .10, e), x = lerp(this.p.x, h.x, e) + Math.cos(an) * r, y = lerp(this.p.y, h.y, e) + Math.sin(an) * r * .85, z = lerp(this.p.z + q.z, h.z, e); G.fx.one(x, y, z, { shape: EMBER, c: this.w, s: q.s * (1.1 - .5 * u), s1: 0, life: .22 }); }
    if (t > .5 && t < PEAK + .9 && Math.random() < dt * 60) { const an = rr(0, TAU), r = rr(.3, .8); G.fx.one(this.p.x + Math.cos(an) * r, this.p.y + Math.sin(an) * r, this.p.z + rr(0, .3), { shape: EMBER, c: this.w, s: rr(.04, .09), s1: 0, life: rr(.7, 1.2), vz: rr(1.4, 2.8) }); }
    if (this.t >= DUR) this.stop();
  }
  // the weapon is light first and becomes wood and steel little by little
  // (the weapon shares its flash and fade with her body, so it gets two of its own until the scene is over)
  metal() { const A = this.G.arms; return A ? [A.mat, A.bowMat, ...(A.mats || []), A.chain?.hm, A.chain?.links?.material].filter(m => m?.uniforms?.uFlash && m.uniforms.uFade && m !== this.a.mat) : []; }
  shape(t) {
    if (t < PEAK - .3) return; const L = this.metal(), u = clamp((t - PEAK - .10) / .75); if (!L.length) return; if (!this.own) { this.own = { uFlash: { value: new T.Vector4(...this.w, 0) }, uFade: { value: 1 } }; this.lent = new Map(); } for (const m of L) if (!this.lent.has(m)) { this.lent.set(m, { uFlash: m.uniforms.uFlash, uFade: m.uniforms.uFade }); Object.assign(m.uniforms, this.own); }
    this.own.uFlash.value.w = this.arm === this.was ? .5 * (1 - ss(0, .7, u)) : .95 * (1 - ss(.35, 1, u)); this.own.uFade.value = this.arm === this.was || u >= 1 ? 1 : ss(0, .55, u);
  }
  solid() { if (this.lent) for (const [m, q] of this.lent) for (const k in q) if (m.uniforms[k] === this.own[k]) m.uniforms[k] = q[k]; this.lent = null; this.own = null; }
  stop(cut) {
    if (!this.on) return; this.on = false; const { G, a, S } = this; if (S.show === this) S.show = null; for (const f of this.held) try { f(); } catch { /* already gone */ } this.wind = null; this.solid(); if (!this.shine) { this.shine = 1; try { this.q.look?.(); } catch (e) { console.warn('rite look', e); } } document.body.classList.remove('riteshot'); const L = this.lens; if (L?.on) { if (cut) L.home = .12; delete L.skip; if (!L.back) L.back = L.a; }
    if (a.hop === RITE) a.hop = null; if (a.act === this.act) a.act = null; if (G.arms?.swap?.act === this.act) G.arms.swap = null; a.flash = 0; a.mat.uniforms.uFlash.value.w = 0; a.feel?.('calm'); if (!a.dead) a.inv = Math.max(a.inv, .4); try { this.q.done?.(); } catch (e) { console.warn('rite end', e); }
  }
}
const CSS = 'body.riteshot #hud,body.riteshot #float,body.riteshot #aim,body.riteshot #card,body.riteshot #name,body.riteshot .prompt,body.riteshot .drop,body.riteshot .finmark{opacity:0!important;transition:opacity .14s!important}';
class Rites {
  constructor(G) {
    this.G = G; this.show = null; this.wait = null; this.skip = 0; const S = this, C = G.calling, st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const player = G.player; G.player = function (dt) { if (S.show) try { S.show.lead(dt); } catch (e) { console.warn('rite', e); S.show?.stop(1); } return player.call(this, dt); };
    if (C?.choose) { const choose = C.choose; C.choose = function (id, start) { const old = G.save.calling || 'warden', from = G.save.arm, ok = choose.call(this, id, start); if (ok && !start && id !== old) S.ask({ id, from, change: old }); return ok; }; const take = C.take; C.take = function (step) { const ok = take.call(this, step); if (ok && this.now.path?.some(b => b.steps.at(-1)?.id === step)) S.ask({ id: this.id, step }); return ok; }; }
    addEventListener('keydown', e => { if (S.show && !S.show.lens?.on && !e.repeat && S.show.t > .4 && ['Space', 'Escape', 'Enter', 'KeyE'].includes(e.code)) S.skip = 1; }, true);
  }
  // o: { id, from (weapon before), change (calling before), step (the last step of a path), done }
  ask(o) { this.wait = { ...o, t: 0 }; }
  clothes(o) { // the outfit of the new calling, unless she has chosen clothes of her own
    const G = this.G, H = G.hero3d; if (!o.change || !H?.wear || G.save.loot) return null; /* armour is found now and does not come with a calling */ const l = G.save.look ||= {}, now = l.outfit || 'warden'; if (now !== o.change && !(now === 'warden' && !l.own)) return null; const there = H.options?.outfit?.find(q => q.id === o.id); if (!there || there.off) return null; const next = { ...l, outfit: o.id }; H.load?.().then?.(() => H.clothes?.(o.id)).catch?.(() => 0); return () => { G.save.look = next; const r = H.wear(next); r?.catch?.(() => 0); G.store(); };
  }
  ready() { const G = this.G, a = G.a; return G.playing && !G.film && !G.cine && !a.dead && !a.on && !a.hop && !(a.air > 0) && !G.ui.menu && !G.ui.talking && !G.going && !G.finish?.show && !G.echo?.show && !(G.fightT > 0) && (!a.act || a.act.arm === 'swap' || a.act.t / a.act.dur > .7); }
  start(o) { const G = this.G; o.arm = G.save.arm; if (o.look === undefined) o.look = this.clothes(o); this.skip = 0; this.show = new Rite(this, o); return this.show; }
  tick(dt) { const w = this.wait, G = this.G; if (this.show) { try { this.show.after(dt); } catch (e) { console.warn('rite', e); this.show?.stop(1); } return; } if (!w) return; if (w.look === undefined) w.look = this.clothes(w); if (!G.ui.menu) w.t += dt; if (w.t > .15 && this.ready()) { this.wait = null; try { this.start(w); } catch (e) { console.warn('rite start', e); this.show = null; if (G.a.hop === RITE) G.a.hop = null; w.look?.(); } } else if (w.t > 12) { this.wait = null; w.look?.(); w.done?.(); } }
  clear() { this.show?.stop(1); const w = this.wait; this.wait = null; w?.look?.(); document.body.classList.remove('riteshot'); }
}
export function init(G) { if (!G.rites) G.rites = new Rites(G); }
export function tick(G, dt) { G.rites?.tick(dt); }
export function clear(G) { G.rites?.clear(); }
export { Rite, WAKE };

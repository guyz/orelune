// What a banner fight and a great beast have in common on the screen: the people of the town as fighters, the hero among them, arrows, things to do with E, short views from near by.
// The simulation (brawl.js, hunt.js) decides, this file moves the bodies. Everything happens where people stand, nobody is put anywhere.
import * as T from '../../../../vendor/three.module.js';
import { TOOL, move, clamp, lerp, ss, damp } from '../../../rig.js';
import { SOFT, STREAK, RING, STAR, EMBER, PUFF } from '../../../fx.js';
import { LEAN } from '../../../shelf.js';
import { DO } from './moves.js';
import { Marks } from './field.js';
const { V } = TOOL, hyp = Math.hypot, TAU = Math.PI * 2; export const rr = (a, b) => a + (b - a) * Math.random(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), yawTo = (x, y) => Math.atan2(x, -y); export { V, hyp, TAU };
export class Open {
  constructor(G, field, o) { this.G = G; this.L = field; this.o = o; this.marks = new Marks(G, field); this.t = 0; this.cool = {}; this.men = []; this.by = new Map(); this.shots = new Map(); this.load = 0; this.eyes = -99; this.late = []; this.lens(); this.fires(); this.arrows = Array.from({ length: 12 }, () => { const m = new T.Mesh(G.kit.arrow.geo, G.W.mats.plain); m.visible = false; m.scale.setScalar(1.35); m.rotation.order = 'ZYX'; G.S.add(m); return m; }); }
  // ---------- small helpers ----------
  at(m) { return m.me ? this.G.a : this.by.get(m)?.a; }
  X(x) { return this.L.x + x; } Y(y) { return this.L.y + y; } Z(x, y) { return this.L.top(x, y); }
  play(n, k = 1, gap = 0) { const t = this.G.time; if (gap && t - (this.cool[n] ?? -99) < gap) return true; /* it was heard a moment ago */ this.cool[n] = t; return this.G.snd.play(n, k); }
  // the further away, the quieter
  near(x, y) { const p = this.G.a.pos; return clamp(1.25 - hyp(this.X(x) - p.x, this.Y(y) - p.y) / 17, .12, 1); }
  hear(n, m, k = 1, gap = 0) { return this.play(n, k * this.near(m.x, m.y), gap); }
  // later in the fight, and never after it
  soon(t, f) { this.G.after(t, () => { if (!this.gone) try { f(); } catch (e) { console.error('clash', e); } }, 1); }
  // ---------- the people ----------
  body(m) { const G = this.G, p = G.folks.get(m.id), a = p?.a, b = { m, p, a, z: a?.pos.z }; if (a) { p.mine = 1; if (p.seat || p.toil) { p.seat = null; p.toil = 0; } a.ges?.stop?.(9); a.act = null; a.dead = 0; a.hop = a.on = a.edge = null; a.want?.set(0, 0, 0); a.kb?.set(0, 0, 0); a.root.visible = true; a.away = false; a.hands = a.grips = null; } this.men.push(b); this.by.set(m, b); return b; }
  man(b, dt) {
    const G = this.G, m = b.m, a = b.a, p = b.p; if (!a) return; const x = this.X(m.x), y = this.Y(m.y), g = G.W.z(x, y, a.pos.z + .5); b.z = damp(b.z ?? g, g, 14, dt); a.pos.set(x, y, b.z); a.vel.set(m.vx, m.vy, 0); a.want?.set(m.vx, m.vy, 0); a.kb?.set(0, 0, 0); a.hop = null; a.yaw = a.yawT = m.yaw; const seen = (p.out ?? 0) < 3; a.root.visible = seen; if (a.shade) a.shade.m.visible = seen; if (a.fade !== undefined) a.fade = 1; this.arm(b, a);
    const e = m.face && m.face.x !== undefined && !m.out && !m.down ? m.face : null; if (e) { const q = wrap(yawTo(e.x - m.x, e.y - m.y) - m.yaw); a.look.x = q; a.look.y = this.high && e === this.high ? -.30 : 0; a.lookW = damp(a.lookW, Math.abs(q) < 1.5 ? .8 : 0, 6, dt); } else a.lookW = damp(a.lookW, 0, 6, dt); if (this.skip9 && this.skip9(b, a, dt, seen)) return; if (!seen && (b.odd ^= 1)) { b.lag = (b.lag || 0) + dt; return; } a.update(dt + (b.lag || 0), .3); b.lag = 0;
  }
  // a blade is in the hand while there is something to do for it, a spear stays there until its owner kneels
  arm(b, a) { const m = b.m, off = m.out || m.down || a.grips || m.led || m.lifting?.led || /tear|raise|lift/.test(m.act?.name || ''); a.carry = off ? null : b.p.pole || (this.drawn ? b.p.sword : null) || null; }
  // what the simulation says somebody does, as a movement of the body
  on_do({ m, name, dur }) {
    const b = this.by.get(m), a = b?.a; if (!a) return; const bow = a.ix.nk !== undefined, bare = !b.p.sword && !b.p.pole; let n = DO[name]; if (name === 'shoot') { move(a, bow ? 'shoot' : 'cast', { dur: bow ? .76 : 1 }); if (bow) this.hear('bowdraw', m, .2, .3); return; } if (!n) return;
    if (bare && /cut|knife|heavy|thrust/.test(name)) n = name === 'heavy' ? 'clshove' : (b.fist ^= 1) ? 'clfist1' : 'clfist2'; else if (b.p.pole && (name === 'thrust' || name === 'cut2')) n = 'clspear'; if (name === 'shout' && bare) n = 'clfist'; if (name === 'hurt') a.flash = 1; const d = name === 'roll' ? .5 : name === 'cut1' || name === 'cut2' || name === 'knife' ? dur * .78 : name === 'heavy' ? dur * .74 : dur; move(a, n, { dur: d });
    if (/cut|heavy|knife|thrust|pole/.test(name) && !bare) { const h = name === 'heavy', big = h || name === 'pole', t = n === 'clspear' || name === 'thrust' ? 0 : big ? d * .42 : d * .30; if (t && this.close(a)) this.soon(t, () => { if (m.out || m.down) return; this.G.magic.arc({ x: a.pos.x, y: a.pos.y, z: a.pos.z + (big ? 1.5 : 1.35), yaw: a.yaw, tilt: h ? 1.25 : name === 'cut2' ? -.25 : .22, r: name === 'pole' ? 3.0 : 2.0, a0: name === 'cut2' ? 1.3 : -1.3, a1: name === 'cut2' ? -1.3 : 1.3, t: .22, kind: 'silk', a: .34, quiet: 1 }); }); this.hear(big ? 'big' : 'swing', m, big ? .16 : .13, .08); }
  }
  close(a) { const f = this.G.focus; return Math.abs(a.pos.x - f.x) < 13 && Math.abs(a.pos.y - f.y) < 10; }
  sparks(p, c, n = 5, v = 4.5) { this.G.fx.burst(p, n, { shape: STREAK, c, v, up: 2, g: 8, s: .05, life: .28 }); }
  bled(m, k = 1) { const a = this.at(m); if (!a || m.me) return; a.flash = .5; a.mat.uniforms.uFlash?.value.set(1, .42, .32, .5); if (this.close(a)) this.sparks(a.shown('chest'), [1, .46, .34], 4 + 3 * k, 4); }
  healed(a, to) { const G = this.G, c = a.shown('chest', V(0, -.3, .3)), e = to.pos; for (let i = 0; i < 9; i++) { const u = i / 9; G.fx.one(lerp(c.x, e.x, u) + rr(-.1, .1), lerp(c.y, e.y, u) + rr(-.1, .1), lerp(c.z, e.z + 1.6, u) + Math.sin(u * 3.14) * 1.1, { shape: EMBER, c: [1, .86, .46], s: .09 + .04 * u, s1: 0, life: .35 + .35 * u }); } G.magic.play('healswirl', e.x, e.y, e.z + .9, { s: 1.4, a: .7 }); }
  on_heal({ m, to }) { const a = this.at(m), q = this.at(to); if (!a || !q) return; this.hear('heal', m, .2, .6); if (this.close(q)) this.healed(a, q); }
  // ---------- the hero ----------
  hero(dt) { this.veil(); this.mild(); const G = this.G, h = G.a, me = this.F.me; this.load = Math.max(0, this.load - .22 * dt); if (!me) return; me.x = h.pos.x - this.L.x; me.y = h.pos.y - this.L.y; me.vx = h.vel.x; me.vy = h.vel.y; me.yaw = h.yaw; }
  // the user's own blow as a part of a whole life of somebody of the same kind. A storm of blows counts less and less
  share(d, unit = .072) { const G = this.G; let k = d / Math.max(4, G.atk || 20) * unit; k /= 1 + Math.max(0, this.load - .34) * 4; this.load += k; return k; }
  strike9(d, from, kb, how) { const G = this.G, p = G.a.pos, x = p.x - this.X(from.x), y = p.y - this.Y(from.y); return G.harm(d * G.maxHp, { x: x || .1, y: y || .1 }, kb, { from: null, how }); }
  shove9(from, kb) { const a = this.G.a, x = a.pos.x - this.X(from.x), y = a.pos.y - this.Y(from.y), l = hyp(x, y) || 1; if (!a.dead && !(a.inv > 0 && a.act?.name === 'roll')) a.kb.set(x / l * kb, y / l * kb, 0); }
  heal9(d) { const G = this.G, a = G.a, n = Math.min(Math.round(d * G.maxHp), Math.round(G.maxHp - G.save.hp)); if (a.dead || n <= 0) return; G.save.hp += n; G.ui.number(a.shown('head', V(0, 0, .2)), '+' + n, 'heal'); }
  // ---------- arrows ----------
  on_shot(s) { const a = this.at(s.m); if (!a) return; const bow = a.ix.nk !== undefined, m = bow && this.arrows.find(q => !q.visible); this.hear(bow ? 'bow' : 'swing', s.m, bow ? .34 : .2, .1); s.z = a.pos.z + 1.75; s.x0 = a.pos.x + Math.sin(a.yaw) * .6; s.y0 = a.pos.y - Math.cos(a.yaw) * .6; if (m) m.visible = true; this.shots.set(s, { m: m || null }); }
  missiles() {
    const G = this.G; for (const [s, q] of this.shots) { if (!this.F.shots.includes(s)) { if (q.m) q.m.visible = false; this.shots.delete(s); this.landed?.(s); continue; } const u = clamp(s.t / s.dur), z1 = s.z1 ??= this.aimZ(s), x1 = this.X(s.tx), y1 = this.Y(s.ty), X = lerp(s.x0, x1, u), Y = lerp(s.y0, y1, u), h = Math.min(.8, s.dur * .7), Z = lerp(s.z, z1, u) + Math.sin(u * Math.PI) * h, dx = x1 - s.x0, dy = y1 - s.y0, l = hyp(dx, dy) || 1, up = Math.atan2(z1 - s.z + Math.cos(u * Math.PI) * h * 2.8, l); if (q.m) { q.m.position.set(X, Y, Z); q.m.rotation.set(-up, 0, yawTo(dx, dy)); G.fx.one(X, Y, Z, { shape: STREAK, c: [1, .95, .8], s: .05, s1: 0, w: 6, a: .45, life: .10, rot: Math.atan2(dy * .81 + (z1 - s.z) * .59, dx) }); } else { G.fx.one(X, Y, Z, { shape: SOFT, c: [1, .80, .40], s: .24, s1: .04, life: .16 }); if (G.lights.length < 11) G.lights.push({ x: X, y: Y, z: Z, r: 3, c: [1, .74, .36], i: .6 }); } }
  }
  aimZ(s) { return this.Z(s.tx, s.ty) + 1.3; }
  // ---------- what the hero can do with E ----------
  // jobs() gives { x, y, r, label, key, pose, time or step } in places of the field. It goes on while she stays there and holds still
  spots() { const G = this.G, h = G.a; if (h.dead || !G.playing) return null; let b = null, w = 1e9; for (const j of this.jobs()) { const d = hyp(this.X(j.x) - h.pos.x, this.Y(j.y) - h.pos.y); if (d < j.r && d + (j.far || 0) < w) { w = d + (j.far || 0); b = j; } } if (b) { b.x = this.X(b.x); b.y = this.Y(b.y); b.held = 1; b.fn = () => { this.job = b.key; this.jobAt = { x: h.pos.x, y: h.pos.y }; }; } return b; }
  work(dt) {
    const G = this.G, h = G.a, b = this.spot = this.spots(); if (b && G.holdUse && !this.job) b.fn(); const quit = () => { this.job = null; if (this.ring) { this.marks.end(this.ring); this.ring = null; } if (h.grips === this.gripped) h.grips = null; this.gripped = null; if (h.act && this.posed === h.act) h.act = null; this.posed = null; }; if (!this.job) { if (this.ring) quit(); return; } const act = h.act; if (!b || b.key !== this.job || hyp(G.inp.x, G.inp.y) > .3 || h.dead || act && act !== this.posed) { quit(); return; }
    h.yawT = h.yaw = yawTo(b.x - h.pos.x, b.y - h.pos.y); if (!act) { move(h, b.pose, { dur: b.poseT || 1 }); this.posed = h.act; } const k = b.step(dt); this.fightNow(.4); if (!this.ring) this.ring = this.marks.add('work', { x: b.x - this.L.x, y: b.y - this.L.y, r: b.ring || 1.15, c: [1, .86, .54, .95] }); this.ring.k = clamp(k); if (k >= 1) { this.marks.end(this.ring, 1); this.ring = null; quit(); }
  }
  fightNow(t) { this.G.fightT = Math.max(this.G.fightT, t); }
  // ---------- views from near by ----------
  can(gap = 9) { const G = this.G; return !(G.opt.shots === 0 || (G.opt.close ?? 1) === 3 || G.film || G.magic.cam || G.finish?.show || G.a.dead || G.time - this.eyes < gap); }
  // looks round a place for a side from which nothing stands in the way. a0: from where it would like to look
  clear(x, y, r, a0, wide = 2.4, half = .55) { const G = this.G, z0 = this.Z(x, y), men = this.others ? this.men.concat(this.others()) : this.men; let b = null, w = -1e9; for (let i = 0; i < 18; i++) { const a = a0 + (i % 2 ? 1 : -1) * (i + 1 >> 1) * TAU / 18; if (Math.abs(wrap(a - a0)) > wide) continue; const sx = Math.sin(a), sy = -Math.cos(a); let q = -.7 * Math.abs(wrap(a - a0)); for (let d = 1.4; d <= r; d += .8) { const X = this.X(x + sx * d), Y = this.Y(y + sy * d); if (!G.W.free(X, Y, .3)) q -= 1.4; else if (!G.W.free(X, Y, 1)) q -= .6; const z = G.W.z(X, Y, z0 + this.L.z * 0 + 1); if (z - z0 > .7) q -= (z - z0) * 1.5; } for (const o of men) { if (!o.a || !o.a.root.visible) continue; const dx = o.m.x - x, dy = o.m.y - y, f = dx * sx + dy * sy, s = Math.abs(dx * sy - dy * sx); if (f > .9 && f < r + 1.5 && s < half * Math.max(0, 1 - f / r) + .5) q -= .9 + 1.5 * clamp(f / r); /* the nearer to the eye, the more of the picture somebody covers */ } if (q > w) { w = q; b = { a, sx, sy }; } } return b; }
  // The film camera draws nothing in the first part of its way, so whoever stands there would be cut open. They are left out of the picture for that time, and their shadow stays
  veil(end) {
    const G = this.G, C = G.magic.cam, c = !end && C?.on && C.dist ? G.lens : null, H = this.veils ||= new Map(); if (!c && !H.size) return; const all = c ? [G.a, ...[...G.folks.L.values()].map(p => p.a).filter(Boolean)] : [], e = c?.position, w = c?.getWorldDirection(this.dir9 ||= G.a.pos.clone());
    const cut = a => { const p = a.pos, x = p.x - e.x, y = p.y - e.y, z = p.z + .9 - e.z, d = x * w.x + y * w.y + z * w.z; return d > -1 && d - .75 < c.near; };
    for (const [a, L] of H) if (!c || !cut(a)) { for (const m of L) m.layers.enable(0); H.delete(a); } for (const a of all) if (!H.has(a) && a.root.visible && cut(a)) { const L = []; a.root.traverse(m => { if (m.isMesh && m.layers.isEnabled(0)) { m.layers.disable(0); L.push(m); } }); H.set(a, L); }
  }
  // A hit lights the whole body up for a moment. From above that is a short blink. A close view slows the time down, and there somebody would stand without colours for many pictures. So it is only a shimmer there (dark colours turn grey from .1 on, because the light is added before the picture is brightened)
  mild(end) {
    const L = this.milds ||= new Map(), G = this.G; if (end) { for (const v of L.values()) { const w = v.w; delete v.w; v.w = w; } L.clear(); return; }
    for (const a of [G.a, ...this.men.map(b => b.p?.a)]) { const v = a?.mat?.uniforms.uFlash?.value; if (!v || L.has(a)) continue; let w = v.w; L.set(a, v); Object.defineProperty(v, 'w', { configurable: true, enumerable: true, get: () => G.finish?.show || G.magic.cam?.on ? w * .05 : w, set: q => { w = q; } }); }
  }
  view(o) { this.eyes = this.G.time; return this.G.magic.shot(o); }
  // in the Night Garden and in Umbrel the dark drains whoever stands without a light. Where people fight there are lanterns enough
  fires() { const G = this.G, P = G.W.place, F = this.L; if (!P || !(P.posts || P.warm)) return; const w = [F.x - (P.ox || 0), F.y, 26, F.z], L = P.warm ||= []; L.push(w); this.dim = () => { const i = L.indexOf(w); if (i >= 0) L.splice(i, 1); }; }
  // the picture leans towards the fight, but the hero always stays well inside
  lens() { const G = this.G, P = this.P9 = G.W.place; if (!P) return; this.view0 = Object.getOwnPropertyDescriptor(P, 'view'); const old = P.view; P.view = (g, x, y) => { if (old) [x, y] = old.call(P, g, x, y); return this.gone ? [x, y] : this.look(x, y); }; }
  look(x, y) { const G = this.G, q = this.heart?.(), p = G.a.pos, H = G.zoomT, W = H * (G.asp || 1.78); if (!q) return [x, y]; const k = this.leanK = damp(this.leanK || 0, q.k, 1.5, 1 / 60), X = lerp(x, this.X(q.x), k), Y = lerp(y, this.Y(q.y), k); return [clamp(X, p.x - W * .30, p.x + W * .30), clamp(Y, p.y - H * .34, p.y + H * .36)]; }
  // the home valley has no place that says where the picture looks. There the picture is drawn along a little in each step
  drift(dt) { const G = this.G; if (this.P9 || G.cine || G.film || G.magic.cam) return; const p = G.a.pos, [x, y] = this.look(p.x, p.y), k = (1 - Math.exp(-5.2 * dt)) * .5; /* half, because the game's own camera pulls back like a spring */ G.focus.x += (x - p.x) * k; G.focus.y += (y - p.y) * k; }
  // ---------- each picture ----------
  people(dt) { for (const b of this.men) this.man(b, dt); }
  free() { this.veil(1); this.mild(1);
    this.gone = 1; this.dim?.(); const G = this.G, P = this.P9; if (P) { delete P.view; if (this.view0) Object.defineProperty(P, 'view', this.view0); } for (const m of this.arrows) G.S.remove(m); this.marks.free(); const h = G.a; if (h.grips && h.grips === this.gripped) h.grips = null; for (const b of this.men) this.let(b);
  }
  // somebody goes back to their own day, from where they stand
  let(b) { const p = b.p, a = b.a; if (!p) return; p.mine = 0; if (a) { b.off?.(); b.off = null; a.grips = a.hands = null; a.lookW = 0; if (a.act && a.act.hold !== false) a.act = null; a.dead = 0; if (!p.pole) a.carry = null; p.to.x = a.pos.x; p.to.y = a.pos.y; p.soft = this.G.time + 20; p.way = null; } }
}
export { SOFT, STREAK, RING, STAR, EMBER, PUFF, LEAN, clamp, lerp, ss, damp, move };

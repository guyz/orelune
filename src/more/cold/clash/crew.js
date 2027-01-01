// What a banner fight and a hunt have in common: people who see something, take a moment, walk, strike, shoot, heal and get hurt. There are no pictures in here, tools/check/clash_sim.mjs plays it hundreds of times.
// Places are measured from the middle of the field. ground.slide keeps somebody out of tents and rocks, ground.r is how far the field reaches.
export const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), yawTo = (x, y) => Math.atan2(x, -y), damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const fwd = yaw => [Math.sin(yaw), -Math.cos(yaw)];
const BUSY = /cut|heavy|thrust|shove|shoot|heal|lift|hurt|reel|block|raise|tear|slip|sip|give/;
export class Crew {
  constructor({ rnd = Math.random, on = () => {}, seen = () => {}, touch = null, ground = null, text = {} }) { this.rnd = rnd; this.say = on; this.tell = seen; this.touch = touch; this.ground = ground || { r: 15, slide: null }; this.TEXT = text; this.t = 0; this.n = 0; this.zones = []; this.shots = []; this.heard = {}; this.dealt = {}; this.over = null; this.all = []; }
  r(a, b) { return a + (b - a) * this.rnd(); } pick(L) { return L[this.rnd() * L.length | 0]; }
  seen(k, o = {}, gap = 12) { const T = this.TEXT[k]; if (!T || this.t - (this.heard[k]?.t ?? -99) < gap) return; const h = this.heard[k] ||= { n: 0 }; h.t = this.t; const s = T[h.n++ % T.length].replace(/\{(\w+)\}/g, (_, q) => o[q] ?? ''); this.tell(s[0].toUpperCase() + s.slice(1), k); }
  // one person. power goes from about 2 to 12, skill is how fast and how sure they are
  person(w, i) { const p = Math.max(1, w.power || 3); return { vx: 0, vy: 0, yaw: 0, ...w, role: ['front', 'blade', 'far', 'mend'].includes(w.role) ? w.role : 'blade', i, power: p, skill: clamp(.34 + .062 * p + this.r(-.07, .07), .3, .97), max: w.max || w.hp || 60 + 11 * p, hp: w.hp || 60 + 11 * p, x: w.x ?? 0, y: w.y ?? 0, kx: 0, ky: 0, cd: this.r(.2, 1.1), act: null, st: 'wait', stance: w.stance ? { stance: w.stance } : null, zs: new Map(), wit: this.r(0, 1), think: this.r(0, .3), goal: null, n: i, breath: 100, turnd: this.rnd() < .5 ? -1 : 1 }; }
  act(m, name, dur, o = {}) { m.act = { name, t: 0, dur, did: 0, ...o }; this.say('do', { m, name, dur }); return m.act; }
  order(id, o) { const m = this.all.find(q => q.id === id); if (!m || m.me) return; m.stance = o && o.stance ? { ...o } : null; m.stanceAt = this.t; m.think = this.r(.1, .5); this.ordered?.(m); }
  // how hard somebody strikes: the better the blade and the arm, the more
  dmg(m) { return (5.5 + 1.75 * m.power) * (m.blade === 0 ? .72 : 1) * this.r(.84, 1.16); }
  push(m, from, kb) { if (m.me) { this.touch?.push(from, kb); return; } const x = m.x - from.x, y = m.y - from.y, l = hyp(x, y) || 1; m.kx = x / l * kb; m.ky = y / l * kb; }
  heal(m, d) { if (m.me && this.touch) this.touch.heal(d / m.max); else m.hp = Math.min(m.max, m.hp + d); }
  // ---------- marked ground ----------
  zone(z) { z.t = 0; z.id = ++this.n; this.zones.push(z); for (const m of this.all) if (!m.me) { const sees = this.rnd() < .84 + .14 * m.skill; m.zs.set(z.id, this.t + (sees ? this.r(.24, .74) * (1.42 - .62 * m.skill) : 99)); } this.say('mark', z); return z; }
  inside(z, x, y, pad = 0) {
    const dx = x - z.x, dy = y - z.y, l = hyp(dx, dy); if (z.kind === 'circle') return l < z.r + pad; if (z.kind === 'ring') return l < z.r + pad && l > z.r0 - pad; const [s, c] = fwd(z.yaw), f = dx * s + dy * c;
    if (z.kind === 'lane') return f > -(z.back || .6) - pad && f < z.L + pad && Math.abs(dy * s - dx * c) < z.w + pad; if (z.kind === 'cone') return l < z.r + pad && (l < .3 || Math.abs(wrap(yawTo(dx, dy) - z.yaw)) < z.half + pad / Math.max(1, l)); return false;
  }
  within(z, f) { for (const m of this.up) if (this.inside(z, m.x, m.y, .2)) f(m); }
  zonesTick(dt) { for (const z of [...this.zones]) { z.t += dt; z.move?.(z, dt); if (z.t >= z.life) this.unzone(z, 1); } }
  unzone(z, hit) { const i = this.zones.indexOf(z); if (i < 0) return; this.zones.splice(i, 1); for (const m of this.all) m.zs?.delete(z.id); if (hit) z.hit?.(z); this.say('unmark', z); }
  safe(m, x, y, pad = .35) { for (const z of this.zones) if (this.t >= (m.zs.get(z.id) ?? 99) && this.inside(z, x, y, pad)) return false; return true; }
  // the nearest spot outside every mark this person has understood
  escape(m) { let b = null, w = 1e9; const a0 = this.r(0, .5), R = this.ground.r - .4; for (let i = 0; i < 12; i++) for (const r of [1.1, 2, 3.2, 4.6, 6.2]) { const a = a0 + i / 12 * TAU, x = m.x + Math.sin(a) * r, y = m.y + Math.cos(a) * r; if (hyp(x, y) > R || this.taken?.(x, y) || !this.safe(m, x, y)) continue; const q = r + (m.home ? .12 * hyp(x - m.home.x, y - m.home.y) : 0); if (q < w) { w = q; b = { x, y }; } } return b; }
  // out of a mark, with a roll when there is little time. True when that is what this person does now
  dodge(m) {
    if (!this.zones.length || this.safe(m, m.x, m.y, .25)) return false; const e = this.escape(m); if (!e) return false; const z = this.zones.find(z => this.t >= (m.zs.get(z.id) ?? 99) && this.inside(z, m.x, m.y, .25)); m.st = 'dodge'; m.goal = { ...e, fast: 1, near: .12 }; if (m.act && !/roll|hurt|reel/.test(m.act.name)) m.act = null; if (z && z.life - z.t < .42 && !m.act && this.rnd() < .30 + .5 * m.skill) this.roll(m, e.x - m.x, e.y - m.y); return true;
  }
  roll(m, x, y) { const l = hyp(x, y) || 1; this.act(m, 'roll', .5, { roll: 1, rx: x / l, ry: y / l }); }
  // ---------- arrows ----------
  shotsTick(dt) { for (const s of [...this.shots]) { s.t += dt; if (s.to) { s.tx = s.to.x; s.ty = s.to.y; } if (s.t >= s.dur) { this.shots.splice(this.shots.indexOf(s), 1); s.land(s); } } }
  loose(m, to, land, o = {}) { const d = hyp(to.x - m.x, to.y - m.y), s = { m, to, tx: to.x, ty: to.y, t: 0, dur: .10 + d / 24, x: m.x, y: m.y, land, ...o }; this.shots.push(s); this.say('shot', s); return s; }
  // ---------- walking ----------
  // where somebody goes in this step. An order or a thought sets goal { x, y, near, fast }, a movement of the whole body goes on by itself
  walk(m, dt) {
    if (m.act) { m.act.t += dt; if (m.act.t >= m.act.dur) { const a = m.act; m.act = null; a.end?.(); } } m.cd -= dt; m.breath = Math.min(100, m.breath + dt * 1.4); let run = 0, tx = 0, ty = 0; const g = m.goal, A = m.act;
    if (g && !(A && BUSY.test(A.name) && !A.go)) { const dx = g.x - m.x, dy = g.y - m.y, d = hyp(dx, dy), stop = g.near ?? .25; if (d > (m.moving ? stop : stop + .3)) { m.moving = 1; run = Math.min(g.v || (g.fast ? 4.9 : 3.0), d * 4 + .4) * (m.slow > this.t ? .5 : 1); tx = dx / d; ty = dy / d; } else m.moving = 0; } else if (A?.lunge) { run = A.t < A.dur * .42 ? A.lunge : 0; [tx, ty] = fwd(m.yaw); } else if (A?.slip) { run = A.slip * (1 - A.t / A.dur); tx = A.rx; ty = A.ry; }
    if (A?.roll) { tx = A.rx; ty = A.ry; run = 6.6 * (1 - .5 * A.t / A.dur); } const k = A?.roll || A?.slip ? 20 : 8; m.vx = damp(m.vx, tx * run, k, dt); m.vy = damp(m.vy, ty * run, k, dt); m.x += (m.vx + m.kx) * dt; m.y += (m.vy + m.ky) * dt; const f = Math.exp(-6 * dt); m.kx *= f; m.ky *= f; this.hold(m);
    const sp = hyp(m.vx, m.vy); let face = m.yaw; if (m.face && (sp < 1.9 || g?.side || A && BUSY.test(A.name))) face = yawTo(m.face.x - m.x, m.face.y - m.y); else if (sp > 1.0) face = yawTo(m.vx, m.vy); if (!(A?.roll || A?.name === 'reel')) m.yaw = wrap(m.yaw + clamp(wrap(face - m.yaw), -8.5 * dt, 8.5 * dt)); if (A && !A.did && A.hit !== undefined && A.t > A.hit) { A.did = 1; A.fn?.(); }
  }
  hold(m) { const R = this.ground.r + (m.leaves ? 12 : 0), l = hyp(m.x, m.y); if (l > R) { m.x *= R / l; m.y *= R / l; } this.ground.slide?.(m); }
  apart(L, dt, want = .95) { const k = Math.min(1, dt * 9); for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.gone) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.gone || a.led === b || b.led === a) continue; const x = a.x - b.x, y = a.y - b.y, d = hyp(x, y); if (d < want && d > .01) { const s = (want - d) * .5 * k, p = a.me || a.still ? 0 : b.me || b.still ? 2 : 1; a.x += x / d * s * p; a.y += y / d * s * p; b.x -= x / d * s * (2 - p); b.y -= y / d * s * (2 - p); } } } }
  shares() { const s = Object.values(this.dealt).reduce((a, b) => a + b, 0) || 1, o = {}; for (const m of this.all) o[m.id] = +((this.dealt[m.id] || 0) / s).toFixed(3); return o; }
}

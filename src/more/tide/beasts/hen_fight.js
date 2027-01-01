// What the Tithe Hen does in a hunt, without pictures (town/clash/hunt.js plays it, tools/check/seabeast_sim.mjs plays it many times). Places are measured from the middle of her round.
//   peck9   the beak comes down in front of her        kick9   she scratches like every hen, and the stones fly out behind her
//   gust    both wings go up, then the wind blows everybody in front of her away. Behind her there is none
//   dive    she flies up. Her shadow runs over the ground, stops, and she comes down on it feet first. She never comes down on her own eggs, so whoever stands beside one is safe from this
//   pass9   from the second part on: she drops over the edge of the rock and comes back low across the round. Small birds fly up where she will come from
// The eggs: five lie in scrapes on the round. Whoever steps on one has her on their heels: for nine seconds she strikes harder, and the next dive is for them.
import { KIT, TEXT } from './clash/hunt.js';
import { hyp, clamp, damp, wrap, yawTo, fwd } from '../../cold/clash/crew.js';
const TAU = Math.PI * 2;
export const ROOM = 13, EGGS = [[-8.3, -2.6], [-4.6, 7.6], [5.2, 8.0], [8.9, -.4], [2.4, -8.6]], EGG = .74, HIGH = 17;
Object.assign(TEXT, { won: ['The Hen sits down. She is only tired.'], lost: ['The Hen looks at them once and goes back to her eggs.'],
  peck9: ['The beak comes down in front of her.'], kick9: ['She scratches the ground, and stones fly out behind her.'], gust: ['She spreads her wings. The wind blows only in front of her, so get behind her.', 'The wings go up again. Behind her there is no wind.'],
  dive: ['She flies up. Watch her shadow: where it stops, she comes down.', 'She is in the air again. She will not come down on her own eggs.'], pass9: ['She drops over the edge. Where the small birds fly up, she comes back.'], egg: ['{who} has stepped on an egg, and she has seen it.'], kept: ['It is over, and not one egg is broken.'],
});
// no landing on an egg: the place moves aside until it is clear of all of them
const clear = (F, q, r = 3.3) => { let { x, y } = q; for (let k = 0; k < 6; k++) { for (const e of F.eggs || []) { if (!e.ok) continue; const dx = x - e.x, dy = y - e.y, d = hyp(dx, dy) || .01; if (d < r) { x = e.x + dx / d * r; y = e.y + dy / d * r; } } const l = hyp(x, y), m = ROOM - 2.6; if (l > m) { x *= m / l; y *= m / l; } } return { x, y }; };
KIT.tithehen = {
  plain: ['peck9', 'kick9'], own: ['gust', 'dive', 'pass9'],
  begin() {
    const B = this.beast, tick = this.tick, hurt = this.hurt, end = this.end; this.eggs = EGGS.map(([x, y]) => ({ x, y, ok: 1 })); B.wrath = -9; this.say('eggs', { L: this.eggs });
    this.hurt = (m, d, ...o) => hurt.call(this, m, d * (B.wrath > this.t ? 1.22 : 1), ...o);
    this.end = (how, by) => { if (how === 'won' && this.eggs.every(e => e.ok)) this.cry('kept', {}, 0); end.call(this, how, by); };
    // The others stand all round her, an arm's length and a half from each other. At a sign they step back and look at her, and after the blow they come in again.
    // While she is in the air nobody waits in a heap: they go apart over the whole round and watch her shadow
    const press = this.press, apart = this.apart; this.apart = (L, dt, want) => apart.call(this, L, dt, want ?? (this.over ? .95 : 1.45));
    this.seat = m => {
      const shield = m.role === 'front', at = q => { const [s, c] = fwd(B.yaw + q), [fs, fc] = fwd(B.yaw), f = clamp((s * fs + c * fc) * 1.7, -1, 1) * B.long, n = B.r + (m.pole ? 1.25 : .85) + (m.i % 2) * .25; return { x: B.x + fs * f + s * n, y: B.y + fc * f + c * n }; };
      if (!m.sat || this.t > m.sat.t) { let b = 0, w = 1e9; const now = wrap(yawTo(m.x - B.x, m.y - B.y) - B.yaw); for (let i = 0; i < 10; i++) { const q = wrap(i / 10 * TAU); if (shield ? Math.abs(q) > .8 : Math.abs(q) < .5 && this.men.length > 3) continue; let c = Math.abs(wrap(q - now)) + (m.sat?.i === i ? .4 : 0) + (Math.abs(q) > 2.8 ? .5 : 0) + this.r(0, .4); for (const o of this.up) if (o !== m) { const p = at(q), d = hyp(o.x - p.x, o.y - p.y), e = o.sat && o.st === 'press' ? Math.abs(wrap((o.sat.i - i) / 10 * TAU)) : 9; c += (e < .1 ? 2.6 : e < .7 ? .7 : 0) + (d < 1.3 ? .6 : 0); } if (c < w) { w = c; b = i; } } m.sat = { i: b, t: this.t + this.r(2.5, 5) }; }
      return at(m.sat.i / 10 * TAU);
    };
    this.press = m => {
      if (B.gone || B.air > .4) { m.st = 'press'; m.sat = null; m.face = this.shade || B; const n = this.men.length, a = (m.i + .5) / n * TAU + .6, r = 4.4 + (m.i % 3) * 2.1; let x = Math.sin(a) * r, y = Math.cos(a) * r; for (const e of this.eggs) { const dx = x - e.x, dy = y - e.y, d = hyp(dx, dy) || .1; if (d < 1.8) { x = e.x + dx / d * 1.8; y = e.y + dy / d * 1.8; } } if (hyp(x - m.x, y - m.y) > .8) m.goal = { x, y, near: .4, side: 1, v: 2.8 }; return; }
      const z = this.zones.find(z => z.by === 'beast' && this.t >= (m.zs.get(z.id) ?? 99) && z.life - z.t > .1), k = this.skin(m.x, m.y); if (!m.act && k.d < 2.5 && (z && B.mode === 'peck9' || B.mode === 'dive')) { m.st = 'press'; m.goal = { x: m.x + k.nx * 1.5, y: m.y + k.ny * 1.5, near: .12, v: 3.4, side: 1 }; return; }
      press.call(this, m);
    };
    this.tick = dt => { tick.call(this, dt); if (!this.over) this.steps(dt); };
    // people walk round an egg. Only whoever is blown over it, rolls or is not careful steps on it
    this.steps = dt => { for (const e of this.eggs) if (e.ok) for (const m of this.up) { const x = m.x - e.x, y = m.y - e.y, d = hyp(x, y) || .01; if (!m.me && d < 1.35 && !(m.act?.roll) && hyp(m.kx, m.ky) < 3) { const k = Math.min(1, dt * 10) * (1.35 - d); m.x += x / d * k; m.y += y / d * k; continue; } if (d < EGG) { this.crack(e, m); break; } } };
    this.crack = (e, m) => { e.ok = 0; this.say('egg', { e, m, x: e.x, y: e.y }); this.cry('egg', { who: m.me ? 'The lantern bearer' : m.name }, 0); if (!this.on) this.start(); B.wrath = this.t + 9; B.eye = this.thief = m; B.eyeT = 6; if (!B.run) { B.next = 'dive'; B.cd = Math.min(B.cd, .35); } else B.next ||= 'dive'; };
  },
};
const R = KIT.run, prey = F => { const q = F.beast.wrath > F.t && F.thief && F.ok(F.thief) ? F.thief : F.far(); return q; };
Object.assign(R, {
  *peck9(B) { const n = B.phase > 1 ? 2 : 1; for (let i = 0; i < n; i++) yield* R.cone.call(this, B, 'peck9', { r: 5.2, half: .50, wind: i ? .60 : .82, d: 25, kb: 5, after: i < n - 1 ? .28 : .55 }); },
  *kick9(B) { yield* R.cone.call(this, B, 'kick9', { r: 6.0, half: .62, wind: .85, d: 20, back: 1, kb: 7, after: .6 }); },
  *gust(B) {
    const n = 1 + B.phase, w = 1.6, g = .80, e = B.eye && this.ok(B.eye) ? B.eye : this.far(); this.do('gust', w + (n - 1) * g + .75, { wind: w, n, gap: g }); this.cry('gust', {}, 10);
    for (let i = 0; i < n; i++) { const z = this.mark({ kind: 'cone', x: B.x, y: B.y, r: 11.5, half: 1.0, yaw: B.yaw, life: i ? g : w, wind: 1 }); z.hit = () => { this.say('gust', { x: B.x, y: B.y, yaw: z.yaw, i, r: 11.5, half: 1.0 }); this.strikeZone(z, 9, 17, 'gust'); }; if (i) yield* this.aim(z, g, g * .6, 1.0, () => this.eyeOf?.() || B.eye); else yield* this.aim(z, w, w * .62, 2.2, () => e); } yield* this.wait(.75);
  },
  *dive(B) {
    const n = B.phase, up = function* (F, s) { F.do('leaptup', s + 1.2, { wind: s }); yield* F.wait(s); F.say('off', { x: B.x, y: B.y }); let t = 0; while (t < .75) { t += yield; B.air = HIGH * clamp(t / .75) ** 1.7; } B.gone = 1; }; this.cry('dive', {}, 10); yield* up(this, .60);
    const s = this.shade = { x: B.x, y: B.y, r: 1.9, k: 0 }; for (let i = 0; i < n; i++) {
      const e = prey(this), T = i ? 1.05 : 1.45; let t = 0; while (t < T) { const dt = yield; t += dt; s.k = Math.min(1, s.k + dt * 2.5); s.x = damp(s.x, e.x, 2.6 + 1.6 * t, dt); s.y = damp(s.y, e.y, 2.6 + 1.6 * t, dt); }
      const q = clear(this, s), z = this.mark({ kind: 'circle', ...q, r: 3.1, life: 1.02, dive: 1 }); z.hit = () => { B.air = 0; this.strikeZone(z, 33, 9, 'dive'); this.say('thump', { x: z.x, y: z.y, r: 3.1 }); if (B.phase > 1) this.ring({ d: 12, max: 8.5, x: z.x, y: z.y, r: 1.6 }); }; t = 0;
      const F0 = .42; while (t < z.life - F0) { const dt = yield; t += dt; s.x = damp(s.x, q.x, 12, dt); s.y = damp(s.y, q.y, 12, dt); s.r = 1.9 + 1.0 * clamp(t / (z.life - F0)); } B.x = q.x; B.y = q.y; const w = this.up.reduce((a, b) => !a || hyp(b.x - q.x, b.y - q.y) < hyp(a.x - q.x, a.y - q.y) ? b : a, null); if (w) B.yaw = yawTo(w.x - q.x, w.y - q.y) || 0; B.gone = 0; B.air = HIGH; this.do('leaptdown', F0 + .1); this.say('stoop', { x: q.x, y: q.y }); while (this.zones.includes(z)) { t += yield; B.air = HIGH * clamp((z.life - t) / F0) ** 1.35; } B.air = 0; s.k = 0;
      const last = i === n - 1; this.do('thump', last ? .8 : .5); yield* this.wait(last ? .55 : .38); if (!last) { s.r = 1.9; yield* up(this, .34); s.x = B.x; s.y = B.y; }
    } this.shade = null; this.tired(2.7); yield* this.wait(2.7);
  },
  *pass9(B) {
    const n = B.phase === 3 ? 2 : 1; this.do('leaptup', 1.5, { wind: .55 }); this.cry('pass9', {}, 10); yield* this.wait(.55); this.say('off', { x: B.x, y: B.y }); const a0 = hyp(B.x, B.y) > 2 ? yawTo(B.x, B.y) : B.yaw, [s0, c0] = fwd(a0); let t = 0; while (t < .8) { const dt = yield; t += dt; const u = clamp(t / .8); B.yaw = wrap(B.yaw + wrap(a0 - B.yaw) * Math.min(1, dt * 7)); B.x += s0 * 15 * u * dt; B.y += c0 * 15 * u * dt; B.air = 2.6 * Math.sin(u * 2.2) + HIGH * .45 * u * u; } B.gone = 1; this.say('under', { x: B.x, y: B.y });
    for (let i = 0; i < n; i++) {
      const e = prey(this), a = i ? this.r(0, 6.283) : a0 + Math.PI + this.r(-.9, .9), [s, c] = fwd(a), l = clamp(e.x * c - e.y * s, -6, 6), h = Math.sqrt(ROOM * ROOM - l * l), x0 = c * l - s * h, y0 = -s * l - c * h, z = this.mark({ kind: 'lane', x: x0, y: y0, yaw: a, L: 2 * h, w: 2.45, life: 1.70 + (2 * h - 5.8) / 21, back: 0, pass: 1 }); /* the lane stays until she is through */ this.say('edge', { x: x0, y: y0, yaw: a, L: 2 * h }); yield* this.wait(1.37);
      B.gone = 0; B.yaw = a; this.do('leaptpass', 2.4); this.say('pass', { x: x0, y: y0, yaw: a }); let f = 0; t = 0; const hit = new Set(); while (f < 2 * h - 1.2) { const dt = yield; t += dt; f += 21 * dt * clamp(.35 + t * 2); B.x = x0 + s * f; B.y = y0 + c * f; B.vx = s * 21; B.vy = c * 21; B.air = f < 5 ? -4 + 5.0 * clamp(f / 4.4) ** .7 : 1.0; for (const m of this.up) { if (hit.has(m)) continue; const p = (m.x - B.x) * s + (m.y - B.y) * c, q = (m.x - B.x) * c - (m.y - B.y) * s; if (Math.abs(p) < 1.7 && Math.abs(q) < 2.45) { hit.add(m); this.hurt(m, 29, { x: B.x - s * 2, y: B.y - c * 2 }, 9, 'pass9'); } } } B.vx = B.vy = 0; if (i < n - 1) { B.gone = 1; this.say('under', { x: B.x, y: B.y }); yield* this.wait(.35); }
    }
    B.air = 1; t = 0; while (t < .22) { t += yield; B.air = 1 - clamp(t / .22); } B.air = 0; this.do('thump', .8); this.say('thump', { x: B.x, y: B.y, r: 1.6, soft: 1 }); yield* this.wait(.6); this.tired(2.0); yield* this.wait(2.0);
  },
});

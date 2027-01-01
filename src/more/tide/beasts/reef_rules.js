// What the Slow Reef does and what it can take, without pictures. In the agents' game a server decided this, here it is decided in the page. tools/check/more_tidebeasts_sim.mjs plays it many times.
//   const R = new Rules({ x, y, tries, rnd, on: (what, d) => {} });   R.tick(dt, boats, me)   boats: [{ id, x, y, yaw, v }], me: the id of her boat      R.strike(hit)   hit 0 to 1, her harpoon
//   on: 'wake', 'aim' { id, x, y, in }, 'blow' { x, y }, 'hit' { id, k }, 'won', 'lost'
const { sin, cos, hypot: hyp, PI, max, min, exp } = Math, TAU = PI * 2, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), wrap = a => Math.atan2(sin(a), cos(a)), yawTo = (x, y) => Math.atan2(x, -y);
export const SPAN = 9; // a boat further than this from the place is not hit
// full: how much it can take, in harpoons that sit perfectly. crew: what the other boats do in a second. lead: how long before a blow the place is known. wait: between two blows, at first and when it is angry. mine: how often it means her boat. hull: what one blow takes from her
export const TUNE = { full: 26, crew: .07, lead: 3, wait: [2.9, 4.5], angry: [2.1, 3.3], mine: .59, hull: .365, ease: .13 };
const RIDE = 7, CARRY = 3.2; // how hard the swell pushes, and how fast (steps a second) it carries a boat that has turned away
// The swell runs ahead of the animal and lifts every boat. Whoever steers out of the ring is carried along by it, whoever stays on course is not. S: the sea (sea.js), I: where the helm points, q: the place that is meant, B: the animal
export const ride = (S, I, q, B, dt) => {
  const s = S.mine, l = hyp(I.x, I.y); if (s && q.c0 === undefined) q.c0 = S.cruise && s.v > .8 ? S.course : null; if (!s || l < .25) return 0; let x = s.x - q.x, y = s.y - q.y, d = hyp(x, y); if (d > SPAN + 2.5) return 0;
  if (d < 3) { const bx = s.x - B.x, by = s.y - B.y, b = hyp(bx, by) || 1, k = 1 - d / 3; x = (d ? x / d : 0) * (1 - k) + bx / b * k; y = (d ? y / d : 0) * (1 - k) + by / b * k; d = hyp(x, y) || 1; } x /= d; y /= d; const go = (I.x * x + I.y * y) / l; if (go < .1) return 0;
  const turned = q.c0 === null || Math.abs(wrap(yawTo(I.x, I.y) - q.c0)) > .3, w = min(1, go * 1.4), k = RIDE * w * dt; S.vel.x += x * k; S.vel.y += y * k;
  if (turned) { const v = S.vel.x * x + S.vel.y * y; if (v < 0) { const e = v * (1 - exp(-dt * 3.5 * w)); S.vel.x -= x * e; S.vel.y -= y * e; } s.x += x * CARRY * w * dt; s.y += y * CARRY * w * dt; } return turned ? 2 : 1;
};
export class Rules {
  constructor({ x, y, tries = 0, rnd = Math.random, on = () => {} }) { Object.assign(this, { x, y, x0: x, y0: y, rnd, on, t: 0, life: 1, hull: 1, state: 'near', aim: null, next: 0, turn: 0, hits: 0, aims: 0 }); this.ease = 1 - TUNE.ease * min(3, tries); } // every try before this one has tired it a little
  r(a, b) { return a + (b - a) * this.rnd(); }
  get angry() { return this.life < .45; }
  wake() { if (this.state !== 'near') return; this.state = 'fight'; this.next = this.t + 4.6; this.on('wake', {}); }
  strike(hit) { if (this.state === 'near') this.wake(); this.lose(clamp(hit) / TUNE.full / this.ease); }
  lose(k) { if (this.state !== 'fight') return; this.life = max(0, this.life - k); if (!this.life) { this.state = 'won'; this.aim = null; this.on('won', {}); } }
  tick(dt, L, me) {
    this.t += dt; if (this.state !== 'fight') return; const n = L.filter(b => b.id !== me).length; if (!this.aim) this.lose(n * TUNE.crew / TUNE.full / this.ease * dt * (this.life > .12 ? 1 : .15)); /* the last harpoons are hers */ if (this.state !== 'fight') return;
    const A = this.aim; if (A && this.t >= A.at) { this.aim = null; this.x = A.x; this.y = A.y; this.on('blow', A); for (const b of L) if (hyp(b.x - A.x, b.y - A.y) < SPAN && (b.id === A.id || b.id === me)) { const mine = b.id === me; if (mine) { this.hits++; this.hull = max(0, this.hull - TUNE.hull * this.r(.88, 1.12) * this.ease); } this.on('hit', { id: b.id, k: this.hull }); if (mine && this.hull <= .001) { this.state = 'lost'; this.on('lost', {}); return; } } this.next = this.t + this.r(...(this.angry ? TUNE.angry : TUNE.wait)); return; }
    if (A || this.t < this.next || !L.length) return; const own = L.find(b => b.id === me), rest = L.filter(b => b !== own); let b = own && (!rest.length || this.rnd() < TUNE.mine || this.turn > 1) ? own : rest[this.rnd() * rest.length | 0]; if (!b) return; this.turn = b === own ? 0 : this.turn + 1; if (b === own) this.aims++;
    // the place lies where the boat will be if nobody steers, and never far from its own water
    const X = b.x + sin(b.yaw) * b.v * 2.3 - this.x0, Y = b.y - cos(b.yaw) * b.v * 2.3 - this.y0, f = min(1, 26 / max(1, hyp(X, Y))); this.aim = { id: b.id, x: this.x0 + X * f, y: this.y0 + Y * f, at: this.t + TUNE.lead }; this.on('aim', this.aim);
  }
}
// How the other boats sail: in a wide round about the animal, and out of the ring when it means them. b: { a, r, k (skill 0 to 1) }, B: where the animal is
export const round = (b, i, n, R, B, dt, wet = () => true) => {
  const A = R.aim; if (b.seen !== A) { b.seen = A; b.wake = R.t + .5 + (1 - b.k) * 1.6; } const mean = A && R.t > b.wake && hyp(b.x - A.x, b.y - A.y) < SPAN + 2, want = (R.r0 ??= R.rnd() * TAU) + R.t * .115 + (i + 1) * TAU / (n + 1); let tx, ty, v;
  if (mean) { const x = b.x - A.x, y = b.y - A.y, l = hyp(x, y) || 1, fx = sin(b.yaw), fy = -cos(b.yaw); tx = x / l + fx * .6; ty = y / l + fy * .6; v = 6.2; } else { const cx = B.x + (R.x0 - B.x) * .25, cy = B.y + (R.y0 - B.y) * .25, px = cx + cos(want) * 19.5, py = cy + sin(want) * 19.5; tx = px - b.x - sin(want) * 5; ty = py - b.y + cos(want) * 5; v = clamp(hyp(px - b.x, py - b.y) * .45, 1.9, 5); const ax = b.x - B.x, ay = b.y - B.y, d = hyp(ax, ay) || 1; if (d < 14) { tx += ax / d * (14 - d) * 3; ty += ay / d * (14 - d) * 3; v = max(v, 3.4); } }
  const e = wrap(yawTo(tx, ty) - b.yaw); b.yaw = wrap(b.yaw + clamp(e * 1.6, -1, 1) * dt * (mean ? 1.25 : .9)); b.v += (v * (Math.abs(e) > 1.8 ? .5 : 1) - b.v) * (1 - exp(-dt * .9)); const X = b.x + sin(b.yaw) * b.v * dt, Y = b.y - cos(b.yaw) * b.v * dt; if (wet(X, Y)) { b.x = X; b.y = Y; } else { b.yaw = wrap(b.yaw + dt * 1.2); b.v *= .97; }
};

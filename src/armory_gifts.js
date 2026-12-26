import { WEAPON, GIFTS } from './armory.js';
import { nip } from './skills_climb.js';
import { versionOf, mainOf } from './loot_table.js';
import { fault } from './safe.js';
import { SOFT, STREAK, RING, STAR, EMBER, PUFF, PETAL } from './fx.js';
// What a weapon does besides striking. Each gift has one rule and one small picture of its own, and the weapon shows when the next blow is a special one.
// game.js calls hit, slain, rolled and tick. A blow that a gift deals carries worn: 1, so it sets off nothing again.
const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), rr = (a, b) => a + (b - a) * Math.random(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- the smith's steps, the same sum for every page ----------
export const STEPS = 3;
export const stepOf = (G, id) => clamp(G.save?.temper?.[id] | 0, 0, STEPS);
// how hard a weapon strikes: the version of it that she owns (loot_table.js) and the steps it has been through at the smith's
export const atkOf = (G, id, n = stepOf(G, id)) => WEAPON[id] && G.save ? Math.max(1, Math.round(mainOf({ ...versionOf(G.save, id), t: n }).atk)) + (n > 0 ? n : 0) : 0;
// what the gift does after the third step. A weapon without a gift gets a small one then
export const STRONG = {
  daze: 'Every sixth blow dazes the foe, and for longer.', ring: 'A finishing blow rings out further and dazes whoever hears it.', burn: 'Blows set the foe on fire, and the last blow throws the fire to the next.', dark: 'The darker it is, the harder it strikes: up to nine tenths more.', bleed: 'Three quick blows on one foe open a deeper wound.', step: 'A blow after a roll lands three times.', frost: 'Every third blow on a foe freezes it.', back: 'Nearly twice as hard from behind.',
  push: 'Blows throw foes much further, and whoever they hit is dazed.', twin: 'Every third arrow is three arrows.', pierce: 'Goes through everything in its way.', mirror: 'A blow caught at the last moment goes back three times as hard.', pull: 'The last blow pulls foes in from further away and dazes them.', quake: 'The last blow runs along the ground in three lines.', mist: 'Leaves green mist that slows and burns foes.', burst: 'A foe that falls bursts wide and burns the others.', none: 'The last blow gives back a little light.',
};
export const giftOf = (id, n = 0) => { const g = WEAPON[id]?.gift; return n >= STEPS ? STRONG[g || 'none'] : g ? GIFTS[g] : ''; };

// ---------- colours, as one sees them ----------
const BRONZE = [[1, .78, .40], [.34, .19, .08]], TIDE = [[.74, .92, .78], [.16, .32, .28]], NIGHT = [[.36, .38, .72], [.05, .05, .13]], WINE = [[.80, .15, .20], [.20, .03, .07]], DOWN = [[.92, .94, .97], [.34, .37, .46]], SILVER = [[.92, .95, 1], [.22, .25, .38]], MARSH = [.60, .80, .48], IRON = [[.86, .60, .40], [.26, .16, .13]], PANE = [[.66, .94, .80], [.10, .30, .26]], GOLD = [1, .84, .46];
// how dark a place is by itself; in the Nightlands the dark comes and goes on top of that
const GLOOM = { deep: .62, keep: .30, choir: .55, furnace: .34, night: .55, umbrel: .46, palace: .50, well: .62 };
const gone = f => f.dead || f.removed;

export class Gifts {
  constructor(G) {
    this.G = G; this.empty(); const me = this, hit = G.hit;
    // a blow is made ready before it lands: harder in the dark or from behind, further with a push
    G.hit = function (f, k, dir, kb, poise, o = {}) { let q = null; if (!o.worn && !o.free && f && !f.removed) try { q = me.before(f, k, dir, kb, poise); } catch (e) { fault('gift', e); } return q ? hit.call(this, f, q.k, dir, q.kb, q.poise, o) : hit.call(this, f, k, dir, kb, poise, o); };
    this.bows();
  }
  empty() { this.n = 0; this.arrows = 0; this.did = {}; this.gaps = {}; this.wounds = []; this.thrown = []; this.runs = []; this.mists = []; this.tails = []; this.booms = []; this.cuts = new Map(); this.blows = new Map(); this.used = -9; this.mistT = -9; this.dir = { x: 0, y: -1 }; this.rear = null; this.line = null; this.busy = 0; }
  clear() { for (const t of this.tails) t.r.end(); this.empty(); }
  // which gift is at work, and whether the smith has made it strong
  get row() { return this.G.weapon; }
  get id() { const w = this.row; return w ? `${w.kind}_${w.id}` : null; }
  get strong() { return stepOf(this.G, this.id) >= STEPS; }
  get gift() { const w = this.row; return w ? w.gift || (this.strong ? 'none' : null) : null; }
  get gloom() { const G = this.G, z = G.W.zone; return clamp(Math.max(G.dark || 0, GLOOM[z] ?? (z === 'land' && G.save.dusk && G.save.stage < 6 ? .42 : .08))); }
  // ---------- tools ----------
  v(x = 0, y = 0, z = 0) { return this.G.a.pos.clone().set(x, y, z); }
  blow(f, k, dir, kb = 0, poise = .4, o = {}) { if (!f || gone(f)) return; this.G.hit(f, k, dir, kb, poise, { soft: 1, free: 1, worn: 1, crit: -1, ...o }); }
  near(p, R, fn, but) { const G = this.G; for (const f of [...G.foes]) { if (f === but || gone(f) || f.hidden || f.ally) continue; const x = f.a.pos.x - p.x, y = f.a.pos.y - p.y, d = hyp(x, y) - f.a.r; if (d > R || Math.abs(f.a.pos.z - (p.z ?? G.a.pos.z)) > 1.8) continue; fn(f, x, y, Math.max(0, d)); } }
  fling(f, x, y, v) { if (gone(f) || f.D.boss || f.a.hop) return; const l = hyp(x, y) || 1; f.a.kb.set(x / l * v, y / l * v, 0); }
  daze(f, t) { if (gone(f) || f.D.boss) return; f.stun?.(t); this.G.magic?.status(f, 'stunned', t); }
  // one swing sets off its big sign once, however many foes it meets
  once(n) { const G = this.G, a = G.a.act, d = this.did[n]; if (d && d.a === a && G.time - d.t < .7 && G.time >= d.t) return false; this.did[n] = { a, t: G.time }; return true; }
  gap(n, t) { const k = this.gaps, T = this.G.time; if (T - (k[n] ?? -9) < t && T >= (k[n] ?? -9)) return false; k[n] = T; return true; }
  isLast(o) { return !!o.last || this.G.arm === 'staff' && this.G.a.act?.name === 'slam'; }
  snd(n, v = 1, or) { const S = this.G.snd; return S.play(n, v) || or && S.play(or, v); }
  // a place on the weapon as it is drawn: 0 at the grip, 1 at the tip
  point(k, S = 'R') {
    const G = this.G, a = G.a, A = G.arms; if (A?.point) return A.point(k, S) || null; if (G.arm === 'staff' || !A?.shaft || !A.at || G.film) return a.shown('wp', this.v(0, 0, .06 + .80 * k));
    if (G.arm === 'bow') return A.bowAt ? A.at(A.bowAt(this.v(0, 0, (k - .5) * .9))) : null; const p = this.v(), z = this.v(); A.shaft(S, p, z); return A.at(p.addScaledVector(z, .52 * k), this.v());
  }
  // ---------- before a blow lands ----------
  before(f, k, dir, kb = 0, poise = 0) {
    const g = this.gift; if (!g) return null; const S = this.strong, l = hyp(dir.x, dir.y) || 1; this.dir = { x: dir.x / l, y: dir.y / l }; this.rear = null;
    if (g === 'dark') return { k: k * (1 + (S ? .9 : .6) * this.gloom), kb, poise };
    if (g === 'back' && (Math.sin(f.a.yaw) * dir.x - Math.cos(f.a.yaw) * dir.y) / l > .42) { this.rear = f; return { k: k * (S ? 1.9 : 1.5), kb, poise }; }
    if (g === 'push') return { k, kb: Math.max(kb, 2.2) * (S ? 2.3 : 1.8), poise: poise + .3 };
    return null;
  }
  // ---------- a blow has landed ----------
  hit(f, dmg, crit, o = {}) { const g = this.gift; if (!g || !(dmg > 0) || o.worn || o.free) return; this['on_' + g]?.(f, f.center(), dmg / this.G.atk, this.isLast(o), this.strong); }
  // every eighth blow: a dull bell inside the skull, two flat rings stand round the head
  on_daze(f, c, k, last, S) {
    const N = S ? 6 : 8; if (++this.n < N) return; this.n = 0; const G = this.G, X = G.magic, z = c.z + .35; if (f.D.boss) this.blow(f, k * .8, this.dir, 0, 2); else this.daze(f, S ? 2.4 : 1.6);
    for (const [r, t, w] of [[1.5, .34, 0], [1.0, .26, .07]]) X?.later(w, () => X.wave(c.x, c.y, z - .5, { r0: .25, r1: r, h: .26, t, kind: 'light', c: BRONZE[0], c2: BRONZE[1], quiet: 1 })); G.fx.one(c.x, c.y, z, { shape: STAR, c: GOLD, s: 1.15, s1: .2, life: .14 }); G.fx.burst({ x: c.x, y: c.y, z }, 8, { shape: STAR, c: GOLD, v: 3, up: 2, g: 5, s: .10, life: .5 }); this.snd('bell_low', .7, 'clank'); G.stop = Math.max(G.stop, .05);
  }
  // a finishing blow: sound one can see, three thin walls that run outward, one after the other
  on_ring(f, c, k, last, S) {
    if (!last || !this.once('ring')) return; const G = this.G, X = G.magic, R = S ? 4.8 : 3.4, p = f.a.pos.clone();
    for (let i = 0; i < 3; i++) X?.later(i * .085, () => X.wave(p.x, p.y, p.z, { r0: .5, r1: R - i * .55, h: .62 - i * .14, t: .55, kind: 'light', c: TIDE[0], c2: TIDE[1], quiet: 1 })); X?.mark('ripple', p.x, p.y, R * .8, { t: .9, c: TIDE[0], a: .7 }); X?.wind(p.x, p.y, R, .9, .5); X?.light(p.x, p.y, p.z + 1, 6, [.60, .95, .78], .9, .5); X?.warp(p.x, p.y, p.z + .8, 2.4, .5, .3); this.snd(G.arm === 'shield' ? 'choirbell' : 'bell_mid', .8, 'ring');
    this.near(p, R, (q, x, y, d) => G.after(.05 + d / R * .22, () => { if (gone(q)) return; this.blow(q, .28 * k, { x, y }, 0, 1); this.fling(q, x || this.dir.x, y || this.dir.y, 8.5 - d); if (S) this.daze(q, .8); }), f); this.fling(f, this.dir.x, this.dir.y, 8);
  }
  // fire: a tongue goes up where the metal touched
  on_burn(f, c, k, last, S) {
    const G = this.G, X = G.magic; if (gone(f)) return; const was = !!f.burn; f.burn = { t: S ? 3.6 : 2.2, n: f.burn?.n ?? .5 }; if (!was) { X?.play('flame', c.x, c.y - .15, f.a.pos.z + .2, { s: .62, t: .5 }); G.fx.burst(c, 9, { shape: EMBER, c: [1, .56, .20], v: 3, up: 2.6, g: 4, s: .08, life: .6, dir: Math.atan2(this.dir.y, this.dir.x), spread: 1.8 }); this.snd('fire', .35); }
    if (!S || !last || !this.once('burn')) return; const L = []; this.near(f.a.pos, 3, q => { if (!q.burn && L.length < 4) L.push(q); }, f); if (!L.length) return; X?.swarm(L.length * 2, { from: [c.x, c.y, c.z], to: i => { const q = L[i >> 1]; return q && !q.removed ? q.center().toArray() : [c.x, c.y, c.z]; }, t: .32, spread: .8, kind: 'spark', c: [1, .55, .18] }); G.after(.32, () => { for (const q of L) if (!gone(q)) { q.burn = { t: 2.2, n: .3 }; X?.play('flame', q.a.pos.x, q.a.pos.y - .1, q.a.pos.z + .1, { s: .6, t: .5 }); } }); this.snd('flare', .5);
  }
  // the dark: a black star that opens for a moment, with small lights falling out of it
  on_dark(f, c) {
    const G = this.G, X = G.magic, d = this.gloom; if (d < .2 || !this.gap('dark', .09)) return; X?.play('darkburst', c.x, c.y - .1, c.z, { s: .55 + .75 * d, t: .34, c: NIGHT[0], c2: NIGHT[1] });
    for (let i = 0; i < 3 + 5 * d; i++) { const q = rr(0, TAU); G.fx.one(c.x + Math.cos(q) * .2, c.y, c.z + Math.sin(q) * .2, { shape: STAR, c: [.90, .92, 1], s: rr(.09, .17), s1: 0, life: rr(.4, .8), vx: Math.cos(q) * rr(1, 2.6), vz: Math.sin(q) * 2 + 1, vy: rr(-.6, .6), g: 4 }); } this.snd('dark', .3 + .3 * d);
  }
  // quick blows in one place: the cut opens
  on_bleed(f, c, k, last, S) {
    const G = this.G, X = G.magic, q = this.cuts.get(f) || { n: 0, t: -9, r: 0 }; q.n = G.time - q.t < 1.3 && G.time >= q.t ? q.n + 1 : 1; q.t = G.time; q.r = Math.atan2(this.dir.y * .81, this.dir.x); this.cuts.set(f, q); const N = S ? 3 : 4;
    if (q.n < N) { if (q.n > 1) G.fx.one(c.x, c.y - .2, c.z, { shape: STREAK, c: WINE[0], s: .05 + .02 * q.n, w: 9, s1: .02, life: .16, rot: q.r + (q.n % 2 ? .7 : -.7), a: .9 }); return; }
    q.n = 0; const old = this.wounds.find(w => w.f === f); if (old) { old.n = 6; old.k = S ? .26 : .17; } else this.wounds.push({ f, n: 6, t: .5, k: S ? .26 : .17 }); X?.status(f, 'bleeding', 3.1); for (const r of [.55, -.55]) X?.play('slash', c.x, c.y - .25, c.z, { s: .95, t: .30, rot: q.r + r, c: WINE[0], c2: WINE[1], add: .1 }); G.fx.burst(c, 9, { shape: PETAL, c: [.50, .08, .12], v: 3, up: 2, g: 8, s: .06, life: .7, add: 0, floor: f.a.pos.z + .03, dir: Math.atan2(this.dir.y, this.dir.x), spread: 1.6 }); this.snd('bladehit', .8, 'hit');
  }
  // the blow after a roll comes again, like the second beat of a wing
  on_step(f, c, k, last, S) {
    const G = this.G, a = G.a, X = G.magic, at = a.rollAt ?? -9, m = a.act; if (this.used !== at) { if (G.time - at > 1.25) return; this.used = at; this.beat = m; this.beatT = G.time; G.save.lt = Math.min(G.maxLt, G.save.lt + 3); this.snd('gust', .5, 'swing'); } else if (this.beat !== m || G.time - this.beatT > .4) return;
    const d = { ...this.dir }, r = Math.atan2(d.y * .81, d.x); for (let i = 0; i < (S ? 2 : 1); i++) G.after(.11 + .10 * i, () => { if (gone(f)) return; const p = f.center(); X?.play('slash', p.x, p.y - .2, p.z, { s: 1.05, t: .26, rot: r + (i ? .5 : -.65), c: DOWN[0], c2: DOWN[1], add: .25 }); for (let j = 0; j < 4; j++) G.fx.one(p.x + rr(-.3, .3), p.y - .2, p.z + rr(-.1, .5), { shape: PETAL, c: j % 2 ? [.80, .83, .88] : [.40, .43, .52], s: rr(.07, .12), life: rr(.8, 1.4), vx: rr(-1.2, 1.2), vy: rr(-.6, .4), vz: rr(.4, 1.4), g: 1.6, sway: .8, spin: rr(-3, 3), add: 0, floor: f.a.pos.z + .04 }); this.snd('bladeswing', .5); this.blow(f, k * .9, d, 1, .5); });
  }
  // every fourth blow on the same foe: the cold closes over it
  on_frost(f, c, k, last, S) {
    const G = this.G, X = G.magic; if (f.ice > 0 || gone(f)) { this.blows.delete(f); return; } const n = (this.blows.get(f) || 0) + 1, N = S ? 3 : 4; this.blows.set(f, n); if (n < N) { for (let i = 0; i < n; i++) G.fx.one(c.x + rr(-.25, .25), c.y - .2, c.z + rr(-.2, .3), { shape: STAR, c: [.74, .92, 1], s: .12 + .03 * n, s1: .02, life: .3, vz: .4 }); return; }
    this.blows.set(f, 0); X?.play('frostburst', c.x, c.y - .1, c.z, { s: .9, t: .4 }); this.snd('frost', .7); if (f.D.boss) { nip(G, f, S ? 3.4 : 2.4); this.blow(f, k * .7, this.dir, 0, 1); X?.shards(f.a.pos.x, f.a.pos.y, f.a.pos.z, { n: 7, r: f.a.r + .3, h: .9, t: .7, out: .6 }); return; }
    const d = { ...this.dir }; G.after(.02, () => { if (gone(f)) return; nip(G, f, 1.5); this.blow(f, .12, d, 0, .3); if (f.ice > 0) f.ice = S ? 1.7 : 1.15; });
  }
  // from behind: one thin line of silver that crosses the blow, and white splinters like those of a mask
  on_back(f, c) {
    if (this.rear !== f) return; const G = this.G, X = G.magic, r = Math.atan2(this.dir.y * .81, this.dir.x); X?.play('slash', c.x, c.y - .2, c.z, { s: 1.15, t: .24, rot: r + .9, c: SILVER[0], c2: SILVER[1], add: .3 }); G.fx.one(c.x, c.y - .3, c.z, { shape: STREAK, c: [.95, .97, 1], s: .10, w: 14, s1: .02, life: .20, rot: r - .7 }); G.fx.burst(c, 6, { shape: PETAL, c: [.93, .92, .90], v: 2.2, up: 1.6, g: 5, s: .07, life: .6, add: 0 }); this.snd('rapier', .7, 'crit'); G.stop = Math.max(G.stop, .035);
  }
  // thrown foes fly on and take others with them
  on_push(f, c, k, last, S) {
    const G = this.G; G.fx.burst(c, 6, { shape: STREAK, c: [.92, .88, .80], v: 9, up: .5, g: 1, dir: Math.atan2(this.dir.y, this.dir.x), spread: .7, s: .07, life: .28, drag: 2 }); { const X = G.magic, p = f.a.pos, d = this.dir; if ((last || S) && this.gap('gust', .2)) { X?.wave(p.x - d.x * .5, p.y - d.y * .5, p.z, { r0: .5, r1: S ? 4.2 : 3.2, h: 1.1, t: .46, kind: 'wind', arc: .62, yaw: Math.atan2(d.x, -d.y), a: .85 }); X?.play('dustring', p.x, p.y, p.z, { s: 1.1, t: .4, ...X.dusty?.(p.x, p.y, p.z) }); X?.wind(p.x + d.x * 1.5, p.y + d.y * 1.5, 2.4, .8, .4); } } if (f.D.boss || gone(f)) return; const old = this.thrown.find(q => q.f === f); if (old) { old.t = .55; old.k = k; } else this.thrown.push({ f, t: .55, k, S, seen: new Set([f]) });
  }
  // pierce with a pole: the blade of light goes on behind the first foe
  on_pierce(f, c, k, last, S) {
    const G = this.G, X = G.magic; if (G.arm === 'bow') return; const d = this.dir, L = S ? 4.4 : 3; let q = this.line; if (!q || q.a !== G.a.act || G.time - q.t > .5 || G.time < q.t) q = this.line = { a: G.a.act, t: G.time, set: new Set() }; if (q.set.has(f)) return; q.set.add(f); let any = 0;
    this.near(f.a.pos, L + 1, (g, x, y) => { const s = x * d.x + y * d.y, w = Math.abs(x * d.y - y * d.x); if (s < .2 || s > L + g.a.r || w > .55 + g.a.r || q.set.has(g)) return; q.set.add(g); any++; G.after(.05 + s * .02, () => { if (gone(g)) return; const e = g.center(); G.fx.one(e.x, e.y - .2, e.z, { shape: STAR, c: [.80, 1, .88], s: .8, s1: .1, life: .15 }); this.blow(g, k * .75, d, 1.6, .6); }); }, f);
    if (!any && !this.gap('pane', .28)) return; const e = { x: c.x + d.x * L, y: c.y + d.y * L, z: c.z }; X?.beam(c.x, c.y, c.z, e.x, e.y, e.z, { w: .20, t: .26, kind: 'glass', c: PANE[0], c2: PANE[1], reach: .05 }); for (let i = 0; i < 4; i++) X?.chip(e.x, e.y, e.z, { s: .09, v: 2.6, up: 1.4, dir: Math.atan2(d.y, d.x) + rr(-.8, .8), t: .7, k: 1, c: PANE[0], floor: f.a.pos.z }); this.snd('glasstap', .5);
  }
  // the last blow: lines of iron light take hold and draw everything in
  on_pull(f, c, k, last, S) {
    if (!last || !this.once('pull')) return; const G = this.G, a = G.a, X = G.magic, R = S ? 5.8 : 4.4, x0 = a.pos.x + Math.sin(a.yaw) * 1.7, y0 = a.pos.y - Math.cos(a.yaw) * 1.7, z0 = a.pos.z; X?.wind(x0, y0, R, -1, .5); G.fx.decal('wave', x0, y0, 1, { life: .38, grow: [R * .8, .5], c: [...IRON[0], .8], fade: .01 }); X?.mark('crack', x0, y0, 1, { t: 1.4, hot: .25 }); this.snd('sp_chain', .8, 'hook');
    this.near({ x: x0, y: y0, z: z0 }, R, (q, x, y) => { const e = q.center(); X?.beam(e.x, e.y, e.z, x0, y0, z0 + .5, { w: .16, t: .30, kind: 'light', c: IRON[0], c2: IRON[1], reach: .10 }); for (let i = 0; i < 3; i++) G.fx.one(e.x + Math.cos(i * 2.1) * .3, e.y - .2, e.z + Math.sin(i * 2.1) * .3, { shape: STREAK, c: [1, .74, .46], s: .06, w: 6, s1: .02, life: .22, rot: i * 2.1 + .9, vx: -Math.cos(i * 2.1) * 1.2, vz: -Math.sin(i * 2.1) * 1.2 }); G.after(.07, () => { if (gone(q)) return; if (q !== f) this.blow(q, k * .18, { x: -x, y: -y }, 0, .8); this.fling(q, -x, -y, 7.4 * Math.max(0, hyp(x, y) - .9 - q.a.r * .5)); if (S) this.daze(q, .9); }); });
  }
  // the last blow goes on along the ground
  on_quake(f, c, k, last, S) {
    if (!last || !this.once('quake')) return; const G = this.G, a = G.a, w = a.yawT ?? a.yaw, y0 = Math.abs(wrap(w - a.yaw)) < 1.2 ? w : a.yaw, x = a.pos.x + Math.sin(y0) * 1.4, y = a.pos.y - Math.cos(y0) * 1.4; this.snd('toll', .55, 'boom'); G.magic?.punch(.2, .3); for (const b of S ? [0, .46, -.46] : [0]) this.runs.push({ x, y, z: a.pos.z, dx: Math.sin(y0 + b), dy: -Math.cos(y0 + b), s: 0, next: .3, n: 0, L: b ? 6 : S ? 9 : 7, w: b ? -.10 : 0, k: k * (b ? .5 : .75), seen: new Set([f]) });
  }
  on_mist(f, c, k, last, S) { const G = this.G, p = f.a.pos; if (G.time - this.mistT < 1 && G.time >= this.mistT) return; const old = this.mists.find(m => hyp(m.x - p.x, m.y - p.y) < 1.3); if (old) { old.T = Math.max(old.T, old.t + 2.4); return; } this.mistT = G.time; if (this.mists.length > 2) this.mists[0].T = Math.min(this.mists[0].T, this.mists[0].t + .4); this.mists.push({ x: p.x, y: p.y, z: p.z, r: S ? 2.3 : 1.8, t: 0, T: S ? 4.6 : 3.6, S, n: .5 }); this.snd('melt', .5, 'frost'); }
  // a plain weapon after the third step
  on_none(f, c, k, last) { const G = this.G, a = G.a, g = Math.min(4, G.maxLt - G.save.lt); if (!last || g < .5 || !this.once('none')) return; G.save.lt += g; G.magic?.swarm(3, { from: [c.x, c.y, c.z], to: () => [a.pos.x, a.pos.y, a.pos.z + 1.3], t: .5, spread: .8, kind: 'spark', c: GOLD }); }
  // a foe has fallen: it goes up like a coal in water, and whoever stands near burns
  slain(f) {
    if (this.gift !== 'burst' || !f || f.D.boss) return; const G = this.G, S = this.strong, p = { x: f.a.pos.x, y: f.a.pos.y, z: f.a.pos.z }, v = G.visit; this.booms = this.booms.filter(t => G.time - t < 1 && t <= G.time); if (this.booms.length > 4) return; this.booms.push(G.time); const dir = { ...this.dir };
    G.fx.one(p.x, p.y, p.z + .8, { shape: SOFT, c: [1, .92, .70], s: .3, s1: 1, life: .16 }); G.after(.16, () => { if (G.visit !== v || G.film) return; const X = G.magic, R = S ? 3.6 : 2.6; X?.play('blossom', p.x, p.y, p.z + .8, { s: S ? 1.8 : 1.35, t: .5 }); X?.wave(p.x, p.y, p.z, { r0: .4, r1: R, h: .7, t: .5, kind: 'fire' }); X?.mark('scorch', p.x, p.y, S ? 1.7 : 1.3, { t: 3 }); X?.light(p.x, p.y, p.z + 1, 8, [1, .66, .30], 1.5, .5); X?.wind(p.x, p.y, R, 1, .5); G.shake(.22); this.snd('blast', .7, 'boom'); this.near(p, R, (q, x, y, d) => { this.blow(q, S ? 1.3 : .9, { x: x || dir.x, y: y || dir.y }, 4.5 - d, 1.4, { fire: 1 }); if (!gone(q)) q.burn = { t: 2.2, n: .4 }; }, f); });
  }
  rolled() { if (this.gift !== 'step') return; const G = this.G, p = this.point(.6); if (p) for (let i = 0; i < 3; i++) G.fx.one(p.x, p.y, p.z, { shape: PETAL, c: [.86, .88, .93], s: .09, life: rr(.7, 1.1), vx: rr(-.8, .8), vz: rr(.2, .9), g: 1.2, sway: .7, spin: rr(-3, 3), add: 0 }); }
  // a blow caught on the shield at the last moment (arms_shield.js calls this). from: the one who struck, or its shot, or nothing
  caught(from, d = 0) {
    if (this.gift !== 'mirror') return; const G = this.G, X = G.magic, a = G.a, S = this.strong; let f = from?.D && from.a ? from : from?.by?.D ? from.by : null; if (!f || gone(f)) { f = null; let m = 11; this.near(a.pos, 11, (q, x, y, r) => { if (r < m) { m = r; f = q; } }); } const p = this.point(.4, 'L') || this.v(a.pos.x, a.pos.y, a.pos.z + 1.1);
    // the face of the shield becomes a small white moon for a moment
    G.fx.one(p.x, p.y - .1, p.z, { shape: SOFT, c: [.86, .92, 1], s: .9, s1: 1.2, life: .22 }); G.fx.one(p.x, p.y - .12, p.z, { shape: RING, c: [.80, .87, 1], a: .7, s: .40, s1: 1.0, ease: 1, life: .22 }); G.fx.one(p.x, p.y - .12, p.z, { shape: STAR, c: [1, 1, 1], s: 1.3, s1: .1, life: .16 }); X?.light(p.x, p.y, p.z, 6, [.80, .88, 1], 1.4, .4); this.snd('mirrorturn', .8, 'mirror'); if (!f) return;
    G.after(.09, () => { if (gone(f)) return; const e = f.center(), q = this.point(.4, 'L') || p, x = f.a.pos.x - a.pos.x, y = f.a.pos.y - a.pos.y; X?.beam(q.x, q.y, q.z, e.x, e.y, e.z, { w: .34, t: .32, kind: 'light', c: SILVER[0], c2: SILVER[1], reach: .05 }); X?.play('sparkburst', e.x, e.y - .1, e.z, { s: .8, t: .25, c: SILVER[0], c2: SILVER[1] }); this.snd('moonbeam', .6, 'zip'); this.blow(f, clamp(d * (S ? 3 : 2) / G.atk, 1.2, S ? 9 : 6), { x, y }, 7, 3); if (!gone(f) && !f.D.boss) f.stun?.(.9); });
  }
  // ---------- arrows ----------
  bows() {
    const G = this.G, A = G.arms, me = this; if (!A?.shot || A.shot.gift) return; const shot = A.shot; A.shot = function (dir, o = {}) { if (o.free || o.worn || o.own || me.busy || G.arm !== 'bow') return shot.call(this, dir, o); let q = o; try { q = me.loose(o); } catch (e) { fault('gift', e); } const s = shot.call(this, dir, q); try { me.after(this, shot, dir, q, s); } catch (e) { fault('gift', e); } me.busy = 0; return s; }; A.shot.gift = 1;
  }
  loose(o) {
    if (this.gift !== 'pierce') return o; const G = this.G, each = o.each; return { ...o, pierce: (o.pierce || 0) + (this.strong ? 9 : 1), even: 1, each(f, s) { each?.(f, s); const c = f.center(), X = G.magic, l = hyp(s.dx, s.dy) || 1, x = s.dx / l, y = s.dy / l; X?.beam(c.x - x * .3, c.y - y * .3, c.z, c.x + x * 2.4, c.y + y * 2.4, c.z, { w: .16, t: .26, kind: 'light', c: SILVER[0], c2: SILVER[1], reach: .05 }); G.fx.one(c.x + x * f.a.r, c.y + y * f.a.r - .1, c.z, { shape: STAR, c: [.92, .96, 1], s: .75, s1: .08, life: .13 }); G.fx.burst({ x: c.x + x * f.a.r, y: c.y + y * f.a.r, z: c.z }, 7, { shape: STREAK, c: [.86, .92, 1], v: 6.5, up: .6, g: 3, dir: Math.atan2(y, x), spread: .8, s: .045, life: .28, drag: 2 }); } };
  }
  after(A, shot, dir, o, s) {
    const G = this.G, X = G.magic; if (this.gift !== 'twin' || ++this.arrows < 3) return; this.arrows = 0; this.busy = 1; const L = [s]; for (const b of this.strong ? [.085, -.085] : [.075]) L.push(shot.call(A, dir + b, { ...o, f: null, dmg: (o.dmg ?? 1) * .85, t: -.05, seen: new Set() }));
    for (const q of L) if (q && X) this.tails.push({ s: q, t: 0, r: X.ribbon({ kind: 'silk', w: .10, t: .26, c: [.80, .96, .74], c2: [.22, .38, .24] }) }); this.snd('zip', .5); const p = this.point(.5); if (p) G.fx.one(p.x, p.y - .1, p.z, { shape: STAR, c: [.82, 1, .72], s: .6, s1: .05, life: .16 });
  }
  // ---------- each step ----------
  // a sign on the weapon while the next blow is a special one, so that a player can use it on purpose
  sign(dt) {
    const G = this.G, g = this.gift, a = G.a; if (!g || a.dead || !(G.fightT > 0)) return; const S = this.strong; let c = null, k = .82, s = .16;
    if (g === 'daze' && this.n === (S ? 5 : 7)) c = GOLD; else if (g === 'twin' && this.arrows === 2) { c = [.80, 1, .70]; k = .5; } else if (g === 'step' && a.rollAt !== undefined && a.rollAt !== this.used && G.time - a.rollAt < 1.25) c = [.95, .97, 1]; else if (g === 'dark' && this.gloom > .3) { c = [.78, .80, 1]; s = .08 + .10 * this.gloom; } if (!c) return;
    const p = this.point(k); if (!p) return; const b = .75 + .25 * Math.sin(G.time * 11); G.fx.one(p.x, p.y - .06, p.z, { shape: STAR, c, s: s * b * 1.5, s1: s * b * 1.5, life: .02, rot: G.time * .8 }); G.fx.one(p.x, p.y - .05, p.z, { shape: SOFT, c, s: s * 1.6, s1: s * 1.6, a: .45, life: .02 }); if (Math.random() < dt * 7) G.fx.one(p.x + rr(-.06, .06), p.y, p.z, { shape: g === 'dark' ? STAR : EMBER, c, s: .05, s1: 0, life: .7, vz: rr(.2, .7), vx: rr(-.3, .3) });
  }
  tick(dt) {
    const G = this.G; if (this.visit !== G.visit) { this.clear(); this.visit = G.visit; } if (!G.arms?.shot?.gift) this.bows(); if (G.film) { if (this.mists.length || this.runs.length || this.tails.length) this.clear(); return; } const id = this.id; if (this.held !== id) { this.held = id; this.n = 0; this.arrows = 0; } this.sign(dt);
    if ((this.tidy = (this.tidy || 0) - dt) < 0) { this.tidy = 3; for (const M of [this.cuts, this.blows]) for (const f of [...M.keys()]) if (gone(f)) M.delete(f); }
    for (const w of [...this.wounds]) { if (gone(w.f) || w.n < 1) { this.wounds.splice(this.wounds.indexOf(w), 1); continue; } if ((w.t -= dt) > 0) continue; w.t = .5; w.n--; this.blow(w.f, w.k, { x: 0, y: 0 }, 0, .1); }
    for (const q of [...this.thrown]) this.fly(q, dt); for (const r of [...this.runs]) this.run(r, dt); for (const m of [...this.mists]) this.fog(m, dt);
    for (const q of [...this.tails]) { const s = q.s, F = G.arms?.fly; q.t += dt; if (s.p && !s.stuck && q.t < 2 && (!F || F.includes(s))) { if (s.t >= 0) q.r.add(s.p.x, s.p.y, s.p.z, 1); } else { q.r.end(); this.tails.splice(this.tails.indexOf(q), 1); } }
  }
  // a foe on its way through the air, and those it runs into
  fly(q, dt) {
    const G = this.G, X = G.magic, f = q.f, v = gone(f) ? 0 : hyp(f.a.kb.x, f.a.kb.y); if ((q.t -= dt) < 0 || v < 1.6) { this.thrown.splice(this.thrown.indexOf(q), 1); return; } const p = f.a.pos; if (Math.random() < dt * 30) G.fx.one(p.x + rr(-.2, .2), p.y, p.z + .1, { shape: PUFF, c: [.86, .80, .70], a: .55, add: 0, s: .12, s1: .3, life: .4, vz: .5 });
    for (const g of [...G.foes]) { if (q.seen.has(g) || gone(g) || g.hidden || g.ally || Math.abs(g.a.pos.z - p.z) > 1.4) continue; const x = g.a.pos.x - p.x, y = g.a.pos.y - p.y; if (hyp(x, y) > f.a.r + g.a.r + .22) continue; q.seen.add(g); const d = { x: f.a.kb.x, y: f.a.kb.y }, mx = p.x + x * .5, my = p.y + y * .5; X?.play('dustring', mx, my, p.z, { s: 1.3, t: .4, ...X.dusty?.(mx, my, p.z) }); G.fx.one(mx, my - .2, p.z + .9, { shape: STAR, c: [1, .92, .74], s: 1.05, s1: .1, life: .15 }); X?.kick(d.x / v, d.y / v, .25); this.snd('block', .7, 'land'); f.a.kb.multiplyScalar(.25); this.blow(g, q.k * (q.S ? .9 : .6), d, 0, 1.4); this.fling(g, d.x, d.y, Math.min(9, v * .9)); this.daze(g, q.S ? 1.3 : .6); this.blow(f, q.k * .35, d, 0, .5); }
  }
  // the crack that runs on, with stones that jump out of it
  run(r, dt) {
    const G = this.G, X = G.magic; if (r.w < 0) { r.w += dt; return; } if (!r.s && X?.stone) { let L = 0; while (L < r.L) { const x = r.x + r.dx * (L + .5), y = r.y + r.dy * (L + .5); if (!G.W.free(x, y, .15) || Math.abs(G.W.z(x, y, G.W.place ? r.z + .5 : undefined) - r.z) > .8) break; L += .5; } r.L = L; if (L > 1.5) X.seam(r.x, r.y, r.z, Math.atan2(r.dx, -r.dy), { len: L, v: 15, t: 1.1, hot: .45, lift: .8 }); } r.s += 15 * dt; const x = r.x + r.dx * r.s, y = r.y + r.dy * r.s;
    if (r.s >= r.next && r.s < r.L) { r.next += .85; r.n++; const z = G.W.z(x, y, G.W.place ? r.z + .5 : undefined); if (!(Math.abs(z - r.z) < .8) || !G.W.free(x, y, .15)) r.s = r.L; else { r.z = z; const u = 1 - r.s / r.L; if (!X?.stone) X?.mark('crack', x + rr(-.1, .1), y + rr(-.1, .1), .75 + .45 * u, { t: 2.2, hot: .7, rot: rr(0, 6) }); else { const e = r.n % 2 ? 1 : -1, tx = x - r.dy * .30 * e, ty = y + r.dx * .30 * e; X.tooth(tx, ty, z, { h: .62 + .70 * u, w: .62 + .40 * u, yaw: Math.atan2(r.dx, -r.dy), lean: .34, t: .52, fall: 'sink', quiet: 1 }); X.rubble(x, y, z, { n: 3, s: .10, v: 2.2, up: 3, dir: Math.atan2(r.dy, r.dx), spread: 1.2 }); if (r.n % 2) X.play('dustring', x, y, z, { s: .95, t: .42, a: .8, ...X.dusty(x, y, z) }); } G.shake(.07); this.snd('hit_stone', .5, 'land'); } }
    if (r.s >= r.L) { this.runs.splice(this.runs.indexOf(r), 1); return; } this.near({ x, y, z: r.z }, .75, q => { if (r.seen.has(q)) return; r.seen.add(q); this.blow(q, r.k, { x: r.dx, y: r.dy }, 2.4, 1.6); if (!gone(q)) q.stun?.(.4); });
  }
  // mist: it lies on the ground, turns slowly, and whoever walks in it walks half as fast
  fog(m, dt) {
    const G = this.G; m.t += dt; if (m.t > m.T) { this.mists.splice(this.mists.indexOf(m), 1); return; } const k = Math.min(1, m.t / .4) * Math.min(1, (m.T - m.t) / .7); let n = dt * 17 * k; while (Math.random() < n) { n--; const q = rr(0, TAU), d = Math.sqrt(Math.random()) * m.r * .85; G.fx.one(m.x + Math.cos(q) * d, m.y + Math.sin(q) * d, m.z + rr(.10, .34), { shape: PUFF, c: Math.random() < .6 ? [.72, .86, .62] : [.52, .70, .48], a: .32 * k, add: 0, s: rr(.40, .62), s1: rr(1.0, 1.5), life: rr(1.0, 1.6), vx: -Math.sin(q) * .5, vy: Math.cos(q) * .5, vz: rr(.05, .22), fadeIn: 3, drag: .5 }); } if (Math.random() < dt * 5 * k) G.fx.one(m.x + rr(-1, 1) * m.r * .7, m.y + rr(-1, 1) * m.r * .7, m.z + .2, { shape: EMBER, c: [.76, 1, .58], s: .06, s1: 0, life: 1.3, vz: rr(.4, .9), sway: .5 }); G.lights.push({ x: m.x, y: m.y, z: m.z + .5, r: 3.4, c: [.50, .85, .42], i: .5 * k });
    m.n -= dt; const bite = m.S && m.n <= 0; if (bite) m.n = .5; const now = new Map(); this.near(m, m.r, f => {
      if (f.D.boss) { if (bite) this.blow(f, .10, { x: 0, y: 0 }, 0, .1); return; } const p = f.a.pos, w = m.in?.get(f); if (w && !f.a.hop && hyp(f.a.kb.x, f.a.kb.y) < 1.5) { const x = p.x - w.x, y = p.y - w.y; if (hyp(x, y) < 1) { p.x -= x * .55; p.y -= y * .55; } if (f.a.act && f.st === 'attack' && f.a.act.t > dt) f.a.act.t -= dt * .3; } now.set(f, { x: p.x, y: p.y });
      if (bite) this.blow(f, .14, { x: 0, y: 0 }, 0, .1); if (Math.random() < dt * 5) G.fx.one(p.x + rr(-.3, .3), p.y - .1, p.z + rr(.1, .7), { shape: PUFF, c: MARSH, a: .5, add: 0, s: .12, s1: .28, life: .5, vz: .3 }); }); m.in = now;
  }
}

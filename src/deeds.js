// What the bonuses and the one-of-a-kind finds do in play. loot.js calls this file at the moments of a fight; the words and numbers stand in loot_table.js and uniques.js.
// Every blow that comes from here is a "worn" one, so it never sets off anything again.
import { UNI } from './uniques.js';
import { shareOf } from './loot_table.js';
import { fault } from './safe.js';
import { SOFT, STREAK, RING, STAR, EMBER, PUFF, PETAL } from './fx.js';
import { nip } from './skills_climb.js';
const TAU = Math.PI * 2, hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), yawTo = (x, y) => Math.atan2(x, -y);
const gone = f => !f || f.dead || f.removed || f.hidden, small = f => !f.D.boss && f.a.r < .9;
const MANY = 26; // things in the air at once

export class Deeds {
  constructor(F) { this.F = F; this.G = F.G; this.clear(); }
  clear() { for (const q of this.air || []) q.r?.end?.(); this.beam?.stop?.(); this.dome?.stop?.(); Object.assign(this, { air: [], fires: [], n: {}, t: {}, beam: null, dome: null, candles: 0, orr: 0, mad: 0, rage: 0, rush: 0, echo: 0, ran: 0, walked: 0, still: 0, veil: 0, seen: null, tied: null, bees: null, flag: null, castK: 1, armed: 0, half: 0, haste: 0, hurtT: -99, foe: null, dodged: 0, turn: 0, a1: 0 }); }
  has(id) { return this.F.T.u[id] || null; }
  every(id, n) { const c = (this.n[id] || 0) + 1; this.n[id] = c >= n ? 0 : c; return c >= n; }
  ready(id, sec) { const t = this.G.time; if ((this.t[id] ?? -99) > t && this.t[id] - t <= sec) return false; this.t[id] = t + sec; return true; }
  near(R, fn, p) { this.F.near(R, fn, p); }
  strike(f, k, kb = 1) { if (!gone(f)) this.F.strike(f, k, kb); }
  closest(R, p = this.G.a.pos, not) { let b = null, m = R; for (const f of this.G.foes) { if (gone(f) || f.ally || f.st === 'sleep' || not?.has?.(f) || f === not) continue; const d = hyp(f.a.pos.x - p.x, f.a.pos.y - p.y) - f.a.r; if (d < m && Math.abs(f.a.pos.z - p.z) < 2) { m = d; b = f; } } return b; }
  heal(h) { const G = this.G, s = G.save, n = Math.min(h, G.maxHp - s.hp); if (n > 0 && !G.a.dead) s.hp += n; return n; }
  told(h) { if (h >= 1) this.G.ui.number(this.G.a.shown('head', this.G.a.pos.clone().set(0, 0, .2)), `+${Math.round(h)}`, 'heal'); }
  ring(p, R, c, t = .45) { this.G.fx.decal('wave', p.x, p.y, 1, { z: (p.z || 0) + .1, life: t, grow: [.4, R], c: [...c, .9], fade: .01 }); }
  // a foe that hardly moves for a while: k is its speed
  hold(f, k, t) { if (gone(f)) return; const G = this.G; if (f.D.boss) k = .5 + k * .5; f.heldT = G.time + t; f.heldK = k; if (f.update.held) return; const up = f.update; f.update = function (dt) { up.call(this, G.time < this.heldT && !this.dead ? dt * this.heldK : dt); }; f.update.held = 1; }
  burn(f, t = 2.1, n = .4) { if (!gone(f) && !(f.ice > 0)) f.burn = { t, n: f.burn ? f.burn.n : n }; }

  // ---------- a blow is on its way: how much harder it strikes. skill: it comes from a skill ----------
  weigh(f, skill, o) {
    const G = this.G, T = this.F.T, u = T.u, s = G.save, a = G.a; let k = 1, near = -1; const crowd = () => { if (near < 0) { near = 0; this.near(4.4, () => near++); } return near; };
    if (T.hard && (f.D.boss || f.D.hard)) k += T.hard; if (!skill && T.armp) k += T.armp; if (T.kin && !skill) k += T.kin; if (T.first && f.hp >= f.max) k += T.first; if (T.last && f.hp < f.max * .33) k += T.last; if (T.crowd && crowd() >= 3) k += T.crowd; if (T.alone && crowd() < 2) k += T.alone; if (T.full && s.hp >= G.maxHp * .97) k += T.full; if (T.dash && this.F.fast > G.time) { k += T.dash; this.F.fast = 0; }
    let q; if ((q = u.blades_quarrel) && !skill && this.foe === f) k += u.blades_quarrel.v * Math.min(8, this.mad); if ((q = u.uthorn) && this.rage) k += u.uthorn.v * this.rage; if (q = u.upanes) k += u.upanes.v; if (q = u.unlitcloak) k += u.unlitcloak.v * (1 - clamp(s.lt / G.maxLt)); if (q = u.manykitchens) k += u.manykitchens.v * Object.keys(T.sets).length; if ((q = u.fathomcoat)) k += u.fathomcoat.v * Math.min(6, crowd()); if ((q = u.otherside) && !this.bright) k += u.otherside.v;
    if ((q = u.uhalves) && !skill && this.armed > 0) k += u.uhalves.v; if ((q = u.glaive_standard) && this.flag && hyp(a.pos.x - this.flag.x, a.pos.y - this.flag.y) < 3) k += u.glaive_standard.v;
    if ((q = u.uodd) && this.ran > 2 && !o.free) { const w = Math.min(1, this.ran / 13); k += u.uodd.v * w; if (w > .5) { this.F.flash(f, [1, .74, .40]); G.shake(.2); } this.ran = 0; }
    if ((q = u.unight) && this.veil > 0) { k += u.unight.v; this.veil = 0; this.F.flash(f, [.62, .68, 1]); G.magic?.play('darkburst', f.a.pos.x, f.a.pos.y - .1, f.center().z, { s: 1.5 }); G.snd.play('sp_vanish', .5); }
    return k;
  }
  // how strong skills are at this moment (game.js multiplies every skill with it)
  get skill() { const T = this.F.T; return this.castK * (1 + T.skillp); }

  // ---------- a blow of hers has landed. dmg: what it took ----------
  landed(f, dmg, crit, skill) {
    const G = this.G, T = this.F.T, u = T.u, a = G.a, s = G.save, p = f.a.pos, c = f.center(), R = Math.random, dx = p.x - a.pos.x, dy = p.y - a.pos.y; let q;
    // bonuses
    if (T.lth) s.lt = Math.min(G.maxLt, s.lt + T.lth); if (crit && T.hpc) this.heal(T.hpc); if (T.burn && R() < T.burn) this.burn(f); if (T.chill && R() < T.chill && !(f.nipT > G.time)) { f.nipT = G.time + 5; nip(G, f, 2.6); } if (T.push && small(f) && f.a.kb) f.a.kb.multiplyScalar(1 + T.push);
    if (T.spark && R() < T.spark && this.ready('spark', .25)) this.bolt(f, .55, 2); if (T.split && R() < T.split) { const g = this.closest(2.6, p, f); if (g) { G.after(.05, () => { if (gone(g)) return; const d = g.center(); G.fx.one((c.x + d.x) / 2, (c.y + d.y) / 2, (c.z + d.z) / 2, { shape: STREAK, c: [1, .90, .66], s: .08, s1: .01, w: 9, life: .14, rot: Math.atan2(d.z - c.z + (d.y - c.y) * .8, d.x - c.x) }); this.strike(g, .5, 1); }); } }
    // finds
    if (u.blades_quarrel && !skill) { if (this.foe === f) this.mad = Math.min(8, this.mad + 1); else { this.foe = f; this.mad = 1; } if (this.mad > 3) G.fx.burst(c, this.mad, { shape: EMBER, c: this.mad % 2 ? [1, .50, .24] : [.50, .74, 1], v: 3.4, up: 2, g: 5, s: .05, life: .4 }); }
    if ((q = u.staff_vane) && crit && this.ready('vane', .5)) this.bolt(f, u.staff_vane.v, 2, .5);
    if ((q = u.blades_thaw) && !skill) { this.turn ^= 1; if (this.turn) this.burn(f); else nip(G, f, 2.4); f.thaw = (f.thaw || 0) | 1 << this.turn; if (f.thaw === 3 && !(f.thawT > G.time)) { f.thaw = 0; f.thawT = G.time + 2.2; G.after(.05, () => { if (f.removed) return; const d = f.center(); G.magic?.play('frostburst', d.x, d.y - .1, d.z, { s: 1.5 }); G.magic?.play('blossom', d.x, d.y - .2, d.z, { s: 1.2, t: .5 }); G.snd.play('icebreak', .7) || G.snd.play('boom', .4); this.strike(f, u.blades_thaw.v, 2); }); } }
    if ((q = u.blades_shears) && !f.dead && f.hp < f.max * u.blades_shears.v * (f.D.hard ? .6 : 1) && this.ready('shears', .12)) { const boss = f.D.boss; G.after(.06, () => { if (gone(f)) return; const d = f.center(); for (const e of [-1, 1]) G.fx.one(d.x, d.y - .1, d.z, { shape: STREAK, c: [.92, .97, 1], s: .13, s1: .01, w: 24, life: .22, rot: e * .55 }); G.snd.play('bladeswing', .9); G.snd.play('crit', .5); this.strike(f, boss ? .6 : f.hp * G.level.foe / G.atk * 1.35 + .2, 1.5); }); }
    if ((q = u.bow_harp) && !skill && this.every('harp', 3)) { G.snd.play('bell_mid', .55) || G.snd.play('ring', .4); let n = 0; this.ring(p, 4.6, [.60, .94, .88], .6); this.near(9, g => { if (n++ > 7) return; G.after(.06 + n * .04, () => { if (gone(g)) return; const d = g.center(); G.magic?.wave(d.x, d.y, g.a.pos.z + .1, { kind: 'wind', r0: .3, r1: 1.4, h: .8, t: .4, c: [.60, .94, .88], c2: [.14, .38, .42] }); G.fx.one(d.x, d.y, d.z, { shape: RING, c: [.66, .96, .90], s: .2, s1: 1.2, ease: 1, life: .3 }); this.strike(g, u.bow_harp.v, .6); }); }, p); }
    if ((q = u.bow_spine) && !skill && this.ready('spine', 1)) { let n = 0; this.near(3.8, g => { if (g === f || n++ > 4) return; const x = p.x - g.a.pos.x, y = p.y - g.a.pos.y, l = hyp(x, y) || 1, d = g.center(); G.magic?.beam(c.x, c.y, c.z, d.x, d.y, d.z, { w: .10, t: .28, kind: 'light', c: [.72, .92, .98], c2: [.20, .44, .54] }); this.strike(g, u.bow_spine.v, 0); if (!gone(g) && small(g)) g.a.kb.set(x / l * (4 + l * 3.4), y / l * (4 + l * 3.4), 0); }, p); if (n) G.snd.play('hookhit', .6); }
    if ((q = u.great_rib) && !skill && this.every('rib', 3)) this.surge(yawTo(dx, dy), 6, u.great_rib.v, 8);
    if ((q = u.great_skyfall) && !skill && this.every('sky', 7)) this.iron(p.x, p.y, p.z, u.great_skyfall.v);
    if ((q = u.chain_jar) && !skill && this.air.filter(x => x.kind === 'moth').length < 6) { const h = G.arms?.point?.(1, 'R') || a.shown('chest'); this.send('moth', h, this.closest(7, p, f) || f, u.chain_jar.v, { v: 5 }); }
    if ((q = u.ushards) && crit && this.ready('shards', .4)) { const h = a.shown('head'); G.snd.play('glassbreak', .5); for (let i = 0; i < 5; i++) { const g = this.pickOf(6.5, i) || f; this.send('glass', { x: h.x, y: h.y + .1, z: h.z + .3 }, g, u.ushards.v, { v: 7, i }); } }
    if ((q = u.ufox) && this.echo > 0) { this.echo--; const y = a.yaw; G.after(.17, () => { G.arms?.ghost?.(.34, [.80, .58, 1], { x: a.pos.x - .7 * Math.cos(y), y: a.pos.y - .7 * Math.sin(y), z: a.pos.z, yaw: y }); if (gone(f)) return; this.F.flash(f, [.82, .60, 1]); this.strike(f, u.ufox.v, 1); G.snd.play('hit', .5); }); }
    if (u.ustove) this.burn(f, 2.6);
    if ((q = u.uhalves) && !skill) { if (this.armed > 0) this.armed--; if (++this.half === 3) { const h = a.shown('chest'); G.fx.one(h.x, h.y, h.z, { shape: RING, c: [.96, .90, .84], s: .9, s1: .2, ease: 1, life: .3 }); G.snd.play('wardshot', .3); } }
    if ((q = u.ustrings)) { if (crit && !this.tied) { const L = [f]; this.near(5.5, g => { if (g !== f && L.length < 3) L.push(g); }, p); if (L.length > 1) { this.tied = { L, t: 6 }; G.snd.play('hookhit', .5); } } else if (this.tied?.L.includes(f) && dmg > 0) for (const g of this.tied.L) if (g !== f && !gone(g)) { const d = g.center(); G.magic?.beam(c.x, c.y, c.z, d.x, d.y, d.z, { w: .05, t: .16, kind: 'light', c: [.80, .92, 1], c2: [.30, .44, .80] }); this.strike(g, dmg / G.atk * u.ustrings.v, .2); } }
    if (u.umagpie && R() < .09 && this.ready('pie', .3)) G.loot('coin', p.x, p.y, 1, p.z);
    if ((q = u.ufist) && !skill && this.every('fist', 4)) { const l = hyp(dx, dy) || 1, x = dx / l, y = dy / l, big = f.D.boss || f.a.r > .9; G.fx.one(c.x, c.y, c.z, { shape: STAR, c: [1, .72, .40], s: 1.2, s1: .2, life: .16 }); G.magic?.punch(.12, .25); G.snd.play('bash', .8) || G.snd.play('big', .7); G.shake(.3); if (!f.dead) { f.a.kb.set(x * (big ? 3 : 19), y * (big ? 3 : 19), 0); f.stun?.(.9); } const seen = new Set([f]); for (const t of [.06, .13, .20, .28]) G.after(t, () => { if (f.removed) return; this.near(.9, g => { if (seen.has(g)) return; seen.add(g); this.strike(g, u.ufist.v, 7); if (!gone(g)) g.stun?.(.8); }, f.a.pos); }); }
    if (u.urime && this.every('rime', 5) && !gone(f)) nip(G, f, 3);
    if ((q = u.rootcrown) && this.every('root', 8)) { G.snd.play('robefall', .8) || G.snd.play('stomp', .5); this.near(2.4, g => { this.strike(g, u.rootcrown.v, 0); this.hold(g, .06, 1.6); this.roots(g, 1.6); }, p); }
    if (u.fathomcoat && small(f) && !f.dead) { const l = hyp(dx, dy) || 1; if (l > 1.5) f.a.kb.set(-dx / l * 6, -dy / l * 6, 0); }
  }

  // ---------- a blow on its way to her: how much of it is left ----------
  hurt(d, by) {
    const G = this.G, T = this.F.T, u = T.u, s = G.save, a = G.a, p = a.pos; let q;
    if (T.dodge && Math.random() < T.dodge) { G.ui.number(a.shown('head', p.clone().set(0, 0, .3)), 'Missed', 'dodge'); a.inv = Math.max(a.inv, .3); const c = a.shown('chest'); G.fx.burst(c, 8, { shape: PUFF, c: [.70, .74, .84], a: .6, add: 0, v: 2, s: .14, s1: .3, life: .4 }); return 0; }
    if ((q = u.udiver) && this.dome) { this.dome.stop?.(); this.dome = null; this.t.dome = G.time + 9; a.inv = Math.max(a.inv, .5); G.snd.play('splash', .9); G.magic?.play('splash', p.x, p.y - .1, p.z, { s: 1.9 }); G.magic?.wave(p.x, p.y, p.z, { kind: 'wind', r0: .8, r1: 3.3, h: 1, t: .5, c: [.60, .90, .94], c2: [.14, .40, .52] }); this.near(3.3, f => this.strike(f, u.udiver.v, 7)); return 0; }
    if (T.low && s.hp < G.maxHp * .5) d *= 1 - T.low; if (u.upanes) d *= 1.25; if (q = u.sparepair) { const n = Math.min(15, s.coins / 100 | 0) * u.sparepair.v, w = this.F.share; d *= (1 - shareOf(T.guard + n, s.lvl)) / (1 - w); }
    if (T.thorn && by?.a && !gone(by)) G.after(.04, () => { if (gone(by)) return; this.F.flash(by, [1, .60, .46]); this.strike(by, T.thorn, .6); });
    if ((q = u.shield_lock) && by?.a && !gone(by) && this.ready('lock', 8)) { this.hold(by, .02, u.shield_lock.v); G.snd.play('lock', .9) || G.snd.play('clank', .7); const h = by.a.pos, r = by.a.r + .2; for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const e = i / 12 * TAU; G.fx.one(h.x + Math.cos(e) * r, h.y + Math.sin(e) * r * .8, h.z + .35 + j * .5, { shape: STREAK, c: [1, .72, .36], add: 1, a: .8, s: .05, s1: .03, w: 3.4, life: Math.min(1.6, u.shield_lock.v), rot: Math.cos(e) * .4 }); } }
    if ((q = u.unrelieved) && d >= s.hp && this.ready('relief', 120)) { s.hp = Math.max(1, Math.round(G.maxHp * u.unrelieved.v)); a.inv = Math.max(a.inv, 1.4); G.ui.title?.('Not yet', 'The Unrelieved'); G.snd.play('lordcall', .8) || G.snd.play('icebreak'); G.slow = .5; G.shake(.5); G.magic?.shards(p.x, p.y, p.z, { n: 14, r: 1.6, h: 1.3, t: .8, kind: 'ice' }); G.magic?.wave(p.x, p.y, p.z, { kind: 'ice', r0: .6, r1: 4.6, h: 1.6, t: .7 }); this.near(4.6, f => { if (small(f)) { const x = f.a.pos.x - p.x, y = f.a.pos.y - p.y, l = hyp(x, y) || 1; f.a.kb.set(x / l * 14, y / l * 14, 0); } nip(G, f, 3); }); return 0; }
    return d;
  }
  // the blow has reached her
  harmed(by) {
    const G = this.G, u = this.F.T.u, s = G.save, p = G.a.pos; this.hurtT = G.time; this.ran = 0; let q;
    if (u.uthorn) { this.rage = Math.min(5, this.rage + 1); this.t.rage = G.time + 10; const c = G.a.shown('head'); G.fx.burst(c, 5 + this.rage * 2, { shape: EMBER, c: [1, .30, .24], v: 2, up: 2, g: 1, s: .06, life: .7 }); }
    if ((q = u.ubees) && by?.a && !gone(by)) this.bees = { f: by, t: 5, n: .4, k: u.ubees.v, x: p.x, y: p.y, z: p.z + 1 };
    if ((q = u.ubear) && s.hp > 0 && s.hp < G.maxHp / 3 && this.ready('bear', 40)) { const h = this.heal(Math.round(G.maxHp * u.ubear.v)); this.told(h); G.snd.play('roar', .9); G.shake(.6); G.a.inv = Math.max(G.a.inv, 1); G.magic?.wave(p.x, p.y, p.z, { kind: 'dust', r0: .6, r1: 5, h: 1.5, t: .6 }); G.magic?.punch(.2, .4); this.ring(p, 5, [1, .74, .44], .6); this.near(5, f => { const x = f.a.pos.x - p.x, y = f.a.pos.y - p.y, l = hyp(x, y) || 1; if (small(f)) f.a.kb.set(x / l * 15, y / l * 15, 0); if (!gone(f)) f.stun?.(1.6); }); }
  }
  // the shield has caught it
  caught() {
    const G = this.G, q = this.has('shield_noon'), a = G.a, p = a.pos; if (!q || !this.ready('noon', .8)) return; const yaw = a.yaw; G.snd.play('flare', .8) || G.snd.play('light', .8); G.magic?.wave(p.x, p.y, p.z, { kind: 'fire', yaw, arc: .9, r0: .8, r1: 4.6, h: 1.1, t: .45, c: [1, .86, .44], c2: [.80, .36, .10] }); G.lights.push({ x: p.x, y: p.y, z: p.z + 1.2, r: 6, c: [1, .84, .46], i: 1.4 });
    this.near(4.6, f => { if (Math.abs(wrap(yawTo(f.a.pos.x - p.x, f.a.pos.y - p.y) - yaw)) > 1) return; this.strike(f, q.v, 3); this.burn(f); if (!gone(f)) f.stun?.(1); });
  }

  // ---------- a foe has fallen ----------
  slain(f) {
    const G = this.G, T = this.F.T, u = T.u, s = G.save, a = G.a, p = f.a.pos.clone(), burning = f.burn?.t > 0, cold = f.ice > 0 || f.cold > 0; let q;
    if (T.ltk) s.lt = Math.min(G.maxLt, s.lt + T.ltk); if (T.haste) this.haste = 3.5;
    if (T.boom && Math.random() < T.boom && !f.burst) { f.burst = 1; G.after(.12, () => { this.pop(p, 2.4, .7, 'blossom', 1.5); G.snd.play('boom', .5); }); }
    if (u.staff_wick && this.candles < 5) this.candles++; if (u.ugrave) { this.rush = Math.min(4, this.rush + 1); this.t.rush = G.time + 6; a.dash = Math.min(G.dashMax, (a.dash ?? 0) + 1); }
    if (q = u.great_statue) for (let i = 0; i < 4; i++) { const g = this.pickOf(7.5, i, p); if (!g) break; this.send('stone', { x: p.x + rr(-.4, .4), y: p.y + rr(-.3, .3), z: p.z + .5 }, g, u.great_statue.v, { v: 5, wait: .16 + i * .10, i }); }
    if (q = u.uletters) { let any = 0; for (const k in G.cds) if (G.cds[k] > 0) { G.cds[k] = Math.max(0, G.cds[k] - u.uletters.v); any = 1; } if (any) for (let i = 0; i < 5; i++) G.fx.one(p.x + rr(-.4, .4), p.y, p.z + rr(.4, 1), { shape: PETAL, c: [.95, .90, .78], add: 0, a: 1, s: rr(.09, .14), life: rr(.8, 1.3), vx: rr(-1, 1), vz: rr(1, 2.4), sway: 1.2, spin: rr(-6, 6) }); }
    if ((q = u.ustove) && burning && !f.burst) { f.burst = 1; G.after(.10, () => { this.pop(p, 2.6, u.ustove.v, 'blossom', 1.8, g => this.burn(g, 2.6)); G.snd.play('boom', .7); G.shake(.2); }); }
    if ((q = u.urime) && cold) G.after(.06, () => { G.magic?.shards(p.x, p.y, p.z, { n: 9, r: 1.3, h: 1.1, t: .35, kind: 'ice' }); this.pop(p, 2.5, u.urime.v, 'frostburst', 1.7, g => nip(G, g, 2.4)); G.snd.play('sp_icebreak', .7) || G.snd.play('shatter', .6); });
  }
  pop(p, R, k, book, s, more) { const G = this.G; G.magic?.play(book, p.x, p.y - .1, p.z + .7, { s }); this.ring(p, R, book === 'blossom' ? [1, .60, .26] : [.60, .86, 1], .34); this.near(R, f => { this.strike(f, k, 3); if (more && !gone(f)) more(f); }, p); }

  // ---------- she dashes, casts, drinks ----------
  rolled() {
    const G = this.G, u = this.F.T.u, a = G.a, d = a.rd || { x: Math.sin(a.yaw), y: -Math.cos(a.yaw) }, yaw = yawTo(d.x, d.y); let q; this.seen = u.uglider ? new Set() : null; if (u.ufox) this.echo = 3; this.t.echo = G.time + 5; this.walked += 2;
    if (q = u.glaive_oar) this.surge(yaw, 4.6, u.glaive_oar.v, 11);
    if (q = u.ugoat) G.after(.30, () => { if (a.dead) return; const p = a.pos, x = p.x + d.x * .7, y = p.y + d.y * .7; G.snd.play('stomp', .8); G.magic?.play('dustring', x, y, p.z, { s: 1.5, ...G.magic.dusty?.(x, y, p.z) }); this.near(1.7, f => { this.strike(f, u.ugoat.v, 0); if (gone(f)) return; if (small(f)) f.a.kb.set(d.x * 13, d.y * 13, 0); f.stun?.(1.2); }, { x, y, z: p.z }); });
  }
  cost(id) { const T = this.F.T, u = T.u; let k = 1; if (T.by[id]) k *= 1 - .5 * T.by[id]; if (u.otherside && this.bright) k *= 1 - u.otherside.v; return k; }
  // a skill key was pressed: old() is the skill itself
  cast(id, k, old) {
    const G = this.G, T = this.F.T, u = T.u, s = G.save, a = G.a; if (!k) return old(); const was = G.cds[id] || 0, lt = s.lt, k0 = this.castK, cost = k.cost * G.worn('cost', 1) * this.cost(id), free = u.lefthand && (this.n.left || 0) >= 2, due = u.ustag && lt < cost - .01 && was <= 0 && !free, blood = Math.round((cost - lt) * .9 + G.maxHp * .02);
    this.castK = (1 + (T.by[id] || 0)) * (u.staff_orrery ? 1 + u.staff_orrery.v * this.orr : 1) * (u.uhalves && this.half >= 3 ? 1 + u.uhalves.v : 1) * (free ? 1 + u.lefthand.v : 1) * (due ? 1 + u.ustag.v : 1); this.now = id;
    if (free) s.lt = Math.max(lt, cost + 1); else if (due && s.hp > blood + 1) s.lt = cost + .5; let r; try { r = old(); } finally { this.now = null; }
    if (!((G.cds[id] || 0) > was + .31 || was <= 0 && G.cds[id] > .31)) { this.castK = k0; if (free || due) s.lt = lt; return r; } // nothing came of it
    if (T.by[id]) G.cds[id] *= 1 - .6 * T.by[id]; if (free) { s.lt = lt; G.cds[id] = .45; this.n.left = 0; const c = a.shown('haL'); G.fx.burst(c, 16, { shape: EMBER, c: [1, .72, .46], v: 2.4, up: 2, g: -.4, s: .07, life: .8 }); G.snd.play('it_rare', .3); } else if (u.lefthand) this.n.left = (this.n.left || 0) + 1;
    if (due && s.lt < cost) { s.lt = 0; s.hp = Math.max(1, s.hp - blood); G.ui.number(a.shown('head', a.pos.clone().set(0, 0, .2)), blood, 'bad'); }
    if (u.staff_orrery) { this.orr = Math.min(5, this.orr + 1); this.t.orr = G.time + 8; } if (u.uhalves) { this.half = 0; this.armed = 3; }
    if (u.staff_wick && this.candles) { let n = 0; for (let i = 0; i < this.candles; i++) { const f = this.pickOf(9.5, i); if (!f) break; const e = this.a1 + i / 5 * TAU; this.send('candle', { x: a.pos.x + Math.cos(e) * .95, y: a.pos.y + Math.sin(e) * .7, z: a.pos.z + 1.7 }, f, u.staff_wick.v, { v: 6, wait: .12 + i * .06, i }); n++; } this.candles -= n; }
    if (u.glimmerhide) { const p = a.pos, q = u.glimmerhide; G.magic?.wave(p.x, p.y, p.z, { kind: 'fire', r0: .5, r1: 2.6, h: .8, t: .5 }); this.fires.push({ x: p.x, y: p.y, z: p.z, r: 2.4, in: 1.1, t: 2.6, n: .2, k: u.glimmerhide.v * .4, gap: .6, ring: 1 }); }
    return r;
  }
  drank() { const G = this.G, T = this.F.T, q = this.has('upot'), p = G.a.pos; if (T.flask && Math.random() < T.flask) { G.save.flask++; G.ui.toast?.('The flask is still full', 'flask'); } if (!q) return; const h = this.heal(Math.round((45 + G.maxHp * .15) * G.level.heal * q.v)); if (h > 1) G.after(.25, () => this.told(h)); G.snd.play('steam', .6) || G.snd.play('splash', .7); G.magic?.play('smoke', p.x, p.y - .2, p.z + .8, { s: 2, c: [.92, .88, .84], c2: [.70, .56, .50] }); this.ring(p, 3, [1, .80, .54], .5); this.near(3, f => { this.strike(f, .9, 4); this.burn(f); }); }

  // ---------- pieces the deeds are made of ----------
  pickOf(R, i, p = this.G.a.pos) { const L = []; this.near(R, f => { if (f.st !== 'sleep') L.push(f); }, p); if (!L.length) return null; L.sort((x, y) => hyp(x.a.pos.x - p.x, x.a.pos.y - p.y) - hyp(y.a.pos.x - p.x, y.a.pos.y - p.y)); return L[i % L.length]; }
  bolt(f, k, more = 0, less = .6) { // lightning out of the sky, and from foe to foe
    const G = this.G; const hit = (g, w) => { if (gone(g)) return; const c = g.center(); G.magic?.play('lightning', c.x, c.y - .05, g.a.pos.z, { s: 2.6, t: .30, c: [.84, .94, 1], c2: [.30, .40, .84] }); G.lights.push({ x: c.x, y: c.y, z: c.z + .6, r: 5, c: [.66, .82, 1], i: 1.5 }); G.fx.burst(c, 9, { shape: STREAK, c: [.76, .90, 1], v: 7, up: 2, g: 6, s: .045, life: .26 }); this.strike(g, w, 1); }; G.after(.04, () => { G.snd.play('zip', .7) || G.snd.play('bolt', .5); hit(f, k); let last = f, n = 0; const seen = new Set([f]); for (; n < more; n++) { const g = this.closest(4.2, last.a.pos, seen); if (!g) break; seen.add(g); const from = last, i = n; G.after(.07 + i * .06, () => { if (gone(g)) return; const a = from.center(), b = g.center(); G.magic?.beam(a.x, a.y, a.z, b.x, b.y, b.z, { w: .14, t: .18, kind: 'light', c: [.86, .95, 1], c2: [.34, .46, .90] }); hit(g, k * less); }); last = g; } });
  }
  // roots break out of the ground and wind around a foe for t seconds (drawn by the great skill of Hollowroot)
  roots(f, t) {
    const R = this.G.echo?.roots; if (!R) return; const r0 = f.a.r, H = Math.min(2.2, (f.D.tag || 1.8) * .62);
    for (let k = 0; k < 3; k++) { const a0 = k / 3 * TAU + rr(-.3, .3), way = k % 2 ? 1 : -1; R.add({ r: clamp(.06 + r0 * .06, .07, .16), tip: .5, grow: 0, t: -k * .05, step: v => { v.grow = clamp(v.t / .22) ** .5; v.gone = clamp((v.t - t) / .4); return v.gone < 1; }, draw: (u, p) => { const h = -.3 + (H + .3) * Math.pow(u, .9), z = Math.max(-.3, h), R0 = r0 * (1.9 - .95 * clamp(u / .42)), a = a0 + way * u * 5, L = f.a.lean || 0, c = f.a.pos; p.set(c.x + Math.cos(a) * R0, c.y + Math.sin(a) * R0 * .9 + Math.max(0, z) * Math.sin(L), c.z + (z > 0 ? z * Math.cos(L) : z)); } }); }
  }
  surge(yaw, R, k, kb) { // a wave that runs ahead over the ground
    const G = this.G, p = G.a.pos.clone(), X = Math.sin(yaw), Y = -Math.cos(yaw), seen = new Set(); G.snd.play('splash', .8); G.magic?.wave(p.x, p.y, p.z, { kind: 'wind', yaw, arc: .62, r0: .8, r1: R, h: 1.1, t: .55, c: [.62, .90, .94], c2: [.14, .42, .56] }); for (let i = 1; i < 5; i++) G.after(i * .09, () => { const d = R * i / 5, x = p.x + X * d, y = p.y + Y * d; G.magic?.play('splash', x, y, G.W.z(x, y, p.z), { s: .8 + .2 * i, t: .55 }); });
    for (let i = 1; i < 8; i++) G.after(i * .055, () => { const d = R * i / 7.5; this.near(R + .4, f => { if (seen.has(f)) return; const x = f.a.pos.x - p.x, y = f.a.pos.y - p.y, l = hyp(x, y) || 1; if (l > d + .8 + f.a.r || Math.abs(wrap(yawTo(x, y) - yaw)) > .75 && l > 1.2) return; seen.add(f); this.strike(f, k, 0); if (!gone(f) && small(f)) f.a.kb.set(X * kb * 1.2, Y * kb * 1.2, 0); }, p); });
  }
  iron(x, y, z, k) { // a stone out of the sky
    const G = this.G; G.magic?.mark('scorch', x, y, 1.6, { t: 2.4 }); G.snd.play('fall', .5); for (let i = 0; i < 9; i++) G.after(.10 + i * .032, () => { const h = 9 * (1 - i / 9), qx = x - h * .22; G.fx.halo(qx, y, z + h, .8, [1, .60, .26], .9); G.fx.one(qx, y, z + h + .3, { shape: STREAK, c: [1, .66, .30], s: .30, s1: .04, w: 7, life: .22, rot: Math.PI / 2 - .22 }); G.fx.one(qx, y, z + h, { shape: PUFF, c: [.30, .22, .20], add: 0, a: .7, s: .3, s1: .8, life: .6 }); });
    G.after(.40, () => { G.shake(.55); G.stop = Math.max(G.stop, .05); G.snd.play('greatslam', .9) || G.snd.play('boom'); G.magic?.play('blossom', x, y - .1, z + .7, { s: 2.6 }); G.magic?.crater?.(x, y, z, 1.8); G.magic?.rubble?.(x, y, z + .2, { n: 12, v: 5, up: 6, heat: .8 }); this.ring({ x, y, z }, 3, [1, .60, .28], .4); this.near(2.7, f => { this.strike(f, k, 6); this.burn(f); }, { x, y, z }); });
  }
  // something small that looks for its foe
  send(kind, from, f, k, o = {}) { if (this.air.length >= MANY || !f) return; const e = rr(0, TAU), v = o.v || 5; this.air.push({ kind, x: from.x, y: from.y, z: from.z, vx: Math.cos(e) * v * .5, vy: Math.sin(e) * v * .4, vz: rr(1.5, 3.4), f, k, t: -(o.wait || 0), sp: v, seed: Math.random(), r: null }); }
  step(q, dt) {
    const G = this.G, fx = G.fx, X = G.magic; q.t += dt; const H = { candle: [1, .66, .28], stone: [.72, .66, .84], moth: [1, .90, .66], glass: [.70, .86, 1], crow: [.20, .18, .26] }[q.kind];
    if (q.t < 0) { if (q.kind === 'candle') { fx.halo(q.x, q.y, q.z, .3, H, .8); fx.one(q.x, q.y, q.z, { shape: EMBER, c: H, s: .14, s1: .04, life: .06 }); } return true; }
    if (gone(q.f)) q.f = this.closest(6, q); if (!q.f || q.t > 3.2) { q.r?.end?.(); q.b?.stop?.(); q.card?.stop?.(); return false; }
    const c = q.f.center(), dx = c.x - q.x, dy = c.y - q.y, dz = c.z - q.z, l = Math.hypot(dx, dy, dz) || 1, sp = q.sp * (1 + q.t * 2.6), w = 1 - Math.exp(-dt * (2.4 + q.t * 9)); q.vx = lerp(q.vx, dx / l * sp, w); q.vy = lerp(q.vy, dy / l * sp, w); q.vz = lerp(q.vz, dz / l * sp, w); q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
    if (q.kind === 'stone') { q.b ||= X?.boulder?.(q.x, q.y, q.z, .17 + q.seed * .06); if (q.b) { q.b.p.set(q.x, q.y, q.z); q.b.q.multiply(this.spin ||= q.b.q.clone().set(.09, .05, .02, .994).normalize()); } if (Math.random() < dt * 30) fx.one(q.x, q.y, q.z, { shape: PUFF, c: [.70, .66, .70], add: 0, a: .5, s: .10, s1: .24, life: .35 }); }
    else if (q.kind === 'moth') { q.card ||= X?.play?.('moth', q.x, q.y, q.z, { s: .34, c: H, loop: 1, rot: 0 }); if (q.card) { q.card.x = q.x; q.card.y = q.y; q.card.z = q.z + Math.sin(q.t * 13) * .08; } fx.halo(q.x, q.y, q.z, .24, H, .5); }
    else if (q.kind === 'crow') { const b = Math.sin(q.t * 26) * .55, d = q.vx < 0 ? -1 : 1; fx.one(q.x, q.y, q.z, { shape: SOFT, c: [.10, .09, .14], add: 0, a: 1, s: .17, life: .04 }); for (const e of [-1, 1]) fx.one(q.x + e * .20, q.y, q.z + .06 + b * .16, { shape: STREAK, c: [.13, .12, .18], add: 0, a: 1, s: .11, w: 2.8, life: .04, rot: e * b }); fx.one(q.x + d * .13, q.y - .02, q.z + .04, { shape: EMBER, c: [1, .62, .26], s: .05, life: .04 }); }
    else { q.r ||= X?.ribbon?.({ kind: q.kind === 'candle' ? 'fire' : 'glass', w: q.kind === 'candle' ? .16 : .09, t: .22, c: H }); q.r?.add?.(q.x, q.y, q.z); fx.one(q.x, q.y, q.z, { shape: q.kind === 'candle' ? EMBER : STAR, c: H, s: q.kind === 'candle' ? .20 : .16, s1: .04, life: .05 }); if (q.kind === 'candle') fx.halo(q.x, q.y, q.z, .36, H, .7); }
    if (l < .45 + q.f.a.r * .4 || l < sp * dt * 1.2) { const f = q.f; q.r?.end?.(); q.b?.stop?.(); q.card?.stop?.(); if (q.kind === 'candle') { X?.play('blossom', c.x, c.y - .1, c.z, { s: .9, t: .5 }); G.snd.play('hit', .4); this.burn(f, 1.6, .3); } else if (q.kind === 'stone') { X?.rubble?.(q.x, q.y, q.z, { n: 5, v: 3, up: 3, s: .09 }); G.snd.play('hit_stone', .5) || G.snd.play('hit', .5); } else fx.one(c.x, c.y, c.z, { shape: RING, c: q.kind === 'crow' ? [1, .70, .40] : H, s: .12, s1: .7, ease: 1, life: .2 }); this.strike(f, q.k, q.kind === 'stone' ? 4 : 1); if (q.kind === 'crow') { G.snd.play('hit', .35); if (Math.random() < .35) G.loot('coin', f.a.pos.x, f.a.pos.y, 1, f.a.pos.z); for (let i = 0; i < 4; i++) fx.one(c.x, c.y, c.z, { shape: PETAL, c: [.12, .11, .17], add: 0, a: 1, s: .10, life: .8, vx: rr(-1.4, 1.4), vz: rr(.4, 1.6), sway: 1, spin: rr(-7, 7) }); } return false; }
    return true;
  }

  // ---------- one step of the game ----------
  tick(dt) {
    const G = this.G, a = G.a, s = G.save, T = this.F.T, u = T.u, p = a.pos, fight = G.fightT > 0, m = a.act, sp = hyp(a.vel.x, a.vel.y), now = G.time; let q;
    if (this.air.length) this.air = this.air.filter(x => { try { return this.step(x, dt); } catch (e) { fault('find in the air', e); return false; } });
    if (T.regen && s.hp < G.maxHp && s.hp > 0) s.hp = Math.min(G.maxHp, s.hp + T.regen * dt); if (T.ltr && s.lt < G.maxLt) s.lt = Math.min(G.maxLt, s.lt + T.ltr * dt); if (this.haste > 0) this.haste -= dt;
    // coins that have reached her
    if (this.purse !== undefined && s.coins > this.purse && G.playing && !G.ui.menu && (q = u.umagpie)) { s.lt = Math.min(G.maxLt, s.lt + u.umagpie.v); const c = a.shown('haR'); G.fx.burst(c, 4, { shape: EMBER, c: [1, .84, .42], v: 1.2, up: 1.4, g: -.5, s: .05, life: .5 }); } this.purse = s.coins;
    // a dash at the last moment
    if ((G.dodgeAt || -9) !== this.dodged) { this.dodged = G.dodgeAt || -9; if (now - this.dodged < .3 && (q = u.unfinishedstep)) { this.ring(p, 5.5, [.80, .96, .90], .7); G.snd.play('sp_vanish', .6); this.near(5.5, f => this.hold(f, .04, u.unfinishedstep.v)); } }
    if (this.t.rage < now) this.rage = 0; if (this.t.rush < now) this.rush = 0; if (this.t.orr < now) this.orr = 0; if (this.t.echo < now) this.echo = 0; if (!u.staff_wick) this.candles = 0;
    this.still = sp < .4 && !m ? this.still + dt : 0; if (sp > 3 && m?.name !== 'roll') this.ran += sp * dt; else if (sp < 1.2 && !m) this.ran = Math.max(0, this.ran - dt * 16); this.bright = Math.floor(now / 8) % 2 === 0; this.a1 = (this.a1 + dt * 1.7) % TAU;
    if (this.seen) { if (m?.name !== 'roll') this.seen = null; else this.near(.85, f => { if (this.seen.has(f)) return; this.seen.add(f); const c = f.center(); G.fx.one(c.x, c.y, c.z, { shape: STREAK, c: [1, .92, .70], s: .10, s1: .01, w: 14, life: .16, rot: rr(-.6, .6) }); this.strike(f, u.uglider?.v || 0, 0); G.snd.play('bladeswing', .4); }); }
    for (let i = 0; i < this.candles; i++) { const e = this.a1 + i / 5 * TAU, x = p.x + Math.cos(e) * .95, y = p.y + Math.sin(e) * .7, z = p.z + 1.7 + Math.sin(e * 2 + i) * .08; G.fx.halo(x, y, z, .30, [1, .66, .28], .75); G.fx.one(x, y, z, { shape: EMBER, c: [1, .72, .34], s: .12, s1: .05, life: .05, vz: .4 }); G.fx.one(x, y, z - .13, { shape: STREAK, c: [.93, .87, .74], add: 0, a: 1, s: .045, w: 2, life: .04, rot: Math.PI / 2 }); if (i < 2) G.lights.push({ x, y, z, r: 2.2, c: [1, .66, .30], i: .4 }); }
    if (this.orr && Math.random() < dt * 9 * this.orr) { const e = rr(0, TAU); G.fx.one(p.x + Math.cos(e) * .7, p.y + Math.sin(e) * .5, p.z + rr(.4, 1.8), { shape: STAR, c: [1, .84, .48], s: .11, s1: .02, life: .4 }); }
    if (this.rage && Math.random() < dt * 5 * this.rage) { const c = a.shown('head'); G.fx.one(c.x + rr(-.25, .25), c.y, c.z + .3, { shape: EMBER, c: [1, .32, .24], s: .06, s1: 0, life: .6, vz: 1 }); }
    // the flag
    if (q = u.glaive_standard) { if (this.still > .55 && fight && (!this.flag || hyp(p.x - this.flag.x, p.y - this.flag.y) > 2.2)) { this.flag?.m?.stop?.(); this.flag = { x: p.x, y: p.y, z: p.z, t: 9, m: G.magic?.mark?.('sigil', p.x, p.y, 3, { t: 9, c: [1, .66, .30] }) }; G.snd.play('ward', .6); this.ring(p, 3, [1, .70, .34], .5); } } else if (this.flag) this.flag.t = 0;
    if (this.flag) { const w = this.flag; w.t -= dt; const on = hyp(p.x - w.x, p.y - w.y) < 3; if (on) s.lt = Math.min(G.maxLt, s.lt + 5 * dt); if (Math.random() < dt * 16) { const e = rr(0, TAU); G.fx.one(w.x + Math.cos(e) * 3, w.y + Math.sin(e) * 3, w.z + .1, { shape: EMBER, c: [1, .66, .30], s: .07, s1: 0, life: rr(.6, 1.1), vz: rr(.6, 1.5) }); } if (w.t <= 0) { w.m?.stop?.(); this.flag = null; } }
    // a bubble of water
    if (u.udiver) { if (!this.dome && now > (this.t.dome || 0) && G.playing) { this.dome = G.magic?.dome?.(p.x, p.y, p.z + 1.5, 1.45, { kind: 'glass', t: 1e6, a: .34, c: [.56, .86, .92], c2: [.16, .44, .56], follow: { get pos() { const q = a.pos; return { x: q.x, y: q.y, z: q.z + 1.5 }; }, get dead() { return a.dead; } } /* all round her, not round her feet */, quiet: 1 }) || { stop() { } }; G.snd.play('bubble', .4) || G.snd.play('drip', .5); } if (this.dome && this.dome.on === false) this.dome = null; } else if (this.dome) { this.dome.stop?.(); this.dome = null; }
    // the lamp on her cap
    if ((q = u.ubeacon) && fight) { this.turnA = ((this.turnA || 0) + dt * 2.3) % TAU; const e = this.turnA, h = a.shown('head'), R = 5.6, x = Math.cos(e), y = Math.sin(e); this.beam ||= G.magic?.beam?.(h.x, h.y, h.z + .5, h.x, h.y, h.z, { w: .5, t: 1e6, a: .55, kind: 'light', c: [1, .92, .66], c2: [.90, .62, .26], quiet: 1 }); if (this.beam) Object.assign(this.beam, { x: h.x + x * .3, y: h.y + y * .3, z: h.z + .45, bx: p.x + x * R, by: p.y + y * R, bz: p.z + .5 }); G.lights.push({ x: p.x + x * 3, y: p.y + y * 3, z: p.z + 1, r: 3, c: [1, .88, .56], i: .7 }); this.near(R, f => { const d = wrap(Math.atan2(f.a.pos.y - p.y, f.a.pos.x - p.x) - e); if (Math.abs(d) > .16 + f.a.r * .12 || f.lampT > now) return; f.lampT = now + 1.6; this.strike(f, u.ubeacon.v, .6); this.burn(f, 1.2, .25); }); } else if (this.beam) { this.beam.stop?.(); this.beam = null; }
    if (!fight) { this.tied = null; }
    if (fight && G.playing) {
      if ((q = u.ustorm) && this.ready('storm', 3)) { const f = this.pickOf(7, Math.random() * 3 | 0); if (f) { G.snd.play('thunder', .4); this.bolt(f, u.ustorm.v); } else this.t.storm = now + .4; }
      if ((q = u.ucrow) && this.ready('crow', 2.4)) { const f = this.closest(7.5); if (f) { const h = a.shown('head'); G.snd.play('caw', .4) || G.snd.play('hop', .3); this.send('crow', { x: h.x, y: h.y, z: h.z + .5 }, f, u.ucrow.v, { v: 6 }); } else this.t.crow = now + .4; }
      if ((q = u.ugears) && this.ready('gears', 10)) { let n = 0; this.near(6, f => { this.hold(f, .10, u.ugears.v); n++; }); if (n) { G.snd.play('bell_low', .5) || G.snd.play('ring', .4); this.ring(p, 6, [1, .82, .46], .8); G.magic?.mark?.('sigil', p.x, p.y, 3.2, { t: u.ugears.v, c: [1, .82, .46], spin: -.8 }); } else this.t.gears = now + .5; }
      if (q = u.chain_heart) { const gap = lerp(.8, 2.2, clamp(s.hp / G.maxHp)); if (now > (this.t.heart || 0) || this.t.heart - now > 3) { this.t.heart = now + gap; G.snd.play('heartbeat', .5) || G.snd.play('stomp', .22); this.ring(p, 3, [1, .54, .30], .4); this.near(3, f => this.strike(f, u.chain_heart.v, .6)); } }
      if ((q = u.usoles) && sp > 1.5 && this.ready('soles', .26)) { this.fires.push({ x: p.x, y: p.y, z: p.z, r: .85, t: 2.2, n: .1, k: u.usoles.v * .5, gap: .5 }); if (this.fires.length > 12) this.fires.shift(); }
    }
    for (const w of [...this.fires]) { w.t -= dt; if (w.t <= 0) { this.fires.splice(this.fires.indexOf(w), 1); continue; } if (!w.lit) { w.lit = 1; const n = w.ring ? 9 : 1; for (let i = 0; i < n; i++) { const e = i / n * TAU, r = w.ring ? 1.9 : 0, c = G.magic?.play('flame', w.x + Math.cos(e) * r, w.y + Math.sin(e) * r * .92, w.z, { s: w.ring ? .75 : .62, t: rr(.8, 1.1), loop: 1, seed: Math.random() }); if (c) (w.L ||= []).push(c); } } if (w.t < .3 && w.L) { for (const c of w.L) c.stop?.(); w.L = null; } if ((w.n -= dt) < 0) { w.n = w.gap; this.near(w.r, f => { if (w.in && hyp(f.a.pos.x - w.x, f.a.pos.y - w.y) + f.a.r < w.in) return; if (f.soleT > now) return; f.soleT = now + w.gap * .8; this.strike(f, w.k, 0); this.burn(f, 1, .2); }, w); } }
    if (this.tied) { const L = this.tied.L.filter(f => !gone(f)); this.tied.L = L; if ((this.tied.t -= dt) <= 0 || L.length < 2) this.tied = null; else if (Math.random() < dt * 14) { const f = L[0].center(), g = L[1 + (Math.random() * (L.length - 1) | 0)].center(), k = Math.random(); G.fx.one(lerp(f.x, g.x, k), lerp(f.y, g.y, k), lerp(f.z, g.z, k), { shape: STREAK, c: [.80, .92, 1], s: .03, s1: .01, w: 7, life: .22, rot: Math.atan2(g.z - f.z + (g.y - f.y) * .8, g.x - f.x) }); } }
    if (q = this.bees) { q.t -= dt; if (gone(q.f)) q.f = this.closest(6, q); if (!q.f || q.t <= 0) this.bees = null; else { const c = q.f.center(), k = 1 - Math.exp(-dt * 6); q.x = lerp(q.x, c.x, k); q.y = lerp(q.y, c.y, k); q.z = lerp(q.z, c.z, k); for (let i = 0; i < 6; i++) { const e = now * (5 + i) + i * 1.7; G.fx.one(q.x + Math.cos(e) * .4, q.y + Math.sin(e) * .25, q.z + Math.sin(e * 1.3) * .4, { shape: EMBER, c: i % 3 ? [1, .78, .26] : [.24, .16, .08], add: i % 3 ? 1 : 0, s: .05, life: .04 }); } if ((q.n -= dt) < 0) { q.n = 1; if (hyp(q.x - c.x, q.y - c.y) < 1) this.strike(q.f, q.k, 0); } } }
    // nobody sees her
    if (u.unight && fight && this.still > .7 && !(this.veil > 0) && now > (this.t.veil || 0)) { this.veil = 3; this.t.veil = now + 9; G.snd.play('sp_vanish', .5); G.magic?.play('darkburst', p.x, p.y - .1, p.z + 1, { s: 1.6 }); }
    if (this.veil > 0) { this.veil -= dt; if (!u.unight || sp > .8) this.veil = Math.min(this.veil, .15); a.inv = Math.max(a.inv, .06); for (let i = 0; i < 2; i++) { const c = a.shown('chest'); G.fx.one(c.x + rr(-.45, .45), c.y - .05, c.z + rr(-1, .7), i ? { shape: STAR, c: [.76, .82, 1], s: rr(.04, .08), s1: 0, life: .5 } : { shape: PUFF, c: [.09, .09, .18], add: 0, a: .6, s: .2, s1: .4, life: .45 }); } }
    if ((q = u.umeadow) && s.hp < G.maxHp && s.hp > 0 && now - this.hurtT > 3) { s.hp = Math.min(G.maxHp, s.hp + G.maxHp * u.umeadow.v * dt); if (Math.random() < dt * 9) G.fx.one(p.x + rr(-.7, .7), p.y + rr(-.5, .5), p.z + .1, { shape: PETAL, c: Math.random() < .5 ? [.66, .88, .50] : [.96, .84, .90], add: 0, a: 1, s: rr(.05, .09), life: rr(.8, 1.4), vz: rr(.5, 1.2), sway: .7, spin: rr(-5, 5) }); }
    if (q = u.bellwether) { this.walked += sp * dt; if (this.walked > 16 && fight) { let n = 0; this.near(3.4, () => n++); if (n) { this.walked = 0; G.snd.play('bell', .7) || G.snd.play('ring', .6); this.ring(p, 3.8, [1, .82, .46], .5); this.near(3.8, f => { this.strike(f, u.bellwether.v, 2); if (!gone(f)) f.stun?.(1.1); }); } } }
    if ((q = u.uodd) && this.ran > 6 && Math.random() < dt * 30 * Math.min(1, this.ran / 13)) { const c = a.shown('ftR'); G.fx.one(c.x, c.y, c.z, { shape: STREAK, c: [1, .72, .36], s: .035, s1: .01, w: 5, life: .22, vx: -a.vel.x * .2 + rr(-.6, .6), vy: -a.vel.y * .2, vz: rr(.4, 1.4) }); }
    this.gleam(dt, u);
  }
  get speed() { const T = this.F.T, q = this.has('ugrave'); return (1 + (this.haste > 0 ? T.haste : 0)) * (q ? 1 + q.v * this.rush : 1); }
  // each of these finds has a little light and air of its own, so that one sees from above that she wears it
  gleam(dt, u) {
    const G = this.G, a = G.a; if (!a.root.visible) return; const AT = { head: ['head', .30, .28], cloak: ['chest', -.1, .5], coat: ['chest', -.25, .34], gloves: ['haR', 0, .12], boots: ['ftL', .05, .16] }; let lamp = 0;
    for (const id in u) { const U = UNI[id]; if (!U) continue; const w = U.w && (G.arms?.point?.(.85, U.w === 'bow' ? 'L' : 'R') || null), A = AT[U.s], c = w || (A && a.shown(A[0])); if (!c) continue; const z = c.z + (A ? A[1] : 0), r = A ? A[2] : .10; if (lamp++ < 2) G.lights.push({ x: c.x, y: c.y, z, r: 2.6, c: U.c, i: .34 }); if (Math.random() < dt * 4.5) G.fx.one(c.x + rr(-r, r), c.y + rr(-r, r) * .6, z + rr(-r, r) * .8, { shape: Math.random() < .4 ? STAR : EMBER, c: U.c, s: rr(.03, .065), s1: 0, a: .9, life: rr(.6, 1.2), vz: rr(.15, .6), sway: .3 }); }
  }
}

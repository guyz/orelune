import * as T from '../vendor/three.module.js';
import { SOFT, STREAK, RING, STAR, EMBER, PUFF, PETAL } from './fx.js';
import { nip, level } from './skills_climb.js';
// What Ara wears: two charms and one lantern glass. game.js asks stat(n) for numbers and calls the events (hit, hurt, slain, rolled, skill, tick).
// Blows that gear deals carry worn: 1, so they never set off gear again.
const charm = (id, name, text, price) => ({ id, name, slot: 'charm', icon: id, text, price }), glass = (id, name, text, price) => ({ id, name, slot: 'glass', icon: id, text, price });
export const GEAR = Object.fromEntries([
  charm('ramknot', 'Ram Knot', 'Health +30. A blow struck out of a run throws the foe back and dazes it.', 160),
  charm('houndtooth', 'Hound Tooth', 'More critical blows. A critical blow bites a second time.', 150),
  charm('winters', 'Three Winters', 'When you are hurt, frost bursts from you and slows every foe close by.', 180),
  charm('eelskin', 'Eelskin Cord', 'You run faster. Rolling through a foe shocks it.', 140),
  charm('needle', 'Net Needle', 'Every tenth blow that lands sews up a wound: 6 percent of your health.', 170),
  charm('stilt', 'Stilt Feather', 'Stand still for a moment and the next blow lands twice.', 150),
  charm('emberseed', 'Ember Husk', 'A foe that falls bursts into flame and burns the others near it.', 200),
  charm('penny', 'Bent Penny', 'Coins are worth half as much again, and some blows knock one loose.', 90),
  charm('bellchip', 'Bell Chip', 'Every third skill rings out and stuns the foes around you.', 190),
  charm('cinder', 'Last Cinder', 'Below a third of your health you burn: attack up by 45 percent.', 160),
  charm('starplate', 'Fallen Star', 'Light +20. The dark eats your lantern only half as fast.', 220),
  charm('mothwing', 'Moth Wing', 'Rolling through a foe gives back 9 light. The moths do not mind.', 210),
  charm('canalhook', "Boatman's Hook", 'A blow from behind hits half as hard again.', 230),
  charm('sweepbrush', "Sweep's Brush", 'A foe that falls goes up in soot and blinds the ones beside it.', 230),
  charm('duelcollar', "Duellist's Collar", 'Attack up by 25 percent while only one foe is left standing near you.', 260),
  charm('mirrorpin', 'Mirror Pin', 'Every fifteen seconds one blow does you no harm and goes back to the one who struck.', 280),
  charm('sealamp', 'Harbour Lamp', 'It burns in the rain and under water. In the wet your skills cost a third less, water does not hold you back, and every third blow throws up a wave.', 260),
  charm('driftknot', 'Drift Knot', 'A blow cannot throw you back or stop what you are doing. Then the knot needs five seconds to draw tight again.', 240),
  glass('clear', 'Clear Glass', 'The plain pane the lantern came with. It lets the light through and asks for nothing.'),
  glass('marsh', 'Marsh Glass', 'The lantern fills by itself twice as fast, in a fight and out of it.', 160),
  glass('frostpane', 'Frost Pane', 'The first blow chills a foe, the next one freezes it. Each foe can freeze again after eight seconds.', 240),
  glass('rose', 'Rose Glass', 'Using a skill closes wounds. The more light it costs, the more it heals.', 220),
  glass('kilnglass', "Orsel's Glass", 'Attack +3. Every blow sets the foe on fire for a while.'),
  glass('night', 'Night Glass', 'Light +30, and skills cost a quarter less. Once in a while a blow that would end you only puts the lantern out.'),
  glass('queenglass', "The Queen's Pane", 'Light +20. The darker it is around you the harder you strike, up to 40 percent.', 320),
  glass('lampglass', 'Lamp-Room Glass', 'Your light reaches much further and the dark gathers far more slowly. A foe that comes into it from a distance stands blinded for a moment.', 300),
].map(g => [g.id, g]));
const ADD = { ramknot: { hp: 30 }, houndtooth: { crit: .10 }, kilnglass: { atk: 3 }, night: { lt: 30 }, starplate: { lt: 20 }, queenglass: { lt: 20 } }, TIMES = { eelskin: { speed: 1.10 }, penny: { coin: 1.5 }, night: { cost: .75 } }, NONE = { hp: 0, lt: 0, atk: 0, crit: 0, cost: 1, speed: 1, coin: 1 };
const TINT = { marsh: [.60, 1, .46], frostpane: [.52, .82, 1], rose: [1, .42, .50], kilnglass: [1, .44, .10], night: [1, .76, .54], queenglass: [1, .92, .76], lampglass: [1, .95, .68] };
const rr = (a, b) => a + (b - a) * Math.random(), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export class Gear {
  constructor(G) { this.G = G; G.GEAR = GEAR; this.reset(); }
  reset() { this.sewn = 0; this.rang = 0; this.still = 0; this.ran = 0; this.run = 0; this.poised = 0; this.rolling = null; this.cold = 0; this.saved = 0; this.pay = 0; this.shown = 0; this.thrown = 0; this.waves = 0; this.wet = 0; this.slack = 0; this.fast = null; this.dim = 0; }
  has(id) { const w = this.G.save.worn; return w && (w.a === id || w.b === id || w.glass === id) || !!this.more?.includes(id); } // more: the powers of the finest pieces she wears (loot.js)
  get glass() { return this.G.save.worn?.glass || 'clear'; }
  get low() { const G = this.G; return this.has('cinder') && G.save.hp > 0 && G.save.hp < G.maxHp * .34; }
  stat(n) { const w = this.G.save.worn, L = w ? [w.a, w.b, w.glass] : []; if (this.more?.length) for (const id of this.more) if (!L.includes(id)) L.push(id); let v = NONE[n] ?? 0; for (const id of L) { if (ADD[id]?.[n]) v += ADD[id][n]; if (TIMES[id]?.[n]) v *= TIMES[id][n]; } if (this.wet && (n === 'cost' || n === 'speed') && this.has('sealamp')) v *= n === 'cost' ? .67 : this.wet > 1 ? 1.28 : 1; if (n === 'atk') { const own = 11 + (this.G.save.lvl - 1) * 2.6 + v; let k = 0; if (this.low) k += .45; if (this.glass === 'queenglass') k += .40 * Math.min(1, this.G.dark || 0); if (this.duel) k += .25; v += own * k; } return v; }
  near(R, fn, p = this.G.a.pos) { for (const f of [...this.G.foes]) if (!f.dead && !f.hidden && !f.ally && Math.hypot(f.a.pos.x - p.x, f.a.pos.y - p.y) < R + f.a.r && Math.abs(f.a.pos.z - p.z) < 1.8) fn(f); }
  strike(f, dmg, dir, kb = 0, poise = .4) { const G = this.G; if (!f.dead) G.hit(f, dmg / G.atk, dir, kb, poise, { soft: 1, free: 1, worn: 1, crit: -1 }); }
  // ---------- events ----------
  hit(f, dmg, crit) {
    const G = this.G, a = G.a, c = f.center(), dir = { x: f.a.pos.x - a.pos.x, y: f.a.pos.y - a.pos.y };
    if (this.has('houndtooth') && crit) G.after(.16, () => { if (f.dead) return; const p = f.center(); for (const s of [1, -1]) G.fx.one(p.x, p.y, p.z + s * .24, { shape: STREAK, c: [1, .36, .26], s: .10, s1: .02, w: 6, life: .16, rot: s * .5, vz: -s * 2.6 }); this.strike(f, dmg * .5, dir, .6); G.snd.play('hit', .7); });
    if (this.has('canalhook') && !f.dead) { const y = f.a.yaw, l = Math.hypot(dir.x, dir.y) || 1; if ((Math.sin(y) * dir.x - Math.cos(y) * dir.y) / l > .45) G.after(.07, () => { if (f.dead) return; const p = f.center(); G.fx.one(p.x, p.y, p.z, { shape: STREAK, c: [.70, .84, 1], s: .09, s1: .01, w: 14, life: .18, rot: rr(-.6, .6) }); this.strike(f, dmg * .5, dir, .8, .8); G.snd.play('hit', .6); }); }
    if (this.has('stilt') && this.poised) { this.poised = 0; this.still = 0; G.after(.09, () => { if (f.dead) return; const p = f.center(); G.fx.one(p.x, p.y, p.z, { shape: STREAK, c: [.90, .96, 1], s: .10, s1: .01, w: 20, life: .20, rot: Math.PI / 2 - .2 }); G.fx.one(p.x, p.y, p.z, { shape: STAR, c: [.80, .92, 1], s: .8, s1: .1, life: .15 }); this.strike(f, dmg, dir, 1.6, 1); G.stop = Math.max(G.stop, .06); G.shake(.2); G.snd.play('crit', .8); }); }
    if (this.has('ramknot') && this.run > 0) { this.run = this.ran = 0; if (!f.dead) { const l = Math.hypot(dir.x, dir.y) || 1, k = f.D.boss ? 3 : f.a.r > .9 ? 12 : 21; f.a.kb.set(dir.x / l * k, dir.y / l * k, 0); f.stun?.(1); } G.fx.decal('wave', f.a.pos.x, f.a.pos.y, 1, { life: .3, grow: [.3, 1.7], c: [.96, .88, .72, .9], fade: .01 }); G.stop = Math.max(G.stop, .07); G.shake(.34); G.snd.play('big', .9); }
    if (this.has('penny') && Math.random() < .07) { G.loot('coin', f.a.pos.x, f.a.pos.y, 1, f.a.pos.z); G.fx.one(c.x, c.y, c.z + .3, { shape: STAR, c: [1, .84, .40], s: .35, s1: .05, life: .2 }); }
    if (this.has('needle') && ++this.sewn >= 10) { this.sewn = 0; const p = a.shown('chest'); for (let i = 0; i < 12; i++) { const k = i / 11; G.fx.one(c.x + (p.x - c.x) * k, c.y + (p.y - c.y) * k, c.z + (p.z - c.z) * k + Math.sin(k * 9.4) * .16, { shape: EMBER, c: [.66, 1, .72], s: .07, s1: .01, life: .22 + .25 * k }); } this.heal(G.maxHp * .06); }
    if (this.has('sealamp') && this.wet && ++this.waves >= 3) { this.waves = 0; const X = G.magic, p = f.a.pos, l = Math.hypot(dir.x, dir.y) || 1, x = p.x, y = p.y, z = Math.max(p.z, this.wet > 1 ? G.W.place.f.wet : p.z); X?.play('splash', x, y - .1, z, { s: 1.5, t: .6 }); X?.wave(a.pos.x, a.pos.y, z, { kind: 'wind', yaw: Math.atan2(dir.x, -dir.y), arc: .85, r0: .8, r1: l + 2.4, h: 1, t: .5, a: .9, c: [.62, .88, .92], c2: [.16, .42, .54] }); G.fx.burst({ x, y, z: z + .3 }, 16, { shape: PUFF, c: [.80, .95, .96], a: .8, add: 0, v: 3.4, up: 3.4, g: 9, s: .06, s1: .12, life: .55, r: .4 }); G.snd.play('splash', .9); G.after(.06, () => this.near(2.4, q => { if (q !== f) this.strike(q, G.atk * .6, { x: q.a.pos.x - a.pos.x, y: q.a.pos.y - a.pos.y }, 4, 1); }, { x, y, z: p.z })); }
    if (f.dead) return;
    if (this.glass === 'kilnglass' && !(f.ice > 0)) f.burn = { t: 2.1, n: f.burn ? f.burn.n : .5 };
    if (this.glass === 'frostpane' && !(f.nipT > G.time)) { f.nipT = G.time + 8; nip(G, f, 3); G.fx.one(c.x, c.y, c.z, { shape: RING, c: [.56, .82, 1], s: .2, s1: .9, ease: 1, life: .22 }); }
  }
  hurt(d) {
    const G = this.G, s = G.save, p = G.a.pos;
    if (this.has('winters') && this.cold <= 0) { this.cold = 5; G.fx.decal('wave', p.x, p.y, 1, { life: .45, grow: [.3, 3.6], c: [.62, .86, 1, 1], fade: .01 }); G.fx.burst({ x: p.x, y: p.y, z: p.z + .8 }, 34, { shape: STREAK, c: [.72, .92, 1], v: 9, up: 1.6, g: 4, s: .06, life: .45, drag: 3 }); G.snd.play('frost', .9); this.near(3.6, f => nip(G, f, 3.5)); }
    if (this.has('mirrorpin') && this.thrown <= 0) { let b = null, m = 5.5; for (const f of G.foes) { if (f.dead || f.hidden || f.ally) continue; const q = Math.hypot(f.a.pos.x - p.x, f.a.pos.y - p.y); if (q < m) { m = q; b = f; } } if (b) { this.thrown = 15; const c = b.center(), x = c.x - p.x, y = c.y - p.y; G.fx.decal('wave', p.x, p.y, 1, { life: .3, grow: [.3, 1.6], c: [.82, .92, 1, 1], fade: .01 }); for (let i = 0; i < 9; i++) G.fx.one(p.x + x * i / 8, p.y + y * i / 8, p.z + 1.1 + (c.z - p.z - 1.1) * i / 8, { shape: STREAK, c: [.86, .94, 1], s: .10, s1: .01, w: 5, life: .14 + i * .02, rot: Math.atan2(y, x) }); G.snd.play('parry', .8); G.after(.08, () => this.strike(b, d * 2.4, { x, y }, 2, 1.4)); return 0; } }
    if (this.has('night') && d >= s.hp && this.saved <= 0) { this.saved = 90; s.lt = 0; G.ui.toast?.('The night glass held'); G.after(.05, () => G.dawn(p.x, p.y, 5, 1.2)); G.slow = .8; return Math.max(0, s.hp - 1); }
    if (this.has('driftknot') && this.slack <= 0 && d < s.hp && !this.fast) { this.slack = 5; this.fast = { act: G.a.act }; }
    return d;
  }
  // the knot holds: she stands where she stood and goes on with what she did
  holds() {
    const q = this.fast, G = this.G, a = G.a, p = a.pos; this.fast = null; if (a.dead) return; a.kb.set(0, 0, 0); if (a.act?.name === 'hurt') a.act = q.act && q.act.name !== 'hurt' && q.act.t < q.act.dur ? q.act : null;
    const X = G.magic; for (const [h, r, c, t] of [[.35, 1.5, [.96, .82, .54], .30], [.95, 1.9, [.90, .72, .42], .36], [1.55, 1.6, [.30, .66, .70], .33]]) X ? X.wave(p.x, p.y, p.z + h, { kind: 'wind', r0: r, r1: .46, h: .24, t, a: 1, c, c2: [.36, .22, .12], quiet: 1 }) : G.fx.decal('wave', p.x, p.y, 1, { z: p.z + .1, life: t, grow: [r, .5], c: [...c, 1], fade: .01 }); G.magic?.play('dustring', p.x, p.y, p.z, { s: 1.1, t: .4, ...G.magic.dusty?.(p.x, p.y, p.z) }); G.fx.burst({ x: p.x, y: p.y, z: p.z + 1 }, 9, { shape: STREAK, c: [.94, .80, .54], v: 3.4, up: 1.4, g: 5, s: .045, life: .3, r: .3 }); G.snd.play('ferryrope', .8); G.snd.play('block', .5);
  }
  slain(f) { if (this.has('sweepbrush')) { const G = this.G, p = f.a.pos.clone(); G.after(.1, () => { G.fx.burst({ x: p.x, y: p.y, z: p.z + .7 }, 22, { shape: PUFF, c: [.09, .09, .12], a: .85, add: 0, v: 3.4, up: 1.6, g: 1, s: .22, s1: .7, life: .8, drag: 3 }); this.near(3.2, q => { if (!q.D.boss) q.stun?.(.9); }, p); }); } if (!this.has('emberseed') || f.husk) return; f.husk = 1; const G = this.G, p = f.a.pos.clone(); G.after(.14, () => { G.snd.play('boom', .7); G.shake(.2); G.fx.decal('wave', p.x, p.y, 1, { life: .34, grow: [.3, 2.8], c: [1, .56, .20, 1], fade: .01 }); G.fx.burst({ x: p.x, y: p.y, z: p.z + .6 }, 30, { shape: EMBER, c: [1, .54, .18], v: 6, up: 4, g: 5, s: .10, life: .7, drag: 2 }); G.fx.one(p.x, p.y + .4, p.z + .8, { shape: STAR, c: [1, .70, .30], s: 1.1, s1: .2, life: .15 }); this.near(2.8, q => { this.strike(q, 11 + G.save.lvl * 2.2, { x: q.a.pos.x - p.x, y: q.a.pos.y - p.y }, 3, 1); if (!q.dead) q.burn = { t: 2.1, n: .5 }; }, p); }); }
  rolled() { if (this.has('eelskin')) this.rolling = new Set(); if (this.has('mothwing')) this.moths = new Set(); }
  skill(id) { // game.js calls this before the light is paid, so the price is read a moment later
    const G = this.G; if (this.glass === 'rose') this.pay = G.save.lt; if (this.has('bellchip') && ++this.rang >= 3) { this.rang = 0; const p = G.a.pos; G.after(.30, () => { G.snd.play('ring', .9); for (const k of [0, .09, .18]) G.after(k, () => G.fx.decal('wave', p.x, p.y, 1, { life: .5, grow: [.4, 4.2], c: [.60, .92, .78, .9], fade: .01 })); G.shake(.2); this.near(4.2, f => { this.strike(f, G.atk * .4, { x: f.a.pos.x - p.x, y: f.a.pos.y - p.y }, 1.5, 1); if (!f.dead) f.stun?.(1.5); }); }); }
  }
  heal(h) { const G = this.G, s = G.save, n = Math.min(Math.round(h), G.maxHp - s.hp); if (n <= 0 || G.a.dead) return; s.hp += n; G.ui.number(G.a.shown('head', V(0, 0, .2)), `+${Math.round(n)}`, 'heal'); G.snd.play('heal', .5); }
  // ---------- one step ----------
  tick(dt) {
    const G = this.G, a = G.a, s = G.save, m = a.act, sp = Math.hypot(a.vel.x, a.vel.y); this.cold = Math.max(0, this.cold - dt); this.saved = Math.max(0, this.saved - dt); this.thrown = Math.max(0, this.thrown - dt); if (this.fast) this.holds(); if (this.slack > 0 && (this.slack -= dt) <= 0 && this.has('driftknot') && G.playing && !G.film) { const c = a.shown('hips'); G.fx.one(c.x, c.y - .2, c.z, { shape: RING, c: [.94, .80, .54], s: .5, s1: .12, ease: 1, life: .24 }); } if (!G.playing || a.dead || G.film) { this.dim = G.dark || 0; return; }
    if (this.has('sealamp')) this.sea(dt); else this.wet = 0; if (this.glass === 'lampglass') this.beacon(dt); this.dim = G.dark || 0;
    this.look = (this.look || 0) - dt; if (this.look < 0) { this.look = .2; let n = 0; if (this.has('duelcollar')) for (const f of G.foes) if (!f.dead && !f.hidden && !f.ally && !['sleep', 'idle', 'home'].includes(f.st) && Math.hypot(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y) < 11) n++; this.duel = n === 1; }
    if (this.moths) { if (m?.name !== 'roll') this.moths = null; else this.near(.8, f => { if (this.moths.has(f)) return; this.moths.add(f); s.lt = Math.min(G.maxLt, s.lt + 9); const c = f.center(); for (let i = 0; i < 9; i++) G.fx.one(c.x + rr(-.4, .4), c.y, c.z + rr(-.4, .4), { shape: PETAL, c: [1, .88, .62], s: rr(.05, .08), life: rr(.6, 1.1), vx: rr(-1.4, 1.4), vy: rr(-1, 1), vz: rr(.6, 1.8), sway: 1.4, spin: rr(-9, 9) }); G.snd.play('light', .4); }); }
    if (this.pay) { const paid = this.pay - s.lt; this.pay = 0; if (paid > 1) { this.heal(G.maxHp * paid * .006); const c = a.shown('chest'); G.fx.burst(c, 12, { shape: EMBER, c: [1, .46, .54], v: 1.4, up: 1.8, g: -1, s: .07, life: .8, r: .4 }); } }
    if (this.rolling) { if (m?.name !== 'roll') this.rolling = null; else { const c = a.shown('hips'); if (Math.random() < dt * 40) G.fx.one(c.x + rr(-.5, .5), c.y, c.z + rr(-.4, .5), { shape: STREAK, c: [.62, .96, 1], s: .035, s1: .01, w: rr(4, 8), life: .09, rot: rr(0, 6.28) }); this.near(.75, f => { if (this.rolling.has(f)) return; this.rolling.add(f); const p = f.center(); for (let i = 0; i < 7; i++) G.fx.one(p.x + rr(-.5, .5), p.y, p.z + rr(-.6, .6), { shape: STREAK, c: [.70, .97, 1], s: .06, s1: .01, w: rr(5, 11), life: rr(.10, .24), rot: rr(0, 6.28) }); this.strike(f, G.atk * .6, { x: f.a.pos.x - a.pos.x, y: f.a.pos.y - a.pos.y }, 0, 1); if (!f.dead) f.stun?.(1.1); G.snd.play('zip', .7); G.shake(.12); }); } }
    if (this.has('stilt')) { const quiet = sp < .3 && !m; if (quiet) this.still += dt; else if (!m || m.name === 'roll') { this.still = Math.max(0, this.still - dt * (sp > .3 ? 1.6 : 0)); if (!this.still) this.poised = 0; } if (this.still > .8 && !this.poised && G.foes.some(f => !f.dead && f.dist < 14)) { this.poised = 1; this.still = 1.4; G.fx.decal('wave', a.pos.x, a.pos.y, 1, { life: .35, grow: [1.3, .3], c: [.80, .92, 1, .8], fade: .05 }); G.snd.play('wardshot', .4); } if (this.poised && Math.random() < dt * 9) { const c = a.shown(G.arm === 'staff' ? 'wp' : 'haR'); G.fx.one(c.x + rr(-.2, .2), c.y, c.z + rr(-.2, .3), { shape: STAR, c: [.84, .95, 1], s: .16, s1: .02, life: .3, rot: rr(0, 1) }); } }
    if (this.has('ramknot')) { if (sp > 4.6 && m?.name !== 'roll') { this.ran += dt; if (this.ran > .55) { if (this.run <= 0) G.fx.burst({ x: a.pos.x, y: a.pos.y, z: a.pos.z + .1 }, 6, { shape: STREAK, c: [1, .90, .70], v: 4, up: 1, g: 3, s: .04, life: .25 }); this.run = .45; } } else { this.ran = Math.max(0, this.ran - dt * 3); this.run = Math.max(0, this.run - dt); } }
    if (this.low && Math.random() < dt * 26) { const c = a.shown('chest'); G.fx.one(c.x + rr(-.45, .45), c.y + rr(-.2, .2), c.z + rr(-1.1, .6), { shape: EMBER, c: [1, .46, .14], s: rr(.05, .10), s1: 0, life: rr(.4, .8), vz: rr(1, 2.4), sway: .3 }); }
    if (this.glass === 'marsh' && s.lt < G.maxLt) { s.lt = Math.min(G.maxLt, s.lt + dt * (G.fighting ? 2.6 : 6)); if (Math.random() < dt * 3) { const c = a.shown('lt'); G.fx.one(c.x + rr(-.6, .6), c.y, c.z + rr(-.7, .1), { shape: EMBER, c: TINT.marsh, s: .05, s1: .02, life: .6, vz: .8 }); } }
    const k = TINT[this.glass]; if (k) { const c = a.shown('lt'); G.fx.halo(c.x, c.y, c.z - .1, 1.0, k, .42, 3); G.lights.push({ x: a.pos.x, y: a.pos.y, z: a.pos.z + 1, r: 3.4, c: k, i: .22 }); }
  }
  // wet: 1 in the rain, 2 with water round her legs
  sea(dt) {
    const G = this.G, a = G.a, f = G.W.place?.f, deep = f && f.wet !== undefined && !a.on && !a.hop && G.W.place.theme !== 'furnace' && f.wet - a.pos.z > .12; this.sky = (this.sky || 0) - dt; if (this.sky < 0) { this.sky = .5; this.rain = (G.extras?.find(q => q.peek)?.peek?.()?.w?.rain || 0) > .3 ? 1 : 0; } this.wet = deep ? 2 : this.rain ? 1 : 0; if (!this.wet) return;
    const c = a.shown('lt'), k = .85 + .15 * Math.sin(G.time * 5.1); G.fx.halo(c.x, c.y, c.z - .1, 1.15, [.46, .92, .92], .46 * k, 3); G.lights.push({ x: a.pos.x, y: a.pos.y, z: a.pos.z + 1, r: 4.2, c: [.46, .90, .92], i: .30 * k }); if (Math.random() < dt * 9) G.fx.one(c.x + rr(-.16, .16), c.y, c.z + .1, { shape: PUFF, c: [.86, .95, .95], a: .34, add: 0, s: .05, s1: .20, life: rr(.5, .9), vz: rr(.7, 1.3), sway: .5 });
  }
  // the light of the lamp room: wide, and hard to walk into
  beacon(dt) {
    const G = this.G, a = G.a, d = G.dark || 0; if (d > this.dim) G.dark = this.dim + (d - this.dim) * .35; G.lights.push({ x: a.pos.x, y: a.pos.y, z: a.pos.z + 1.6, r: 9, c: TINT.lampglass, i: .42 });
    for (const f of G.foes) { if (f.dead || f.hidden || f.ally || f.D.boss) continue; const x = f.a.pos.x - a.pos.x, y = f.a.pos.y - a.pos.y, m = Math.hypot(x, y); if (m > 6.2) { f.far = 1; continue; } if (!f.far || m > 5 || Math.abs(f.a.pos.z - a.pos.z) > 1.8) continue; f.far = 0; if (f.blindT > G.time) continue; f.blindT = G.time + 9; f.stun?.(1.1); const l = a.shown('lt'), c = f.center(); G.magic?.beam(l.x, l.y, l.z - .2, c.x, c.y - .1, c.z + .3, { w: .34, t: .30, kind: 'light', c: [1, .97, .78], c2: [.92, .74, .36] }); G.fx.one(c.x, c.y - .3, c.z + .4, { shape: STAR, c: [1, .98, .82], s: 1.1, s1: .1, life: .18 }); if (!(this.glare > G.time)) { this.glare = G.time + .3; G.snd.play('light', .6); } }
  }
}

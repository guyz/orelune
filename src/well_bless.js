import * as T from '../vendor/three.module.js';
import { GIFTS, GIFT } from './well_gifts.js';
import { SOFT, PUFF, EMBER, STREAK, RING, STAR } from './fx.js';
// What the twelve blessings of the Well do in a fight. While a run lasts they sit between Ara and the game: her blows, skills, steps and wounds pass through here.
const PI = Math.PI, TAU = PI * 2, hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pct = x => `${Math.round(x * 100)}`, W3 = ['no', 'one', 'two', 'three', 'four', 'five'];
// a blessing can be found three times; each time it grows. The numbers of the first time are those of well_gifts.js
const G0 = GIFT, UP = {
  longwick: [[G0.longwick.cost, .5, .38], v => `Skills cost ${v < .4 ? 'much less than half' : v < .6 ? 'half as much' : 'a third less'} light.`],
  hungryflame: [[G0.hungryflame.heal, .10, .14], v => `Every foe that falls gives you back ${pct(v)} percent of your health.`],
  emberheel: [[G0.emberheel.burn, .95, 1.35], (v, n) => `A roll leaves a line of fire that burns ${['', 'hotter ', 'far hotter '][n]}for ${W3[2 + n + 1]} seconds.`],
  coldhand: [[G0.coldhand.freeze, 3, 4], v => `A foe that strikes you freezes for ${W3[v] || v} seconds.`],
  secondwick: [[G0.secondwick.keep, .6, 1], v => v === 1 ? 'Once on each floor, a blow that would end you heals you fully instead.' : `Once on each floor, a blow that would end you leaves you ${v < .5 ? 'a third' : 'more than half'} of your health.`],
  glassarm: [[[G0.glassarm.attack, G0.glassarm.harm], [1.85, 1.35], [2.2, 1.45]], v => `You strike ${pct(v[0] - 1)} percent harder and are hurt ${pct(v[1] - 1)} percent more.`],
  farlight: [[G0.farlight.reach, 1.6, 1.9], v => `Skills reach ${v < 1.5 ? 'a third' : v < 1.8 ? 'more than half' : 'nearly twice as far, as if a whole room were'} ${v < 1.8 ? 'further' : 'close by'} and hold foes longer.`],
  quietfeet: [[G0.quietfeet.first, 4, 5], v => `Foes notice you late, and the first blow on each of them hits ${W3[v]} times as hard.`],
  keptcircle: [[[G0.keptcircle.wide, G0.keptcircle.burn], [3.2, 1.15], [3.8, 1.6]], (v, n) => `Two seconds without a step draw a ${['ring', 'wide ring', 'very wide ring'][n]} of light that burns every foe inside.`],
  twinshadow: [[G0.twinshadow.every, 4, 3], v => `Your shadow strikes every ${{ 5: 'fifth', 4: 'fourth', 3: 'third' }[v]} blow a second time.`],
  stonecoat: [[G0.stonecoat.hits, 2, 3], v => v === 1 ? 'The first hit in every room does no harm.' : `The first ${W3[v]} hits in every room do no harm.`],
  tollbell: [[[G0.tollbell.coin, G0.tollbell.mend], [2.5, 3], [3, 5]], v => `Foes drop ${v[0] === 2 ? 'twice' : v[0] === 3 ? 'three times' : 'more than twice'} the coins, and each coin you pick up mends ${v[1]} health.`],
};
UP.farlight[1] = v => v < 1.5 ? G0.farlight.text : v < 1.8 ? 'Skills reach more than half again as far and hold foes longer.' : 'Skills reach almost twice as far and hold foes much longer.';
const GOLD = [1, .80, .40], ICE = [.62, .86, 1];
export class Bless {
  constructor(G) { this.G = G; this.held = {}; this.on = 0; this.stones = []; this.cold = 0; this.still = 0; this.blows = 0; }
  rank(id) { return this.on ? this.held[id] || 0 : 0; } v(id) { return UP[id][0][this.held[id] - 1]; }
  // how it stands on the card or in the list, at a given strength
  card(id, n = 1) { const q = GIFT[id]; return { id: n > 1 ? id + n : id, base: id, icon: q.icon, name: n > 1 ? `${q.name} ${['', '', 'II', 'III'][n]}` : q.name, text: n > 1 ? UP[id][1](UP[id][0][n - 1], n - 1) : q.text }; }
  list() { return Object.entries(this.held).map(([id, n]) => this.card(id, n)); }
  offer(rnd, n = 3) { const L = GIFTS.filter(q => (this.held[q.id] || 0) < 3).map(q => q.id), out = []; while (out.length < n && L.length) out.push(L.splice(rnd() * L.length | 0, 1)[0]); return out.map(id => this.card(id, (this.held[id] || 0) + 1)); }
  add(card) { const id = String(card).replace(/\d$/, ''); if (!GIFT[id]) return; this.held[id] = Math.min(3, (this.held[id] || 0) + 1); this.floor(); this.show(id); }
  show(id) { const G = this.G, p = G.a.pos, X = G.magic; X?.mark('sigil', p.x, p.y, 2.2, { t: 1.8 }); X?.play('healswirl', p.x, p.y, p.z, { s: 1.8, t: 1.1, c: GOLD }); X?.light(p.x, p.y, p.z + 1.4, 7, [1, .8, .45], 1.4, 1); G.snd.play('sp_bloom', .8); G.ui.toast(this.card(id, this.held[id]).name, id); }
  // ---------- between her and the game ----------
  start(held = {}) {
    this.held = Object.fromEntries(Object.entries(held).filter(([k, n]) => GIFT[k] && n > 0).map(([k, n]) => [k, Math.min(3, n)])); if (this.on) { this.floor(); return; } this.on = 1; const G = this.G, me = this, was = this.was = {}, wrap = (n, fn) => { was[n] = Object.getOwnPropertyDescriptor(G, n) || null; const old = G[n]; G[n] = fn(typeof old === 'function' ? old.bind(G) : old); };
    wrap('worn', f => (n, none) => { let v = f(n, none); if (n === 'cost' && me.rank('longwick')) v = (v ?? 1) * me.v('longwick'); return v; });
    was.atk = Object.getOwnPropertyDescriptor(G, 'atk') || null; const get = (() => { for (let o = Object.getPrototypeOf(G); o; o = Object.getPrototypeOf(o)) { const d = Object.getOwnPropertyDescriptor(o, 'atk'); if (d) return d.get; } })(); if (get) Object.defineProperty(G, 'atk', { configurable: true, get() { return get.call(G) * (me.rank('glassarm') ? me.v('glassarm')[0] : 1) * (me.boost || 1); } });
    wrap('skill', f => i => { const c0 = G.save.lt; f(i); const used = c0 - G.save.lt; if (used > .5) me.cast(used); });
    wrap('hit', f => (q, k, dir, kb, poise, o = {}) => { if (q.dead) return; const n0 = q.hp; me.deep = (me.deep || 0) + 1; try { f(q, k, dir, kb, poise, o); } finally { me.deep--; } if (!o.worn && !o.well && q.hp < n0) me.struck(q, k, dir, kb, poise, o, n0 - Math.max(0, q.hp)); });
    wrap('harm', f => (d, dir, kb, o = {}) => { const a = G.a; if (a.inv <= 0 && !a.dead && !G.cine && !G.ui.talking && me.coat > 0 && G.playing) { me.block(dir); a.inv = .7; return true; } const land = f(me.rank('glassarm') ? d * me.v('glassarm')[1] : d, dir, kb, o); if (land && !o.ground) me.hurt(dir); return land; });
    wrap('fall', f => () => { if (me.rank('secondwick') && !me.spent) { me.save(); return; } f(); });
    wrap('dawn', f => (x, y, R, k) => f(x, y, R * (me.rank('farlight') && k ? me.v('farlight') : 1), k));
    wrap('shoot', f => o => { if (!o.foe && me.rank('farlight')) { o = { ...o, life: (o.life || 1) * me.v('farlight'), r: (o.r || .3) * 1.15 }; } return f(o); });
    wrap('loot', f => (kind, x, y, n = 1, z) => f(kind, x, y, kind === 'coin' ? Math.round(n * (me.purse || 1) * (me.rank('tollbell') ? me.v('tollbell')[0] : 1)) : n, z));
    wrap('take', f => (p, quiet) => { const live = G.picks.includes(p), c0 = G.save.coins; f(p, quiet); if (live && !quiet && p.kind === 'coin' && me.rank('tollbell')) me.toll(Math.max(1, G.save.coins - c0)); });
    wrap('roll', f => (x, y) => { const t0 = G.a.rollAt, r = f(x, y); if (G.a.act?.name === 'roll' && G.a.rollAt !== t0) me.heel = { x: G.a.pos.x, y: G.a.pos.y }; return r; });
    G.weighs = (f, d, dir, kb, poise, o) => this.weigh(f, d, o); this.floor();
  }
  stop() { if (!this.on) return; this.on = 0; const G = this.G; for (const [n, d] of Object.entries(this.was)) { delete G[n]; if (d) Object.defineProperty(G, n, d); } G.weighs = null; this.held = {}; this.boost = this.purse = 0; this.leave(); }
  // a new floor: what may happen once a floor may happen again
  floor() { this.spent = 0; this.coat = this.rank('stonecoat') ? this.v('stonecoat') : 0; this.dress(); this.drawn = 0; this.still = 0; this.unring(); }
  // the ring of the kept circle goes out within half a second (a mark's own stop lets the last third of its time run on)
  unring() { const q = this.ring; this.ring = null; if (!q?.on) return; const m = this.G.magic?.marks?.find(m => m.on && m.k === 6 && m.x === q.x && m.y === q.y && m.r === q.r); if (m) { m.t = 1.7; m.age = 1.2; } else q.stop?.(); }
  leave() { for (const m of this.stones) { this.G.S.remove(m); } this.stones.length = 0; this.unring(); this.heel = null; }
  dress() { const G = this.G, n = this.coat * 2; while (this.stones.length > n) G.S.remove(this.stones.pop()); if (!G.kit?.rock1 && !G.W.kit.rock1) return; while (this.stones.length < n) { const m = G.W.piece(['rock1', 'rock2', 'rock3'][this.stones.length % 3]); m.scale.setScalar(.20); G.S.add(m); this.stones.push(m); } }
  // ---------- what each does ----------
  cast(used) { // long wick: the light that was not spent flies back to the wick
    const G = this.G, X = G.magic; if (this.rank('longwick')) { const back = used * (1 / this.v('longwick') - 1), a = G.a, w = a.shown('wp'); G.ui.number(a.shown('head', new T.Vector3(0, 0, .3)), `${Math.max(1, Math.round(back))} light kept`, 'dodge'); for (let i = 0; i < 10; i++) { const q = i / 10 * TAU; G.fx.one(w.x + Math.cos(q) * .9, w.y + Math.sin(q) * .6, w.z + rr(-.2, .5), { shape: EMBER, c: GOLD, s: .07, s1: .01, life: .4, vx: -Math.cos(q) * 2.2, vy: -Math.sin(q) * 1.4, vz: .3 }); } X?.light(w.x, w.y, w.z, 4, GOLD, .9, .4); }
    if (this.rank('farlight')) { this.farT = G.time; this.farHit = new Set(); const p = G.a.pos; G.fx.decal('wave', p.x, p.y, 1, { life: .55, grow: [2, 2 + 3 * this.v('farlight')], c: [1, .88, .6, .55], fade: .01, z: p.z }); }
  }
  weigh(f, d, o = {}) { // quiet feet: the first blow on somebody who has not been struck yet
    if (o?.well || f.prop || f.first || o?.worn) return d; f.first = 1; if (!this.rank('quietfeet')) return d; const G = this.G, c = f.center(), m = f.D.boss ? 1 + (this.v('quietfeet') - 1) * .5 : this.v('quietfeet'); G.magic?.play('slashwide', c.x, c.y, c.z, { s: 1.5, rot: rr(-.6, .6), c: [.86, .94, 1], c2: [.30, .34, .62] }); G.ui.number({ x: c.x, y: c.y, z: c.z + .7 }, 'Out of nowhere', 'dodge'); G.snd.play('crit'); G.stop = Math.max(G.stop, .08); return d * m;
  }
  struck(f, k, dir, kb, poise, o, dmg) {
    const G = this.G, a = G.a, X = G.magic, c = f.center(); if (this.rank('glassarm') && Math.random() < .5) { X?.play('glassbreak', c.x, c.y, c.z, { s: .55 + .12 * this.rank('glassarm'), t: .28, c: [1, .62, .56] }); }
    if (!o.free && this.rank('twinshadow') && ++this.blows >= this.v('twinshadow')) { this.blows = 0; const p = a.pos, y = a.yaw, s = Math.sin(y + PI / 2), cc = -Math.cos(y + PI / 2), side = Math.random() < .5 ? 1 : -1, sx = p.x + s * .9 * side, sy = p.y + cc * .9 * side; X?.play('smoke', sx, sy, p.z + 1.1, { s: 1.1, t: .6, c: [.20, .16, .36], c2: [.05, .04, .12] }); G.after(.16, () => { if (f.dead || !this.on) return; const q = f.center(); X?.arc({ x: sx, y: sy, z: p.z + 1.1, yaw: Math.atan2(q.x - sx, -(q.y - sy)), tilt: -.4 * side, r: 2.1, w: .9, a0: 1.4 * side, a1: -1.4 * side, t: .3, kind: 'ink' }); G.snd.play('ghost', .8); G.hit(f, dmg / G.atk * GIFT.twinshadow.share, dir, kb * .6, poise, { soft: 1, free: 1, worn: 1, crit: -1, well: 1 }); }); }
    if (o.free && this.rank('farlight') && G.time - (this.farT ?? -9) < 4 && (this.deep || 0) < 1) { this.farHit.add(f); if (f.st === 'stagger' && !f.farS) { f.farS = 1; f.stT *= this.v('farlight'); G.after(1, () => { f.farS = 0; }); } const R = Math.max(3, hyp(f.a.pos.x - a.pos.x, f.a.pos.y - a.pos.y)) * this.v('farlight'), y0 = Math.atan2(f.a.pos.y - a.pos.y, f.a.pos.x - a.pos.x); let t = null, m = 1e9; for (const q of G.foes) { if (q.dead || q.hidden || q === f || this.farHit.has(q)) continue; const x = q.a.pos.x - a.pos.x, y = q.a.pos.y - a.pos.y, d = hyp(x, y), w = Math.abs(Math.atan2(Math.sin(Math.atan2(y, x) - y0), Math.cos(Math.atan2(y, x) - y0))); if (d > R || w > .75 || Math.abs(q.a.pos.z - a.pos.z) > 1.6) continue; if (d + w * 2 < m) { m = d + w * 2; t = q; } }
      if (t) { this.farHit.add(t); const q = t.center(); X?.beam(c.x, c.y, c.z, q.x, q.y, q.z, { w: .3, t: .3, kind: 'light' }); G.after(.09, () => { if (!t.dead && this.on) G.hit(t, k, { x: q.x - c.x, y: q.y - c.y }, kb, poise, { ...o, soft: 1, worn: 1, well: 1 }); }); } }
  }
  slain(f) { // hungry flame: what is left of a foe comes to her as warmth
    if (!this.rank('hungryflame') || f.prop) return; const G = this.G, a = G.a, c = f.center(), h = Math.max(1, Math.round(G.maxHp * this.v('hungryflame'))), give = () => { if (a.dead || !this.on) return; G.save.hp = Math.min(G.maxHp, G.save.hp + h); G.ui.number(a.shown('head', new T.Vector3(0, 0, .2)), `+${h}`, 'heal'); G.snd.play('heal', .6); }; if (G.magic) G.magic.swarm(6, { from: [c.x, c.y, c.z], to: () => a.shown('chest').toArray(), t: .7, gap: .04, kind: 'spark', c: [1, .42, .22], done: give }); else give();
  }
  hurt(dir) { // cold hand: whoever struck her stands in ice
    if (!this.rank('coldhand') || this.cold > 0) return; const G = this.G, p = G.a.pos, L = G.foes.filter(f => !f.dead && !f.hidden && !f.prop), l = hyp(dir.x, dir.y) || 1, at = { x: p.x - dir.x, y: p.y - dir.y }; let t = null, m = 3.4; for (const f of L) { const d = Math.min(hyp(f.a.pos.x - at.x, f.a.pos.y - at.y), hyp(f.a.pos.x - p.x, f.a.pos.y - p.y) + (dir.x / l * (f.a.pos.x - p.x) + dir.y / l * (f.a.pos.y - p.y) > 0 ? 2 : 0)) - f.a.r; if (d < m) { m = d; t = f; } } if (!t) return; this.cold = GIFT.coldhand.wait; const s = this.v('coldhand'), q = t.a.pos, X = G.magic;
    X?.play('frostburst', q.x, q.y, q.z + 1, { s: 1.4 }); X?.shards(q.x, q.y, q.z, { n: 10, r: .5 + t.a.r, h: 1.3, t: s, kind: 'ice', out: .3 }); X?.mark('frost', q.x, q.y, 1.5 + t.a.r, { t: s + 1 }); X?.status(t, 'frozen', s); G.snd.play('sp_iceform'); if (t.D.boss) t.chill = G.time + s; else { t.stun(s); if (t.st === 'stagger') t.stT = Math.max(t.stT || 0, s); } G.ui.number(t.center(), 'Frozen', 'dodge');
  }
  block(dir) { // stone coat: a stone takes the blow
    const G = this.G, a = G.a, c = a.shown('chest'), X = G.magic; this.coat--; this.dress(); for (let i = 0; i < 8; i++) X?.chip(c.x, c.y, c.z, { s: rr(.06, .16), v: rr(2, 4), up: rr(2, 4), k: 2, c: [.50, .48, .54], floor: a.pos.z }); G.fx.one(c.x, c.y, c.z, { shape: RING, c: [.82, .80, .86], s: .3, s1: 1.7, ease: 1, life: .25 }); X?.play('dustring', a.pos.x, a.pos.y, a.pos.z + .05, { s: 1.2, t: .4 }); G.ui.number(a.shown('head', new T.Vector3(0, 0, .2)), 'Stone holds', 'dodge'); G.snd.play('block'); G.shake(.3); G.stop = Math.max(G.stop, .06); a.kb.set(dir.x / (hyp(dir.x, dir.y) || 1) * 2.4, dir.y / (hyp(dir.x, dir.y) || 1) * 2.4, 0); G.fightT = 5;
  }
  save() { // second wick: the lantern lights itself once more
    const G = this.G, a = G.a, p = a.pos, X = G.magic; this.spent = 1; G.save.hp = Math.max(1, Math.round(G.maxHp * this.v('secondwick'))); a.inv = 2.2; X?.pillar(p.x, p.y, p.z, { r: 1.1, h: 7, t: 1.3, kind: 'light' }); X?.wave(p.x, p.y, p.z, { r1: 6, h: 1.8, t: .8, kind: 'fire' }); X?.play('blossom', p.x, p.y, p.z + 1.2, { s: 2.6 }); X?.light(p.x, p.y, p.z + 1.5, 11, GOLD, 2, 1.2); X?.slow?.(.35, .7); G.shake(.6); G.snd.play('sp_great'); G.snd.play('fire'); G.ui.toast('The second wick burns', 'secondwick'); for (const f of [...G.foes]) if (!f.dead && !f.prop) { const x = f.a.pos.x - p.x, y = f.a.pos.y - p.y, d = hyp(x, y) || 1; if (d < 6 && !f.D.boss) { f.a.kb.set(x / d * 12, y / d * 12, 0); f.stun(1.6); } } for (const s of [...G.shots]) if (s.foe) G.kill(s, true);
  }
  toll(n) { const G = this.G, a = G.a, h = Math.min(60, n * this.v('tollbell')[1]); if (G.save.hp < G.maxHp) { G.save.hp = Math.min(G.maxHp, G.save.hp + h); G.ui.number(a.shown('head', new T.Vector3(0, 0, .2)), `+${h}`, 'heal'); } G.snd.play('ring', .25); const p = a.pos; G.fx.decal('wave', p.x, p.y, 1, { life: .5, grow: [.2, 1.5], c: [1, .84, .42, .6], fade: .01, z: p.z }); }
  tick(dt, haz) {
    if (!this.on) return; const G = this.G, a = G.a, p = a.pos, X = G.magic; this.cold = Math.max(0, this.cold - dt); this.stones.forEach((m, i) => { const q = G.time * 1.5 + i / this.stones.length * TAU; m.position.set(p.x + Math.cos(q) * .95, p.y + Math.sin(q) * .95, p.z + .75 + .22 * Math.sin(G.time * 2.3 + i * 2)); m.rotation.set(q, q * .7, i); m.visible = !a.dead; });
    if (this.rank('emberheel') && a.act?.name === 'roll') { const h = this.heel; if (h && hyp(p.x - h.x, p.y - h.y) > .62) { h.x = p.x; h.y = p.y; haz.add(p.x, p.y, p.z, { life: GIFT.emberheel.time + this.rank('emberheel') - 1, r: GIFT.emberheel.wide * .62, burn: this.v('emberheel'), lamp: Math.random() < .5 ? 1 : 0, by: 'ara' }); if (Math.random() < .5) G.snd.play('fire', .25); } }
    if (this.rank('keptcircle')) { const v = hyp(a.want.x, a.want.y), on = v < .4 && !a.hop && !a.dead && a.act?.name !== 'roll'; this.still = on ? this.still + dt : 0; if (on && this.still > .5 && this.still < GIFT.keptcircle.still && Math.random() < dt * 20) { const q = rr(0, TAU), [R] = this.v('keptcircle'); G.fx.one(p.x + Math.cos(q) * R, p.y + Math.sin(q) * R, p.z + .1, { shape: EMBER, c: GOLD, s: .06, s1: 0, life: .8, vz: .6 }); }
      if (this.still >= GIFT.keptcircle.still) { const [R, burn] = this.v('keptcircle'); if (!this.ring?.on || !this.lit) { this.lit = 1; this.at = { x: p.x, y: p.y }; this.ring = X?.mark('sigil', p.x, p.y, R, { t: 600, spin: .3 }); X?.wave(p.x, p.y, p.z, { r0: .4, r1: R, h: .8, t: .5, kind: 'light' }); G.snd.play('sp_lightring', .7); this.beat = 0; } G.lights.push({ x: p.x, y: p.y, z: p.z + .5, r: R * 2, c: [1, .82, .46], i: .8 }); if (Math.random() < dt * 30) { const q = rr(0, TAU); G.fx.one(p.x + Math.cos(q) * R * .97, p.y + Math.sin(q) * R * .97, p.z + .05, { shape: EMBER, c: GOLD, s: rr(.05, .11), s1: 0, life: .9, vz: rr(.8, 1.8) }); } if ((this.beat -= dt) <= 0) { this.beat = .5; for (const f of [...G.foes]) if (!f.dead && !f.hidden && hyp(f.a.pos.x - p.x, f.a.pos.y - p.y) < R + f.a.r && Math.abs(f.a.pos.z - p.z) < 1.4) { const c = f.center(); X?.play('flame', c.x, c.y, f.a.pos.z, { s: .9, t: .4 }); G.hit(f, burn * .5, { x: f.a.pos.x - p.x, y: f.a.pos.y - p.y }, .8, .3, { soft: 1, free: 1, worn: 1, crit: -1, well: 1 }); } } }
      else if (this.lit) { this.lit = 0; this.unring(); } }
    if (this.rank('glassarm') && Math.random() < dt * 5) { const w = a.shown('wp', new T.Vector3(rr(-.1, .1), 0, rr(.2, .9))); G.fx.one(w.x, w.y, w.z, { shape: STAR, c: [1, .66, .60], s: .12, s1: .02, life: .35, rot: rr(0, 1) }); }
    if (this.rank('quietfeet') && hyp(a.vel.x, a.vel.y) > 2 && Math.random() < dt * 10) G.fx.one(p.x + rr(-.2, .2), p.y, p.z + .1, { shape: SOFT, c: [.34, .38, .62], a: .5, add: 0, s: .16, s1: .4, life: .7, vz: .25 }); void PUFF; void STREAK; void ICE; void clamp;
  }
}

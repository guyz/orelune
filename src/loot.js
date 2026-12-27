// Finds: what falls from foes and lies in chests, what Ara has in her bag and wears on her body, and what a whole set does in a fight.
// The tables and sums are in loot_table.js. This file wraps the calls of game.js, gear.js and items.js from the outside, like items.js does.
import { WEAPON, KINDS } from './armory.js';
import { levelOf } from './levels.js';
import { SLOTS5, SETS, RARE, BAG, CHANCE, NAMES, roll, unique, wonder, again, againCost, tally, mightOf, gain, armOf, versionOf, shareOf, tough, bite, nameOf, baseName, modelOf, dyeOf, scrapOf, priceOf, raiseCost, raised, outfitFor } from './loot_table.js';
import { STREAK, RING, STAR, EMBER, PUFF } from './fx.js';
import { nip } from './skills_climb.js';
import { UNI } from './uniques.js';
import { Deeds } from './deeds.js';
import { fault } from './safe.js';
const up = (o, k) => { for (let p = o; p; p = Object.getPrototypeOf(p)) { const d = Object.getOwnPropertyDescriptor(p, k); if (d) return d.get || null; } return null; }; // the getter of a property, wherever it stands
const rr = (a, b) => a + (b - a) * Math.random(), hyp = Math.hypot, TAU = Math.PI * 2;
const TRADE = { pella: 4, haddy: 5, hesk: 4, tamsin: 5, vesper: 5 }; // how many pieces hang at a trader's
export const upTo = g => g > .004 ? `+${Math.max(1, Math.round(g * 100))}%` : g < -.004 ? `\u2212${Math.max(1, Math.round(-g * 100))}%` : '0%';

export class Finds {
  constructor(G) {
    this.G = G; this.rev = 0; this.lying = new Set(); this.news = []; this.t = 0; this.blows = 0; this.casts = 0; this.rimeAt = 0; this.moonT = 0; this.coalT = 0; this.after = 0; this.D = new Deeds(this); for (const id in G.SKILL || {}) NAMES[id] = G.SKILL[id].name; this.wrap(); if (G.playing) { this.settle(G.save); this.heirs(G.save); }
  }
  get s() { return this.G.save; }
  // ---------- everything she wears, added up once and kept until something changes ----------
  get T() {
    const s = this.s, k = `${this.rev}|${s.arm}|${s.model?.[s.arm]}|${s.lvl}`; if (this.key !== k || this.of !== s) { this.key = k; this.of = s; this.sum = tally(s.on, armOf(s)); this.share = shareOf(this.sum.guard, s.lvl); const c = this.count = {}; for (const id in this.sum.sets) c[id] = this.sum.sets[id]; } return this.sum;
  }
  changed() { this.rev++; const G = this.G, s = this.s; s.hp = Math.min(s.hp, G.maxHp); s.lt = Math.min(s.lt, G.maxLt); G.store(); }
  four(id) { return this.T.four.includes(id); }
  get might() { return Math.round(mightOf(this.s) * 2.2); }
  gain(it) { return gain(this.s, it); }
  // ---------- a journey that began before there were finds, and one that starts later in the story ----------
  settle(s) {
    if (!s || s.loot) return; const l = s.look ||= {}, O = this.G.hero3d?.options, col = k => { const id = l[k]; return id && id !== 'own' ? O?.[k]?.find(q => q.id === id)?.col || null : null; }; s.loot = 1; s.bag ||= []; s.edge ||= {}; s.scrap ||= 0;
    if (s.lvl > 1 || s.stage > 0) { const set = SETS[l.outfit] ? l.outfit : 'warden', o = outfitFor(s, set, [col('dye1'), col('dye2')]); s.on = o.on; for (const k of SLOTS5) if (s.on[k]) s.on[k].i = ++s.finds; /* what she looked like stays: a hat, and a cloak where she had none, wait in the bag */ for (const k of ['head', 'cloak']) if (k === 'head' || !['hunter', 'keeper', 'mountain', 'court'].includes(set)) { s.on[k].new = 1; delete s.on[k].d; s.bag.push(s.on[k]); delete s.on[k]; } for (const id of s.own || []) { const v = versionOf(s, id); if (v.l < s.lvl - 1) s.edge[id] = { ...v, i: ++s.finds, l: s.lvl - 1, r: Math.max(1, v.r) }; } }
    else { s.on = {}; const S = SETS[s.calling] || SETS.warden; s.bag.push({ ...roll({ lvl: 1, plus: 0, r: 0, slot: 'boots', set: S.id }), i: ++s.finds, c: 0, new: 1 }); }
    l.outfit = 'plain'; delete l.own; this.rev++;
  }
  // great foes that fell before they left anything of their own: what they would have left waits in the bag
  heirs(s) {
    if (!s || s.beaten || !s.bag) return; s.beaten = {}; const WON = { hollow: s.boss || s.stage >= 5, varrow: s.climb?.lord, salamander: s.wilds?.flame, unfinished: s.wilds?.glass, fathom: s.coast?.fathom, maelis: (s.night?.qs || 0) >= 2 || s.stage >= 23 }; let n = 0;
    for (const k in WON) { const u = WON[k] && Object.values(UNI).find(q => q.foe === k)?.id; if (!u) continue; s.beaten[k] = 1; (s.found ||= {})[u] = 1; const it = unique({ lvl: s.lvl, plus: 0, u, know: s.know, arms: s.arms }); it.i = ++s.finds; it.new = 1; s.bag.push(it); this.G.ui.better?.(it); n++; } this.rev++; return n;
  }
  born() { const s = this.s; if (!s.loot || s.lvl > 1 || s.kills || Object.keys(s.on).length) return; s.bag = []; s.loot = 0; this.settle(s); this.changed(); if (s.bag[0]) this.G.ui.better?.(s.bag[0]); } // her calling is chosen after the journey has begun
  // ---------- what the figure wears. look_hero.js asks ----------
  shown(bare) { const s = this.s, o = {}; if (!s?.loot) return null; for (const k of SLOTS5) { const it = s.on?.[k], id = it && modelOf(it); if (id && !(k === 'head' && (bare || s.nohat))) { const [d1, d2] = dyeOf(it); o[k] = { id, d1: d1 || undefined, d2: d2 || undefined }; } } return o; }
  dress(now) { // the figure changes when what she wears has changed
    const G = this.G, k = JSON.stringify(this.shown()); if (k === this.worn8 && this.wornOf === this.s && !now) return; if (!G.hero3d?.wear || G.film || G.ui.booth) return; this.worn8 = k; this.wornOf = this.s; Promise.resolve(G.hero3d.wear(this.s.look)).then(() => this.seen?.()).catch(() => 0);
  }
  // ---------- hands ----------
  add(it) { const s = this.s; it.i = ++s.finds; it.new = 1; s.bag.push(it); let out = null; if (s.bag.length > BAG) { out = [...s.bag].filter(q => q !== it && !q.keep).sort((a, b) => a.r - b.r || this.gain(a) - this.gain(b))[0] || it; s.bag.splice(s.bag.indexOf(out), 1); s.scrap += scrapOf(out); } return out; }
  got(it, quiet) { // a find goes into the bag, and she is told when it is better than what she wears
    const G = this.G, out = this.add(it); if (it.u && !quiet) { this.G.after(.3, () => G.ui.title(nameOf(it), `Unique ${it.s === 'arm' ? (KINDS[WEAPON[it.b]?.kind]?.short || 'weapon').toLowerCase() : { head: 'headpiece', cloak: 'cloak', coat: 'coat', gloves: 'gloves', boots: 'boots' }[it.s]}`)); G.snd.play('it_rare') || G.snd.play('quest'); const c = G.a.shown('chest'); G.fx.burst(c, 26, { shape: STAR, c: [.36, .92, .80], v: 3.4, up: 2.6, g: .4, s: .07, life: 1.1 }); G.fx.decal('wave', G.a.pos.x, G.a.pos.y, 1, { life: .8, grow: [.4, 3.4], c: [.36, .92, .80, .9], fade: .01 }); } if (!quiet) { const g = this.gain(it), arm = it.s === 'arm' ? WEAPON[it.b].kind : null, use = !arm || G.save.arms.includes(arm); if (use && g > .004 && G.ui.better) G.ui.better(it, g); else G.ui.toast(nameOf(it), arm || 'worn', RARE[it.r].c); if (out && out !== it && !this.told) { this.told = 1; G.ui.toast('The bag is full. The plainest piece was taken apart'); } if (it.r > 1) G.snd.play(it.r > 2 ? 'quest' : 'equip'); } this.changed();
  }
  item(i) { const s = this.s; return s.bag.find(q => q.i === i) || SLOTS5.map(k => s.on[k]).find(q => q?.i === i) || Object.values(s.edge).find(q => q.i === i) || null; }
  wears(it) { const s = this.s; return it.s === 'arm' ? s.edge[it.b] === it : s.on[it.s] === it; }
  put(it) { // she puts it on. What she wore goes into the bag
    const G = this.G, s = this.s, n = s.bag.indexOf(it); if (n < 0) return false; s.bag.splice(n, 1); delete it.new;
    if (it.s === 'arm') { const id = it.b, [k, m] = id.split(/_(.+)/), had = s.own.includes(id), old = s.edge[id] || had && { ...versionOf(s, id), i: ++s.finds, t: s.temper?.[id] || 0, keep: 1 /* it was given to her: never scrap */ }; if (old) s.bag.splice(n, 0, old); s.edge[id] = it; (s.temper ||= {})[id] = it.t || 0; if (!had) G.own(id, true); this.changed(); s.model[k] = m; G.arms?.model?.(k, m); if (s.arm !== k && !G.a.act) G.wield(k); }
    else { const old = s.on[it.s]; if (old) s.bag.splice(n, 0, old); s.on[it.s] = it; this.changed(); this.glint(it); }
    G.snd.play('equip'); this.dress(); return true;
  }
  off(k) { const s = this.s, it = s.on[k]; if (!it) return; if (s.bag.length >= BAG) { this.G.ui.toast('The bag is full'); this.G.snd.play('no'); return; } delete s.on[k]; s.bag.push(it); this.G.snd.play('equip'); this.changed(); this.dress(); }
  best() { let n = 0; for (let round = 0; round < 3; round++) { let any = 0; for (const it of [...this.s.bag]) if (this.s.bag.includes(it) && (it.s !== 'arm' || WEAPON[it.b].kind === this.s.arm) && this.gain(it) > .004) { this.put(it); any++; } n += any; if (!any) break; } return n; }
  apart(L) { const s = this.s; let n = 0; for (const it of [].concat(L)) { const i = s.bag.indexOf(it); if (it.keep) continue; if (i >= 0) s.bag.splice(i, 1); else if (this.spare(it)) { delete s.edge[it.b]; delete s.temper?.[it.b]; s.own.splice(s.own.indexOf(it.b), 1); } else continue; n += scrapOf(it); } if (!n) return 0; n = Math.round(n * (1 + this.T.scrap)); s.scrap += n; this.G.snd.play('clank'); this.changed(); return n; }
  used(it) { const w = it.s === 'arm' && WEAPON[it.b], s = this.s; return w ? s.model?.[w.kind] === w.id && (s.edge[it.b] ? s.edge[it.b] === it : it.q === undefined && !s.bag.includes(it)) : this.wears(it); } // she wears it, or it is the weapon she takes of its kind
  spare(it) { return it.s === 'arm' && this.s.edge[it.b] === it && !this.used(it) && !it.keep && it.q !== undefined; } // a found weapon that hangs on the wall: it may become scrap like a find in the bag. What was given to her may not
  poor() { return this.s.bag.filter(it => it.r < 2 && !it.keep && this.gain(it) <= .004 && (it.s !== 'arm' || this.s.arms?.includes(WEAPON[it.b]?.kind))); } // what a hero no longer needs
  raise(it) { const s = this.s, c = raiseCost(it, s.lvl); if (!c || c.scrap > s.scrap || c.coins > s.coins) { this.G.snd.play('no'); return false; } s.scrap -= c.scrap; s.coins -= c.coins; if (it.s === 'arm' && !s.edge[it.b] && s.own.includes(it.b)) { it.i = ++s.finds; it.keep = 1; it.t = s.temper?.[it.b] || 0; s.edge[it.b] = it; } /* a weapon that was given to her gets a version of its own */ Object.assign(it, raised(it, s.lvl)); this.G.snd.play('level'); this.changed(); return true; }
  // one bonus is thrown again: another kind with another number, for scraps and coins. Each time costs more
  againPrice(it) { return againCost(it); }
  again(it, i) { const s = this.s, c = againCost(it); if (!it.m?.[i] || it.u && i < 2 /* these two belong to it */ || c.scrap > s.scrap || c.coins > s.coins || it.at !== undefined && it.at !== i) { this.G.snd.play('no'); return false; } s.scrap -= c.scrap; s.coins -= c.coins; Object.assign(it, again(it, i, { arms: s.arms, know: s.know })); this.G.snd.play('smithblow') || this.G.snd.play('clank'); this.changed(); return true; }
  dye(it) { const L = SETS[it.b]?.dyes; if (!L || L.length < 2) return; delete it.d; it.c = ((it.c || 0) + 1) % L.length; this.G.snd.play('lookpick') || this.G.snd.play('equip'); this.changed(); this.dress(); }
  // ---------- where finds come from ----------
  ask(from, o = {}) { // a find of that origin, now and then one of the finds there is only one of
    const s = this.s, T = this.T, q = { lvl: s.lvl, zone: this.G.W.zone, own: s.own, arms: s.arms, arm: s.arm, know: s.know, luck: T.luck, worn: T.sets, found: s.found ||= {}, wait: s.wait || 0, from, ...o }; if (o.foe || !o.r && !o.slot && wonder(q)) { const it = unique(q); s.wait = 0; s.found[it.u] = (s.found[it.u] || 0) + 1; return it; } s.wait = (s.wait || 0) + 1; return roll(q);
  }
  drop(it, x, y, z) { // it lies on the ground with a sign and a light of its rank, and comes to her by itself
    const G = this.G, I = G.items; if (!I?.k || !I.drop) { this.got(it); return; } const p = I.drop('find', x, y, G.W.z(x, y, z), 1, { rank: it.r + 1 }); p.find = it; p.wait = [1, 1.5, 2.2, 3, 4][it.r]; /* she sees what fell before it comes to her */ this.lying.add(p); if (it.r > 1) { G.snd.play(it.r > 2 ? 'level' : 'item'); G.lights.push({ x, y, z: (z || 0) + 1, r: 5, c: [1, .8, .4], i: 1.2 }); }
  }
  fallen(f) {
    if (f.ally || f.D.xp <= 0) return; const s = this.s, D = f.D, p = f.a.pos; if (D.boss) { const B = s.beaten ||= {}, first = !B[f.kind]; B[f.kind] = (B[f.kind] || 0) + 1; /* whoever beats a great foe for the first time takes something from it that nobody else has */ if (first || Math.random() < .3) { const own = first && Object.values(UNI).find(q => q.foe === f.kind)?.id; this.drop(this.ask('boss', { foe: f.kind, u: own || undefined }), p.x, p.y - 1.3, p.z); } for (let i = 0; i < 2; i++) this.drop(this.ask('boss', i ? { slot: 'arm' } : { slot: ['head', 'cloak', 'coat'][Math.random() * 3 | 0], r: s.first ? undefined : 3 }), p.x + (i ? 1.1 : -1.1), p.y - 1, p.z); s.first = 1; return; }
    s.dry = (s.dry || 0) + 1; if (Math.random() > (D.hard ? CHANCE.hard : CHANCE.foe) * (1 + this.T.more) + s.dry * .012) return; s.dry = 0; this.drop(this.ask(D.hard ? 'hard' : 'foe'), p.x, p.y, p.z);
  }
  stock(who) { // what hangs at a trader's: new pieces for every level she gains
    const s = this.s, n = TRADE[who]; if (!n) return []; const S = s.stock ||= {}; if (S[who]?.l !== s.lvl) { const L = []; for (let i = 0; i < n; i++) L.push(this.ask('shop', { slot: ['coat', 'boots', 'head', 'cloak', 'gloves'][(i + s.lvl) % 5], plus: i % 2 })); S[who] = { l: s.lvl, L }; }
    const P = S[who], box = { id: 'parcel9', name: 'A sealed parcel', icon: 'bag', said: 'What is in it, nobody knows', gone: 'No more until your next level', text: 'Found on the road, never opened. A weapon or something to wear, plain or unique.', price: Math.round((40 + 16 * s.lvl) / 5) * 5, have: P.p || 0, max: 3, buy: () => { P.p = (P.p || 0) + 1; const it = this.ask('parcel'); this.got(it, true); this.G.ui.toast(nameOf(it), it.s === 'arm' ? WEAPON[it.b].kind : 'worn', RARE[it.r].c); if (it.r > 2) this.G.snd.play('it_rare'); } };
    return [box, ...P.L.map((it, i) => ({ id: `find${i}`, find: it, name: nameOf(it), text: '', icon: 'worn', price: priceOf(it), have: it.sold ? 1 : 0, max: 1, buy: () => { const { sold, ...q } = it; it.sold = 1; this.got({ ...q }, true); } }))];
  }
  // ---------- in a fight ----------
  near(R, fn, p = this.G.a.pos) { for (const f of [...this.G.foes]) if (!f.dead && !f.hidden && !f.ally && hyp(f.a.pos.x - p.x, f.a.pos.y - p.y) < R + f.a.r && Math.abs(f.a.pos.z - p.z) < 1.8) fn(f); }
  strike(f, k, kb = 1) { const G = this.G, a = G.a.pos; if (!f.dead) G.hit(f, k, { x: f.a.pos.x - a.x, y: f.a.pos.y - a.y }, kb, .4, { soft: 1, free: 1, worn: 1, crit: -1 }); }
  wrap() {
    const G = this.G, me = this, U = G.gear, on = (o, n, f) => { const old = o[n].bind(o); o[n] = (...q) => f(old, ...q); };
    Object.defineProperty(G, 'level', { configurable: true, get: () => { const L = levelOf(G.save), T = me.T, k = `${L.id}${G.save.lvl}|${T.heal}`; if (me.lk !== k) { me.lk = k; me.lv = { ...L, foe: L.foe * tough(G.save.lvl), hurt: L.hurt * bite(G.save.lvl), heal: L.heal * (1 + T.heal) }; } return me.lv; } });
    on(G, 'worn', (old, n, none) => { const T = me.T; if (n === 'critx') return T.critx; if (n === 'cool' || n === 'breath') return 1 + T[n] + (n === 'breath' && me.four('light_feet') ? .25 : 0); const v = old(n, none); if (n === 'speed') return v * (1 + T.speed) * me.D.speed; if (n === 'cost') return v * (1 - T.cost) * (me.D.now ? me.D.cost(me.D.now) : 1); return n === 'hp' || n === 'lt' || n === 'crit' ? v + T[n] : n === 'atk' ? v + T.atk + (11 + 2.6 * (G.save.lvl - 1) + v + T.atk) * T.atkp : n === 'coin' ? v * (1 + T.coin) : v; });
    // skills multiply their blows with G.mul. That it was asked for tells a skill's blow from a weapon's
    { const get = up(G, 'mul'), dash = up(G, 'dashMax'); Object.defineProperty(G, 'mul', { configurable: true, get() { me.asked = 1; return get.call(G) * me.D.skill; } }); if (dash) Object.defineProperty(G, 'dashMax', { configurable: true, get() { const n = dash.call(G); return n < 6 && me.T.u.uglider ? n + 1 : n; } }); }
    on(G, 'skill', (old, i) => { const id = G.save.kit[i]; try { return me.D.cast(id, G.SKILL?.[id], () => old(i)); } catch (e) { fault('find skill', e); } }); on(G, 'gain', (old, n) => old(Math.round(n * (1 + me.T.xp)))); on(G, 'drink', old => { const n = G.save.flask; old(); if (G.save.flask < n) try { me.D.drank(); } catch (e) { fault('find flask', e); } }); on(G, 'enter', (old, ...q) => { me.D.clear(); return old(...q); });
    on(G, 'begin', (old, s) => { if (s) me.settle(s); old(s); me.settle(G.save); me.heirs(G.save); me.lying.clear(); me.D.clear(); me.dress(); G.ui.better(); });
    on(G, 'hit', (old, f, k, dir, kb, poise, o = {}) => {
      const skill = !!me.asked; me.asked = 0; if (!o.worn && !f.removed) { me.spell = skill; try { k *= me.D.weigh(f, skill, o); } catch (e) { fault('find blow', e); } if (f.hp >= f.max && me.four('ambush')) { k *= 1.5; me.flash(f, [1, .62, .26]); } if (me.fast > G.time) { if (me.four('light_feet')) { k *= 1.33; me.fast = 0; } if (me.four('masque')) { o = { ...o, crit: 1 }; me.fast = 0; me.flash(f, [.74, .56, 1]); } } }
      old(f, k, dir, kb, poise, o);
    });
    on(G, 'harm', (old, d, dir, kb = 5, o) => { const by = me.by = o?.from?.a ? o.from : o?.from?.from?.a ? o.from.from : null, lt = G.save.lt, a = G.a, r = old(d, dir, kb * (1 - me.T.steady), o); try { if (r) me.D.harmed(by); else if (['shguard', 'shparry'].includes(a.act?.name) && G.save.lt !== lt) me.D.caught(); } catch (e) { fault('find harm', e); } return r; });
    if (U) {
      Object.defineProperty(U, 'more', { configurable: true, get: () => me.T.p });
      on(U, 'hurt', (old, d) => {
        d *= 1 - (me.T, me.share); if (me.four('stubborn') && me.s.hp < G.maxHp * .5) d *= .75; if (me.four('unbent')) d = Math.min(d, G.maxHp * .2); d = Math.max(1, Math.round(d));
        if (me.four('rime') && G.time > me.rimeAt) { me.rimeAt = G.time + 12; const c = G.a.shown('chest'), f = me.by; G.fx.burst(c, 18, { shape: STREAK, c: [.70, .90, 1], v: 6, up: 2, g: 6, s: .06, life: .4 }); G.fx.decal('wave', G.a.pos.x, G.a.pos.y, 1, { life: .4, grow: [.4, 2.2], c: [.6, .85, 1, .9], fade: .01 }); G.snd.play('icebreak') || G.snd.play('clank'); G.a.inv = Math.max(G.a.inv, .6); if (f && !f.dead) { nip(G, f, 3); f.stun?.(1.2); } return 0; }
        if (me.four('roots') && G.time > (me.rootAt || 0)) { me.rootAt = G.time + 5; G.fx.decal('wave', G.a.pos.x, G.a.pos.y, 1, { life: .6, grow: [.4, 3.4], c: [.46, .30, .62, .9], fade: .01 }); me.near(3.6, f => { f.stun?.(1.6); const p = f.a.pos; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; G.fx.one(p.x + Math.cos(a) * f.a.r, p.y + Math.sin(a) * f.a.r, p.z + .1, { shape: STREAK, c: [.50, .36, .66], s: .07, s1: .02, w: 7, life: .7, rot: Math.PI / 2 + rr(-.3, .3), vz: 1.6 }); } }); }
        try { d = me.D.hurt(d, me.by); } catch (e) { fault('find hurt', e); } return d > 0 ? old(Math.max(1, Math.round(d))) : 0;
      });
      on(U, 'hit', (old, f, dmg, crit) => { const skill = me.spell; old(f, dmg, crit); me.landed(f, crit); try { me.D.landed(f, dmg, crit, skill); } catch (e) { fault('find landed', e); } });
      on(U, 'slain', (old, f) => { old(f); const T = me.T, s = me.s; if (T.life && !G.a.dead && s.hp < G.maxHp) { const h = Math.min(Math.round(T.life), G.maxHp - s.hp); if (h > 0) { s.hp += h; if (h > 3) G.ui.number(G.a.shown('head', G.a.pos.clone().set(0, 0, .2)), `+${h}`, 'heal'); } } try { me.D.slain(f); } catch (e) { fault('find slain', e); } me.fallen(f); });
      on(U, 'rolled', old => { old(); me.fast = G.time + 1.6; try { me.D.rolled(); } catch (e) { fault('find dash', e); } if (me.four('masque')) { me.veil = .9; G.a.inv = Math.max(G.a.inv || 0, .5); } if (me.four('fog')) { const p = G.a.pos; (me.fogs ||= []).push({ x: p.x, y: p.y, z: p.z, t: 2.6, n: 0 }); if (me.fogs.length > 3) me.fogs.shift(); } });
      on(U, 'skill', (old, id) => {
        old(id); const s = me.s, a = G.a; if (me.four('kindled') && !a.dead && s.hp < G.maxHp) { const h = Math.max(1, Math.round(G.maxHp * .04)); s.hp = Math.min(G.maxHp, s.hp + h); G.ui.number(a.shown('head', a.pos.clone().set(0, 0, .2)), `+${h}`, 'heal'); }
        if (me.four('tide') && ++me.casts >= 3) { me.casts = 0; G.after(.2, () => { const p = a.pos; G.snd.play('splash'); G.magic?.wave?.(p.x, p.y, p.z + .1, { kind: 'water', r0: .5, r1: 3.6, h: 1.1, t: .6 }); G.fx.decal('wave', p.x, p.y, 1, { life: .5, grow: [.5, 3.6], c: [.46, .80, .86, .9], fade: .01 }); me.near(3.6, f => me.strike(f, .9, 6)); }); }
      });
    }
  }
  flash(f, c) { const p = f.center(); this.G.fx.one(p.x, p.y, p.z, { shape: STAR, c, s: .9, s1: .1, life: .18, rot: rr(0, 1) }); }
  landed(f, crit) {
    const G = this.G, a = G.a, p = f.a.pos; this.blows++; if (crit && !f.dead && this.four('manners')) f.stun?.(.6);
    if (this.four('sixth') && this.blows % 6 === 0) { G.shake(.25); G.snd.play('stomp') || G.snd.play('boom', .5); G.fx.decal('wave', p.x, p.y, 1, { life: .4, grow: [.3, 2.1], c: [.92, .76, .52, .9], fade: .01 }); G.fx.burst({ x: p.x, y: p.y, z: p.z + .1 }, 9, { shape: PUFF, c: [.80, .72, .60], a: .7, add: 0, v: 3, up: 1.6, g: 5, s: .10, s1: .22, life: .5 }); G.after(.05, () => this.near(2.1, q => q !== f && this.strike(q, .8, 3), p)); }
    if (this.four('bells') && this.blows % 10 === 0) { G.snd.play('ring'); G.fx.decal('wave', a.pos.x, a.pos.y, 1, { life: .5, grow: [.4, 3], c: [1, .80, .42, .9], fade: .01 }); this.near(3, q => q.stun?.(1.1)); }
    if (this.four('furnace') && this.blows % 5 === 0) { const c = f.center(); G.snd.play('boom', .5); G.fx.burst(c, 14, { shape: EMBER, c: [1, .62, .22], v: 4.4, up: 2.4, g: 6, s: .07, life: .6 }); G.fx.one(c.x, c.y, c.z, { shape: RING, c: [1, .60, .24], s: .3, s1: 1.6, ease: 1, life: .26 }); G.after(.05, () => { this.near(1.8, q => { if (q !== f) this.strike(q, .55, 2); if (!q.dead && !(q.ice > 0)) q.burn = { t: 2.1, n: q.burn ? q.burn.n : .5 }; }, p); }); }
  }
  glint(it) { const G = this.G, a = G.a, c = a.shown('chest'); if (!a.root.visible) return; const k = [[1, .92, .76], [.56, .78, 1], [1, .80, .36], [1, .48, .34], [.36, .92, .80]][it.r]; G.fx.one(c.x, c.y, c.z, { shape: RING, c: k, s: .2, s1: 1.1, ease: 1, life: .3 }); for (let i = 0; i < 6 + it.r * 4; i++) G.fx.one(c.x + rr(-.4, .4), c.y + rr(-.2, .2), c.z + rr(-.7, .6), { shape: i % 3 ? EMBER : STAR, c: k, s: rr(.04, .09), s1: 0, life: rr(.4, .9), vz: rr(.4, 1.3) }); }
  // the light around somebody who wears a whole set: few, slow and close to the body, so a fight stays readable
  aura(dt) {
    const G = this.G, a = G.a, T = this.T; let id = null; for (const k in T.sets) if (T.sets[k] >= (SETS[k].few ? 9 : 5)) id = k; if (!id || !a.root.visible || G.film) return; const AIR = { ram: [EMBER, [1, .94, .80]], varrow: [STAR, [.70, .90, 1]], reed: [EMBER, [.60, 1, .56]], kiln: [EMBER, [1, .56, .18]], mask: [EMBER, [.70, .50, 1]], moon: [STAR, [.80, .90, 1]], salt: [EMBER, [.50, .88, .90]], root: [EMBER, [.74, .50, 1]], bearer: [EMBER, [1, .52, .24]] }[id] || [EMBER, [1, .82, .46]];
    if (Math.random() < dt * 7) { const q = rr(0, TAU), r = rr(.3, .55); G.fx.one(a.pos.x + Math.cos(q) * r, a.pos.y + Math.sin(q) * r * .7, a.pos.z + rr(.1, 1.1), { shape: AIR[0], c: AIR[1], s: rr(.03, .06), s1: 0, a: .8, fadeIn: .3, life: rr(.8, 1.5), vz: rr(.3, .8), sway: .2 }); }
  }
  tick(dt) {
    const G = this.G, a = G.a; if (!G.playing) return; if ((this.t -= dt) < 0) { this.t = .25; if (!this.s.loot) this.settle(this.s); if (!this.s.beaten) this.heirs(this.s); this.dress(); /* what she left behind comes after her */ for (const p of [...this.lying]) if (!G.picks.includes(p)) { this.lying.delete(p); if (!p.had) this.got(p.find); } if (this.s.chest && this.boxes !== G.chests.length) this.boxes = G.chests.length; }
    this.asked = 0; if (G.film || a.dead) return; this.aura(dt); try { this.D.tick(dt); } catch (e) { fault('find tick', e); } const T = this.T; if (!T.four.length) return;
    if (this.four('embers') && G.fightT > 0 && (this.coalT -= dt) < 0) { this.coalT = .8; this.near(2.1, f => { if (!(f.ice > 0)) f.burn = { t: 1.2, n: f.burn ? f.burn.n : .35 }; }); }
    if (this.four('masque') && this.veil > 0) { this.veil -= dt; if (Math.random() < dt * 40) { const c = a.shown('chest'); G.fx.one(c.x + rr(-.3, .3), c.y, c.z + rr(-.6, .4), { shape: PUFF, c: [.20, .14, .30], a: .6, add: 0, s: .14, s1: .3, life: .4, vz: .4 }); } }
    if (this.fogs?.length) for (const q of [...this.fogs]) { q.t -= dt; if (q.t <= 0) { this.fogs.splice(this.fogs.indexOf(q), 1); continue; } if (Math.random() < dt * 14) G.fx.one(q.x + rr(-1, 1), q.y + rr(-.7, .7), q.z + rr(.1, .5), { shape: PUFF, c: [.46, .70, .46], a: .42, add: 0, s: .28, s1: .6, life: .9, vz: .2 }); if ((q.n -= dt) < 0) { q.n = .6; this.near(1.4, f => { this.strike(f, .22, 0); if (!f.dead) G.magic?.status?.(f, 'slowed', .8); f.rate = Math.min(f.rate || 1, .6); G.after(.8, () => { if (!(f.cold > 0) && !f.dead) f.rate = 1; }); }, q); } }
    if (this.four('rime') && G.time > this.rimeAt && Math.random() < dt * 10) { const q = G.time * 1.6 + (Math.random() * 6 | 0) / 6 * TAU, p = a.pos; G.fx.one(p.x + Math.cos(q) * .75, p.y + Math.sin(q) * .5, p.z + .9, { shape: STAR, c: [.70, .92, 1], s: .10, s1: .02, life: .3 }); }
    if (this.four('moonlet')) { const q = this.orb ||= { a: 0, x: a.pos.x, y: a.pos.y, z: a.pos.z + 1.5, f: null, u: 0 }, X = a.pos.x, Y = a.pos.y, Zz = a.pos.z + 1.45; q.a += dt * 1.9; const hx = X + Math.cos(q.a) * .95, hy = Y + Math.sin(q.a) * .62; this.moonT -= dt; if (this.moonT <= 0 && !q.f) { let b = null, m = 5.5; this.near(5.5, f => { const d = hyp(f.a.pos.x - X, f.a.pos.y - Y); if (d < m && f.st !== 'sleep') { m = d; b = f; } }); if (b) { q.f = b; q.u = 0; q.o = [q.x, q.y, q.z]; } else this.moonT = .3; }
      if (q.f) { q.u += dt / .26; if (q.f.dead || q.f.removed) { q.f = null; this.moonT = .4; } else { const c = q.f.center(), u = Math.min(1, q.u); q.x = q.o[0] + (c.x - q.o[0]) * u; q.y = q.o[1] + (c.y - q.o[1]) * u; q.z = q.o[2] + (c.z - q.o[2]) * u + .5 * Math.sin(Math.PI * u); if (u >= 1) { const f = q.f; q.f = null; this.moonT = 2.6; G.fx.one(c.x, c.y, c.z, { shape: RING, c: [.80, .90, 1], s: .2, s1: 1, ease: 1, life: .22 }); this.strike(f, .85, 1.5); } } } else { const k = 1 - Math.exp(-dt * 7); q.x += (hx - q.x) * k; q.y += (hy - q.y) * k; q.z += (Zz - q.z) * k; }
      G.fx.halo(q.x, q.y, q.z, .34, [.82, .92, 1], .9); G.lights.push({ x: q.x, y: q.y, z: q.z, r: 2.4, c: [.78, .88, 1], i: .5 }); }
  }
}
export { baseName };
let F = null;
export const init = G => { F = G.finds = new Finds(G); }, tick = (G, dt) => F?.tick(dt), clear = () => { if (F) { F.fogs = []; F.orb = null; F.D.clear(); } };

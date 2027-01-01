// Animals (notes/more.md): a fell pony and a marsh stag to ride beside Old Hesk's ram, and four companions of which one walks with her. Each comes to her by a short side story (tales.js).
// herd.js gives them bodies and lets them walk, saddle.js is she on horseback, gifts.js what a companion does, home.js the corner of Dobb's field where the others wait.
// In the save: more.animals = { L: { hound: { name, coat } }, pet: who walks with her, mount: whom the whistle calls }
import { tone } from '../../quests_kit.js';
import { move } from '../../rig.js';
import { coatsOf } from './coats.js';
import { Gifts } from './gifts.js';
import { Herd, OPEN, RIDE, hyp, sin, cos, clamp, damp, lerp, pick, rr, yawTo, PI } from './herd.js';
import { Home } from './home.js';
import { ask } from './names.js';
import { Saddle } from './saddle.js';
import { tales } from './tales.js';
import { SAYS } from './words.js';
const KINDS = ['hound', 'goat', 'raven', 'otter', 'pony', 'stag'], PETS = ['hound', 'goat', 'raven', 'otter'], RAM = { land: 1, rise: 1, fen: 1, flats: 1, night: 1 };
export class Part {
  static key = 'animals'; static act = 'The Wilds'; static before = Infinity;
  constructor(G, more) { this.G = G; this.more = more; this.steps = []; this.own = {}; this.m = { st: '', k: '', t: 0 }; }
  get s() { const s = this.more.of('animals'); s.L ||= {}; return s; }
  ready() { this.herd = new Herd(this.G); this.saddle = new Saddle(this); this.gifts = new Gifts(this); this.home = new Home(this); this.visit = this.G.visit; this.zone = this.G.W.zone; addEventListener('keydown', e => { const G = this.G; if (e.code === 'KeyF' && !this.R && !e.repeat && !e.metaKey && !e.ctrlKey && G.playing && !G.ui.menu && !G.ui.talking && !G.film) this.whistle(); }); }
  sick(e) { this.ill = (this.ill || 0) + 1; if (this.ill < 4 || this.ill % 300 === 0) console.error('animals', e); }
  open(z = this.G.W.zone) { return !!OPEN[z] && !this.G.film; }
  // ---------- whose ----------
  has(k) { return k === 'ram' ? !!this.G.save.ram : !!this.s.L[k]; }
  name(k) { return k === 'ram' ? this.G.save.ram?.name || 'The ram' : this.s.L[k]?.name || `The ${k}`; }
  rec(k) { const o = this.s.L[k]; if (!o) return null; return this.own[k] ||= { kind: k, coat: o.coat || 0, tack: RIDE[k], bags: k === 'goat', size: 1, mine: 1 }; }
  // it is hers from now on. from: the body it had in its story
  give(k, name, from) { const s = this.s; this.guests?.delete(from); s.L[k] = { name, coat: from?.coat ?? 0 }; const old = this.own[k]; if (old && old !== from) this.herd.free(old); delete this.own[k]; if (RIDE[k]) s.mount = k; else this.take(k, 1); const r = this.rec(k), f = from?.f; if (f) { const p = f.q.pos.clone(), y = f.q.yaw; this.herd.free(from); const n = this.herd.make(r, p.x, p.y, y, p.z); if (n) { n.fade = 1; this.herd.joy(n); } } if (RIDE[k]) { this.m = { st: 'wait', k, t: 0, rest: 60 }; } this.G.store(); }
  take(k, quiet) { const s = this.s; if (s.pet && s.pet !== k) { const o = this.own[s.pet]; if (o?.f) o.f.here = 0, o.leaves = 1; } s.pet = k; this.gifts.pack(); const r = this.rec(k); if (r) r.leaves = 0; if (!quiet) { this.G.snd.play('item'); this.G.ui.toast(`${this.name(k)} walks with you now`, 'quest'); } this.G.store(); }
  // ---------- guests: an animal that belongs to a story and not yet to her ----------
  bring(kind, x, y, o = {}) { const r = { kind, coat: o.coat || 0, tack: o.tack, bags: o.bags, size: o.size || 1, x, y, yaw: o.yaw || 0, z: o.z, guest: 1, act: o.act || null, calm: o.calm ?? 1 }; (this.guests ||= new Set()).add(r); this.herd.model(kind); return r; }
  send(r) { if (!r) return; this.guests?.delete(r); if (r.f && !r.mine) this.herd.free(r); }
  // ---------- the whistle: one button for all whom she can ride ----------
  mounts() { return ['ram', 'pony', 'stag'].filter(k => this.has(k) && (k !== 'ram' || this.R && (RAM[this.G.W.zone] || !this.has('pony') && !this.has('stag')))); }
  get coming() { return this.m.st === 'come' || this.R?.st === 'come'; }
  pipe() { const G = this.G, a = G.a; if (this.R) return this.R.pipe(); a.hands = { L: [.045, -.215, 1.455] }; a.fist = { L: 'pinch' }; G.after(.95, () => { a.hands = null; a.fist = null; }); tone(G, 1480, { kind: 'whistle', k: .8, at: .18, dur: .20, to: 1980 }); tone(G, 1980, { kind: 'whistle', k: .8, at: .46, dur: .42, to: 1560 }); }
  whistle() {
    const G = this.G, a = G.a, s = this.s, L = this.mounts(); if (!L.length || G.film || G.cine || G.ui.talking || G.ui.menu || a.dead || G.fishing?.on || G.going) return; if (this.saddle.on) { this.saddle.off(); return; } if (this.Ron) { this.call0(); return; } if (G.time < (this.cool || 0)) return; let k = L.includes(s.mount) ? s.mount : L[0]; const again = this.coming && L.length > 1; if (again) { k = L[(L.indexOf(k) + 1) % L.length]; if (this.R) this.R.cool = 0; }
    if (k !== 'ram' && !this.open()) { this.cool = G.time + 1.6; this.pipe(); G.after(1.2, () => G.ui.bubble(a, SAYS.inside)); return; } if (k !== 'ram' && G.fightT > 0) { this.cool = G.time + 1.6; this.pipe(); G.after(1.1, () => G.ui.bubble(a, SAYS.fight)); return; }
    s.mount = k; if (k === 'ram') { this.away(); this.call0(); return; } if (this.R?.st && !this.Ron) { this.R.go('bolt'); this.R.away_ = this.R.ram.yaw + PI; } this.cool = G.time + .9; this.pipe(); if (L.length > 1 && !s.told2) { s.told2 = 1; G.after(1, () => G.ui.toast('Whistle again while one is coming, and another one comes instead')); } if (this.m.k && this.m.k !== k) this.away(); this.fetch(k);
  }
  async fetch(k) {
    const G = this.G, r = this.rec(k), H = this.herd; if (!H.packs[k]?.p && !await H.model(k)) return; const a = G.a; if (!this.open() || this.s.mount !== k) return; const f0 = r.f; if (f0 && hyp(f0.q.pos.x - a.pos.x, f0.q.pos.y - a.pos.y) < 24) { f0.here = 1; } else { H.free(r); let b = null; for (let i = 0; i < 44 && !b; i++) { const w = rr(-PI, PI), d = rr(13, 17), x = a.pos.x + cos(w) * d, y = a.pos.y + sin(w) * d * .85; if (!H.ok(x, y, undefined, .7) || Math.abs(G.W.z(x, y) - a.pos.z) > 3.2) continue; let good = 1; for (let j = 1; j < 11 && good; j++) if (!H.ok(lerp(x, a.pos.x, j / 12), lerp(y, a.pos.y, j / 12), undefined, .5)) good = 0; if (good || i > 30) b = { x, y }; } b ||= H.around(a.pos.x, a.pos.y, 3, 8, a.pos.z) || { x: a.pos.x + 2, y: a.pos.y }; H.make(r, b.x, b.y, yawTo(a.pos.x - b.x, a.pos.y - b.y)); }
    this.m = { st: 'come', k, t: 0 }; G.after(.5, () => r.f && H.cry(r.f));
  }
  away() { const m = this.m, r = m.k && this.own[m.k]; if (r?.f && !r.f.rider) r.f.here = 0; this.m = { st: r?.f ? 'go' : '', k: m.k, t: 0 }; }
  left(r) { this.m = { st: 'wait', k: r.kind, t: 0, rest: 60 }; } // she got off
  // the ram's own file keeps running it. Here both become one thing for the button, the key and everybody who asks G.ride
  join() {
    const G = this.G, me = this; G.beasts ||= { point: (x, y) => me.gifts.point(x, y) }; if (G.ride?.herd9) return; const R = this.R = G.ride || null; if (R) this.call0 = R.call.bind(R); const over = { herd9: 1, get on() { return me.saddle.on || !!R?.on; }, get st() { return R?.st || (me.m.st === 'wait' ? 'wait' : me.m.st); }, call: () => me.whistle(), ready: () => me.mounts().length > 0 && (me.open() || !!R && !!RAM[G.W.zone]) }; if (R) R.call = over.call;
    G.ride = new Proxy(R || {}, { get: (t, k) => k in over ? over[k] : typeof t[k] === 'function' ? t[k].bind(t) : t[k], set: (t, k, v) => { t[k] = v; return true; } });
  }
  get Ron() { return !!this.R?.on; }
  // ---------- other places: whoever cannot come in waits at the door ----------
  clear() { const S = this.saddle, m = this.m; if (!S) return; this.door = null; if (S.on) { const r = S.r; S.end(); this.door = { k: r.kind, zone: this.zone, rode: 1 }; } else if (m.st === 'wait' && m.k) this.door = { k: m.k, zone: this.zone }; else if (this.door0?.zone === this.G.W.zone) this.door = this.door0; if (this.door) this.door0 = this.door; for (const f of [...this.herd.L]) this.herd.free(f.r); this.m = { st: '', k: '', t: 0 }; this.home.clear(); }
  arrived() {
    const G = this.G, z = G.W.zone, was = this.zone; this.zone = z; if (G.ride && !G.ride.herd9) this.R = null; const pet = this.s.pet; if (!this.open(z)) { if (OPEN[was] && pet && !this.s.waits) { this.s.waits = 1; G.after(1, () => G.ui.bubble(G.a, SAYS.wait)); } return; } this.back = OPEN[was] ? 0 : 1; const d = this.door || (this.door0?.zone === z ? this.door0 : null); this.door = this.door0 = null; if (!d || !this.has(d.k) || d.zone !== z && !d.rode) return; const r = this.rec(d.k), a = G.a;
    if (d.rode && OPEN[was]) this.herd.model(d.k).then(() => { if (!this.open(z) || this.saddle.on || a.dead) return; const f = this.herd.make(r, a.pos.x, a.pos.y, a.yaw, a.pos.z); if (!f) return; f.fade = 1; this.saddle.r = r; this.saddle.side = 1; this.saddle.seat(1); });
    else this.herd.model(d.k).then(() => { if (!this.open(z) || r.f) return; const p = this.herd.around(a.pos.x, a.pos.y, 2.6, 6, a.pos.z, .6); if (!p) return; const f = this.herd.make(r, p.x, p.y, yawTo(a.pos.x - p.x, a.pos.y - p.y)); if (f) f.fade = 1; this.m = { st: 'wait', k: d.k, t: 0, rest: 60 }; });
  }
  // ---------- every picture ----------
  tick(dt) {
    const G = this.G; if (!this.herd) return; if (!this.taught && G.quests?.add) { this.taught = 1; G.quests.add(tales(this)); } if (G.quests && !G.quests.more?.includes(this.uses9)) (G.quests.more ||= []).push(this.uses9 ||= add => this.uses(add)); this.join(); if (this.of9 !== G.save) { this.of9 = G.save; for (const f of [...this.herd.L]) this.herd.free(f.r); this.own = {}; this.guests?.clear(); this.m = { st: '', k: '', t: 0 }; this.door = this.door0 = null; } if (this.visit !== G.visit) { this.visit = G.visit; this.arrived(); } if (!(dt > 0)) return; const H = this.herd, t0 = performance.now(); if (G.film) { for (const f of H.L) { f.q.root.visible = false; f.shade.m.visible = false; } return; }
    this.gifts.pack(); this.pet(dt); this.mount(dt); this.home.tick(dt); if (this.guests) for (const r of this.guests) this.visitor(r, dt); for (const f of [...H.L]) { if (!f.rider) { H.pushed(f); H.show(f, dt); if (!f.here && !f.again && f.fade <= 0) H.free(f.r); } } H.told.ms = damp(H.told.ms, performance.now() - t0, 1, dt); H.told.n = H.L.size;
  }
  pet(dt) {
    const G = this.G, H = this.herd, s = this.s, k = s.pet, a = G.a; if (!k || !s.L[k] || !this.open() || this.hold || G.cine && !G.playing) return; const r = this.rec(k); if (!r.f) { if (!H.packs[k]?.p) { H.model(k); return; } if (r.leaves) return; const p = H.flank(a.pos.x, a.pos.y, a.yaw, { b: .9, s: 1.2, r: .3 }, 1.3, a.pos.z), f = H.make(r, p.x, p.y, yawTo(a.pos.x - p.x, a.pos.y - p.y)); if (!f) return; if (G.fade > .5) f.fade = 1; if (this.back) { this.back = 0; G.after(.7, () => r.f && H.joy(r.f)); } if (k === 'raven') f.trip = 0; }
    const f = r.f, S = this.saddle, up = S.on && S.R ? S.r.f : null, o = up ? { pos: up.q.pos, hop: up.q.hop } : this.Ron ? { pos: this.R.ram.pos, hop: this.R.ram.hop } : a, v = up ? Math.abs(S.v) : this.Ron ? this.R.v : hyp(a.vel.x, a.vel.y); f.t -= dt; if (f.joy > 0) f.joy -= dt; if (a.dead) { H.stand(f, dt, yawTo(a.pos.x - f.q.pos.x, a.pos.y - f.q.pos.y)); return; }
    if (this.gifts.tick(f, dt)) return; if (k === 'raven') { H.bird(f, v, dt, up || this.Ron ? o : null); return; } if (G.fightT > 0 && G.fighting && !up) { f.off = null; H.clearOf(f, dt); return; } if (H.shove(f, dt)) return; H.heel(f, o, up ? up.q.yaw : a.yaw, v, dt, up || this.Ron ? 1 : 0);
  }
  mount(dt) { // the one she whistled for
    const m = this.m, G = this.G, H = this.herd, r = m.k && this.own[m.k], f = r?.f; if (!m.st || this.saddle.on) return; if (!f) { if (m.st !== 'come') this.m = { st: '', k: '', t: 0 }; return; } m.t += dt; f.t -= dt; const a = G.a, p = f.q.pos, d = hyp(a.pos.x - p.x, a.pos.y - p.y);
    if (m.st === 'come') { f.haste = 7; H.lead(f, a.pos.x, a.pos.y, d > 7 ? 8.6 : clamp((d - 2.6) * 1.6, 1, 5), dt, a.pos.z); if (d < 3.3) { m.st = 'wait'; m.t = 0; m.rest = 60; f.t = 2; f.face = a.pos; H.cry(f, .6); } else if (m.t > 9) { const q = H.around(a.pos.x, a.pos.y, 2.2, 6, a.pos.z, .6); if (q) { f.q.put(q.x, q.y, G.W.z(q.x, q.y, a.pos.z), yawTo(a.pos.x - q.x, a.pos.y - q.y)); f.fade = 0; } m.st = 'wait'; m.t = 0; m.rest = 60; } return; }
    if (m.st === 'wait') { m.rest -= dt; if (d > 27 || m.rest < 0 && d > 14) { this.away(); return; } if (d < 6) m.rest = Math.max(m.rest, 30); if (G.fightT > 0 && G.fighting) { if (d < 9) H.clearOf(f, dt); else H.stand(f, dt); return; } if (H.shove(f, dt)) return; f.face = d < 5 ? a.pos : null; H.stand(f, dt, undefined, 0); H.aside(f, dt); return; }
    if (m.st === 'go') { H.steer(f, p.x + sin(f.q.yaw) * 4, p.y - cos(f.q.yaw) * 4, 5, dt, 1); }
  }
  visitor(r, dt) { // an animal of a story: does what the story says (r.act), otherwise it stands about
    const H = this.herd, G = this.G; if (!r.f) { if (!H.packs[r.kind]?.p) { H.model(r.kind); return; } const f = H.make(r, r.x, r.y, r.yaw, r.z); if (f && r.fresh !== 0) { f.fade = 1; r.fresh = 0; } if (r.does && f) f.q.does = r.does; } const f = r.f; if (!f) return; f.t -= dt; if (r.act) r.act(f, dt, r); else if (!H.shove(f, dt)) H.stand(f, dt, undefined, r.calm); void G;
  }
  // everybody a rider should not ride into
  *folk() { const G = this.G, z = G.W.zone; for (const k in G.people) { const p = G.people[k]; if (!p.away && (p.info.zone || 'land') === z) yield p; } if (G.quests) for (const t of G.quests.all) for (const a of t.K?.folk || []) if (!a.ghost) yield a; for (const f of this.herd.L) if (!f.rider && f.fade > .4 && f.r.kind !== 'raven' && f.r.kind !== this.s.pet) yield f.q; }
  // ---------- what she can do with them ----------
  uses(add) {
    const G = this.G, a = G.a, S = this.saddle; if (S.on || this.Ron || !this.open() || G.fightT > 0 || a.hop || G.fishing?.on) return; const m = this.m, f = m.st === 'wait' && this.own[m.k]?.f; if (f) add(f.q.pos.x, f.q.pos.y, 3.6, `Ride ${this.name(m.k)}`, () => S.up(this.own[m.k]), { z: f.q.pos.z }); this.home.uses(add);
    const slow = hyp(a.vel.x, a.vel.y) < .2; this.calm = slow ? (this.calm || 0) + 1 : 0; const k = this.s.pet, e = k && this.own[k]?.f; const ride = f ? f.q.pos : this.R?.st === 'wait' ? this.R.ram?.pos : null; if (ride && hyp(ride.x - a.pos.x, ride.y - a.pos.y) < 4.5) return; /* whoever was whistled for goes first */ if (e && this.calm > 40 && !e.go && !e.catch9 && !e.warn) add(e.q.pos.x, e.q.pos.y, 1.9, `Stroke ${this.name(k)}`, () => this.stroke(k), { pull: -3 });
  }
  stroke(k) {
    const G = this.G, a = G.a, f = this.own[k]?.f, others = PETS.filter(q => q !== k && this.has(q)); if (!f) return; const p = f.q.pos; if (!f.on9) { a.yaw = yawTo(p.x - a.pos.x, p.y - a.pos.y); move(a, 'leanin'); } this.herd.joy(f); f.t = 4;
    G.ui.dialog([['', pick(SAYS.stroke[k])]], [['Good.', null], ['You need another name.', () => this.rename(k)], ...others.slice(0, 3).map(q => [`Go home. ${this.name(q)} comes along.`, () => this.swap(q)])], G);
  }
  swap(k) { const G = this.G, r = this.rec(k); this.take(k); const o = this.home.out?.[k]; if (o) this.home.drop(k); r.leaves = 0; if (G.W.zone) this.herd.model(k); }
  rename(k) { ask(this.G, k, n => { this.s.L[k].name = n; this.G.snd.play('item'); this.G.ui.toast(`${n} it is`, 'quest'); this.G.store(); }, this.name(k)); }
}
export { KINDS, PETS, coatsOf };

// One evening in the Silk Theatre: the hall, the friends, the fight, and the bow afterwards. index.js makes one each time she goes in, and everything it has made goes back when she comes out.
import { Actor, MOVES, move } from '../../rig.js';
import { LEAN, whole } from '../../shelf.js';
import { pack } from '../../load.js';
import { keep, safe } from '../../safe.js';
import { usual, shareOf } from '../../loot_table.js';
import { levelOf } from '../../levels.js';
import { face } from '../../faces.js';
import { folksOf } from '../folks.js';
import { Hall, OX, ZONE, UP, where } from './hall.js';
import { HALL } from './fight.js';
import { Show } from './show.js';
import { Band } from './band.js';
import { HEAD, ROWS } from './words.js';
import { Hush } from '../tide/beasts/hush.js'; // cards about finds, skills and echoes wait until she comes out
const PI = Math.PI, hyp = Math.hypot, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), yawTo = (x, y) => Math.atan2(x, -y), rr = (a, b) => a + (b - a) * Math.random();
export const WHO = ['iseul', 'sable', 'bram'], HAND = 'bram';
// Her blows and her life are measured against what people usually wear at her level (loot_table.js), so better gear counts, but twice as good is not twice as easy. Creatures elsewhere grow with her level to make up for
// that usual gear. The moth does not, so this growth is taken out of G.level again: hard is what the chosen difficulty says, soft turns a blow of the fight into one that hits usual armour
const against = G => { const l = G.save.lvl, u = usual(l), L = levelOf(G.save), root = (v, a, b) => clamp(Math.sqrt(v), a, b); return { edge: root(G.atk / (11 + 2.6 * (l - 1) + u.atk), .8, 1.4), life: root(G.maxHp / (100 + 16 * (l - 1) + 15 * Math.min(8, l / 2.2) + u.hp), .85, 1.35), hard: L.foe, soft: L.hurt / (G.level?.hurt || 1) / (1 - shareOf(u.guard, l)) }; };
const EDGE = { x: 0, y: HALL.edge + 1.0 }, STAND = { sable: [-2.1, HALL.edge + 1.5], iseul: [2.1, HALL.edge + 1.4], bram: [-3.9, HALL.edge + 2.4] };
export class Evening {
  // o: { bow: only the bow is left, tries, lost, won, home: { x, y, zone }, end(won, why), tell(name) }
  constructor(G, o) { this.G = G; this.o = o; this.F = folksOf(G); this.show = null; this.on = 0; this.t = 0; }
  // behind the curtain: the files, the hall, the friends and the audience
  async raise() {
    const G = this.G, snd = G.snd; for (const k of ['fathom', 'queen3', 'glimmer']) snd.want?.(k); const M = this.o.bow ? null : await pack(where('theatre_moth')); this.moth = M && (M.moonmoth || Object.values(M)[0]); this.hall = new Hall(G); await this.hall.raise(); const P = this.hall.P; P.mood = () => this.mood; P.view = (g, x, y) => this.show ? this.show.look(x, y) : [x, y];
    if (LEAN) await whole([...new Set([...WHO, 'masque'].map(k => G.models[this.F.row(k)?.model || k]?.geo?.attributes.position?.pack).filter(Boolean))]); /* on a phone their shapes went away together with the city */ this.need = 1; await this.F.need(WHO); await this.seats();
  }
  // the audience: dried silk over a seat, and in each of them somebody who waits for the end of the play
  async seats() {
    const G = this.G, M = G.models.masque; this.rows = []; if (!M) return; const side = h => hyp(h.x - OX + 13.6, h.y - 3), L = LEAN ? [...this.hall.husks].sort((p, q) => side(p) - side(q)).slice(0, 6) : this.hall.husks; /* a phone has room only for those whom the picture shows when they clap */ const pics = G.ui.pics; if (pics && !pics.crowd) { const o = safe('faces', { f: () => face(G, 'masque', { scale: 1.56 }) }, 'f'); if (o) { pics.crowd = o.small; if (pics.big) pics.big.crowd = o.big; } }
    for (const h of L) { const a = new Actor(M, rr(1.48, 1.62), .62); if (a.ix.wp !== undefined) a.bones[a.ix.wp].scale.setScalar(.001); a.pos.set(h.x, h.y, h.z); a.yaw = a.yawT = yawTo(OX - h.x, 6 - h.y); a.root.visible = false; a.info = { name: 'A mask' }; G.S.add(a.root); this.rows.push({ a, h, up: 0, t: 0, d: rr(.2, 1.9) }); }
  }
  get mood() { const S = this.show; return !S ? 'theatrewon' : S.dark > .3 ? 'theatrenight' : S.swarm ? 'theatrewon' : S.F.moth.phase === 3 && !S.F.over ? 'theatreangry' : 'theatre'; }
  get fighting() { return !!this.show && !this.show.F.over; }
  enter() {
    const G = this.G; this.on = 1; G.hooks = []; this.zoom0 = G.zoomT; this.hall.enter(); this.cover(); for (const id of WHO) { const p = this.F.get(id); if (p?.a) p.a.info.zone = ZONE; } this.curtain = .5; G.place = null; this.flask = [G.save.flask, G.save.tea]; if (this.o.bow) { this.calm(1); return; }
    const a = G.a, who = this.F.who(WHO, 9).filter(w => this.F.get(w.id)?.a).map(w => ({ ...w, hand: w.id === HAND ? 1 : 0 })); G.save.hp = G.maxHp; G.save.lt = G.maxLt; a.pos.z = UP;
    this.show = new Show(G, { who, tries: this.o.tries || 1, won: this.o.won || 0, lost: this.o.lost || 0, own: 9, ...against(G), hall: this.hall, moth: this.moth, kit: this.hall.kit, seen: () => {}, told: (n, d) => this.told(n, d) }); this.band = new Band(G, this.show); this.wait9 = new Hush(G); G.cine = { x: OX, y: 9.4, t: 0, dur: 3.2, zoom: LEAN ? 13.6 : 15.5 };
  }
  // the game's own ways are covered while she is in here. A journey that is kept in here goes on in front of the door, because the hall is built for one evening only
  cover() {
    const G = this.G, H = this.o.home, me = this, base = Object.getPrototypeOf(G); this.own = ['fall', 'slain', 'store', 'spots'].map(k => [k, Object.getOwnPropertyDescriptor(G, k)]);
    G.store = () => { if (!G.playing || G.a.dead) return; const s = G.save; s.zone = H.zone; s.x = H.x; s.y = H.y; keep(s); }; G.fall = () => { if (me.show) me.show.heroDown(); else base.fall.call(G); }; G.slain = f => { if (!me.show) base.slain.call(G, f); };
    G.spots = () => { const b = me.show?.near; if (b) { b.fn ||= () => {}; G.usable = [b]; G.nearest = b; return b; } if (me.fighting && me.show.F.on) { G.usable = []; G.nearest = null; return null; } return base.spots.call(G); };
    const f = G.finish; if (f) { const v = f.view; this.fin = [f, Object.getOwnPropertyDescriptor(f, 'view')]; f.view = (k, q) => q?.kind === 'moonmoth' || q?.kind === 'silk' ? false : v.call(f, k, q); } /* its wings are too large for the game's own close views, show.js has better ones */
  }
  uncover() { const G = this.G; for (const [k, d] of this.own || []) { delete G[k]; if (d) Object.defineProperty(G, k, d); } this.own = null; if (this.fin) { const [f, d] = this.fin; delete f.view; if (d) Object.defineProperty(f, 'view', d); this.fin = null; } }
  // the friends say once an evening what to do, when it happens for the first time
  told(n, d) {
    const S = this.show, F = S?.F; if (!F) return; const B = F.moth, k = n === 'sat' ? d.lamp >= 0 && F.irons[d.lamp].st === 'up' ? 'rope' : '' : n === 'night' ? d.on ? 'night' : '' : n === 'hark' ? 'hark' : n === 'dance' ? 'dance' : n === 'pinned' ? 'pinned' : n === 'asleep' ? d.m?.me ? '' : 'asleep' : n === 'tie' ? 'thread' : n === 'hoist' ? 'hoist' : ''; if (n === 'pinned') this.dropped = 1; void B; if (k) this.call(k);
  }
  call(k) { const S = this.show, said = this.said ||= {}; if (said[k] || !S || S.F.over) return; const [who, t] = HEAD[k], m = S.F.men.find(q => q.id === who && !q.down && !q.sleep && !q.held) || S.F.men.find(q => !q.down && !q.sleep && !q.held), a = m && S.by.get(m)?.a; if (!a || this.hush > this.t) return; said[k] = 1; this.hush = this.t + 2.2; this.G.ui.bubble(a, t); this.G.snd.word?.(who, t); }
  // what she may use when no fight is on
  use(add) {
    const G = this.G; if (this.held) return; if (!this.show || !this.show.F.on && !this.show.F.over) add(OX + HALL.door.x, HALL.door.y - .2, 2.0, 'Go back to the market', () => this.o.end(null, 'left')); if (!this.show && !this.bowed) add(OX + EDGE.x, EDGE.y, 2.6, 'Take your bow', () => this.bow()); void G;
  }
  goal() { if (!this.show) return { x: OX + EDGE.x, y: EDGE.y, z: HALL.high + UP }; return this.show.F.on || this.show.F.over ? null : { x: OX, y: 2.6, z: UP }; /* near enough that the moth wakes */ }
  // the fight is over and won: the last of it goes, the silk over the seats falls to dust, and the people in them can be seen
  calm(quick) {
    const G = this.G, S = this.show; if (S) { this.band?.free(); this.band = null; safe('theatre', S, 'free'); this.show = null; } G.ui.boss(null); G.bossFoe = null; G.a.inv = 1.6; if (G.a.dead) G.risen(); this.hall.silver = 1; this.hall.lit.fill(1); for (const s of this.hall.sheets) s.to = 0; this.hall.irons[2].gone = 1; /* it would hang before the faces */ G.zoomT = LEAN ? 13.4 : 14.6; G.snd.music('glimmer'); this.hall.husks.forEach(h => { h.m.visible = false; if (!quick) G.fx.burst({ x: h.x, y: h.y, z: h.z + .7 }, 8, { shape: 1, c: [.93, .94, 1], a: .6, add: 0, v: 1.6, up: 1, g: 1, s: .10, s1: .3, life: 1.2 }); });
    for (const q of this.rows) { q.a.root.visible = true; q.a.chains.forEach(c => { c.p = null; }); move(q.a, 'silkseat', { hold: true }); } for (const id of WHO) { const p = this.F.get(id); if (!p?.a) continue; if (quick) { const i = WHO.indexOf(id); p.to = { x: OX + (i - 1) * 1.6, y: -9.2 - (i === 1 ? .9 : 0) }; p.a.pos.set(p.to.x, p.to.y, UP); } else p.to = { x: p.a.pos.x, y: p.a.pos.y }; p.yaw = null; }
  }
  // ---------- the bow ----------
  bow() {
    const G = this.G, a = G.a; if (this.held) return; this.held = 1; this.title = Object.hasOwn(G.ui, 'title') ? [G.ui.title] : []; G.ui.title = () => {}; /* a piece that she picks up in this moment writes no title over the bow. It lies in her bag all the same */ document.querySelector('#card')?.classList.add('off'); this.b = { t: 0, n: 0 }; a.act = null; a.vel.set(0, 0, 0); a.pos.set(OX + EDGE.x, EDGE.y, HALL.high + UP); a.yaw = a.yawT = 0; a.chains.forEach(c => { c.p = null; }); G.inp.x = G.inp.y = 0; G.ui.quest(G);
    for (const id of WHO) { const p = this.F.get(id); if (!p?.a) continue; const [x, y] = STAND[id]; p.to = { x: OX + x, y }; p.yaw = 0; p.a.act = null; p.a.pos.set(OX + x, y, HALL.high + UP); p.a.yaw = p.a.yawT = 0; p.a.chains.forEach(c => { c.p = null; }); } const g = HALL.high; G.cine = { x: OX, y: 4.6, t: 0, dur: 99, zoom: LEAN ? 15 : 17 };
    this.see({ eye: [OX + 1.7, EDGE.y + 5.0, g + 2.5], at: [OX - .1, EDGE.y - 2.6, g + 1.0], eye2: [OX + .9, EDGE.y + 4.6, g + 2.3], at2: [OX, EDGE.y - 3.0, g + 1.1], long: 4.6, fov: 52 });
  }
  see(o) { return Show.prototype.view.call({ G: this.G }, { t: 1.6, in: .02, slow: 0, ...o }); }
  bowing(dt) {
    const G = this.G, b = this.b, a = G.a, at = s => b.t < s && b.t + dt >= s; if (at(.9)) { a.act = null; move(a, 'bow', { hold: true }); } if (at(3.6)) a.act = null; if (at(1.4)) for (const id of WHO) { const p = this.F.get(id); if (p?.a) move(p.a, 'bow', { dur: 2.2 }); }
    for (const [i, s] of [[0, 5.4], [1, 6.9], [2, 8.3]]) if (at(s)) { const q = this.near[i % this.near.length], [w, t] = ROWS[(this.o.late ? 2 : 0) + i] || ROWS[i]; if (q) { G.ui.bubble(q.a, t); G.snd.word?.(w, t); } } if (at(4.7)) this.see({ eye: [OX - 7.4, -2.6, 2.3], at: [OX - 13.9, .9, 1.55], eye2: [OX - 7.6, -1.2, 2.2], at2: [OX - 13.9, 1.3, 1.55], long: 4.9, fov: 46 }); if (b.t > 4.6) G.lights.push({ x: OX - 11.2, y: .2, z: 3.6, r: 9, c: [1, .84, .58], i: 1.25 }); if (b.t > 1.2 && b.t < 9 && (b.n -= dt) < 0) { b.n = .06; G.snd.play('step', rr(.05, .16)); } b.t += dt; if (b.t > 10.2 && !b.end) { b.end = 1; G.cine = null; this.held = 0; this.bowed = 1; this.o.end(true, 'bow'); }
  }
  // those of the audience who sit where the picture can see them
  get near() { const d = q => hyp(q.a.pos.x - OX + 13.6, q.a.pos.y - 3); return [...this.rows].sort((p, q) => d(p) - d(q)); }
  // ---------- every frame ----------
  tick(dt) {
    const G = this.G; if (!this.on) return; this.t += dt; this.wait9?.tick(1); this.upright(); if (G.place !== 'The Silk Theatre') { G.place = 'The Silk Theatre'; G.ui.place(G.place); } if (this.curtain > 0) { this.curtain -= dt; G.fadeT = 1; if (this.curtain <= 0) { G.fadeT = 0; if (this.show) G.ui.title('The Silk Theatre', 'It sleeps where the last play ended'); } }
    const S = this.show; if (S) {
      try { S.tick(dt); this.band?.tick(dt); this.bad = 0; } catch (e) { if (!this.bad) console.error('theatre', e); this.bad = (this.bad || 0) + dt; if (this.bad > 1.5 && !this.over) { this.over = 1; this.o.end(null, 'broken'); } return; } const F = S.F; if (F.on && !F.over) { const q = F.t - (F.t0 ?? F.t); if (q > 7 && !F.lamps.some(l => l.on) && !F.night) this.call('lamp'); if (F.rage > 0) this.call('late'); }
      if (F.over === 'won' && !this.news) { this.news = 1; G.ui.quest(G); }
      if (F.over && !this.over && S.dead > (F.over === 'won' ? 11.5 : 1.6)) { this.over = 1; if (F.over === 'won') { this.calm(); this.o.end(true, 'won'); } else { const s = G.save; s.flask = Math.max(s.flask, this.flask[0]); s.tea = Math.max(s.tea, this.flask[1]); const why = this.why(S), go = () => { G.risen(); this.o.end(false, why); }; if (G.a.dead) G.ui.fallen(go); else go(); } }
    } else {
      this.hall.tick(dt, 0, null); if (this.b && !this.b.end) this.bowing(dt); for (const q of this.rows) { const a = q.a; if (!a.root.visible) continue; if (this.b) { q.t += dt; if (!q.up && q.t > q.d) { q.up = 1; a.act = null; move(a, 'silkrise'); } else if (q.up && !a.act) move(a, MOVES.clap && Math.random() < .75 ? 'clap' : 'dencheer'); } a.update(dt, .2); }
    }
  }
  // figures lean back a little for the view from above. In a view from near by the game puts its own people upright, and these here are not on its list
  upright() { const c = this.G.magic?.cam, k = c?.on ? c.leanK : 1; if (k === 1 && this.k9 === 1) return; this.k9 = k; for (const a of [...WHO.map(id => this.F.get(id)?.a), ...this.rows.map(q => q.a)]) if (a) { a.lean9 ??= a.lean; a.lean = a.mat.uniforms.uLean.value = a.lean9 * k; } }
  // what hurt her most, for the advice at the door
  why(S) { const by = S.hurt9 || {}, k = Object.keys(by).sort((p, q) => by[q] - by[p])[0]; if (!this.dropped) return 'rope'; return { legs: 'legs', leg: 'legs', wing: 'wing', dark: 'dark', eyes: 'eyes', silk: 'silk', fall: 'silk', iron: 'iron' }[k] || 'legs'; }
  free() {
    if (this.title) { const u = this.G.ui; if (this.title[0]) u.title = this.title[0]; else delete u.title; this.title = null; }
    const G = this.G; this.on = 0; this.wait9?.free(); this.wait9 = null; if (this.own) this.uncover(); this.band?.free(); this.band = null; if (this.show) { safe('theatre', this.show, 'free'); this.show = null; } try { G.magic?.cam?.end?.(1); } catch { /* there was none */ } for (const q of this.rows || []) { G.S.remove(q.a.root); q.a.mesh.skeleton.dispose(); q.a.mat.dispose(); } this.rows = [];
    if (this.hall) { this.hall.leave(); this.hall.free(); this.hall = null; } if (this.need) { this.F.free(WHO); this.need = 0; } const m = this.moth; if (m) { m.geo?.userData?.cast?.dispose?.(); m.geo?.dispose?.(); this.moth = null; } G.ui.boss(null); if (this.zoom0) G.zoomT = this.zoom0; G.cine = null; if (G.a.act && /^(silk|den)/.test(G.a.act.name)) G.a.act = null; G.a.air = 0;
  }
}
void PI;

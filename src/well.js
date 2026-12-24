import * as T from '../vendor/three.module.js';
import { MOOD } from './game.js';
import { move } from './rig.js';
import { GEAR } from './gear.js';
import { safe, part } from './safe.js';
import { OX, LOOKS, MOODS, moodOf, Stock, build } from './well_rooms.js';
import { enlist, arrive, wakeUp, twist, squad, tint, Hazards, habits, weigh, guardFor, GUARDS, KINDS, hpAt, can } from './well_foes.js';
import { STORIES } from './well_dress.js';
import { Bless } from './well_bless.js';
import { TASKS } from './well_tasks.js';
import { quiet, top, shed } from './well_quiet.js';
import { PUFF, EMBER, STAR } from './fx.js';
// The Well: a dungeon without a bottom. Every floor is one room, made fresh from a number, with one thing to do in it.
const hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), PI = Math.PI;
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const BED = { cellar: { well: .9 }, flood: { well: .6, drips: .8 }, forge: { well: .4, forge: .8 }, frost: { well: .6, gale: .3 }, root: { well: .8, cave: .4 }, mirror: { well: .7, palace: .5 } }, HOW = { forge: 'ember', frost: 'frost', flood: 'glow' }, SONG = { hollow: 'boss', varrow: 'lord', salamander: 'glimmer', unfinished: 'unfinished', maelis: 'queen1' };

// ---------- one floor ----------
class Floor {
  constructor(well, R, spec) { Object.assign(this, { well, G: well.G, R, spec, n: spec.n, look: spec.look, rnd: rng(spec.seed ^ 0x51f15e), hz: well.hz, props: [], uses: [], folk: [], fires: [], coming: 0, lights: 0, done: 0, age: 0, lone: 0 }); this.room = Math.min(8.4, 3.5 + Math.min(this.n, 30) * .12 + Math.max(0, this.n - 30) * .04); }
  get live() { return this.well.floor === this; }
  get left() { let n = 0; for (const f of this.G.foes) if (!f.dead && !f.prop) n++; return n; }
  // places in the room
  spots(n, o = {}) { return this.R.spots(n, o); }
  spot(o = {}) { const a = this.G.a.pos, q = { from: 4, gap: 1.2, apart: 5.5, away: [{ x: a.x, y: a.y }], ...o }; if (o.away && !o.soft) q.away = [...o.away, { x: a.x, y: a.y }]; for (const k of [{}, { apart: 3.6 }, { apart: 2.6, gap: .9, far: (o.far || 9) + 6 }, { near: undefined, away: [], from: 2, gap: .7 }]) { const L = this.R.spots(1, { ...q, ...k }); if (L.length) return L[0]; } const s = this.R.start; return { x: s.x, y: s.y, z: s.z }; }
  by(p, r0, r1) { const W = this.G.W, v = new T.Vector3(); for (let i = 0; i < 16; i++) { const a = rr(0, 6.283), r = rr(r0, r1), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r, z = W.z(x, y, p.z + .5); if (Math.abs(z - p.z) > .6 || !W.free(x, y, .55) || !this.R.clearAt(x, y, .6)) continue; return v.set(x, y, z); } return { x: p.x, y: p.y - 1.4, z: p.z }; }
  // foes
  own(f) { if (f) { f.floorOf = this; f.home.x = f.a.pos.x; f.home.y = f.a.pos.y; } return f; }
  put(kind, q, o = {}) { const G = this.G; if (!can(G, kind) || this.left > 9) return null; q ||= this.spot({ from: 5, apart: 6.5 }); const f = this.own(enlist(G, kind, q.x, q.y, this.n, { tint: this.dye(kind), ...o, z: q.z ?? G.W.z(q.x, q.y, 1) })); if (o.how !== '') arrive(G, f, o.how || HOW[this.look]); if (!o.calm) wakeUp(f, rr(.7, 1.5)); return f; }
  dye(k) { if (this.n < 11 || this.rnd() > .5) return null; return this.coat ||= ['ash', 'bone', 'rust', 'moss', 'teal', 'wine', 'violet'][this.rnd() * 7 | 0]; }
  send(budget, { near, far = 11, apart = 5.5 } = {}) { // a group that comes out of the floor, one shortly after the other
    const G = this.G, S = squad(G, this.n, this.look, Math.random, budget, this.lastS), star = this.n > 5 && Math.random() < Math.min(.55, .12 + this.n * .012) ? Math.random() * S.length | 0 : -1; this.lastS = S.id; const taken = near ? [] : null; S.forEach((k, i) => { this.coming++; G.after(.12 + i * .22, () => { if (!this.live) return; this.coming--; if (this.done) return; const q = this.spot({ from: 0, apart, near, far: near ? far : 1e9, away: taken || [], soft: 1 }), b = q && hyp(q.x - G.a.pos.x, q.y - G.a.pos.y) < 2.6 ? this.spot({}) : q; if (i !== star) { this.put(k, b); return; } const t = ['quick', 'leech', 'frost', 'pulse', 'trail', 'slips'][Math.random() * 6 | 0], f = this.put(k, b, { power: 1.7, size: 1.16, coins: 3, xp: 2.2, flask: .2, tint: { quick: 'teal', leech: 'wine', frost: 'pale', pulse: 'violet', trail: 'rust', slips: 'ink' }[t] }); if (f) { f.D.name = `${{ quick: 'Restless', leech: 'Thirsty', frost: 'Frozen', pulse: 'Tolling', trail: 'Burning', slips: 'Shifty' }[t]} ${f.D.name}`; twist(f, [t], this.hz); } }); });
  }
  closest(L) { const p = this.G.a.pos; let b = null, m = 1e9; for (const q of L) { const d = hyp(q.x - p.x, q.y - p.y) + Math.abs((q.z || 0) - p.z) * 2; if (d < m) { m = d; b = q; } } return b; }
  nearest(to = 'Foe') { return this.closest(this.G.foes.filter(f => !f.dead && !f.prop && (!f.hidden || f.a.fade > .4)).map(f => ({ x: f.a.pos.x, y: f.a.pos.y, z: f.a.pos.z, to }))); }
  // things
  solid(fn) { const c = this.R.solid(fn); return c; }
  thing(n, q, o = {}) { const W = this.G.W, m = W.kit[n] ? W.piece(n) : new T.Group(); m.position.set(q.x, q.y, q.z); m.scale.setScalar(o.s || 1); m.rotation.z = o.yaw || 0; this.R.group.add(m); if (o.box) this.solid(() => Object.assign(W.box(q.x, q.y, ...o.box), { z0: q.z, z1: q.z + 2 })); else if (o.r) this.solid(() => Object.assign(W.block(q.x, q.y, o.r), { z0: q.z, z1: q.z + 2 })); return m; }
  chest(q, open) { const W = this.G.W, m = this.thing('chest', q, { s: 1.15, box: [1.1, .8] }), l = W.piece('lid'); l.position.set(0, .33, .52); m.add(l); const c = { ...q, m, lid: l, open: 0 }; (this.chests ||= []).push(c); if (open) this.use({ x: q.x, y: q.y - .5, z: q.z, r: 1.9, label: () => c.open ? null : 'Open the chest', fn: () => { if (c.open) return; c.open = 1; this.G.snd.play('chest'); move(this.G.a, 'raise', { slow: .7 }); this.G.after(.35, () => { this.G.fx.burst({ x: q.x, y: q.y, z: q.z + .9 }, 24, { shape: EMBER, c: [1, .84, .4], v: 1.6, up: 4, g: 4, s: .07, life: .9 }); open(c); }); } }); return c; }
  lift(q) { this.thing('liftC', q, {}); this.use({ ...q, r: 2.4, label: () => 'Take the lift up', fn: () => { const W = this.well, G = this.G; if (this.left) { G.ui.toast('Not while something is hunting you'); G.snd.play('no'); return; } G.ui.dialog([[null, `The lift goes all the way up. You keep what you found, and next time it can bring you back to floor ${this.n}. The blessings stay behind.`]], [['Go up', () => W.home('lift')], ['Stay a while', null]], G); } }); const d = this.well.data; if ((d.lift || 0) < this.n) { d.lift = this.n; this.G.after(2.4, () => { if (this.live) this.G.ui.toast(`The lift stops on floor ${this.n} from now on`, 'steps'); }); this.G.store(); } }
  use(o) { this.uses.push(o); return o; }
  flame(q, k, dt, h = 1) { this.G.fx.fire(q.x, q.y - .02, q.z + h * .82, k, dt, { cold: q.cold ? 1 : 0, seed: q.x * 3 + q.y }); }
  kindle(q, k = 1) { const G = this.G; G.snd.play('fire', .8); G.fx.burst({ x: q.x, y: q.y, z: q.z + 1.1 }, 26, { shape: EMBER, c: [1, .66, .26], v: 2, up: 4, g: 1.6, s: .09, life: .9, r: .2 }); G.magic?.light(q.x, q.y, q.z + 1.4, 8 * k, [1, .68, .32], 1.6, .8); G.fx.decal('wave', q.x, q.y, 1, { life: .7, grow: [.3, 4.4 * k], c: [1, .76, .40, .8], fade: .01, z: q.z }); }
  word() { const G = this.G; G.ui.quest?.(G); }
  open() { const R = this.R; if (this.way) return; this.way = 1; if (R.bar) R.bar.on = 0; }
  win() { if (this.done || !this.live) return; this.done = 1; this.open(); this.well.won(this); this.word(); }
  tick(dt) {
    const G = this.G, R = this.R; this.age += dt; if (this.dirty && (this.dirty -= dt) <= 0) { this.dirty = 0; R.remap(); } this.task?.tick(dt); for (const p of this.folk) p.tick(dt); for (const c of this.chests || []) if (c.open && c.lid.rotation.x > -1.75) c.lid.rotation.x = Math.max(-1.75, c.lid.rotation.x - dt * 5);
    if (this.shade) for (const f of G.foes) if (!f.dead && !f.prop) { const w = this.bright ? 1 : this.shade(f); f.dimK = (f.dimK ?? 0) + (w - (f.dimK ?? 0)) * Math.min(1, dt * 6); f.a.fade = f.dimK; f.a.mat.uniforms.uFade.value = f.dimK; }
    let far = null, n = 0; for (const f of G.foes) { if (f.prop) continue; f.home.x = f.a.pos.x; f.home.y = f.a.pos.y; if (f.dead) continue; n++; if (f.st === 'idle' && !this.shade && this.age > 2) wakeUp(f, .5); if (!f.guardian && !f.thief) far = f; } // somebody who cannot find the way comes to her
    if (n && n < 3 && far && !this.shade && !R.archers && !G.bossFoe && !G.cine) { const p = far.a.pos, a = G.a.pos; if (hyp(p.x - a.x, p.y - a.y) > 8 || Math.abs(p.z - a.z) > 1.6) { if ((this.lone += dt) > 8) { this.lone = 0; const q = this.by(a, 3, 5); arrive(G, far); p.set(q.x, q.y, q.z); far.a.chains.forEach(c => c.p = null); arrive(G, far); far.cd = Math.max(far.cd, 1); } } else this.lone = 0; } else this.lone = 0;
  }
  free() { for (const p of this.folk) p.free(); this.folk.length = 0; for (const p of this.props) p.clear?.(); this.hz.clear(); }
}

export class Well {
  constructor(G) { this.G = G; Object.assign(MOOD, MOODS); this.bless = new Bless(G); this.hz = new Hazards(G); this.floor = null; this.install(); }
  get data() { const s = this.G.save; return s.well ||= { best: 0, lift: 0, lights: 0, runs: 0, up: {}, first: {}, run: null }; }
  get inside() { return this.G.W.zone === 'well'; }
  get n() { return this.floor?.n || 0; }
  // ---------- how the Well takes its place in the game ----------
  install() {
    const G = this.G, me = this, W = G.W; let o = Object.getPrototypeOf(G), d = null; while (o && !(d = Object.getOwnPropertyDescriptor(o, 'site'))) o = Object.getPrototypeOf(o); const site = d.get; Object.defineProperty(G, 'site', { configurable: true, get() { return W.zone === 'well' ? me : site.call(G); } });
    const ready = G.ready.bind(G); G.ready = z => z === 'well' ? (G.loading3 || Promise.resolve()).then(() => Promise.all([G.land('wilds'), G.land('court')])).then(() => me.hall()) : ready(z);
    const stops = G.stops.bind(G); G.stops = () => [...stops(), ...(G.save.posts?.w_top ? [{ id: 'w_top', name: 'The Well', zone: 'well', x: OX + 7.2, y: 1.6, z: 0, lit: true, region: 'The Nightlands' }] : [])];
    const enter = G.enter.bind(G); G.enter = (z, x, y, yaw, quiet) => {
      if (this.guest && !me.moving) { const g = this.guest; this.guest = null; part('the end of a trial', () => g.left?.(!!g.won, g.save === G.save)); }
      if (z === 'well') { if (!me.moving) { me.close(); me.hall(1); const s = me.R.start, near = x !== undefined && me.R.f.walk[me.R.f.at(x, y)] && hyp(x - s.x, y - s.y) < 16 && W.free(x, y, .4); enter('well', near ? x : s.x, near ? y : s.y, near ? yaw : 0, quiet); return; } enter(z, x, y, yaw, quiet); return; }
      const was = me.R; if (was) me.close(); enter(z, x, y, yaw, quiet); if (was) me.drop();
    };
    const fall = G.fall.bind(G); G.fall = () => { if (me.guest && me.inside) { me.trip(); return; } if (me.inside) me.felled = 1; fall(); };
    // while somebody is at a trial, the journey is written down as if they still stood beside the master
    const store = G.store.bind(G); G.store = () => { const g = me.guest; if (!g) return store(); const p = G.a.pos, was = [W.zone, p.x, p.y], b = g.back; g.pack?.(1); W.zone = b.zone; p.x = b.x; p.y = b.y; try { store(); } finally { W.zone = was[0]; p.x = was[1]; p.y = was[2]; g.pack?.(0); } };
    const guide = G.guide.bind(G); G.guide = dt => { guide(dt); if (!me.guest || !me.inside || !G.playing) return; const g = me.goals()[0], on = !!g && !G.ui.talking && g.x !== undefined && !g.bare; G.aims = g ? [{ sign: '', ...g }] : []; G.goalAt = g || null; G.goal.m.visible = on; if (on) G.goal.m.position.set(g.x, g.y, (g.z ?? 0) + .15); };
    const rem = G.remove.bind(G); G.remove = f => { const solid = f.clear && f.pic; rem(f); f.clear?.(); if (solid && me.floor?.live && !me.moving) me.floor.dirty = .25; };
  }
  arena() { return this.R?.arena || null; }
  music() { return this.guest ? this.guest.tune : 'well'; }
  // ---------- rooms come and go ----------
  raise(spec) { // the old room is taken apart before the new one is set up
    this.drop(); const G = this.G, W = G.W; this.stock ||= new Stock(W); const R = this.R = build(W, spec, this.stock); W.places.well = R; MOOD[R.L.mood] = moodOf(R); G.S.add(R.group); R.mood = () => this.floor?.bright ? R.L.mood : R.dim || (R.hub ? 'welltop' : R.L.mood); { const old = new Set(R.group.children); for (const q of R.posts) q.lit = G.climb?.single ? G.climb.single(R, 'lantern', q.x, q.y, q.z) : () => { }; R.loose = R.group.children.filter(c => !old.has(c)); } this.mv = R.movers.map(m => { const r = m.run, g = W.piece(r.n); g.position.set(r.a[0] + OX, r.a[1], r.z); R.group.add(g); return Object.assign(r, { m: g, u: r.phase || 0, dir: 1, rest: r.wait, len: hyp(r.b[0] - r.a[0], r.b[1] - r.a[1]) || 1 }); }); const c = G.ui.charts?.well; if (c) { if (c.c) c.c.width = 0; delete G.ui.charts.well; } return R;
  }
  drop() { const R = this.R, W = this.G.W; if (!R) return; if (this.stock) R.group.remove(this.stock.home); for (const q of R.loose || []) q.traverse(m => { if (m.isInstancedMesh) { shed(m.geometry); m.dispose(); } }); R.free_all(); delete W.places.well; this.R = null; W.lamps.well = []; if (W.zone === 'well') W.zone = 'land'; }
  hall(fresh) { if (this.R?.hub && !fresh) return; if (this.R?.hub && !this.floor?.age) return; this.raise({ seed: 7, shape: 'top', look: 'cellar', edge: 5, floor: 9, lamps: 3, n: 0 }); this.G.W[ 'well'].visible = this.G.W.zone === 'well'; }
  // ends whatever runs: called when a room is left for good
  close() { const F = this.floor; if (F) { if (F.n && !F.lent) this.count(F); F.free(); } this.floor = null; this.hz.clear(); if (this.bless.on) this.bless.stop(); this.G.ui.depth?.(null); }
  enter() {
    const G = this.G, R = this.R; G.hooks = R.rings; weigh(G); if (this.guest) { this.receive(); return; } G.snd.chapter?.('court'); for (const q of R.posts) q.lit(G.save.posts?.[q.id] ? 1 : 0); for (const p of this.folks || []) p.free(); if (R.hub) { const F = this.floor = new Floor(this, R, R.spec); F.task = top(F); G.after(.05, () => { if (F.live) F.word(); }); if (this.news) { const [a, b] = this.news; this.news = null; G.after(.7, () => G.ui.title(a, b)); } return; }
    const F = this.floor = new Floor(this, R, R.spec); F.song = SONG[R.spec.guards?.[0]] && (G.snd.buf?.['music_' + SONG[R.spec.guards[0]]] || G.snd.want) ? SONG[R.spec.guards[0]] : 'boss'; F.task = R.spec.task === 'quiet' ? quiet(F) : TASKS[R.spec.task].make(F); if (TASKS[R.spec.task]?.mood) R.dim = TASKS[R.spec.task].mood; R.remap(); this.sign(); const t = F.task; G.after(.35, () => { if (F.live) G.ui.title(`Floor ${F.n}`, t.title); }); G.after(.05, () => { if (F.live) F.word(); });
  }
  // ---------- rooms lent to the six masters for their trials ----------
  // o: { id, name (of the place), title, spec, back: { zone, x, y, yaw }, tune, make(F) gives the task, left(won, same) when it is over, pack(1 or 0) around every save, again(tries) words after a fall }
  visit(o) {
    const G = this.G; if (this.busy || this.guest || G.a.dead) return false; this.busy = 1; G.fadeT = 1; G.a.inv = 3; (G.snd.play('welldown') || G.snd.play('steps')); this.guest = { tries: 0, won: 0, save: G.save, ...o };
    G.after(.55, () => { this.busy = 0; if (!this.guest) return; this.host(); G.fadeT = 0; }, 1); return true;
  }
  host() { // builds the room afresh and puts the hero at its beginning
    const G = this.G, g = this.guest; if (!g) return; g.tries++; g.won = 0; const ok = part('trial ' + g.id, () => { if (this.floor) this.floor.free(); this.floor = null; this.hz.clear(); const R = this.raise({ n: 0, edge: 4, floor: 5, lamps: 3, sets: [0, 0], m: 1, ...g.spec, seed: (g.spec.seed || 5) + (g.tries - 1) * 13 }); this.moving = 1; try { G.enter('well', R.start.x, R.start.y, R.start.yaw, true); } finally { this.moving = 0; } G.mood = structuredClone(MOOD[G.moodName]); return !!this.floor?.task; });
    if (!ok) { G.ui.toast('The room is shut for now'); this.back(); }
  }
  receive() { // called by the game when the hero stands in the room
    const G = this.G, R = this.R, g = this.guest, F = this.floor = new Floor(this, R, R.spec); F.lent = 1; F.task = g.make(F); if (F.task.mood) R.dim = F.task.mood; R.remap(); if (g.tries === 1) G.after(.35, () => { if (F.live) G.ui.title(g.title, g.name); }); G.after(.05, () => { if (F.live) F.word(); });
    const q = { x: R.start.x, y: R.start.y - .7, z: R.start.z }; F.use({ ...q, r: 1.3, label: () => F.done || F.age < 4 || F.left ? null : 'Go back up for now', fn: () => this.back() });
  }
  trip() { // a fall in a trial costs nothing: the same room again, from the beginning
    const G = this.G, a = G.a, g = this.guest; if (this.busy) return; this.busy = 1; a.dead = 1; move(a, 'fall', { hold: true }); G.snd.play('fall'); G.slow = .7; G.after(1.1, () => { G.fadeT = 1; }, 1);
    G.after(1.75, () => { this.busy = 0; a.dead = 0; a.act = null; if (this.guest !== g || !g) return; G.save.hp = G.maxHp; G.save.lt = G.maxLt; this.host(); G.fadeT = 0; const w = g.again?.(g.tries); if (w) G.after(.8, () => { if (this.guest === g) G.ui.toast(w); }); }, 1);
  }
  again(word) { // the attempt is over without a fall
    const G = this.G, g = this.guest, F = this.floor; if (this.busy || !g || g.won || F.done) return; this.busy = 1; G.a.inv = 3; G.fadeT = 1; G.after(.6, () => { this.busy = 0; if (this.guest !== g) return; this.host(); G.fadeT = 0; if (word) G.after(.8, () => { if (this.guest === g) G.ui.toast(word); }); }, 1);
  }
  back() { const G = this.G, b = this.guest?.back; if (!b || this.busy) return; G.a.inv = 3; G.go(b.zone, b.x, b.y, b.yaw || 0); }
  // ---------- a way down ----------
  plan(n, run) { // which room, which task: never the same as on the two floors before
    const r = rng((run.seed * 31 + n * 9973) | 0), H = run.hist ||= [], last = H.slice(-2), S = { n, seed: (r() * 1e9) | 0, m: r() < .5 ? -1 : 1 }, band = n < 4 ? ['cellar'] : n < 7 ? ['flood', 'flood', 'cellar'] : n < 10 ? ['forge', 'forge', 'flood'] : n < 15 ? ['frost', 'frost', 'forge'] : n < 20 ? ['root', 'frost', 'cellar'] : n < 25 ? ['mirror', 'mirror', 'flood'] : [Object.keys(LOOKS)[rng(run.seed + (n / 5 | 0) * 77)() * 6 | 0], Object.keys(LOOKS)[r() * 6 | 0]]; S.look = band[r() * band.length | 0]; if (r() < .3) { const L = Object.keys(LOOKS).filter(k => k !== S.look); S.other = L[r() * L.length | 0]; }
    if (n % 10 === 0) { S.guards = guardFor(this.G, n, r); S.look = GUARDS[S.guards[0]].look; Object.assign(S, { task: 'guardian', shape: 'arena', edge: 0, floor: 7, lamps: 4, sets: [0, 0] }); } else if (n % 5 === 0) Object.assign(S, { task: 'quiet', shape: 'nook', edge: 4, floor: 5, lamps: 3, sets: [1, 0] });
    else { const ok = (shape, k) => !last.some(h => h.shape === shape) && TASKS[k].on.split(' ').includes(shape), L = Object.keys(TASKS).filter(k => TASKS[k].from <= n && !last.some(h => h.task === k) && TASKS[k].on.split(' ').some(s => ok(s, k)) && (k !== 'cross' || !H.slice(-6).some(h => h.task === 'cross'))); let v = r() * L.reduce((a, k) => a + TASKS[k].w * (H.slice(-6).some(h => h.task === k) ? .45 : 1), 0), k = L[0]; for (const q of L) if ((v -= TASKS[q].w * (H.slice(-6).some(h => h.task === q) ? .45 : 1)) < 0) { k = q; break; } const P = TASKS[k].on.split(' ').filter(s => ok(s, k)); S.task = k; S.shape = P[r() * P.length | 0]; if (TASKS[k].lamps) S.lamps = TASKS[k].lamps; } { const q = rng((S.seed + 77) | 0), A = STORIES[S.look], L = A.filter(s => !H.some(h => h.story === s.id)), P = L.length ? L : A; S.story = P[q() * P.length | 0].id; } return S;
  }
  begin(from = 1) { // starts a new way down
    const G = this.G, d = this.data; d.runs++; d.run = { n: from, seed: (Math.random() * 2e9) | 0, held: {}, hist: [] }; this.start(from, d.run); }
  resume() { const d = this.data; if (d.run) this.start(d.run.n, d.run); }
  start(n, run) {
    const G = this.G, d = this.data, up = d.up || {}, first = !Object.keys(run.held).length; this.got = { coins: G.save.coins, kills: G.save.kills, lights: d.lights || 0, from: n }; this.double = 0; this.bless.start(run.held); this.bless.boost = 1 + .05 * (up.tinder || 0); this.bless.purse = 1 + .15 * (up.purse || 0);
    if (first) { const k = (up.kindling || 0) + Math.floor((n - 1) * .55), r = rng(run.seed + 5); for (let i = 0; i < k; i++) { const o = this.bless.offer(r, 1)[0]; if (o) { const id = o.base; this.bless.held[id] = (this.bless.held[id] || 0) + 1; } } this.bless.floor(); run.held = { ...this.bless.held }; if (k) G.after(1.6, () => G.ui.toast(`${k === 1 ? 'One blessing comes' : `${k} blessings come`} with you`, 'longwick')); }
    (G.snd.play('welldown') || G.snd.play('winch')); this.down_to(n);
  }
  down_to(n) { // out of one room and into the next, behind a dark screen
    const G = this.G, d = this.data, run = d.run; if (this.busy || !run) return; this.busy = 1; G.fadeT = 1; G.a.inv = 3; const spec = this.plan(n, run); G.after(.5, () => { part('floor ' + n, () => { this.set(spec); }); G.fadeT = 0; this.busy = 0; }); }
  set(spec) { // builds the floor and puts her in it. Also used by the tests
    const G = this.G, d = this.data, run = d.run; if (this.floor) this.floor.free(); this.floor = null; this.hz.clear(); if (run) { (run.hist ||= []).push({ task: spec.task, shape: spec.shape, story: spec.story }); if (run.hist.length > 8) run.hist.shift(); run.n = spec.n; run.held = { ...this.bless.held }; } const R = this.raise(spec); this.moving = 1; try { G.enter('well', R.start.x, R.start.y, R.start.yaw, true); } finally { this.moving = 0; } if (this.bless.on) { this.bless.leave(); this.bless.floor(); } const pad = this.bless.on ? d.up?.padding || 0 : 0; if (pad && spec.n > 1) G.save.hp = Math.min(G.maxHp, G.save.hp + G.maxHp * .04 * pad); d.best = Math.max(d.best || 0, 0); G.mood = structuredClone(MOOD[G.moodName]); G.store(); return R;
  }
  sign() { const d = this.data, F = this.floor; if (F?.n) this.G.ui.depth?.(F.n, d.best, this.bless.list()); if (d.run) d.run.held = { ...this.bless.held }; }
  // the task of a floor is done
  won(F) {
    if (this.guest) { const g = this.guest, G = this.G; g.won = 1; G.fightT = 0; for (const s of [...G.shots]) if (s.foe) G.kill(s, true); (G.snd.play('wellopen') || G.snd.play('gaterise')); this.kindleDoor(F.R); G.after(F.task.rest ?? 2.6, () => { if (this.guest === g && F.live) this.back(); }, 1); return; }
    const G = this.G, d = this.data, R = F.R, e = { x: R.exit.x + OX, y: R.exit.y - 1.6, z: R.exit.z }, twice = this.double >= F.n ? 2 : 1, g = F.spec.task === 'guardian'; (G.snd.play('wellopen') || G.snd.play('gaterise')); G.after(.4, () => { if (F.live) { G.snd.play('quest'); this.kindleDoor(R); } }); G.shake(.25); G.fightT = Math.min(G.fightT || 0, 1); d.lights = (d.lights || 0) + (1 + F.lights) * twice; F.lights = 0; const was = d.best || 0; d.best = Math.max(was, F.n); this.pay(e, Math.round((8 + F.n * 1.7) * twice * (g ? 3 : 1))); if (Math.random() < .3 || g) G.loot('flask', e.x, e.y, 1, e.z); G.save.hp = Math.min(G.maxHp, G.save.hp + G.maxHp * .08); for (const s of [...G.shots]) if (s.foe) G.kill(s, true);
    if (d.best > was) this.sign(); G.ui.toast(`${twice > 1 ? 'Paid double. ' : ''}The way down is open`, 'steps'); if (g) this.trophy(F); G.store();
  }
  kindleDoor(R) { const G = this.G, x = R.exit.x + OX, y = R.exit.y, z = R.exit.z; for (const l of R.lamps) if (l.tag === 'way') { l.i = 1.5; l.r = 7; l.c = [1, .78, .44]; } G.fx.burst({ x, y: y - .6, z: z + .3 }, 40, { shape: EMBER, c: [1, .78, .42], v: 2.4, up: 5, g: 1.4, s: .09, life: 1.2, r: 1 }); G.magic?.wave(x, y - 1, z, { r1: 5, h: 1, t: .8, kind: 'light' }); }
  pay(q, n) { const G = this.G, k = Math.min(9, 3 + Math.floor(n / 14)); for (let i = 0; i < k; i++) G.loot('coin', q.x, q.y, Math.max(1, Math.round(n / k)), q.z); }
  trophy(F) { // a chest behind every guardian, and the lift stops here from now on
    const G = this.G, d = this.data, n = F.n, first = !(d.first ||= {})[n], A = F.R.arena; d.lights += 3; const q = { x: A.x - 5.5, y: A.y + 1.5, z: A.z }, p = { x: A.x + 5.6, y: A.y + 1.5, z: A.z }; F.chest(q, () => { d.first[n] = 1; this.pay({ x: q.x, y: q.y - 1.4, z: q.z }, 30 + n * 3); G.save.flask += 1; G.ui.toast(`Red flask x${G.save.flask}`, 'flask'); if (first) { const L = Object.keys(GEAR).filter(k => GEAR[k].slot && k !== 'clear' && !G.save.gear.includes(k)); G.save.charm++; G.ui.toast('Moonsilver charm: +15 health', 'charm'); if (L.length) G.after(.8, () => G.give(L[Math.random() * L.length | 0])); } G.store(); }); F.lift(p); arrive(G, { a: { pos: { x: q.x, y: q.y, z: q.z }, r: .8 } }, 'ember'); arrive(G, { a: { pos: { x: p.x, y: p.y, z: p.z }, r: 1 } }, 'ember'); }
  // cards between floors
  next() {
    if (this.guest) { this.back(); return; } const G = this.G, F = this.floor, d = this.data; if (this.busy || this.asking || !F) return; const n = F.n + 1; if (F.spec.task === 'quiet') { (G.snd.play('welldown') || G.snd.play('steps')); this.down_to(n); return; } this.asking = 1; this.gift(0, () => { this.asking = 0; this.down_to(n); }); void d; }
  gift(stay, then) { const G = this.G, F = this.floor, L = this.bless.offer(Math.random, 3); if (!L.length) { this.pay(G.a.pos, 40 + (F?.n || 0) * 2); G.ui.toast('You have every blessing there is', 'coin'); then?.(); return; } const n = (F?.n || 0) + (stay ? 0 : 1); G.a.want.set(0, 0, 0); G.ui.well({ depth: n, best: this.data.best, blessings: L, pick: id => { this.bless.add(id); this.sign(); then?.(); } }); }
  count(F) { // what a way down was worth, told at the top
    const G = this.G, d = this.data, g = this.got; if (F.spec.task === 'quiet' || F.n % 10 === 0 && F.done) d.lift = Math.max(d.lift || 0, F.n); if (g && G.playing) { const c = Math.max(0, G.save.coins - g.coins), l = Math.max(0, (d.lights || 0) - g.lights), t = `${c} coins, ${l} ${l === 1 ? 'light' : 'lights'}, ${Math.max(0, G.save.kills - g.kills)} foes beaten`; this.news = [this.by === 'lift' ? `Back from floor ${F.n}` : `Floor ${F.n} was too much`, t]; } if (this.by === 'lift' || G.a.dead || this.felled) d.run = null; this.by = null; this.felled = 0; this.got = null; }
  home(by) { const G = this.G; if (this.busy) return; this.by = by; (G.snd.play('wellup') || G.snd.play('winch')); G.fadeT = 1; this.busy = 1; G.a.inv = 3; G.after(.55, () => { this.busy = 0; part('the lift', () => G.enter('well', undefined, undefined, 0)); G.fadeT = 0; }); }
  down() { const G = this.G; G.go('well', OX, 8, 0); }
  leave() { const G = this.G; G.go('palace', 2972, -18.4, PI); }
  // ---------- each step ----------
  tick(dt) {
    const G = this.G, R = this.R, F = this.floor, a = G.a, p = a.pos; if (!R || !F) return; const x = p.x - OX, y = p.y;
    for (const l of R.flames) G.fx.fire(l.x, l.y, l.z, l.s, dt, { cold: l.cold, seed: l.x }); for (const h of R.halos) G.fx.halo(h[0], h[1], h[2], h[3], R.L.lamp[3], .5, h[0]); if (!G.film) G.lights.push({ x: p.x - .3, y: p.y - .1, z: p.z + 1.6, r: R.dim && !F.bright ? 6.6 : 7.4, c: [1, .74, .44], i: a.dead ? .3 : .95 });
    const n = this.guest ? this.guest.name : R.hub ? 'The Well' : (R.named ||= R.L.name[R.spec.seed % R.L.name.length]); if (n !== G.place && !G.film) { if (G.playing) G.ui.place(n); G.place = n; } this.drift(dt); safe('the Well', F, 'tick', dt); habits(G, dt); this.hz.tick(dt); this.bless.tick(dt, this.hz);
    if ((this.bt = (this.bt || 0) - dt) < 0 && !G.film) { this.bt = .4; const b = BED[R.look] || {}; if (G.snd.bed) G.snd.bed(R.hub ? { well: 1, palace: .3 } : F.spec.task === 'quiet' ? { rest: 1, well: .3 } : b); } this.motes(dt, R);
    if (F.way && !this.busy && !this.asking && !a.dead && !G.ui.menu && !G.ui.talking && R.exit && !R.hub && Math.abs(x - R.exit.x) < 1.7 && y > R.exit.y + .1 && Math.abs(p.z - R.exit.z) < 1) { if (F.left) { if (!(this.told > G.time)) { this.told = G.time + 4; G.ui.toast('Not while something is hunting you'); } p.y = R.exit.y + .05; } else this.next(); }
  }
  drift(dt) { const G = this.G, R = this.R; if (!this.mv?.length) return; const all = [G.a, ...G.foes.map(f => f.a), ...Object.values(G.people).filter(p => !p.away)]; R.movers.forEach(m => { const r = m.run; if (r.rest > 0) { r.rest -= dt; if (r.rest <= 0 && hyp(r.m.position.x - G.a.pos.x, r.m.position.y - G.a.pos.y) < 14) G.snd.play('winch', .3); } else { r.u += r.dir * dt * r.speed / r.len; if (r.u >= 1 || r.u <= 0) { r.u = clamp(r.u); r.dir = r.u >= 1 ? -1 : 1; r.rest = r.wait; } } const e = r.u * r.u * (3 - 2 * r.u), X = r.a[0] + (r.b[0] - r.a[0]) * e + OX, Y = r.a[1] + (r.b[1] - r.a[1]) * e; R.f.move(m, X - r.w / 2, Y - r.h / 2, all); r.m.position.set(X, Y, r.z + .02 * Math.sin(G.time * 1.6 + r.a[0])); r.m.rotation.set(.012 * Math.sin(G.time * 1.3 + r.a[0]), .014 * Math.sin(G.time * 1.1), 0); }); }
  motes(dt, R) { const G = this.G, f = G.focus, L = R.look, k = L === 'forge' ? 12 : L === 'frost' ? 10 : 7; if (Math.random() > dt * k) return; const c = L === 'forge' ? [1, .56, .24] : L === 'frost' ? [.86, .93, 1] : L === 'flood' ? [.50, .90, .74] : L === 'root' ? [.60, .86, .98] : L === 'mirror' ? [.78, .84, 1] : [.70, .64, .96]; G.fx.one(f.x + rr(-11, 11), f.y + rr(-7, 7), f.z + rr(-.3, 2.6), { shape: L === 'mirror' ? STAR : EMBER, c, s: rr(.018, .04), a: .7, fadeIn: 4, life: 4, vz: L === 'frost' ? -.35 : .2, vx: rr(-.2, .2), sway: .3 }); void PUFF; }
  // ---------- what others ask of the place Ara is in ----------
  use(add) { const G = this.G, F = this.floor, p = G.a.pos; if (!F || this.busy || this.asking) return; for (const u of F.uses) { if (Math.abs((u.z ?? 0) - p.z) > 1.5) continue; const t = u.label(); if (t) add(u.x, u.y, u.r, t, u.fn); } for (const q of this.R.posts) add(q.x, q.y, 1.7, G.save.posts?.[q.id] ? 'Rest at the lantern' : 'Light the way lantern', () => G.climb.rest(q)); }
  slain(f) { this.bless.slain(f); f.onDeath?.(f); }
  links(R) { return R.links(this.G.save.know?.includes('hook') ? 1 : 0); }
  route(a) { const R = this.R, p = this.G.a.pos, z = a.z ?? R.f.z(a.x, a.y), r = R.f.way(p, { x: a.x, y: a.y, z }, this.links(R)); return { next: r.next, len: r.len, all: r.pts, dz: z - p.z }; }
  goals() { // the first is the one the arrow points to
    const G = this.G; if (!this.inside) return G.W.zone === 'palace' && G.save.stage >= 23 ? [{ kind: 'main', to: 'The Well', x: 2972, y: -17.4, z: G.W.places.palace?.f.z(2972, -17.4) ?? 0, zone: 'palace', text: this.data.best ? `The Well goes on under the palace. Deepest floor so far: ${this.data.best}.` : 'There is a shaft under the palace, and nobody knows where it ends.' }] : []; const F = this.floor, R = this.R; if (!F?.task) return []; const text = F.done ? this.guest ? 'It is done.' : 'The way down is open. Go through the arch.' : F.task.text(), g = F.done && this.guest ? { bare: 1 } : F.done || F.way && F.spec.task !== 'quiet' ? { x: R.exit.x + OX, y: R.exit.y + 1.6, z: R.exit.z, to: 'The way down' } : F.task.goal(); return [{ kind: 'main', zone: 'well', to: '', x: G.a.pos.x, y: G.a.pos.y, z: G.a.pos.z, ...g, text }];
  }
  have() { const F = this.floor; return this.inside && F && !F.done ? F.task?.have?.() || null : null; }
  quest() { if (this.guest && this.inside) return { name: this.guest.title, about: this.guest.about || '', text: this.goals()[0]?.text || '', have: this.have() }; return this.inside ? { name: 'The Well', about: 'A shaft under the palace. Its rooms change whenever nobody is looking.', text: this.goals()[0]?.text || '', have: this.have() } : null; }
}
void KINDS; void hpAt; void tint;

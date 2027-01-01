// The three films of the last act: how Mistwater grows, the evening before the longest night, and the morning after it, which ends the whole story. One shot is one line, as in ../../film.js:
// when it starts and ends, where the camera stands and what it looks at, the lens, how soft the background is, how it opens, and who does what at which second
import * as T from '../../../vendor/three.module.js';
import { Film, SKY } from '../../film.js';
import { WildFilm } from '../../film_wilds.js';
import { clamp, lerp, ss, damp, move } from '../../rig.js';
import { SOFT, EMBER, PUFF } from '../../fx.js';
import { yawTo } from '../../game.js';
import { waiting } from '../../wait.js';
import { folksOf } from '../folks.js';
import { Horde } from './night/horde.js';
import { load } from './night/kit.js';
import { GATES, OUTER } from './night/gates.js';
import { PLACE } from './statue.js';
import { PAIRS } from './rules.js';
import { FILM } from './words.js';
const PI = Math.PI, hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), HX = 111, HY = -2.5, GOLD = [1, .72, .34], BLUE = [.55, .72, 1];
const face = k => f => { const p = f.body(k); if (!p) return [0, 0, 0]; const h = p.shown('head'); return [h.x, h.y, h.z + .05]; };
// the long bridge outside the Boatyard Gate, where the lamps hang that belong to nobody, and the place where the last of them sits
const ROAD = [[179.5, -33.6], [182.5, -35.6], [179.5, -37.6], [182.5, -39.6], [179.5, -41.6], [182.5, -43.6], [179.5, -45.6], [182.5, -47.6]], SEAT = [180.3, -33.0];
const SCENE = {
  town: { len: 41.5, music: 'film_vessel', who: [], back: () => ['land', -.4, -3.4, 0], shots: [
    { t: 0, end: 7.4, eye: [[2.4, -6.6, 2.7], [1.5, -6.0, 2.6]], at: [[-8.5, -1.9, 1.7], [-7.5, -2.0, 1.8]], fov: [42, 38], soft: [5, 30, .003], open: 2.2, mood: 'dusk', set: f => f.arrive() },
    { t: 8.0, end: 12.4, eye: [[62, -14, 9], [68, -12, 8]], at: [[92, -3, 3], [96, -3, 2.6]], fov: [46, 44], soft: [30, 70, .0006], open: .8, mood: 'day', set: f => f.still() },
    { t: 12.4, end: 18.2, eye: [[155.0, -8.8, 4.6], [158.6, -8.4, 4.3]], at: [[156.4, 0, 3.6], [159.4, 0, 3.6]], fov: [44, 42], soft: [9, 34, .002], set: f => f.still() },
    { t: 18.2, end: 24.4, eye: [[96, -40, 5.6], [104, -40.6, 6.4]], at: [[104, -27, 2.4], [110, -26, 2.6]], fov: [46, 44], soft: [14, 50, .001], set: f => f.still() },
    { t: 24.6, end: 31.0, eye: [[HX - 7.5, -13.0, 4.3], [HX - 4.5, -12.6, 4.0]], at: [[HX, HY, 4.0], [HX, HY, 4.8]], fov: [44, 40], soft: [12, 40, .0015], open: .6, mood: 'dusk', set: f => f.hearth(), on: { 1.6: f => { f.G.snd.play('beaconfire', .6); f.burst(HX, HY, 2.6, 60); } } },
    { t: 31.2, end: 41.5, near: f => mid(f, 'muryeong', 'ara'), eye: [[-.5, -3.5, .1], [-.3, -3.0, .1]], at: [[0, 0, -.25], [0, 0, -.2]], fov: [34, 31], soft: [1.2, 9, .010], key: 1, set: f => f.two(), on: { 3.2: f => f.feel('ara', 'smile'), 5.6: f => f.feel('muryeong', 'smile'), 9.4: f => { f.G.fadeT = 1; } } }], said: FILM.town },
  eve: { len: 27, music: 'film_queen', who: ['hesk', 'merrit'], back: P => { const g = P.gate; return ['land', g.rest[0], g.rest[1], yawTo(g.from[0].x - g.rest[0], g.from[0].y - g.rest[1])]; }, shots: [
    { t: 0, end: 9.6, near: f => mid(f, 'captain', 'ara'), eye: [[1.5, -4.2, .2], [1.0, -3.5, .2]], at: [[0, 0, -.25], [0, 0, -.18]], fov: [35, 32], soft: [1.6, 12, .008], open: 1.8, key: 1, mood: 'night', set: f => f.council() },
    { t: 9.6, end: 13.6, near: face('hesk'), eye: [[-1.0, 2.5, .05], [-.8, 2.1, .05]], at: [[-.30, 0, -.16], [-.26, 0, -.12]], fov: [34, 31], soft: [1.0, 8, .010], key: 1, set: f => { f.alone('hesk', 124.4, 69.6, PI + .2); f.place('sorin', 123.0, 69.3, PI - .5, 'smile', f.eyeOf(124.4, 69.6)); } },
    { t: 13.6, end: 18.2, near: face('merrit'), eye: [[1.1, -2.1, .05], [.8, -1.8, .05]], at: [[0, 0, -.12], [0, 0, -.06]], fov: [32, 29], soft: [.8, 7, .012], key: 1, set: f => f.alone('merrit', 181.4, -25.6, -.3) },
    { t: 18.2, end: 27, eye: [[0, 0, 0], [0, 0, 0]], at: [[0, 0, 0], [0, 0, 0]], fov: [42, 36], soft: [10, 40, .0015], set: f => f.road(), run: (f, u, t, dt) => f.coming(t, dt), on: { 7.6: f => { f.G.fadeT = 1; } } }], said: FILM.eve },
  morning: { len: 82, music: 'film_home', who: ['hesk'], back: () => ['land', 123.2, -4.6, 2.6], shots: [
    { t: 0, end: 9.4, eye: [[HX + 7.4, -13.0, 4.1], [HX + 5.2, -12.4, 3.9]], at: [[HX - 1, HY - 3, 3.3], [HX - .6, HY - 3, 3.1]], fov: [44, 41], soft: [7, 34, .002], open: 2.6, mood: 'night', set: f => f.tired(), on: { 1.2: f => { f.want = 'dawn'; } } },
    { t: 9.4, end: 16.6, near: f => mid(f, 'hesk', 'ara'), eye: [[.5, -3.6, .25], [.35, -3.1, .22]], at: [[0, 0, -.06], [0, 0, -.02]], fov: [35, 32], soft: [1.2, 9, .010], key: 1, set: f => f.soup(), on: { 2.6: f => f.feel('ara', 'smile') } },
    { t: 16.6, end: 23.6, near: face('captain'), eye: [[-1.2, -2.1, .05], [-.9, -1.8, .05]], at: [[0, 0, -.1], [0, 0, -.08]], fov: [33, 30], soft: [.8, 7, .012], key: 1, set: f => { f.place('captain', 113.6, -8.4, -.35, 'calm', [108, -30, 4]); f.feel('captain', 'warm'); } },
    { t: 24.0, end: 30.8, eye: 0, at: 0, fov: [40, 37], soft: [4, 24, .004], open: .8, mood: 'dawn', set: f => { f.last(); f.view9(SEAT, [[6.0, -2.6, 2.6], [5.2, -2.2, 2.4]], [[.9, .7, 1.45], [.8, .6, 1.45]]); }, run: (f, u, t, dt) => f.sits(t, dt) },
    { t: 30.8, end: 36.4, eye: 0, at: 0, fov: [36, 33], soft: [1.4, 10, .009], set: f => f.view9(SEAT, [[3.5, -2.7, 2.1], [3.1, -2.4, 2.0]], [[.25, .1, 1.55], [.1, 0, 1.6]]), run: (f, u, t, dt) => f.gives(t, dt) },
    { t: 36.6, end: 48.6, eye: 0, at: 0, fov: [46, 48], soft: [14, 60, .0008], open: .8, mood: 'dusk', set: f => { f.lamps(); f.view9([181, -33.4], [[.1, .6, 2.9], [.1, -.5, 4.4]], [[0, -12, 1.9], [0, -16, 2.3]]); }, run: (f, u, t, dt) => f.come(t, dt), on: { 5.0: f => { f.want = 'night'; } } },
    { t: 49.2, end: 58.2, eye: [[PLACE.x - 6.4, PLACE.y - 9.0, 4.6], [PLACE.x - 5.9, PLACE.y - 7.8, 4.5]], at: [[PLACE.x + .1, PLACE.y, 5.0], [PLACE.x - .1, PLACE.y, 4.8]], fov: [44, 42], soft: [3, 18, .005], open: 1.2, mood: 'day', set: f => f.unveil(), on: { 3.6: f => f.feel('ara', 'warm'), 6: f => f.feel('muryeong', 'smile') } },
    { t: 58.2, end: 63.4, near: f => mid(f, 'ara', 'iseul'), eye: [[.9, 2.5, -.15], [.7, 2.2, -.12]], at: [[0, 0, -.10], [0, 0, -.06]], fov: [38, 35], soft: [1.0, 8, .010], key: 1, on: { 1.2: f => f.feel('iseul', 'smile') } },
    { t: 64.0, end: 82, eye: [[100, 52, 11], [108, 40, 15]], at: [[112, -4, 3], [114, -6, 5]], fov: [44, 50], soft: [40, 120, .0004], open: 1.6, mood: 'dusk', set: f => f.wide(), on: { 2: f => { f.want = 'night'; }, 11.2: f => f.name(1), 16.6: f => { f.name(0); f.G.fadeT = 1; } } }], said: FILM.morning },
};
const VOICE = { town: 'coldtown', eve: 'coldeve', morning: 'colddawn' }; // the names of their recordings in sound/voice/script.json
const mid = (f, a, b) => { const p = face(a)(f), q = face(b)(f); return p.map((v, i) => (v + q[i]) / 2); };
class ColdFilm extends WildFilm {
  constructor(G, P, id, done, kit) { const s = SCENE[id]; super(G, id, done, { shots: s.shots, said: s.said.map(l => [l[0], l[1] ?? P.count]), len: s.len, music: s.music }); this.P = P; this.scene = VOICE[id]; this.kit = kit; this.back = s.back(P); this.props = []; this.lane9 = 0; this.stood = 1; }
  voiceOf(c) { return this.id === 'morning' && c === 5 && this.P.lost ? 15 + Math.min(4, this.P.lost) : c; } // what Kestrin has counted is recorded five times: line 5 for five fires, lines 16 to 19 for fewer
  lane() { return this.lane9; } body(k) { return k === 'ara' ? this.G.a : this.G.folks?.get(k)?.a || this.G.people[k]; } feel(k, m) { const p = this.body(k); p?.feel(m); }
  z(x, y) { return this.G.W.z(x, y, 9); }
  look(m) { super.look(m); if (m === 'day') this.sky = structuredClone(SKY.dawn); }
  // the camera of a shot, counted from a point on the ground
  view9([x, y], eye, at) { const s = this.shots[this.i], z = this.z(x, y), put = L => L.map(p => [x + p[0], y + p[1], z + p[2]]); s.eye = put(eye); s.at = put(at); }
  // two people look each other in the eyes
  facing(a, b) { const p = this.body(a), q = this.body(b); if (!p || !q) return; p.gaze = this.eyes9(b); q.gaze = this.eyes9(a); this.settle([p, q]); } eyes9(k) { const h = this.body(k).shown('head'); return [h.x, h.y, h.z + .02]; }
  // somebody stands here and looks at something. Also those who came from far away
  place(k, x, y, yaw, mood = 'calm', gaze = null) { const G = this.G, far = k !== 'ara' && G.folks?.get(k)?.a; let p; if (k === 'ara') { this.hide(false); p = G.a; p.pos.set(x, y, this.z(x, y)); p.vel.set(0, 0, 0); p.act = null; p.yaw = p.yawT = yaw; p.home = { x, y, yaw }; p.chains.forEach(c => { c.p = null; }); p.feel(mood); } else if (far) { p = far; G.folks.get(k).mine = 1; p.pos.set(x, y, this.z(x, y)); p.vel.set(0, 0, 0); p.want.set(0, 0, 0); p.yaw = yaw; p.home = { x, y, yaw }; p.chains.forEach(c => { c.p = null; }); p.feel(mood); p.act = null; p.cast = 1; p.go = null; p.root.visible = true; } else if (G.people[k]) { p = this.put(k, x, y, yaw, mood); p.pos.z = this.z(x, y); } else return null; p.gaze = gaze; this.settle([p]); return p; }
  folk(dt) { super.folk(dt); const F = this.G.folks; for (const k of SCENE[this.id].who) { const p = F?.get(k)?.a; if (!p) continue; p.root.visible = !!p.cast; if (p.shade) { p.shade.m.visible = !!p.cast; p.shade.m.position.set(p.pos.x, p.pos.y, p.pos.z + .12); } if (!p.cast) continue; if (p.go) p.want.set(p.go[0], p.go[1], 0); else p.want.set(0, 0, 0); this.G.turn(p, p.home.yaw, 3, dt); this.gazing(p, dt); this.G.shift(p, dt); p.update(dt, .6); } }
  // nobody is on the stage, and the land is there
  still() { this.empty(); for (const k of SCENE[this.id].who) { const p = this.G.folks?.get(k)?.a; if (p) p.cast = 0; } this.hide(true); this.line = 1e4; this.walk = 0; this.G.snd.ambience(.5, .3, 0); }
  burst(x, y, z, n, c = GOLD) { this.G.fx.burst({ x, y, z: this.z(x, y) + z }, n, { shape: EMBER, c, v: 2.2, up: 3.4, s: .08, life: 1.6 }); }
  // ---------- the town ----------
  // people with lamps come over the old bridge
  arrive() { this.still(); for (const [k, x, y, g] of [['sorin', -9.0, -2.4, 1], ['farmer', -11.6, -2.0, 1], ['dalha', -13.8, -2.9, 1]]) { const p = this.place(k, x, y, PI / 2, 'calm'); if (!p) continue; p.home.yaw = PI / 2; if (g) p.go = [1.05, 0]; p.hands = { L: [.16, -.36, 1.06] }; this.carry(p, 'L', .40, 1); } this.place('muryeong', -3.9, -.7, -PI / 2 - .2, 'warm', [-9, -2.4, 2]); this.place('ara', -2.7, -.5, -PI / 2 - .2, 'calm', [-9, -2.4, 2]); }
  hearth() { this.still(); this.place('muryeong', HX + 2.6, HY - 4.6, PI - .4, 'warm', [HX, HY, 3.4]); this.place('captain', HX - 2.4, HY - 5.0, PI + .4, 'calm', [HX, HY, 3.4]); this.place('dalha', HX + 4.2, HY - 3.4, PI - .9, 'smile', [HX, HY, 3.4]); this.place('ara', HX + .6, HY - 5.4, PI, 'warm', [HX, HY, 3.4]); }
  two() { this.still(); this.place('muryeong', HX - .8, HY - 6.2, .5, 'calm', [HX + 3, HY - 14, 1.5]); this.place('ara', HX + .7, HY - 6.1, -.5, 'calm', [HX - 3, HY - 14, 1.5]); }
  // ---------- the evening before ----------
  council() { this.still(); this.place('captain', 110.2, -9.4, .6, 'calm', this.eyeOf(111.8, -9.4)); this.place('ara', 111.8, -9.4, -.6, 'calm', this.eyeOf(110.2, -9.4)); this.place('muryeong', 108.2, -7.6, .3, 'calm'); this.facing('captain', 'ara'); }
  eyeOf(x, y) { return [x, y, this.z(x, y) + 2.3]; }
  alone(k, x, y, yaw) { this.still(); this.place(k, x, y, yaw, 'calm', null); }
  // the lamps along the road go out, and behind them many small lights stand in the dark
  road() {
    const g = this.P.gate, f = g.from[0], [x, y] = g.gate, d = hyp(f.x - x, f.y - y) || 1, u = this.dir = [(f.x - x) / d, (f.y - y) / d], E = (k, h) => [u[0] * k + u[1] * 1.3, u[1] * k - u[0] * 1.3, h]; this.still(); this.view9([x, y], [E(.9, 2.9), E(2.0, 2.6)], [[f.x - x, f.y - y, 1.5], [f.x - x + u[0], f.y - y + u[1], 1.2]]);
    this.unlit = new Horde(this.G, this.kit); this.mob = Array.from({ length: 13 }, (_, i) => ({ kind: i % 5 === 4 ? 'taper' : 'snuff', x: f.x + u[0] * (3 + i * .5) + rr(-5, 5) * Math.abs(u[1]), y: f.y + u[1] * (3 + i * .5) + rr(-5, 5) * Math.abs(u[0]), at: 2.2 + i * .28 })); for (const e of this.mob) { e.yaw = yawTo(-u[0], -u[1]); this.unlit.of(e).fade = 0; } this.out9 = new Set();
  }
  coming(t, dt) {
    const S = this.P.street, g = this.P.gate, L = g.lamps.map(q => [q, hyp(q[0] - g.from[0].x, q[1] - g.from[0].y)]).sort((a, b) => a[1] - b[1]).slice(0, 4); L.forEach(([q], i) => { if (t > .9 + i * .7 && !this.out9.has(i)) { this.out9.add(i); S?.shine(q[0], q[1], 0); this.G.snd.play('inkpop', .6) || this.G.snd.play('gust', .4); } });
    const H = this.unlit; if (!H) return; H.begin(); for (const e of this.mob) { const on = t > e.at; if (on) { const p = e.kind === 'taper' ? .8 : 1.3; e.x -= this.dir[0] * p * dt; e.y -= this.dir[1] * p * dt; H.loop(e, e.kind === 'snuff' ? 'run' : 'walk', e.kind === 'snuff' ? .42 : .6); } H.put(e, e.x, e.y, this.z(e.x, e.y), e.yaw, dt, { glow: 1, fade: on ? clamp((t - e.at) / 1.2) : 0 }); } H.end();
  }
  free() { this.unlit?.free(); this.unlit = null; for (const m of this.props) this.G.S.remove(m); this.props = []; if (this.out9) { for (const q of this.P.gate.lamps) this.P.street?.shine(q[0], q[1], 1); this.out9 = null; } }
  // ---------- the morning ----------
  tired() { this.still(); const s = this.P.statue; if (s) s.hidden = 1; this.place('captain', 108.2, -7.6, .3, 'calm', [111, -20, 1]); this.place('hesk', 112.8, -6.8, -.2, 'calm', [112, -16, .6]); this.place('muryeong', 114.6, -5.8, -.3, 'warm', [111, -2.5, 3]); this.place('iseul', 106.0, -6.2, .5, 'calm', [110, -14, .8]); this.place('ara', 111.2, -8.0, 0, 'calm', [111, -24, 3]); }
  soup() { this.still(); this.place('hesk', 112.5, -7.3, -.75, 'calm'); this.place('ara', 111.0, -7.5, .75, 'calm'); this.facing('hesk', 'ara'); }
  // one of them is still there when it gets light, beside a lamp that is out
  last() { const [x, y] = SEAT; this.still(); this.unlit?.free(); this.unlit = new Horde(this.G, this.kit); this.one = { kind: 'snuff', x, y, yaw: 1.3 }; this.unlit.of(this.one).fade = 1; this.place('ara', x + 1.5, y + 2.3, yawTo(-1.5, -2.3), 'calm', [x, y, this.z(x, y) + 1.3]); this.place('captain', x + .2, y + 3.3, yawTo(-.2, -3.3), 'calm', [x, y, this.z(x, y) + 1.2]); this.hung = []; this.lampAt(...ROAD[0], 0); }
  sits(t, dt) { const H = this.unlit; if (!H) return; H.begin(); H.loop(this.one, 'idle', .5); H.put(this.one, this.one.x, this.one.y, this.z(this.one.x, this.one.y), this.one.yaw, dt, { glow: .5, fade: 1 }); H.end(); }
  // she hangs her own small lamp on the post, and it puts the snuffer down
  gives(t, dt) { const H = this.unlit, a = this.G.a; if (!H) return; if (!this.near9) { this.near9 = 1; this.place('ara', SEAT[0] + 1.0, SEAT[1] + .55, yawTo(-1.2, -.9), 'warm', [SEAT[0], SEAT[1], this.z(...SEAT) + 1.3]); this.place('captain', SEAT[0] + .2, SEAT[1] + 3.3, yawTo(-.2, -3.3), 'calm', [SEAT[0], SEAT[1], this.z(...SEAT) + 1.2]); } const L = this.hung[0]; if (t > 1.3 && !L.lit) { L.lit = 1; this.G.snd.play('fire', .6); this.burst(L.x, L.y, 2.1, 18); } this.one.yaw = damp(this.one.yaw, yawTo(ROAD[0][0] - SEAT[0], ROAD[0][1] - SEAT[1]), 2, dt); H.begin(); H.loop(this.one, t > 1.5 ? 'take' : 'idle', .5); H.put(this.one, this.one.x, this.one.y, this.z(this.one.x, this.one.y), this.one.yaw, dt, { glow: 1, fade: clamp((5.4 - t) / 1.2) }); H.end(); if (t > 4.2) { const k = clamp((t - 4.2) / 1.2); this.G.fx.one(lerp(this.one.x, L.x, k), lerp(this.one.y, L.y, k), this.z(L.x, L.y) + lerp(1.1, 2.1, k), { shape: SOFT, c: BLUE.map((v, i) => lerp(v, GOLD[i], k)), s: .34, s1: .05, a: .9, life: .5 }); } void a; }
  // a plain post with a small lantern
  lampAt(x, y, lit) { const G = this.G, W = G.W, n = ['quaylamp1', 'cg_lamp', 'ln_lamp'].find(k => W.kit[k]), z = this.z(x, y); let m = null; if (n) { m = W.piece(n); m.position.set(x, y, z); G.S.add(m); this.props.push(m); } const q = { x, y, z, lit, m }; (this.hung ||= []).push(q); return q; }
  // the same road, some days later: a lamp for everybody who has none
  lamps() { this.still(); this.unlit?.free(); this.unlit = null; for (const m of this.props) this.G.S.remove(m); this.props = []; this.hung = []; for (const [x, y] of ROAD) this.lampAt(x, y, 0); this.place('ara', 181.6, -37.0, 0, 'calm', [181, -48, 3]); this.place('captain', 180.3, -36.7, 0, 'calm', [181, -48, 3]); }
  come(t, dt) { const G = this.G; this.hung.forEach((L, i) => { const s = 1.4 + i * 1.15, k = clamp((t - s) / 2.1); if (k > 0 && k < 1) { const e = k * k * (3 - 2 * k), x = lerp(L.x + (i % 2 ? 9 : -9), L.x, e), y = lerp(L.y + 9, L.y, e), z = L.z + lerp(7, 2.0, e) + Math.sin(k * PI) * .8; const q = clamp(hyp(x - this.eye[0], y - this.eye[1]) / 14, .25); G.fx.one(x, y, z, { shape: SOFT, c: BLUE, s: .24 * q, s1: .02, a: .3 + .3 * q, life: .55 }); /* close to the camera a light stays as small as the far ones */ G.lights.push({ x, y, z, r: 3.4, c: BLUE, i: .5 }); } if (k >= 1 && !L.lit) { L.lit = 1; G.snd.play('ring', .25); this.burst(L.x, L.y, 2.0, 12); } }); void dt; }
  unveil() { this.still(); for (const m of this.props) this.G.S.remove(m); this.props = []; this.hung = null; const s = this.P.statue9(), x = PLACE.x, y = PLACE.y, up = [x, y, this.z(x, y) + 4.4]; s.hidden = 0; this.place('ara', x - .7, y - 3.4, PI - .1, 'calm', up); this.place('iseul', x + .8, y - 3.3, PI + .15, 'smile', up); this.place('muryeong', x - 2.5, y - 2.9, PI - .5, 'warm', up); this.place('dalha', x + 2.6, y - 2.5, PI + .6, 'smile', up); this.place('sorin', x - 3.8, y - 1.6, PI - 1.0, 'calm', up); }
  wide() { this.still(); this.want = null; }
  update(dt) { super.update(dt); const G = this.G; if (G.film !== this) return; for (const L of this.hung || []) if (L.lit) G.lights.push({ x: L.x, y: L.y - .3, z: L.z + 2.0, r: 4.6, c: GOLD, i: .7 }); for (const L of this.hung || []) if (L.lit && Math.random() < dt * 30) G.fx.one(L.x, L.y - .05, L.z + 1.95, { shape: SOFT, c: GOLD, s: .22, s1: .16, a: .5, life: .3 }); }
  stop() { if (this.G.film !== this) return; this.free(); const F = this.G.folks, L = SCENE[this.id].who; for (const k of L) { const p = F?.get(k); if (p) { p.mine = 0; if (p.a) { p.a.cast = 0; p.a.gaze = null; } } } F?.free(L); super.stop(); }
}
const soon = (p, s) => Promise.race([Promise.resolve(p).catch(() => 0), new Promise(r => setTimeout(r, s * 1000))]);
export async function play(G, P, id, done) {
  G.ui.menu = null; G.fadeT = 1; G.waits = true; const S = SCENE[id], F = folksOf(G); if (S.who.length) { const g = S.back(P); for (const k of S.who) { const p = F.get(k); if (p && !p.a) p.to = { x: g[1], y: g[2] }; } }
  P.posts.hush = 1; if (id === 'morning') { P.dawn = 1; P.show(); } const need = id !== 'town' ? load() : null; if (id === 'morning') P.statue9().build(); let kit = null; await waiting(Promise.all([new Promise(r => setTimeout(r, 700)), soon(G.snd.want?.(S.music), 6), soon(G.snd.wantSay?.(VOICE[id]), 8), soon(F.need(S.who), 20), soon(need?.then(k => { kit = k; }), 20)]), ''); G.waits = false; P.posts.tick(1); return new ColdFilm(G, P, id, () => { P.posts.hush = 0; P.posts.dirty = 1; done(); }, kit);
}
void Film; void T; void PUFF; void OUTER; void PAIRS; void ss; void move;

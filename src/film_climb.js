import { waiting } from './wait.js';
import { Film, SKY } from './film.js';
import { MOVES, move, clamp, lerp, ss, damp, CARRY } from './rig.js';
import { PUFF, EMBER, SOFT } from './fx.js';
import { FOES } from './foes.js';
// The two scenes of The Climb: the garrison wakes at the gate, and Ara relieves Lord Varrow of the watch.
const rr = (a, b) => a + (b - a) * Math.random(), PI = Math.PI, R = 600, K = 900, COLD = [.45, .70, 1], GOLD = [1, .62, .28];
const HEAD = f => { if (!f.v) return [VX, VY, 11.2]; const h = f.v.a.shown('head'); return [h.x, h.y, h.z]; };
const GATE = [
  // the keep, far off over the clouds, with a light where no light should be
  { t: 0, end: 5, eye: [[R - 13, 86, 13.2], [R - 11.6, 90, 13.8]], at: [[R + 1, 140, 19], [R + 1, 140, 20]], fov: [30, 28], soft: [40, 60, .001], open: 1.8, mood: 'gate', set: f => f.ridge(), on: { 2.0: f => f.G.snd.play('bellwatch', .8) } },
  // she stops
  { t: 5, end: 9.8, eye: [[R + 1.7, 117.6, 10.9], [R + 1.45, 117.2, 11.1]], at: [[R, 113.9, 11.0], [R, 114.3, 11.25]], fov: [33, 28], soft: [1.4, 8, .011], key: 1, set: f => { f.stand(R, 111.4); }, run: (f, u, t) => { f.walk = t < 2.0 ? .44 : 0; if (t > 2.6) f.G.a.gaze = [R + 3, 140, 27]; } },
  { t: 9.8, end: 12.2, eye: [[R - 1.5, 110.6, 12.2], [R - 1.45, 110.9, 12.2]], at: [[R + 2.6, 136, 19], [R + 2.6, 136, 19.6]], fov: [36, 34], soft: [18, 40, .003], on: { .05: f => f.G.snd.play('coldlight', 1), .5: f => { f.flare = 1; } } },
  // one helm after another fills with light
  { t: 12.2, end: 15.2, eye: [[R - 21.4, 126.0, 16.2], [R - 16.4, 125.8, 16.5]], at: [[R - 19.2, 133.4, 16.3], [R - 15.0, 133.4, 16.4]], fov: [35, 35], soft: [2.6, 9, .008], dens: .04, set: f => f.garrison(), run: (f, u, t) => f.waking(t) },
  { t: 15.2, end: 18, eye: [[R + 10.4, 127.9, 15.2], [R + 11.6, 127.6, 15.3]], at: [[R + 13.4, 133.3, 16.5], [R + 14.4, 133.3, 16.7]], fov: [36, 34], soft: [2, 8, .009], dens: .04, run: (f, u, t) => f.waking(t + 3) },
  // the lord of the place
  { t: 18, end: 22.6, eye: [[R + 2.6, 128.9, 18.4], [R + 2.1, 129.6, 18.6]], at: [[R, 134.0, 20.2], [R, 134.0, 20.5]], fov: [34, 30], soft: [2, 9, .009], dens: .03, set: f => f.lord(), on: { 1.7: f => { f.turn = 1; f.G.snd.play('mailstep', 1); }, 1.4: f => f.G.snd.play('lordgrunt', .4) } },
  { t: 22.6, end: 26, eye: [[R - 1.5, 124.5, 11.6], [R - 1.3, 124.2, 11.55]], at: [[R, 121.2, 11.3], [R, 121.2, 11.4]], fov: [30, 27], soft: [.8, 5, .013], key: 1, set: f => { f.stand(R, 121.2); f.G.a.gaze = [R, 133, 19.6]; f.G.a.feel('stern'); } },
  { t: 26, end: 31, near: HEAD, eye: [[1.5, -4.3, -.55], [1.05, -3.6, -.25]], at: [[0, 0, -.25], [0, 0, .02]], fov: [27, 22], soft: [.6, 4, .014], key: 1 },
  // and the gate comes down
  { t: 31, end: 32.0, eye: [[R + 1.5, 125.6, 9.8], [R + 1.5, 125.4, 9.8]], at: [[R, 133.4, 11.6], [R, 133.4, 11.0]], fov: [44, 44], soft: [4, 12, .004], on: { .12: f => { f.drop = 1; }, .24: f => { f.G.snd.play('gatefall', 1); f.G.shake(1); for (let i = 0; i < 40; i++) f.G.fx.one(R + rr(-2.6, 2.6), 133 + rr(-.6, .2), 9.1, { shape: PUFF, c: [.92, .95, 1], a: .7, add: 0, s: rr(.1, .3), s1: rr(.5, 1), life: rr(.6, 1.4), vx: rr(-2, 2), vy: rr(-3, -.5), vz: rr(.4, 2) }); } } },
  { t: 32.0, end: 36, eye: [[R - 3, 115, 12.4], [R - 4, 109, 18]], at: [[R, 134, 14.6], [R, 134, 15.8]], fov: [38, 42], soft: [20, 40, .002], on: { .2: f => f.title(1, 'Varrow Keep'), 3.3: f => { f.title(0); f.G.fadeT = 1; } } },
];
const GATE_SAID = [[6.0, 'Nobody has lived up here for sixty years.'], [10.4, 'So who lit that?'], [18.4, 'Halt.'], [20.0, 'Who walks on my wall?'], [22.9, 'I carry the lantern now.'], [25.8, 'You are not the relief.'], [28.05, 'Nobody passes until the relief has come.']];
const VX = K, VY = 98.6, AY = 95.6;
const RELIEF = [
  { t: 0, end: 4.4, eye: [[K - 5.4, 92.6, 10.6], [K - 4.8, 93.0, 10.9]], at: [[K - .1, 97.4, 10.9], [K - .1, 97.4, 10.5]], fov: [38, 35], soft: [3, 12, .006], open: .8, mood: 'roof', set: f => f.roof(), on: { .5: f => f.act(f.v, 'vkneel', { slow: .8 }), 1.2: f => { f.G.snd.play('greatslam', .8); f.G.shake(.8); f.dust(VX - .5, VY - .8, 9.1, 26); } } },
  { t: 4.4, end: 14, near: HEAD, eye: [[-2.0, -2.9, .02], [-1.55, -2.45, .10]], at: [[.05, 0, .02], [0, 0, .22]], fov: [35, 30], soft: [.9, 5, .012], key: 1 },
  { t: 14, end: 17.6, eye: [[K - 1.05, 98.2, 11.05], [K - .9, 97.9, 11.05]], at: [[K, AY, 11.24], [K, AY, 11.30]], fov: [30, 27], soft: [.6, 4, .014], key: 1, set: f => { f.G.a.gaze = [VX, VY, 10.9]; f.G.a.feel('warm'); } },
  { t: 17.6, end: 22.4, near: HEAD, eye: [[2.0, -2.45, .15], [1.65, -2.15, .12]], at: [[0, 0, .18], [0, 0, .28]], fov: [33, 30], soft: [.7, 4, .013], key: 1, on: { .1: f => f.act(f.v, 'vlook') , 1.6: f => f.act(f.v, 'vspeak') } },
  { t: 22.4, end: 31.4, eye: [[K + 1.7, 99.6, 10.0], [K + 1.35, 99.2, 10.2]], at: [[K, AY, 11.1], [K, AY, 11.6]], fov: [34, 29], soft: [1, 6, .011], key: 1, set: f => { f.G.a.feel('stern'); }, on: { .5: f => { f.G.a.feel('calm'); }, 5.2: f => { move(f.G.a, 'salute', { hold: true }) || move(f.G.a, 'uplift', { hold: true }); f.G.a.feel('warm'); } } },
  // he puts it down
  { t: 31.4, end: 37.6, near: HEAD, eye: [[-1.4, -2.6, .22], [-1.15, -2.35, .16]], at: [[0, 0, .26], [0, 0, .20]], fov: [32, 31], soft: [.7, 4, .013], key: 1, on: { 1.2: f => f.act(f.v, 'vspeak'), 2.3: f => f.act(f.v, 'vrest'), 3.0: f => { f.G.snd.play('coldlight', .5); f.leave(f.v.a); } } },
  { t: 37.6, end: 40.2, eye: [[K - 3.4, 95.2, 9.9], [K - 3.2, 95.6, 10.0]], at: [[K, 104.4, 11.4], [K, 104.4, 12.4]], fov: [42, 40], soft: [6, 14, .004], on: { .4: f => f.catches() } },
  { t: 40.2, end: 45.6, eye: [[K + 5.2, 91.4, 11.4], [K + 3.4, 91.0, 11.8]], at: [[K - 1.2, 100, 10.4], [K - .6, 100, 10.6]], fov: [44, 44], soft: [5, 20, .004], run: (f, u, t) => { [.4, 1.2, 2.0, 2.8].forEach((s, i) => { const m = f.men[i]; if (t > s && m && !m.kn) { m.kn = 1; move(m.a, 'mailkneel', { hold: true }); f.G.snd.play('mailstep', .8); f.G.after(.7, () => f.leave(m.a)); m.gold = 1; } }); }, on: { 4.6: f => { f.G.fadeT = 1; } } },
  // the crossing, at the same hour: first light
  { t: 46, end: 53, eye: [[.2, -8.0, 2.0], [.5, -7.7, 2.1]], at: [[-1.2, -4.9, 2.35], [-1.2, -4.9, 2.4]], fov: [32, 28], soft: [1.2, 7, .011], open: 1.0, mood: 'dawn', key: 1, set: f => f.ford(), run: (f, u, t) => f.far(t), on: { 1.0: f => { const c = f.G.people.captain; c.gaze = [3.5, -20, 11]; c.feel('wonder'); }, 4.6: f => f.G.people.captain.feel('smile') } },
  { t: 53.2, end: 63, eye: [[R - 12, 88, 14.0], [R - 15, 78, 17]], at: [[R + 1, 140, 19], [R + 1, 140, 21]], fov: [30, 34], soft: [50, 60, .001], open: 1.2, mood: 'dawnkeep', set: f => { f.ridge(1); }, on: { 1.8: f => f.title(1, 'The watch is kept'), 8.4: f => { f.title(0); f.G.fadeT = 1; } } },
];
const RELIEF_SAID = [[4.8, 'Sixty winters.'], [7.4, 'I counted every one of them.'], [10.6, 'Nobody came.'], [14.2, 'I came.'], [18.0, 'Then say it. Say it properly.'], [23.0, 'Lord Varrow.'], [25.4, 'The watch is mine now.'], [28.4, 'You are relieved.'], [32.8, 'At last.'], [48.0, 'Well.'], [49.6, 'Would you look at that.']];
export class ClimbFilm extends Film {
  constructor(G, id, done, spec) { super(G, done, spec || (id === 'gate' ? { shots: GATE, said: GATE_SAID, len: 36, scene: 'gate', music: 'film_gate' } : { shots: RELIEF, said: RELIEF_SAID, len: 63, scene: 'relief', music: 'film_relief' })); this.id = id; this.men = []; this.was = { zone: G.W.zone, x: G.a.pos.x, y: G.a.pos.y }; this.k0 = 0; }
  lane() { return this.id === 'gate' ? R : K; }
  title(on, text) { const u = this.G.ui; if (u.filmTitle.length > 1) u.filmTitle(!!on, text); else if (on) u.title?.(text, ''); if (on) this.G.snd.play('ring', .5); }
  man(k, x, y, z, yaw, o = {}) { const G = this.G; if (!FOES[k] || !G.models[FOES[k].model]) return null; const f = G.spawn(k, x, y, { sleep: 1 }), a = f.a; a.pos.z = z; a.yaw = yaw; if (CARRY[k]) a.carry = CARRY[k]; f.marks = f.marks || []; a.ghost = 1; a.fade = 1; a.lean = 0; const g = a.mat.uniforms.uGlow; if (o.dark && g) g.value = 0; f.update = dt => { a.want.set(0, 0, 0); a.vel.set(0, 0, 0); if (f.lit && g) g.value = damp(g.value, 1, 6, dt); if (f.gone && g) g.value = damp(g.value, 0, 3.4, dt); if (f.lit && !f.gone || !o.dark && !f.gone) { const h = a.shown('head'); G.lights.push({ x: h.x, y: h.y - .3, z: h.z, r: 2.6, c: f.gold ? GOLD : COLD, i: .7, own: 1 }); } f.filmCue?.(dt); a.update(dt, .6); }; for (let i = 0; i < 30; i++) a.update(1 / 60, .3); return f; }
  act(f, n, o = {}) { if (f && MOVES[n]) move(f.a, n, { hold: true, ...o }); }
  wake(m) { m.lit = 1; const h = m.a.shown('head'); this.G.snd.play('coldlight', .8); this.G.fx.burst({ x: h.x, y: h.y - .2, z: h.z }, 12, { shape: EMBER, c: COLD, v: .7, up: 1, g: -.3, s: .035, life: .9 }); }
  leave(a) { const h = a.shown('head'), f = this.G.foes.find(q => q.a === a); if (f) f.gone = 1; for (let i = 0; i < 16; i++) this.G.fx.one(h.x + rr(-.14, .14), h.y - .1, h.z + rr(-.1, .1), { shape: EMBER, c: COLD, s: rr(.02, .045), s1: 0, life: rr(1.2, 2.6), vz: rr(.4, 1.3), vx: rr(-.2, .5), sway: .5 }); }
  dust(x, y, z, n) { for (let i = 0; i < n; i++) this.G.fx.one(x + rr(-.5, .5), y + rr(-.3, .3), z, { shape: PUFF, c: [.92, .95, 1], a: .6, add: 0, s: rr(.06, .16), s1: rr(.3, .6), life: rr(.6, 1.3), vx: rr(-1.6, 1.6), vy: rr(-1.4, .6), vz: rr(.3, 1.3) }); }
  stand(x, y) { const G = this.G, a = G.a; this.hide(false); this.walk = 0; a.pos.set(x, y, G.W.z(x, y)); a.want.set(0, 0, 0); a.vel.set(0, 0, 0); a.yaw = PI; a.act = null; a.gaze = null; a.feel('calm'); a.chains.forEach(c => c.p = null); for (let i = 0; i < 40; i++) a.update(1 / 60, .7); }
  ridge(gold) { const G = this.G; if (G.W.zone !== 'rise') G.enter('rise', R, 111, PI, true); this.empty(); this.hide(true); this.gold = gold ? 1 : 0; this.flare = 0; G.climb.gk = 1; }
  garrison() { this.hide(true); this.men = [-20.4, -17.4, -14.2, 12.6, 15.6].map((x, i) => this.man(i % 2 ? 'mail' : 'sentinel', R + x, 133.3, 14.67, 0, { dark: 1 })).filter(Boolean); }
  waking(t) { [.6, 1.5, 2.3, 3.0, 3.6].forEach((s, i) => { const m = this.men[i]; if (t > s && m && !m.lit) this.wake(m); }); }
  lord() { for (const m of this.men) m.lit = 1; this.v = this.man('varrow', R, 134.2, 9 + 7 * 1.25, PI); if (this.v) this.v.filmCue = dt => { if (this.turn) this.v.a.yaw = damp(this.v.a.yaw, 0, 2.2, dt); }; }
  roof() { const G = this.G; this.empty(); this.stand(K, AY); this.men = [[-6.2, 100.6], [6.2, 100.6], [-7.2, 96], [7.2, 96]].map(([x, y]) => this.man('mail', K + x, y, 9, x > 0 ? -PI / 2 - .5 : PI / 2 + .5)).filter(Boolean); this.v = this.man('varrow', VX, VY, 9, 0); G.a.gaze = [VX, VY, 11.4]; }
  catches() { const G = this.G; this.beacon = 1; G.dawn(K, 104.4, 11, 0); G.snd.play('beaconfire', 1); this.want = 'dawnkeep'; for (let i = 0; i < 50; i++) G.fx.one(K + rr(-1.2, 1.2), 104.4 + rr(-.8, .8), 10.6, { shape: EMBER, c: [1, .7, .3], s: rr(.05, .12), s1: 0, life: rr(.8, 2), vz: rr(2, 6), vx: rr(-1.4, 1.4), sway: .6 }); }
  ford() { const G = this.G; this.hide(true); G.enter('land', -1, -6, 0, true); this.empty(); this.men = []; G.save.dusk = 1; G.glow = 1; G.W.lightStones(1); G.snd.ambience(.7, .4, 0); this.hide(true); const c = this.put('captain', -1.2, -4.9, .5, 'calm'); c.gaze = [2, -12, 1.4]; for (let i = 0; i < 40; i++) { this.gazing(c, 1 / 60); c.update(1 / 60, .3); } }
  far(t) { const G = this.G, k = ss(.6, 1.8, t); G.lights.push({ x: -2.6, y: -6.6, z: 3.2, r: 5, c: [1, .74, .44], i: 1.1 * k, own: 1 }); }
  update(dt) {
    super.update(dt); const G = this.G; if (G.film !== this) return; const t = G.time; G.a.lookW = G.a.gaze ? G.a.lookW : damp(G.a.lookW, 0, 3, dt);
    if (this.id === 'gate') { G.climb.gk = this.drop ? Math.max(0, G.climb.gk - dt * 9) : 1; G.climb.gateR.position.z = 9 + 3.7 * G.climb.gk; }
    if (G.W.zone === 'rise') { const f = 1 + (this.flare || 0) * 1.1; this.flareK = damp(this.flareK || 1, f, 5, dt); if (G.fx.fire) G.fx.fire(R + 8, 152, 34.6, 4.4 * this.flareK, dt, { cold: this.gold ? 0 : 1 }); else for (let i = 0; i < 2; i++) G.fx.one(R + 8 + rr(-1, 1), 152, 34.4, { shape: SOFT, c: this.gold ? GOLD : COLD, s: rr(1.4, 2.4) * this.flareK, s1: .3, life: .6, vz: rr(3, 6) }); }
    for (let i = 0; i < 2; i++) if (G.W.place && Math.random() < dt * 60) { const e = this.eye, a = this.at; G.fx.one(lerp(e[0], a[0], rr(.1, .8)) + rr(-5, 5), lerp(e[1], a[1], rr(.1, .8)), e[2] + rr(-2, 3), { shape: SOFT, c: [.93, .96, 1], s: rr(.012, .035), a: .8, add: 0, life: rr(1.4, 2.6), vz: -rr(.6, 1.4), vx: rr(1.5, 4), sway: .3, spin: rr(-2, 2), fadeIn: 5 }); }
  }
  stop() { const G = this.G, id = this.id, was = this.was; if (G.film !== this) return; for (const f of [...G.foes]) G.remove(f); this.men = []; this.v = null; const done = this.done; this.done = null; super.stop(); G.playing = true; if (id === 'gate') { G.enter('rise', R, 123.4, PI, true); done?.(); G.climb.tick0(); G.enter('rise', R, 123.4, PI, true); } else { done?.(); G.save.dusk = 0; G.enter('land', 2.2, -5.4, PI, false); } G.mood = structuredClone(G.mood); G.fade = 1; G.fadeT = 0; }
}
const soon = (list, s) => Promise.race([Promise.all(list.map(p => Promise.resolve(p).catch(() => 0))), new Promise(r => setTimeout(r, s * 1000))]); // waits for all of them, but never longer than s seconds
export async function filmClimb(G, id, done) { G.ui.menu = null; await waiting(Promise.all([soon([G.snd.want?.(`film_${id}`), G.snd.wantSay?.(id)], 2.5), soon([G.ready('rise'), id === 'relief' && G.ready('land')], 40)]), ''); return new ClimbFilm(G, id, done); }

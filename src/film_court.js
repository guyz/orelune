import * as T from '../vendor/three.module.js';
import { waiting } from './wait.js';
import { Film, SKY } from './film.js';
import { WildFilm } from './film_wilds.js';
import { move, clamp, lerp, ss, damp } from './rig.js';
import { PUFF, EMBER, SOFT, STREAK, forge } from './fx.js';
import { MOOD } from './game.js';
import { sX } from './world.js';
// The three scenes of The Dark Court: the first step into the night, the queen under the moon, and every light going home.
const rr = (a, b) => a + (b - a) * Math.random(), PI = Math.PI, N = 2400, U = 2700, P = 3000, C = 1200, K = 900, WARM = [1, .68, .32], PALE = [.82, .90, 1], GOLDEN = [1, .84, .50];
Object.assign(SKY, {
  eve: { c: ['#23224a', '#5a4674', '#b9728a', '#c98f92', '#4a3f68', '#332c52', '#1f1b3a'], star: .25, moon: 0 },
  black: { c: ['#03050f', '#080d20', '#141c3c', '#121a36', '#0c1226', '#080c1b', '#04060f'], star: .16, moon: 0 },
  crown: { c: ['#050817', '#0d1532', '#26325e', '#2b3866', '#10182f', '#0b1024', '#060914'], star: .30, moon: 0 },
  lost: { c: ['#010103', '#010104', '#020206', '#020206', '#010104', '#010103', '#010102'], star: 0, moon: 0 },
  mended: { c: ['#141d42', '#2f3f78', '#7d86b8', '#a9a4c4', '#46548a', '#2c3766', '#1a2146'], star: .95, moon: 0 } });
Object.assign(MOOD, {
  eve: { lit: [.70, .56, .72], shd: [.46, .44, .84], dim: .40, tone: [1.02, .98, 1.04], vig: .7, lamp: 1 },
  black: { lit: [.22, .27, .52], shd: [.17, .20, .50], dim: .15, tone: [.95, 1, 1.09], vig: .95, lamp: 1 },
  crown: { lit: [.42, .50, .84], shd: [.26, .30, .66], dim: .26, tone: [.96, 1, 1.08], vig: .85, lamp: 1 },
  lost: { lit: [.05, .06, .11], shd: [.04, .05, .10], dim: .06, tone: [1.02, 1, 1], vig: 1.0, lamp: 1 },
  mended: { lit: [.52, .56, .86], shd: [.38, .42, .78], dim: .32, tone: [1.02, 1, 1.03], vig: .75, lamp: 1 } });
const face = k => f => { const p = k === 'ara' ? f.G.a : f.G.people[k]; if (!p) return [0, 0, 0]; const h = p.shown('head'); return [h.x, h.y, h.z + .05]; };
const crowned = f => { if (!f.v) return [P, 107.6, 17.6]; const h = f.v.a.shown('head'); return [h.x, h.y, h.z + .05]; };
const flame = f => { const q = f.lamp(f.G.a); return q; };
const SCENE = {
  // ---------- the first step into the night ----------
  dusk: { len: 38, music: 'film_dusk', back: ['night', N - 3.6, -44, PI], shots: [
    { t: 0, end: 5.4, eye: [[66.9, 47.6, .9], [66.7, 47.0, .8]], at: [[66.0, 40, 1.9], [66.0, 40, 1.7]], fov: [42, 40], soft: [6, 18, .004], open: 1.8, mood: 'eve', set: f => f.gate(), run: (f, u, t) => { f.walk = t < 4.9 ? .42 : 0; } },
    // the ground changes under her boots
    { t: 5.4, end: 9.6, eye: [[N - 1.2, -44.6, .34], [N - 1.4, -44.0, .36]], at: [[N - 3.6, -47.6, .55], [N - 3.6, -45.8, .50]], fov: [40, 38], soft: [2, 9, .009], open: .5, mood: 'black', set: f => f.night(-48.2), run: f => { f.walk = .34; } },
    // she looks up
    { t: 9.6, end: 14.8, near: face('ara'), eye: [[-1.2, 2.3, -.35], [-.95, 1.95, -.30]], at: [[.05, 0, .02], [.02, 0, .04]], fov: [33, 29], soft: [.7, 5, .012], key: 1, set: f => { f.stand(N - 3.6, -44.4); f.G.a.gaze = [N + 4, -10, 16]; f.G.a.feel('wonder'); }, on: { 3.5: f => f.G.a.feel('worry') } },
    // a river of small lights, all going one way
    { t: 14.8, end: 21.4, eye: [[N - 1.6, -48.8, 1.2], [N - 1.2, -48.0, 1.4]], at: [[N + 1.4, -30, 6.2], [N + 2.6, -30, 8.4]], fov: [56, 50], soft: [30, 60, .0008], run: (f, u, t, dt) => {} },
    // the voice
    { t: 21.4, end: 26.0, eye: [[N + 10, 40, 20], [N + 11, 46, 22]], at: [[N + 18, 148, 50], [N + 18, 148, 54]], fov: [32, 27], soft: [90, 120, .0004] },
    // the flame leans to it, and stays
    { t: 26.0, end: 30.2, near: flame, eye: [[.52, 1.35, -.10], [.42, 1.15, -.12]], at: [[.16, 0, -.20], [.12, 0, -.20]], fov: [32, 29], soft: [.3, 2, .018], key: 1, set: f => { f.stand(N - 3.6, -44.4); f.G.a.gaze = null; f.pull = 1; }, on: { 2.3: f => { f.pull = 0; f.G.snd.play('ring', .4); } } },
    { t: 30.2, end: 33.4, near: face('ara'), eye: [[-.95, 1.75, .02], [-.80, 1.60, .02]], at: [[-.06, 0, -.02], [-.05, 0, 0]], fov: [30, 28], soft: [.6, 4, .014], key: 1, set: f => { const a = f.G.a; a.gaze = f.lamp(a); a.feel('warm'); }, on: { 1.9: f => { f.G.a.gaze = [N + 6, -20, 6]; f.G.a.feel('stern'); } } },
    { t: 33.4, end: 38, eye: [[N - 3.6, -49.6, 3.2], [N - 3.4, -53.5, 10.5]], at: [[N - 3.4, -38, 1.6], [N - 1, -26, 1.0]], fov: [40, 48], soft: [12, 50, .002], set: f => { f.stand(N - 3.6, -43.6); }, run: f => { f.walk = .42; }, on: { .5: f => f.title(1, 'The Nightlands'), 3.9: f => { f.title(0); f.G.fadeT = 1; } } }],
    said: [[10.2, 'I did not think there would be stars.', 'ara'], [15.4, 'They are all going the same way.', 'ara'], [18.6, 'That is Mistwater\'s river up there.', 'ara'], [22.2, 'Come home, little one. It is warm here.', 'maelis'], [30.6, 'Still with me?', 'ara'], [32.2, 'Good.', 'ara']] },
  // ---------- the queen under the moon ----------
  queen: { len: 66, music: 'film_queen', back: ['palace', P, 97.6, PI], shots: [
    { t: 0, end: 6.2, eye: [[P - 4.6, 87.4, 16.0], [P - 3.2, 90.2, 16.5]], at: [[P, 116, 19.6], [P, 116, 20.6]], fov: [50, 46], soft: [22, 40, .001], open: 1.8, mood: 'crown', set: f => { f.roof(); f.hide(true); } },
    // she does not turn round
    { t: 6.2, end: 10.4, near: crowned, eye: [[-1.7, -2.9, .02], [-1.3, -2.5, .06]], at: [[.1, .4, .10], [.1, .4, .16]], fov: [36, 32], soft: [1.2, 9, .010], key: 1 },
    { t: 10.4, end: 13.2, near: face('ara'), eye: [[-.8, 2.0, .0], [-.7, 1.85, .0]], at: [[0, 0, -.02], [0, 0, 0]], fov: [31, 29], soft: [.6, 4, .014], key: 1, set: f => { f.stand(P, 99.2); f.G.a.gaze = crowned(f); f.G.a.feel('calm'); } },
    { t: 13.2, end: 19.4, near: crowned, eye: [[.9, -2.6, -.04], [.55, -2.05, -.02]], at: [[0, 0, -.04], [0, 0, 0]], fov: [33, 28], soft: [.7, 4, .013], key: 1, set: f => { f.turnTo = 0; }, on: { .6: f => f.mood2('sure') } },
    { t: 19.4, end: 24.0, near: crowned, eye: [[-.62, -1.65, .02], [-.50, -1.45, .02]], at: [[0, 0, -.02], [0, 0, 0]], fov: [29, 26], soft: [.5, 3, .016], key: 1, on: { .4: f => f.mood2('grief') } },
    { t: 24.0, end: 26.8, near: face('ara'), eye: [[-.55, 1.85, .02], [-.5, 1.75, .02]], at: [[0, 0, -.02], [0, 0, 0]], fov: [30, 28], soft: [.6, 4, .014], key: 1, set: f => f.G.a.feel('grief') },
    { t: 26.8, end: 34.6, eye: [[P + 3.4, 98.2, 16.5], [P + 4.6, 97.4, 16.2]], at: [[P - .3, 107.4, 17.0], [P - .4, 109, 18.6]], fov: [36, 44], soft: [8, 24, .003], set: f => { f.mood2('sure'); f.act(f.v, 'queencall', { slow: 1.3 }); }, on: { 2.4: f => f.swell(1) } },
    { t: 34.6, end: 39.6, near: face('ara'), eye: [[.75, 1.9, -.05], [.6, 1.7, -.03]], at: [[0, 0, -.02], [0, 0, 0]], fov: [31, 28], soft: [.6, 4, .014], key: 1, set: f => { f.G.a.feel('stern'); f.swell(0); } },
    { t: 39.6, end: 44.6, near: crowned, eye: [[.75, -2.7, -.02], [.55, -2.35, -.02]], at: [[.10, 0, -.36], [.08, 0, -.32]], fov: [38, 36], soft: [.8, 4, .012], key: 1, set: f => { f.v && (f.v.a.act = null); f.mood2('queen'); f.act(f.v, 'queenreach', { slow: 1.2 }); } },
    { t: 44.6, end: 47.0, near: flame, eye: [[.55, 1.25, .10], [.48, 1.10, .08]], at: [[.10, 0, 0], [.08, 0, 0]], fov: [32, 30], soft: [.4, 2.4, .016], key: 1, set: f => { f.G.a.gaze = crowned(f); f.G.a.feel('stern'); } },
    { t: 47.0, end: 54.2, near: crowned, eye: [[-.70, -1.75, .0], [-.42, -1.40, .02]], at: [[0, 0, -.02], [0, 0, 0]], fov: [30, 26], soft: [.5, 3, .015], key: 1, set: f => { if (f.v) f.v.a.act = null; f.mood2('sure'); }, on: { 4.2: f => f.mood2('queen') } },
    // she takes up her staff, and the lights come down to it
    { t: 54.2, end: 66, eye: [[P - 5.2, 94.0, 15.9], [P - 7.2, 91.0, 17.4]], at: [[P + .6, 109, 17.8], [P + .8, 110, 19.2]], fov: [46, 50], soft: [12, 30, .002], set: f => { f.act(f.v, 'queencall', { slow: 1.15 }); f.swell(2); f.G.a.gaze = crowned(f); move(f.G.a, 'startle'); }, on: { 1.5: f => { f.G.shake(.8); f.G.snd.play('beaconfire', .8); f.blast(); }, 3.0: f => f.G.shake(.4), 4.4: f => f.title(1, 'Queen Maelis'), 10.6: f => { f.title(0); f.G.fadeT = 1; } } }],
    said: [[6.8, 'You carried that a long way.', 'maelis'], [10.9, 'You were a Warden.', 'ara'], [13.8, 'I kept eleven hundred lamps. Every night, for twenty-six years.', 'maelis'], [20.2, 'One winter the wind took a single one, on the bridge.', 'maelis'], [24.4, 'I saw her room.', 'ara'], [27.6, 'Then you know why. One light, so large that nobody is ever lost in the dark again.', 'maelis'], [35.0, 'There is a village sitting in the dark tonight, because of your one light.', 'ara'], [40.2, 'Only until it is whole. Give me the last one.', 'maelis'], [45.2, 'No.', 'ara'], [47.8, 'I was hoping you would be tired.', 'maelis'], [51.4, 'So am I.', 'maelis']] },
  // ---------- every light goes home ----------
  home: { len: 98, music: 'film_home', back: ['land', -1, -5.2, 0], shots: [
    { t: 0, end: 7.6, eye: [[P - 5.6, 98.4, 16.5], [P - 4.6, 99.6, 16.3]], at: [[P + .1, 103.9, 16.3], [P + .1, 103.9, 16.35]], fov: [38, 34], soft: [6, 14, .004], open: 2.4, mood: 'lost', set: f => f.fallen() },
    { t: 7.6, end: 12.4, near: face('ara'), eye: [[-.6, 1.75, -.10], [-.5, 1.6, -.08]], at: [[0, 0, -.02], [0, 0, 0]], fov: [31, 28], soft: [.6, 4, .014], key: 1, set: f => { f.G.a.feel('grief'); f.G.a.gaze = crowned(f); }, on: { 2.6: f => f.G.a.feel('warm') } },
    // one flame lights the next
    { t: 12.4, end: 19.0, near: f => f.wick(), eye: [[-1.95, -1.05, .10], [-1.65, -.90, .12]], at: [[.02, .02, .22], [.02, .02, .20]], fov: [40, 35], soft: [.4, 2.4, .016], key: 1, set: f => { f.give = 1; }, on: { 2.7: f => f.kindled() } },
    { t: 19.0, end: 25.4, near: crowned, eye: [[-.45, -1.55, -.02], [-.32, -1.30, .0]], at: [[0, 0, -.03], [0, 0, 0]], fov: [30, 26], soft: [.5, 3, .015], key: 1, set: f => { f.mood2('yielding'); f.act(f.v, 'queensinkup', { slow: 1.4 }); }, on: { 3.0: f => f.mood2('warm') } },
    // the moon lets go
    { t: 25.4, end: 36.4, eye: [[P - 3.0, 94.0, 15.9], [P - 2.0, 91.0, 15.6]], at: [[P, 112, 19.4], [P, 112, 23.4]], fov: [48, 58], soft: [26, 50, .0008], set: f => { f.want = 'crown'; f.letGo = 1; f.G.a.gaze = [P, 121, 26]; f.G.snd.play('ring', .5); }, on: { 1.2: f => { f.G.snd.play('beaconfire', .6); f.G.shake(.25); } } },
    // Umbrel
    { t: 36.4, end: 41.4, eye: [[U + 8.6, -36.5, 1.7], [U + 7.0, -36.8, 2.5]], at: [[U + 22, -33.6, 3.0], [U + 22, -32.4, 3.8]], fov: [54, 54], soft: [16, 40, .001], open: .8, mood: 'black', set: f => f.city(-46), run: (f, u, t) => { f.line = lerp(-46, 6, ss(.4, 3.8, t)); f.want = t > 1.2 ? 'mended' : null; } },
    // the marsh
    { t: 41.4, end: 46.2, eye: [[C + 22, -26, 2.2], [C + 24, -24, 3.2]], at: [[C + 36, -4, 2.2], [C + 37, 0, 3.0]], fov: [42, 40], soft: [22, 40, .001], open: .8, mood: 'black', set: f => f.marsh(), run: (f, u, t) => { f.line = lerp(-24, 34, ss(.2, 3.6, t)); f.want = t > 1 ? 'mended' : null; } },
    // the keep
    { t: 46.2, end: 50.2, eye: [[K + 16.0, 110.0, 13.6], [K + 17.6, 111.4, 14.8]], at: [[K - 6, 96, 7.2], [K - 5, 96, 7.6]], fov: [46, 44], soft: [22, 60, .0008], open: .8, mood: 'mended', set: f => { f.lookout(); f.hide(true); f.who('muryeong', p => { p.cast = 0; }); } },
    // Mistwater
    { t: 50.2, end: 57.4, eye: [[-9.3, -7.6, 4.3], [-9.4, -6.9, 4.1]], at: [[-9.9, 8, 1.4], [-9.9, 7, 1.9]], fov: [40, 38], soft: [5, 30, .003], open: .8, mood: 'black', set: f => { f.land(); f.watch(); f.line = -30; f.lo && (f.lo.lit = 0); f.ld && (f.ld.lit = 0); }, run: (f, u, t) => { f.line = lerp(-22, 34, ss(.4, 5.2, t)); if (t > 1.1) f.want = 'mended'; if (t > 2.0 && !f.woke) f.wake2(); } },
    { t: 57.4, end: 61.6, near: face('dalha'), eye: [[-1.0, 2.8, .04], [-.8, 2.35, .04]], at: [[-.12, 0, -.20], [-.08, 0, -.14]], fov: [36, 33], soft: [.6, 4, .013], key: 1, set: f => f.who('dalha', p => { p.feel('smile'); if (f.ld) { f.ld.lit = 1; p.gaze = f.ld.at; } }) },
    // some weeks later
    { t: 62.4, end: 66.0, eye: [[1.25, -8.5, 2.7], [1.0, -8.2, 2.7]], at: [[-.2, -4.6, 2.35], [-.2, -4.6, 2.4]], fov: [34, 32], soft: [2, 12, .007], key: 1, open: 1.6, mood: 'dusk', set: f => f.supper() },
    { t: 66.0, end: 71.4, near: face('ara'), eye: [[1.0, -1.65, .0], [.85, -1.45, .02]], at: [[0, 0, -.03], [0, 0, 0]], fov: [31, 28], soft: [.6, 4, .014], key: 1, set: f => { f.who('ara', p => { p.feel('calm'); p.gaze = f.eyes('muryeong', .7); }); }, on: { 3.2: f => f.who('ara', p => p.feel('smile')) } },
    // and she has
    { t: 72.0, end: 79.4, near: f => f.lampEye(), eye: [[-1.9, -5.0, -1.3], [-1.5, -4.3, -1.0]], at: [[-.55, 0, -.85], [-.5, 0, -.65]], fov: [38, 35], soft: [4, 18, .005], open: 1.2, mood: 'mended', set: f => f.round(), on: { 3.0: f => f.lampOn() } },
    // the river
    { t: 80.0, end: 88.0, eye: [[-10.7, 6.6, .85], [-10.4, 5.0, 1.15]], at: [[-9.7, -1.9, 2.0], [-9.7, -1.9, 2.15]], fov: [44, 42], soft: [3.5, 22, .004], open: 1.4, mood: 'dusk', set: f => f.river() },
    { t: 88.0, end: 98, eye: [[-8.6, -11, 5.6], [-7.8, -19, 13]], at: [[-9.8, 6, 1.8], [-9.8, 14, 2.4]], fov: [42, 48], soft: [20, 60, .001], set: f => { f.want = 'night'; }, on: { 1.0: f => f.name(1), 8.6: f => { f.name(0); f.G.fadeT = 1; } } }],
    said: [[3.6, 'It is so dark. Is this what she saw?', 'maelis'], [8.2, 'I don\'t know.', 'ara'], [10.4, 'Hold yours still.', 'ara'], [21.2, 'I had forgotten how small they are.', 'maelis'], [27.4, 'So the moon came apart the way it had come together,', 'teller'], [31.8, 'one light at a time.', 'teller'], [42.0, 'And every one of them knew the way.', 'teller'], [63.0, 'And the queen?', 'omrec'], [66.4, 'She has eleven hundred lamps to light.', 'ara'], [69.6, 'She has started.', 'ara'], [81.0, 'Once a year, the river people set their lanterns on the water.', 'teller'], [86.0, 'This year there was one more.', 'teller']] },
};
// a far city drawn as one dark shape: towers on tiers, with nothing lit in them
let CITY = null; const city = () => CITY ||= (() => {
  const L = [], put = (geo, x, y, z, col = '#1a2140') => L.push({ geo, mat: 'stone', col, id: .4, m: new T.Matrix4().setPosition(x, y, z) }); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const [w, z, n, h] of [[46, 0, 15, 9], [34, 7, 11, 11], [22, 15, 8, 13], [11, 25, 5, 16]]) { put(new T.CylinderGeometry(w * .5, w * .56, 9, 40).rotateX(PI / 2), 0, 0, z + 1.5, '#151b36'); for (let i = 0; i < n; i++) { const x = (i / (n - 1) - .5) * w * .94, q = r(), H = h * (.55 + .65 * q) * (1 - .3 * Math.abs(x) / w), R = .8 + 1.1 * r(); put(new T.CylinderGeometry(R, R * 1.1, H, 14).rotateX(PI / 2), x, -Math.sqrt(Math.max(0, w * w * .25 - x * x)) * .5, z + 5 + H / 2); put(new T.ConeGeometry(R * 1.35, 2.6 + 3.2 * r(), 14).rotateX(PI / 2), x, -Math.sqrt(Math.max(0, w * w * .25 - x * x)) * .5, z + 5 + H + 1.8, '#11172f'); } }
  return forge(L).geo; })();
const MOON = [N + 18, 148, 52];
class CourtFilm extends WildFilm {
  constructor(G, id, done) { const s = SCENE[id]; super(G, id, done, { ...s, said: s.said.map(l => l.slice(0, 2)) }); this.pullK = 0; this.sw = 0; this.swK = .25; this.go = 0; this.props = []; }
  lane(y) { return { dusk: this.G.W.zone === 'land' ? 66 : N - 3.6, queen: P, home: this.G.W.zone === 'palace' ? P : .6 }[this.id]; }
  mood2(k) { if (this.v) this.v.a.feel(k); }
  piece(n, x, y, z, s = 1, r = 0, o = {}) { const G = this.G; if (!G.W.kit[n]) return null; const m = G.W.piece(n); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.z = r; m.castShadow = false; m.frustumCulled = false; if (o.mat) m.material = o.mat; G.S.add(m); this.props.push(m); return m; }
  clearProps() { for (const m of this.props) this.G.S.remove(m); this.props = []; }
  // ---------- the road to the night ----------
  gate() { const G = this.G; this.land(); G.save.dusk = 1; this.stand(65.3, 38.2); G.a.yaw = PI; G.a.pos.z = G.W.z(65.3, 38.2); }
  night(y) {
    const G = this.G; this.to('night', N - 3.6, y, PI); this.hide(false); this.stand(N - 3.6, y); this.clearProps(); const m = new T.Mesh(city(), G.W.mats.plain); m.position.set(MOON[0] - 1, 142, -12); m.scale.setScalar(1.35); m.frustumCulled = false; G.S.add(m); this.props.push(m); this.big = this.piece('moonhalf', MOON[0], MOON[1], MOON[2] - 13, 3.3); this.piece('moonring', MOON[0], MOON[1] - 3, MOON[2] - 14, 3.0);
  }
  // small lights on their way to the moon: they come over her head and draw together far off
  stream(dt, n, A, B, D, k = 1, wide = 5) { const G = this.G, e = this.eye; let c = dt * n; while (c > 0) { if (c < 1 && Math.random() > c) break; c--; const u = Math.random(), v = 1 - u, at = i => v * v * A[i] + 2 * v * u * B[i] + u * u * D[i], ta = i => 2 * v * (B[i] - A[i]) + 2 * u * (D[i] - B[i]), w = wide * (.25 + v), x = at(0) + rr(-w, w), y = at(1) + rr(-w, w), z = at(2) + rr(-w, w) * .4, l = Math.hypot(ta(0), ta(1), ta(2)) || 1, sp = 7 + 7 * u, d = Math.hypot(x - e[0], y - e[1], z - e[2]); G.fx.one(x, y, z, { shape: SOFT, c: Math.random() < .75 ? GOLDEN : WARM, s: (.03 + d * .0062) * rr(.6, 1.5) * k, s1: (.02 + d * .0044) * k, a: .95, life: rr(1.4, 2.4), vx: ta(0) / l * sp, vy: ta(1) / l * sp, vz: ta(2) / l * sp, sway: .25, fadeIn: 5 }); } }
  // ---------- under the moon ----------
  roof() { const G = this.G; this.to('palace', P, 97, PI); this.clearProps(); this.stand(P, 99.2); this.v = this.man('maelis', P, 107.6, 15, PI, {}); if (this.v) { this.turnTo = PI; this.v.gold = 0; this.v.filmCue = dt => { const a = this.v.a; a.yaw = damp(a.yaw, this.turnTo, 1.7, dt); }; this.mood2('queen'); } }
  swell(k) { this.sw = k; if (k) this.G.snd.play('coldlight', .8); }
  blast() { const G = this.G; G.fx.decal('wave', P, 107.6, 1, { life: 1.6, grow: [.5, 13], c: [.80, .88, 1, .95], fade: .01, z: 15 }); for (let i = 0; i < 70; i++) { const q = rr(0, 6.28), v = rr(3, 9); G.fx.one(P + Math.cos(q) * .6, 107.6 + Math.sin(q) * .6, 15.3, { shape: STREAK, c: PALE, s: rr(.04, .09), s1: 0, life: rr(.4, .9), vx: Math.cos(q) * v, vy: Math.sin(q) * v, vz: rr(.5, 3) }); } }
  // ---------- after it ----------
  fallen() {
    const G = this.G; this.to('palace', P, 100, PI); this.clearProps(); this.dark(0); this.stand(P - .15, 102.35); this.v = this.man('maelis', P + .2, 104.3, 15, 0, {});
    if (this.v) { const a = this.v.a; a.bare = true; a.crown = false; this.act(this.v, 'queensink', {}); if (a.act) a.act.t = a.act.dur * .985; this.v.gone = 1; this.v.filmCue = dt => { const p = G.a.shown('head'); a.gaze = this.i < 1 || this.i === 2 ? this.child?.at || null : [p.x, p.y, p.z]; this.gazing(a, dt); }; this.mood2('grief'); for (let i = 0; i < 30; i++) a.update(1 / 60, .3); this.child = this.carry(a, 'L', .40, 0); this.child.S2 = 'R'; this.child.up = .02; this.child.r = 3.6; }
    G.a.gaze = [P + .2, 104.3, 16.4]; move(G.a, 'kneel', { hold: true }) || move(G.a, 'lowkneel', { hold: true });
  }
  dark(k) { this.moonK = k; const g = this.G.W.places.palace?.group; if (!this.pale) { this.pale = this.G.W.mats.plain.clone(); this.pale.uniforms = { ...this.G.W.mats.plain.uniforms, uGlow: { value: 0 } }; } if (g) g.traverse(m => { if (m.isMesh && m.geometry === this.G.W.kit.moonhalf?.geo) { (this.half ||= []).push([m, m.material]); m.material = this.pale; } }); }
  // where the two lanterns meet: hers and the empty one on the queen's staff
  wick() { const a = this.lamp(this.G.a), q = this.child?.at || [P + .2, 103.6, 16.2], u = this.give ? ss(0, 1.9, this.t - 12.7) * (1 - ss(3.6, 5.2, this.t - 12.7)) : 0; this.near2 = [lerp(a[0], q[0] - .16, u), lerp(a[1], q[1] - .10, u), lerp(a[2], q[2] + .02, u)]; return q; }
  kindled() { const G = this.G, q = this.child?.at; G.snd.play('fire', .7); if (!q) return; this.child.lit = 1; for (let i = 0; i < 30; i++) G.fx.one(q[0] + rr(-.05, .05), q[1], q[2], { shape: EMBER, c: [1, .86, .5], s: rr(.012, .034), s1: 0, life: rr(.8, 2), vz: rr(.2, .9), vx: rr(-.4, .4), vy: rr(-.4, .2), sway: .4 }); }
  // ---------- home ----------
  city(l) { const G = this.G; this.want = null; this.to('umbrel', U + 4, -37, PI / 2); this.hide(true); this.clearProps(); this.line = l; this.lampsUp = 1; }
  marsh() { this.want = null; this.to('fen', C + 26, -20, 0); this.hide(true); this.lampsUp = 1; }
  wake2() { this.woke = 1; const Q = this.G.people; if (this.lo) this.lo.lit = 1; for (const [k, d] of [['muryeong', .1], ['iseul', .4], ['sorin', .6], ['dalha', 1.1]]) this.G.after(d, () => { if (!Q[k] || this.G.film !== this) return; Q[k].feel('wonder'); this.G.after(1.1, () => Q[k].feel('smile')); if (k === 'dalha' && this.ld) this.ld.lit = 1; }); }
  supper() { const G = this.G; this.land(); this.hide(false); this.want = null; this.line = 1e4; this.stand(-.75, -4.5); const a = G.a; a.yaw = 1.25; a.home = { x: a.pos.x, y: a.pos.y, yaw: a.yaw }; const o = this.put('muryeong', .65, -4.7, -1.2, 'calm'), d = this.put('dalha', -.3, -3.2, .1, 'smile'); a.gaze = null; for (const p of [a, o, d]) p.gaze = [0, -5.0, 1.5]; o.gaze = this.eyes('ara', .4); this.settle([o, d, a]); }
  // the queen on her round, with a ladder and one lamp after another
  round() { const G = this.G; this.city(1e4); this.line = 1e4; this.lampK2 = 0; const L = this.lampAt = this.nearLamp(U + 21, -34.6); this.v = this.man('maelis', L.x - 1.15, L.y + .55, L.z, .95, {}); if (this.v) { this.v.gone = 1; this.act(this.v, 'queenreach', { slow: 1.5 }); this.v.filmCue = dt => { this.v.a.gaze = [L.x, L.y, L.z + L.h]; this.gazing(this.v.a, dt); }; this.mood2('warm'); } if (G.people.bram) { const b = this.put('bram', L.x + 1.15, L.y - .8, -.7, 'warm'); b.pos.z = L.z; b.gaze = [L.x, L.y, L.z + L.h]; this.settle([b]); } }
  lampEye() { const L = this.lampAt; return [L.x, L.y, L.z + L.h]; }
  nearLamp(x, y) { const P2 = this.G.W.places.umbrel; let b = null, m = 1e9; for (const q of P2?.road || []) { const d = Math.hypot(q.x - x, q.y - y); if (d < m) { m = d; b = q; } } return b ? { x: b.x, y: b.y, z: b.z, h: b.h || 3, r: b.r || 5, q: b } : { x, y, z: this.G.W.z(x, y), h: 3, r: 5 }; }
  lampOn() { const G = this.G, L = this.lampAt; this.lampLit = 1; G.snd.play('fire', .7); this.mood2('smile'); for (let i = 0; i < 26; i++) G.fx.one(L.x + rr(-.1, .1), L.y - .1, L.z + L.h, { shape: EMBER, c: [1, .8, .42], s: rr(.02, .05), s1: 0, life: rr(.8, 1.8), vz: rr(.3, 1.4), vx: rr(-.8, .8), sway: .5 }); }
  river() { const G = this.G; this.land(); this.want = null; this.line = 1e4; this.lampsUp = 0; this.crowd(); this.hide(false); const a = G.a; a.pos.set(-9.85, -1.6, G.W.z(-9.85, -1.6)); a.yaw = PI; a.act = null; a.vel.set(0, 0, 0); a.chains.forEach(c => c.p = null); a.gaze = [-10.3, 4, .5]; a.feel('warm'); for (const [k, x, y, w, m] of [['sorin', -12.3, -1.75, 2.9, 'smile'], ['dalha', -11.05, -1.8, 3.0, 'smile'], ['muryeong', -8.55, -1.85, -3.0, 'warm'], ['iseul', -7.3, -1.9, -2.8, 'smile']]) { const p = this.put(k, x, y, w, m); if (p) p.gaze = [-10.2, 5, .6]; } this.settle([a, ...Object.values(G.people).filter(p => p.cast)]); }
  update(dt) {
    super.update(dt); const G = this.G; if (G.film !== this) return; const z = G.W.zone, fx = G.fx, t = this.t, q = t - this.shots[this.i].t;
    if (z === 'night') { this.stream(dt, 150, [N - 62, -66, 11], [N - 16, 30, 24], [MOON[0], MOON[1], MOON[2] + 2], 1); fx.halo?.(MOON[0], MOON[1] - 4, MOON[2], 26, PALE, .20, 0); G.lights.push({ x: G.a.pos.x - .3, y: G.a.pos.y - .5, z: G.a.pos.z + 1.6, r: 6.8, c: WARM, i: 1.25, own: 1 });
      this.pullK = damp(this.pullK, this.pull || 0, 2.4, dt); if (this.pullK > .03 && Math.random() < dt * 40) { const p = this.lamp(G.a); fx.one(p[0] + rr(-.02, .02), p[1] + .02, p[2] + rr(-.02, .06), { shape: EMBER, c: [1, .84, .46], s: rr(.012, .024), s1: 0, life: rr(.5, 1), vx: .25 * this.pullK, vy: .9 * this.pullK, vz: .5 * this.pullK, sway: .2 }); } if (Math.random() < dt * 6) fx.one(this.eye[0] + rr(-5, 5), this.eye[1] + rr(2, 9), this.eye[2] + rr(-1.5, 2.5), { shape: SOFT, c: [.7, .78, 1], s: rr(.008, .02), a: .7, add: 0, life: rr(2, 4), vx: rr(.1, .5), vz: -rr(.05, .2), sway: .4, fadeIn: 4 }); }
    if (z === 'palace' && this.id === 'queen') { this.swK = damp(this.swK, [.35, .8, 1.5][this.sw] ?? .35, 1.6, dt); const m = [P, 120.4, 20.5]; this.stream(dt, 34, [P - 34, 78, 21], [P - 12, 100, 30], m, .9, 3); this.stream(dt, 26, [P + 36, 84, 19], [P + 10, 104, 29], m, .9, 3); if (this.sw === 2 && this.v) { const h = this.v.a.shown('head'); this.stream(dt, 80, m, [P + 3, 113, 24], [h.x - .5, h.y, h.z + .9], .8, 1.4); G.lights.push({ x: h.x - .5, y: h.y - .3, z: h.z + .9, r: 9 * this.swK, c: PALE, i: 1.1 * this.swK, own: 1 }); } G.lights.push({ x: P, y: 112, z: 19, r: 17, c: PALE, i: .8 + .3 * this.swK, own: 1 }, { x: G.a.pos.x - .3, y: G.a.pos.y - .3, z: G.a.pos.z + 1.7, r: 4.4, c: WARM, i: 1.2, own: 1 }); if (this.v) { const h = this.v.a.shown('head'); G.lights.push({ x: h.x + .4, y: h.y - 1.2, z: h.z + .3, r: 3.4, c: PALE, i: .75, own: 1 }); } }
    if (z === 'palace' && this.id === 'home') {
      const p = this.near2 || this.lamp(G.a), up = this.letGo ? ss(0, 2.4, q) : 0; G.lights.push({ x: p[0], y: p[1] - .25, z: p[2] + .1, r: 4.6, c: WARM, i: 1.35, own: 1 }); if (this.child?.lit) { const e = this.child.at; this.ownK = damp(this.ownK || 0, 1, 2, dt); if (e) G.lights.push({ x: e[0], y: e[1] - .4, z: e[2] + .1, r: 2.2 + 2.6 * this.ownK, c: [1, .82, .52], i: .9 * this.ownK, own: 1 }); }
      if (this.letGo) { let c = dt * 190 * up; while (c > 0) { if (c < 1 && Math.random() > c) break; c--; const a = rr(0, 6.28), b = rr(-1.2, 1.4), r = 6.6, x = P + Math.cos(a) * Math.cos(b) * r, y = 121 + Math.sin(a) * Math.cos(b) * r, zz = 19.6 + Math.sin(b) * r; fx.one(x, y, zz, { shape: SOFT, c: Math.random() < .7 ? GOLDEN : PALE, s: rr(.10, .24), s1: rr(.06, .14), a: .95, life: rr(3, 5.5), vx: Math.cos(a) * rr(1, 4.6), vy: Math.sin(a) * rr(.6, 2.6) - 1.8, vz: rr(.3, 2.8), sway: .7, spin: rr(-1, 1), fadeIn: 4 }); } G.lights.push({ x: P, y: 112, z: 20, r: 19, c: GOLDEN, i: 1.1 * up, own: 1 }); }
    }
    if (this.lampsUp && this.line < 90) { const e = this.at; for (let i = 0; i < 3; i++) if (Math.random() < dt * 34) fx.one(e[0] + rr(-14, 14), this.line + rr(-8, 8), e[2] + rr(-1, 6), { shape: SOFT, c: GOLDEN, s: rr(.05, .13), s1: .03, a: .95, life: rr(1.6, 3), vx: rr(-.5, .5), vy: rr(1.5, 4), vz: rr(-1.4, -.2), sway: .6, fadeIn: 5 }); }
    if (z === 'umbrel') { for (const l of G.W.places.umbrel?.road || []) { const near = Math.hypot(l.x - this.at[0], l.y - this.at[1]) < 26; if (!near) continue; const own = this.lampAt?.q === l, k = this.i > 10 ? own ? this.lampLit ? 1 : 0 : 1 : ss(this.line + .4, this.line - .4, l.y); if (k < .02) continue; fx.fire?.(l.x, l.y - .02, l.z + (l.h || 3), .34 * k, 0, { wild: .2, sparks: .3, glow: 1.3 }); G.lights.push({ x: l.x, y: l.y - .3, z: l.z + (l.h || 3) * .8, r: (l.r || 5) + 1.4, c: WARM, i: 1.15 * k, own: 1 }); } }
    if (z === 'land' && this.id === 'home' && this.i < 12 && this.line < 90 && Math.random() < dt * 40) fx.one(sX(this.line) + rr(-5, 5), this.line + rr(-4, 4), rr(2.5, 6), { shape: SOFT, c: GOLDEN, s: rr(.06, .14), s1: .03, a: .95, life: rr(1.2, 2.4), vy: rr(1, 3), vz: rr(-2, -.8), sway: .5, fadeIn: 5 });
  }
  stop() {
    const G = this.G; if (G.film !== this) return; const done = this.done, [zone, x, y, yaw] = this.back; this.done = null; for (const f of [...G.foes]) G.remove(f); this.v = null; this.clearProps(); for (const [m, k] of this.half || []) m.material = k; Film.prototype.stop.call(this); G.playing = true; G.a.gaze = null; G.enter(zone, x, y, yaw, true); done?.(); G.mood = structuredClone(G.mood); G.fade = 1; G.fadeT = 0;
  }
}
export const LINES = Object.fromEntries(Object.entries(SCENE).map(([k, s]) => [k, s.said]));
const soon = (list, s) => Promise.race([Promise.all(list.map(p => Promise.resolve(p).catch(() => 0))), new Promise(r => setTimeout(r, s * 1000))]); // waits for all of them, but never longer than s seconds
export async function filmCourt(G, id, done) {
  G.ui.menu = null; G.fadeT = 1; G.waits = true; const S = SCENE[id], want = [G.snd.want?.(S.music), G.snd.wantSay?.(id)], places = { dusk: ['night', 'land'], queen: ['palace'], home: ['palace', 'umbrel', 'fen', 'keep', 'land'] }[id].map(z => G.ready(z));
  await waiting(Promise.all([new Promise(r => setTimeout(r, 450)), soon(want, 9), soon(places, 40)]), ''); G.waits = false; return new CourtFilm(G, id, done);
}

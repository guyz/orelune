// The small stage on which the player sees who she is: real ground on the south road at dusk, the game's own picture, one figure in the light of her lantern.
// For the game it is a film (G.film), so that nobody fights or talks meanwhile, but it has no time of its own and ends only by stop().
import { Film } from './film.js';
import { fresh } from './game.js';
import { MOVES, move, clamp, damp, wrap } from './rig.js';
import { U } from './look.js';
const PLACE = [.9, -17.9], FACE = .16;
// where the camera stands, told from her feet: whole figure, face, chest, hands and weapon
const VIEWS = { whole: { eye: [.25, -6.9, 1.55], at: [0, 0, 1.36], fov: 32 }, face: { eye: [.12, -2.75, 2.42], at: [0, 0, 2.40], fov: 23 }, half: { eye: [.2, -4.6, 1.95], at: [0, 0, 1.80], fov: 29 }, arm: { eye: [-.5, -4.4, 1.7], at: [-.1, 0, 1.45], fov: 32 } };
export class Stage {
  // o.done is called when the stage is taken down
  static open(G, save, o = {}) {
    const F = Object.assign(Object.create(Stage.prototype), { G, choice: true, arm: save.arm || 'staff', scene: 'choice', shots: [], said: [], len: 1e9, t: 0, i: -1, word: -1, line: 1e4, walk: 0, leanK: 0, held: [], ring: [], fov: 32, soft: [1.6, 9, .006], key: 1, glow: 1.5, mood: 'dusk', sky: null, keep: G.save, done: null, k: 7 });
    const a = G.a; F.was = { zone: G.W.zone, place: G.place, pos: a.pos.clone(), yaw: a.yaw, mood: structuredClone(G.mood), playing: G.playing, cine: G.cine, zoom: G.zoomT }; F.over = o.done; G.cine = null; G.nearest = null; document.querySelector('.prompt')?.classList.add('off'); G.playing = false; G.film = F; F.look('dusk');
    G.save = save; G.outfit(); if (G.W.zone !== 'land') G.enter('land', ...PLACE, FACE, true); if (!F.was.playing || F.was.zone !== 'land') F.empty(); G.save.dusk ||= 1; G.glow = 1; G.W.lightStones(1); G.W.warm = 0; a.root.visible = true; a.shade.m.visible = true; a.gone = false; a.dead = 0; a.hop = null; a.act = null; a.gaze = null; a.hands = null; F.stand();
    F.view = 'whole'; F.v = { ...VIEWS.whole, side: 0 }; F.side = 0; F.yaw = FACE; F.spin = 0; F.idle = 0; F.frame(1); G.fade = 1; G.fadeT = 0; U.uOut.value = 1e4; G.cut = f => { if (f === F) return; delete G.cut; G.cut(f); }; return F; // a button that ends films must not end this one
  }
  stand() { const G = this.G, a = G.a; a.pos.set(...PLACE, G.W.z(...PLACE)); a.want.set(0, 0, 0); a.vel.set(0, 0, 0); a.yaw = FACE; a.feel('calm'); a.chains.forEach(c => c.p = null); for (let i = 0; i < 40; i++) a.update(1 / 60, .5); }
  // 'whole', 'face', 'half' or 'arm'; side moves her out of the middle, in parts of the picture's width
  see(view, side = this.side) { this.view = VIEWS[view] ? view : 'whole'; this.side = side; }
  turn(d) { this.spin = clamp(d, -9, 9); this.idle = 0; } // by the mouse, the keys or the stick
  frame(k) {
    const p = this.G.a.pos, V = VIEWS[this.view], v = this.v, m = (x, y) => x + (y - x) * k; for (const n of ['eye', 'at']) v[n] = v[n].map((x, i) => m(x, V[n][i])); v.fov = m(v.fov, V.fov); v.side = m(v.side, this.side); const d = Math.hypot(v.eye[0] - v.at[0], v.eye[1] - v.at[1], v.eye[2] - v.at[2]), dx = v.side * 2 * d * Math.tan(v.fov * Math.PI / 360) * innerWidth / innerHeight, near = this.view === 'face';
    this.eye = [p.x + v.eye[0] + dx, p.y + v.eye[1], p.z + v.eye[2]]; this.at = [p.x + v.at[0] + dx, p.y + v.at[1], p.z + v.at[2]]; this.fov = v.fov; this.cam = [p.x, p.y, 12]; this.soft = near ? [.5, 4, .012] : [1.4, 8, .007];
  }
  update(dt) {
    const G = this.G, a = G.a; this.t += dt; this.stories(false); this.inHand(); if (this.lent) { this.lent.out = 1; this.lent.calmT = 0; } this.arm = G.arm; /* arms.js reads it */ this.drawn = a.act?.arm === 'draw' ? (this.drawn || 0) + dt : 0; G.holdAttack = this.drawn > 0 && this.drawn < 1.15; G.inp.x = G.inp.y = 0; G.fadeT = this.gone ? 1 : 0; a.want.set(0, 0, 0); a.vel.set(0, 0, 0); a.kb?.set(0, 0, 0); a.pos.set(...PLACE, G.W.z(...PLACE)); a.dead = 0; a.inv = 1; a.root.visible = true;
    this.yaw = wrap(this.yaw + this.spin * dt); if (!this.grip) { this.spin = damp(this.spin, 0, 4.5, dt); if (Math.abs(this.spin) < .02 && (this.idle += dt) > 5) this.yaw = damp(this.yaw, this.yaw + wrap(FACE - this.yaw), 1.4, dt); } this.aside = damp(this.aside || 0, a.act?.arm === 'draw' || a.act?.arm === 'loose' ? 1.05 : 0, 9, dt); a.yaw = a.yawT = this.yaw + this.aside;
    const rel = wrap(-this.yaw); a.look.set(clamp(rel, -.9, .9), this.view === 'face' ? -.03 : .02, 0); a.lookW = damp(a.lookW, Math.abs(rel) < 1.7 ? .8 : 0, 3, dt); this.frame(1 - Math.exp(-5.5 * dt));
  }
  stories(on) { for (const t of this.G.quests?.all || []) if (t.K?.root) t.K.root.visible = on; if (!on) for (const p of Object.values(this.G.people)) if (Math.hypot(p.pos.x - PLACE[0], p.pos.y - PLACE[1]) < 8) { p.root.visible = false; if (p.shade) p.shade.m.visible = false; } } // what the side stories have put on this road would stand in the picture
  // a weapon goes into her hand, and she shows what she does with it
  give(id, w, show = true) { const G = this.G, s = G.save, k = w.split('_')[0]; s.calling = id || s.calling; s.arms = [...new Set(['staff', k])]; if (!s.own.includes(w)) s.own.push(w); s.model[k] = w.slice(k.length + 1); s.arm = k; G.arms?.model?.(k, s.model[k]); G.a.act = null; const n = this.armN = (this.armN || 0) + 1; if (show) G.after(.16, () => { if (G.film === this && n === this.armN) this.flourish(k, n); }); }
  flourish(k, n = this.armN) { // the real blows, with everything they expect: a step (none here) and the list of who was hit
    const G = this.G, a = G.a, A = G.arms; if (A?.flourish?.(k)) return; const L = { staff: ['sweep1', 'sweep2', 'slam'], blades: ['cut1', 'cut2', 'cut3'], bow: ['bowdraw'] }[k] || [], next = i => {
      if (G.film !== this || n !== this.armN || !L[i]) return; const o = { lunge: 0, end: () => next(i + 1) }; try { if (k === 'staff') { if (!MOVES[L[i]]) return; move(a, L[i], { slow: 1, seen: new Set(), ...o }); } else { if (!A?.go || !A.hand) return; A.out = 1; A.go(L[i], k === 'bow' ? { hold: true, dir: this.yaw + 1.05, pitch: 0, full: 0, vol: 0 } : o); } G.after(.1, () => { if (G.film === this && k !== 'bow') G.snd.play(k === 'staff' ? L[i] === 'slam' ? 'big' : 'swing' : 'bladeswing', .7); }); } catch (e) { console.warn('stage', e); a.act = null; }
    }; next(0);
  }
  // arms.js shows the lantern staff in every film; here the chosen weapon is seen. Put on the object itself and taken away again in stop()
  inHand() { const G = this.G, A = G.arms; if (!A || A.choice || A === this.lent) return; this.lent = A; this.out0 = A.out; A.show = () => !A.hand ? 'staff' : G.arm; }
  stop() {
    const G = this.G, a = G.a, w = this.was; if (G.film !== this) return; G.film = null; delete G.cut; G.holdAttack = false; this.stories(true); if (this.lent) { delete this.lent.show; this.lent.out = this.out0; } try { G.arms?.put?.(); } catch (e) { console.warn('stage', e); } G.P.mL.uniforms.uFadeC.value.set(.01, .008, .02); U.uOut.value = 1e4; G.save = this.keep; G.inp.x = G.inp.y = 0; a.act = a.gaze = a.hands = null; a.lookW = 0; a.feel('calm'); if (w.playing && w.zone !== G.W.zone) { G.enter(w.zone, w.pos.x, w.pos.y, w.yaw, true); G.place = w.place; } /* back into the house where the mirror hangs */ a.pos.copy(w.pos); a.yaw = a.yawT = w.yaw; a.chains.forEach(c => c.p = null); G.playing = w.playing; const lit = G.save.dusk ? 1 : 0; G.glow = lit; G.W.lightStones(lit); G.mood = w.mood; G.zoom = G.zoomT = w.zoom; G.focus.set(a.pos.x, a.pos.y + .35, a.pos.z + .6); G.fv.set(0, 0, 0); G.cine = w.playing ? null : w.cine;
    for (const p of Object.values(G.people)) { p.root.visible = !p.away; if (p.shade) p.shade.m.visible = !p.away; } a.root.visible = true; a.shade.m.visible = true; G.fade = 1; G.fadeT = 0; if (w.playing) G.outfit(); this.over?.();
  }
}
for (const k of Object.getOwnPropertyNames(Film.prototype)) if (!Object.hasOwn(Stage.prototype, k)) Object.defineProperty(Stage.prototype, k, Object.getOwnPropertyDescriptor(Film.prototype, k)); // the camera, the sky and the people of a film
export const newborn = (calling = 'warden', look = {}) => ({ ...fresh(), dusk: 1, calling, look });

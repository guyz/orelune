import { MOVES, K as key } from './rig.js';
import { MOOD } from './game.js';
import { fault } from './safe.js';
// The stage of the side stories: the hour of the day, who is at home, sitting down, and the dark between two scenes.
MOOD.dream = { lit: [.62, .56, .86], shd: [.44, .40, .84], dim: .40, tone: [1.02, .97, 1.08], vig: 1.15, lamp: 1.0 };
Object.assign(MOVES, {
  sitdown: { dur: 1, keys: [key(0, { hip: [0, .06, -.40], fR: [.015, -.30, 0], fL: [-.015, -.34, 0], ch: [.10, 0, 0], sp: [.07, 0, 0], hd: [-.08, 0, 0], kn: [.25, -.5, .4] }), key(1, { hip: [0, .06, -.40], fR: [.015, -.30, 0], fL: [-.015, -.34, 0], ch: [.10, 0, 0], sp: [.07, 0, 0], hd: [-.08, 0, 0], kn: [.25, -.5, .4] })] },
});
// somebody sits; h is the height of the seat in body units. They stay where they are
export function seat(a, h = .47) { const m = MOVES.sitdown, D = h - .87, k = m.keys.map(q => ({ ...q, hip: [0, .06, D] })); a.play('sitdown', 1, k, { hold: true, turns: 0 }); a.held = 1; return a; }
// dark for a moment; f changes the scene while nobody sees it
export function fade(G, f, word = '', hold = .7) {
  if (G.blind) return; G.blind = 1; const p = G.a.pos; G.fadeT = 1; G.cine = { x: p.x, y: p.y, t: 0, dur: hold + .9, zoom: G.zoomT || 11.8 }; G.after(hold, () => { try { f(); } finally { G.fadeT = 0; G.blind = 0; if (word) G.ui.toast(word); } }, 1);
}
// the light of another hour, for as long as this part of the story lasts. Nothing of it is saved
export function night(G, K, mood = 'night') {
  Object.defineProperty(G, 'moodName', { configurable: true, get() { return this.film ? this.film.mood : mood; } }); const had = Object.hasOwn(G, 'scenery'), old = G.scenery, lit = G.save.stage > 6 && mood === 'night'; G.scenery = function (dt) { const s = this.save, d = s.dusk; s.dusk = lit ? 1 : 0; try { return old.call(this, dt); } finally { s.dusk = d; } }; K.end(() => { delete G.moodName; if (had) G.scenery = old; else delete G.scenery; });
}
// people of the game who are not here at this hour
export function hide(G, K, L) {
  const off = p => { p.away = true; p.root.visible = false; if (p.shade) p.shade.m.visible = false; }; const P = L.map(k => G.people[k]).filter(p => p && !p.away); P.forEach(off); K.end(() => { for (const p of P) { const here = p.who === 'iseul' && G.save.join ? true : G.W.zone === (p.info.zone || 'land'); p.away = !here; p.root.visible = here; } });
}
// other music while a part of a story lasts
export function tune(G, K, mode) {
  G.sideTune = mode; G.snd.music(mode); K.end(() => { G.sideTune = null; G.after(.1, () => { if (!G.sideTune && !G.film && !G.bossFoe) G.snd.music(G.W.place ? G.site.music(G.W.zone) : G.W.zone === 'deep' ? 'deep' : G.save.dusk ? 'dusk' : 'land'); }, 1); });
}
// a part of a story that needs both hands of the player: f(dt, input) gets what is pressed, and the hero does nothing else meanwhile
let helm = null;
export const steer = (K, f) => { const h = helm = { f }, off = () => { if (helm === h) helm = null; }; K.end(off); return off; };
export function lock(G) {
  const player = G.player; G.player = function (dt) { if (!helm || this.film || this.a.dead) return player.call(this, dt); const I = this.inp, q = { ...I }; I.x = I.y = 0; I.roll = I.attack = I.use = I.flask = I.sprint = false; I.skill = null; try { if (!this.ui.talking) helm.f(dt, q); } catch (e) { helm = null; fault('a story at the helm', e); } player.call(this, dt); I.x = q.x; I.y = q.y; I.sprint = q.sprint; };
}

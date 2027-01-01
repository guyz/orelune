// The people of the grown Mistwater. OLD: where those from the old village stand now. FOLK: the keepers and the townspeople, who belong to the town and to no step of the story.
// Their bodies are made of the same parts as the hero's, while she is near, and given back when she has gone on. Everybody is as heavy as the hero, so only a few of them exist at a time
import { PEOPLE, NAMES } from '../../story.js';
import { Actor } from '../../rig.js';
import { face } from '../../faces.js';
import { WHO } from '../../acting_folk.js';
import { fault, part } from '../../safe.js';
import { LEAN } from '../../shelf.js';
import * as T from '../../../vendor/three.module.js';
import { TOWN, AFTER } from './words.js';
const hyp = Math.hypot, L = (build, face, hair, hairCol, eyes, skin, outfit, dye1, dye2, ...extra) => ({ build, face, hair, hairCol, eyes, skin, outfit, dye1, dye2, extra }), act = (amp, slow, say, rest, work, hi = 'greet') => ({ amp, slow, say: say.split(' '), rest: rest.split(' '), work: work.split(' '), hi });
// x, y and yaw (0 looks south, toward the camera). Farmer Dobb keeps his field beside the old bridge, and Marl her hatch on the shrine hill
export const OLD = { muryeong: [113.4, -7.4, -.15], captain: [139.0, -1.6, .1], sorin: [106.6, 4.6, .2], iseul: [116.0, -12.2, -.1], dalha: [131.2, 5.5, 0] };
export const FOLK = {
  hesper: { name: 'Hesper', role: 'Innkeeper', x: 92.9, y: 4.6, yaw: -.2, scale: 1.54, voice: 1.02, look: L('a', 'signe', 'knot', 'auburn', 'hazel', 'peach', 'plain', 'wine', 'chalk', 'earrings'), act: act(1, .95, 'explain shrug explain2 tilt', 'look hip brow', 'polish', 'wave') },
  jorund: { name: 'Jorund', role: 'Keeper of the watch tower', x: 142.2, y: 2.2, yaw: 0, scale: 1.62, voice: .84, look: L('b', 'aldo', 'cropped', 'grey', 'blue', 'fair', 'bearer', 'night', 'amber', 'beard'), act: act(.9, 1.05, 'explain firm chop tilt', 'look shade stretch', 'count') },
  sidony: { name: 'Sidony', role: 'Keeper of the Hearth', x: 107.0, y: -5.2, yaw: .5, scale: 1.56, voice: 1.0, look: L('a', 'lioba', 'long', 'white', 'violet', 'deep', 'dancer', 'plum', 'violet', 'earrings'), act: act(.9, 1.1, 'explain tilt explain firm', 'look tilt shade', 'look') },
  nerys: { name: 'Nerys', role: 'Dock keeper', x: 107.4, y: -26.4, yaw: .1, scale: 1.52, voice: 1.06, look: L('a', 'maren', 'bob', 'copper', 'leaf', 'tan', 'hunter', 'slate', 'rose', 'scarf', 'freckles'), act: act(1.05, .9, 'explain dismiss shrug explain2', 'hip shade stretch look', 'mend', 'wave') },
  wymar: { name: 'Wymar', role: 'Master of the yard', x: 180.6, y: 2.6, yaw: .3, scale: 1.66, voice: .80, look: L('b', 'corin', 'cropped', 'ash', 'brown', 'bronze', 'breaker', 'rust', 'coal', 'beard', 'scar'), act: act(1.1, .95, 'chop firm explain size', 'look stretch brow', 'hone') },
  lisk: { name: 'Lisk', role: 'Keeper of the bell', x: 114.0, y: 40.6, yaw: -.2, scale: 1.55, voice: .96, look: L('b', 'tam', 'long', 'white', 'green', 'pale', 'court', 'chalk', 'amber', 'glasses'), act: act(.85, 1.12, 'explain tilt count sigh', 'look sigh tilt', 'polish') },
  marthe: { name: 'Marthe', role: 'Baker', x: 159.4, y: .6, yaw: .1, scale: 1.52, voice: 1.12, look: L('a', 'maren', 'knot', 'ash', 'brown', 'peach', 'plain', 'chalk', 'amber', 'scarf'), act: act(1, .95, 'explain explain2 shrug tilt', 'brow hip look', 'dust', 'wave') },
  rufin: { name: 'Rufin', role: 'Smith', x: 153.2, y: -1.3, yaw: -.1, scale: 1.66, voice: .74, look: L('b', 'aldo', 'swept', 'brown', 'brown', 'deep', 'breaker', 'coal', 'rose', 'beard'), act: act(1, 1.05, 'chop explain shrug firm', 'wrist brow stretch', 'hone') },
  quenby: { name: 'Quenby', role: 'Dyer', x: 166.6, y: -7.0, yaw: -.2, scale: 1.50, voice: 1.16, look: L('a', 'signe', 'bob', 'violet', 'blue', 'tan', 'hunter', 'night', 'amber', 'glasses'), act: act(1, .95, 'explain size dismiss tilt', 'look hip', 'dust') },
  yannic: { name: 'Yannic', role: 'Boatbuilder', x: 166.4, y: -18.2, yaw: .2, scale: 1.60, voice: .9, look: L('b', 'corin', 'tousled', 'copper', 'green', 'fair', 'bearer', 'forest', 'amber', 'freckles'), act: act(1, 1, 'size explain shrug explain', 'brow look stretch', 'whittle') },
  tilda: { name: 'Tilda', role: 'Sells lamps', x: 100.6, y: -4.9, yaw: -1.2, scale: 1.50, voice: 1.24, look: L('a', 'lioba', 'bob', 'auburn', 'hazel', 'fair', 'court', 'ochre', 'rose', 'earrings'), act: act(1.1, .88, 'explain2 explain count dismiss', 'look hip', 'coins', 'wave') },
  dorrit: { name: 'Dorrit', role: 'Gardener', x: 117.4, y: 28.3, yaw: -.2, scale: 1.48, voice: 1.0, look: L('a', 'maren', 'long', 'grey', 'leaf', 'bronze', 'hunter', 'forest', 'chalk', 'scarf'), act: act(.85, 1.15, 'explain tilt sigh explain', 'shade look sigh', 'dust') },
  greta: { name: 'Greta', role: 'Orchard farmer', x: 175.4, y: 26.4, yaw: 0, scale: 1.52, voice: .94, look: L('a', 'signe', 'knot', 'brown', 'brown', 'tan', 'bearer', 'ochre', 'moss', 'freckles'), act: act(1, 1, 'explain shrug chop tilt', 'hip shade brow', 'polish', 'wave') },
  emmerich: { name: 'Emmerich', role: 'Ferryman, long ago', x: 99.4, y: -29.8, yaw: -.1, scale: 1.56, voice: .66, look: L('b', 'tam', 'cropped', 'white', 'grey', 'fair', 'mountain', 'slate', 'rose', 'beard'), act: act(.75, 1.3, 'tilt explain dismiss stroke', 'look sigh stroke', 'whittle') },
  benno: { name: 'Benno', role: 'Sweeps the canal side', scale: 1.58, voice: .88, x: 84.8, y: 38.6, yaw: 0, path: [[84.8, 38.6, 9, .2], [84.8, 45.0, 8, -1.2], [84.8, 50.0, 6, .3], [84.8, 45.0, 5, 1.4]], look: L('b', 'corin', 'swept', 'grey', 'hazel', 'peach', 'plain', 'night', 'coal', 'scarf'), act: act(.9, 1.05, 'explain shrug tilt explain', 'brow look stretch', 'dust') },
  philippa: { name: 'Philippa', role: 'Came home with the lights', scale: 1.50, voice: 1.1, x: 122.6, y: -6.4, yaw: .2, path: [[122.6, -6.4, 9, .2], [130.6, -6.2, 10, -.3], [131.0, -10.6, 7, 0], [122.4, -10.2, 7, .4]], look: L('a', 'lioba', 'long', 'brown', 'blue', 'pale', 'dancer', 'night', 'chalk', 'glasses'), act: act(.95, 1, 'explain tilt explain2 sigh', 'look shade', 'look', 'wave') },
};
export const NEAR = LEAN ? 21 : 30, GONE = NEAR + 15, MOST = LEAN ? 4 : 9;
export class Folk {
  constructor(G, town) { this.G = G; this.town = town; this.busy = 0; this.t = 0; for (const [k, f] of Object.entries(FOLK)) { const { look, act, ...o } = f; PEOPLE[k] = { model: 'town_' + k, short: f.name, zone: 'land', ...o }; NAMES[k] = f.name; WHO[k] = act; }
    const spots = G.spots.bind(G); G.spots = () => { const b = spots(), k = b?.look?.who; if (k && FOLK[k]) b.fn = () => this.talk(k); return b; }; }
  // ---------- those of the old village ----------
  move() { for (const [k, [x, y, yaw]] of Object.entries(OLD)) { const i = PEOPLE[k], a = this.G.people[k], o = this.G.inside?.away?.[k]; if (!i) continue; Object.assign(i, { x, y, yaw }); if (!a || a.old || a.posted9) continue; /* posted9: the last act has sent them to a gate */ if (o) { Object.assign(o.home, { x, y, yaw }); o.pos.set(x, y, this.G.W.z(x, y)); o.yaw = yaw; continue; } this.stand(a, x, y, yaw, k === 'iseul' && this.G.save.join); } }
  stand(a, x, y, yaw, stays) { Object.assign(a.home, { x, y, yaw }); if (stays) return; a.pos.set(x, y, this.G.W.z(x, y)); a.yaw = yaw; a.vel?.set(0, 0, 0); a.want?.set(0, 0, 0); a.legs?.reset?.(); a.chains?.forEach(c => { c.p = null; }); }
  // ---------- the others come and go ----------
  get hush() { const c = this.G.more?.parts.cold; return !!(c?.war || c?.stand9?.on); } // in the longest night they are at home
  tick(dt) {
    const G = this.G; if ((this.t -= dt) > 0) return; this.t = .5; const land = G.W.zone === 'land', p = G.a.pos, off = this.hush || !!G.film, far = f => hyp(f.x - p.x, f.y - p.y);
    for (const k in FOLK) { const a = G.people[k]; if (!a) continue; const d = land ? hyp(a.pos.x - p.x, a.pos.y - p.y) : 1e9; if (d > GONE && G.ui.talking !== a) { this.drop(k); continue; } const here = land && !off; if (a.away === here) { a.away = !here; a.root.visible = here; if (a.shade) a.shade.m.visible = here; } }
    if (!land || off || this.busy || p.x < 50) return; let b = null, m = NEAR, n = 0; for (const k in FOLK) { if (G.people[k]) { n++; continue; } const d = far(FOLK[k]); if (d < m) { m = d; b = k; } } if (b && n < MOST) this.body(b);
  }
  async body(k) {
    const G = this.G, m = 'town_' + k; if (G.people[k]) return true; this.busy = 1;
    try { if (!G.hero3d) return false; const H = G.hero3d; await H.load(); await H.look0?.(); const w = H.full({ ...FOLK[k].look, on: {} }); delete w.on; let set; try { set = H.sets.get(w.outfit) || await H.clothes(w.outfit); } catch { w.outfit = 'warden'; set = H.sets.get('warden') || await H.clothes('warden'); } G.models[m] ||= H.merge(w, set, { lamp: false, staff: false, name: m }); this.put(k); return true; } catch (e) { fault('the look of ' + k, e); this.t = 8; return false; } finally { this.busy = 0; }
  }
  put(k) {
    const G = this.G, i = PEOPLE[k]; if (G.people[k]) return; const a = new Actor(G.models[i.model], i.scale, .62), here = G.W.zone === 'land' && !this.hush && !G.film; Object.assign(a, { kb: new T.Vector3(), want: new T.Vector3(), r: .42, home: { x: i.x, y: i.y, yaw: i.yaw || 0 }, who: k, info: i }); a.shade = G.fx.decal('shade', i.x, i.y, .6, { c: [.06, .03, .12, .30], fade: .01 }); a.feel?.('calm'); a.pos.set(i.x, i.y, G.W.z(i.x, i.y)); a.yaw = a.home.yaw; G.S.add(a.root); G.people[k] = a; a.away = !here; a.root.visible = a.shade.m.visible = here;
  }
  // the portrait is painted when she first speaks with somebody: painted for everybody who comes into view, it stopped the walk through the town
  face9(k) { const G = this.G, i = PEOPLE[k], P = G.ui.pics; if (G.models[i.model] && P?.big && !P.big[k]) part('faces', () => { const q = face(G, i.model, { scale: i.scale }); if (q) { P[k] = q.small; P.big[k] = q.big; } });
  }
  drop(k) {
    const G = this.G, a = G.people[k], m = PEOPLE[k].model; if (!a) return; delete G.people[k]; G.S.remove(a.root); if (a.shade) G.fx.drop(a.shade); a.gone = 1; a.mat?.dispose(); a.mesh?.skeleton?.dispose(); G.models[m]?.geo.dispose(); delete G.models[m];
    const W = G.W.ways, b = W.body?.get(k); if (b) { W.body.delete(k); if (b.on && W.nets.land) { W.still = (W.still || []).filter(q => q !== b); W.stir(W.nets.land, b.X, b.Y); } }
  }
  // ---------- what they say ----------
  talk(k) {
    this.face9(k); const G = this.G, s = this.town.w, n = (s.said ||= {})[k] || 0, own = TOWN[k], late = AFTER[k] && G.save.more?.cold?.done && !(s.late ||= {})[k]; if (late) s.late[k] = 1; else s.said[k] = n + 1; G.save.met[k] = (G.save.met[k] || 0) + 1; G.ui.dialog(late ? AFTER[k] : own[n % own.length], null, G, G.people[k]);
  }
}

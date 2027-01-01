// The people of the three islands: who they are, where they stand, and their bodies, which are made of the same parts as the hero. What they say is written in words.js
import { PEOPLE, NAMES } from '../../story.js';
import { Actor } from '../../rig.js';
import { face } from '../../faces.js';
import { turn } from '../../load.js';
import { WHO } from '../../acting_folk.js';
import { fault, part } from '../../safe.js';
import * as T from '../../../vendor/three.module.js';
const L = (build, face, hair, hairCol, eyes, skin, outfit, dye1, dye2, ...extra) => ({ build, face, hair, hairCol, eyes, skin, outfit, dye1, dye2, extra }), E = Math.PI / 2;
export const FOLK = {
  tansin: { name: 'Tansin', role: 'Harbour keeper of Oarsend', zone: 'hulls', x: 6004.4, y: -10.2, yaw: 0, scale: 1.56, voice: 1.18, look: L('a', 'lioba', 'bob', 'copper', 'green', 'bronze', 'breaker', 'rust', 'coal', 'earrings'), act: { amp: 1.05, slow: .92, say: ['explain', 'count', 'explain2', 'dismiss'], rest: ['hip', 'look', 'shade'], work: ['coins'], hi: 'wave' } },
  hanno: { name: 'Hanno', role: 'Skipper without a boat', zone: 'hulls', x: 5995.6, y: -11.4, yaw: .3, scale: 1.62, voice: .74, look: L('b', 'aldo', 'long', 'white', 'grey', 'tan', 'bearer', 'slate', 'ochre', 'beard'), act: { amp: .8, slow: 1.25, say: ['explain', 'tilt', 'stroke', 'sigh'], rest: ['stroke', 'look', 'sigh'], work: ['whittle'], hi: 'greet' } },
  birte: { name: 'Birte', role: 'Mends nets and ropes', zone: 'hulls', x: 5988.4, y: -11.9, yaw: .35, scale: 1.50, voice: 1.12, look: L('a', 'maren', 'knot', 'ash', 'grey', 'fair', 'hunter', 'slate', 'chalk', 'scarf'), act: { amp: .9, slow: 1.05, say: ['explain', 'shrug', 'tilt', 'explain'], rest: ['look', 'stretch'], work: ['mend'], hi: 'wave' } },
  ulver: { name: 'Ulver', role: 'Keeper of Tithe Rock', zone: 'tithe', x: 6604, y: -20.8, yaw: 0, scale: 1.64, voice: .66, look: L('b', 'corin', 'long', 'white', 'blue', 'fair', 'warden', 'slate', 'chalk', 'beard'), act: { amp: .8, slow: 1.2, say: ['explain', 'tilt', 'firm', 'stroke'], rest: ['shade', 'look', 'stroke'], work: ['gather'], hi: 'greet' } },
  hauk: { name: 'Hauk', role: 'Gathers feathers', zone: 'tithe', x: 6590.8, y: -20.8, yaw: .4, scale: 1.62, voice: .92, look: L('b', 'tam', 'cropped', 'auburn', 'blue', 'fair', 'breaker', 'slate', 'chalk', 'freckles'), act: { amp: 1.1, slow: .88, say: ['explain2', 'size', 'shrug', 'explain'], rest: ['look', 'shade', 'stretch'], work: ['gather'], hi: 'wave' } },
  marit: { name: 'Marit', role: 'Tide keeper', zone: 'ebb', x: 7196.6, y: -31.6, yaw: -.1, scale: 1.52, voice: 1.0, look: L('a', 'signe', 'long', 'ash', 'leaf', 'deep', 'court', 'amber', 'plum', 'glasses'), act: { amp: .9, slow: 1.1, say: ['count', 'explain', 'tilt', 'firm'], rest: ['look', 'shade', 'sigh'], work: ['count'], hi: 'greet' } },
  siv: { name: 'Siv', role: 'Cuts amber', zone: 'ebb', x: 7209.4, y: -34.6, yaw: .1, scale: 1.50, voice: 1.24, look: L('a', 'lioba', 'long', 'ash', 'leaf', 'deep', 'breaker', 'moss', 'amber', 'scarf'), act: { amp: 1, slow: .95, say: ['explain', 'size', 'dismiss', 'tilt'], rest: ['look', 'hip'], work: ['polish'], hi: 'wave' } },
};
export class Folk {
  constructor(G) { this.G = G; this.job = {}; for (const [k, f] of Object.entries(FOLK)) { const { look, act, ...o } = f; PEOPLE[k] = { model: 'tide_' + k, short: f.name, ...o }; NAMES[k] = f.name; WHO[k] = act; } }
  // all who live in this place. The place opens when they are there, a missing one never keeps it shut
  async need(zone) { await Promise.all(Object.keys(FOLK).filter(k => FOLK[k].zone === zone).map(k => this.body(k))); }
  body(k) {
    const G = this.G, m = 'tide_' + k; if (G.people[k]) return true;
    return this.job[k] ||= (async () => {
      for (let i = 0; !G.hero3d && i < 100; i++) await new Promise(r => setTimeout(r, 80)); const H = G.hero3d; await H.load(); await H.look0?.(); const w = H.full({ ...FOLK[k].look, on: {} }); delete w.on; let set; try { set = H.sets.get(w.outfit) || await H.clothes(w.outfit); } catch { w.outfit = 'warden'; set = H.sets.get('warden') || await H.clothes('warden'); }
      await (this.row = (this.row || Promise.resolve()).then(turn)); G.models[m] ||= H.merge(w, set, { lamp: false, staff: false, name: m }); await turn(); this.put(k); return true; // one after the other, with a turn for the picture between them
    })().catch(e => { fault('the look of ' + k, e); return false; }).finally(() => { delete this.job[k]; });
  }
  put(k) {
    const G = this.G, i = PEOPLE[k]; if (G.people[k] || !G.models[i.model]) return; const a = new Actor(G.models[i.model], i.scale, .62), here = i.zone === G.W.zone; Object.assign(a, { kb: new T.Vector3(), want: new T.Vector3(), r: .42, home: { x: i.x, y: i.y, yaw: i.yaw || 0 }, who: k, info: i }); a.shade = G.fx.decal('shade', 0, 0, .6, { c: [.06, .03, .12, .30], fade: .01 }); a.feel?.('calm'); a.pos.set(i.x, i.y, here ? G.W.z(i.x, i.y) : 0); a.yaw = a.home.yaw; G.S.add(a.root); G.people[k] = a; a.away = !here; a.root.visible = a.shade.m.visible = here;
    const P = G.ui.pics; if (P?.big && !P.big[k]) part('faces', () => { const q = face(G, i.model, { scale: i.scale }); if (q) { P[k] = q.small; P.big[k] = q.big; } });
  }
  // where somebody stands now may follow the story
  move(k, x, y, yaw = 0) { const i = PEOPLE[k], a = this.G.people[k]; i.x = x; i.y = y; i.yaw = yaw; if (!a || a.home.x === x && a.home.y === y) return; a.home = { x, y, yaw }; a.pos.set(x, y, i.zone === this.G.W.zone ? this.G.W.z(x, y) : 0); a.yaw = yaw; a.legs?.reset(); a.chains?.forEach(c => { c.p = null; }); }
}

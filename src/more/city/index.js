// The grown town as a part of the longer journey (more.js). It is open whenever the last act is, has no steps of its own, and answers three questions: when does the village become the town, what can be used there, and who lives there.
// The town comes with the first film of act 6 (cold/index.js calls grow) and stays. A journey that is past that film gets it while the picture is dark: on the way into the valley (G.go), before a journey that begins there (More.before), or else with a short dark moment of its own.
//   G.more.parts.town.grow()    builds it now. For the first scene of act 6, should it want the town before she walks in
import { grow, dark } from './town.js';
import { Folk } from './folk.js';
import { boardGeo } from '../../hunts_board.js';
import { AT } from '../../items_places.js';
import { fault } from '../../safe.js';
import * as T from '../../../vendor/three.module.js';
const hyp = Math.hypot, SQUARE = [105.9, -1], BOARD = { x: 100.6, y: 8.4 }; // outside the ground on which the last stand of the town is fought
// the houses of the town that can be entered: the room, where she stands, what it says
export const DOORS = [['inn', 88.2, 6.2, 'Go into The Dry Oar'], ['smith', 150.9, 2.5, 'Go into the smithy']];
const ANVIL = [149.1, -1.2];
export class Part {
  static key = 'town'; static act = ''; static before = Infinity; steps = [];
  constructor(G, more) {
    this.G = G; this.more = more; this.folk = new Folk(G, this); const me = this;
    const cold = G.cold; G.cold = function (z) { return z === 'land' && me.due && !G.city || !!cold?.call(G, z); }; // the way into the valley waits behind the dark picture until the town stands
    const ready = G.ready.bind(G); G.ready = z => z === 'land' && me.due && !G.city ? Promise.resolve(ready(z)).then(() => me.grow()) : ready(z);
  }
  get w() { return this.more.w.town ||= {}; }
  get due() { const s = this.G.save, c = s.more?.cold; return s.stage >= 23 && this.more.open.includes('cold') && !!(c?.n > 0 || c?.done); } // the first step of the last act ends with the film in which the town grows
  async grow() {
    const G = this.G; if (G.city && this.done) return G.city; try { await grow(G); } catch (e) { fault('the grown town', e); return null; } if (this.done) return G.city; this.done = 1; this.folk.move(); this.things(); this.doors(); this.stand(); return G.city;
  }
  // she may have stood where a house stands now
  stand() { const G = this.G, W = G.W, p = G.a.pos; if (W.zone !== 'land' || p.x < 56) return; const g = W.ways.net('land'), a = W.ways.near(g, 111, -9), q = W.ways.spot(g, W.ways.near(g, p.x, p.y, g.L[a])); if (hyp(q.x - p.x, q.y - p.y) > .5) { p.set(q.x, q.y, W.z(q.x, q.y)); G.a.chains?.forEach(c => { c.p = null; }); } }
  // ---------- things that came along from the village ----------
  things() { // a second hunts board on the great square. The pay lies at either of them
    const G = this.G, W = G.W, H = G.hunts, [x, y] = [BOARD.x, BOARD.y], g = H?.board?.geometry || boardGeo(); if (!g.attributes.iTint) g.setAttribute('iTint', new T.InstancedBufferAttribute(new Float32Array([1, 1, 1, 1]), 4)); g.computeBoundingSphere(); const m = this.board = new T.InstancedMesh(g, W.mats.plain, 1); m.setMatrixAt(0, new T.Matrix4().compose(new T.Vector3(x, y, W.z(x, y)), new T.Quaternion(), new T.Vector3(1.06, 1.06, 1.06))); m.computeBoundingSphere(); m.layers.enable(1); W.land.add(m); W.box(x, y, 2.9, .5); W.lamps.land.push({ x: x + 1.4, y: y - .8, z: W.z(x, y) + 2, r: 4.6, c: [1, .70, .36], i: .8 });
    // jars and lanterns on poles that stood in the wood where the town is now
    AT.land = AT.land.filter(q => q[1] < 58); const I = G.items?.things; if (I?.at.land) I.at.land = I.at.land.filter(o => { if (o.x < 58) return true; o.on = 0; o.m.visible = false; if (o.pole) o.pole.visible = false; if (o.clap) o.clap.visible = false; if (o.col) o.col.on = 0; return false; });
    if (H?.goal) { const goal = H.goal.bind(H); H.goal = () => { const a = goal(); if (a?.to === 'The hunts board' && W.zone === 'land') { const p = G.a.pos; if (hyp(p.x - x, p.y - y) < hyp(p.x - a.x, p.y - a.y)) { a.x = x; a.y = y - 1.2; } } return a; }; }
  }
  doors() { const I = this.G.inside, R = I?.rooms; if (!R) return; this.old = Object.fromEntries(DOORS.map(([k]) => [k, R[k].go])); const go = I.go.bind(I); I.go = id => { if (this.old[id]) R[id].go = this.via || this.old[id]; this.via = null; return go(id); }; }
  pass(add) {
    const G = this.G; if (!G.city || G.a.pos.x < 56) return; for (const [room, x, y, label] of DOORS) if (G.inside?.kitReady) add(x, y, 1.5, label, () => { this.via = ['land', x, y - .5]; G.inside.go(room); });
    try { G.hunts?.use((x, y, r, label, fn) => add(BOARD.x, BOARD.y - 1.1, r, label, fn)); } catch (e) { fault('the board on the square', e); }
    const A = G.armory, r = A?.smithies?.find(q => q.zone === 'land'); if (r && !A.work) add(...ANVIL, 1.7, 'Work on a weapon at the anvil', () => A.smith(r));
  }
  stops() { return this.G.city ? [{ id: 'square', name: 'Great Square', zone: 'land', x: SQUARE[0], y: SQUARE[1], z: 0, lit: true, region: 'Mistwater Crossing' }] : []; }
  goals() { return []; }
  says() { return false; }
  // ---------- while the game runs ----------
  tick(dt) {
    const G = this.G; if (G.city) { if (!this.done) this.grow(); this.folk.tick(dt); return; }
    if (!this.due || G.W.zone !== 'land' || !G.playing || G.film || G.going || G.fighting || G.ui.talking || G.ui.menu || this.tried > G.time) return; this.tried = G.time + 30; const p = G.a.pos; G.go('land', p.x, p.y, G.a.yaw);
  }
  clear() { this.folk.t = 0; }
}
export { dark };

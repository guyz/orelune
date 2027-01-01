import { PLOTS } from '../city/lanes.js';

export const NAME = 'A House of Your Own';
const VILLAGE = { x: 24.6, y: 23.24, yaw: 0, k: .85, where: 'east of the inn' };
const RISE = { ...PLOTS.find(p => p.id === 'a3'), k: 1, where: 'on Thistle Rise' };
// A save opened indoors can reach the door before the town is built.
// Its builder finishes the new streets during the trip back outside.
export const plot = (G, leaving = false) => G.city || (leaving && G.more.parts.town?.due) ? RISE : VILLAGE;
export function at(p, u, v) {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  return { x: p.x + (c * u - s * v) * p.k, y: p.y + (s * u + c * v) * p.k };
}

// The wood, stone and wool come from the road. The coins pay for the
// smaller things the builders used in Mistwater, including nails and glass.
export const JOBS = [
  { id: 'posts', do: 'Set the posts', coins: 12, done: 'You set the posts.',
    find: { name: 'timber', where: 'by the mill across the west bridge', mesh: 'hg_wood', x: -16.2, y: 1.6 } },
  { id: 'walls', prompt: 'masonry', do: 'Raise the walls', coins: 22, done: 'You raised the walls.',
    find: { name: 'stone', where: 'on the north road past the inn', mesh: 'hg_ore', x: 6.2, y: 30 } },
  { id: 'roof', prompt: 'eaves', do: 'Put on the roof', coins: 28, done: 'You put on the roof.',
    find: { name: 'wool', where: "by Dobb's field on the south road", mesh: 'hg_wool', x: -1.6, y: -19.2 } },
  { id: 'garden', prompt: 'windows', do: 'Fit the windows and plant the garden', coins: 18, done: 'You fitted the windows and planted herbs by the door.' },
];
export const EXTRAS = [
  { id: 'porch', name: 'Potting bench', coins: 24, benefit: 'Grow twice the herbs' },
  { id: 'workshop', name: 'Workshop', coins: 40, benefit: 'Temper weapons at home' },
  { id: 'loft', name: 'Storage loft', coins: 36, benefit: 'Keep 16 pieces in the chest' },
];
export const STYLES = ['Thatched cottage', 'Stone house', 'Boathouse', 'Town house', 'Log house', 'Tower house'];
export const SMOKE = [[.5, 2.15, 6.6], [.8, 2.1, 6.8], [.65, 2.1, 6.7], [.45, 2.1, 8.7], [-4.47, 1.75, 6.4], [.45, 2.1, 6.4]];

// A quiet home still belongs to the walking grid when the roof is out of sight.
// Keep each box just once. Ways notices changes to its on flag.
export class Footprint {
  constructor(W) { this.W = W; this.boxes = new Map(); }
  set(p, h) {
    const W = this.W;
    const i = W.buildings.indexOf(this.building);
    if (i >= 0) W.buildings.splice(i, 1);
    this.building = null;
    for (const b of this.boxes.values()) b.on = 0;
    if (!h) { if (this.boxes.size) W.ways.dark('land'); return; }
    const box = (u, v, w, d) => {
      const { x, y } = at(p, u, v), key = [x, y, w, d].join();
      if (!this.boxes.has(key)) this.boxes.set(key, W.box(x, y, w * p.k, d * p.k));
      this.boxes.get(key).on = 1;
      return [x, y, w * p.k, d * p.k];
    };
    box(-1.48, -3.55, 1.45, .36);
    if (h.n) {
      this.building = box(-1.25, 1.45, 5.9, 4.3);
      W.buildings.push(this.building);
      if (!h.done) box(3.12, 2.15, 2.35, 2.3);
    }
    if (h.done) box(2.85, -2.55, 2.7, 2.7);
    if (h.porch) box(-2.5, -1.85, 3, .9);
    if (h.workshop) box(3.08, 1.8, 2.45, 3.4);
    if (W.ways.nets.land) W.ways.dark('land');
  }
}

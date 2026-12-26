// Places she has left long ago are taken off the graphics card. Their shapes stay in the main memory, and the renderer sends them again by itself when she comes back, behind the dark of the way there.
// The last KEEP places stay on the card, the valley always does, and so does everything that an older place shares with what is in use.
// Nothing is let go on the way itself: the work waits until she has arrived, and then goes on for BIT milliseconds at a time, so no picture is late because of it.
import { part } from './safe.js';
import { LEAN, sides } from './shelf.js';
// On phones only the place she is in stays, and the valley goes too. A house or the shrine is small: whoever goes in there keeps the place outside.
export const SMALL = z => z === 'inside' || z === 'deep';
const KEEP = 4, HOME = 'land', BIT = 2, sent = o => o._listeners?.dispose?.length > 0, data = g => [...Object.values(g.attributes), ...sides(g.index)].map(a => a.data || a);
export class Far {
  constructor(G) { this.G = G; this.seen = []; this.out = []; this.told = { off: 0, times: 0, most: 0 }; }
  enter(zone) { // called on every way into another place
    if (LEAN) { if (SMALL(zone)) return; this.job = null; this.out = [...new Set([...this.out, ...this.seen, HOME, 'deep'])].filter(z => z !== zone && (zone !== HOME || z !== 'deep')); this.seen = [zone]; if (this.out.length) this.wait(1.6); return; }
    const S = this.seen, i = S.indexOf(zone); this.job = null; if (zone === HOME || i === 0) { if (this.out.length) this.wait(1.6); return; } if (i > 0) S.splice(i, 1); S.unshift(zone); this.out = [...new Set([...this.out, ...S.splice(KEEP)])].filter(z => !S.includes(z)); if (this.out.length) this.wait(1.6);
  }
  wait(s) { this.from = this.G.time + s; if (this.due) return; this.due = 1; this.G.after(s, () => this.step(), 1); }
  step() {
    this.due = 0; if (this.G.time < this.from - .01) { this.wait(this.from - this.G.time); return; } // she went on to another place meanwhile
    if (LEAN && this.G.film) { this.wait(.5); return; } // a film goes back and forth between places
    part('far places', () => { const t = performance.now(), z = this.out[0]; if (!z) return; const J = this.job ||= this.work([z], 0); let end; do end = J.next().done; while (!end && performance.now() - t < BIT); if (end) { this.job = null; this.out = this.out.filter(q => q !== z); this.told.times++; } this.told.most = Math.max(this.told.most, performance.now() - t); }); if (this.out.length) this.wait(this.job ? .02 : .1);
  }
  drop(old, all) { const n = this.told.off; for (const _ of this.work(old, all)); return this.told.off - n; } // the same in one go, answers how many shapes were let go
  *work(old, all) { // all: also what is drawn right now (only the test asks for that). Looks at 60 things between two rests
    const { G } = this, W = G.W, far = new Set(old.map(z => W[z]).filter(q => q?.traverse && (all || !q.visible))), stay = new Set(), points = new Set(); let n = 0; if (!far.size) return;
    const near = [G.S, ...[...(LEAN ? [] : [HOME]), ...this.seen].map(z => W[z]).filter(q => q?.traverse && !far.has(q))]; while (near.length) { const q = near.pop(); if (far.has(q)) continue; const g = q.geometry; if (g && !stay.has(g)) { stay.add(g); for (const d of data(g)) points.add(d); } for (const c of q.children) near.push(c); if (++n % 60 === 0) yield; }
    const L = [...far]; while (L.length) { const o = L.pop(), g = o.geometry; for (const c of o.children) L.push(c); if (++n % 60 === 0) yield; if (!g) continue; if (o.isInstancedMesh && sent(o)) o.dispose(); if (stay.has(g)) continue; stay.add(g); if (!sent(g) || data(g).some(d => points.has(d))) continue; g.dispose(); if (++this.told.off % 6 === 0) yield; }
  }
}

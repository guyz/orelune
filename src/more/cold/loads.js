// The last afternoon: six loads from the great square to the gates, oil for the torches, stakes, bread and bandages. She sees on her back what she carries, and what she has brought stands there (night/street.js)
import * as T from '../../../vendor/three.module.js';
import { GATES, KEYS, FULL } from './night/gates.js';
import { LOADS, LOAD } from './rules.js';
const hyp = Math.hypot;
export const KIND = { oil: { name: 'oil', take: 'Take jars of oil', give: 'Pour in the oil', full: 'This gate has oil for the whole night', bone: 'jar' }, wood: { name: 'stakes', take: 'Take a bundle of stakes', give: 'Set up the stakes', full: 'The stakes stand close together here', bone: 'logs' }, bread: { name: 'bread and bandages', take: 'Take bread and bandages', give: 'Hand out bread and bandages', full: 'There is bread and linen enough here', bone: 'chest' } };
// where Pella has put everything down. show: what stands there
export const CARTS = [{ kind: 'oil', x: 106.2, y: -12.5, show: [['jar', 105.3, -12.2], ['jar', 106.0, -11.8], ['jar', 106.7, -12.3], ['jar', 105.7, -12.9], ['jar', 106.5, -13.0], ['jar', 107.1, -11.7]] }, { kind: 'wood', x: 109.0, y: -12.4, show: [['logs', 108.6, -11.9, .1], ['logs', 109.5, -12.2, .05], ['logs', 108.7, -12.6, .08], ['logs', 109.6, -12.9, .12], ['ore', 110.5, -12.1]] }, { kind: 'bread', x: 114.4, y: -12.5, show: [['loaves', 113.6, -12.2], ['loaves', 114.4, -11.9, .4], ['loaves', 113.9, -13.0, .2], ['chest', 115.4, -12.7, -.2], ['chest', 115.2, -11.8, -.1]] }];
export class Loads {
  constructor(part) { this.P = part; this.G = part.G; this.m = null; }
  get s() { return this.P.s; } get left() { return LOADS - (this.s.used || 0); }
  begin() { const s = this.s; s.used ||= 0; }
  // does this gate still need some of it
  open(k, kind) { const n = this.s.need?.[k]; return !!n && Object.entries(LOAD[kind]).some(([g, v]) => n[g] !== undefined && n[g] < v) && !(k === 'great' && kind === 'wood'); }
  text() { const s = this.s; return s.load ? `Carry the ${KIND[s.load].name} to a gate. Most of the road lamps are out at ${GATES[s.heavy]?.name || 'one of them'}.` : `Take oil, stakes or bread from the great square. Most of the road lamps are out at ${GATES[s.heavy]?.name || 'one of the gates'}.`; }
  have() { const n = this.left; return n === 1 ? 'Light for one more load' : `Light for ${n} more loads`; }
  goals() {
    const a = this.G.a.pos, s = this.s, P = this.P, near = L => L.filter(q => q.g).sort((p, q) => p.d - q.d).map((q, i) => ({ ...q.g, kind: i ? 'side' : 'main' })), d = (x, y) => hyp(x - a.x, y - a.y);
    if (s.load) { const L = near(KEYS.filter(k => this.open(k, s.load)).map(k => ({ d: d(...GATES[k].hearth) + (k === s.heavy ? -400 : 0), g: P.aim('land', { x: GATES[k].hearth[0], y: GATES[k].hearth[1] - (k === 'great' ? 3.6 : 0) }, GATES[k].fire.replace(/^the /, 'The ')) }))); return L; } return near(CARTS.filter(c => KEYS.some(k => this.open(k, c.kind))).map(c => ({ d: d(c.x, c.y), g: P.aim('land', c, KIND[c.kind].name.replace(/^./, m => m.toUpperCase())) })));
  }
  use(add) {
    const G = this.G, s = this.s; for (const c of CARTS) if (!s.load) add(c.x, c.y, 2.2, KIND[c.kind].take, () => this.take(c.kind)); else if (c.kind === s.load) add(c.x, c.y, 2.2, 'Put it back', () => this.drop()); if (!s.load) return;
    for (const k of KEYS) { const [x, y] = GATES[k].hearth, far = k === 'great' ? 3.6 : 0; if (k === 'great' && s.load === 'wood') continue; add(x, y - far, 3, KIND[s.load].give, () => { if (this.open(k, s.load)) this.give(k); else G.ui.toast(KIND[s.load].full); }); }
  }
  take(kind) { const G = this.G; this.s.load = kind; G.snd.play('item'); G.store(); G.ui.quest(G, true); } drop() { if (!this.s.load) return; this.s.load = null; this.G.snd.play('ui'); this.G.ui.quest(this.G, true); }
  give(k) {
    const G = this.G, s = this.s, n = s.need[k], kind = s.load; for (const [g, v] of Object.entries(LOAD[kind])) if (n[g] !== undefined) n[g] = Math.min(FULL[g], Math.max(n[g], v)); s.load = null; s.used = (s.used || 0) + 1; G.snd.play('quest', .6); G.snd.play(kind === 'wood' ? 'stonehit' : 'item', .6); this.P.show(); G.store(); G.ui.quest(G, true);
    if (this.left > 0) G.ui.toast(s.used === 2 ? 'The sun goes down' : s.used === 5 ? 'It is nearly dark. One more load' : `${this.have()}`); else G.after(1, () => this.s.n === 7 && this.P.next());
  }
  // what she carries on her back
  tick() {
    const G = this.G, s = this.s, on = !s.done && s.n === 7 && s.load && this.P.home && !G.film; if (!on) { if (this.m) this.m.visible = false; return; } const kit = this.P.street?.kit; if (!kit) return;
    if (this.kind !== s.load) { this.clear(); this.kind = s.load; const k = kit[KIND[s.load].bone]; if (!k) return; const g = new T.BufferGeometry(); for (const a in k.geo.attributes) g.setAttribute(a, k.geo.attributes[a]); g.setIndex(k.geo.index); g.setAttribute('iTint', new T.InstancedBufferAttribute(new Float32Array([1, 1, 1, 1]), 4)); const m = this.m = new T.InstancedMesh(g, G.W.mats.plain, 1); m.setMatrixAt(0, new T.Matrix4()); m.frustumCulled = false; m.layers.enable(1); G.S.add(m); }
    const a = G.a, m = this.m; if (!m) return; const b = a.shown?.('chest') || { x: a.pos.x, y: a.pos.y, z: a.pos.z + 1.3 }, sx = Math.sin(a.yaw), cy = Math.cos(a.yaw), w = { jar: [.34, .50, .62], logs: [.36, .30, .55], chest: [.34, .42, .50] }[KIND[s.load].bone]; m.visible = a.root.visible; m.position.set(b.x - sx * w[0], b.y + cy * w[0], b.z - w[1]); m.rotation.set(0, 0, a.yaw + (this.kind === 'wood' ? Math.PI / 2 * 0 : 0)); m.scale.setScalar(w[2]);
  }
  clear() { if (this.m) { this.G.S.remove(this.m); this.m.dispose(); this.m.geometry.attributes.iTint && this.m.geometry.deleteAttribute('iTint'); this.m = null; } this.kind = null; }
}

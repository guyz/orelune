import * as T from '../vendor/three.module.js';
import { coarse } from './side.js';
import { fault } from './safe.js';
import { EASE } from './diary.js';
// A phone gives a page little memory, and it throws the page out without a word when it takes too much. So on phones and tablets every list of points lives in one place only:
// in the main memory until it is drawn for the first time, then on the graphics card, and in neither when its land is far away. A list that is asked for is brought back by itself:
// from the card if it is there, otherwise from its file. Until the file has been read it is a list of zeros, which draws nothing, and the shape appears a moment later.
export const LEAN = coarse(), SUNMAP = EASE.sun, SUNBITS = LEAN ? T.UnsignedShortType : T.UnsignedIntType; // SUNMAP: how fine the shadow of the sun is. Three such maps at full size took 250 MB of the card
const PACKS = new Map(), OWNER = new WeakMap(), WARM = new Set(), ASKED = new Set(), REST = 12e3; let gl = null, last = null, busy = null, read = null;
export const SHELF = { told: { back: 0, zeros: 0, files: 0, dropped: 0 }, packs: PACKS, live: n => { const P = PACKS.get(n); if (!P) return []; const L = P.L.map(r => r.deref()).filter(Boolean); if (L.length < P.L.length) P.L = P.L.filter(r => r.deref()); return L; } }, live = SHELF.live; // only looked at from here, so a shape that nobody uses any more can go
// gives memory back at once. Left to the browser's own cleaner, hundreds of megabytes of used lists pile up while a land is loaded
export const free = b => { try { b?.transfer?.(0); } catch { /* the cleaner takes it later */ } };
let bin = []; const toss = a => { if (!bin.length) setTimeout(() => { const L = bin; bin = []; for (const q of L) free(q.buffer); }, 0); bin.push(a); };
export class Leaf extends T.BufferAttribute { // a list of points that came out of a file. at: where it stands there
  constructor(array, size, norm, pack, make) { super(array, size, norm); this.pack = pack; this.make = make; this.kind = array.constructor; this.long = array.length; this.buf = null; this.blank = this.own = this.want = this.up = this.seen = this.lent = 0; }
  get array() { this.lent++; return this._a || fetchBack(this); } // lent: how often somebody took it into his hands. Only what nobody but the renderer has seen is given back by hand
  set array(v) { this._a = v; }
  drop() { free(this._a?.buffer); this._a = null; }
  get here() { return !!this._a && !this.blank; }
  get gone() { return this.blank || !this._a && !this.buf; } // neither here nor on the card
  // somebody has written into it: from now on the file no longer has the right content
  set needsUpdate(v) { if (v === true) { this.version++; this.own = 1; } }
  onUploadCallback() { if (!this.buf) { this.buf = last; if (last) OWNER.set(last, this); } this.up = this.version; if (this.buf) { if (this.lent < 2 && this._a) toss(this._a); this._a = null; this.lent = 0; } }
}
function fetchBack(l) {
  if (l.buf && !l.blank && gl) { const a = new l.kind(l.long), was = gl.getParameter(gl.COPY_READ_BUFFER_BINDING); gl.bindBuffer(gl.COPY_READ_BUFFER, l.buf); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, a); gl.bindBuffer(gl.COPY_READ_BUFFER, was); SHELF.told.back++; l.seen = performance.now(); WARM.add(l); return l._a = a; }
  SHELF.told.zeros++; SHELF.log?.(l); l.blank = 1; if (l.pack) ask(l.pack); return l._a = new l.kind(l.long);
}
export function hook(g) { // the renderer's own calls tell which list went where
  if (!LEAN) return; gl = g; const make = g.createBuffer.bind(g), drop = g.deleteBuffer.bind(g); g.createBuffer = () => last = make();
  g.deleteBuffer = b => { const l = b && OWNER.get(b); if (l && l.buf === b) { if (!l._a && !l.blank && (l.own || !l.make) && !g.isContextLost()) { fetchBack(l); WARM.delete(l); } l.buf = null; SHELF.told.dropped++; } drop(b); };
  g.canvas.addEventListener('webglcontextlost', () => { for (const n of PACKS.keys()) for (const l of live(n)) { l.buf = null; if (!l._a) l.own = 0; } }); // the files bring everything back
}
// ---------- files ----------
export const reader = f => { read = f; };
export function shelve(name, L) { if (LEAN) { live(name); PACKS.set(name, { L: [...(PACKS.get(name)?.L || []), ...L.map(l => new WeakRef(l))] }); } }
const ask = name => { ASKED.add(name); pump(); };
const pump = () => busy ||= (async () => { await 0; while (ASKED.size) { const n = ASKED.values().next().value; ASKED.delete(n); try { await fill(n); } catch (e) { fault('shape file ' + n, e); await new Promise(r => setTimeout(r, 1500)); if (live(n).some(l => l.blank || l.want)) { if ((PACKS.get(n).bad = (PACKS.get(n).bad || 0) + 1) < 6) ASKED.add(n); } } } })().finally(() => { busy = null; if (ASKED.size) pump(); });
async function fill(name, all) { // reads the file again and gives every list that waits for it its content
  const P = PACKS.get(name), wants = () => live(name).filter(l => l.make && l.gone && !l.own && (all || l.blank || l.want)); if (!P || !wants().length) return; const f = await read(name); SHELF.told.files++; P.bad = 0; let t = performance.now();
  for (const l of wants()) { l._a = l.make(f); l.want = l.lent = 0; if (l.blank) { l.blank = 0; if (l.buf) l.version++; } if (performance.now() - t > 8) { await f.turn(); t = performance.now(); } } free(f.b);
}
// all content of these files, one after the other. Used before a place is put together from its pieces
export async function whole(names) { if (LEAN) for (const n of names) if (PACKS.has(n)) await fill(n, 1); }
// A piece of scenery on a phone has up to four shorter lists of triangles for when it stands far away (tools/light.mjs). All of them belong to the same points
export const sides = ix => { const n = ix?.near || ix; return n ? [n, ...n.far || []] : []; };
const lists = g => [...Object.values(g.attributes), ...sides(g.index)], at = new T.Vector3(), eye = new T.Vector3();
// Takes the shortest list whose error is no larger than a dot of the picture. A wide view of the mountains goes from 8 million triangles to 2, and the card needs room for every one of them
export function coarser(m) {
  const g = m.geometry, L = sides(g.index), few = m.isInstancedMesh && m.count <= 8, leaf = /^(pink|gold|green|pine|birch|willow)/.test(m.name) ? 1.8 : 1; if (L.length < 2) return; let k = 0;
  // how far away the nearest one is. The sphere round a whole patch of trees starts metres before the first of them
  const near = b => { let d = 1e9; if (!few) return at.copy(b.center).applyMatrix4(m.matrixWorld).distanceTo(eye) - b.radius; const A = m.instanceMatrix.array, R = g.boundingSphere?.radius || 0; for (let i = 0; i < m.count; i++) { const o = i * 16; d = Math.min(d, at.set(A[o + 12], A[o + 13], A[o + 14]).applyMatrix4(m.matrixWorld).distanceTo(eye) - R * Math.hypot(A[o], A[o + 1], A[o + 2])); } return Math.max(0, d); };
  m.onBeforeRender = (r, s, cam) => { let j = 0; if (cam.layers.mask === 2 && !SHELF.fine) { /* the camera of the sun: a shadow does not show three centimetres */ while (j + 1 < L.length && L[j + 1].err < .04) j++; while (j && L[j].gone) j--; } else if (cam.isPerspectiveCamera && !SHELF.fine) { const b = m.boundingSphere || g.boundingSphere, d = near(b, eye.setFromMatrixPosition(cam.matrixWorld)), dot = leaf * 2 * d / (cam.projectionMatrix.elements[5] * (r.getRenderTarget()?.height || r.domElement.height)) * (SHELF.film?.() ? 1.7 + 3.3 * Math.min(1, Math.max(0, (d - 6) / 18)) : 1); /* films blur what is far away */ for (let i = 1; i < L.length; i++) if (L[i].err < dot * (i <= k ? 1.15 : 1.05)) j = i; while (j && L[j].gone) j--; /* its file is still on the way */ } k = j; if (g.index !== L[j]) g.index = L[j]; };
  g.dispose = () => { const A = g.attributes, o = L.filter(l => l !== g.index); o.forEach((l, i) => { A['side' + i] = l; }); try { T.BufferGeometry.prototype.dispose.call(g); } finally { o.forEach((_, i) => { delete A['side' + i]; }); } };
}
// People and creatures: in the usual view of a phone a dot is a centimetre, and then the shorter lists look the same (18 instead of 65 thousand triangles). The full one is back right after the drawing, so portraits, menus and close views never get a short one by mistake
export function slim(m, scale = 1) {
  if (!LEAN) return; let was = null;
  m.onBeforeRender = (r, s, cam) => { const g = m.geometry, F = g.index?.far; if (!F || SHELF.fine) return; const H = r.getRenderTarget()?.height || r.domElement.height, e = m.matrixWorld.elements, dot = cam.isPerspectiveCamera ? 2 * Math.max(0, at.set(e[12], e[13], e[14]).distanceTo(eye.setFromMatrixPosition(cam.matrixWorld)) - 1) / (cam.projectionMatrix.elements[5] * H) : (cam.top - cam.bottom) / cam.zoom / H; let j = F.length; while (j && (F[j - 1].err * scale > dot || F[j - 1].gone)) j--; if (j) { was = g.index; g.index = F[j - 1]; } };
  m.onAfterRender = () => { if (was) { m.geometry.index = was; was = null; } };
}
// Grass in a wide view on a phone: a third of a million blades far away are only a dark fringe there. The tufts of a patch lie in no order, so the first part of them is an even, thinner patch
// Small plants and stones stand by the hundred in every patch. In a film on a phone the far ones thin out in the same way (they stand in no order either) and end where the grass does
export function sparse(m) {
  if (!LEAN) return; const n = m.count, was = m.onBeforeRender;
  m.onBeforeRender = function (r, s, cam, g, mt, gr) { was?.call(this, r, s, cam, g, mt, gr); let k = 1; if (cam.isPerspectiveCamera && !SHELF.fine && SHELF.film?.()) { const b = m.boundingSphere, d = at.copy(b.center).applyMatrix4(m.matrixWorld).distanceTo(eye.setFromMatrixPosition(cam.matrixWorld)) - b.radius; k = d < 16 ? 1 : Math.max(0, 1 - (d - 16) / 44); } m.count = Math.round(n * k); };
}
export function thinner(m) {
  const g = m.geometry, n = g.instanceCount, L = sides(g.index); if (!LEAN) return;
  m.onBeforeRender = (r, s, cam) => { let k = 1, j = 0; if (!cam.isPerspectiveCamera && !SHELF.fine) j = 1; else if (cam.isPerspectiveCamera && !SHELF.fine) { const b = g.boundingSphere, d = at.copy(b.center).applyMatrix4(m.matrixWorld).distanceTo(eye.setFromMatrixPosition(cam.matrixWorld)) - b.radius; k = d < 7 ? 1 : Math.max(.16, 1 - .84 * Math.sqrt(Math.min(1, (d - 7) / 38))); { const D = d + b.radius; j = D > 21 ? 2 : +(D > 11); } } g.instanceCount = Math.ceil(n * k); if (L[j] && !L[j].gone && g.index !== L[j]) g.index = L[j]; };
}
export function missing(group) { // what a place that was built earlier needs before it can be drawn again
  const S = new Set(); if (LEAN) group?.traverse?.(o => { if (o.geometry) for (const l of lists(o.geometry)) if (l instanceof Leaf && l.make && l.gone && !l.own) { l.want = 1; S.add(l.pack); } }); return S;
}
export async function bring(group) { for (const n of missing(group)) await fill(n); }
// lets go of the content of these files, except what the scene in hand still uses and what only exists here
export function away(names, using) {
  if (!LEAN) return 0; const stay = new Set(); let n = 0; for (const g of using) g?.traverse?.(o => { if (o.geometry) for (const l of lists(o.geometry)) stay.add(l); });
  for (const k of names) for (const l of live(k)) if (l._a && !l.buf && !l.own && !l.blank && l.make && !stay.has(l)) { n += l._a.byteLength; if (!l.lent) toss(l._a); l._a = null; l.lent = 0; } return n;
}
// a list that was brought back from the card goes again when nobody has looked at it for a while
setInterval(() => { const t = performance.now(); for (const l of WARM) if (!l.buf || l.version !== l.up || l.blank) { if (!l.buf) WARM.delete(l); } else if (t - l.seen > REST) { WARM.delete(l); l._a = null; } }, 3000);
// how much is where, for tests
SHELF.sum = () => { const o = { here: 0, card: 0, both: 0, gone: 0, own: 0 }, seen = new Set(), by = SHELF.by = {}; for (const k of PACKS.keys()) for (const l of live(k)) { if (seen.has(l)) continue; seen.add(l); const b = l.long * l.kind.BYTES_PER_ELEMENT / 1e6; if (l.own) o.own += b; if (l._a && l.buf) o.both += b; else if (l._a) { o.here += b; by[k] = (by[k] || 0) + b; } else if (l.buf) o.card += b; else o.gone += b; } for (const k in o) o[k] = Math.round(o[k]); return o; };
if (typeof window !== 'undefined') window.SHELF = SHELF;
// one file for whoever waits for it: thrift.js reads two of them side by side
export const one = n => fill(n);

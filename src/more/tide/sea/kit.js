// The pieces that houses are made of: fetched when the first house needs them, dyed in the colours of their owners, and drawn with a shorter list of triangles when they are small in the picture
import * as T from '../../../../vendor/three.module.js';
import { pack, lite } from '../../../load.js';
import { coarser, sides, SHELF } from '../../../shelf.js';
const FILES = new Map(), KIT = {};
// one file for each kind of house, one for what all of them share
export const fetch9 = n => { if (!FILES.has(n)) FILES.set(n, pack('more/tide_' + n).then(k => Object.assign(KIT, k)).catch(e => { FILES.delete(n); throw e; })); return FILES.get(n); };
export const has = n => !!KIT[n];
// how large a dot of the picture is on the land decides which list is drawn
function levels(m) {
  const g = m.geometry, L = sides(g.index); if (L.length < 2) return; coarser(m); const far = m.onBeforeRender; m.onBeforeRender = (r, s, cam, ...q) => { if (cam.isPerspectiveCamera || cam.layers.mask === 2 || SHELF.fine) return far.call(m, r, s, cam, ...q); const dot = (cam.top - cam.bottom) / cam.zoom / (r.getRenderTarget()?.height || r.domElement.height); let j = 0; for (let i = 1; i < L.length; i++) if (L[i].err < dot * 1.25 && !L[i].gone) j = i; if (g.index !== L[j]) g.index = L[j]; };
}
// `n` pieces of one kind that are drawn together. The group hangs in the land, outside of what the painter counts
export function many(G, name, n, mat = 'plain') {
  const k = KIT[name]; if (!k) return null; const g0 = k.geo, copy = () => { const g = new T.BufferGeometry(); for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); g.boundingSphere = g0.boundingSphere; g.boundingBox = g0.boundingBox; return g; }, g = copy(); g.setIndex(g0.index); const tint = new T.InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4); g.setAttribute('iTint', tint);
  const m = new T.InstancedMesh(g, G.W.mats[mat], n); m.name = 'home:' + name; levels(m); const sg = copy(); sg.setIndex(lite(g0, .07)); sg.setAttribute('iTint', tint); const w = new T.InstancedMesh(sg, G.W.mats[mat], 0); w.instanceMatrix = m.instanceMatrix; w.count = n; w.layers.set(1); m.userData.shade = w; m.userData.tint = tint; return m;
}
// the painter keeps a list of everything it draws and looks through the whole town when that list is old. New pieces enter themselves
export function enter(G, m) { const S = G.P.skins; if (!S) return; const e = S.find(e => e.m === m.material && e.q.isInstancedMesh && e.ok); if (e) for (const q of [m, m.userData.shade]) S.push({ q, m: e.m, t: e.t, ok: 1, low: false }); G.P.open = -1; }
export function drop(G, m) { const S = G.P.skins, L = [m, m.userData.shade]; if (S) for (let i = S.length - 1; i >= 0; i--) if (L.includes(S[i].q)) S.splice(i, 1); for (const q of L) if (q) { q.parent?.remove(q); q.dispose(); } }

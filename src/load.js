import * as T from '../vendor/three.module.js';
import { LEAN, Leaf, shelve, reader, free, sides } from './shelf.js';
import { insist as retry } from './net.js';
// Reads the packed models written by art/export.py
const cache = globalThis.__PACKS || {}, WEB = globalThis.__PACKED; // on the web the packs are squeezed (tools/web.mjs) and WEB.first says how many bytes the first valley takes
export const packAt = n => `assets/${LEAN && !/[?&]fine\b/.test(globalThis.location?.search || '') ? 'light/' : ''}${n}.bin${WEB ? '.gz' : ''}`; // phones and tablets read lighter copies of the same shapes (tools/light.mjs)
const FULL = WEB && (LEAN && WEB.light || WEB.first);
// a file into one block of the right size. Left to the browser it is collected in growing blocks and copied, which takes three times its size for a moment
async function gather(stream, size) {
  if (!stream || !size) return new Response(stream).arrayBuffer(); const R = stream.getReader(); let out = new Uint8Array(size), at = 0;
  for (;;) { const { done, value: v } = await R.read(); if (done) break; if (at + v.length > out.length) { const w = new Uint8Array(Math.max(out.length * 2, at + v.length)); w.set(out); out = w; } out.set(v, at); at += v.length; if (v.byteLength === v.buffer.byteLength) free(v.buffer); }
  return at === out.length ? out.buffer : out.buffer.slice(0, at);
}
const bytes = name => retry(() => once(name));
async function once(name) {
  if (cache[name]) { const s = atob(cache[name]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  const r = await fetch(packAt(name)); if (!r.ok) throw new Error(`Could not load ${name}`); if (!WEB) return LEAN ? gather(r.body, +r.headers.get('content-length')) : r.arrayBuffer();
  const came = r.body.pipeThrough(new TransformStream({ transform(c, o) { BAR.came(c.length); o.enqueue(c); } })), flat = s => s.pipeThrough(new DecompressionStream('gzip')); if (!LEAN) return new Response(flat(came)).arrayBuffer();
  // the last four bytes of a squeezed file say how large its content is
  return { squeezed: await new Response(came).blob(), open: async b => gather(flat(b.stream()), new DataView(await b.slice(-4).arrayBuffer()).getUint32(0, true)) };
}
export let MATS = [];
// the bar of the loading picture: how many of the packs that the first valley needs are here. world.js reads two of them before main.js begins
export const BAR = { n: 0, of: 22, got: 0, step(p) { const i = document.querySelector('.load i'); this.n++; if (i && !WEB) i.style.width = `${Math.min(1, this.n / this.of) * 80}%`; return p; },
  came(n) { const e = document.querySelector('.load'); if (!e?.isConnected || this.got >= FULL) return; this.got += n; const k = Math.min(1, this.got / FULL); e.firstElementChild.style.width = `${k * 80}%`; e.dataset.mb = k < 1 ? `${this.got / 1e6 | 0} of ${FULL / 1e6 | 0} MB` : ''; } };
// gives the page a turn whenever some milliseconds have gone by, so a large pack never stops the picture
export const turn = globalThis.MessageChannel ? () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }) : () => Promise.resolve();
// Long work that can pause (a generator: it says `yield` wherever it may stop). whole() runs it through in one go. slices() works on it for 8 ms at a time and gives the page a turn in between; while the picture is black it takes 40 ms at a time, because then somebody is waiting for it
export const PACE = { dark: null }, whole = it => { for (;;) { const r = it.next(); if (r.done) return r.value; } };
export async function slices(it) { let t = performance.now(); for (;;) { const r = it.next(); if (r.done) return r.value; if (performance.now() - t > (PACE.dark?.() ? 40 : 8)) { await turn(); t = performance.now(); } } }
// one list of points again, straight from its file (shelf.js asks for it on phones and tablets)
const spots = (q, n, e) => { const p = new Float32Array(n * 3), [lx, ly, lz] = e.lo, [sx, sy, sz] = e.sc; for (let i = 0, j = 0; i < p.length; i += 3, j += 4) { p[i] = lx + q[j] / 65535 * sx; p[i + 1] = ly + q[j + 1] / 65535 * sy; p[i + 2] = lz + q[j + 2] / 65535 * sz; } return p; };
// made out here on purpose: a function made inside packed() would keep the whole file alive
const again = (kind, at, len) => f => new kind(f.b, f.o + at, len).slice(), spotsAt = (at, n, lo, sc) => f => spots(new Uint16Array(f.b, f.o + at, n * 4), n, { lo, sc });
// a list of triangles out of its dense form (tools/light.mjs)
const corners = (kind, at, n, p, near) => f => { const q = new Uint8Array(f.b, f.o + at, n * p), a = new kind(n), n2 = n * 2; let top = 0, v = 0; for (let i = 0; i < n; i++) { const e = q[i] | q[n + i] << 8 | (p > 2 ? q[n2 + i] << 16 : 0); if (near) { v = top - e; if (e === 0) top++; } else v += e & 1 ? -(e + 1 >> 1) : e >> 1; a[i] = v; } return a; };
reader(async name => { let b = await bytes(name); if (b.open) b = await b.open(b.squeezed); return { b, o: 4 + new DataView(b).getUint32(0, true), turn }; });
// the points as real numbers, with the box and the ball around them, all in one go
function unpack(g, q, p, e) {
  const [lx, ly, lz] = e.lo, [sx, sy, sz] = e.sc, n = p.length; let ax = Infinity, ay = Infinity, az = Infinity, bx = -Infinity, by = -Infinity, bz = -Infinity, r = 0;
  for (let i = 0, j = 0; i < n; i += 3, j += 4) { p[i] = lx + q[j] / 65535 * sx; p[i + 1] = ly + q[j + 1] / 65535 * sy; p[i + 2] = lz + q[j + 2] / 65535 * sz; const x = p[i], y = p[i + 1], z = p[i + 2]; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; if (z < az) az = z; if (z > bz) bz = z; }
  g.boundingBox = new T.Box3(new T.Vector3(ax, ay, az), new T.Vector3(bx, by, bz)); const c = g.boundingBox.getCenter(new T.Vector3()), { x: cx, y: cy, z: cz } = c; for (let i = 0; i < n; i += 3) { const x = p[i] - cx, y = p[i + 1] - cy, z = p[i + 2] - cz, d = x * x + y * y + z * z; if (d > r) r = d; } g.boundingSphere = new T.Sphere(c, Math.sqrt(r));
}
let turnOf = Promise.resolve(); // on a phone several files may be on their way, but only one at a time is unpacked
export function pack(name, list) { // list: only take note of what is in it. The shapes come when a place is put together (shelf.js)
  if (!LEAN) return bytes(name).then(b => packed(name, b)); return bytes(name).then(q => { const p = turnOf.then(async () => packed(name, q.open ? await q.open(q.squeezed) : q, list)); turnOf = p.catch(() => 0); return p; }); }
async function packed(name, b, list) {
  const kept = []; await turn(); let t = performance.now(); const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n; if (h.mats.length > MATS.length) MATS = h.mats; const out = {};
  for (const e of h.items) {
    if (performance.now() - t > (PACE.dark?.() ? 40 : 5)) { await turn(); t = performance.now(); }
    const g = new T.BufferGeometry(), q = new Uint16Array(b, o + e.pos, e.nv * 4), p = new Float32Array(e.nv * 3);
    unpack(g, q, p, e);
    // on a phone every list is taken out by itself, so the packed points can go, and it knows its place in the file
    const put = (kind, at, len, size, norm, make) => { if (!LEAN) return new T.BufferAttribute(make ? p : new kind(b, o + at, len), size, norm); const l = new Leaf(make ? p : new kind(b, o + at, len).slice(), size, norm, name, make || again(kind, at, len)); kept.push(l); return l; };
    g.setAttribute('position', put(Float32Array, 0, 0, 3, false, spotsAt(e.pos, e.nv, e.lo, e.sc))); g.setAttribute('normal', put(Int8Array, e.nrm, e.nv * 4, 4, true)); g.setAttribute('col', put(Uint8Array, e.col, e.nv * 4, 4, true)); g.setAttribute('meta', put(Uint8Array, e.meta, e.nv * 4, 4, true)); g.setAttribute('hl', put(Int16Array, e.hl, e.nv, 1, true));
    if (e.si !== undefined) { g.setAttribute('skinIndex', put(Uint8Array, e.si, e.nv * 4, 4, false)); g.setAttribute('skinWeight', put(Uint8Array, e.sw, e.nv * 4, 4, true)); }
    if (e.ip) { const f = { b, o }, side = (at, n, p, near) => { const again = corners(e.i32 ? Uint32Array : Uint16Array, at, n, p, near), l = new Leaf(again(f), 1, false, name, again); kept.push(l); return l; }; g.setIndex(side(e.idx, e.ni, e.ip, 1)); if (e.far) g.index.far = e.far.map(([at, n, err, p]) => Object.assign(side(at, n, p, 0), { err, near: g.index })); } else g.setIndex(put(e.i32 ? Uint32Array : Uint16Array, e.idx, e.ni, 1, false)); if (e.kind === 'human') { await turn(); await slices(visage(g, e)); await turn(); t = performance.now(); } if (list) for (const l of [...Object.values(g.attributes), ...sides(g.index)]) l.drop?.(); out[e.name] = { geo: g, info: e };
  }
  for (const l of kept) l.lent = 0; shelve(name, kept); if (LEAN) free(b); return out;
}
// A much lighter triangle list over the same points, for casting shadows: points that share a small cube become one.
export function lite(g, cell) {
  if (g.userData.lite) return g.userData.lite;
  // phone files hold shorter lists for far views (tools/light.mjs). Leaves stand too far apart to become one: a tree kept 19 of its 22 thousand triangles here, the far list has 5 and is off by less
  const far = LEAN && g.index.far?.filter(l => l.err <= cell * .8 && l.here).at(-1); if (far) return g.userData.lite = new T.BufferAttribute(far._a.slice(), 1);
  const p = g.attributes.position.array, ix = g.index.array; if (g.attributes.position.blank || g.index.blank) return g.index; /* its file is still on the way: the full list does the same */ const n = p.length / 3, rep = new Uint32Array(n), b = g.boundingBox.min; let size = 1024; while (size < n * 2) size *= 2; const mask = size - 1, slot = new Int32Array(size).fill(-1), q = new Int32Array(n * 3);
  for (let i = 0; i < n; i++) { const j = i * 3, x = q[j] = (p[j] - b.x) / cell | 0, y = q[j + 1] = (p[j + 1] - b.y) / cell | 0, z = q[j + 2] = (p[j + 2] - b.z) / cell | 0; let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask; for (;;) { const r = slot[h]; if (r < 0) { slot[h] = rep[i] = i; break; } if (q[r * 3] === x && q[r * 3 + 1] === y && q[r * 3 + 2] === z) { rep[i] = r; break; } h = h + 1 & mask; } }
  const m = ix.length / 3; size = 1024; while (size < m * 2) size *= 2; const mk = size - 1, seen = new Int32Array(size).fill(-1), key = new Uint32Array(m * 3), out = new Uint32Array(m * 3); let k = 0; // k: numbers written, three for each triangle that is kept
  for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], c = rep[ix[i + 1]], d = rep[ix[i + 2]]; if (a === c || c === d || a === d) continue; const lo = Math.min(a, c, d), hi = Math.max(a, c, d), mi = a + c + d - lo - hi; let h = (Math.imul(lo, 73856093) ^ Math.imul(mi, 19349663) ^ Math.imul(hi, 83492791)) & mk, old = 0; for (;;) { const r = seen[h]; if (r < 0) break; if (key[r] === lo && key[r + 1] === mi && key[r + 2] === hi) { old = 1; break; } h = h + 1 & mk; } if (old) continue; seen[h] = k; key[k] = lo; key[k + 1] = mi; key[k + 2] = hi; out[k] = a; out[k + 1] = c; out[k + 2] = d; k += 3; }
  if (LEAN) for (const q of [g.attributes.position, g.index]) if (q.lent > 0) q.lent--; const l = n > 65535 ? out.slice(0, k) : Uint16Array.from(out.subarray(0, k)), a = new T.BufferAttribute(l, 1); return g.userData.lite = a;
}

// Finds the drawn pieces of a face (lids, irises, brows, mouth) and writes down how each point moves when the face does.
// mv: which piece, how far a point travels in y and z to close the eye (or its row in the mouth), and where it sits along its line
function* visage(g, e) {
  const P = g.attributes.position.array, M = g.attributes.meta.array, I = g.index.array, eye = MATS.indexOf('eye'), par = new Map(), find = a => { while (par.get(a) !== a) { par.set(a, par.get(par.get(a))); a = par.get(a); } return a; }; const h = e.bpos[e.bones.indexOf('head')], mv = new Float32Array(e.nv * 4);
  for (let i = 0; i < I.length; i += 3) { if (i % 24576 === 0) yield; if (M[I[i] * 4] !== eye) continue; for (let k = 0; k < 3; k++) if (!par.has(I[i + k])) par.set(I[i + k], I[i + k]); const a = find(I[i]); par.set(find(I[i + 1]), a); par.set(find(I[i + 2]), a); }
  yield; const G = new Map(); for (const i of par.keys()) { const r = find(i); G.has(r) || G.set(r, []); G.get(r).push(i); } const X = i => P[i * 3] - h[0], Y = i => P[i * 3 + 1], Z = i => P[i * 3 + 2] - h[2], L = [...G.values()].map(v => { const b = { v, x0: 9, x1: -9, z0: 9, z1: -9 }; for (const i of v) { b.x0 = Math.min(b.x0, X(i)); b.x1 = Math.max(b.x1, X(i)); b.z0 = Math.min(b.z0, Z(i)); b.z1 = Math.max(b.z1, Z(i)); } b.x = (b.x0 + b.x1) / 2; b.z = (b.z0 + b.z1) / 2; b.w = b.x1 - b.x0; return b; }).filter(b => b.z0 > 0 && b.z1 < .2 && Math.abs(b.x) < .12);
  for (const s of [-1, 1]) { yield; // each eye: the lower and upper edge of the white, column by column
    const W = L.find(b => b.x * s > 0 && b.v.length > 900 && b.v.length < 960 && b.z > .06); if (!W) continue; const N = 24, lo = Array(N).fill(null), hi = Array(N).fill(null), c = x => Math.max(0, Math.min(N - 1, Math.round((x - W.x0) / W.w * (N - 1)))); for (const i of W.v) { const k = c(X(i)); if (!lo[k] || Z(i) < lo[k][1]) lo[k] = [Y(i), Z(i)]; if (!hi[k] || Z(i) > hi[k][1]) hi[k] = [Y(i), Z(i)]; }
    const at = (T, x) => { const f = Math.max(0, Math.min(N - 1.001, (x - W.x0) / W.w * (N - 1))), k = f | 0, u = f - k, a = T[k] || T[k + 1] || T[k - 1], b = T[k + 1] || a; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    for (const b of L) { if (b.x * s <= 0 || b.z < .08 || b.z > .13) continue; const n = b.v.length, iris = n === 405 || n === 1395 || n === 175, lash = n === 480 || n === 120 && b.z0 > W.z1 - .008 && b.x * s > .07, fold = n === 120 && !lash && b.z > W.z; if (!iris && !lash && !fold && b !== W) continue;
      for (const i of b.v) { const l = at(lo, X(i)), u = at(hi, X(i)); mv[i * 4] = iris ? 2 : 1; mv[i * 4 + 1] = lash ? l[0] - u[0] : fold ? (l[0] - u[0]) * .55 : 0; mv[i * 4 + 2] = lash ? l[1] - u[1] : fold ? (l[1] - u[1]) * .55 : l[1] - Z(i); mv[i * 4 + 3] = s; } }
    const B = L.find(b => b.x * s > 0 && b.v.length === 120 && b.z > .13); if (B) for (const i of B.v) { mv[i * 4] = 3; mv[i * 4 + 3] = (Math.abs(X(i)) - Math.min(Math.abs(B.x0), Math.abs(B.x1))) / B.w; } }
  yield; const mid = L.filter(b => Math.abs(b.x) < .02 && b.z < .036), line = mid.find(b => b.v.length === 120 && b.w > .028), lip = mid.find(b => b.v.length > 300), chin = mid.find(b => b.v.length === 120 && b.w < .02 && b.z < .026);
  if (line) { const T = {}; for (const i of line.v) (T[Math.round(X(i) * 700)] ||= []).push(Z(i)); const m = x => { const q = T[Math.round(x * 700)]; if (q) return q.reduce((a, b) => a + b) / q.length; return line.z; }; for (const [b, k] of [[line, 4], [lip, 5], [chin, 6]]) if (b) for (const i of b.v) { const d = Z(i) - m(X(i)); mv[i * 4] = k; mv[i * 4 + 1] = k === 6 ? -1 : Math.max(-1, Math.min(1, d / (k === 4 ? .0006 : .0014))); mv[i * 4 + 3] = Math.max(-1, Math.min(1, (X(i) - line.x) / line.w * 2)); } }
  g.setAttribute('mv', new T.BufferAttribute(mv, 4)); g.userData.face = !!line;
}

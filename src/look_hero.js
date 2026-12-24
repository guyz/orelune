import * as T from '../vendor/three.module.js';
import { pack, lite, packAt } from './load.js';
import { BODY, CARRY } from './rig.js';
import { Hands } from './hands.js';
import { face } from './faces.js';
// The hero's look: hair, face, colours, clothes and build. The chosen parts become one mesh on the skeleton the hero already has.
// assets/hero.bin holds the parts, assets/hero_out_<id>.bin one outfit each. The look Ara starts with is her own model, untouched.
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), L = (...q) => q.map(([id, name, col, more]) => ({ id, name, ...(col ? { col } : {}), ...more }));
export const OPTIONS = {
  build: L(['a', 'Slender'], ['b', 'Broad']),
  face: L(['ara', 'Ara'], ['lioba', 'Lioba'], ['signe', 'Signe'], ['maren', 'Maren'], ['yrsa', 'Yrsa'], ['tam', 'Tam', 0, { man: 1 }], ['corin', 'Corin', 0, { man: 1 }], ['aldo', 'Aldo', 0, { man: 1 }]),
  hair: L(['tail', 'Long tail'], ['tousled', 'Short and tousled'], ['bob', 'Bob'], ['braids', 'Two braids'], ['sidebraid', 'Braid over the shoulder'], ['knot', 'High knot'], ['long', 'Long and open'], ['comb', 'Half up with a comb'], ['shaved', 'Shaved side'], ['curls', 'Curls'], ['cropped', 'Cropped'], ['swept', 'Swept back']),
  hairCol: L(['night', 'Night blue', '#3e4a57'], ['black', 'Black', '#2d2b33'], ['umber', 'Dark brown', '#4b352f'], ['chestnut', 'Chestnut', '#6d4231'], ['brown', 'Brown', '#8a5f41'], ['auburn', 'Auburn', '#8c3f2c'], ['copper', 'Copper', '#bb6636'], ['honey', 'Honey', '#c0914f'], ['wheat', 'Wheat', '#dcbd7c'], ['ash', 'Ash', '#a3968a'], ['grey', 'Grey', '#8b9098'], ['white', 'White', '#dedad4'], ['moss', 'Moss green', '#54785a', { odd: 1 }], ['rose', 'Old rose', '#b9667b', { odd: 1 }], ['violet', 'Violet', '#695a96', { odd: 1 }], ['sea', 'Sea blue', '#3d86a0', { odd: 1 }]),
  eyes: L(['green', 'Sea green', '#2c9a90'], ['blue', 'Blue', '#3f7fb4'], ['grey', 'Grey', '#74869a'], ['leaf', 'Leaf green', '#5f9248'], ['hazel', 'Hazel', '#9a7a3c'], ['brown', 'Brown', '#7d4f35'], ['amber', 'Amber', '#c98a2c'], ['violet', 'Violet', '#7a62ae'], ['rust', 'Rust', '#a8503c']),
  skin: L(['pale', 'Pale', '#ffeadd'], ['fair', 'Fair', '#ffdfca'], ['peach', 'Peach', '#f8cda9'], ['sand', 'Sand', '#e8b78e'], ['tan', 'Tan', '#cf966c'], ['bronze', 'Bronze', '#ae744f'], ['brown', 'Brown', '#855440'], ['deep', 'Deep', '#6b453a']),
  outfit: L(['warden', 'Warden'], ['dancer', 'Dancer'], ['hunter', 'Hunter'], ['keeper', 'Keeper'], ['breaker', 'Breaker'], ['bearer', 'Bearer'], ['mountain', 'Mountain'], ['court', 'Court'], ['plain', 'Plain']).map(o => o.id === 'warden' ? o : { ...o, off: 1 }),
  dye1: L(['own', 'As it was made', '#2f8c8a'], ['forest', 'Forest', '#4c7350'], ['night', 'Night blue', '#41568a'], ['plum', 'Plum', '#74517c'], ['wine', 'Wine', '#8c3d4c'], ['rust', 'Rust', '#ad5e3a'], ['ochre', 'Ochre', '#b98f43'], ['sand', 'Sand', '#b7a27f'], ['slate', 'Slate', '#66727f'], ['coal', 'Coal', '#45424f'], ['chalk', 'Chalk', '#cfc8ba']),
  dye2: L(['own', 'As it was made', '#c8433a'], ['amber', 'Amber', '#cf8b35'], ['moss', 'Moss', '#6f8449'], ['teal', 'Teal', '#2f8c8a'], ['blue', 'Blue', '#4869a4'], ['violet', 'Violet', '#7b5a99'], ['rose', 'Rose', '#bf6b7d'], ['sand', 'Sand', '#bda883'], ['coal', 'Coal', '#4a4653'], ['chalk', 'Chalk', '#d6cfc1']),
  extra: L(['scarf', 'Scarf'], ['earrings', 'Earrings'], ['glasses', 'Glasses'], ['patch', 'Eye patch'], ['freckles', 'Freckles'], ['scar', 'Scar'], ['paint', 'Cheek paint'], ['beard', 'Short beard']),
  many: { extra: 1 },
};
export const FIRST = { build: 'a', face: 'ara', hair: 'tail', hairCol: 'night', eyes: 'green', skin: 'fair', outfit: 'warden', dye1: 'own', dye2: 'own', extra: ['scarf'] };
const ONE = Object.keys(FIRST).filter(k => k !== 'extra'), has = (k, id) => OPTIONS[k].find(o => o.id === id), hex = (k, id) => (has(k, id) || OPTIONS[k][0]).col;
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, srgb = c => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055, rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), LIN = Float32Array.from({ length: 256 }, (_, i) => lin(i / 255));
// a table for each colour channel: what every shade of the old colour becomes. p below 1 keeps the shades of light colours closer together
const table = (base, to, p = 1, k = 1) => { const a = rgb(base), b = rgb(to); return [0, 1, 2].map(j => Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * srgb(Math.min(1, Math.max(0, k === 1 ? b[j] * (LIN[i] / a[j]) ** p : LIN[i] * (b[j] / a[j]) ** k)))))); };
// dark faces: the cheeks, which are a little redder than the rest, become a warm light. All three channels are read from the green one
const cheeks = (base, skin, k) => { const g = rgb(base)[1], A = rgb(skin), B = rgb(mix(skin, '#e09a74', .10 + .16 * k)), t = [0, 1, 2].map(j => Uint8Array.from({ length: 256 }, (_, i) => { const q = LIN[i] / g, u = Math.min(1, Math.max(0, (1 - q) / .18)); return Math.round(255 * srgb(Math.min(1, (A[j] + (B[j] - A[j]) * u) * Math.max(q, 1)))); })); t.green = 1; return t; };
const light = h => { const [r, g, b] = rgb(h); return .3 * r + .6 * g + .1 * b; }, mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(255 * srgb(v + (B[i] - v) * t)).toString(16).padStart(2, '0')).join(''); };
// the broad build: how far a place moves with each bone, in the resting pose
const ARM = .088, THICK = .24, wide = (name, x, y, out, z = 1) => { if (/^(ua|fa|ha|tw|fi)[RL]/.test(name)) { out[0] = /^..R/.test(name) ? -ARM : ARM; out[1] = 0; } else if (name === 'chest') { out[0] = x * .47; out[1] = (y - .01) * .24; } else if (name === 'spine') { out[0] = x * .36; out[1] = (y - .01) * .16; } else if (name === 'hips') { out[0] = x * .10; out[1] = (y - .01) * .05; } else if (name === 'neck') { out[0] = (x - .008) * .52; out[1] = (y - .006) * .34; } else if (/^sk\d/.test(name)) { const k = Math.min(1, Math.max(0, (.95 - z) / .34)); out[0] = x * (.08 - .32 * k); out[1] = (y - .01) * -.12 * k; } else out[0] = out[1] = 0; return out; };
// ---------- two swinging braids and long hair ----------
{ const B = BODY.human ||= {}, old = B.setup; B.setup = function (ch) { old?.call(this, ch); const X = this.ix, how = this.n.hair; if (!how) return; const po = this.chains.find(c => c.i[0] === X.po0); if (po && how.po) { po.tip.set(...how.po); if (how.front) Object.assign(po, { back: 0, k: .06, d: .88, g: .50, w: .30 }); } if (how.pb && X.pb3 !== undefined) ch(['pb0', 'pb1', 'pb2', 'pb3'], how.pb, how.front ? { k: .06, d: .88, g: .50, w: .30 } : { k: .030, d: .92, g: .22, w: 1, back: 1 }); }; }
const SIZE = { normal: 4, col: 4, meta: 4, hl: 1, skinIndex: 4, skinWeight: 4 };
export class HeroLook {
  constructor(G) {
    this.G = G; this.options = OPTIONS; this.first = G.models.ara; this.look = { ...FIRST, extra: [...FIRST.extra] }; this.turn = 0; this.parts = null; this.sets = new Map(); this.now = null; this.build = 'a';
    if (G.playing && G.save?.look && Object.keys(G.save.look).length) this.wear(G.save.look);
  }
  // a look with every gap filled and every unknown name replaced
  full(l) { const o = {}; for (const k of ONE) o[k] = has(k, l?.[k]) ? l[k] : FIRST[k]; o.extra = Array.isArray(l?.extra) ? l.extra.filter(k => has('extra', k)) : [...FIRST.extra]; return o; }
  same(l) { return ONE.every(k => l[k] === FIRST[k]) && l.extra.length === 1 && l.extra[0] === 'scarf'; }
  load() { return this.loading ||= pack('hero').then(p => { this.parts = p; this.look0(); return p; }).catch(e => { this.loading = null; throw e; }); }
  async look0() { // which outfits are there
    for (const o of OPTIONS.outfit) if (o.off) { const n = 'hero_out_' + o.id; try { if (globalThis.__PACKS?.[n] || !globalThis.__PACKS && (await fetch(packAt(n), { method: 'HEAD' })).ok) delete o.off; } catch { /* not yet */ } } this.onOptions?.(OPTIONS);
  }
  async clothes(id) { const M = this.sets; if (M.has(id)) { const s = M.get(id); M.delete(id); M.set(id, s); return s; } const s = await pack('hero_out_' + id); M.set(id, s); for (const k of M.keys()) { if (M.size < 4) break; M.delete(k); } return s; }
  // puts a look on. The promise says true when it is worn, false when a newer one came first or a file is missing
  async wear(l) {
    const w = this.full(l), n = ++this.turn; if (this.same(w)) { this.look = w; if (this.now) this.put(this.first, 'a'); return true; }
    try { if (!this.parts) await this.load(); let set; try { set = this.sets.get(w.outfit) || await this.clothes(w.outfit); } catch { w.outfit = 'warden'; set = await this.clothes('warden'); } if (n !== this.turn) return false; const m = this.merge(w, set); this.put(m, w.build); this.look = w; return true; } catch (e) { console.warn('look', e?.message || e); return false; }
  }
  preview(l) { return this.wear(l); }
  random() { const p = L => L[Math.random() * L.length | 0], o = {}; for (const k of ONE) o[k] = p(OPTIONS[k].filter(q => !q.off && !(q.odd && Math.random() < .6))).id; const man = has('face', o.face).man; o.build = man ? 'b' : 'a'; if (man && Math.random() < .7) o.hair = p(['cropped', 'swept', 'tousled', 'shaved', 'knot', 'long']); if (Math.random() < .35) o.dye1 = 'own'; if (Math.random() < .35) o.dye2 = 'own'; o.extra = OPTIONS.extra.filter(e => Math.random() < (e.id === 'scarf' ? .6 : e.id === 'beard' ? (man ? .45 : 0) : .14)).map(e => e.id); if (o.extra.includes('patch')) o.extra = o.extra.filter(e => e !== 'glasses'); return o; }
  // ---------- one mesh out of the chosen parts ----------
  // for other people made from the same parts: { lamp: false, staff: false } leaves those out, name is the name of the model. Nothing of the hero is changed
  merge(w, set, o = {}) {
    const P = this.parts, hide = new Set(), items = [P.body, P[`face_${w.face}`] || P.face_ara, P[`hair_${w.hair}`] || P.hair_tail, ...(o.lamp === false ? [] : [P.lamp]), ...(o.staff === false ? [] : [P.staff])]; for (const k in set) { if (set[k].info.without?.some(e => w.extra.includes(e))) continue; items.push(set[k]); for (const h of set[k].info.hides || []) hide.add(h); } if (!set.hands) items.push(P.hands); for (const e of w.extra) if (P['extra_' + e] && !hide.has(e)) items.push(P[`extra_${e}_${w.face}`] || P['extra_' + e]);
    const B0 = P.body.info, bones = [...B0.bones], bpos = B0.bpos.map(p => [...p]), bpar = [...B0.bpar], at = Object.fromEntries(bones.map((k, i) => [k, i])), add = (k, p, par) => { if (k in at) return; at[k] = bones.length; bones.push(k); bpos.push([...p]); bpar.push(at[par]); }, H = items[2].info, C = H.chain || {}; bones.hair = {};
    for (const c of ['po', 'pb']) if (C[c]) { for (let i = 0; i < 4; i++) { if (c === 'pb') add('pb' + i, C.pb[i], i ? 'pb' + (i - 1) : 'head'); else bpos[at['po' + i]] = [...C.po[i]]; } bones.hair[c] = C[c][4]; } if (C.po && (C.pb || C.po[2][1] < -.02)) bones.hair.front = 1;
    for (const p of items) { const I = p.info; if (!I.bpos || p === P.body) continue; I.bones.forEach((k, i) => { if (!(k in at)) add(k, I.bpos[i], I.bones[I.bpar[i]]); }); }
    let nv = 0, ni = 0; for (const p of items) { nv += p.geo.attributes.position.count; ni += p.geo.index.count; }
    const A = { position: new Float32Array(nv * 3), normal: new Int8Array(nv * 4), col: new Uint8Array(nv * 4), meta: new Uint8Array(nv * 4), hl: new Int16Array(nv), skinIndex: new Uint8Array(nv * 4), skinWeight: new Uint8Array(nv * 4), mv: new Float32Array(nv * 4) }, ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), cut = {}, box = new T.Box3(); let v = 0, q = 0;
    const T_ = this.colours(w); for (const p of items) {
      const g = p.geo, I = p.info, a = g.attributes, n = a.position.count; A.position.set(a.position.array, v * 3); for (const k in SIZE) if (k !== 'skinIndex') A[k].set(a[k].array, v * SIZE[k]); if (a.mv) A.mv.set(a.mv.array, v * 4);
      const map = I.bones.map(k => at[k] ?? 0), S = a.skinIndex.array; for (let i = 0, o = v * 4; i < n * 4; i++, o++) A.skinIndex[o] = map[S[i]]; for (let j = 0, X = g.index.array, m = X.length; j < m; j++) ix[q + j] = X[j] + v;
      for (const z in I.dye || {}) { const how = p === P.body ? 'neck' : p === items[1] ? 'face' : I.name.startsWith('extra_scar') ? 'scar' : '', t0 = T_(z, I.dye[z][2], how); if (!t0) continue; const [f, c] = I.dye[z], K = A.col, lip = z === 'line' && T_('lip', I.dye[z][2]); for (let i = (v + f) * 4, e = (v + f + c) * 4; i < e; i += 4) { const t = lip && K[i + 1] > 140 && K[i + 2] > 130 && K[i] > 235 ? lip : lip && K[i] - K[i + 1] > 60 && K[i] < 170 ? T_('mouth', I.dye[z][2]) : t0; const g = K[i + 1]; K[i] = t[0][t.green ? g : K[i]]; K[i + 1] = t[1][g]; K[i + 2] = t[2][t.green ? g : K[i + 2]]; } }
      if (T_.dark && p === items[1]) { const K = A.col, D = Object.values(I.dye), m = Math.max(...D.map(d => d[0] + d[1])); for (let i = (v + m) * 4, e = (v + n) * 4; i < e; i += 4) if (K[i] === 201 && K[i + 1] === 198 && K[i + 2] === 218) { K[i] = 244; K[i + 1] = 238; K[i + 2] = 236; } } // no shade over the white of the eye
      if (p === P.lamp) cut.lamp = [v, n, q, g.index.count]; if (p === P.staff) cut.staff = [v, n, q, g.index.count]; box.union(g.boundingBox); v += n; q += g.index.count;
    }
    const hand = structuredClone(B0.hand); if (w.build === 'b') { this.broad(A, bones, bpos); for (const [k, s] of [['R', -1], ['L', 1]]) for (const t of hand[k].tips) t[0] += s * ARM; box.expandByScalar(ARM * 1.5); }
    const g = new T.BufferGeometry(), put = (k, n, norm) => g.setAttribute(k, new T.BufferAttribute(A[k], n, norm)); put('position', 3); put('normal', 4, true); put('col', 4, true); put('meta', 4, true); put('hl', 1, true); put('skinIndex', 4); put('skinWeight', 4, true); put('mv', 4); g.setIndex(new T.BufferAttribute(ix, 1)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new T.Sphere()); g.userData.face = !!items[1].geo.userData.face; g.userData.cut = cut;
    return { geo: g, info: { ...B0, name: o.name || 'ara', kind: 'human', nv, ni, bones, bpos, bpar, hand, ...(w.outfit && w.outfit !== 'warden' ? { room: .4 } : {}) } };
  }
  broad(A, bones, bpos) {
    const o = [0, 0], F = bones.map(k => ({ k, on: /^(ua|fa|ha|tw|fi)[RL]|^sk\d|^(chest|spine|hips|neck)$/.test(k), t: null })); for (const f of F) if (/^(ua|fa|ha|tw|fi)[RL]/.test(f.k)) f.t = wide(f.k, 0, 0, [0, 0]); const P = A.position, S = A.skinIndex, W = A.skinWeight;
    for (const f of F) { const m = /^(ua|fa)([RL])$/.exec(f.k); if (m) { const a = bpos[bones.indexOf(f.k)], b = bpos[bones.indexOf((m[1] === 'ua' ? 'fa' : 'ha') + m[2])], d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); f.ax = [a, d.map(v => v / l)]; } } // arms get thicker round their own line
    for (let i = 0, n = P.length / 3; i < n; i++) { let dx = 0, dy = 0, dz = 0; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; for (let k = 0; k < 4; k++) { const w = W[i * 4 + k]; if (!w) continue; const f = F[S[i * 4 + k]]; if (!f.on) continue; const d = f.t || wide(f.k, x, y, o, z); dx += d[0] * w; dy += d[1] * w; if (f.ax) { const [a, u] = f.ax, X = x - a[0], Y = y - a[1], Z = z - a[2], t = X * u[0] + Y * u[1] + Z * u[2], q = THICK * w; dx += (X - u[0] * t) * q; dy += (Y - u[1] * t) * q; dz += (Z - u[2] * t) * q; } } P[i * 3] += dx / 255; P[i * 3 + 1] += dy / 255; P[i * 3 + 2] += dz / 255; }
    bpos.forEach((p, i) => { if (F[i].t) p[0] += F[i].t[0]; });
  }
  colours(w) { // which table recolours which kind of place; nothing for a colour that stays
    const hair = hex('hairCol', w.hairCol), skin = hex('skin', w.skin), keep = {}, get = (z, base, to, p, k) => keep[z + base] ||= table(base, to, p, k), l = light(hair), flat = l > .30 ? .62 : l > .14 ? .8 : 1, fair = w.skin === 'fair', dark = Math.min(1, Math.max(0, (.40 - light(skin)) / .30)); let eye = hex('eyes', w.eyes); if (dark) for (let i = 0; i < 12 && light(eye) < .17 + .15 * dark; i++) eye = mix(eye, '#ffd9a6', .09); // on dark skin the eyes are lighter, or they sink into the face
    let brow = mix(hair, '#2c2530', l > .35 ? .42 : .55); { const q = light(brow) / light(skin); if (q > .42 && q < 2.4) brow = '#1f1418'; } // brows never melt into the skin
    const dim = light(skin) < .45 ? mix(skin, '#4c4a62', .30) : skin; /* the neck lies in shade, which would turn dark skin red */ // on dark skin the lines of the face are drawn stronger, the mouth warmer, and the cheeks catch light
    const give = (z, base, how) => z === 'skin' ? fair ? 0 : how === 'neck' ? get('neck', base, dim) : how === 'face' ? dark ? keep['face' + base] ||= cheeks(base, skin, dark) : get('face', base, skin) : how === 'scar' ? dark ? get('scar', '#c9705f', mix(skin, '#f4bfae', .20 + .30 * dark)) : get('scar', base, skin) : get(z, base, skin) : z === 'line' ? fair ? 0 : dark ? get(z, base, skin, 1 + 1.6 * dark) : get(z, base, skin, 1, .72) : z === 'lip' ? dark ? get(z, '#f5bcad', mix(skin, '#c8685c', .42)) : 0 : z === 'mouth' ? get(z, '#93464a', mix(skin, '#3a1016', .80)) : z === 'hair' ? w.hairCol === 'night' ? 0 : get(z, base, hair, flat) : z === 'brow' ? w.hairCol === 'night' ? 0 : get(z, base, brow) : z === 'iris' ? w.eyes === 'green' ? 0 : get(z, base, eye) : z === 'd1' ? w.dye1 === 'own' ? 0 : get(z, base, hex('dye1', w.dye1)) : z === 'd2' ? w.dye2 === 'own' ? 0 : get(z, base, hex('dye2', w.dye2)) : 0; give.dark = dark; return give;
  }
  // ---------- onto the hero, without a break in what the body is doing ----------
  put(m, build) {
    const G = this.G, a = G.a, I = m.info, n = I.bones.length, g = m.geo, was = this.now; if (!g.userData.cast) { const s = g.userData.cast = new T.BufferGeometry(); for (const k in g.attributes) s.setAttribute(k, g.attributes[k]); s.setIndex(lite(g, (g.boundingBox.max.z - g.boundingBox.min.z) / 70)); }
    for (let i = a.bones.length - 1; i >= n; i--) { a.bones[i].removeFromParent(); a.bones.pop(); } for (let i = a.bones.length; i < n; i++) a.bones.push(new T.Bone());
    for (const L of [a.b, a.mp]) { L.length = Math.min(L.length, n); while (L.length < n) L.push(V()); } for (const L of [a.mq, a.lq]) { L.length = Math.min(L.length, n); while (L.length < n) L.push(new T.Quaternion()); } I.bpos.forEach((p, i) => a.b[i].set(...p)); a.n = I.bones; a.par = I.bpar; for (const k in a.ix) if (!(a.ix[k] < n && I.bones[a.ix[k]] === k)) delete a.ix[k]; I.bones.forEach((k, i) => { a.ix[k] = i; });
    a.bones.forEach((b, i) => { const p = a.par[i]; if (p < 0) return; if (b.parent !== a.bones[p]) a.bones[p].add(b); if (!a.off?.[i]) b.position.copy(a.b[i]).sub(a.b[p]); });
    const inv = a.b.map(p => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)), sk = new T.Skeleton(a.bones, inv), old = a.mesh.skeleton, sm = a.mesh.children.find(c => c.isSkinnedMesh), worn = [a.mesh.geometry, sm?.geometry]; a.mesh.geometry = g; a.mesh.bind(sk, a.mesh.bindMatrix); if (sm) { sm.geometry = g.userData.cast; sm.bind(sk, a.mesh.bindMatrix); } old.dispose(); a.hasFace = !!g.userData.face; a.chains.length = 0; a.setup();
    if (build !== this.build && a.fingers && I.hand) { const H = new Hands(a, I.hand).H; for (const S in H) Object.assign(a.fingers.H[S], H[S]); } this.build = build;
    // pictures of the hero that were made earlier follow the new shape
    for (const q of [...(G.first?.ghosts?.L || []), ...(G.arms?.ghosts || [])]) { if (!q?.m?.isSkinnedMesh) continue; q.bones.length = Math.min(q.bones.length, n); while (q.bones.length < n) { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; b.matrixWorld.makeScale(0, 0, 0); q.bones.push(b); } const s = q.m.skeleton; q.m.geometry = g; q.m.bind(new T.Skeleton(q.bones, inv.map(x => x.clone())), a.mesh.bindMatrix); s.dispose(); }
    G.models.ara = m; this.now = m === this.first ? null : m; this.lantern(); const F = this.first.geo; for (const q of worn) if (q && ![g, g.userData.cast, F, F.userData.cast, was?.geo, was?.geo.userData.cast].includes(q)) q.dispose(); /* a copy without the staff, made by arms.js */ if (was && was !== m) { was.geo.userData.cast?.dispose(); was.geo.dispose(); } this.onWear?.(this.look);
  }
  lantern() { // the skill that throws the lantern hides it on the staff: cut it out of the new mesh too
    const K = this.G.arts, a = this.G.a; if (!K?.skins) return; const g = a.mesh.geometry, own = new Set(a.n.map((k, i) => /^(lan|lamp|lt|fl$|ts\d)/i.test(k) ? i : -1)), S = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, on = i => { let w = 0; for (let k = 0; k < 4; k++) if (own.has(S[i * 4 + k])) w += W[i * 4 + k]; return w > 127; };
    for (const [q, whole] of K.skins) q.setIndex(whole); const bare = q => { const X = q.index, A = X.array, o = new A.constructor(A.length); let n = 0; for (let i = 0; i < A.length; i += 3) if (!(on(A[i]) && on(A[i + 1]) && on(A[i + 2]))) { o[n++] = A[i]; o[n++] = A[i + 1]; o[n++] = A[i + 2]; } return [q, X, new T.BufferAttribute(o.slice(0, n), 1)]; };
    K.skins = [g, g.userData.cast].map(bare); if (K.away) for (const [q, , b] of K.skins) q.setIndex(b);
  }
  // ---------- the small picture in the corner and the large one for talks. The interface does this by itself (likeness in ui.js) ----------
  pictures() {
    const G = this.G, R = G.ui?.pics, now = JSON.stringify(this.look); if (!R || this.drawn === now) return; try { const q = face(G, 'ara', { scale: 1.6, carry: CARRY.staff }); if (!q) return; this.drawn = now; R.ara = q.small; (R.big ||= {}).ara = q.big; const e = document.querySelector('.me .face'); if (e) e.style.backgroundImage = `url(${q.small})`; } catch (e) { console.warn('portrait', e?.message || e); }
  }
}

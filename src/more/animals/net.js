// Mother Quill's net in the antlers of the stag (tales.js): three pieces of knotted cord with reeds in them, one falls with every cut. Drawn here with the numbers of the model, all on the bone of the head.
import * as T from '../../../vendor/three.module.js';
const CORD = [[206, 196, 158], [178, 166, 128], [226, 218, 186]], REED = [[132, 138, 74], [158, 148, 84], [104, 118, 66]], STRAW = 30, GRASS = 38, SIDES = 4;
const mix = (a, b, t) => a + (b - a) * t, rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// each piece: a point for u (across) and v (down), rest pose of the model, nose towards -y
const DRAPE = [
  (u, v) => [mix(.20, .50, u) + .05 * v, mix(-.60, -.90, u) + .10 * v * (1 - u), mix(2.26, 2.16, u) - .86 * v - .16 * Math.sin(u * Math.PI) * (1 - v)], // from the right antler down
  (u, v) => [-mix(.18, .48, u) - .04 * v, mix(-.62, -.86, u) + .06 * v, mix(2.28, 2.12, u) - .70 * v - .14 * Math.sin(u * Math.PI) * (1 - v)], // from the left one
  (u, v) => { const x = mix(-.38, .38, u); return [x * (1 - .25 * v), -.70 + .44 * v + .05 * Math.sin(v * 3), 2.24 - .22 * Math.sin(u * Math.PI) * (1 - v * .6) - .74 * v * v - .10 * v]; }, // between both and down the neck
];
const made = [];
export function netPiece(k, head) {
  if (made[k]) return made[k]; const P = [], N = [], C = [], M = [], I = [], r = rnd(77 + k * 31), nu = [5, 5, 8][k], nv = [7, 6, 7][k], F = DRAPE[k], J = [], a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), e = new T.Vector3(), f = new T.Vector3();
  for (let i = 0; i <= nu; i++) { J.push([]); for (let j = 0; j <= nv; j++) { const p = F(i / nu, j / nv); J[i].push([p[0] + (r() - .5) * .035, p[1] + (r() - .5) * .035, p[2] + (r() - .5) * .03 - (j === nv ? r() * .10 : 0)]); } }
  const tube = (p, q, w0, w1, c, m) => { a.set(...p); b.set(...q); d.subVectors(b, a); if (d.length() < .004) return; d.normalize(); e.set(0, 0, 1).cross(d); if (e.lengthSq() < .01) e.set(1, 0, 0); e.normalize(); f.crossVectors(d, e); const at = P.length / 3; for (const [o, w] of [[a, w0], [b, w1]]) for (let s = 0; s < SIDES; s++) { const t = s / SIDES * Math.PI * 2, x = Math.cos(t), y = Math.sin(t), n = [e.x * x + f.x * y, e.y * x + f.y * y, e.z * x + f.z * y]; P.push(o.x + n[0] * w, o.y + n[1] * w, o.z + n[2] * w); N.push(...n.map(v => Math.round(v * 126)), 0); C.push(...c, 255); M.push(m, 110, 0, 255); } for (let s = 0; s < SIDES; s++) { const u = at + s, v = at + (s + 1) % SIDES; I.push(u, v, u + SIDES, v, v + SIDES, u + SIDES); } };
  const gone = (i, j) => r() < .07 && i > 0 && j > 1; // the eleven holes
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const c = CORD[Math.floor(r() * 3)]; if (i < nu && j < nv && !gone(i, j)) tube(J[i][j], J[i + 1][j + 1], .0085, .0085, c, STRAW); if (i > 0 && j < nv && !gone(i, j)) tube(J[i][j], J[i - 1][j + 1], .0085, .0085, c, STRAW); if (!j && i < nu) tube(J[i][0], J[i + 1][0], .016, .016, CORD[1], STRAW); }
  for (let n = 0; n < [9, 8, 12][k]; n++) { const i = Math.floor(r() * nu), j = Math.floor(r() * nv * .8), p = J[i][j], w = r() * 6.3, l = .14 + r() * .20, up = r() < .4 ? .6 : -.7; tube(p, [p[0] + Math.cos(w) * l * .7, p[1] + Math.sin(w) * l * .7, p[2] + l * up], .012, .003, REED[Math.floor(r() * 3)], GRASS); }
  const g = new T.BufferGeometry(), n = P.length / 3, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = head; sw[i * 4] = 255; }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(N), 4, true)); g.setAttribute('col', new T.BufferAttribute(new Uint8Array(C), 4, true)); g.setAttribute('meta', new T.BufferAttribute(new Uint8Array(M), 4, true)); g.setAttribute('hl', new T.BufferAttribute(new Int8Array(n).fill(60), 1, true)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(I), 1));
  g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.cast = g; return made[k] = g;
}
export function wear(q, left) { for (let k = 0; k < 3; k++) q.part('net' + k, netPiece(k, q.ix.head), k >= 3 - left); } // left: how many pieces still hang

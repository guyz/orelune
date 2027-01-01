// The small sea birds of both beasts. They sit, and they fly up in good time before something large comes: that is the sign.
import * as T from '../../../../vendor/three.module.js';
import { LEAN } from '../../../shelf.js';
const rr = (a, b) => a + (b - a) * Math.random(), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), hyp = Math.hypot, _q = new T.Quaternion(), _w = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'ZYX'), _v = new T.Vector3(), _c = new T.Vector3();
export const MANY = LEAN ? 9 : 13;
export class Flock {
  constructor() { this.L = []; this.t = 0; }
  // n birds rise at a place (world), toward the direction they are driven to. from: how far below the edge they begin
  rise(x, y, z, n = MANY, o = {}) { for (let i = 0; i < n; i++) { const a = o.yaw === undefined ? rr(0, 6.283) : o.yaw + rr(-1.1, 1.1), v = rr(2.2, 5); this.L.push({ x: x + rr(-1, 1) * (o.r ?? 1.2), y: y + rr(-1, 1) * (o.r ?? 1.2), z: z + rr(0, .5) - (o.from || 0), vx: Math.sin(a) * v, vy: -Math.cos(a) * v, vz: rr(3.4, 6.2), t: -rr(0, .35), life: rr(3.4, 5), w: rr(6.2, 8.4), a: rr(0, 6.28), s: rr(.85, 1.15) * (o.s || 1), yaw: a, turn: rr(-.7, .7) }); } if (this.L.length > 26) this.L.splice(0, this.L.length - 26); }
  // birds that sit somewhere: at() gives the place of the seat number i, or null
  sit(n, at, s = 1) { this.seats = Array.from({ length: n }, (_, i) => ({ i, at, on: 1, yaw: rr(-2.6, 2.6), nod: rr(0, 9), s: rr(.9, 1.1) * s })); }
  scare(o = {}) { for (const q of this.seats || []) if (q.on) { const p = q.at(q.i); if (!p) continue; q.on = 0; q.back = this.t + (o.away ?? 14) + rr(0, 5); this.rise(p.x, p.y, p.z, 1, { r: .1, ...o }); } }
  tick(dt, put) {
    this.t += dt; const t = this.t;
    for (const b of [...this.L]) { b.t += dt; if (b.t > b.life) { this.L.splice(this.L.indexOf(b), 1); continue; } const u = clamp(b.t / b.life), go = b.t > 0 ? 1 : 0; if (go) { b.yaw += b.turn * dt; const v = 4 + 5 * clamp(b.t / 1.5); b.vx += (Math.sin(b.yaw) * v - b.vx) * dt * 2; b.vy += (-Math.cos(b.yaw) * v - b.vy) * dt * 2; b.vz += (1.6 - b.vz) * dt * 1.1; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } const fast = b.w * (1.5 - .5 * clamp(b.t)), f = Math.sin(t * fast * 6.283 / 2.2 + b.a), k = b.s * (1 - clamp((u - .86) / .14)); this.one(put, b.x, b.y, b.z, b.yaw, .28 - .10 * clamp(b.t), b.turn * .5, f * .85 + .12, k); }
    for (const q of this.seats || []) { if (!q.on) { if (t > q.back) q.on = 1; else continue; } const p = q.at(q.i); if (!p) continue; q.nod += dt; if (Math.sin(q.nod * .7) > .985) q.yaw += rr(-.4, .4); const h = Math.sin(q.nod * 1.9) > .9 ? .22 : 0; this.one(put, p.x, p.y, p.z + .07, q.yaw, h, 0, null, q.s * clamp((t - (q.back || -9)) / .6)); }
  }
  // wing: how far the wings are raised, or null when they lie folded on the back
  one(put, x, y, z, yaw, up, roll, wing, s) {
    if (s < .02) return; _q.setFromEuler(_e.set(-up, roll, yaw)); put('tern', x, y, z, _q, s); for (const k of [-1, 1]) { if (wing === null) _w.setFromEuler(_e.set(0, k * .55, k * 1.25)); else _w.setFromEuler(_e.set(0, -k * wing, -k * .12 * wing)); _w.premultiply(_q); _v.set(k * .034, wing === null ? -.07 : -.05, .035).multiplyScalar(s).applyQuaternion(_q); put(k < 0 ? 'ternR' : 'ternL', x + _v.x, y + _v.y, z + _v.z, _w, s * (wing === null ? .92 : 1)); }
  }
  get many() { return this.L.length + (this.seats?.filter(q => q.on).length || 0); }
}
void _c; void hyp;

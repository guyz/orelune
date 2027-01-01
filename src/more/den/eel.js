// The eels that rise from the water: a small body of nine bones that sways, snaps and sinks
import { Actor, BODY, MOVES, K, TOOL, move, clamp, lerp, ss, damp } from '../../rig.js';
import { SOFT, PUFF } from '../../fx.js';
import { HALL } from './fight.js';
const { V, Q, eul } = TOOL, UP = V(0, 0, 1), rr = (a, b) => a + (b - a) * Math.random();
BODY.eel = {
  keys: ['bd', 'jw'],
  setup() { this.rise = 0; this.ph = Math.random() * 9; },
  run(dt, sp) {
    const X = this.ix, P = this.pose || {}, b = this.blend, A = (k, j) => (P[k]?.[j] || 0) * b, t = this.t + this.ph, w = clamp(sp / 2), s = k => Math.sin(t * lerp(1.9, 5.2, w) - k * .8); this.mp[0].copy(this.b[0]); this.mp[0].x += .05 * s(0); this.mp[0].y += A('hip', 1); this.mp[0].z += (this.rise - 1) * 1.45 + A('hip', 2) + .02 * s(1); this.mq[0].copy(eul(A('hr', 0) - (1 - this.rise) * .5 + .12 * w, 0, .16 * s(0)));
    for (const [n, k] of [['e2', 1], ['e1', 2], ['e0', 3]]) this.fk(n, eul(0, 0, -.24 * s(k))); for (const [n, k] of [['e4', 0], ['e5', 1], ['e6', 2]]) this.fk(n, eul(A('bd', k) + .05 * s(k + 2), .06 * s(k), .16 * s(k + 1) - .10 * s(k))); const q = this.mq[X.e6]; void q; this.fk('head', eul(A('hd', 0) + .06 * s(4), 0, clamp(this.look.x, -.8, .8) * this.lookW * .7 - .2 * s(3))); this.fk('jaw', eul(.10 + .06 * s(2) + A('jw', 0), 0, 0));
  },
};
Object.assign(MOVES, {
  deneelsnap: { dur: 1.0, keys: [K(0, {}), K(.36, { hip: [0, .16, .08], hr: [-.22, 0, 0], bd: [-.30, -.34, -.10], hd: [.34, 0, 0], jw: [.55] }), K(.46, { hip: [0, .20, .10], hr: [-.26, 0, 0], bd: [-.34, -.38, -.10], hd: [.38, 0, 0], jw: [.70] }), K(.53, { hip: [0, -.52, -.06], hr: [.40, 0, 0], bd: [.34, .40, .26], hd: [-.40, 0, 0], jw: [.62] }, 'snap'), K(.62, { hip: [0, -.48, -.06], hr: [.36, 0, 0], bd: [.30, .36, .24], hd: [-.30, 0, 0], jw: [0] }, 'snap'), K(1, {})] },
  deneelhurt: { dur: .34, keys: [K(0, { hr: [-.30, 0, 0], bd: [-.3, -.2, -.2], hd: [-.3, 0, .3], jw: [.5] }), K(1, {})] },
  deneelfall: { dur: 1.1, keys: [K(0, {}), K(.25, { hr: [-.5, 0, 0], bd: [-.5, -.3, -.2], hd: [-.5, 0, .4], jw: [.8] }, 'snap'), K(1, { hip: [0, .4, -1.3], hr: [.6, 0, 0], bd: [.6, .7, .5], hd: [.3, 0, 0], jw: [.3] }, 'in')] },
});
export class Eel {
  constructor(G, model, e, ox) { this.G = G; this.e = e; this.ox = ox; const a = this.a = new Actor(model, 1.06 + rr(-.08, .10), .5); Object.assign(a, { kb: V(), want: V(), r: .42 }); a.shade = G.fx.decal('shade', ox + e.x, e.y, .7, { c: [.02, .06, .08, .34], fade: .01 }); a.pos.set(ox + e.x, e.y, 0); a.root.visible = false; a.update(1 / 60, 0); G.S.add(a.root); this.st = 'chase'; this.kind = 'deneel'; this.max = e.max; this.marks = []; this.D = { name: 'Eel', r: .42, xp: 0, coins: 0, cry: 'splash', tag: 1.5 }; this.zone = 'den'; this.home = { x: a.pos.x, y: a.pos.y }; }
  get hp() { return this.e.hp; } set hp(v) { this.e.hp = v; } get dead() { return this.e.hp <= 0 ? 1 : 0; } get hidden() { return this.e.t < .3; }
  center() { return this.a.shown('e5', V(0, 0, 0)); } clean() { } stun() { } flinch() { this.did('hurt'); } die() { } alert() { } wake() { }
  hurt(d, dir) { this.a.flash = .7; this.by?.(d); if (dir) this.a.kb.set(dir.x * 2, dir.y * 2, 0); }
  did(n) { const a = this.a; if (n === 'snap') move(a, 'deneelsnap'); else if (n === 'hurt') { a.flash = .7; if (a.act?.name !== 'deneelsnap') move(a, 'deneelhurt'); } else if (n === 'dead') { move(a, 'deneelfall', { hold: 1 }); this.splash(1.1); } }
  splash(k) { const p = this.a.pos; this.G.magic?.play('splash', p.x, p.y, HALL.wet, { s: 1.5 * k }); this.G.fx.decal('denring', p.x, p.y, .4, { life: .8, grow: [.4, 1.5 * k], c: [.75, .94, .92, .5], z: HALL.wet }); }
  update(dt) {
    const G = this.G, a = this.a, e = this.e, on = e.t > 0; this.dist = Math.hypot(a.pos.x - G.a.pos.x, a.pos.y - G.a.pos.y); if (!on) { a.root.visible = a.shade.m.visible = false; if (Math.random() < dt * 14) G.fx.one(this.ox + e.x + rr(-.35, .35), e.y + rr(-.25, .25), HALL.wet, { shape: SOFT, c: [.72, .92, .90], a: .7, add: 0, s: .05, s1: .10, life: .5, vz: .3 }); return; } if (!this.came) { this.came = 1; this.splash(.9); G.snd.play('splash', .4); }
    a.root.visible = a.shade.m.visible = true; a.kb.multiplyScalar(Math.exp(-7 * dt)); if (Math.hypot(a.kb.x, a.kb.y) > .2) { e.x += a.kb.x * dt; e.y += a.kb.y * dt; } a.pos.set(this.ox + e.x, e.y, 0); a.vel.set(e.vx, e.vy, 0); a.yaw = e.yaw; a.rise = damp(a.rise, ss(0, .8, e.t), 9, dt); const t = e.to; if (t) { const q = Math.atan2(t.x - e.x, -(t.y - e.y)) - a.yaw; a.look.x = Math.atan2(Math.sin(q), Math.cos(q)); a.lookW = 1; } a.update(dt, .1);
    const f = e.gone0 ? 1 - ss(.7, 1.15, e.gone0) : 1; a.fade = f; a.mat.uniforms.uFade.value = f; if (Math.random() < dt * 3) G.fx.decal('denring', a.pos.x + rr(-.2, .2), a.pos.y, .25, { life: .9, grow: [.25, 1.0], c: [.75, .94, .92, .28], z: HALL.wet });
  }
  free() { const G = this.G, a = this.a; this.removed = 1; G.S.remove(a.root); G.fx.drop(a.shade); a.mat.dispose(); a.mesh.skeleton.dispose(); }
}
void Q; void UP; void PUFF;

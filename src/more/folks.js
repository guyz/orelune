// Friends for a fight: the people of the story with a body, a weapon and a place to walk to. It answers the same calls as `G.folks` in the agents' game, so a fight that came over from there runs unchanged.
//
//   import { folksOf } from '../folks.js';            const F = folksOf(G);      makes G.folks when somebody first asks for it
//   const who = F.who(['captain', 'iseul'], 6);       the list `who` that a fight takes: [{ id, name, role, power, hp, blade }]. 6: how strong they are (1 to 12, usually the level of the hero)
//   await F.need(['captain', 'iseul']);               fetches models, makes the bodies. From then on F.get(id).a is an Actor (rig.js) and the person of the same name who stands about in the land is hidden
//   F.get(id)                                         { id, name, a, to: { x, y }, yaw, mine, pole, sword, arm, role }
//   F.free(['captain', 'iseul']);                     gives the bodies back. Call it once for every need()
//
// Who moves them: with p.mine = 1 the fight does, and it calls a.update() itself (show.js of the Drowned Hall). Otherwise they walk to p.to by themselves and then look along p.yaw, or at the hero.
// Weapons: p.pole is a way to carry something that always stays in the hand (spear, bow, staff), p.sword one that is drawn only for a fight. As in the agents' game a fight says
//   if (p.pole) a.carry = p.pole; else if (p.sword) a.carry = down ? null : p.sword;          without a.carry the weapon hangs at the hip or lies on the back
// Archers have the bone `nk` (a.ix.nk !== undefined): they play the move 'shoot', all others 'cast'. Every move of rig.js works (sweep1, sweep2, slam, hurt, roll, startle ...), moves of a fight are added to MOVES by the fight.
//
// HOW TO ADD A FRIEND: one line in FRIENDS below, or F.add('name', { ... }) from your own part. The name is the one in PEOPLE (story.js, coast.js, wilds.js, night.js). Somebody who is nowhere in PEOPLE gives model, name and scale here.
//   role   'front' (holds the eye of a beast, takes blows well), 'blade', 'far' (needs the bone nk, so for now only Ilvy) or 'mend' (heals and lifts up)
//   own    how they hold what belongs to their model already: a key of CARRY in rig.js, or 'draw' for a blade
//   arm    a weapon of the armoury instead: glaive_*, staff_*, great_*, shield_*_sword (the shield comes with it). For people with empty hands only
//   tough  life, 1 is usual      k  strength of the blows, 1 is usual
import * as T from '../../vendor/three.module.js';
import { Actor, CARRY, clamp, damp } from '../rig.js';
import { PEOPLE } from '../story.js';
import { pack } from '../load.js';
import { drawn } from '../look.js';
import { face } from '../faces.js';
import { modelFile } from '../armory.js';
import { fault } from '../safe.js';
export const FRIENDS = {
  captain: { role: 'front', own: 'spear', tough: 1.2 }, iseul: { role: 'far', own: 'bow' }, sorin: { role: 'mend', arm: 'staff_choir', k: .9 }, hesk: { role: 'mend', own: 'cane', tough: .85 }, muryeong: { role: 'mend', own: 'cane', tough: .85 }, farmer: { role: 'front', arm: 'glaive_reaper' },
  merrit: { role: 'front', arm: 'glaive_halberd', tough: 1.1 }, elsby: { role: 'blade', arm: 'glaive_heron' }, tamsin: { role: 'blade', arm: 'shield_tide_sword' }, orsel: { role: 'front', own: 'spear', tough: 1.1 }, bram: { role: 'mend', own: 'spear' }, sable: { role: 'blade', own: 'draw', k: 1.15 },
};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Z = V(0, 0, 1), lay = (x, y, z) => new T.Quaternion().setFromUnitVectors(Z, V(x, y, z).normalize()), turn = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'ZXY')), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), yawTo = (x, y) => Math.atan2(x, -y), h = V(), q = new T.Quaternion();
// a sword hangs at the left hip, a long blade lies across the back, everything with a shaft stays in the hand
const DRAWN = { g: [-.32, -.20, .98], ax: [-.10, -.62, .62], rg: [-.32, -.06, .92], rax: [-.10, -.70, .10] }, HIP = { on: 'hips', at: V(.175, -.01, .02), q: lay(.10, .52, -.85), use: DRAWN }, REST = { shield: HIP, draw: HIP, blades: HIP, great: { on: 'chest', at: V(.12, .21, .16), q: lay(-.42, .06, -.90), use: DRAWN }, glaive: { carry: CARRY.spear }, staff: { carry: CARRY.staff } };
// the shield: on the back while they walk about, before the left side in a fight
const BACK = { at: V(.02, .19, .10), q: turn(-.10, .18, Math.PI) }, GUARD = { at: V(.235, -.27, -.10), q: turn(-.08, 0, .38) }, HAND = [.25, -.30, 1.10];
export class Folks {
  constructor(G) { this.G = G; this.L = new Map(); this.held = new Map(); this.packs = new Map(); this.ring = null; for (const k in FRIENDS) this.add(k, FRIENDS[k]); }
  add(id, o = {}) { const P = PEOPLE[id] || {}, old = this.L.get(id); if (old) return Object.assign(old, o); const p = { id, name: P.short || id, model: P.model || id, scale: P.scale || 1.52, role: 'blade', tough: 1, k: 1, arm: '', own: '', ...o, a: null, to: { x: P.x || 0, y: P.y || 0 }, yaw: null, mine: 0, pole: null, sword: null, s: 'free' }; this.L.set(id, p); return p; }
  get(id) { return this.L.get(id) || (PEOPLE[id] ? this.add(id) : undefined); }
  // the names of PEOPLE that other chapters bring along are known only after those chapters are there
  row(id) { const p = this.get(id), P = PEOPLE[id]; if (p && P) { p.name = P.short || P.name; p.model = P.model; p.scale = P.scale || p.scale; } return p; }
  who(ids, power = 6) { return ids.map(id => this.row(id)).filter(Boolean).map(p => ({ id: p.id, name: p.name, role: p.role, power: power * p.k, hp: Math.round((84 + 11 * power) * p.tough), blade: 1 })); }
  blade(p) { return p.arm || p.own; }
  get mates() { return [...this.held.keys()].filter(p => p.a); }
  spot(id) { return id === 'me' ? this.G.a.pos : this.get(id)?.a?.pos || this.get(id)?.to; }
  async portrait(id) { const G = this.G, p = this.row(id), P = G.ui.pics; if (!p) return null; if (P?.[id]) return P[id]; const o = face(G, p.model, { scale: p.scale }); if (o && P) { P[id] = o.small; if (P.big) P.big[id] = o.big; } return o?.small || null; }
  // ---------- bodies ----------
  need(ids) {
    const L = [ids].flat().map(id => this.row(id)).filter(Boolean); for (const p of L) this.held.set(p, (this.held.get(p) || 0) + 1); const X = this.G.extras ||= []; if (!X.includes(this.hand ||= { tick: (G, dt) => this.tick(dt), clear() { } })) X.push(this.hand);
    return Promise.all(L.map(p => p.a ? p : p.coming ||= this.body(p).catch(e => fault('body of ' + p.id, e)).finally(() => { p.coming = null; })));
  }
  free(ids) { for (const id of [ids].flat()) { const p = this.get(id), n = this.held.get(p); if (!n) continue; if (n > 1) { this.held.set(p, n - 1); continue; } this.held.delete(p); this.end(p); } if (!this.held.size) { const X = this.G.extras || [], i = X.indexOf(this.hand); if (i >= 0) X.splice(i, 1); } }
  // a file that this page reads only for friends. It goes again with the last one who needs it
  file(n, p) { let e = this.packs.get(n); if (!e) { this.packs.set(n, e = { by: new Set(), got: pack(n) }); e.got.catch(() => this.packs.delete(n)); } e.by.add(p); return e.got; }
  async body(p) {
    const G = this.G, M = G.models[p.model] || (await this.file(p.model, p))[p.model], [kind, id] = p.arm.split('_'), K = p.arm ? await this.file(modelFile(kind, id), p).catch(e => { fault('weapon of ' + p.id, e); return null; }) : null; if (!this.held.has(p)) { this.give(p); return; }
    const a = p.a = new Actor(M, p.scale, .62); Object.assign(a, { kb: V(), want: V(), r: .36, who: p.id, home: { x: p.to.x, y: p.to.y, yaw: p.yaw || 0 }, info: { ...PEOPLE[p.id], name: p.name, short: p.name, scale: p.scale, zone: G.W.zone }, person: p }); a.pos.set(p.to.x, p.to.y, G.W.z(p.to.x, p.to.y)); a.yaw = p.yaw || 0; a.onStep = (n, run) => G.step(a, n, run * .5); a.shade = G.fx.decal('shade', a.pos.x, a.pos.y, .6, { c: [.06, .03, .12, .30], fade: .01 }); this.belt(p, a); if (K) this.arm(p, a, K); a.update(1 / 60, .3); G.S.add(a.root); this.twin(p); return p;
  }
  end(p) { const G = this.G, a = p.a; p.mine = 0; p.pole = p.sword = p.shield9 = null; if (a) { p.a = null; G.S.remove(a.root); a.mesh.skeleton.dispose(); if (a.shade) G.fx.drop(a.shade); for (const m of a.mats9 || []) m.dispose(); if (!this.keeper) this.keeper = a.mat; /* one stays, or the graphics card would have to learn the paint again */ else a.mat.dispose(); } const t = G.people[p.id]; if (t?.twin9) { t.twin9 = 0; const here = p.id === 'iseul' && G.save.join || G.W.zone === (t.info.zone || 'land'); t.away = !here; t.root.visible = here; if (t.shade) t.shade.m.visible = here; } this.give(p); }
  give(p) { for (const [n, e] of this.packs) if (e.by.delete(p) && !e.by.size) { this.packs.delete(n); e.got.then(K => { for (const m of Object.values(K)) { m?.geo?.userData?.cast?.dispose?.(); m?.geo?.dispose?.(); } }).catch(() => {}); } }
  // nobody is there twice
  twin(p) { const t = this.G.people[p.id]; if (!t || t.away && t.twin9) return; t.twin9 = 1; t.away = true; t.root.visible = false; if (t.shade) t.shade.m.visible = false; }
  // where the weapon is while it is not in the hand
  belt(p, a) { const X = a.ix, i = X.wp, n = p.arm ? p.arm.split('_')[0] : p.own; p.sword = p.pole = null; if (!n || i === undefined) return; const w = CARRY[n] ? { carry: CARRY[n] } : REST[n] || REST.draw; if (w.carry) { a.carry = p.pole = w.carry; return; } const place = a.place.bind(a), on = X[w.on]; a.place = k => { if (k !== i || a.carry) return place(k); a.mq[i].copy(a.mq[on]).multiply(w.q); a.mp[i].copy(h.copy(w.at).applyQuaternion(a.mq[on])).add(a.mp[on]); }; p.sword = w.use; }
  // a weapon of the armoury: pieces of their own that follow the hand, painted with the light of the body
  arm(p, a, K) {
    const X = a.ix, L = [], S = { k: 0, away: 0 }, mat = drawn({ fig: 1, lean: a.lean }), u = a.mat.uniforms; for (const k of ['uFeet', 'uFlash', 'uFade', 'uLean']) if (u[k]) mat.uniforms[k] = u[k]; a.mats9 = [mat]; const put = n => { const g = K[n]?.geo; if (!g) return null; const m = new T.Mesh(g, mat); m.layers.enable(1); m.frustumCulled = false; a.root.add(m); return m; }, side = put(p.arm.replace(/_sword$/, '') + '_shield'); { const m = put(p.arm); if (m) L.push(m); else console.warn('no such weapon', p.arm); } if (side) p.shield9 = S; const up = a.update;
    a.update = function (dt, w) {
      const on = !!side && !!a.carry && !a.act?.hold; if (side) { if (on) (a.hands ||= {}).L = HAND; else if (a.hands?.L === HAND) a.hands = a.hands.R ? { R: a.hands.R } : null; } const r = up.call(a, dt, w); for (const m of L) { m.position.copy(a.mp[X.wp]); m.quaternion.copy(a.mq[X.wp]); } if (!side) return r;
      const c = X.chest, b = a.mq[c]; S.k = clamp(S.k + (on ? 6 : -4) * dt); const e = S.k * S.k * (3 - 2 * S.k); q.copy(BACK.q).slerp(GUARD.q, e); h.copy(BACK.at).lerp(GUARD.at, e); if (e > 0 && e < 1) h.x += .22 * Math.sin(e * Math.PI); /* it comes round the side and not through the body */ side.position.copy(h.applyQuaternion(b)).add(a.mp[c]); side.quaternion.copy(b).multiply(q); side.scale.setScalar(S.away ? .0001 : 1); return r;
    };
  }
  // ---------- each picture ----------
  tick(dt) {
    const G = this.G, H = G.a; for (const p of this.held.keys()) { const a = p.a; if (!a) continue; this.twin(p); const t = G.people[p.id]; if (t?.root.visible) { t.root.visible = false; t.away = true; } if (a.shade) { a.shade.m.position.set(a.pos.x, a.pos.y, a.pos.z + .12); a.shade.m.visible = a.root.visible; } if (p.mine || !a.root.visible) continue;
      const dx = p.to.x - a.pos.x, dy = p.to.y - a.pos.y, d = Math.hypot(dx, dy), go = d > (p.goes ? .15 : .5); p.goes = go; const v = go ? Math.min(4.4, d * 3 + .6) : 0; a.want.set(go ? dx / d * v : 0, go ? dy / d * v : 0, 0); const hx = H.pos.x - a.pos.x, hy = H.pos.y - a.pos.y, near = Math.hypot(hx, hy) < 6, to = go ? yawTo(dx, dy) : p.yaw ?? (near ? yawTo(hx, hy) : a.yaw); G.turn(a, to, go ? 9 : 4, dt); const rel = wrap(yawTo(hx, hy) - a.yaw); a.look.set(rel, 0, 0); a.lookW = damp(a.lookW, near && Math.abs(rel) < 1.6 ? .9 : 0, 5, dt); G.shift(a, dt); a.update(dt, .6); }
  }
}
export const folksOf = G => G.folks ||= new Folks(G);

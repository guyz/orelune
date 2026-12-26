import * as T from '../vendor/three.module.js';
import { clamp, lerp, damp, ss, wrap } from './rig.js';
import { U, drawn } from './look.js';
import { EMBER, SOFT, STREAK, RING, STAR, PUFF, PETAL } from './fx.js';
import { ARTS, GOLD, TAU, V, busy, dust, facing, lead, level, lines, rr, solid, yawTo } from './skills_climb.js';
import { LED, loose, letGo, breaks, isOut, leave } from './agile.js';
import { CUT, FLIGHT, SCAR, THREAD, WOUND, FLASH, REED, SIGHT, GLINT, CHIP, LEAF } from './arms_ink.js';
// What the callings of the Warden, the Dancer and the Hunter share: playing a move, finding foes, marks on the ground, a key pressed too early.
export { T, U, ARTS, GOLD, TAU, V, CUT, FLIGHT, SCAR, THREAD, WOUND, FLASH, REED, SIGHT, GLINT, CHIP, LEAF, EMBER, SOFT, STREAK, RING, STAR, PUFF, PETAL, busy, clamp, damp, drawn, dust, facing, lead, lerp, level, lines, rr, solid, ss, wrap, yawTo };
export const K = (t, o, e) => ({ t, e, ...o }), HAND = ['R', 'L', 'N', 'spin'], BODY = ['hip', 'hr', 'sp', 'ch', 'hd', 'fR', 'fL', 'pt', 'kn'];
// a key that leaves a hand out keeps the one before it
export const filled = M => { for (const m of Object.values(M)) m.mine = 1; for (const m of Object.values(M)) for (const n of HAND) { let last = m.keys.find(k => k[n] !== undefined)?.[n]; if (last === undefined) continue; for (const k of m.keys) k[n] !== undefined ? last = k[n] : k[n] = last; } return M; };
export const cry = (G, v, ...names) => { for (const n of names) if (G.snd.play(n, v)) return true; return false; };
export const has = (G, id) => !!G.calling?.has(id);
export const later = (G, t, f) => G.magic ? G.magic.later(t, f) : G.after(t, f);
export const away = G => !!(G.film || G.a.dead); // nothing of hers may go on in a film or when she has fallen
// a full turn is no turn, and after half a turn she really looks the other way
const still = (a, was) => { const q = was ?? a.pose?.spin ?? 0, w = wrap(q); if (a.pose?.spin) a.pose.spin = 0; if (Math.abs(w) > .02) { a.yaw = wrap(a.yaw + w); a.yawT = a.yaw; a.yawV = 0; } S.turn = null; };
// starts a move of our own. The hands follow R and L the same way as in arms.js; drive(dt, t, ix, iy) leads her until m.free seconds have gone by
export function play(G, m, name, o = {}) {
  const a = G.a, keys = m.keys.map(k => ({ ...k })); if (a.pose && a.blend > .2) for (const n of BODY) if (a.pose[n]) keys[0][n] = a.pose[n];
  const act = a.play(name, m.dur * (o.slow || 1), keys, { hit: m.hit, arm: m.arm || 'own', kind: G.arm, seen: new Set(), M: m, free: m.free, w: m.w, ...o }); if (o.drive) { a.hop = ARTS; act.led = 0; } S.turn = null; if (keys[0].spin !== undefined) { const e = act.end; act.end = () => { still(a); e?.(); }; S.turn = act; S.spin = 0; } if (G.arms) { G.arms.out = 1; G.arms.calmT = 0; } return act;
}
export const quit = G => { still(G.a); G.a.act = null; };
// everybody she may strike round a point. h: how far above or below they may stand
export const near = (G, x, y, r, z = G.a.pos.z, h = 1.6) => G.foes.filter(f => !f.dead && !f.hidden && !f.ally && !f.removed && Math.abs(f.a.pos.z - z) < h && Math.hypot(f.a.pos.x - x, f.a.pos.y - y) < r + f.a.r);
export const alive = (G, f) => !!f && !f.dead && !f.removed && G.foes.includes(f);
export const small = f => f.a.r < .85 && !f.D.hard && !f.D.boss;
export const from = (f, x, y) => ({ x: f.a.pos.x - x || .01, y: f.a.pos.y - y || .01 });
// how far one can go from a point before something stands in the way or the ground falls off
export function room(G, x, y, z, yaw, d, up = .9, step = 1.1) { const dx = Math.sin(yaw), dy = -Math.cos(yaw); let l = 0; for (; l < d; l += .25) { const px = x + dx * (l + .3), py = y + dy * (l + .3); if (solid(G, px, py, z + up)) break; const g = G.W.z(px, py, z + .6); if (Math.abs(g - z) > step) break; } return Math.min(l, d); }
export const floor = (G, x, y, z = G.a.pos.z) => { const W = G.W, g = W.z(x, y, W.place ? z + .6 : undefined); return Number.isFinite(g) ? g : z; };
// moves her this far along a direction in small steps, so that she cannot pass through a wall
export function push(G, ux, uy, step, dt) { const a = G.a; if (!(step > 0) || !(dt > 0)) return; const n = Math.max(1, Math.ceil(step / .2)), h = dt / n; for (let i = 0; i < n; i++) { a.want.set(ux * step / n / h, uy * step / n / h, 0); a.kb.set(0, 0, 0); G.shift(a, h); } a.want.set(0, 0, 0); }
export const slowed = (G, f, k, dt) => { if (!f.D.boss) f.a.want.multiplyScalar(Math.exp(-k * dt)); }; // called before the foe thinks, so it never reaches its full pace
// ---------- marks on the ground ----------
// ground(G, name, glsl): a drawing on the floor. In glsl p runs from -1 to 1, r and t are its polar form, uK its age from 0 to 1; it sets a and c
const KEEP = new Map();
export function ground(G, name, glsl) {
  if (KEEP.has(name)) return; const make = G.fx.kinds.ring; G.fx.kinds[name] = () => { const m = make(), i = m.fragmentShader.indexOf('void main'), j = m.fragmentShader.indexOf('float a=0.'), e = m.fragmentShader.indexOf('oC='); m.fragmentShader = m.fragmentShader.slice(0, i) + `float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);} ` + m.fragmentShader.slice(i, j) + `float a=0.; vec3 c=uC.rgb; float r=length(p),t=atan(p.y,p.x); ${glsl} ` + m.fragmentShader.slice(e); return m; };
  const m = new T.Mesh(G.fx.dg, G.fx.kinds[name]()); m.scale.setScalar(.0001); m.position.set(0, 0, -40); m.frustumCulled = false; G.fx.world.add(m); KEEP.set(name, m); // drawn very small for as long as the game lives, so it is never built in a fight
}
// a mark that can be told to go: stop() lets it fade
export function lay(G, kind, x, y, r, life, c, o = {}) { const d = G.fx.decal(kind, x, y, r, { life, c, fade: .4, ...o }); if (!d) return { on: false, stop() { }, move() { } }; d.m.renderOrder = 2; return { d, get on() { return G.fx.decals.includes(d); }, stop() { if (d.life > d.t + .4) d.life = d.t + .4; }, move(px, py) { d.m.position.x = px; d.m.position.y = py; } }; }
// ---------- a cord of light through given points, drawn anew each frame ----------
export function cord(G, w = .04, c = [1, .72, .32], kind = 'light') { const r = G.magic?.ribbon({ kind, w, t: .22, c }); return { r, set(P) { if (!r?.on) return; let l = 0; const pts = []; for (let i = 0; i < P.length; i++) { const p = P[i]; if (i) l += Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y, p.z - P[i - 1].z); pts.push({ x: p.x, y: p.y, z: p.z, w: p.w ?? 1, a: 0, l }); } for (const q of pts) q.l = l - q.l; r.pts = pts; r.len = l; r.idle = 0; }, end() { r?.end(); } }; }
// ---------- a mesh that is shown empty while the game loads, so that its shader is ready ----------
const WARM = []; export const warm = (m, on = 24) => { m.frustumCulled = false; m.visible = false; const q = { m, n: 1200, all: 1200, drawn: 0, on: Math.min(on, 3) }; m.onBeforeRender = () => { q.drawn++; }; WARM.push(q); return m; }; // it waits out of sight, whichever calling is chosen
export function warming() { for (let i = WARM.length - 1; i >= 0; i--) { const q = WARM[i]; if (q.n === q.all) { if (q.m.visible) { WARM.splice(i, 1); continue; } q.z = q.m.position.z; } q.m.position.z = -60; q.m.visible = true; if (--q.n <= 0 || q.drawn >= q.on) { q.m.visible = false; q.m.position.z = q.z; q.m.onBeforeRender = () => { }; WARM.splice(i, 1); } } } // done when it has really been drawn a few times
// ---------- a skill key is never lost ----------
// What stands in the way often passes by itself: a jump, a roll, a blow, a flinch, the last second of the skill's rest. Then the key is kept and its place in the row stands out until the skill comes. Everything else answers at once with a shake and a sound.
const KEPT = 1.3, SOON = 1, BOLD = new Set(['sweep', 'bolt', 'mend', 'dawn']), CUTTERS = new Set(['keeper', 'breaker', 'bearer']); // these cut into a blow
const CHAIN = new Set(['dancer_heron']), TWICE = new Set(['keeper_gate', 'keeper_oath']); // a second press belongs to the skill itself
const held = (G, k) => { const a = G.a, m = a.act, t = m ? m.t / m.dur : 1; return !!(a.hop && !loose(a) || m && (m.name === 'roll' ? t < .5 : ['spin', 'cast', 'raise', 'hurt'].includes(m.name) && t < Math.min(.7, m.name === 'spin' ? .7 : leave(m))) || !BOLD.has(k.id) && !CUTTERS.has(k.own) && (busy(a) && !loose(a) || G.arts?.hook)); };
const deny = (G, i) => { S.want = null; const d = G.ui.slots?.[i]?.d; if (d) { d.classList.remove('nudge'); void d.offsetWidth; d.classList.add('nudge'); } if (!(Math.abs(G.time - S.no) < .22)) { S.no = G.time; G.snd.play('no', .6); } };
const shown = G => { const i = S.want ? S.want.i : -1; if (i === S.lit) return; S.lit = i; if (!S.css) { S.css = document.createElement('style'); S.css.textContent = '.slot{transition:translate .09s ease-out}.slot.kept{translate:0 -.28rem;filter:brightness(1.4) saturate(1.15)}'; document.head.append(S.css); } for (let k = 0; k < 4; k++) G.ui.slots?.[k]?.d.classList.toggle('kept', k === i); };
// ---------- one wrapper round the few methods of the game that all three need ----------
// weigh(G, f, k, o) of a calling may make a blow heavier; want keeps a key that was pressed while a move still leads her
export const S = { turn: null, spin: 0, want: null, roll: 0, mods: [], visit: -1, no: -9, lit: -1 };
export function tools(G) { // only when every other file has put its own wrappers in place, so that these lie outermost
  if (G.callingTools || !globalThis.WILDS) return; G.callingTools = S; const hit = G.hit, player = G.player;
  G.hit = function (f, k, dir, kb, poise, o = {}) { const c = this.calling?.now; if (c?.weigh && !o.worn) { let w = 1; try { w = c.weigh(this, f, k, o) ?? 1; } catch { w = 1; } if (w > 0 && Number.isFinite(w)) k *= w; } return hit.call(this, f, k, dir, kb, poise, o); };
  const skill = G.skill; G.skill = function (i) {
    const a = this.a, id = this.save.kit[i], k = this.SKILL?.[id]; if (a.dead) return; if (!k) return deny(this, i); if (!this.save.know.includes(id) || !this.calling.usable(id)) { S.want = null; return a.hop ? deny(this, i) : skill.call(this, i); }
    const rest = this.cds[id] || 0; if (rest > SOON && !(CHAIN.has(id) && a.hop?.arts)) return deny(this, i); if (rest > 0 || held(this, k)) { S.want = { i, till: this.time + KEPT }; return; }
    S.want = null; if (loose(a)) letGo(this, a); const had = this.save.lt; skill.call(this, i); if (this.cds[id] === .3 && k.cd !== .3) deny(this, i); /* the skill itself said no and gave the light back */ else if (this.cds[id] > .3 && a.act) S.cast = { act: a.act, id, lt: Math.max(0, had - this.save.lt) };
  };
  // a dodge cuts into any spell. If the spell was not out yet, its light comes back and it is ready again at once
  const roll = G.roll; G.roll = function (x, y) { const a = this.a, m = a.act, c = S.cast, back = !!(m && c && c.act === m && !isOut(m)), ok = roll.call(this, x, y); if (ok && back) { this.save.lt = Math.min(this.maxLt, this.save.lt + c.lt); this.cds[c.id] = Math.min(this.cds[c.id] || 0, .35); } if (ok) S.cast = null; return ok; };
  G.player = function (dt) { const I = this.inp, a = this.a, i = I.skill, lock = this.ui.talking || this.going || this.cine || !this.playing; if (a.dead) I.skill = null; else if (a.hop && !lock) { if (i !== null && i !== undefined && (a.hop.arts || a.hop.dur) && !TWICE.has(this.save.kit[i])) this.skill(i); if (a.hop.arts) { if (I.roll) S.roll = this.time + (breaks(a) ? .35 : .65); /* in the air the dodge waits for the ground */ if (I.attack && (a.act?.M?.mine || LED[a.act?.name])) a.buf = .28; } } return player.call(this, dt); };
}
// a small harm that comes again and again (fire, a wound, a cord): the foe glows a little and is not white from head to foot each time
export const mild = (G, f, k, dir, o) => { const was = f.a.flash || 0, go = () => G.hit(f, k * G.mul, dir, 0, 0, { soft: 1, free: 1, ...o }); G.arms?.small ? G.arms.small(.4, go, 1) : go(); f.a.flash = Math.max(was, .20); };
// ---------- what foes throw, and what stands about ----------
// The foes themselves look whether a staff or a coal is near their bubbles, bells and pale lights. touch() tells them that an arrow, a thrown knife or the hawk was there as well.
export function touch(G, x, y, z, r, dx, dy) {
  for (const f of G.foes) {
    if (f.dead || f.removed) continue; if (f.balls?.length && f.struck) { if (!f.felt) { f.felt = 1; const s = f.struck; f.struck = function (b, ...q) { const t = b && typeof b === 'object' ? b.touch : null; if (t) { b.touch = null; if (G.time - t.t < .1) return t.k; } return s.call(this, b, ...q); }; } for (const b of f.balls) if (!b.mine && !b.free && Math.hypot(b.x - x, b.y - y) < (b.r || .4) + r && Math.abs(b.z - z) < 1.3) { const l = Math.hypot(dx, dy) || 1; b.touch = { k: [dx / l, dy / l], t: G.time }; } }
    if (f.under && f.prod && f.poke !== undefined && !(G.time < f.feltAt) && Math.hypot(f.a.pos.x - x, f.a.pos.y - y) < 2.2 + r) { f.feltAt = G.time + .25; f.poke++; G.snd.play('splash', .7); G.fx.burst({ x, y, z: f.a.pos.z + .4 }, 10, { shape: EMBER, c: GOLD, v: 3.4, up: 3, g: 5, s: .08, life: .5 }); }
  }
}
// pots, jars, crates and hanging things in the way. seen: a Set, so that one move strikes each of them once
export function brush(G, x, y, r, seen, dx = 0, dy = 0, k = .9) { const W = G.items?.things; if (!W?.near) return; W.near(x, y, r + .5, o => { if (seen.has(o) || Math.abs(o.z - G.a.pos.z) > 2.6 || Math.hypot(o.x - x, o.y - y) > r + (o.r || .3)) return; seen.add(o); W.strike(o, dx || o.x - x, dy || o.y - y, k); }); }
const flying = G => { for (const s of G.arms?.fly || []) if (!s.stuck && !(s.t < 0) && !s.up) { if (s.fall) { if (s.p && s.p.z < G.a.pos.z + 2) touch(G, s.p.x, s.p.y, s.p.z, .5, s.u?.x || .01, s.u?.y || .01); } else if (Number.isFinite(s.x)) touch(G, s.x, s.y, s.z, .36, s.dx ?? .01, s.dy ?? .01); } };
// in the night court a skill pushes the dark back, the dearer the farther. Bolt and Dawn Ring do it on their own in night.js
export const brighten = (G, id) => { const k = G.SKILL?.[id]; if (k && G.dark > 0) G.dark = Math.max(0, G.dark - .008 * k.cost); };
export const wanted = (G, id) => { const w = S.want; return !!w && G.time < w.till && G.save.kit[w.i] === id; };
// takes the cost of a skill that goes on inside its own move
export const pay = (G, id) => { const k = G.SKILL?.[id], s = G.save; if (!k) return false; const c = k.cost * G.worn('cost', 1); if (s.lt < c) return false; s.lt -= c; G.calling.tell('skill', id); return true; };
let last = -1;
export function common(G, dt) { // once a step, whoever calls first
  if (last === G.time) return; last = G.time; if (!G.callingTools) tools(G); if (WARM.length && globalThis.WILDS) warming(); if (!away(G)) flying(G); { const a = G.a; if (S.turn) { if (a.act === S.turn) S.spin = a.pose?.spin || 0; else if (!a.act) still(a, S.spin); else S.turn = null; } } const w = S.want, a = G.a, shut = away(G) || G.cine || G.ui.talking || G.ui.menu;
  if (S.roll) { if (shut || G.time > S.roll) S.roll = 0; else if (!a.hop || breaks(a)) { const m = a.act, cut = a.hop; if (cut) { m.wind?.end?.(); if (S.turn === m) S.turn = null; a.hop = null; if (a.pose?.spin) still(a); a.act = m; } if (G.roll(G.inp.x, G.inp.y)) S.roll = 0; else if (cut) a.hop = cut; } }
  if (w) { const id = G.save.kit[w.i], k = G.SKILL?.[id], rest = G.cds[id] || 0; if (shut || !k) S.want = null; else if (G.time > w.till || rest > SOON && !a.hop) deny(G, w.i); else if (!(rest > 0) && !held(G, k)) { S.want = null; G.skill(w.i); } }
  shown(G);
}
// a module of a calling runs with the other extra modules, so that what is still in the air can end when another calling is chosen
const MODS = new Set(); let tied = 0;
export function runs(G, mod) {
  MODS.add(mod); const put = () => { const L = G.extras ||= []; for (const m of MODS) if (!L.includes(m)) L.push(m); }; put();
  if (!tied && G.loading2) { tied = 1; G.loading2.then(put, put); } // main.js begins a new list of modules after the callings are in
}

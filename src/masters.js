import * as T from '../vendor/three.module.js';
import { Actor } from './rig.js';
import { PEOPLE, NAMES } from './story.js';
import { WHO } from './acting_folk.js';
import { WEAPON } from './armory.js';
import { START, CALLINGS } from './callings.js';
import { fault, safe } from './safe.js';
import { face } from './faces.js';
import { pack } from './load.js';
import { clamp, hyp, yawTo } from './quests_kit.js';
import { AT, MASTERS, byKey } from './masters_people.js';
import { TRIALS } from './masters_trials.js';
import { SCENES } from './masters_scenes.js';
import { LESSONS, SPOT } from './masters_lesson.js';
import { models } from './masters_models.js';
// Six people of this world, one for each calling: where they live, what they lend, the room under their feet, and what they give away in the end.
const PI = Math.PI, V = () => new T.Vector3(), nameOf = id => id.slice(id.indexOf('_') + 1);
class Masters {
  constructor(G) {
    this.G = G; this.building = {}; this.hidden = new Set(); this.visit = -1; models(G);
    for (const m of Object.values(MASTERS)) { const a = AT[m.id], info = m.info = { model: m.key, name: m.name, short: m.name, role: m.role, x: a.x, y: a.y, yaw: a.yaw, scale: m.scale, zone: a.zone, voice: m.voice, ...(m.carry ? { carry: m.carry } : {}) }; PEOPLE[m.key] = info; NAMES[m.key] = m.name; WHO[m.key] ||= m.act; m.n = 0; } NAMES.tirsa = 'Tirsa';
    this.ready = (async () => { while (!G.quests) await new Promise(r => setTimeout(r, 60)); await G.quests.ready; G.quests.add(Object.values(MASTERS).flatMap(m => this.tales(m))); this.visit = -1; })().catch(e => fault('masters', e));
    const spots = G.spots.bind(G); G.spots = () => { const b = spots(), k = b?.look?.who; if (k && byKey[k] && !b.mine && !b.look.talk1) { b.mine = 1; b.fn = () => this.talk(byKey[k].id); } return b; };
  }
  get data() { return this.G.save.masters ||= {}; }
  tale(id, n = '') { return this.G.quests?.by['master_' + id + n]; }
  // ---------- for others ----------
  // the title that a passed trial gives, for the page of the callings. Nothing until then
  title(id) { return MASTERS[id] && this.G.save.quests?.['master_' + id]?.done ? MASTERS[id].title : undefined; }
  // where a master stands now: { zone, x, y, yaw }, or null while they are not to be found anywhere
  place(id) { const m = MASTERS[id]; if (!m) return null; return this.lesson(id) ? SPOT : m.open(this.G.save) ? AT[id] : null; }
  // is this master still at the crossing, to teach a new hero?
  lesson(id) { const s = this.G.save, d = s.quests?.['first_' + id]; if (d) return d.done ? this.stay === id : s.stage < 8; return s.calling === id && s.stage < 2 && !Object.keys(s.quests || {}).some(k => k.startsWith('first_')); }
  // ---------- the people themselves ----------
  set() { // puts everybody where they are at this hour of the story. Runs while a place is being entered
    const S = this.G.save, D = S.quests; if (D && S.stage >= 8) for (const k in D) if (k.startsWith('first_') && !D[k].done) { delete D[k]; if (D.on === k) D.on = null; } // nobody waits for ever at the crossing
    for (const m of Object.values(MASTERS)) { const p = this.place(m.id), i = m.info; i.zone = p ? p.zone : 'nowhere'; if (p) { i.x = p.x; i.y = p.y; i.yaw = p.yaw || 0; } const a = this.G.people[m.key]; if (a) { this.home(a, i); const here = i.zone === this.G.W.zone && !this.hidden.has(m.key); a.away = !here; a.root.visible = here; if (a.shade) a.shade.m.visible = here; } }
  }
  home(a, i) { const G = this.G; a.home.x = i.x; a.home.y = i.y; a.home.yaw = a.yaw = i.yaw; a.act = null; a.want.set(0, 0, 0); a.vel.set(0, 0, 0); a.pos.set(i.x, i.y, i.zone === G.W.zone ? G.W.z(i.x, i.y) : 0); a.chains?.forEach(c => c.p = null); }
  async body(m) { // a model out of the same parts as the hero, made once
    const G = this.G, k = m.key; if (G.models[k]) return true;
    return this.building[k] ||= (async () => { while (!G.hero3d) await new Promise(r => setTimeout(r, 80)); const H = G.hero3d; await H.load(); await H.look0?.(); const w = H.full(m.look); let set; try { set = H.sets.get(w.outfit) || await H.clothes(w.outfit); } catch { w.outfit = 'warden'; set = H.sets.get('warden') || await H.clothes('warden'); } G.models[k] = H.merge(w, set, { lamp: !!m.lamp, staff: !!m.lamp, name: k }); return true; })().catch(e => { fault('the look of ' + k, e); return false; }).finally(() => { delete this.building[k]; });
  }
  other(m) { NAMES[m.key] = m.name; return this.body(m); }
  person(m) { // puts them among the people of the game
    const G = this.G, i = m.info, k = m.key; if (G.people[k] || !G.models[k]) return; const a = new Actor(G.models[k], i.scale, .62); Object.assign(a, { kb: V(), want: V(), r: .42, home: { x: i.x, y: i.y, yaw: i.yaw || 0 }, who: k, info: i }); if (m.carry) a.carry = G.a.carry; a.shade = G.fx.decal('shade', 0, 0, .6, { c: [.06, .03, .12, .30], fade: .01 }); a.feel?.(m.act.mood || 'calm'); G.S.add(a.root); G.people[k] = a; this.home(a, i); const here = i.zone === G.W.zone && !this.hidden.has(k); a.away = !here; a.root.visible = a.shade.m.visible = here;
    const P = G.ui.pics; if (P?.big && !P.big[k]) safe('faces', { f() { const q = face(G, k, { scale: i.scale }); if (q) { P[k] = q.small; P.big[k] = q.big; } } }, 'f');
  }
  // for a scene: the same person as somebody who can walk and sit. Their own figure is put away meanwhile
  stand(K, id, x, y, o = {}) {
    const G = this.G, m = MASTERS[id], k = m.key, show = on => { const p = G.people[k]; if (!p) return; const here = on && m.info.zone === G.W.zone; p.away = !here; p.root.visible = p.shade.m.visible = here; }; this.hidden.add(k); show(0); K.end(() => { this.hidden.delete(k); show(1); });
    const a = K.who(k, x, y, { scale: m.scale, name: m.name, who: k, yaw: AT[id].yaw, z: this.zof(AT[id].zone, [x, y]), ...o, carry: undefined }); if (m.carry && o.carry !== 0) a.carry = G.a.carry; if (o.lamp === 0) for (const b of ['wp', 'lt']) if (a.ix[b] !== undefined) a.bones[a.ix[b]].scale.setScalar(.001); return a;
  }
  z(id) { return this.zof(AT[id].zone, [AT[id].x, AT[id].y]); }
  zof(zone, [x, y]) { const W = this.G.W; return W.zone === zone ? W.z(x, y) : 0; }
  yawTo(a, b) { const A = Array.isArray(a) ? { x: a[0], y: a[1] } : a, B = Array.isArray(b) ? { x: b[0], y: b[1] } : b; return yawTo(A.x - B.x, A.y - B.y); }
  // ---------- talking ----------
  talk(id) { const Q = this.G.quests, k = MASTERS[id].key, plain = () => this.small(id), L = Q?.matters(k) || []; if (L.length) Q.speak(k, plain, L); else plain(); }
  small(id, who) { const G = this.G, m = MASTERS[id], L = this.lesson(id) ? LESSONS[id].small : this.tale(id, '_2')?.state === 'done' ? m.late : m.small, w = L[m.n++ % L.length]; G.ui.dialog(w.map(t => [m.key, t]), null, G, who || G.people[m.key]); }
  // ---------- the tales ----------
  tales(m) {
    const M = this, id = m.id, at = AT[id], who = m.key, me = L => L.map(([w, t]) => [w === 'me' ? who : w, t]), S = SCENES[id], h = p => at.zone === 'land' ? {} : { z: M.zof(at.zone, p) }, door = (label, f) => (q, add) => add(at.hatch[0], at.hatch[1] - .8, 2.1, label, () => f(q));
    const base = { zone: at.zone, enter: (q, K) => M.dress(id, q, K), tick: (q, dt, K) => M.glow(id, dt, K) };
    const A = {
      id: 'master_' + id, name: TRIALS[id].name, kind: 'master', label: `The trial of the ${CALLINGS[id].name}`, over: m.title, who, zone: at.zone, where: m.where, about: m.about, why: m.why, open: G => m.open(G.save) && !M.lesson(id),
      before: { ...base, use: door('Look down', q => q.say([['ara', m.below]])) }, offer: (q, yes) => q.say(me(m.offer), [[m.yes, yes], [m.no, () => q.say(m.nope.map(t => [who, t]))]]),
      steps: [
        { id: 'trial', text: () => M.G.W.zone === 'well' ? `${m.name} is waiting above.` : m.task, done: m.done, at: () => ({ zone: at.zone, x: at.hatch[0], y: at.hatch[1] - 1.2, ...h(at.hatch), to: 'The way down' }), ...base, talk: { [who]: q => q.say(m.hint.map(t => [who, t])) }, use: door('Climb down', () => M.down(id)) },
        { id: 'back', text: `Tell ${m.name} about it.`, done: '', quiet: 1, at: () => ({ zone: at.zone, x: at.x, y: at.y, ...h([at.x, at.y]), to: m.name }), ...base, talk: { [who]: q => q.say(me(m.back(M.data[id] || {})), [[m.bye, () => M.pay(id, q)]]) } }],
      after: { ...base, use: door('Climb down again', () => M.down(id)) }, end: m.end,
    };
    const B = { id: `master_${id}_2`, name: S.name, kind: 'master', who, zone: at.zone, needs: [who], where: m.where, about: S.about, why: 'Has something to tell you.', open: G => { const d = G.save.quests?.['master_' + id]; return !!d?.done && ((G.save.time || 0) - (d.when || 0) > 900 || G.save.stage > (d.stage ?? 99)); }, offer: (q, yes) => q.say(me(S.offer), [[S.yes, yes], [S.no, () => { }]]), steps: S.steps(M).map(s => ({ zone: at.zone, ...s })), after: { zone: at.zone, ...S.after(M) }, end: S.end };
    return [A, B, LESSONS[id].tale(M, m)];
  }
  pay(id, q) {
    const G = this.G, m = MASTERS[id], had = G.save.own.includes(m.pay); q.keep({ when: Math.round(G.save.time || 0), stage: G.save.stage }); q.end({ title: TRIALS[id].title, coins: had ? 260 : 60, xp: 160 + 30 * G.save.lvl, ...(had ? { path: 1 } : { weapon: m.pay }) }); G.after(had ? 5 : 7.4, () => G.ui.toast(`Your title: ${m.title}`, 'quest'));
  }
  // ---------- the way down, and what stands round it ----------
  dress(id, q, K) {
    const G = this.G, at = AT[id], [x, y] = at.hatch, m = MASTERS[id], z = K.hz = this.zof(at.zone, at.hatch); K.put('m_hatch', x, y, { z }); for (const s of [-1, 1]) { K.block(x + s * .5, y + .2, .72); for (const v of [-.55, .4]) K.block(x + s * 1.9, y + v, .62); } if (id === 'breaker') this.hammer(K, this.tale(id, '_2')?.state === 'done' ? 0 : 5); K.bare = [[x, y, 2.62, 1.32]]; if (this.tale(id, '_2')?.state !== 'taken' && at.post) this.pole(K, id);
    if (!G.save.own.includes(m.pay) && G.armory) { const [rx, ry] = at.rack, rz = this.zof(at.zone, at.rack), g = G.armory.figure(m.pay), len = { staff: 2.3, bow: 1.7, chain: 1.3, great: 2.1 }[WEAPON[m.pay].kind] || 1.5; K.put('m_rack', rx, ry, { z: rz, s: 1.15, r: .5 }); K.bare.push([rx, ry, .85, .55]); g.scale.setScalar(1.6); g.position.set(rx, ry + .02, rz + len * .5 + .12); g.rotation.set(-.16, 0, 0); K.root.add(g); K.arm = g; }
    const f = G.W.places[at.zone]?.f; if (f?.nav) { f.grid(); f.ways?.clear(); } // the arrow leads round it
  }
  pole(K, id) { const a = AT[id]; K.put('m_post', ...a.post, { z: this.zof(a.zone, a.post), r: .3 }); }
  // no grass and no flower grows through what stands here. Grass comes and goes in pieces while the hero walks, and cut grass grows again, so this looks again now and then
  bald(K, dt) {
    const G = this.G, W = G.W, L = K.bare; if (!L || (K.bt = (K.bt || 0) - dt) > 0) return; K.bn = (K.bn || 0) + 1; K.bt = K.bn < 45 ? 0 : .25; /* at first in every frame: the grass comes in just after the hero does */ const p = G.focus, soft = G.items?.things?.soft?.(); for (const r of L) { const [cx, cy, w, h] = r; if (hyp(cx - p.x, cy - p.y) > 30) continue;
      for (let j = Math.floor((cy - h - .65) / 9); j <= Math.floor((cy + h + .65) / 9); j++) for (let i = Math.floor((cx - w - .7) / 9); i <= Math.floor((cx + w + .7) / 9); i++) /* a tuft reaches wide */ { const g = W.grass?.get(`${i}|${j}`)?.geometry.attributes, A = g?.iPos?.array, C = g?.iTint; if (!A || !C) continue; let any = 0; for (let k = 0, B = C.array; k < C.count; k++) if (B[k * 4 + 3] > 0 && Math.abs(A[k * 4] - cx) < w + .7 && Math.abs(A[k * 4 + 1] - cy) < h + .65) { B[k * 4 + 3] = 0; any = 1; } if (any) C.needsUpdate = true; }
      const y0 = cy - h - .75, y1 = cy + h + .1; if (!r.done && soft) { r.done = 1; for (let j = Math.floor(y0 / 4); j <= Math.floor(y1 / 4); j++) for (let i = Math.floor((cx - w) / 4); i <= Math.floor((cx + w) / 4); i++) for (const e of soft.get(i * 4096 + j) || []) if (Math.abs(e.x - cx) < w && e.y > y0 && e.y < y1) { e.off = 1; const A = e.m.instanceMatrix; for (let u = 0; u < 12; u++) A.array[e.i * 16 + u] = 0; A.needsUpdate = true; } } }
  }
  // the creatures of the land keep away from these people
  peace() { const G = this.G; for (const m of Object.values(MASTERS)) { const p = this.place(m.id); if (!p || p.zone !== G.W.zone) continue; const L = [[p.x, p.y], ...(p === AT[m.id] ? [p.hatch, ...(p.places || [])] : [])]; for (const f of [...G.foes]) if (!f.prop && !f.boss && f !== G.bossFoe && f.home && L.some(([x, y]) => hyp(f.home.x - x, f.home.y - y) < 10)) G.remove(f); } }
  // Ansel's coal keeps the dark of the night land away: round Ansel and the hatch, and later round the stove
  warmth() {
    const G = this.G, W = G.W, P = W.zone === 'night' && W.place; if (!P) return; const a = AT.bearer, s = G.save.quests?.master_bearer_2, q = s?.done && a.places[s.spot || 0], ox = P.ox || 0; P.warm = (P.warm || []).filter(w => !w.master);
    for (const [x, y, r] of [[a.x, a.y, 5.2], [...a.hatch, 4.6], ...(q ? [[...q, 6]] : [])]) P.warm.push(Object.assign([x - ox, y, r], { master: 1 }));
  }
  glow(id, dt, K) { this.bald(K, dt); if (id === 'bearer') { const a = AT.bearer, G = this.G; if (hyp(G.a.pos.x - a.x, G.a.pos.y - a.y) < 22 && !this.hidden.has('ansel')) { G.lights.push({ x: a.x, y: a.y - .3, z: (K.hz || 0) + 1.1, r: 6.2 + .3 * Math.sin(G.time * 5.3), c: [1, .60, .30], i: .8 }); G.fx.halo(a.x, a.y - .5, (K.hz || 0) + 1.15, .5, [1, .55, .22], .5, 2); } } const G = this.G, [x, y] = AT[id].hatch, z = K.hz || 0; if (K.arm && !K.arm.userData.done) G.armory?.fill(K.arm); this.birds(K, dt); if (hyp(G.a.pos.x - x, G.a.pos.y - y) > 20) return; const c = { warden: [1, .70, .34], dancer: [.56, .88, .78], hunter: [1, .62, .30], keeper: [.62, .78, 1], breaker: [1, .74, .44], bearer: [.60, .80, 1] }[id]; G.lights.push({ x, y: y + .3, z: z + .7, r: 4.2, c, i: .7 }); G.fx.halo(x, y + .25, z + .25, .9, c, .35 + .06 * Math.sin(G.time * 1.7), .4); }
  // ---------- small things for the scenes ----------
  door(K, x, y, open = false) { const z = this.zof('keep', [x, y]), a = open ? 1 : 0; K.put('m_shed', x, y, { z, s: 1.12 }); for (const s of [-.72, 0, .72]) K.block(x + s, y + .32, .55); const g = K.put('m_leaf', x - .60, y - .10, { z: z + .12, s: 1.1 }); g.rotation.z = -1.9 * a; return { g, open: a, a }; }
  doors(K, dt) { for (const d of K.D || []) if (d.a !== d.open) { d.a = clamp(d.a + Math.sign(d.open - d.a) * dt * .9); d.g.rotation.z = -1.9 * d.a * d.a * (3 - 2 * d.a); } }
  arrow(K, x, y, z, yaw) { return K.put('m_arrow', x, y, { z, yaw }); }
  hammer(K, eggs, home) { // Brunna's hammer stands on the end of its handle, and somebody lives on it
    const G = this.G, [x, y] = AT.breaker.hammer, z = this.zof('rise', [x, y]), g = G.armory?.figure('great_quarry'); if (g) { g.scale.setScalar(1.75); g.position.set(x, y, z + 1.45); g.rotation.set(.05, .06, .5); K.root.add(g); K.ham = g; } K.block(x, y, .4); K.nest = [x, y, z + 2.72]; K.B = []; pack('life').then(p => { if (K.root.parent && p.finch_fly) this.wrens(K, p, eggs, home); }).catch(e => console.warn('birds', e?.message));
  }
  wrens(K, p, n, home) {
    const G = this.G, P = G.W.mats.plain, mesh = g => { const m = new T.Mesh(g.geo, P); m.layers.enable(1); return m; }, [x, y, z] = K.nest;
    const sit = (i, big) => { const g = new T.Group(), s = big ? 1.05 : .72; g.add(mesh(p.finch_sit)); const h = mesh(p.finch_head); h.position.set(0, -.112, .372); g.add(h); g.scale.setScalar(s); g.position.set(x + (big ? .30 : (i - 2) * .16), y - .06 + .05 * (i % 2), z); g.rotation.z = (i - 2) * .5; K.root.add(g); return { g, s, x: g.position.x, y: g.position.y, z, t: 0, st: 'sit', seed: i * 1.7 }; };
    for (let i = 0; i < n; i++) K.B.push(sit(i)); if (home || n) K.B.push(sit(5, 1));
    K.fly = i => { const b = K.B[i]; if (b?.st !== 'sit') return; b.st = 'fly'; b.t = 0; const g = new T.Group(); g.add(mesh(p.finch_fly)); b.w = ['finch_wL', 'finch_wR'].map((k, i) => { const w = mesh(p[k]); w.position.set(i ? -.052 : .052, -.052, .037); g.add(w); return w; }); g.scale.setScalar(b.s); K.root.add(g); K.root.remove(b.g); b.g = g; };
  }
  birds(K, dt) {
    const t = this.G.time; for (const b of K.B || []) { b.t += dt; const p = b.g.position; if (b.st === 'sit') { p.z = b.z + (Math.sin(t * 2.3 + b.seed * 3) > .86 ? .05 * Math.abs(Math.sin(t * 16)) : 0); b.g.rotation.z += (Math.sin(t * .7 + b.seed) * .8 - b.g.rotation.z) * dt * 3; } else if (b.t < 7) { const u = b.t, a = b.seed + u * 1.1, r = .4 + u * .75, dip = u < .7 ? -.9 * Math.sin(u / .7 * PI) : 0; p.set(b.x + Math.cos(a) * r - .3, b.y + Math.sin(a) * r * .8, b.z + dip + Math.max(0, u - .6) * .85); b.g.rotation.z = a + PI; const f = Math.sin(t * 34 + b.seed) * .9; b.w[0].rotation.y = -f; b.w[1].rotation.y = f; } else b.g.visible = false; }
  }
  // ---------- lending ----------
  lend(id) { // the hero takes the weapon of the trial: an own one if there is one, else the master's
    const G = this.G, s = G.save, kind = CALLINGS[id].arm; if (this.lent) return; if (s.arms.includes(kind)) { this.lent = { arm: s.arm }; if (s.arm !== kind) G.wield(kind); return; }
    const n = nameOf(START[id]); this.lent = { arm: s.arm, kind, model: s.model[kind], had: s.own.filter(o => WEAPON[o]?.kind === kind) }; s.arms = [...s.arms, kind]; s.model[kind] = n; G.arms?.model(kind, n); G.wield(kind);
  }
  strip(s) { const l = this.lent; if (!l) return; const got = l.kind && s.own.find(o => WEAPON[o]?.kind === l.kind && !l.had.includes(o)); if (got) s.model[l.kind] = nameOf(got); /* one was given to the hero meanwhile */ else if (l.kind) { s.arms = s.arms.filter(k => k !== l.kind); if (l.model === undefined) delete s.model[l.kind]; else s.model[l.kind] = l.model; } s.arm = s.arms.includes(l.arm) ? l.arm : 'staff'; }
  giveBack() { const G = this.G, s = G.save, l = this.lent; if (!l) return; const now = s.arm; this.strip(s); const to = s.arm; this.lent = null; if (to !== now) { s.arm = now; G.wield(to); s.arm = to; } }
  down(id) {
    const G = this.G, kind = CALLINGS[id].arm; if (this.going) return; if (G.foes.some(f => !f.dead && !f.prop && f.dist < 7 && !['sleep', 'idle', 'home', 'prop', 'dead'].includes(f.st))) { G.ui.toast('Not while something is hunting you'); G.snd.play('no'); return; } if (!G.well) { G.ui.toast('The hatch does not move yet. Try again in a moment'); return; }
    if (G.arms && !G.arms.has(kind)) G.arms.model(kind, G.save.arms.includes(kind) ? G.save.model[kind] : nameOf(START[id])); this.going = { id, t: 0 };
  }
  start(id) {
    const G = this.G, m = MASTERS[id], R = TRIALS[id], at = AT[id], own = G.save.arms.includes(CALLINGS[id].arm); let k = null, t0 = 0; this.lend(id);
    const ok = G.well.visit({ id, name: R.name, title: R.title, about: m.about, tune: R.tune, spec: { ...R.spec, n: clamp((G.save.lvl || 1) - 4, 0, 16) | 0 }, back: { zone: at.zone, x: at.hatch[0], y: at.hatch[1] - 1.9, yaw: 0 }, again: R.again, make: F => { t0 = G.time; return k = R.make(F); },
      pack: on => { if (!this.lent) return; const s = G.save; if (on) { this.kept = { arms: s.arms, model: { ...s.model }, arm: s.arm }; this.strip(s); } else if (this.kept) { Object.assign(s, this.kept); this.kept = null; } },
      left: (won, same) => { if (!same) { this.lent = null; return; } this.giveBack(); if (!won) return; const d = this.data[id] ||= {}, sec = Math.round(G.time - t0); for (const n of ['touched', 'shots', 'lost']) d[n] = k?.[n]?.() || 0; if (!d.best || sec < d.best) { if (d.best) this.news = `Your best time so far: ${sec} seconds`; d.best = sec; } this.won = id; } });
    if (!ok) { this.giveBack(); return; } if (!own) G.ui.toast(`${m.name} lends you a weapon: ${WEAPON[START[id]].name}`, CALLINGS[id].arm);
  }
  // ---------- every frame ----------
  clear() { const G = this.G, s = G.save; if (s !== this.save) { this.save = s; this.won = this.going = this.news = this.stay = this.lent = this.kept = null; } if (G.W.zone !== this.was) { this.was = G.W.zone; this.stay = null; } this.set(); }
  tick(dt) { for (const k of this.hidden) { const p = this.G.people[k]; if (p && !p.away) { p.away = true; p.root.visible = false; if (p.shade) p.shade.m.visible = false; } } /* the game shows everybody again when a place is entered */
    const G = this.G, z = G.W.zone; if (!G.playing) return; if (this.visit !== G.visit || this.call !== G.save.calling) { this.visit = G.visit; this.call = G.save.calling; this.set(); this.look(); this.peace(); this.warmth(); }
    if (this.going) { const g = this.going, k = CALLINGS[g.id].arm; g.t += dt; if (!G.arms || G.arms.has(k)) { this.going = null; this.start(g.id); } else if (g.t > 9) { this.going = null; G.ui.toast('The weapon is not ready yet. Try again in a moment'); } }
    if (this.won && z !== 'well' && !G.going && !G.well?.busy) { const t = this.tale(this.won); this.won = null; if (t?.step?.id === 'trial') t.go('back'); if (this.news) G.ui.toast(this.news, 'quest'); this.news = null; }
  }
  look() { const G = this.G; for (const m of Object.values(MASTERS)) if (m.info.zone === G.W.zone && !G.people[m.key]) this.body(m).then(ok => { if (ok) this.person(m); }); }
}
let M = null;
export function init(G) { M = G.masters = new Masters(G); }
export const tick = (G, dt) => M?.tick(dt), clear = () => { try { M?.clear(); } catch (e) { fault('masters', e); } };

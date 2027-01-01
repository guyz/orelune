// Her own boat on the page: how she goes aboard, steers and lands, other boats beside her, the weather out there. It came over from the agents' game, where a server said what happens. Here say() at the end decides that.
// The water is painted in sea/water.js, the boats in sea/boats.js, the people on deck in sea/deck.js, the harbours in sea/harbour.js.
// The Slow Reef uses: { on, mine, steering, at, boats, seen, arm, solid, kick(id, dx, dy, k), hand(id), throw9(secs) }
import * as T from '../../../vendor/three.module.js';
import { U } from '../../look.js';
import { fault, part } from '../../safe.js';
import { MOOD, PLACE } from '../../game.js';
import { waiting } from '../../wait.js';
import { LEAN } from '../../shelf.js';
import { PUFF } from '../../fx.js';
import { SEA, seaBed } from './lands/sea_plan.js';
import { KINDS, PORTS } from './sea/plan.js';
import { Fleet } from './sea/boats.js';
import { Harbours } from './sea/harbour.js';
import { lane, path, along } from './sea/lane.js';
import { weather, SKY9, swellZ, waterOf } from './sea/water.js';
import { Rain } from './sea/rain.js';
import { Shore } from './sea/lights.js';
import { boatVoices } from './sea/voice.js';
import { start, stop } from './sea/moves.js';
const { sin, cos, min, max, abs, hypot, PI } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), wrap = a => Math.atan2(sin(a), cos(a)), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), yawTo = (x, y) => Math.atan2(x, -y), LINES = ['barge', 'ferry', 'tideboat'];
const FAR = LEAN ? 15.5 : 17.5, COAST = ['hulls', 'tithe', 'ebb', 'sea'];
export class Sea {
  constructor(G) {
    this.G = G; this.boats = new Map(); this.spot9 = new Map(); this.info = null; this.on = false; this.mine = null; this.as = ''; this.steering = 0; this.arm = null; this.solid = null; this.armT = -1; this.course = 0; this.cruise = 0; this.vel = V(); this.turnV = 0; this.busy = 0; this.wind = [1.2, .45]; this.storm = 0; this.me9 = { id: 'me', a: G.a, to: { x: 0, y: 0 }, s: '' };
    this.F = new Fleet(G); this.ready = this.F.ready().catch(e => { fault('boats', e); }); this.H = new Harbours(this); this.rain = new Rain(G); this.hook();
  }
  get seen() { return this.F.seen.map(s => ({ id: s.id, x: s.x + s.ox, y: s.y + s.oy, yaw: s.yaw, v: s.v, kind: s.kind, me: s === this.mine, len: s.len, beam: s.beam })); }
  get at() { const r = this.on && this.boats.get(this.mine?.id); return r && r.state === 'quay' ? r.port : null; } get row() { return this.mine && this.boats.get(this.mine.id); }
  // ---------- small hooks into the game, none of them does anything while the user is ashore ----------
  hook() {
    for (const t of ['keydown', 'pointerdown']) addEventListener(t, e => { if (!e.repeat && (this.land9 || this.wait9 || this.rise)) this.hurry(); }, true);
    const G = this.G, S = this, W = G.W, player = G.player; G.player = function (dt) {
      if (!S.on || this.film) return player.call(this, dt); const I = this.inp, q = { x: I.x, y: I.y, roll: I.roll, attack: I.attack, sprint: I.sprint }; I.x = I.y = 0; I.roll = I.attack = I.flask = I.sprint = false; I.skill = null; const a = this.a, shift = Object.getOwnPropertyDescriptor(this, 'shift'); part('helm', () => S.sail(dt, q)); if (!S.on) return player.call(this, dt);
      part('on deck', () => S.stand(dt)); if (!S.on) return player.call(this, dt); this.shift = () => {}; a.hop = null; a.act = null; if (S.rise) a.sat = 0; else { a.sat = 1; a.vel.set(0, 0, 0); a.want.set(0, 0, 0); } try { player.call(this, dt); } finally { if (shift) Object.defineProperty(this, 'shift', shift); else delete this.shift; I.x = q.x; I.y = q.y; I.sprint = q.sprint; }
    };
    const update = G.update; G.update = function (...a) { const r = update.apply(this, a); part('sea', () => S.tick(Math.min(a[0], .05))); return r; };
    const hides = W.hides.bind(W); W.hides = (x, y, z) => S.on && !G.film && !S.rise && !(S.mine?.set < .12 && W.zone === 'ebb') || S.H.hides(x, y) || hides(x, y, z); // sails and rigging open round the user
    const settle = G.settle?.bind(G); if (settle) G.settle = () => { settle(); if (S.on && !G.film && S.mine) U.uCut.value[0].z *= S.mine.K.swap ? .50 : .70, U.uFt.value.x += S.mine.K.swap ? 0 : .72; }; // the opening is only as large as the user, and it leaves the wheel standing
    const light = G.light?.bind(G); if (light) G.light = () => { light(); const H = MOOD.hour, n9 = W.zone === 'sea' ? clamp((.5 - H.dim) / .25) : 0; S.dark9 = n9; SKY9.uni.uMoon.value = COAST.includes(W.zone) ? clamp((.5 - H.dim) / .25) * (1 - S.storm) : 0; if (n9 > 0) { H.dim = H.dim * (1 + .62 * n9); H.vig = H.vig * (1 - .55 * n9); } /* over open water the night is brighter than between houses */ const s = S.storm * (COAST.includes(W.zone) ? 1 : 0) * (1 - .72 * clamp(H.lamp || 0)); if (s > .02) { H.lit = H.lit.map((v, i) => v * lerp(1, [.60, .66, .74][i], s)); H.shd = H.shd.map((v, i) => v * lerp(1, [.80, .86, .92][i], s)); H.vig = H.vig + .16 * s; H.lamp = Math.min(1.2, H.lamp + .35 * s); } };
    const b = this.btn = document.createElement('button'); b.className = 'sea-off9 off'; b.textContent = 'Go ashore'; b.addEventListener('click', e => { e.stopPropagation(); this.leave(); }); document.querySelector('#hud')?.append(b); if (!document.querySelector('link[href$="sea.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./sea/sea.css', import.meta.url).href; document.head.append(l); }
  }
  // the weapon stays on the back while the hands are on the ropes
  bare(on) { const A = this.G.arms; if (!A) return; if (on && !this.show0) { this.show0 = Object.hasOwn(A, 'show') ? [A.show] : []; A.show = () => 'none'; } else if (!on && this.show0) { if (this.show0.length) A.show = this.show0[0]; else delete A.show; this.show0 = null; } }
  hear(m) { if (m.t === 'aboard') return this.board(m.boat, m.as); if (m.t === 'ashore') return this.ashore(m); if (m.t === 'cast') return this.cast(m); }
  // where a boat sails that somebody else steers
  place([id, x, y, yaw, v]) { const p = this.spot9.get(id); this.spot9.set(id, { x, y, yaw, v, t: this.G.time }); const s = this.F.get(id); if (s && !(s === this.mine && this.steering)) { if (!s.aim || !p) s.aim = { x, y, yaw, v }; else Object.assign(s.aim, { x, y, yaw, v }); } }
  // ---------- aboard and ashore ----------
  async board(id, as) {
    const G = this.G, r = this.boats.get(id); if (!r) return; this.as = as; await this.ready; const s = this.F.get(id) || this.show(r); if (!s) return; if (r.state === 'sea' || r.state === 'anchor') { const q = this.spot9.get(id) || { x: PORTS[r.port].mouth[0], y: PORTS[r.port].mouth[1], yaw: PORTS[r.port].mouth[2], v: 0 }; await this.pass('sea', q.x, q.y, q.yaw, () => { this.join(s); Object.assign(s, { x: q.x, y: q.y, yaw: q.yaw, yaw0: q.yaw, v: q.v, aim: null, play: null }); this.crew(s, r); this.helm(r.captain === 'me' && !r.to ? 1 : 0); }); return; }
    if (this.hop9 || this.on && this.mine === s) return; this.crew(s, r); const a = G.a, i = max(0, s.crew.indexOf('me')), q = this.F.ok && this.F.deck.place(s, i), l = q ? hypot(q.x - a.pos.x, q.y - a.pos.y) : 99, on = () => { this.hop9 = 0; this.hopOn = null; if (G.W.zone === PORTS[r.port]?.zone) { this.join(s); this.crew(s, r); } }; this.hop9 = 1; this.hopOn = on; if (l < 9 && this.H.gang(s)) { this.hopT = 1e9; this.join(s); this.crew(s, r); this.climb(s, 0, () => { this.hop9 = 0; this.hopOn = null; this.me9.new7 = s.id; }); return; }
    if (l < 7.5) { a.act = null; a.yaw = yawTo(q.x - a.pos.x, q.y - a.pos.y); G.snd.play('hop') || G.snd.play('step'); G.hop(a, q.x, q.y, { z: q.floor, h: .55, dur: clamp(.30 + l * .06, .38, .72), land: () => { G.snd.play('woodstep') || G.snd.play('step'); s.jolt += .10; on(); } }); this.hopT = G.time; } else await this.pass(G.W.zone, a.pos.x, a.pos.y, a.yaw, on);
  }
  join(s) { const a = this.G.a; this.F.L.set(s.id, s); /* the change of land may have given it back */ if (this.mine && this.mine !== s) this.mine.me = 0; this.mine = s; s.me = 1; s.play = null; this.on = true; this.bare(1); a.act = null; this.me9.a = a; this.me9.new7 = null; this.zoom0 ??= this.G.zoomT; document.body.classList.add('aboard9'); }
  off() { const a = this.G.a; this.on = false; this.helm(0); this.offT = this.G.time; if (this.mine) this.mine.me = 0; this.mine = null; this.arm = null; this.rise = null; this.bare(0); a.grips = null; a.sat = 0; a.floorZ = undefined; this.me9.held9 = 0; stop(this.me9); this.me9.new7 = null; if (this.zoom0) { this.G.zoomT = this.zoom0; this.zoom0 = null; } document.body.classList.remove('aboard9', 'quiet9', 'arm9'); this.arm8 = false; this.quiet = false; }
  leave() { const r = this.row; if (r && r.state === 'quay' && !this.land9 && !this.rise) this.say({ d: 'ashore', boat: r.id }); }
  async ashore(m) {
    const G = this.G, P = PORTS[m.port], z = P.zone, yaw = m.why === 'left' ? 0 : PI; if (m.why === 'wreck' || m.why === 'washed') { G.snd.play('splash') || G.snd.play('wetstep'); this.G.shake?.(.4); } if (this.on && this.mine && (m.why === 'left' && z === G.W.zone || m.why === 'landed' && COAST.includes(z) && this.boats.get(this.mine.id))) { this.land9 = { i: max(0, this.mine.crew.indexOf('me')), s: this.mine, m, t: 0, t0: G.time, fast: m.why === 'left' ? 1 : 0 }; if (m.why === 'left') return; await this.alongside(m, P, z); return; } if (z === G.W.zone && m.why === 'left') { this.off(); const a = G.a; a.pos.set(m.x, m.y, G.W.z(m.x, m.y)); a.yaw = yaw; a.legs?.reset(); a.chains?.forEach(c => { c.p = null; }); G.snd.play('land'); return; }
    const s = this.mine; await this.pass(z, m.x, m.y, yaw, () => { this.off(); if (s) { s.aim = null; s.play = null; } this.sync(1); });
    if (m.why === 'landed') { G.snd.play('bell_high', .4); G.ui.title?.(big9(P.name), 'You go ashore'); } else if (m.why === 'washed') G.ui.toast('The water throws you on the shingle');
  }
  // ---------- coming alongside, as one sees it: the sail comes down, the rope goes over the post, one step onto the quay. A key or a tap shortens it ----------
  async alongside(m, P, z) {
    const G = this.G, s = this.land9.s; this.helm(0); G.snd.play('bell_high', .4); await this.pass(z, P.quay[0], P.quay[1], PI, () => {
      const r = this.boats.get(s.id); if (!r || !this.on) return; r.state = 'quay'; r.port = m.port; const w = this.way(r, m.port, 0), l0 = w.S.at(-1)[0] - 11; w.a = along(w.S, l0); s.aim = null; s.anchor = 0; this.anchor9 = 0; Object.assign(s, { x: w.a[0], y: w.a[1], yaw: w.a[2], yaw0: w.a[2], v: 6, sail: 1, set: 1, ox: 0, oy: 0, turned: w.turned }); s.play = { t: 0, dur: 2.5, near: 1, a: w.a, b: w.b, S: w.S, l0, out: 0 }; G.focus.set(w.b[0], w.b[1] + 1.5, G.focus.z); G.zoomT = min(G.zoomT, 15); this.sync(1); G.after(.5, () => G.snd.play('saildown', .7) || G.snd.play('swing', .3)); });
    if (this.land9) this.land9.t0 = G.time;
  }
  // the way into a berth. Where the boat lies with its length along a stage it comes in bow first, at a wall it slides in beside it
  clear9(r, port = r.port) { if (r.berth < 0 || LINES.includes(r.id)) return 0; const L = PORTS[port].berths, [x, y] = L[r.berth % L.length], one = L.filter(q => abs(q[0] - x) < 1 && q[1] !== y); return one.some(q => q[1] > y && q[1] - y < 12) && !one.some(q => q[1] < y && y - q[1] < 12) ? 1.7 : 0; }
  way(r, port, out) {
    const P = PORTS[port], q = this.berth(r, port), [x, y0, yaw] = q, stage = cos(yaw) > .7, y = y0 - (stage ? this.clear9(r, port) : 0), key = LINES.includes(r.id) ? r.id : r.berth % P.berths.length; let sd = 1, m = 99; for (const j of P.jetty.map(q => q[0])) if (abs(j - x) < m) { m = abs(j - x); sd = Math.sign(x - j) || 1; }
    const south = stage && [...this.boats.values()].some(o => o !== r && o.id !== r.id && o.port === port && o.state === 'quay' && !LINES.includes(o.id) && (b => abs(b[0] - x) < 1 && b[1] < y0 - 1)(this.berth(o, port))), S = path(lane(port, key, r.kind, [x, y, yaw], south, port === 'coast' && x > 3920 ? -1 : sd, out)); return { S, a: along(S, 0), b: along(S, S.at(-1)[0]), turned: stage ? 1 : 0 };
  }
  // from the deck onto the stones, or onto the stage beside the boat
  step9() {
    if (this.rise) return; if (this.on && this.H.gang(this.land9.s)) { const { s, m } = this.land9; this.land9 = null; this.climb(s, 1, () => { this.off(); if (m.why === 'landed') this.G.ui.title?.(big9(PORTS[m.port].name), 'You go ashore'); }); return; }
    const G = this.G, a = G.a, { s, m } = this.land9, at = a.pos.clone(), e = this.H.shore(at.x, at.y) || [m.x, m.y], l = hypot(e[0] - at.x, e[1] - at.y); this.land9 = null; this.off(); if (l > 8) { this.pass(G.W.zone, m.x, m.y, PI, () => G.ui.title?.(big9(PORTS[m.port]?.name || ''), 'You go ashore')); return; }
    a.pos.copy(at); a.act = null; a.yaw = yawTo(e[0] - at.x, e[1] - at.y); a.legs?.reset(); a.chains?.forEach(c => { c.p = null; }); G.snd.play('hop') || G.snd.play('step'); s.jolt -= .08; G.hop(a, e[0], e[1], { h: .55, dur: clamp(.30 + l * .06, .38, .75), land: () => { G.snd.play('land', .6); if (m.why === 'landed') G.ui.title?.(big9(PORTS[m.port].name), 'You go ashore'); } });
  }
  // low water: the deck lies deep below the stage. She walks to the ladder, climbs it with hands and feet and walks on. up: from the boat to the stage
  climb(s, up, fn) { const a = this.G.a; a.act = null; a.grips = null; a.held9 = 0; stop(this.me9); this.me9.do9 = null; this.rise = { s, up, fn, i: 0, t: 0, t0: this.G.time, z: 0, via: 0 }; }
  climbing(dt) {
    const q = this.rise, G = this.G, a = G.a, s = q.s, g = this.H.gang(s), drop = () => { stop(this.me9); a.grips = null; a.held9 = 0; }, end = () => { this.rise = null; drop(); a.vel.set(0, 0, 0); a.floorZ = undefined; q.fn(); }; if (!g || s.play || (q.t += dt) > 11) return end(); if (q.fast) dt *= 2.6; const [nx, ny] = g.n, L = g.head.clone().sub(g.foot), Z = g.head.z;
    const two = .6 * (L.length() + .8) / 4 * L.z / L.length(), at = (z, o) => o.copy(L).multiplyScalar(min((z - g.foot.z) / L.z, 1 + .55 / L.z)).add(g.foot);
    const go = (x, y, z) => { const dx = x - a.pos.x, dy = y - a.pos.y, l = hypot(dx, dy) || 1e-6, v = 2.5, st = min(l, v * dt); a.pos.x += dx / l * st; a.pos.y += dy / l * st; a.pos.z = z; a.floorZ = z; a.vel.set(dx / l * v, dy / l * v, 0); a.want.copy(a.vel); if (l > .15) a.yaw += wrap(yawTo(dx, dy) - a.yaw) * (1 - Math.exp(-13 * dt)); return l - st < .04; };
    const hang = z => { const k = clamp((z - g.foot.z) / L.z); a.pos.set(g.foot.x + L.x * k - nx * .24, g.foot.y + L.y * k - ny * .24, z); a.floorZ = z; a.vel.set(0, 0, 0); a.want.set(0, 0, 0); a.yaw += wrap(yawTo(nx, ny) - a.yaw) * (1 - Math.exp(-16 * dt)); const u = (z - g.foot.z) / two, m = this.me9.a.ges?.now; if (m?.name === 'deck_climb') m.t = ((u % 1 + 1) % 1) * m.dur; this.F.deck.rung(a, u, z, two, at); }, grab = () => { start(this.me9, 'deck_climb', null, { loop: 1, exact: 1 }); }, tap = () => { q.r = (q.r || 0) + dt; if (q.r > .24) { q.r = 0; G.snd.play('woodstep', .5) || G.snd.play('step', .5); } };
    if (q.up) {
      if (q.i === 0) { if (go(g.foot.x - nx * .24, g.foot.y - ny * .24, g.foot.z)) { q.i = 1; q.z = g.foot.z; grab(); } }
      else if (q.i === 1) { q.z += 1.2 * dt; hang(min(q.z, Z)); tap(); if (q.z >= Z) { q.i = 2; drop(); } }
      else if (go(g.head.x + nx * .95, g.head.y + ny * .95, Z)) end();
    } else {
      if (q.i === 0) { const via = !q.via && g.y0 !== null && a.pos.y > g.y0 + .3; if (via ? go(g.ex + nx * .8, g.y0, Z) && (q.via = 1) && 0 : go(g.head.x + nx * .30, g.head.y + ny * .30, Z)) { q.i = 1; q.z = Z; q.r = 0; } }
      else if (q.i === 1) { a.vel.set(0, 0, 0); a.want.set(0, 0, 0); const d = wrap(yawTo(nx, ny) - a.yaw); a.yaw += d * (1 - Math.exp(-14 * dt)); if (abs(d) < .35) { q.i = 2; grab(); } }
      else if (q.i === 2) { q.z -= 1.5 * dt; const k = clamp((Z - q.z) / .35), x = a.pos.x, y = a.pos.y; hang(max(q.z, g.foot.z)); if (k < 1) { a.pos.x = lerp(x, a.pos.x, .25 + .75 * k); a.pos.y = lerp(y, a.pos.y, .25 + .75 * k); } tap(); if (q.z <= g.foot.z) { q.i = 3; drop(); s.jolt += .06; } }
      else { const p = this.F.deck.place(s, max(0, s.crew.indexOf('me')), this.tmp9 ||= {}); if (go(p.x, p.y, p.floor)) end(); }
    }
  }
  hurry() { const G = this.G, q = this.land9, w = this.wait9; if (this.rise) { if (G.time - this.rise.t0 > .35) this.rise.fast = 1; return; } if (this.busy) return; if (q && !q.fast && G.time - q.t0 > .35) { q.fast = 1; if (q.s.play) q.s.play.t = max(q.s.play.t, q.s.play.dur - .02); } else if (w && w.t < 2.3) w.t = 0; }
  // dark, the other land, light again
  async pass(zone, x, y, yaw, fn) {
    const G = this.G; this.busy = (this.busy || 0) + 1; G.going = G.waits = true; G.fadeT = 1; try { const t = performance.now(); while (G.fade < .95 && performance.now() - t < 1500) await new Promise(r => setTimeout(r, 25)); /* on a slow line the first way to an island takes a while: then the lantern says so, as on every other way */ await waiting((async () => { await this.ready; if (zone !== 'land' && zone !== G.W.zone) await G.ready(zone); })(), PLACE[zone] || '', () => G.share?.(zone)); if (zone !== G.W.zone) try { G.enter(zone, x, y, yaw, true); } catch (e) { if (G.W.zone !== zone) throw e; fault('coming to ' + zone, e); } else { G.a.pos.set(x, y, G.W.z(x, y)); G.focus.set(x, y, G.a.pos.z + .6); G.a.yaw = yaw; } fn?.(); await new Promise(r => setTimeout(r, 120)); } catch (e) { fault('way over the sea', e); G.ui.toast('The way over the sea is closed for now'); } finally { G.fadeT = 0; G.going = G.waits = false; this.busy--; }
  }
  cast(m) {
    const s = this.F.get(m.id), G = this.G, r = this.boats.get(m.id), me = this.on && this.mine?.id === m.id; if (r) { r.state = 'sea'; r.to = m.to; } if (s && PORTS[m.port]?.zone === G.W.zone) { const b = this.berth(r, m.port), w = this.way(r, m.port, 1); if (LINES.includes(m.id)) this.H.sailed = G.time + 75; s.play = { t: 0, dur: 11, a: w.a, b: w.b, S: w.S, l0: 0, out: 1, back: w.turned, wait: s === this.mine ? 0 : 14 }; s.turned = 0; s.sail = 1; if (near9(G, b, 26)) { G.snd.play('ropeoff') || G.snd.play('hook_rock', .4); G.snd.play('sailup', .8) || G.snd.play('swing', .3); } }
    if (!me) return; this.castT = G.time; const steer = this.as === 'captain' && !m.to; this.wait9 = { t: 2.8, fn: () => { if (!this.on) return; const q = { x: m.x, y: m.y, yaw: m.yaw }; this.pass('sea', q.x, q.y, q.yaw, () => { const s = this.mine; if (!s) return; Object.assign(s, { x: q.x, y: q.y, yaw: q.yaw, yaw0: q.yaw, v: 2, aim: null, play: null }); this.vel.set(sin(q.yaw) * 2, -cos(q.yaw) * 2, 0); this.course = q.yaw; this.cruise = 1; if (steer) this.helm(1); else { const p = this.spot9.get(s.id); if (p && G.time - p.t < 2) s.aim = { ...p }; } if (steer && !this.tip) { this.tip = 1; G.after(1.2, () => G.ui.toast('Point where you want to sail. Point back to stop.')); } }); } };
  }
  // ---------- which boat is shown where ----------
  berth(r, port = r.port) { const P = PORTS[port]; return LINES.includes(r.id) || r.berth < 0 ? P.line2?.[r.id] || P.line : P.berths[r.berth % P.berths.length]; }
  here(r) { const z = this.G.W.zone; if (r.state === 'sea' || r.state === 'anchor') return z === 'sea' || this.F.get(r.id)?.play ? 1 : 0; return r.state === 'quay' && PORTS[r.port]?.zone === z ? 1 : 0; }
  show(r) {
    const [x, y, yaw] = r.state === 'quay' ? this.berth(r) : (q => q ? [q.x, q.y, q.yaw] : PORTS[r.port]?.mouth || [8100, 0, 0])(this.spot9.get(r.id)); const s = this.F.put({ id: r.id, kind: r.kind, name: r.name, colour: r.colour, eye: r.eye }); if (s.first === undefined) { s.first = 1; Object.assign(s, { x, y, yaw, yaw0: yaw }); if (r.state === 'quay') s.sail = s.set = 0; else { s.sail = s.set = 1; const q = this.spot9.get(r.id); if (q) s.aim = { ...q }; } } return s;
  }
  // her own boat: she steers, and whoever comes along holds the rope of the sail
  crew(s, r) { const L = r.on.map(id => id); if (r.id === 'own' && this.mates) L.push(...this.mates()); s.crew = L.slice(0, s.K.seats.length); }
  sync(now) {
    const G = this.G, F = this.F; if (!F.ok) return; for (const r of this.boats.values()) { if (!this.here(r)) { const s = F.get(r.id); if (s && s !== this.mine) F.take(r.id); continue; } const s = this.show(r); s.state = r.state; s.cargo = r.cargo || []; s.colour = r.colour; s.name = r.name; if (this.land9?.s !== s) this.crew(s, r); if (s.play) continue; if (r.state === 'quay') { let [x, y, yaw] = this.berth(r); if (s.turned) { yaw = wrap(yaw + PI); y -= this.clear9(r); } if (now || hypot(s.x - x, s.y - y) > .05) Object.assign(s, { x, y, yaw, yaw0: yaw }); s.v = 0; s.aim = null; s.sail = 0; } else if (!(s === this.mine && this.steering)) { s.anchor = r.state === 'anchor'; s.sail = r.state === 'anchor' ? 0 : 1; } } F.deck?.tidy();
  }
  // ---------- at the helm ----------
  helm(on) { if (!!this.steering === !!on) return; this.steering = on ? 1 : 0; const s = this.mine; if (!s) return; if (on) { s.aim = null; this.course = s.yaw; this.cruise = s.v > 1 ? 1 : 0; this.vel.set(sin(s.yaw) * s.v, -cos(s.yaw) * s.v, 0); this.turnV = 0; } else { this.anchor9 = 0; s.sail = 1; s.anchor = 0; } }
  sail(dt, q) {
    const s = this.mine, G = this.G; if (!s) return this.off(); if (q.roll && this.at && !this.land9 && !this.rise) { this.leave(); return; } s.windYaw = this.wind[0]; if (this.arm) this.aim9(dt, q); if (!this.steering || this.busy || s.play) { if (!s.play) { s.rud = damp(s.rud, clamp(s.yawV * 1.2, -1, 1), 3, dt); s.fresh = 0; } return; }
    const K = s.K, m = min(1, hypot(q.x, q.y)), yaw0 = s.yaw, W = waterOf('sea'); let to = this.cruise ? .85 : 0, brake = 0; if (m > .22) { const want = yawTo(q.x, q.y), d = wrap(want - s.yaw); this.idle = 0; if (abs(d) > 2.35 && s.v > 1.3) { brake = 1; this.cruise = 0; to = 0; } else { this.course = want; this.cruise = 1; to = .45 + .55 * m; } if (this.anchor9) { this.anchor9 = 0; this.say({ d: 'anchor', on: 0 }); G.snd.play('chain', .5) || G.snd.play('hook_rock', .4); } } else this.idle = (this.idle || 0) + dt;
    const d = wrap(this.course - s.yaw), rud = brake || !this.cruise && s.v < .4 ? 0 : clamp(d * 1.7 - this.turnV * .5, -1, 1); s.rud = damp(s.rud, rud, 3.4, dt); const bite = .30 + .70 * clamp(s.v / 3.2); this.turnV = damp(this.turnV, s.rud * K.turn * bite, 2.3, dt); s.yaw = wrap(s.yaw + this.turnV * dt);
    // the wind: fastest with the wind from the side, slow against it, and nobody is ever stuck
    const [wy, wk] = this.wind, c = cos(wrap(wy - s.yaw)), pull = lerp(.64, 1, clamp((c + .85) / .95)) * (c > .8 ? .92 : 1) * (.66 + .34 * clamp(wk * 1.3)), top = K.top * pull * to * (.72 + .28 * (this.row?.hull ?? 100) / 100); s.sail = brake ? 0 : to > .01 ? .55 + .45 * min(1, to) : 0; s.v = s.v < top ? s.v + (top - s.v) * (1 - Math.exp(-dt / K.slow)) + dt * .15 : damp(s.v, top, brake ? .95 : .42, dt); if (s.v < .02) s.v = 0;
    // the hull slides on a little in the old direction, and the wind sets it aside
    const f = V(sin(s.yaw), -cos(s.yaw)), lee = .16 * wk * abs(sin(wrap(wy - s.yaw))) * (s.set > .2 ? 1 : .5); this.vel.x = damp(this.vel.x, f.x * s.v, 1.9, dt); this.vel.y = damp(this.vel.y, f.y * s.v, 1.9, dt); let x = s.x + (this.vel.x + sin(wy) * lee) * dt, y = s.y + (this.vel.y - cos(wy) * lee) * dt;
    if (W) { // ground, rocks and what others put in the way
      let nx = 0, ny = 0, deep = 0, turn = 0; const need = K.draft + .12, at = this.at9 ||= {}, G9 = (a, b) => max(W.at(a, b, at).g, seaBed(a, b)); /* the drawn bed runs on under the rocks, the plan knows the true one */ for (const [u, w] of [[.98, 0], [.62, .72], [.62, -.72], [0, 1], [0, -1], [-.92, .7], [-.92, -.7]]) { const px = x + f.x * u * K.len / 2 - f.y * w * K.beam / 2, py = y + f.y * u * K.len / 2 + f.x * w * K.beam / 2, pen = need - (W.wet - G9(px, py)); let gx = 0, gy = 0, p = 0; if (pen > 0) { gx = G9(px - .6, py) - G9(px + .6, py); gy = G9(px, py - .6) - G9(px, py + .6); p = min(1.2, pen); } for (const c of this.solid || []) { const dx = px - c.x, dy = py - c.y, l = hypot(dx, dy) || .01, o = c.r + .3 - l; if (o > 0) { gx = dx / l; gy = dy / l; p = max(p, min(1.4, o)); } } if (p > 0) { const l = hypot(gx, gy) || 1; nx += gx / l * p; ny += gy / l * p; deep = max(deep, p); turn += (f.x * gy - f.y * gx) / l * u * p; } }
      // other boats give way softly: two hulls lie side by side but never in each other
      for (const o of this.F.seen) if (o !== s && !o.play) { const fo = [sin(o.yaw), -cos(o.yaw)]; for (const u of [-.32, .08, .42]) { const px = x + f.x * u * K.len, py = y + f.y * u * K.len, e = clamp((px - o.x) * fo[0] + (py - o.y) * fo[1], -o.K.len * .38, o.K.len * .38), dx = px - o.x - fo[0] * e, dy = py - o.y - fo[1] * e, l = hypot(dx, dy) || .01, n = (K.beam + o.K.beam) * .5 + .35 - l; if (n > 0) { const k = (1 - Math.exp(-dt * 5)) * min(1, n); x += dx / l * k; y += dy / l * k; this.vel.x += dx / l * k * 1.2; this.vel.y += dy / l * k * 1.2; if (n > .3 && this.vel.length() > .8 && G.time - (this.nudgeT || -9) > 2.5) { this.nudgeT = G.time; G.snd.play('hullcreak', .4); s.jolt += .12 * (dx * f.y - dy * f.x > 0 ? 1 : -1); } } } }
      const [bx0, by0, bx1, by1] = [7812, -140, 8388, 140]; if (x < bx0 || x > bx1 || y < by0 || y > by1) { nx += x < bx0 ? 1 : x > bx1 ? -1 : 0; ny += y < by0 ? 1 : y > by1 ? -1 : 0; deep = max(deep, .4); if (G.time - (this.edgeT || -9) > 8) { this.edgeT = G.time; G.ui.toast('Nothing but open water lies out there'); } }
      // wedged between two rocks: after a moment the boat is poled back the way it came, and may turn meanwhile
      const T9 = this.trail9 ||= [], e9 = T9[T9.length - 1]; if (e9 && hypot(e9[0] - s.x, e9[1] - s.y) > 14) { T9.length = 0; this.pole9 = 0; }
      if (this.pole9 > 0 && T9.length) { const e = T9[T9.length - 1], dx = e[0] - s.x, dy = e[1] - s.y, l = hypot(dx, dy), n = min(l, 1.5 * dt); if (l < .2) T9.pop(); else { x = s.x + dx / l * n; y = s.y + dy / l * n; this.pole9 -= n; } s.yaw = wrap(s.yaw + clamp(d, -1, 1) * K.turn * .6 * dt); this.vel.set(0, 0, 0); s.v = 0; deep = 0; }
      else { this.pole9 = 0; if (!deep) { this.pin9 = 0; if (!T9.length || hypot(T9[T9.length - 1][0] - x, T9[T9.length - 1][1] - y) > .7) { T9.push([x, y]); if (T9.length > 14) T9.shift(); } } else if (s.v < .55 && this.cruise && (this.pin9 = (this.pin9 || 0) + dt) > .9) { this.pin9 = 0; this.pole9 = 4.5; } }
      if (deep > 0) { const l = hypot(nx, ny) || 1; nx /= l; ny /= l; const vn = this.vel.x * nx + this.vel.y * ny, step = min(.55, deep * .75) * (1 - Math.exp(-dt * 14)) * 3; x += nx * step; y += ny * step; if (vn < 0) { this.vel.x -= nx * vn * 1.18; this.vel.y -= ny * vn * 1.18; s.v = max(0, this.vel.x * f.x + this.vel.y * f.y) * (1 - .5 * dt); } this.turnV += clamp(turn, -1, 1) * dt * 4.5; this.bump(s, -vn, nx, ny, x, y); } else this.rub = 0;
    }
    s.x = x; s.y = y; s.anchor = this.anchor9; if (s.yaw !== yaw0 || s.v) s.fresh = 0;
    // whoever lies still for a while drops the anchor, and the others aboard can fish
    if (s.v < .35 && this.idle > 4 && !this.anchor9 && !this.arm && !G.fightT) { this.anchor9 = 1; this.say({ d: 'anchor', on: 1 }); G.snd.play('chain', .5) || G.snd.play('hook_rock', .4); this.F.splash(s.x + f.x * K.len * .45, s.y + f.y * K.len * .45, .35, 10, .8); }
    if ((this.pt -= dt) < 0) { this.pt = .25; this.say({ d: 'pos', x: +s.x.toFixed(2), y: +s.y.toFixed(2), yaw: +s.yaw.toFixed(3), v: +s.v.toFixed(2) }); }
  }
  bump(s, v, nx, ny, x, y) {
    const G = this.G, t = G.time; if (v > 1.2 && t - (this.hitT || -9) > 1) { this.hitT = t; this.say({ d: 'hit', v: +v.toFixed(1) }); const side = nx * cos(s.yaw) + ny * sin(s.yaw); s.jolt += side * v * .35; s.dip = (s.dip || 0) + .04 * v; G.shake?.(min(.55, .08 * v)); G.snd.play('hullsmash', min(1, .25 + v * .1)) || G.snd.play('land', .8); this.F.splash(x - nx * s.beam * .6, y - ny * s.beam * .6, .5, 18, min(1.6, .5 + v * .16)); }
    else if (v > .15 && (this.rub = (this.rub || 0) + 1) % 26 === 1) { G.snd.play('hullcreak', .4) || G.snd.play('step', .3); this.F.splash(x - nx * s.beam * .6, y - ny * s.beam * .6, .4, 5, .5); }
  }
  fix(m) { const s = this.mine; if (!s || !this.steering) return; const d = hypot(m.x - s.x, m.y - s.y); if (d > .4) { s.ox += s.x - m.x; s.oy += s.y - m.y; if (d > 12) s.ox = s.oy = 0; } s.x = m.x; s.y = m.y; s.v *= .5; this.vel.multiplyScalar(.4); }
  // the throw of the harpoon: held as long as the button is down
  aim9(dt, q) { const G = this.G, A = this.arm, s = this.mine, down = G.holdAttack || q.attack; let x = sin(s.yaw), y = -cos(s.yaw); if (G.time - (G.mouse?.t ?? -9) < 2.5 && !G.touch?.on) { const p = this.under(G.mouse.x, G.mouse.y), dx = p.x - s.x, dy = p.y - s.y, l = hypot(dx, dy) || 1; x = dx / l; y = dy / l; } else { const B = this.solid?.[0]; if (B) { const l = hypot(B.x - s.x, B.y - s.y) || 1; x = (B.x - s.x) / l; y = (B.y - s.y) / l; } } if (down) { this.armT = max(0, this.armT) + dt; A.hold?.(this.armT, x, y); } else if (this.armT >= 0) { const t = this.armT; this.armT = -1; A.let?.(t, x, y); } }
  under(mx, my) { const G = this.G, c = G.cam, p = V(mx / innerWidth * 2 - 1, 1 - my / innerHeight * 2, -1).unproject(c), d = V(0, 0, -1).transformDirection(c.matrixWorld), k = (.6 - p.z) / d.z; return p.addScaledVector(d, k); }
  stand(dt) { const s = this.mine, r = this.row, i = this.land9?.i ?? max(0, s.crew.indexOf('me')); this.F.deck.dt = 0; s.move(dt, this.G); s.fresh = 1; this.F.deck.dt = dt; if (this.rise) this.climbing(dt); else this.F.deck.lead(s, i, this.G.a, this.me9, dt); void r; const a = this.G.a; a.look.set(0, 0, 0); a.lookW = 0; }
  // ---------- for the others ----------
  kick(id, dx, dy, k) { const s = this.F.get(id); if (!s) return; s.ovx += dx * k * 7; s.ovy += dy * k * 7; s.jolt += (dx * cos(s.yaw) + dy * sin(s.yaw)) * k * 1.6; s.dip = (s.dip || 0) + .10 * k; if (s === this.mine) { this.vel.x += dx * k * 3; this.vel.y += dy * k * 3; } }
  hand(id) { const s = id ? this.F.get(id) : this.mine; if (!s) return null; const p = s === this.mine && (s.crew[0] === 'me' || !id) ? this.me9 : typeof s.crew[0] === 'object' ? s.crew[0] : this.G.folks?.get(s.crew[0]), a = p?.a; if (!a || !a.root.visible || !a.fingers) return s.at(0, 0, s.K.floor + 1.6, V()); return a.shown('grip' + (p.hand9 || 'R'), null, V()).clone(); }
  throw9(secs = .6) { const p = this.me9; p.throw9 = secs; p.do9 = null; try { p.a.ges?.play('deck_throw', { tag: 'toil', in: 22 }); } catch { /* the boat keeps its course anyway */ } }
  overboard(m) { const s = this.F.get(m.id), G = this.G; if (!s || !s.shown) return; s.jolt += .9; s.dip = (s.dip || 0) + .08; const p = s.at(s.beam * .7 * (s.side || 1), 0, .5); this.F.splash(p.x, p.y, .5, 26, 1.5); if (s === this.mine) { G.shake?.(.5); G.snd.play('wave', 1) || G.snd.play('reefslam', .4); } }
  wreck(m) { const s = this.F.get(m.id), G = this.G; if (!s) return; s.sinkT = 0; for (let i = 0; i < 4; i++) G.after(i * .35, () => this.F.splash(s.x + (i - 1.5) * 1.4, s.y, .4, 20, 1.4)); if (s === this.mine) { G.shake?.(.8); G.snd.play('hullsmash', 1); } }
  // ---------- what the use key does on deck ----------
  spots(add) {
    const G = this.G, s = this.mine; if (!this.on || !s || this.busy || G.film || this.land9 || this.wait9) return; const a = G.a.pos, put = (t, f) => add(a.x, a.y, 4, t, f, null); this.idle9 = 0; if (this.steering && !this.arm) {
      let b = null, bd = 10.5; for (const d of this.F.drift.values()) { const l = hypot(d.x - s.x, d.y - s.y); if (l < bd) { bd = l; b = d; } } if (b) return put(`Fish out ${b.n > 1 ? b.n + ' ' : ''}${WORD[b.what] || b.what}`, () => this.haul(b)); for (const k in PORTS) { if (k === 'land') continue; const M = PORTS[k].mouth; if (hypot(M[0] - s.x, M[1] - s.y) < 15.5 && !(k === this.row?.port && G.time - this.castT < 9)) return put(`Land in ${PORTS[k].name}`, () => { this.say({ d: 'land', at: k }); G.snd.play('bell_high', .5); }); }
    } if (this.arm) return; if (this.at) return put('Cast off', () => this.say({ d: 'cast', boat: this.mine.id })); this.idle9 = 1;
  }
  haul(d) { const G = this.G, s = this.mine; this.say({ d: 'haul', id: d.id }); try { G.a.ges?.play('lift', { tag: 'say' }); } catch { /* fine */ } G.snd.play('wetstep', .8); this.F.splash(d.x, d.y, .35, 10, .7); void s; }
  // ---------- what is decided here ----------
  say(m) {
    const G = this.G, r = this.boats.get(m.boat) || this.row; if (!r) return; if (m.d === 'ashore') { const [x, y] = PORTS[r.port].quay; r.on = []; r.captain = null; this.hear({ t: 'ashore', port: r.port, x, y, why: 'left' }); this.told?.('left', r.port); }
    else if (m.d === 'cast') { const [x, y, yaw] = PORTS[r.port].mouth; this.hear({ t: 'cast', id: r.id, port: r.port, to: null, x, y, yaw }); this.told?.('cast', r.port); }
    else if (m.d === 'land') { const P = PORTS[m.at], M = P.mouth, s = this.mine; if (!s || hypot(M[0] - s.x, M[1] - s.y) > 17) return; Object.assign(r, { port: m.at, state: 'quay', on: [], captain: null, hull: 100 }); this.hear({ t: 'ashore', port: m.at, x: P.quay[0], y: P.quay[1], why: 'landed' }); this.told?.('land', m.at); }
    else if (m.d === 'hit') r.hull = max(55, r.hull - m.v * 2.2); else if (m.d === 'anchor') r.state = m.on ? 'anchor' : 'sea'; else if (m.d === 'haul') { const d = this.F.drift.get(m.id); if (!d) return; this.F.drift.delete(m.id); this.told?.('haul', d); }
  }
  // ---------- every picture ----------
  tick(dt) {
    this.dt9 = dt; if (this.on && this.mine && this.G.W.zone !== 'sea' && !this.G.film && !this.G.cine) { const G = this.G, m = this.mine, q = (1 - Math.exp(-5.2 * dt)) * .8; G.focus.x += (m.x - G.a.pos.x) * q; G.focus.y += (m.y + .5 - G.a.pos.y) * q; } /* at the quay the whole boat is in the picture */
    const G = this.G, F = this.F, z = G.W.zone, coast = COAST.includes(z) || z === 'coast' && !this.on && this.boats.size > 0; this.sweep(dt, coast && z !== 'coast'); if (z !== this.zone9) { this.zone9 = z; this.H.came(z); this.st = 0; } if (!coast) { if (this.on && z !== 'inside' && !this.busy) this.off(); return; } if (!F.ok) return;
    if ((this.st = (this.st || 0) - dt) < 0) { this.st = .3; this.sync(); if (this.on || PORTS[z] && near9(G, PORTS[z].quay, 34)) part('boat sounds', () => boatVoices(G)); } { const w = this.wait9, q = this.land9; if (w && (w.t -= dt) <= 0) { this.wait9 = null; w.fn(); } if (q && !this.busy && !q.s.play && (q.t += dt) > (q.fast ? 0 : .55)) part('ashore', () => this.step9()); if (this.hop9 && G.time - (this.hopT ?? 1e9) > 1.5) { this.hopT = 1e9; this.hopOn?.(); } /* the step was cut short: aboard is aboard */ }
    for (const s of F.L.values()) { const p = s.play; if (p && !(p.near && s === this.mine && this.busy) && !this.turn9(s, p, dt)) { if ((p.t += dt) >= p.dur) { s.play = null; if (p.out && s !== this.mine) { s.away = 0; if (z !== 'sea') F.take(s.id); } else { Object.assign(s, { x: p.b[0], y: p.b[1], yaw: p.b[2], v: 0 }); if (!p.out) { s.tieK = 0; if (near9(G, p.b, 26)) G.snd.play('ropeon', .7) || G.snd.play('hook_rock', .4); } } } else this.glide(s, p, dt); } if (s.sinkT !== undefined) { s.sinkT += dt; s.sink = min(4, s.sinkT * .7); s.jolt += dt * .5; if (s.sinkT > 5) { s.sinkT = undefined; s.sink = 0; if (s !== this.mine) F.take(s.id); } } }
    if (this.on && this.mine) { const s = this.mine; if (z === 'sea') { const P = G.W.place; if (P && !Object.hasOwn(P, 'view9')) { P.view9 = 1; const old = P.view?.bind(P); P.view = (g, x, y) => { const m = this.on && this.mine; if (!m) return old ? old(g, x, y) : [x, y]; const l = clamp(m.v, 0, 9) * .55; const X = m.x + sin(m.yaw) * (l + 1), Y = m.y - cos(m.yaw) * (l * .8 + .6) + .9; if (!old) return [X, Y]; const q = old(g, X, Y), k = m.view9 = damp(m.view9 ?? 0, clamp(.25 - cos(m.yaw) * 1.6), 1.1, this.dt9 || .016); return [X + (q[0] - X) * k, Math.min(146, Y + (q[1] - Y) * k)]; }; /* the shore only draws the eye while one sails toward it */ } if (this.zoomed !== s) { this.zoomed = s; G.zoomT = FAR; } } } else this.zoomed = null;
    F.told = 1; F.tick(dt); this.H.tick(dt); part('coast lights', () => (this.shore9 ||= new Shore(G, F.group)).tick(dt, this.dark9 || 0, this.storm)); this.rain.tick(dt, this.storm); const quiet = !!(this.on && this.idle9 && this.steering && this.mine?.v > .8); if (quiet !== this.quiet) document.body.classList.toggle('quiet9', this.quiet = quiet); if (!!this.arm !== !!this.arm8) document.body.classList.toggle('arm9', this.arm8 = !!this.arm); const at = !!(this.on && this.at && !this.busy && !this.mine?.play && !this.land9 && !this.rise); if (at !== this.btnOn) { this.btnOn = at; this.btn.classList.toggle('off', !at); }
  }
  // a boat comes in or goes out, as one sees it from the quay: it swings round slowly and the sail goes up or down
  glide(s, p, dt) {
    const u = clamp(p.t / p.dur), e = p.out ? u * u * (1.5 - .5 * u) : 1 - (1 - u) ** 2, X = s.x, Y = s.y, D = p.S.at(-1)[0], [x, y, yaw] = along(p.S, p.l0 + (D - p.l0) * e), d = max(dt, .001), v = ((x - X) * sin(yaw) - (y - Y) * cos(yaw)) / d; s.x = x; s.y = y; s.yaw = yaw; s.v = damp(s.v, clamp(v, -1.2, 7), 5, dt); s.sail = p.out ? clamp((u - (p.back ? .10 : 0)) * 3) : clamp((.62 - u) * 2.6); s.rud = damp(s.rud, clamp(s.yawV * 1.6, -1, 1), 3, dt);
  }
  // two boats never move in the harbour at once: the second one waits outside, or at its berth, until the first is out of the way
  turn9(s, p, dt) { if (!p.wait || p.t > 0) return false; p.wait = max(0, p.wait - dt); for (const o of this.F.L.values()) { const q = o.play; if (o !== s && q?.S && (q.t > 0 || q.wait < p.wait) && q.t < q.dur * (q.out ? .72 : .92)) return true; } return false; }
  // wind, rain and what one hears of it
  sweep(dt, coast) {
    const G = this.G, st = this.sky === 'storm' ? 1 : 0; this.storm = damp(this.storm, st, .22, dt); const [y, k] = this.wind, gust = .07 * sin(G.time * .23) + .05 * sin(G.time * .61 + 2); weather(dt, y + .10 * sin(G.time * .11), clamp(k + gust * k, .05, 1), this.storm); if (!coast) { if (this.wet9) { this.wet9 = 0; G.snd.weather?.(0, 0); } return; } this.wet9 = 1; if ((this.wt = (this.wt || 0) - dt) < 0) { this.wt = .4; if (this.storm > .03 || G.W.zone === 'sea') G.snd.weather?.(this.storm * .9, clamp(k * .5 + this.storm * .6), 'light'); if (G.W.zone === 'sea') part('sea sound', () => G.snd.bed?.({ surf: .45 + .3 * this.storm, wind: .3 + .5 * k, gale: this.storm * .8 })); } if (this.mine && G.W.zone === 'sea' && Math.random() < dt * (.10 + .03 * this.mine.v)) G.snd.play('hullcreak', .16 + .1 * this.storm);
  }
}
const big9 = n => n.replace(/^the /, 'The '), near9 = (G, b, r) => hypot(G.a.pos.x - b[0], G.a.pos.y - b[1]) < r, WORD = { box: 'a box that has lost its ship', lamp: 'a box of lamps', wool: 'a bale of wool' };

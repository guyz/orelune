// The fight against the Slow Reef from her own boat. reef_rules.js decides, reef.js shows, and here stand the others: Merrit and Tansin come to look for a boat, and bring theirs.
// Out here her health is the health of the boat: every blow that hits it takes a part of hers. When nothing is left the swell carries her out of its water, and she can try again.
import { folksOf } from '../../folks.js';
import { seaBed } from '../lands/sea_plan.js';
import { Reef } from './reef.js';
import { Rules, round } from './reef_rules.js';
import { Hush } from './hush.js';
import { LAIR } from '../index.js';
const hyp = Math.hypot, later = s => new Promise(r => setTimeout(r, s * 1000)), yawTo = (x, y) => Math.atan2(x, -y), WAKES = 27, AWAY = 92;
const BOATS = [{ id: 'reef_a', kind: 'cutter', name: 'Lot Ninety', colour: 3, on: ['merrit', 'hanno'], k: .75 }, { id: 'reef_b', kind: 'skiff', name: 'Yours Truly', colour: 0, on: ['tansin', 'birte'], k: .6 }];
const HELP = { tansin: { role: 'blade' }, hanno: { role: 'mend' }, birte: { role: 'blade' } }, wet = (x, y) => seaBed(x, y) < -1.4;
// moves a boat out of a round place, gently at its edge and quickly from its middle
const push = (m, x, y, r, dt) => { let dx = m.x - x, dy = m.y - y; const l = hyp(dx, dy), deep = r - l; if (deep <= 0) return; if (l < .4) { dx = Math.sin(m.yaw); dy = -Math.cos(m.yaw); } const k = Math.min(deep, dt * (1 + deep * 5)) / (l < .4 ? 1 : l); if (wet(m.x + dx * k, m.y + dy * k)) { m.x += dx * k; m.y += dy * k; } };
export class ReefFight {
  constructor(G, part) { this.G = G; this.part = part; this.sea = part.sea; this.done = null; this.L = []; }
  get tries() { return this.part?.w?.tried?.reef || 0; }
  async start() {
    const G = this.G, S = this.sea, F9 = folksOf(G), m = S.mine, [X, Y] = LAIR, here = () => { if (this.off || G.W.zone !== 'sea' || !S.on) throw new Error('she has gone before it began'); }; for (const k in HELP) F9.add(k, HELP[k]); this.from = { x: m.x, y: m.y, yaw: m.yaw }; await S.ready;
    const R = this.rules = new Rules({ x: X, y: Y, tries: this.tries, on: (w, d) => this['on_' + w]?.(d) }), a0 = Math.atan2(m.y - Y, m.x - X); this.show = await Reef.make(G, { t: 'seabeast', state: 'near', x: X, y: Y, yaw: a0 + 2.2, life: 1 }, { sea: S, strike: h => R.strike(h) }); if (this.off) { this.show.free(); this.show = null; } here(); this.from = this.clear(a0); G.save.hp = G.maxHp; this.hush = new Hush(G, this.part, () => 'Throw the harpoon at the head and the paddles of the Slow Reef. Steer out of the rings'); this.on = 1;
    this.bodies(F9).catch(e => console.error('reef crews', e)); // the others come a little later, and nobody has to wait for them
  }
  // open water to begin again from, as near as can be to where she came from, with nothing between it and the animal
  clear(a0) { const [X, Y] = LAIR; for (let i = 0; i < 40; i++) { const a = a0 + (i + 1 >> 1) * (i % 2 ? .16 : -.16), c = Math.cos(a), s = Math.sin(a); if ([30, 36, 41, 46, 50, 54].every(r => [-.14, 0, .14].every(b => wet(X + Math.cos(a + b) * r, Y + Math.sin(a + b) * r)))) return { x: X + c * 46, y: Y + s * 46, yaw: yawTo(-c, -s) }; } return this.from; }
  async bodies(F9) {
    const G = this.G, S = this.sea, [X, Y] = LAIR, ids = BOATS.flatMap(b => b.on); for (const k of ids) if (this.part.folk && HELP[k]) await this.part.folk.body(k); if (this.off) return; this.ids = ids; await Promise.race([F9.need(ids), later(12)]); if (this.off || !S.on) return; for (const k of ids) { const p = F9.get(k); if (p) p.fade = 1; /* the deck shows only whom it knows */ } const m = S.mine, a0 = Math.atan2(m.y - Y, m.x - X);
    BOATS.forEach((b, i) => { let q = null; for (let t = 0; t < 24 && !q; t++) { const a = a0 + (i ? -1 : 1) * (1.0 + t * .22), r = 44 - (t % 4) * 4, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r; if (wet(x, y) && hyp(x - m.x, y - m.y) > 24) q = { x, y }; } q ||= { x: X + Math.cos(a0 + 2 + i) * 20, y: Y + Math.sin(a0 + 2 + i) * 20 }; const o = { id: b.id, k: b.k, x: q.x, y: q.y, yaw: yawTo(X - q.x, Y - q.y), v: 3 }; this.L.push(o); S.boats.set(b.id, { ...b, eye: 0, state: 'sea', port: 'coast', berth: -1, captain: b.on[0], cargo: [], hull: 100 }); S.place([o.id, o.x, o.y, o.yaw, o.v]); }); S.sync(1);
  }
  get list() { const m = this.sea.mine; return [{ id: m.id, x: m.x + m.ox, y: m.y + m.oy, yaw: m.yaw, v: m.v }, ...this.L]; }
  // ---------- what the rules say ----------
  tell(o = {}) { const R = this.rules, A = R.aim; this.show?.hear({ t: 'seabeast', x: R.x, y: R.y, life: R.life, boats: this.list.map(b => b.id), state: R.state === 'near' ? 'near' : R.state === 'won' ? 'won' : 'fight', aim: A && { id: A.id, x: A.x, y: A.y, in: A.at - R.t }, ...o }); }
  on_wake() { this.tell(); } on_aim() { this.tell(); } on_won() { this.tell(); }
  on_hit({ id, k }) {
    const G = this.G, m = this.sea.mine; this.show.hear({ t: 'seahit', id }); if (id !== m.id) return; const s = G.save, was = s.hp; s.hp = Math.max(1, Math.round(G.maxHp * k)); G.ui.number?.(G.a.shown('head', G.a.pos.clone().set(0, 0, .3)), '-' + Math.max(1, Math.round(was - s.hp)), 'hurt'); G.ui.hurt?.(); G.snd.play('hurt', .7); G.a.flash = .6; if (!(this.part.w.tried?.hull)) { (this.part.w.tried ||= {}).hull = 1; G.ui.toast('That hit the hull. Out here your health is the health of the boat'); }
  }
  on_lost() { this.again(); }
  // ---------- each picture ----------
  tick(dt) {
    const G = this.G, S = this.sea, R = this.rules, V = this.show; if (!this.on || !V) return; this.hush.tick(R.state !== 'near'); if (R.state === 'won') this.hush.say('The Slow Reef goes down again'); else if (R.state === 'lost') this.hush.say('The swell carries your boat out of its water'); if (!S.on || !S.mine) return this.say(false); if (this.back) { V.tick(dt); return; } const m = S.mine, d = hyp(m.x - V.B.x, m.y - V.B.y); if (S.steering && V.blow && !(V.blow.done && V.t - V.rest > 3)) this.aside(m, dt); if (!V.tick(dt)) return this.say(this.rules.state === 'won');
    if (V.over) { this.sail(dt); return; } if (d > AWAY) return this.say(false); if (!this.called && d < 42 && this.L.length) { this.called = 1; this.part.shout?.('reef_up', id => G.folks.get(id)?.a); } if (R.state === 'fight') G.save.hp = Math.max(1, Math.round(G.maxHp * R.hull)); /* planks do not heal by themselves */ if (R.state === 'near' && d < WAKES && (this.wt = (this.wt || 0) + dt) > 3.2) R.wake();
    if (V.woke === undefined || V.t - V.woke > 2) R.tick(dt, this.list, m.id); this.sail(dt); if ((this.st = (this.st || 0) - dt) < 0 && !this.back) { this.st = .5; this.tell(); }
  }
  // where it comes up, the hill of water lifts her boat off its back, whichever way she has turned
  aside(m, dt) { const V = this.show, q = V.blow, B = V.B; if (V.over || V.under && !(q && !q.done && q.T - q.t < .5)) return; for (const [x, y, r] of [[B.x, B.y, 9.4], [B.x + Math.sin(B.yaw) * 8, B.y - Math.cos(B.yaw) * 8, 5.6]]) push(m, x, y, r, dt); }
  // the others. When it is over they sail toward the coast
  sail(dt) { const R = this.rules, B = this.show.B; if (this.show.over) for (const b of this.L) { b.v += (4 - b.v) * dt * .6; b.yaw += Math.atan2(Math.sin(HOME - b.yaw), Math.cos(HOME - b.yaw)) * dt * .5; b.x += Math.sin(b.yaw) * b.v * dt; b.y -= Math.cos(b.yaw) * b.v * dt; } else this.L.forEach((b, i) => { round(b, i, this.L.length, R, B, dt, wet); this.aside(b, dt); const m = this.sea.mine; push(b, m.x, m.y, b.k > .7 ? 9 : 7.5, dt); for (const o of this.L) if (o !== b) push(b, o.x, o.y, 9, dt); }); if ((this.pt = (this.pt || 0) - dt) < 0) { this.pt = .12; for (const b of this.L) this.sea.place([b.id, b.x, b.y, b.yaw, b.v]); } }
  // the boat can take no more: the swell carries her back to where she came from
  async again() {
    const G = this.G, S = this.sea, w = this.part.w, q = this.from; if (this.back) return; this.back = 1; w.tried ||= {}; w.tried.reef = (w.tried.reef || 0) + 1; G.store?.(); this.show.hear({ t: 'seabeast', state: 'gone', life: this.rules.life }); S.helm(0); S.overboard({ id: S.mine.id }); G.snd.play('fall'); G.slow = .7; await later(1.5); if (this.off) return;
    await S.pass('sea', q.x, q.y, q.yaw, () => { const s = S.mine; if (!s) return; Object.assign(s, { x: q.x, y: q.y, yaw: q.yaw, yaw0: q.yaw, v: 0, ox: 0, oy: 0, ovx: 0, ovy: 0, aim: null }); S.vel.set(0, 0, 0); S.helm(1); S.course = q.yaw; S.cruise = 0; G.save.hp = G.maxHp; }); if (this.off) return; G.ui.toast('The swell has carried you out of its water. Catch your breath, and try again'); this.say(false);
  }
  say(won) { if (this.told) return; this.told = 1; const f = this.done; if (typeof f === 'function') f(won); else this.stop(); }
  stop() {
    const G = this.G, S = this.sea, V = this.show; if (this.off && !V) return; this.off = 1; this.on = 0; this.show = null; this.hush?.free(); try { V?.free(); } catch (e) { console.error('reef', e); } G.save.hp = G.maxHp; if (S.on && !S.steering && !S.busy && S.mine && G.W.zone === 'sea') S.helm(1);
    const L = this.L, ids = this.ids, drop = () => { for (const b of L) { S.boats.delete(b.id); S.spot9.delete(b.id); S.F.take(b.id); } L.length = 0; S.F.deck?.tidy?.(); if (ids) { for (const k of ids) { const p = G.folks?.get(k); if (p) delete p.fade; } G.folks?.free(ids); } Reef.cold(); };
    // after a victory the others sail on until they are out of the picture
    if (!(this.rules?.state === 'won' && G.W.zone === 'sea' && L.length)) return drop(); let t = 0; const X = { tick: (g, dt) => { t += dt; for (const b of L) { b.yaw += Math.atan2(Math.sin(HOME - b.yaw), Math.cos(HOME - b.yaw)) * dt * .5; b.v = 4.5; b.x += Math.sin(b.yaw) * b.v * dt; b.y -= Math.cos(b.yaw) * b.v * dt; S.place([b.id, b.x, b.y, b.yaw, b.v]); } const p = G.a.pos; if (G.W.zone !== 'sea' || !S.on || t > 90 || L.every(b => hyp(b.x - p.x, b.y - p.y) > 40)) X.clear(); }, clear: () => { const E = G.extras, i = E.indexOf(X); if (i >= 0) { E.splice(i, 1); drop(); } } }; (G.extras ||= []).push(X);
  }
}
const HOME = Math.PI * .93; // north, where the coast lies

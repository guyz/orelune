// The Drowned Hall (notes/more.md): something eats the lamps of the mountain road. Captain Kestrin tells her in the village, the two wait at a round door in the cliff, behind it sleeps the Lamp Heron,
// and when it falls the lamps go back to their posts and the road to Old Hesk can be walked. The visit itself is in raid.js, the door and the lamps of the road in door.js, every spoken line in words.js.
import { EMBER, SOFT } from '../../fx.js';
import { Door, DOOR, FRONT, BY, POSTS } from './door.js';
import { Raid, WHO } from './raid.js';
import { OX, ZONE } from './hall.js';
import { NAME } from '../zones.js';
import { T } from './words.js';
import { talk } from '../../story.js';
const hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export class Part {
  static key = 'den'; static act = 'The Climb'; static before = 8;
  constructor(G, more) {
    this.G = G; this.more = more; this.zones = [ZONE]; this.door = new Door(G); const q = (text, to, spot, did, o = {}) => ({ text, to, at: () => this.spot(spot), did, ...o }), front = () => [DOOR.x, FRONT.y + .6];
    this.steps = [
      q('The lamps on the mountain road have gone out. Ask Captain Kestrin in the village.', 'Captain Kestrin', () => { const p = G.people.captain?.pos; return p ? [p.x, p.y] : [4.25, -.6]; }, 'Something eats the lamps', { who: 'captain' }),
      q('Meet Kestrin and Ilvy at the round door, in the cliff beside the mountain road.', 'The round door', () => { const p = G.people.captain?.pos; return p && this.out ? [p.x, p.y] : front(); }, 'The door is open', { who: 'captain' }),
      q(() => this.raid?.show?.F.over === 'won' ? 'The bird is dead. The lamps it swallowed find their own way out.' : this.raid?.on ? 'Break the iron on its legs, then strike while it lies in the water. In the dark, stand by a fire.' : this.s.lost ? 'The Lamp Heron has gone back to sleep, and it limps. Go in again through the round door.' : 'Go in through the round door and wake what sleeps there.', () => this.raid?.on ? 'The Lamp Heron' : 'The round door', () => this.raid?.on ? this.raid.goal() : front(), 'The lamps are free'),
      q('The lamps go back to their posts. Speak with Captain Kestrin in front of the round door.', 'Captain Kestrin', () => { const p = G.people.captain?.pos; return p && this.out ? [p.x, p.y] : front(); }, 'The mountain road is lit again', { who: 'captain', pay: '90 coins', coins: 90, xp: 150 }),
    ];
  }
  get s() { return this.more.of('den'); }
  get behind() { return this.G.save.stage > 8 || !!this.s.late; } // she has walked the mountain road already, so the chapter is only an offer
  get needed() { return this.G.save.stage === 14; } // the old story waits for the captain in the village then, and goes first
  // somebody who stood in Hollin Heights before this chapter was there is not sent back
  ready() { const s = this.G.save; if (s.stage === 8 && !this.s.n && !this.s.done && (s.zone === 'rise' || Object.keys(s.posts || {}).length || s.know?.includes('hook'))) this.s.late = 1; }
  // ---------- where to ----------
  spot(f) {
    const G = this.G, z = G.W.zone; if (z === 'land' || z === ZONE) { const p = f(); return !p ? null : Array.isArray(p) ? { x: p[0], y: p[1], zone: z === ZONE && !this.raid ? 'land' : z } : { ...p, zone: z }; } return z === 'rise' ? { x: 600.6, y: -9.2, zone: 'rise' } : null;
  }
  route(a) { const P = this.G.W.places[ZONE], p = this.G.a.pos; if (!P) return null; if (!P.f.nav) P.f.grid(); const z = a.z ?? P.f.z(a.x, a.y), r = P.f.way(p, { x: a.x, y: a.y, z }, []); return { next: r.next, len: r.len, all: r.pts, dz: z - p.z }; }
  // ---------- talking ----------
  say(L, o, who) { const U = this.G.ui, own = U.next9 === undefined && who && !this.s.done; if (own) U.next9 = { kind: !this.behind ? 'main' : this.s.n ? 'side' : 'offer', name: this.behind ? 'The Lamp Heron' : 'The Climb' }; try { U.dialog(L, o || null, this.G, who); } finally { if (own) U.next9 = undefined; } }
  next() { this.more.next(this); }
  says(who) {
    const G = this.G, s = this.s, n = s.n, late = this.behind, p = G.people[who]; if (s.done || this.skip || this.needed || who !== 'captain' && !(who === 'iseul' && !G.save.join)) return false;
    if (who === 'iseul') { if (n === 1) { if (!this.out) return false; this.say(T.soon, null, p); return true; } return n > 1 && this.out ? (this.says('captain'), true) : false; }
    if (!n) { s.asked = 1; this.say([...(late ? T.asklate : T.ask), ...T.lamps], [['I will meet you at the door.', () => { G.snd.play('quest'); this.next(); }, null, late ? 'Begins a side quest' : 'Goes on with the main story'], ['Not now.', null], ...(late ? [['About something else.', () => { this.skip = 1; try { talk(G, 'captain'); } finally { this.skip = 0; } }]] : [])], p); return true; }
    if (!this.out) { this.say(T.ahead, null, p); return true; }
    if (n === 1) { this.say(T.door, [['Open the door.', () => { this.next(); this.go(); }], ['Give me a moment.', null]], p); return true; }
    if (n === 2) { this.say(s.why ? [...(s.lost > 1 ? T.out2 : T.out), ...(T[s.why] || T.beak), ...(s.lost ? T.limp : [])] : T.door.slice(2, 3), [['Open the door.', () => this.go()], ['Give me a moment.', null]], p); return true; }
    this.say([...T.won, ...(late ? T.roadlate : T.road)], [[late ? 'Good night, Captain.' : 'Then I will walk up.', () => this.reward(p)]], p); return true;
  }
  reward(p) { const G = this.G; if (!this.s.found) { this.s.found = 1; try { const it = G.finds?.ask('boss', { slot: ['head', 'cloak', 'coat', 'arm'][Math.random() * 4 | 0] }); if (it) G.finds.drop(it, p.pos.x + .6, p.pos.y - 1.1, 0); } catch (e) { console.warn('den, find', e); } } this.next(); }
  // ---------- in the land ----------
  pass(add) {
    const G = this.G, s = this.s; if (!this.door.ready) return; const c = this.out && G.people.captain; if (c) add(c.pos.x, c.pos.y, 2.8, `Talk to ${c.info.short}`, () => this.says('captain')); /* here only this is talked about, other wishes of the captain wait in the village */ if (s.n > 1 || s.done) add(DOOR.x, FRONT.y + 1.1, 2.0, s.done ? 'Fight the Lamp Heron again' : s.n === 3 ? 'Look through the door' : 'Go through the round door', () => s.n === 3 && !s.done ? this.say(T.after) : s.done ? this.say(T.after, [['Wake what sleeps there.', () => this.go()], ['Let it rest.', null]]) : this.go()); else add(DOOR.x, FRONT.y + 1.1, 1.6, 'Look at the round stone', () => s.n && this.out ? this.says('captain') : this.say(T.shut));
  }
  // what she says at the foot of the mountain road while it is dark (climb.js)
  black() { const n = this.s.n; this.say(n === 0 ? [...T.black, ...T.blackask] : n === 3 ? T.tell : T.blackdoor); }
  go() { const G = this.G; if (G.going) return; this.s.tries = (this.s.tries || 0) + 1; G.go(ZONE, OX, -14.4, Math.PI); }
  // the two stand in front of the door from the time they said so until she has spoken with them afterwards
  stand() {
    const G = this.G, s = this.s, on = s.n > 0 && !s.done && !this.needed; if (on === !!this.out && !(on && this.moved !== G.visit)) return; if (!on) { if (G.ui.talking || hyp(G.a.pos.x - DOOR.x, G.a.pos.y - DOOR.y) < 24 && G.W.zone === 'land') return; /* they walk home when she is not looking */ for (const [k, h] of Object.entries(this.homes || {})) this.put(k, h); this.homes = null; this.out = 0; return; }
    const a = G.a.pos; if (!this.out && s.n === 1 && G.W.zone === 'land' && hyp(a.x - 4.25, a.y + .6) < 21 && hyp(a.x - DOOR.x, a.y - DOOR.y) > 24) return; /* not while she looks at them */
    for (const k of WHO) { if (k === 'iseul' && G.save.join) continue; const p = G.people[k]; if (!p) continue; (this.homes ||= {})[k] ||= { ...(p.old || p.home) }; const [x, y, yaw] = BY[k]; this.put(k, { x, y, yaw }); } this.out = 1; this.moved = G.visit;
  }
  put(k, h) { const G = this.G, p = G.people[k]; if (!p) return; Object.assign(p.home, h); if (p.old) p.old = { ...p.home }; p.pos.set(h.x, h.y, G.W.zone === 'land' ? G.W.z(h.x, h.y) : p.pos.z); p.yaw = h.yaw; p.vel?.set(0, 0, 0); p.chains.forEach(c => { c.p = null; }); }
  // ---------- the visit ----------
  async ensure(z) {
    if (z !== ZONE || this.raid) return; const s = this.s, G = this.G, e = new Raid(G, { tries: s.tries || 1, lost: s.lost || 0, won: s.won || 0, why: s.why, home: { x: FRONT.x, y: FRONT.y, zone: 'land' }, end: (won, why) => this.ended(won, why) }); try { await e.raise(); } catch (err) { e.free(); throw err; } this.raid = e;
  }
  enter() { try { this.raid.enter(); } catch (e) { console.error('den', e); this.G.after(.1, () => this.home()); } }
  ended(won, why) {
    const G = this.G, s = this.s; if (why === 'won') { s.lost = 0; s.why = null; s.won = (s.won || 0) + 1; if (s.n === 2) { this.next(); this.parade = { t: 0 }; } else if (s.done) this.gift = 1; G.store(); } else if (won === false) { s.lost = (s.lost || 0) + 1; s.why = why; } this.home(why);
  }
  home(why) { const G = this.G, a = G.a; a.vel.set(0, 0, 0); a.kb.set(0, 0, 0); a.want.set(0, 0, 0); G.inp.x = G.inp.y = 0; G.ui.quest(G); G.go('land', FRONT.x, FRONT.y - .4, why === 'won' ? 0 : Math.PI); this.back = why; }
  // ---------- what the game asks ----------
  use(add) { this.raid?.use(add); } music() { return null; } slain() {} stops() { return []; } get held() { return null; }
  tick(dt) {
    const G = this.G; if (this.t9 === G.time) return; this.t9 = G.time; /* asked twice a picture: by the game for the place and by the frame for the chapter */ const z = G.W.zone, s = this.s; if (z === ZONE) { if (G.place !== NAME.den && this.raid?.on) { G.place = NAME.den; const e = document.querySelector('.where span'); if (e) e.textContent = NAME.den; const q = document.querySelector('.place'); if (q) q.innerHTML = ''; /* the sign of the grove must not come back when a close view ends */ } this.raid?.tick(dt); return; } if (z !== 'land') return;
    if (!this.coming && G.W.kit?.lantern && G.W.land) this.coming = this.door.build().catch(e => console.error('den, door', e)); this.stand(); this.door.set(s.n > 1 || s.done, this.parade ? this.door.lit : s.done || s.n > 2); this.door.tick(dt); const quiet = G.playing && !G.going && !G.film && !G.ui.talking && !G.cine && G.fade < .1 && !(G.fightT > 0), a = G.a.pos;
    if (this.gift && quiet) { this.gift = 0; try { G.finds?.drop(G.finds.ask('hard'), a.x + 1.2, a.y - 1, 0); } catch (e) { console.warn('den, find', e); } } if (this.parade) this.lamps(dt); else if (this.back && quiet) { const w = this.back; this.back = null; if (w !== 'left' && w !== 'broken' && !s.done && hyp(a.x - DOOR.x, a.y - DOOR.y) < 8) this.says('captain'); }
    // the captain goes on by themselves when she is still there from the talk before
    const c = G.people.captain?.pos; if (!s.n && !s.asked && !s.done && !this.behind && c && hyp(a.x - c.x, a.y - c.y) < 5 && quiet) { if ((this.soon = (this.soon || 0) + dt) > 3.4) this.says('captain'); } else this.soon = 0;
  }
  // nine lamps come out of the door and go back to their posts, one after the other. The last three fly on up the mountain
  lamps(dt) {
    const G = this.G, P = this.parade, D = this.door; if (!D.ready || G.fade > .4 || G.going) { D.lit.fill(0); D.k.fill(0); return; } if (!P.t) { D.a = 1; G.cine = { x: -37.2, y: 51.5, t: 0, dur: 8.2, zoom: 19 }; G.snd.music('glimmer'); } P.t += dt; const z0 = D.z + 2;
    for (let i = 0; i < 9; i++) {
      const t = (P.t - .5 - i * .55) / 2.2; if (t <= 0) continue; const q = i < 6 ? D.posts[5 - i] : { x: -31.6 + (i - 7) * 1.2, y: 66, z: D.z + 7 }; if (t >= 1) { if (i < 6 && !D.lit[5 - i]) { D.lit[5 - i] = 1; G.snd.play('fire', .5); G.fx.burst({ x: q.x, y: q.y, z: q.z + 1.6 }, 18, { shape: EMBER, c: [1, .76, .36], v: 2.4, up: 3, g: 3, s: .08, life: 1 }); } continue; }
      const u = ss(0, 1, t), bend = Math.sin(u * 3.14) * (i % 2 ? 2.4 : -2.0), X = lerp(DOOR.x, q.x, u) + bend, Y = lerp(DOOR.y - .8, q.y, u), Z = lerp(z0, q.z + 1.6, u) + Math.sin(u * 3.14) * 2.2; G.fx.fire(X, Y, Z, .62, dt, { sparks: 1, seed: .1 * i, glow: 1 }); G.fx.halo(X, Y, Z + .25, 2.9, [1, .72, .32], .62, .1 * i); if (G.lights.length < 11) G.lights.push({ x: X, y: Y, z: Z, r: 5, c: [1, .70, .34], i: .9 }); if (Math.random() < dt * 40) G.fx.one(X, Y, Z, { shape: SOFT, c: [1, .72, .34], a: .75, s: .17, s1: 0, life: 1.3 });
    }
    if (P.t > 8.4) { this.parade = null; D.lit.fill(1); this.back = null; G.after(.3, () => { if (G.W.zone === 'land' && !G.ui.talking && this.s.n === 3 && !this.s.done) { G.cine = null; this.says('captain'); } }); }
  }
  clear() { if (this.G.W.zone !== ZONE && this.raid) { const e = this.raid; this.raid = null; e.free(); } }
}
void POSTS;

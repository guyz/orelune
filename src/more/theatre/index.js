// The Silk Theatre (notes/more.md): the court lets nobody into the palace whom it has not seen on its stage. Sable tells her, Bram waits at the front of the house, the Moonmoth sleeps on the stage,
// and after the last bow the doors over the High Court stand open. The evening itself is in evening.js, every spoken line in words.js.
import { folksOf } from '../folks.js';
import { Evening } from './evening.js';
import { front, DOOR } from './front.js';
import { Gates } from './gates.js';
import { OX, ZONE } from './hall.js';
import { T } from './words.js';
const hyp = Math.hypot, CITY = 'umbrel', BY = { bram: [2711.5, 11.5, -.5], iseul: [2706.3, 11.3, .5] };
export class Part {
  static key = 'theatre'; static act = 'The Dark Court'; static before = 21;
  constructor(G, more) {
    this.G = G; this.more = more; this.zones = [ZONE]; this.at = []; this.gates = new Gates(G, () => this.s.done || G.save.stage > 21 || this.s.late); const q = (text, to, spot, did, o = {}) => ({ text, to: () => this.away?.to || to, at: () => this.spot(spot), did, ...o });
    this.steps = [
      q(() => this.behind ? 'The Silk Theatre in Umbrel is still full of people who wait for the end of a play. Ask Sable in the Mask Market.' : 'The palace opens only to somebody the court has seen on its stage. Ask Sable in the Mask Market.', 'Sable', () => { const p = G.people.sable?.pos; return p ? [p.x, p.y, 6] : [2694, 10.6, 6]; }, 'One part in the play is still open', { who: 'sable' }),
      q('Talk to Bram at the front of the Silk Theatre, in the north wall of the Mask Market.', 'The Silk Theatre', () => [BY.bram[0], BY.bram[1] - .8, 6], 'You play the Lamp'),
      q(() => this.eve?.show?.F.over === 'won' ? 'The Moonmoth is light again. Watch where it flies.' : this.eve ? 'Light a lamp, let the moth sit down beside it, and drop the chandelier on it. Then strike.' : this.s.lost ? 'The Moonmoth sleeps on the stage again. Go back in and play the Lamp.' : 'Go into the Silk Theatre and play the Lamp. Something sleeps on the stage.', 'The stage', () => this.eve?.on ? this.eve.goal() : [DOOR.x, DOOR.y, 6], 'The Moonmoth is light again'),
      q('Step to the edge of the stage and take your bow.', 'The edge of the stage', () => this.eve?.on ? this.eve.goal() : [DOOR.x, DOOR.y, 6], 'The court has seen you', { pay: '300 coins', coins: 300, xp: 600 }),
    ];
  }
  get s() { return this.more.of('theatre'); }
  get behind() { return this.G.save.stage > 21 || !!this.s.late; } // she has been in the palace already, so the chapter is only an offer
  // somebody who stood in the palace before this chapter was there is not sent out again
  ready() { this.seen = this.G.save; const s = this.G.save, p = s.posts || {}, w = s.night || {}; if (s.stage === 21 && !this.s.n && !this.s.done && (w.bowl || w.mirrors || p.p_in || p.p_garden)) this.s.late = 1; }
  // ---------- where to ----------
  // the place of a step while she is in the city or in the hall, and otherwise the way there
  spot(f) {
    const G = this.G, z = G.W.zone; this.away = null; if (z === CITY || z === ZONE) { const p = f(); return !p ? null : Array.isArray(p) ? { x: p[0], y: p[1], z: p[2], zone: z === ZONE && !this.eve ? CITY : z } : { ...p, zone: z }; }
    if (!this.behind) { const g = G.night?.goals()[0]; if (g) { this.away = g; return { x: g.x, y: g.y, z: g.z, zone: g.zone }; } } if (z === 'land') { this.away = { to: 'The gate of dusk' }; return { x: 66, y: 43, zone: 'land' }; } if (z === 'night') { this.away = { to: 'Umbrel' }; return { x: 2428, y: 61, zone: 'night' }; } return null;
  }
  route(a) { const P = this.G.W.places[ZONE], p = this.G.a.pos; if (!P) return null; if (!P.f.nav) P.f.grid(); const z = a.z ?? P.f.z(a.x, a.y), r = P.f.way(p, { x: a.x, y: a.y, z }, []); return { next: r.next, len: r.len, all: r.pts, dz: z - p.z }; }
  // ---------- talking ----------
  say(L, o, who) { this.G.ui.dialog(L, o || null, this.G, who); }
  next() { this.more.next(this); }
  says(who) {
    const G = this.G, n = this.s.n, w = G.save.night ||= {}, late = this.behind, old = k => ['About something else.', () => G.night['say_' + k]()], p = G.people[who]; if (this.s.done) return false;
    if (who === 'sable') {
      if (!n) { const L = [...(w.sable ? [] : T.stranger), ...(G.save.stage >= 23 ? T.home : late ? T.inside : [...T.lift, ...T.doors]), ...T.moth]; this.say(L, [['I will play the Lamp.', () => { w.sable = 1; G.snd.play('quest'); this.next(); }, null, late ? 'Begins a side quest' : undefined], ['Not yet.', null], ...(late && w.sable ? [old('sable')] : [])], p); return true; }
      this.say(n === 1 ? T.ahead : n === 2 ? this.s.lost ? T.again : T.ahead : T.bowfirst, null, p); return true;
    }
    if (who === 'bram' && n === 1) { this.say(T.roof, null, p); return true; } return false;
  }
  // at the front of the house
  bram() {
    const G = this.G, s = this.s, w = G.save.night ||= {}, p = this.body('bram'); if (s.n === 1) return this.say([...(w.bram ? [] : T.hello), ...T.knee, ...T.lamps, ...(G.save.join ? T.ilvy : T.ilvy2)], [['Curtain up.', () => { w.bram = 1; this.next(); this.go(); }], ['Not yet.', null]], p);
    if (s.n === 2) return this.say([...(T[s.why] || T.rope), ...(s.lost ? T.pot : [])], [['Curtain up.', () => this.go()], ['Give me a moment.', null]], p); return this.say(T.bowfirst2, [['I will take my bow.', () => this.go()], ['In a moment.', null]], p);
  }
  body(id) { return this.at.includes(id) ? folksOf(this.G).get(id)?.a : null; }
  // ---------- in the city ----------
  guest(add) {
    const G = this.G, a = G.a, s = this.s; if (G.W.zone !== CITY) return; this.gates.use(add, () => this.try()); if (Math.abs(a.pos.z - 6) > 1.6) return; const b = this.body('bram'); if (b) add(b.pos.x, b.pos.y, 2.7, 'Talk to Bram', () => this.bram()); /* without his body as `look`, or quests.js would put his side quest in front */
    if (this.step9 === undefined || s.n === 1 && b) return; add(DOOR.x, DOOR.y, 2.4, s.done ? 'Play the Lamp again' : s.n === 3 ? 'Take your bow' : s.n === 2 ? 'Go on stage' : 'Look into the theatre', () => s.done || s.n > 1 ? this.go() : this.say(T.front));
  }
  get step9() { return this.G.W.places.umbrel?.silk9 ? this.s.n : undefined; }
  try() { this.say(this.s.n ? T.shut2 : T.shut); }
  go() { const G = this.G; if (G.going) return; this.s.tries = (this.s.tries || 0) + (this.s.n === 3 && !this.s.done ? 0 : 1); G.snd.chapter?.('court'); G.go(ZONE, OX, -11.0, Math.PI); }
  // whoever plays with her waits at the door while she is near
  wait() {
    const G = this.G, a = G.a.pos, F = folksOf(G), d = G.W.zone === CITY ? hyp(a.x - DOOR.x, a.y - DOOR.y) : 99, n = this.s.n, on = !this.s.done && n > 0 && !this.eve && !G.going && d < (this.at.length ? 30 : 24);
    if (on && !this.at.length) { const L = this.at = ['bram', ...(G.save.join ? [] : ['iseul'])]; for (const id of L) { const p = F.get(id); p.to = { x: BY[id][0], y: BY[id][1] }; p.yaw = null; } F.need(L).then(() => { for (const id of L) { const p = F.get(id); if (p.a && this.at.includes(id)) { p.a.pos.set(p.to.x, p.to.y, G.W.z(p.to.x, p.to.y, 6)); p.a.yaw = p.a.yawT = BY[id][2]; } } if (this.hint && this.body('bram')) { const t = T[this.hint][0][1]; this.hint = null; G.ui.bubble(this.body('bram'), t); } }); } else if (!on && this.at.length) this.release();
  }
  release() { if (this.at.length) folksOf(this.G).free(this.at); this.at = []; }
  // ---------- the evening ----------
  async ensure(z) {
    if (z !== ZONE || this.eve) return; const s = this.s, G = this.G, e = new Evening(G, { bow: s.n === 3 && !s.done, late: this.behind, tries: s.tries || 1, lost: s.lost || 0, won: s.won || 0, home: { x: DOOR.x, y: DOOR.y - 1.4, zone: CITY }, end: (won, why) => this.ended(won, why) }); try { await e.raise(); } catch (err) { e.free(); throw err; } this.eve = e;
  }
  enter() { try { this.eve.enter(); } catch (e) { console.error('theatre', e); this.G.after(.1, () => this.home()); } }
  // the evening tells how it went
  ended(won, why) {
    const G = this.G, s = this.s; if (why === 'won') { s.lost = 0; s.won = (s.won || 0) + 1; if (!s.found) { s.found = 1; try { G.finds?.drop(G.finds.ask('boss', { foe: 'moonmoth' }), OX, 3, .1); } catch (e) { console.warn('theatre, find', e); } } if (s.n === 2) this.next(); G.store(); return; }
    if (why === 'bow') { this.say([...T.bravo, ...(this.behind ? T.outlate : T.out)], [[this.behind ? 'Good night, everybody.' : 'To the palace, then.', () => { if (!s.done) { this.next(); this.opened = !this.behind; if (this.opened) this.gates.wait = 1; } this.home(); }]]); return; }
    if (won === false) { s.lost = (s.lost || 0) + 1; s.why = this.hint = why; } this.home();
  }
  home() { const G = this.G; G.ui.quest(G); G.go(CITY, DOOR.x, DOOR.y - 1.4, 0); }
  // ---------- what the game asks ----------
  use(add) { this.eve?.use(add); } music() { return null; } slain() {} stops() { return []; }
  get held() { return this.eve?.held; }
  tick(dt) {
    const G = this.G; if (this.t9 === G.time) return; this.t9 = G.time; if (this.seen !== G.save) this.ready(); /* another journey was opened on the same page */ /* asked twice a picture: by the game for the place and by the frame for the chapter */ const z = G.W.zone; if (z === ZONE) { this.eve?.tick(dt); return; } if (z !== CITY) { if (this.at.length) this.release(); return; }
    const P = G.W.places.umbrel; if (P && !P.silk9) front(G, P).then(() => { if (G.night?.P === P) G.night.regrid(); }).catch(e => { console.warn('theatre, front', e); P.silk9 = 0; }); this.gates.tick(dt, P); this.wait(); if (this.opened && G.playing && !G.going && !G.film && G.fade < .1) { this.opened = 0; this.gates.show(); }
  }
  clear() { if (this.G.W.zone !== CITY) this.gates.away(); if (this.G.W.zone !== ZONE && this.eve) { const e = this.eve; this.eve = null; e.free(); } this.release(); }
}

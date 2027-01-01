// The fight at a gate or at the Hearth, where she stands. No curtain: it begins and ends in the town itself.
//   const S = new Stand(G, street);   await S.begin({ gate, who: ['captain', ...], prep: { oil, wall, bread, medicine }, last: 1 for the Curfew at the Hearth, fire, done: r => {} })
// done gets { won, gate, fire, dark: [lamps], dealt } some seconds after it is decided, or { left: 1 } when she has walked away. What the agents' game asked its server is answered here
import { folksOf } from '../folks.js';
import './clash/moves.js';
import { Ground } from './night/ground.js';
import { Night } from './night/night.js';
import { load } from './night/kit.js';
import { GATES } from './night/gates.js';
import { LEAN } from '../../shelf.js';
import { WAVE9, LAST9, few } from './rules.js';
import { Hush } from '../tide/beasts/hush.js'; // cards about finds, skills and echoes wait until it is decided
const later = s => new Promise(r => setTimeout(r, s * 1000)), hyp = Math.hypot, AWAY = 46;



export class Stand {
  constructor(G, street) { this.G = G; this.street = street; this.on = false; }
  warm() { this.G.snd.chapter?.('court'); this.G.snd.want?.('boss'); return load(); }
  async begin(o) {
    const G = this.G; if (this.on || this.busy) return false; this.busy = 1; this.told = 0; this.sick = 0; this.o = o; const g = GATES[o.gate], F9 = folksOf(G), here = () => { if (!this.busy || G.W.zone !== 'land') throw new Error('she has gone before it began'); };
    try {
      const who = F9.who(o.who, o.power || 7), ids = this.ids = who.map(w => w.id), F = this.F = new Ground(G); F.ang = 0; F.room = 1; const [kit] = await Promise.all([this.warm(), F.survey(...g.at, o.gate, [g.hearth, g.rest, ...g.stand]), Promise.race([F9.need(ids), later(12)])]); here(); if (!this.street.pieces) throw new Error('the pieces of the night are missing');
      // they wait where the defenders of this gate stand
      who.forEach((w, i) => { const a = F9.get(w.id)?.a; if (!a || hyp(a.pos.x - g.at[0], a.pos.y - g.at[1]) < 15) return; const s = g.stand[i % g.stand.length], q = G.W.slide({ x: s[0] + (i % 3 - 1) * 1.1, y: s[1] + (i / 3 | 0) * .9, z: F.z }, .36); a.pos.set(q.x, q.y, G.W.z(q.x, q.y, F.z + .5)); });
      const k = LEAN ? .8 : 1, last = !!o.last, foes = o.foes ? o.foes : last ? [LAST9, LAST9, LAST9].map(c => few(c, k)) : WAVE9.map(c => few(c, k));
      this.show = new Night(G, F, { gate: o.gate, who, leader: 'me', prep: o.prep, seen: t => o.seen?.(t), power: 7, fire: o.fire ?? 1, gateK: 1, dark: o.dark || [], foes, waves: o.waves || 3, from: last ? 3 : 1, rest: o.others }, kit, this.street);
      this.miss = who.filter(w => !F9.get(w.id)?.a); this.over(); this.wait9 = new Hush(G); this.on = true; this.busy = 0; return true;
    } catch (e) { this.busy = 0; this.close(); console.error('cold night', e); return false; }
  }
  // the game's own ways are covered for the time of the fight: she kneels instead of dying, nothing is counted, and E is for the fight
  over() {
    const G = this.G; this.own = ['fall', 'slain', 'spots'].map(k => [k, Object.getOwnPropertyDescriptor(G, k)]); G.fall = () => this.show?.heroDown(); G.slain = () => {}; G.spots = () => { const b = this.show?.spot || null; G.usable = b ? [b] : []; G.nearest = b; return b; };
  }
  cleared() { if (!this.on) return; const G = this.G; G.foes = G.foes.filter(f => !f.S || f.S !== this.show); if (G.W.zone !== 'land') this.say({ left: 1 }); }
  say(r) { if (this.told) return; this.told = 1; const f = this.o.done; this.close(); try { f?.(r); } catch (e) { console.error('cold night', e); } }
  tick(dt) {
    const S = this.show, G = this.G; if (!S || !this.on) return; this.wait9?.tick(1); try { S.tick(dt); this.sick = 0; } catch (e) { console.error('cold night', e); if (++this.sick > 40) return this.say({ left: 1, fault: 1 }); }
    if (this.miss?.length && (this.mt = (this.mt || 0) - dt) < 0) { this.mt = .5; this.miss = this.miss.filter(w => { if (!G.folks.get(w.id)?.a) return true; S.add(w); return false; }); }
    const p = G.a.pos; if (!S.F.over && hyp(p.x - this.F.x, p.y - this.F.y) > AWAY) return this.say({ left: 1 }); if (S.finished) this.say(S.result());
  }
  // everything the fight has made is given back, whatever has happened
  close() {
    const G = this.G, S = this.show; this.on = false; this.show = null; this.wait9?.free(); this.wait9 = null; if (this.own) for (const [k, d] of this.own) { delete G[k]; if (d) Object.defineProperty(G, k, d); } this.own = null;
    try { S?.free(); } catch (e) { console.error('cold night', e); if (G.a.dead) { G.a.dead = 0; G.a.act = null; } G.foes = G.foes.filter(f => f.S !== S); } if (S) try { G.magic?.cam?.end?.(1); } catch { /* there was none */ }
    if (this.ids) { for (const id of this.ids) { const p = G.folks.get(id); if (p) p.mine = 0; } G.folks.free(this.ids); } this.ids = this.miss = null; this.F?.free(); this.F = null; if (S) G.a.inv = Math.max(G.a.inv || 0, 1.2);
  }
}

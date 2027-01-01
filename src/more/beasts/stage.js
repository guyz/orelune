// Opens the hunt for a great beast where it stands, and closes it again. No curtain: it begins and ends in the land itself.
//   const S = new Stage(G);   await S.begin(key, { x, y, who: ['captain'], lost: 2, lair, seen: (text, key) => {}, done: r => {} })
// done gets { won, fallen, dealt } some seconds after it is decided, or { left: 1 } when she has walked away
import { folksOf } from '../folks.js';
import { Field } from '../cold/clash/field.js';
import '../cold/clash/moves.js';
import { Chase } from './chase.js';
import { beast } from './beasts.js';
import { Hush } from '../tide/beasts/hush.js'; // hints and cards wait, or they cover the words about what the beast does
const later = s => new Promise(r => setTimeout(r, s * 1000)), hyp = Math.hypot, AWAY = 34;
export class Stage {
  constructor(G) { this.G = G; this.on = false; }
  async begin(key, o) {
    const G = this.G; if (this.on || this.busy) return false; this.busy = 1; this.told = 0; this.sick = 0; this.high = this.warned = 0; this.o = o; const zone = this.zone = G.W.zone, F9 = folksOf(G), here = () => { if (G.W.zone !== zone || G.a.dead) throw new Error('she has gone before it began'); };
    try {
      const who = F9.who(o.who || [], 6), ids = this.ids = who.map(w => w.id), L = o.lair?.here(key), F = this.F = new Field(G), s = L || F.find(o.x, o.y, 1); F.ang = 0; F.room = 1; const have = F9.need(ids); await Promise.all([F.survey(s.x, s.y), Chase.warm(G, key), Promise.race([have, later(9)])]); here();
      who.forEach((w, i) => { const a = F9.get(w.id)?.a; if (!a || hyp(a.pos.x - s.x, a.pos.y - s.y) < 16) return; const p = G.a.pos, q = G.W.slide({ x: p.x + (i ? 1.4 : -1.4), y: p.y - .6, z: p.z }, .36); a.pos.set(q.x, q.y, G.W.z(q.x, q.y, p.z + .5)); });
      this.show = new Chase(G, F, { beast: key, who: [{ id: 'me' }, ...who], power: 6, lost: o.lost || 0, seen: (t, k) => o.seen?.(t, k), ...(L ? { idle: L.shown ? 1 : 0, yaw: L.yaw } : {}) }); o.lair?.free(); this.miss = who.filter(w => !F9.get(w.id)?.a); this.key = key; this.over(); this.wait9 = new Hush(G, null, false); this.on = true; this.busy = 0; return true;
    } catch (e) { this.busy = 0; this.close(); console.error('great beast', e); return false; }
  }
  // the game's own ways are covered for the time of the fight: she kneels instead of dying, nothing is counted, and E is for the fight
  over() { const G = this.G; this.own = ['fall', 'slain', 'spots'].map(k => [k, Object.getOwnPropertyDescriptor(G, k)]); G.fall = () => this.show?.heroDown(); G.slain = () => { }; G.spots = () => { const b = this.show?.spot || null; G.usable = b ? [b] : []; G.nearest = b; return b; }; }
  say(r) { if (this.told) return; this.told = 1; const f = this.o.done; this.close(); try { f?.(r); } catch (e) { console.error('great beast', e); } }
  cleared() { if (!this.on) return; const G = this.G; G.foes = G.foes.filter(f => !f.S || f.S !== this.show); if (G.W.zone !== this.zone) this.say({ left: 1 }); }
  tick(dt) {
    const S = this.show, G = this.G; if (!S || !this.on) return; if (G.going && !S.F.over) return this.say({ left: 1 }); /* a journey to another land ends it at once, or a blow in that moment would keep her here for ever */ this.wait9?.tick(1); try { S.tick(dt); this.sick = 0; } catch (e) { console.error('great beast', e); if (++this.sick > 40) return this.say({ left: 1, fault: 1 }); }
    if (this.miss?.length && (this.mt = (this.mt || 0) - dt) < 0) { this.mt = .5; this.miss = this.miss.filter(w => { if (!G.folks.get(w.id)?.a) return true; S.add(w); return false; }); }
    const p = G.a.pos; if (!S.F.over && hyp(p.x - this.F.x, p.y - this.F.y) > AWAY) return this.say({ left: 1 });
    // a deck or a ledge that it cannot reach: it waits a moment, and then it goes home and is whole again
    const out = !S.F.over && !G.a.dead && !S.F.me?.down && (Math.abs(p.z - G.W.z(this.F.x, this.F.y)) > 1.5 || hyp(p.x - this.F.x, p.y - this.F.y) > 16.2); this.high = out ? (this.high || 0) + dt : Math.max(0, (this.high || 0) - dt * 2); if (this.high > 5 && !this.warned) { this.warned = 1; G.ui.toast('It cannot reach you here. Go back to it, or it goes home', 'hunt'); } if (this.high > 14) return this.say({ left: 1 }); if (!this.high) this.warned = 0;
    if (S.finished) this.say(S.result());
  }
  // everything the fight has made is given back, whatever has happened
  close() {
    const G = this.G, S = this.show; this.on = false; this.show = null; this.wait9?.free(); this.wait9 = null; if (this.own) for (const [k, d] of this.own) { delete G[k]; if (d) Object.defineProperty(G, k, d); } this.own = null;
    try { S?.free(); } catch (e) { console.error('great beast', e); if (G.a.dead) { G.a.dead = 0; G.a.act = null; G.save.hp = Math.max(1, G.maxHp >> 1); } G.foes = G.foes.filter(f => f.S !== S); } if (S) try { G.magic?.cam?.end?.(1); } catch { /* there was none */ }
    if (this.ids?.length) { for (const id of this.ids) { const p = G.folks.get(id); if (p) p.mine = 0; } G.folks.free(this.ids); } this.ids = this.miss = null; this.F?.free(); this.F = null; if (S) G.a.inv = Math.max(G.a.inv || 0, 1.2);
  }
}
void beast;

// The hunt for the Tithe Hen: who comes along, when it begins, what falling means, how it ends. Ulver and Hauk climb up behind her, and Ilvy when she travels with her.
import { folksOf } from '../../folks.js';
import { Hush } from './hush.js';
import { Field } from '../../cold/clash/field.js';
import { Chase } from './clash/chase.js';
import './hen_fight.js';
import { SPOTS } from '../lands/sea_plan.js';
const hyp = Math.hypot, later = s => new Promise(r => setTimeout(r, s * 1000)), AWAY = 44;
export const HELP = { ulver: { role: 'front', arm: 'glaive_halberd', tough: 1.15 }, hauk: { role: 'blade', arm: 'shield_tide_sword' } };
// for one hero with two or three friends. life, pain: against what the same people would meet in the agents' game. Every lost try makes it a little easier
export const EASE = tries => ({ life: .38 * (1 - .07 * Math.min(4, tries)), pain: 1.70 * (1 - .13 * Math.min(4, tries)) });
// what she is told the first time something happens
const TIP = { gust: 'She spreads her wings. Get behind her, there is no wind', dive: 'Watch her shadow. Where it stops, she comes down', pass9: 'Where the small birds fly up, she comes back', open: 'She is out of breath. Strike now' };
// nobody vanishes before her eyes: they stand there until she is down the ladders
const stay = (G, ids) => { let t = 0; const X = { tick: (g, dt) => { const p = G.a.pos; if ((t += dt) > 240 || ids.every(id => { const a = G.folks.get(id)?.a; return !a || hyp(a.pos.x - p.x, a.pos.y - p.y) > 21; })) X.clear(); }, clear: () => { const i = G.extras.indexOf(X); if (i < 0) return; G.extras.splice(i, 1); G.folks.free(ids); } }; (G.extras ||= []).push(X); };
export class HenFight {
  constructor(G, part) { this.G = G; this.part = part; this.done = null; this.kneels = 1; /* falling belongs to the fight, the chapter need not end it */ }
  get tries() { return this.part?.w?.tried?.hen || 0; }
  async start() {
    const G = this.G, part = this.part, F9 = folksOf(G), zone = G.W.zone, here = () => { if (this.off || G.W.zone !== zone) throw new Error('she has gone before it began'); }; for (const k in HELP) F9.add(k, HELP[k]); this.flask = G.save.flask;
    const ids = this.ids = ['ulver', 'hauk', ...(G.save.join ? ['iseul'] : [])], who = this.who = F9.who(ids, 3.5).map(w => ({ ...w, hp: Math.round(w.hp * 1.35) })), { x, y } = SPOTS.lair_tithe, F = this.F = new Field(G), s = F.find(x, y, 1); F.ang = 0; F.room = 1; F.r9 = s.r;
    ids.forEach((id, i) => { const p = F9.get(id); if (p && !p.a) this.stand(p, i); }); await Promise.all([part?.folk?.need?.('tithe'), Chase.warm(G, 'tithehen')]); here(); const have = F9.need(ids); await Promise.all([F.survey(s.x, s.y), Promise.race([have, later(9)])]); here();
    const e = EASE(this.tries), q = { beast: 'tithehen', who, power: 7, rank: 1, life: e.life, pain: e.pain, leader: 'me', patience: 1e9, lifts: 1, quiet: 1, seen: (t, k) => this.tip(k) }; this.show = new Chase(G, F, q); const H = this.show.F; H.near = r => hyp(H.me.x - H.beast.x, H.me.y - H.beast.y) < r && Math.abs(G.a.pos.z - F.z) < 2.4; /* she begins it, nobody else */ this.miss = who.filter(w => !F9.get(w.id)?.a); this.zone = zone; this.hush = new Hush(G, part, () => 'Calm the Tithe Hen. Step out of the red marks, and strike when she is out of breath'); this.on = 1;
  }
  // the friends at the head of the ladder
  stand(p, i) { const { x, y } = SPOTS.lair_tithe; p.to.x = x + 3 + [0, 1.5, -1.5][i]; p.to.y = y - 10.6 + (i ? .6 : 0); p.yaw = Math.PI; if (p.a) { p.a.act = null; p.a.pos.set(p.to.x, p.to.y, this.G.W.z(p.to.x, p.to.y, this.F.z + .5)); p.a.vel.set(0, 0, 0); p.a.yaw = Math.PI; p.a.legs?.reset(); } }
  tip(k) { const T = (this.G.told9 ||= {}); if (TIP[k] && !(T['hen_' + k] > 1)) { T['hen_' + k] = (T['hen_' + k] || 0) + 1; this.G.ui.toast(TIP[k]); } }
  // from the first blow on she kneels instead of dying, nothing is counted, and E is for the fight
  over() { const G = this.G; this.own = ['fall', 'slain', 'spots'].map(k => [k, Object.getOwnPropertyDescriptor(G, k)]); G.fall = () => this.show?.heroDown(); G.slain = () => {}; G.spots = () => { const b = this.show?.spot || null; G.usable = b ? [b] : []; G.nearest = b; return b; }; }
  tick(dt) {
    const S = this.show, G = this.G; if (!S || !this.on) return; S.close9 = hyp(G.a.pos.x - this.F.x, G.a.pos.y - this.F.y) < 19 && Math.abs(G.a.pos.z - this.F.z) < 3; /* she is seen from the ladder */ try { S.tick(dt); this.sick = 0; } catch (e) { console.error('hen', e); if ((this.sick = (this.sick || 0) + 1) > 40) return this.say(false); } const H = S.F; this.hush.tick(H.on); if (H.over) this.hush.say(H.over === 'won' ? 'The Tithe Hen has had enough' : 'The Tithe Hen goes back to her eggs'); if (H.on && !this.own) { this.over(); this.part?.shout?.('hen_up', id => G.folks.get(id)?.a); }
    if (this.miss?.length && (this.mt = (this.mt || 0) - dt) < 0) { this.mt = .5; this.miss = this.miss.filter(w => { if (!G.folks.get(w.id)?.a) return true; S.add(w); return false; }); }
    const p = G.a.pos, d = hyp(p.x - this.F.x, p.y - this.F.y); if (!H.over && !this.back && (d > AWAY || H.on && !G.a.dead && !G.a.hop && Math.abs(p.z - this.F.z) > 3.4)) return this.say(false); // down the ladders again: the hunt is off
    if (H.over === 'lost' && S.done > 3.4 && !this.back) this.again(); else if (H.over === 'won' && S.finished) this.say(true);
  }
  // lost: dark for a moment, and she stands at the head of the ladder, with her breath and her flasks back
  async again() {
    const G = this.G, w = this.part?.w; this.back = 1; if (w) { w.tried ||= {}; w.tried.hen = (w.tried.hen || 0) + 1; G.store?.(); } G.fadeT = 1; await later(.7); if (this.off) { G.fadeT = 0; return; } const a = G.a, x = this.F.x + 3, y = this.F.y - 11.9; this.show.heroUp(1); this.ids.forEach((id, i) => { const p = G.folks.get(id); if (p) this.stand(p, i); }); a.act = null; a.pos.set(x, y, G.W.z(x, y, this.F.z + .5)); a.vel.set(0, 0, 0); a.yaw = Math.PI; a.legs?.reset(); G.save.hp = G.maxHp; G.save.lt = G.maxLt; G.save.flask = Math.max(G.save.flask, this.flask, 2); G.focus.copy(a.pos); G.fadeT = 0; G.ui.toast('The Hen has gone back to her eggs. Catch your breath, and try again'); this.say(false);
  }
  say(won) { if (this.told) return; this.told = 1; this.won = won; const f = this.done; if (typeof f === 'function') f(won); else this.stop(); }
  // everything the fight has made is given back, whatever has happened
  stop() {
    const G = this.G, S = this.show; this.off = 1; this.on = 0; this.show = null; this.hush?.free(); if (this.own) for (const [k, d] of this.own) { delete G[k]; if (d) Object.defineProperty(G, k, d); } this.own = null;
    try { S?.free(); } catch (e) { console.error('hen', e); if (G.a.dead) { G.a.dead = 0; G.a.act = null; } G.foes = G.foes.filter(f => f.S !== S); } if (S) try { G.magic?.cam?.end?.(1); } catch { /* there was none */ } if (G.save.hp <= 0) G.save.hp = Math.round(G.maxHp * .5);
    if (this.ids) { for (const id of this.ids) { const p = G.folks?.get(id); if (p) { p.mine = 0; if (p.a) { p.to.x = p.a.pos.x; p.to.y = p.a.pos.y; } } } if (G.W.zone === 'tithe' && S) stay(G, this.ids); else G.folks?.free(this.ids); } this.ids = this.miss = null; this.F?.free(); this.F = null; if (S) G.a.inv = Math.max(G.a.inv || 0, 1.2);
  }
}

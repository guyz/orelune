// The callings: who carries the lantern. Each calling has its own weapon at the start, four skills of its own, a bent of its own and a path of fifteen steps.
// A calling lives in its own file (calling_<id>.js) and hands its table to add(). This file keeps the rules that all of them share.
// Everybody can still take up every weapon; a calling is only better with its own.
import { safe } from './safe.js';
export const ORDER = ['warden', 'dancer', 'hunter', 'keeper', 'breaker', 'bearer'];
// what the choice screen can show before the calling's own file is there
export const CALLINGS = Object.fromEntries([
  { id: 'warden', name: 'Lantern Warden', arm: 'staff', tone: '#e8a24a', short: 'Light and mending', text: 'The old trade of the roads. A Warden keeps the lantern lit, closes wounds and burns back the dark.', bars: { attack: 3, guard: 3, speed: 3, reach: 4, light: 5 } },
  { id: 'dancer', name: 'Reed Dancer', arm: 'blades', tone: '#5fb79a', short: 'Quick blades', text: 'Learned among the stilts of the marsh. A Dancer is never where the blow lands, and cuts five times before it is over.', bars: { attack: 4, guard: 1, speed: 5, reach: 1, light: 3 } },
  { id: 'hunter', name: 'Ember Hunter', arm: 'bow', tone: '#d5663a', short: 'Arrows from afar', text: 'Hunters of the canyon carry a spark in every arrow. They choose the ground, wait, and rarely need a second shot.', bars: { attack: 4, guard: 2, speed: 4, reach: 5, light: 2 } },
  { id: 'keeper', name: 'Gate Keeper', arm: 'shield', tone: '#7f93b8', short: 'Sword and shield', text: 'Somebody has to stand in the gate. A Keeper takes the blow on the shield and gives it back.', bars: { attack: 3, guard: 5, speed: 2, reach: 2, light: 2 } },
  { id: 'breaker', name: 'Stone Breaker', arm: 'great', tone: '#b08a5e', short: 'One great blow', text: 'From the quarries under Hollin. A Breaker is slow to start, and then nothing in front of them is still standing.', bars: { attack: 5, guard: 4, speed: 1, reach: 3, light: 1 } },
  { id: 'bearer', name: 'Cinder Bearer', arm: 'chain', tone: '#cf4b3c', short: 'Fire on a chain', text: 'Bearers brought living coals from house to house in winter, in an iron basket on a chain. It swings well.', bars: { attack: 4, guard: 2, speed: 2, reach: 4, light: 4 } },
].map(c => [c.id, { skills: [], path: [], ...c }]));
// Table of a calling file: { id, skills: [4 skill rows like SKILLS in game.js, lvl 1, 1, 2, 3], cast: { skillId(G, k) }, path: [3 branches { name, text, steps: [5 of { id, name, text, cost, stat?, times? }] }],
//   stat?(G, name), hit?(G, f, dmg, crit, o), hurt?(G, d, from), slain?(G, f), rolled?(G), skill?(G, id), tick?(G, dt), clear?(G), init?(G) }
// stat adds to hp, lt, atk, crit, speed..., times multiplies cost, speed, coin. A step without numbers is a flag that the calling's own code asks for: G.calling.has('stepId').
export const START = { warden: 'staff_warden', dancer: 'blades_reed', hunter: 'bow_ember', keeper: 'shield_gate', breaker: 'great_quarry', bearer: 'chain_brazier' };
export const PRICE = [1, 1, 2, 2, 3]; // points for the five steps of a branch, one after the other
const ADDS = new Set(['hp', 'lt', 'atk', 'crit']);
export class Calling {
  constructor(G) {
    this.G = G; this.level = G.save?.lvl || 1; const K = G.SKILL; CALLINGS.warden.skills = ['sweep', 'bolt', 'mend', 'dawn'].map(id => K[id]); // the Warden's four are in game.js
  }
  get id() { return this.G.save.calling || 'warden'; } get now() { return CALLINGS[this.id] || CALLINGS.warden; }
  get steps() { const s = this.G.save; return (s.path ||= {})[this.id] ||= []; }
  has(step) { return this.steps.includes(step); }
  add(def) { const c = Object.assign(CALLINGS[def.id] ||= { id: def.id, skills: [], path: [] }, def); this.G.skillsMore?.(c.skills.map(k => ({ ...k, own: c.id }))); if (c.cast) this.G.CAST = { ...this.G.CAST, ...c.cast }; if (c.init) safe('calling ' + c.id, c, 'init', this.G); this.open(true); }
  tell(ev, ...a) { const c = this.now; return typeof c[ev] === 'function' ? safe('calling ' + c.id, c, ev, this.G, ...a) : undefined; }
  // ---------- numbers ----------
  stat(n) { // what gear.stat gives comes on top of this; see worn() in game.js
    const c = this.now; let v = ADDS.has(n) ? 0 : 1; for (const b of c.path) for (const s of b.steps) if (this.has(s.id)) { if (s.stat?.[n]) v += s.stat[n]; if (s.times?.[n]) v *= s.times[n]; }
    const own = c.stat ? safe('calling ' + c.id, c, 'stat', this.G, n) : 0; if (own) ADDS.has(n) ? v += own : v *= own; if (n === 'atk' && this.G.arm === c.arm) v += (11 + (this.G.save.lvl - 1) * 2.6) * .08; return v;
  }
  // ---------- the path ----------
  get earned() { const s = this.G.save; return Math.max(0, s.lvl - 1) + (s.pathMore || 0); } // one point for every level, and some from hunts and the Well
  get spent() { const c = this.now; let n = 0; for (const b of c.path) b.steps.forEach((s, i) => { if (this.has(s.id)) n += s.cost ?? PRICE[i]; }); return n; }
  get free() { return this.earned - this.spent; }
  can(id) { const c = this.now; for (const b of c.path) { const i = b.steps.findIndex(s => s.id === id); if (i < 0) continue; if (this.has(id)) return 'have'; if (i && !this.has(b.steps[i - 1].id)) return 'locked'; return this.free >= (b.steps[i].cost ?? PRICE[i]) ? 'open' : 'poor'; } return 'locked'; }
  take(id) { if (this.can(id) !== 'open') return false; this.steps.push(id); this.G.snd.play('level'); this.G.store(); return true; }
  forget() { this.G.save.path[this.id] = []; this.clamp(); this.G.store(); } // free, at any lit waystone or shrine
  clamp() { const G = this.G, s = G.save; s.hp = Math.min(s.hp, G.maxHp); s.lt = Math.min(s.lt, G.maxLt); }
  // ---------- choosing ----------
  skillsAt(l) { return this.now.skills.filter(k => (k.lvl || 1) <= l).map(k => k.id); }
  choose(id, start) { // start: a new journey, so she begins with this calling's weapon in hand
    const G = this.G, s = G.save; if (!CALLINGS[id]) return false; const old = s.calling || 'warden', kits = s.kits ||= {}; if (!start) kits[old] = { kit: [...s.kit], arm: s.arm }; s.calling = id; const c = this.now; if (!s.own.includes(START[id])) G.own(START[id], true); if (start) { s.know = ['mend'].filter(k => (G.SKILL[k].lvl || 1) <= s.lvl); s.arms = [...new Set(['staff', c.arm])]; } this.open(true);
    const own = CALLINGS[old].skills.map(k => k.id), mine = c.skills.map(k => k.id); s.kit = kits[id] ? [...kits[id].kit] : start ? [mine[0], mine[1], mine[2], mine[3]].map(q => q || null) : s.kit.map((k, i) => own.includes(k) ? mine[own.indexOf(k)] || mine[i] : k);
    const arm = kits[id]?.arm || c.arm; delete s.wish; if (s.arm !== arm) { const ok = this.holds(arm); if (!s.arms.includes(s.arm)) s.arm = 'staff'; if (ok && (start || !G.arms)) s.arm = arm; else if (!ok || !G.wield(arm)) s.wish = arm; } this.clamp(); G.store(); G.ui?.calling?.(id); return true;
  }
  open(quiet) { // the calling's own skills open with her level
    const G = this.G, s = G.save; if (!s || !this.now.skills.length) return; for (const id of this.skillsAt(s.lvl)) if (!s.know.includes(id)) quiet ? s.know.push(id) : G.learn(id);
    s.kit = s.kit.map((k, i) => k || this.now.skills[i]?.id || null);
  }
  holds(k) { const A = this.G.arms; return A?.holds ? !!A.holds(k) : ['staff', 'blades', 'bow'].includes(k); } // can she take this kind in hand yet? Its moves come from a file of their own
  usable(id) { const k = this.G.SKILL?.[id]; return !k?.own || k.own === this.id; }
  tick(dt) { const s = this.G.save; if (s.wish && this.G.arms && !this.G.film && !this.G.a.act && this.holds(s.wish)) { const w = s.wish; delete s.wish; if (s.arms.includes(w) && s.arm !== w && !this.G.wield(w)) s.wish = w; } if (s.lvl !== this.level) { const up = s.lvl > this.level; this.level = s.lvl; this.open(!up); } this.tell('tick', dt); }
}

// The longer journey (notes/more.md): chapters that came over from the agents' game and stand between the steps of the first four acts. The old steps keep their numbers in the save.
// A chapter is a part: a folder in ./more/ with an index.js that exports `class Part`. This file decides whose turn it is, loads it, and passes on what the game asks.
//
//   static key, act, before       its name in the save, the act it belongs to, and the number of the old step it stands in front of (Infinity: free, never in the way)
//   steps = [{ text, to, at, did, pay?, have?, who? }]   like STAGES in story.js. Every one may be a function of G. `at` gives { x, y, zone, z? }
//   constructor(G, more)          cheap. Models are fetched in warm() or ensure(zone), and given back in free()
//   zones, ensure(zone), use(add), tick(dt), pass(add), stops(), enter(zone), leave(zone), slain(foe), goals(), route(a), music(zone), view(...)   as far as it has them, as in coast.js
//   more.next(part)               the step is done: says so, pays, keeps the journey and goes on. After the last step the chapter is done
import { ZONES, NAME } from './more/zones.js';
import { safe } from './safe.js';
import { PLACE } from './game.js';
const PARTS = [['den', 8, () => import('./more/den/index.js')], ['tide', 18, () => import('./more/tide/index.js')], ['theatre', 21, () => import('./more/theatre/index.js')], ['cold', 23, () => import('./more/cold/index.js')], ['caves', Infinity, () => import('./more/caves/index.js')], ['animals', Infinity, () => import('./more/animals/index.js')], ['beasts', Infinity, () => import('./more/beasts/index.js')], ['house', Infinity, () => import('./more/house/index.js')], ['town', Infinity, () => import('./more/city/index.js')]], FREE = PARTS.filter(p => p[1] === Infinity).map(p => p[0]) /* never in the way of the story: they give goals() of their own, kind 'side' or 'offer' */;
const val = (f, ...a) => typeof f === 'function' ? f(...a) : f;
export class More {
  // open: the parts that are finished. The others stay away from everybody until they are
  constructor(G, open = PARTS.map(p => p[0])) { this.G = G; this.open = open.includes('cold') && !open.includes('town') ? [...open, 'town'] : open; /* the grown town comes with the last act */ this.parts = {}; this.coming = {}; for (const [, , z] of ZONES) PLACE[z] ||= NAME[z]; }
  get w() { return this.G.save.more ||= {}; }
  of(key) { const s = this.w[key] ||= { n: 0 }; if (key === 'tide' && !s.got) { s.got = {}; s.seen ||= {}; s.ask ||= {}; } /* another journey opened on the same page has not been through ready() */ return s; }
  // the module of a part, fetched when its turn is near
  async need(key) { if (this.parts[key]) return this.parts[key]; const row = PARTS.find(p => p[0] === key); if (!row || !this.open.includes(key)) return null; return this.coming[key] ||= row[2]().then(async m => { const p = new m.Part(this.G, this); await p.ready?.(); return this.parts[key] = p; }).catch(e => { console.error('more', key, e); this.coming[key] = null; return null; }); }
  // for the cards of the title page: whether the file of a part is there. It is only fetched here, the part itself wakes up inside a journey
  near(key) { const C = this.files ||= {}; if (!C[key]) { C[key] = { s: 'way' }; C[key].p = PARTS.find(p => p[0] === key)[2]().then(() => { C[key].s = 'yes'; }, e => { C[key].s = 'lost'; console.warn('more', key, e); }); } return C[key].s; }
  // whose turn it is: the chapter that stands before the step the journey has come to. One that lies behind her already is an offer
  turn() { const n = this.G.save.stage; for (const [k, b] of PARTS) if (b === n && this.open.includes(k) && !this.of(k).done && !this.of(k).late) return k; return null; } // late: a part sets it in ready() for a journey that was already past its place when it came, though the number of the step is the same
  offers() { const n = this.G.save.stage; return PARTS.filter(([k, b]) => (b < n || b === n && this.of(k).late) && b !== Infinity && this.open.includes(k) && !this.of(k).done).map(p => p[0]); }
  step(key) { const p = this.parts[key], s = this.of(key); return p && !s.done ? p.steps[Math.min(s.n, p.steps.length - 1)] : null; }
  next(part) {
    const G = this.G, key = part.constructor.key, s = this.of(key), q = part.steps[s.n]; if (!q || s.done) return; if (q.pay) { G.save.coins += q.coins || 0; if (q.xp) G.gain?.(q.xp); } s.n++; if (s.n >= part.steps.length) s.done = 1; const say = val(q.did, G);
    if (say) G.ui.toast(say); G.snd.play(s.done ? 'quest' : 'item'); G.store?.(); G.ui.quest?.(G, true); part.stepped?.(s.n, s.done);
  }
  // ---------- what the game asks of the place she is in ----------
  get here() { const z = this.G.W.zone; for (const k in this.parts) if (this.parts[k].zones?.includes(z)) return this.parts[k]; return null; }
  has(z) { return Object.values(this.parts).some(p => p.zones?.includes(z)); }
  owner(z) { return { den: 'den', theatre: 'theatre', hulls: 'tide', tithe: 'tide', ebb: 'tide', sea: 'tide', cave: 'caves' }[z]; }
  async ready(z) { const p = await this.need(this.owner(z)); return p?.ensure?.(z); }
  pass(add) { for (const p of Object.values(this.parts)) p.pass?.(add); }
  // in the places of the older chapters: what a part puts there, and a person whose words belong to the step that is due. says(who) answers true when the part has spoken for them
  guest(add) { for (const p of Object.values(this.parts)) if (!p.zones?.includes(this.G.W.zone)) p.guest?.(add); }
  talk(who) { for (const k of [this.turn(), ...this.offers()]) if (k && this.parts[k]?.says?.(who)) return true; return false; }
  stops() { return Object.values(this.parts).flatMap(p => p.stops?.() || []); }
  // while a chapter is due, the road behind it is not taken yet. Returns the key of the chapter in the way
  bars(stage) { const k = this.turn(); return k && PARTS.find(p => p[0] === k)[1] === stage ? k : null; }
  async before(s) { const c = s?.more?.cold, due = PARTS.find(([k, b]) => b === s?.stage && this.open.includes(k) && !s.more?.[k]?.done); if (due) { this.near(due[0]); await this.files[due[0]].p; } /* so the first thing she reads is already the step of that chapter */ if (s?.stage >= 23 && (c?.n > 0 || c?.done) && (s.zone === 'land' || s.zone === 'deep')) { const p = await this.need('town'); await p?.grow(); } } // a journey that goes on in the grown town waits for it behind the loading picture
  tick(G, dt) { const k = this.turn(); if (k && !this.parts[k] && !this.coming[k]) this.need(k); if (!this._off || this._off < this.G.time) { this._off = this.G.time + 5; for (const q of this.offers()) if (!this.parts[q] && !this.coming[q]) this.need(q); for (const [k] of PARTS) if (this.open.includes(k) && !this.parts[k] && !this.coming[k] && this.w[k]?.done) this.need(k); /* a finished chapter keeps its doors open and its lamps lit */ for (const k of FREE) if (this.open.includes(k) && !this.parts[k] && !this.coming[k]) this.need(k); } for (const p of Object.values(this.parts)) if (p.tick) safe('more', p, 'tick', dt); }
  clear() { for (const p of Object.values(this.parts)) p.clear?.(); }
  // ---------- for the corner of the screen, the map and the arrow ----------
  task() { const h = this.here, k = h && !this.of(h.constructor.key).done ? h.constructor.key : this.turn(), q = k && this.step(k); if (!q) return null; const G = this.G; return { name: this.parts[k].constructor.act, text: val(q.text, G), have: val(q.have, G) || null, over: false, main: k === this.turn() }; }
  goals() {
    const G = this.G, L = [], k = this.turn(), put = (key, kind) => { const q = this.step(key), p = this.parts[key]; if (!q) return; const own = p.goals?.(); if (own?.length) { for (const g of own) L.push({ ...g, kind: g.kind === 'main' ? kind : g.kind, part: key }); return; } const a = val(q.at, G); if (a) L.push({ ...a, kind, to: val(q.to, G), text: val(q.text, G), who: q.who && (G.people[q.who]?.info.zone || 'land') === a.zone ? q.who : null, sign: q.who ? '!' : '', part: key }); };
    if (k) put(k, 'main'); for (const o of this.offers()) put(o, this.of(o).n ? 'side' : 'offer'); for (const f of FREE) if (this.parts[f]?.goals) L.push(...this.parts[f].goals()); return L;
  }
}

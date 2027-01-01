// One visit to the Drowned Hall: the hall, the two friends, the fight and the lamps that come out of the bird. index.js makes one each time she goes in, and everything it has made goes back when she comes out.
import { LEAN } from '../../shelf.js';
import { pack } from '../../load.js';
import { keep, safe } from '../../safe.js';
import { folksOf } from '../folks.js';
import { Hall, OX, ZONE, where } from './hall.js';
import { Show } from './show.js';
import { Band } from './band.js';
import { HEAD } from './words.js';
import { Hush } from '../tide/beasts/hush.js'; // cards about finds, skills and echoes wait until she comes out
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), POWER = 5;
export const WHO = ['captain', 'iseul'];
// what a hero of this point of the story has. Her blows and her life are measured against it, so better gear counts, but twice as good is not twice as easy
const USUAL = { atk: 29, hp: 205 };
export class Raid {
  // o: { tries, lost, won, home: { x, y, zone }, end(won, why) }
  constructor(G, o) { this.G = G; this.o = o; this.F = folksOf(G); this.show = null; this.on = 0; this.t = 0; }
  // behind the curtain: the files, the hall, the friends
  async raise() {
    const G = this.G, snd = G.snd; snd.chapter?.('wilds'); snd.chapter?.('court'); for (const k of ['fathom', 'queen3', 'glimmer']) snd.want?.(k); const [a, b] = await Promise.all([pack(where('den_heron')), pack(where('den_bits'))]); this.stock = { heron: a.heron, bits: b };
    this.hall = new Hall(G); await this.hall.raise(); const P = this.hall.P; P.mood = () => this.mood; P.view = (g, x, y) => this.show ? this.show.look(x, y) : [x, y]; this.need = 1; await this.F.need(WHO);
  }
  get mood() { const S = this.show; return !S ? 'den' : S.dark > .3 ? 'dennight' : S.lantern ? 'denwon' : S.F.bird.phase === 3 && !S.F.over ? 'denangry' : 'den'; }
  get fighting() { return !!this.show && !this.show.F.over; }
  enter() {
    const G = this.G, o = this.o; this.on = 1; G.hooks = []; this.zoom0 = G.zoomT; this.hall.enter(); this.cover(); for (const id of WHO) { const p = this.F.get(id); if (p?.a) p.a.info.zone = ZONE; } this.curtain = .5; this.flask = [G.save.flask, G.save.tea];
    const who = this.F.who(WHO, POWER).filter(w => this.F.get(w.id)?.a), edge = clamp(Math.sqrt((G.atk || USUAL.atk) / USUAL.atk), .85, 1.4), life = clamp(Math.sqrt(G.maxHp / USUAL.hp), .85, 1.35); G.save.hp = G.maxHp; G.save.lt = G.maxLt;
    this.show = new Show(G, { who, tries: o.tries || 1, won: o.won || 0, lost: o.lost || 0, own: POWER, edge, life, hard: G.level?.foe ?? 1, hall: this.hall, bird: this.stock.heron, bits: this.stock.bits, kit: this.stock.bits, seen: () => {}, told: (n, d) => this.told(n, d) }); this.band = new Band(G, this.show); this.wait9 = new Hush(G); G.cine = { x: OX, y: 9.6, t: 0, dur: 3.0, zoom: LEAN ? 13.6 : 15 };
  }
  // the game's own ways are covered while she is in here. A journey that is kept in here goes on in front of the door
  cover() {
    const G = this.G, H = this.o.home, me = this, base = Object.getPrototypeOf(G); this.own = ['fall', 'slain', 'store', 'spots'].map(k => [k, Object.getOwnPropertyDescriptor(G, k)]);
    G.store = () => { if (!G.playing || G.a.dead) return; const s = G.save; s.zone = H.zone; s.x = H.x; s.y = H.y; keep(s); }; G.fall = () => { if (me.show) me.show.heroDown(); else base.fall.call(G); }; G.slain = f => { if (!me.show) base.slain.call(G, f); };
    G.spots = () => { const b = me.show?.near; if (b) { G.usable = [b]; G.nearest = b; return b; } if (me.fighting && me.show.F.on || me.show?.F.over) { G.usable = []; G.nearest = null; return null; } return base.spots.call(G); };
    const f = G.finish; if (f) { const v = f.view; this.fin = [f, Object.getOwnPropertyDescriptor(f, 'view')]; f.view = (k, q) => q?.kind === 'heron' || q?.kind === 'deneel' ? false : v.call(f, k, q); } /* the bird is too tall for the game's own close views, show.js has better ones */
  }
  uncover() { const G = this.G; for (const [k, d] of this.own || []) { delete G[k]; if (d) Object.defineProperty(G, k, d); } this.own = null; if (this.fin) { const [f, d] = this.fin; delete f.view; if (d) Object.defineProperty(f, 'view', d); this.fin = null; } }
  // the two say once an evening what to do, when it happens for the first time
  told(n, d) {
    const F = this.show?.F; if (!F) return; const k = n === 'leg' ? 'open' : n === 'night' && d.on ? F.lamps.some(l => l.on) ? 'night' : 'cold' : n === 'feather' ? 'feather' : n === 'eel' ? 'eels' : n === 'phase' && d.n === 3 ? 'angry' : n === 'mark' && d.kind === 'storm' ? 'quill' : n === 'down' && d.m.me && F.me.lifts < F.most(F.me) ? 'fallen' : n === 'lamp' && !d.on ? 'blown' : ''; if (k) this.call(k);
  }
  call(k) { const S = this.show, said = this.said ||= {}, must = /night|cold|quill|feather|fallen/.test(k); if (said[k] || !S || S.F.over) return; const [who, t] = HEAD[k], m = S.F.men.find(q => q.id === who && !q.down) || S.F.men.find(q => !q.down), a = m && S.by.get(m)?.a; if (!a || !must && this.hush > this.t) return; said[k] = 1; this.hush = this.t + 2.4; this.G.ui.bubble(a, t); this.G.snd.word?.(who, t); }
  use(add) { if (this.show && !this.show.F.on && !this.show.F.over) add(OX, -14.9, 1.8, 'Go back out', () => this.o.end(null, 'left')); }
  goal() { const F = this.show?.F; return !F || F.on || F.over ? null : { x: OX, y: 5.4, z: 0 }; }
  // ---------- every frame ----------
  tick(dt) {
    const G = this.G; if (!this.on) return; this.t += dt; this.wait9?.tick(1); if (this.curtain > 0) { this.curtain -= dt; G.fadeT = 1; if (this.curtain <= 0) { G.fadeT = 0; G.ui.title('The Drowned Hall', 'It sleeps on one leg'); } } const S = this.show; if (!S) return;
    try { S.tick(dt); this.band?.tick(dt); this.bad = 0; } catch (e) { if (!this.bad) console.error('den', e); this.bad = (this.bad || 0) + dt; if (this.bad > 1.5 && !this.over) { this.over = 1; this.o.end(null, 'broken'); } return; } /* a fight that is broken lets everybody go */
    const F = S.F; if (F.on && !F.over) { const q = F.t - (F.t0 ?? F.t); if (q > 3.5) this.call('legs'); if (F.night && F.night.t > 3 && !F.lamps.some(l => l.on)) this.call('cold'); }
    if (F.over && !this.over && S.dead > (F.over === 'won' ? 11.5 : 1.8)) { this.over = 1; if (F.over === 'won') this.o.end(true, 'won'); else { const s = G.save; s.flask = Math.max(s.flask, this.flask[0], 2); s.tea = Math.max(s.tea || 0, this.flask[1] || 0); const why = this.why(S), go = () => { G.risen(); this.o.end(false, why); }; if (G.a.dead) G.ui.fallen(go); else go(); } }
  }
  // what hurt her most, for the advice at the door
  why(S) { const by = S.hurt9 || {}, sum = k => (by[k] || 0) + (k === 'foot' ? by.wave || 0 : 0), L = ['beak', 'foot', 'wing', 'dark', 'quill', 'cold', 'eel'].sort((p, q) => sum(q) - sum(p)), k = L[0] === this.o.why && sum(L[1]) > 0 ? L[1] : L[0]; return sum(k) ? k : 'beak'; }
  free() {
    const G = this.G; this.on = 0; this.wait9?.free(); this.wait9 = null; if (this.own) this.uncover(); this.band?.free(); this.band = null; if (this.show) { safe('den', this.show, 'free'); this.show = null; } try { G.magic?.cam?.end?.(1); } catch { /* there was none */ } if (this.hall) { this.hall.leave(); this.hall.free(); this.hall = null; } if (this.need) { this.F.free(WHO); this.need = 0; }
    if (this.stock) { for (const m of [this.stock.heron, ...Object.values(this.stock.bits)]) { m?.geo?.userData?.cast?.dispose?.(); m?.geo?.dispose?.(); } this.stock = null; } G.ui.boss(null); G.bossFoe = null; if (this.zoom0) G.zoomT = this.zoom0; G.cine = null; if (G.a.act && /^den/.test(G.a.act.name)) G.a.act = null; G.a.inv = 1.6; G.snd.bed?.({});
  }
}

// Small caves and hidden things in all lands. A faint sign in the picture shows each of them (signs.js), never an arrow, a goal or a word. Once found, a place has its name on the map, a cave can be entered,
// and the page of quests counts quietly what was found and keeps the letters. What lies where stands in things.js and nowhere else.
import { move } from '../../rig.js';
import { PLACE } from '../../game.js';
import { keep } from '../../safe.js';
import { nameOf } from '../../loot_table.js';
import { Cave, ZONE } from './cave.js';
import { CAVES, mid } from './plan.js';
import { LOOK } from './looks.js';
import { Signs } from './signs.js';
import { Card, safe } from './card.js';
import { Doors, mouthOf } from './doors.js';
import { THINGS, CAVE, MAPS, PIECES, WHOLE, BY } from './things.js';
const hyp = Math.hypot, SEAM = 58, PART = ['left', 'middle', 'right'], some = (n, one, many) => `${n} ${n > 1 ? many || one + 's' : one}`;
export class Part {
  static key = 'caves'; static act = 'Hidden places'; static before = Infinity;
  constructor(G, more) {
    this.G = G; this.more = more; this.zones = [ZONE]; this.steps = []; this.signs = new Signs(G); this.card = new Card(G); this.doors = new Doors(G); this.cave = null; this.t = 0; this.spot = new Map();
    // a journey that is kept while she is in a cave goes on in front of it, because the cave itself is only there while she is inside
    const store = G.store.bind(G), me = this; G.store = () => { const m = me.cave && G.W.zone === ZONE && me.from; if (!m) return store(); if (!G.playing || G.a.dead) return; const s = G.save; s.zone = m.z; s.x = m.x; s.y = m.y; keep(s); };
  }
  get w() { const w = this.more.of('caves'); w.found ||= {}; w.maps ||= {}; return w; }
  // ---------- where something is ----------
  // the ground at a hidden thing, or null while the land is closed, not built, or looks different there
  at(t) {
    const G = this.G, W = G.W, z = W.zone; if (t.z !== z || t.in && t.in !== this.cave?.n) return null; const P = W.places[z], key = P || (G.city ? W.land : this); if (t.grown && !G.city) return null; if (t.z === 'land' && !t.grown && t.x > SEAM && G.city) return null; const old = this.spot.get(t.id); if (old?.key === key) return old.p;
    const ok = (x, y) => (!P || P.f.K[P.f.at(x, y)] > 0) && W.free(x, y, .35); let p = null; for (const r of [0, .6, 1.2, 1.8, 2.4, 3]) { for (let a = 0; a < (r ? 10 : 1) && !p; a++) { const x = t.x + Math.cos(a * .628) * r, y = t.y + Math.sin(a * .628) * r; if (ok(x, y)) p = { x, y }; } if (p) break; } this.spot.set(t.id, { key, p }); if (!p) console.warn('hidden: no ground for', t.id); return p;
  }
  // deep under the sea at this hour: nobody can look at it now
  under(q) { const f = this.G.W.place?.f; return f?.wet !== undefined && f.wet - this.G.W.z(q.x, q.y) > .9; }
  // the three pieces of a map she holds
  whole(k) { const L = this.w.maps[k]; return !!L && [1, 2, 3].every(n => L.includes(n)); }
  open(t) { return !t.map || this.whole(t.map); }
  // ---------- the signs near her ----------
  look() {
    const G = this.G, w = this.w, z = G.W.zone, p = G.a.pos, L = []; THINGS.forEach((t, i) => { if (t.z !== z || w.found[t.id] || !this.open(t) || hyp(t.x - p.x, t.y - p.y) > 26) return; const q = this.at(t); if (!q || this.under(q) || Math.abs(G.W.z(q.x, q.y) - p.z) > 5) return; const d = hyp(q.x - p.x, q.y - p.y); if (d > 22) return; L.push([i + 1, q.x, q.y, t.look, t.map || w.led?.[t.id] ? 1 : t.hard ? .62 : .82, t.prop]); }); this.signs.set(L);
  }
  props() { const z = this.G.W.zone, w = this.w, L = []; for (const t of THINGS) { if (t.z !== z || t.in) continue; const n = t.cave ? w.found[t.id] && mouthOf(t.cave) : t.prop && (w.found[t.id] || this.open(t)) && t.prop; if (!n) continue; const q = this.at(t); if (q) L.push([t.id, n, q.x, q.y]); } return L; }
  // ---------- what can be done here ----------
  spots(add) {
    const G = this.G, p = G.a.pos, w = this.w, near = q => q && hyp(q.x - p.x, q.y - p.y) < 4 && Math.abs(G.W.z(q.x, q.y) - p.z) < 1.6; if (G.going) return;
    for (const t of THINGS) if (t.cave && t.z === G.W.zone && w.found[t.id]) { const q = this.at(t); if (near(q)) add(q.x, q.y, 2.8, `Go into ${CAVE[t.cave].name.replace(/^The/, 'the')}`, () => this.into(t)); }
    const s = this.signs.at(p.x, p.y, 2.8); if (s && near(s) && !(this.lookT > G.time)) add(s.x, s.y, 2.8, 'Look closer', () => { this.lookT = G.time + 1.8; const a = G.a; a.yawT = Math.atan2(s.x - p.x, -(s.y - p.y)); move(a, 'leanin', { slow: .8 }); G.snd.play('grass'); G.after(.7, () => { if (!a.dead) this.find(THINGS[s.id - 1], s); }); });
  }
  pass(add) { this.spots(add); } guest(add) { this.spots(add); }
  use(add) { const c = this.cave; if (!c) return; CAVES[c.n].ways.forEach((w, i) => add(c.ox + w[0], w[1], 2.6, 'Go out', () => this.out(i))); this.spots(add); }
  // ---------- something is found ----------
  find(t, at) {
    const G = this.G, w = this.w, s = G.save; if (!t || w.found[t.id]) return; w.found[t.id] = w.n = (w.n || 0) + 1; const o = t.got || {}, got = [], leaves = []; let note = '';
    if (o.c) { s.coins += o.c; got.push(some(o.c, 'coin')); } if (o.s) { s.scrap = (s.scrap || 0) + o.s; got.push(some(o.s, 'scrap of metal', 'scraps of metal')); } if (o.flask) { s.flask += o.flask; got.push(some(o.flask, 'red flask')); } if (o.tea) { s.tea += o.tea; got.push(some(o.tea, 'barley tea', 'barley teas')); } if (o.charm) { s.charm += o.charm; got.push('Moonsilver charm, +15 health'); }
    if (o.find && G.finds) try { const it = G.finds.ask('chest', { ...(o.find > 1 ? { r: o.find } : {}), ...(o.slot ? { slot: o.slot } : {}) }); got.push(nameOf(it)); G.after(.9, () => G.finds.drop(it, at.x, at.y - .7, G.W.z(at.x, at.y))); } catch (e) { console.warn('hidden, find', e); }
    if (t.paper) leaves.push(t.paper); if (t.to) { (w.led ||= {})[t.to] = 1; } if (t.piece) { const [k, n] = t.piece, L = w.maps[k] ||= []; if (!L.includes(n)) L.push(n); leaves.push({ name: `${MAPS[k]}, ${PART[n - 1]} piece`, text: PIECES[k][n - 1] }); if (this.whole(k)) leaves.push({ name: 'The three pieces fit together', text: WHOLE[k] }); else note = `${3 - L.length === 1 ? 'One piece is' : 'Two pieces are'} still missing.`; }
    if (t.cave) { note = 'One can go in here.'; } if (t.mark) note = [note, `The map now shows ${t.mark.replace(/^The/, 'the')}.`].filter(Boolean).join(' ');
    G.gain?.(12 + 6 * s.lvl); this.card.show({ name: t.what, text: t.why, leaves, got, note }); this.look(); this.doors.t = 0; G.store();
  }
  // ---------- into a cave and out again ----------
  into(t) { const G = this.G, n = t.cave, w = CAVES[n].ways[(t.mouth || 1) - 1] || CAVES[n].ways[0], q = this.at(t); if (G.going || G.bossFoe && !G.bossFoe.dead) return; this.from = { id: t.id, z: t.z, x: q.x, y: q.y - 1.5 }; PLACE[ZONE] = CAVE[n].name; G.go(ZONE, mid(n) + w[0], w[1], w[2] === 0 ? Math.PI : w[2]); this.want = n; }
  async ensure(z) { if (z !== ZONE) return; const n = this.want; if (!n) throw new Error('no cave was asked for'); this.end(); const c = new Cave(this.G, n, CAVE[n].name); try { await c.raise(); } catch (e) { c.free(); throw e; } this.cave = c; }
  enter() { const c = this.cave, G = this.G, w = this.w; if (!c) return; c.enter(); this.look(); if (!(w.been ||= {})[c.n]) { w.been[c.n] = 1; G.after(.8, () => { if (this.cave === c) G.ui.title(c.name, CAVE[c.n].text); }); } }
  // the far end of the Root Way is another land. Whoever comes out there has found that mouth too
  out(i) { const G = this.G, n = this.cave.n, t = THINGS.find(q => q.cave === n && (q.mouth || 1) === i + 1) || THINGS.find(q => q.cave === n); if (G.going) return; if (!this.w.found[t.id]) this.w.found[t.id] = this.w.n = (this.w.n || 0) + 1; const f = this.from, q = f && f.id === t.id ? f : { x: t.x, y: t.y - 1.5 }; G.go(t.z, q.x, q.y, 0); }
  // the cave is given back as soon as she is somewhere else, however she got there
  end() { const c = this.cave; if (!c) return; this.cave = null; try { c.leave(); c.free(); } catch (e) { console.error('cave', e); } }
  // ---------- what the game asks ----------
  route(a) { const P = this.G.W.places[ZONE], p = this.G.a.pos; if (!P) return null; if (!P.f.nav) P.f.grid(); const r = P.f.way(p, { x: a.x, y: a.y, z: a.z ?? P.f.z(a.x, a.y) }, []); return { next: r.next, len: r.len, all: r.pts, dz: 0 }; }
  music() { return this.cave ? LOOK[this.cave.n].music : null; } stops() { return []; } slain() {}
  tick(dt) {
    const G = this.G; if (this.t9 === G.time) return; this.t9 = G.time; if (!G.playing) { this.card.tick(dt); return; } const z = G.W.zone; if (this.cave && !G.going && z !== ZONE) this.end(); if (this.cave && z === ZONE) this.cave.tick(dt);
    if ((this.t -= dt) < 0) { this.t = .5; if (!G.going && !G.film) this.look(); } if (!G.film) this.signs.tick(dt); this.doors.tick(dt, () => this.props()); this.card.tick(dt);
  }
  clear() { this.signs.clear(); this.t = 0; }
  // ---------- the map and the page of quests ----------
  marks(z) { const w = this.w; return THINGS.filter(t => t.z === z && t.mark && w.found[t.id]).map(t => { const q = this.at(t) || t; return { x: q.x, y: q.y, name: t.mark, cave: t.cave }; }); }
  page() {
    const w = this.w, L = Object.keys(w.found).filter(k => BY[k]).sort((a, b) => w.found[b] - w.found[a]).map(k => BY[k]); if (!L.length) return ''; const n = L.filter(t => !t.mouth).length || 1, maps = Object.keys(w.maps).map(k => [k, [...w.maps[k]].sort()]);
    return `<details class="past9 hidden9"><summary data-go>${n === 1 ? 'One hidden thing' : `${n} hidden things`} found</summary>${maps.map(([k, N]) => `<h4>${MAPS[k]}</h4>${N.map(n => `<p class="leaf9">${safe(PIECES[k][n - 1])}</p>`).join('')}${this.whole(k) ? `<p class="leaf9">${safe(WHOLE[k])}</p>` : ''}`).join('')}${L.filter(t => t.paper).map(t => `<h4>${safe(t.paper.name)}</h4><p class="leaf9">${safe(t.paper.text)}</p>`).join('')}<h4>So far</h4><ul>${L.filter(t => !t.mouth).map(t => `<li>${safe(t.mark || t.what)}</li>`).join('')}</ul></details>`;
  }
}


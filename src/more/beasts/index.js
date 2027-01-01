// The great beasts (notes/more.md): one in each land, the last note on the hunts board. Three tracks lead to where it stands. She goes alone or with one or two friends, and each beast leaves one thing that nobody else has.
// The fight is in hunt.js (rules) and chase.js (picture), the numbers for one hero in rules.js, the creatures on the way in grounds.js.
import { folksOf } from '../folks.js';
import { HUNTS } from '../../hunts_list.js';
import { SOFT, EMBER } from '../../fx.js';
import { BEASTS, beast } from './beasts.js';
import { SOLO } from './rules.js';
import { NOTE, TRACKS, SAID } from './words.js';
import { WAY, LAIR } from './ways.js';
import { Stage } from './stage.js';
import { Lair } from './lair.js';
import { FOES } from '../../foes.js';
import { Grounds } from './grounds.js';
import './gifts.js';
const hyp = Math.hypot, rr = (a, b) => a + (b - a) * Math.random(), ID = 'gb_', NEAR = 7.5;
// who can come along to which beast, the first ones first. A friend is asked only when she knows them
const PALS = { vixen: ['captain', 'iseul'], bellwether: ['captain', 'iseul'], acre: ['captain', 'iseul'], clinker: ['orsel', 'iseul', 'captain'], tenant: ['merrit', 'iseul', 'captain'], hart: ['sable', 'bram', 'iseul'] };
// on the board it goes by its own name, drawn as the smaller kin whose movements it has. Their files come late, so it is asked each time
const great = D => { const K = FOES[D.kind], id = 'great_' + D.key; if (!K) return D.kind; FOES[id] ||= { ...K, name: D.name, sub: D.sub }; return id; };
export class Part {
  static key = 'beasts'; static act = 'The Great Beasts'; static before = Infinity;
  constructor(G, more) { this.G = G; this.more = more; this.steps = []; this.stage = new Stage(G); this.lair = new Lair(G, this); this.grounds = new Grounds(G); this.at = []; this.armed = 1; this.cool = 0; this.pin(); }
  get s() { const s = this.more.of('beasts'); s.won ||= {}; s.lost ||= {}; s.tr ||= {}; s.pals ||= {}; return s; }
  // ---------- the notes ----------
  pin() {
    const me = this; for (const D of BEASTS) { const k = D.key, S = SOLO[k], N = NOTE[k]; if (HUNTS.some(h => h.id === ID + k)) continue; HUNTS.push({ id: ID + k, beast: k, stage: S.stage, lvl: S.lv, zone: D.zone, get kind() { return great(D); }, title: N.title, name: D.name, by: S.by, place: S.place, tint: N.tint, size: 1.6, hits: 1, bite: 0, tw: [], how: 'beast', coins: S.coins, text: N.text, open: () => me.hangs(k), get at() { const [x, y] = me.next(k); return [x - OX(D.zone), y]; } }); }
  }
  // its note is the last one of its land
  hangs(k) { const H = this.G.hunts, S = SOLO[k], z = beast(k).zone, d = H?.data.done || {}; return !!this.s.won[k] || !!this.s.lost[k] || H?.data.on === ID + k || HUNTS.filter(h => !h.beast && h.zone === z && d[h.id]).length >= S.paid; }
  get hand() { const on = this.G.hunts?.data.on; return on?.startsWith(ID) ? on.slice(ID.length) : null; }
  next(k) { const n = this.s.tr[k] || 0; return n < 3 ? WAY[k][n] : LAIR[k]; }
  // ---------- which one is about ----------
  live(k) { const s = this.G.save; return !this.s.won[k] && s.stage >= SOLO[k].stage && (k !== 'acre' || !!s.wilds?.wim); } // the Acre lies where Wim is freed in the story
  get here() { const z = this.G.W.zone, D = BEASTS.find(b => b.zone === z); return D && this.live(D.key) ? D.key : null; }
  get seen() { const k = this.here; if (!k || (this.s.tr[k] || 0) < 3 || this.cool > this.G.time || this.other(k)) return null; const [x, y] = LAIR[k]; return { key: k, zone: beast(k).zone, x, y, day: 1 }; }
  // another hunt of hers has its place close by. Then the beast stays away
  other(k) { const H = this.G.hunts, n = H?.on; if (!n || n.h.beast || n.h.zone !== beast(k).zone) return false; const s = H.spot(n.h); return hyp(s.x - LAIR[k][0], s.y - LAIR[k][1]) < 22; }
  // ---------- tracks ----------
  tracks(dt) {
    const G = this.G, k = this.here, n = k && (this.s.tr[k] || 0); if (!k || n > 2 || this.stage.on || G.film || !G.playing) return; const [x, y] = WAY[k][n], p = G.a.pos, d = hyp(p.x - x, p.y - y); if (d > 18) { if (this.print) this.wipe(); return; } const z = G.W.z(x, y, p.z + .5);
    if (!this.print || this.print.k !== k + n) { this.wipe(); const a = Math.atan2(LAIR[k][0] - x, LAIR[k][1] - y); this.print = { k: k + n, L: [-1, 0, 1, 2].map(i => { const X = x + Math.sin(a) * i * 1.15 + (i % 2 ? .42 : -.42) * Math.cos(a), Y = y + Math.cos(a) * i * 1.15 - (i % 2 ? .42 : -.42) * Math.sin(a); return G.fx.decal('shade', X, Y, .46, { c: [.05, .03, .08, .62], fade: .3, z: G.W.z(X, Y, z + .5) + .03 }); }) }; }
    if (Math.random() < dt * 8) G.fx.one(x + rr(-1.3, 1.3), y + rr(-1.3, 1.3), z + .15, { shape: Math.random() < .5 ? EMBER : SOFT, c: [1, .80, .46], s: rr(.03, .07), s1: 0, life: 1.6, vz: rr(.2, .6), sway: .3 });
    if (d < 2.3 && !G.ui.talking && !G.ui.menu && Math.abs(p.z - z) < 2) { this.s.tr[k] = n + 1; G.ui.toast(TRACKS[k][n], 'hunt'); G.snd.play('huntcome', .4) || G.snd.play('item', .6); this.wipe(); if (n === 2) { G.after(1.6, () => G.ui.toast(`${beast(k).name} is close. ${beast(k).tip}`, 'hunt')); } G.ui.quest(G); G.store?.(); }
  }
  wipe() { const q = this.print; this.print = null; if (q) for (const m of q.L) this.G.fx.drop(m); }
  // the arrow: the note in her hand is shown by hunts.js. Without the note, but on the tracks, it is shown here
  goals() { const G = this.G, k = this.here; if (!k || this.hand === k || !(this.s.tr[k] > 0) || this.stage.on || this.other(k)) return []; const [x, y] = this.next(k); if (hyp(x - G.a.pos.x, y - G.a.pos.y) < 8) return []; return [{ kind: 'side', zone: G.W.zone, x, y, to: this.s.tr[k] < 3 ? 'The next track' : beast(k).name, text: this.s.tr[k] < 3 ? `Follow the tracks of ${beast(k).name}.` : beast(k).tip, sign: '', part: 'beasts' }]; }
  // ---------- friends ----------
  knows(id) { const s = this.G.save, m = s.met || {}, w = s.night || {}; return !!{ captain: s.stage >= 2, iseul: s.join, orsel: m.orsel || s.stage >= 18, merrit: m.merrit || s.coast?.lamp, sable: w.sable || m.sable, bram: w.bram || m.bram }[id]; }
  ask(k) {
    const G = this.G, F = folksOf(G), L = PALS[k].filter(id => this.knows(id)).slice(0, 2), N = id => F.row(id)?.name || id, pick = ids => () => { this.s.pals[k] = ids; G.store?.(); if (ids.length) G.ui.toast(`${ids.map(N).join(' and ')} will wait where it stands`, 'hunt'); }; if (!L.length) { this.s.pals[k] = []; return; }
    G.ui.dialog(SAID.who, [...(L.length > 1 ? [[`${N(L[0])} and ${N(L[1])}.`, pick(L)]] : []), ...L.map(id => [`${N(id)}.`, pick([id])]), ['I go alone.', pick([])]], G);
  }
  pals(k) { return (this.s.pals[k] || []).filter(id => this.knows(id)); }
  wait() {
    const G = this.G, q = this.lair.b, k = q?.D.key, L = k && !this.stage.on && !this.stage.busy ? this.pals(k) : [], on = L.length && hyp(q.x - G.a.pos.x, q.y - G.a.pos.y) < 34; if (on && !this.at.length) {
      this.at = L; const F = folksOf(G), s = WAY[k][2], a = Math.atan2(s[0] - q.x, s[1] - q.y); L.forEach((id, i) => { const b = a + (i ? .34 : -.34), p = F.get(id), v = G.W.slide({ x: q.x + Math.sin(b) * 10.5, y: q.y + Math.cos(b) * 10.5, z: q.z }, .36); p.to = { x: v.x, y: v.y }; p.yaw = null; }); this.spoke = 0; F.need(L);
    } else if (!on && this.at.length && !this.stage.busy && !this.stage.on) this.release(); if (this.at.length && !this.spoke && hyp(q?.x - G.a.pos.x, q?.y - G.a.pos.y) < 17) { const a = folksOf(G).get(this.at[0])?.a, T = SAID[this.at[0]]; if (a && T) { this.spoke = 1; const t = T[(this.s.lost[k] || 0) % T.length]; G.ui.bubble?.(a, t[1]); G.snd.word?.(...t); } }
  }
  release() { if (this.at.length) folksOf(this.G).free(this.at); this.at = []; }
  // ---------- the hunt ----------
  async begin(k) {
    const G = this.G, [x, y] = LAIR[k], told = {}; if (this.stage.on || this.stage.busy || this.s.won[k]) return; const ok = await this.stage.begin(k, { x, y, who: this.pals(k), lost: this.s.lost[k] || 0, lair: this.lair, done: r => this.over(k, r), seen: (t, n) => { if (/sip|late|lifted|won|lost|^down|wake/.test(n) || told[n]) return; told[n] = 1; G.ui.toast(t, 'hunt'); } });
    this.release(); if (!ok) { this.cool = G.time + 6; this.armed = 0; }
  }
  over(k, r) {
    const G = this.G, s = this.s, D = beast(k), S = SOLO[k], [x, y] = LAIR[k], p = G.a.pos; this.armed = 0; this.cool = G.time + (r.won ? 0 : 7); if (r.left) { if (!r.fault) G.ui.toast(`${D.name} goes back to its place`, 'hunt'); return; }
    if (!r.won) { s.lost[k] = (s.lost[k] || 0) + 1; { const t = SAID.hint[Math.min(1, s.lost[k] - 1)]; G.after(1.4, () => { if (!G.ui.talking) { G.ui.bubble?.(G.a, t[1]); G.snd.word?.(...t); } }); } G.ui.toast(`${D.name} has gone back to its place. ${D.tip}`, 'hunt'); G.store?.(); return; }
    s.won[k] = 1; G.gain(S.xp); G.save.kills++; const q = { x: p.x + (x - p.x) * .35, y: p.y + (y - p.y) * .35 }; for (let i = 0; i < 6; i++) G.loot('coin', q.x, q.y, 4, p.z); try { const it = G.finds?.ask('boss', { foe: k, u: S.find, plus: 1 }); if (it) G.finds.drop(it, q.x, q.y - .6, p.z); } catch (e) { console.error('great beast, find', e); }
    if (this.hand === k) { G.hunts.data.have = 1; G.ui.title(`${D.name}: done`, 'The pay waits at the hunts board'); G.snd.play('huntdone') || G.snd.play('quest'); } else G.ui.title(D.name, 'It lies down, and the land is quiet'); G.ui.quest(G, true); G.store?.();
  }
  // ---------- each picture ----------
  tick(dt) {
    const G = this.G; this.stage.tick(dt); if (!G.playing || G.film || G.going) return; const k = this.hand; if (k) { const d = G.hunts.data; if (this.s.won[k] && !d.have) { d.have = 1; G.ui.quest(G); } if (!this.s.won[k] && !this.s.pals[k] && !G.ui.menu && !G.ui.talking && !this.stage.on && !this.stage.busy && !(G.fightT > 0)) this.ask(k); }
    const ebb = this.ebb(); this.tracks(dt); this.wait(); this.grounds.tick(dt); const q = this.lair.b; if (!q || this.stage.on || this.stage.busy) return; const d = hyp(q.x - G.a.pos.x, q.y - G.a.pos.y); if (d > 14) this.armed = 1; if (this.armed && d < NEAR && ebb && Math.abs(G.a.pos.z - q.z) < 1.5 && q.body.fade >= 1 && !G.a.dead && !G.ui.talking && !G.ui.menu) { this.armed = 0; this.begin(q.D.key); }
  }
  // the Tenant's strand is under water at high tide. It is fought at low tide only, and the sea waits until the fight is over and half a minute longer
  ebb() {
    const G = this.G, C = G.coast; if (G.W.zone !== 'coast' || !C?.tide) return true; const low = C.tide.now === 'low'; if (this.stage.on && !C.clock.n) C.clock.t = Math.min(C.clock.t, 120); const q = this.lair.b; if (!q || low) { this.toldsea = 0; return true; }
    if (!this.toldsea && hyp(q.x - G.a.pos.x, q.y - G.a.pos.y) < 24) { this.toldsea = 1; G.ui.toast('The strand is under water. The Last Tenant can be fought when the sea has drawn back', 'wave'); } return false;
  }
  clear() { this.stage.cleared(); this.wipe(); this.release(); this.grounds.clear(); }
}
// hunts.js counts places from the middle of their land
const OX = z => ({ land: 0, rise: 600, fen: 1200, flats: 1800, night: 2400 }[z] || 0);

// The Tide, the fourth act (notes/more.md): the false moon pulls the sea up and the flames out of lanterns. Three islands, a boat of her own, and the amber that holds a flame.
// index.js: the steps, who says what, the harbours and the errands. lands/: ground and light of the islands. sea.js, sea/: the boat. orchard.js: the clock of the Low Orchard. people.js, words.js: the islanders
// beasts/: the Tithe Hen at the top nest and the Slow Reef on the water, built by somebody else. beasts/index.js exports hen(G, part) and reef(G, part), each { start(), stop(), tick?(dt), done }: the fight calls done(true) when it is won and done(false) when it is lost (or makes `done` a promise)
import { Isles } from './lands/isles.js';
import { ISLES, STEP, SPOTS, HIDE, SEA } from './lands/sea_plan.js';
import { PORTS } from './sea/plan.js';
import { seaRoute } from './sea/route.js';
import { Orchard } from './orchard.js';
import { Folk, FOLK } from './people.js';
import { TALE } from './words.js';
import { onmap } from './map.js';
import { Sea } from './sea.js';
import { ROAD } from '../../coast.js';
import { FOES } from '../../foes.js';
import * as STANDIN from './standin.js';
import { EMBER, SOFT } from '../../fx.js';
import { STAGES } from '../../story.js';
import { speak } from '../../masters_people.js';
import { part, fault } from '../../safe.js';
import { waiting } from '../../wait.js';
const hyp = Math.hypot, PI = Math.PI, near = (G, x, y) => hyp(G.a.pos.x - x, G.a.pos.y - y), BOAT = 'Nevertheless';
// places of the coast that the act needs: the edge of the quay where the boat lies, and the road home
const JETTY = { x: 3915.4, y: -1.1 }, HOME = { x: 3836.4, y: 40.2 };
export const TREE = { x: 7202, y: 41.2 }, BELL = { x: 7199.4, y: -28 };
const WILD = { tithe: [['gannet', 6578, 27, 1], ['gannet', 6612, 30, 1]], ebb: [['spume', 7200, -4, 2], ['hullback', 7207, 12, 1], ['spume', 7197, 21, 2]] };
// the errands: who asks, what it is, how many, where they lie. Birte's boxes swim on the open sea
const ERRAND = {
  birte: { zone: 'hulls', n: 3, to: 'Boxes of corks', text: n => `Sail out and fish Birte's boxes of corks out of the water, ${n} of 3`, back: 'Bring the corks to Birte in Oarsend', got: 'Box of corks', lie: [[8166, 34], [8146, -18], [8212, -36]], at: 'sea', pay: { coins: 150, flask: 1 } },
  hauk: { zone: 'tithe', n: 5, to: 'White feathers', text: n => `Pick up the white feathers in the corners of Tithe Rock, ${n} of 5`, back: 'Bring the feathers to Hauk on the quay of Tithe Rock', got: 'White feather', lie: [...HIDE.tithe.slice(1), [6579, 26]], at: 'tithe', pay: { coins: 150, tea: 1 } },
  siv: { zone: 'ebb', n: 3, to: 'Lumps of amber', text: n => `Find the lumps of amber in the corners of the Low Orchard, ${n} of 3`, back: 'Bring the amber to Siv on the sill of the Low Orchard', got: 'Lump of amber', lie: [HIDE.ebb[0], HIDE.ebb[5], HIDE.ebb[3]], at: 'ebb', pay: { coins: 180, charm: 1 } },
};
export class Part {
  static key = 'tide'; static act = 'The Tide'; static before = 18;
  constructor(G, more) {
    this.G = G; this.more = more; this.zones = ISLES; this.isles = new Isles(G); this.orchard = new Orchard(this); this.folk = new Folk(G); this.sea = null; this.fight = null; const go = (...a) => () => this.to(...a), sail = (port, x, y, z) => () => this.to(port, x, y, z), on = (port, there) => () => G.W.zone === PORTS[port].zone ? there : this.leg(port);
    this.steps = [
      { text: () => this.late ? 'Elder Omrec wants to speak with you about the flame in your lantern' : 'Elder Omrec wants to speak with you before you go into the evening', to: 'Elder Omrec', who: O, at: () => ({ x: -1, y: -.9, zone: 'land' }), did: 'You spoke with Elder Omrec', pay: 1, xp: 120 },
      { text: 'Ask the harbour mistress at the Lamp Coast about the amber. The road leaves the valley in the east', to: 'The Lamp Coast', at: go('coast', 3909.2, 1.2), did: 'You spoke with Merrit Sandry' },
      { text: 'Light the three sea fires of the Lamp Coast', to: 'The Lamp Coast', at: go('coast', 3909.2, 1.2), did: 'The three sea fires burn' },
      { text: 'Bring the light back to the Tall Lamp', to: 'The Tall Lamp', at: go('coast', 3951.4, -43.2), did: 'The Tall Lamp burns again' },
      { text: () => G.coast.here ? 'The Tall Lamp shows something out there. Speak with Merrit Sandry at Lantern Steps' : 'Ask Merrit Sandry at the Lamp Coast about the amber. The road leaves the valley in the east', to: () => G.coast.here ? 'Merrit Sandry' : 'The Lamp Coast', who: M, at: go('coast', 3909.2, 1.2), did: `The boat ${BOAT} is yours to sail`, pay: 1, xp: 160 },
      { text: on('hulls', 'Go ashore in Oarsend'), to: () => this.goal('hulls', 'Oarsend'), at: sail('hulls', ...STEP.hulls), did: 'You found Oarsend', pay: 1, xp: 220 },
      { text: on('hulls', 'Ask Hanno on the quay of Oarsend about the amber'), to: () => this.goal('hulls', 'Hanno'), who: 'hanno', at: sail('hulls', FOLK.hanno.x, FOLK.hanno.y - .9), did: 'You need a rope made of feathers', pay: 1, xp: 120 },
      { text: on('tithe', 'Ask Ulver on the quay of Tithe Rock for a rope made of feathers'), to: () => this.goal('tithe', 'Ulver'), who: 'ulver', at: sail('tithe', FOLK.ulver.x, FOLK.ulver.y - .9), did: 'The rope lies in the top nest', pay: 1, xp: 160 },
      { text: on('tithe', () => this.w.hen ? 'Take the rope out of the nest' : 'Climb the ladders of Tithe Rock to the top nest and get the rope back from the Tithe Hen'), to: () => this.goal('tithe', this.w.hen ? 'The feather rope' : 'The top nest'), at: () => this.to('tithe', SPOTS.lair_tithe.x, SPOTS.lair_tithe.y - (this.w.hen ? 0 : 6)) /* asked anew each time: after the fight it is the nest itself */, did: 'You have the feather rope', pay: 1, coins: 200, xp: 700 },
      { text: on('ebb', 'Bring the rope to Marit, the tide keeper of the Low Orchard'), to: () => this.goal('ebb', 'Marit'), who: 'marit', at: sail('ebb', FOLK.marit.x, FOLK.marit.y - .9), did: 'The tide bell rings again', pay: 1, xp: 160 },
      { text: on('ebb', () => this.orchard.dry ? 'Go down the steps and follow the green lamps to the oldest tree. Cut out the amber' : 'Ring the tide bell beside Marit and wait until the sea has gone'), to: () => this.goal('ebb', this.orchard.dry ? 'The oldest tree' : 'The tide bell'), at: () => G.W.zone === 'ebb' ? { ...this.orchard.dry ? { x: TREE.x, y: TREE.y - 1.4 } : BELL, zone: 'ebb' } : this.to('ebb', BELL.x, BELL.y), did: 'You have the amber that holds a flame', pay: 1, xp: 300 },
      { text: on('ebb', () => this.orchard.onsill() ? 'Show Marit the amber' : 'Get back up the steps before the sea comes'), to: () => this.goal('ebb', this.orchard.onsill() ? 'Marit' : 'The steps'), who: 'marit', at: sail('ebb', FOLK.marit.x, FOLK.marit.y - .9), did: 'The amber holds the flame', pay: 1, coins: 120, xp: 300 },
      { text: () => this.fight?.kind === 'reef' ? 'Sail close to the Slow Reef and throw the harpoon at its eyes. Steer away from the white rings' : this.leg('coast', 'Sail home to Lantern Steps. Something large moves in the open water'), to: () => 'Open water', at: () => G.W.zone === 'sea' ? { x: LAIR[0], y: LAIR[1], zone: 'sea' } : this.to('coast', 3904, -.4), did: 'The Slow Reef has gone down again', pay: 1, coins: 300, xp: 900 },
      { text: () => G.W.zone === 'land' ? 'Bring the amber to Elder Omrec' : this.leg('coast', G.coast.here ? 'Take the road back to the crossing and bring Elder Omrec the amber' : 'Sail home to Lantern Steps'), to: () => G.W.zone === 'land' ? 'Elder Omrec' : G.coast.here ? 'The road to the crossing' : 'Lantern Steps', who: O, at: () => G.coast.here ? { ...HOME, zone: 'coast' } : ISLES.includes(G.W.zone) ? this.to('coast', 3904, -.4) : { x: -1, y: -.9, zone: 'land' }, did: 'The amber sits in your lantern. No moon can pull the flame out now', pay: 1, coins: 200, xp: 500 },
    ];
    for (const q of this.steps) { const t = q.text, f = typeof t === 'function' ? t : () => t; q.text = () => { const v = f(G); return typeof v === 'function' ? v() : v; }; const at = q.at; q.at = g => this.struck ? null : at(g); }
  }
  get w() { return this.more.of('tide'); }
  // an older journey that is past the gate of dusk already: then this chapter is an offer
  get late() { return this.G.save.stage > 18; }
  async ready() { const s = this.w; s.seen ||= {}; s.got ||= {}; s.ask ||= {}; if (s.n >= 5 || s.done) this.launch(); }
  // ---------- where to go ----------
  goal(port, there) { const z = this.G.W.zone; return z === PORTS[port].zone ? there : z === 'sea' ? PORTS[port].name.replace(/^the /, 'The ') : ISLES.includes(z) || z === 'coast' ? `The ${BOAT}` : 'The Lamp Coast'; }
  leg(port, sea) { const z = this.G.W.zone, n = PORTS[port].name; return z === 'sea' ? sea || `Sail to ${n}. Point where you want to go` : ISLES.includes(z) || z === 'coast' && port !== 'coast' ? `Go aboard the ${BOAT} and sail to ${port === 'coast' ? 'Lantern Steps' : n}` : sea || 'Go to Lantern Steps at the Lamp Coast. Your boat lies there'; }
  // the next point on the way to x, y in the land of a harbour, from wherever she is
  to(port, x, y) {
    const G = this.G, z = G.W.zone, P = PORTS[port]; if (z === P.zone) return { x, y, zone: z }; if (z === 'sea') return { x: P.mouth[0], y: P.mouth[1], zone: 'sea' };
    if (ISLES.includes(z) || z === 'coast') { const q = this.pier(z); return { x: q.x, y: q.y, zone: z }; } return { ...ROAD, zone: 'land' };
  }
  // where she steps into her boat
  pier(z) { if (z === 'coast') return JETTY; const [x, y] = PORTS[z].berths[1], j = PORTS[z].jetty[0][0]; return { x: j + Math.sign(x - j) * .6, y }; }
  // on the islands and the sea every goal is ours, on the coast the coast's own chapter shows the way until the Tall Lamp burns
  ashore() { const s = this.w, G = this.G; return !s.done && s.n >= 1 && s.n <= 3 && !G.save.coast?.lamp && (G.coast?.here || G.W.zone === 'land'); }
  goals() {
    if (this.struck) return []; const G = this.G, L = [], z = G.W.zone, s = this.w, q = s.done ? null : this.steps[s.n]; if (q && !(this.ashore() && G.coast.here)) { const a = q.at(G); if (a) L.push({ ...a, kind: 'main', to: typeof q.to === 'function' ? q.to(G) : q.to, text: q.text(), who: q.who && G.people[q.who] && (G.people[q.who].info.zone || 'land') === a.zone && near2(a, G.people[q.who]) ? q.who : null, sign: q.who ? '!' : '' }); }
    for (const k in ERRAND) { const e = ERRAND[k], n = this.count(k), st = s.ask[k]; if (st !== 1) continue; if (n >= e.n) { if (z === e.zone) L.push({ kind: 'side', to: FOLK[k].name, x: FOLK[k].x, y: FOLK[k].y - .9, zone: z, text: e.back, who: k, sign: '?' }); continue; } if (z !== e.at || e.at === 'ebb' && !this.orchard.dry) continue; const p = this.lying(k).sort((a, b) => near(G, a[0], a[1]) - near(G, b[0], b[1]))[0]; if (p) L.push({ kind: 'side', to: e.to, x: p[0], y: p[1], zone: z, text: e.text(n) }); }
    return L;
  }
  route(a) {
    const G = this.G, p = G.a.pos, W = G.W; if (W.zone !== 'sea') { const f = W.place.f, z = a.z ?? W.z(a.x, a.y); if (!f.nav) f.grid(); const r = f.way(p, { x: a.x, y: a.y, z }, []); return { next: r.next, len: r.len, all: r.pts, dz: z - p.z }; }
    return seaRoute(this.sea?.mine || p, a);
  }
  // ---------- the boat ----------
  launch() {
    if (this.sea) return this.sea; onmap(); const S = this.sea = new Sea(this.G); S.boats.set('own', { id: 'own', kind: 'skiff', name: BOAT, colour: 1, eye: 1, state: 'quay', port: this.w.port || 'coast', berth: 1, on: [], captain: null, cargo: [], hull: 100 }); S.ready.then(() => { S.come = 1; S.sync(1); }); S.told = (d, x) => this.told(d, x); return S;
  }
  get boat() { return this.sea?.boats.get('own'); }
  // the boat is always where she is: whoever came by way lantern finds it at the quay
  moor() { const r = this.boat, k = this.G.W.zone; if (!r || this.sea.on || !PORTS[k] || k === 'land' || r.state !== 'quay' || r.port === k) return; r.port = this.w.port = k; this.sea.F.take('own'); this.sea.sync(1); }
  aboard() { const S = this.sea, r = this.boat; if (!S || S.on || S.busy || S.hop9) return; const G = this.G; if (!S.come) { if (G.waits) return; G.waits = true; waiting(S.ready, 'The open water').catch(e => fault('the boat', e)).then(() => { S.come = 1; G.waits = false; this.aboard(); }); return; } /* the boats are still on their way over the wire: the picture says so */ r.on = ['me']; r.captain = 'me'; this.casting = 0; if (this.G.W.zone === 'coast') { r.state = 'sea'; this.G.snd.play('ropeoff'); S.spot9.delete('own'); } S.hear({ t: 'aboard', boat: 'own', as: 'captain' }); }
  told(d, x) { if (d === 'land') { this.w.port = x; this.casting = -9; } else if (d === 'left') this.casting = -9; else if (d === 'cast') this.w.port = x; else if (d === 'haul') { const i = +x.id.slice(4); this.find('birte', i); } }
  // ---------- talking ----------
  step(n) { const s = this.w; if (s.n === n && !s.done) this.more.next(this); }
  say(key, opts, who) { const G = this.G, L = TALE[key]; G.ui.dialog(L, opts || null, G, who || G.people[L.find(l => l[0] && l[0] !== 'ara')?.[0]]); }
  tell(key, n, yes, fn) { this.say(key, [[yes, () => { this.step(n); fn?.(); this.G.store(); }]]); return true; }
  // at the gate of dusk, as long as this chapter is due
  barred() { const n = this.w.n; this.say(n === 0 ? 'gate_first' : n < 12 ? 'gate_amber' : 'gate_ring'); }
  // called over the noise of a fight, one after the other, over the heads of those who are there: shout('reef_up', id => Actor)
  shout(key, whose = k => this.G.people[k]) { const G = this.G; let t = 0; for (const [k, line] of TALE[key]) { const d = t; t += 1.5 + line.length * .045; G.after(d, () => { const a = k === 'ara' ? G.a : whose(k); if (a && !a.away) speak(G, k, a, line); }, 1); } return t; }
  // people of the older chapters. Answers true when it has spoken for them
  says(who) {
    const s = this.w, G = this.G, c = G.save.coast || {}; if (who === O && this.late && (STAGES[G.save.stage]?.who === O || s.n && s.n < 13)) return false; /* the main story needs his words for itself */ if (who === O && s.n === 0) return this.tell(this.late ? 'omrec_again' : 'omrec_song', 0, 'I will ask at the coast.', () => this.skip()); if (who === O && s.n > 0 && s.n < 13) { this.say('omrec_wait'); return true; } if (who === O && s.n === 13) return this.tell('omrec_ring', 13, 'Then I can go.', () => { s.ring = 1; G.fx.burst({ x: G.a.pos.x, y: G.a.pos.y, z: 1.2 }, 40, { shape: EMBER, c: [1, .68, .24], v: 1.8, up: 4, g: 1, s: .09, life: 1.2, r: .3 }); G.save.charm++; G.ui.toast('Moonsilver charm: +15 health', 'charm'); });
    if (who === M && c.lamp && s.n === 4) return this.tell('merrit_boat', 4, 'I will bring her back.', () => { this.launch(); }); if (who === M && c.lamp && s.n === 5) { this.say('merrit_sail'); return true; } return false;
  }
  // the chapter of the coast counts as the first part of this one. What is done there already is done here as well
  skip() { const s = this.w; if (s.done || s.n < 1 || s.n > 3) return; const c = this.G.save.coast || {}, n = c.lamp ? 4 : c.mole && c.wreck && c.cliff ? 3 : c.merrit ? 2 : 1; if (n > s.n) { s.n = n; this.G.ui.quest?.(this.G, true); this.G.store(); } }
  talk(who) {
    const s = this.w, G = this.G, n = s.n, e = ERRAND[who]; G.save.met[who] = (G.save.met[who] || 0) + 1;
    if (who === 'hanno') return n === 6 ? this.tell('hanno_amber', 6, 'I will get the rope.') : this.say(n > 10 || s.done ? 'hanno_late' : 'hanno_rope'); if (who === 'ulver') return n === 7 ? this.tell('ulver_rope', 7, 'Up the ladders, then.') : this.say(n > 8 || s.done ? 'ulver_late' : 'ulver_up'); if (who === 'tansin') { const k = G.save.met.tansin; return this.say(k === 1 ? 'tansin_first' : s.done || n > 12 ? 'tansin_late' : k % 2 ? 'tansin_1' : 'tansin_2'); }
    if (who === 'marit') return n < 9 && !s.done ? this.say('marit_early') : n === 9 ? this.tell('marit_rope', 9, 'Ring it when the sea goes out.', () => G.after(.5, () => this.orchard.ebb(), 1)) : n === 10 ? this.say('marit_wait') : n === 11 ? this.tell('marit_amber', 11, 'I will sail home.') : this.say('marit_late');
    if (e) { const st = s.ask[who] || 0; if (!st) return this.say(who + '_ask', [['I will keep my eyes open.', () => { s.ask[who] = 1; G.snd.play('quest'); this.lay(); G.ui.quest(G, true); G.store(); }], ['Not now.', null]]); if (st === 1 && this.count(who) >= e.n) return this.say(who + '_done', [['Gladly.', () => this.paid(who)]]); return this.say(who + (st === 1 ? '_wait' : '_late')); }
  }
  // ---------- the errands ----------
  count(k) { return (this.w.got[k] || []).length; }
  lying(k) { const g = this.w.got[k] || []; return ERRAND[k].lie.map((p, i) => [...p.slice(0, 2), i]).filter(p => !g.includes(p[2])); }
  find(k, i) { const G = this.G, s = this.w, e = ERRAND[k], g = s.got[k] ||= []; if (g.includes(i)) return; g.push(i); G.snd.play('item'); G.ui.toast(`${e.got}, ${g.length} of ${e.n}`); if (g.length === e.n) { G.snd.play('quest'); G.ui.toast(e.back); } this.lay(); G.ui.quest(G); G.store(); }
  paid(k) { const G = this.G, s = G.save, p = ERRAND[k].pay; this.w.ask[k] = 2; s.coins += p.coins; G.ui.toast(`+${p.coins} coins`, 'coin'); if (p.flask) { s.flask += p.flask; G.ui.toast('Red flask', 'flask'); } if (p.tea) { s.tea += p.tea; G.ui.toast('Barley tea', 'tea'); } if (p.charm) { s.charm += p.charm; G.ui.toast('Moonsilver charm: +15 health', 'charm'); } G.gain(150); G.snd.play('quest'); G.ui.quest(G, true); G.store(); }
  // what lies about: boxes in the sea are drawn by the fleet, the other things are lights with a small burst
  lay() { const D = this.sea?.F?.drift; if (!D) return; for (const k of [...D.keys()]) if (k.startsWith('cork')) D.delete(k); if (this.w.ask.birte === 1) for (const [x, y, i] of this.lying('birte')) D.set('cork' + i, { id: 'cork' + i, x, y, t: i * 2, n: 1, what: 'box' }); }
  glint(dt) { const G = this.G, z = G.W.zone; for (const k of ['hauk', 'siv']) { const e = ERRAND[k]; if (e.at !== z || this.w.ask[k] !== 1 || z === 'ebb' && !this.orchard.dry) continue; for (const [x, y] of this.lying(k)) { if (hyp(x - G.focus.x, y - G.focus.y) > 17) continue; const h = G.W.z(x, y), c = k === 'siv' ? [1, .66, .22] : [.94, .97, 1]; G.lights.push({ x, y, z: h + .5, r: 3, c, i: .8 }); if (Math.random() < dt * 7) G.fx.one(x + (Math.random() - .5) * .7, y + (Math.random() - .5) * .5, h + .15, { shape: EMBER, c, s: .06, s1: 0, life: 1.3, vz: .9 }); if (Math.random() < dt * 2.4) G.fx.one(x, y, h + .3, { shape: SOFT, c, s: .7, s1: .9, a: .35, life: .9 }); } } }
  // ---------- what the use key does ----------
  use(add) {
    const G = this.G, z = G.W.zone, s = this.w, S = this.sea; if (S?.on) { S.spots((x, y, r, l, f) => add(x, y, r, l, f)); return; } if (z === 'sea') return; const flat = (x, y) => Math.abs(G.W.z(x, y) - G.a.pos.z) < 1.6;
    for (const [k, p] of Object.entries(G.people)) if (!p.away) add(p.pos.x, p.pos.y, 2.7, k === 'iseul' && G.save.join ? null : `Talk to ${p.info.short}`, () => FOLK[k] ? this.talk(k) : null, p);
    this.moorings(add); const r = SPOTS['rest_' + z], id = 'td_' + z; if (r) add(r.x, r.y - 1.6, 2.2, 'Rest at the fire', () => this.rest(z, r)); if (this.fighting) return;
    for (const k of ['hauk', 'siv']) if (ERRAND[k].at === z && s.ask[k] === 1 && (z !== 'ebb' || this.orchard.now !== 'high')) for (const [x, y, i] of this.lying(k)) if (flat(x, y)) add(x, y, 2, k === 'siv' ? 'Pick up the amber' : 'Pick up the feather', () => this.find(k, i));
    if (z === 'ebb') { if ((s.n >= 10 || s.done) && this.orchard.now === 'high') add(BELL.x, BELL.y, 2.3, 'Ring the tide bell and wait for low water', () => this.orchard.ebb()); if (s.n === 10 && !s.done && this.orchard.now !== 'high') add(TREE.x, TREE.y, 3, 'Cut out the amber', () => this.amber()); }
    if (z === 'tithe' && s.n === 8 && s.hen && !s.done) add(SPOTS.lair_tithe.x, SPOTS.lair_tithe.y, 5, 'Take the feather rope', () => { G.snd.play('item'); this.step(8); });
  }
  moorings(add) { const r = this.boat, z = this.G.W.zone; if (!r || this.fighting || !PORTS[z] || this.sea.on) return; const q = this.pier(z); add(q.x, q.y, 3.2, `Go aboard the ${BOAT}`, () => this.aboard()); }
  guest(add) { if (this.G.W.zone === 'coast' && (this.w.n >= 5 || this.w.done)) this.moorings(add); }
  rest(z, r) { const G = this.G; G.climb.rest({ id: 'td_' + z, name: PORTS[z].name.replace(/^the /, 'The '), x: r.x, y: r.y - 1, z: G.W.z(r.x, r.y - 2), lit: () => {} }); }
  stops() { const s = this.G.save; if (!this.sea) return []; return ['hulls', 'tithe', 'ebb'].map(z => ({ id: 'td_' + z, name: PORTS[z].name.replace(/^the /, 'The '), zone: z, x: SPOTS['rest_' + z].x, y: SPOTS['rest_' + z].y - 2, z: 0, lit: !!s.posts['td_' + z], region: 'The Islands' })); }
  amber() { const G = this.G; G.snd.play('item'); G.snd.play('bell_mid', .5); G.a.yawT = PI; G.a.ges?.play?.('lift', { tag: 'say' }); G.fx.burst({ x: TREE.x, y: TREE.y + .6, z: G.a.pos.z + 1.2 }, 44, { shape: EMBER, c: [1, .64, .20], v: 1.6, up: 4, g: 1, s: .10, life: 1.3, r: .4 }); G.ui.title?.('The amber', 'It is warm, like a hand'); this.step(10); }
  washed() { this.G.store(); }
  lowwater(on) { if (on) this.fill('ebb'); else for (const f of [...this.G.foes]) if (f.zone === 'ebb' && !this.fight) this.G.remove(f); }
  fill(z) { const G = this.G; for (const [k, x, y, n] of WILD[z] || []) for (let i = 0; i < n; i++) { if (!FOES[k] || !G.models[FOES[k].model]) continue; const f = G.spawn(k, x + i * 1.6, y + (i % 2) * 1.2, {}); f.a.pos.z = G.W.z(f.a.pos.x, f.a.pos.y); if (f.home) f.home.z = f.a.pos.z; } }
  // ---------- coming and going ----------
  async ensure(z) { this.launch(); await Promise.all([this.isles.make(z), this.folk.need(z), z === 'sea' ? this.sea.ready : 0]); }
  enter(z) { const G = this.G; G.hooks = G.W.places[z]?.rings || []; G.snd.chapter?.('coast'); this.isles.enter(z); this.moor(); this.w.seen[z] = 1; if (PORTS[z]) { G.save.posts['td_' + z] ||= 1; } if (z === 'tithe') this.fill(z); if (z === 'ebb') this.orchard.ground(); if (z === 'hulls' && this.w.n === 5) G.after(3.4, () => this.step(5), 1); this.lay(); if (z === 'sea' && !this.sea.on && !this.sea.busy) G.after(.2, () => { if (G.W.zone === 'sea' && !this.sea.on) this.lost(); }, 1); }
  // she woke up on open water, after the game was closed there: she stands on the quay she came from
  lost() { const k = this.w.port || 'coast', P = PORTS[k], [x, y] = P.quay, r = this.boat; r.state = 'quay'; r.port = k; r.on = []; this.G.go(P.zone, x, y, PI); }
  leave() {} slain() {}
  music() { const b = this.G.snd.buf || {}; return b.music_coast ? 'coast' : 'land'; }
  clear() { this.still(); }
  // ---------- the two great beasts ----------
  // the fight begins when she comes to the place of the beast. Lost: it is given back, and begins again when she comes again
  async beast(kind) {
    if (this.fight || this.calling) return; this.calling = 1; const G = this.G, zone = G.W.zone; try { await this.herd(); const make = this.beasts[kind] || STANDIN[kind]; if (G.W.zone !== zone || G.a.dead) return; const f = await make(G, this); let over = 0; const end = won => { if (!over && this.fight === f) { over = 1; this.ended(kind, won); } }; f.kind = kind; if (typeof f.done?.then === 'function') f.done.then(end, () => end(false)); else f.done = end; this.fight = f; await f.start(); G.ui.quest(G, true); } catch (e) { fault('the beast ' + kind, e); this.still(); } finally { this.calling = 0; }
  }
  // fetched as soon as she is in the land of the beast, so that it is there before she sees the place. The code says itself from how far it wants to be called
  herd() { return this.herds ||= import('./beasts/index.js').catch(e => { fault('the great beasts', e); return STANDIN; }).then(b => this.beasts = b); }
  // a great beast fights with her: no goal and no marker in the picture until it is over. Before that the marker leads her to it
  get struck() { const f = this.fight; return !!f && !!(f.kind === 'hen' ? f.show?.F?.on : f.rules && f.rules.state !== 'near'); }
  get fighting() { const f = this.fight; return !!f && !(f.kind === 'hen' && f.show && !f.show.F?.on || f.kind === 'reef' && f.rules?.state === 'near'); } // the beast may be there and breathe for a while before anything begins
  still() { const f = this.fight; if (!f) return; this.fight = null; this.rested = this.G.time + 4; try { f.stop?.(); } catch (e) { fault('the end of a fight', e); } }
  ended(kind, won) {
    const G = this.G, s = this.w; this.still(); if (!won) { G.ui.quest(G, true); return; }
    if (kind === 'hen') { s.hen = 1; G.after(1.2, () => this.say('hen_end', null, G.people.ulver), 1); G.ui.quest(G, true); G.store(); } else { s.reef = 1; G.after(1.4, () => { this.say('reef_end', null, G.people.merrit); this.step(12); }, 1); }
  }
  watch() {
    const G = this.G, s = this.w, z = G.W.zone, f = this.fight; if (f && (z !== (f.kind === 'hen' ? 'tithe' : 'sea') || G.a.dead && !f.kneels)) return this.still(); if (f || s.done || this.calling || G.film || G.ui.talking || G.going || G.time < (this.rested || 0)) return;
    const hen = z === 'tithe' && s.n === 8 && !s.hen, reef = z === 'sea' && s.n === 12 && this.sea?.steering; if (!hen && !reef) return; if (!this.beasts) return void this.herd(); const C = this.beasts.CALL || {};
    if (hen && near(G, SPOTS.lair_tithe.x, SPOTS.lair_tithe.y) < (C.hen || 9) && (C.hen || G.a.pos.z > 11)) this.beast('hen'); else if (reef && hyp(this.sea.mine.x - LAIR[0], this.sea.mine.y - LAIR[1]) < (C.reef || LAIR[2] + 6)) this.beast('reef');
  }
  tick(dt) {
    const G = this.G, t = G.time; if (this.at === t) return; this.at = t; /* asked twice a picture: by the game for the place and by the frame for the chapter */ const z = G.W.zone, s = this.w, S = this.sea; if (this.zones.includes(z)) { part('the orchard clock', () => this.orchard.tick(dt)); this.isles.tick(dt); this.glint(dt); } else { if (this.orchard.el) this.orchard.tick(dt); if (this.isles.stray && !G.going) this.isles.left(); }
    this.watch(); this.fight?.tick?.(dt);
    if (!s.done && s.n >= 1 && s.n <= 3 && (this.lt = (this.lt || 0) - dt) < 0) { this.lt = .5; this.skip(); } if (S) { const b = S.F.get('own'); if (b) b.wet = z === 'coast' ? G.coast?.tide?.z : undefined; if (!S.on && z !== 'sea') this.moor(); /* aboard: the ropes come off by themselves */ if (S.on && S.at && !S.busy && !S.rise && !S.hop9 && !S.land9 && !S.wait9 && !S.mine.play) { if ((this.casting = (this.casting || 0) + dt) > .5) { this.casting = -9; S.say({ d: 'cast', boat: 'own' }); } } else if (!S.on) this.casting = 0; }
  }
}
const O = 'muryeong', M = 'merrit', near2 = (a, p) => hyp(a.x - p.pos.x, a.y - p.pos.y) < 4;
// where the Slow Reef rises: open water on the way home from the Low Orchard. x, y, how far its round reaches
export const LAIR = [8052, -14, 27];

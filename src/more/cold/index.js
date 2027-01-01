// Act 6, The Night of Cold Hearths (notes/more.md). People come back with the lights, Mistwater becomes a town, and those who have no lamp to go home to come down for its fires.
// Here stand the ten steps and who waits where. The fight is in fight.js, the rules of the night in rules.js, the films in films.js, every spoken line in words.js, and the town itself in ../city.
//   save.more.cold = { n, done, lit: { north: 1 }, got: { hesk: 1 }, gate, pairs: { west: 'wild' }, need: { west: { oil, wood, ore, bread, medicine } }, used: loads, load: 'oil', heavy, night: { west: { held, fire, gate } } }
import { Street } from './night/street.js';
import { GATES, KEYS, OUTER, FULL, prep } from './night/gates.js';
import { Stand } from './fight.js';
import { Posts } from './posts.js';
import { Loads, CARTS } from './loads.js';
import { Statue } from './statue.js';
import { PAIRS, FRIENDS5, LOADS, others, ready, bare } from './rules.js';
import { T, COUNT } from './words.js';
import { LEAN } from '../../shelf.js';
import { yawTo } from '../../game.js';
import { PEOPLE, talk } from '../../story.js';
import { ROAD } from '../../coast.js';
import { names } from '../../night.js';
const hyp = Math.hypot, NO = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'], cap = t => t[0].toUpperCase() + t.slice(1);
// the way on foot from one place to the next, for the arrow. She can also travel by the map
const ROADS = { land: { rise: [-31.6, 56.2, 'The mountain road'], fen: [-68, 4.4, 'The marsh road'], flats: [6, -50.2, 'The canyon road'], umbrel: [66, 44, 'The gate of dusk'], coast: null }, rise: { land: [600.6, -8.8, 'The road down'] }, fen: { land: [1259.4, -2.2, 'The road home'] }, flats: { land: [1800, 58, 'The road home'] }, coast: { land: [3834.8, 40.2, 'The road home'] }, night: { umbrel: [2428, 61, 'Umbrel'] }, deep: { land: [300, -18.8, 'The way up'] } };
const BELL = 'north'; // here she meets them for the first time
export class Part {
  static key = 'cold'; static act = 'The Night of Cold Hearths'; static before = 23;
  constructor(G, more) {
    this.G = G; this.more = more; this.posts = new Posts(this); this.loads = new Loads(this); this.off = []; const who = (id, o) => { const at = () => this.road(G.people[id]?.info.zone || 'land', G.people[id]?.pos), name = o.to; return { who: id, at, ...o, to: () => at()?.way || name }; }, gate = k => GATES[k];
    this.steps = [
      who('muryeong', { text: 'People keep arriving on every road, and all of them ask for the Elder. Talk to Elder Omrec.', to: 'Elder Omrec', did: 'Mistwater has become a town' }),
      who('captain', { text: 'Mistwater is a town now. Walk east to the great square. Captain Kestrin waits at the watch tower.', to: 'Captain Kestrin', did: 'Four gates, five fires' }),
      { text: 'Light the fires at the four gates of the town.', have: () => `${this.lit} of 4 burn`, did: 'Every gate has its fire' },
      { text: 'The lamps above the Garden Stair are going out, one after the other. Go up there. Captain Kestrin is on the way.', to: 'The Garden Stair', who: 'captain', at: () => this.there(...(this.posts.at('captain') && this.home ? [122.6, 67.6] : gate(BELL).rest)), did: 'The Bell Fire still burns' },
      who('muryeong', { text: 'Ask Elder Omrec who puts out lamps and then holds both hands over the fire.', to: 'Elder Omrec', did: 'The Unlit will come on the longest night' }),
      { text: () => `Ask for help where you have friends. Still to ask: ${FRIENDS5.filter(f => !this.s.got?.[f[0]]).map(f => f[2]).join(', ')}.`, have: () => `${this.got} of 4 are coming`, did: 'Everybody is on the way', pay: '200 coins', coins: 200, xp: 400 },
      who('captain', { text: 'Your friends sit around the Hearth. Talk to Captain Kestrin and say who stands at which gate.', to: 'Captain Kestrin', did: 'Everybody knows where to stand' }),
      { text: () => this.loads.text(), have: () => this.loads.have(), did: 'The gates are shut' },
      { text: () => this.stand.on ? `Keep ${this.gate.fire} burning until the third wave is over.` : `The longest night begins when you say so. Go to ${this.gate.fire} and call them.`, to: () => cap(this.gate.fire), at: () => this.stand.on ? null : this.there(...this.gate.hearth), did: () => this.s.night?.[this.s.gate]?.held ? `${cap(this.gate.fire)} still burns` : `${cap(this.gate.fire)} is out` },
      { text: () => this.stand.on ? 'Keep the Hearth burning until the Curfew is beaten.' : 'The Curfew has walked past all the gates. Run to the Hearth on the great square.', to: 'The Hearth', at: () => this.stand.on ? null : this.there(...gate('great').rest), did: 'The longest night is over', pay: '800 coins', coins: 800, xp: 1800 },
    ];
  }
  get s() { return this.more.of('cold'); } get street() { return this.street9; } get stand() { const S = this.stand9 ||= new Stand(this.G); S.street = this.street; return S; }
  get lit() { return OUTER.filter(k => this.s.lit?.[k]).length; } get got() { return Object.keys(this.s.got || {}).length; } get gate() { return GATES[this.s.gate || 'west']; }
  get home() { return this.G.W.zone === 'land' && !!this.G.city; }
  // ---------- where to ----------
  there(x, y) { return this.road('land', { x, y }); }
  road(zone, p) { const z = this.G.W.zone; if (!p) return null; if (z === zone) return { x: p.x, y: p.y, zone, z: zone === 'umbrel' ? p.z : undefined }; const R = ROADS[z], r = R && (R[zone] || R.land); if (r) return { x: r[0], y: r[1], zone: z, way: r[2] }; if (z === 'land' && zone === 'coast') return { ...ROAD, zone: z, way: 'The coast road' }; if (z === 'umbrel' || z === 'night') { const q = this.G.night?.P, b = q?.back; return b ? { x: b.x + (b.x < 1000 ? q.ox : 0), y: b.y, z: b.z, zone: z, way: 'The way back' } : null; } return null; }
  aim(zone, p, to, o = {}) { const a = this.road(zone, p); return a && { ...a, kind: 'main', to: a.way || to, sign: '', ...o }; }
  goals() {
    const G = this.G, s = this.s, a = G.a.pos, near = L => L.filter(Boolean).sort((p, q) => (p.far || 0) - (q.far || 0) /* a friend in this very place first, then the road that leads on to one, then the way back: else the arrow turns round halfway */ || hyp(p.x - a.x, p.y - a.y) - hyp(q.x - a.x, q.y - a.y)).map((g, i) => ({ ...g, kind: i ? 'side' : 'main' })); if (s.done || G.W.zone === 'land' && !G.city && s.n > 0) return null; const q = this.steps[s.n], text = typeof q.text === 'function' ? q.text() : q.text;
    if (s.n === 2) return near(OUTER.filter(k => !s.lit?.[k]).map(k => this.aim('land', { x: GATES[k].hearth[0], y: GATES[k].hearth[1] }, cap(GATES[k].fire)))).map(g => ({ ...g, text }));
    if (s.n === 5) { const L = near(FRIENDS5.filter(f => !s.got?.[f[0]]).map(([id, zone, name]) => { const p = G.people[id], i = p?.info || PEOPLE[id]; return this.aim(zone, G.W.zone === zone ? p?.pos : i || { x: 0, y: 0 }, name, { far: G.W.zone === zone ? 0 : G.W.zone !== 'land' && ROADS[G.W.zone]?.[zone] ? 1 : 2, who: G.W.zone === zone ? id : null, sign: G.W.zone === zone ? '!' : '' }); })), seen = new Set(); return L.filter(g => { const k = g.to; if (seen.has(k)) return false; seen.add(k); return true; }).map(g => ({ ...g, text })); }
    if (s.n === 7) return this.loads.goals().map(g => ({ ...g, text })); return null;
  }
  stepped(n, done) { this.posts.dirty = 1; if (this.street) this.show(); if (n === 3) this.signs(); if (n === 7) this.loads.begin(); if (done) this.over(); }
  // ---------- talking ----------
  say(L, o, who) { this.G.ui.dialog(L, o || null, this.G, who); } next() { this.more.next(this); }
  says(who) {
    const G = this.G, s = this.s, n = s.n, p = G.people[who], land = G.W.zone === 'land', old = ['About something else.', () => { this.mute = 1; try { talk(G, who); } finally { this.mute = 0; } }]; if (this.mute) return false; if (s.done) return this.later(who, p); if (this.stand9?.on) return true;
    if (who === 'muryeong' && land) { if (n === 0) { this.say(T.crowded, [['Then we should build.', () => this.build(), null, s.late ? 'Begins a side quest' : 'Begins the last part of the main story'], ['Later.', null], old], p); return true; } if (n === 4) { this.say(T.unlit, [['I will ask all of them.', () => this.next()], ['Give me a moment.', null]], p); return true; } if (n === 5) { this.say(T.unlitmore, [['I am on my way.', null], old], p); return true; } }
    if (who === 'captain' && land) {
      if (n === 1) { this.say(T.town, [['I will light them.', () => this.next()], ['Later.', null]], p); return true; } if (n === 2) { this.say(T.townmore, [['On my way.', null], old], p); return true; }
      if (n === 3 && this.posts.at('captain')) { this.say(T.road, [['Stay behind me, Captain.', () => this.skirmish()], ['Not yet.', null]], p); return true; } if (n === 4) { this.say([...(s.first ? [] : T.first), ...(s.first ? T.firstmore : [])], [['I will ask.', null], old], p); s.first = 1; return true; }
      if (n === 6) { this.say(T.plan, [...OUTER.map(k => [`At ${GATES[k].name}.`, () => this.pick(k)]), ['Not yet.', null]], p); return true; } if (n === 7) { const left = LOADS - (s.used || 0); this.say(T.ready(left), left ? [['I will carry a bit more.', null], ['Close the gates.', () => { this.loads.drop(); this.next(); }]] : null, p); return true; } if (n === 8) { this.say(T.away, null, p); return true; }
    }
    const f = FRIENDS5.find(q => q[0] === who); if (f && G.W.zone === f[1] && n === 5) { if (s.got?.[who]) { this.say([[who, T.done[who]]], null, p); return true; } this.say(T[who], [['Come to the Hearth.', () => { (s.got ||= {})[who] = 1; G.snd.play('quest'); G.ui.toast(`${f[2]} will come, and ${f[3]} too`); G.store(); G.ui.quest(G, true); this.posts.dirty = 1; if (this.got === 4) this.next(); }], ['I will ask again.', null]], p); return true; }
    if (land && n >= 7 && T.post[who] && this.posts.at(who)) { this.chat(who, p); return true; } return false;
  }
  chat(id, p) { const L = T.post[id]; this.c9 ||= {}; const i = this.c9[id] = ((this.c9[id] ?? -1) + 1) % L.length; this.say([[id, L[i]]], null, p); }
  hello(id) { return T.ring[id] || T.post[id]?.[0] || '...'; } statue9() { return this.statue ||= new Statue(this); }
  // the morning after has one thing to say, and then everybody talks as before
  later(who, p) { const L = { captain: T.after, muryeong: T.aftermur }[who], h = this.s.heard ||= {}; if (!L || h[who] || this.G.W.zone !== 'land') return false; h[who] = 1; this.say(L, null, p); return true; }
  // ---------- who stands where ----------
  pick(k) { const G = this.G, p = G.people.captain; this.say(T.pick, Object.entries(PAIRS).map(([id, q]) => [`${q.name}.`, () => this.plan(k, { [k]: id }), null, q.wish]), p); }
  // Kestrin makes a list for the others. It is a tidy list, but Kestrin was not there when they said where they would like to stand
  plan(k, P) {
    const p = this.G.people.captain, left = Object.keys(PAIRS).filter(q => !Object.values(P).includes(q)), free = ['west', 'south', 'north', 'east', 'great'].filter(g => !P[g]), full = { ...P }; free.forEach((g, i) => { full[g] = left[i]; }); const list = free.map(g => `${PAIRS[full[g]].name} ${g === 'great' ? 'with the Elder at the Hearth' : `at ${GATES[g].name}`}`);
    this.say(T.rest(list.slice(0, 2).join(', ') + '.').concat([['captain', `${list.slice(2).join(', ')}. ${T.list}`]]), [['That is good.', () => this.settle(k, full)], ['I would change that.', () => this.ask(k, P, free)]], p);
  }
  ask(k, P, free) { const g = free[0], left = Object.keys(PAIRS).filter(q => !Object.values(P).includes(q)); if (left.length === 1) return this.settle(k, { ...P, [g]: left[0] }); this.say(T.move(g === 'great' ? 'the Hearth, with the Elder' : GATES[g].name), left.map(id => [`${PAIRS[id].name}.`, () => this.ask(k, { ...P, [g]: id }, free.slice(1)), null, PAIRS[id].wish]), this.G.people.captain); }
  settle(k, P) { const s = this.s, rest = OUTER.filter(g => g !== k); s.gate = k; s.pairs = P; s.need = Object.fromEntries(KEYS.map(g => [g, bare(g)])); s.heavy = rest[Math.random() * rest.length | 0]; s.used = 0; s.load = null; this.next(); this.G.after(.5, () => this.say(T.work, null, this.G.people.captain)); }
  // ---------- what the town shows ----------
  // the state of fires, gates and lamps, in the words that street.js reads
  show() {
    const s = this.s, n = s.done || this.dawn ? 99 : s.n, harm = [], dark = []; if (n < 1 || !this.street) return; if (n <= 2) for (const k of OUTER) if (!s.lit?.[k]) harm.push({ at: k, kind: 'fire' });
    for (const k of OUTER) { const r = s.night?.[k], g = GATES[k]; if (!r) continue; if (!r.held) { harm.push({ at: k, kind: 'fire' }, { at: k, kind: 'stall' }, { at: k, kind: 'gate' }); for (const [x, y] of g.lamps.slice(0, 4)) harm.push({ at: k, kind: 'lamp', x, y }); } else if (r.gate < .5 && n < 99) harm.push({ at: k, kind: 'gate', mild: 1 }); }
    if (n >= 3 && n < 99) for (const k of OUTER) for (const f of GATES[k].from) if (k === (n < 7 ? BELL : s.heavy)) dark.push([f.x, f.y, 11]); else if (n >= 7) dark.push([f.x, f.y, 3.6]);
    const stage = n < 7 ? 'calm' : n === 99 ? 'over' : n === 7 ? (s.used || 0) > 2 ? 'eve' : 'signs' : 'on'; this.street.set({ stage, harm, dark, extra: n === 7 ? CARTS.flatMap(c => c.show) : [], gates: s.need && n < 99 ? KEYS.map(k => ({ key: k, need: Object.fromEntries(Object.entries(s.need[k]).map(([g, v]) => [g, [v, FULL[g]]])) })) : [] });
  }
  // the hour of the day belongs to the story now and then. Nothing of it is saved
  hour() { const s = this.s, n = s.n; if (s.done || !this.home) return null; return n === 2 && this.lit > 2 || n === 3 ? 'dusk' : n === 7 ? (s.used || 0) > 4 ? 'night' : (s.used || 0) > 1 ? 'dusk' : 'day' : n === 8 || n === 9 ? 'night' : null; }
  sky() {
    const G = this.G, want = this.hour(); if (want === this.hour9) return; this.hour9 = want; for (const f of this.off.splice(0)) f(); if (!want) return; const own = Object.getOwnPropertyDescriptor(G, 'moodName'); if (own) { this.hour9 = null; return; } Object.defineProperty(G, 'moodName', { configurable: true, get() { return this.film ? this.film.mood : this.W.zone === 'land' ? want : Object.getPrototypeOf(this).__lookupGetter__('moodName').call(this); } });
    const had = Object.hasOwn(G, 'scenery'), old = G.scenery; G.scenery = function (dt) { const s = this.save, d = s.dusk; if (this.W.zone === 'land' && !this.film) s.dusk = want === 'day' ? 0 : 1; try { return old.call(this, dt); } finally { s.dusk = d; } }; this.off.push(() => { delete G.moodName; if (had) G.scenery = old; else delete G.scenery; });
  }
  // ---------- what she can do ----------
  pass(add) {
    const G = this.G, s = this.s; if (!this.home || !this.street) return; this.posts.use(add); this.statue?.use(add);
    for (const k of OUTER) { const g = GATES[k], [x, y] = g.hearth; if (s.n === 2 && !s.done && !s.lit?.[k]) add(x, y, 2.7, `Light ${g.fire}`, () => this.kindle(k)); else if (s.done && s.night?.[k] && !s.night[k].held) add(x, y, 2.4, 'Look at the cold bowl', () => this.say([[null, T.dead]])); }
    if (s.done) return; if (s.n === 7) { this.loads.use(add); if (!s.load) add(...this.gate.hearth, 2.9, 'Close the gates', () => this.say(T.ready(LOADS - (s.used || 0)), [['I will carry a bit more.', null], ['Close the gates.', () => this.next()]], folks(this, 'captain'))); } if (s.n === 8 && !this.busy) add(...this.gate.hearth, 2.9, 'Call the night', () => this.say([['captain', T.away[0][1]]], [['Let them come.', () => this.night()], ['Not yet.', null]], folks(this, 'captain')));
  }
  kindle(k) { const G = this.G, s = this.s, [x, y] = GATES[k].hearth, z = G.W.z(x, y, 5); (s.lit ||= {})[k] = 1; G.a.yaw = G.a.yawT = yawTo(x - G.a.pos.x, y - G.a.pos.y); G.snd.play('beaconfire', .5); G.snd.play('fire'); G.fx.burst({ x, y, z: z + 1.3 }, 26, { shape: 1, c: [1, .72, .32], v: 2, up: 3, s: .08, life: 1 }); G.ui.bubble(G.a, T.bowls[k]); this.show(); G.store(); G.ui.quest(G, true); if (this.lit === 4) G.after(2.6, () => this.s.n === 2 && this.next()); }
  // the road above the garden goes dark, lamp after lamp
  signs() { const G = this.G, f = GATES[BELL].from[0]; if (!this.home) return; G.after(.4, () => { if (G.film || this.s.n !== 3) return; G.cine = { x: f.x, y: f.y - 6, t: 0, dur: 3.6, zoom: 17 }; G.snd.play('gust', .7); this.show(); this.street.lt = 1.4; }); }
  async build() {
    const G = this.G; if (this.busy) return; this.busy = 1; G.ui.menu = null; G.fadeT = 1; try { await new Promise(r => setTimeout(r, 650)); await this.grow(); await this.film('town'); this.next(); } catch (e) { console.error('the town', e); G.ui.toast('The masons are not ready yet. Ask again'); } this.busy = 0; G.fadeT = 0;
  }
  film(id) { const G = this.G; return new Promise(done => import('./films.js').then(m => m.play(G, this, id, done)).catch(e => { console.error('film', id, e); G.fadeT = 0; done(); })); }
  // ---------- the fights ----------
  async skirmish() { const G = this.G; if (this.busy) return; this.busy = 1; const ok = await this.stand.begin({ gate: BELL, who: ['captain'], prep: { oil: 0, wall: 0, bread: 0, medicine: 0 }, foes: [{ snuff: 5, taper: 1 }], waves: 1, done: r => { this.show(); if (r.won) { this.next(); G.after(1.2, () => { this.s.first = 1; if (!G.ui.talking && !G.ui.menu) this.say(T.first, null, G.people.captain); }); } else if (!r.left) G.ui.toast('The Bell Fire went out. Light it again and try once more'); else G.ui.toast('You left the gate. Captain Kestrin waits there'); } }); this.busy = 0; if (!ok) G.ui.toast('Something is missing. Try again in a moment'); }
  men(k) { return PAIRS[this.s.pairs[k]].ids; }
  async night() {
    const G = this.G, s = this.s, g = this.gate; if (this.busy) return; this.busy = 1; if (!s.eve) { await this.film('eve'); s.eve = 1; } const a = G.a.pos; if (hyp(a.x - g.at[0], a.y - g.at[1]) > 14) { a.set(g.rest[0], g.rest[1], G.W.z(...g.rest, 5)); G.focus.set(a.x, a.y, a.z); }
    this.posts.hush = 1; this.far = others(OUTER.filter(k => k !== s.gate).map(k => ({ key: k, men: this.men(k).length, prep: ready(k, s.need[k]), heavy: k === s.heavy, fit: PAIRS[s.pairs[k]].likes === k }))).map(q => ({ ...q, now: 1, at: q.held ? 1e9 : 70 + Math.random() * 120, t: 0 })); this.ft = 0;
    const ok = await this.stand.begin({ gate: s.gate, who: ['captain', ...this.men(s.gate)], prep: prep(s.gate, s.need[s.gate]), done: r => this.dawned(r) }); this.busy = 0; if (!ok) { this.posts.hush = 0; this.far = null; G.ui.toast('Something is missing. Try again in a moment'); }
  }
  // how the other fires do while she fights. She sees it in the five flames, and Kestrin calls out when one is lost
  beyond(dt) {
    const S = this.stand9?.show; if (!this.far || !S || (this.ft -= dt) > 0) return; this.ft = .5; for (const q of this.far) { q.t += .5; if (q.held) q.now = Math.max(q.fire, 1 - q.t / 260 * (1 - q.fire)); else if (!q.out) { q.now = Math.max(.08, 1 - q.t / q.at); if (q.t > q.at) { q.out = 1; q.now = 0; this.G.snd.play('bell_low', .5) || this.G.snd.play('gust', .6); const c = folks(this, 'captain'); if (c) this.G.ui.bubble(c, T.out[q.key]); this.G.ui.toast(T.out[q.key]); } } } S.board?.hear({ L: this.far.map(q => [q.key, q.out ? 0 : q.held ? Math.max(q.gate, 1 - q.t / 200) : 1 - q.t / q.at, q.now]) });
  }
  dawned(r) {
    const G = this.G, s = this.s; this.posts.hush = 0; if (r.left) { this.far = null; this.posts.dirty = 1; this.show(); G.ui.toast(`You left ${this.gate.name}. Call the night again at the fire`); return; }
    s.night = { [s.gate]: { held: !!r.won, fire: +(r.fire || 0).toFixed(2), gate: +(r.gate || 0).toFixed(2) } }; for (const q of this.far || []) s.night[q.key] = { held: q.held, fire: +q.fire.toFixed(2), gate: +q.gate.toFixed(2) }; this.far = null; this.next();
  }
  get lost() { return OUTER.filter(k => this.s.night && !this.s.night[k]?.held).length; }
  // those who can still stand at the end come to the Hearth. Of a lost gate nobody comes, unless there would be too few
  last() { const s = this.s, L = ['captain', ...this.men('great'), 'muryeong'], most = LEAN ? 6 : 8, put = k => { for (const id of this.men(k)) if (L.length < most && !L.includes(id)) L.push(id); }; if (s.night?.[s.gate]?.held) put(s.gate); for (const k of OUTER) if (k !== s.gate && s.night?.[k]?.held) put(k); for (const k of OUTER) if (L.length < 6) put(k); return L; }
  async curfew() {
    const G = this.G, s = this.s; if (this.busy || this.stand.on) return; this.busy = 1; this.posts.hush = 1; G.save.hp = Math.max(G.save.hp, G.maxHp * (s.tries ? 1 : .75)); const P = prep('great', s.need.great), more = Math.min(.45, .15 * (s.tries || 0)); for (const k in P) if (k !== 'wall') P[k] = Math.min(1, P[k] + more);
    const ok = await this.stand.begin({ gate: 'great', last: 1, who: this.last(), prep: P, done: r => this.end(r) }); this.busy = 0; this.wait9 = ok ? 0 : 3; if (!ok) this.posts.hush = 0;
  }
  async end(r) {
    const G = this.G, s = this.s; this.posts.hush = 0; this.posts.dirty = 1; if (r.left) { this.wait9 = 4; this.show(); G.ui.toast('The Curfew stands at the Hearth. Go back to the great square'); return; } if (!r.won) { s.tries = (s.tries || 0) + 1; G.store(); this.wait9 = 1; this.say(T.again, [['Then once more.', null]], G.people.captain); return; }
    s.night.great = { held: true, fire: +(r.fire || 0).toFixed(2) }; this.busy = 1; G.a.inv = 20; G.save.dusk = 0; await this.film('morning'); this.busy = 0; this.next();
  }
  over() {
    const G = this.G; G.save.hp = G.maxHp; G.save.lt = G.maxLt; this.posts.dirty = 1; this.show(); this.statue9().hidden = 0; G.store(); G.ui.credits?.({ lines: names(G), done: () => { G.store(); G.ui.title('Mistwater', this.lost ? `${NO[5 - this.lost]} of five fires came through the night` : 'Five of five fires came through the night'); } });
  }
  get count() { return COUNT(this.lost); }
  // ---------- all the time ----------
  // the town stands from the first step on, also when a journey is loaded
  wake() { const G = this.G; if (!G.city || this.street9) return; this.street9 = new Street(G); this.show(); if (this.s.done) this.statue9();
    // while the night lasts nobody offers her a small job, and no arrow leads away from the fires
    const guide = G.guide.bind(G); G.guide = dt => { guide(dt); if (this.war && (this.s.n === 9 || this.stand9?.on) && G.W.zone === 'land' && G.aims) G.aims = G.aims.filter(a => a.kind === 'main'); };
  }
  // due: she has just come from under the moon (Night.win). A journey that had reached step 23 before this act was there has seen its ending, and the act is an offer
  async ready() { const s = this.s; if (this.G.save.stage === 23 && !s.n && !s.done && !s.due) s.late = 1; if (this.s.n > 0 || this.s.done) await this.grow(); }
  // ../city looks after the town itself and the people who live there
  async grow() { const p = await this.more.need('town'); if (p) await p.grow(); if (!this.G.city) throw new Error('the town does not stand'); this.wake(); }
  get war() { return !this.s.done && (this.s.n === 8 || this.s.n === 9); }
  tick(dt) {
    const G = this.G; if (!this.street9) { if (G.city && (this.s.n > 0 || this.s.done)) this.wake(); return; } this.street9.tick(G, dt); this.stand9?.tick(dt); this.beyond(dt); this.sky(); this.posts.tick(dt); this.loads.tick(dt); this.statue?.tick(dt);
    if (this.home && !this.s.done && this.s.n === 9 && !this.stand9?.on && !this.busy && !G.film && !G.ui.talking && !G.going) { this.wait9 = (this.wait9 || 0) - dt; const g = GATES.great; if (this.wait9 <= 0 && hyp(G.a.pos.x - g.at[0], G.a.pos.y - g.at[1]) < 17) this.curfew(); }
  }
  enter() { this.posts.dirty = 1; }
  clear() { this.stand9?.cleared(); if (this.street9) this.street9.dirty = 1; this.posts.clear(); this.loads.clear(); this.hour9 = undefined; for (const f of this.off.splice(0)) f(); }
}
const folks = (P, id) => { const a = P.G.folks?.get(id)?.a; return a?.root.visible ? a : P.G.people[id]; };

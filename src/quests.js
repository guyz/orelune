import { NAMES, talk } from './story.js';
import { fault, safe } from './safe.js';
import { Kit, hyp, loadTales } from './quests_kit.js';
import { lock } from './quests_stage.js';
import { mainOf, rewards, tell } from './ui_quest.js';
// Side stories: people with a wish, told in a few steps. The stories themselves stand in quests_*.js; here is what carries them:
// who offers what, which step is on, the marks on the map, what is saved, and what stays in the world afterwards.
const FILES = ['land', 'climb', 'wilds', 'court'];
const GATES = { land: { rise: [-31.6, 56.2, 'The mountain road'], fen: [-68, 4.4, 'The marsh road'], flats: [6, -50.2, 'The canyon road'], night: [66, 44, 'The gate of dusk'] }, deep: { land: [300, -18.8, 'The way up'] }, rise: { land: [600.6, -8.8, 'The road down'], keep: [600, 131.4, 'Varrow Keep'] }, keep: { rise: [900, -7.4, 'The way out'] }, fen: { land: [1259.4, -2.2, 'The road home'], choir: [1156, 1.8, 'The Drowned Choir'] }, choir: { fen: [1500, -40.6, 'The way up'] }, flats: { land: [1800, 58, 'The road home'], furnace: [1752, 6.4, 'The Great Kiln'] }, furnace: { flats: [2100, -44.6, 'The way out'] }, coast: { land: [3834.8, 40.2, 'The road home'] }, night: { land: 'back', umbrel: 'out' }, umbrel: { night: 'back', palace: 'door' }, palace: { umbrel: 'back', well: [2972, -17.2, 'The Well'] }, well: { palace: 'door' } };
const next = (from, to) => { const Q = [[from]], seen = new Set([from]); while (Q.length) { const p = Q.shift(), k = p.at(-1); if (k === to) return p[1]; for (const j in GATES[k] || {}) if (!seen.has(j)) { seen.add(j); Q.push([...p, j]); } } return null; };
const call = (v, ...a) => typeof v === 'function' ? v(...a) : v;
// ---------- one story ----------
export class Tale {
  constructor(Q, D) { this.Q = Q; this.G = Q.G; this.D = D; this.id = D.id; this.K = null; this.part = null; this.kept = {}; this.order = D.steps.map(s => s.id); this.steps = Object.fromEntries(D.steps.map(s => [s.id, s])); }
  get s() { return this.Q.data[this.id] || {}; }
  get state() { const s = this.Q.data[this.id]; return s?.done ? 'done' : s?.step ? 'taken' : call(this.D.open, this.G, this) ? 'open' : 'shut'; }
  get step() { const s = this.Q.data[this.id]; return s && !s.done ? this.steps[s.step] : null; }
  get text() { return call(this.step?.text, this) || ''; }
  get zone() { return this.G.W.zone; }
  get p() { return this.G.a.pos; }
  far(x, y) { return hyp(this.p.x - x, this.p.y - y); }
  start(step) { const G = this.G; this.Q.data[this.id] = { step: step || this.order[0], at: Math.round(G.save.time || 0) }; this.Q.data.on = this.id; G.snd.play('quest'); G.ui.title(this.D.name, `New side quest${this.D.label ? `. ${this.D.label}` : ''}`); this.turn(); }
  go(step, more) { const s = this.Q.data[this.id]; if (!s || s.done || !this.steps[step]) return; Object.assign(s, more); s.step = step; this.Q.data.on = this.id; this.turn(); this.G.snd.play('ui'); }
  keep(more) { const s = this.Q.data[this.id]; if (s) { Object.assign(s, more); this.G.store(); } }
  // the story is over. o: title, coins, xp, path, charm, flask, tea, gear, weapon, glim
  end(o = {}) {
    const G = this.G, S = G.save, s = this.Q.data[this.id]; if (!s || s.done) return; s.done = 1; delete s.step; if (this.Q.data.on === this.id) this.Q.data.on = this.Q.taken[0]?.id || null; if (this.Q.data.pin === this.id) { this.Q.data.pin = null; if (this.Q.data.lead === 'side') this.Q.data.lead = 'main'; } G.snd.play('level'); G.ui.title(o.title || this.D.name, `Side quest finished${this.D.over ? `. ${this.D.over}` : ''}`);
    if (o.glim) S.glim = (S.glim || 0) + o.glim; s.due = [['xp', o.xp || 80], ...(G.finds && !o.weapon ? [['find', (o.xp || 80) >= 300 ? 3 : 2]] : []), ...['coins', 'flask', 'tea', 'charm', 'path', 'weapon', 'gear'].filter(k => o[k]).map(k => [k, o[k]])]; this.payT = .4; tell(G.ui, { kind: 'side', name: this.D.name, state: 'Finished', pay: rewards(s.due) }); this.turn();
  }
  // the thanks come one after the other. What is still owed stands in the save, so nothing is lost when the game is closed meanwhile
  pay(dt) {
    if ((this.payT = (this.payT ?? 1) - dt) > 0) return; const G = this.G, S = G.save, s = this.s, [k, v] = s.due.shift(); this.payT = k === 'xp' ? .8 : 1.5; if (!s.due.length) { delete s.due; this.payT = undefined; }
    if (k === 'xp') G.gain(v); else if (k === 'coins') { S.coins += v; G.ui.toast(`+${v} coins`, 'coin'); } else if (k === 'flask') { S.flask += v; G.ui.toast(`Red flask x${v}`, 'flask'); } else if (k === 'tea') { S.tea += v; G.ui.toast(`Barley tea x${v}`, 'tea'); } else if (k === 'charm') { S.charm += 1; G.ui.toast('Moonsilver charm: +15 health', 'charm'); } else if (k === 'path') { S.pathMore = (S.pathMore || 0) + v; G.ui.toast(v > 1 ? `${v} points for your path` : 'A point for your path', 'quest'); } else if (k === 'find') { if (G.finds) G.finds.got(G.finds.ask('hunt', { r: v, armour: 1 })); } else if (k === 'weapon') G.own(v); else if (k === 'gear') G.give(v); G.store();
  }
  drop() { delete this.Q.data[this.id]; this.turn(); }
  turn() { this.sleep(); this.wake(); this.G.ui.quest(this.G, true); this.G.store(); }
  // ---------- what stands in the world for it ----------
  wake() {
    const D = this.D, st = this.state, P = st === 'taken' ? this.step : st === 'done' ? D.after : st === 'open' ? D.before : null; this.st = st; this.part = null; this.wait = 0; if (!P) return; const Z = P.zone || D.zone; if (Z && ![].concat(Z).includes(this.zone)) return; if (!(P.needs || D.needs || []).every(k => this.G.models[k])) { this.wait = 1; if (this.zone === 'inside' && this.id === 'seven') this.G.land?.('court'); /* a phone that begins in the mask shop has not fetched the city yet */ return; }
    this.part = P; this.ill = 0; this.K = new Kit(this.G); try { P.enter?.(this, this.K); } catch (e) { fault('story ' + this.id, e); this.sleep(); }
  }
  sleep() { const P = this.part, K = this.K; this.part = null; this.K = null; if (P?.leave) safe('story ' + this.id, { f: () => P.leave(this, K) }, 'f'); K?.clear(); }
  tick(dt) {
    if (this.wait && (this.wait += dt) > 1.6) { this.wait = 0; this.wake(); } if (!this.K) { if (this.st === 'shut' && this.state !== 'shut') this.wake(); return; }
    try { const K = this.K; K.tick(dt); if (this.K === K) this.part.tick?.(this, dt, K); } catch (e) { fault('story ' + this.id, e); if (++this.ill > 20) this.sleep(); }
  }
  // ---------- talking ----------
  say(lines, opts, who) { const G = this.G, st = this.state; if (G.ui.next9 === undefined) G.ui.next9 = st === 'open' ? { kind: 'offer', name: this.D.name } : st === 'taken' ? { kind: 'side', name: this.D.name } : null; try { G.ui.dialog(lines, opts || null, G, who || G.people[(lines.find(l => l[0] && l[0] !== 'ara') || [])[0]] || null); } finally { G.ui.next9 = undefined; } }
  then(lines, f, word = 'Go on.', who) { this.say(lines, [[word, f]], who); }
}
// ---------- all of them ----------
export class Quests {
  constructor(G) {
    this.G = G; this.all = []; this.by = {}; this.visit = -1; this.put = new Set(); this.heard = new Set(); this.hook(); lock(G); loadTales(G);
    this.ready = Promise.all(FILES.map(n => import(`./quests_${n}.js`).then(m => m.STORIES).catch(e => { if (!/Failed to fetch|404/.test(e.message)) fault('stories ' + n, e); return []; }))).then(L => this.add(L.flat()));
  }
  // further stories from other files; the same ones again are left out
  add(list) { for (const D of list) if (!this.by[D.id]) { const t = new Tale(this, D); this.all.push(t); this.by[D.id] = t; } this.visit = -1; }
  get data() { return this.G.save.quests ||= { on: null }; }
  get taken() { return this.all.filter(t => t.state === 'taken'); }
  // for the journal: every story that was offered, taken or finished. text: what to do now. past: what was done
  get list() { return this.all.filter(t => t.state !== 'shut').map(t => { const s = t.s, i = t.step ? t.order.indexOf(s.step) : t.order.length, st = t.state; return { id: t.id, kind: t.D.kind || 'story', name: t.D.name, about: call(t.D.about, t) || '', who: t.D.who, giver: NAMES[t.D.who] || '', where: t.D.where || '', state: st, text: st === 'taken' ? t.text : st === 'done' ? call(t.D.end, t) || 'Complete.' : `${NAMES[t.D.who] || 'Somebody'} has something to ask of you.`, past: st === 'taken' ? t.order.slice(0, i).filter(k => !t.steps[k].quiet).map(k => call(t.steps[k].done, t)).filter(Boolean) : [], tracked: this.data.on === t.id }; }); }
  // Which side quest is on the screen. pin: she chose it herself, so it stays until it is finished or she goes back to the main story. Otherwise it is the one whose goal is nearest in the place she is in (nearby), and where there is none the last one stays
  get mine() { const L = this.taken.map(t => t.id); if (this.G.save.side === 1) L.push('blight'); return L; }
  current() { const d = this.data, L = this.mine; return L.includes(d.pin) ? d.pin : L.includes(d.on) ? d.on : L[0] || null; }
  active() { return this.by[this.current()] || null; }
  // what the arrow follows: 'main', 'side' (the one on the screen) or 'hunt'
  get lead() { const k = this.data.lead; return k === 'side' && this.mine.includes(this.data.pin) ? 'side' : k === 'hunt' && this.G.ui.inHand?.() ? 'hunt' : 'main'; }
  follow(kind, id) { const d = this.data; if (kind === 'side') { if (!this.mine.includes(id)) return; d.pin = d.on = id; } else d.pin = null; d.lead = kind; this.was = d.on; this.calm = this.G.time + 6; this.G.ui.quest(this.G); this.G.store(); }
  nearby(dt) {
    const G = this.G, d = this.data; if ((this.nearT = (this.nearT || 0) - dt) > 0) return; this.nearT = .8; const L = this.mine; if (d.pin && !L.includes(d.pin)) { d.pin = null; if (d.lead === 'side') d.lead = 'main'; G.ui.quest(G); } if (d.lead === 'hunt' && !G.ui.inHand?.()) { d.lead = 'main'; G.ui.quest(G); }
    if (d.on !== this.was || this.wasZ !== G.W.zone) { const z = this.wasZ !== G.W.zone; this.was = d.on; this.wasZ = G.W.zone; this.calm = G.time + (z ? 0 : 20); } if (d.pin || L.length < 2 || G.fighting || G.film || G.time < this.calm && G.time > this.calm - 30) return; // what was just taken or just went on stays for a while
    const z = G.W.zone, me = G.a.pos, now = this.current(), D = {}; for (const id of L) { const t = this.by[id], A = id === 'blight' ? (G.aims || []).filter(a => a.q === id) : [].concat(safe('story ' + id, { f: () => call(t.step.at, t) }, 'f') || []); for (const a of A) if (a && (a.zone || z) === z && isFinite(a.x)) D[id] = Math.min(D[id] ?? 1e9, hyp(a.x - me.x, a.y - me.y)); }
    const best = Object.keys(D).sort((a, b) => D[a] - D[b])[0]; if (best && best !== now && (D[now] === undefined || D[best] < D[now] * .7 - 4)) { d.on = this.was = best; this.calm = G.time + 6; G.ui.quest(G); }
  }
  // ---------- how it takes its place in the game ----------
  hook() {
    const G = this.G, spots = G.spots.bind(G), guide = G.guide.bind(G), quest = G.ui.quest.bind(G.ui); G.spots = () => { const b = spots(); try { return this.near(b); } catch (e) { fault('stories', e); return b; } }; G.guide = dt => { guide(dt); if (!G.playing) return; safe('side quest here', this, 'nearby', dt); const L = this.aims(G), solo = this.all.some(t => t.part?.solo); for (const m of G.aims) { const q = m.kind === 'main' && m.who && this.stand(m.who); if (!q) continue; const { x, y, z } = q.a.pos; m.x = x; m.y = y; if (m.z !== undefined) m.z = z; m.sign ||= '!'; G.goal.m.position.set(x, y, z + .15); } if (solo) G.aims.splice(0, G.aims.length); for (const m of L) if (!solo || m.kind === 'side') G.aims.push(m); };
    G.ui.quest = (g, flash) => { quest(g, flash); if (!G.ui.stories) safe('stories', this, 'panel', flash); };
  }
  panel() { // the story that is followed, below the great quest
    const t = this.active(), box = document.querySelector('.track .in'); if (!box || !t) return; const d = document.createElement('div'); d.className = 'task side'; d.innerHTML = `<h4></h4><p></p>${t.G.save.side === 1 ? '' : '<div class="way" data-k="side"></div>'}`; d.children[0].textContent = t.D.name; d.children[1].textContent = this.shown = t.text; box.append(d); box.closest('.track').classList.remove('off'); const w = d.querySelector('.way'); if (w) (this.G.ui.ways ||= []).push(w);
  }
  // somebody whom a story has given another place for a while: the great quest and other stories find them there
  stand(who) { const G = this.G, p = G.people[who]; if (!p?.away || (p.info.zone || 'land') !== G.W.zone || this.all.some(t => t.part?.solo)) return null; for (const t of this.all) for (const a of t.K?.folk || []) if (a.who === who && !a.label && !a.ghost && !a.path && !a.goal && a.fade > .3) return { t, a, p }; return null; }
  plain(who) { const G = this.G, o = { fen: 'wilds', choir: 'wilds', flats: 'wilds', furnace: 'wilds', night: 'night', umbrel: 'night', palace: 'night', coast: 'coast', light: 'coast' }[G.people[who].info.zone]; return o && G[o]?.talk ? G[o].talk(who) : talk(G, who); }
  lent(add) {
    const G = this.G; for (const who in G.people) { const q = G.people[who].away && this.stand(who); if (!q) continue; const { t, a, p } = q, M = this.matters(who).filter(m => m.t !== t), main = G.aims.some(m => m.kind === 'main' && m.who === who); if (!main && !M.length) continue; const own = a.talk1 ? () => a.talk1(a) : null;
      add(a.pos.x, a.pos.y, 2.7, `Talk to ${p.info.short}`, () => { if (!a.lent) { const was = a.lent = p.pos.clone(); t.K.end(() => p.pos.copy(was)); } p.pos.copy(a.pos); this.speak(who, main ? () => this.plain(who) : own || (() => {}), M, main && own); }, { look: a, z: a.pos.z, pull: .05 }); }
  }
  // marks for the map, the arrows and the heads of people
  aims(G) {
    const L = [], z = G.W.zone, on = this.active(), first = G.aims?.find(a => a.kind === 'main' && !a.tone)?.who; if (G.film) return L; for (const t of this.all) {
      if (t.state === 'taken') { const A = [].concat(safe('story ' + t.id, { f: () => call(t.step.at, t) }, 'f') || []); let here = 0; for (const m of A) if (m && (m.zone || z) === z) { here = 1; if (t === on || A.length === 1) L.push({ kind: 'side', zone: z, who: 'story_' + t.id, sign: '', to: t.D.name, ...m, q: t.id }); } if (!here && t === on && A[0]?.zone) { const m = this.road(z, A[0].zone, A[0].to || t.D.name); if (m) L.push({ ...m, q: t.id, far: A[0].zone, fx: A[0].x, fy: A[0].y }); } }
      else if (t.state === 'open' && !this.put.has(t.id) && !(t.D.who && t.D.who === first) /* whoever the main story waits for offers nothing else until that is said */) { const p = G.people[t.D.who]; if (p && !p.away && (p.info.zone || 'land') === z) L.push({ kind: 'offer', zone: z, x: p.pos.x, y: p.pos.y, ...(G.W.place ? { z: p.pos.z } : {}), who: t.D.who, sign: '!', to: p.info.short, why: t.D.why }); else if (t.D.spot && t.D.zone === z) L.push({ kind: 'offer', zone: z, who: 'story_' + t.id, sign: '!', ...call(t.D.spot, t) }); }
    } return L;
  }
  road(z, to, name) { const j = next(z, to), g = GATES[z]?.[j], P = this.G.W.place; if (!g) return null; if (typeof g === 'string') { const q = g === 'door' && z === 'well' ? P?.exit && { x: P.exit.x, y: P.exit.y - 1 } : P?.[g]; return q ? { kind: 'side', zone: z, x: q.x + P.ox, y: q.y, z: P.f.z(q.x + P.ox, q.y), to: name, who: 'story_road', sign: '' } : null; } return { kind: 'side', zone: z, x: g[0], y: g[1], ...(P ? { z: P.f.z(g[0], g[1]) } : {}), to: g[2], who: 'story_road', sign: '' }; }
  // what she can use right now: things and people of the stories, and words that people of the game have for her because of them
  near(b) {
    const G = this.G, a = G.a.pos; if (!G.playing || G.film) return b; const T = G.wanted, sought = o => !!T && o.label === T.label && hyp(o.x - T.x, o.y - T.y) < 1.2; let m = b ? sought(b) ? -99 : hyp(b.x - a.x, b.y - a.y) - .1 : 1e9, best = null; const add = (x, y, r, label, fn, o = {}) => { if (!label || o.z !== undefined && Math.abs(o.z - a.z) > 1.7) return; G.usable?.push({ x, y, r, label, fn, look: o.look, z: o.z }); const d = hyp(x - a.x, y - a.y), w = d - (sought({ x, y, label }) ? 99 : o.pull || 0); if (d < r && w < m) { m = w; best = { x, y, r, label, fn, look: o.look }; } };
    for (const t of this.all) if (t.K) { t.K.uses(add); t.part.use?.(t, add, t.K); } this.lent(add); if (this.more) for (const f of this.more) f(add); if (best) { G.nearest = best; return best; }
    const who = b?.look?.who; if (who && !b.told) { const M = this.matters(who); if (M.length) { const plain = b.fn; b.told = 1; b.fn = () => this.speak(who, plain, M); } } return b;
  }
  matters(who) { const L = []; for (const t of this.all) { const st = t.state, f = st === 'taken' ? t.step.talk?.[who] : st === 'done' && !t.s.told ? t.D.after?.talk?.[who] : null; if (f) L.push({ t, id: t.id + (t.s.step || st), name: t.D.word || t.D.name, late: st === 'done', fn: () => f(t) }); else if (st === 'open' && t.D.who === who && !this.put.has(t.id)) L.push({ t, id: t.id, name: t.D.word || t.D.name, offer: 1, fn: () => this.offer(t) }); } const S = this.G.save, told = S.quests.told || []; for (const [id, w, name, when, lines, end] of ASIDES) if (w === who && !told.includes(id) && when(S)) L.push({ t: { keep: () => (S.quests.told ||= []).push(id) }, id, name, late: 1, fn: () => this.G.ui.dialog(lines, end ? [[end, () => {}]] : null, this.G, this.G.people[who]) }); return L; }
  offer(t) { this.put.add(t.id); const yes = () => { this.put.delete(t.id); t.start(); }; yes.note9 = 'Takes this side quest'; const U = this.G.ui; U.next9 = { kind: 'offer', name: t.D.name }; try { t.D.offer(t, yes); } finally { U.next9 = undefined; } }
  speak(who, plain, M, own) { // the great quest first; when there are several things to talk about she chooses
    const G = this.G, main = G.aims.find(a => a.kind === 'main')?.who === who, L = M.filter(q => !q.late || !this.heard.has(q.id)), q = L[0]; if (!q) { for (const m of M) this.heard.delete(m.id); this.put.forEach(id => { if (this.by[id]?.D.who === who) this.put.delete(id); }); return plain(); }
    const run = q => { this.heard.add(q.id); if (q.late) q.t.keep({ told: 1 }); q.fn(); }; if (main && !own && L.every(m => m.offer)) return plain(); if (!main && L.length === 1 && !this.heard.has(q.id)) return run(q); G.ui.dialog([['', `${G.people[who]?.info.short || 'They'} looks up.`]], [...(main ? [[G.more?.bars(G.save.stage) && G.more.task()?.name || mainOf(G).name, plain, null, 'Main story']] : []), ...L.map(q => [q.offer && L.filter(o => o.offer).length < 2 ? 'What is troubling you?' : q.name, () => run(q), null, q.offer ? 'New side quest' : q.late ? '' : 'Side quest']), ...(main ? own ? [['Something else.', own]] : [] : [['Something else.', plain]])], G, G.people[who]);
  }
  clear() { for (const t of this.all) t.sleep(); this.visit = -1; }
  tick(dt) {
    const G = this.G; if (!G.playing) return; const film = !!G.film; if (film !== this.film) { this.film = film; for (const t of this.all) { if (film && t.K?.folk.some(a => a.who && G.people[a.who]?.away)) t.sleep(); /* a film needs its people */ else if (!film && !t.K) t.wake(); if (t.K) t.K.root.visible = !film; } } if (film) return; if (this.visit !== G.visit) { for (const t of this.all) t.sleep(); this.visit = G.visit; this.heard.clear(); this.put.clear(); for (const t of this.all) t.wake(); } for (const t of this.all) { if (t.s.due) t.pay(dt); t.tick(dt); }
    if ((this.pt = (this.pt || 0) - dt) < 0) { this.pt = .5; const t = this.active(); const w = t ? t.text : ''; if (w !== (this.shown || '')) { this.shown = w; G.ui.quest(G); } }
  }
}
// what people say once when something small has happened elsewhere: [id, who, about, when, lines, last answer]
const ASIDES = [
  ['hook', 'muryeong', 'the old hook', S => S.fish?.hook, [['muryeong', 'Where did you get that?'], ['ara', 'Out of the lip of a very large fish, in the tarn.'], ['muryeong', 'I was nine. I told everybody that I had caught the bottom.'], ['ara', 'And what did they say?'], ['muryeong', 'That the bottom does not pull.'], ['muryeong', 'Give it here. Ah. In my story it was bigger.'], ['muryeong', 'Is it well?'], ['ara', 'It has moss on its back, and it was in no hurry.'], ['muryeong', 'Then one of us did it right.']], 'I will greet it from you.'],
  ['ram', 'farmer', 'the ram', S => S.ram, [['farmer', 'That is a ram.'], ['ara', 'It is.'], ['farmer', 'With a saddle.'], ['farmer', 'I have walked behind a plough for thirty years. It never came into my head to sit on something.'], ['farmer', 'It ate my gatepost, by the way. I am not angry. It was a bad gatepost.']], 'It judges posts very strictly.'],
  ['fish6', 'dalha', 'the smell', S => Object.keys(S.fish?.seen || {}).length > 5, [['dalha', 'You smell of six kinds of fish.'], ['ara', 'You can tell them apart?'], ['dalha', 'I have a market stall. I can tell from the bridge what somebody is going to complain about.'], ['dalha', 'Sell the long ones to the inn. The short ones only make people sad.']], 'The long ones, to the inn.'],
];
let Q = null;
export async function init(G) { Q = G.quests = new Quests(G); await Q.ready; }
// a weapon that is waiting to be held up waits a little longer while her hands are full of ram or fish
const hush = G => { const A = G.armory; if (!A?.calm || A.hushed) return; A.hushed = 1; const calm = A.calm.bind(A); A.calm = () => !G.ride?.on && !G.fishing?.on && calm(); };
export const tick = (G, dt) => { hush(G); Q?.tick(dt); }, clear = () => Q?.clear();

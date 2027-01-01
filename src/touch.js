// Fingers instead of keys. The left thumb walks, anywhere on the left half. Under the right thumb lie the attack, the roll and the skills she carries.
// Nothing else stays on the screen: the flask comes when she is hurt, the tea when the lantern runs low, the great spell when it is ready, and one button says what can be done here. The rest waits behind the menu button.
import { coarse, inside, SIDE } from './side.js';
import { icon } from './icons.js';
import { skin } from './skin.js';
import { SIGN } from './teach.js';
import { route } from './story.js';
import { same } from './game.js';
import { RING } from './fx.js';
import { line, choose } from './ui_quest.js';
const $ = q => document.querySelector(q), KNOWN = 'saebyeok-thumb', hyp = Math.hypot, { abs, max } = Math, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const el = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; return d; };
const press = code => { for (const type of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true })); }; // what a key does, a button does as well
const RIDE = { land: 1, rise: 1, fen: 1, flats: 1, night: 1 }, WORD = [[/^talk/i, 'Talk'], [/^(open|unlock)/i, 'Open'], [/^(read|look)/i, 'Look'], [/^(light|kindle)/i, 'Light'], [/^(go|enter|climb|step|leave|return|down|up)\b/i, 'Go'], [/^(take|pick|gather)/i, 'Take'], [/^(ring|strike)/i, 'Ring'], [/^(throw|hook)/i, 'Hook'], [/^(rest|sit|sleep)/i, 'Rest'], [/^(knock)/i, 'Knock'], [/^(fish)/i, 'Fish'], [/^(buy|shop|trade)/i, 'Trade']];
export class Touch {
  constructor(G, ui, snd, again) {
    this.G = G; this.ui = ui; this.snd = snd; this.again = again; this.on = false; this.f = new Map(); this.x = this.y = 0; this.run = 0; this.far = 0; this.last = -1e9; this.walked = 0; try { this.walked = +(localStorage.getItem(KNOWN) || 0); } catch { /* storage is blocked */ } this.look = 0;
    const hud = $('#hud'), B = this.b = {}, S = ui.slots, own = (n, g) => { const d = el(`tb tb-${n} away`, `${g}<span></span>`); hud.append(d); skin(d, 'pane', { out: 1 }); B[n] = d; return d; };
    B.attack = S.attack.d; B.roll = S.roll.d; for (let i = 0; i < 4; i++) B['s' + i] = S[i].d; B.flask = S.flask.d; B.tea = S.tea.d; own('use', SIGN.hand); own('ram', SIGN.ram); own('guard', SIGN.guard); own('arm', icon('staff')); own('menu', SIGN.menu);
    this.ring = el('tring', '<i></i>'); this.knob = this.ring.firstChild; this.line = el('tline off', '<i></i>'); hud.append(this.ring, this.line);
    const o = { passive: false, capture: true }; for (const [k, f] of [['touchstart', 'start'], ['touchmove', 'move'], ['touchend', 'end'], ['touchcancel', 'end']]) addEventListener(k, e => { try { this[f](e); } catch (x) { console.warn('touch', x); } }, o);
    for (const k of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(k, e => e.preventDefault(), { passive: false }); // Safari would enlarge the page
    // after a tap the browser also sends the moves and clicks of a mouse. They do not mean that somebody took a mouse
    const hand = ui.hand; ui.hand = d => { if (d === 0 && performance.now() - this.last < 1500) return; hand.call(ui, d); this.set(d === 2); }; if (coarse()) ui.hand(2);
  }
  set(on) { if (this.on === on) return; this.on = on; document.body.classList.toggle('touch', on); if (!on) this.free(); }
  live() { const G = this.G, u = this.ui; return G.playing && !G.film && !u.menu && !u.talking && !u.booth && !G.leaving && !G.a.dead; }
  // ---------- which button a finger means: the nearest one, also when it is a little beside it ----------
  shown(d) { return !(this.calm && d.dataset.n) && !d.classList.contains('away') && !d.classList.contains('off') && d.offsetWidth > 0; }
  find(x, y) { let b = '', m = 1e9; for (const n in this.b) { const d = this.b[n]; if (!this.shown(d)) continue; const r = d.getBoundingClientRect(), q = hyp(x - r.x - r.width / 2, y - r.y - r.height / 2); if (q < r.width / 2 + 13 && q < m) { m = q; b = n; } } const e = this.G.echo?.ui?.e; if (e && this.shown(e) && e.classList.contains('full')) { const r = e.getBoundingClientRect(), q = hyp(x - r.x - r.width / 2, y - r.y - r.height / 2); if (q < r.width / 2 + 13 && q < m) b = 'great'; } return b; }
  over(q, x, y, more = 0) { const e = $(q), r = e?.getBoundingClientRect(); return !!r?.width && !e.classList.contains('off') && getComputedStyle(e).opacity > .3 && x > r.x - more && x < r.x + r.width + more && y > r.y - more && y < r.y + r.height + more; }
  start(e) {
    { const T = SIDE.on && e.target.closest?.('.tales'), t = e.targetTouches[0]; this.row = T && t ? { e: T, x: inside(t.clientX, t.clientY)[0], s: T.scrollLeft } : null; }
    this.at = e.timeStamp; this.last = performance.now(); if (!this.on) this.ui.hand(2); const G = this.G, u = this.ui, view = e.target?.id === 'view' || e.target === document.body || e.target === document.documentElement;
    if (!this.live()) { this.free(); if (!view) return; if (G.film) { e.preventDefault(); const t = e.changedTouches[0], [x, y] = inside(t.clientX, t.clientY); if (this.over('#film .skip', x, y, 18) && document.body.classList.contains('askskip')) { document.body.classList.remove('askskip'); this.skipT = 0; G.cut(G.film); } else { this.skipT = 3.2; document.body.classList.add('askskip'); } } else if (u.talking && !$('.opts')?.children.length) { e.preventDefault(); u.next(); } else if (G.rites?.show) press('Space'); return; }
    if (e.target.closest?.('.fan .one,#rate button')) return; e.preventDefault(); for (const t of e.changedTouches) this.down(t.identifier, ...inside(t.clientX, t.clientY));
  }
  late9(x, y) { // the sheet has just gone while the finger was on its way: the press still counts
    if (!(performance.now() - this.newsEnd < 750)) return false; const r = $('.track').getBoundingClientRect(); return !!r.width && x > r.x && x < r.x + r.width && y > r.y && y < r.y + r.height;
  }
  row9(x, y) { // the quest under the finger, on the sheet or in the line: the row that is nearest in height
    const L = [...document.querySelectorAll(this.over('.track', x, y) || this.late9(x, y) ? '.track .task[data-lead]' : '.quest1 .q9[data-lead]')]; let b = null, m = 1e9; for (const e of L) { const r = e.getBoundingClientRect(), d = Math.max(r.y - y, y - r.y - r.height, 0); if (d < m) { m = d; b = e; } } return b;
  }
  down(id, x, y) {
    const G = this.G, I = G.inp, n = this.find(x, y), f = { n, k: '', x0: x, y0: y, x, y, t: performance.now(), t0: this.at }; this.f.set(id, f); if (G.magic?.cam) { G.magic.cam.skip(); }
    if (n) { this.halt(); this.b[n]?.classList.add('held'); f.k = 'button'; if (n === 'attack') { I.attack = true; G.holdAttack = true; G.holdMouse = false; G.mouse.t = -9; } else if (n === 'roll') I.roll = true; else if (n === 'guard') { G.holdGuard = true; G.holdMouse = false; G.mouse.t = -9; } else if (n === 'use') { press('KeyE'); G.holdUse = true; } return; }
    if (this.over('.map', x, y)) f.tap = 'KeyM'; else if (this.over('.track', x, y) || this.over('.quest1', x, y, 9) || this.late9(x, y)) { f.tap = 'KeyL'; f.row = this.row9(x, y); } else if (this.over('.me', x, y)) f.tap = 'Tab'; else if (this.over('.prompt', x, y, 10) || this.over('.finmark', x, y, 10)) f.tap = 'KeyE';
    if (!f.tap && x < innerWidth * .42 && ![...this.f.values()].some(q => q.k === 'stick')) { f.k = 'stick'; this.steer(f); } else f.k = 'free';
  }
  move(e) {
    const i = e.target; if (SIDE.on && i.type === 'range') { const r = i.getBoundingClientRect(), t = e.targetTouches[0]; if (t) { i.value = +i.min + (i.max - i.min) * (inside(t.clientX, t.clientY)[0] - r.x) / r.width; i.oninput?.(); } return; } // the browser does not know that a slider of the turned page lies on its side
    if (this.row) { const t = e.targetTouches[0], R = this.row; if (t) R.e.scrollLeft = R.s + R.x - inside(t.clientX, t.clientY)[0]; return; } // nor does it slide a row of cards there
    if (!this.f.size) return; e.preventDefault(); this.last = performance.now(); for (const t of e.changedTouches) { const f = this.f.get(t.identifier); if (!f) continue; [f.x, f.y] = inside(t.clientX, t.clientY); if (f.k === 'free' && f.x0 < innerWidth * .42 && hyp(f.x - f.x0, f.y - f.y0) > 16 && ![...this.f.values()].some(q => q.k === 'stick')) { f.k = 'stick'; f.tap = null; } if (f.k === 'stick') this.steer(f); }
    const L = [...this.f.values()].filter(f => f.k === 'free'); if (L.length === 2) { const d = hyp(L[0].x - L[1].x, L[0].y - L[1].y); for (const f of L) f.pinch = 1; if (this.pinch) this.G.zoomT = clamp(this.G.zoomT * this.pinch / Math.max(20, d), 7.5, 16); this.pinch = d; } else this.pinch = 0;
  }
  end(e) {
    this.at = e.timeStamp; this.last = performance.now(); if (!this.snd.on || this.snd.c?.state !== 'running') this.snd.start(); /* Safari lets sound begin only when a finger is lifted */ if (!this.f.size) return; const up = e.type === 'touchend';
    for (const t of e.changedTouches) { const f = this.f.get(t.identifier); if (!f) continue; this.f.delete(t.identifier); [f.x, f.y] = inside(t.clientX, t.clientY); this.pinch = 0; if (e.cancelable) e.preventDefault(); this.lift(f, up); }
  }
  lift(f, up) {
    const G = this.G, I = G.inp, n = f.n; if (n) this.b[n]?.classList.remove('held'); if (f.k === 'stick') { this.x = this.y = this.run = 0; I.x = I.y = 0; I.sprint = false; if (up && this.live() && this.brief(f)) this.touchAt(f.x, f.y); return; }
    if (n === 'attack') { G.holdAttack = G.holdMouse = false; return; } if (n === 'guard') { G.holdGuard = false; return; } if (n === 'use') { G.holdUse = false; return; } if (!up || !this.live()) return; const slid = this.slid(f);
    if (/^s\d$/.test(n)) { if (slid) this.aim(slid); else G.mouse.t = -9; I.skill = +n[1]; } else if (n === 'great') { if (f.long) return; if (slid) this.aim(slid); else G.mouse.t = -9; G.echo?.cast(); } else if (n === 'flask') I.flask = true; else if (n === 'tea') G.tea(); else if (n === 'arm') G.nextArm(); else if (n === 'ram') press('KeyF'); else if (n === 'menu') press('Tab');
    else if (f.k === 'free' && !f.pinch && this.brief(f)) { if (f.row) choose(this.G.ui, this.G, f.row.dataset.lead, f.row.dataset.id); else if (f.tap) press(f.tap); else this.touchAt(f.x, f.y); }
  }
  brief(f) { return hyp(f.x - f.x0, f.y - f.y0) < 14 && this.at - f.t0 < 350; } // the time comes from the touch itself, so a slow picture does not make a short tap long
  // ---------- a tap on the picture: a foe is struck, a person is spoken to, a thing is used. She walks there by herself. The bare ground does nothing ----------
  touchAt(px, py) {
    const G = this.G, I = G.inp, f = { x: px, y: py }; { let b = null, m = 58; for (const q of G.foes) { if (q.dead || q.hidden || !q.a.root.visible) continue; const [x, y] = G.screen({ x: q.a.pos.x, y: q.a.pos.y, z: q.a.pos.z + .7 }), d = hyp(x - f.x, y - f.y); if (d < m) { m = d; b = q; } } if (b) { const [x, y] = G.screen(b.a.pos); G.mouse.x = x; G.mouse.y = y; G.mouse.t = G.time; I.attack = true; this.halt(); return; } }
    let b = null, m = 1; const k = innerHeight < 560 ? 1 : 1.35, u = abs(G.screen({ x: 1, y: 0, z: 0 })[0] - G.screen({ x: 0, y: 0, z: 0 })[0]); /* a door, a sign or a stone stands behind the place where she uses it, so its zone reaches up over it */ for (const o of G.usable || []) { if (!o.label || G.fightT > 0 && /^talk/i.test(o.label)) continue; const who = o.look?.pos, z = who?.z ?? o.z ?? G.W.z(o.x, o.y, G.W.place ? G.a.pos.z : undefined), [x, y] = G.screen({ x: o.x, y: o.y, z: z + (who ? .85 : .4) }), flat = who || /^(open the chest|pick|push|fish|throw)/i.test(o.label), wide = flat ? (who ? 36 : 46) * k : max(46 * k, u * 1.25), top = flat ? (who ? 74 : 46) * k : max(46 * k, u * 2.4), d = hyp((px - x) / wide, (py - y) / (py < y ? top : 46 * k)); if (d < m) { m = d; b = o; } }
    if (!b) return; const z = b.look?.pos?.z ?? b.z ?? G.W.z(b.x, b.y, G.W.place ? G.a.pos.z : undefined); G.fx.one(b.x, b.y, z + .1, { shape: RING, c: [1, .84, .46], s: .35, s1: 1.0, life: .45, ease: 1 }); this.snd.play('ui'); this.goal = { x: b.x, y: b.y, z, r: b.r, label: b.label, look: b.look, t: 0, best: 1e9, still: 0, gone: 0 }; G.wanted = this.goal;
  }
  halt() { if (!this.goal) return; const I = this.G.inp; this.goal = null; this.G.wanted = null; I.x = I.y = 0; I.sprint = false; }
  walk(dt) { // on the way to what was tapped
    const G = this.G, I = G.inp, a = G.a.pos, q = this.goal; if (!this.live() || G.cine || (q.t += dt) > 14) return this.halt(); let o = null, m = 3; for (const e of G.usable || []) { if (e.label !== q.label || q.look && e.look !== q.look) continue; const d = hyp(e.x - q.x, e.y - q.y); if (d < m) { m = d; o = e; } } if (o) { q.x = o.x; q.y = o.y; q.gone = 0; } else if ((q.gone += dt) > .6) return this.halt();
    const d = hyp(q.x - a.x, q.y - a.y), n = G.nearest, near = Math.min(q.r * .72, q.look ? 1.5 : 1.4); if (n && same(n, q) && (d < near || q.still > .35 && d < q.r)) { this.halt(); G.use(); return; }
    let to = q, len = d; if (d > 1.6) try { const r = route(G, { x: q.x, y: q.y, z: q.z, zone: G.W.zone, kind: 'tap', to: q.label }); if (r?.next && !r.lost && hyp(r.next.x - a.x, r.next.y - a.y) > .25) { to = r.next; len = r.len ?? d; } } catch { /* straight on */ }
    if (len < q.best - .12) { q.best = len; q.still = 0; } else if ((q.still += dt) > 1.6) return this.halt(); const x = to.x - a.x, y = to.y - a.y, l = hyp(x, y) || 1; I.x = x / l; I.y = y / l; I.sprint = len > 5;
  }
  // ---------- the stick: it lies where the thumb comes down and follows it when it wanders off ----------
  get reach() { return innerHeight < 560 ? 42 : 52; }
  steer(f) { const R = this.reach; let dx = f.x - f.x0, dy = f.y - f.y0; const d = hyp(dx, dy); if (d > R * 1.32) { const k = 1 - R * 1.32 / d; f.x0 += dx * k; f.y0 += dy * k; dx = f.x - f.x0; dy = f.y - f.y0; } const l = Math.min(d, R * 1.32) / R, m = l < .10 ? 0 : clamp((l - .10) / .36, .3, 1); this.x = l ? dx / (l * R) * m : 0; this.y = l ? -dy / (l * R) * m : 0; this.run = l > .84 || this.run && l > .64 ? 1 : 0; this.home = [f.x0, f.y0, dx, dy]; } // pushed past the ring she runs
  // ---------- aiming: hold a button and slide. The further the finger slides, the further away she aims ----------
  slid(f) { const dx = f.x - f.x0, dy = f.y - f.y0; return hyp(dx, dy) > 26 ? [dx, dy] : null; }
  aim([dx, dy]) { const G = this.G, a = G.a, [x, y] = G.screen({ x: a.pos.x, y: a.pos.y, z: a.pos.z }), k = innerHeight / 402 * 1.5; G.mouse.x = clamp(x + dx * k, 4, innerWidth - 4); G.mouse.y = clamp(y + dy * k, 4, innerHeight - 4); G.mouse.t = G.time; return [x, y]; }
  free() { if (!this.f.size) return; const G = this.G; for (const f of this.f.values()) this.b[f.n]?.classList.remove('held'); this.f.clear(); this.x = this.y = this.run = 0; G.inp.x = G.inp.y = 0; G.inp.sprint = false; G.holdAttack = G.holdMouse = G.holdGuard = G.holdUse = false; }
  // ---------- every picture ----------
  tick(dt) {
    if (this.skipT > 0 && (!this.G.film || (this.skipT -= dt) <= 0)) { this.skipT = 0; document.body.classList.remove('askskip'); } if (!this.on) return; const G = this.G, I = G.inp, L = [...this.f.values()]; if (L.length && !this.live()) { this.free(); return; } const s = L.find(f => f.k === 'stick');
    if (this.goal && s && hyp(this.x, this.y) > .2) this.halt(); if (this.goal) this.walk(dt); else if (s) { I.x = this.x; I.y = this.y; I.sprint = !!this.run; if (hyp(this.x, this.y) > .3) { this.far = this.run ? this.far + dt : 0; if (this.walked < 5 && (this.walked += dt) >= 5) try { localStorage.setItem(KNOWN, 5); } catch { /* fine */ } } } else this.far = 0;
    let slid = null; for (const f of L) { if (f.n === 'attack') { const q = this.slid(f); G.holdMouse = !!q; if (q) slid = this.aim(q); } else if (/^s\d$|^great$/.test(f.n)) { const q = this.slid(f); if (q) slid = this.aim(q); if (f.n === 'great' && !q && !f.long && performance.now() - f.t > 420 && G.echo.list.length > 1) { f.long = 1; G.echo.next(1); G.echo.ui.open(1.7); } } }
    this.line.classList.toggle('off', !slid); if (slid) { const [x, y] = slid, dx = G.mouse.x - x, dy = G.mouse.y - y; this.line.style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(dy, dx)}rad)`; this.line.style.width = hyp(dx, dy) + 'px'; }
    { const r = this.ring, show = !!s || this.walked < 5 && this.live(); r.classList.toggle('on', !!s); r.classList.toggle('off', !show); r.classList.toggle('run', !!s && !!this.run); if (show) { const h = s ? this.home : null, k = innerHeight < 560 ? 1 : 1.5; r.style.transform = h ? `translate(${clamp(h[0] - r.offsetLeft, -14 * k, 30 * k)}px,${clamp(h[1] - r.offsetTop, -44 * k, 10 * k)}px)` : ''; this.knob.style.transform = h ? `translate(${h[2]}px,${h[3]}px)` : ''; } /* it is drawn in the corner, also when the thumb comes down further in: what counts is how far the thumb moves */ }
    if ((this.look -= dt) > 0) return; this.look = .12; this.which();
  }
  which() { // which buttons are of use right now
    const G = this.G, s = G.save, B = this.b, u = this.ui, set = (n, on) => { const d = B[n]; if (d.classList.contains('away') === on) d.classList.toggle('away', !on); }, live = this.live(), hot = G.fightT > 0, kit = s.kit || [], fin = document.body.classList.contains('finoffer'), n0 = !fin && G.nearest && !G.cine ? G.nearest : null, person = /^talk/i.test(n0?.label || ''), n = person && hot ? null : n0; document.body.classList.toggle('person', person);
    { let near = !G.fishing?.on && (hot || s.hp < G.maxHp * .72 || G.dark > .15 || G.a.act?.arm || this.G.holdAttack); if (G.fishing?.on) this.hotT = 0; else if (!near && kit.includes('hook') && u.teach?.ringNear?.()) near = 1; else if (!near) for (const f of G.foes) if (!f.dead && !f.hidden && !f.ally && f.dist < 9) { near = 1; break; } this.hotT = near ? 2.4 : Math.max(0, (this.hotT || 0) - .12); const calm = !this.hotT; if (this.calm !== calm) { this.calm = calm; document.body.classList.toggle('calm', calm); } } // the skills come when a foe is near, when she is hurt or when the dark closes in
    set('attack', true); set('roll', true); for (let i = 0; i < 4; i++) set('s' + i, !!kit[i] && !B['s' + i].classList.contains('low')); set('flask', s.flask > 0 && s.hp < G.maxHp * .72); set('tea', s.tea > 0 && s.lt < G.maxLt * .3); set('guard', G.arm === 'shield'); set('menu', true);
    const belt = u.belt?.() || s.arms || []; set('arm', belt.length > 1); if (belt.length > 1) { const id = belt[(belt.indexOf(G.arm) + 1) % belt.length]; if (this.next !== id) { this.next = id; B.arm.querySelector('svg').outerHTML = icon(id); } }
    set('use', fin || !!n); const w = fin ? 'Finish' : n ? WORD.find(q => q[0].test(n.label || ''))?.[1] || (n.label || '').split(' ')[0].slice(0, 9) || 'Use' : ''; if (w && this.word !== w) { this.word = w; B.use.lastChild.textContent = w; } B.use.classList.toggle('now', fin);
    const up = !!G.ride?.on; set('ram', !fin && !n && (G.ride?.ready?.() ?? (!!s.ram && RIDE[G.W.zone])) && !hot && (up || this.far > 2 || G.ride?.st === 'come')); if (this.up !== up) { this.up = up; B.ram.lastChild.textContent = up ? 'Get off' : 'Ride'; }
    { const e = $('.track .in'); if (e && this.sheetOf !== e) { this.sheetOf = e; this.fresh = 1; this.eye?.disconnect(); (this.eye = new MutationObserver(() => { this.fresh = 1; })).observe(e, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] }); } } // the sheet is read again only when something was written on it
    if (this.fresh) { this.fresh = 0; const t = $('.track .in')?.textContent.replace(/\d+ steps.*?away|\d+|(Tap|Click) to follow/g, '') || '', w8 = [...document.querySelectorAll('.track .task')].findIndex(e => e.classList.contains('led9')); if (w8 !== this.led8) { this.led8 = w8; const e = $('.quest1'); if (t === this.sheet) e.innerHTML = line(); } if (t !== this.sheet) { this.sheet = t; const seen = (this.seen ||= new Set()).has(t); this.seen.add(t); this.newsT = t && !seen ? 7 : 0; const e = $('.quest1'), p = line(); e.innerHTML = p; e.classList.toggle('off', !p); document.body.style.setProperty('--quest', p ? e.offsetHeight + 'px' : '0px'); } if (this.newsT > 0) { const h = $('.track').offsetHeight; if (h !== this.tall) document.body.style.setProperty('--sheet', (this.tall = h) + 'px'); } } { if (this.newsT > 0 && live && !hot && (this.newsT -= .12) <= 0) this.newsEnd = performance.now(); document.body.classList.toggle('news', this.newsT > 0 && !hot); } // on a phone the sheet with the quests comes when it has news, and between times one line says what to do
  }
}

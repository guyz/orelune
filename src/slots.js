// Three journeys side by side. The first place is the old single save (name 'saebyeok'), so nobody loses anything. The page that shows them is ui.journeys; here is only what it calls.
import { SLOT, keyOf, whole, fault, part } from './safe.js';
import { CALLINGS } from './callings.js';
import { levelOf } from './levels.js';
import { LEAN } from './shelf.js';
import { EASE } from './diary.js';
const N = 3, LAST = 'saebyeok-now', GO = 'saebyeok-go', PIC = i => `saebyeok-pic-${i + 1}`, W = 288, H = 162, KEEPS = i => [keyOf(i), keyOf(i) + '-back', PIC(i)];
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (e) { if (e?.name !== 'SecurityError') fault('save', e); return false; } };
const parse = t => { try { return JSON.parse(t); } catch { return null; } }, ok = i => Number.isInteger(i) && i >= 0 && i < N;
export class Slots {
  constructor(G, o) { // o: base() a new save, stored(i) the journey ready to be played, begin(save or null) from the title, places { zone: name }
    this.G = G; this.o = o; this.bin = null; this.seen = SLOT.n; this.shotAt = -1e9; SLOT.i = Math.max(0, this.last); SLOT.sad = () => { if (this.sad) return; this.sad = 1; G.after(2, () => G.ui.toast('This browser does not let the game write your journey down')); };
  }
  get now() { return SLOT.i; }
  peek(i) { return whole(parse(get(keyOf(i))), this.o.base()) || whole(parse(get(keyOf(i) + '-back')), this.o.base()); }
  get last() { const n = parse(get(LAST)); if (ok(n) && this.peek(n)) return n; let b = -1, t = -1; for (let i = 0; i < N; i++) { const s = this.peek(i); if (s && (s.when || 0) > t) { t = s.when || 0; b = i; } } return b; }
  get empty() { for (let i = 0; i < N; i++) if (!this.peek(i)) return i; return -1; }
  // the place of a chapter that somebody only looked at: started with Skip ahead and left again within three minutes. The next try takes it, so trying never fills all three places
  get tried() { for (let i = 0; i < N; i++) { const s = this.peek(i); if (s?.skip && (s.time || 0) < 180) return i; } return -1; }
  get gone() { return this.bin ? this.bin.i : -1; }
  list() {
    return Array.from({ length: N }, (_, i) => { const s = this.peek(i); if (!s) return null; const t = Math.max(0, s.time || 0), h = t / 3600 | 0, m = t / 60 % 60 | 0, l = levelOf(s), id = CALLINGS[s.calling] ? s.calling : 'warden';
      return { i, name: s.name || 'Ara', calling: id, callingName: CALLINGS[id].name, lvl: s.lvl, look: s.look || {}, zone: s.zone, place: this.o.places[s.zone] || 'Mistwater Crossing', chapter: s.stage < 7 ? 1 : s.stage < 15 ? 2 : s.stage < 18 ? 3 : 4, time: t, hours: h ? `${h} h ${m} min` : `${m} min`, when: s.when || 0, pic: get(PIC(i)), level: l.id, levelName: l.name, now: i === SLOT.i && !!this.G.playing }; });
  }
  use(i) { SLOT.i = i; SLOT.at = 0; this.shotAt = -1e9; this.seen = SLOT.n; if (ok(i)) put(LAST, String(i)); } // -1: a visit that is not written down
  play(i) { if (!ok(i)) return false; if (this.G.playing) { if (i === SLOT.i || !this.peek(i)) return false; return this.jump({ i }); } const s = this.o.stored(i); if (!s) return false; this.use(i); this.o.begin(s); return true; }
  fresh(i, pick = {}) { if (!ok(i)) return false; if (this.G.playing) return this.jump({ i, pick }); this.keepBack(i); this.use(i); this.pick = pick; this.o.begin(null); return true; }
  // called once the new journey stands on its feet
  born() { const G = this.G, s = G.save, p = this.pick || {}; this.pick = null; if (p.level) s.mode = p.level; if (typeof p.name === 'string' && p.name.trim()) s.name = p.name.trim().slice(0, 16).trim(); if (G.ui.become) part('her look', () => G.ui.become(p, true)); else { if (p.look) s.look = { ...p.look }; if (p.calling && p.calling !== 'warden') part('calling', () => G.calling.choose(p.calling, true)); } if (ok(SLOT.i)) { put(PIC(SLOT.i), null); put(keyOf(SLOT.i) + '-back', null); } G.store(); }
  keepBack(i) { if (get(keyOf(i)) !== null) this.bin = { i, all: KEEPS(i).map(get) }; }
  remove(i) { if (!ok(i) || this.G.playing && i === SLOT.i || get(keyOf(i)) === null && get(keyOf(i) + '-back') === null) return false; this.keepBack(i); this.bin ||= { i, all: KEEPS(i).map(get) }; for (const k of KEEPS(i)) put(k, null); this.changed?.(); return true; }
  undo() { const b = this.bin; if (!b || this.peek(b.i)) return false; KEEPS(b.i).forEach((k, n) => put(k, b.all[n])); this.bin = null; this.changed?.(); return true; }
  copy(i, j = this.empty) { if (!ok(i) || !ok(j) || i === j || !this.peek(i) || this.G.playing && j === SLOT.i) return -1; if (this.G.playing && i === SLOT.i) this.G.store(); this.keepBack(j); const t = KEEPS(i).map(get), to = KEEPS(j); if (!put(to[0], t[0] ?? t[1])) return -1; put(to[1], t[1]); put(to[2], t[2]); this.changed?.(); return j; }
  rename(i, name) { name = String(name ?? '').trim().slice(0, 16).trim(); if (!ok(i) || !name) return false; if (this.G.playing && i === SLOT.i) { this.G.save.name = name; this.G.store(); return true; } const s = this.peek(i); if (!s) return false; s.name = name; return put(keyOf(i), JSON.stringify(s)); }
  // ---------- from one journey into another ----------
  // The page starts again: that is the only way to be sure that nothing of the old journey is left in the world
  jump(o) { this.G.store(); if (ok(o.i)) put(LAST, String(o.i)); SLOT.off = 1; try { sessionStorage.setItem(GO, JSON.stringify(o)); } catch { /* then it ends on the title */ } this.G.leave ? this.G.leave() : location.reload(); return true; }
  toTitle() { this.G.store(); SLOT.off = 1; this.G.leave ? this.G.leave() : location.reload(); return true; }
  resume() { let o = null; try { o = parse(sessionStorage.getItem(GO)); sessionStorage.removeItem(GO); } catch { /* storage is blocked */ } if (!o || !ok(o.i)) return false; return o.pick ? this.fresh(o.i, o.pick) : this.play(o.i); }
  // ---------- the small picture ----------
  // right after a picture has been drawn, when the journey has been written down since the last one, and never in a fight
  look() {
    const G = this.G, t = performance.now(); if (SLOT.n === this.seen || t - this.shotAt < 45e3 || !ok(SLOT.i) || !G.playing || G.film || G.cine || G.lost || G.ui.menu || G.ui.talking || G.fightT > 0 || G.fade > .02 || G.a.dead) return; this.shotAt = t; this.seen = SLOT.n; const paper = () => this.c ||= Object.assign(document.createElement('canvas'), { width: W, height: H });
    if (LEAN) { if (EASE.plain) return; const i = SLOT.i; G.P.snap(W, H).then(d => { if (i !== SLOT.i || SLOT.off) return; paper().getContext('2d', { willReadFrequently: true }).putImageData(d, 0, 0); put(PIC(i), this.c.toDataURL('image/jpeg', .8)); }).catch(e => fault('small picture', e)); return; } // Safari's way from the card into a picture is best left alone
    const v = G.P.r.domElement, i = SLOT.i, w = Math.min(v.width, v.height * W / H) * .72, h = w * H / W;
    createImageBitmap(v, (v.width - w) / 2, (v.height - h) / 2, w, h, { resizeWidth: W, resizeHeight: H, resizeQuality: 'medium' }).then(b => { const c = paper(), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); b.close(); if (i === SLOT.i && !SLOT.off) put(PIC(i), c.toDataURL('image/webp', .75)); }).catch(e => fault('small picture', e));
  }
}

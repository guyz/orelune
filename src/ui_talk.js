import * as T from '../vendor/three.module.js';
import { U, VIEW, Painter } from './look.js';
import { Actor, FEEL } from './rig.js';
import { drawnAs, daylight, HW, UP } from './faces.js';
import { gestureFor } from './acting_folk.js';
import { ACTS } from './acting_moves.js';
import { fault } from './safe.js';
// The portrait in the talk window, alive: the same figure in the same stance and light as the picture that faces.js made of the person, drawn anew for every picture of the game.
// The mouth follows the voice, the lids blink, and brows, eyes and mouth take the feeling of the sentence that is being said. Until the figure stands ready (a few pictures) the old picture is seen, and it stays if anything goes wrong.
// On a very large canvas or a slow computer it moves 30 times a second, else with every picture. It is drawn into a corner of the game's canvas just before the game draws over it, and copied from there, only while a person speaks. The last few speakers are kept, and half a minute after the last talk everything is given back.
const W = 560, H = 680, TALL = H / W, KEEP = 4, SUN = 6, REST = 3e4, STEPS = 50, { sin, max, min } = Math, V = (x, y, z) => new T.Vector3(x, y, z), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector4();
function smaller(P, W) { // a second Painter that shares everything with the first but draws into small pictures of its own
  const H = Math.round(W * TALL), M = Object.create(P), half = T.HalfFloatType, plain = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: half, depthBuffer: false, ...o }), z = new T.DepthTexture(W, H, T.FloatType), d = new T.DepthTexture(1024, 1024, T.UnsignedIntType), c = new T.OrthographicCamera(-2.25, 2.25, 2.25, -2.25, 1, 90);
  d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; c.up.set(0, 0, 1); c.layers.set(1); const g = new T.WebGLRenderTarget(W, H, { count: 2, type: half, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: z }); g.textures[1].type = T.UnsignedByteType;
  const vp = new T.Matrix4(); M.casts = { draw() { if (M.fresh-- > 0) { U.uSunVP.value.copy(vp); return true; } M.fresh = SUN; return false; }, vp }; // the shadow on the neck hardly moves: every seventh picture draws it anew
  return Object.assign(M, { W, H, dpr: 1, fresh: 0, pre: null, dark: 0, reach: 2.25, sc: c, sun: d, sh: new T.WebGLRenderTarget(1024, 1024, { depthTexture: d, format: T.RedFormat }), dz: z, g, f: plain(W, H, { type: T.UnsignedByteType }), m: plain(W, H), b1: plain(W / 4 | 0, H / 4 | 0), b2: plain(W / 4 | 0, H / 4 | 0), b3: plain(W / 12 | 0, H / 12 | 0), b4: plain(W / 12 | 0, H / 12 | 0) });
}
export class Likeness {
  constructor() { this.at = 0; this.L = []; this.q = null; this.F = new T.Scene(); this.bad = new Set(); this.ms = 0; const c = this.c = document.createElement('canvas'); c.className = 'alive9'; c.width = W; c.height = H; this.g = c.getContext('2d', { alpha: false, willReadFrequently: false }); }
  // ---------- from the window ----------
  show(G, who, pic, box, open) { // a person begins to speak. pic: the picture that is there already, it tells how the person was drawn. open: only for somebody behind a counter or a board, says whether that window is still there
    this.c.classList.remove('on'); this.who = who; this.q = null; this.line = null; this.open = open || null; if (open) this.next = null; this.text = ''; if (this.off) return; try { this.tie(G); if (this.c.parentNode !== box) box.append(this.c); this.q = this.find(G, pic); if (this.q) { this.q.seen = 0; this.q.t0 = performance.now(); } } catch (e) { this.fail(e); }
  }
  coming(G, pics) { try { this.next = pics.map(p => this.find(G, p, 1)).filter(Boolean).slice(0, KEEP - 1); } catch (e) { this.next = null; fault('portrait', e); } } // others who speak later in the same talk get ready meanwhile
  tell(text) { this.text = text; this.at++; this.heard = 0; this.since = performance.now(); } // the next words of somebody behind a counter
  hide() { this.q = this.next = null; this.last = performance.now(); }
  find(G, pic, soon) {
    const how = drawnAs(pic), m = how && G.models?.[how.model]; if (!m || this.bad.has(pic)) return null; this.L = this.L.filter(q => q.m === G.models[q.how.model] && q.geo === q.m.geo || this.drop(q)); let q = this.L.find(q => q.pic === pic);
    if (!q) { while (this.L.length >= KEEP) { const o = this.L.find(o => o !== this.q && !this.next?.includes(o)); if (!o) { if (soon) return null; break; } this.L.splice(this.L.indexOf(o), 1); this.drop(o); } q = { pic, how, m, geo: m.geo, n: 0, k: 0 }; } else this.L.splice(this.L.indexOf(q), 1); this.L.push(q); return q;
  }
  drop(q) { q.a?.mat.dispose(); q.a?.mesh.skeleton.dispose(); q.a = null; return false; }
  fail(e) { fault('portrait', e); this.c.classList.remove('on'); if (this.q) { this.bad.add(this.q.pic); this.L = this.L.filter(q => q !== this.q || this.drop(q)); } this.q = null; if (this.bad.size > 3) { this.off = 1; this.free(); } }
  wide(P) { if (!this.cw9 || !(this.cn9 = ((this.cn9 || 0) + 1) % 40)) this.cw9 = this.c.clientWidth; const n = (this.cw9 || 210) * min(2, devicePixelRatio || 1) * 2; return min(W, max(360, Math.round(n / 40) * 40)); } // twice as fine as it is seen
  spare() { const M = this.M; this.M = null; if (M) for (const k of ['g', 'f', 'm', 'b1', 'b2', 'b3', 'b4', 'sh', 'dz', 'sun']) M[k].dispose(); }
  free() { for (const q of this.L) this.drop(q); this.L = []; this.of = null; this.spare(); }
  // ---------- with every picture of the game ----------
  tie(G) { if (this.G === G) return; this.G = G; const draw = G.draw, me = this; G.draw = function (...a) { if (me.G === this) me.tick(this); return draw.apply(this, a); }; }
  tick(G) {
    const now = performance.now(), q = this.q; if (!q || !(this.open ? this.open() : G.ui.talking)) { if (q) this.hide(); if ((this.M || this.L.length) && now - this.last > REST) this.free(); return; }
    if (G.lost || !G.P.W || document.hidden || now - this.last < (this.slow || G.ft > 21 || G.P.W * G.P.H > 3e6 ? 28 : 5)) return; const dt = min(.05, (now - (this.last || now)) / 1000); this.last = now; if (q.geo !== G.models[q.how.model]?.geo) { this.c.classList.remove('on'); this.q = null; return; } // the hero has changed clothes meanwhile
    try { if (q.n < STEPS) { this.ready(q); if (q.n < STEPS) return; } this.act(G, q, dt); this.draw(G, q); if (!q.seen) { q.seen = 1; this.c.classList.add('on'); this.wait = now - q.t0; } else { const n = this.next?.find(o => o.n < STEPS); if (n) this.ready(n); } const ms = performance.now() - now; this.ms += (ms - this.ms) * .05; this.slow = this.ms > (this.slow ? 1 : 1.5); } catch (e) { this.fail(e); }
  }
  ready(q) { // the figure takes its stance, a little with every picture. Hair and cloth come to rest
    const o = q.how.o; if (!q.a) { const a = q.a = new Actor(q.m, o.scale || 1.52, .62); if (o.carry) a.carry = o.carry; a.yaw = -.10; a.pos.set(0, 0, 0); q.S = new T.Scene(); q.S.add(a.root); q.head = a.bones[a.ix.head]; return; }
    const t = performance.now(), a = q.a; while (q.n < STEPS && performance.now() - t < 2.5) { a.update(1 / 60, .3); q.n++; } if (q.n < STEPS) return;
    const m = o.wide || 1, w = HW * m, h = w * TALL, c = q.cam = new T.OrthographicCamera(-w, w, h, -h, 1, 120); q.at = a.shown('head', V(0, 0, UP + (o.up || 0))); q.unit = .5 / w; c.up.set(0, 0, 1); c.position.copy(q.at).addScaledVector(VIEW, 60); c.lookAt(q.at); c.updateMatrixWorld();
  }
  act(G, q, dt) {
    const ui = G.ui, a = q.a, s = G.snd, o = this.open, line = (o ? this.text : ui.line) || '', li = o ? this.at : ui.li, lips = s.lips?.(o ? 1 : 0), lip = (o ? s.desk : s.win)?.lip; if (lips != null) this.heard = 1; if (this.line !== line || this.li !== li) { this.line = line; this.li = li; this.parts(line); }
    const late = o ? (performance.now() - this.since) / 1000 * 15 / max(1, line.length) : ui.typing ? ui.tn / max(1, line.length) : 1, talk = lips ?? (late < 1 && !(o && this.heard)), n = lips != null && lip ? (s.c.currentTime - lip.t) * 60 / lip.e.length : lips == null ? late : 0; /* late: words that nobody recorded move the mouth as long as it takes to say them */ let f = null; for (const p of this.P) if (n >= p.at) f = p.feel; if (f !== q.feel) { q.feel = f; a.feel(f || 'calm', { open: (FEEL[f]?.open || 0) * .4 }); }
    a.talk = talk; a.update(dt, .3); const on = talk === true || talk > .06; q.k += ((on ? 1 : 0) - q.k) * min(1, dt * 3); const t = a.t, k = q.k * (a.hasFace ? 1 : 2.2); // the head is never quite still, a little less so while speaking. A mask or a helmet has no mouth, so there the head says more
    if (q.head) q.head.quaternion.multiply(_q.setFromEuler(_e.set(.008 * sin(t * .9) + k * (.020 * sin(t * 2.6) + .012 * sin(t * 4.3 + 1)), k * .016 * sin(t * 1.5 + 2) + .006 * sin(t * .53), .016 * sin(t * .61 + 1) + k * .030 * sin(t * 1.15))));
  }
  parts(line) { // which feeling each sentence of the line has, and where in the line it begins
    const L = line.match(/[^.!?]+[.!?]*/g) || [], n = max(1, line.length); let at = 0; this.P = L.map((q, i) => { const r = gestureFor(q, this.who, i) || {}, p = { at: at / n, feel: r.feel || ACTS[r.g]?.feel || null }; at += q.length; return p; });
  }
  draw(G, q) {
    const P = G.P, r = P.r, wide = this.wide(P); if (this.M?.W !== wide) { this.spare(); this.M = smaller(P, wide); } if (this.of !== q) { this.of = q; this.M.fresh = 0; } const M = this.M, L = P.mL.uniforms, bg = L.uBg.value, B = bg.clone(), w = min(M.W, P.W, P.H / TALL) | 0, h = w * TALL | 0, sun = U.uShadow.value, vp = U.uSunVP.value.clone(), wp = L.uWp?.value.map(v => v.w), ink = L.uInk.value, out = U.uOut.value, back = daylight(P); r.getViewport(_v);
    try {
      bg.set(.115, .085, .10); U.uOut.value = 1e4; L.uInk.value = 0; L.uWp?.value.forEach(v => { v.w = 0; }); U.uCut.value.forEach(v => v.set(0, 0, 0, 0)); U.uLP.value.forEach(v => v.set(0, 0, 0, 0)); U.uShadow.value = M.sun;
      r.setRenderTarget(null); r.setViewport(0, 0, w, h); Painter.prototype.render.call(M, q.S, this.F, q.cam, q.at, q.unit * M.W); M.casts.vp.copy(U.uSunVP.value); if (this.c.width !== M.W) { this.c.width = M.W; this.c.height = M.H; } this.g.drawImage(r.domElement, 0, P.H - h, w, h, 0, 0, M.W, M.H);
    } finally { back(); bg.copy(B); U.uOut.value = out; L.uInk.value = ink; wp?.forEach((x, i) => { L.uWp.value[i].w = x; }); U.uShadow.value = sun; U.uSunVP.value.copy(vp); r.setRenderTarget(null); r.setViewport(_v); }
  }
}

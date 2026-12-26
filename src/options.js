// Everything the player can set, kept under one name in the browser. main.js reads the volumes, the shake and the sharpness before the first picture; the rest is read here and put into the game.
import { look as room, coarse } from './side.js';
const NAME = 'saebyeok-opt', DEF = { text: 0, flash: 1, marks: 0, shots: 1, close: 1, fin: 1, pic: 1, teach: 1, hold: 0, run: 0, fps: 0 }, SIZE = [1, 1.1, 1.2], LOW = [0, 0, coarse() ? 1.1 : .85], HUE = [null, [1, .30, .20], [.14, .42, 1]];
const pix = () => window.devicePixelRatio || 1, cap = n => n ? 2 : Math.max(.75, pix() * .5);
// ground warnings of foes with a clear edge: stripes inside, a light line and a dark one around, so they show on snow, on grass and in the dark
const DARK = { circle: 'smoothstep(.958,.966,length(p))', lane: 'max(smoothstep(.950,.960,abs(p.x)),smoothstep(.986,.991,abs(p.y)))', arc: 'max(smoothstep(.958,.966,length(p)),smoothstep(.022,.014,e))' }; DARK.crest = DARK.arc;
const WIDE = { circle: 'smoothstep(.890,.900,length(p))', lane: '0.', arc: 'smoothstep(.900,.910,length(p))' }; WIDE.crest = WIDE.arc;
const edged = (m, k, n) => { const t = m.fragmentShader, i = t.lastIndexOf('oC=vec4(c,a*uC.a)'); if (i < 0) return; m.fragmentShader = t.slice(0, i) + (n ? '' : `{ float d=${DARK[k]}*step(.012,a); a=min(1.,a*1.2); c=mix(c,vec3(.20,.02,.05),d); a=mix(a,.86,d); } `) + (n ? `{ float m=step(.012,a),w=max(smoothstep(.70,.78,a),${WIDE[k]}*m),d=${DARK[k]}*m,s=step(.5,fract((p.x+p.y)*3.)); a=max(m*min(1.,a*(.95+.75*s)),w); c=mix(c,vec3(1.,.97,.90),w); c=mix(c,vec3(.07,.03,.08),d); a=mix(a,.95,d); } ` : '') + t.slice(i); };
export class Options {
  constructor() { this.v = { ...DEF }; try { const o = JSON.parse(localStorage.getItem(NAME)); if (o) { for (const k in DEF) if (typeof o[k] === 'number') this.v[k] = o[k]; if (o.pic === undefined && o.dpr < 1.5) this.v.pic = 0; if (o.close === undefined && o.shots === 0) this.v.close = 3; } } catch { /* first visit, or storage is blocked */ } this.look(); }
  look() { document.documentElement.style.setProperty('--ts', SIZE[this.v.text] || 1); room(); }
  get(k) { const G = this.G; return k === 'shake' ? G.opt.shake : k in G.snd.vol ? G.snd.vol[k] : this.v[k]; }
  set(k, x) { const G = this.G; if (k === 'shake') G.opt.shake = x; else if (k in G.snd.vol) { G.snd.vol[k] = x; G.snd.setVol(); } else { this.v[k] = x; this.apply(k); } this.save(); }
  save() { const G = this.G; try { localStorage.setItem(NAME, JSON.stringify({ ...G.snd.vol, shake: G.opt.shake, dpr: G.dprCap || 2, ...this.v })); } catch { /* fine */ } }
  apply(k) { const G = this.G, v = this.v; if (k === 'text') this.look(); if (k === 'hold' || k === 'run') G.opt[k] = v[k]; if (k === 'close') { G.opt.close = v.close; G.opt.shots = v.shots = v.close === 3 ? 0 : 1; } /* 0 often, 1 sometimes, 2 bosses, 3 never */ if (k === 'fin') G.opt.finish = v.fin; if (k === 'fps' && G.news) G.news.on = v.fps; if (k === 'pic') { G.dprCap = cap(v.pic); G.tq = null; G.quality = Math.max(G.quality, LOW[v.pic]); if (v.pic) G.quality = Math.max(1, LOW[v.pic]); } if (k === 'marks') this.warm(); }
  join(G) { // called once, when the game is there
    if (this.G) return; this.G = G; const me = this; for (const k of ['close', 'fin', 'hold', 'run', 'pic']) this.apply(k);
    let fl = G.flare || 0; Object.defineProperty(G, 'flare', { configurable: true, get: () => fl, set: x => { fl = Math.min(x, me.v.flash); } }); // the light that fills the whole picture
    const tune = G.tune; G.tune = function (ms) { tune.call(this, ms); const low = LOW[me.v.pic]; if (this.quality < low) this.quality = low; };
    const decal = G.fx.decal; G.fx.decal = function (k, x, y, r, o) { const n = me.v.marks, d = decal.call(this, k, x, y, r, o); if (DARK[k] && d?.m?.material?.fragmentShader) { const c = d.u.uC.value, foe = c.x > .9 && c.y < .45 && c.z < .4; if (foe || n && c.w > .01) { edged(d.m.material, k, n); if (n) c.set(...HUE[n], c.w); } } return d; };
  }
  more() { // the spells arrive later, and with them the flashes they can make
    const X = this.G?.magic, me = this; if (X && !X.calm) { X.calm = 1; for (const [n, least] of [['flash', 0], ['ink', .5]]) { const f = X[n]; if (typeof f === 'function') X[n] = function (a, b) { const k = me.v.flash; if (k <= least) return n === 'flash' ? false : undefined; return n === 'flash' ? f.call(this, a, (b ?? .6) * k) : f.call(this, a, b); }; } } this.warm();
  }
  warm() { // draws each warning once where nobody sees it, so that nothing has to be built in the middle of a fight
    const G = this.G; if (!G) return; for (const k in DARK) if (G.fx.kinds[k]) { const p = G.a.pos, d = G.fx.decal(k, p.x, p.y, .1, { life: .1, c: [1, .30, .20, .85] }); d.a = 0; d.u.uC.value.w = 0; }
  }
}

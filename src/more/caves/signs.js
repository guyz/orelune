// Something small is off in the picture near a hidden thing: a glint, a draught, birds, scratches. No name, no arrow, no ring. The server says where, only close by, and how clearly it is to be seen
import { SOFT, STAR, PUFF, STREAK, PETAL } from '../../fx.js';
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * Math.random(), hyp = Math.hypot;
// marks that lie on the ground. They are the colour of the ground, a little darker or lighter
const LOOK = {
  // three long scratches, as if something heavy had been moved
  scratch: 'float a0=0.; for(int i=0;i<4;i++){ float k=float(i),x=p.x+.36-k*.24+.05*sin(p.y*4.+k*2.),l=.62-.14*abs(k-1.4); float w=.035*(1.-pow(abs(p.y)/l,2.)); a0=max(a0,smoothstep(.02,-.005,abs(x)-max(w,0.))*step(abs(p.y),l)); } a=a0;',
  // split hoof prints in a row
  tracks: 'float a0=0.; for(int i=0;i<5;i++){ float k=float(i); vec2 q=p-vec2((mod(k,2.)-.5)*.30,-.78+k*.38); q*=vec2(1.,.8); float s=sign(q.x),d=length(q-vec2(s*.055,0.))-.062; a0=max(a0,smoothstep(.02,-.01,d)); } a=a0;',
  // a stone that has been turned: the damp earth beside it
  stone: 'float d=length(p*vec2(1.,1.3)+vec2(.05,.02))-.62-.06*sin(atan(p.y,p.x)*5.); a=smoothstep(.10,-.10,d)*.8;',
};
const kindOf = (fx, k) => { const n = 'nt9' + k; fx.kinds[n] ||= () => { const m = fx.kinds.wave(), old = m.fragmentShader; m.fragmentShader = old.replace(/(vec3 c=uC\.rgb;)[^]*(oC=vec4\(c,a\*uC\.a\);)/, `$1 a=0.; ${LOOK[k]} $2`); return m; }; return n; };
// two thin quiet rings on water
export const RING9 = fx => { fx.kinds.nt9ring ||= () => { const m = fx.kinds.wave(); m.fragmentShader = m.fragmentShader.replace(/(vec3 c=uC\.rgb;)[^]*(oC=vec4\(c,a\*uC\.a\);)/, '$1 float r=length(p),e=max(fwidth(r)*1.2,.012); a=smoothstep(.93-e,.945,r)*smoothstep(.975+e,.96,r); a=max(a,.55*smoothstep(.70-e,.715,r)*smoothstep(.745+e,.73,r)); $2'); return m; }; return 'nt9ring'; };
const DARK = { scratch: [.10, .07, .08, .62], tracks: [.10, .07, .10, .55], stone: [.12, .08, .07, .55] };
export class Signs {
  constructor(G) { this.G = G; this.L = new Map(); }
  set(list) { const now = new Set(); for (const [id, x, y, look, k, prop] of list || []) { now.add(id); const s = this.L.get(id); if (s) { s.to = look ? k : 0; s.off = 0; s.look = look; } else this.L.set(id, { id, x, y, look, prop, to: look ? k : 0, k: 0, t: rr(0, 2), n: 0 }); } for (const s of this.L.values()) if (!now.has(s.id)) { s.to = 0; s.off = 1; } }
  // the one in reach
  at(x, y, r) { let b = null, m = r; for (const s of this.L.values()) if (!s.off && s.look) { const d = hyp(s.x - x, s.y - y); if (d < m) { m = d; b = s; } } return b; }
  clear() { for (const s of this.L.values()) this.drop(s); this.L.clear(); }
  drop(s) { if (s.m) { this.G.fx.drop?.(s.m); s.m = null; } }
  tick(dt) {
    if (!this.L.size) return; const G = this.G, fx = G.fx, p = G.a.pos; for (const s of [...this.L.values()]) {
      s.k += (s.to - s.k) * Math.min(1, dt * 1.6); s.t -= dt; if (s.off && s.k < .03) { this.drop(s); this.L.delete(s.id); continue; } const z = G.W.z(s.x, s.y), k = s.k, x = s.x, y = s.y - (s.prop ? .45 : 0); /* before the thing that stands there */ if (DARK[s.look]) { if (!s.m) { s.rot = (s.id * 1.7) % TAU; s.m = fx.decal(kindOf(fx, s.look), x, y, s.look === 'tracks' ? 1.5 : s.look === 'stone' ? .55 : .75, { c: DARK[s.look], fade: .01, z: z + .03, rot: s.rot }); } s.m.u.uC.value.w = s.m.a = DARK[s.look][3] * k; }
      if (hyp(p.x - x, p.y - y) < 18 && !s.said) { s.said = 1; try { G.beasts?.point?.(x, y); } catch { /* no animal with them */ } } if (s.t > 0 || k < .08) continue;
      switch (s.look) {
        case 'glint': s.t = rr(1.5, 2.8); fx.one(x + rr(-.12, .12), y + rr(-.1, .1), z + .22, { shape: STAR, c: [1, .95, .80], s: .05, s1: .46 * k + .10, life: .26, a: k, rot: rr(0, 1.5) }); G.after(.2, () => fx.one(x, y, z + .22, { shape: SOFT, c: [1, .92, .74], s: .30 * k, s1: .02, life: .5, a: .7 * k })); break;
        case 'draught': s.t = rr(.22, .5); { const a = (s.id % 9) * .7; fx.one(x, y, z + rr(.1, .5), { shape: PUFF, add: 0, c: [.90, .88, .84], s: .10, s1: .50, life: 1.7, a: .24 * k, vx: Math.cos(a) * .8, vy: Math.sin(a) * .5, vz: .16 }); if (Math.random() < .35) fx.one(x, y, z + .2, { shape: PETAL, add: 0, c: [.62, .52, .34], s: .09, s1: .08, life: 1.9, a: .9 * k, vx: Math.cos(a) * 1.3, vy: Math.sin(a) * .8, vz: .5, g: .5, spin: 4 }); } break;
        case 'birds': s.t = .05; s.n += .05; for (let i = 0; i < 3; i++) { const a = s.n * (.8 + i * .13) + i * 2.1, r = 1.1 + i * .35, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * .8, f = Math.sin(s.n * 15 + i); for (const q of [-1, 1]) fx.one(X + q * .07, Y, z + 2.6 + i * .3 + Math.abs(f) * .05, { shape: STREAK, add: 0, c: [.14, .11, .16], s: .16, s1: .16, life: .055, a: .85 * k, rot: q * (.35 + .5 * f) }); } break;
        case 'scratch': s.t = rr(2, 4); fx.one(x + rr(-.4, .4), y + rr(-.3, .3), z + .06, { shape: PUFF, add: 0, c: [.76, .70, .60], s: .06, s1: .24, life: 1.2, a: .28 * k, vz: .12 }); break;
        case 'glow': s.t = rr(.35, .8); fx.one(x + rr(-.4, .4), y + rr(-.3, .3), z + .08, { shape: SOFT, c: [.62, .92, .80], s: .07, s1: 0, life: 2.4, a: .85 * k, vz: .32, vx: rr(-.08, .08) }); break;
        case 'bubbles': s.t = rr(.5, 1.3); { const X = x + rr(-.5, .5), Y = y + rr(-.4, .4), w = Math.max(z, G.W.place?.f?.wet ?? z); fx.one(X, Y, w + .04, { shape: SOFT, add: 0, c: [.86, .96, .98], s: .03, s1: .13, life: .7, a: .7 * k, vz: .05 }); fx.decal(RING9(fx), X, Y, .1, { life: .9, grow: [.06, .36], c: [.86, .96, 1, .34 * k], z: w + .04 }); } break;
        case 'tracks': s.t = 9; break;
        case 'stone': s.t = rr(3, 5); fx.one(x + rr(-.2, .2), y, z + .08, { shape: PUFF, add: 0, c: [.60, .54, .46], s: .04, s1: .16, life: 1, a: .3 * k, vz: .1 }); break;
      }
    }
  }
}

// The doors of the palace over the High Court. They stand shut until the court has seen her on its stage, and then open, with the light of the hall on the steps.
import * as T from '../../../vendor/three.module.js';
import { EMBER } from '../../fx.js';
import { U } from '../../look.js';
const WARM = [1, .74, .42], rr = (a, b) => a + (b - a) * Math.random(), S = 1.2, Y = 66.5, Z = 18;
// What is seen through the open doors: the hall of the palace, drawn by following each line of sight into a long room. It has the outline of the shut door, so it fits the arch
function arch(geo) {
  const p = geo.attributes.position, N = 18, W = 1.35, h = new Array(N + 1).fill(0); for (let i = 0; i < p.count; i++) { const k = Math.min(N, Math.round(Math.abs(p.getX(i)) / W * N)), z = p.getZ(i); for (let j = 0; j <= k; j++) if (z > h[j]) h[j] = z; } const s = new T.Shape(); s.moveTo(-W, 0); for (let i = -N; i <= N; i++) s.lineTo(i / N * W, h[Math.abs(i)]); s.lineTo(W, 0); const g = new T.ShapeGeometry(s); g.rotateX(Math.PI / 2); return g;
}
function hall(geo) {
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uSeen: U.uSeen, uTime: U.uTime, tZ: U.tZ, uAt: { value: new T.Vector3() } }, vertexShader: 'out vec3 w; out float dz; flat out vec3 pr; void main(){ vec4 a=modelMatrix*vec4(position,1.); w=a.xyz; vec4 v=viewMatrix*a; dz=-v.z; pr=vec3(projectionMatrix[2][2],projectionMatrix[3][2],projectionMatrix[2][3]); gl_Position=projectionMatrix*v; }',
    fragmentShader: `precision highp float; uniform highp sampler2D tZ; uniform float uSeen,uTime; uniform vec3 uAt; in vec3 w; in float dz; flat in vec3 pr; out vec4 o; void main(){ float d0=texelFetch(tZ,ivec2(gl_FragCoord.xy),0).r*2.-1.,far=pr.z>-.5?-(d0-pr.y)/pr.x:pr.y/(d0+pr.x); if(far<dz-.14) discard;
      vec3 p=w-uAt,d=isOrthographic?-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(w-cameraPosition); d.y=max(d.y,.02); float W=3.1,H=6.2,D=15.,tx=(sign(d.x)*W-p.x)/(abs(d.x)<1e-4?1e-4:d.x),tz=d.z<0.?-p.z/d.z:(H-p.z)/max(d.z,1e-4),ty=(D-p.y)/d.y,t=min(tx,min(tz,ty)); vec3 q=p+d*t,c;
      if(t==ty){ float a=abs(q.x),top=3.9-.55*a*a; c=vec3(.30,.22,.36); float win=smoothstep(.05,-.05,max(a-1.55,q.z-top)); c=mix(c,vec3(1.,.86,.56),win); c=mix(c,vec3(.36,.24,.32),win*step(.45,abs(fract(a*1.3+.5)-.5)*1.)); }
      else if(t==tz){ if(d.z<0.){ float k=mod(floor(q.x/.8+.5)+floor(q.y/.8),2.); c=mix(vec3(.30,.25,.42),vec3(.92,.78,.60),k); c=mix(c,vec3(.58,.13,.17),smoothstep(.86,.82,abs(q.x))); c=mix(c,vec3(.94,.70,.32),smoothstep(.06,.03,abs(abs(q.x)-.90))); } else c=vec3(.16,.12,.24); }
      else { float s=fract(q.y/2.6),col=smoothstep(.30,.26,abs(s-.5)); c=mix(vec3(.24,.18,.34),vec3(.56,.46,.54),col); float l=length(vec2((fract(q.y/2.6+.5)-.5)*2.6,q.z-2.5)); c+=vec3(1.,.66,.28)*(.9*smoothstep(.20,.10,l)+.34*exp(-l*1.5)); }
      c*=.62+.38*smoothstep(0.,7.,q.y)+.10*exp(-q.y*.6); c=mix(c,vec3(1.,.80,.50),.34*smoothstep(2.,15.,q.y)); c*=.97+.03*sin(uTime*2.1); o=vec4(c*uSeen,uSeen); }` });
  const q = new T.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = 2; return q;
}
export class Gates {
  constructor(G, open) { this.G = G; this.open = open; this.P = null; this.k = 0; this.wait = 0; }
  // two leaves take the place of the one shut door that the city was built with
  find(P) {
    this.drop(); this.P = P; this.still = []; const g = this.G.W.umbrel; g?.traverse(m => { if (m.isInstancedMesh && m.name === 'pdoor') this.still.push(m); }); const N = this.G.night, x = P.door.x; this.leaf = [N.pc(P, 'pdoorL', x - 1.3 * S, Y, Z, 0, S), N.pc(P, 'pdoorR', x + 1.3 * S, Y, Z, 0, S)]; this.lamp = P.lamp(x, Y - 1.2, Z + 2.4, 8, WARM, 0, 'palacedoor'); this.k = this.open() && !this.wait ? 1 : 0;
    if (this.still[0]) { const q = this.see = hall(arch(this.still[0].geometry)), X = x + P.ox; q.scale.setScalar(S); q.position.set(X, Y - .02, Z); q.material.uniforms.uAt.value.set(X, Y, Z); this.G.fx.over.add(q); }
  }
  // while the doors are shown, the game cuts no hole into the wall where she would stand behind it. Other chapters put their own question into the same place, so what was there comes back as it was
  whole(end) { const W = this.G.W; if (end) { const h = this.hid; if (h && W.hides === h.mine) { if (h.own) W.hides = h.was; else delete W.hides; } this.hid = null; return; } if (this.hid) return; const was = W.hides, h = this.hid = { was, own: Object.hasOwn(W, 'hides'), mine: (...a) => this.told === 0 ? false : was.apply(W, a) }; W.hides = h.mine; }
  // what belongs to the view goes when she goes
  away() { if (this.see) this.see.visible = false; if (this.told === 0) { this.told = 1; this.whole(1); } }
  drop() { if (this.see) { this.G.fx.over.remove(this.see); this.see.geometry.dispose(); this.see.material.dispose(); this.see = null; } }
  tick(dt, P) {
    if (!P) return; if (this.P !== P) this.find(P); const G = this.G; if (this.see) this.see.visible = this.k > .01 && !G.film && Math.abs(G.a.pos.y - Y) < 90;
    const to = this.open() && !this.wait ? 1 : 0; this.k = this.k < to ? Math.min(to, this.k + dt / 2.6) : Math.max(to, this.k - dt / 2.6); const e = this.k * this.k * (3 - 2 * this.k); for (const m of this.still) m.visible = false; this.leaf[0].rotation.z = -1.75 * e; this.leaf[1].rotation.z = 1.75 * e; this.lamp.i = 1.15 * e; if (e > .1 && Math.random() < dt * 4 * e && Math.abs(G.a.pos.z - Z) < 3 || this.lit > 0) { this.lit = (this.lit || 0) - dt; const x = P.door.x + P.ox; G.fx.one(x + rr(-1.4, 1.4), Y - rr(0, 2.5), Z + rr(.2, 2.6), { shape: EMBER, c: [1, .84, .5], s: rr(.03, .06), s1: 0, life: 2, vz: rr(.1, .5), vy: -rr(.2, .7) }); }
  }
  use(add, fn) { const P = this.P, a = this.G.a; if (P && !this.open() && Math.abs(a.pos.z - Z) < 1.6) add(P.door.x + P.ox, P.door.y, 2.4, 'Try the doors', fn); }
  // she sees from the market how they open
  show() {
    const G = this.G, x = this.P.door.x + this.P.ox, done = () => { if (this.told) return; this.told = 1; this.whole(1); G.cine = null; G.ui.title('The palace doors stand open', 'Take the great lift up to the High Court'); G.ui.quest(G, true); }; this.told = 0; this.whole(); this.wait = 1; this.k = 0; this.lit = 4; G.cine = { x: G.a.pos.x, y: G.a.pos.y, t: 0, dur: 5.6, zoom: 13 }; const L = G.magic?.shot({ eye: [x - 2.6, Y - 10.5, Z + 1.7], at: [x, Y, Z + 2.3], eye2: [x - 1.2, Y - 7.6, Z + 1.8], at2: [x, Y, Z + 2.2], t: 4.8, in: .02, fov: 46, slow: 0, then: done }); if (L && 't' in L) L.t = 4.8; /* the game's own views last 1.6 s at most */
    G.after(.8, () => { this.wait = 0; G.snd.play('doorbig', .9) || G.snd.play('gaterise', .8); G.shake(.3); }, 1); G.after(5.8, done, 1);
  }
}

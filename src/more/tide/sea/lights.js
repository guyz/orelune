// The coast ahead by night: a line of small lights with their shine on the water. Far away they lie at the edge of the picture on the side where the land is, close together, and they spread and move to their places while one comes nearer.
// Where the land itself comes into the picture its own lamps take over. One drawing for all of them. const L = new Shore(G, group); L.tick(dt, night) for each picture
import * as T from '../../../../vendor/three.module.js';
import { SEA } from '../lands/sea_plan.js';
const { sin, cos, min, max, abs, hypot, PI, exp } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), smooth = v => (v = clamp(v)) * v * (3 - 2 * v), REACH = 190, MAX = 150;
const WARM = [[1, .56, .20], [1, .48, .14], [1, .64, .28], [1, .52, .17], [1, .70, .38]];
// where the lights burn: [x, y, height, strength, colour, way of flickering]. u is the place along the shore as one sees it from afar
const make = () => {
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, G = []; const group = (x, y, hw, n, big) => { const L = []; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1 + (r() - .5) * .9 / n, h = max(0, 1 - u * u) * 2.6 * r() ** 1.4; L.push({ x: x + u * hw, y: y + h * 1.6 + r() * 1.2, u: u * hw, z: .9 + h, k: .45 + .55 * r(), c: WARM[r() * WARM.length | 0], o: r() * 6, w: r() }); } if (big) L.push({ x: x + big[0], y: y + big[1], u: big[0], z: big[2], k: big[3], c: [1, .74, .40], o: 0, w: .3, turn: big[4] || 0 }); G.push({ x, y, L }); };
  for (const [k, n, big] of [['hulls', 15, [-9, 4, 3.6, 1.35]], ['tithe', 11, [1, 11, 6.5, 1.5]], ['ebb', 12, [5.6, 5, 3.4, 1.3]]]) { const [x, y, w, h] = SEA.lands[k]; group(x, y - h + 1.2, w * .86, n, big); }
  const [lx] = SEA.ports.land, [cx] = SEA.ports.coast; group(lx, 139.5, 27, 19, [6, 4, 4.6, 1.3]); group(cx, 139.5, 23, 13, [17, 4, 6.4, 2.1, 1]); group((lx + cx) / 2, 140, 40, 5); group(cx + 78, 140, 44, 4); return G;
};
export class Shore {
  constructor(G, group) {
    this.G = G; this.P = make(); const g = new T.PlaneGeometry(1, 1); this.tint = new T.InstancedBufferAttribute(new Float32Array(MAX * 2 * 4), 4); this.tint.setUsage(T.DynamicDrawUsage); g.setAttribute('iTint', this.tint);
    this.m = new T.InstancedMesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { uT: { value: 0 } },
      vertexShader: 'attribute vec4 iTint; varying vec2 q; varying vec4 c; varying vec2 w; void main(){ q=uv*2.-1.; c=iTint; vec4 p=modelMatrix*instanceMatrix*vec4(position,1.); w=p.xy; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; uniform float uT; varying vec2 q; varying vec4 c; varying vec2 w;
        void main(){ float a; if(c.a>0.){ float d=length(q); a=smoothstep(.15,.06,d)*.95+.34*pow(max(0.,1.-d),2.8); } else { float y=.5-q.y*.5, b=sin(w.y*9.+uT*1.7+sin(w.x*3.+uT)*1.4)+.6*sin(w.y*17.-uT*2.3+w.x*5.); a=smoothstep(1.,.15,abs(q.x)*(1.+.8*y))*(1.-y)*(1.-y)*smoothstep(-.1,.75,b)*.62; } if(a<.004) discard; oC=vec4(c.rgb*a,0.); oI=vec4(0.); }` }), MAX * 2);
    this.m.name = 'coast lights'; this.m.frustumCulled = false; this.m.count = 0; this.m.visible = false; this.m.renderOrder = 5; group.add(this.m); this.b = new T.Matrix4();
  }
  // night: 0 by day, 1 in the dark
  tick(dt, night, storm = 0) {
    const G = this.G, m = this.m; if (night < .03 || G.W.zone !== 'sea') { m.visible = false; return; } const cam = G.cam || G.flat; if (!(cam.right > cam.left)) { m.visible = false; return; } /* a film with a camera of its own */ const hw = (cam.right - cam.left) / 2, hh = (cam.top - cam.bottom) / 2 / .81, F = G.focus, A = this.tint.array, E = cam.matrixWorld.elements, t = G.time; let n = 0; m.material.uniforms.uT.value = t;
    for (const g of this.P) {
      const gx = g.x - F.x, gy = g.y - F.y, d = hypot(gx, gy) || 1, reach = clamp((REACH - d) / 80); if (reach <= 0) continue; let px = -gy / d, py = gx / d; if (px < 0) { px = -px; py = -py; }
      for (const l of g.L) {
        // from afar the shore is a line across the way one looks, close by everything stands in its place
        let x = l.x - F.x, y = l.y - F.y; const far = smooth((d - 46) / 40); if (far > 0) { x += (gx + px * l.u - x) * far; y += (gy + py * l.u - y) * far; } const e = ((abs(x) / hw) ** 5 + (abs(y) / hh) ** 5) ** .2; const v = smooth((e - .74) / .2); if (v <= 0 || n >= MAX) continue; const s = e > .80 ? (.80 + .125 * (1 - exp(-(e - .80) / .55)) - .085 * l.w * min(1, (e - .80) * 2.5)) / e : 1; x = F.x + x * s; y = F.y + y * s;
        const near = clamp(1.25 - d / 150, .35, 1), turn = l.turn ? .35 + .95 * max(0, cos(t * .9)) ** 6 : .86 + .14 * sin(t * (1.1 + l.o * .3) + l.o * 5), k = l.k * v * reach * near * night * turn * (1 - .45 * storm), r = (.62 + .95 * near) * (l.turn ? 1.7 : 1), z = .9 + (l.z - .9) * (.35 + .65 * near), i = n * 2; this.b.set(E[0] * r, E[4] * r, E[8], 0, E[1] * r, E[5] * r, E[9], 0, E[2] * r, E[6] * r, E[10], 0, 0, 0, 0, 1).setPosition(x, y, z + .4); m.setMatrixAt(i, this.b); A.set([l.c[0] * k, l.c[1] * k, l.c[2] * k, 1], i * 4);
        const h = (1.0 + 1.5 * near) * (.7 + .5 * l.k); this.b.makeScale(.20 + .16 * near, h, 1).setPosition(x, y - h * .5 - .1, .74); m.setMatrixAt(i + 1, this.b); A.set([l.c[0] * k, l.c[1] * k * .92, l.c[2] * k * .8, 0], i * 4 + 4); n++;
      }
    }
    m.count = n * 2; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; this.tint.needsUpdate = true;
  }
}

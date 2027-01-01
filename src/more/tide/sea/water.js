// The open water: long swells, streaks where the wind runs over it, foam only where something breaks it, dark over the deep.
// It is one patch of net that goes along with the picture. How deep it is and how far the next rock stands is read from a small map of the land.
// swellZ(x, y) gives the same height in numbers, so boats, rocks and whoever swims lie on the water that one sees
import * as T from '../../../../vendor/three.module.js';
import { U, NOISE, LIGHT } from '../../../look.js';
import { OX, SEA, isleAt } from '../lands/sea_plan.js';
const { sin, cos, min, max, hypot, abs, floor, PI } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const HEX = 'vec3 L(int h){ vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; return pow(c,vec3(2.2)); }';
// four trains of waves: direction, length, speed, turn. How high each of them is follows from the weather (calm, a good wind, storm)
const WAVES = [[-.42, .91, 27, 4.6, .6], [-.30, .95, 16, 3.5, 0], [.36, .93, 10.2, 2.7, 1.7], [-.80, .60, 6.4, 2.1, 4.1]].map(([a, b, ...q]) => { const l = hypot(a, b); return [a / l, b / l, ...q]; });
const HIGH = [[.07, .06, .04, .02], [.20, .20, .11, .05], [.56, .38, .20, .08]];
// ---------- the weather that all water shares ----------
export const SKY9 = { k: .4, storm: 0, yaw: 0, uni: { uAmp: { value: new T.Vector4(.1, .1, .06, .03) }, uWd: { value: new T.Vector4(0, -1, .4, 0) }, uRain: { value: 0 }, uMoon: { value: 0 } } };
// where the wind blows to, how strong (0 to 1), and how much of a storm there is (0 to 1). It changes slowly
let turnT = 1; const dirNow = { yaw: 0 };
export function weather(dt, yaw, k, storm, at = 0) {
  const S = SKY9, q = 1 - Math.exp(-dt * .5); if (at) { S.k = k; S.storm = storm; dirNow.yaw = yaw; turnT = 1; } S.k += (k - S.k) * q; S.storm += (storm - S.storm) * q * .7; S.yaw = yaw;
  // the streaks fade, turn and come back: a turning pattern would sweep over the sea
  if (abs(Math.atan2(sin(yaw - dirNow.yaw), cos(yaw - dirNow.yaw))) > .12) { turnT -= dt * .5; if (turnT <= 0) { turnT = 0; dirNow.yaw = yaw; } } else turnT = min(1, turnT + dt * .5);
  const A = S.uni.uAmp.value, a = HIGH[0], b = HIGH[1], c = HIGH[2], m = i => { const v = a[i] + (b[i] - a[i]) * clamp(S.k * 1.25); return v + (c[i] - v) * S.storm; }; A.set(m(0), m(1), m(2), m(3)); S.uni.uWd.value.set(sin(dirNow.yaw), -cos(dirNow.yaw), S.k * turnT, S.storm);
}
// ---------- what lies in the water and lifts it: four round backs (x, y, r, height over the water around), r 0: none ----------
export const LUMPS = Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, 0));
// the hulls near the picture: the water leaves them free and foams along them. A: x, y, way of the bow. B: half length, half width, foam 0 to 1, reach squared
const HN = 14, HA = Array.from({ length: HN }, () => new T.Vector4(0, 0, 0, 1)), HB = Array.from({ length: HN }, () => new T.Vector4(0, 0, 0, 0)), uHn = { value: 0 };
export function hulls(L) { const n = min(HN, L.length); for (let i = 0; i < n; i++) { const [x, y, yaw, l, b, f] = L[i]; HA[i].set(x, y, sin(yaw), -cos(yaw)); HB[i].set(l / 2, b / 2, f, (l / 2 + 2.2) ** 2); } uHn.value = n; }
const SHAPE = `vec4 hull9(vec2 p){ vec4 o=vec4(9.,0.,0.,0.); int n=int(uHn); for(int i=0;i<${HN};i++){ if(i>=n) break; vec2 r=p-uHA[i].xy; if(dot(r,r)>uHB[i].w) continue; float s=dot(r,uHA[i].zw),t=dot(r,vec2(-uHA[i].w,uHA[i].z)),u=clamp(s/uHB[i].x,-1.,1.),h=uHB[i].y*(u>0.?1.-pow(u,2.3):1.-.42*pow(-u,3.2)),e=max(abs(t)-h,abs(s)-uHB[i].x); if(e<o.x) o=vec4(e,uHB[i].z,u,float(i)); } return o; }`;
// ---------- the waves, for the card and in numbers ----------
const WAVE = `uniform vec4 uAmp,uLump[4]; uniform float uSwell;
  vec4 swell(vec2 q,float t){ vec2 b=vec2(3.*sin(q.y*.031+1.)+2.2*sin(q.x*.047+q.y*.021),3.6*sin(q.x*.027+2.)+1.4*sin(q.y*.053)); float g=1.+.34*sin(q.x*.041+t*.13)*sin(q.y*.037-t*.09+1.),z=0.; vec2 s=vec2(0.);
   ${WAVES.map(([a, b, l, v, o], i) => `{ float k=${(2 * PI / l).toFixed(5)},f=dot(q+b*${(1 - i * .2).toFixed(1)},vec2(${a.toFixed(5)},${b.toFixed(5)}))*k-t*${(v * 2 * PI / l).toFixed(5)}+${o.toFixed(2)},a=uAmp[${i}]*g; z+=a*(sin(f)+.22*sin(2.*f+1.2)); s+=vec2(${a.toFixed(5)},${b.toFixed(5)})*(a*k*(cos(f)+.44*cos(2.*f+1.2))); }`).join('\n   ')}
   return vec4(z,s,g); }`;
const wave = (x, y, t) => { const A = SKY9.uni.uAmp.value, a = [A.x, A.y, A.z, A.w], bx = 3 * sin(y * .031 + 1) + 2.2 * sin(x * .047 + y * .021), by = 3.6 * sin(x * .027 + 2) + 1.4 * sin(y * .053), g = 1 + .34 * sin(x * .041 + t * .13) * sin(y * .037 - t * .09 + 1); let z = 0; for (let i = 0; i < 4; i++) { const [dx, dy, l, v, o] = WAVES[i], k = 2 * PI / l, m = 1 - i * .2, f = ((x + bx * m) * dx + (y + by * m) * dy) * k - t * v * k + o; z += a[i] * g * (sin(f) + .22 * sin(2 * f + 1.2)); } return z; };
const FACE = new T.Vector2(-.45, -.89); // the side of a wave that is drawn light: more toward the camera than the sun is, else the long swells would hardly be seen
// how the swell and the wind are drawn on the water, the same in every land. It needs q, c, d, far, st, b2 and vS
const SWELLS = `   // the swell: a lit side and a shaded side, each with a drawn edge that runs along the wave
   float amp=dot(uAmp,vec4(.23,.39,.61,.98)),sl=2.1*dot(vS.yx,vec2(${FACE.y.toFixed(3)},${FACE.x.toFixed(3)}))/(amp+.02),ed=(v2(q*vec2(.30,1.3)+uTime*.05)-.5)*.50+(v2(q*vec2(.9,4.2)-uTime*.08)-.5)*.26,co=mix(.45,1.,min(1.,amp*3.))*far; sl+=ed;
   c=mix(c,c*.84,smoothstep(-.42,-.48,sl)*co); c=mix(c,c*.82,smoothstep(-1.0,-1.07,sl)*co); c=mix(c,mix(c,L(0x40808d),.42),smoothstep(.36,.42,sl)*co*(1.-st*.35)); c=mix(c,mix(c,L(0x6fa9ae),.42),smoothstep(.92,.99,sl)*co*(1.-st*.45)); c=mix(c,mix(c,L(0xb4d6d2),.55),smoothstep(1.34,1.40,sl)*co*(1.-st*.4));
   // streaks where the wind runs over the water, long and thin, in broad fields. Gusts darken what they touch
   vec2 w=vec2(dot(q,uWd.xy),dot(q,vec2(-uWd.y,uWd.x))); float gu=v2(vec2(w.x*.045-uTime*.16,w.y*.075)); c=mix(c,c*.91,smoothstep(.60,.63,gu+(b2-.5)*.10)*uWd.z);
   vec2 dd=normalize(vec2(1.,.28*uWd.x*uWd.y)),q9=q-uWd.xy*uTime*.8; w=vec2(dot(q9,dd),dot(q9,vec2(-dd.y,dd.x))); /* drawn lying in the picture, whatever way the wind blows: upright lines look like rain */ float s1=v2(vec2(w.x*.12,w.y*3.4+(v2(w*.11)-.5)*4.2)),s2=v2(vec2(w.x*.23+7.,w.y*6.6+(v2(w*.13+4.)-.5)*5.)),fi=smoothstep(.48,.64,v2(w*vec2(.045,.085)+9.)); float on=min(1.,uWd.z*1.5)*smoothstep(1.2,2.6,d); c=mix(c,mix(c,L(0x7fb0b6),.22),smoothstep(.86,.91,s1)*fi*on*.8); c=mix(c,mix(c,L(0xb5d3d0),.26),smoothstep(.90,.94,s2)*fi*on*(.25+.75*uWd.z)); c=mix(c,c*.90,smoothstep(.17,.145,s1)*on*fi);
`;
const mat = o => new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, ...SKY9.uni, uMap: { value: o.map }, uBox: { value: o.box }, uAt: { value: new T.Vector4(0, 0, 1, 0) }, uWet: { value: o.wet }, uOx: { value: o.ox }, uSwell: { value: o.swell }, uLump: { value: LUMPS }, uHA: { value: HA }, uHB: { value: HB }, uHn, uShut: { value: o.shut ?? 1 } },
  vertexShader: `precision highp float; uniform sampler2D uMap; uniform vec4 uBox,uAt; uniform float uTime,uWet,uOx; ${WAVE} out vec3 vW; out vec4 vG; out vec4 vS;
  void main(){ vec2 p=uAt.xy+position.xy*uAt.z,q=p-vec2(uOx,0.); vec4 g=texture(uMap,(q-uBox.xy)*uBox.zw); float d=uWet-g.x,far=smoothstep(.15,2.4,d)*smoothstep(.3,3.2,g.z)*uSwell; vec4 s=swell(q,uTime); float z=s.x*far+(1.-far)*.035*sin(q.x*.9+q.y*1.3+uTime*1.3);
   for(int i=0;i<4;i++){ if(uLump[i].z<=0.) continue; vec2 r=p-uLump[i].xy; float k=1.-dot(r,r)/(uLump[i].z*uLump[i].z); if(k>0.) z+=uLump[i].w*k*k; }
   vW=vec3(p,uWet+z); vG=g; vS=vec4(s.yz*far,s.x*far,far); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
  fragmentShader: `precision highp float; precision highp int; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec3 vW; in vec4 vG,vS; uniform float uWet,uOx,uHn,uRain,uShut,uMoon; uniform vec4 uAt; uniform vec4 uAmp,uWd,uHA[${HN}],uHB[${HN}]; ${NOISE}${LIGHT}${HEX}${SHAPE}
  float web(vec2 p,float sp){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=vec2(h2(i+g),h2(i+g+57.)); o=.5+.38*sin(uTime*sp+6.283*o); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }
  void main(){ vec2 p=vW.xy,q=p-vec2(uOx,0.); float d=vW.z-vG.x,ds=vG.y,wl=vG.z,far=vS.w,st=uWd.w; if(d<-.35&&uShut>.5) discard; vec4 H=hull9(p); if(H.x<-.17) discard;
   // colour: dark over the deep, green where it gets shallow, sand and stone show through at the edge
   float br=fb(q*.043+vec2(uTime*.004,0.)),b2=v2(q*.31+vec2(uTime*.03,-uTime*.02)); float e0=ds+(br-.5)*16.; vec3 c=mix(L(0x2a6072),L(0x225366),smoothstep(7.,8.2,e0)); c=mix(c,L(0x1c475b),smoothstep(14.,15.6,e0+(b2-.5)*3.)); c=mix(c,c*1.09,smoothstep(.54,.555,br+(b2-.5)*.05));
   float d0=uWet-vG.x,sh=d0+(b2-.5)*.5; c=mix(c,L(0x3a7b83),smoothstep(2.9,2.7,sh)); c=mix(c,L(0x569890),smoothstep(1.75,1.55,sh)); c=mix(c,L(0x7fb39c),smoothstep(.85,.68,d+(b2-.5)*.4)); c=mix(c,L(0xa3b594),smoothstep(.32,.10,d)*.8);
   c=mix(c,mix(L(0x2b4650),L(0x1e3743),smoothstep(6.,14.,e0)),st*.72*smoothstep(.5,2.,d));
${SWELLS}   // foam: at rocks and shores, on the highest crests in a strong wind, along the hulls
   float fm=0.; if(wl<6.||d<1.3){ vec2 l=q*vec2(.85,1.25)+vec2(v2(q*.8+uTime*.04),v2(q*.8+4.))*1.7; float la=web(l,.30)+.14*smoothstep(.46,.66,v2(q*.62+uTime*.05)),fine=web(q*2.4+vec2(v2(q*2.+8.),v2(q*2.+3.))*.5,.6);
     float am=.32+.9*uAmp.y+.5*st,sw=am*(1.+.75*sin(uTime*.9+fb(q*.30)*9.))+(v2(q*2.4+uTime*.3)-.5)*.6; float wf=step(.25,d); fm=max(fm,wf*smoothstep(sw,sw-.10,wl)*step(-1.7-1.1*v2(q*.9+uTime*.05),ds)); /* the foam is a ring, the water inside a group of rocks is dark with a net of foam */ if(ds<-1.5) c=mix(c,L(0x2f6670),.55*smoothstep(-1.5,-2.6,ds)); fm=max(fm,wf*smoothstep(sw+1.5+st,sw+.3,wl)*smoothstep(.19,.12,la)*.85); fm=max(fm,wf*smoothstep(sw+2.0+2.*st,sw+.8,wl)*smoothstep(.060,.035,la)*step(.45,v2(q*.35+5.))*.6);
     float ru=.10+.07*sin(uTime*.6+fb(q*.12)*8.),th=d-ru+(v2(q*3.4)-.5)*.10; fm=max(fm,smoothstep(.09,.055,abs(th))); float ls=smoothstep(.75,.15,d)*step(wl,40.); fm=max(fm,ls*smoothstep(.13*ls+.02,.08*ls+.01,la)*.85); fm=max(fm,smoothstep(1.3,.9,d)*smoothstep(.06,.04,abs(fract((d*1.1+(fb(q*.22)-.5)*1.1+uTime*.10)*1.4)-.5)*.7)*step(.46,v2(q*vec2(.5,.8)+3.))*.55*step(fine,.62)); }
   float cr=vS.z/(dot(uAmp,vec4(1.))*.75+.02),wh=max(0.,uWd.z-.80)*.6+st*.95; if(wh>.05&&far>.4){ float pt=v2(q*vec2(.13,.20)+vec2(uTime*.05,-uTime*.04)),hi=smoothstep(.97-.42*min(wh,1.),.99-.42*min(wh,1.),cr+(pt-.5)*1.1+(v2(q*vec2(1.1,3.2))-.5)*.22); fm=max(fm,hi*smoothstep(.44,.49,fb(q*vec2(.8,2.6)+vec2(uTime*.1,-uTime*.16)))); fm=max(fm,st*smoothstep(.80,.84,v2(vec2(w.x*.10-uTime*.2,w.y*3.1+(v2(w*.2)-.5)*3.)))*step(.40,v2(q*vec2(2.6,3.9)))*step(.45,v2(w*vec2(.07,.11)+3.))*.7); }
   if(H.x<2.){ float bow=smoothstep(-.25,.85,H.z)*H.y,k=v2(q*3.1+vec2(uTime*.5,-uTime*.4)),wd=.035+.05*k+bow*(.22+.34*k)+H.y*.10*k; c*=mix(1.,.50,smoothstep(.62,.0,H.x)*.9); c*=mix(1.,.72,smoothstep(.10,.03,H.x)); float g0=smoothstep(wd+.02,wd-.02,abs(H.x-.10-.05*k)); fm=max(fm,g0*step(.34-.5*H.y,v2(q*2.1+uTime*.25))*(.55+.45*H.y)); }
   if(uRain>.01){ vec2 r=q*1.35,i=floor(r),f=fract(r)-.5; float h=h2(i+floor(uTime*1.9+h2(i)*7.)*3.1),k=fract(uTime*1.9+h2(i)*7.); f-=(vec2(h,fract(h*17.))-.5)*.5; c=mix(c,mix(c,L(0xbcd2d4),.55),smoothstep(.035,.012,abs(length(f*vec2(1.,1.2))-k*.26))*(1.-k)*step(h,uRain*.8)); }
   vec3 white=mix(L(0xe7ece2),L(0xc6d6d2),smoothstep(.50,.53,v2(q*1.6+uTime*.1))); c=mix(c,mix(white,white*vec3(.74,.80,.84),st*.7),clamp(fm,0.,1.)*.93); if(d<-.18){ float r9=v2(q*1.7)*.6+v2(q*4.1)*.4; c=mix(c,mix(L(0x3b454c),L(0x55606a),step(.52,r9)),smoothstep(-.18,-.42,d+(r9-.5)*.2)); } /* the foot of a rock in the open sea, where no other ground is drawn */
   float v=shade(vW,vec3(0.,0.,1.)); vec3 o=mix(c*vec3(.55,.66,.86)*uShd,c*uLit,smoothstep(.28,.60,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.)*1.25;
   if(uMoon>.01&&far>.2){ // the moon on the water: a road of short lying strokes, thick in the middle and single at its edge
     float dx=(p.x-uAt.w-5.6)/(2.3+1.3*v2(vec2(p.y*.21,uTime*.05))),m9=exp(-dx*dx)*mix(.50,1.,smoothstep(-9.,8.,p.y-uAt.y)),k9=v2(vec2(q.x*.95+uTime*.10,q.y*4.6-uTime*.16)),j9=v2(vec2(q.x*2.1-uTime*.16,q.y*8.4+uTime*.13)); float g=step(mix(1.02,.50,m9),k9*.72+j9*.34); o+=(L(0x7ea6cf)*.40*g+L(0x31507e)*.10*m9)*uMoon*min(1.,far*1.3)*(1.-clamp(fm,0.,1.)*.6)*step(.2,H.x); o+=L(0x5f86b8)*.13*uMoon*step(.845,j9)*step(.52,v2(q*.17+3.)); }
   oC=vec4(o,1.); oI=vec4(.5,.9,0.,0.); }` });
// ---------- where the river of Mistwater runs out into the sea ----------
// The first game paints a river as a bright net. From the quay wall outward this net grows thin and the river takes on the colour, the swell and the streaks of the sea, so that harbour and open water are one
export function riverSea(m) {
  if (!m?.fragmentShader || m.userData.sea9) return; const f = m.fragmentShader, put = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('the river has changed: ' + a); return s.replace(a, () => b); }; let s = put(f, 'void main(){ vec2 p=vW.xy;', `uniform vec4 uWd; ${WAVE}
  vec3 sea9(vec2 q,float dp){ float d=3.2*dp,far=.6*smoothstep(.35,.95,dp),st=uWd.w,br=fb(q*.043+vec2(uTime*.004,0.)),b2=v2(q*.31+vec2(uTime*.03,-uTime*.02)); vec4 s9=swell(q,uTime),vS=vec4(s9.yz*far,s9.x*far,far); vec3 c=mix(L(0x2a6072),L(0x225366),smoothstep(.45,.49,br+(b2-.5)*.10)); c=mix(c,L(0x1c475b),smoothstep(-45.,-47.,q.y+(br-.5)*22.+(b2-.5)*3.)); c=mix(c,L(0x3a7b83),smoothstep(.86,.76,dp+(b2-.5)*.3)); c=mix(c,L(0x569890),smoothstep(.55,.45,dp+(b2-.5)*.3));
${SWELLS}   return c; }
  void main(){ vec2 p=vW.xy; float k9=smoothstep(62.,96.,p.x+(v2(p*.11)-.5)*14.)*smoothstep(-28.5,-39.5,p.y+(v2(p*.13+5.)-.5)*5.);`);
  s = put(s, '.34*smoothstep(.075,.05,vo)', '.34*(1.-k9)*smoothstep(.075-.045*k9,.05-.04*k9,vo)'); s = put(s, 'uTime*.5)))*.9);', 'uTime*.5)))*.9*(1.-k9)); if(k9>.004) c=mix(c,sea9(p,vG.x),k9);'); s = put(s, 'c*vec3(.45,.60,.90)*uShd', 'c*mix(vec3(.45,.60,.90),vec3(.55,.66,.86),k9)*uShd');
  m.fragmentShader = s; Object.assign(m.uniforms, { uWd: SKY9.uni.uWd, uAmp: SKY9.uni.uAmp, uLump: { value: LUMPS }, uSwell: { value: .6 } }); m.userData.sea9 = 1; m.needsUpdate = true;
}
// ---------- a water of a land ----------
const ALL = new Map(), half = T.DataUtils.toHalfFloat, Q2 = Math.SQRT2;
const sweep = (D, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; let d = D[k]; if (i) d = min(d, D[k - 1] + 1); if (j) { d = min(d, D[k - w] + 1); if (i) d = min(d, D[k - w - 1] + Q2); if (i < w - 1) d = min(d, D[k - w + 1] + Q2); } D[k] = d; } for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) { const k = j * w + i; let d = D[k]; if (i < w - 1) d = min(d, D[k + 1] + 1); if (j < h - 1) { d = min(d, D[k + w] + 1); if (i < w - 1) d = min(d, D[k + w + 1] + Q2); if (i) d = min(d, D[k + w - 1] + Q2); } D[k] = d; } return D; };
const CELL = .75, NX = 84, NY = 72; let NET = null;
const net = () => { if (NET) return NET; const P = new Float32Array((NX + 1) * (NY + 1) * 3), I = new Uint16Array(NX * NY * 6); for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { P[k++] = i - NX / 2; P[k++] = j - NY / 2; k++; } for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; I.set([a, b, e, a, e, d], k); k += 6; } NET = new T.BufferGeometry(); NET.setAttribute('position', new T.BufferAttribute(P, 3)); NET.setIndex(new T.BufferAttribute(I, 1)); NET.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); NET.boundingBox = new T.Box3(new T.Vector3(-1e5, -1e5, -9), new T.Vector3(1e5, 1e5, 9)); return NET; };
export class Water {
  // map: w x h points, four numbers each: height of the ground, way to the shore, way to the next rock or wall, nothing
  constructor({ zone, ox, x0, y0, w, h, step, D, wet, swell = 1 }) {
    Object.assign(this, { zone, ox, x0, y0, w, h, step, D, wet, swell }); const H = new Uint16Array(D.length); for (let i = 0; i < D.length; i++) H[i] = half(clamp(D[i], -60, 60)); const t = this.map = new T.DataTexture(H, w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true;
    this.box = new T.Vector4(x0 - step / 2, y0 - step / 2, 1 / (w * step), 1 / (h * step)); const m = this.mesh = new T.Mesh(net(), mat({ map: t, box: this.box, wet, ox, swell, shut: zone === 'sea' ? 0 : 1 })); m.name = 'sea:' + zone; m.frustumCulled = false; m.renderOrder = 2; m.onBeforeRender = (r, s, cam) => this.place9(cam); ALL.set(zone, this);
  }
  place9(cam) { // the net lies under the middle of the picture, in whole steps so that the waves do not crawl
    const G = this.G, f = G?.focus; if (!f) return; const wide = max(G.wide || 22, 4), high = wide / (G.asp || 1.78) / .809, k = max(1, Math.ceil(max((wide + 5) / (NX * CELL), (high + 8) / (NY * CELL)) * 4) / 4), c = CELL * k, u = this.mesh.material.uniforms.uAt.value; u.set(Math.round(f.x / c) * c, Math.round(f.y / c) * c, c, f.x); this.mesh.material.uniformsNeedUpdate = true;
  }
  at(x, y, o = {}) { const u = clamp((x - this.ox - this.x0) / this.step, 0, this.w - 1.001), v = clamp((y - this.y0) / this.step, 0, this.h - 1.001), i = floor(u), j = floor(v), a = u - i, b = v - j, D = this.D, k = (j * this.w + i) * 4, m = k + this.w * 4, q = n => (D[k + n] * (1 - a) + D[k + 4 + n] * a) * (1 - b) + (D[m + n] * (1 - a) + D[m + 4 + n] * a) * b; o.g = q(0); o.ds = q(1); o.wl = q(2); return o; }
  z(x, y, t = U.uTime.value) { const o = this.at(x, y, AT), q = x - this.ox, far = smooth(.15, 2.4, this.wet - o.g) * smooth(.3, 3.2, o.wl) * this.swell; let z = wave(q, y, t) * far + (1 - far) * .035 * sin(q * .9 + y * 1.3 + t * 1.3); for (const l of LUMPS) if (l.z > 0) { const k = 1 - ((x - l.x) ** 2 + (y - l.y) ** 2) / (l.z * l.z); if (k > 0) z += l.w * k * k; } return this.wet + z; }
  level(z) { this.wet = z; this.mesh.material.uniforms.uWet.value = z; }
  free() { ALL.delete(this.zone); this.map.dispose(); this.mesh.material.dispose(); this.mesh.parent?.remove(this.mesh); }
}
const AT = {};
export const waterOf = zone => ALL.get(zone) || null;
// the height of the water at a place, with its waves. In lands without such a water it is flat and rocks a little
export function swellZ(x, y, t = U.uTime.value, wet) { const W = x > 5900 && ALL.get(isleAt(x)); if (W) return W.z(x, y, t); return (wet ?? (x > 3600 ? -1.5 : -.38)) + (x > 3600 ? .05 : .022) * (1 + SKY9.storm) * (sin(t * 1.15 + x * .5) + .6 * sin(t * 1.7 + y * .7)); }
// Puts such a water into a land. f: the field of the land (its ground is read), or null for the open sea. bed(x, y): ground outside of the field, x from the middle of the land.
// box: [x0, y0, x1, y1] from the middle of the land. swell: how much of the waves comes in. wall: what stands higher than this over the ground is a rock or a wall. dist(x, y): [way to the shore, way to a rock], when it is known better
export function seaOf(f, { zone, ox = f?.ox || 0, box, step = .8, bed = () => -3.4, wet = f?.wet ?? .3, swell = .6, wall = .9, line = -.2, dist = null, G = null } = {}) {
  const [x0, y0, x1, y1] = box, w = Math.round((x1 - x0) / step) + 1, h = Math.round((y1 - y0) / step) + 1, D = new Float32Array(w * h * 4), A = dist ? null : new Float32Array(w * h), R = dist ? null : new Float32Array(w * h), c = f?.w ? (f.x1 - f.x0) / f.w : .5;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, x = x0 + i * step, y = y0 + j * step, a = f?.K ? floor((x - f.x0) / c) : -1, b = f?.K ? floor((y - f.y0) / c) : -1, z = a >= 0 && b >= 0 && a < f.w && b < f.h && f.K[b * f.w + a] ? min(f.H[b * f.w + a], 9) : bed(x, y); D[k * 4] = z; if (dist) { const q = dist(x + ox, y); D[k * 4 + 1] = q[0]; D[k * 4 + 2] = q[1]; } else { A[k] = z > line ? 0 : 1e4; R[k] = z > wall ? 0 : 1e4; } }
  if (!dist) { sweep(A, w, h); sweep(R, w, h); for (let k = 0; k < w * h; k++) { D[k * 4 + 1] = max(0, A[k] - .5) * step; D[k * 4 + 2] = max(0, R[k] - .5) * step; } }
  const W = new Water({ zone: zone || isleAt(ox), ox, x0, y0, w, h, step, D, wet, swell }); W.G = G || globalThis.G9 || null; const m = W.mesh; m.userData.sea = W;
  if (f) { const old = f.water; if (old?.parent) { old.parent.add(m); old.parent.remove(old); } old?.geometry?.dispose?.(); old?.material?.dispose?.(); f.water = m; f.sea = m; f.setWet = z => { f.wet = z; W.level(z); }; f.setWet(wet); } return W;
}
// the open sea between the coast and the islands: everything that stands in it is known as a round, a line or an oval
const segd = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); return hypot(x - ax - dx * t, y - ay - dy * t); };
export const seaDist = (x, y) => { let a = 60, b = 60; for (const [u, v, r] of SEA.rocks) b = min(b, hypot(x - u, y - v) - r); for (const [u, v, t, , l] of SEA.wrecks) b = min(b, segd(x, y, u - cos(t) * l, v - sin(t) * l, u + cos(t) * l, v + sin(t) * l) - 1.6); for (const k in SEA.lands) { const [u, v, w, h] = SEA.lands[k]; a = min(a, (hypot((x - u) / w, (y - v) / h) - 1) * min(w, h)); } return [max(-9, min(a, b * 1.6)), max(0, b, a < 0 ? 0 : min(b, a + 1.5))]; };
export const OXES = OX;
// ---------- what boats leave behind ----------
// one net for all of them: for each boat a band from the bow over its way of the last seconds
const PTS = 30, WAKES = 14;
export class Wakes {
  constructor(G) {
    this.G = G; const n = PTS * 2 * WAKES, g = new T.BufferGeometry(), I = []; this.P = new Float32Array(n * 3); this.A = new Float32Array(n * 4); this.B = new Float32Array(n * 2); for (let w = 0; w < WAKES; w++) for (let i = 0; i < PTS - 1; i++) { const a = (w * PTS + i) * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    for (const [k, a, s] of [['position', this.P, 3], ['aA', this.A, 4], ['aB', this.B, 2]]) { const q = new T.BufferAttribute(a, s); q.setUsage(T.DynamicDrawUsage); g.setAttribute(k, q); } g.setIndex(I); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); this.g = g;
    this.m = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, uOx: { value: 0 } }, vertexShader: `precision highp float; in vec4 aA; in vec2 aB; out vec4 vA; out vec2 vB; out vec3 vW; void main(){ vA=aA; vB=aB; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position.z+=projectionMatrix[2][2]*.09; }`,
      // u: across, -1 to 1. a: age 0 to 1. s: strength. h: where the side of the hull is in u (0 behind the boat)
      fragmentShader: `precision highp float; precision highp int; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec4 vA; in vec2 vB; in vec3 vW; uniform float uOx; ${NOISE}${LIGHT}${HEX}
      void main(){ oI=vec4(0.); float u=abs(vA.x),a=vA.y,s=vA.z,h=vA.w; vec2 q=vW.xy-vec2(uOx,0.); if(s<.01||h>0.&&u<h) discard; float n=fb(q*1.15+vec2(uTime*.10,-uTime*.07)),m=v2(q*3.2-uTime*.2),k=v2(q*vec2(6.1,7.3)); float f=0.,D=vB.x,W=vB.y;
       float arm=smoothstep(.10+.10*a,.02,abs(u-.90+.05*(n-.5)))*(1.-a); f=max(f,step(.43+.60*a,m*.55+n*.45+arm*.30)*step(.05,arm)*step(.12,s));
       float mid=smoothstep(.42*(1.+.4*a),.10,u)*step(h,.001); f=max(f,step(.18+.62*pow(a,.7)+.30*(1.-mid),n*.62+m*.30+k*.14)*step(.02,mid));
       float al=f*smoothstep(1.,.62,a)*min(1.,s*1.6); vec3 c=mix(L(0xe9eee4),L(0xb9d2d0),step(.52,k*.5+n*.5)); float calm=(1.-smoothstep(.55,.95,u))*(1.-a)*step(h,.001)*.22*s; if(al<.02){ al=calm*step(.30,n); c=L(0x7fb4b6); } if(al<.01) discard;
       float v=shade(vW,vec3(0.,0.,1.)); oC=vec4(mix(c*vec3(.55,.66,.86)*uShd,c*uLit,smoothstep(.28,.60,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.)*1.1,al*.92); }` })); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.name = 'wakes';
  }
  // L: the boats near the picture, each with { x, y, yaw, v, len, beam, trail }
  tick(L, ox) {
    const { P, A, B } = this, now = this.G.time; this.m.material.uniforms.uOx.value = ox; let w = 0; for (const b of L) {
      const T9 = b.trail ||= [], c = T9[0], fx = sin(b.yaw), fy = -cos(b.yaw); if (!c || hypot(c[0] - b.x, c[1] - b.y) > 26) { T9.length = 0; T9.unshift([b.x, b.y, now, 0]); } else if (hypot(c[0] - b.x, c[1] - b.y) > 1.0) { T9.unshift([b.x, b.y, now, clamp(abs(b.v) / 5)]); if (T9.length > PTS * 1.4) T9.length = PTS * 1.4 | 0; } while (T9.length > 1 && now - T9[T9.length - 1][2] > 7.5) T9.pop();
      if (w >= WAKES) continue; const s0 = clamp(abs(b.v) / 5); if (T9.length < 3 && s0 < .05 || b.out > 7) continue; const E9 = min(T9.length - 1, PTS - 8 - (b.me ? 0 : 13 * clamp(((b.d || 0) - 7) / 9))); /* toward the edge of the picture the wake is shorter */ const H = b.len / 2, o0 = w++ * PTS * 2; let far = 0, lx = b.x + fx * H, ly = b.y + fy * H, i = 0; const put = (x, y, nx, ny, wd, a, s, h, D) => { for (const e of [-1, 1]) { const o = o0 + i * 2 + (e > 0 ? 1 : 0), X = x + nx * wd * e, Y = y + ny * wd * e; P[o * 3] = X; P[o * 3 + 1] = Y; P[o * 3 + 2] = swellZ(X, Y) + .03; A[o * 4] = e; A[o * 4 + 1] = a; A[o * 4 + 2] = s; A[o * 4 + 3] = h; B[o * 2] = D; B[o * 2 + 1] = wd; } i++; };
      // along the hull, from the stem to the stern
      for (const u of [1, .72, .30, -.25, -.80, -.97, -.98]) { const hw = b.beam / 2 * (u > 0 ? 1 - u ** 2.3 : 1 - .42 * (-u) ** 3.2), wd = hw + .10 + .34 * s0 * (1 - u) * .8; put(b.x + fx * H * u, b.y + fy * H * u, -fy, fx, wd, 0, s0, u < -.975 ? 0 : hw / wd * .96, H * (1 - u)); } lx = b.x - fx * H * .8; ly = b.y - fy * H * .8; far = H * 1.8; let px = fx, py = fy;
      let j9 = -1; for (const q of T9) { if (i >= PTS || ++j9 > E9 + 1) break; const dx = lx - q[0], dy = ly - q[1], l = hypot(dx, dy); if ((q[0] - b.x) * fx + (q[1] - b.y) * fy > -H * .95 && hypot(q[0] - b.x, q[1] - b.y) < H * 1.3 || l < .5) continue; far += l; const k = clamp(l * .6); px += (dx / l - px) * k; py += (dy / l - py) * k; const n = hypot(px, py) || 1; lx = q[0]; ly = q[1]; put(lx, ly, -py / n, px / n, b.beam * .42 + min(3.4, (far - H * 1.8) * .13), max(clamp((now - q[2]) / 7), 1 - clamp((E9 - j9) / 5)), max(q[3], .001), 0, far); }
      for (; i < PTS;) { const o = o0 + i * 2, l = (o - 2) * 3; for (const e of [0, 1]) { P[(o + e) * 3] = P[l + e * 3]; P[(o + e) * 3 + 1] = P[l + e * 3 + 1]; P[(o + e) * 3 + 2] = P[l + e * 3 + 2]; A[(o + e) * 4 + 1] = 1; A[(o + e) * 4 + 2] = 0; A[(o + e) * 4 + 3] = 0; } i++; }
    }
    this.g.setDrawRange(0, w * (PTS - 1) * 6); this.m.visible = w > 0; if (w) for (const k of ['position', 'aA', 'aB']) { const a = this.g.attributes[k]; a.clearUpdateRanges?.(); a.addUpdateRange?.(0, w * PTS * 2 * a.itemSize); a.needsUpdate = true; }
  }
}
// In the lands with the water of the first game: the dark edge where a hull goes under, its reflection toward the camera, and a thin broken line of foam. One square for each boat
export class Collars {
  constructor(G) {
    this.G = G; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.A = new Float32Array(96); this.B = new Float32Array(96); for (const [k, a] of [['aA', this.A], ['aB', this.B]]) { const q = new T.InstancedBufferAttribute(a, 4); q.setUsage(T.DynamicDrawUsage); g.setAttribute(k, q); } g.instanceCount = 0; this.g = g;
    this.m = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U }, vertexShader: `precision highp float; in vec4 aA,aB; out vec2 vP; out vec3 vW; out vec4 vB; void main(){ vec2 e=vec2(aB.y,aB.x)*.5+1.7; vP=position.xy*e; vB=aB; float c=cos(aA.w),s=sin(aA.w); vW=vec3(aA.xy+vec2(vP.x*c-vP.y*s,vP.x*s+vP.y*c),aA.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); gl_Position.z+=projectionMatrix[2][2]*.05; }`,
      fragmentShader: `precision highp float; precision highp int; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 vP; in vec3 vW; in vec4 vB; ${NOISE}${LIGHT}${HEX}
      float hull(vec2 p){ float H=vB.x*.5,u=-p.y/H,b=vB.y*.5; float w=b*(u>0.?1.-pow(min(u,1.),2.3):1.-.42*pow(min(-u,1.),3.2)); return max(abs(p.x)-w,(abs(p.y)-H)); }
      void main(){ oI=vec4(0.); float d=hull(vP); if(d<-.32) discard; vec2 q=vW.xy; float n=fb(q*1.3+uTime*.06),m=v2(q*3.4-vec2(0.,uTime*.25)),yw=vB.z; vec2 s9=vec2(sin(yw),cos(yw))*.55; /* what lies toward the camera in the space of the boat */ float r=hull(vP+s9*(1.+.25*sin(q.x*5.+uTime*1.6)));
       float dark=.62*smoothstep(.26,-.02,d+(n-.5)*.16)+.30*smoothstep(.10,-.25,r+(m-.5)*.22); float foam=step(abs(d-.17-.05*sin(uTime*1.3+q.x+q.y)-(n-.5)*.16),.028+.030*vB.w)*step(.44-.2*vB.w,m); vec3 c=L(0x173f5c); float v=shade(vW,vec3(0.,0.,1.)); vec3 fo=L(0xe4eee8); c=mix(c,fo,foam); float al=max(min(dark,.78),foam*.85); if(al<.02) discard; oC=vec4(mix(c*vec3(.55,.66,.86)*uShd,c*uLit,smoothstep(.28,.60,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.)*.8,al); }` })); this.m.frustumCulled = false; this.m.renderOrder = 2; this.m.name = 'collars';
  }
  tick(L) { let i = 0; for (const b of L) { if (i >= 24) break; if (b.out > 6) continue; const X = b.x + (b.ox || 0), Y = b.y + (b.oy || 0); this.A.set([X, Y, swellZ(X, Y, undefined, b.wet) + .02, b.yaw], i * 4); this.B.set([b.len * .985, b.beam * .90, b.yaw, clamp(abs(b.v) / 5)], i * 4); i++; } this.g.instanceCount = i; this.m.visible = i > 0; if (i) for (const k of ['aA', 'aB']) this.g.attributes[k].needsUpdate = true; }
}

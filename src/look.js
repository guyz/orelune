import * as T from '../vendor/three.module.js';
import { MATS } from './load.js';
import { hook, SUNMAP, SUNBITS, LEAN } from './shelf.js';
import { EASE } from './diary.js';
// The drawn look: the same three tones, highlights and ink lines as the approved pictures, computed live.
export const SUN = new T.Vector3(-.56, -.42, .80).normalize(), EL = 54 * Math.PI / 180, VIEW = new T.Vector3(0, -Math.cos(EL), Math.sin(EL)), NL = 14;
export const U = { uWade: { value: -99 }, uHug: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 99, 0)) }, uTime: { value: 0 }, tZ: { value: null }, uNF: { value: new T.Vector4() }, uSunVP: { value: new T.Matrix4() }, uShadow: { value: null }, uLit: { value: new T.Vector3(1, 1, 1) }, uShd: { value: new T.Vector3(1, 1, 1) }, uSunOn: { value: 1 }, uLP: { value: Array.from({ length: NL }, () => new T.Vector4()) }, uLC: { value: Array.from({ length: NL }, () => new T.Vector4()) }, uCut: { value: Array.from({ length: 4 }, () => new T.Vector4()) }, uFt: { value: new T.Vector4() }, uWind: { value: .5 }, uGlow: { value: 1 }, uDim: { value: 1 }, uOut: { value: 1e4 }, uSeen: { value: 1 }, uGust: { value: Array.from({ length: 3 }, () => new T.Vector4(0, 0, 0, 0)) }, uBare: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) }, uBar2: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) }, uLumen: { value: 1 }, uKey: { value: new T.Vector4(0, 0, 1, 0) }, uRt: { value: new T.Vector3(1, 0, 0) }, uUp: { value: new T.Vector3(0, Math.sin(EL), Math.cos(EL)) }, uLG: { value: new T.Vector4(0, 0, 1, 0) }, uLI: { value: null }, uNo: { value: null } };
// Which lamps reach which square metre around her. Asking all lamps for every dot was two fifths of the work of a picture, and most places are reached by none or one of them
const GN = 32, LIST = new Uint8Array(GN * 2 * GN * 4), many = new Uint8Array(GN * GN); { const t = U.uLI.value = new T.DataTexture(LIST, GN * 2, GN, T.RGBAIntegerFormat, T.UnsignedByteType); t.internalFormat = 'RGBA8UI'; t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; }
function reach(f) {
  const G = U.uLG.value, x0 = Math.floor(f.x) - GN / 2, y0 = Math.floor(f.y) - GN / 2 - 2; G.set(x0, y0, 1, 1); LIST.fill(255); many.fill(0);
  U.uLP.value.forEach((p, n) => { const r = p.w + .01; if (p.w <= 0 || U.uLC.value[n].w <= 0) return; const X = p.x - x0, Y = p.y - y0; for (let j = Math.max(0, Math.floor(Y - r)), je = Math.min(GN - 1, Math.floor(Y + r)); j <= je; j++) for (let i = Math.max(0, Math.floor(X - r)), ie = Math.min(GN - 1, Math.floor(X + r)); i <= ie; i++) { const dx = Math.max(0, i - X, X - i - 1), dy = Math.max(0, j - Y, Y - j - 1); if (dx * dx + dy * dy > r * r) continue; const c = j * GN + i, k = many[c]++; if (k > 7) LIST[(j * GN * 2 + i) * 4] = 254; /* too many for the list: ask all */ else LIST[(j * GN * 2 + i + (k > 3 ? GN : 0)) * 4 + (k & 3)] = n; } }); U.uLI.value.needsUpdate = true;
}
const C = { // tint, deep, threshold, softness, ao low, ao high, lift, kind (0 figure, 1 scenery, 2 flat), spec, grain, variation, emission
  xcloth: {}, xred: { t: [.66, .46, .62], d: [.70, .58, .78] }, xcream: { t: [.72, .69, .84], d: [.80, .74, .86] }, xleather: { t: [.60, .50, .62], s: 1 }, xmetal: { t: [.56, .58, .82], s: 2 }, xsteel: { t: [.56, .58, .82], s: 3 }, xgold: { t: [.68, .50, .46], s: 4 }, xskin: { t: [.94, .68, .66], d: [.86, .68, .74], a: [.38, .42], u: 0 }, xface: { t: [.95, .75, .73], d: [.90, .74, .78], a: [-1, -.9], u: 0 }, xhair: { t: [.60, .58, .84], d: [.72, .70, .90], a: [.34, .38], u: 0, s: 5 }, xwood: { t: [.62, .52, .66] }, xfur: { t: [.72, .56, .64] }, xbark: { t: [.60, .50, .64], d: [.62, .56, .76] }, xbone: { t: [.74, .68, .80] }, xstraw: { t: [.72, .60, .62] }, xleaf: { t: [.60, .66, .66] },
  eye: { k: 2 }, lantern: { k: 2, e: 1.7 }, ember: { k: 2, e: 2.2 }, rune: { k: 2, e: 1.5 }, paper: { k: 2, e: 1.25 }, leaf: { k: 1, t: [.62, .48, .92], h: .42, v: .05, o: .15, m: 1 }, grass: { k: 1, t: [.36, .56, .78], v: .0, o: 0, m: 2 },
  wood: { k: 1, g: 3 }, woodX: { k: 1, g: 1 }, woodY: { k: 1, g: 2 }, stone: { k: 1, v: .07 }, pave: { k: 1, v: .045, t: [.62, .60, .92] }, tile: { k: 1, t: [.50, .52, .92] }, plaster: { k: 1, v: .02 }, paint: { k: 1 }, bark: { k: 1, g: 3, t: [.58, .48, .80] }, glaze: { k: 1, s: 6 }, straw: { k: 1, g: 1 }, metal: { k: 1, s: 7 }, fruit: { k: 1, s: 6 }, cloth: { k: 1, v: .015 }, silk: { k: 1, v: .015 }, awning: { k: 1, v: .02, m: 3 },
  snow: { k: 1, t: [.62, .72, .98], v: .012, o: .22 }, ice: { k: 1, t: [.56, .70, .96], v: .03, s: 6 }, cold: { k: 2, e: 1.8 } };
function table() {
  const A = [], B = [], D = [], E = [];
  for (const n of MATS) { const c = C[n] || {}, f = !(c.k > 0); A.push(new T.Vector4(...(c.t || (f ? [.60, .57, .80] : [.57, .57, .80])), c.h || (f ? .25 : .32))); B.push(new T.Vector4(...(c.d || [.66, .60, .82]), f ? .012 : .035)); const a = c.a || [.46, .50]; D.push(new T.Vector4(f ? a[0] : (c.o ?? .35), a[1], c.u ?? (f ? .06 : .07), c.k || 0)); E.push(new T.Vector4(c.s || 0, c.g || 0, (c.v ?? (f ? 0 : .06)) + (c.m || 0) * 10, c.e || 1)); }
  return { uA: { value: A }, uB: { value: B }, uD: { value: D }, uE: { value: E }, n: MATS.length };
}
export const NOISE = `
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float v2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return v2(p)*.54+v2(p*2.03+17.)*.27+v2(p*4.1+5.)*.19;}`;
// The same noise from a table: one or two looks into a small picture of random numbers instead of four or eight sums for every dot. Each place of it holds the four corners of its square, so nothing is rounded between them
{ const N = 256, A = new Uint8Array(N * N * 4), v = new Uint8Array(N * N), fr = x => x - Math.floor(x); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = fr(x * .1031), b = fr(y * .1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; v[y * N + x] = Math.min(255, fr((a + b) * c) * 256); } const at = (x, y) => v[(y & 255) * N + (x & 255)]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) A.set([at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)], (y * N + x) * 4); const t = U.uNo.value = new T.DataTexture(A, N, N, T.RGBAFormat, T.UnsignedByteType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; }
export const GRAIN = NOISE.replace(/float vn\(vec3 p\)\{.*\}\n/, 'uniform highp sampler2D uNo; float vn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 a=ivec2(i.xy)+int(i.z)*ivec2(37,17);vec4 q=mix(texelFetch(uNo,a&255,0),texelFetch(uNo,(a+ivec2(37,17))&255,0),f.z);vec2 m=mix(q.xz,q.yw,f.x);return mix(m.x,m.y,f.y);}\n').replace(/float v2\(vec2 p\)\{.*\}\n/, 'float v2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 q=texelFetch(uNo,ivec2(i)&255,0);vec2 m=mix(q.xz,q.yw,f.x);return mix(m.x,m.y,f.y);}\n');
export const LIGHT = `
uniform highp sampler2DShadow uShadow; uniform mat4 uSunVP; uniform vec3 uLit,uShd; uniform float uSunOn,uTime,uDim,uOut; uniform vec4 uLP[${NL}],uLC[${NL}]; uniform vec4 uCut[4]; uniform vec4 uKey,uLG,uFt; uniform highp usampler2D uLI;
float shade(vec3 w,vec3 n){ if(uSunOn<.5) return 1.; vec4 q=uSunVP*vec4(w+n*.045,1.); vec3 p=q.xyz*.5+.5; if(any(lessThan(p.xy,vec2(.002)))||any(greaterThan(p.xy,vec2(.998)))||p.z>1.) return 1.; float z=p.z-.0007,e=.55/${SUNMAP}.; return .25*(texture(uShadow,vec3(p.xy+vec2(e,e),z))+texture(uShadow,vec3(p.xy+vec2(-e,e),z))+texture(uShadow,vec3(p.xy+vec2(e,-e),z))+texture(uShadow,vec3(p.xy+vec2(-e,-e),z))); }
vec3 lamp1(int i,vec3 w,vec3 n,float flatk){ float r=uLP[i].w; if(r<=0.) return vec3(0.); vec3 d=uLP[i].xyz-w; float l=length(d*vec3(1.,1.,.8)); if(l>r) return vec3(0.); float k=1.-l/r; float b=flatk<0.&&uKey.w>0.?min(1.,k*1.35):.30*smoothstep(0.,.05,k)+.32*smoothstep(.30,.34,k)+.38*smoothstep(.58,.63,k); float a=mix(flatk<0.&&uKey.w>0.?smoothstep(-.45,.35,dot(n,d/(l+.001))):smoothstep(-.12,.06,dot(n,d/(l+.001))),1.,max(flatk,0.)); return uLC[i].rgb*b*(.35+.65*a)*uLC[i].w; }
vec3 lamps(vec3 w,vec3 n,float flatk){ vec3 s=vec3(0.); vec2 g=(w.xy-uLG.xy)*uLG.z; bool all=uLG.w<.5||g.x<0.||g.y<0.||g.x>=${GN}.||g.y>=${GN}.; if(!all){ ivec2 c=ivec2(g); uvec4 q=texelFetch(uLI,c,0); if(q.x==255u) return s; if(q.x==254u) all=true; else for(int k=0;k<8;k++){ if(k==4) q=texelFetch(uLI,c+ivec2(${GN},0),0); uint i=q[k&3]; if(i==255u) break; s+=lamp1(int(i),w,n,flatk); } } if(all) for(int i=0;i<${NL};i++) s+=lamp1(i,w,n,flatk); float m=max(s.r,max(s.g,s.b)); return s*(m>.55?(.55+(1.-exp(-(m-.55)*1.1))*.42)/m:1.); }`;
const CUT = `for(int i=0;i<4;i++){ if(uCut[i].w<=0.||vW.z<min(vCut,uFt[i]+1.2)||gl_FragCoord.z>uCut[i].w-.004) continue; vec2 q=gl_FragCoord.xy-uCut[i].xy; float a=atan(q.y,q.x),l=length(q)/(uCut[i].z*(1.+.05*sin(a*5.+uTime*1.3)+.03*sin(a*9.-uTime))); if(l<.90||l<1.12&&h2(floor(gl_FragCoord.xy*.5))>(l-.90)/.22) discard; }`;
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute vec4 col,meta; attribute float hl; uniform float uLean,uTime,uWind; uniform vec4 uGust[3],uHug[8]; uniform vec3 uFeet; float hug=0.;
#ifdef FACE
attribute vec4 mv; uniform vec4 uF1,uF2;
#endif
#ifdef GRASS
attribute vec4 iPos; attribute vec4 iTint; uniform vec4 uPush[4]; uniform vec4 uBare[6],uBar2[6];
#elif defined(USE_INSTANCING)
attribute vec4 iTint;
#endif
varying vec3 vN,vW,vO; varying vec4 vC,vT; varying vec3 vI; flat varying int vMat; varying float vCut;
#ifdef SHADOW
uniform mat4 uSunVP;
#endif
void main(){
 vec3 transformed=position,objectNormal=normal; int m=int(meta.x*255.+.5); vMat=m; vT=vec4(1.); vCut=1e5;
 #ifdef FACE
 float dark=1.; { int p=int(mv.x+.5); vec3 q=transformed;
  if(p==1||p==2){ float k=mv.w<0.?uF1.x:uF1.y; if(p==2){ k=max(k,0.); q.x+=uF1.z*.0075*(1.-k); q.z+=uF2.w*.004*(1.-k); } q.y+=mv.y*k; q.z+=mv.z*k*(k<0.?1.:.97); }
  else if(p==3) q.z+=uF1.w*.0085+uF2.x*(.5-mv.w)*.0150-abs(min(uF2.x,0.))*.0030;
  else if(p>=4){ float u=mv.w,r=sqrt(max(0.,1.-u*u)),o=uF2.y; if(p==6) r=.85; q.z+=mv.y*o*(mv.y<0.?.0165:.0022)*r; q.x-=u*.0032*o; q.y-=o*.0016; if(p!=6) q.z+=uF2.z*.0052*(u*u-.35); if(p==4) dark=1.-.45*min(1.,o*2.); }
  transformed=q; }
 #endif
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 #ifdef GRASS
  float c=cos(iPos.w),s=sin(iPos.w),k=iTint.a*2.; for(int i=0;i<6;i++){ if(uBare[i].w<=0.) continue; vec2 A=uBare[i].xy,B=uBar2[i].xy-A,D=iPos.xy-A; float l=length(D-B*clamp(dot(D,B)/(dot(B,B)+1e-5),0.,1.)); k*=1.-uBare[i].w*step(l,uBare[i].z*(.92+.16*fract(iPos.w*7.))); } vec3 q=vec3(c*position.x-s*position.y,s*position.x+c*position.y,position.z)*k; vec3 w=q+iPos.xyz; float h=max(0.,q.z);
  float g=sin(uTime*1.7+w.x*.45+w.y*.3)+.5*sin(uTime*3.1+w.x*1.3-w.y*.8); w.xy+=vec2(.13,.05)*g*h*uWind*1.4; for(int i=0;i<4;i++){ vec2 d=w.xy-uPush[i].xy; float l=length(d); w.xy+=d/(l+.01)*smoothstep(uPush[i].w,0.,l)*h*1.5; w.z-=smoothstep(uPush[i].w,0.,l)*h*.55; }
  for(int i=0;i<3;i++){ if(uGust[i].w==0.) continue; vec2 d=w.xy-uGust[i].xy; float l=length(d),a=l-uGust[i].z,b=uGust[i].w*(a>0.?smoothstep(1.3,0.,a):mix(.35,1.,smoothstep(-3.4,0.,a)))*(.80+.20*sin(uTime*17.+w.x*3.+w.y*2.)); w.xy+=d/(l+.05)*b*h*1.5; w.z-=min(abs(b),1.)*h*.55; }
  vec3 u=w,n=vec3(0.,0.,1.); vT=vec4(iTint.rgb,1.); vO=w;
 #else
  mat4 mm=modelMatrix;
  #ifdef USE_INSTANCING
   mm=mm*instanceMatrix; vT=iTint; vCut=mm[3].z+.9;
   #ifdef OVER
   vCut=-1e5;
   #endif
  #endif
  vec3 w=(mm*vec4(transformed,1.)).xyz,n=normalize(mat3(mm)*objectNormal); vO=position;
  #ifdef SWAY
   float h=max(0.,w.z-mm[3].z-.6); w.xy+=vec2(.018,.008)*h*(sin(uTime*1.3+mm[3].x+w.z*.5)+.5*sin(uTime*2.9+w.x*1.7+w.y))*uWind*2.;
   for(int i=0;i<3;i++){ if(uGust[i].w==0.) continue; vec2 d=w.xy-uGust[i].xy; float l=length(d),a=l-uGust[i].z,b=uGust[i].w*(a>0.?smoothstep(2.,0.,a):smoothstep(-4.,0.,a)); w.xy+=d/(l+.05)*b*min(h,3.)*.07*(1.+.6*sin(uTime*21.+w.z*4.+w.x*3.)); }
  #endif
  vec3 u=w;
  if(uLean>0.){ float c=cos(uLean),s=sin(uLean); vec3 q=w-uFeet; for(int i=0;i<8;i++) if(uHug[i].w>0.&&distance(uHug[i].xy,uFeet.xy)<.03) hug=clamp(((s/.588-.809*(1.-c)-.588*s)*q.z-uHug[i].z*1.701)/.588,0.,1.8); w=uFeet+vec3(q.x,q.y*c+q.z*s,-q.y*s+q.z*c); n=vec3(n.x,n.y*c+n.z*s,-n.y*s+n.z*c); }
 #endif
 #ifdef SHADOW
  gl_Position=uSunVP*vec4(u,1.);
 #else
  vN=n; vW=u; vC=col; vI=vec3(meta.y,meta.z,hl*.5);
 #ifdef FACE
 vC.rgb*=dark;
 #endif
  vec4 a=projectionMatrix*viewMatrix*vec4(w,1.),b=projectionMatrix*viewMatrix*vec4(u.x,u.y-hug,u.z,1.); gl_Position=vec4(a.xy,b.z/b.w*a.w,a.w);
 #endif
}`;
const FRAG = n => `
precision highp float; precision highp int; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI;
in vec3 vN,vW,vO; in vec4 vC,vT; in vec3 vI; flat in int vMat; in float vCut; uniform vec4 uA[${n}],uB[${n}],uD[${n}],uE[${n}]; uniform vec4 uFlash; uniform float uFig,uGlow,uFade,uLumen,uWade; uniform vec4 uMag;
${GRAIN}${LIGHT}
const vec3 S=vec3(${SUN.toArray().map(v => v.toFixed(5)).join(',')}); const vec3 H=normalize(S+vec3(0.,-.588,.809));
vec3 touched(vec3 o,vec3 c,vec3 n){ // uMag: frost, fire, mark, wound, each 0 to 1. Everything is cut from noise on the resting body, so it stays put while the body moves
 float a=vn(vO*9.),b=vn(vO*23.+4.),m=a*.62+b*.38,l=dot(o,vec3(.3,.6,.1)); vec3 V=normalize(vec3(0.,-.59,.81)); float rim=1.-max(0.,dot(n,V));
 if(uMag.x>0.){ float k=uMag.x*1.25-m-.18*(1.-clamp(n.z*.5+.5,0.,1.)),h=max(0.,n.z); vec3 i=mix(vec3(.13,.28,.58),vec3(.30,.55,.86),smoothstep(.12,.15,l*.9+h*.10)); i=mix(i,vec3(.55,.80,.98),smoothstep(.56,.60,h*.62+b*.38+l*.25)); i=mix(i,vec3(.88,.97,1.06),smoothstep(.80,.83,h*.66+b*.42)); float cr=abs(fract(a*3.+b)-.5); i=mix(i,vec3(.90,1.0,1.08),smoothstep(.05,.02,cr)*.6); i=mix(i,vec3(.90,1.0,1.10),smoothstep(.70,.76,rim)*.7); o=mix(o,i*mix(.55,1.,uLumen),smoothstep(0.,.03,k)*.92); o=mix(o,vec3(1.1,1.2,1.3),smoothstep(0.,.03,k)*smoothstep(.09,.05,k)*step(uMag.x,.99)); }
 if(uMag.y>0.){ float t=uTime*1.9,f=vn(vec3(vO.xy*7.,vO.z*6.-t))*.6+vn(vec3(vO.xy*17.+3.,vO.z*13.-t*2.1))*.4,k=f*(.62+.58*uMag.y)+rim*.16-.42; vec3 e=vec3(.10,.030,.030); e=mix(e,vec3(.86,.12,.03),smoothstep(.0,.03,k)); e=mix(e,vec3(1.5,.46,.08),smoothstep(.10,.13,k)); e=mix(e,vec3(1.9,1.25,.50),smoothstep(.22,.25,k)); o=mix(o*(1.-.35*uMag.y),e,smoothstep(-.06,-.02,k)*min(1.,uMag.y*1.4)); }
 if(uMag.z>0.) o=mix(o,o*1.15+vec3(.16,.10,.03),smoothstep(.66,.72,rim)*.6*uMag.z);
 if(uMag.w>0.){ float s=vn(vec3(vO.x*13.+vO.y*9.,vO.y*7.,vO.z*3.)),k=smoothstep(1.-uMag.w*.34,1.-uMag.w*.34+.02,s); o=mix(o,vec3(.42,.02,.05),k*.9); o=mix(o,vec3(.95,.16,.16),k*smoothstep(.02,.06,s-1.+uMag.w*.34)*smoothstep(.3,.7,n.z)); }
 return o; }
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
void main(){
#ifndef PLAIN
#if !defined(FIG)&&!defined(GRASS)
 ${CUT}
#endif
 if(uFade<1. && h2(floor(gl_FragCoord.xy*.5))>uFade) discard;
#endif
 vec4 A=uA[vMat],B=uB[vMat],D=uD[vMat],E=uE[vMat]; vec3 n=normalize(vN); float mo=floor(E.z/10.+.01); bool leaf=mo>.5&&mo<2.5; if(!gl_FrontFacing&&!leaf&&D.w<1.5&&A.r<.9499) n=-n; vec3 c=lin(vC.rgb)*lin(vT.rgb); float sh=shade(D.x<-.5&&abs(vI.x-.81)<.005?vW+S*.13:vW,n),v=max(0.,dot(n,S))*sh; /* a face throws no shadow on itself, nor do the strands before it: only what stands farther off does */ vec3 o;
 float kd=D.w;
 if(kd<.5){
  vec3 K=S; if(uKey.w>1.5){ K=uKey.xyz; v=max(0.,dot(n,K)); }
  float lit=smoothstep(A.w-B.w,A.w+B.w,v),k=smoothstep(-.34,-.30,dot(n,K))*smoothstep(D.x,D.y,vC.a); vec3 s1=c*A.rgb,s2=s1*B.rgb,top=c*(1.+D.z*smoothstep(.84,.86,v)); float h=dot(n,H);
  if(E.x==1.) top=mix(top,vec3(1.,.86,.70),.26*smoothstep(.972,.978,h));
  else if(E.x==2.){ top=mix(top,vec3(.8,.9,1.),.22*smoothstep(.80,.81,h)); top=mix(top,vec3(1.),.8*smoothstep(.955,.962,h)); }
  else if(E.x==3.){ top=mix(top,vec3(.8,.9,1.),.16*smoothstep(.80,.81,h)); top=mix(top,vec3(1.),.42*smoothstep(.975,.981,h)); }
  else if(E.x==4.) top=mix(top,vec3(1.,.95,.74),.60*smoothstep(.955,.965,h));
  else if(E.x==5.){ float z=.0115*(1.-pow(clamp(vI.y,0.,1.),2.2))-abs(vI.z),q=smoothstep(-.0010,.0010,z); top=mix(top,mix(c*2.4,vec3(.70,.86,.96),.5),.62*q); s1=mix(s1,c*1.6,.22*q); }
  o=mix(mix(s2,s1,k)*uShd,top*uLit,lit)*uLumen+c*lamps(vW,n,A.w<-.5&&uKey.w<=0.?.82:-1.)*mix(.75,1.,k);
 } else if(kd<1.5){
  if(mo==2.) n=vec3(0.,0.,1.),v=S.z*shade(vW,vec3(0.,0.,1.)); float va=mod(E.z,10.); if(va>.001) c*=mix(1.-va,1.+va,smoothstep(.42,.58,vn(vW*2.2)));
  if(E.y>.5) c*=mix(.86,1.05,smoothstep(.47,.55,vn(vO*(E.y<1.5?vec3(1.2,14.,14.):E.y<2.5?vec3(14.,1.2,14.):vec3(14.,14.,1.2)))));
  float lit=smoothstep(A.w-B.w,A.w+B.w,v)*(1.-D.x+D.x*smoothstep(.30,.62,vC.a)); o=mix(c*A.rgb*uShd,c*(1.+D.z*smoothstep(.765,.835,v))*uLit,lit); if(E.x==6.) o=mix(o,vec3(1.),.55*smoothstep(.962,.972,dot(n,normalize(vec3(-.45,-.62,.75))))); if(E.x==7.) o=mix(o,vec3(1.,.96,.84),.35*smoothstep(.93,.94,dot(n,H))); o=o*uDim+c*lamps(vW,n,mo==1.||mo==2.?.6:0.);
 } else { float e=E.w; if(e>1.2){ float on=uGlow*(uFig<.5?smoothstep(uOut+.5,uOut-.5,vW.y):1.)*vT.a; vec3 dead=c*vec3(.30,.28,.38); o=mix(dead*(uDim*.6+.4),c*e*(1.+.05*sin(uTime*5.+vW.x*9.)),on); } else o=c*mix(uDim*.75+.25,1.,.0)+c*lamps(vW,vec3(0.,0.,1.),1.)*.5; }
 if(uFig>.5&&dot(uMag,vec4(1.))>.001) o=touched(o,c,n);
 if(uFig>.5&&uWade>-90.){ float wl=uWade+.09+.030*sin(vW.x*9.+uTime*1.7)+.018*sin(vW.y*13.-uTime*2.3); o=mix(o,o*vec3(.44,.66,.60)+vec3(0.,.010,.010),step(vW.z,wl)); } o=mix(o,uFlash.rgb,uFlash.a); vec3 vn_=normalize((viewMatrix*vec4(n,0.)).xyz); oC=vec4(o,1.); oI=vec4(vn_.xy*.5+.5,vI.x,uFig>.5?1.:(mo==2.?.25:(mo==1.?.35:.5)));
}`;
let tab; const shared = () => { tab = tab || table(); return { ...U, uA: tab.uA, uB: tab.uB, uD: tab.uD, uE: tab.uE }; };
export function drawn({ fig = 0, lean = 0, sway = 0, grass = 0, face = 0, over = 0 } = {}) {
  const s = shared(), d = {}; if (sway) d.SWAY = 1; if (over) d.OVER = 1; if (grass) d.GRASS = 1; if (face) d.FACE = 1; if (fig) d.FIG = 1;
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG(tab.n), defines: d, side: T.DoubleSide, uniforms: { ...s, uLean: { value: lean }, uFeet: { value: new T.Vector3() }, uFlash: { value: new T.Vector4(1, 1, 1, 0) }, uMag: { value: new T.Vector4(0, 0, 0, 0) }, uFig: { value: fig }, uFade: { value: 1 }, ...(fig ? { uGlow: { value: 1 } } : {}), uPush: { value: PUSH }, uF1: { value: new T.Vector4(0, 0, 0, 0) }, uF2: { value: new T.Vector4(0, 0, 0, 0) } } }); return m;
}
// The same paint without the rule that opens a hole around her. A paint that may leave out dots keeps the chip of a phone from skipping what lies behind other things, so this one is used whenever nothing stands in front of her
const TWINS = new WeakMap(); export const bare = m => { let t = TWINS.get(m); if (!t) { t = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, defines: { ...m.defines, PLAIN: 1 }, side: m.side, uniforms: m.uniforms }); for (const k of ['transparent', 'depthTest', 'depthWrite', 'blending', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'name']) t[k] = m[k]; t.userData.of = m; TWINS.set(m, t); } return t; };
export const PUSH = Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, .01));
export const castMat = () => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: 'precision highp float; out vec4 o; void main(){o=vec4(1.);}', defines: { SHADOW: 1 }, side: T.DoubleSide, uniforms: { ...U, uLean: { value: 0 }, uFeet: { value: new T.Vector3() }, uPush: { value: PUSH } } });
const GV = `varying vec3 vW,vN; varying vec2 vG; attribute vec2 aux; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normal; vG=aux; gl_Position=projectionMatrix*viewMatrix*w; }`;
export function groundMat(mask, box, dungeon = 0) { // meadow, worn earth and sand, with hand-cut edges
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: GV, uniforms: { ...U, uMask: { value: mask }, uBox: { value: new T.Vector4(...box) } }, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec3 vW,vN; in vec2 vG; uniform sampler2D uMask; uniform vec4 uBox; ${GRAIN}${LIGHT}
  vec3 L(int h){ vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; return pow(c,vec3(2.2)); }
  void main(){ vec2 p=vW.xy; float a=fb(p*.55),b=fb(p*2.6+9.),f=v2(p*9.); vec3 c;
  ${dungeon ? `c=mix(L(0x6f6780),L(0x7d7490),smoothstep(.46,.50,a)); c=mix(c,L(0x5d5670),smoothstep(.60,.62,b)); c*=.10;` : `vec4 m=texture(uMask,(p-uBox.xy)/uBox.zw); vec3 g=mix(L(0x67994f),L(0x7baa58),smoothstep(.47,.50,a)); g=mix(g,L(0x92ba67),smoothstep(.590,.605,b)); vec3 wo=mix(L(0x5f8f58),L(0x6f9c5a),smoothstep(.47,.50,a)); wo=mix(wo,L(0x86a868),smoothstep(.60,.615,b)); g=mix(g,wo,smoothstep(.44,.50,m.b+(b-.5)*.5)); vec3 d=mix(L(0xd9bd90),L(0xcfb185),smoothstep(.56,.58,b)); d=mix(d,L(0xb8976a),smoothstep(.87,.885,f)); float e=m.r+(b-.5)*.7; c=mix(g,L(0x94774e),smoothstep(.40,.43,e)); c=mix(c,d,smoothstep(.47,.50,e)); e=m.g+(b-.5)*.5; c=mix(c,L(0xc9b088),smoothstep(.46,.49,e)); { vec2 q=p*3.1,i=floor(q),f2=fract(q)-.5; float k=h2(i),an=h2(i+7.)*6.28; vec2 r=vec2(cos(an)*f2.x+sin(an)*f2.y,(cos(an)*f2.y-sin(an)*f2.x)*1.9)+(vec2(h2(i+3.),h2(i+5.))-.5)*.4; float w=smoothstep(26.,34.,p.x)*smoothstep(-18.,-10.,p.y); float dn=(.10+.50*smoothstep(.15,.6,m.b))*w; if(k<dn&&length(r)<.17) c=mix(L(0xe9a9bb),L(0xf6ccd4),step(.5,h2(i+11.))); }`}
  vec3 n=normalize(vN); float v=max(0.,n.z*.80+dot(n.xy,vec2(-.56,-.42)))*shade(vW,vec3(0.,0.,1.)); vec3 o=mix(c*vec3(.42,.54,.84)*uShd,c*uLit,smoothstep(.30,.37,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.); oC=vec4(o,1.); oI=vec4(.5,.9,0.,0.); }` });
}
export function waterMat() {
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: GV, uniforms: { ...U }, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec3 vW,vN; in vec2 vG; ${GRAIN}${LIGHT}
  vec3 L(int h){ vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; return pow(c,vec3(2.2)); }
  float edge(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=vec2(h2(i+g),h2(i+g+57.)); o=.5+.38*sin(uTime*.55+6.283*o); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }
  void main(){ vec2 p=vW.xy; vec2 q=p+vec2(v2(p*1.1+vec2(0.,uTime*.12)),v2(p*1.1+31.))*.9+vec2(0.,uTime*.22); float vo=edge(q*vec2(.95,.56)); vec3 c=mix(L(0x9fd8d0),L(0x5fb0c4),smoothstep(.25,.32,vG.x)); c=mix(c,L(0x3f90b4),smoothstep(.80,.87,vG.x+(v2(p*.5)-.5)*.2)); c=mix(c,L(0xc4eaee),.34*smoothstep(.075,.05,vo)); c=mix(c,vec3(1.),smoothstep(.95,.955,v2(p*vec2(5.,1.4)+vec2(0.,uTime*.5)))*.9); float f=vG.y+(fb(p*3.+vec2(0.,uTime*.3))-.5)*.9; c=mix(c,vec3(1.),smoothstep(.50,.54,f)); float v=shade(vW,vec3(0.,0.,1.)); vec3 o=mix(c*vec3(.45,.60,.90)*uShd,c*uLit,smoothstep(.28,.60,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.); oC=vec4(o,1.); oI=vec4(.5,.9,.02,0.); }` });
}
// ---------- finishing passes: ink lines, bloom, colour, smoothing ----------
const FS = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const SOFT = { value: LEAN ? 1 : 0 };
// A value that is the same all over a triangle is read from its last corner, but Apple's chips read it from the first. Safari and Chrome then write a new list of corners for every
// single draw in every picture. In a wide view of the mountains that took 1.8 GB, and the phone closed the page. No triangle of ours has corners that differ, so the first one will do
const first = g => { try { const e = g.getExtension('WEBGL_provoking_vertex'); e?.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL); } catch { /* the slower way works too */ } };
export class Painter {
  constructor(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.autoClear = false; r.toneMapping = T.NoToneMapping; r.info.autoReset = false; this.quality = 1; first(r.getContext()); canvas.addEventListener('webglcontextrestored', () => first(r.getContext())); hook(r.getContext());
    const dt = new T.DepthTexture(SUNMAP, SUNMAP, SUNBITS); dt.compareFunction = T.LessEqualCompare; dt.minFilter = dt.magFilter = T.LinearFilter; this.sh = new T.WebGLRenderTarget(SUNMAP, SUNMAP, { depthTexture: dt, format: T.RedFormat }); U.uShadow.value = dt; this.sc = new T.OrthographicCamera(-18, 18, 18, -18, 1, 90); this.sc.up.set(0, 0, 1); this.sc.layers.set(1); this.cast = castMat();
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.q); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const S = (f, u) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: FS, fragmentShader: 'precision highp float; in vec2 vUv; out vec4 o;' + f, uniforms: u, depthTest: false, depthWrite: false });
    this.mB = S('uniform sampler2D t,tM; uniform vec2 d; void main(){ vec3 s=vec3(0.),e=vec3(0.); for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){ vec2 p=vUv+(vec2(x,y)+.5)*d; s+=clamp(texture(t,p).rgb-1.,0.,2.); e+=clamp(texture(tM,p).rgb-1.,0.,2.); } o=vec4((s+e*vec3(.85,1.18,2.0))/16.,1.); }', { t: { value: null }, tM: { value: null }, d: { value: new T.Vector2() } });
    this.mG = S('uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)/14.); s+=texture(t,vUv+d*float(i)).rgb*k; w+=k; } o=vec4(s/w,1.); }', { t: { value: null }, d: { value: new T.Vector2() } });
    this.mL = S(`uniform sampler2D tC,tI,tZ,tG1,tG2,tM,tO; uniform float uFar,uEdge,uSoft; float cov(float n,float k){ return uSoft>.5?smoothstep(0.,k,n):min(n,1.); } uniform vec4 uWp[4],uWq[4],uFlC,uRay,uInkC; uniform float uAsp,uInk; vec2 wv; uniform vec2 px; uniform float uU,uZ,uK,uVig,uSat; uniform vec3 uTone,uFadeC,uBg; uniform float uFadeK,uSky,uStar,uTime,uDens; uniform vec2 uNF; uniform vec4 uDof,uHaze,uMoon; uniform vec3 uR,uV,uW,uSk[7];
    float h3_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float v3(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3_(i),h3_(i+vec2(1,0)),f.x),mix(h3_(i+vec2(0,1)),h3_(i+vec2(1,1)),f.x),f.y);}
    vec2 bent(vec2 u){ for(int i=0;i<4;i++){ vec4 w=uWp[i]; if(w.w==0.) continue; vec4 q=uWq[i]; vec2 d=(u-w.xy)*vec2(uAsp,1.); float l=length(d); if(w.w>0.){ float a=(l-w.z)/q.x; if(abs(a)>1.) continue; float k=(1.-a*a); k*=k; u-=d/max(l,.001)*k*w.w*vec2(1./uAsp,1.); } else { float k=smoothstep(w.z,w.z*.15,l); if(k<=0.) continue; vec2 p=(u*vec2(uAsp,1.))*q.x-vec2(0.,uTime*q.y); u+=(vec2(v3(p),v3(p+31.))-.5)*k*-w.w*vec2(1./uAsp,1.); } } return u; }
    float Z(vec2 u){ float d=texture(tZ,u).r; return uNF.x>0.?uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)):d*uZ; }
    float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float v2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return v2(p)*.54+v2(p*2.03+17.)*.27+v2(p*4.1+5.)*.19;}
    vec3 heaven(vec2 uv){ // a painted backdrop: flat bands of sky, cut-out clouds, a moon, stars and three rows of far hills
     vec3 d=normalize(uW+uR*(uv.x*2.-1.)+uV*(uv.y*2.-1.)); float e=asin(clamp(d.z,-1.,1.)),a=atan(d.x,d.y),a0=uW.y<0.?3.14159265:0.; a=a0+mod(a-a0+3.14159265,6.2831853)-3.14159265; vec2 c=vec2(a*3.,e*9.); float w=(fb(c*vec2(.8,1.)+3.)-.5)*.10; vec3 s=mix(uSk[2],uSk[1],smoothstep(.02,.24,e+w)); s=mix(s,uSk[0],smoothstep(.20,.62,e+w*1.6));
     { vec2 g=vec2(a*cos(e),e)*46.,i=floor(g); float k=h2(i); vec2 o=vec2(h2(i+3.),h2(i+9.))*.7+.15; float r=length(fract(g)-o),m=.035+.05*h2(i+21.); s+=uStar*step(.80,k)*smoothstep(m,m*.35,r)*(.35+.65*k)*(.75+.25*sin(uTime*(1.+3.*h2(i+5.))+k*40.))*smoothstep(.04,.22,e); }
     float mo=dot(d,uMoon.xyz); if(uMoon.w>0.){ s+=uSk[3]*.30*smoothstep(uMoon.w-.030,uMoon.w,mo)*(1.-step(uMoon.w,mo)); s=mix(s,vec3(.90,.88,.80)*(1.-.10*step(.56,v2(d.xz*70.))),smoothstep(uMoon.w,uMoon.w+.00012,mo)); }
     float cl=fb(vec2(a*2.2+uTime*.004,e*8.5))+.18*fb(vec2(a*9.+uTime*.01,e*26.)); float band=smoothstep(.03,.10,e)*smoothstep(.62,.30,e); s=mix(s,uSk[3],.55*band*smoothstep(.640,.655,cl)); s=mix(s,uSk[3]*1.18,.6*band*smoothstep(.715,.728,cl));
     vec2 q=vec2(cos(a),sin(a)); for(int i=0;i<3;i++){ float f=float(i),h=(.105-.034*f)+(.085-.022*f)*(fb(q*(3.2+2.4*f)+f*13.)-.42)+(.010-.002*f)*(fb(q*(26.+10.*f)+f*7.)-.5)*(1.+f); s=mix(s,uSk[4+i],smoothstep(.0012,-.0012,e-h)); }
     return s; }
    void main(){ wv=bent(vUv); vec3 b=texture(tC,wv).rgb; vec4 I=texture(tI,wv); float z=Z(wv); bool sky=texture(tZ,wv).r>=.9999999; if(sky) b=uSky>.5?heaven(wv):uBg; float soft=0.; if(uDof.w>0.){ float zf=sky?1e3:z; soft=zf>uDof.x?clamp((zf-uDof.x-uDof.y)/uDof.z,0.,1.):clamp((uDof.x-uDof.y*.7-zf)/(uDof.z*.35),0.,1.)*.8; if(soft>.02){ vec3 s=b; float ws=1.; int N=soft>.45?20:12; float fN=float(N); for(int j=0;j<N;j++){ float t=float(j)*2.39996,r=sqrt((float(j)+.5)/fN)*soft*uDof.w*uU; vec2 p=wv+vec2(cos(t),sin(t))*r*px; float d=texture(tZ,p).r,zp=Z(p); vec3 k=d>=.9999999?b:texture(tC,p).rgb; if(!sky&&d>=.9999999) continue; float wt=zp>uDof.x-uDof.y||z<uDof.x?1.:0.; s+=min(k,vec3(1.6))*wt; ws+=wt; } b=s/ws; } } float ink=1.-smoothstep(.0,.55,soft); if(uHaze.w>0.&&!sky) { float k=uHaze.w*(1.-exp(-max(0.,z-uDof.x*1.10-1.)*uDens)); b=mix(b,uHaze.rgb,k); ink*=1.-k*.85; } float c=step(.8,I.a); float outl=0.,mid=0.,nose=0.,thin=0.,rim=0.,cre=0.,E=0.; float ro=max(.0046*uU,2.2*uK),ri=max(.0030*uU,1.4*uK),rt=max(.0014*uU,uSoft>.5?1.1*uK:.8*uK),rr=max(.0052*uU,1.8*uK);
     if(ink<.02){} else if(c>.5){ for(int j=0;j<12;j++){ float t=float(j)*.5235988; vec2 u=vec2(cos(t),sin(t)); float wt=1.+.45*(-u.x*.6+u.y*.8); vec2 p=wv+u*px*ri*wt; vec4 q=texture(tI,p); float zq=Z(p); if(q.a>.8&&z-zq>.045){ if(abs(q.b-.81)+abs(I.b-.81)<.008) nose+=1.; else mid+=1.; } if(q.a>.8&&z-zq<-.0){} p=wv+u*px*rt; q=texture(tI,p); if(q.a>.8&&abs(q.b-I.b)>.014&&z-Z(p)>-.006) thin+=1.; if(u.x<.2&&u.y>-.1){ q=texture(tI,wv+u*px*rr); if(q.a<.8) rim=1.; } }
      mid=cov(mid,3.); nose=cov(nose,3.); thin=uSoft>.5?smoothstep(0.,5.,thin)*(1.-.7*smoothstep(7.,11.,thin)):min(thin,1.); float e=max(1.,.0022*uU); if(abs(I.b-.815)>.008) for(int k=0;k<4;k++){ vec2 d=k==0?vec2(1,0):k==1?vec2(0,1):k==2?vec2(.7,.7):vec2(.7,-.7); vec2 p=wv+d*e*px,m=wv-d*e*px; vec4 q=texture(tI,p),w=texture(tI,m); if(q.a>.8&&w.a>.8&&abs(q.b-w.b)<.014&&abs(Z(p)-Z(m))<.05) cre=max(cre,-dot((q.xy-w.xy)*2.,d)); } cre=smoothstep(.40,.62,cre); }
     else { if(uFar<.5||texture(tO,wv).r>0.) for(int j=0;j<12;j++){ float t=float(j)*.5235988; vec2 u=vec2(cos(t),sin(t)); for(int k=1;k<=2;k++){ vec2 p=wv+u*px*ro*(.5*float(k)); if(texture(tI,p).a>.8&&Z(p)<z+.5) outl+=1.; } } outl=cov(outl,3.);
      float r=max(1.,1.15*uK); if(I.a>.3||I.a<.1) for(int j=0;j<4;j++){ vec2 u=j==0?vec2(1,0):j==1?vec2(0,1):j==2?vec2(-1,0):vec2(0,-1); vec2 p=wv+u*px*r; vec4 q=texture(tI,p); float dz=z-Z(p); if(q.a>.8||(q.a>.2&&q.a<.3)) continue; float k=I.a<.4&&I.a>.3?.6:1.; if(dz>.30) E=max(E,k); else if(abs(q.b-I.b)>.004&&dz>-.02) E=max(E,.72*k); } }
     rim*=ink; cre*=ink; thin*=ink; mid*=ink; nose*=ink; outl*=ink; E*=ink; b=b*(1.-rim*.42)+(min(b*1.5+.10,1.)*vec3(1.,.97,.88))*rim*.42*step(dot(b,vec3(.2126,.7152,.0722)),1.05); vec3 dk=b*vec3(.20,.13,.22)+vec3(.004,.002,.006); b=mix(b,dk,cre*.60); b=mix(b,dk,thin*.80); b=mix(b,dk,mid*.95); b=mix(b,b*vec3(.62,.40,.40),nose); b=mix(b,vec3(.018,.010,.022),outl*.97); b=mix(b,b*vec3(.16,.07,.14),E*uEdge);
     b+=(texture(tG1,wv).rgb*.75+texture(tG2,wv).rgb*.95)*vec3(1.,.72,.42); b=mix(b,.82+(1.-exp(-(b-.82)/.18))*.18,step(.82,b)); float l=dot(b,vec3(.2126,.7152,.0722)); b=clamp(l+(b-l)*uSat,0.,1.); vec2 q=(wv-.5)/.60; b=clamp(b*uTone*(1.-uVig*clamp(dot(q,q)-.42,0.,1.)),0.,1.); b=mix(b,uFadeC,uFadeK); vec3 v=mix(b*12.92,1.055*pow(max(b,1e-6),vec3(1./2.4))-.055,step(.0031308,b)); vec4 M=texture(tM,wv);
     if(uInk>0.){ float y=dot(texture(tC,wv).rgb,vec3(.3,.6,.1)),ed=max(max(outl,mid),max(thin,E)); float t=smoothstep(uInkC.w*.96,uInkC.w*1.04,y); vec2 g=gl_FragCoord.xy/max(2.,uU*.030); float hat=smoothstep(.30,.36,abs(fract((g.x+g.y)*.5)-.5)); t=max(t,hat*smoothstep(uInkC.w*.30,uInkC.w*.36,y)*.9); vec3 k=mix(vec3(.055,.035,.075),uInkC.rgb,t*(1.-ed)); float me=dot(M.rgb,vec3(.34,.33,.33)); k=mix(k,mix(vec3(.055,.035,.075),vec3(1.,.985,.94),step(.34,me)),step(.30,M.a+me*.5)); v=mix(v,k,uInk); M=mix(M,vec4(0.),uInk); }
     if(uRay.z>0.){ vec2 d=(vUv-uRay.xy)*vec2(uAsp,1.); float l=length(d),an=atan(d.y,d.x)*30.,s=uRay.w; float i=floor(an),f=abs(fract(an)-.5),r=h3_(vec2(i,s)),q=h3_(vec2(i,s+7.)); float x=smoothstep(.30+.34*r,1.15,l)*step(.42,q); float w=x*.46; float m=smoothstep(w,w-.10,f)*step(.001,x); v=mix(v,mix(vec3(.05,.03,.07),vec3(1.,.95,.84),step(.70,q)),m*uRay.z*(1.-uFadeK)); }
     v=mix(v,uFlC.rgb,uFlC.a*(1.-uFadeK)); o=vec4(clamp(v*(1.-clamp(M.a,0.,1.))+M.rgb,0.,1.),1.); }`, { tC: { value: null }, tI: { value: null }, tZ: { value: null }, tG1: { value: null }, tG2: { value: null }, tM: { value: null }, tO: { value: null }, uFar: { value: 0 }, uEdge: { value: LEAN ? .46 : .57 }, uSoft: SOFT, uWp: { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, 0)) }, uWq: { value: Array.from({ length: 4 }, () => new T.Vector4(.05, 1, 0, 0)) }, uFlC: { value: new T.Vector4(1, 1, 1, 0) }, uRay: { value: new T.Vector4(.5, .5, 0, 0) }, uInkC: { value: new T.Vector4(.94, .89, .80, .2) }, uAsp: { value: 1.78 }, uInk: { value: 0 }, px: { value: new T.Vector2() }, uU: { value: 300 }, uZ: { value: 100 }, uK: { value: 1 }, uVig: { value: .3 }, uSat: { value: 1.02 }, uTone: { value: new T.Vector3(1.04, 1, .95) }, uBg: { value: new T.Vector3(.004, .003, .008) }, uFadeC: { value: new T.Vector3(.01, .008, .02) }, uFadeK: { value: 0 }, uSky: { value: 0 }, uDens: { value: .03 }, uStar: { value: 0 }, uTime: U.uTime, uNF: { value: new T.Vector2() }, uDof: { value: new T.Vector4(0, 0, 1, 0) }, uHaze: { value: new T.Vector4(0, 0, 0, 0) }, uMoon: { value: new T.Vector4(0, 0, 0, 0) }, uR: { value: new T.Vector3() }, uV: { value: new T.Vector3() }, uW: { value: new T.Vector3() }, uSk: { value: Array.from({ length: 7 }, () => new T.Vector3()) } });
    // where the figures are, one dot for eight by eight of the picture: far from them the ink pass need not look for outlines, which is most of its work (phones and tablets)
    if (LEAN) this.mO = S('uniform sampler2D t; uniform vec2 d; void main(){ float m=0.; for(int x=0;x<4;x++)for(int y=0;y<4;y++) if(texture(t,vUv+(vec2(x,y)*2.-3.)*d).a>.8) m=1.; o=vec4(m); }', { t: { value: null }, d: { value: new T.Vector2() } });
    this.mA = S(`uniform sampler2D t; uniform vec2 px; uniform float uSoft; float L(vec3 c){return dot(c,vec3(.299,.587,.114));} void main(){ vec3 m=texture(t,vUv).rgb; vec3 ca=texture(t,vUv+vec2(-1,-1)*px).rgb,cb=texture(t,vUv+vec2(1,-1)*px).rgb,cc=texture(t,vUv+vec2(-1,1)*px).rgb,cd=texture(t,vUv+vec2(1,1)*px).rgb; float a=L(ca),b=L(cb),c=L(cc),d=L(cd),e=L(m),mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d))); if(mx-mn<.06){o=vec4(m,1.);return;} vec2 q=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03125,.0078),i=1./(min(abs(q.x),abs(q.y))+r); q=clamp(q*i,-6.,6.)*px; vec3 A=.5*(texture(t,vUv+q*(1./3.-.5)).rgb+texture(t,vUv+q*(2./3.-.5)).rgb),B=A*.5+.25*(texture(t,vUv-q*.5).rgb+texture(t,vUv+q*.5).rgb); float l=L(B); vec3 O=l<mn||l>mx?A:B; if(uSoft>.5){ float s=clamp(abs((a+b+c+d)*.25-e)/(mx-mn),0.,1.); s=s*s*(3.-2.*s); O=mix(O,(ca+cb+cc+cd+m)*.2,s*s*.75); } /* a single dot that stands alone melts into its neighbours */ o=vec4(O,1.); }`, { uSoft: SOFT, t: { value: null }, px: { value: new T.Vector2() } });
  }
  size(w, h, dpr) { if (this.hold && this.W && Math.abs(this.W / this.H - w / h) < .01) return;
    const W = Math.round(w * dpr), H = Math.round(h * dpr); if (W === this.W && H === this.H) return; this.W = W; this.H = H; this.dpr = dpr; this.r.setPixelRatio(1); this.r.setSize(W, H, false); for (const k of ['g', 'f', 'm', 'b1', 'b2', 'b3', 'b4']) this[k]?.dispose();
    this.dz = new T.DepthTexture(W, H, T.FloatType); this.g = new T.WebGLRenderTarget(W, H, { count: 2, type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: this.dz }); this.g.textures[1].type = T.UnsignedByteType; this.f = new T.WebGLRenderTarget(W, H, { depthBuffer: false }); this.m = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false }); const q = (d) => new T.WebGLRenderTarget(Math.max(2, W / d | 0), Math.max(2, H / d | 0), { type: T.HalfFloatType, depthBuffer: false }); if (LEAN) { this.o8?.dispose(); this.o8 = new T.WebGLRenderTarget(Math.ceil(W / 8), Math.ceil(H / 8), { format: T.RedFormat, depthBuffer: false }); } this.b1 = q(4); this.b2 = q(4); this.b3 = q(12); this.b4 = q(12);
  }
  snap(w, h) { // a small copy of the last picture, its middle, read back from the card (phones and tablets, see slots.js)
    const m = this.mS ||= new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: FS, fragmentShader: 'precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec4 k; void main(){ vec3 s=vec3(0.); for(int i=0;i<16;i++) s+=texture(t,k.xy+(vUv+(vec2(float(i&3),float(i>>2))-1.5)*.25*k.zw)*(1.-2.*k.xy)).rgb; o=vec4(s/16.,1.); }', uniforms: { t: { value: null }, k: { value: new T.Vector4() } }, depthTest: false, depthWrite: false }), W = this.W, H = this.H, cw = Math.min(W, H * w / h) * .72, ch = cw * h / w, to = new T.WebGLRenderTarget(w, h, { depthBuffer: false }), a = new Uint8Array(w * h * 4), out = new ImageData(w, h);
    m.uniforms.t.value = this.f.texture; m.uniforms.k.value.set((1 - cw / W) / 2, (1 - ch / H) / 2, 1 / w, 1 / h); this.pass(m, to); this.r.readRenderTargetPixels(to, 0, 0, w, h, a); this.r.setRenderTarget(null); to.dispose(); for (let y = 0; y < h; y++) out.data.set(a.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); return out;
  }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc); }
  // which things of the present place could stand in front of her. Low ones and single ones never open a hole, so they always wear the plain paint; the others change with the need
  skin(cam) {
    const Z = this.home; if (!Z) return; const r = this.r, on = U.uCut.value.some(v => v.w > 0); let L = this.skins;
    if (Z !== this.homeWas || Z.children.length !== this.homeN || --this.homeT < 0) { this.homeWas = Z; this.homeN = Z.children.length; this.homeT = 120; L = this.skins = []; this.open = -1; Z.traverse(q => { let m = q.material; if (!q.isMesh || !m || Array.isArray(m)) return; m = m.userData.of || m; if (!m.fragmentShader?.includes('ifndef PLAIN')) return; let low = m.fragmentShader.includes('vW.z<vCut') && !m.defines.OVER; if (low && q.isInstancedMesh) { if (q.userData.top === undefined) { const g = q.geometry, b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), A = q.instanceMatrix.array; let top = 0; for (let i = 0, n = A.length; i < n; i += 16) if (A[i + 14] > 2.2) q.userData.high = 1; /* what lies high up may hang over her */ for (let i = 0, n = A.length; i < n; i += 16) top = Math.max(top, Math.max(A[i + 2] * b.min.x, A[i + 2] * b.max.x) + Math.max(A[i + 6] * b.min.y, A[i + 6] * b.max.y) + Math.max(A[i + 10] * b.min.z, A[i + 10] * b.max.z)); q.userData.top = q.instanceMatrix.usage === T.DynamicDrawUsage ? 99 : top; } low = q.userData.top < .88 && !q.userData.high; } L.push({ q, m, t: bare(m), low }); }); }
    let made = 0; for (const e of L) { if (e.ok) continue; const key = e.q.isInstancedMesh ? 'inst' : 'one', R = e.t.userData; if (R[key] === 2) { e.ok = 1; this.open = -1; continue; } if (!R[key]) { if (made++ > 1) continue; R[key] = 1; const was = r.getRenderTarget(), old = e.q.material; r.setRenderTarget(this.g); e.q.material = e.t; try { r.compile({ traverse: f => f(e.q), traverseVisible() { } }, cam, this.stage ||= new T.Scene()); } finally { e.q.material = old; r.setRenderTarget(was); } } else if ([...r.properties.get(e.t).programs?.values() || []].every(p => p.isReady())) R[key] = 2; }
    if (this.open !== on) { this.open = on; for (const e of L) if (e.ok) e.q.material = on && !e.low ? e.m : e.t; }
  }
  // Safari keeps as much room on the graphics chip as the heaviest picture ever needed, about 170 MB for a million triangles, and what overlaps in time counts together (tools/check/triangles.mjs).
  // Right after a cut everything is heavy at once. On a phone the ground shadow then gets a picture of its own, and for a moment (calm) no picture is begun before the last one is finished
  waits() { if (!LEAN) return false; const gl = this.r.getContext(), Q = this.inWork ||= []; if (gl.isContextLost()) { Q.length = 0; return false; } while (Q.length && (Q.length > 6 || gl.getSyncParameter(Q[0], gl.SYNC_STATUS) === gl.SIGNALED)) gl.deleteSync(Q.shift()); return Q.length > 0 && performance.now() < (this.calm || 0); }
  sent() { if (!LEAN) return; const gl = this.r.getContext(), s = gl.isContextLost() ? null : gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (s) { (this.inWork ||= []).push(s); gl.flush(); } }
  render(scene, fx, cam, focus, unit) {
    if (this.waits()) return;
    const r = this.r, L = this.mL.uniforms; r.info.reset(); if (EASE.dull) { U.uSunOn.value = 0; r.setRenderTarget(this.sh); r.clear(); } // the shaders ask for the shadow map even when they do not use it
    if (U.uSunOn.value > .5 && !this.casts?.draw(scene, focus)) { const c = this.sc, half = Math.min(this.reach || 18, this.span || 18) /* no wider than the picture */, s = half * 2 / SUNMAP; if (c.right !== half) { c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); } const R = new T.Vector3().crossVectors(SUN, new T.Vector3(0, 0, 1)).normalize(), V = new T.Vector3().crossVectors(R, SUN).normalize(), a = Math.round(focus.dot(R) / s) * s, b = Math.round(focus.dot(V) / s) * s, d = focus.dot(SUN); const p = R.multiplyScalar(a).add(V.multiplyScalar(b)).addScaledVector(SUN, d); c.position.copy(p).addScaledVector(SUN, 45); c.lookAt(p); c.updateMatrixWorld(); U.uSunVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); scene.overrideMaterial = this.cast; r.setRenderTarget(this.sh); r.clear(); r.render(scene, c); scene.overrideMaterial = null; } if (this.casts?.heavy) { this.casts.heavy = 0; this.sent(); return; } // the picture before this one stays for a sixtieth of a second more
    U.uLumen.value = U.uDim.value; if (this.dark) U.uDim.value *= 1 - this.dark; this.pre?.(cam, this);
    if (scene === this.main) this.skin(cam); reach(focus || cam.position); r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, cam); const t = this.g.textures;
    // effects go on a layer of their own: it bends, glows and stays bright apart from the world behind it
    L.tC.value = t[0]; L.tI.value = t[1]; L.tZ.value = this.dz; U.tZ.value = this.dz; U.uNF.value.set(L.uNF.value.x, L.uNF.value.y, 1 / this.W, 1 / this.H); r.setRenderTarget(this.m); r.clear(); r.render(fx, cam); L.tM.value = this.mB.uniforms.tM.value = this.m.texture; L.uAsp.value = this.W / this.H;
    this.mB.uniforms.t.value = t[0]; this.mB.uniforms.d.value.set(1 / this.W, 1 / this.H); this.pass(this.mB, this.b1); const G = (a, b, x, y) => { this.mG.uniforms.t.value = a.texture; this.mG.uniforms.d.value.set(x, y); this.pass(this.mG, b); }, u = 1 / this.b1.width, v = 1 / this.b1.height, k = this.W / 3840; G(this.b1, this.b2, u * k * 1.1, 0); G(this.b2, this.b1, 0, v * k * 1.1); G(this.b1, this.b3, u * 3.4 * k, 0); G(this.b3, this.b4, 0, v * 3.4 * k);
    L.tG1.value = this.b1.texture; L.tG2.value = this.b4.texture; L.px.value.set(1 / this.W, 1 / this.H); L.uU.value = unit * 1.55; L.uZ.value = cam.far - cam.near; L.uK.value = Math.max(.75, this.dpr * .5); U.uLG.value.w = 0; L.uFar.value = 0; if (LEAN && Math.max(.0046 * L.uU.value, 2.2 * L.uK.value) < 3.9) { L.uFar.value = 1; this.mO.uniforms.t.value = t[1]; this.mO.uniforms.d.value.set(1 / this.W, 1 / this.H); this.pass(this.mO, this.o8); L.tO.value = this.o8.texture; } this.pass(this.mL, this.f); this.mA.uniforms.t.value = this.f.texture; this.mA.uniforms.px.value.set(1 / this.W, 1 / this.H); this.pass(this.mA, null); this.sent();
  }
}

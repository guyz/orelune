import * as T from '../vendor/three.module.js';
import { U, NOISE, LIGHT } from './look.js';
// The ground of the valley: meadow in broad warm and cool fields, trodden roads with wheel marks and loose stones, tilled soil, wet sand.
// mask: road, river, trees. more: wheel marks, tilled soil, paved places
const V = `varying vec3 vW,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*w; }`;
export function landMat(mask, more, box) {
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V, uniforms: { ...U, uMask: { value: mask }, uMore: { value: more }, uBox: { value: new T.Vector4(...box) } }, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec3 vW,vN; uniform sampler2D uMask,uMore; uniform vec4 uBox; ${NOISE}${LIGHT}
  vec3 L(int h){ vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; return pow(c,vec3(2.2)); }
  vec4 pebble(vec2 p,float chance){ vec2 i=floor(p),f=fract(p); vec4 o=vec4(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),k=i+g; float h=h2(k+3.7); if(h>chance) continue; vec2 c=g+.5+(vec2(h2(k),h2(k+19.))-.5)*.55-f; float an=h2(k+31.)*3.14; c=vec2(cos(an)*c.x+sin(an)*c.y,(cos(an)*c.y-sin(an)*c.x)*1.35); float r=.20+.20*h2(k+7.),d=length(c)/r; if(d<1.){ o=vec4(d,h2(k+11.),c.y/r,1.); } } return o; }
  void main(){ vec2 p=vW.xy,uv=(p-uBox.xy)/uBox.zw; float a=fb(p*.55),b=fb(p*2.6+9.),f=v2(p*9.),w=fb(p*.10+40.)+(b-.5)*.07; vec4 m=texture(uMask,uv),q=texture(uMore,uv);
  vec3 g=mix(L(0x628d4d),L(0x749f55),smoothstep(.47,.50,a)); g=mix(g,L(0x8ab062),smoothstep(.590,.605,b)); g*=mix(vec3(1.),vec3(1.20,1.03,.80),smoothstep(.535,.55,w)); g*=mix(vec3(1.),vec3(.80,.93,.96),smoothstep(.455,.44,w));
  vec3 wo=mix(L(0x587f52),L(0x688f56),smoothstep(.47,.50,a)); wo=mix(wo,L(0x7f9b62),smoothstep(.60,.615,b)); wo=mix(wo,L(0x8a7350),smoothstep(.655,.67,v2(p*3.3+4.)*.6+b*.4)*.8); g=mix(g,wo,smoothstep(.44,.50,m.b+(b-.5)*.5));
  vec3 d=mix(L(0xcfb38a),L(0xc4a67d),smoothstep(.56,.58,b)); d=mix(d,L(0xb2936a),smoothstep(.87,.885,f)); float ru=smoothstep(.40,.46,q.r+(b-.5)*.35); d=mix(d,L(0xb0936c),ru*.85); d=mix(d,L(0x9b7f5c),ru*smoothstep(.60,.62,v2(p*vec2(7.,7.)+2.))*.7); d=mix(d,L(0xa8937c),smoothstep(.45,.55,q.b)*.75);
  float e=m.r+(b-.5)*.7; vec3 c=mix(g,L(0x8a7350),smoothstep(.405,.43,e)); c=mix(c,d,smoothstep(.465,.49,e));
  { float s=smoothstep(.34,.44,e)*(1.-smoothstep(.62,.74,e)); vec4 k=pebble(p*3.1,.10+.62*s); if(e>.36&&e<.98&&m.g<.4&&k.w>0.&&q.g<.3){ vec3 s0=mix(L(0xa79e9a),L(0xc3b8ab),k.y); s0*=k.z>.28?1.12:1.; s0=mix(s0,L(0x6f6466),step(.80,k.x)); c=mix(c,s0,step(.02,q.b<.4?1.:0.)); } }
  { float s=q.g+(b-.5)*.30; float r=sin(p.y*9.4+(v2(p*.9)-.5)*1.2); vec3 so=mix(L(0x84664a),L(0x9a7a57),smoothstep(-.12,.02,r)); so=mix(so,L(0xb08f67),smoothstep(.80,.86,r)); so=mix(so,L(0x6f553f),smoothstep(.80,.82,f)); c=mix(c,L(0x75603f),smoothstep(.36,.40,s)); c=mix(c,so,smoothstep(.44,.47,s)); }
  e=m.g+(b-.5)*.5; { vec3 sa=mix(L(0xc2ab84),L(0xb49b76),smoothstep(.56,.58,b)); sa=mix(sa,L(0x8f7c66),smoothstep(.72,.75,e)); vec4 k=pebble(p*2.6+9.,.34); if(k.w>0.) sa=mix(L(0x8f8a92),L(0xb3aaa6),k.y)*(k.z>.28?1.12:1.)*(k.x>.80?.55:1.); c=mix(c,L(0x7f7450),smoothstep(.40,.43,e)); c=mix(c,sa,smoothstep(.47,.50,e)); }
  { vec2 u=p*3.1,i=floor(u),f2=fract(u)-.5; float k=h2(i),an=h2(i+7.)*6.28; vec2 r=vec2(cos(an)*f2.x+sin(an)*f2.y,(cos(an)*f2.y-sin(an)*f2.x)*1.9)+(vec2(h2(i+3.),h2(i+5.))-.5)*.4; float wd=smoothstep(26.,34.,p.x)*smoothstep(-18.,-10.,p.y); float dn=(.10+.50*smoothstep(.15,.6,m.b))*wd; if(k<dn&&length(r)<.17) c=mix(L(0xdf9fb2),L(0xefc4cd),step(.5,h2(i+11.))); }
  vec3 n=normalize(vN); float v=max(0.,n.z*.80+dot(n.xy,vec2(-.56,-.42)))*shade(vW,vec3(0.,0.,1.)); vec3 o=mix(c*vec3(.42,.54,.84)*uShd,c*uLit,smoothstep(.30,.37,v))*uDim+c*lamps(vW,vec3(0.,0.,1.),1.); oC=vec4(o,1.); oI=vec4(.5,.9,0.,0.); }` });
}

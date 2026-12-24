// What weapons are made of: beaten iron, polished brass, layered steel, wood with grain, horn and leather, drawn on top of look.js.
// armed(material) takes a material from drawn({ fig: 1 }) and gives it back. It reads only what every packed model has: material, colour, shade (a), normal.
// Models from art/weapons.py also carry how far along the grain a point lies (hl) and the angle round it or how strongly the steel is layered (ex).
import { MATS } from './load.js';
const GL = i => `
float armPx,armK; vec3 armA,armN;
void armCell(vec3 p,out vec3 id,out float ed){ vec3 b=floor(p),f=p-b; float d1=9.,d2=9.; id=vec3(.5); for(int k=0;k<27;k++){ vec3 g=vec3(float(k%3),float((k/3)%3),float(k/9))-1.,q=b+g,h=vec3(h3(q),h3(q+17.3),h3(q+41.7)); vec3 r=g+.15+.7*h-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; id=h; } else if(d<d2) d2=d; } ed=d2-d1; }
void armSkin(inout vec3 c,inout vec3 n,float ao){
 armPx=max(length(dFdx(vO)),length(dFdy(vO))); float near=smoothstep(.0021,.0008,armPx),mid=smoothstep(.0052,.0022,armPx); bool own=vI.z>.004; float al=own?vI.z*6.:vO.z,an=vI.y*6.2832; vec3 p=own&&vMat==${i('xwood')}?vec3(cos(an)*.02,sin(an)*.02,al):vO;
 vec3 e=dFdx(vN),w=dFdy(vN); armK=(dot(e,dFdx(vO))+dot(w,dFdy(vO)))/max(1e-9,dot(dFdx(vO),dFdx(vO))+dot(dFdy(vO),dFdy(vO))); armA=vec3(al,near,mid); armN=n;
 if(vMat==${i('xwood')}){ float a=vn(vec3(p.xy*235.+vn(vec3(p.xy*40.,al*9.))*3.,al*8.)),b=vn(vec3(p.xy*520.+9.,al*21.)); c*=mix(1.,.60,smoothstep(.37,.30,a)*mid); c*=mix(1.,1.17,smoothstep(.68,.75,a)*mid); c*=mix(1.,.72,smoothstep(.27,.20,b)*near); }
 else if(vMat==${i('xbone')}){ float a=vn(vec3(p.xy*210.,al*10.)); c*=mix(1.,.74,smoothstep(.34,.27,a)*mid); c*=mix(1.,1.20,smoothstep(.72,.78,a)*near); }
 else if(vMat==${i('xleather')}){ float a=vn(vO*330.),b=abs(vn(vO*95.)-.5); c*=mix(1.,.80,smoothstep(.024,.010,b)*near*smoothstep(.45,.60,vn(vO*170.+3.))); c*=mix(1.,.82,smoothstep(.30,.22,a)*near); c*=mix(1.,1.18,smoothstep(.76,.82,a)*near); }
 else if(vMat==${i('xmetal')}){ vec3 id; float ed; armCell(vO*64.,id,ed); armN=normalize(n+(id-.5)*.10*mid); n=normalize(n+(id-.5)*.30*mid); c*=mix(1.,.90+.20*id.x,mid); c*=mix(1.,1.16,smoothstep(.10,.03,ed)*near*step(.45,id.y)); c*=mix(1.,.80,smoothstep(.55,.30,vn(vO*62.+5.))*near*.8); }
 else if(vMat==${i('xsteel')}){ float s=vI.y*mid; if(s>.01){ float q=vn(vec3(vO.x*30.,vO.y*70.,vO.z*17.))*5.+vn(vec3(vO.y*160.,vO.z*44.,2.))*1.1,f=abs(fract(q)-.5),aa=clamp(fwidth(q)*1.2,.03,.5); c*=mix(1.,.84,smoothstep(.10+aa,.10,f)*s); c*=mix(1.,1.12,smoothstep(.40-aa,.40,f)*s); } c*=mix(1.,.93+.14*vn(vec3(vO.y*620.,vO.z*30.,vO.x*9.)),near); }
 else if(vMat==${i('xgold')}){ c*=mix(vec3(1.),vec3(.60,.70,.62),smoothstep(.78,.42,ao+.22*(vn(vO*150.)-.5))); c*=mix(1.,.90+.20*vn(vO*vec3(500.,500.,90.)),near); }
}
// Light on metal. The picture round it is a few flat shapes: ground, a line at the horizon, sky, sun. They slide over the surface as the weapon turns.
void armShine(inout vec3 top,inout vec3 s1,inout vec3 s2,vec3 c,vec3 n,float ao,float s){
 vec3 V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])),R=reflect(-V,armN); float l=dot(c,vec3(.3,.6,.1)),keep=smoothstep(.02,.10,l)*smoothstep(.30,.62,ao),st=s==3.?1.:0.,go=s==4.?1.:0.; vec3 li=mix(mix(vec3(.80,.90,1.05),vec3(1.05,.92,.66),go),c/max(l,.02)*.8,.35);
 float up=R.z*.80+R.y*.42-R.x*.30,sun=dot(R,normalize(vec3(-.45,-.35,.82))); if(st>.5){ up+=.16*sin(armA.x*21.+vO.y*30.); }
 float gr=smoothstep(-.02,-.05,up),ho=smoothstep(.05,.075,up)*smoothstep(.17,.145,up),sk=smoothstep(.50,.53,up),co=smoothstep(.900,.915,sun);
 vec3 t=top; t=mix(t,c*vec3(.52,.50,.62),gr*(.70-.25*st)); t=mix(t,mix(c*1.9,li,.35),ho*keep*(.65-.35*st)); t=mix(t,mix(c*1.45,li,.22),sk*keep*(.60-.38*st)); t=mix(t,vec3(1.08,1.05,.98),co*keep*(s==2.?.45:.90-.35*st));
 if(st>.5){ float q=fract(dot(R,vec3(.55,-.25,.62))*1.35+armA.x*1.55+vO.y*2.6),g=smoothstep(.40,.415,q)*smoothstep(.520,.505,q)+smoothstep(.545,.555,q)*smoothstep(.590,.580,q); t=mix(t,mix(c*1.8,vec3(.95,1.,1.08),.42),g*keep*.60); }
 float edge=smoothstep(170.,300.,armK)*smoothstep(.0040,.0016,armPx); t=mix(t,mix(c*2.1,li,.55),edge*keep*.75);
 float sw=fract(uTime*.145),z=vO.z-(sw*7.-2.2)+vO.y*.8+vO.x*.5; t+=li*l*1.6*keep*smoothstep(.050,.030,abs(z))*(.55+.45*step(abs(z),.018));
 top=t; vec3 m=c*uShdA; s1=mix(s1,c*mix(vec3(.80,.84,1.),vec3(.95,.80,.62),go),(ho*.8+sk*.45+edge*.55)*keep); s2=mix(s2,s1,(ho*.6+edge*.5)*keep);
}
`.replace(' vec3 m=c*uShdA;', '');
export function armed(m) {
  const f = m.fragmentShader, a = 'vec3 K=S;', b = 'float h=dot(n,H);', at = 'void main(){'; if (m.userData.armed || !f.includes(a) || !f.includes(b) || !f.includes(at)) return m;
  const i = k => { const q = MATS.indexOf(k); return q < 0 ? 999 : q; }; m.userData.armed = true;
  m.fragmentShader = f.replace(at, () => GL(i) + at).replace(a, () => 'armSkin(c,n,vC.a); v=max(0.,dot(n,S))*sh; ' + a).replace(b, () => b + ' if(E.x>1.5&&E.x<4.5) armShine(top,s1,s2,c,n,vC.a,E.x); else'); const k = '#include <skinning_vertex>', v = m.vertexShader;
  // the bronze feathers of bow_kiln carry a number over .5 and lift from their root to their point as the bow is drawn
  if (m.uniforms.uBend && v.includes(k) && v.includes('uniform float uBend')) m.vertexShader = v.replace(k, () => k + `\n if(hl>.49&&int(meta.x*255.+.5)==${i('xgold')}){ float o=(hl-.5)*2.*clamp(uBend*.6,0.,1.1); transformed.y+=o*.062; transformed.z-=sign(transformed.z)*o*o*.020; }`);
  m.needsUpdate = true; return m;
}

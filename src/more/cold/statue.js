// The statue on the great square: she herself in the clothes she wears, cut in stone, on a plinth with a bronze plate. It is there from the morning on
import * as T from '../../../vendor/three.module.js';
import { Actor, CARRY } from '../../rig.js';
import { drawn, U, GRAIN, LIGHT } from '../../look.js';
import { pack, MATS } from '../../load.js';
import { T as WORDS } from './words.js';
export const PLACE = { x: 126.6, y: -.6 };
const HIGH = 1.335, FAR = 24;
// everything on this figure becomes stone. Light things stay a little lighter, so that a coat still tells itself from a belt. The eyes are blank as on every statue
const stony = v => v.replace(/vC=col;(\s*\{ int z=int\(zn\+\.5\);[^{}]*\{[^{}]*\} \})?/, (m, own) => `${m} { float l=smoothstep(.02,.80,dot(vC.rgb,vec3(.30,.59,.11))); ${own ? 'int z9=int(zn+.5); if(z9==8||z9==14) l=.62; if(z9==7) l=min(l,.30);' : ''} vC.rgb=mix(vec3(.560,.532,.496),vec3(.850,.824,.768),l); vMat=${Math.max(0, MATS.indexOf('stone'))}; }`);
export class Statue {
  constructor(part) { this.G = part.G; this.P = part; this.state = 0; this.wait = 0; }
  async build() {
    this.state = 1; try { const G = this.G, kit = await (this.kit ||= pack('more/cold_statue')), { x, y } = PLACE, z = G.W.z(x, y), g = this.g ||= new T.Group(); if (!g.parent) { const m = new T.Mesh(kit.sn_plinth.geo, drawn({})); g.position.set(x, y, z); m.layers.enable(1); g.add(m, this.plate()); G.S.add(g); G.W.block(x, y, 1.62); } this.figure(x, y, z + HIGH); this.state = 2; G.W.land.userData.still = 0; } catch (e) { console.error('statue', e); this.kit = null; this.state = 0; this.wait = 8; }
  }
  figure(x, y, z) {
    const G = this.G, M = this.M = G.models.ara; this.drop(); const a = this.a = new Actor(M, 1.6 * 1.22, .62); a.mat.vertexShader = stony(a.mat.vertexShader); a.mat.needsUpdate = true; a.carry = CARRY.staff; a.blinkT = 1e9; a.yaw = .12; a.pos.set(x, y, z); G.S.add(a.root); a.feel?.('calm'); for (let i = 0; i < 90; i++) a.update(1 / 45, .15); a.blinkT = 1e9; a.root.updateMatrixWorld(true);
  }
  drop() { const a = this.a; if (!a) return; this.G.S.remove(a.root); a.mesh.skeleton.dispose(); a.mat.dispose(); this.a = null; }
  // two lines of bronze in front
  plate() {
    const c = document.createElement('canvas'), W = c.width = 1024, H = c.height = 296, g = c.getContext('2d'), font = getComputedStyle(document.body).getPropertyValue('--serif') || 'Alegreya, Georgia, serif', t = new T.CanvasTexture(c), write = (say, y, size, most, fill) => { do g.font = `600 ${size}px ${font}`; while (g.measureText(say).width > most && (size -= 2) > 20); g.fillStyle = 'rgba(40,20,6,.75)'; g.fillText(say, W / 2, y - 3); g.fillStyle = fill; g.fillText(say, W / 2, y); }, draw = () => { g.clearRect(0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'center'; write('The Lantern Warden', H * .34, 112, 900, '#ffe7b0'); write('She told every light where home was', H * .72, 62, 900, '#f8d692'); t.needsUpdate = true; }; draw(); document.fonts?.ready?.then(draw); t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
    const q = new T.PlaneGeometry(1.50, .43), m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, tN: { value: t } }, vertexShader: 'out vec2 vT; out vec3 vW,vN; void main(){ vT=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*vec3(0.,0.,1.)); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; in vec2 vT; in vec3 vW,vN; uniform sampler2D tN; ${GRAIN}${LIGHT} void main(){ vec4 t=texture(tN,vT); if(t.a<.35) discard; vec3 c=pow(t.rgb/max(t.a,.01),vec3(2.2)); float l=smoothstep(.2,.3,max(0.,dot(vN,normalize(vec3(-.56,-.42,.80))))*shade(vW,vN)); oC=vec4(mix(c*vec3(.57,.57,.80)*uShd,c*uLit,l)*uDim+c*(lamps(vW,vN,.6)+.10),1.); oI=vec4(.5,.5,.31,.35); }` });
    const p = new T.Mesh(q, m), a = Math.PI / 2 - .50; p.rotation.x = a; p.position.set(0, -1.215 - .036 * Math.cos(.5), .520 + .036 * Math.sin(.5)); return p;
  }
  use(add) { if (this.state === 2) add(PLACE.x, PLACE.y - 1.6, 2.2, 'Read the plate', () => this.G.ui.dialog([[null, WORDS.statue[0]]], null, this.G)); }
  // on: also during a film, when the camera is far from her
  tick(dt) { const G = this.G, f = G.film ? { x: G.film.eye[0], y: G.film.eye[1] } : G.focus, near = G.W.zone === 'land' && Math.hypot(PLACE.x - f.x, PLACE.y - f.y) < FAR * (G.film ? 2 : 1); if (near && !this.state && !((this.wait -= dt) > 0)) this.build(); if (this.state === 2 && !near && this.M !== G.models.ara) { const g = this.g.position; this.figure(g.x, g.y, g.z + HIGH); } if (this.g) this.g.visible = near && !this.hidden; if (this.a) { const a = this.a; a.root.visible = near && !this.hidden; a.lean = a.mat.uniforms.uLean.value = a.lean0 * (G.film ? G.film.leanK : 1); /* upright for the cameras of a film, as all figures are */ } }
}

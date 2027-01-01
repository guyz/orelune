// Rain over the picture while a storm blows: thin slanted strokes, all in one go, moved by the graphics card alone
import * as T from '../../../../vendor/three.module.js';
import { U } from '../../../look.js';
import { LEAN } from '../../../shelf.js';
import { SKY9 } from './water.js';
export class Rain {
  constructor(G) { this.G = G; this.m = null; this.k = 0; }
  make() {
    const n = LEAN ? 96 : 220, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random(); g.setAttribute('aS', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
    const m = this.m = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms: { uTime: U.uTime, uLit: U.uLit, uK: { value: 0 }, uA: { value: 1.7 }, uS: { value: .3 } }, vertexShader: `in vec4 aS; uniform float uTime,uK,uA,uS; out float vA; void main(){ float sp=1.5+aS.z*.9,t=uTime*sp+aS.y*7.,r=floor(t),f=fract(t),h=fract(sin(r*12.9+aS.x*78.2)*43758.5); h=h*2.-1.; /* thick round the user, thin toward the edge */ vec2 p=vec2(sign(h)*pow(abs(h),1.3)*1.35,1.25-2.6*f); float l=.085+.10*aS.z; vec2 d=normalize(vec2(uS,-1.)); vec2 q=p-d*l*position.y+vec2(position.x*(.0011+.0011*aS.z),0.); vA=(.10+.22*aS.z)*uK*(1.-position.y*.8); gl_Position=vec4(q,0.,1.); if(aS.w>uK*1.1) gl_Position=vec4(2.,2.,2.,1.); }`, fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; uniform vec3 uLit; in float vA; void main(){ oC=vec4(vec3(.80,.89,.93)*(.45+.55*uLit),vA); oI=vec4(0.); }` })); m.frustumCulled = false; m.renderOrder = 60; m.visible = false; m.name = 'rain';
  }
  tick(dt, k) { this.k = k; SKY9.uni.uRain && (SKY9.uni.uRain.value = k); if (k < .02) { if (this.m) this.m.visible = false; return; } if (!this.m) this.make(); const m = this.m, p = this.G.S; if (m.parent !== p) p.add(m); m.visible = !this.G.film; m.material.uniforms.uK.value = k; m.material.uniforms.uS.value = Math.sin(SKY9.yaw) * .55; }
}

import * as T from '../vendor/three.module.js';
import { U, VIEW } from './look.js';
import { Actor } from './rig.js';
import { slices, whole } from './load.js';
// Faces for the corner and for conversations, drawn by the game itself. Each person is drawn once, in the size the canvas has anyway, and both pictures are cut out of that:
// the small one (260 x 260) and the larger one from the chest up (560 x 680). Changing the size of the canvas for each picture cost more than all the drawing.
export const HW = .47, UP = -.10; const SMALL = .36, HIGH = .07, V = (x, y, z) => new T.Vector3(x, y, z);
const cut = (from, x, y, w, h, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, x - w / 2, y - h / 2, w, h, 0, 0, W, H); return c; }, jpeg = c => c.toDataURL('image/jpeg', .92);
// how a picture was drawn: { pic, model, o }, for the talk window, which draws the same person again, alive (ui_talk.js). The last 90 are remembered
const HOW = [], note = (pic, model, o) => { HOW.push({ pic, model, o }); if (HOW.length > 90) HOW.shift(); return pic; };
export const drawnAs = pic => HOW.find(q => q.pic === pic) || null;
// plain daylight for a picture of one person, whatever hour, colour or fade the game has at the moment. Answers what sets it back
export function daylight(P) {
  const L = P.mL.uniforms, v = [U.uLit, U.uShd, U.uKey, L.uTone, L.uFlC, L.uRay, L.uNF, L.uDof, L.uHaze].filter(Boolean).map(u => [u, u.value.clone()]), n = [U.uDim, U.uSeen, U.uSunOn, U.uGlow, L.uFadeK, L.uVig, L.uSky, U.uWade].filter(Boolean).map(u => [u, u.value]), reach = P.reach, dark = P.dark, pre = P.pre;
  U.uLit.value.set(1, 1, 1); U.uShd.value.set(1, 1, 1); U.uDim.value = 1; U.uSeen.value = 1; U.uSunOn.value = 1; U.uGlow.value = 1; L.uTone.value.set(1.04, 1, .95); L.uFadeK.value = 0; L.uVig.value = 0; if (L.uFlC) L.uFlC.value.w = 0; if (L.uRay) L.uRay.value.z = 0; U.uKey.value.w = 0; L.uSky.value = 0; L.uNF.value.set(0, 0); L.uDof.value.set(0, 0, 1, 0); L.uHaze.value.w = 0; U.uWade.value = -99; P.reach = 18; P.dark = 0; P.pre = null; // uWade: in the Choir the water stands higher than she is. P.dark, P.pre: a spell dims and bends the picture
  return () => { for (const [u, w] of v) u.value.copy(w); for (const [u, w] of n) u.value = w; P.reach = reach; P.dark = dark; P.pre = pre; };
}
export const face = (G, model, o) => whole(facing(G, model, o)); // o: scale, wide, up, carry. Answers { small, big } as data addresses, or null
function* facing(G, model, o = {}) { // the same with pauses: the figure takes its stance, it is drawn, and then the two pictures are packed one after the other
  if (!G.models[model]) return null; const P = G.P; if (!P.W) P.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); const m = o.wide || 1, up = o.up || 0, S = new T.Scene(), F = new T.Scene(); let small, big;
  const a = new Actor(G.models[model], o.scale || 1.52, .62); if (o.carry) a.carry = o.carry; a.yaw = -.10; a.pos.set(0, 0, 0); S.add(a.root);
  try {
    for (let i = 0; i < 50; i++) { if (i === 25) yield; a.update(1 / 60, .3); } yield; const W = P.W, H = P.H, bg = P.mL.uniforms.uBg.value, B = bg.clone(); let back = null;
    try { bg.set(.115, .085, .10); back = daylight(P); U.uCut.value.forEach(v => v.set(0, 0, 0, 0)); U.uLP.value.forEach(v => v.set(0, 0, 0, 0));
    const unit = Math.min(H / (1.32 * m), W / (2 * HW * m)), hw = W / 2 / unit, hh = H / 2 / unit, cam = new T.OrthographicCamera(-hw, hw, hh, -hh, 1, 120), at = a.shown('head', V(0, 0, UP + up)), top = a.shown('head', V(0, 0, HIGH + up)); cam.up.set(0, 0, 1); cam.position.copy(at).addScaledVector(VIEW, 60); cam.lookAt(at); cam.updateMatrixWorld(); S.updateMatrixWorld(true); P.render(S, F, cam, at, unit);
    const q = top.clone().project(cam), v = P.r.domElement, b = 2 * HW * m * unit, s = 2 * SMALL * m * unit; small = cut(v, (q.x * .5 + .5) * W, (.5 - q.y * .5) * H, s, s, 260, 260); big = cut(v, W / 2, H / 2, b, b * 680 / 560, 560, 680);
    } finally { bg.copy(B); back?.(); if (window.READY) try { G.draw(); } catch { /* the next picture comes anyway */ } } // the canvas shows the game again before anybody sees the face in it
    yield; small = jpeg(small); yield; return { small, big: note(jpeg(big), model, o) };
  } finally { S.remove(a.root); a.mat.dispose(); a.mesh.skeleton.dispose(); }
}
// all people of a table { model: { scale, wide, up, carry } }, one at a time with a pause after each, put into pics as they get ready
const rest = () => new Promise(r => setTimeout(r, 12));
export async function faces(G, L, pics = { big: {} }) { pics.big ||= {}; for (const k in L) { const q = await slices(facing(G, k, L[k])); if (q) { pics[k] = q.small; pics.big[k] = q.big; } await rest(); } return pics; }

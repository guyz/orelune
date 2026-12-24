import * as T from '../vendor/three.module.js';
import { KINDS } from './armory.js';
// One broken part must never stop the game. A part that fails is written down once, with its name, and everything else goes on.
const seen = new Map(); export const FAULTS = globalThis.FAULTS = [];
export function fault(name, e) { // answers how often this has happened
  const key = name + '|' + (e?.message ?? e); let q = seen.get(key); if (!q) { q = { name, text: String(e?.stack || e), n: 0 }; if (seen.size < 300) seen.set(key, q); FAULTS.push(q); if (FAULTS.length > 300) FAULTS.shift(); console.error(`[${name}]`, e); } return ++q.n;
}
export const safe = (name, o, k, ...a) => { try { return o[k](...a); } catch (e) { fault(name, e); } };
// One number that is no number spreads: from her place into the speed, the pose, the lantern on its hook, the hands, hair and cloth, and most of these never come back by themselves. mend finds it in a body and sets it to rest, without touching the move itself
// (poses may hold unused places that are no number, they are read as 0). Answers the names of what was broken, or null. all: look into the inner stores too
const lost = v => v !== v, point = v => lost(v.x) || lost(v.y) || lost(v.z), PLAIN = v => { const c = v.constructor; return c === Object || c === Array; };
function inner(o, deep, seen, name, L) {
  if (seen.has(o)) return L; seen.add(o); for (const k in o) { const v = o[k]; if (typeof v === 'number') { if (v !== v) { o[k] = 0; if (name !== 'pose' && name !== 'act' && name !== 'last') (L ||= []).push(name + ' ' + k); } continue; } if (!v || typeof v !== 'object') continue;
    if (v.isVector3 || v.isQuaternion) { if (point(v) || lost(v.w)) { v.isQuaternion ? v.identity() : v.set(0, 0, 0); if (k === 'p' && o.v && o.o) o.p = null; (L ||= []).push(name + ' ' + k); } } else if (deep > 0 && PLAIN(v)) L = inner(v, deep - 1, seen, name, L); }
  return L;
}
export function mend(q, all) {
  if (!q) return null; let L = null; for (const k in q) { const v = q[k]; if (typeof v === 'number') { if (v !== v) { q[k] = 0; (L ||= []).push(k); } } else if (v?.isVector3 && k !== 'pos' && point(v)) { v.set(0, 0, 0); (L ||= []).push(k); } }
  if (q.chains) for (const c of q.chains) if (c.p && c.p.some(point)) { c.p = null; if (!L?.includes('cloth')) (L ||= []).push('cloth'); }
  if (L || all) { const seen = new Set(); for (const k in q) { const v = q[k]; if (v && typeof v === 'object' && k !== 'chains' && k !== 'G' && (k === 'fingers' || PLAIN(v))) L = inner(v, 3, seen, k, L); } } return L;
}
export const part = (name, f) => { try { return f(); } catch (e) { fault(name, e); } };
// The sound is never worth a stop: whatever goes wrong inside it is noted and the caller goes on without it, also for calls that answer later
export function gentle(snd) {
  const P = Object.getPrototypeOf(snd); for (const k of Object.getOwnPropertyNames(P)) { if (k === 'constructor' || typeof Object.getOwnPropertyDescriptor(P, k).value !== 'function') continue; snd[k] = function (...a) { let r; try { r = P[k].apply(this, a); } catch (e) { fault('sound ' + k, e); return; } return typeof r?.catch === 'function' ? r.catch(e => { fault('sound ' + k, e); }) : r; }; } return snd;
}

// ---------- the saved journey ----------
// Three journeys have a place each (slots.js). SLOT: i the one in use (-1: a visit that is not written down), off: nothing is written any more because the page is about to start again, n: how often it was written
export const SLOT = { i: 0, off: 0, n: 0, at: 0 }, keyOf = i => i > 0 ? `saebyeok-${i + 1}` : 'saebyeok';
const like = (v, d) => Array.isArray(d) ? Array.isArray(v) : d && typeof d === 'object' ? v && typeof v === 'object' && !Array.isArray(v) : typeof d === 'number' ? typeof v === 'number' && isFinite(v) : typeof d === typeof v;
// a save is made whole: whatever is missing or spoiled takes the value of a new game. Null when there is nothing to save
export function whole(s, base) {
  if (!s || typeof s !== 'object' || s.v !== base.v) return null; const o = { ...base }; for (const k in s) { if (!(k in base) || base[k] === null) { if (typeof s[k] !== 'number' || isFinite(s[k])) o[k] = s[k]; } else if (like(s[k], base[k])) o[k] = s[k]; }
  o.know = Array.isArray(s.know) ? [...new Set(s.know.filter(k => typeof k === 'string'))] : []; o.kit = base.kit.map((d, i) => typeof o.kit[i] === 'string' ? o.kit[i] : (o.calling || 'warden') === 'warden' ? d : null); o.br = base.br.map((d, i) => o.br[i] ? 1 : 0); o.arms = o.arms.filter(k => typeof k === 'string'); if (!o.arms.includes('staff')) o.arms.unshift('staff'); if (!o.arms.includes(o.arm)) o.arm = 'staff'; o.gear = o.gear.filter(k => typeof k === 'string'); o.own = [...new Set(o.own.filter(k => typeof k === 'string'))]; if (!o.own.includes('staff_warden')) o.own.unshift('staff_warden'); if (!KINDS[o.wish]) delete o.wish; o.worn = { ...base.worn, ...o.worn }; for (const k in o.worn) if (o.worn[k] && !o.gear.includes(o.worn[k])) o.worn[k] = null;
  o.lvl = Math.max(1, Math.min(99, Math.round(o.lvl))); for (const k of ['xp', 'coins', 'flask', 'tea', 'seed', 'lt', 'stage']) o[k] = Math.max(0, o[k]); if (!(o.hp > 0)) o.hp = 100; if (o.rest && !(typeof o.rest.zone === 'string' && isFinite(o.rest.x) && isFinite(o.rest.y))) o.rest = null; return o;
}
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export function keep(s) { // writes the journey down, and now and then a second copy of it. A save with broken numbers in it is never written
  if (SLOT.off || SLOT.i < 0) return false; const KEY = keyOf(SLOT.i);
  for (const k in s) if (typeof s[k] === 'number' && !isFinite(s[k])) { fault('save', new Error(`${k} is not a number`)); return false; } const n = Date.now(); s.when = n; let t; try { t = JSON.stringify(s); localStorage.setItem(KEY, t); } catch (e) {
    let ok = 0; if (e?.name === 'QuotaExceededError') try { for (const k of Object.keys(localStorage)) if (/^saebyeok.*(-pic-\d|-bad|-runs)$/.test(k)) localStorage.removeItem(k); localStorage.setItem(KEY, t); ok = 1; } catch { /* still no room */ } // the journey goes before its pictures
    if (!ok) { if (e?.name !== 'SecurityError') fault('save', e); SLOT.sad?.(); return false; }
  }
  SLOT.n++; if (n - SLOT.at > 60e3) { SLOT.at = n; try { localStorage.setItem(KEY + '-back', t); } catch { /* the first copy is there */ } } return true;
}
export function journey(base, i = Math.max(0, SLOT.i)) { // the saved journey, or its second copy when the first one cannot be read
  const KEY = keyOf(i), BACK = KEY + '-back';
  const raw = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })(); if (raw === null) return null; const a = whole(read(KEY), base); if (a) return a; const b = whole(read(BACK), base); console.warn('the saved journey could not be read,', b ? 'taking its second copy' : 'and there is no second copy'); try { localStorage.setItem(KEY + '-bad', raw.slice(0, 2e5)); } catch { /* storage is full */ } return b;
}

// ---------- shaders ----------
// A shader is thrown away with the last material that uses it, and building it again stops the picture for a moment in the middle of a fight. So a material that is the last user of its shader is kept instead of thrown away
export function hold(r) {
  const P = T.ShaderMaterial.prototype, off = T.Material.prototype.dispose, kept = new Set(); P.dispose = function () { if (kept.has(this)) return; const L = r.properties.has(this) ? r.properties.get(this).programs : null; if (L && kept.size < 200) for (const p of L.values()) if (p.usedTimes < 2) { kept.add(this); return; } off.call(this); }; return kept;
}
// The renderer asks every new figure for the ball around it, to sort what it draws. three.js moves each of its points through the bones for that, which stops the picture whenever a creature appears. The ball of the model at rest is enough
T.SkinnedMesh.prototype.computeBoundingSphere = function () { const g = this.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); (this.boundingSphere ||= new T.Sphere()).copy(g.boundingSphere); };
// ---------- music ----------
// An unpacked piece of music takes 20 to 30 MB and there are thirty of them. The last ones heard stay, an older one is let go and comes back from its file when it is asked for. A piece that was loaded ahead and not heard yet is never touched
export function spare(s, most = 5) { const k = s.cur?.k, L = s.tunes ||= []; if (!k || L.at(-1) === k) return; const i = L.indexOf(k); if (i >= 0) L.splice(i, 1); L.push(k); while (L.length > most) { const q = L.shift(); if (q === s.mode || !s.buf['music_' + q]) continue; delete s.buf['music_' + q]; if (s.mb) delete s.mb[q]; } }

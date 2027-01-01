// The sounds of the boats (town/sea/snd/, made by art/boat_sound.py). They join the game's list the first time the user comes near a harbour or goes to sea. All in one channel, the deep ones (third number) at half the rate: nothing in them lies above that
import { LEAN } from '../../../shelf.js';
const HAVE = { sailup: [LEAN ? 1 : 2, .6], saildown: [LEAN ? 1 : 2, .6], ropeon: [LEAN ? 1 : 2, .7], ropeoff: [LEAN ? 1 : 2, .6], chain: [1, .6], wave: [LEAN ? 1 : 2, .9, 1] }, DIR = new URL('../snd/', import.meta.url).href; let done = 0;
const small = (c, b, deep) => { const k = deep ? 2 : 1, n = Math.floor(b.length / k), o = c.createBuffer(1, n, b.sampleRate / k), d = o.getChannelData(0), C = b.numberOfChannels, L = Array.from({ length: C }, (_, i) => b.getChannelData(i)); for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < k; j++) for (let q = 0; q < C; q++) v += L[q][i * k + j]; d[i] = v / k / C; } return o; };
const take = async (s, n, i) => { try { const r = await fetch(`${DIR}${n}${i}.m4a`); if (!r.ok) throw new Error(r.status); s.buf[n][i] = small(s.c, await s.c.decodeAudioData(await r.arrayBuffer()), HAVE[n][2]); } catch (e) { console.warn('sound', n, e.message); } };
export const boatVoices = G => {
  const s = G.snd; if (done || !s?.c || !s.man) return; done = 1; s.load?.(); const t0 = s.take; s.take = function (k, i) { return HAVE[k] ? take(this, k, i) : t0.call(this, k, i); };
  for (const n in HAVE) { if (s.man[n]) continue; const [k, v] = HAVE[n]; s.buf[n] = []; s.man[n] = [k, v, n]; s.whole?.add?.(n); for (let i = 0; i < k; i++) take(s, n, i); }
};

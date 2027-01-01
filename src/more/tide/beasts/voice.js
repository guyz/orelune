// Sounds that only the two sea beasts have. They are recordings of our own (town/seabeast/snd/, made by art/beast_sea_sound.py with the first game's sound tools) and join the game's list the first time a beast is near.
// Each beast brings only its own. A sound costs far more memory unpacked than as a file, so all are kept in one channel, and the deep ones (third number) at half the rate: nothing in them lies above that.
import { LEAN } from '../../../shelf.js';
const HAVE = {
  hen: { hencluck: [3, .62], hencry: [2, .80], eggcrack: [2, .7], henbeat: [3, .85], henwind: [LEAN ? 1 : 2, .55, 1] },
  reef: { reefbreath: [LEAN ? 1 : 2, .9, 1], ropetight: [3, .7], reefcall: [2, .95, 1], reefrise: [2, .8, 1], reefslam: [LEAN ? 2 : 3, 1, 1], reefdraw: [LEAN ? 1 : 2, .75, 1], spearhit: [3, .8], buoybell: [LEAN ? 1 : 2, .5] },
}, DIR = new URL('./snd/', import.meta.url).href, done = new Set();
const small = (c, b, deep) => {
  const k = deep ? 2 : 1, n = Math.floor(b.length / k), o = c.createBuffer(1, n, b.sampleRate / k), d = o.getChannelData(0), C = b.numberOfChannels, L = Array.from({ length: C }, (_, i) => b.getChannelData(i));
  for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < k; j++) for (let q = 0; q < C; q++) v += L[q][i * k + j]; d[i] = v / k / C; } return o;
};
const take = async (s, n, i) => { const D = HAVE.hen[n] || HAVE.reef[n]; try { const r = await fetch(`${DIR}${n}${i}.m4a`); if (!r.ok) throw new Error(r.status); s.buf[n][i] = small(s.c, await s.c.decodeAudioData(await r.arrayBuffer()), D[2]); } catch (e) { console.warn('sound', n, e.message); } };
export const voices = (G, who) => {
  const s = G.snd; if (done.has(who) || !s?.c || !s.man) return; s.load?.();
  if (!done.size) { const t0 = s.take; s.take = function (k, i) { return HAVE.hen[k] || HAVE.reef[k] ? take(this, k, i) : t0.call(this, k, i); }; } done.add(who); // the game puts away what has not been heard for some minutes and fetches it again: ours from our folder
  for (const n in HAVE[who]) { if (s.man[n]) continue; const [k, v] = HAVE[who][n]; s.buf[n] = []; s.man[n] = [k, v, n]; s.whole?.add?.(n); for (let i = 0; i < k; i++) take(s, n, i); }
};

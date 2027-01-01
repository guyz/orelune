// What one hears of the animals: hooves on stone, planks and soft ground, leather and bit, breath, and a low whicker.
// The recordings are our own (town/animals/snd/, made by art/animal_sound.py with the first game's sound tools). They are fetched the first time an animal is near.
import { bridgeZ } from '../../world.js';
const hyp = Math.hypot, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, rr = (a, b) => a + Math.random() * (b - a);
// takes, and how loud each one is beside the steps of the first game
const HAVE = { hoofstone: [6, .50], hoofwood: [5, .32], hoofgrass: [6, .26], tripstone: [5, .55], bridle: [6, .20], snort: [4, .24], ponybreath: [5, .15], whicker: [3, .34] }, DIR = new URL('./snd/', import.meta.url).href;
export class Sounds {
  constructor(B) { this.B = B; this.G = B.G; this.run = 0; this.idle = rr(8, 20); this.half = 0; }
  load() {
    const s = this.G.snd; if (this.done || !s?.c || !s.man) return; this.done = 1;
    for (const n in HAVE) { const [k, v] = HAVE[n]; s.buf[n] = []; s.man[n] = [k, v, n]; s.whole?.add?.(n); for (let i = 0; i < k; i++) fetch(`${DIR}${n}${i}.m4a`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(n + i))).then(b => s.c.decodeAudioData(b)).then(b => { s.buf[n].push(b); }).catch(e => console.warn('sound', e.message)); }
    const others = s.others; s.others = function (n) { return HAVE[n] ? undefined : others.call(this, n); }; // these stay unpacked, they are small
  }
  // what lies under a hoof
  under(p) {
    const G = this.G, W = G.W, c = G.city?.ground; if (W.place) { try { return { step: 'grass', cinder: 'soil', iron: 'wood' }[G.tread({ pos: p, on: null })] || G.tread({ pos: p, on: null }); } catch { return 'grass'; } }
    if (W.zone !== 'land') return 'stone'; if (p.x > 62 && p.x < 200 && c?.Q) { for (const b of G.city.plan.BRIDGES) if (Math.abs(p.x - b.x) < b.l && Math.abs(p.y - b.y) < b.w) return b.n === 'cg_bridge' ? 'stone' : 'wood'; const L = G.city.plan.LONG; if (L && Math.abs(p.x - L.x) < 2.2 && p.y > L.y0 && p.y < L.y1) return 'wood'; for (const [a, b, d, e] of G.city.plan.PIERS || []) if (p.x > a && p.x < d && p.y > b && p.y < e) return 'wood'; const [q, soil] = this.laid(c, p.x, p.y); return q > 95 ? 'stone' : soil > 95 ? 'soil' : 'grass'; }
    return W.paved(p.x, p.y) || bridgeZ(p.x, p.y) !== null ? 'stone' : 'grass';
  }
  laid(c, x, y) { const K = c.K9 ||= this.scale(c), u = Math.round((x - K.x) * K.k), v = Math.round((y - K.y) * K.k); if (u < 0 || v < 0 || u >= c.w || v >= c.h) return [0, 0]; const o = (v * c.w + u) * 4, Q = c.Q; return [Math.max(Q[o], Q[o + 1], Q[o + 2], Q[o + 3]), Math.max(c.A[o], c.A[o + 1])]; }
  scale(c) { const p = this.G.city.plan; return { x: p.X0, y: p.Y0, k: c.w / (p.X1 - p.X0) }; }
  say(n, k, p) { const G = this.G, d = p ? hyp(p.x - G.a.pos.x, p.y - G.a.pos.y) : 0; if (G.film || d > 16) return; this.load(); G.snd.play(n, k * (1 - d / 16.5) ** 1.3); }
  // a hoof comes down. hard: how fast it goes, own: it carries the user
  hoof(f, L, hard, own) {
    const G = this.G, k = f.r.kind, d = hyp(L.plant.x - G.a.pos.x, L.plant.y - G.a.pos.y); if (G.film || d > 14) return ''; const t = this.under(L.plant), force = (.42 + .42 * clamp(hard / 1.4)) * (own ? .85 : .55) * (k === 'stag' ? .8 : 1) * (.86 + .28 * (L.i % 2)); if (k === 'goat') { this.say(t === 'stone' || t === 'wood' ? 'tripstone' : 'hoofgrass', force * .5, L.plant); return t; } if (k !== 'pony' && k !== 'stag') return t;
    if (t === 'water') { G.snd.play('wetstep', force * .8 * (1 - d / 16)); this.say('hoofgrass', force * .5, L.plant); } else if (t === 'snow') { G.snd.play('snowstep', force * .55 * (1 - d / 16)); this.say('hoofgrass', force * .6, L.plant); } else if (t === 'sand') { G.snd.play('sandstep', force * .5 * (1 - d / 16)); this.say('hoofgrass', force * .6, L.plant); } else this.say({ stone: 'hoofstone', wood: 'hoofwood' }[t] || 'hoofgrass', force * (t === 'soil' ? 1.15 : 1), L.plant); return t;
  }
  whicker(p, k = 1) { this.say('whicker', k, p); }
  // the user in the saddle: leather with the stride, breath with the gallop, and a snort when it is over
  ride(q, v, dt) {
    const ph = q.ph, was = this.ph ?? ph, over = a => was < a && ph >= a || ph < was && (a > was || a <= ph); this.ph = ph; if (v > .4) { if (over(.12) && (q.gait !== 'walk' || (this.half ^= 1))) this.say('bridle', (q.gait === 'run' ? .55 : q.gait === 'trot' ? .62 : .42) * rr(.6, 1)); if (q.gait === 'run') { this.run = Math.min(12, this.run + dt); if (over(.62) && this.run > 1.2) this.say('ponybreath', clamp(.35 + this.run * .06, 0, 1) * rr(.8, 1)); } else this.run = Math.max(0, this.run - dt * .5); this.idle = Math.max(this.idle, 2.2); }
    else { if (this.run > 3 && this.idle < 3) { this.run = 0; this.idle = rr(14, 26); this.say('snort', .9); } if ((this.idle -= dt) < 0) { this.idle = rr(16, 34); this.say(Math.random() < .6 ? 'snort' : 'bridle', .6); } this.run = Math.max(0, this.run - dt * .1); }
  }
}

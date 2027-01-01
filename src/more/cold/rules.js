// The rules of the night that need no picture: who can stand at a gate, who comes, and how the gates fare where she is not. The simulation (tools/check/more_cold_sim.mjs) reads the same file
// At a gate there is no Curfew. It walks past all of them to the Hearth, with a few of the others
import { prep } from './night/gates.js';
export const WAVE9 = [{ snuff: 9, taper: 4, bellows: 1 }, { snuff: 10, taper: 6, bellows: 1 }, { snuff: 11, taper: 7, bellows: 2 }], LAST9 = { snuff: 7, taper: 5, bellows: 1, curfew: 1 };
export const few = (c, k) => Object.fromEntries(Object.entries(c).map(([n, v]) => [n, n === 'curfew' ? v : Math.max(1, Math.round(v * k))]));
// the same numbers as FRIENDS in more/folks.js. by: who brings them along
export const FRIEND9 = { captain: { role: 'front', tough: 1.2, k: 1, pole: 1 }, iseul: { role: 'far', tough: 1, k: 1 }, sorin: { role: 'mend', tough: 1, k: .9, pole: 1 }, farmer: { role: 'front', tough: 1, k: 1, pole: 1 }, hesk: { role: 'mend', tough: .85, k: 1, pole: 1 }, tamsin: { role: 'blade', tough: 1, k: 1 }, orsel: { role: 'front', tough: 1.1, k: 1, pole: 1, by: 'tamsin' }, merrit: { role: 'front', tough: 1.1, k: 1, pole: 1 }, elsby: { role: 'blade', tough: 1, k: 1, pole: 1, by: 'merrit' }, bram: { role: 'mend', tough: 1, k: 1, pole: 1 }, sable: { role: 'blade', tough: 1, k: 1.15, by: 'bram' } };
// the other three gates: each has { men, prep 0-1, heavy }. What decides is how many stand there, what lies ready, and the night
// fit: these two stand where they said they would like to stand
export function others(L, rnd = Math.random) { return L.map(g => { const k = .24 + .11 * Math.min(4, g.men) + .30 * g.prep + (g.fit ? .12 : 0) - (g.heavy ? .16 : 0) + (rnd() - .5) * .62, held = k > .5; return { ...g, held, fire: held ? Math.min(1, .35 + k * .6) : 0, gate: Math.max(0, Math.min(1, k * 1.1 - .1)) }; }); }
// ---------- who comes, and what there is to carry ----------
// one friend from each earlier act, where they live, and whom they bring along
export const FRIENDS5 = [['hesk', 'rise', 'Old Hesk', 'the soup'], ['tamsin', 'fen', 'Tamsin', 'Orsel'], ['merrit', 'coast', 'Merrit Sandry', 'Elsby'], ['bram', 'umbrel', 'Bram', 'Sable']];
// they stand in twos. likes: where they have said they want to stand, wish: the same in few words
export const PAIRS = { peak: { ids: ['hesk', 'sorin'], name: 'Hesk and Lorrin', likes: 'north', wish: 'want it steep' }, wild: { ids: ['tamsin', 'orsel'], name: 'Tamsin and Orsel', likes: 'west', wish: 'want a narrow bridge' }, sea: { ids: ['merrit', 'elsby'], name: 'Merrit and Elsby', likes: 'south', wish: 'want water behind them' }, dark: { ids: ['bram', 'sable'], name: 'Bram and Sable', likes: 'great', wish: 'want it flat' }, home: { ids: ['farmer', 'iseul'], name: 'Dobb and Ilvy', likes: 'east', wish: 'want the orchards' } };
// so many loads can be carried before it is dark. One load fills up one thing at one gate. A little lies everywhere already
export const LOADS = 6, bare = k => k === 'great' ? { oil: 2, bread: 3, medicine: 1 } : { oil: 2, wood: 3, ore: 1, bread: 3, medicine: 1 };
export const LOAD = { oil: { oil: 8 }, wood: { wood: 12, ore: 6 }, bread: { bread: 12, medicine: 6 } };
// how ready a gate is, from 0 to 1
export const ready = (k, need) => { const p = prep(k, need), b = (p.bread + p.medicine) / 2; return k === 'great' ? (p.oil + b) / 2 : (p.oil + p.wall + b) / 3; };

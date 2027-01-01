// Plain stand-ins for the two great beasts, until beasts/index.js is there with the real ones: hen(G, part) and reef(G, part), each { start(), stop(), done }. `done` is set by the chapter and called with true when the fight is won, with false when it is lost.
import { FOES } from '../../foes.js';
import { SPOTS } from './lands/sea_plan.js';
// three lance gannets round the top nest
export const hen = G => { let L = [], t = 0; const me = { done: null, start() { const { x, y } = SPOTS.lair_tithe; L = [[-4, 3], [4, 3], [0, 6]].filter(() => FOES.gannet && G.models.gannet).map(([u, v]) => { const f = G.spawn('gannet', x + u, y + v, {}); f.a.pos.z = G.W.z(x + u, y + v); return f; }); t = 0; }, tick(dt) { if ((t += dt) > 1 && L.every(f => f.dead)) me.done?.(true); }, stop() { for (const f of L) if (!f.dead) G.remove(f); L = []; } }; return me; };
// the swell rises for a while, and then it is over
export const reef = (G, part) => { let t = 0; const me = { done: null, start() { t = 0; G.ui.title?.('The Slow Reef', 'It was not there yesterday'); G.snd.play('wave', 1); }, tick(dt) { if (Math.floor(t / 3) !== Math.floor((t + dt) / 3)) { part.sea.kick('own', Math.cos(t), Math.sin(t), .5); G.snd.play('wave', .8); } if ((t += dt) > 15) me.done?.(true); }, stop() {} }; return me; };

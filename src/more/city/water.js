// Is there water here, and how high does it stand? The same answer as wet() in life.js, but straight from the world, so it can be asked before the small life of the town has started, and in lands without a river
import { riverD, WZ } from '../../world.js';
export const wet = (x, y) => {
  const W = globalThis.GAME?.W; if (!W) return null; const P = W.place;
  if (P) { const f = P.f; if (!f?.water || f.wet === undefined || P.theme === 'furnace') return null; const k = f.kind(x, y); return k === 'none' || k === 'ice' ? null : f.wet - f.z(x, y) > .04 ? f.wet : null; }
  if (W.zone === 'land' && x > 58 && globalThis.GAME.city) return globalThis.GAME.city.wet(x, y); return W.zone === 'land' && riverD(x, y) < -.05 ? WZ : null;
};

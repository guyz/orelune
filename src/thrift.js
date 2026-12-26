import { LEAN, SHELF, whole, missing, bring, away } from './shelf.js';
import { part } from './safe.js';
import { SMALL } from './far.js';
import { trail } from './diary.js';
import { orElse } from './net.js';
// On phones and tablets only the valley and the place she is in are held in full. This file decides what may go and fetches it again on the way there (shelf.js does the work).
// LANDS: which files belong to a land, [its people and creatures, its pieces]
const AFTER = { wilds: 'loading2', court: 'loading3', coast: 'loading4' }; // when a land may be asked for
const HOUSE = ['inside_a', 'inside_b'], OF = { rise: ['climb'], keep: ['climb'], fen: ['wilds'], choir: ['wilds'], flats: ['wilds'], furnace: ['wilds'], night: ['court'], umbrel: ['court'], palace: ['court'], well: ['court', 'wilds', 'climb'], coast: ['coast'], light: ['coast'] };
export function thrift(G, LANDS) {
  const of = z => OF[z] || (z === 'inside' && G.save?.quests?.seven?.step === 'seek' ? ['court'] : []); // one of the ink children hides in a house
  if (!LEAN) return; SHELF.film = () => G.film; const W = G.W, MORE = { choir: ['climb_b'], flats: ['inside_b'], inside: ['climb_c', 'fen_b', 'kiln_b'] }, all = [...Object.values(LANDS).flat(2), ...HOUSE], files = (z, k) => of(z).flatMap(l => k === undefined ? LANDS[l].flat() : LANDS[l][k]), ways = [G.ready.bind(G)]; let at = 0;
  const need = z => { const L = new Set(files(z, 0)); if (z === 'inside') for (const n of HOUSE) L.add(n); else if (z === 'well' || !W.places[z]) for (const n of files(z)) L.add(n); if (!W.places[z]) for (const n of MORE[z] || []) L.add(n); return [...L]; }; // creatures always, the pieces only as long as the place is not built
  const lacks = n => SHELF.packs.has(n) && SHELF.live(n).some(l => l.gone && !l.own);
  G.cold = z => (z === 'land' || z === 'deep' ? [] : need(z)).some(lacks) || missing(W[z]).size > 0;
  // the houses and the well put their own way in front of G.ready later on: this one stays the outermost
  // each of them calls the one it found before: at says which one is just running
  const run = (z, i) => { const was = at; at = i; try { return ways[i](z); } finally { at = was; } }, whole1 = async z => { trail('fetching ' + z); hold++; let old = null; try { if (G.going && G.fade > .95 && W.zone !== z && !SMALL(z)) { old = W.zone; leave(old, z); } await orElse((async () => { for (const l of of(z)) if (AFTER[l]) { await G[AFTER[l]]; await G.land(l); } await whole(need(z)); await run(z, ways.length - 1); await bring(W[z]); })()); old = null; } finally { hold--; when = 0; aim = ''; if (old && W.zone === old) { W[old].visible = true; bring(W[old]).catch(() => 0); } } };
  // it is dark and she is on her way: the place behind her goes first, then the next one is fetched, so there are never two of them
  const leave = (old, z) => part('leaving', () => { aim = z; W[old].visible = false; G.far?.drop(['land', 'deep', ...names].filter(n => n !== z && W[n]), 1); rest(); });
  const enter = W.enter.bind(W); W.enter = z => { enter(z); if (missing(W[z]).size) bring(W[z]).catch(() => 0); };
  Object.defineProperty(G, 'ready', { configurable: true, get: () => z => at > 0 ? run(z, at - 1) : whole1(z), set: f => { ways.push(f); } });
  // what the picture may need: the valley, the place she is in, the last one before it, and everybody who stands there
  let hold = 0, when = 0, done = '', aim = ''; const names = ['land', 'rise', 'keep', 'fen', 'choir', 'flats', 'furnace', 'night', 'umbrel', 'palace', 'well', 'coast', 'light', 'inside', 'deep'];
  const using = () => { const z = aim || W.zone, near = new Set([z, ...(SMALL(z) ? [G.far?.seen[0] || 'land'] : []), ...(z === 'land' ? ['deep'] : [])]), far = new Set(names.filter(n => !near.has(n)).map(n => W[n]).filter(Boolean)), folk = new Set(Object.values(G.people).filter(a => a?.root && !near.has(W.zoneAt(a.pos.x))).map(a => a.root)); return G.S.children.filter(o => !far.has(o) && !folk.has(o)); };
  const rest = () => { if (G.settling || !G.loaded) { done = ''; return 0; } const z = aim || W.zone, own = new Set([...files(z, 0), ...(z === 'well' ? files(z) : []), ...(z === 'inside' ? HOUSE : [])]), L = all.filter(n => !own.has(n)), use = using(), stay = new Set(); for (const g of use) g.traverse(o => { if (o.geometry) stay.add(o.geometry); });
    for (const k in G.models) { const g = G.models[k]?.geo; if (!g || !L.includes(g.attributes.position?.pack)) continue; for (const q of [g, g.userData.cast]) if (q && !stay.has(q) && q._listeners?.dispose?.length) q.dispose(); } return away(L, use); };
  G.thrift = () => { if (hold || G.film || G.going || G.waits || G.leaving || G.far?.out.length) { when = 0; return; } const key = W.zone + (G.playing ? 1 : 0) + SHELF.packs.size; if (!when) { when = performance.now(); return; } if (performance.now() - when < 1200 || key === done && performance.now() - when < 40e3) return; done = key; when = performance.now(); part('rest', rest); };
  setInterval(() => part('rest', G.thrift), 1000); G.thriftNow = rest;
}

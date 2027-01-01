// The three islands and the open sea: where everything lies. Only numbers and names, so that the page, the server's files (tools/check/lands_sea.mjs) and the tools read the same plan.
// x runs east, y runs north, houses look south, toward the camera. A turn of 0 looks south, PI looks north
export const ISLES = ['hulls', 'tithe', 'ebb', 'sea'], ISLE_NAME = { hulls: 'Oarsend', tithe: 'Tithe Rock', ebb: 'The Low Orchard', sea: 'The open sea' };
export const isleAt = x => x > 8970 ? 'cave' + (Math.floor((x - 8970) / 60) + 1) : x > 7500 ? 'sea' : x > 6900 ? 'ebb' : x > 6300 ? 'tithe' : 'hulls';
export const OX = { hulls: 6000, tithe: 6600, ebb: 7200, sea: 8100 };
const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// ---------- water ----------
// how high the water stands in each land. The Low Orchard has two states: high water at .30 like everywhere, low water at LOWZ
export const WATER = { land: -.38, coast: -1.5, hulls: .3, tithe: .3, ebb: .3, sea: .3 }, HIGHZ = .3, LOWZ = -2.3, TURN = 40;
// tide: { period, low, half } as the server says it (minutes of the world): low water at every t with (t - low) divisible by period, dry for half before and after. The sea takes TURN minutes to go and to come.
// In the last CREEP minutes before it comes back (from the first bell on) it already runs into the furrow and up to the rim, CREEPZ high: a sign to leave
export const TIDE = { period: 745, low: 720, half: 120 }, CREEP = 30, CREEPZ = -1.7;
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, since = (t, q) => ((t - q.low) % q.period + q.period * 1.5) % q.period - q.period / 2; // minutes since the lowest water, negative before it
// 1: the orchard lies dry, 0: the sea stands over it. t: minute of the world
export const dry = (t, q = TIDE) => ease((q.half + TURN - Math.abs(since(t, q))) / TURN);
// how near the return of the water is: 0 until the first bell, then up to 1, and 1 as long as it rises
export const coming = (t, q = TIDE) => { const s = since(t, q); return s > q.half + TURN || s < q.half - CREEP ? 0 : clamp((s - q.half + CREEP) / CREEP, 0, 1); };
export const waterZ = (zone, t, q = TIDE) => { if (zone !== 'ebb') return WATER[zone] ?? HIGHZ; const s = since(t, q); return s > q.half ? CREEPZ + (HIGHZ - CREEPZ) * ease((s - q.half) / TURN) : LOWZ + (HIGHZ - LOWZ) * (1 - dry(t, q)) + (CREEPZ - LOWZ) * ease(coming(t, q)); };
// ---------- the islands ----------
// the edge of the ground (from the middle of the land), and its box
export const EDGE = {
  hulls: [[-34, -14], [34, -14], [36, -17], [50, -24], [51, -30], [56, -28], [57.5, -8], [54, 18], [44, 38], [22, 50], [-6, 53], [-32, 46], [-50, 28], [-57, 4], [-54, -26], [-46, -30], [-40, -20]],
  tithe: [[-15, -24], [15, -24], [26, -19], [35, -4], [39, 18], [35, 44], [20, 62], [-2, 69], [-24, 62], [-37, 40], [-39, 14], [-31, -8], [-23, -19]],
  ebb: [[-28, -44], [28, -44], [40, -36], [50, -18], [56, 6], [50, 32], [30, 50], [0, 55], [-30, 50], [-52, 30], [-57, 4], [-50, -18], [-40, -36]],
};
export const SILL = [[-28, -44], [28, -44], [38, -36], [33, -25.5], [14, -23.5], [-14, -23.5], [-33, -25.5], [-38, -36]]; // the part of the Low Orchard that never goes under
export const BOX = { hulls: [-72, -62, 72, 66], tithe: [-60, -56, 60, 84], ebb: [-70, -70, 70, 66], sea: [-300, -200, 300, 200] };
// ---------- harbours ----------
// the quay: a straight edge from x0 to x1 at y, its top at z. The water is deep right before it. What stands on it (wall, cranes, keeper's hut, berths) is built by town/sea/
export const QUAY = { hulls: { x0: 5968, x1: 6032, y: -14, z: 1, back: 6 }, tithe: { x0: 6586, x1: 6614, y: -24, z: 1, back: 5 }, ebb: { x0: 7174, x1: 7226, y: -44, z: 1, back: 6 } };
// where one steps ashore (x, y, turn), and where a boat leaves the harbour of the island (x, y, r)
export const STEP = { hulls: [6000, -11.8, PI], tithe: [6600, -21.8, PI], ebb: [7196, -41.6, PI], coast: [3904, -.6, PI] }, OUT = { hulls: [6000, -56, 6], tithe: [6600, -50, 6], ebb: [7200, -64, 6] };
// ---------- the open sea ----------
export const SEA = {
  bounds: [7806, -146, 8394, 146], deep: -3.4,
  // the mouths of the harbours (x, y, turn of a boat that comes out). A boat within 14 of one may enter there
  ports: { land: [7880, 128, 0], coast: [8030, 128, 0], hulls: [8210, 10, 0], tithe: [8330, 80, 0], ebb: [8080, -100, 0] },
  // what one sees of the land there: the middle of the island and half its size
  lands: { hulls: [8210, 45, 24, 20], tithe: [8330, 115, 21, 20], ebb: [8080, -68, 23, 17], north: [8000, 163.4, 196, 21] },
  // the ways between the harbours, free of rocks for 8 to both sides. The other direction is the same way turned round
  ways: {
    'land>coast': [[7880, 128], [7888, 112], [8022, 112], [8030, 128]], 'land>hulls': [[7880, 128], [7890, 106], [8140, 8], [8184, 2], [8210, 10]], 'coast>hulls': [[8030, 128], [8038, 106], [8156, 14], [8184, 2], [8210, 10]],
    'land>tithe': [[7880, 128], [7892, 110], [8040, 106], [8170, 84], [8296, 74], [8330, 80]], 'coast>tithe': [[8030, 128], [8044, 108], [8170, 84], [8296, 74], [8330, 80]], 'land>ebb': [[7880, 128], [7888, 102], [8020, -60], [8046, -98], [8080, -100]],
    'coast>ebb': [[8030, 128], [8030, 104], [8036, -40], [8046, -98], [8080, -100]], 'hulls>tithe': [[8210, 10], [8242, 8], [8312, 64], [8330, 80]], 'hulls>ebb': [[8210, 10], [8198, -8], [8112, -106], [8080, -100]], 'tithe>ebb': [[8330, 80], [8318, 58], [8240, -22], [8124, -108], [8080, -100]],
  },
  // rocks that a boat cannot pass: x, y, half their width, how high they stand over the water
  rocks: [[7972, 40, 7, 3.4], [7984, 32, 4, 1.6], [7960, 50, 3, 1.0], [7836, 60, 6, 2.6], [7848, 50, 3, 1.1], [7826, -30, 5, 2.0], [7900, -44, 6, 2.8], [7912, -36, 3, .9], [7936, -122, 7, 3.6], [7950, -130, 4, 1.5], [7990, -108, 3, 1.2], [8080, 52, 5, 3.0], [8090, 46, 3, 1.4], [8071, 57, 2.5, .9], [8120, -30, 6, 2.6], [8132, -40, 4, 1.6], [8108, -22, 3, .8], [8160, 122, 5, 2.2], [8174, 116, 3, 1.0], [8196, 126, 4, 1.4], [8258, 108, 6, 3.0], [8270, 98, 3, 1.1], [8300, 12, 4, 1.8], [8308, 1, 6, 2.8], [8320, 9, 3, .9], [8232, -112, 6, 2.6], [8246, -120, 4, 1.3], [8372, 40, 5, 2.4], [8380, 28, 3, 1.2], [8264, -56, 4, 1.5], [8366, -124, 7, 3.2], [8352, -132, 4, 1.4], [8020, -134, 4, 1.6]],
  // buoys: x, y, kind (bell: rings in the swell, lamp: burns at night, spar: a plain stick with a mark on top)
  buoys: [[7868, 118, 'lamp'], [7892, 122, 'lamp'], [8018, 120, 'lamp'], [8044, 122, 'lamp'], [8194, 0, 'lamp'], [8226, -2, 'lamp'], [8315, 91, 'lamp'], [8344, 76, 'lamp'], [8066, -110, 'lamp'], [8094, -112, 'lamp'], [7960, 100, 'spar'], [7950, 62, 'bell'], [8048, 60, 'spar'], [8108, 104, 'spar'], [8100, 40, 'bell'], [8240, 88, 'spar'], [8274, 46, 'spar'], [7960, 8, 'spar'], [8024, 20, 'spar'], [8012, -76, 'bell'], [8150, -80, 'spar'], [8180, -46, 'bell'], [8272, 0, 'spar'], [8284, -54, 'bell']],
  // fishing grounds: x, y, r, name
  grounds: [[7908, 4, 14, 'the Gull Banks'], [7870, -96, 14, 'the Quiet Water'], [8178, -122, 14, 'the Long Shoal'], [8128, 128, 12, 'the Hen and Chickens'], [8368, 0, 13, 'the Edge'], [7990, 74, 10, 'the Smooth']],
  // wrecks: x, y, turn, name, half their length
  wrecks: [[7850, 14, .5, 'the Barley Queen', 8], [7966, -62, -.7, 'the Second Thought', 7], [8128, -62, .2, 'the Merry Widow', 7], [8380, 112, 1.1, 'the ship with no name', 8]],
  // where the great beast rises: x, y, r. Open water, nothing stands within its round
  lair: [8312, -78, 27],
};
// how far it is from a point to a line of points
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
export const alongWay = (x, y, L) => { let m = 1e9; for (let i = 1; i < L.length; i++) m = Math.min(m, seg(x, y, L[i - 1], L[i])); return m; };
// the height of the ground under the open sea: deep water, rocks, the shores. A skiff needs less than -.6, a cutter less than -1.1
const WK = SEA.wrecks.map(([a, b, turn, , l]) => ({ a, b, l, p: [a - Math.cos(turn) * l, b - Math.sin(turn) * l], q: [a + Math.cos(turn) * l, b + Math.sin(turn) * l] })), LK = Object.values(SEA.lands), long = (a, b) => Math.sqrt(a * a + b * b);
export const seaBed = (x, y) => {
  let z = SEA.deep; const hill = (d, r, top) => { if (d < r) z = Math.max(z, top); else if (d < r + 3.4) z = Math.max(z, HIGHZ + (SEA.deep - HIGHZ) * ((d - r) / 3.4) ** .8); };
  for (const q of SEA.rocks) { const r = q[2], u = x - q[0], v = y - q[1]; if (u < r + 4 && u > -r - 4 && v < r + 4 && v > -r - 4) hill(long(u, v), r, HIGHZ + q[3]); }
  for (const w of WK) if (Math.abs(x - w.a) < w.l + 5 && Math.abs(y - w.b) < w.l + 5) hill(seg(x, y, w.p, w.q), 2, HIGHZ + .6);
  for (const q of LK) { const d = (long((x - q[0]) / q[2], (y - q[1]) / q[3]) - 1) * Math.min(q[2], q[3]); if (d < 3.4) hill(d, 0, 1.2); } return z;
};
// ---------- places on the islands: what the server knows of them, and what the people are told ----------
export const SPOTS = Object.fromEntries([
  ['port_hulls', 'hulls', 6000, -10.6, 3, 'the quay of Oarsend, where the boats lie and the harbour keeper has the hut'], ['market_hulls', 'hulls', 5996, 7, 6.4, 'the market of Oarsend, under the ribs of the biggest ship'], ['yard_hulls', 'hulls', 6036.6, -3.4, 3, 'the shipyard of Oarsend, east end of the quay'], ['inn_hulls', 'hulls', 5975.6, 13, 2.2, 'the inn in the overturned ferry, eight hammocks'], ['work_hulls', 'hulls', 5966.4, -6, 3.5, 'the rope walk at the west end of the quay, hemp to twist'], ['rest_hulls', 'hulls', 6030, 24, 4.4, 'the fire on the grass above the town, benches made of oars'], ['fish_hulls', 'hulls', 5951, -21, 2.6, 'the western arm of the bay, quiet, fishing'], ['look_hulls', 'hulls', 6000, 44, 3, 'the figurehead hill, from where one sees every sail'],
  ['port_tithe', 'tithe', 6600, -20.8, 2.8, 'the small quay of Tithe Rock, with the harbour keeper'], ['market_tithe', 'tithe', 6590.4, -17.4, 2.8, 'the scale house of Tithe Rock, where down is weighed and bought'], ['inn_tithe', 'tithe', 6581.4, -5, 2.2, 'the climbers\' house in the lee of the rock, eight beds'], ['work_tithe', 'tithe', 6622, 10, 3.5, 'the lower nests of Tithe Rock, down to gather'], ['hunt_tithe', 'tithe', 6578, 28, 4.5, 'the western ledges, where the rock hawks sit'], ['rest_tithe', 'tithe', 6604, 1, 4.4, 'the sheltered hollow below the first ladder, a fire and a windbreak'], ['fish_tithe', 'tithe', 6626, -14.6, 2.4, 'the flat stones east of the stage, fishing in the surf'], ['lair_tithe', 'tithe', 6601, 43.5, 13, 'the round before the top nest of Tithe Rock'],
  ['port_ebb', 'ebb', 7196, -40.6, 2.8, 'the quay on the sill of the Low Orchard. The keeper there is the tide keeper of the Low Orchard, who knows when the water comes back'], ['market_ebb', 'ebb', 7209.4, -36, 2.8, 'the amber table on the sill, buys amber and sells ropes'], ['inn_ebb', 'ebb', 7179.6, -33, 2.2, 'the house on stilts, eight hammocks'], ['rest_ebb', 'ebb', 7194, -30.4, 4.2, 'the fire on the sill, above the steps into the orchard'], ['work_ebb', 'ebb', 7188, 2, 3.5, 'the fallen stone trees, amber in the breaks. Dry only at low water'], ['hunt_ebb', 'ebb', 7230, 12, 4.5, 'the deep furrow of the orchard, where the shell beasts dig. Dry only at low water'], ['lair_ebb', 'ebb', 7202, 36, 7, 'the oldest tree of the orchard. Dry only at low water'], ['port_coast', 'coast', 3904, 0, 2.6, 'the quay of Lantern Steps, with the harbour keeper'],
  ['wash_ebb', 'ebb', 7170, -40, 2.4, 'the shingle where the sea puts people ashore'],
].map(([k, zone, x, y, r, text]) => [k, { zone, x, y, r, text }]));
// the ones the server knows as places from the start. The others stand in the files under `more`
export const ASKED = /^(port|work|inn|hunt)_|^lair_tithe$/;
// the top nest: middle, height of its floor, how far from the middle its rim begins
export const NEST = [6601, 60.6, 13.35, 3.0];
export const WET = ['work_ebb', 'hunt_ebb', 'lair_ebb']; // these lie under water when the tide is in
// quiet corners where something can lie hidden: x, y, what one sees there
export const HIDE = {
  hulls: [[5947, 10, 'under a small upturned boat'], [5958, 33, 'behind the anchor heap'], [6018, 46, 'a split mast in the grass'], [6050, 6, 'between the old rudders'], [6053.4, -25, 'at the tip of the eastern arm'], [5984, 30, 'in a hold with a broken door']],
  tithe: [[6573, 8, 'a crack in the rock'], [6632, 30, 'behind a fallen stack'], [6624, 50, 'an old nest, empty for years'], [6582, 54, 'under a rope that nobody uses'], [6614, -12, 'behind the drying poles']],
  ebb: [[7152, 6, 'under a leaning stone tree'], [7168, 36, 'in a clam as big as a cart'], [7240, 36, 'a ring of small stones'], [7246, -8, 'a stair that leads nowhere'], [7222, -30, 'under the sill house'], [7204, 14, 'in a hollow trunk']],
};

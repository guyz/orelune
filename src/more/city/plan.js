// Where everything of the new town stands. x runs east, y runs north, houses look south, toward the camera.
// This file holds only numbers and names, so that the page and the tools (tools/check/city_grid.mjs) read the same plan
export const X0 = 58, Y0 = -97, X1 = 214, Y1 = 119, EDGE = 196.5; // the new ground, and how far east people can walk (the page takes x over 200 for another land)
export const TOWN = 1.8, QUAY = .3, G1 = 3.3, G2 = 4.8, WATER = -.38; // heights: the town, the docks, the two terraces of the garden, the river
// players arrive on the west side of the hearth: from there the hearth, the board, the market and three of the gates lie inside the picture
export const HEARTH = { x: 111, y: -2.5 }, SPAWN = { x: 105.9, y: -1.0, r: 1.4 }, RING = { x: 95, y: -4.5, r: 7.8 }, BOARD = { x: 105.6, y: -7.6 };
// the five gates: sign, land, place and turn
export const GATES = []; // the agents' game has five gates to other lands here. In this story one walks
export const GLOW = { ram: [.45, .62, 1], reed: [.45, 1, .5], kiln: [1, .42, .18], moth: [.55, .45, 1], gull: [.25, .9, 1] };
// ---------- heights ----------
// flat places: x0, y0, x1, y1, height. Later ones lie over earlier ones
export const LEVELS = [
  [84, -31, 151, -14, QUAY], [83, -14, 197, 58.5, TOWN], [98, 15.5, 146, 58.5, G1], [103, 36.5, 141, 58.5, G2],
  [83, -40, 151.5, -31, -1.9], [78, -40, 83, 59, -1.6], // deep water at the quay, the canal
];
// pools: x0, y0, x1, y1, height of the ground around
export const POOLS = [[119, 27.5, 132, 33.5, G1], [99.5, 28.5, 105.5, 32, G1]];
// stairs: x0, y0, x1, y1, lower and upper height, and where they climb to: n north, e east, w west
export const RAMPS = [[105, -17.2, 117, -14, QUAY, TOWN, 'n'], [107, 12.3, 115, 15.5, TOWN, G1, 'n'], [107, 33.3, 115, 36.5, G1, G2, 'n'], [150, -17.2, 154, -14, QUAY, TOWN, 'n'], [86, -17.2, 90, -14, QUAY, TOWN, 'n'], [180, -17.2, 184, -14, QUAY, TOWN, 'n'], [94.8, 32, 98, 36, TOWN, G1, 'e'], [146, 23, 149.2, 27, TOWN, G1, 'w'], [138.5, 12.3, 142.5, 15.5, TOWN, G1, 'n'], [129, 33.3, 133, 36.5, G1, G2, 'n'], [122, 57.2, 126, 60.4, G2, 6.3, 'n']];
export const BRIDGES = [{ x: 80.5, y: -2, l: 4.6, w: 3.3, h: .55, z: TOWN, n: 'cg_bridge' }, { x: 80.5, y: 34, l: 3.5, w: 1.35, h: .62, z: TOWN, n: 'canalbridge' }, { x: 80.5, y: 14.5, l: 3.5, w: 1.35, h: .62, z: TOWN, n: 'canalbridge' }, { x: 80.5, y: -24, l: 3.5, w: 1.35, h: .62, z: QUAY, n: 'canalbridge' }];
// landing stages: x of the middle, and how many stretches of four units they reach out from the quay
// the long bridge to the south shore: x, both ends, how high it rises in the middle
export const LONG = { x: 181, y0: -50.8, y1: -30.8, z: .34, h: 1.05 };
export const PIER = [[98, 3], [125, 3], [143, 2]], PIERS = PIER.map(([x, n]) => [x - 1.7, -31.2 - n * 4, x + 1.7, -31]);
// the river: points of its middle and half its width there
export const RIVER = [[222, -41, 9], [180, -41, 9.5], [152, -42, 10], [112, -42, 11], [92, -44, 12], [80, -51, 11], [72, -62, 10], [68, -76, 10], [66, -106, 10]];
// ---------- grounds ----------
// what covers the ground: kind, then a shape. r: rectangle x0 y0 x1 y1, c: round x y radius, l: way, width and points
export const GROUND = [
  // earth and sand
  ['dirt', 'l', 2.4, [57, 14], [60, 15.4], [66, 17], [75, 17]], ['dirt', 'l', 2.2, [66, -22], [71, -24], [77, -24]], ['dirt', 'l', 2.0, [62, -1], [63, -10], [64.5, -17]],
  ['sand', 'r', 152, -29.5, 172, -17], ['dirt', 'l', 2.6, [153, -20], [166, -18.6], [180, -21], [192, -20]], ['dirt', 'l', 3.4, [182, -20.5], [182, -17]],
  ['sand', 'r', 176.2, -9, 194.6, 9.3], ['dirt', 'r', 174, -11.5, 196, -8.5], ['dirt', 'r', 174, 8.8, 196, 13.5],
  ['dirt', 'l', 3.6, [174.6, -1], [174.6, 11], [169.5, 20.5], [160, 25.6], [149, 25.2]], ['dirt', 'l', 3.0, [169.5, 21], [180, 27], [187.4, 36], [182, 44.6], [168, 46.6], [154.6, 45], [150, 36], [149.6, 25]], ['dirt', 'l', 1.6, [187.4, 36], [189, 42]], ['dirt', 'l', 1.6, [154, 45], [150.8, 49]], ['dirt', 'l', 1.6, [160, 25], [160, 30]], ['dirt', 'l', 1.6, [172, 24], [172, 30]], ['dirt', 'l', 1.6, [175, 46], [175, 50]], ['dirt', 'l', 1.6, [161, 46], [161, 49]],
  ['soil', 'r', 163.8, 28.0, 168.4, 32.0], ['soil', 'r', 176.4, 37.0, 183.6, 41.6], ['soil', 'r', 152.6, 38.0, 158.0, 42.4], ['soil', 'r', 163.0, 38.4, 171.0, 43.2], ['soil', 'r', 191.4, 37.6, 195.4, 43.4],
  // the ways of the old town
  ['setts', 'l', 5.4, [57.5, .6], [66, .2], [76, -2]],
  // the docks
  ['setts', 'r', 83.6, -31.3, 151.4, -14], ['flags', 'r', 104.6, -31.3, 117.4, -14], ['flags', 'r', 83.6, -31.3, 151.4, -29.8],
  // the square
  ['flags', 'r', 84.5, -14, 140, 7.2], ['flags', 'r', 97, 7, 125, 12.4], ['flags', 'r', 137, 7, 143.5, 12.4],
  // the craft street
  ['cinder', 'r', 140, -14, 174.6, 2.8], ['setts', 'r', 140, -6.4, 176.4, .8], ['flags', 'r', 140, -14, 141, 2.8],
  // the garden hill
  ['flags', 'r', 107.6, 15.4, 114.4, 33.4], ['brick', 'r', 98.6, 23.4, 146, 26], ['brick', 'r', 97.9, 32.9, 107.6, 35.4], ['brick', 'r', 117.6, 26, 119, 35.4], ['brick', 'r', 132, 26, 133.4, 35.4], ['brick', 'r', 114.4, 33.5, 133.4, 35.4], ['brick', 'r', 139, 15.4, 142, 24], ['flags', 'r', 107.6, 36.4, 114.4, 42], ['flags', 'c', 111, 46, 6.4], ['brick', 'l', 2.4, [117, 46], [124, 47.5], [131, 46.5], [136, 42.5], [131, 39], [120, 39.4], [111, 39.4]], ['brick', 'c', 131, 46.6, 3.0],
  // the canal side
  ['brick', 'r', 75.7, 6.4, 78, 57.5], ['brick', 'r', 83, 1, 86.2, 57.5], ['brick', 'r', 66.4, 33.1, 78, 34.9], ['brick', 'r', 83, 33, 95, 35], ['brick', 'r', 67.6, 7.6, 77, 9.3], ['brick', 'r', 67.6, 18.8, 77, 20.4], ['brick', 'r', 67.6, 38.2, 77, 39.8], ['brick', 'r', 67.6, 48.2, 77, 49.8], ['brick', 'r', 84, 20.4, 96, 22], ['brick', 'r', 84, 41.6, 96, 43.2],
];
// rounds of paving that lie in rings: x, y, radius
export const ROUNDS = [[111, -2.5, 9.2], [95, -4.5, 6.6], [111, 46, 6.4], [111, -22.4, 4.6]];
// ---------- houses ----------
// what a house takes on the ground (width, depth, how far that lies from its middle) and its height
export const SIZE = { houseA: [7.3, 5.4, 0, 10.7], houseB: [7.4, 5.2, 0, 10.6], houseC: [6.4, 5.4, 0, 11.1], houseD: [7.6, 5.4, 0, 11.5], hcot1: [6.2, 4.2, 0, 6.4], hhull: [9, 4.8, 0, 5.2], hloft: [4.8, 5.2, -.4, 8.8], hmast: [7.2, 4.8, 0, 10], fishhall: [8.8, 5.2, 0, 4.9], cotA: [6.2, 4.6, 0, 7.1], cotB: [6.3, 4.8, 0, 6.7], cotC: [6.1, 4.6, 0, 8.1], cotD: [6.2, 4.6, 0, 6.8], bakehouse: [6.6, 4.6, 0, 6], cg_tower: [3.6, 3.6, 0, 10.6] };
// model, x, y, size, colours of the roof, the plaster and the stone (see TONES in build.js)
export const HOUSES = [
  ['houseB', 90.7, 9.9, 1.12, 'inn'], ['houseD', 131.6, 9.9, 1.12, 'store'], ['cg_tower', 142.6, 5.2, 1, ''],
  // docks
  ['hhull', 97.0, -18.6, 1, ''], ['fishhall', 124.6, -18.4, 1, ''], ['hmast', 135.0, -18.4, 1, ''], ['hloft', 144.6, -18.6, 1, ''], ['hcot1', 160.6, -18.0, 1, ''],
  // craft street
  ['houseC', 150.0, 5.8, 1, 'smith'], ['bakehouse', 158.6, 5.6, 1.08, ''], ['houseA', 167.8, 5.8, 1, 'craft'],
  // canal side
  ['houseA', 71.6, 12.6, .96, 'slate1'], ['houseC', 71.6, 23.8, 1, 'slate2'], ['hloft', 73.3, 43.4, .88, 'slate3'] /* narrow: the gate of dusk at (66, 45) needs its room */, ['houseB', 71.6, 53.4, .92, 'slate1'], ['houseC', 91.4, 25.4, .96, 'slate3'], ['houseB', 91.4, 46.6, .96, 'slate2'],
  // orchards
  ['cotB', 156.8, 19.0, 1, 'thatch'], ['cotA', 183.4, 19.2, 1, 'thatch'], ['cotD', 160.0, 33.0, 1, 'moss'], ['cotB', 172.4, 33.0, 1, 'thatch'], ['cotC', 192.0, 30.0, .96, 'moss'], ['cotA', 189.6, 46.6, 1, 'thatch'], ['cotD', 175.4, 53.0, 1, 'moss'], ['cotB', 160.8, 52.0, 1, 'thatch'], ['cotC', 150.8, 51.6, .92, 'moss'],
];
// colours of the roofs on the map, by tone or by model
export const ROOF = { inn: '#b0583f', store: '#d39a42', smith: '#6f4a42', craft: '#93603d', slate1: '#5b668f', slate2: '#4d7090', slate3: '#6d678a', thatch: '#c09a5c', moss: '#76854f', cg_tower: '#b0483c', hhull: '#565b68', fishhall: '#6d7f92', hmast: '#4f9a86', hloft: '#66758a', hcot1: '#6d7f92', bakehouse: '#c09a5c' };
// where smoke leaves the houses: x and y from the middle of the house, and the height above its floor
export const SMOKE = { houseA: [1.5, 1.3, 10.8], houseB: [3.5, 2.2, 9.6], houseC: [-1.3, 1.7, 10.8], houseD: [-1, .7, 10.4], bakehouse: [2.2, .7, 6.4], cotA: [2.05, .85, 6.5], cotB: [-2.05, .55, 6.2], cotC: [1.45, 1.1, 7.6], cotD: [-1.95, -1.35, 6.2] };
// the stalls of the market: goods and where on the ring they stand, in degrees
export const STALLS = [['bread', 52], ['medicine', 98.5], ['cloth', 124], ['herbs', 149.5], ['lamps', -3], ['furs', -33], ['fish', -85], ['ore', -115], ['blades', -145]];

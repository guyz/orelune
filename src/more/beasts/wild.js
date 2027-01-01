// The smaller kin and where they live. at: for each land [health, harm, experience, chance of a flask], a little under the grown creature of that land, as in foes.js, foes_climb.js and foes_wilds.js
export const BACK = 200; // seconds until a slain pack is back
export const KIN = {
  stray: { name: 'Stray Hound', like: 'hound', coat: 'rust', size: .8, sp: 5.0, aggro: 8, tough: 0, at: { land: [24, 7, 10, .08], rise: [36, 10, 14, .08], flats: [76, 27, 16, .06] } },
  toad: { name: 'Ditch Toad', like: 'mudback', coat: 'moss', size: .55, sp: 1.6, aggro: 5.2, tough: 3, at: { land: [74, 13, 27, .16], fen: [165, 25, 38, .14] } },
  tup: { name: 'Meadow Tup', like: 'ram', size: .78, sp: 2.6, aggro: 5, tough: 3, at: { land: [72, 13, 26, .16], rise: [100, 16, 28, .16] } },
  stilt: { name: 'Bank Stilt', like: 'strider', coat: 'bone', size: .72, sp: 2.6, aggro: 4.7, tough: 1, at: { fen: [150, 31, 33, .12], flats: [160, 31, 36, .12] } },
};
const pack = (id, z, x, y, ...who) => ({ id, z, x, y, who });
// x and y are those of the whole world. Places were looked over with tools/check/more_beasts_grounds.mjs: open ground, far from people, chests, hidden things, lairs and the notes of the board
export const PACKS = [
  // the valley: the ditch strip south of the road, the west wood, the north meadows, the far end of the east lanes
  pack('ditch', 'land', 54, -42, ['toad', 0, 0], ['toad', 2.8, 1.6]), pack('strip', 'land', 68, -49, ['stray', 0, 0], ['stray', 1.8, 1.2], ['stray', -1.6, 1.6]), pack('culvert', 'land', 41, -50, ['toad', 0, 0], ['stray', 2.6, 1.2], ['stray', -2.4, 1]),
  pack('westwood', 'land', -40, -22, ['stray', 0, 0], ['stray', -2, 1.4], ['fox', 1.8, -1.4]), pack('northwood', 'land', -54, 49, ['gloam', 0, 0], ['gloam', 2.2, 1], ['stray', -2, -1.2]), pack('topmeadow', 'land', -67, 43, ['tup', 0, 0], ['tup', 3, -1.4]), pack('lowmeadow', 'land', -37, 49, ['tup', 0, 0], ['tup', 2.8, 1.6]), pack('lane', 'land', 52, 45, ['stray', 0, 0], ['stray', -2, 1], ['stray', .6, 2.2]),
  // Hollin Heights: below the wall
  pack('fold', 'rise', 566, 23, ['tup', 0, 0], ['tup', 2.6, 1.6]), pack('scree', 'rise', 584, 33, ['stray', 0, 0], ['stray', 2, 1], ['stray', -1.8, 1.2]), pack('bank', 'rise', 572, 48, ['tup', 0, 0], ['stray', 2.4, 1]), pack('wallfoot', 'rise', 632, 34, ['stray', 0, 0], ['stray', -2, 1.2]),
  // Sallowfen: the open shallows in the middle
  pack('pool', 'fen', 1206, 2, ['toad', 0, 0], ['toad', 2.8, 1.2]), pack('reeds', 'fen', 1230, 8, ['stilt', 0, 0], ['stilt', -2.8, 1]), pack('mere', 'fen', 1191, -4, ['stilt', 0, 0], ['toad', 2.6, -1]),
  // the Kiln Flats: the sands between the kilns
  pack('sand', 'flats', 1803, 8, ['stray', 0, 0], ['stray', 2, 1], ['stray', -2, 1.2]), pack('pan', 'flats', 1748, -25, ['stilt', 0, 0], ['stilt', 2.8, 1.2]), pack('track', 'flats', 1778, -10, ['stray', 0, 0], ['stray', 2, -1], ['stray', -1.8, -1.2]), pack('eastpan', 'flats', 1856, 50, ['stilt', 0, 0], ['stilt', -2.6, 1.4]), pack('northsand', 'flats', 1844, 56, ['stray', 0, 0], ['stray', 2, 1]),
];

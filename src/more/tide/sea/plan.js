// Harbours, boats and ways over the water. Only numbers and names, so that the page and the server read the same plan.
// x runs east, y runs north. A turn of 0 looks south (toward the camera), PI / 2 looks east. All places are places of the world, the land follows from x
import { SEA, WATER, TIDE, waterZ } from '../lands/sea_plan.js';
export { WATER, TIDE, waterZ };
const PI = Math.PI, E = PI / 2, S = 0, N = PI, W = -PI / 2;
// the eight colours of a boat: its stripe, its flag and the mark in its sail
export const COLOURS = ['#a83c36', '#2f7f86', '#d79a2f', '#3f5aa6', '#5f8a45', '#7a4b8c', '#d6d2c2', '#33383f'], NAMES9 = ['madder red', 'river blue', 'honey', 'deep blue', 'moss', 'plum', 'chalk', 'tar'];
// ---------- boats ----------
// len, beam: of the hull. draft: how much water it needs. top: speed with a good wind, turn: how fast it comes round, slow: how long it takes to gather way (seconds)
// floor: height of the deck over the waterline. helm: end of the tiller or middle of the wheel. mast: where it stands (y), sails: what is set and what is rolled up at it. boom: where it hangs and how long it is
// seats: people on deck, the first one steers. [x, y, z, turn, what they do]: x to the left hand of somebody who looks to the bow, y toward the stern, bow at -y.
//   Whoever stands has the feet there (z: the deck), whoever sits has the seat there (z: height of the board). turn: against the boat, 0 looks to the bow
// stow: places for goods on deck [x, y, z, turn]. lamps: lanterns [x, y, z]. board: the name at the bow [y, length, height, z, half width there]
export const KINDS = {
  skiff: { word: 'skiff', len: 5.4, beam: 1.75, draft: .5, top: 7.4, turn: 1.25, slow: 1.5, heel: .20, tall: 5.2, room: 2, floor: .15, swap: 1, helm: [0, 1.55, .82, 'tiller'], pin: [0, 2.80], mast: -.95, sails: [['s_skiff', 'f_skiff', -.95]], boom: [1.42, 2.4],
    seats: [[.40, 1.62, .40, -.62, 'tiller'], [.24, .35, .40, -.12, 'sheet']], stow: [[0, -.30, .15, .2], [.02, -1.55, .15, 1.4]], lamps: [[0, -2.52, 1.1]] },
  cutter: { word: 'cutter', len: 8.6, beam: 2.75, draft: .9, top: 8.6, turn: .85, slow: 2.6, heel: .16, tall: 8.4, room: 6, floor: .62, helm: [0, 3.02, 2.58, 'wheel', .60], mast: -.95, sails: [['s_cutter', 'f_cutter', -.95], ['j_cutter', 'k_cutter', -.95, 1]], boom: [2.32, 4.55],
    seats: [[0, 3.52, .62, 0, 'wheel'], [.95, .55, .62, .25, 'sheet'], [-.44, 1.98, 1.08, -1.05, 'sit'], [.44, 2.02, 1.08, 1.05, 'sit'], [-.88, -1.75, .62, -.9, 'rail'], [.05, -2.35, .62, .1, 'bow']], stow: [[-.28, .02, .22, .1], [.30, .62, .22, 1.7], [.28, -.22, .22, 3], [-.30, .72, .22, .8]], lamps: [[0, 4.14, 1.5], [.16, -4.02, 1.4]] },
  barge: { word: 'river barge', len: 10.8, beam: 3.1, draft: .7, top: 5.2, turn: .5, slow: 3.6, heel: .05, tall: 6.4, room: 10, floor: .42, helm: [0, 4.15, 2.22, 'tiller'], pin: [0, 5.50], mast: -1.9, sails: [['s_barge', 'f_barge', -1.9]], boom: [2.3, 4.9],
    seats: [[.62, 4.30, .42, -.62, 'tiller'], [-1.12, 2.35, .68, .32, 'sit'], [1.12, 2.2, .68, -.32, 'sit'], [-1.12, 1.35, .68, .4, 'sit'], [1.12, 1.2, .68, -.3, 'sit'], [-1.12, .35, .68, .25, 'sit'], [1.12, .2, .68, -.4, 'sit'], [-1.05, -1.4, .42, -.9, 'rail'], [1.05, -1.5, .42, .9, 'rail'], [-.2, -4.15, .42, -.1, 'bow']], stow: [[-.40, 2.3, .16, .1], [.40, 1.5, .16, 1.7], [-.36, .6, .16, 3], [.38, -.3, .16, .8]], lamps: [[.52, 5.12, 1.3], [0, -5.02, 1.5]] },
  ferry: { word: 'ferry', len: 9.6, beam: 3.1, draft: .8, top: 6.4, turn: .6, slow: 3.0, heel: .09, tall: 7.6, room: 10, floor: .52, helm: [0, 3.42, 2.48, 'wheel', .60], mast: -1.7, sails: [['s_ferry', 'f_ferry', -1.7], ['m_ferry', 'n_ferry', 1.85], ['j_ferry', 'k_ferry', -1.7, 1]], boom: [2.45, 3.15],
    seats: [[0, 3.96, .52, 0, 'wheel'], [-1.06, .95, .84, .85, 'sit'], [1.06, -.05, .84, -.85, 'sit'], [-1.06, .05, .84, .95, 'sit'], [1.06, .95, .84, -.75, 'sit'], [-1.06, -.9, .84, .7, 'sit'], [1.06, -1.0, .84, -.95, 'sit'], [-1.02, -2.5, .52, -.9, 'rail'], [1.05, 1.75, .52, .9, 'rail'], [-.42, -2.95, .52, -.1, 'bow']], stow: [[.05, -.55, .72, 1.6], [-.55, 2.55, .52, .3]], lamps: [[0, 4.58, 1.5], [.14, -4.46, 1.5]] },
  tideboat: { word: 'tide boat', len: 8.2, beam: 2.9, draft: .6, top: 6.2, turn: .7, slow: 2.6, heel: .1, tall: 6.8, room: 8, floor: .40, helm: [0, 2.95, 2.14, 'tiller'], pin: [0, 4.20], mast: -1.2, sails: [['s_tideboat', 'f_tideboat', -1.2]], boom: [1.9, 3.1],
    seats: [[.56, 3.10, .40, -.62, 'tiller'], [-1.10, 1.55, .64, 1.25, 'sit'], [-1.10, .60, .64, 1.4, 'sit'], [.35, 1.7, .40, .3, 'stand'], [-1.10, -.35, .64, 1.2, 'sit'], [-1.0, -1.5, .40, -.9, 'rail'], [.95, -1.35, .40, .9, 'rail'], [-.55, -2.75, .40, -.2, 'bow']], stow: [[.05, .45, .58, 1.6], [.45, -.75, .40, .4]], lamps: [[.48, 3.9, 1.3], [0, -3.84, 1.4]] },
};
// ---------- harbours ----------
// quay: free ground where people come ashore. keeper: the harbour keeper, hut: the hut, its door looks south. line: where the barge, the ferry or the tide boat lie, line2: the place of the second one where two of them call. jetty: x, from y, to y, half its width
export const PORTS = {
  land: { name: 'Mistwater', zone: 'land', quay: [111, -28.4, 3], keeper: [113.3, -27.4, S], hut: [115.7, -27.2, S], line: [111.2, -33.4, E],
    berths: [[89.2, -33.0, W], [94.5, -38.8, S], [101.5, -38.8, S], [121.5, -38.8, S], [128.5, -38.8, S], [139.5, -36.6, S], [146.5, -36.6, S]], slips: [[159.7, -27.2, S], [163.5, -27.2, S], [155.9, -27.2, S]], jetty: [], crane: [] },
  coast: { name: 'Lantern Steps', zone: 'coast', quay: [3904, -.4, 2.6], keeper: [3893.5, .3, S], hut: [3896.4, 1.0, S], line: [3899.6, -4.4, E], line2: { ferry: [3886.9, -4.4, E] },
    berths: [[3916.8, -4.2, E], [3916.8, -4.2, E], [3910.3, -11.6, S], [3923.1, -7, S], [3923.1, -16.2, S], [3926.4, -26.6, E], [3916.2, -26.6, E]], slips: [[3876.2, -1.8, S], [3871.8, -1.8, S], [3867.4, -1.8, S]], jetty: [[3907, -2, -16.6, 1.35]], crane: [] },
  hulls: { name: 'Oarsend', zone: 'hulls', quay: [6000, -11.2, 3], keeper: [6004.4, -10.0, S], hut: [6006.8, -9.4, S], line: [6000, -16.4, E], line2: { tideboat: [5970.6, -16.4, W] },
    berths: [[5985.5, -21.8, S], [5978.5, -21.8, S], [6014.5, -21.8, S], [6021.5, -21.8, S], [5985.5, -32.8, S], [5978.5, -32.8, S], [6014.5, -32.8, S], [6021.5, -32.8, S]], slips: [[6037.4, -11.4, S], [6041.8, -14.2, S], [6046.2, -17.0, S]], jetty: [[5982, -14, -36, 1.6], [6018, -14, -36, 1.6]], crane: [6010.8, -11.6] },
  tithe: { name: 'Tithe Rock', zone: 'tithe', quay: [6600, -21.6, 2.6], keeper: [6604.0, -20.6, S], hut: [6606.4, -20.2, S], line: [6600, -26.4, E],
    berths: [[6592.6, -33.4, S], [6585.6, -33.4, S], [6607.4, -33.4, S], [6614.4, -33.4, S], [6592.6, -44.0, S], [6585.6, -44.0, S], [6607.4, -44.0, S], [6614.4, -44.0, S]], slips: [], jetty: [[6589.1, -24, -46.6, 1.5], [6610.9, -24, -46.6, 1.5]], crane: [6595.4, -21.6] },
  ebb: { name: 'the Low Orchard', zone: 'ebb', quay: [7196, -41.4, 2.6], keeper: [7200.4, -40.4, S], hut: [7202.8, -39.8, S], line: [7196, -46.4, E],
    berths: [[7185.5, -52.4, S], [7178.5, -52.4, S], [7207.5, -52.4, S], [7214.5, -52.4, S], [7222.4, -46.2, E], [7178.5, -63.0, S], [7185.5, -63.0, S], [7207.5, -63.0, S], [7214.5, -63.0, S]], slips: [], jetty: [[7182, -44, -66, 1.5], [7211, -44, -66, 1.5]], crane: [7190.4, -41.8] },
};
for (const k in PORTS) PORTS[k].mouth = SEA.ports[k];
// the ways between the harbours, free of rocks: SEAWAYS.land.hulls is a list of points from the mouth of Mistwater to that of Oarsend
export const SEAWAYS = {}; for (const k in SEA.ways) { const [a, b] = k.split('>'); (SEAWAYS[a] ||= {})[b] = SEA.ways[k]; (SEAWAYS[b] ||= {})[a] = [...SEA.ways[k]].reverse(); }
export const portOf = zone => PORTS[zone] ? zone : null;

// The places of the new town as people and the server know them: x, y, radius and one line of words. No imports of the page here, so that the tools can read it
const c = Math.cos, s = Math.sin, r2 = v => +v.toFixed(2);
import { laneAt } from './lanes.js';
export const PLACES = {
  // the old names, at their new places
  square: [111.6, -9.2, 3.8, 'the great square of Mistwater, in front of the Hearth, where every traveller arrives'],
  market: [95, -4.5, 5.6, 'the market in the west of the great square, nine stalls in a ring around a pink tree'],
  store: [131.4, 4.0, 2.4, 'the storehouse with the golden roof on the great square. Pella buys and sells there, hires nobody'],
  inn: [87.2, 3.0, 2.2, 'the inn with the red roof on the great square, eight beds'],
  landing: [111, -28.2, 3.2, 'the quay of the river docks, with three landing stages. People fish here'],
  watch: [141.0, .4, 2.0, 'the watch tower between the great square and the craft street, with the town chest'],
  smithy: [150, -1.8, 2.4, 'the smithy in the craft street, forge and anvils under the open sky'],
  bakery: [158.8, -1.0, 2.4, 'the bakehouse in the craft street, with its round oven'],
  // the new ones
  hearth: [116.4, -5.6, 2.4, 'the steps of the Hearth, the great fire of the square. People sit there and wait for one another'],
  plaza: [129, -5.8, 4.2, 'the quiet east half of the great square, benches under three trees'],
  docks: [104, -26.4, 3.0, 'the river docks, with boats, a crane, a fish hall and an inn made of an upturned ship'],
  boatyard: [163.4, -21.8, 2.4, 'the boat yard on the sand, a new hull on its stocks'],
  shore: [181, -26.4, 3.0, 'the reedy shore east of the boat yard, quiet water'],
  craft: [166, -3.2, 2.8, 'the craft street, with the glass kiln, the joiners and the dyers'],
  yard: [184.6, .4, 4.6, 'the training yard at the end of the craft street, dummies, a ring to spar in and seats to watch from'],
  garden: [111, 29.6, 3.2, 'the lower garden on the hill, two lily pools and beds of flowers'],
  pavilion: [111, 40.4, 2.6, 'the bell pavilion at the top of the garden hill, pink trees and a wide view'],
  canal: [85.0, 31.4, 2.2, 'the canal side, slate roofs, willows and small bridges'],
  orchard: [174, 24.2, 2.6, 'the orchards in the north east, thatched cottages, fruit trees and beds of vegetables'],
  oldsquare: [0, -2.2, 3.6, 'the old square on the west bank, where Mistwater began'],
  ferry: [-10.2, -22.4, 2.6, 'the old ferry landing on the west bank, a quiet place to fish'],
};
// ---------- the names of the districts, on the screen and on the map ----------
export const area = (x, y) => x < 58 ? null : (y > 57 || y < -48) && laneAt(x, y) || ( y < -14 ? x < 84 ? 'River Bank' : x < 151.5 ? 'The Docks' : x < 173 ? 'The Boat Yard' : 'Reed Shore' : x < 84 ? y < 5 ? 'Lantern Way' : 'Canal Side' : y < 14.5 ? x > 175 ? 'Training Yard' : x > 140 ? 'Craft Street' : Math.hypot(x - 95, y + 4.5) < 8.6 ? 'The Market' : y > 9 && x < 97 ? 'Canal Side' : 'Great Square' : x < 98 ? 'Canal Side' : x < 146 ? 'Garden Hill' : 'The Orchards');
export const TAGS = [['Great Square', 112, -11.4], ['The Docks', 111, -28], ['Craft Street', 161, -9.6], ['Training Yard', 181, 8.6], ['Garden Hill', 121, 38], ['Canal Side', 80, 41], ['The Orchards', 172, 37], ['The Boat Yard', 162, -22], ['Thistle Rise', 142, 70], ['Kite Row', 116, 89], ['Farbank', 138, -63]];

// The islands on the painted map of the sea: names, where their lanterns hang, and where she herself is drawn. They appear when she has a boat
import { SEA, SREGIONS, SSPOT } from '../../pictures.js';
import { NAMES } from '../../story.js';
export function onmap() {
  Object.assign(NAMES, { hulls: 'Oarsend', tithe: 'Tithe Rock', ebb: 'The Low Orchard', sea: 'The Open Sea' }); if (SEA.hulls) return;
  Object.assign(SEA, { hulls: [300, 884, 70, 50], tithe: [540, 930, 70, 60], ebb: [890, 952, 80, 50], sea: [590, 900, 900, 160] }); Object.assign(SSPOT, { td_hulls: [300, 884], td_tithe: [540, 930], td_ebb: [890, 952] });
  SREGIONS.push(['hulls', 'Oarsend', 300, 944, 20, 1], ['tithe', 'Tithe Rock', 540, 990, 20, 1], ['ebb', 'The Low Orchard', 890, 1012, 20, 1]);
}

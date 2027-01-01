// Brings the models of the cold night, each only once. Phones take the lighter copies
import { pack } from '../../../load.js';
const path = n => 'more/cold_unlit_' + n; let small = null, all = null;
export const bits = () => small ||= pack(path('bits')).catch(e => { small = null; throw e; });
export const load = () => all ||= Promise.all([...['snuff', 'taper', 'bellows', 'curfew'].map(k => pack(path(k))), bits()]).then(([a, b, c, d, bits]) => ({ snuff: a.snuff, taper: b.taper, bellows: c.bellows, curfew: d.curfew, bits })).catch(e => { all = null; throw e; });

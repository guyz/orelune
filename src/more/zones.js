// Where the places of the longer journey lie on the long line of x: from, to, name. The numbers are those of the agents' game, so that its walking grids and spots fit without change.
export const ZONES = [[4400, 4800, 'den'], [4800, 5400, 'theatre'], [5700, 6300, 'hulls'], [6300, 6900, 'tithe'], [6900, 7500, 'ebb'], [7500, 8970, 'sea'], [8970, 9600, 'cave']];
export const zoneMore = x => { if (x < 4400) return null; for (const [a, b, z] of ZONES) if (x >= a && x < b) return z; return null; };
export const NAME = { den: 'The Drowned Hall', theatre: 'The Silk Theatre', hulls: 'Oarsend', tithe: 'Tithe Rock', ebb: 'The Low Orchard', sea: 'The Open Sea', cave: 'A Small Cave' };

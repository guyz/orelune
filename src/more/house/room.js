// The last bay on the indoor map. The floor, daylight, fire, camera and door
// use the same room builder as the inn and Grandmother's house.
export const X = 3660, Y = 34;
export function room(home) {
  return {
    name: 'Your house', at: [60, Y], w: 12, d: 8, h: 3.7, door: 0, mood: 'in_warm', stand: {},
    floor: ['inOak1', 'inOak2'], side: 'inSideV', corn: 'inCorn', sill: 'inSillV', step: 'inStepV',
    back: [['inBedW', 4], ['inWall1', 4], ['inBed2', 4]],
    get go() { const { x, y } = home.door; return ['land', x, y]; },
    furnish(k, day, glow, firelight) {
      const { put, box, lamp, fire, B } = k;
      put('inHearth', 0, B);
      box(0, B - .75, 3.6, 1.5);
      fire(0, B - .62, .22, .85);
      lamp(0, B - 1.5, 1.2, 7.5, 1.25, firelight);
      glow(k, 0, 1.35, 3, .20);
      put('inRugA', 0, 1.1);
      put('inWoodP', -2.48, B - .02, { s: .62 });
      box(-2.48, B - .2, 1.25, .5);
      put('inRocker', -2.2, 1.65, { r: .68 });
      box(-2.2, 1.65, .9, 1.05);

      put('inBed', -4.76, 2.2);
      box(-4.76, 2.2, 1.95, 2.8);
      put('inNight', -3.46, B - .42);
      box(-3.46, B - .42, .62, .62);
      put('inRugB', -4.27, -.28, { s: .83 });
      put('inBLamp', -3.35, B, { z: 3.35 });
      lamp(-3.35, B - 1.1, 2.48, 5, .85);
      day(k, -4.9, .66);
      put('inTableR', -3.55, -2.58, { s: .9 });
      box(-3.55, -2.58, 1.3, 1.3);
      lamp(-3.55, -2.58, 1.4, 4.5, .78);
      for (const sign of [-1, 1]) put('inChairC', -3.55 + sign * 1.03, -2.57, { r: -sign * 1.48, c: .26 });

      put('inBenchS', 3.78, B - .55, { sx: 1.52 });
      box(3.78, B - .55, 2.55, .48);
      put('inBLamp', 5.33, B, { z: 3.35 });
      lamp(4.55, B - 1.25, 2.32, 5, .98);
      glow(k, 4.55, 2.62, 1.7, .11);
      put('inTrunk', 4.6, -.04, { r: -.14 });
      box(4.6, -.04, 1.74, .95);
      put('inRugG', 4.12, -1.1, { s: .86 });
      put('inWash', 5.52, -2.95, { r: -1.46 });
      box(5.52, -2.95, .65, 1.0);
    },
  };
}

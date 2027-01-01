// The ground of the six caves, for the server (where somebody can walk) and for the page (what is built there). Everything is counted from the middle of the cave, +y is north.
// floor: rounded strips [x0, y0, x1, y1, r] and halls [x, y, rx, ry]. not: what stands in the way, the same two ways. ways: where one comes in and goes out
export const STEP = 60, FIRST = 9000, mid = n => FIRST + STEP * (n - 1), caveAt = x => x < 8970 ? 0 : Math.floor((x - 8970) / STEP) + 1;
export const CAVES = {
  1: { floor: [[0, -21, 1, -11, 2], [0, 0, 10.5, 9], [9, 5, 13.5, 7, 3], [-10, -2, 4.2, 3.6]], not: [[-1, 3, 4.6, 3.4], [6.2, -5.4, .9, .8], [-6.4, 5.6, 1.1, 1]], ways: [[0, -20, 0]] },
  2: { floor: [[-25, -8, -14, -4, 2.3], [-14, -4, -6, 2, 2.5], [0, 3, 7, 5.6], [6, 1, 15, -4, 2.4], [15, -4, 25, 3, 2.3]], not: [[-1.4, 3.4, 1.7, 1.5], [3.6, 6, .8, .8]], ways: [[-24, -7.6, 1.57], [24, 2.4, -1.57]] },
  3: { floor: [[0, -22, 0, -10, 1.9], [0, 1, 12, 10.5]], not: [[0, 3, 2, 1.7], [-6.4, -1.6, .9, .8], [6, -2.4, .8, .7], [-5.4, 7, 1, .9], [6.8, 5.4, 1.1, 1], [2.8, -5.6, .5, .5]], ways: [[0, -21, 0]] },
  4: { floor: [[-6, -22, -6, -12, 2.2], [-3, -6, 9.5, 7], [-4, 5, 10, 8.4]], not: [[-1.8, 1.2, 2.2, 8.6, 2.2], [-9.6, -3, 1, .9], [8, -8, 3.6, 4]], ways: [[-6, -21, 0]] },
  5: { floor: [[0, -22, 0, -11, 1.8], [0, 0, 12, 11.2], [-12, 5, 4.4, 3.8]], not: [[0, 2.4, 2.7, 2.3], [7, -4.4, 1, .9], [-6.6, -4, .8, .7], [7.4, 6.4, 1.2, 1.1]], ways: [[0, -21, 0]] },
  6: { floor: [[0, -20, 0, -9, 1.7], [-11, -2, 11, -2, 6.4], [-11, 3, 11, 3, 5.6]], not: [[-9, -3.6, .75, .75], [-3, -3.6, .75, .75], [3, -3.6, .75, .75], [9, -3.6, .75, .75], [-9, 3, .75, .75], [-3, 3, .75, .75], [3, 3, .75, .75], [9, 3, .75, .75]], ways: [[0, -19, 0]] },
};
const inn = (s, x, y, m) => { if (s.length === 4) { const a = (x - s[0]) / (s[2] + m), b = (y - s[1]) / (s[3] + m); return a * a + b * b < 1; } const dx = s[2] - s[0], dy = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - s[0] - dx * t, y - s[1] - dy * t) < s[4] + m; };
// is this ground of the cave, m steps away from its walls. The point counts from the middle
export const inside = (n, x, y, m = 0) => { const c = CAVES[n]; return !!c && c.floor.some(s => inn(s, x, y, -m)) && !c.not.some(s => inn(s, x, y, m)); };
export const ground = (n, x, y, m = 0) => CAVES[n]?.floor.some(s => inn(s, x, y, -m)); // without what stands on it
// the net for the server: half steps, 112 by 112

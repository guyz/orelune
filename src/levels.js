// How hard the journey is. All numbers stand here; game.js and foes.js read them through G.level. The choice is kept in the journey (save.mode) and can be changed at any time.
//   hurt   what a blow takes from her                 foe   how much a creature withstands (a blow is divided by it, so a change also counts for those already awake)
//   pace   how soon a creature strikes again          pack  how many more (or fewer) of them strike at the same time
//   light  what a skill costs                         heal  what a flask gives back
export const LEVELS = [
  { id: 'story', name: 'Story', text: 'For the tale and the road. Blows are light, creatures are patient, and the lantern lasts long.', hurt: .5, foe: .72, pace: .75, pack: -1, light: .7, heal: 1.25 },
  { id: 'warden', name: 'Warden', text: 'The way it was meant. Watch the ground, roll in time and keep an eye on the light.', hurt: 1, foe: 1, pace: 1, pack: 0, light: 1, heal: 1 },
  { id: 'night', name: 'Long Night', text: 'For those who know the road. Blows are heavy, creatures come together, and light is dear.', hurt: 1.5, foe: 1.3, pace: 1.3, pack: 1, light: 1.15, heal: .9 },
];
const BY = Object.fromEntries(LEVELS.map(l => [l.id, l]));
export const levelOf = s => BY[s?.mode] || BY.warden;
export function levels(G) {
  G.levels = LEVELS; Object.defineProperty(G, 'level', { configurable: true, get: () => levelOf(G.save) });
  G.setLevel = id => { if (!BY[id] || !G.save) return false; G.save.mode = id; G.store?.(); return true; };
}

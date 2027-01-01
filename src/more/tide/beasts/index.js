// The two great beasts of The Tide. Everything the agents' game asked its server is decided here, in the page.
//   const f = await hen(G, part);  f.done = won => {};  await f.start();  f.tick(dt) in every picture;  f.stop() gives everything back, at any moment
// hen.js, hen_body.js, hen_fight.js, clash/: the hunt on the round before the top nest. reef.js, reef_body.js, reef_rules.js, water.js: the fight on the open sea. birds.js, voice.js, snd/: for both
// Both can be made before she is close: the beast is there and breathes, and the fight begins when she comes near it
import { HenFight } from './hen_host.js';
import { ReefFight } from './reef_host.js';
export const hen = async (G, part) => new HenFight(G, part);
export const reef = async (G, part) => new ReefFight(G, part);
// how far away she is when the beast is fetched
export const CALL = { hen: 30, reef: 64 };

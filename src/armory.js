// Every weapon of the game: seven kinds, five of each. The model of a weapon is <kind>_<id> in assets/weapons_*.bin.
// atk adds to attack; gift is one thing the weapon does (see armory_gifts.js). look is what the maker of the model builds. at: where Ara gets it.
import { UNIW } from './uniques.js';
export const KINDS = {
  staff: { name: 'Lantern staff', short: 'Staff', about: 'Long reach and heavy blows. The lantern on its crook feeds every skill.' },
  blades: { name: 'Twin blades', short: 'Blades', about: 'Five fast cuts. Every hit gives back more light.' },
  bow: { name: 'Bow', short: 'Bow', about: 'Tap for a fast arrow, hold to draw.' },
  shield: { name: 'Sword and shield', short: 'Shield', about: 'Tap to strike, up to three blows in a row. Hold to raise the shield. A blow caught at the last moment staggers the one who struck.' },
  great: { name: 'Great weapon', short: 'Great', about: 'Three slow blows that nothing small survives. Hold the last one to load it.' },
  chain: { name: 'Chain lantern', short: 'Chain', about: 'An iron fire basket on a chain. It circles, it reaches far, and it sets things alight.' },
  glaive: { name: 'Glaive', short: 'Glaive', about: 'A long blade on a long pole. It keeps a crowd away, and it carries you through the air.' },
};
const W = (kind, id, name, atk, gift, at, look, text, price) => ({ kind, id, name, atk, gift, at, look, text, price });
export const WEAPONS = [
  W('staff', 'warden', "Warden's Staff", 0, null, 'start', 'Bent ash wood with real grain and knots, worn smooth at the grip, a crook with a forged iron collar, brass rings with engraved lines, oiled leather wrap with cord, an iron-shod foot; the red cloth lantern on a forged hook', 'Your grandmother carried it. The grip is worn to somebody else\'s hand.'),
  W('staff', 'ram', 'Ram Crook', 3, 'daze', { ch: 'any', from: 'master' }, 'Dark mountain oak that ends in a real curled ram horn with ridges, wool cord, small bronze bells, horn end caps', 'Shepherds on Hollin use the horn for sheep and for other things.', 220),
  W('staff', 'choir', 'Choir Crozier', 6, 'ring', { ch: 'wilds', from: 'chest', zone: 'choir' }, 'Silver-green drowned metal with pointed tracery like a church window inside the crook, a small bell in it, barnacles and a rope of dried weed low on the pole', 'It still rings under water.'),
  W('staff', 'kiln', "Glassmaker's Rod", 8, 'burn', { ch: 'wilds', from: 'shop' }, 'A long blackened blowing iron with a head of twisted amber glass ribbons that glow inside, copper sleeves, scorched leather', 'Orsel made one like it in a week and was not pleased with it.', 520),
  W('staff', 'dusk', 'Lamp of the First Night', 12, 'dark', { ch: 'court', from: 'chest', zone: 'palace' }, 'Black wood inlaid with silver stars, a crook in the shape of a thin moon with a hanging ring of seven small star lamps around the lantern', 'Maelis lit the first lamp with it. That was a long time ago.'),
  W('blades', 'reed', 'Reed Sisters', 3, null, { ch: 'wilds', from: 'story' }, 'Two curved marsh knives, layered steel with a visible hamon line and a fuller, eel-skin and cord grips, bronze guards shaped like reed leaves, small charms on cords', 'Made for reeds and eels, and quick.'),
  W('blades', 'tooth', 'Hound Teeth', 6, 'bleed', { ch: 'climb', from: 'hunt' }, 'Short heavy blades with saw backs, handles of white bone bound with red sinew, a hound jaw as the guard', 'The hound does not need them any more.'),
  W('blades', 'heron', 'Heron Feathers', 7, 'step', { ch: 'any', from: 'master' }, 'Very thin straight blades with a feather pattern etched in, grey and white lacquer grips, long tassels', 'They weigh less than the letter that came with them.', 420),
  W('blades', 'shard', 'Two Halves', 8, 'frost', { ch: 'wilds', from: 'boss' }, 'One broken pane of deep blue glass ground into two blades, copper wire binding, light runs inside the edge', 'They want to be one piece again. This helps with the aim.'),
  W('blades', 'mask', 'Courtesy and Regret', 12, 'back', { ch: 'court', from: 'chest', zone: 'umbrel' }, 'Slim court daggers with pierced silver shell guards, half a white mask on each pommel, black blades with silver edges', 'Everybody at court owned such a pair. Nobody mentioned it.'),
  W('bow', 'ember', 'Emberline', 0, null, { ch: 'wilds', from: 'story' }, 'Layered horn, wood and sinew limbs with red cord wraps, carved tips, a leather grip with brass studs, a string with real twist and nocks', 'A bow of dark horn. Each arrow has a small glass head with a spark inside.'),
  W('bow', 'crag', 'Crag Bow', 3, 'push', { ch: 'climb', from: 'chest', zone: 'rise' }, 'A tall plain yew bow with bark left on the back, goat-hide grip, iron tips, feathers on cords', 'It needs a strong back and no opinion.'),
  W('bow', 'strider', 'Strider Legs', 6, 'twin', { ch: 'wilds', from: 'hunt' }, 'Limbs made from two long chitin legs with joints and fine hairs, green sheen, a web-white string', 'Light, springy and a little disgusting.'),
  W('bow', 'kiln', 'Kiln Wing', 10, 'burn', { ch: 'any', from: 'master' }, 'Bronze limbs like folded wings with feather plates that open as the bow is drawn, amber glass inlay', 'It opens when it is drawn.', 560),
  W('bow', 'crescent', 'Crescent', 16, 'pierce', { ch: 'court', from: 'boss' }, 'A thin white moon as one piece, silver veins, the string is a line of light', 'It is lighter on some nights than on others.'),
  W('shield', 'gate', 'Gate and Latch', 0, null, 'calling', 'A straight sword with a broad fuller, leather grip and disc pommel; a round shield of oak planks with an iron rim, rivets, a domed boss and a painted lantern', 'The shield was a door once.'),
  W('shield', 'fell', 'Fell Guard', 3, 'daze', { ch: 'any', from: 'master' }, 'A short chopping sword with a ring pommel; a shield of layered ram horn plates with fur at the edge', 'Warm in winter.', 240),
  W('shield', 'varrow', "Varrow's Oath", 6, 'frost', { ch: 'climb', from: 'boss' }, 'A long knightly sword with a rimed blade; a kite shield with the keep in relief, dented steel, cold blue enamel', 'He kept it longer than anybody asked him to.'),
  W('shield', 'tide', 'Tide Bell', 8, 'ring', { ch: 'wilds', from: 'chest', zone: 'choir' }, 'A leaf-shaped green bronze sword; half of a bronze bell as the shield, with bands of ornament', 'When it is struck the whole street knows.'),
  W('shield', 'mirror', 'The Second Moon', 12, 'mirror', { ch: 'court', from: 'chest', zone: 'palace' }, 'A thin sword with a crescent guard; a round shield of polished mirror with silver phases of the moon round the rim', 'Whatever looks into it looks away first.'),
  W('great', 'quarry', 'Quarry Maul', 0, null, 'calling', 'A long two-handed hammer: a block of dressed granite in a forged iron cage, an ash handle as thick as a wrist with leather and rope, iron langets with rivets', 'Doors, walls, arguments.'),
  W('great', 'cleaver', 'Ice Cleaver', 3, 'frost', { ch: 'any', from: 'master' }, 'A great single-edged blade like a cleaver, hammered dark steel with a bright edge and nicks, frost in the hammer marks, wrapped tang', 'Hesk cuts the tarn open with it every spring.'),
  W('great', 'anchor', 'Ferry Anchor', 6, 'pull', { ch: 'wilds', from: 'shop' }, 'A real iron anchor on a thick pole, rust and barnacles, chain wound round the handle', 'The ferry is somewhere else now.', 480),
  W('great', 'crucible', 'Pour', 8, 'burn', { ch: 'wilds', from: 'boss' }, 'A huge sword of black iron with a channel down the middle in which molten glass stands and glows, cracked crust at the edge', 'Never quite cold.'),
  W('great', 'clock', 'The Hour', 12, 'quake', { ch: 'court', from: 'chest', zone: 'umbrel' }, 'A great hammer made from a tower clock: a bronze bell and gear wheels in an iron frame, the hands still on the face, long steel haft', 'It strikes twelve.'),
  W('chain', 'brazier', 'Winter Basket', 0, null, 'calling', 'A round forged iron fire basket with riveted bands and living coals inside, a chain of real welded links, a turned wood handle with a brass cap and a swivel', 'It kept six houses warm.'),
  W('chain', 'bell', 'Goat Bell', 3, 'daze', { ch: 'climb', from: 'shop' }, 'A heavy bronze mountain bell with flames cut into its sides and fire inside, thick chain, horn handle', 'The goats were glad to see it go.', 230),
  W('chain', 'censer', 'Drowned Censer', 6, 'mist', { ch: 'wilds', from: 'chest', zone: 'choir' }, 'A pierced silver church censer like a small tower with green light and smoke, three thin chains joined in a ring', 'The smoke smells of rain.'),
  W('chain', 'crucible', 'Little Sun', 8, 'burst', { ch: 'any', from: 'master' }, 'A glass ball with a white-hot heart in a cage of copper ribs, copper chain, singed leather handle', 'Do not look into it. Do not drop it either.'),
  W('chain', 'star', 'Captive Star', 12, 'dark', { ch: 'court', from: 'boss' }, 'A splintered star of pale light held by three turning silver rings, thin silver chain, black handle', 'It fell, and somebody caught it.'),
  W('glaive', 'heron', 'Heron Bill', 2, null, { ch: 'wilds', from: 'shop' }, 'A long narrow curved blade on a dark lacquered pole, a heron head in bronze at the socket, red horsehair tuft, iron foot', 'For people who like their distance.', 300),
  W('glaive', 'halberd', 'Gate Halberd', 4, 'push', { ch: 'climb', from: 'chest', zone: 'keep' }, 'An axe blade with a spike and hook, pierced with a lantern shape, steel langets, blue cloth round the pole', 'The guard who held it is only armour now.'),
  W('glaive', 'reaper', 'Marsh Scythe', 6, 'bleed', { ch: 'wilds', from: 'hunt' }, 'A reed-cutter\'s scythe blade set straight on a bent willow pole, patched with copper wire, dried reeds', 'It has cut everything in Sallowfen at least once.'),
  W('glaive', 'glass', 'Long Pane', 8, 'pierce', { ch: 'wilds', from: 'chest', zone: 'furnace' }, 'A tall leaf of clear green glass with trapped bubbles, bronze claws hold it on a black iron pole', 'It cannot be sharpened. It does not have to be.'),
  W('glaive', 'moth', 'Moth and Flame', 12, 'burn', { ch: 'court', from: 'hunt' }, 'Two crescent blades like moth wings with pale patterns, a small flame between them, a pole of white wood with silver thread', 'The moth wins in the end.'),
];
// one-of-a-kind weapons (uniques.js) are no part of the five of each kind: nobody knows of them until one falls. uni: 1, and the model has a file of its own
export const WEAPON = Object.fromEntries([...WEAPONS, ...UNIW.map(q => ({ ...W(q.w, q.id.slice(q.w.length + 1), q.name, 10, null, { from: 'unique' }, '', q.tale), uni: 1 }))].map(w => [`${w.kind}_${w.id}`, w]));
export const modelFile = (kind, id) => WEAPON[`${kind}_${id}`]?.uni ? `uni_${kind}_${id}` : 'weapons_' + kind;
// What the gift of a weapon does, in one line for the interface
export const GIFTS = {
  daze: 'Every eighth blow dazes the foe.', ring: 'A finishing blow rings out and pushes foes back.', burn: 'Blows set the foe on fire.', dark: 'The darker it is, the harder it strikes.', bleed: 'Quick blows on one foe open a wound.', step: 'A blow after a roll hits twice.', frost: 'Every fourth blow on a foe freezes it for a moment.', back: 'Half as hard again from behind.',
  push: 'Blows throw foes further, and into each other.', twin: 'Every third arrow is two arrows.', pierce: 'Goes through the first foe.', mirror: 'A blow caught at the last moment goes back twice as hard.', pull: 'The last blow pulls foes in.', quake: 'The last blow runs along the ground.', mist: 'Leaves green mist that slows foes.', burst: 'A foe that falls bursts and burns the others.',
};

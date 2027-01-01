// Everything that is said in the chapter of the Drowned Hall. tools/check/more_den_lines.mjs makes the list for the voices from it, so every line stands here and nowhere else.
// T: talks, a list of [who, text]. A name in front of a talk says when it is used (index.js). HEAD: what the two call out in the fight, once an evening each
export const T = {
  // Captain Kestrin in the village
  ask: [['captain', 'One thing before you walk up there. The mountain road has gone dark.']],
  asklate: [['captain', 'The lamps on the mountain road are out again. You found your way without them. Most people do not carry a lantern.']],
  lamps: [['captain', 'There are nine of them between here and the snow. I have them lit every evening. Every morning they are out, all nine.'], ['ara', 'Wind?'], ['captain', 'That is what I said. So last night I sat down under the third one, with a blanket and a flask of tea.'], ['captain', 'Something came down the road on very long legs. It bent its neck, opened its beak and ate the flame. Then it walked on to the fourth.'], ['ara', 'What did you do?'], ['captain', 'I finished my tea. I had one spear, and it had a neck as long as my house.'], ['captain', 'Ilvy followed its tracks. They end at a round door in the cliff, right beside the road. I would like to go in there, and not alone.']],
  ahead: [['captain', 'The round door, in the cliff beside the mountain road. I will be there before you. I know a shorter way.']],
  soon: [['iseul', 'I found the door. I did not open it. I want that written down somewhere.']],
  // in front of the door
  door: [['captain', 'Here it is. I have walked past this cliff for twenty years and thought it was a cliff.'], ['iseul', 'There is water behind it. And a hall. I threw a stone in and it took a while to land.'], ['captain', 'I will stand in front and let it look at me. Somebody has put iron round its legs. Break the iron and it falls over.'], ['ara', 'And if it puts out the light?'], ['iseul', 'There are braziers in there, four of them. A fire that big it cannot swallow. Stand close to one.'], ['ara', 'And my lantern?'], ['iseul', 'Your lantern is exactly the size it likes.']],
  // after a fight that was lost: first this, then what hurt her most
  out: [['captain', 'We carried you out. It did not follow us. I think it was full.']],
  out2: [['iseul', 'You are heavier than you look. I think it is the lantern.']],
  beak: [['captain', 'It pulls its neck back before it stabs. Step to the side, never backwards. That neck is longer than you think.']],
  foot: [['captain', 'When it lifts a foot, get out from under it. The waves break on the pillars, and on the stone along the wall.']],
  wing: [['captain', 'When it lifts one wing, go round to the other side. It only sweeps in front.']],
  dark: [['iseul', 'When it flies up, run to a brazier that burns. If none of them burns, light one. It goes for whoever stands in the dark.']],
  quill: [['iseul', 'When it spreads both wings, get behind a pillar. Stay there until the noise stops.']],
  cold: [['iseul', 'Those big feathers fall into rings. If two of us stand in the ring, hardly anything happens. If nobody does, everybody freezes.']],
  eel: [['iseul', 'The eels go for whoever stands alone. Hit them first, they are not much.']],
  limp: [['captain', 'It limps now. That was you. It will not be a better evening than this one.']],
  // it is dead
  won: [['captain', 'Nine. I counted them as they came out. They went straight back to their posts, like a good watch.'], ['iseul', 'One of them stopped and had a look at me. I am going to tell everybody.'], ['captain', 'The big lantern stays in the hall. Somebody hung it there long before us, for people who did not come home.'], ['ara', 'Then let it burn for them.'], ['captain', 'This lay in its nest. And this is from the watch. They put in what they had, one of them put in a button.']],
  road: [['captain', 'The road is lit as far as the snow. Old Hesk will see you coming. He will say that it is too bright.']],
  roadlate: [['captain', 'The road is lit as far as the snow. Now other people can walk it too. I may even let them.']],
  // at the foot of the mountain road while it is dark
  black: [['ara', 'Not one lamp is burning up there. My lantern shows me the next step, and this road drops away after the one behind it.']],
  blackdoor: [['ara', 'Too dark to walk. Whatever eats the lamps lives behind that round door, and Kestrin is waiting there.']],
  blackask: [['ara', 'Too dark to walk. Captain Kestrin looks after these lamps. I should ask in the village.']],
  tell: [['ara', 'The lamps are burning again. I should tell Kestrin before I go up, or I will never hear the end of it.']],
  // the door when nobody waits there
  shut: [['ara', 'A round stone, as high as a house. It has been rolled aside, and not long ago.']],
  after: [['ara', 'The hall is quiet. The big lantern still burns in there.']],
};
export const HEAD = {
  legs: ['captain', 'The iron on its legs! Break that first!'],
  open: ['captain', 'It is down! Hit it while it lies there!'],
  night: ['iseul', 'It is flying! To the fire, quick!'],
  cold: ['iseul', 'Not one fire is burning! Light a brazier!'],
  feather: ['captain', 'Into the ring with me! It needs two of us!'],
  quill: ['iseul', 'Behind a pillar! Now!'],
  eels: ['iseul', 'Eels. Of course there are eels.'],
  blown: ['iseul', 'It blew one out! I will light it again!'],
  angry: ['captain', 'Now it is angry. Good. So am I.'],
  fallen: ['captain', 'Stay down! I am coming!'],
};

// The recording list uses the speaker keys of the other Mistwater stories.
// The two readings of the Warden use the same text.
export const LINES = {
  offer: [
    ['muryeong', 'I had a letter for you. I put it under a stone at the crossing.'],
    ['ara', 'I found it. The ink had run.'],
    ['muryeong', 'Yes. I think we ought to give you an address.'],
    ['ara', 'Is there a house at it?'],
    ['muryeong', 'There is a very good piece of ground. I was hoping you would see to the rest.'],
  ],
  plans: [['ara', 'I can put the door where I like. I have never had to think about that.']],
  masonry: [['ara', 'That was the last stone. I counted twice.']],
  eaves: [['ara', 'I would like to get the roof on before it rains.']],
  windows: [['ara', 'I can see all the way to the inn. I suppose they can see me too.']],
  posts: [['ara', 'I borrowed the miller’s level. I had better put it back before he notices.']],
  walls: [['ara', 'That is a good thick wall. I can put a shelf up anywhere.']],
  roof: [['ara', 'Wool under the eaves. Now the wind can whistle somewhere else.']],
  garden: [['ara', 'I saved the sunny patch for herbs. Grandmother grew hers in an old boot.']],
  extra: [['ara', 'There is a little money left in the jar. What does the house need?']],
  chest: [['ara', 'The lid fits. That ought to keep the mice out of my good things.']],
  put: [['ara', 'What can I leave here?']],
  take: [['ara', 'What shall I take with me?']],
  wall: [['ara', 'Grandmother had a wall like this. I used to make her tell me about every last thing on it.']],
  hang: [['ara', 'There is a spare hook by the window.']],
  hearth: [['ara', 'I miss the noise at the inn. Mostly the sound of somebody else washing up.']],
  dry: [['ara', 'I shall need a handful of herbs from the garden.']],
  first: [['ara', 'It can rain now.']],
  anvil: [['ara', 'I must remember to stop hammering before the neighbours go to bed.']],
};
export const voice = Object.values(LINES).flat().map(([who, text]) => ({ story: 'house', who, text }));

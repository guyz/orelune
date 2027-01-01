// Everything that is said about the animals. [who, line]: 'ara' is the hero, '' is the teller. tools/check/more_animals_words.mjs writes the list for sound/voice.
const A = 'ara', K = 'captain', P = 'dalha', H = 'hesk', Q = 'quill', O = 'orsel', F = 'fitch', B = 'bram';
export const SAYS = {
  inside: 'Not in here. It would eat the curtains.', fight: 'It has more sense than I have.', wait: 'Wait here. I will not be long.', past: 'It is not barking at me.', slow: 'Slowly. It does not know me.', cut: ['Hold still. I have seen worse hair.', 'One more. I am not looking at you.'], left: ['This way. No. This way.', 'That was a curve.', 'Nearly straight. Nearly.'], white: ['You are not even black.', 'The ink has come off. That must have taken years.'], how: 'And how did you get over here?', lag: 'I am coming. I have only two legs.', find: ['You did not steal this, did you?', 'A button. And some coins. Thank you.'],
  stroke: {
    hound: ['It leans against your leg with its whole weight, like somebody who has come home from work.', 'It listens to something that you cannot hear, decides that it is nothing, and goes on being stroked.'],
    goat: ['It lets you, and looks past you at the same time, because there is also a bush.', 'It has a leaf in its beard. You take it out. It eats it.'],
    raven: ['It lowers its head, so that you get the right place, and shuts one eye. The other one keeps watch.', 'It pulls at your sleeve, as if the sleeve were not on straight.'],
    otter: ['It is wetter than it looks. Now you are too.', 'It holds on to your finger with both paws and checks it, as if it might be worth something.'],
  },
};
export const NAMES = {
  hound: ['Gravy', 'Thursday', 'Button', 'Mutter', 'Sergeant', 'Crumb'], goat: ['Ledger', 'Postage', 'Madam', 'Nettle', 'Invoice', 'Tuesday'], raven: ['Comma', 'Chalk', 'Tuppence', 'Margin', 'Sixty-One', 'Paper'],
  otter: ['Thimble', 'Pocket', 'Stitch', 'Puddle', 'Bobbin', 'Colleague'], pony: ['Left', 'Treacle', 'Heather', 'Nearly', 'Plum', 'Windlass'], stag: ['Rushlight', 'Alder', 'Wick', 'Sedge', 'Eleven', 'Willow'],
};
export const TALK = {
  // ---------- the hound: Captain Kestrin, Mistwater ----------
  hound_offer: [[K, 'Somebody barks at night. South of the village, by the orchard.'], [K, 'I have it in the book for nine nights. "Barking, cause unknown." I do not like to write "unknown".'], [A, 'Is it a dog?'], [K, 'We have no dog.'], [K, 'That is what makes it unknown.']],
  hound_no: [[K, 'Not without a reason. That is more than I can say of half the village.']],
  hound_ahead: [[K, 'By the orchard, where the south road goes past. It begins after dark and stops when nobody comes.']],
  hound_met: [['', 'It barked before you had seen them. It has done that for nine nights, for a village that is not its own.'], [A, 'Nobody asked you to, did they?'], ['', 'It looks at your hand to see whether there is a sausage in it. There is not.']],
  hound_pella: [[P, 'A sausage? For whom?'], [A, 'For the night watch.'], [P, 'Kestrin does not eat sausage. Kestrin eats what it says in the regulations.'], [A, 'The other night watch.'], [P, 'Ah. That one. It sits behind my stall in the evening and looks at me as if I owed it money.'], [P, 'Here. This one has fallen down. It has not fallen down yet, but it was going to.']],
  hound_again: [[P, 'Walk up to it slowly. It has been chased away by people who were faster than you.']],
  hound_eats: [['', 'It takes the sausage very carefully, as if it were signing something.'], ['', 'Then it stands up and waits. It seems that it is coming along.']],
  hound_roll: [[K, 'That is a dog.'], [A, 'That is your unknown.'], [K, 'Nine nights without relief. No pay, no complaint and not one false alarm. I have people who cannot do that.'], [K, 'I cannot put it on the roll. The roll is for persons.'], ['', 'Captain Kestrin looks at the dog. The dog looks at Captain Kestrin. It sits up straighter.'], [K, 'I have put it on the roll. It needs a name.']],
  hound_after: [[K, 'It reports to you and not to me. That is in order. When it stops and looks at something, believe it. I have begun to.']],
  // ---------- the goat: Old Hesk, Hollin Heights ----------
  goat_offer: [[H, 'Did you see the goat?'], [A, 'Which goat?'], [H, 'In the morning it goes up past my door with two bags. In the evening it comes down with the same two bags.'], [H, 'Its mother did that. And her mother. I believe it is an office.'], [A, 'Where does it take them?'], [H, 'To the Keep. There was a bridge once, and the goats carried the oats across. The bridge fell down before I was born. Nobody has told the goats.'], [H, 'I would tell it. But what do you say to somebody who is on time every day?']],
  goat_no: [[H, 'Perhaps. I like my walk as well, and I only go to the woodpile.']],
  goat_ahead: [[H, 'Up the road. It waits for you if you are slow. It waits for me since I was sixty.']],
  goat_edge: [['', 'The goat stops at the edge, exactly where the road stops. It does not look down. It looks across, like somebody at a counter.'], ['', 'A slip is sewn on one of the bags. "Two bags of oats for the Keep. To be signed for."'], [A, 'Then somebody has to sign.']],
  goat_sign: [['', 'You put the bags down by the road to the Keep and write your name on the slip. It is the first signature in a hundred years.']],
  goat_over: [[A, 'You could have come across the whole time.'], ['', 'The goat looks at the slip, and then at you. Coming across was never the difficulty. Somebody had to sign.'], ['', 'The bags are empty now, and it holds still, so that you can put something else into them. What is its name?']],
  goat_after: [[H, 'For the first time in my life nobody came past this morning.'], [H, 'I got up anyway. Somebody has to be on time.']],
  // ---------- the stag: Mother Quill, Sallowfen ----------
  stag_offer: [[Q, 'There is a light on the island of the stone heads. It walks.'], [A, 'People with lanterns walk.'], [Q, 'Not across deep water. Three have gone after it this year. They came back wet to the neck and said that it was a spirit.'], [Q, 'It is my float lamp. I know how it flickers, I made the wick. It was tied to my best net.'], [Q, 'So I sit here and ask myself who is wearing my net.']],
  stag_no: [[Q, 'Sensible. That is what the three said as well. Afterwards.']],
  stag_ahead: [[Q, 'The island of the stone heads, to the south. Go by the boards. And if it walks out over the water, let it.']],
  stag_seen: [['', 'It is a stag. It has a net in its antlers, half a winter of reeds in the net, and on top of it all a lamp that still burns.'], [A, 'So that is what a spirit looks like.'], ['', 'Its neck is sore from pulling. When you move quickly, it moves quickly.']],
  stag_free: [['', 'The net falls down. The stag shakes its head, and for the first time in a year its head is only a head.'], ['', 'It could go now. It stays where it is and looks at the water, and then at you, as if it had an offer to make. What is its name?']],
  stag_quill: [[Q, 'My net! It has eleven holes and a bird\'s nest in it. What did you do with it?'], [A, 'I was not the one who wore it.'], ['', 'Behind you somebody breathes out. Mother Quill looks up, and then further up.'], [Q, 'Oh.'], [Q, 'A whole year with my lamp on its head, and it never once let it go out. I have had worse apprentices.']],
  stag_after: [[Q, 'The three have been here again. They would like to know whether the spirit gives rides.']],
  // ---------- the pony: Orsel, Kiln Flats ----------
  pony_offer: [[O, 'Do you hear that? Hooves. Always the same hooves.'], [O, 'That is our crane. The pony walks round, and the clay comes up out of the pit. But the pit has been empty for eleven years. I untied the pony that same day and wished it luck.'], [A, 'And it stayed?'], [O, 'It went on. Round. It has worn out forty shoes and one blacksmith.'], [O, 'It is a fell pony, from Hollin Heights. They run there all day, straight ahead, for no reason. This one has forgotten that there is an ahead.']],
  pony_no: [[O, 'It knows what it did yesterday. That is not the same.']],
  pony_ahead: [[O, 'Stand next to it until it looks at you, and then walk in front of it, out to the west. It will pull to the left. Everything in its life was on the left.']],
  pony_road: [['', 'Here the camp ends, and the road goes on along the red wall. The pony looks down the road for a long time. There is no middle in it.'], [A, 'That is called straight on.'], ['', 'It puts one hoof in front of the other, and then, very carefully, the next one in front of that. What is its name?']],
  pony_back: [[O, 'It came in a straight line.'], [A, 'Nearly.'], [O, 'Nearly! Eleven years in a circle, and then nearly. I have apprentices who never got as far as nearly.'], [O, 'Keep it. It is so quiet now that I can hear what Tock is doing. I liked the hooves better.']],
  pony_after: [[O, 'There is a ring in the ground over there, as deep as my hand. Tock wants to fill it in. I said no. Somebody worked for that.']],
  // ---------- the otter: Fitch, the Lamp Coast ----------
  otter_offer: [[F, 'Come here. What do you see?'], [A, 'A hole.'], [F, 'A good hole! Clean edges, and not one thread wasted. Every morning there is one in my net, always the same size, and always one fish is gone.'], [F, 'I have mended nets for fifty years. I know a colleague when I see one.'], [F, 'I do not want to punish anybody. I want to know what tools they use.']],
  otter_no: [[F, 'Crabs tear. Please. One has one\'s pride.']],
  otter_ahead: [[F, 'It left wet prints, over there, down to the beach. Small feet. Good shoes, if they are shoes.']],
  otter_boat: [['', 'Under the boat somebody has made a bed out of net. The knots are excellent.'], ['', 'Beside it, in order of size: nine mussels, four needles, a thimble and half a fish. And an otter, which puts one paw on the thimble.'], [A, 'That belongs to Fitch.'], ['', 'The otter thinks it over. Then it pushes the half fish towards you.']],
  otter_fitch: [[F, 'My thimble! That has been gone since the spring. And who is that?'], [A, 'Your colleague.'], [F, 'So small.'], [F, 'Show me your teeth. Ah, yes. One needs only two of them.'], [F, 'Listen, colleague. From now on you catch your own, and she gets a fish now and then, because she has introduced us. And a colleague has to have a name.']],
  otter_after: [[F, 'No hole this morning. I looked at the net for an hour. It was a little dull.']],
  // ---------- the raven: Bram, Umbrel ----------
  raven_offer: [[B, 'You have good eyes. Look on my sill.'], [A, 'Glass.'], [B, 'Lamp glass, from our street lamps. Every night there is one more piece, and every night I think that somebody is throwing things at me.'], [B, 'When the Queen had the lamps put out, she sent ravens to the high ones. They picked the flames like cherries. They had been dipped in ink, so that nobody saw them come.'], [B, 'I believe that one of them has a bad conscience. Do ravens have that?']],
  raven_no: [[B, 'Then it would keep them.']],
  raven_ahead: [[B, 'Down in the street, where the lamps used to be. It is white. Everything else in this city is black, so nobody has noticed.']],
  raven_three: [['', 'Three pieces, and they fit together. The raven has counted them. It looks at you and counts again.']],
  raven_bram: [[B, 'Give them here. That one goes there. And that one there.'], [B, 'This is the glass of number sixty-one, the last lamp of Needle Lane. I climbed up to it every evening of my life.'], ['', 'Bram puts his own flame into it. The raven shuts its eyes, because it is bright, and does not move away.'], [B, 'So. That is one. It took sixty-one, it says. Or it says something else, I am out of practice.'], [B, 'Take it along. Somebody who finds things again should not have to do it alone and at night. What do we call it?']],
  raven_after: [[B, 'Number sixty-one is burning. I go past it twice every evening, although it is not on my way.']],
};

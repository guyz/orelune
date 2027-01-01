// Everything that is said in the chapter of the Silk Theatre. tools/check/more_theatre_lines.mjs makes the list for the voices from it, so every line stands here and nowhere else.
// T: talks, a list of [who, text]. A name in front of a talk says when it is used (index.js). HEAD: what the friends call out in the fight. ROWS: what the audience says from its seats
export const T = {
  // Sable, the first step
  stranger: [['sable', 'You look at people when they talk. You are not from here.'], ['ara', 'You are Sable. I was told to look for a face.']],
  lift: [['sable', 'The lift runs. I heard it from here. So did everybody who still listens.']],
  doors: [['sable', 'It will take you as far as the doors. They are very polite doors. They open for anybody the court has seen on its stage, and for nobody else.'], ['ara', 'Which stage?']],
  home: [['sable', 'Every light is home, and there is still one house in this market that nobody has come out of.'], ['ara', 'Which house?']],
  inside: [['sable', 'You have been in the palace, and the court has still not seen you. It is sitting somewhere else.'], ['ara', 'Where?']],
  moth: [['sable', 'The Silk Theatre, behind the stalls. They were in the middle of a play when she called the lamps. The lamps flew out through the dome, and something else came in.'], ['ara', 'What came in?'], ['sable', 'A moth the size of a house. It spun the audience into their seats and went to sleep on the stage. Nobody has asked for their money back.'], ['sable', 'One part in the play is still open. The Lamp. It walks on first and carries a light.'], ['ara', 'I have the costume.'], ['sable', 'I will come with you. I was always cast as a sword.'], ['sable', 'Talk to Bram at the front of the house. He looked after the stage lamps in there for thirty winters.']],
  ahead: [['sable', 'The big arch in the north wall, behind the stalls. I will be there when the curtain goes up.']],
  again: [['sable', 'It has gone back to sleep on the stage. I have seen worse second nights.']],
  bowfirst: [['sable', 'You left without a bow. They are still sitting there. Go and let them clap.']],
  // Bram at the front of the house
  bowfirst2: [['bram', 'You left before the bow. They are still in there with their hands ready.']],
  hello: [['bram', 'You are the one with the light. I am Bram. I light lamps, when there are any.']],
  knee: [['bram', 'I came down from my roof for this. My knee is against it.']],
  lamps: [['bram', 'There are three stage lamps in there. Over each one hangs a chandelier on a rope.'], ['bram', 'The moth goes to whatever burns brightest. So light a lamp, wait until it sits down, and let go of the rope.'], ['ara', 'You want me to drop a chandelier on it.'], ['bram', 'I have dusted those chandeliers for thirty winters. I want it more than you do.'], ['bram', 'When it puts the lights out, light two lamps again. When it goes quiet in there, stand still. It hears you better than it sees you.']],
  ilvy: [['iseul', 'I have a bow and no idea what the play is about.'], ['bram', 'Nobody has. That is why it ran for forty years.']],
  ilvy2: [['iseul', 'I was going to wait at the crossing. I did it for two whole minutes.'], ['bram', 'Can you hit something the size of a house?'], ['iseul', 'I should think so.']],
  roof: [['bram', 'Go ahead to the theatre. I will be at the front before you. I know a ladder.']],
  // Bram after a fight that was lost: what hurt her most
  legs: [['bram', 'It lifts a leg before it stabs. Watch the leg and step to the side.']],
  wing: [['bram', 'The wings only beat in front of it. Stand at its side, where nobody ever wants to sit.']],
  dark: [['bram', 'In the dark it listens. When you hear the heart beat, stand still and do not even scratch.']],
  eyes: [['bram', 'When it opens its eyes, get behind one of the sheets. What it cannot see, it cannot hurt.']],
  silk: [['bram', 'It ties people together. Cut the thread, or run apart until it snaps.']],
  iron: [['bram', 'That was our own chandelier. It falls where the lamp stands. Stand somewhere else.']],
  rope: [['bram', 'You fought it awake the whole time. Light a lamp and drop a chandelier on it. That is what they are for now.']],
  pot: [['bram', 'I have filled your flasks. The pot will keep for another evening.']],
  // at the doors
  shut: [['ara', 'They are not locked. They are waiting to hear who I am.'], ['ara', 'Sable will know. She used to walk in here every day.']],
  shut2: [['ara', 'They open for somebody the court has seen on its stage. So, the theatre first.']],
  front: [['ara', 'The doors stand open and the seats are full. Nobody turns round.'], ['ara', 'I would like somebody to explain this to me first. Sable stands at the other end of the stalls.']],
  // after the bow
  bravo: [['crowd', 'I have been sitting here since the lamps went. I thought the second act was rather long.'], ['iseul', 'I think I shot a curtain. Were they clapping for that as well?'], ['bram', 'I shall be sweeping up glass until spring. It was worth every splinter.'], ['sable', 'They stood up for you. In six years they never stood up for me.'], ['crowd', 'We have seen the Lamp. Somebody tell the doors.']],
  out: [['sable', 'That is all the doors wanted to hear. Take the lift.']],
  outlate: [['sable', 'That is the last of them. Now everybody has gone home.']],
};
export const HEAD = {
  lamp: ['bram', 'Light one of the lamps. It will come to it.'], rope: ['bram', 'It is sitting down. The rope, let go of the rope!'], pinned: ['sable', 'It is stuck. Now!'], night: ['bram', 'Two lamps, quickly!'], hark: ['sable', 'Stand still. It is listening.'], dance: ['iseul', 'Its eyes! Get behind a sheet!'], asleep: ['sable', 'Somebody is asleep. Shake them!'], thread: ['sable', 'Cut that thread!'], hoist: ['iseul', 'It is pulling somebody up. Cut them down!'], late: ['bram', 'The lights are failing. Finish it!'],
};
export const ROWS = [['crowd', 'Is it over?'], ['crowd', 'Was that in the play?'], ['crowd', 'I thought the Lamp would be taller.'], ['crowd', 'My tea has gone cold. I did not bring any tea.'], ['crowd', 'Bravo!']];

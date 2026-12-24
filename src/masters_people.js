// The six masters: who they are, how they look, where they live, what they say. The trials stand in masters_trials.js, the later scenes in masters_scenes.js.
// Places are world coordinates. hatch: the way down. rack: where the weapon hangs that a master gives away in the end.
const PI = Math.PI;
export const AT = {
  warden: { zone: 'land', x: 6.4, y: 38.2, yaw: -.35, hatch: [-.2, 37.4], rack: [-.2, 40.0] },
  dancer: { zone: 'fen', x: 1189.4, y: 29.4, yaw: .35, hatch: [1193.6, 30.5], rack: [1197.2, 32.0], post: [1188.2, 30.8], floor: [1189.6, 29.3] },
  hunter: { zone: 'flats', x: 1779.4, y: 13.2, yaw: -.5, hatch: [1785.4, 16.2], rack: [1781.6, 16.4], post: [1777.6, 13.9], far: [1767.6, 6.4] },
  keeper: { zone: 'keep', x: 903.4, y: .9, yaw: .2, hatch: [907.6, 3.2], rack: [904.6, 4.4], doors: [[889.6, 11.4], [911.0, 11.4], [914.6, 11.4]] },
  breaker: { zone: 'rise', x: 612.6, y: 31, yaw: -.2, hatch: [609.4, 26.8], rack: [608.4, 32.3], hammer: [611.0, 33.0], rock: [614.0, 33.3] },
  bearer: { zone: 'night', x: 2402.4, y: -39.4, yaw: .3, hatch: [2406.2, -40.6], rack: [2403.6, -37.4], places: [[2399.4, -34.4], [2410.6, -29.6], [2392.6, -20.8]] },
};
// every line is a whole sentence that stands here, so that somebody can speak it: nothing is put together while the game runs
const BELL = ['I heard the big bell. Before that I heard nothing. Nothing at all.', 'I heard the big bell. Before that I heard the little one, once.', 'I heard the big bell. Before that I heard the little one, twice.', 'I heard the big bell. Before that I heard the little one. I stopped counting, to be polite.'];
const ARROWS = ['Three arrows. I counted.', 'Four arrows. I counted.', 'Five arrows. I counted.', 'Six arrows. I counted.', 'Seven arrows. I counted.', 'Eight arrows. I counted.', 'Nine arrows. I counted.', 'Many arrows. I counted them all the same.'];
export const SPOKEN = { dancer: BELL, hunter: ARROWS };
export const MASTERS = {
  warden: {
    key: 'marl', name: 'Marl', role: 'Lamplighter, retired', scale: 1.55, voice: .58, carry: 'staff', lamp: true, open: s => s.stage >= 1,
    look: { build: 'b', face: 'aldo', hair: 'swept', hairCol: 'grey', eyes: 'grey', skin: 'peach', outfit: 'warden', dye1: 'forest', dye2: 'sand', extra: ['beard', 'scarf'] },
    act: { amp: .7, slow: 1.35, say: ['explain', 'tilt', 'sigh', 'stroke'], rest: ['sigh', 'look', 'stroke', 'tilt'], work: ['trim'], hi: 'greet' },
    where: 'The north road, above the crossing', why: 'Sleeps standing up.', about: 'Marl lit the lamps of the north road for forty years and has retired four times.', below: 'A stair, and the smell of old lamp oil. The old lamplighter over there keeps an eye on it. The other eye is asleep.',
    small: [
      ['There are four hundred and twelve lamps between here and the coast. Four hundred and eleven. I counted one of them twice for years, because I liked it.'],
      ['I am retired. This is the fourth time.', 'The first time they gave me a chair. The second time they asked for the chair back.'],
      ['If I stop in the middle of a word, I am asleep. Leave me standing. I do not fall over.'],
      ['A lamp does not care who lights it. I found that insulting when I was young. Now I find it restful.']],
    late: [['Lit is lit. Come and sit down. The view is mostly dark, but it has a lamp in it.'], ['Nobody came by today. I was very busy looking at the road, in case.'], ['I have not retired this week.']],
    offer: [['me', 'I was not asleep. I was looking at the inside of my eyes.'], ['me', 'You carry a light. Good. Can you leave one behind as well? Carrying is the easy half.'], ['ara', 'Is there a difference?'], ['me', 'There is an oil cellar under this meadow, with six lamps in it. They burn down fast, so the first one has to wait for the last. Nobody has had all six burning since I was twenty, and I was a quick runner.'], ['me', 'Somebody set tapers at the foot of each lamp. Light the one with the fewest first. Most people start with the nearest.']],
    yes: 'I will light them.', no: 'Not now.', nope: ['They have been dark for forty years. They can wait until after supper.'],
    hint: ['Go round once without lighting anything. Count. Then run.', 'The small grey things are after your flames. They are not wicked, only cold. Hit them all the same.'], task: 'Go down into the oil cellar beside Marl and light the six lamps.', done: 'You had all six lamps burning at once.',
    back: () => [['me', 'All six?'], ['ara', 'All six, at once.'], ['me', 'I saw it in the grass. The light comes up between the roots. I had forgotten that it does that.'], ['me', 'This was my staff in my second year. The ram on it has bells, so that the sheep know you are not a wolf. It works on some wolves too.'], ['me', 'Now I can retire. This time I have a reason.']], bye: 'Sleep well, Marl.',
    pay: 'staff_ram', title: 'Lamplighter of the Long Road', end: 'Six lamps burned in the cellar under the north meadow, and Marl saw it in the grass.',
  },
  dancer: {
    key: 'linnet', name: 'Linnet', role: 'Dances, and returns things', scale: 1.5, voice: 1.22, open: s => s.stage >= 16,
    look: { build: 'a', face: 'signe', hair: 'sidebraid', hairCol: 'copper', eyes: 'leaf', skin: 'fair', outfit: 'dancer', dye1: 'plum', dye2: 'amber', extra: ['freckles', 'earrings'] },
    act: { amp: 1.1, slow: .8, say: ['explain2', 'shrug', 'tilt', 'explain'], rest: ['stretch', 'look', 'tilt'], work: ['juggle', 'coins'], hi: 'wave' },
    where: 'Sallowfen, on the drying deck', why: 'Has something in one hand that looks like yours.', about: 'Linnet takes things out of your pockets and gives them back very politely.', below: 'A round stair goes down inside a tower. The deck was built on its roof. Something rattles down there like dry reeds.',
    small: [
      ['Is this yours? It was in your pocket. It was very loosely in your pocket.'],
      ['These boards creak in only four places. I have hung the washing over one of them.'],
      ['I practise on the herons. They are the only ones who notice.'],
      ['You breathe before you turn left. I would stop doing that.', 'Breathing, I mean. Only for the turn.']],
    late: [['Look through your pockets. Nothing is missing. I am as surprised as you are.'], ['The bell rang on its own last night. I got up and danced a little, to be polite.'], ['I walk loudly on the way to the market now. It is a completely different market.']],
    offer: [['me', 'One whistle, one piece of string, half a biscuit. Here, take them back.'], ['ara', 'When did you take those?'], ['me', 'While you were saying good morning.'], ['ara', 'I did not say good morning.'], ['me', 'Then it was while you were thinking about it.'], ['me', 'You walk as if the floor belonged to you. I could teach you to walk as if somebody might take it away.'], ['me', 'There is a hall under this deck where the reeds come down from the ceiling whenever somebody crosses it. At the far end hangs a bell. Ring it. If a reed touches you, you go back to the last stone. It does not hurt. It is only embarrassing.']],
    yes: 'I will ring the bell.', no: 'Another day.', nope: ['Good. Then take this too. It is your other glove.'],
    hint: ['Every reed throws its shadow first. Look at the floor and never at the reeds.', 'When they close round you, roll. A roll is a very small house.'], task: 'Go down into the hall under the drying deck and ring the bell at its far end.', done: 'You crossed the hall of falling reeds and rang the bell.',
    back: r => [['me', BELL[Math.min(3, r.touched || 0)]], ['ara', r.touched ? 'The reeds are quick.' : 'I looked at the floor.'], ['me', 'My teacher crossed that hall with a full cup. I crossed it with an empty one and told everybody it had been full.'], ['me', 'These blades are called Heron Feathers. A heron stands still for an hour, and then it does not. Please take them quickly, before I take them back.']], bye: 'I am holding them very tightly.',
    pay: 'blades_heron', title: 'Untouched by Reeds', end: 'You crossed the hall under the drying deck. Your pockets have been safe since then, mostly.',
  },
  hunter: {
    key: 'rook', name: 'Rook', role: 'Counts words', scale: 1.58, voice: .72, open: s => s.stage >= 16,
    look: { build: 'b', face: 'corin', hair: 'cropped', hairCol: 'black', eyes: 'amber', skin: 'deep', outfit: 'hunter', dye1: 'rust', dye2: 'sand', extra: ['scar'] },
    act: { amp: .6, slow: 1.2, say: [null, 'tilt', 'firm', null], rest: ['shade', 'look', 'shade'], work: ['whittle'], hi: 'greet' },
    where: 'The Kiln Flats, on the canyon rim', why: 'Looks across the canyon and says nothing.', about: 'Rook believes that everybody is given a number of words, and is saving them.', below: 'A long stair. It is warm down there, and something made of glass is turning on a rope.',
    small: [['Good day.', 'Two.'], ['Wind from the left.', 'It was right this morning. That is ten.'], ['You are standing in my view.', 'Thank you.'], ['No.', 'I was practising.']],
    late: [['She talks all day. I had forgotten that.', 'I lost count on the second morning.'], ['She says I have grown thin. She says it every hour.', 'It is very nice.'], ['Ask her. She likes answering.']],
    offer: [['me', 'You talk a lot.'], ['ara', 'I have not said anything yet.'], ['me', 'Six words.'], ['me', 'You get so many words, and so many arrows. I save both.'], ['ara', 'And when they are used up?'], ['me', 'Then it was quiet, and you hit something.'], ['me', 'The glass people had a long room under this rim. Floats still hang in it. Three floats, one arrow. Draw the bow until it hurts a little. Wait until they stand in line. Let go.'], ['me', 'That was a great many words. I have to rest now.']],
    yes: 'Three with one arrow.', no: 'Later.', nope: ['One word. Good.'],
    hint: ['Full draw. A weak arrow stops in the first one.', 'You can walk. They cannot.'], task: 'Go down into the long room under the canyon rim and hit three floats with one arrow.', done: 'You hit three with one arrow, three times over.',
    back: r => [['me', 'I heard glass.'], ['ara', 'Three times.'], ['me', ARROWS[Math.min(10, Math.max(3, r.shots || 9)) - 3]], ['me', (r.shots || 9) <= 5 ? 'My teacher needed eight.' : 'It will be fewer next time.'], ['me', 'This is the Kiln Wing. It was baked and not bent. It opens when you draw it. Do not be startled.'], ['me', 'Take it. Two words.']], bye: 'Thank you.',
    pay: 'bow_kiln', title: 'Three with One Arrow', end: 'You hit three floats with one arrow. Rook said two words about it.',
  },
  keeper: {
    key: 'gerda', name: 'Gerda', role: 'Holds the door', scale: 1.68, voice: .98, open: s => s.stage >= 14,
    look: { build: 'b', face: 'maren', hair: 'braids', hairCol: 'wheat', eyes: 'blue', skin: 'pale', outfit: 'keeper', dye1: 'slate', dye2: 'blue', extra: [] },
    act: { amp: .95, slow: 1.05, say: ['explain', 'firm', 'explain', 'warn'], rest: ['look', 'hip', 'stretch'], work: ['polish'], hi: 'greet' },
    where: 'Varrow Keep, in the outer yard', why: 'Has not sat down since spring.', about: 'Gerda walked three days to give back a key that her great-grandmother forgot to hand in.', below: 'A broad stair under the yard. Something down there leans on a door. You can hear the wood.',
    small: [
      ['After you. No, after you. It is a heavy one.'],
      ['I have not sat down since the spring. One gets used to it. Chairs have begun to look strange to me.'],
      ['Somebody left the great gate open for a hundred years. I am not saying who. I am only saying that I closed it.'],
      ['When you hold a door for people, they thank you. When you hold it against people, nobody does. It is the same work.']],
    late: [['Sit down, if you like. I can recommend it.'], ['Thirty-nine jars left. I am being careful.'], ['The door is open. I left it open. I keep looking at it, and nothing happens.']],
    offer: [['me', 'Wait. I will hold the door for you.'], ['ara', 'We are outside.'], ['me', 'So we are. It is a habit.'], ['me', 'My great-grandmother was the keeper of this gate. One evening she went home with the key in her apron, and she was too ashamed to bring it back. So was my grandmother. So was my mother. I walked for three days to hand it in, and there is nobody left to take it.'], ['me', 'But there is another gate, under the yard. Something leans on it from the far side and does not get tired. I need ninety seconds to mend the bar, and I cannot mend and hold.'], ['me', 'Stand on the worn stone and hold it. When the big one runs at the gate, have your shield up.']],
    yes: 'I will hold it.', no: 'Not today.', nope: ['Then I will hold it a little with my foot from here. That does nothing, but it calms me.'],
    hint: ['Stay on the stone. That is most of it.', 'You can hear the big one coming. Three steps, and then the shield has to be up.'], task: 'Go down under the yard and hold the gate for ninety seconds.', done: 'You held the gate for ninety seconds, and Gerda put the bar in.',
    back: () => [['me', 'It is quiet. Do you hear how quiet it is?'], ['me', 'The bar went in as if it had been waiting. I almost apologised to it.'], ['ara', 'It pushed very hard at the end.'], ['me', 'They always do at the end. That is how you know that it is the end.'], ['me', 'This hung on the wall down there. Horn and fur. They called it the Fell Guard. It keeps the wind off, and most other things.']], bye: 'After you, Gerda.',
    pay: 'shield_fell', title: 'The Shut Door', end: 'The gate under the yard has a bar again. You held it while Gerda worked.',
  },
  breaker: {
    key: 'brunna', name: 'Brunna', role: 'Quarrywoman, on leave', scale: 1.64, voice: .82, open: s => s.stage >= 8,
    look: { build: 'b', face: 'yrsa', hair: 'curls', hairCol: 'chestnut', eyes: 'brown', skin: 'tan', outfit: 'breaker', dye1: 'ochre', dye2: 'moss', extra: ['freckles'] },
    act: { amp: .85, slow: 1.2, say: ['explain', 'size', 'tilt', 'explain2'], rest: ['look', 'brow', 'dust'], work: ['mend'], hi: 'wave' },
    where: 'Hollin Heights, on the meadow under the cliff', why: 'Is begging somebody\'s pardon, but there is nobody there.', about: 'Brunna works in the quarry and says sorry to every stone. At present a wren is nesting on her hammer.', below: 'A low passage into the hill. It is blocked a few steps further on. You can hear water, very far behind it.',
    small: [
      ['Excuse me. Not you. The small one behind you, with the moss on it.'],
      ['Stones are only slow. People think that is the same as stupid. I have the same trouble.'],
      ['Shh. She has just got them to sleep.'],
      ['I once hit a cliff in the wrong place. It took four days to come down. We had both forgotten about it by then.']],
    late: [['She has come back. On the hammer again. I am thinking about buying a second hammer.'], ['One of the five sits on my hat every morning. I have stopped wearing the hat.'], ['The spring is running. Listen. It says the same thing all day, and it is right.']],
    offer: [['me', 'Shh. Not so loud. There is a wren on my hammer.'], ['ara', 'On it?'], ['me', 'In it, more or less. She has built where the head meets the handle. Five eggs. So I am not working until they fly.'], ['me', 'There is an old cutting under here, right through the hill. It has fallen shut in five places, and the spring behind it wants to get out.'], ['me', 'Every one of the five wants something else. One wants patience, one wants a push, and one wants a really good blow. So look first, then hit. And say sorry. It costs nothing.']],
    yes: 'I will open it.', no: 'Not now.', nope: ['The hill says that is all right. It says that about everything.'],
    hint: ['If a wall laughs at you, look for a pillar that already has a crack.', 'A pillar falls the way you push it. Stand on the other side.', 'Come up when the lamp goes out. In the dark one hits the wrong stones.'], task: 'Go into the old cutting beside Brunna and break through before the lamp burns down.', done: 'You broke a way through the hill, five walls in one go.',
    back: () => [['me', 'I felt it in my feet. Five times.'], ['ara', 'I said sorry.'], ['me', 'All five times?'], ['ara', 'The fourth one had it coming.'], ['me', 'Yes. That one was always difficult.'], ['me', 'Here. Old Hesk lent me this to cut the ice off the tarn, and then said that it was mine, because it was too heavy to carry back. I think it would like you better. I only ever apologised to it.']], bye: 'I will be kind to it.',
    pay: 'great_cleaver', title: 'Friend of the Hill', end: 'The old cutting is open, and the spring runs through it. You said sorry at least four times.',
  },
  bearer: {
    key: 'ansel', name: 'Ansel', role: 'Has one coal', scale: 1.53, voice: 1.0, open: s => s.stage >= 18,
    look: { build: 'a', face: 'tam', hair: 'tousled', hairCol: 'ash', eyes: 'hazel', skin: 'pale', outfit: 'bearer', dye1: 'wine', dye2: 'chalk', extra: ['scarf', 'glasses'] },
    act: { amp: .75, slow: .9, say: ['explain', 'fold', 'shrug', 'warm'], rest: ['warm', 'fold', 'look'], work: ['warm'], hi: 'wave' },
    where: 'The Nightlands, by the road', why: 'Is blowing into both hands.', about: 'Ansel has carried one coal for nineteen years, for the stove of a house that is not built yet.', below: 'A stair with frost on every step. There are stoves down there. Not one of them is burning.',
    small: [
      ['Is it warm where you are standing? May I stand there?'],
      ['I am wearing two coats. There is a third one underneath, but that is really a curtain.'],
      ['Do not look at the coal. It goes shy.'],
      ['In a warm country I would be a tall person. I am all pulled together.']],
    late: [['Come in. The door is wherever you like.'], ['I took one coat off yesterday. I felt quite naked. Then I put it on again.'], ['Somebody walked by and was cold. I had them sit down. It is a very good house for that.']],
    offer: [['me', 'Do you have a fire? I have one. It is this big. Please do not breathe on it.'], ['me', 'I have been carrying it for nineteen years. It is for the stove in my house, as soon as I have a house.'], ['ara', 'Nineteen years is a long way.'], ['me', 'It would have gone faster. But there are people along the road, and they have cold stoves. One cannot simply walk past a cold stove.'], ['me', 'There is a winter house under this road with five of them. Nobody has lit them since the light went. I tried. The cold down there goes through me as if I were a fence.'], ['me', 'Take a coal from me. It dies quickly, but every blow you land wakes it up again. And when the wind comes, stand next to a stove that burns.']],
    yes: 'I will light the stoves.', no: 'Not tonight.', nope: ['Of course. Could you stand a little to the left before you go? You keep the wind off.'],
    hint: ['Hit things. I am sorry to put it like that, but it keeps the coal alive.', 'If it goes out, fetch a new one from a stove that burns. There is no shame in it.'], task: 'Carry a coal down into the winter house beside Ansel and light the five stoves.', done: 'You lit all five stoves in the winter house with one coal.',
    back: r => [['me', 'I have warm feet. It is coming up through the road. I had no idea that feet could do that.'], ['me', 'Did it go out?'], ...(r.lost ? [['ara', r.lost > 1 ? 'More than once.' : 'Once.'], ['me', 'Good. Mine did too, once. Then somebody ran after me with fire from a stove that I had lit for them two winters before. Since then I know what it is for.']] : [['ara', 'No.'], ['me', 'Mine did, once. Somebody ran after me with fire from a stove that I had lit for them two winters before. Since then I know what it is for.']]), ['me', 'This is the Little Sun. A glassmaker gave it to me for my trouble, and I am afraid of it. Do not look into it. Do not drop it either.']], bye: 'I will do neither.',
    pay: 'chain_crucible', title: 'Who Kept the Coal', end: 'Five stoves burn in the winter house under the night road.',
  },
};
for (const [id, m] of Object.entries(MASTERS)) { m.id = id; m.pay ||= ''; }
void PI;
// a short word over somebody's head, spoken when there is a recording of it. Answers how long the recording is
export function speak(G, who, a, text) { if (!a) return 0; G.ui.bubble(a, text); const s = G.snd.word?.(who, text) || 0, b = G.ui.bangs?.at?.(-1); if (b && s) b.life = Math.max(b.life, s + .6); return s; }
export const byKey = Object.fromEntries(Object.values(MASTERS).map(m => [m.key, m]));

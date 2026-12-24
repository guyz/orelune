// The blessings of the Well: three are offered between floors and she keeps one. Only names and plain numbers here; shares are parts of one, times are in seconds.
export const GIFTS = [
  { id: 'longwick', name: 'Long Wick', icon: 'longwick', text: 'Skills cost a third less light.', cost: .67 },
  { id: 'hungryflame', name: 'Hungry Flame', icon: 'hungryflame', text: 'Every foe that falls gives you back 6 percent of your health.', heal: .06 },
  { id: 'emberheel', name: 'Ember Heel', icon: 'emberheel', text: 'A roll leaves a line of fire that burns for three seconds.', burn: .6, time: 3, wide: .8 },
  { id: 'coldhand', name: 'Cold Hand', icon: 'coldhand', text: 'A foe that strikes you freezes for two seconds.', freeze: 2, wait: 6 },
  { id: 'secondwick', name: 'Second Wick', icon: 'secondwick', text: 'Once on each floor, a blow that would end you leaves you a third of your health.', keep: .33, times: 1 },
  { id: 'glassarm', name: 'Glass Arm', icon: 'glassarm', text: 'You strike 50 percent harder and are hurt 25 percent more.', attack: 1.5, harm: 1.25 },
  { id: 'farlight', name: 'Far Light', icon: 'farlight', text: 'Skills reach a third further and last a third longer.', reach: 1.33, last: 1.33 },
  { id: 'quietfeet', name: 'Quiet Feet', icon: 'quietfeet', text: 'Foes notice you late, and the first blow on each of them hits three times as hard.', notice: .5, first: 3 },
  { id: 'keptcircle', name: 'Kept Circle', icon: 'keptcircle', text: 'Two seconds without a step draw a ring of light that burns every foe inside.', still: 2, wide: 2.6, burn: .8 },
  { id: 'twinshadow', name: 'Twin Shadow', icon: 'twinshadow', text: 'Your shadow strikes every fifth blow a second time.', every: 5, share: 1 },
  { id: 'stonecoat', name: 'Stone Coat', icon: 'stonecoat', text: 'The first hit in every room does no harm.', hits: 1 },
  { id: 'tollbell', name: 'Toll Bell', icon: 'tollbell', text: 'Foes drop twice the coins, and each coin you pick up mends 2 health.', coin: 2, mend: 2 },
];
export const GIFT = Object.fromEntries(GIFTS.map(q => [q.id, q]));

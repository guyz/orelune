// The great beasts for one hero. In the agents' game eight people hunted them, here she comes alone or with one or two friends. No imports: the simulation reads this too (tools/check/more_beasts_sim.mjs).
// lv: the level at which its land is played. stage: from which step of the journey on it is there. paid: how many notes of that land must be paid before its own note hangs on the board
// pal: how hard it strikes when friends are with her. They draw blows away from her and give the beast more health. Set so that the fight is easier than alone. life and pain: against the numbers of the agents' game. find: what it leaves. tracks: three places on the way to the lair, the lair itself is at
export const SOLO = {
  vixen: { lv: 5, stage: 5, paid: 2, life: .47, pain: 2.40, pal: .95, coins: 260, xp: 420, by: 'Lorrin', place: 'The cane grove', find: 'vixenlamp' },
  bellwether: { lv: 8, stage: 14, paid: 2, life: .47, pain: 3.30, pal: .95, coins: 360, xp: 760, by: 'Hesk', place: 'The lower meadow, Hollin Heights', find: 'quietbell' },
  acre: { lv: 11, stage: 17, paid: 2, life: .45, pain: 2.30, pal: 1.00, coins: 460, xp: 1150, by: 'Wim', place: 'The shallows of Sallowfen', find: 'deadwillow' },
  clinker: { lv: 12, stage: 18, paid: 1, life: .44, pain: 2.50, pal: 1.00, coins: 520, xp: 1400, by: 'Tock', place: 'The salt pans, Kiln Flats', find: 'slowglass' },
  tenant: { lv: 15, stage: 19, paid: 0, life: .40, pain: 1.15, pal: 1.20, coins: 620, xp: 2000, by: 'Merrit', place: 'Below the wreck, the Lamp Coast', find: 'lastanchor' },
  hart: { lv: 15, stage: 20, paid: 1, life: .42, pain: 3.00, pal: 1.05, coins: 620, xp: 2000, by: 'Bram', place: 'The frozen canal, the Nightlands', find: 'mothtrain' },
};
// what somebody of a level usually strikes with and withstands, without finds (as in tools/check/balance.mjs)
export const atkAt = l => 11 + 2.6 * (l - 1) + Math.max(0, Math.min(14, .75 * (l - 2))), hpAt = l => 100 + 16 * (l - 1) + 15 * Math.min(8, l / 2.2);
// how much more than usual she is, or less. Somebody far above the land still has to look where she stands, and somebody below it still has a chance
export const edge = (has, usual, lo, hi) => Math.max(lo, Math.min(hi, has / usual));
// whoever has been thrown back knows the beast a little better: it strikes up to two fifths less hard
export const known = lost => 1 - .08 * Math.min(5, lost || 0);

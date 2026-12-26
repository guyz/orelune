// What can be found: the sets, their pieces, how good a piece is and what it is worth against the foes of her level.
// Only tables and sums, no pictures and nothing of the browser, so tools/check/balance.mjs can play the whole road through with the same numbers.
import { WEAPON, WEAPONS } from './armory.js';
export const SLOTS5 = ['head', 'cloak', 'coat', 'gloves', 'boots'], SLOTNAME = { head: 'Head', cloak: 'Cloak', coat: 'Body', gloves: 'Hands', boots: 'Feet', arm: 'Weapon' };
export const RARE = [
  { name: 'Plain', c: '#b9b0a2', k: 1 }, { name: 'Fine', c: '#5f9fe0', k: 1.12 }, { name: 'Rare', c: '#e0a63a', k: 1.26 }, { name: 'Storied', c: '#e2603f', k: 1.42 },
];
export const TOP = 24, BAG = 36, TEMPER = .07; // the highest level of a find, what the bag holds, what one step at the smith adds to the attack of a weapon
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;

// ---------- the sets. lv: from which level on it is found; at: where it is found most often; parts: slot: [model, name] ----------
// further colourings a piece can be found in, or dyed to: name, first colour, second colour
const DYES = {
  hearth: [['Soot and brass', '#3a3640', '#b98a3c'], ['Moss', '#4f6440', '#c9b27c'], ['Plum', '#5c3a55', '#d8b98a']],
  warden: [['Harvest', '#a0562c', '#2f4a58'], ['Night watch', '#2e3350', '#8f9bb8'], ['Rose', '#8c3d4c', '#e0cfa8']],
  hunter: [['Pine', '#3f5a44', '#6b4a30'], ['Ash', '#6a6a72', '#2f2b33'], ['Fox', '#b0602c', '#4a3226']],
  dancer: [['Water lily', '#b7607e', '#efe0cf'], ['Deep pool', '#2f5f7c', '#dfe6e6'], ['Saffron', '#c98a2e', '#7a3030']],
  mountain: [['Glacier', '#6f95b0', '#e8e6e0'], ['Juniper', '#4d5c3e', '#c7a46a'], ['Ember', '#a3402f', '#2f2a33']],
  breaker: [['Slate', '#4f5866', '#a98c5c'], ['Red clay', '#9b4a34', '#54433a'], ['Lichen', '#6d7a4a', '#3f3a36']],
  keeper: [['Crimson gate', '#8e2f36', '#e6d6b0'], ['Black gate', '#34343f', '#b9924a'], ['Green gate', '#3b6650', '#e4d9bd']],
  bearer: [['Blue coal', '#3a4a68', '#7fb4d8'], ['Ash white', '#b9b2a8', '#5c3030'], ['Copper', '#8e5a38', '#2d2a30']],
  court: [['Wine', '#6a2c44', '#c9b7a0'], ['Ivory', '#d8cfbf', '#5a4a6a'], ['Moss silk', '#3f5a4c', '#c2b280']],
  root: [['Autumn oak', '#94503a', '#5f4d42'], ['White birch', '#4a6670', '#b9ad9d'], ['Red alder', '#8a3f4a', '#483b3f']],
  moon: [['Blood Moon', '#5a1f2e', '#e6d8c0'], ['Eclipse', '#2f3338', '#8fa3b8'], ['Violet Dusk', '#4a3568', '#d8cfe0']],
  mask: [['Red Carnival', '#4a1a26', '#e4d6bf'], ['White Raven', '#dcd4c4', '#3a3650'], ['Lagoon', '#1f4a44', '#d8c99e']],
  ram: [['Black Sheep', '#a39a8c', '#3d3a40'], ['High Pasture', '#53624a', '#d8c79c'], ['Winter Fair', '#8c3d4c', '#cfc8ba']],
  varrow: [['Red Guard', '#3f4654', '#9a3b42'], ['Spring Thaw', '#cfc8ba', '#4c7350'], ['Ember Watch', '#45424f', '#c4863c']],
  kiln: [['White Ash', '#cfc4b0', '#3f5f6b'], ['Cobalt Glass', '#2c4460', '#c9a35a'], ['Oxblood', '#6e2c30', '#4a4448']],
  reed: [['Marsh Heather', '#4a4068', '#d9c9a0'], ['Bog Oak', '#d6cfb4', '#6b4a34'], ['Marigold', '#94703a', '#5d7a52']],
  salt: [['Tar black', '#3a383d', '#a8473c'], ['Sailcloth', '#c4b89c', '#4f6a80'], ['Kelp green', '#4c6650', '#c9b48a']],
};
const set = (id, name, lv, at, parts, two, four, o = {}) => ({ id, name, lv, at, parts, two, four, dyes: [['As it was made', null, null], ...(DYES[id] || [])], ...o });
export const SETS = Object.fromEntries([
  set('hearth', 'Hearth', 1, ['land'], { head: ['lanternhat', 'Candle Hat'], cloak: ['lanternhat', 'Patched Cape'] }, { coin: .12, hp: 8 }, null, { few: 1 }),
  set('warden', 'Road Warden', 1, ['land', 'deep'], { head: ['wayfarer', 'Road Hood'], cloak: ['wayfarer', 'Road Cloak'], coat: ['warden', "Warden's Coat"], gloves: ['warden', "Warden's Gloves"], boots: ['warden', "Warden's Boots"] }, { lt: 12 }, 'kindled'),
  set('hunter', 'Ember Hunter', 2, ['land', 'flats'], { head: ['fletcher', "Fletcher's Cap"], cloak: ['hunter', "Hunter's Cape"], coat: ['hunter', "Hunter's Jerkin"], gloves: ['hunter', "Hunter's Bracers"], boots: ['hunter', "Hunter's Boots"] }, { crit: .04 }, 'ambush'),
  set('dancer', 'Reed Dancer', 3, ['deep', 'fen'], { head: ['reedcap', 'Reed Headcloth'], cloak: ['reedcap', "Dancer's Shawl"], coat: ['dancer', "Dancer's Wrap"], gloves: ['dancer', "Dancer's Bindings"], boots: ['dancer', "Dancer's Shoes"] }, { speed: .04 }, 'light_feet'),
  set('mountain', 'High Fell', 4, ['rise'], { head: ['fellhat', 'Fell Hat'], cloak: ['mountain', 'Fell Furs'], coat: ['mountain', 'Fell Coat'], gloves: ['mountain', 'Fell Mitts'], boots: ['mountain', 'Fell Boots'] }, { hp: 24 }, 'stubborn'),
  set('breaker', 'Stone Breaker', 5, ['rise', 'keep'], { head: ['quarry', 'Quarry Cap'], cloak: ['quarry', 'Sacking Cape'], coat: ['breaker', "Mason's Apron"], gloves: ['breaker', "Mason's Gloves"], boots: ['breaker', "Mason's Boots"] }, { atkp: .04 }, 'sixth'),
  set('keeper', 'Gate Keeper', 6, ['keep'], { head: ['gatehelm', 'Gate Helm'], cloak: ['keeper', 'Gate Pauldrons'], coat: ['keeper', 'Gate Plate'], gloves: ['keeper', 'Gate Gauntlets'], boots: ['keeper', 'Gate Greaves'] }, { guardp: .10 }, 'unbent'),
  set('bearer', 'Cinder Bearer', 7, ['flats', 'furnace'], { head: ['coalhood', 'Coal Hood'], cloak: ['coalhood', 'Charred Cloak'], coat: ['bearer', "Bearer's Coat"], gloves: ['bearer', "Bearer's Mitts"], boots: ['bearer', "Bearer's Boots"] }, { atkp: .04 }, 'embers'),
  set('court', 'Raven Court', 9, ['umbrel', 'night'], { head: ['bandit', 'Raven Band'], cloak: ['court', 'Raven Cape'], coat: ['court', 'Raven Tailcoat'], gloves: ['court', 'Raven Gloves'], boots: ['court', 'Raven Boots'] }, { critx: .15 }, 'manners'),
  // the eight great sets, one for each country
  set('ram', 'Ramshorn', 4, ['rise'], { head: ['ram', 'Ramshorn Hood'], cloak: ['ram', 'Fleece Mantle'], coat: ['ram', 'Hill Coat'], gloves: ['ram', 'Fleece Mitts'], boots: ['ram', 'Fleece Boots'] }, { hp: 30 }, 'bells', { great: 1 }),
  set('varrow', "Varrow's Watch", 6, ['keep'], { head: ['varrow', 'Watch Helm'], cloak: ['varrow', 'Rime Cape'], coat: ['varrow', 'Watch Plate'], gloves: ['varrow', 'Watch Gauntlets'], boots: ['varrow', 'Watch Greaves'] }, { guardp: .14 }, 'rime', { great: 1 }),
  set('root', 'Deeproot', 7, ['well'], { head: ['root', 'Root Crown'], cloak: ['root', 'Moss Mantle'], coat: ['root', 'Bark Coat'], gloves: ['root', 'Thorn Gloves'], boots: ['root', 'Root Boots'] }, { life: 6 }, 'roots', { great: 1 }),
  set('reed', 'Reedwalker', 8, ['fen', 'choir'], { head: ['reed', 'Marsh Hat'], cloak: ['reed', 'Thatch Cape'], coat: ['reed', 'Eelskin Tunic'], gloves: ['reed', 'Hook Wraps'], boots: ['reed', 'Wading Boots'] }, { cost: .08 }, 'fog', { great: 1 }),
  set('salt', 'Saltborn', 8, ['coast', 'light'], { head: ['salt', "Pilot's Hat"], cloak: ['salt', 'Net Cape'], coat: ['salt', 'Storm Greatcoat'], gloves: ['salt', 'Oilskin Gloves'], boots: ['salt', 'Sea Boots'] }, { hp: 24, heal: .15 }, 'tide', { great: 1 }),
  set('kiln', 'Kilnheart', 11, ['flats', 'furnace'], { head: ['kiln', 'Kiln Goggles'], cloak: ['kiln', 'Boiler Mantle'], coat: ['kiln', 'Furnace Coat'], gloves: ['kiln', 'Amber Gauntlets'], boots: ['kiln', 'Iron Shoes'] }, { atkp: .06 }, 'furnace', { great: 1 }),
  set('mask', 'Masquer', 13, ['umbrel', 'night'], { head: ['mask', 'Plume Hat'], cloak: ['mask', 'Wing Cloak'], coat: ['mask', 'Lozenge Coat'], gloves: ['mask', 'Ringed Gloves'], boots: ['mask', 'Buckled Boots'] }, { crit: .06 }, 'masque', { great: 1 }),
  set('moon', 'Moonwarden', 15, ['palace', 'night'], { head: ['moon', 'Crescent Halo'], cloak: ['moon', 'Star Cape'], coat: ['moon', 'Moon Robe'], gloves: ['moon', 'Moon Gauntlets'], boots: ['moon', 'Winged Boots'] }, { lt: 24, cool: .06 }, 'moonlet', { great: 1 }),
].map(q => [q.id, q]));
// what four pieces of one set do. The deeds themselves are in loot.js
export const FOUR = {
  kindled: 'Every skill closes a wound: 4 percent of your health.', ambush: 'The first blow on a foe that is still unhurt strikes half as hard again.', light_feet: 'A blow after a roll strikes a third harder, and dashes return faster.', stubborn: 'Below half your health, blows take a quarter less.',
  sixth: 'Every sixth blow cracks the ground and strikes everybody around the foe.', unbent: 'No single blow takes more than a fifth of your health.', embers: 'Foes close to you smoulder.', manners: 'A critical blow makes the foe stagger.',
  bells: 'Every tenth blow that lands rings the bells and dazes everybody near you.', rime: 'Every twelve seconds a ring of frost gathers. It catches one blow and freezes the one who struck.', roots: 'When you are hurt, roots take hold of every foe close by.', fog: 'A roll leaves green fog behind that slows and stings.',
  tide: 'Every third skill throws up a ring of water around you.', furnace: 'Every fifth blow bursts into sparks and sets the foe on fire.', masque: 'After a roll you are hard to see for a moment, and your next blow is a critical one.', moonlet: 'A small moon circles you and strikes the foe that is closest.',
};
// the finest pieces carry the power of a charm, whether she owns that charm or not
export const EPITHET = { ramknot: 'the Charge', houndtooth: 'the Second Bite', winters: 'Three Winters', eelskin: 'the Eel', needle: 'Mending', stilt: 'the Patient Heron', emberseed: 'the Last Spark', penny: 'Loose Change', bellchip: 'the Third Bell', cinder: 'Cornered Fire', starplate: 'the Fallen Star', mothwing: 'the Moth', canalhook: 'the Boatman', sweepbrush: 'Soot', duelcollar: 'the Duel', mirrorpin: 'the Mirror', driftknot: 'Standing Firm' };
const HANDED = ['houndtooth', 'needle', 'stilt', 'emberseed', 'canalhook', 'duelcollar', 'cinder', 'bellchip']; // the ones that suit a weapon

// ---------- bonuses. of(level): how much at best; pc: shown in percent ----------
const B = (id, name, word, of, o = {}) => [id, { id, name, word, of, ...o }];
export const BONUS = Object.fromEntries([
  B('hp', 'Health', 'Hale', l => 5 + 1.5 * l), B('lt', 'Light', 'Bright', l => 5 + .6 * l), B('guard', 'Guard', 'Sturdy', l => 1.2 + .16 * l, { ten: 1 }), B('atk', 'Attack', 'Keen', l => .8 + .17 * l, { ten: 1 }),
  B('crit', 'Critical blows', 'Sharp', l => .022 + .0011 * l, { pc: 1 }), B('critx', 'Critical damage', 'Cruel', l => .09 + .006 * l, { pc: 1 }), B('hard', 'Against great foes', 'Fearless', l => .05 + .003 * l, { pc: 1 }),
  B('speed', 'Speed', 'Swift', () => .035, { pc: 1 }), B('cost', 'Skills cost less', 'Thrifty', l => .04 + .0015 * l, { pc: 1 }), B('cool', 'Skills return sooner', 'Ready', l => .04 + .002 * l, { pc: 1 }), B('breath', 'Dashes return sooner', 'Restless', l => .08 + .003 * l, { pc: 1 }),
  B('life', 'Health when a foe falls', 'Thirsty', l => 2 + .5 * l), B('heal', 'Flasks heal more', 'Mending', l => .08 + .004 * l, { pc: 1 }), B('coin', 'More coins', 'Lucky', l => .08 + .004 * l, { pc: 1 }), B('luck', 'Better finds', 'Curious', l => .06 + .003 * l, { pc: 1 }),
]);
const POOL = { head: ['hp', 'lt', 'crit', 'cool', 'luck', 'cost', 'guard'], cloak: ['lt', 'cost', 'cool', 'life', 'coin', 'hp', 'heal'], coat: ['hp', 'guard', 'life', 'heal', 'hard', 'lt'], gloves: ['atk', 'crit', 'critx', 'hard', 'cool', 'life'], boots: ['speed', 'breath', 'hp', 'guard', 'coin', 'luck'], arm: ['atk', 'crit', 'critx', 'hard', 'life', 'cost', 'lt'] };
const CAP = { crit: .30, speed: .14, cost: .32, cool: .32, breath: .5, coin: .8, luck: .6, heal: .6 };

// ---------- what a piece gives by itself ----------
const GUARD = { coat: .34, boots: .20, head: .18, gloves: .14, cloak: .14 }, HP = { coat: 1.5, head: .7, boots: .7 };
const kOf = it => RARE[it.r].k, one = x => Math.round(x * 10) / 10;
export const mainOf = it => {
  const l = it.l, k = kOf(it); if (it.s === 'arm') return { atk: one(l * k * (1 + TEMPER * (it.t || 0))) };
  const o = { guard: one(GUARD[it.s] * (4 + l) * k) }; if (HP[it.s]) o.hp = Math.round(HP[it.s] * (1 + l) * k); if (it.s === 'cloak') o.lt = Math.round((3 + .6 * l) * k); if (it.s === 'gloves') o.atk = one(.30 * l * k); return o;
};
// how much of a blow the guard takes away against the foes of her level
export const shareOf = (guard, lvl) => guard <= 0 ? 0 : guard / (guard + 3 * (4 + lvl));
// the version of a weapon that comes with it when it is no random find: the stronger models are found later
const LV = { 0: 1, 2: 4, 3: 5, 4: 6, 6: 9, 7: 9, 8: 11, 10: 12, 12: 15, 16: 17 };
export const firstOf = id => { const a = WEAPON[id]?.atk || 0; return { s: 'arm', b: id, l: LV[a] ?? Math.max(1, a), r: a >= 12 ? 2 : a >= 3 ? 1 : 0, m: [] }; };
export const versionOf = (s, id) => s.edge?.[id] || firstOf(id);

// ---------- everything she wears, added up. s: the save ----------
const ZERO = () => ({ hp: 0, lt: 0, guard: 0, atk: 0, atkp: 0, guardp: 0, crit: 0, critx: 0, hard: 0, speed: 0, cost: 0, cool: 0, breath: 0, life: 0, heal: 0, coin: 0, luck: 0 });
export const setOf = it => it && it.s !== 'arm' ? SETS[it.b] : null;
export function tally(on, arm) { // on: { slot: item }, arm: the version of the weapon in her hand
  const T = ZERO(), n = {}, p = [], pl = []; const put = o => { for (const k in o) T[k] += o[k]; };
  for (const it of [...SLOTS5.map(k => on?.[k]), arm]) { if (!it) continue; if (it.s !== 'arm') { put(mainOf(it)); n[it.b] = (n[it.b] || 0) + 1; } for (const [k, v] of it.m || []) T[k] += v; if (it.p) { p.push(it.p); pl.push(it.l); } }
  T.sets = n; T.p = p; T.pl = pl; T.four = []; for (const id in n) { const S = SETS[id]; if (n[id] >= 2) put(S.two); if (n[id] >= 4 && S.four) T.four.push(S.four); }
  T.guard *= 1 + T.guardp; for (const k in CAP) T[k] = Math.min(CAP[k], T[k]); return T;
}
// one number for all of it: how long she stands times how hard she strikes. It decides what counts as better
export function might(lvl, T, arm, more = {}) {
  const atk = (11 + 2.6 * (lvl - 1) + T.atk + (arm ? mainOf(arm).atk : 0)) * (1 + T.atkp), crit = .12 + T.crit, hp = 100 + 16 * (lvl - 1) + 15 * (more.charm || 0) + T.hp;
  const strike = atk * (1 + crit * (.7 + T.critx)) * (1 + .30 * T.cool + .22 * T.cost + (T.lt || 0) / 500 + .25 * T.hard + .3 * T.speed), stand = hp / (1 - shareOf(T.guard, lvl)) * (1 + .12 * T.heal + T.life / hp * 1.2 + .06 * T.breath + .3 * T.speed);
  return Math.sqrt(strike * stand) * (1 + .035 * (T.pl || []).reduce((a, l) => a + Math.max(.1, 1 - Math.max(0, lvl - l) / 9), 0) /* an old story is told less often: from nine levels below on its power hardly counts */ + .07 * T.four.length + .015 * (T.coin + T.luck));
}
export const mightOf = (s, on = s.on, arm = armOf(s)) => might(s.lvl, tally(on, arm), arm, { charm: s.charm });
export const armOf = s => { const k = s.arm || 'staff', id = `${k}_${s.model?.[k]}`; return WEAPON[id] ? versionOf(s, id) : null; };
// how much better (or worse, below zero) she would be with this piece, in parts of what she is now
export function gain(s, it) {
  if (it.s === 'arm') { const w = WEAPON[it.b], k = w?.kind; if (!w) return 0; const cur = s.model?.[k] ? versionOf(s, `${k}_${s.model[k]}`) : null, now = cur || firstOf(it.b); return cur || s.arms?.includes(k) ? mightOf(s, s.on, it) / mightOf(s, s.on, now) - 1 : 0; }
  return mightOf(s, { ...s.on, [it.s]: it }) / mightOf(s) - 1;
}

// ---------- the foes grow with what she is expected to wear. Level 1 is as it always was ----------
const oldArm = l => clamp(.75 * (l - 2), 0, 14); // what weapons gave before there were finds
export const filled = l => clamp((l - 1) / 4.5), finer = l => lerp(1, 1.25, clamp((l - 1) / 13));
export function usual(l) { // the sums of a hero of this level who wears what she finds
  const f = filled(l), k = finer(l), i = Math.max(1, l - .9), g = (4 + i) * k * f, hp = 2.9 * (1 + i) * k * f + (5 + 1.5 * i) * .8 * f * (k - .9) * 4, atk = l < 1.5 ? 1 : i * k + .3 * i * k * f + (.8 + .17 * i) * .8 * f * (k - .9) * 4; return { guard: g * (1 + .04 * f), hp, atk, more: 1 + .10 * f * clamp((l - 2) / 10) };
}
export const tough = l => { const b = 11 + 2.6 * (l - 1), u = usual(l); return (b + u.atk - Math.min(1, l * 1)) * u.more / (b + oldArm(l)); };
export const bite = l => { const u = usual(l), hp = 100 + 16 * (l - 1) + 15 * Math.min(8, l / 2.2); return (1 + u.hp / hp) / (1 - shareOf(u.guard, l)); };

// ---------- rolling a find ----------
const pick = (L, w, rnd) => { let n = 0; for (const q of L) n += w(q); let r = rnd() * n; for (const q of L) if ((r -= w(q)) <= 0) return q; return L.at(-1); };
export const ODDS = { foe: [62, 30, 7.4, .6], hard: [30, 47, 20, 3], chest: [30, 46, 20, 4], shop: [30, 52, 18, 0], hunt: [0, 48, 42, 10], boss: [0, 30, 52, 18], gift: [0, 60, 36, 4] };
export const CHANCE = { foe: .11, hard: .34 }; // how often something falls when a foe does
export function rarity(from, lvl, luck, rnd) { const w = ODDS[from].map((x, i) => x * (i ? 1 + luck * i : 1)); if (lvl < 3 && from !== 'boss') w[3] = 0; if (lvl < 2) w[2] *= .4; return pick([0, 1, 2, 3], i => w[i], rnd); }
// which weapons may fall: the ones she has, and those that anybody could own
const early = w => w.at === 'start' || w.at === 'calling' || w.at?.from === 'story' || w.at?.from === 'shop' || w.at?.from === 'master';
export function roll(o, rnd = Math.random) { // o: { lvl, zone, from, luck, own, arms, arm, worn: how many pieces of each set she wears (those come together more easily), slot, r, set, plus, n }
  const lvl = o.lvl, from = o.from || 'foe', l = Math.round(clamp(lvl + (o.plus ?? (from === 'boss' || from === 'hunt' ? 1 : [-1, 0, 0, 1][rnd() * 4 | 0])), 1, TOP)), r = o.r ?? rarity(from, lvl, o.luck || 0, rnd), it = { i: o.n || 0, l, r, m: [] };
  let s = o.slot || (rnd() < .23 && !o.set && !o.armour ? 'arm' : pick(SLOTS5, k => k === 'coat' ? 1.1 : 1, rnd)); it.s = s;
  if (s === 'arm') {
    const L = WEAPONS.map(w => [w, `${w.kind}_${w.id}`]).filter(([w, id]) => o.own?.includes(id) || early(w) && firstOf(id).l <= l + 1), mine = q => (o.arms?.includes(q[0].kind) ? q[0].kind === o.arm ? 7 : 2.2 : .8) * (o.own?.includes(q[1]) ? 1.4 : 1) * (firstOf(q[1]).l > l - 7 ? 1 : .5); it.b = pick(L, mine, rnd)[1];
  } else {
    const L = Object.values(SETS).filter(q => q.parts[s] && (o.set ? q.id === o.set : q.lv <= Math.max(1, l) && (!q.great || r > 0))), S = pick(L.length ? L : [SETS.warden], q => (q.at.includes(o.zone) ? q.great ? 17 : 5 : q.great ? .6 : 1) * Math.exp(-Math.max(0, l - q.lv - (q.great ? 7 : 3)) / (q.great ? 5 : 2.6)) * (1 + (q.great ? 1.5 : .6) * Math.min(4, o.worn?.[q.id] || 0)), rnd); it.b = S.id; if (!S.parts[s]) it.s = s = Object.keys(S.parts)[0];
    const v = rnd() < .5 ? 0 : rnd() * S.dyes.length | 0; if (v) it.c = v;
  }
  const L = [...POOL[s]]; for (let n = r === 3 ? 3 : r; n > 0; n--) { const k = L.splice(rnd() * L.length | 0, 1)[0], b = BONUS[k], x = b.of(l) * (.72 + .28 * rnd()) * (1 + .12 * (r - 1)); it.m.push([k, b.pc ? Math.round(x * 1000) / 1000 : b.ten ? one(x) : Math.max(1, Math.round(x))]); }
  if (r === 3) { const P = s === 'arm' ? HANDED : Object.keys(EPITHET); it.p = P[rnd() * P.length | 0]; } return it;
}

// ---------- names, worth, the smith ----------
export const baseName = it => it.s === 'arm' ? WEAPON[it.b]?.name || 'Weapon' : SETS[it.b]?.parts[it.s]?.[1] || 'Clothes';
export const nameOf = it => it.p ? `${baseName(it)}, ${EPITHET[it.p]}` : it.m?.length ? `${BONUS[it.m[0][0]].word} ${baseName(it).replace(/^The /, '')}` : baseName(it);
export const modelOf = it => SETS[it.b]?.parts[it.s]?.[0] || null;
export const dyeOf = it => it.d || SETS[it.b]?.dyes[it.c || 0]?.slice(1) || [null, null];
export const scrapOf = it => Math.round((1 + it.l * .25) * [1, 2, 4.5, 11][it.r]); // what is left when it is taken apart
export const priceOf = it => Math.round((18 + 9 * it.l) * [1, 1.9, 3.8, 9][it.r] / 5) * 5; // what a trader asks
export const raiseCost = (it, lvl) => { const n = Math.max(0, Math.min(TOP, lvl) - it.l); return n ? { n, scrap: Math.ceil(n * (1.5 + .35 * lvl) * [.8, 1, 1.5, 2.3][it.r]), coins: Math.round(n * (6 + 2.2 * lvl) * [.8, 1, 1.5, 2.3][it.r] / 5) * 5 } : null; }; // up to her own level
export const raised = (it, lvl) => { const l = Math.min(TOP, lvl); return { ...it, l, m: it.m.map(([k, v]) => { const b = BONUS[k], x = v * b.of(l) / b.of(it.l); return [k, b.pc ? Math.round(x * 1000) / 1000 : b.ten ? one(x) : Math.round(x)]; }) }; };
export const line = ([k, v]) => { const b = BONUS[k]; return { n: b.name, v: `${b.pc ? Math.round(v * 1000) / 10 : v}${b.pc ? '%' : ''}` }; };
// a hero who had her journey before there were finds, and one who starts later in the story, wears what is usual at her level
export function outfitFor(s, set, dyes, rnd = Math.random) {
  const S = SETS[set] || SETS.warden, on = {}, bag = [], l = clamp(s.lvl, 1, TOP), r = s.lvl >= 8 ? 2 : s.lvl >= 3 ? 1 : 0; for (const k of SLOTS5) { const O = S.parts[k] ? S : SETS.warden, it = roll({ lvl: l, plus: 0, r: k === 'coat' || k === 'boots' ? r : Math.max(0, r - 1), slot: k, set: O.id, from: 'gift' }, rnd); it.c = 0; if (dyes && (dyes[0] || dyes[1])) it.d = dyes; on[k] = it; } return { on, bag };
}

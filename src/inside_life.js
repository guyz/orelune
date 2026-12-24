// Life in the rooms: who can be met there and what they say about the place, a board game, a clock to wind, letters, a bed for the night and a cat.
import { fault } from './safe.js';
import { skin, write } from './skin.js';
import { move } from './rig.js';
const PI = Math.PI, hyp = Math.hypot, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), DAY = 540; // a day in the rooms lasts nine minutes
// ---------- who can be met where ----------
// [room, person, spot, hours, how]. hours: parts of the day from 0 (morning) to 1. The first free person of a room is there when the hero comes in for the first time, and so is everybody marked 'too'
export const FOLK = [
  ['inn', 'dalha', 'dalha', [[.64, .94]]], ['inn', 'farmer', 'guest', [[.70, .97]], 'too'],
  ['gran', 'sorin', 'guest', [[.28, .46]]], ['gran', 'muryeong', 'guest', []],
  ['hall', 'muryeong', 'muryeong', [[.46, .64]]], ['hall', 'captain', 'captain', [[.22, .36]], 'too'],
  ['smith', 'captain', 'smith', [[.42, .58]]], ['smith', 'farmer', 'smith', [[.12, .22]]],
  ['hesk', 'hesk', 'hesk', [[.62, 1]]], ['tamsin', 'tamsin', 'tamsin', [[.56, .92]]],
  ['orsel', 'orsel', 'orsel', [[.60, 1]]], ['orsel', 'tock', 'tock', [[.66, .96]], 'too'],
  ['bram', 'bram', 'bram', [[.30, .50], [.66, 1]]], ['masks', 'sable', 'sable', [[.26, .60]]],
  ['boat', 'jonna', 'jonna', [[.52, .96]]], ['boat', 'merrit', 'guest', [[.66, .94]], 'too'],
  ['loft', 'fitch', 'fitch', [[.16, .56]]], ['loft', 'nib', 'nib', [[.30, .48]], 'too'],
];
// what they say about the room, one after the other, before they talk of other things
export const SAY = {
  inn: {
    dalha: [[['dalha', 'Shut the door, the soup is getting cold. Welcome to The Dry Oar.'], ['ara', 'Is that the oar? Over the fire?'], ['dalha', 'My father hung it there on the day he gave up fishing. He said it had been wet long enough.']], [['dalha', 'The room upstairs is yours whenever you are here. No Warden has ever paid for that bed.'], ['dalha', 'The mirror is good too. People go up looking tired and come down with a new scarf.']]],
    farmer: [[['farmer', 'Sit down, sit down. Do you know Nine Lamps? Three stones in a row and you have won.'], ['farmer', 'I have played at this table for thirty years. I am nearly good at it.']], [['farmer', 'That cat belongs to nobody. It tells us so every evening, from the best seat in the house.']]],
  },
  gran: {
    sorin: [[['sorin', 'Oh. You have caught me with a duster. I live just behind this house, so I look in now and then.'], ['ara', 'You have kept it all as it was.'], ['sorin', 'I moved the chair once. It felt so wrong that I came back at night and moved it again.']], [['sorin', 'I can read stones that are older than the river. I have not read one of those letters. They have your name on them.']]],
    muryeong: [[['muryeong', 'I come here to water the plants. That is what I tell people.'], ['muryeong', 'Your grandmother and I argued in this room for forty years. It is very quiet in here now.']], [['muryeong', 'She finished every lantern she ever began, except the one on that bench. I think she left it for somebody.']]],
  },
  hall: {
    muryeong: [[['muryeong', 'Nine lanterns, one for every Warden before you. I dust them myself. The captain drops things.'], ['ara', 'There is a tenth hook.'], ['muryeong', 'Is there? So there is.']], [['muryeong', 'Walk on the map if you like. Everybody does. The marsh is worn quite thin, because the children want wet feet.']]],
    captain: [[['captain', 'I stand here when it rains. I can see the door and I can feel the fire. That is called strategy.']], [['captain', 'Forty people can sleep in this hall when the river rises. Last time we were fifty, and nobody slept at all.']]],
  },
  smith: {
    captain: [[['captain', 'I keep this forge going myself. A watch that cannot mend its spears is a crowd with sticks.'], ['captain', 'The anvil is yours if you need it. Hit the iron, not the anvil. It took me a year to learn that.']], [['captain', 'The painted shield on the wall was my grandfather\'s. He hit more people with it than he ever hid behind it.']]],
    farmer: [[['farmer', 'Do not mind me. My hoe had an argument with a stone, and the stone was right.']], [['farmer', 'It is the warmest room in the village. I break a lot of hoes in winter.']]],
  },
  hesk: { hesk: [[['hesk', 'Mind the fleece, it is asleep. So was I.'], ['hesk', 'I built the door on this side so that I would not have to look at the keep over breakfast.']], [['hesk', 'Go on, look through the glass. It came down from the keep with me, under my coat. I was twelve, and it was longer than I was.']]] },
  tamsin: { tamsin: [[['tamsin', 'Step on the wide boards. The narrow ones are only there to make the floor look bigger.']], [['tamsin', 'Twice a year the water comes up through that hatch. I hang the soup one hook higher and we go on.']]] },
  orsel: { orsel: [[['orsel', 'Do not lean on anything that glows.'], ['ara', 'And the window?'], ['orsel', 'Broken bowls. All of it. Better now than when they were bowls.']], [['orsel', 'Sand, ash, patience. Two of them are free out here.']]], tock: [[['tock', 'I am allowed to touch three things in here. I have touched eleven!']], [['tock', 'The crooked ones in front are mine! Orsel says crooked glass holds the light longer. I think that was a joke. It is hard to tell.']]] },
  bram: { bram: [[['bram', 'You climbed all that way for a cup of tea? There is one cup. We take turns.']], [['bram', 'One peg for every street lamp I look after. When one of them goes out I feel it in my knee, even up here.']]] },
  masks: { sable: [[['sable', 'Do not try on the third one from the left. It is a very good likeness of somebody who is still looking for it.']], [['sable', 'I come here to be stared at by faces that at least admit they are masks.']]] },
  boat: {
    jonna: [[['jonna', 'Come in, sit, eat. And mind your head, that is a keel.'], ['ara', 'Your back wall is a boat.'], ['jonna', 'She would not float any more, and I would not let them burn her. So we turned her over and built the rest of the house around her.']], [['jonna', 'Whoever rings that bell pays for everybody. It is a good bell. It has bought me a new stove.']]],
    merrit: [[['merrit', 'I have tied up every boat that ever came in here. This is the only one that never drifts.']], [['merrit', 'When the wind stands in the south you can hear her timbers talk. She thinks she is still at sea. Nobody has the heart to tell her.']]],
  },
  loft: {
    fitch: [[['fitch', 'Come in, stand anywhere you like. If your foot is caught, keep still and tell me the colour of the cord.']], [['fitch', 'That hatch is the best window on the coast. I have watched six storms from it and one wedding. I was dry for the storms.']]],
    nib: [[['nib', 'I can slide down the hoist rope all the way to the quay! I have never done it. Nobody has ever seen me do it.']], [['nib', 'That heap of net is a mountain. I am the only one who has been to the top, so I got to name it. It is called Nib.']]],
  },
};
// letters in Grandmother's desk, never sent. %N is the hero's name
export const LETTERS = [
  ['"Dear %N, the frost took the beans again. I have hung your lantern lower, so you can reach it when you come."', 'She never sent this one.'],
  ['"Dear %N, a cat has moved in. I told it to go home. It looked round the room and sat down."'],
  ['"Dear %N, the elder and I are not speaking. He wants to hang my lantern in the hall beside the others. I told him I am still using it."'],
  ['"Dear %N, today I walked to the end of the old road and looked at the night on the other side. It was very tidy. I did not stay."', 'So she had been that far. She never told me.'],
  ['"Dear %N, I saw night glass once, in the canyon. Your own lamp burns in it a little longer than it should. I have looked for it ever since."'],
  ['"Dear %N, the clock has stopped, and my hands cannot turn the key any more. Would you do it, when you come?"'],
  ['"Dear %N, if you are reading this you have found the last drawer, so you must be tall enough. The staff is for you. The grip will feel strange at first. It is only used to me."', 'Seven letters. She had put my name on every one of them.'],
];
// ---------- sounds that no recording has: a purr, and the beat of a clock ----------
function purr(S, k = 1) {
  const C = S?.c; if (!C || !S.s || C.state !== 'running') return; const t = C.currentTime + .05, o = C.createOscillator(), f = C.createBiquadFilter(), g = C.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 230; f.Q.value = 1.4; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(S.s); let u = t; o.frequency.setValueAtTime(26, t);
  for (let i = 0; i < 4; i++) { o.frequency.setTargetAtTime(27.5, u, .05); g.gain.setTargetAtTime(.30 * k, u, .10); u += .72; g.gain.setTargetAtTime(.05 * k, u, .05); u += .12; o.frequency.setTargetAtTime(23.5, u, .05); g.gain.setTargetAtTime(.20 * k, u, .12); u += .86; g.gain.setTargetAtTime(.03 * k, u, .05); u += .14; } g.gain.setTargetAtTime(0, u, .15); o.start(t); o.stop(u + 1); o.onended = () => g.disconnect();
}
function beat(S, high, k) {
  const C = S?.c; if (!C || !S.s || C.state !== 'running' || k < .02) return; const t = C.currentTime + .01, o = C.createOscillator(), f = C.createBiquadFilter(), g = C.createGain(); o.type = 'square'; o.frequency.setValueAtTime(high ? 1900 : 1450, t); o.frequency.exponentialRampToValueAtTime(high ? 620 : 480, t + .018); f.type = 'bandpass'; f.frequency.value = high ? 1500 : 1150; f.Q.value = 2.2; g.gain.setValueAtTime(.12 * k, t); g.gain.exponentialRampToValueAtTime(.0004, t + .055); o.connect(f); f.connect(g); g.connect(S.s); o.start(t); o.stop(t + .07); o.onended = () => g.disconnect();
}
// the keys belong to one page for a while and are given back as they were
function lend(ui, fn) { const was = Object.getOwnPropertyDescriptor(ui, 'key'); ui.key = fn; return () => { if (ui.key !== fn) return; if (was) Object.defineProperty(ui, 'key', was); else delete ui.key; }; }
// ---------- the cat: curled up beside the fire; stroked, it sits up, looks at the hero and purrs ----------
const put = (B, x, y, z, a, p, r, g, b, h = 1) => { const c = Math.cos(a), s = Math.sin(a), u = Math.cos(p), v = Math.sin(p); B?.add([c, -s * u, s * v * h, x, s, c * u, -c * v * h, y, 0, v, u * h, z, 0, 0, 0, 1], r, g, b); };
export class HouseCat {
  constructor(L, room, x, y, yaw, c) { Object.assign(this, { L, room, x, y, yaw, c, up: 0, hy: 0, hp: 0, turn: 0 }); }
  stroke() { const G = this.L.G; this.up = 7.5; this.turn = 1; G.snd.play('cat', .45); purr(G.snd, 1); }
  tick(dt) {
    const L = this.L, G = L.G, I = L.I; if (!I.here || I.room !== this.room) return; const B = L.life?.peek?.()?.bits; if (!B?.cat_curl) return; const z = L.z(this.x, this.y), t = G.time, [r, g, b] = this.c, a = G.a.pos; this.up = Math.max(0, this.up - dt);
    if (!this.up) { put(B.cat_curl, this.x, this.y, z, this.yaw, 0, r, g, b, 1 + .024 * Math.sin(t * 1.7)); return; }
    const w = Math.atan2(a.x - this.x, -(a.y - this.y)) - this.yaw, d = cl(Math.atan2(Math.sin(w), Math.cos(w)), -1.2, 1.2), k = 1 - Math.exp(-dt * 5), nod = this.up < 6.6 ? .10 * Math.sin(t * 2.1) - .10 : -.16; this.hy += (d - this.hy) * k; this.hp += (nod - this.hp) * k; put(B.cat_sit, this.x, this.y, z, this.yaw, 0, r, g, b, 1 + .010 * Math.sin(t * 9)); const s = Math.sin(this.yaw), c = Math.cos(this.yaw); put(B.cat_head, this.x + s * .10, this.y - c * .10, z + .485, this.yaw + this.hy, this.hp, r, g, b);
  }
}
// ---------- Nine Lamps: nine points, three stones each. Lay them down, then move them along the lines; three in a row win ----------
const ROW = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], NEAR = Array.from({ length: 9 }, (_, i) => [...new Set(ROW.flatMap(([a, b, c]) => i === a || i === c ? [b] : i === b ? [a, c] : []))]);
export const rules = {
  won: b => { for (const r of ROW) if (b[r[0]] && b[r[0]] === b[r[1]] && b[r[1]] === b[r[2]]) return r; return null; },
  moves(b, p) { const n = b.filter(Boolean).length, mine = b.filter(q => q === p).length, L = []; if (mine < 3) { for (let i = 0; i < 9; i++) if (!b[i] && (n || i !== 4)) L.push([-1, i]); } else for (let i = 0; i < 9; i++) if (b[i] === p) for (const j of NEAR[i]) if (!b[j]) L.push([i, j]); return L; },
  play(b, p, [i, j]) { const c = b.slice(); if (i >= 0) c[i] = 0; c[j] = p; return c; },
  worth(b, p, d, M = new Map()) { if (rules.won(b)) return -50 - d; if (!d) return 0; let k = d * 2 + p - 1; for (const q of b) k = k * 3 + q; let m = M.get(k); if (m !== undefined) return m; m = -99; const L = rules.moves(b, p); if (!L.length) m = -rules.worth(b, 3 - p, d - 1, M); for (const q of L) m = Math.max(m, -rules.worth(rules.play(b, p, q), 3 - p, d - 1, M)); M.set(k, m); return m; },
  think(b, p, slip = .2) { const L = rules.moves(b, p).sort(() => Math.random() - .5); if (!L.length) return null; if (Math.random() < slip) { const ok = L.filter(q => rules.worth(rules.play(b, p, q), 3 - p, 1) < 50); return (ok.length ? ok : L)[0]; } let best = L[0], m = -99; const M = new Map(); for (const q of L) { const v = -rules.worth(rules.play(b, p, q), 3 - p, 5, M); if (v > m) { m = v; best = q; } } return best; },
};
const TALK = {
  farmer: { slip: .34, start: ['Your stones are the amber ones. I am the river.', 'Again? My barley is not going anywhere.'], good: ['Hm. I did not see that.', 'My father used to do that. I never forgave him.', 'Oh, that is a nasty little stone.'], win: ['Well, well. Take the coins. I will tell my wife I lost them honestly.'], again: ['Beaten again. I blame the cat.'], lose: ['Ha! Thirty years, and it still feels like the first time.'], draw: ['Forty moves and nobody is any wiser. That is a farmer\'s game.'] },
  merrit: { slip: .16, start: ['Amber for you. Blue for the harbour.', 'Sit down, then. The tide is not due yet.'], good: ['You tie a tight knot.', 'Hm. Mind the other rope, I always say.'], win: ['That was seamanship. Here, you have earned it.'], again: ['You again. I shall have to learn your name.'], lose: ['Moored. All three of you.'], draw: ['Slack water. Nobody goes anywhere.'] },
  dalha: { slip: .22, start: ['Quickly, before somebody wants soup.', 'One more. The pots can wait.'], good: ['Cheeky.', 'I saw that. I only did not see it in time.'], win: ['You win. That is the last time I play with a full pot on the fire.'], again: ['Take it, take it. You could pay for supper with that.'], lose: ['Three in a row! And I was watching the soup the whole time.'], draw: ['Enough. The soup has won.'] },
  jonna: { slip: .22, start: ['I play standing up. It saves time.', 'Come on, then. The kettle is slow today.'], good: ['Look at you!', 'Oh, you are one of those.'], win: ['Beaten at my own bar. Here.'], again: ['Again! I should charge you rent for that stool.'], lose: ['And that is why the house always stands.'], draw: ['Nobody wins, so everybody eats.'] },
};
const CSS = `#nine{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(14,6,14,.55);transition:opacity .25s;z-index:30}#nine.off{opacity:0;pointer-events:none}#nine .in{position:relative;display:flex;gap:2rem;padding:2rem 2.2rem;width:min(66rem,calc(96*var(--w)));transition:transform .35s cubic-bezier(.2,.9,.25,1)}#nine.off .in{transform:translateY(2rem) scale(.98)}#nine canvas.nb{position:relative;width:min(36rem,calc(54*var(--w)),calc(80*var(--h)));height:min(36rem,calc(54*var(--w)),calc(80*var(--h)));cursor:pointer;flex:none;border-radius:.6rem}#nine .r{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;color:var(--ink);font:500 1.16rem/1.5 var(--book);text-align:center;min-width:0}#nine .b{position:relative;width:12.5rem;height:13rem;flex:none}#nine .b i{position:absolute;inset:.5rem;background:center 12%/cover no-repeat;border-radius:.4rem}#nine h3{margin:.6rem 0 0;min-height:2rem}#nine .s{min-height:4.6rem;margin:.4rem 0;font-size:1.28rem}#nine .h{margin:auto 0 .8rem;padding-top:.6rem;color:var(--soft);font-size:1.05rem}#nine .k{display:flex;gap:.8rem;flex-wrap:wrap;justify-content:center}@media(max-width:56rem){#nine .in{gap:1rem;padding:1.4rem}#nine .b{width:8rem;height:8.5rem}}`;
export class NineLamps {
  constructor(L, who, actor) {
    const G = L.G, ui = G.ui; Object.assign(this, { L, G, ui, who, actor, T: TALK[who] || TALK.farmer, at: 7, from: -1, t: 0, gone: 0, over: 0, first: 1, stones: [], word: '', pd: {} }); if (!document.getElementById('ninecss')) { const s = document.createElement('style'); s.id = 'ninecss'; s.textContent = CSS; document.head.append(s); }
    const e = this.e = document.createElement('div'); e.id = 'nine'; e.className = 'off'; e.innerHTML = '<div class="in"><canvas class="nb"></canvas><div class="r"><div class="b"><i></i></div><h3></h3><p class="s"></p><p class="h"></p><div class="k"><button data-n="again">Play again</button><button data-n="leave">Leave the table</button></div></div></div>'; document.body.append(e); const q = s => e.querySelector(s); this.c = q('canvas.nb'); this.c.width = this.c.height = 1080; this.g = this.c.getContext('2d'); const pic = ui.face(who, 1); q('.b i').style.backgroundImage = `url(${pic})`; ui.alive?.show(G, who, pic, q('.b i'), () => !this.gone); this.say_ = q('.s'); this.how = q('.h'); this.btn = q('[data-n=again]');
    q('[data-n=leave]').onclick = () => this.leave(); this.btn.onclick = () => this.start(); this.c.onmousemove = m => { const i = this.hit(m); if (i >= 0) this.at = i; }; this.c.onclick = m => { const i = this.hit(m); if (i >= 0) { this.at = i; this.press(); } }; G.inp.x = G.inp.y = 0; ui.talking = actor || true; ui.lines = []; ui.typing = 0; this.back_ = lend(ui, c => this.key(c)); ui.hud?.classList.add('off'); G.snd.play('open');
    requestAnimationFrame(() => { if (this.gone) return; e.classList.remove('off'); try { skin(q('.in'), 'paper', { out: 8, seed: 9 }); write(q('h3'), G.people[who]?.info.short || '', 1.7, { fill: '#8d2f1d' }); } catch (x) { fault('the board', x); } }); this.start(); const run = n => { if (this.gone) return; const dt = Math.min(.05, (n - (this.n0 || n)) / 1000); this.n0 = n; try { this.tick(dt); } catch (x) { fault('the board', x); this.leave(); return; } requestAnimationFrame(run); }; requestAnimationFrame(run);
  }
  pick(k) { const L = this.T[k]; return L[Math.random() * L.length | 0]; }
  say(t) { this.word = t; this.say_.textContent = `"${t}"`; this.G.snd.word?.(this.who, t, 1); this.ui.alive?.tell(t); }
  start() { if (!this.over && this.b) return; this.b = Array(9).fill(0); this.stones = []; for (const p of [1, 2]) for (let i = 0; i < 3; i++) this.stones.push({ p, i, at: -1, ...this.rest(p, i), z: 0 }); this.n = 0; this.from = -1; this.over = 0; this.row = null; this.glow = 0; this.turn = this.first; this.wait = .9; this.say(this.pick('start')); this.btn.style.display = 'none'; this.G.snd.play('coindish') || this.G.snd.play('ui'); this.tell(); }
  tell() { const mine = this.b.filter(q => q === 1).length; this.how.textContent = this.over ? (document.body.classList.contains('touch') ? '' : 'E plays again, Esc leaves the table.') : this.turn === 2 ? 'Wait for the other side.' : mine < 3 ? this.n ? 'Lay a stone on a free point. Three in a row win.' : 'Lay a stone on a free point, but the first may not lie in the middle.' : this.from < 0 ? 'Choose one of your stones.' : 'Move it along a line to a free point.'; }
  xy(i) { return [540 + (i % 3 - 1) * 270, 540 + ((i / 3 | 0) - 1) * 270]; }
  rest(p, i) { return { x: p === 1 ? 300 + i * 118 : 780 - i * 118, y: p === 1 ? 1008 : 72 }; }
  hit(m) { const x = m.offsetX / this.c.clientWidth * 1080, y = m.offsetY / this.c.clientHeight * 1080; /* its own measure, right on a turned page too */ let b = -1, d = 130; for (let i = 0; i < 9; i++) { const [u, v] = this.xy(i), l = hyp(u - x, v - y); if (l < d) { d = l; b = i; } } return b; }
  key(c) { const d = { ArrowUp: -3, KeyW: -3, ArrowDown: 3, KeyS: 3, ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[c]; if (d) this.step(d); else if (c === 'Escape') this.leave(); else if (['KeyE', 'Enter', 'Space'].includes(c)) this.press(); return true; }
  step(d) { const x = this.at % 3, y = this.at / 3 | 0, u = Math.abs(d) === 1 ? cl(x + d, 0, 2) : x, v = Math.abs(d) === 3 ? cl(y + d / 3, 0, 2) : y; if (u + v * 3 !== this.at) { this.at = u + v * 3; this.G.snd.play('ui'); } }
  pad(p) { const was = this.pd, X = p.axes[0] || 0, Y = p.axes[1] || 0, now = this.pd = { l: !!p.buttons[14]?.pressed || X < -.6, r: !!p.buttons[15]?.pressed || X > .6, u: Y < -.6, d: Y > .6, b: !!p.buttons[1]?.pressed }; if (now.l && !was.l) this.step(-1); if (now.r && !was.r) this.step(1); if (now.u && !was.u) this.step(-3); if (now.d && !was.d) this.step(3); if (now.b && !was.b) this.leave(); }
  press() {
    if (this.over) { this.start(); return; } if (this.turn !== 1 || this.wait > 0) return; const L = rules.moves(this.b, 1), i = this.at; if (this.b.filter(q => q === 1).length < 3) { const q = L.find(q => q[1] === i); q ? this.make(q) : this.G.snd.play('no'); return; }
    if (this.b[i] === 1) { this.from = this.from === i ? -1 : L.some(q => q[0] === i) ? i : -1; this.G.snd.play(this.from >= 0 ? 'ui' : 'no'); this.tell(); return; } const q = L.find(q => q[0] === this.from && q[1] === i); q ? this.make(q) : this.G.snd.play('no');
  }
  make([i, j]) {
    const p = this.turn, s = this.stones.find(q => q.p === p && q.at === i), [x, y] = this.xy(j); if (!s) return; this.b = rules.play(this.b, p, [i, j]); s.at = j; s.x0 = s.x; s.y0 = s.y; s.x1 = x; s.y1 = y; s.k = 0; this.n++; this.from = -1; this.G.snd.play('glasstap', .8) || this.G.snd.play('ui'); const w = rules.won(this.b); if (w) return this.end(p, w); if (this.n >= 40) return this.end(0); this.turn = 3 - p; if (!rules.moves(this.b, this.turn).length) this.turn = p; this.wait = this.turn === 2 ? .7 + Math.random() * .7 : .25; if (p === 1 && this.n > 3 && rules.worth(this.b, 2, 3) < -40) this.say(this.pick('good')); this.tell();
  }
  end(p, row) {
    const G = this.G, D = this.L.data; this.over = 1; this.row = row; this.first = p === 1 ? 2 : 1; const day = Math.floor((G.save.time + (D.shift || 0)) / DAY); D.games = (D.games || 0) + 1;
    if (p === 1) { D.wins = (D.wins || 0) + 1; this.say(this.pick(D.wins > 1 ? 'again' : 'win')); G.snd.play('quest') || G.snd.play('ui'); if (D.paid !== day) { D.paid = day; G.save.coins += 15; G.snd.play('coin'); G.ui.toast('+15 coins', 'coin'); } } else { this.say(this.pick(p ? 'lose' : 'draw')); G.snd.play(p ? 'no' : 'ui'); }
    try { this.actor?.ges?.play(p === 1 ? 'shrug' : p ? 'laugh' : 'yes'); } catch (e) { /* a gesture is not worth a fault */ } this.btn.style.display = ''; this.tell(); G.store();
  }
  leave() { this.G.snd.word?.('', '', 1); if (this.gone) return; this.gone = 1; const ui = this.ui; this.back_(); ui.talking = null; ui.opts = null; ui.closedAt = performance.now(); ui.hud?.classList.remove('off'); this.e.classList.add('off'); this.G.snd.play('ui'); setTimeout(() => this.e.remove(), 400); this.L.board = null; }
  tick(dt) {
    this.t += dt; const pad = [...(navigator.getGamepads?.() || [])].find(q => q?.connected); if (pad) this.pad(pad); if (this.G.film || !this.G.playing) { this.leave(); return; } if (this.wait > 0) this.wait -= dt; else if (!this.over && this.turn === 2) { const q = rules.think(this.b, 2, this.T.slip); if (q) this.make(q); else this.turn = 1; }
    for (const s of this.stones) if (s.k !== undefined && s.k < 1) { s.k = Math.min(1, s.k + dt / .34); const k = 1 - (1 - s.k) ** 3; s.x = s.x0 + (s.x1 - s.x0) * k; s.y = s.y0 + (s.y1 - s.y0) * k; s.z = Math.sin(s.k * PI) * 46; } if (this.row) this.glow = Math.min(1, this.glow + dt * 1.6); this.paint();
  }
  // the table, drawn like the rest of the game: flat tones and ink
  wood() {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 1080; let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; g.fillStyle = '#9b6d49'; g.fillRect(0, 0, 1080, 1080); for (let i = 0; i < 5; i++) { const y = i * 216; g.fillStyle = ['#a0724d', '#8f6342', '#a67a54', '#97694a', '#8a5f40'][i]; g.fillRect(0, y, 1080, 216); g.strokeStyle = 'rgba(70,38,28,.30)'; g.lineWidth = 3; for (let j = 0; j < 7; j++) { const v = y + 18 + r() * 180, a = r() * 14, x0 = r() * 500, l = 260 + r() * 560; g.beginPath(); for (let x = x0; x < x0 + l; x += 20) g.lineTo(x, v + Math.sin(x * .008 + a) * 7); g.stroke(); } g.strokeStyle = '#4a2a20'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y + 2); g.stroke(); }
    const P = (d, x0, x1) => { g.beginPath(); for (let s = 0; s < 4; s++) for (let k = 0; k <= 12; k++) { const u = x0 + (x1 - x0) * k / 12, w = (r() - .5) * d, [x, y] = [[u, x0 + w], [x1 + w, u], [x0 + x1 - u, x1 + w], [x0 + w, x0 + x1 - u]][s]; g.lineTo(x, y); } g.closePath(); }; g.fillStyle = 'rgba(40,18,24,.38)'; g.save(); g.translate(14, 20); P(3, 142, 938); g.fill(); g.restore(); g.fillStyle = '#5a6672'; P(9, 142, 938); g.fill(); g.lineWidth = 9; g.strokeStyle = '#241a22'; g.stroke(); g.save(); g.clip(); g.fillStyle = '#66737f'; g.beginPath(); g.moveTo(142, 142); g.lineTo(938, 142); g.lineTo(938, 210); g.bezierCurveTo(700, 330, 420, 260, 142, 520); g.fill(); g.strokeStyle = 'rgba(30,34,44,.35)'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = 160 + r() * 740, y = 160 + r() * 740; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 60, y + (r() - .5) * 20); g.stroke(); } g.restore();
    g.strokeStyle = '#d9d3bd'; g.lineCap = 'round'; g.lineWidth = 9; for (const [a, , b] of ROW) { const [x, y] = this.xy(a), [u, v] = this.xy(b); g.beginPath(); for (let k = 0; k <= 14; k++) g.lineTo(x + (u - x) * k / 14 + (r() - .5) * 3, y + (v - y) * k / 14 + (r() - .5) * 3); g.stroke(); } for (let i = 0; i < 9; i++) { const [x, y] = this.xy(i); g.fillStyle = '#3a4450'; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#d9d3bd'; g.stroke(); g.fillStyle = '#2c343f'; g.beginPath(); g.arc(x - 4, y - 7, 40, 0, 7); g.fill(); } return c;
  }
  paint() {
    const g = this.g, t = this.t; g.drawImage(this.back ||= this.wood(), 0, 0); if (this.row) { const [x, y] = this.xy(this.row[0]), [u, v] = this.xy(this.row[2]); g.lineCap = 'round'; for (const [w, a] of [[74, .22], [44, .4], [18, .95]]) { g.strokeStyle = `rgba(255,206,110,${a * this.glow})`; g.lineWidth = w + 5 * Math.sin(t * 4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (u - x) * this.glow, y + (v - y) * this.glow); g.stroke(); } }
    if (this.turn === 1 && !this.over && this.wait <= 0) { const L = rules.moves(this.b, 1), put1 = this.b.filter(q => q === 1).length < 3; for (const [i, j] of L) if (put1 || i === this.from) { const [x, y] = this.xy(j); g.fillStyle = `rgba(255,214,130,${.42 + .22 * Math.sin(t * 4 + j)})`; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); } const [x, y] = this.xy(this.at); g.lineWidth = 9; g.strokeStyle = '#ffe0a0'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, y, 74 + 3 * Math.sin(t * 5), k * PI / 2 + t * .5 + .25, k * PI / 2 + t * .5 + 1.25); g.stroke(); } }
    for (const s of [...this.stones].sort((a, b) => a.z - b.z)) this.stone(s);
  }
  stone(s) {
    const g = this.g, up = s.at >= 0 && s.at === this.from ? 22 + 5 * Math.sin(this.t * 6) : s.z, R = 47, a = s.p === 1, y = s.y - up, blob = (x, y, r, k = .05) => { g.beginPath(); for (let i = 0; i <= 28; i++) { const q = i / 28 * PI * 2; g.lineTo(x + Math.cos(q) * r * (1 + k * Math.sin(q * 3 + s.i * 2 + s.p)), y + Math.sin(q) * r * .94 * (1 + k * Math.cos(q * 2 + s.i))); } g.closePath(); }; g.fillStyle = 'rgba(20,10,22,.42)'; blob(s.x + 8 + up * .5, s.y + 12 + up * .35, R); g.fill(); if (a) { const q = g.createRadialGradient(s.x, y, 20, s.x, y, 105); q.addColorStop(0, 'rgba(255,190,80,.42)'); q.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = q; g.fillRect(s.x - 110, y - 110, 220, 220); }
    g.fillStyle = a ? '#b8692a' : '#2b3a52'; blob(s.x, y, R); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1f141c'; g.stroke(); g.save(); g.clip(); g.fillStyle = a ? '#e39a3a' : '#40567a'; blob(s.x - 6, y - 9, R * .92); g.fill(); g.fillStyle = a ? '#ffc869' : '#5f7ba3'; blob(s.x - 12, y - 17, R * .62); g.fill(); g.restore(); g.fillStyle = a ? '#fff3cf' : '#cfe0f2'; g.beginPath(); g.ellipse(s.x - 18, y - 24, 12, 7, -.6, 0, 7); g.fill();
  }
}
// ---------- all of it together ----------
export class RoomLife {
  constructor(I) { this.I = I; this.G = I.G; this.cats = []; this.beatT = 0; import('./life.js').then(m => { this.life = m; for (const c of this.cats) m.guests?.add(c); }).catch(() => {}); }
  get data() { return this.I.data; } z(x, y) { return this.I.P?.f.z(x, y) ?? 0; }
  day(o = 0) { return ((((this.G.save.time || 0) + (this.data.shift || 0)) / DAY + o) % 1 + 1) % 1; } // how much of the day has gone by
  built(W, P) { // the moving pieces, once the rooms stand
    for (const [room, x, y, yaw, c] of P.cats || []) { const k = new HouseCat(this, room, x, y, yaw, c); this.cats.push(k); this.life?.guests?.add(k); } const q = P.clock; if (q && W.kit.inPend) { const add = (n, x, y, z) => { const m = W.piece(n); m.position.set(x, y, z); P.group.add(m); return m; }; this.clock = { ...q, p: add('inPend', q.x, q.y - .21, q.z + 1.60), h: add('inHandH', q.x, q.y - .372, q.z + 1.99), m: add('inHandM', q.x, q.y - .378, q.z + 1.99) }; }
  }
  // ---------- people ----------
  hour(who) { const t = this.day(); const f = FOLK.find(([, w, , H]) => w === who && H.some(([a, b]) => t >= a && t < b)); return f && [f[0], f[2]]; }
  // on the first visit to a room, and on every second one after that, somebody is there, unless a quest needs all of them elsewhere
  greet(room, free) { const D = this.data, seen = D.seen ||= {}, host = {}; if (!room) return host; if (seen[room]) { seen[room] = 0; return host; } let n = 0; for (const [r, who, spot, , too] of FOLK) if (r === room && (!n || too) && free(who)) { host[who] = [r, spot]; n++; } if (n) seen[room] = 1; return host; }
  chat(who, room) { const L = SAY[room]?.[who], T = this.data.told ||= {}, k = room + '.' + who, n = T[k] || 0; if (!L || n >= L.length) return false; T[k] = n + 1; this.G.ui.dialog(L[n], null, this.G, this.G.people[who]); return true; }
  // ---------- things to do ----------
  me(...L) { const N = this.G.save.name || 'Ara'; this.G.ui.dialog(L.map(t => ['ara', t.replaceAll('%N', N)]), null, this.G); }
  use(add, room) {
    const G = this.G, D = this.data, P = this.I.P; for (const c of this.cats) if (c.room === room) add(c.x, c.y, 1.25, c.up > 1.5 ? null : 'Stroke the cat', () => { this.face(c); c.stroke(); D.cat = (D.cat || 0) + 1; if (D.cat === 1) G.after(1.4, () => G.ui.toast('The cat allows it')); });
    for (const b of P.games || []) if (b.room === room) { const who = this.foe(room, b); add(b.x, b.y, 1.5, who ? 'Play Nine Lamps' : 'Look at the board', () => who ? this.play(who) : this.me('Nine points, three stones for each side. Somebody has to sit across from me.')); }
    if (room === 'gran') { const n = D.letter || 0; add(P.desk.x, P.desk.y, 1.3, n === 0 ? 'Read the open letter' : n < LETTERS.length ? 'Read the next letter' : 'Read the letters again', () => this.letter()); if (this.clock) { const on = this.runs(); add(this.clock.x, this.clock.y - .7, 1.15, on > .5 ? 'Listen to the clock' : 'Wind the clock', () => this.wind(on)); } }
    if (room === 'inn') { add(P.bed.x, P.bed.y, 1.35, 'Sleep until morning', () => this.sleep()); if (this.rack && !G.fighting) add(P.rack.x, P.rack.y - .2, 1.4, 'Change your weapon', () => G.ui.open('Weapons')); } if (room === 'boat' && P.bell) add(P.bell.x, P.bell.y, 1.15, 'Ring the ship\'s bell', () => this.ring());
  }
  face(o) { const a = this.G.a, d = Math.atan2(o.x - a.pos.x, -(o.y - a.pos.y)); a.yawT = d; }
  letter() { const D = this.data, n = D.letter || 0, i = n < LETTERS.length ? n : (D.reread = ((D.reread ?? -1) + 1) % LETTERS.length); if (n < LETTERS.length) D.letter = n + 1; this.G.snd.play('notetake', .8) || this.G.snd.play('ui'); this.me(...LETTERS[i]); }
  // ---------- the clock: wound, it goes for four days ----------
  runs() { const D = this.data; return D.wound === undefined ? 0 : cl(1 - (this.G.save.time - D.wound) / (DAY * 4)); }
  wind(on) { const G = this.G, D = this.data; this.face(this.clock); if (on > .5) { this.me(pickOne(['It is a little slow. So was she, on stairs.', 'Tick. Tock. The house sounds lived in again.'])); return; } const first = D.wound === undefined; for (let i = 0; i < 5; i++) G.after(.1 + i * .26, () => beat(G.snd, i % 2, 1.6)); G.snd.play('lever', .5); D.wound = G.save.time; G.store(); G.after(1.5, () => { if (!this.I.here || G.film || G.ui.talking) return; this.me(...(first ? (D.letter || 0) > 5 ? ['Eleven turns, and there it goes.', 'I did it, Grandmother. A little late.'] : ['Eleven turns of the key, and there it goes.', 'It must have stood still for years.'] : ['Eleven turns. I know its number now.'])); }); }
  // ---------- the board ----------
  foe(room, b) { const G = this.G; let m = 1e9, w = null; for (const k of Object.keys(TALK)) { const p = G.people[k]; if (!p || p.away || p.info.indoors !== room) continue; const d = hyp(p.pos.x - b.x, p.pos.y - b.y); if (d < m) { m = d; w = k; } } return w; }
  play(who) { if (this.board) return; try { this.board = new NineLamps(this, who, this.G.people[who]); } catch (e) { fault('the board', e); const ui = this.G.ui; if (Object.hasOwn(ui, 'key')) delete ui.key; ui.talking = null; ui.hud?.classList.remove('off'); document.getElementById('nine')?.remove(); this.board = null; } }
  // ---------- the guest bed ----------
  sleep() {
    const G = this.G, s = G.save, D = this.data; if (G.fighting || G.bossFoe || this.abed) return; this.abed = 1; G.fadeT = 1; G.snd.play('robefall', .6) || G.snd.play('ui'); G.inp.x = G.inp.y = 0; G.ui.talking = true; const back = lend(G.ui, () => true); G.after(1.2, () => {
      try { D.shift = (D.shift || 0) + (1.045 - this.day()) % 1 * DAY; D.slept = (D.slept || 0) + 1; s.hp = G.maxHp; s.lt = G.maxLt; if (s.flask < 2) s.flask = 2; if (s.dusk && s.stage >= 7) { s.dusk = 0; G.W.lightStones?.(0); G.snd.music(this.I.music()); this.I.light(); } if (this.I.free('dalha', this.I.wanted(1), 1)) this.I.host = { dalha: ['inn', 'dalha'] }; this.I.sort(); } catch (e) { fault('the guest bed', e); } });
    G.after(2.3, () => { back(); G.ui.talking = null; G.fadeT = 0; this.abed = 0; G.snd.play('heal'); G.ui.toast('You slept until morning. Health and light are full', 'seed'); G.store(); const p = G.people.dalha; if (p && !p.away && p.info.indoors === 'inn' && D.slept < 3) G.after(1.3, () => { if (this.I.here && !G.ui.talking && !G.film) G.ui.bubble(p, 'Breakfast!'); }); });
  }
  // ---------- the hero's own weapons: the stand in the guest room follows the kind that is carried, and the one in hand leaves its place empty ----------
  async arms() {
    const G = this.G, s = G.save, kind = G.arm, W = this.I.P?.rack, now = String(s.model?.[kind] || '').replace(kind + '_', ''), key = kind + now + (s.own || []).filter(k => k.startsWith(kind + '_')); if (!W || this.fitting || key === this.rackKey) return; this.fitting = 1;
    try { const m = await import('./stands.js'), D = m.STANDS[kind]; if (D) { const g = await m.stand(kind, m.owned(s, kind).map(id => id === now ? null : id), G.W.mats.plain); if (this.rack) m.clear(this.rack); this.rack = g; if (D.wall) g.position.set(...W.wall); else g.position.set(W.x, W.y, W.z); this.I.P.group.add(g); } this.rackKey = key; } catch (e) { fault('the stand for weapons', e); this.rackKey = key; } this.fitting = 0;
  }
  // ---------- the bell in the tavern ----------
  ring() {
    const G = this.G, s = G.save, c = 12; G.ui.dialog([['ara', 'Whoever rings it buys a round for the house. That would be twelve coins.']], [['Ring it.', () => { if (s.coins < c) { G.ui.toast('Not enough coins'); G.snd.play('no'); return; } s.coins -= c; s.hp = G.maxHp; G.snd.play('bell'); G.after(.5, () => G.snd.play('bell', .7)); G.ui.toast('Soup for everybody. Health is full', 'coin'); let i = 0; for (const p of Object.values(G.people)) if (!p.away && p.info.indoors === 'boat') G.after(.7 + .5 * i, () => { if (this.I.here) G.ui.bubble(p, ['To the Warden!', 'Best bell on the coast!', 'Hear, hear!'][i++ % 3]); }); this.data.rang = (this.data.rang || 0) + 1; G.store(); }], ['Better not.', null]], G);
  }
  tick(dt, room) {
    const G = this.G, c = this.clock; if (room === 'inn' && (G.time > (this.rackN || 0) || this.rackN - G.time > 9)) { this.rackN = G.time + 1; this.arms(); } if (!c || room !== 'gran') return; const on = this.runs() > 0, D = this.data; this.w = (this.w || 0) + ((on ? 1 : 0) - (this.w || 0)) * (1 - Math.exp(-dt * .8)); this.ph = (this.ph || 0) + dt * PI; c.p.rotation.y = .115 * this.w * Math.sin(this.ph); const t = on ? this.day() : D.wound === undefined ? .4306 : 0, h = t * 2 * PI * 2; c.h.rotation.y = h; c.m.rotation.y = h * 12; // two rounds of the hour hand make a day
    if (on && (this.beatT -= dt) < 0) { this.beatT += 1; if (this.beatT < 0) this.beatT = .9; this.tock = !this.tock; if (!G.film) beat(G.snd, this.tock, .55 * cl(1.25 - hyp(G.a.pos.x - c.x, G.a.pos.y - c.y) / 7)); }
  }
}
const pickOne = L => L[Math.random() * L.length | 0];

import { icon, mark } from './icons.js';
import * as Story from './story.js';
import { skin } from './skin.js';
// Main story and side quests, told apart in the same two words and the same two colours wherever they appear: on the sheet beside the map, in the talk window, under the names of people, on the card when something is finished and on the page.
const { STAGES, NAMES } = Story, $ = q => document.querySelector(q), val = (x, ...a) => typeof x === 'function' ? x(...a) : x, bare = t => (t || '').replace(/ \(\d+ of \d+\)/, '');
export const WORD = { main: 'Main story', side: 'Side quest', offer: 'New side quest', hunt: 'Hunt', well: 'The Well' };
export const chip = (kind, more = '') => `<span class="chip9 ${kind === 'offer' ? 'side' : kind}">${WORD[kind]}${more ? `<i>${more}</i>` : ''}</span>`;
const PARTS = [...new Set(STAGES.map(s => s.name))]; // the parts of the main story in their order
// where the main story stands: its part, which of how many, and the step within it
export function mainOf(G) {
  const n = Math.min(G.save.stage, STAGES.length - 1), q = STAGES[n], L = STAGES.filter(s => s.name === q.name && !s.over), i = L.indexOf(q); return { q, n, name: q.name, part: PARTS.indexOf(q.name) + 1, parts: PARTS.length, step: i + 1, of: L.length, text: val(q.text, G) || '', have: val(q.have, G) || null, last: !!q.done, over: !!q.over || /^Every light is home/.test(val(q.text, G) || '') };
}
// side quests that were taken, the one she follows first. The blight is older than the others and stands in the save by itself
export function sides(G) {
  const s = G.save, Q = G.quests, on = Q?.current?.(), L = (Q?.list || []).filter(q => q.state === 'taken').map(q => ({ id: q.id, name: q.name, about: q.about, text: q.text, who: q.who, where: q.where, past: q.past, on: q.id === on }));
  if (s.side === 1) L.push({ id: 'blight', name: 'Blight on the Barley', about: 'Dobb\'s barley got spots in the night the lanterns went out.', text: s.cap >= 5 ? 'Bring the five glowcaps to Farmer Dobb in the fields south of the village.' : 'Pick five glowcaps in the cane grove, west over the stone bridge.', have: s.cap >= 5 ? null : ['cap', s.cap, 5], who: 'farmer', where: 'Mistwater Crossing', past: [], on: on ? on === 'blight' : !L.length });
  return L.sort((a, b) => b.on - a.on);
}
// What the arrow follows. One rule for the sheet, the line on a phone, the map and the page: the main story, until she chooses a side quest or the hunt
export const lead = G => G.quests?.lead || 'main';
export const led = G => { const F = lead(G), z = G.W.zone, L = (G.aims || []).filter(a => a.zone === z), side = F === 'side' && G.quests.current(); return side ? L.find(a => a.q === side) || (lone(G) ? L[0] : null) : F === 'hunt' ? L.find(a => a.kind === 'hunt') : L.find(a => a.kind === 'main') || L.find(a => a.kind === 'hunt'); };
export const lone = G => !!G.well?.quest?.() || !!G.quests?.all?.some(t => t.part?.solo); // places with only one thing to do
const press9 = () => document.body.classList.contains('touch') ? 'Tap' : 'Click';
// a press on a quest: follow it, and on the one she follows already the page opens
export function choose(ui, G, kind, id) {
  const Q = G.quests, F = lead(G); if (!Q?.follow || !kind || lone(G) || F === kind && (kind !== 'side' || Q.current() === id)) { ui.open('Quests'); return; } ui.snd?.play?.('ui'); Q.follow(kind, id); if (ui.pt) ui.pt.key = ''; const n = kind === 'main' ? 'the main story' : kind === 'hunt' ? 'the hunt' : sides(G).find(q => q.id === id)?.name; ui.toast(`The arrow now follows ${n}`, 'quest');
}
const pips = h => { if (!h) return ''; const [k, n, m] = h; return `<div class="pips">${Array.from({ length: m }, (_, i) => `<span class="${i < n ? '' : 'no'}">${icon(k)}</span>`).join('')}</div>`; };
// ---------- the sheet beside the map ----------
export function panel(ui, G) {
  const M = mainOf(G), local = Story.quest?.(G), well = local && G.well?.quest?.(), W = ui.was9, was = W && G.time < W.until && !local ? `<p class="was9">${W.text}</p>` : '';
  const F = lead(G), many = !lone(G) && sides(G).length + (ui.inHand?.() ? 1 : 0) > 0, task = (kind, tone, chipped, name, text, h, k, extra = '', id = '') => `<div class="task ${tone} ${many && F === kind && id !== 'away' ? 'led9' : ''}" data-tone="${tone}" data-lead="${id === 'away' ? '' : kind}" data-id="${id}">${mark(tone === 'main' ? 'main' : 'side', '')}${chipped}<h4>${name}</h4>${extra}<p>${bare(text)}</p>${pips(h)}${k ? `<div class="way" data-k="${k}"></div>` : ''}${many && F !== kind && id !== 'away' ? `<small class="tap9">${press9()} to follow</small>` : ''}</div>`; let h = '';
  if (local?.text) h += task('main', well ? 'main' : 'side', chip(well ? 'well' : 'side'), local.name, local.text, local.have, 'main');
  if (!M.over) ui.doneAt = ui.doneOff = null; const showMain = M.text && !(local && well) && (!M.over || G.time - (ui.doneAt ??= G.time) < 20); if (showMain) h += task('main', 'main', chip('main', M.over ? '' : M.last ? 'last step' : `step ${M.step} of ${M.of}`), M.name, M.text, local ? null : M.have, local ? '' : 'main', was, local ? 'away' : '');
  const S = sides(G)[0]; if (S && !well) { h += task('side', 'side', chip('side'), S.name, S.text, S.have, 'side', '', S.id); if (S.id !== 'blight' && G.quests) G.quests.shown = S.text; }
  return h;
}
// the hunt has its own row, drawn by ui.js
export const huntRow = G => lead(G) === 'hunt' ? ['led9', ''] : ['', lone(G) ? '' : `<small class="tap9">${press9()} to follow</small>`];
// the one line on a phone
export const line = t => { const L = [...document.querySelectorAll('.track .task')].filter(e => e.dataset.tone).slice(0, 2); return L.map(e => `<span class="q9 ${e.dataset.tone} ${e.classList.contains('led9') ? 'led9' : ''}" data-lead="${e.dataset.lead}" data-id="${e.dataset.id}">${e.querySelector('p:not(.was9)')?.textContent || ''}</span>`).join(''); };
// ---------- the talk window ----------
// what a talk is about: said by the stories (ui.next9), handed on from the answer before (ui.chain9), or the main story when this is the person it waits for
export function aboutOf(ui, G, actor, lines) {
  if (ui.next9 !== undefined) return ui.next9; if (ui.chain9 !== undefined) return ui.chain9; const m = G.aims?.find(a => a.kind === 'main' && a.who); if (!m || m.tone) return null; const w = actor?.who || (lines.find(l => l[0] && l[0] !== 'ara') || [])[0]; if (w !== m.who || !NAMES[w]) return null; const M = mainOf(G); return { kind: 'main', name: M.name, last: M.last };
}
export function ribbon(ui) { const b = $('#dlg .box'), a = ui.about9; let e = b.querySelector('.about9'); if (!e) { e = document.createElement('div'); e.className = 'about9'; b.append(e); } e.innerHTML = a ? `${chip(a.kind)}<b>${a.name}</b>${a.last ? '<small>last step</small>' : ''}` : ''; e.classList.toggle('off', !a); $('#dlg').classList.toggle('has9', !!a); }
export const under = (G, who) => { // the line below a person's name
  const a = (G.aims || []).filter(q => q.who === who), m = a.find(q => q.kind === 'main' && !q.tone); if (m) return chip('main', mainOf(G).last ? 'last step' : ''); const o = a.find(q => q.kind === 'offer'), s = a.find(q => q.kind === 'side' || q.tone === 'side'); return s ? chip('side') : o ? chip('offer') : ''; };
// ---------- the card when something is finished ----------
const REWARD = { xp: n => `${n} experience`, coins: n => `${n} coins`, flask: n => n > 1 ? `${n} red flasks` : 'a red flask', tea: n => `${n} barley tea`, charm: n => n > 1 ? `${n} moonsilver charms` : 'a moonsilver charm', path: n => n > 1 ? `${n} points for your path` : 'a point for your path', find: () => 'a piece of gear', weapon: () => 'a weapon', gear: () => 'a charm to wear', glim: n => `${n} glimmer` };
export const rewards = L => L.map(([k, v]) => REWARD[k]?.(v)).filter(Boolean).join(', ');
export function tell(ui, o) { (ui.cards9 ||= []).push(o); if (ui.cards9.length > 4) ui.cards9.shift(); }
function show(ui, G, o) {
  const d = ui.card9 ||= (() => { const e = document.createElement('div'); e.className = 'qcard9 off'; $('#hud').append(e); skin(e, 'paper', { seed: 41 }); e.insertAdjacentHTML('beforeend', '<div class="in"></div>'); e.onpointerdown = q => { q.stopPropagation(); q.preventDefault(); ui.left8 = 0; }; return e; })(), M = mainOf(G), next = o.next ?? (o.kind === 'side' && !M.over ? M.text : '');
  d.className = `qcard9 ${o.kind}`; d.querySelector('.in').innerHTML = `${mark(o.kind, '')}<div>${chip(o.kind, o.part ? `part ${o.part} of ${PARTS.length}` : '')}<h4>${o.name}</h4><p class="st9">${o.state}</p>${o.pay ? `<p class="pay9"><span>You get</span>${o.pay}</p>` : ''}${next ? `<p class="nx9"><span>${o.kind === 'side' ? 'Main story' : 'Next'}</span>${bare(next)}</p>` : ''}</div>`; void d.offsetWidth; d.classList.add('in9'); document.body.classList.add('titled', 'carded'); ui.left8 = 7.5; ui.now8 = o;
}
const hide = ui => { ui.card9?.classList.add('off'); if (ui.now8) document.body.classList.remove('titled', 'carded'); ui.now8 = null; };
// watches the main story go on, whoever moves it. Called a few times a second
export function watch(ui, dt) {
  const G = ui.G; if (!G?.save) return; const s = G.save, n = s.stage;
  if (ui.save9 !== s || !G.playing) { ui.save9 = s; ui.stage9 = n; ui.was9 = null; if (!G.playing) { ui.cards9 = []; hide(ui); return; } }
  if (n !== ui.stage9) { const a = STAGES[ui.stage9], b = STAGES[n]; if (n > ui.stage9 && a && b) { const did = val(b.name === a.name ? STAGES[n - 1]?.did : a.did, G); ui.was9 = null; if (a.name !== b.name) tell(ui, { kind: 'main', name: a.name, part: PARTS.indexOf(a.name) + 1, state: 'Finished', pay: val(a.pay, G), next: val(b.text, G) }); else { if (did) ui.was9 = { text: did, until: G.time + 14 }; if (b.done) tell(ui, { kind: 'main', name: a.name, part: PARTS.indexOf(a.name) + 1, state: `${did || 'Done'}. One step is left.`, next: val(b.text, G) }); } G.ui.quest(G, 1); } ui.stage9 = n; }
  if (ui.was9 && G.time > ui.was9.until) { ui.was9 = null; G.ui.quest(G); }
  const busy = G.film || G.cine || ui.menu || ui.talking || G.fightT > 0 || G.a?.dead || G.going || G.fade > .3 || !$('#card').classList.contains('off'); if (ui.now8) { ui.card9.classList.toggle('off', !!busy); if (!busy && (ui.left8 -= dt) <= 0) hide(ui); return; }
  if (busy || document.body.classList.contains('titled')) { ui.calm8 = 0; return; } if ((ui.calm8 = (ui.calm8 || 0) + dt) < .7) return; const o = ui.cards9?.shift(); if (o) show(ui, G, o);
}
// ---------- the page ----------
export function page(ui, G, b, { head, who8, steps, route }) {
  const M = mainOf(G), local = Story.quest?.(G), S = sides(G), near = a => a && a.zone === G.W.zone ? `${steps(route(G, a).len)} away` : '', aim = (G.aims || []).find(a => a.kind === 'main' && !a.tone), all = G.quests?.list || [], open = all.filter(q => q.state === 'open'), done = all.filter(q => q.state === 'done'), old = PARTS.slice(0, M.part - 1);
  const did = STAGES.slice(0, G.save.stage).filter(s => s.name === M.name).map(s => val(s.did, G) || bare(val(s.text, G))), dots = Array.from({ length: M.of }, (_, i) => `<i class="${i < M.step - 1 || M.over ? 'on' : i === M.step - 1 ? 'now' : ''}"></i>`).join('');
  const offers = new Map(); if (G.save.side === 0) offers.set('farmer', { who: 'farmer', giver: 'Farmer Dobb', where: 'Mistwater Crossing' }); for (const q of open) { const k = q.who || q.id; if (!offers.has(k)) offers.set(k, q); }
  const O = [...offers.values()].sort((x, y) => (near(aimOf(G, y)) ? 1 : 0) - (near(aimOf(G, x)) ? 1 : 0)), few = ui.more9 ? O : O.slice(0, 3);
  b.innerHTML = `<div class="quests9"><div class="half9"><div class="big9">${chip('main', `part ${M.part} of ${M.parts}`)}<h3>${M.name}</h3>${M.over ? '' : `<div class="dots9">${dots}</div>`}<p class="now9">${bare(M.text)}</p>${pips(M.have)}${M.over ? '' : `<p class="to9">${[M.last ? 'This is the last step.' : `Step ${M.step} of ${M.of}.`, near(aim)].filter(Boolean).join(' ')}</p>`}${G.W.zone && !M.over ? '<button class="map9" data-go>Show on the map</button>' : ''}${S.length && !M.over && !lone(G) ? lead(G) === 'main' ? '<p class="led9">The arrow follows the main story</p>' : `<button class="map9 back9" data-go data-key="back9">Follow the main story</button>` : ''}</div>
    ${did.length || old.length ? `<details class="past9"><summary data-go>What happened so far</summary>${old.map(n => `<h4>${n}</h4><ul>${STAGES.filter(s => s.name === n).map(s => `<li>${val(s.did, G) || bare(val(s.text, G))}</li>`).join('')}</ul>`).join('')}${did.length ? `<h4>${M.name}</h4><ul>${did.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</details>` : ''}${ui.held?.length && ui.dn ? `<h3>Blessings of the Well</h3><div class="gifts">${ui.held.map(q => ui.gift(q)).map(q => `<p>${icon(q.icon || q.id)}<span><b>${q.name}</b><br><small>${q.text}</small></span></p>`).join('')}</div>` : ''}</div>
    <div class="half9"><h3 class="side">${WORD.side}s you have taken</h3>${local && !G.well?.quest?.() ? `<div class="tale9 on">${chip('side')}<b>${local.name}</b><p>${bare(local.text)}</p></div>` : ''}${S.length ? S.map(q => `<div class="tale9 ${q.on ? 'on' : ''} ${q.on && lead(G) === 'side' ? 'led9' : ''}" data-go data-key="q${q.id}" data-story="${q.id}">${q.who && ui.pics?.[q.who] ? `<div class="face" style="background-image:url(${ui.pics[q.who]})"></div>` : ''}<div><b>${q.name}</b><p>${bare(q.text)}</p>${pips(q.have)}<small>${[q.on && lead(G) === 'side' ? 'The arrow follows this one' : q.on ? `On your screen. ${press9()} to follow it` : `${press9()} to follow it`, q.where].filter(Boolean).join('. ')}</small></div></div>`).join('') : local ? '' : '<p class="none9">None at the moment.</p>'}
    ${ui.huntLine().replace('<h3>', '<h3 class="hunt">')}
    ${O.length ? `<h3 class="side">People with a new side quest</h3><div class="meet">${few.map(q => who8(q.who ? ui.face(q.who) : null, q.giver || q.name, [near(aimOf(G, q)) || q.where].filter(Boolean).join(''))).join('')}</div>${O.length > few.length ? `<button class="more9" data-go>Show all ${O.length}</button>` : ''}` : ''}${(L => L.length ? `<h3 class="side">Not seen yet</h3>${L.map(a => `<div class="tale9"><div><b>${a.to}</b><p>${a.text}.</p></div></div>`).join('')}` : '')((G.aims || []).filter(a => a.kind === 'side' && a.text && !a.who?.startsWith?.('story_') && a.to !== local?.name).slice(0, 2))}${done.length || G.save.side === 2 ? `<details class="past9"><summary data-go>${done.length + (G.save.side === 2 ? 1 : 0)} side quest${done.length + (G.save.side === 2 ? 1 : 0) > 1 ? 's' : ''} finished</summary><ul>${G.save.side === 2 ? '<li>Blight on the Barley</li>' : ''}${done.map(q => `<li>${q.name}</li>`).join('')}</ul></details>` : ''}</div></div>`; head('Quests');
  b.querySelectorAll('.big9').forEach(e => skin(e, 'card', { out: 3, seed: 47 })); b.querySelectorAll('.tale9').forEach((e, i) => { skin(e, 'card', { out: 3, seed: 50 + i }); if (e.dataset.story) e.onclick = () => { if (e.classList.contains('led9')) return; ui.snd.play('ui'); G.quests.follow('side', e.dataset.story); if (ui.pt) ui.pt.key = ''; ui.sheet('Quests'); }; });
  const m = b.querySelector('.map9:not(.back9)'), B = b.querySelector('.back9'), k = b.querySelector('.more9'); if (m) m.onclick = () => ui.open('Map'); if (B) B.onclick = () => { ui.snd.play('ui'); G.quests.follow('main'); if (ui.pt) ui.pt.key = ''; ui.sheet('Quests'); }; if (k) k.onclick = () => { ui.more9 = 1; ui.sheet('Quests'); };
  { const e = b.querySelector('.inhand'); if (e) { skin(e, 'card', { out: 3, seed: 44 }); e.onclick = () => ui.hunts(null, 1); const c = e.querySelector('.pic'), j = ui.inHand(); if (j && c) ui.portray(j, c); } } b.style.overflow = b.scrollHeight > b.clientHeight + 3 ? 'auto' : 'visible'; b.querySelectorAll('details').forEach(d => { d.ontoggle = () => { b.style.overflow = b.scrollHeight > b.clientHeight + 3 ? 'auto' : 'visible'; }; });
}
const aimOf = (G, q) => (G.aims || []).find(a => a.kind === 'offer' && a.who === q.who);

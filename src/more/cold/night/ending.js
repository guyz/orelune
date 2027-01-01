// What people do when the night is over at a gate. Nobody just stands there.
// Held: lamps are lit again, the wounded are helped up, friends embrace, the others cheer. Lost: heads go down, some kneel with the wounded, and somebody brings a flame over from the next fire.
// siege.js calls closing() once and after() whenever somebody thinks. A flame that is brought really lights a lamp, so there is one less to repair.
import { hyp, clamp, yawTo } from '../clash/crew.js';
export const CLOSE = { held: 9, lost: 13 }; // so long one sees it, in seconds
export function closing(S, how) {
  const F = S.fire, me = S.me || F, up = S.all.filter(m => !m.me && !m.out), hurt = S.all.filter(m => !m.me && m.out), free = new Set(up); for (const m of S.all) { m.end9 = null; m.pal = null; }
  const near = (x, y, most) => { let b = null, w = most; for (const m of free) { const d = hyp(m.x - x, m.y - y); if (d < w) { w = d; b = m; } } if (b) free.delete(b); return b; }, pairs = (most, reach) => { let n = 0; for (const m of [...free]) { if (n >= most) break; if (!free.has(m)) continue; free.delete(m); const q = near(m.x, m.y, reach); if (!q) { free.add(m); continue; } join(m, q); n++; } };
  if (how === 'held') {
    for (const l of S.lamps) if (!l.lit) { const m = near(l.x, l.y, 18); if (m) m.end9 = { do: 'light', l }; } for (const q of hurt) { const m = near(q.x, q.y, 9); if (m) m.end9 = { do: 'raise', q }; } pairs(5, 5.5); for (const m of free) m.end9 = { do: 'cheer', t: S.r(.1, 1.8) }; return;
  }
  // the one who was farthest away goes for the flame
  let far = null, w = 0; for (const m of free) { const d = hyp(m.x - me.x, m.y - me.y); if (d > w) { w = d; far = m; } } if (far && free.size > 2) { free.delete(far); far.end9 = { do: 'flame', ph: w > 12.5 ? 1 : 0, new: 1 }; }
  let n = 0; for (const q of hurt) { if (q.st === 'down') q.outT = -99; if (n >= 7) continue; const m = near(q.x, q.y, 11); if (m) { m.end9 = { do: 'kneel', q }; n++; } } pairs(2, 4);
  for (const m of free) { const u = S.rnd(); if (u < .40) m.end9 = { do: 'bow' }; else if (u < .74) { const a = S.r(0, 6.283), r = F.r + S.r(1.5, 3.6), s = S.ways.spot(F.x + Math.sin(a) * r, F.y + Math.cos(a) * r, .45); m.end9 = { do: 'come', x: s.x, y: s.y }; } else m.end9 = { do: 'look', t: S.r(4, 7) }; }
}
function join(m, q) { m.end9 = { do: 'hug', q, first: 1 }; q.end9 = { do: 'hug', q: m }; m.pal = q; q.pal = m; }
// the way toward the next fire that still burns, up to the edge of the field
export function outward(S, great) { const x = great.x, y = great.y, l = hyp(x, y) || 1, R = S.ways.size - 1.4; return S.ways.spot(x / l * R, y / l * R, .5); }
export function after(S, m) {
  const E = m.end9, F = S.fire, T = S.st, at = q => hyp(q.x - m.x, q.y - m.y), pose = n => { if (E.pose !== n) { E.pose = n; E.since = T; S.say('pose', { m, name: n }); } }; m.st = 'post'; m.foe = null; m.goal = null; if (!E) { m.face = F; if (T > 1) m.end9 = { do: S.over === 'held' ? 'cheer' : 'bow', t: T + S.r(.2, 1.4) }; return; }
  const to = (q, near, v, key) => { m.goal = null; m.moving = 1; S.route(m, key, q.x, q.y, { near, v }); };
  if (E.do === 'light') { if (E.l.lit) { m.end9 = { do: 'cheer', t: T + S.r(.2, .9) }; return; } m.face = E.l; if (at(E.l) > 1.45) to(E.l, 1.05, 4.6, 'light' + E.l.i); else if (!m.act) S.act(m, 'raise_light', 1.3, { hit: 1.0, fn: () => { if (!E.l.lit) { S.relight(E.l, m, 'hand'); S.points(m, .7); } } }); return; }
  if (E.do === 'raise') { const q = E.q; m.face = q; if (!q.out) { if (q.end9 || q.act) { m.end9 = { do: 'cheer', t: T + 1 }; return; } join(m, q); return; } if (at(q) > 1.2) to(q, .85, 4.4, 'e' + q.i + Math.round(q.x)); else if (!m.act) S.act(m, 'lift', 1.15, { hit: .95, fn: () => { if (q.out) { S.rise(q); q.end9 = null; } } }); return; }
  if (E.do === 'hug') { const q = E.q; if (q.out || q.pal !== m) { m.pal = m.led = null; m.end9 = null; return; } m.face = q; const d = at(q); if (E.pose === 'hug') { if (E.first) { if (!E.mid) { const x = m.x - q.x, y = m.y - q.y, l = hyp(x, y); E.mid = { x: (m.x + q.x) / 2, y: (m.y + q.y) / 2, u: l > .05 ? x / l : 1, v: l > .05 ? y / l : 0 }; } const o = E.mid; for (const [w, k] of [[m, .29], [q, -.29]]) { w.x += (o.x + o.u * k - w.x) * .2; w.y += (o.y + o.v * k - w.y) * .2; w.vx = w.vy = 0; } } /* an arm's length from each other, not one inside the other */ if (T - E.since > (S.over === 'held' ? 3.4 : 6)) { pose(null); m.pal = m.led = null; m.end9 = S.over === 'held' ? { do: 'cheer', t: T + S.r(.1, .8) } : { do: 'bow' }; q.pal === m && (q.pal = q.led = null); if (q.end9?.do === 'hug') { S.say('pose', { m: q, name: null }); q.end9 = { ...m.end9 }; } } return; } if (d < 1.3 && q.led !== m) { m.led = q; q.led = m; } /* from here on nothing pushes the two apart */ if (d > .65) { if (E.first) to(q, .55, 2.6, 'e' + q.i + Math.round(q.x)); else if (d > 2.4) to(q, 2, 2, 'e' + q.i + Math.round(q.x)); } else { m.led = q; q.led = m; pose('hug'); if (q.end9?.pose !== 'hug') { q.end9.pose = 'hug'; q.end9.since = T; S.say('pose', { m: q, name: 'hug' }); } } return; }
  if (E.do === 'cheer') { m.face = { x: F.x, y: F.y }; if (at(F) > 7) to(F, 5, 2.4, 'fire'); if (T > E.t && !m.act) { S.act(m, S.rnd() < .5 ? 'cheer' : 'shout', S.r(1.3, 1.6)); E.t = T + S.r(1.9, 3.8); } return; }
  if (E.do === 'kneel') { const q = E.q; m.face = q; if (!q.out) { m.end9 = { do: 'bow' }; pose(null); return; } if (at(q) > 1.25) { if (E.pose) pose(null); to(q, .9, 3.6, 'e' + q.i + Math.round(q.x)); } else if (!q.led) pose('kneel'); return; }
  if (E.do === 'come') { if (hyp(E.x - m.x, E.y - m.y) > .6 && T < 9) { to(E, .4, 1.25, 'c' + m.i); return; } E.do = 'bow'; }
  if (E.do === 'look') { const f = S.exits[m.i % S.exits.length]; m.face = f; if (T < E.t) return; E.do = 'bow'; }
  if (E.do === 'bow') { m.face = F; pose(m.i % 3 ? 'grief' : 'grief2'); return; }
  if (E.do === 'flame') {
    const P = S.edge9 || S.exits[0], me = S.me || F; if (E.ph === 0) { if (T > 5 || at(P) < 1.6 || hyp(m.x - me.x, m.y - me.y) > 13) E.ph = 1; else { to(P, 1.2, 4.9, 'edge'); return; } } if (E.ph === 1) { let b = null, w = 10; for (const l of S.lamps) if (!l.lit) { const d = hyp(l.x - F.x, l.y - F.y); if (d < w) { w = d; b = l; } } E.l = b; E.ph = 2; m.flame9 = 1; pose('flame'); S.say('flame', { m }); }
    if (E.ph === 2) { const q = E.l && !E.l.lit ? E.l : E.l ? null : F; if (!q) { E.ph = 3; } else { const stop = q === F ? F.r + .75 : 1.05; m.face = q; if (at(q) > stop + .35) { to(q, stop, 3.7, q === F ? 'fire' : 'light' + q.i); return; } if (q === F) E.ph = 3; else if (!m.act || !/raise/.test(m.act.name)) S.act(m, 'raise_light', 1.3, { hit: .9, fn: () => { if (!q.lit) { S.relight(q, m, 'hand'); S.points(m, .7); } m.flame9 = 0; }, end: () => { E.pose = null; } }); return; } }
    m.face = F; if (m.flame9) pose('flame'); else pose('grief');
  }
  void clamp; void yawTo;
}

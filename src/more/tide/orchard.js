// The Low Orchard runs by a clock of its own: the sea goes out when the bell is rung, leaves it dry for a while, warns, and comes back. The clock stands still while she is elsewhere.
// Whoever is caught by the water is carried back to the sill. That costs the walk, never what she carries
import { SILL, OX, SPOTS } from './lands/sea_plan.js';
import { inside } from './lands/isle_ground.js';
// seconds: the sea goes, the floor lies dry, the last part of that with the bell, the sea comes
export const CLOCK = { out: 7, low: 140, warn: 30, rise: 28 };
const HIGH = 420, hyp = Math.hypot, mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export class Orchard {
  constructor(part) { this.part = part; this.G = part.G; this.now = 'high'; this.t = 0; part.isles.minute = HIGH; }
  get here() { return this.G.W.zone === 'ebb'; } get dry() { return this.now === 'low'; }
  get left() { return this.now === 'low' ? CLOCK.low - this.t : this.now === 'rise' ? 0 : null; }
  onsill(p = this.G.a.pos) { return inside(SILL, p.x - OX.ebb, p.y); }
  // somebody rings: the sea goes out while she watches
  ebb() {
    const G = this.G; if (this.now !== 'high') return; this.now = 'out'; this.t = 0; this.bells = 0; G.snd.play('bell_mid') || G.snd.play('ring'); G.snd.play('wave', .8); G.cine = { x: 7196, y: -16, t: 0, dur: CLOCK.out + .6, zoom: 25 };
  }
  tick(dt) {
    const G = this.G, I = this.part.isles; if (!this.here) { if (this.now !== 'high') { this.now = 'high'; this.t = 0; I.minute = HIGH; } this.show(null); return; } if (G.film || G.ui.menu) return this.show(this.left);
    if (this.now === 'high') I.minute = HIGH; else this.t += dt;
    if (this.now === 'out') { I.minute = 560 + 40 * Math.min(1, this.t / CLOCK.out); if (this.t >= CLOCK.out) { this.now = 'low'; this.t = 0; this.ground(); this.part.lowwater?.(1); G.ui.toast('The orchard lies dry. Turn round when you hear the bell', 'wave'); } }
    else if (this.now === 'low') { const a = CLOCK.low - CLOCK.warn; I.minute = this.t < a ? 600 + 210 * this.t / a : 810 + 30 * (this.t - a) / CLOCK.warn; if (this.t > a) { const n = 1 + Math.floor((this.t - a) / 5); if (n > this.bells) { this.bells = n; G.snd.play('bell_mid', .8) || G.snd.play('ring'); if (n === 1 && !this.onsill()) G.ui.toast('The bell! Go back to the sill', 'wave'); } } if (this.t >= CLOCK.low) { this.now = 'rise'; this.t = 0; G.snd.play('wave', 1); } }
    else if (this.now === 'rise') { I.minute = 840 + 40 * Math.min(1, this.t / CLOCK.rise); this.wash(); if (this.t >= CLOCK.rise) { this.now = 'high'; this.t = 0; I.minute = HIGH; this.ground(); this.part.lowwater?.(0); } }
    this.show(this.left);
  }
  // the ways over the floor are there only while it is dry
  ground() { const f = this.G.W.places.ebb?.f; if (!f) return; this.part.isles.tide(this.G.W.places.ebb, 1); f.nav = null; f.ways?.clear(); }
  wash() {
    const G = this.G, a = G.a, f = G.W.places.ebb?.f; if (!f || this.carried || a.dead || this.onsill() || f.wet - a.pos.z < .8) return; this.carried = 1; G.fadeT = 1; G.snd.play('splash'); G.snd.play('wave', 1); G.shake?.(.5);
    G.after(.9, () => { const q = SPOTS.wash_ebb; for (const k of [...G.foes]) if (k.zone === 'ebb') G.remove(k); a.hop = null; a.act = null; a.vel.set(0, 0, 0); a.pos.set(q.x, q.y, G.W.z(q.x, q.y)); a.yaw = a.yawT = 2.2; a.legs?.reset(); a.chains?.forEach(c => { c.p = null; }); G.focus.set(q.x, q.y, a.pos.z + .6); G.fadeT = 0; this.carried = 0; G.ui.toast('The sea carries you back to the sill', 'wave'); this.part.washed?.(); }, 1);
  }
  // how long the floor still lies dry, at the top of the picture
  show(left) {
    const G = this.G, on = left !== null && this.here && G.playing && !G.film && !G.cine; if (!this.el) { if (!on) return; const e = this.el = document.createElement('div'); e.className = 'tide9 off'; e.innerHTML = '<b></b><i><u></u></i><span></span>'; document.querySelector('#hud')?.append(e); } const k = on ? Math.ceil(left) : -1; if (k === this.last && this.now === this.was) return; this.last = k; this.was = this.now; const e = this.el; e.classList.toggle('off', !on); if (!on) return;
    const warn = this.now === 'rise' || left < CLOCK.warn; e.classList.toggle('warn', warn); e.children[0].textContent = this.now === 'rise' ? 'The sea is coming' : 'Low water'; e.children[1].firstChild.style.width = Math.max(0, left / CLOCK.low * 100).toFixed(1) + '%'; e.children[2].textContent = this.now === 'rise' ? '' : mmss(left);
  }
}

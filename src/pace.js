// How far the game goes on for each picture.
// Pictures never come evenly: 16, 33, 16, 50 ms. The time since the last one says how long the LAST picture took, not how long the coming one will stand on the screen, so a walk that follows it exactly
// takes its long steps in the short pictures. Here each picture gets the time that pictures take just now (the mean of the last ones, without the longest), and what is missing is handed out over the next ones in small parts.
// After a stop she goes on from where she stood with an ordinary step instead of a jump
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class Pace {
  constructor() { this.raw = -1; this.drawn = -1; this.B = []; this.L = []; this.owed = 0; this.beat = 16.7; this.quick = 1e3; this.miss = 0; this.hold = 0; this.d = 16.7; }
  // what the browser hands out: beat is the time between two calls now, quick the shortest mean of eight that was ever seen (30 a second and never more: Low Power Mode)
  look(t) { const d = this.raw < 0 ? 0 : t - this.raw; this.raw = t; if (d <= 0 || d > 250) return; const B = this.B; B.push(d); if (B.length > 7) { let s = 0; for (let i = B.length - 8; i < B.length; i++) s += B[i]; this.quick = Math.min(this.quick, s / 8); } if (B.length < 24) return; if (B.length > 24) B.shift(); if ((this.at = (this.at || 0) + 1) % 8 && this.seen) return; this.seen = 1; const S = [...B].sort((a, b) => a - b); this.beat = S[6]; }
  rest(t) { this.look(t); this.drawn = t; this.owed = 0; }
  // t: the time the browser gives. Answer: ms for this picture, or 0 when this one is left out. d is the true time since the last picture
  step(t, small, film) {
    const r = this.raw < 0 ? 0 : t - this.raw; this.look(t); if (this.drawn < 0) { this.drawn = t; return 0; }
    // a screen with 120 pictures a second that the game fills only now and then looks worse than an even 60: there every second one is left out, by the clock. Touches are kept and count in the next picture, 8 ms later at most
    const n = Math.floor(16.67 / this.beat + .25); if (n > 1) { this.miss += ((r > this.beat * 1.5 ? 1 : 0) - this.miss) * .02; if (this.miss > .15) this.hold = 1200; else if (this.hold > 0) this.hold--; if ((small || this.hold > 0) && t - this.drawn < (n - .5) * this.beat) return 0; }
    const d = t - this.drawn; if (d <= 0) return 0; this.drawn = t; this.d = d; if (d > 400) { this.owed = 0; const again = this.long; this.long = 1; return again ? 100 : Math.min(this.mean || 16.7, 50); } this.long = 0;
    const L = this.L; L.push(Math.min(d, 100)); if (L.length > 7) L.shift(); let s = 0, m = 0; for (const x of L) { s += x; if (x > m) m = x; } const e = this.mean = L.length > 2 ? (s - m) / (L.length - 1) : Math.min(...L);
    this.owed = clamp(this.owed + Math.min(d, 100) - e, -60, film ? 200 : 120); const more = clamp(this.owed * .2, -e * .2, e * (this.owed > 40 ? .6 : .25)); this.owed -= more; return Math.min(100, e + more);
  }
}
export const pace = new Pace(); { const f = t => { if (pace.drawn >= 0) return; pace.look(t); requestAnimationFrame(f); }; if (typeof requestAnimationFrame === 'function') requestAnimationFrame(f); } // while the game is being fetched nothing is drawn: then the calls show what the phone hands out

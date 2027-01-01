// Which version runs, whether a newer one is on the net.
// A page that a phone keeps in its memory goes on with the version it was opened with, for days if need be. So the game looks for a newer one whenever the player comes back to it. The question costs a few bytes
import { Rate } from './rate.js';
const made = globalThis.__PACKED?.made || '', TOOK = 'saebyeok-took'; let took = ''; try { took = sessionStorage.getItem(TOOK) || ''; } catch { /* closed */ }
export class News {
  constructor(G) { this.G = G; G.news = this; this.made = made; this.rate = new Rate(G, made); this.next = ''; let gone = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { gone = Date.now(); return; } if (gone && Date.now() - gone > 2e4) this.back(Date.now() - gone); }); }
  text() { return made ? `Version of ${made}.${this.next ? ' A newer one is ready.<button data-go data-key="onew">Get it now</button>' : ''}` : 'Working copy.'; }
  async look() { if (!made) return ''; try { const r = await fetch('made.txt', { cache: 'no-store' }); if (!r.ok) return ''; const t = (await r.text()).trim(); this.next = t && t.length < 40 && t !== made && t !== took ? t : ''; } catch { /* no internet */ } return this.next; }
  async back(away) { const G = this.G; if (!await this.look() || document.hidden) return; if (!G.playing || away > 6e5) this.take(); else G.ui.toast('A new version is ready. You find it under Settings'); }
  take() { try { sessionStorage.setItem(TOOK, this.next); } catch { /* then it may ask once more */ } if (this.G.playing) this.G.store(); this.G.leave(); }
  // called for every picture: ms since the last one, and how long the game itself worked on it. The line at the top and the recording are in rate.js
  frame(ms, work) { this.rate.frame(work, this.on); }
}

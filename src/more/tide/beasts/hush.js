// While a great beast is near, cards about finds, skills and echoes wait, and the picture belongs to the fight. Nothing is lost: what has waited is shown afterwards.
//   const H = new Hush(G, part, text);  H.tick(on) in every picture, on: the fight has begun;  H.free() gives the cards and the words of the goal back
// text false: a hunt from the board, where the goal of the main story has nothing to say about the fight, so it fades as in every fight
// At sea there is one button, the harpoon
const CSS = `.touch.beast9:not(.news) .quest1:not(.off){opacity:.92!important}.touch.beast9.aboard9 #hud .hot .slot:not(.arm),.touch.beast9.aboard9 #hud .echo,.touch.beast9.aboard9 #hud .flask,.touch.beast9.aboard9 .tb-arm{opacity:0!important;pointer-events:none!important}.touch.beast9.aboard9 #hud .hot .slot.arm{opacity:1!important}.beast9 .learn,.beast9 .find9,.rest9 .learn,.rest9 .find9{opacity:0!important;pointer-events:none!important}`;
export class Hush {
  constructor(G, part, text) { this.G = G; this.kept = {}; this.was = null; this.cls = text === false ? 'rest9' : 'beast9'; if (!Hush.css) { const e = Hush.css = document.createElement('style'); e.textContent = CSS; document.head.append(e); } const q = part?.steps?.[part.w?.n]; if (q && text) { this.step = [q, q.text]; q.text = text; } }
  // the lists of ui.js, ui_bag.js and ui_echo.js. They are emptied, not replaced, because others hold them
  get lists() { const u = this.G.ui, e = this.G.echo?.ui; return { gains: u.gains, fresh: u.fresh, finds: u.finds9, cards: e?.cards }; }
  tick(on) {
    if (this.off) return; const G = this.G, u = G.ui, e = G.echo?.ui, L = this.lists; for (const k in L) if (Array.isArray(L[k]) && L[k].length) (this.kept[k] ||= []).push(...L[k].splice(0));
    if (!on) return; if (this.was === null) { this.was = 1; document.body.classList.add(this.cls); if (this.cls === 'beast9') G.ui.quest?.(G, true); } if (u.gt > 0) u.gt = Math.min(u.gt, .02); if (u.lt > 0) u.lt = Math.min(u.lt, .02); if (u.left9 > 0) u.left9 = Math.min(u.left9, .02); if (e?.cardT > 0) e.cardT = Math.min(e.cardT, .02); if (u.teach) u.teach.hush = Math.max(u.teach.hush || 0, .6);
  }
  // other words for the goal from here on
  say(text) { if (this.off || !this.step || this.said === text) return; this.said = text; this.step[0].text = () => text; this.G.ui.quest?.(this.G, true); }
  free() { if (this.off) return; this.off = 1; document.body.classList.remove(this.cls); const kept = this.kept; this.kept = {}; setTimeout(() => { const L = this.lists; for (const k in kept) L[k]?.unshift(...kept[k]); }, 6000); /* first the words about how it ended */ if (this.step) this.step[0].text = this.step[1]; }
}

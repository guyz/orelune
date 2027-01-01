import { JOBS, EXTRAS, NAME, STYLES, plot, at, Footprint } from './plan.js';
import { LINES } from './lines.js';
import { room } from './room.js';
import { indoors, anvil } from './keep.js';
import { View } from './view.js';

export class Part {
  static key = 'house';
  static act = NAME;
  static before = Infinity;
  constructor(G, more) {
    this.G = G;
    this.more = more;
    this.footprint = new Footprint(G.W);
    this.view = new View(G);
    this.steps = JOBS.map(j => ({
      id: j.id, done: j.done, text: () => this.task(j), to: () => this.destination(j).to,
      at: () => this.destination(j),
    }));
  }
  get s() { return this.more.of('house'); }
  get tale() { return this.G.quests.by.house; }
  get active() { return this.G.save.stage >= 16 && !!this.G.save.quests?.house; }
  get door() { return at(plot(this.G, this.G.inside?.room === 'house'), 0, -1.95); }
  get find() { return this.s.found ? null : JOBS[this.s.n]?.find; }

  async ready() {
    const G = this.G;
    await G.loadingIn;
    G.inside.rooms.house = room(this);
    // The same gentle pull back as at a rope crossing keeps the roof and
    // garden in view at the door. A real crossing still takes precedence.
    const across = G.across.bind(G);
    G.across = () => across() || this.overlook();
    G.quests.add([{
      id: 'house', name: NAME, who: 'muryeong', where: 'Mistwater Crossing', zone: 'land',
      about: 'Elder Omrec has set aside a plot for you in Mistwater.',
      open: g => g.save.stage >= 16,
      offer: (q, yes) => q.say(LINES.offer, [['Take the plot', yes], ['Not today', () => q.Q.put.delete('house')]]),
      steps: this.steps, end: () => 'Your house stands ' + plot(G).where + '. You can add to it at the sign by the door.',
    }]);
  }

  overlook() {
    if (this.G.W.zone !== 'land' || !this.active) return null;
    const p = plot(this.G), a = this.G.a.pos;
    if (Math.abs(a.x - p.x) > 5.3 || a.y > p.y + .3 || a.y < p.y - 6.4) return null;
    return at(p, -.3, this.s.loft ? 3.2 : 2.1);
  }

  task(j) {
    if (!this.s.found && j.find) return 'Collect ' + j.find.name + ' ' + j.find.where + '.';
    return j.do + ' at your plot ' + plot(this.G).where + ' for ' + j.coins + ' coins.';
  }
  destination(j) {
    const f = !this.s.found && j.find;
    return { zone: 'land', ...(f ? { x: f.x, y: f.y, to: 'Collect ' + f.name } : { ...this.door, to: 'Your plot' }) };
  }
  goals() {
    if (!this.active || !this.s.done) return [];
    return [{ ...this.door, kind: 'side', zone: 'land', to: 'Your house', sign: '', text: 'Your house ' + plot(this.G).where }];
  }
  say(id, choices, note) {
    const ui = this.G.ui;
    ui.next9 = { kind: 'side', name: NAME };
    this.tale.say(note ? [...LINES[id], ['', note]] : LINES[id], choices);
  }
  collect(f) {
    if (this.find !== f) return;
    const G = this.G;
    this.s.found = 1;
    G.snd.play('item');
    G.ui.toast('Collected ' + f.name + ' for the house.');
    G.ui.quest(G, true);
    G.store();
  }
  pay(job) {
    const G = this.G, missing = job.coins - G.save.coins;
    if (missing > 0) {
      G.snd.play('no');
      G.ui.toast('You need ' + missing + ' more ' + (missing === 1 ? 'coin.' : 'coins.'));
      return false;
    }
    G.save.coins -= job.coins;
    return true;
  }
  build(j, kind) {
    const h = this.s;
    if (this.find || JOBS[h.n] !== j || !this.pay(j)) return;
    if (!h.n) h.kind = kind;
    h.n++;
    delete h.found;
    if (h.n === JOBS.length) {
      h.done = 1;
      h.chest = [];
      this.tale.end({ xp: 90 });
    } else this.tale.go(JOBS[h.n].id);
    this.raised(j.id);
    this.say(j.id);
  }
  plan(page = 0) {
    const j = JOBS[this.s.n];
    if (this.find) return this.G.ui.toast(this.task(j));
    if (this.s.n) return this.say(j.prompt, [[j.do, () => this.build(j), null, j.coins + ' coins'], ['Later', null]]);
    const opts = STYLES.slice(page, page + 2).map((style, i) =>
      [style, () => this.build(j, page + i), null, 'Set the posts for ' + j.coins + ' coins']);
    opts.push(['Other plans', () => this.plan((page + 2) % STYLES.length)], ['Later', null]);
    this.say('plans', opts);
  }
  extend() {
    const h = this.s, options = EXTRAS.filter(e => !h[e.id]).map(e =>
      [e.name + ' · ' + e.coins + ' coins', () => {
        if (h[e.id] || !this.pay(e)) return;
        h[e.id] = 1;
        this.raised(e.id);
        this.G.store();
        this.G.ui.toast(e.name + ' built. ' + e.benefit + '.');
      }, null, e.benefit]);
    if (!options.length) return this.say('first');
    this.say('extra', [...options, ['Later', null]]);
  }
  raised(id) {
    const G = this.G, p = this.door;
    this.view.newPart = id;
    this.sync();
    G.snd.play('clank');
    G.fx.burst({ ...p, z: G.W.z(p.x, p.y) + .25 }, 14, { c: [.86, .7, .46], v: 2.6, up: 2, g: 7, s: .07, life: .7 });
  }
  harvest() {
    const G = this.G, h = this.s, day = G.inside.data.slept || 0;
    if (h.picked === day) return G.ui.toast('The herbs will grow back after a night’s sleep.');
    const n = h.porch ? 2 : 1;
    h.picked = day;
    h.herbs = (h.herbs || 0) + n;
    G.snd.play('item');
    G.ui.toast('Garden herbs +' + n + '. Brew tea at the hearth.');
    G.store();
  }
  pass(add) {
    if (!this.active || this.G.W.zone !== 'land') return;
    const G = this.G, h = this.s, f = this.find, p = plot(G);
    const spot = (a, r, label, fn) => add(a.x, a.y, r, label, fn);
    if (f) spot(f, 2, 'Collect ' + f.name + ' for the house', () => this.collect(f));
    if (!h.done) {
      spot(this.door, 2.5, f ? 'Read the building plan' : JOBS[h.n].do, () => this.plan());
      return;
    }
    spot(this.door, 1.75, 'Enter your house', () => G.inside.go('house'));
    spot(at(p, -1.48, -4.84), 1.5, EXTRAS.some(e => !h[e.id]) ? 'Add to the house' : 'Read the sign', () => this.extend());
    spot(at(p, 2.85, -4.94), 1.75, 'Gather garden herbs', () => this.harvest());
    const stand = at(p, 3.08, -.65);
    if (h.workshop && G.armory && !G.armory.work) spot(stand, 1.45, 'Work at your anvil', () => anvil(G, at(p, 3.08, .52), stand));
  }
  guest(add) {
    if (this.active && this.s.done && this.G.inside.room === 'house') indoors(this, add);
  }
  sync() {
    const h = this.active ? this.s : null, p = plot(this.G);
    const state = h && [h.n, h.loft, h.workshop, h.porch].join();
    if (state !== this.state || p !== this.site) {
      this.state = state;
      this.site = p;
      this.footprint.set(p, h);
    }
  }
  tick(dt) {
    this.sync();
    if (this.active) this.view.tick(this, dt);
    else this.free();
  }
  free() { this.view.free(); }
  clear() { this.free(); this.sync(); }
}

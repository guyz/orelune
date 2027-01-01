import { BAG, nameOf } from '../../loot_table.js';
import { LINES } from './lines.js';
import { X, Y } from './room.js';

export const capacity = h => h.loft ? 16 : 8;

// The trophies follow the journey. Only the last hook belongs to the chest.
export function trophies(G, h) {
  const s = G.save, a = [], item = h.chest?.find(it => it.i === h.display);
  if (s.boss) a.push(['Hollowroot', 'ht_beast']);
  if (s.climb?.lord) a.push(['Varrow Keep', 'ht_hold']);
  if (s.wilds?.flame) a.push(['The Drowned Choir', 'ht_duel']);
  if (s.wilds?.glass) a.push(['The Great Kiln', 'hg_glass']);
  if (s.fish?.sum) a.push(['First catch', 'hg_fish']);
  if (item) a.push([nameOf(item), item.s === 'arm' ? 'hg_blade' : item.s === 'coat' ? 'hg_mail' : 'hg_coat']);
  return a;
}

function choose(home, action, page = 0) {
  const { G, s } = home, put = action === 'put', hang = action === 'hang';
  const from = put ? G.save.bag : s.chest, into = put ? s.chest : G.save.bag;
  if (!from.length) return G.ui.toast(put ? 'You have no spare gear.' : 'The chest is empty.');
  const opts = from.slice(page, page + 3).map(it => [nameOf(it), () => {
    const i = from.indexOf(it);
    if (i < 0) return;
    if (hang) {
      s.display = it.i;
      G.ui.toast(nameOf(it) + ' hangs on the wall.');
      G.store();
    } else {
      if (into.length >= (put ? capacity(s) : BAG)) return G.ui.toast(put ? 'The chest is full.' : 'Your bag is full.');
      into.push(from.splice(i, 1)[0]);
      if (s.display === it.i) delete s.display;
      G.finds.changed();
      G.ui.toast((put ? 'Stored ' : 'Took ') + nameOf(it));
    }
    G.snd.play('item');
  }, null, 'Level ' + it.l]);
  if (from.length > 3) opts.push([page + 3 >= from.length ? 'First page' : 'More gear', () => choose(home, action, page + 3 >= from.length ? 0 : page + 3)]);
  opts.push(['Close', null]);
  home.say(action, opts);
}

function chest(home) {
  const { G, s } = home;
  G.snd.play('chest');
  home.say('chest', [
    ['Store spare gear', () => choose(home, 'put'), null, s.chest.length + ' of ' + capacity(s) + ' spaces used'],
    ['Take gear', () => choose(home, 'take')], ['Close', null],
  ]);
}

function wall(home) {
  const { G, s } = home, names = trophies(G, s).map(([n]) => n), opts = [
    ['Hang a piece from the chest', () => choose(home, 'hang')],
  ];
  if (s.display) opts.push(['Clear the hook', () => { delete s.display; G.store(); }]);
  opts.push(['Leave', null]);
  home.say('wall', opts, names.length ? names.join(' · ') : 'There are six empty hooks.');
}

function hearth(home) {
  const { G, s } = home;
  if (!s.herbs) return home.say('dry');
  home.say('hearth', [['Brew barley tea', () => {
    if (!s.herbs) return;
    s.herbs--;
    G.save.tea = (G.save.tea || 0) + 1;
    G.snd.play('heal');
    G.ui.toast('Barley tea +1', 'tea');
    G.store();
  }, null, 'Use one handful of herbs'], ['Leave', null]]);
}

export function indoors(home, add) {
  add(X - 4.7, Y + .22, 1.6, 'Sleep until morning', () => home.G.inside.life.sleep());
  add(X, Y + 1.92, 1.7, 'Sit by the hearth', () => hearth(home));
  add(X + 3.72, Y + 2.48, 1.68, 'Look at the trophy wall', () => wall(home));
  add(X + 4.56, Y - .98, 1.56, 'Open your chest', () => chest(home));
}

export function anvil(G, p, stand) {
  const z = G.W.z(p.x, p.y);
  G.armory.smith({ id: 'house', who: 'ara', name: 'Your workshop', zone: 'land', fire: 1,
    X: p.x, y: p.y, Z: z, iron: [p.x, p.y, z + .95], face: Math.PI,
    stand: [stand.x, stand.y], lines: [LINES.anvil[0][1]] });
}

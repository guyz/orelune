import * as T from '../../../vendor/three.module.js';
import { pack } from '../../load.js';
import { slim } from '../../shelf.js';
import { fault } from '../../safe.js';
import { PUFF, STAR } from '../../fx.js';
import { plot, at, SMOKE } from './plan.js';
import { trophies } from './keep.js';
import { X, Y } from './room.js';

const UP = 2.3;
const release = kit => { for (const k of Object.values(kit)) k.geo.dispose(); };

// Each pack belongs to this visit. Walking away while it loads disposes the
// result too. Moving between the plot and a find can keep their shared kit.
export class View {
  constructor(G) {
    this.G = G;
    this.packs = new Map();
    this.moving = [];
    this.grass = new Map();
    this.smoke = 0;
  }
  ensure(files) {
    for (const [id, f] of this.packs) if (!files.includes(id)) {
      this.packs.delete(id);
      if (f.kit) release(f.kit);
    }
    for (const id of files) if (!this.packs.has(id)) {
      const f = {};
      this.packs.set(id, f);
      f.ready = pack('more/homes_' + id).then(kit => {
        if (this.packs.get(id) !== f) return release(kit);
        f.kit = kit;
      }).catch(e => {
        fault('house models', e);
        f.retry = this.G.time + 5;
      });
    }
    for (const [id, f] of this.packs) if (!f.kit) {
      if (this.G.time >= f.retry) this.packs.delete(id);
      return false;
    }
    return true;
  }
  // The old meadow grows in patches as she walks. Shorten just the
  // blades under the stepping stones, herb beds and outdoor furniture.
  mow(h, p) {
    for (const m of this.G.W.grass.values()) {
      if (!m || this.grass.has(m)) continue;
      const g = m.geometry, c = g.boundingSphere.center;
      if (Math.hypot(c.x - p.x, c.y - p.y) > g.boundingSphere.radius + 6) continue;
      const { iPos, iTint } = g.attributes, cut = [];
      for (let i = 0; i < iPos.count; i++) {
        const x = (iPos.getX(i) - p.x) / p.k, y = (iPos.getY(i) - p.y) / p.k;
        const path = Math.abs(x) < .54 && y > -5 && y < -.52;
        const beds = x > 1.44 && x < 4.32 && y > -4 && y < -1.2;
        const bench = h.porch && x > -4.16 && x < -.86 && y > -2.5 && y < -.55;
        const forge = h.workshop && x > 1.64 && x < 4.4 && y > -.37 && y < 3.8;
        if (path || beds || bench || forge) {
          cut.push([i, iTint.getW(i)]);
          iTint.setW(i, 0);
        }
      }
      if (cut.length) iTint.needsUpdate = true;
      this.grass.set(m, cut);
    }
  }
  remove() {
    for (const [m, cut] of this.grass) {
      const tint = m.geometry.attributes.iTint;
      for (const [i, height] of cut) tint.setW(i, height);
      if (cut.length) tint.needsUpdate = true;
    }
    this.grass.clear();
    if (!this.root) return;
    this.root.parent.userData.still = 0;
    this.root.removeFromParent();
    this.root.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
    this.G.P.homeWas = null;
    this.root = null;
    this.moving.length = 0;
  }
  free() {
    this.remove();
    if (this.packs.size) this.ensure([]);
    this.key = this.newPart = null;
  }
  draw(group, name, x = 0, y = 0, z = 0, size = 1, part) {
    const g = this.kit[name].geo;
    if (!g.attributes.iTint) g.setAttribute('iTint', new T.InstancedBufferAttribute(new Float32Array([1, 1, 1, 1]), 4));
    const m = new T.InstancedMesh(g, this.G.W.mats.plain, 1);
    m.layers.enable(1);
    m.name = name;
    m.position.set(x, y, z);
    m.scale.setScalar(size);
    slim(m, size);
    group.add(m);
    if (part && part === this.newPart) this.moving.push({ m, z, t: 0, roof: part === 'roof' });
    return m;
  }
  yard(h, p) {
    const group = new T.Group(), prefix = 'h' + h.kind + '_';
    group.position.set(p.x, p.y, this.G.W.z(p.x, p.y));
    group.scale.setScalar(p.k);
    group.rotation.z = p.yaw;
    this.root.add(group);
    const piece = (n, job, z = 0) => this.draw(group, n.length === 1 ? prefix + n : n, 0, 0, z, 1, job);
    piece('hx_sign');
    if (!h.n) { piece('hx_stakes'); return; }
    if (!h.done) {
      piece('hx_dirt');
      piece('hx_site');
      piece('hx_ladder');
      if (h.n > 1) piece('hx_scaf');
    }
    if (h.n === 1) piece('m', 'posts');
    else piece('g', 'walls');
    if (h.n < 3) piece('n', 'posts');
    else piece('r', 'roof', h.loft ? UP : 0);
    if (h.done) {
      piece('f', 'garden');
      piece('y', 'garden');
      piece('hx_garden' + h.kind % 3, 'garden');
    }
    if (h.porch) {
      piece('s', 'porch');
      this.draw(group, 'hg_herb', -3.08, -2.03, .98, 1.32);
    }
    if (h.workshop) piece('w', 'workshop');
    if (h.loft) piece('u', 'loft');
  }
  wall(items) {
    items.forEach(([, mesh], i) => {
      const x = X + 3.73 + (i % 3 - 1) * 1.04, z = i < 3 ? 2.44 : 1.48;
      const m = this.draw(this.root, mesh, x, Y + 3.62, z, 1.66);
      if (mesh.startsWith('hg_')) m.rotation.x = Math.PI / 2;
    });
  }
  tick(home, dt) {
    const G = this.G, W = G.W, h = home.s, p = plot(G), a = G.a.pos;
    const near = (q, d) => Math.hypot(a.x - q.x, a.y - q.y) < d;
    const yard = W.zone === 'land' && near(p, 26);
    const f = W.zone === 'land' && home.find && near(home.find, 18) && home.find;
    const wall = G.inside.room === 'house' && h.done && trophies(G, h);
    if (!yard && !f && !wall) return this.free();
    const key = [yard && p.x, yard && home.state, h.kind, f && f.mesh, wall && wall.flat().join()].join('|');
    if (this.key !== key || !this.root) {
      this.remove();
      const files = ['x'];
      if (yard && h.n) files.push(h.kind);
      if (yard && h.done) files.push('y');
      if (!this.ensure(files)) return;
      this.kit = Object.assign({}, ...files.map(id => this.packs.get(id).kit));
      this.root = new T.Group();
      const group = W[W.zone];
      group.add(this.root);
      group.userData.still = 0;
      G.P.homeWas = null;
      if (yard) this.yard(h, p);
      if (f) this.draw(this.root, f.mesh, f.x, f.y, W.z(f.x, f.y) + .05, 2.9);
      if (wall) this.wall(wall);
      this.key = key;
      this.kit = this.newPart = null;
    }
    if (yard && h.done && !G.city) this.mow(h, p);
    for (let i = this.moving.length - 1; i >= 0; --i) {
      const b = this.moving[i], t = Math.min(1, b.t += dt * 1.6);
      if (b.roof) b.m.position.z = b.z + 2 * (1 - t) ** 2;
      else b.m.scale.z = 1 - .99 * (1 - t) ** 3;
      if (t === 1) this.moving.splice(i, 1);
    }
    if (f) {
      const z = W.z(f.x, f.y) + 1.02;
      G.fx.one(f.x, f.y, z + .1 * Math.sin(3 * G.time), { shape: STAR, c: [.26, 1, .85], life: .1, s: .42 });
    }
    if (yard && h.n >= 3 && (this.smoke -= dt) <= 0) {
      this.smoke = .27;
      const [x, y, z] = SMOKE[h.kind], b = at(p, x, y);
      G.fx.one(b.x, b.y, W.z(p.x, p.y) + (z + (h.loft ? UP : 0)) * p.k,
        { shape: PUFF, vx: .42, vz: .78, life: 2.4, c: [.86, .82, .77], s: .3, s1: 1.6, a: .32, add: 0, fadeIn: 6 });
    }
  }
}

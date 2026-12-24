// Keeps every file of the game that was loaded once, so the next start is quick and works without internet.
// files.json names every file with a mark of its content. A file is fetched again only when its mark has changed.
const FILES = 'orelune-files', LIST = 'orelune-list', base = new URL('./', self.location).href; let list = null;
const stored = async () => { if (list) return list; const r = await (await caches.open(LIST)).match(base + 'files.json'); return list = r ? await r.json() : null; };
async function fresh() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 5000);
  try { const r = await fetch(base + 'files.json', { cache: 'no-store', signal: c.signal }); if (!r.ok) throw new Error('no list'); const j = await r.clone().json(); await (await caches.open(LIST)).put(base + 'files.json', r).catch(() => {}); list = j; return j; } catch { return stored(); } finally { clearTimeout(t); }
}
async function tidy() { const l = await stored(); if (!l) return; const c = await caches.open(FILES), keep = new Set(Object.entries(l).map(([p, v]) => base + p + '?v=' + v)); for (const q of await c.keys()) if (!keep.has(q.url)) await c.delete(q); }
// 'no-cache' makes the browser ask this helper every time. Without it Safari goes on using its own old copies for ten minutes after an update
const clean = r => { const h = new Headers(r.headers); h.delete('content-encoding'); h.delete('content-length'); h.set('cache-control', 'no-cache'); return new Response(r.body, { status: 200, headers: h }); };
async function part(q, r) { const m = /bytes=(\d*)-(\d*)/.exec(q.headers.get('range') || ''); if (!m) return clean(r); const b = await r.blob(), a = m[1] ? +m[1] : Math.max(0, b.size - +m[2]), e = m[1] && m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1; return new Response(b.slice(a, e + 1), { status: 206, headers: { 'content-type': r.headers.get('content-type') || '', 'content-range': `bytes ${a}-${e}/${b.size}`, 'accept-ranges': 'bytes' } }); }
// a file is only kept when its content fits its mark, so a half updated server never leaves a wrong file behind
async function keep(c, key, v, r) { const b = await r.clone().arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map(x => x.toString(16).padStart(2, '0')).join(''); if (h.startsWith(v)) await c.put(key, r); }
async function give(ev, path, l) {
  const v = l?.[path]; if (!v) return fetch(ev.request); const key = base + path + '?v=' + v, c = await caches.open(FILES), hit = await c.match(key); if (hit) return part(ev.request, hit);
  const r = await fetch(key); if (r.status !== 200) return r; ev.waitUntil(keep(c, key, v, r.clone()).catch(() => {})); return part(ev.request, r);
}
// the page itself was opened before this helper was there, so its own few files are fetched first
const SHELL = ['index.html', 'style.css', 'touch.css', 'app.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', ev => { self.skipWaiting(); ev.waitUntil((async () => { const l = await fresh(), c = await caches.open(FILES); if (l) await Promise.all(SHELL.filter(p => l[p]).map(async p => { const k = base + p + '?v=' + l[p]; if (!await c.match(k)) { const r = await fetch(k); if (r.status === 200) await keep(c, k, l[p], r); } })); })().catch(() => {})); });
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch', ev => {
  const q = ev.request; if (q.method !== 'GET' || !q.url.startsWith(base)) return; const path = decodeURIComponent(new URL(q.url).pathname.slice(new URL(base).pathname.length)) || 'index.html'; if (path === 'files.json' || path === 'sw.js') return;
  if (q.mode === 'navigate') { ev.respondWith(fresh().then(l => give(ev, path, l))); ev.waitUntil(new Promise(r => setTimeout(r, 4000)).then(tidy)); } else ev.respondWith(stored().then(l => l || fresh()).then(l => give(ev, path, l)));
});

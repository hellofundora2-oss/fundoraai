/* Fundora keeps one copy of its own page in this browser, so that it opens at once when the internet is slow, and also without internet.
   The copy is the empty page that everyone gets: no name, no entry and no login. Nothing that the page sends to the account or gets from it goes through here. */
const KEEP = 'fundora-page-1', HOME = self.registration.scope;
/* so long we wait for the internet before the copy opens, in milliseconds */
const WAIT = 1500;
const VERSION = /<meta name="fundora-version" content="(20\d\d-\d\d-\d\d\.\d{4})">/;
/* only a page that has arrived as a whole is kept */
const whole = t => t.length > 2e5 && /^\s*<!doctype html>/i.test(t) && /<\/html>\s*$/i.test(t) && VERSION.test(t);
const tagOf = r => (r.headers.get('etag') || r.headers.get('x-tag') || '').replace(/^W\//, '');

/* asks for the newest page. null: the copy is the newest one already */
async function fresh(box, old, cache) {
  const r = await fetch(HOME, { cache, redirect: 'error' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const tag = tagOf(r);
  if (old && tag && tagOf(old) === tag) return null;
  const t = await r.text();
  if (!whole(t)) throw new Error('not whole');
  const page = new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Tag': tag } });
  await box.put(HOME, page.clone());
  return { page, v: VERSION.exec(t)[1] };
}
async function show(e) {
  const box = await caches.open(KEEP), old = await box.match(HOME);
  if (!old) return fetch(e.request);
  const net = fresh(box, old, 'no-cache');
  /* a new page that comes too late waits for the next time, and the open page is told about it */
  e.waitUntil(net.then(async n => { if (n) for (const c of await clients.matchAll({ type: 'window' })) c.postMessage({ fundora: n.v }); }).catch(() => {}));
  const n = await Promise.race([net.catch(() => null), new Promise(r => setTimeout(r, WAIT, null))]);
  return n ? n.page : old;
}
addEventListener('install', e => {
  skipWaiting();
  e.waitUntil((async () => { const box = await caches.open(KEEP); if (!await box.match(HOME)) await fresh(box, null, 'default'); })().catch(() => {}));
});
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('fundora-page-') && k !== KEEP) await caches.delete(k);
  await clients.claim();
})()));
/* the names of the pages that are all this one page: /home, /dashboard/budgetplan */
const NAMES = /^(balancesheet|dashboard|dashboard\/budgetplan|dashboard\/budgetplan\/expenses|dashboard\/budgetplan\/goals|dashboard\/budgetplan\/income|dashboard\/dailytracker|dashboard\/healthscore|help|home|login|news|personal-finance|personal-finance\/balancesheet|personal-finance\/dashboard|personal-finance\/dashboard\/budgetplan|personal-finance\/dashboard\/budgetplan\/expenses|personal-finance\/dashboard\/budgetplan\/goals|personal-finance\/dashboard\/budgetplan\/income|personal-finance\/dashboard\/dailytracker|personal-finance\/dashboard\/healthscore|personal-finance\/home|personal-finance\/news|personal-finance\/start|personal-finance\/welcome|start|welcome)$/;
/* only when someone opens Fundora itself. Everything else goes its usual way */
addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate') return;
  const u = new URL(r.url);
  const at = u.origin + u.pathname;
  if (u.search || !at.startsWith(HOME) || at !== HOME && !NAMES?.test(at.slice(HOME.length).replace(/\/$/, ''))) return;
  e.respondWith(show(e));
});

/* The earlier Fundora page kept a copy of itself in the browser. This removes that copy, so that everybody gets the new website. */
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('fundora-page-')) await caches.delete(k);
  await registration.unregister();
  for (const c of await clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));

/* Fundora is closed for a short time. The copy of the page that was kept in this browser goes away, so everyone sees that it is closed.
   Entries are not touched: they are stored somewhere else */
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('fundora-page-'))await caches.delete(k);
  await clients.claim();
  for(const c of await clients.matchAll({type:'window'}))if(new URL(c.url).pathname===new URL(registration.scope).pathname)c.navigate(c.url).catch(()=>{});
})()));

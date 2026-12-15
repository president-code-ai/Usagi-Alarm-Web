'use strict';
const base=self.registration.scope;
const prefix='usagi:'+base+':';
const cacheName=prefix+'c6482756e306ac11';
const index=new URL('index.html',base).href;
const resources=['index.html','icon-192.png','icon-512.png','manifest.webmanifest']
  .map(file=>new URL(file,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const store=await caches.open(cacheName);
  await store.addAll(resources.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const stale=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheName);
  await Promise.all(stale.map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.search=''; url.hash='';
  const target=url.href===base ? index : url.href;
  if (!resources.includes(target)) return;
  event.respondWith((async()=>{
    const store=await caches.open(cacheName);
    const hit=await store.match(target);
    if (hit) return hit;
    const result=await fetch(target);
    if (result.ok && !result.redirected) await store.put(target,result.clone());
    return result;
  })());
});

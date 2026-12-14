const CACHE='shift-pwa-v14';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('shift-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const r=await fetch(e.request,{cache:'no-store'});
    if(r.ok){try{await cache.put('./index.html',r.clone())}catch(err){}}
    return r;
   }catch(err){return (await cache.match('./index.html'))||(await cache.match('./'))||Response.error()}
  })());return;
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
// IAME app: opens without internet, and always uses the newest version when there is internet.
const CACHE='iame-v1';
const CORE=['./','manifest.webmanifest','icons/icon-192.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
// Only clean up this app's own old copies: the KR Motorsport app shares the same web address and has its own.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('iame-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return; // the race calendar is kept by the app itself
 const key=r.mode==='navigate'?new URL('./',self.registration.scope).href:r;
 e.respondWith(fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(key,c)))}return res})
  .catch(()=>caches.open(CACHE).then(k=>k.match(key)).then(m=>m||Response.error())));
});

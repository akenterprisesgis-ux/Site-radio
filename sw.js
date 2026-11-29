// Site Radio service worker: opens instantly from the home screen and always fetches the newest version when online.
const CACHE='site-radio-v4';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./icons/favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return; // relays, fonts etc. go straight to the network
  // network first so updates show up straight away; fall back to the saved copy when offline
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'./index.html':r,cp))}return res})
    .catch(()=>caches.match(r.mode==='navigate'?'./index.html':r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
});
// tapping a private-chat alert brings Site Radio back to the front
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs)if('focus' in c)return c.focus();return clients.openWindow('./')}))});

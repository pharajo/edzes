/* Először a hálózatot próbálja (így a frissítés megérkezik), net nélkül a mentett példányt adja. */
const CACHE="gainz-v1",FILES=["./", "index.html", "store.js", "three.min.js", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "fonts/barlow-condensed-latin-700-italic.woff2", "fonts/barlow-condensed-latin-ext-700-italic.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-latin-700-normal.woff2", "fonts/barlow-latin-ext-400-normal.woff2", "fonts/barlow-latin-ext-600-normal.woff2", "fonts/barlow-latin-ext-700-normal.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("gainz-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),saved=await cache.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok)cache.put(e.request,r.clone());return r});
  if(!saved)return net;
  e.waitUntil(net.catch(()=>{}));
  return Promise.race([net.then(r=>r.ok?r:saved),new Promise(ok=>setTimeout(()=>ok(saved),3000))]).catch(()=>saved)})())});

/* értesítések */
self.addEventListener("push",e=>{
 let m={title:"Gainz",body:""};try{m={...m,...e.data.json()}}catch(x){}
 e.waitUntil(self.registration.showNotification(m.title,{body:m.body,icon:"icons/icon-192.png"}))});
self.addEventListener("notificationclick",e=>{e.notification.close();
 e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./")))});

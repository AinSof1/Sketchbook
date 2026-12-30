const C='sketchbook-v12';
const BASE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','logo.png','tex-algodon-suave.jpg','tex-algodon-grueso.jpg','tex-reciclado.jpg','tex-verjurado.jpg','tex-lino.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sketchbook-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const copia=r.clone();caches.open(C).then(c=>c.put(e.request,copia))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});

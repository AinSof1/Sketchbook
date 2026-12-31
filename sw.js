const C='sketchbook-v16';
const BASE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','tex-algodon-suave.jpg','tex-algodon-grueso.jpg','tex-reciclado.jpg','tex-verjurado.jpg','tex-lino.jpg'];
// Cada archivo se guarda por separado: si falta uno, los demás siguen disponibles sin conexión.
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(BASE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const nueva=await caches.open(C);
  if(await nueva.match('index.html'))for(const n of await caches.keys())if(n.startsWith('sketchbook-')&&n!==C)await caches.delete(n);
  await self.clients.claim();
})()));
// Primero la copia guardada (abre al instante y sin red); la nueva se descarga para la siguiente apertura.
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||!req.url.startsWith('http'))return;
  const propio=new URL(req.url).origin===location.origin;
  const red=(propio?fetch(req.url,{cache:'no-cache'}):fetch(req)).then(async r=>{
    if(r.ok||r.type==='opaque'){const c=await caches.open(C);await c.put(req,r.clone())}return r});
  e.waitUntil(red.catch(()=>{}));
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const copia=await c.match(req,{ignoreSearch:true})||await caches.match(req,{ignoreSearch:true});
    if(copia)return copia;
    try{return await red}catch(err){if(req.mode==='navigate'){const i=await caches.match('index.html');if(i)return i}throw err}
  })());
});

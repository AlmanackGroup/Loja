const CACHE='grparts-v1';
const ARQUIVOS=['./','./index.html','./style.css','./dados.js','./principal.js','./estoque.js','./pedidos.js','./clientes.js','./login.js','./manifest.json','./icone-192.png','./icone-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)));
 self.skipWaiting();
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(nomes=>Promise.all(nomes.filter(n=>n!==CACHE).map(n=>caches.delete(n)))));
 self.clients.claim();
});
self.addEventListener('fetch',e=>{
 e.respondWith(fetch(e.request).then(res=>{
  const copia=res.clone();
  caches.open(CACHE).then(c=>c.put(e.request,copia));
  return res;
 }).catch(()=>caches.match(e.request)));
});
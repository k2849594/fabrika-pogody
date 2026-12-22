// Офлайн-кэш «Фабрики погоды». При изменении файлов увеличьте версию.
const V='wf-v16';
const FILES=['./','index.html','local.html','level2.html','phenomena.html','aviation.html','route.html','metar.html','sounding.html','continents.html','compare.html','kont.js','kont-map.js','app.js','app.css','fb.js','stat.js','pilot.css','manifest.webmanifest','fonts/fonts.css','fonts/GolosText-cyrillic.woff2','fonts/GolosText-latin.woff2','fonts/RussoOne-cyrillic.woff2','fonts/RussoOne-latin.woff2','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  // Сначала сеть (чтобы обновления доходили), при отсутствии связи — кэш.
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();if(r.ok)caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});

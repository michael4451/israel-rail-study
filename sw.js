/* Offline cache. Raise VERSION whenever any file changes, so visitors get the update. */
const VERSION='1', PREFIX='israel-rail-', CACHE=PREFIX+VERSION;
const FILES=['./','index.html','style.css','manifest.webmanifest',...['data','lessons','labs','gl','paint','models','view3d','app'].map(f=>`js/${f}.js`),...['desiro','dd','viaggio','ic3','traxx','euro4000','euro3200','jt42bw','jt42cw','g12'].map(f=>`images/${f}.webp`),...[180,192,512].map(n=>`icons/icon-${n}.png`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PREFIX)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.open(CACHE).then(c=>c.match('index.html')):Response.error())));
});

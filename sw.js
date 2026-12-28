// İnternetsiz çalışma. Dosya değiştirince SURUM sayısını artır.
const SURUM='tenis-drill-v1',DOSYA=['./','index.html','app.js','drill.js','resim.json','yazi.css','manifest.webmanifest','ikon-180.png','ikon-192.png','ikon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SURUM).then(c=>c.addAll(DOSYA.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tenis-drill-')&&x!==SURUM).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(SURUM).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});

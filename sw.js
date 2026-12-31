// Laat de app ook zonder internet starten. Raakt alleen eigen caches aan (reis-…). Bij elke wijziging CACHE ophogen.
const CACHE='reis-v4',TEGELS='reis-tegels',MAX=1500,FB='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const SHELL=['./','./index.html','./style.css','./boek.css','./scene.js','./foto.js','./app.js','./uitleg.js','./checklist.js','./cloud.js','./config.js','./leaflet.js','./leaflet.css','./manifest.webmanifest','./icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(SHELL);await Promise.allSettled(['app','auth','firestore'].map(x=>c.add(FB+x+'.js')))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('reis-')&&x!==CACHE&&x!==TEGELS).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),bewaar=(naam,r)=>{if(r.ok&&!u.search.includes('=')||r.ok&&u.origin!==location.origin){const k=r.clone();caches.open(naam).then(async c=>{await c.put(e.request,k);if(naam===TEGELS){const l=await c.keys();for(const x of l.slice(0,Math.max(0,l.length-MAX)))c.delete(x)}})}return r};
  // Altijd bij de server navragen of er een nieuwe versie is.
  if(u.origin===location.origin)return e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>bewaar(CACHE,r)).catch(()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||c.match('./index.html')))));
  if(['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>bewaar(CACHE,x))));
  if(u.hostname==='tile.openstreetmap.org')e.respondWith(fetch(e.request).then(r=>bewaar(TEGELS,r)).catch(()=>caches.match(e.request).then(r=>r||Response.error())));
});

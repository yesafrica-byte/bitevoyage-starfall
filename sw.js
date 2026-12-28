'use strict';
const VERSION='1.4.0',CACHE='bv-starfall-'+VERSION;
const FILES=['./index.html','./starfall-v130.html','./starfall-v120.html','./starfall-v110.html','./style.css?v=1.4.0','./config.js?v=1.4.0','./engine.js?v=1.4.0','./renderer.js?v=1.4.0','./layout.js?v=1.4.0','./app.js?v=1.4.0','./audio.js?v=1.4.0','./manifest.webmanifest','./install.html','./install.js?v=1.4.0','./launch.html','./launch.js?v=1.4.0','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable.png','./thumbnail.png','./blogger-style.css?v=1.4.0','./blogger-bridge-v130.js?v=1.3.0'];
const urls=()=>FILES.map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls().map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bv-starfall-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 if(r.mode==='navigate'){
   const name=u.pathname.slice(scope.pathname.length)||'index.html',known=['index.html','starfall-v130.html','starfall-v120.html','starfall-v110.html','install.html','launch.html'].includes(name);
   if(!known)return;
   e.respondWith(fetch(r,{cache:'no-store'}).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(new URL(name,scope).href,res.clone());return res}return await (await caches.open(CACHE)).match(new URL(name,scope).href)||res}).catch(async()=>await (await caches.open(CACHE)).match(new URL(name,scope).href)||new Response('Offline: reconnect to prepare STARFALL.',{status:503})));return;
 }
 if(urls().includes(u.href))e.respondWith(caches.open(CACHE).then(async c=>await c.match(r)||fetch(r)));
});

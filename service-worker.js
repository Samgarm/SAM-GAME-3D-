/* Sam Game — service worker : jouable hors ligne après la 1re visite */
const VERSION='samgame-v15';
const CORE=['./','./index.html','./css/style.css','./js/three.js','./js/base.js','./js/render.js','./js/main.js','./js/ui.js','./js/world.js','./js/royaumes.js'];
const EXTRA=['./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-192.png','./maskable-512.png','./apple-touch-icon.png','./favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(VERSION);
 for(const u of CORE){const r=await fetch(u,{cache:'reload'});if(!r.ok)throw new Error('missing '+u);await c.put(u,r)}
 await Promise.all(EXTRA.map(async u=>{try{const r=await fetch(u,{cache:'reload'});if(r.ok)await c.put(u,r)}catch(e){}}));
 self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==VERSION)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(VERSION);let m=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
  if(m){e.waitUntil(net);return m}
  const res=await net;if(res)return res;
  if(r.mode==='navigate'){const i=await c.match('./index.html')||await c.match('./');if(i)return i}
  return new Response('Hors ligne',{status:503})})())});

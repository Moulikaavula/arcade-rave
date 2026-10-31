/* Arcade Rave service worker: offline play, fast repeat loads. Bump VERSION when you deploy a big update. */
const VERSION='arcade-rave-v4';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return; /* leave Supabase/CDN alone */
  /* stale-while-revalidate; ignoreSearch so ?c= challenge links still hit the cached page */
  e.respondWith(caches.open(VERSION).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r.mode==='navigate'?'index.html':r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});

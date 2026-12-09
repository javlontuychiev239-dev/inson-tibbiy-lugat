/* Тиббий луғат — Service Worker.
   HTML (саҳифа): аввал тармоқдан олинади (янги версия дарров кўринади), алоқа бўлмаса — кешдан.
   Расмлар, манифест, PDF: аввал кешдан (тез), орқа фонда янгиланади. */
const CACHE='lugat-v38';
const SHELL=['./','index.html','manifest.json','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable.png','logo.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
function isPage(req,url){
  return req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
}
function timeout(ms,p){return new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})})}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const url=new URL(r.url);
  if(url.origin!==location.origin)return;
  if(isPage(r,url)){
    e.respondWith(
      timeout(6000,fetch(r,{cache:'no-cache'})).then(res=>{
        if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cp))}
        return res;
      }).catch(()=>caches.match('index.html').then(h=>h||caches.match('./')))
    );
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>hit);
    return hit||net;
  }));
});

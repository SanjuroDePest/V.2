/* DOLPHIX2.0 – service worker : le site et toutes les leçons fonctionnent hors connexion */
const CACHE="dolphix-cfd503c2950bdf539723";
const CORE=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./lessons-af.js?v=cfd503c2", "./lessons-br.js?v=cfd503c2", "./lessons-ca.js?v=cfd503c2", "./lessons-cs.js?v=cfd503c2", "./lessons-da.js?v=cfd503c2", "./lessons-de.js?v=cfd503c2", "./lessons-el.js?v=cfd503c2", "./lessons-en.js?v=cfd503c2", "./lessons-es.js?v=cfd503c2", "./lessons-et.js?v=cfd503c2", "./lessons-eu.js?v=cfd503c2", "./lessons-fi.js?v=cfd503c2", "./lessons-ga.js?v=cfd503c2", "./lessons-hu.js?v=cfd503c2", "./lessons-it.js?v=cfd503c2", "./lessons-lt.js?v=cfd503c2", "./lessons-lv.js?v=cfd503c2", "./lessons-nl.js?v=cfd503c2", "./lessons-pl.js?v=cfd503c2", "./lessons-ro.js?v=cfd503c2", "./lessons-sk.js?v=cfd503c2", "./lessons-sv.js?v=cfd503c2", "./lessons-uk.js?v=cfd503c2", "./portraits.js?v=950b5a78", "./geo.js?v=b58321ff", "./stories.js?v=df537eb6", "./hats.js?v=35faa3b8"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.hostname.endsWith("supabase.co"))return; /* comptes et progression : toujours en direct */
  if(r.mode==="navigate"){ /* page : réseau d'abord (mises à jour), copie locale si hors connexion */
    e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put("./index.html",c));return res}).catch(()=>caches.match("./index.html").then(m=>m||caches.match("./"))));return}
  if(u.origin===location.origin||u.hostname.endsWith("gstatic.com")||u.hostname.endsWith("googleapis.com")){ /* fichiers, leçons et polices : copie locale, mise à jour en arrière-plan */
    e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>m);return m||f}))}
});

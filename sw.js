/* DOLPHIX2.0 – service worker : le site et toutes les leçons fonctionnent hors connexion */
const CACHE="dolphix-adf2b6d2bc82f3bd2db2";
const CORE=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./lessons-br.js?v=adf2b6d2", "./lessons-ca.js?v=adf2b6d2", "./lessons-cs.js?v=adf2b6d2", "./lessons-da.js?v=adf2b6d2", "./lessons-de.js?v=adf2b6d2", "./lessons-el.js?v=adf2b6d2", "./lessons-en.js?v=adf2b6d2", "./lessons-es.js?v=adf2b6d2", "./lessons-et.js?v=adf2b6d2", "./lessons-eu.js?v=adf2b6d2", "./lessons-fi.js?v=adf2b6d2", "./lessons-ga.js?v=adf2b6d2", "./lessons-hu.js?v=adf2b6d2", "./lessons-it.js?v=adf2b6d2", "./lessons-lt.js?v=adf2b6d2", "./lessons-lv.js?v=adf2b6d2", "./lessons-nl.js?v=adf2b6d2", "./lessons-pl.js?v=adf2b6d2", "./lessons-ro.js?v=adf2b6d2", "./lessons-sv.js?v=adf2b6d2", "./lessons-uk.js?v=adf2b6d2", "./portraits.js?v=bc82d87a", "./geo.js?v=b58321ff", "./stories.js?v=f3bdb77a", "./hats.js?v=35faa3b8"];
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

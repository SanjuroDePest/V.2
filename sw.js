/* DOLPHIX2.0 – service worker : le site et toutes les leçons fonctionnent hors connexion */
const CACHE="dolphix-4bcbe63cd8799b52bd51";
const CORE=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./lessons-af.js?v=4bcbe63c", "./lessons-br.js?v=4bcbe63c", "./lessons-ca.js?v=4bcbe63c", "./lessons-cs.js?v=4bcbe63c", "./lessons-da.js?v=4bcbe63c", "./lessons-de.js?v=4bcbe63c", "./lessons-el.js?v=4bcbe63c", "./lessons-en.js?v=4bcbe63c", "./lessons-es.js?v=4bcbe63c", "./lessons-et.js?v=4bcbe63c", "./lessons-eu.js?v=4bcbe63c", "./lessons-fi.js?v=4bcbe63c", "./lessons-ga.js?v=4bcbe63c", "./lessons-gl.js?v=4bcbe63c", "./lessons-hu.js?v=4bcbe63c", "./lessons-it.js?v=4bcbe63c", "./lessons-lt.js?v=4bcbe63c", "./lessons-lv.js?v=4bcbe63c", "./lessons-nl.js?v=4bcbe63c", "./lessons-oc.js?v=4bcbe63c", "./lessons-pl.js?v=4bcbe63c", "./lessons-pt.js?v=4bcbe63c", "./lessons-ro.js?v=4bcbe63c", "./lessons-sk.js?v=4bcbe63c", "./lessons-sv.js?v=4bcbe63c", "./lessons-uk.js?v=4bcbe63c", "./portraits.js?v=d8794f39", "./geo.js?v=b58321ff", "./stories.js?v=9b52344c", "./hats.js?v=35faa3b8"];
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

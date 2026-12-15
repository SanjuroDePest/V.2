/* DOLPHIX2.0 – service worker : le site et toutes les leçons fonctionnent hors connexion */
const CACHE="dolphix-b780cd44";
const CORE=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./lessons-br.js?v=b780cd44", "./lessons-ca.js?v=b780cd44", "./lessons-cs.js?v=b780cd44", "./lessons-da.js?v=b780cd44", "./lessons-de.js?v=b780cd44", "./lessons-el.js?v=b780cd44", "./lessons-en.js?v=b780cd44", "./lessons-es.js?v=b780cd44", "./lessons-et.js?v=b780cd44", "./lessons-eu.js?v=b780cd44", "./lessons-fi.js?v=b780cd44", "./lessons-ga.js?v=b780cd44", "./lessons-hu.js?v=b780cd44", "./lessons-it.js?v=b780cd44", "./lessons-lt.js?v=b780cd44", "./lessons-lv.js?v=b780cd44", "./lessons-nl.js?v=b780cd44", "./lessons-pl.js?v=b780cd44", "./lessons-ro.js?v=b780cd44", "./lessons-sv.js?v=b780cd44", "./lessons-uk.js?v=b780cd44"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.hostname.endsWith("supabase.co"))return; /* comptes et progression : toujours en direct */
  if(r.mode==="navigate"){ /* page : réseau d'abord (mises à jour), copie locale si hors connexion */
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put("./index.html",c));return res}).catch(()=>caches.match("./index.html").then(m=>m||caches.match("./"))));return}
  if(u.origin===location.origin||u.hostname.endsWith("gstatic.com")||u.hostname.endsWith("googleapis.com")){ /* fichiers, leçons et polices : copie locale, mise à jour en arrière-plan */
    e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>m);return m||f}))}
});

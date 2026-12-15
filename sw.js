/* DOLPHIX2.0 – service worker : le site et toutes les leçons fonctionnent hors connexion */
const CACHE="dolphix-84c38735";
const CORE=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./lessons-br.js?v=84c38735", "./lessons-ca.js?v=84c38735", "./lessons-cs.js?v=84c38735", "./lessons-da.js?v=84c38735", "./lessons-de.js?v=84c38735", "./lessons-el.js?v=84c38735", "./lessons-en.js?v=84c38735", "./lessons-es.js?v=84c38735", "./lessons-et.js?v=84c38735", "./lessons-eu.js?v=84c38735", "./lessons-fi.js?v=84c38735", "./lessons-ga.js?v=84c38735", "./lessons-hu.js?v=84c38735", "./lessons-it.js?v=84c38735", "./lessons-lt.js?v=84c38735", "./lessons-lv.js?v=84c38735", "./lessons-nl.js?v=84c38735", "./lessons-pl.js?v=84c38735", "./lessons-ro.js?v=84c38735", "./lessons-sv.js?v=84c38735", "./lessons-uk.js?v=84c38735"];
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

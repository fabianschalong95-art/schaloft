/* Macht die App ohne Empfang nutzbar. Online kommt immer die neueste Fassung. */
const C='schaloft-9.3',L=["./", "css/stil.css", "js/00_vorab.js", "css/menue.css", "lib/jspdf.umd.min.js", "lib/qrcode.js", "drive.js", "app.js", "anmeldung.js", "verschluesselung.js", "mail.js", "kalender.js", "vertraege.js", "datum.js", "ki.js", "geraete.js", "mieterpost.js", "pflege.js", "abgleich.js", "komfort.js", "haus.js", "auftrag.js", "sanierung.js", "hauskasse.js", "finanzierung.js", "vertragscheck.js", "schaden.js", "vermoegen.js", "ansicht.js", "lib/pdf.min.mjs", "lib/pdf.worker.min.mjs", "lib/wasm/openjpeg_nowasm_fallback.js", "lib/wasm/jbig2_nowasm_fallback.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('schaloft-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/datenschutz.html'))return;
 const nav=e.request.mode==='navigate',key=nav?'./':e.request;
 e.respondWith((async()=>{const c=await caches.open(C);
  if(!nav&&u.pathname.includes('/lib/')){const h=await c.match(key,{ignoreSearch:true});if(h)return h}
  try{const r=await fetch(nav?new Request(u.origin+u.pathname,{cache:'no-cache'}):new Request(e.request,{cache:'no-cache'}));if(r.ok)c.put(key,r.clone());return r}catch(x){const h=await c.match(key,{ignoreSearch:true});if(h)return h;throw x}})())});

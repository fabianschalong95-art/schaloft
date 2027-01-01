/* Dokumente direkt in der App ansehen: PDF, Bilder und Texte in einem Fenster, dazu die Ordner aus Google Drive. */
(()=>{
const st=document.createElement('style');st.textContent=`
#av{width:min(1080px,calc(100vw - 32px));height:calc(100dvh - 32px);max-width:none;max-height:none;padding:0;overflow:hidden}#av[open]{display:flex;flex-direction:column}
.avk{display:flex;align-items:center;gap:10px;padding:12px 14px 8px 20px}.avk h2{flex:1;min-width:0;margin:0;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.avw{display:flex;align-items:center;gap:8px;padding:0 20px 12px;flex-wrap:wrap;border-bottom:1px solid var(--bd)}.avw button,.avk button{min-height:40px;padding:6px 14px;font-size:14px}.avw .avz{min-width:40px;padding:6px 10px}.avw span{font-size:13px;color:var(--mu)}.avw .avl{flex:1}
.avb{flex:1;min-height:0;overflow:auto;background:var(--hd);-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.avs{margin:14px auto;background:#fff;box-shadow:0 2px 12px rgba(10,20,50,.18)}.avs canvas{display:block;width:100%;height:100%}.avb img{display:block;margin:14px auto;height:auto}
.avb pre{margin:0;padding:20px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;color:var(--tx)}.avm{padding:40px 24px;text-align:center;color:var(--tx)}
.avo{list-style:none;margin:0;padding:8px 12px}.avo button{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;text-align:left;justify-content:flex-start;border:0;border-bottom:1px solid var(--bd);border-radius:0;background:none;box-shadow:none;color:var(--tx);font-size:15px;font-weight:500}.avo button:hover,.avo button:focus-visible{background:var(--card)}.avo b{flex:none;width:58px;font-size:11px;font-weight:600;color:var(--mu);text-transform:uppercase}.avo span{flex:1;min-width:0;overflow-wrap:anywhere}
@media (max-width:600px){#av{width:100vw;height:100dvh;border-radius:0;margin:0}.avk{padding:calc(10px + env(safe-area-inset-top,0px)) 12px 8px 16px}.avw{padding:0 12px 10px 16px}.avw .avl{display:none}}
@media print{#av{display:none!important}}`;document.head.append(st);
const D=document.createElement('dialog');D.id='av';D.className='skd';D.setAttribute('aria-labelledby','avx-t');
D.innerHTML='<div class="avk"><h2 id="avx-t"></h2><button type="button" data-av="zu">Schließen</button></div><div class="avw"></div><div class="avb" tabindex="0" aria-live="polite"></div>';document.body.append(D);
const T=D.querySelector('#avx-t'),K=D.querySelector('.avw'),B=D.querySelector('.avb'),ROOT='~/SchaLoft';
const BT={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',txt:'text/plain',csv:'text/plain',ics:'text/plain'};
const endg=n=>(/\.([A-Za-z0-9]{1,5})$/.exec(String(n))||['',''])[1].toLowerCase(),web=()=>window.WEB;
/* A: was gerade zu sehen ist. nr zählt jedes Öffnen, damit eine langsame alte Datei die neue nicht überschreibt. */
let nr=0,A={};const weg=d=>{try{d.loadingTask.destroy().catch(()=>{})}catch(e){}};
function leer(){if(A.io)A.io.disconnect();if(A.doc)weg(A.doc);if(A.url)URL.revokeObjectURL(A.url);A={};B.textContent='';B.scrollTop=0}
function auf(titel){leer();T.textContent=titel;K.innerHTML='';if(!D.open)D.showModal();return ++nr}
const btn=(a,t,l,x)=>`<button type="button" data-av="${a}"${l?` aria-label="${l}"`:''}${x||''}>${t}</button>`;
const meld=t=>{B.innerHTML='<p class="avm" role="status"></p>';B.firstChild.textContent=t};
const grund=e=>e&&e.code==='ENOENT'?'Die Datei wurde im Ordner „SchaLoft“ in Google Drive nicht gefunden. Vielleicht wurde sie verschoben oder gelöscht.':navigator.onLine===false||e&&e.code==='offline'?'Dafür brauchst du Internet. Das Dokument liegt in Google Drive.':'Das Dokument ließ sich gerade nicht laden. Versuch es gleich noch einmal.';
function leiste(){const z=!!(A.img||A.doc),i=A.nb?A.nb.indexOf(A.name):-1;
 K.innerHTML=(A.dir?btn('dir','Ordner'):'')+(i>=0&&A.nb.length>1?btn('vor','‹','Vorherige Datei',' class="avz"'+(i?'':' disabled'))+`<span>${i+1} von ${A.nb.length}</span>`+btn('nach','›','Nächste Datei',' class="avz"'+(i<A.nb.length-1?'':' disabled')):'')+'<i class="avl"></i>'+(z?btn('kl','−','Kleiner',' class="avz"')+btn('gr','+','Größer',' class="avz"'):'')+(A.blob?(z?btn('druck','Drucken'):'')+btn('laden','Herunterladen'):'')+(A.pfad?btn('drive','In Drive'):'')}
const breit=()=>Math.min(B.clientWidth-20,900)*(A.zoom||1);
function groesse(){const w=breit();if(A.img)A.img.style.width=Math.min(w,A.img.naturalWidth*(A.zoom||1)||w)+'px';
 if(A.doc){A.io.disconnect();A.S.forEach(s=>{s.el.style.width=w+'px';s.el.style.height=w*s.v+'px';s.el.textContent='';s.on++;s.da=0});A.S.forEach(s=>A.io.observe(s.el))}}
/* Nur sichtbare Seiten zeichnen, sonst reicht auf dem Handy der Speicher nicht. */
async function seite(a,s){const n=s.on=(s.on||0)+1;try{const pg=await a.doc.getPage(s.n),v1=pg.getViewport({scale:1});s.v=v1.height/v1.width;const w=parseFloat(s.el.style.width);s.el.style.height=w*s.v+'px';
  let f=w*Math.min(window.devicePixelRatio||1,2)/v1.width;f=Math.min(f,Math.sqrt(12e6/(v1.width*v1.height)));const vp=pg.getViewport({scale:f}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;if(a===A&&s.on===n){s.el.textContent='';s.el.append(c)}}catch(e){if(a===A&&s.on===n)console.error(e)}}
async function inhalt(n,name,blob){const e=endg(name);A.blob=blob;A.zoom=1;
 if(e==='pdf'){const lib=await pdfLib(),doc=await lib.getDocument({data:await blob.arrayBuffer()}).promise;if(n!==nr){weg(doc);return}
  const v=(await doc.getPage(1)).getViewport({scale:1}),a=A;if(n!==nr){weg(doc);return}a.doc=doc;B.textContent='';a.S=Array.from({length:doc.numPages},(_,i)=>{const el=document.createElement('div');el.className='avs';el.setAttribute('role','img');el.setAttribute('aria-label','Seite '+(i+1)+' von '+doc.numPages);B.append(el);return {n:i+1,el,v:v.height/v.width,on:0}});
  a.io=new IntersectionObserver(L=>L.forEach(x=>{const s=a.S.find(s=>s.el===x.target);if(x.isIntersecting){if(!s.da){s.da=1;seite(a,s)}}else{s.da=0;s.on++;s.el.textContent=''}}),{root:B,rootMargin:'500px 0px'});groesse()}
 else if(/^image\//.test(BT[e]||'')){const i=new Image();A.url=i.src=URL.createObjectURL(blob);i.alt=name;const ok=await i.decode().then(()=>1,()=>0);if(n!==nr)return;if(ok){A.img=i;B.textContent='';B.append(i);groesse()}else meld('Dieses Bildformat kann der Browser nicht zeigen. Lade die Datei herunter oder öffne sie in Google Drive.')}
 else if(BT[e]==='text/plain'){const t=await blob.text();if(n!==nr)return;B.innerHTML='<pre></pre>';B.firstChild.textContent=t.slice(0,500000)}
 else meld('Für diese Dateiart gibt es hier keine Vorschau. Lade die Datei herunter oder öffne sie in Google Drive.');
 leiste()}
const teil=p=>{const i=p.lastIndexOf('/');return [p.slice(0,i),p.slice(i+1)]},sort=(a,b)=>a.localeCompare(b,'de',{numeric:true});
const lies=async d=>(await web().fs.readdir(d)).filter(x=>!(d===ROOT&&(x.isDirectory?x.name==='Backup':/^SchaLoft_Daten/.test(x.name))));
async function datei(p){const [d,name]=teil(p),n=auf(name);Object.assign(A,{pfad:p,name,dir:d});leiste();meld('Wird geladen …');
 try{const r=await web().fs.readFile(p);if(n!==nr)return;const a=A;lies(d).then(L=>{if(a===A){a.nb=L.filter(x=>x.isFile).map(x=>x.name).sort(sort);leiste()}}).catch(()=>{});await inhalt(n,name,new Blob([r],{type:BT[endg(name)]||'application/octet-stream'}))}catch(e){if(n===nr){console.error(e);meld(e&&e.name==='PasswordException'?'Dieses PDF ist mit einem Passwort geschützt. Öffne es in Google Drive.':grund(e))}}}
async function ordner(d){const [o,name]=teil(d),n=auf(d===ROOT?'SchaLoft':name);Object.assign(A,{pfad:d,ord:1});K.innerHTML=(d===ROOT?'':btn('hoch','Eine Ebene höher'))+'<i class="avl"></i>'+btn('drive','In Drive');A.hoch=o;meld('Wird geladen …');
 try{const L=await lies(d);if(n!==nr)return;if(!L.length)return meld('Dieser Ordner ist leer.');L.sort((a,b)=>(b.isDirectory?1:0)-(a.isDirectory?1:0)||sort(a.name,b.name));
  B.innerHTML='<ul class="avo">'+L.map(x=>`<li><button type="button" data-av="${x.isDirectory?'ord':'dat'}" data-n="${esc(x.name)}"><b>${x.isDirectory?'Ordner':esc(endg(x.name)||'Datei')}</b><span>${esc(x.name)}</span></button></li>`).join('')+'</ul>'}catch(e){if(n===nr)meld(grund(e))}}
/* Ersetzt das Öffnen in einem neuen Tab. Ordner zeigen ihren Inhalt, Dateien ihre Vorschau. */
window.skAnsicht=async p=>{const n=auf('Dokument');meld('Wird geladen …');try{const a=await web().art(p);if(n!==nr)return;if(!a)return meld(grund({code:'ENOENT'}));await(a.dir?ordner:datei)(a.pfad)}catch(e){if(n===nr)meld(grund(e))}};
window.skAnsichtBlob=async(name,blob)=>{const n=auf(name);A.name=name;meld('Wird geladen …');try{await inhalt(n,name,blob)}catch(e){if(n===nr){console.error(e);meld(grund(e))}}};
D.addEventListener('close',()=>{nr++;leer()});
D.addEventListener('click',e=>{if(e.target===D)return D.close();const b=e.target.closest('[data-av]');if(!b)return;const a=b.dataset.av;
 if(a==='zu')D.close();else if(a==='dir')ordner(A.dir);else if(a==='hoch')ordner(A.hoch);else if(a==='ord')ordner(A.pfad+'/'+b.dataset.n);else if(a==='dat')datei(A.pfad+'/'+b.dataset.n);
 else if(a==='vor'||a==='nach')weiter(a==='vor'?-1:1);else if(a==='kl'||a==='gr'){A.zoom=Math.min(4,Math.max(.5,A.zoom*(a==='gr'?1.3:1/1.3)));groesse()}
 else if(a==='drive')web().drive(A.pfad).catch(()=>{});
 else if(a==='druck'||a==='laden'){const u=URL.createObjectURL(A.blob);if(a==='druck')window.open(u,'_blank');else{const l=document.createElement('a');l.href=u;l.download=A.name;D.append(l);l.click();l.remove()}setTimeout(()=>URL.revokeObjectURL(u),60000)}});
const weiter=s=>{const i=A.nb?A.nb.indexOf(A.name):-1;if(i>=0&&A.nb[i+s])datei(A.dir+'/'+A.nb[i+s])};
D.addEventListener('keydown',e=>{if((A.zoom||1)<=1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){weiter(e.key==='ArrowLeft'?-1:1)}});
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(D.open&&(A.doc||A.img))groesse()},200)});
/* Sperrt sich die App, darf kein Dokument über dem Sperrbildschirm stehen bleiben. */
new MutationObserver(()=>{if(D.open&&document.documentElement.classList.contains('locked'))D.close()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
document.addEventListener('click',e=>{const t=e.target;if(!t)return;if(t.id==='pdf-open'&&window.__pdfB){e.preventDefault();skAnsichtBlob(...window.__pdfB)}else if(t.id==='dk-ord')skAnsicht(ROOT+'/'+fSafe(cur().name))});
{const r=RENDER.docs;RENDER.docs=function(){r();const b=$('dk-list');if(b&&typeof FD!=='undefined'&&FD&&FD.fs)b.insertAdjacentHTML('beforebegin','<div class="nwb"><button type="button" id="dk-ord">Alle Ordner ansehen</button></div>')}}
})();

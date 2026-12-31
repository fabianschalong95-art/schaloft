/* SchaLoft Web: Liste der verbundenen Geräte. Jedes Gerät führt in Drive eine eigene kleine Datei, damit sich die Geräte nicht gegenseitig überschreiben. */
(function(){
'use strict';
const W=window.WEB,U='https://www.googleapis.com/drive/v3/files',F='id,createdTime,appProperties',{jget}=W.g,enc=encodeURIComponent;
const js=(u,b,m)=>jget(u,{method:m,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
let gid='';try{gid=localStorage.getItem('web_gid')||'';if(!gid){gid=crypto.randomUUID();localStorage.setItem('web_gid',gid)}}catch(e){gid=gid||'ohne'}
let L=null,um='',weg='',wegT=0,laeuft=null,zuletzt=0,fehl='',v=0;W.gerV=0;
const neu=()=>{W.gerV=++v;W.emit()};
const kurz=(s,n)=>{s=String(s||'').replace(/[\u0000-\u001f]/g,' ').trim();while(new TextEncoder().encode(s).length>n)s=s.slice(0,-1);return s};
async function art(){const a=navigator.userAgent,t=navigator.maxTouchPoints>1;let m='';try{if(navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues)m=(await navigator.userAgentData.getHighEntropyValues(['model'])).model||''}catch(e){}
 const br=/Edg/.test(a)?'Edge':/SamsungBrowser/.test(a)?'Samsung Internet':/Firefox|FxiOS/.test(a)?'Firefox':/Chrome|CriOS/.test(a)?'Chrome':/Safari/.test(a)?'Safari':'Browser';
 const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone?'App-Symbol':'';
 const n=/iPhone/.test(a)?'iPhone':/iPad/.test(a)||t&&/Mac/.test(navigator.platform)?'iPad':/Android/.test(a)?(/Mobile/.test(a)?'Handy':'Tablet')+(m?' ('+m+')':''):/Windows/.test(a)?(t?'Windows mit Touch (z. B. Surface)':'Windows-PC'):/Mac/.test(a)?'Mac':'PC';
 return {n:kurz(n,100),b:br+(app?', '+app:'')}}
const les=f=>{const p=f.appProperties||{};return {id:f.id,gid:p.gid||'',n:p.name||p.typ||'Gerät',typ:p.typ||'',b:p.browser||'',z:Number(p.zuletzt)||0,seit:Date.parse(f.createdTime)||0,aus:p.aus==='1'}};
async function hole(){const j=await jget(U+'?q='+enc("trashed=false and appProperties has { key='schaloft' and value='geraet' }")+'&orderBy=createdTime&spaces=drive&pageSize=100&fields='+enc('files('+F+')'));L=j.files.map(les);return L}
/* Eigenen Eintrag schreiben: beim Öffnen und danach höchstens alle 10 Minuten */
W.gerMelde=erzwinge=>{if(!W.on||laeuft||!erzwinge&&Date.now()-zuletzt<600000)return laeuft||Promise.resolve();zuletzt=Date.now();
 return laeuft=(async()=>{try{await hole();const a=await art(),da=L.filter(x=>x.gid===gid),p={typ:a.n,browser:kurz(a.b,100),zuletzt:String(Date.now()),aus:'0'};
  if(da.length)await js(U+'/'+da[0].id+'?fields='+F,{appProperties:p},'PATCH');
  else await js(U+'?fields='+F,{name:'Geraet_'+gid.slice(0,8)+'.json',mimeType:'application/json',parents:[await W.gerOrdner()],appProperties:Object.assign({schaloft:'geraet',gid},p)},'POST');
  await hole();fehl=''}catch(e){zuletzt=0;fehl='Die Liste ist gerade nicht erreichbar.'}finally{laeuft=null;neu()}})()};
W.gerAus=async()=>{try{if(!L)await hole();const x=L.find(y=>y.gid===gid);if(x)await js(U+'/'+x.id+'?fields=id',{appProperties:{aus:'1',zuletzt:String(Date.now())}},'PATCH')}catch(e){}};
const wann=t=>{if(!t)return 'unbekannt';const d=new Date(t),h=new Date(),g=new Date(h);g.setDate(g.getDate()-1);const u=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr';return d.toDateString()===h.toDateString()?'heute, '+u:d.toDateString()===g.toDateString()?'gestern, '+u:d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'})+', '+u};
W.gerHtml=()=>{const S=(L||[]).slice().sort((a,b)=>(b.gid===gid)-(a.gid===gid)||b.z-a.z);
 return `<h3 style="margin:20px 0 6px;font-size:15px">Verbundene Geräte</h3>${S.map(x=>{const ich=x.gid===gid;return `<div class="ger" data-gid="${esc(x.id)}" style="border-top:1px solid var(--bd);padding:10px 0">${um===x.id?`<label for="ger-n">Name des Geräts</label><input id="ger-n" maxlength="40" value="${esc(x.n)}"><div class="nwb"><button type="button" class="p" data-ger="ok">Speichern</button><button type="button" data-ger="ab">Abbrechen</button></div>`
 :`<b>${esc(x.n)}</b>${ich?' <span class="note">(dieses Gerät)</span>':''}<div class="note">${x.aus?'Getrennt':ich||Date.now()-x.z<900000?'Gerade verbunden':'Zuletzt verbunden'}: ${wann(x.z)}<br>${esc([x.typ!==x.n?x.typ:'',x.b].filter(Boolean).join(', '))} · erstmals ${new Date(x.seit).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'})}</div><div class="nwb"><button type="button" data-ger="um">Umbenennen</button>${ich?'':`<button type="button" data-ger="weg">${weg===x.id&&Date.now()-wegT<10000?'Sicher? Nochmal klicken':'Aus Liste entfernen'}</button>`}</div>`}</div>`}).join('')||`<p class="note" style="margin-top:0">${fehl||'Die Liste wird geladen …'}</p>`}${S.length&&fehl?`<p class="note">${fehl}</p>`:''}
<div class="nwb"><button type="button" data-ger="neu">Liste aktualisieren</button></div><p class="note">Jeder Browser zählt als eigenes Gerät. „Aus Liste entfernen“ sperrt das Gerät nicht: Öffnet es die App wieder, erscheint es erneut. Gerät verloren? Entzieh SchaLoft den Zugriff im <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener">Google-Konto</a>, dann müssen sich alle Geräte neu anmelden. Welche Geräte sonst in deinem Google-Konto angemeldet sind, zeigt <a href="https://myaccount.google.com/device-activity" target="_blank" rel="noopener">Google unter „Meine Geräte“</a>.</p>`};
document.addEventListener('click',async e=>{const b=e.target&&e.target.closest?e.target.closest('[data-ger]'):null;if(!b)return;const a=b.dataset.ger,z=b.closest('[data-gid]'),id=z?z.dataset.gid:'';
 try{if(a==='um'){um=id;neu();const i=$('ger-n');if(i){i.focus();i.select()}return}
  if(a==='ab'){um='';neu();return}
  if(a==='neu'){b.disabled=true;b.textContent='Wird geladen …';await W.gerMelde(true);return}
  if(a==='ok'){const n=kurz($('ger-n').value,100);if(!n){webToast('Bitte gib einen Namen ein.');return}b.disabled=true;await js(U+'/'+id+'?fields=id',{appProperties:{name:n}},'PATCH');um='';await hole();neu();return}
  if(a==='weg'){if(weg!==id||Date.now()-wegT>10000){weg=id;wegT=Date.now();neu();return}weg='';await js(U+'/'+id+'?fields=id',{trashed:true},'PATCH');await hole();neu()}}
 catch(x){b.disabled=false;webToast('Das hat nicht geklappt. Bist du online?')}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='ger-n'){e.preventDefault();const b=document.querySelector('[data-ger=ok]');b.focus();b.click()}});
const auf=()=>{if(document.visibilityState==='visible')W.gerMelde()};
W.ready.then(auf);document.addEventListener('visibilitychange',auf);window.addEventListener('online',auf);setInterval(auf,60000);
})();

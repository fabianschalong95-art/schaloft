/* SchaLoft Web: neuestes Backup testweise öffnen und Daten ausgezogener Mieter nach Ablauf der Fristen löschen. Gelöscht wird nie von selbst. */
(function(){
'use strict';
const W=window.WEB,ENC=window.__enc,z=(n,a,b)=>n+' '+(n===1?a:b),und=L=>L.length>1?L.slice(0,-1).join(', ')+' und '+L[L.length-1]:L[0]||'';
/* ---- Backup prüfen: lädt und entschlüsselt nur in den Speicher, geändert wird nichts ---- */
function zaehl(A){const r={o:0,m:0,f:0,a:0};A.order.forEach(id=>{const o=A.objs[id];if(!o||!Array.isArray(o.units))throw new Error('format');r.o++;o.units.forEach(u=>{if(tenAll(u))r.m++;r.f+=(u.hist||[]).filter(h=>!h.gel).length});r.a+=(o.jarch||[]).filter(a=>a&&a.nk&&a.nk.units).length+(o.nk&&(o.nk.units||[]).length&&P(o.nk.year)?1:0)});if(!r.o)throw new Error('format');return r}
const zTxt=r=>und([z(r.o,'Objekt','Objekte'),z(r.m,'Mieter','Mieter'),z(r.f,'früherer Mieter','frühere Mieter'),z(r.a,'Abrechnungsjahr','Abrechnungsjahre')]);
const wann=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})+' Uhr';
let prueft=false;
/* Merkt sich nur auf diesem Gerät, wann zuletzt geprüft wurde und was nicht stimmte */
const PK='bk_pruef',TAG=864e5,pkGet=()=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')||{}}catch(e){return {}}},pkPut=o=>{try{localStorage.setItem(PK,JSON.stringify(o))}catch(e){}};
function stand(){const e=$('pf-bk-t');if(!e)return;const p=pkGet();e.textContent='Die App prüft das neueste Backup einmal im Monat selbst und meldet sich auf der Startseite nur, wenn etwas nicht stimmt.'+(p.t?' Zuletzt geprüft: '+wann(p.t)+'.':'')}
async function pruefen(auto){const e=$('pf-bk-r');if(!e||prueft)return;const sag=(k,h,st)=>{if(!auto)e.innerHTML=`<div class="hint ${k}">${h}</div>`;if(!st)return;
  const v=pkGet(),leer=st==='leer'?(v.leer||0)+1:0;
  /* Kein Backup kann nach dem Einrichten normal sein: von selbst erst melden, wenn es am nächsten Tag noch fehlt */
  pkPut(st==='ok'?{t:Date.now(),n:Date.now()+30*TAG}:{t:Date.now(),n:Date.now()+TAG,leer,h:st==='leer'&&leer<2?'':h});stand();if(PG==='start')hinweis()};
 if(!W.on){sag('w','Verbinde zuerst Google Drive.');return}
 prueft=true;sag('w','Das neueste Backup wird geöffnet …');
 try{const m=await window.claude.use('mcp'),L=(await m.callTool('Google Drive','search_files',{pageSize:20})).payload.files;
  if(!L.length){sag('b','<b>Kein Backup gefunden.</b> Tippe auf „Backup jetzt speichern“.','leer');return}
  const kaputt=[];
  for(const f of L.slice(0,3)){const t=(await m.callTool('Google Drive','download_file_content',{fileId:f.id})).payload;let j,A,r;
   try{j=JSON.parse(t);A=applyImport(await bkMaybeDec(j));r=zaehl(A)}
   catch(x){if(x&&x.code==='pw'){sag('w',`Das Backup vom ${wann(f.modifiedTime)} konnte nicht geprüft werden. ${esc(x.message)}`,'pw');return}kaputt.push(f);continue}
   const jetzt=zaehl(APP),gleich=zTxt(jetzt)===zTxt(r),veraltet=(APP.updated||0)-Date.parse(f.modifiedTime)>7*TAG;
   sag(kaputt.length||veraltet?'w':'o',`${veraltet&&!kaputt.length?'<b>Dein neuestes Backup ist veraltet.</b> Es ist lesbar, aber du hast danach noch viel später etwas geändert. Tippe auf „Backup jetzt speichern“. ':kaputt.length?`<b>${kaputt.length===1?'Das neueste Backup ist':'Die '+kaputt.length+' neuesten Backups sind'} nicht lesbar.</b> Speichere gleich ein neues. Das nächstältere ist in Ordnung:<br>`:'<b>Dein neuestes Backup ist lesbar.</b> '}Es ist vom ${wann(f.modifiedTime)}${j.hvEnc?' und verschlüsselt':''}. Darin: ${zTxt(r)}.${gleich?' Das sind genauso viele wie gerade in der App.':` <b>In der App sind es gerade:</b> ${zTxt(jetzt)}.`}<br><small>${esc(f.title)}. Geprüft sind die Daten, nicht die Fotos und PDFs. Geändert wurde nichts.</small>`,kaputt.length||veraltet?'alt':'ok');return}
  sag('b',`<b>${kaputt.length===1?'Das Backup ist':'Die '+kaputt.length+' neuesten Backups sind'} nicht lesbar.</b> Deine Daten in der App sind davon nicht betroffen. Tippe auf „Backup jetzt speichern“ und prüfe danach noch einmal.`,'bad')}
 catch(x){console.warn(x);sag('w',x&&x.code==='offline'?'Gerade offline. Prüfe das Backup später noch einmal.':'Google Drive war nicht erreichbar. Prüfe das Backup später noch einmal.')}
 finally{prueft=false}}
/* Von selbst: höchstens einmal im Monat, nach einer Meldung täglich, nur bei offener App und frischem Abgleich */
let ruhe=0;setInterval(()=>{if(prueft||Date.now()<ruhe||!W.on||ENC.zu()||!navigator.onLine||document.visibilityState!=='visible'||cState!=='ok'||!(W.last>0)||!APP.updated||Date.now()<(pkGet().n||0))return;ruhe=Date.now()+36e5;pruefen(true)},15000);
/* ---- Löschhilfe ----
 Stufe 1: Kontaktdaten, Tickets, Schriftverkehr. Die letzte Abrechnung kommt bis Ende des Folgejahres (§ 556 Abs. 3 BGB), ab dem Jahresende laufen 3 Jahre (§§ 195, 199 BGB).
 Stufe 2: Vertrag, Protokolle, Nebenkosten und der Eintrag selbst nach 6 oder 10 Jahren. Rechnungen und Reparaturen bleiben immer. */
const K1=['Schreiben','Schriftverkehr','Fotos','Nachweise'],K2=['Mietvertrag','Protokolle','Nebenkosten','Verbrauchsinformation','Zählerfotos'];
const jahre=()=>(APP.pflege&&APP.pflege.n)===10?10:6,frist=h=>{const y=+String(h.bis).slice(0,4);return [(y+5)+'-01-01',(y+1+jahre())+'-01-01']};
const s_=x=>String(x||'').toLowerCase().replace(/[^a-z0-9äöüß]+/g,'');
const tage=(d,n)=>{const x=pDate(d);x.setDate(x.getDate()+n);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
const mitObj=(id,f)=>{const c=APP.cur;APP.cur=id;try{return f(APP.objs[id])}finally{APP.cur=c}};
/* Dateien, die auch zu Rechnungen, Reparaturen, Verträgen oder Vorräten gehören, werden nie gelöscht */
function fest(o){const F=new Set(),a=p=>p&&F.add(p);(o.repairs||[]).forEach(r=>[].concat(r.fotos||[],r.rech||[]).forEach(f=>f&&a(f.pfad)));(o.vtr||[]).forEach(v=>(v.pf||[]).forEach(f=>a(f.pfad)));((o.ea||{}).pf||[]).forEach(f=>a(f.pfad));[].concat(o.schad||[],...(o.schad||[]).map(x=>x.re||[]),...(o.ang||[]).map(x=>x.L||[])).forEach(x=>(x.pf||[]).forEach(f=>a(f.pfad)));(o.fotos||[]).forEach(f=>{if(f.art==='Rechnung')a(f.pfad)});
 [o.nk].concat((o.jarch||[]).map(x=>x.nk)).filter(Boolean).forEach(n=>(n.costs||[]).forEach(c=>{a(c.datei);(c.belege||[]).forEach(b=>a(b.pfad))}));(o.vr||[]).forEach(v=>{(v.kauf||[]).forEach(k=>(k.pf||[]).forEach(p=>a(p.pfad)));Object.values(v.end||{}).forEach(x=>((x||{}).pf||[]).forEach(p=>a(p.pfad)))});return F}
/* Alles, was die App diesem früheren Mieter zuordnet: {k:Schlüssel,s:Stufe,t:Text,u:unsicher} */
function teile(id,i,h){return mitObj(id,o=>{const u=o.units[i],F=fest(o),L=[],nm=s_(acNm(h)),TF=new Set();
 if(h.tel||h.email)L.push({k:'k',s:1,t:'Kontaktdaten: '+[h.tel&&'Telefon',h.email&&'E-Mail'].filter(Boolean).join(' und ')});
 (o.tickets||[]).forEach(t=>{(t.fotos||[]).forEach(f=>TF.add(f.pfad));if(String(t.unit)!==String(i)||!t.date||acWho(u,t.date)!==h)return;L.push({k:'t:'+t.id,s:1,t:`Ticket ${t.nr||''}: ${t.titel} (${deDate(t.date)})${(t.fotos||[]).length?', '+z(t.fotos.length,'Datei','Dateien'):''}`,u:!!(h.von&&t.date<h.von)||tkOpen(t)})});
 dkAll().forEach(x=>{const s=K1.includes(x.kat)?1:K2.includes(x.kat)?2:0,d=x.t.slice(0,10);if(!s||x.unit!==u.n||F.has(x.pfad)||TF.has(x.pfad)||acWho(u,x.t,x.name)!==h)return;L.push({k:'d:'+x.pfad,s,t:`${x.kat}: ${x.name}${d?' ('+deDate(d)+')':''}`,u:!(nm&&s_(x.name).includes(nm))&&(!d||d>=tage(h.bis,-90)||!!(h.von&&d<h.von))})});
 if(!h.gel)L.push({k:'e',s:2,t:'Name, Miete und Kaution im Archiv'});return L})}
function liste(){const L=[],hd=tdyISO();[APP.cur].forEach(id=>APP.objs[id].units.forEach((u,i)=>(u.hist||[]).forEach((h,j)=>{const x={id,i,j,h,u,o:APP.objs[id]};if(h.gel&&!teile(id,i,h).length)return;L.push(x);if(!pDate(h.bis)){x.ohne=true;return}
 const f=x.f=frist(h);if(hd<f[0]){x.ab=f[0];return}x.T=teile(id,i,h);x.D=x.T.filter(t=>hd>=f[t.s-1]);if(!x.D.length)x.ab=f[1];else if(h.lb&&h.lb>hd)x.sp=h.lb;else x.da=true})));return L}
const key=x=>x.id+'|'+x.i+'|'+x.j;let offen='',meld='',arbeitet=false;
const btn=(a,t,x,p)=>`<button type="button"${p?' class="p"':''} data-pf="${a}" data-pfk="${esc(x)}">${t}</button>`;
function detail(x){const hd=tdyISO(),R=x.T.filter(t=>!x.D.includes(t)),un=x.D.some(t=>t.u);
 return `<fieldset style="border:0;padding:0;margin:10px 0 0;min-width:0"><legend class="note" style="padding:0">Angehakt ist, was gelöscht werden soll. Nimm den Haken weg, wenn du etwas behalten möchtest.</legend>${x.D.map(t=>`<label style="display:flex;gap:10px;align-items:flex-start;color:var(--tx);font-size:14px;margin:0;padding:9px 0;border-bottom:1px solid var(--bd)"><input type="checkbox" data-pfc="${esc(t.k)}"${t.u?'':' checked'} style="width:auto;min-width:0;margin-top:3px"><span style="overflow-wrap:anywhere;min-width:0">${esc(t.t)}${t.u?'<br><small style="color:var(--warn,inherit)">Bitte prüfen: Gehört das wirklich zu diesem Mieter?</small>':''}</span></label>`).join('')}</fieldset>
${R.length?`<p class="note">Bleibt noch bis ${deDate(x.f[1])}: ${z(R.length,'Eintrag','Einträge')} (Vertrag, Protokolle, Nebenkosten, Name, Miete und Kaution).</p>`:''}
<p class="note">Lösche nichts, solange noch Geld offen ist oder ein Streit läuft. Dateien kommen in den Papierkorb von Google Drive und sind dort nach 30 Tagen weg.</p>
<div class="nwb">${btn('weg','Angehakte löschen',key(x),1)}${btn('spaeter','In 1 Jahr wieder erinnern',key(x))}${btn('zu','Schließen','')}</div>`}
const zeile=x=>`<div class="ug" style="padding:12px 14px;border-bottom:1px solid var(--bd)"><b>${esc(acNm(x.h)||'Ohne Namen')}</b><br><small class="note">${esc([x.u.n,x.ohne?'Auszugsdatum fehlt':'ausgezogen am '+deDate(x.h.bis)].filter(Boolean).join(' · '))}</small>
<p style="margin:6px 0 0;font-size:14px">${x.ohne?'Ohne Auszugsdatum kann die App keine Frist berechnen.':x.ab?`Aufheben bis ${deDate(tage(x.ab,-1))}.`:x.sp?`Zurückgestellt bis ${deDate(x.sp)}.`:`<b>${z(x.D.length,'Eintrag wird','Einträge werden')} wahrscheinlich nicht mehr gebraucht.</b>`}</p>${x.D&&x.D.length&&!x.ab?offen===key(x)?detail(x):`<div class="nwb">${btn('auf','Ansehen und auswählen',key(x))}</div>`:''}</div>`;
function box(neu){const e=$('pf-box');if(!e)return;const L=liste().sort((a,b)=>(b.da?1:0)-(a.da?1:0)||String(a.h.bis).localeCompare(String(b.h.bis)));
 const h=`${meld?`<div class="hint o" role="status">${meld}</div>`:''}<p class="note" style="margin-top:0">Daten ausgezogener Mieter darfst du nur so lange aufheben, wie du sie brauchst. Die App erinnert dich nach Ablauf der üblichen Fristen. Gelöscht wird erst, wenn du zustimmst.</p>
${L.length?L.map(zeile).join(''):'<p style="font-size:14px">In diesem Objekt gibt es keine früheren Mieter im Archiv.</p>'}
<div class="g" style="margin-top:14px"><div><label for="pf-n">Vertrag, Protokolle und Nebenkosten aufheben</label><select id="pf-n"><option value="6"${jahre()===6?' selected':''}>6 Jahre nach dem Auszugsjahr</option><option value="10"${jahre()===10?' selected':''}>10 Jahre nach dem Auszugsjahr</option></select></div></div>
<p class="note">Kontaktdaten, Tickets und Schriftverkehr schlägt die App früher vor: 3 Jahre nach Ende des Jahres, in dem die letzte Nebenkostenabrechnung fällig war. Rechnungen, Reparaturen und gespeicherte Abrechnungsjahre rührt die Löschhilfe nicht an, darin können Namen stehen bleiben. Ein Mieter erscheint hier, sobald du ihn in den Stammdaten ins Archiv verschoben hast. Die Fristen sind übliche Werte und keine Rechtsberatung.</p>`;
 if(!neu&&e._h===h)return;e._h=h;e.innerHTML=h}
async function loeschen(k,b){if(arbeitet)return;const x=liste().find(x=>key(x)===k),e=$('pf-box');if(!x||!x.D)return;const S=new Set([...e.querySelectorAll('[data-pfc]')].filter(c=>c.checked).map(c=>c.dataset.pfc));if(!S.size){webToast('Es ist nichts angehakt.');return}
 const nm=acNm(x.h),bis=x.h.bis,erl=new Set(x.D.map(t=>t.k));arbeitet=true;b.disabled=true;b.textContent='Wird gelöscht …';
 try{if(W.on){await W.reindex();await cCheck();if(cState!=='ok')throw Object.assign(new Error(),{ab:1})}
  /* Der Abgleich kann einen neueren Stand geholt haben: Mieter und Auswahl daran noch einmal prüfen */
  const o=APP.objs[x.id],u=o&&o.units[x.i],h=u&&(u.hist||[]).find(h=>acNm(h)===nm&&h.bis===bis);if(!h)throw Object.assign(new Error(),{ab:1});
  const T=teile(x.id,x.i,h).filter(t=>S.has(t.k)&&erl.has(t.k)),F=fest(o),weg=new Set(),blieb=new Set();let n=0,bad=0,fremd=0;
  const rm=async p=>{if(F.has(p)||weg.has(p))return true;if(!dkDisk(p)){fremd++;weg.add(p);return true}if(!(W.on&&FD&&FD.fs))return false;try{if(await FD.fs.exists(p))await FD.fs.rm(p);else fremd++;weg.add(p);return true}catch(e){console.warn(e);return false}};
  const tk=new Set();for(const t of T){if(t.k[0]==='d'){if(await rm(t.k.slice(2)))n++;else bad++}else if(t.k[0]==='t'){const q=(o.tickets||[]).find(q=>'t:'+q.id===t.k);let ok=!!q;for(const f of (q&&q.fotos)||[])if(!await rm(f.pfad))ok=false;if(ok){tk.add(q.id);n++}else bad++}}
  const O=APP.objs[x.id],H=O&&((O.units[x.i]||{}).hist||[]).find(h=>acNm(h)===nm&&h.bis===bis);if(!H)throw Object.assign(new Error(),{ab:1});
  O.akte=(O.akte||[]).filter(f=>!weg.has(f.pfad));O.fotos=(O.fotos||[]).filter(f=>!weg.has(f.pfad));
  (O.tickets||[]).forEach(t=>{if(t.fotos)t.fotos=t.fotos.filter(f=>!weg.has(f.pfad))});O.tickets=(O.tickets||[]).filter(t=>!tk.has(t.id));
  if(S.has('k')&&erl.has('k')){H.tel='';H.email='';n++}
  const ganz=S.has('e')&&erl.has('e');if(ganz){n++;/* Übergabeprotokoll dieses Auszugs */const U=O.units[x.i],alt=q=>q&&q.ubt!=='Einzug'&&(q.ubd===bis||(nm&&s_(q.ubv)===nm));if(alt(U.ueb))delete U.ueb;if(String(O.nk.ubu||'0')===String(x.i)&&alt(O.nk))UE_K.forEach(k=>delete O.nk[k]);const von=H.von;Object.keys(H).forEach(q=>delete H[q]);/* Zeitraum bleibt, damit die App spätere Unterlagen nicht dem falschen Mieter zuordnet */Object.assign(H,{t1:'Gelöschter Mieter',t2:'',sx1:'',sx2:'',von,bis,kalt:'',nkv:'',kaution:'',kautionDatum:'',tel:'',email:'',gel:tdyISO()})}
  if(erl.size>n)H.lb=tage(tdyISO(),365);
  save();try{stRebase()}catch(e){}if(APP.cur===x.id){syncUnits();try{buildStammUnits()}catch(e){}}
  offen='';meld=`${z(n,'Eintrag','Einträge')} gelöscht.${bad?` ${z(bad,'Datei oder Ticket','Dateien oder Tickets')} konnten nicht gelöscht werden und sind noch da.`:''}${fremd?` ${z(fremd,'Datei lag','Dateien lagen')} nicht in Google Drive. Sieh auf deinem Gerät nach, ob es davon noch eine Kopie gibt.`:''} Ältere Backups enthalten die Daten noch. Speichere ein neues Backup und lösche danach die alten, auch auf deinem Stick.`}
 catch(e){console.warn(e);webToast('Es wurde nichts aus der App gelöscht. Prüfe die Verbindung zu Google Drive und versuche es noch einmal.')}
 finally{arbeitet=false;box(true)}}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='pf-bk'){pruefen(false);return}const b=e.target&&e.target.closest?e.target.closest('[data-pf]'):null;if(!b)return;const a=b.dataset.pf,k=b.dataset.pfk;
 if(a==='weg'){confirm2(b,'Sicher? Endgültig löschen',()=>loeschen(k,b));return}
 meld='';if(a==='auf')offen=k;else if(a==='zu')offen='';
 else if(a==='spaeter'){const x=liste().find(x=>key(x)===k);if(x){x.h.lb=tage(tdyISO(),365);save()}offen=''}
 else if(a==='bk'){go('backup');$('gs-sicher').open=true;setTimeout(()=>$('pf-bk').scrollIntoView({block:'center'}),60)}
 else if(a==='seite'){go('backup');$('pf-grp').open=true;setTimeout(()=>$('pf-grp').scrollIntoView({block:'start'}),60)}
 box()});
document.addEventListener('change',e=>{if(!e.target||e.target.id!=='pf-n')return;APP.pflege=Object.assign({},APP.pflege,{n:+e.target.value});save();offen='';box()});
/* ---- Hinweis auf der Startseite ---- */
const N=document.createElement('div');N.id='pf-neu';$('am-neu').after(N);
function hinweis(){const bk=W.on&&!ENC.zu()&&pkGet().h,L=ENC.zu()?[]:liste().filter(x=>x.da);N.innerHTML=(bk?`<div class="hint b"><div>${bk}</div><div class="nwb">${btn('bk','Zum Backup','')}</div></div>`:'')+(L.length?`<div class="hint w"><b>Alte Mieterdaten prüfen.</b> ${L.length===1?'Bei einem ausgezogenen Mieter':'Bei '+L.length+' ausgezogenen Mietern'} sind Daten wahrscheinlich nicht mehr nötig.<div class="nwb">${btn('seite','Ansehen','')}</div></div>`:'')}
const _d=dashRender;dashRender=function(){const r=_d.apply(this,arguments);try{hinweis()}catch(e){console.warn(e)}return r};
const _s=show;show=function(p){const r=_s.apply(this,arguments);if(PG==='backup'){try{stand();box()}catch(e){console.warn(e)}}else{meld='';offen=''}return r};
})();

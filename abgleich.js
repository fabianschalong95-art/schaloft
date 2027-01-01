/* SchaLoft Web: Abgleich der Daten und Oberfläche dafür. Wird nach der App geladen und ersetzt deren Cloud-Funktionen. */
(function(){
'use strict';
const st=document.createElement('style');st.textContent=`#web-bar{margin:0 0 12px}#web-bar:empty{display:none}#web-toast{position:fixed;left:16px;right:16px;bottom:84px;max-width:420px;margin:auto;z-index:120;background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);padding:12px 14px;font-size:14px}
#web-bar .nwb,#web-box .nwb{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#web-box input{width:100%}#web-qr svg{width:200px;height:200px;background:#fff;border-radius:8px;padding:8px;display:block;margin:10px 0}`;document.head.appendChild(st);
const bar=document.createElement('div');bar.id='web-bar';bar.setAttribute('role','status');document.querySelector('main').prepend(bar);
let tT=0;window.webToast=t=>{let e=$('web-toast');if(!e){e=document.createElement('div');e.id='web-toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>{e.hidden=true},5000)};
const W=window.WEB,uhr=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const ENC=window.__enc;let gmT=0,frisch=false,rem=null,working=false,queued=false;
window.__bkChecked=true;
cConn=async()=>W.on;cMeta=()=>W.data.meta();
const fail=e=>{cState='err';cMsg=e&&e.code==='offline'?'Gerade offline. Deine Eingaben sind auf diesem Gerät gespeichert und werden später abgeglichen.':e&&e.code==='auth'?'Die Google-Anmeldung ist abgelaufen.':e&&e.code==='voll'?'Dein Google-Speicher ist voll.':'Der Abgleich hat nicht geklappt.';W.fail(e)};
const good=ts=>{CL.sync=ts;cSaveCfg();cState='ok';cMsg='';W.last=Date.now();W.data.lastOk=true;if(W.state!=='ok'){W.state='ok';W.note=''}};
let lastIn=0;['input','change'].forEach(n=>document.addEventListener(n,()=>{lastIn=Date.now()},true));
const busyUi=()=>{if(Date.now()-lastIn<8000)return true;const a=document.activeElement;return (window.__stDirty&&window.__stDirty())||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='file'&&a.type!=='button')};
/* Einer nach dem anderen: Hochladen, Laden und Prüfen laufen nie gleichzeitig */
async function run(f){if(ENC.zu())return;if(!W.on||working){queued=queued||working;return}working=true;draw();try{await f()}catch(e){console.warn(e);fail(e)}finally{working=false;draw();cRender();if(queued){queued=false;if(cState!=='decide')setTimeout(()=>run(sync),300)}}}
/* vor: Stand in Drive, auf dem unser Hochladen aufbaut. Hat ein anderes Gerät dazwischen gespeichert, liegt dessen Stand wieder in Drive und die App fragt nach. */
async function up(vor){const ts=APP.updated||Date.now(),tx=await ENC.pack(JSON.stringify(APP),ts);if(await W.data.save(tx,ts,vor)==='doppelt'){rem=await W.data.meta();cState='decide';return}good(ts);if((APP.updated||0)>ts)queued=true}
async function down(m,ask){const lu=APP.updated||0,roh=await W.data.load();if(!ask&&(APP.updated||0)!==lu){cState='decide';rem=m;return}
 if(ENC.fremd(roh)){if(ask)ENC.merk();await ENC.nimm(roh,m.updated);return}
 const j=await ENC.auf(roh);if(ask)await W.fs.writeFile(bkName('Geraet'),new TextEncoder().encode(await ENC.pack(JSON.stringify(APP),APP.updated)));await ENC.kopf(roh,j);
 const ts=Number(j.updated)||m.updated,A=applyImport(j),loc=APP.cur;if(!ask&&A.objs[loc])A.cur=loc;window.__webPull=!ask;window.__webDown=true;try{setApp(A)}finally{window.__webPull=window.__webDown=false}clearTimeout(cTimer);queued=false;APP.updated=ts;save(true);good(ts);try{stRebase()}catch(e){}show(PG)}
/* Kern: Wer hat seit dem letzten Abgleich geändert? */
async function sync(){let m=await W.data.meta();const lu=APP.updated||0,pr=await W.data.pruefe(m);if(pr==='gut')good(m.updated);else if(pr==='doppelt')m=await W.data.meta();
 if(!m){if(lu)await up();else{cState='ok';W.last=Date.now()}return}
 if(m.updated===lu){good(lu);return}
 if(m.updated===CL.sync){if(lu>CL.sync)await up(m);else good(CL.sync);return}
 if(lu<=(CL.sync||0)){if(frisch||!busyUi())await down(m,false);else{cState='ok';clearTimeout(cTimer);cTimer=setTimeout(()=>run(sync),9000)}return}
 rem=m;cState='decide'}
const bkName=x=>'~/SchaLoft/Backup/Konflikt_'+x+'_'+gdStamp()+'.json';
cUp=force=>run(async()=>{if(force){const m=await W.data.meta();if(m&&m.updated!==APP.updated)await W.fs.writeFile(bkName('Drive'),new TextEncoder().encode(JSON.stringify(await W.data.load())));await up(m)}else await sync()});
cDown=()=>run(async()=>{const m=await W.data.meta();if(!m){cState='err';cMsg='In Google Drive liegen noch keine Daten.';return}await down(m,true)});
cCheck=()=>run(sync);
window.__cloudHook=()=>{if(!W.on||cState==='decide')return;if(working)queued=true;clearTimeout(cTimer);cTimer=setTimeout(()=>run(sync),window.CLOUD_DEBOUNCE||3000)};
const wake=()=>{if(!W.on||document.visibilityState!=='visible')return;if(cState!=='decide')run(sync);W.flush()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wake();else if(W.on&&cState!=='decide'&&(APP.updated||0)>(CL.sync||0)){clearTimeout(cTimer);run(sync)}});
window.addEventListener('online',wake);window.addEventListener('focus',()=>{if(Date.now()-W.last>15000)wake()});setInterval(()=>{if(Date.now()-W.last>110000)wake()},120000);

/* ---- Hinweisleiste auf jeder Seite, Stand auf der Startseite ---- */
const btn=(a,t,p)=>`<button type="button"${p?' class="p"':''} data-web="${a}">${t}</button>`;
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return isoD(d)};
/* Einmal im Monat an die Kopie außerhalb von Google erinnern */
function kopieFaellig(){if(!APP.updated||ENC.zu())return false;const k=APP.kopie||{},h=tdyISO();if(k.sp&&k.sp>h)return false;return !k.d||plus(-30)>=k.d}
function draw(){let h='',n=W.pending,f=n?` ${n===1?'Eine Datei wartet':n+' Dateien warten'} noch auf das Hochladen.`:'';
 if(W.loginErr)h=`<div class="hint b">${esc(W.loginErr)}</div>`;
 else if(W.on&&cState==='decide')h=`<div class="hint b"><b>Zwei verschiedene Stände.</b> Auf diesem Gerät wurde zuletzt am ${uhr(APP.updated)} Uhr geändert, in Google Drive am ${uhr(rem.updated)} Uhr${rem.geraet?' ('+esc(rem.geraet)+')':''}. Welcher soll gelten? Der andere wird im Ordner „Backup“ aufgehoben.<div class="nwb">${btn('dl','Stand aus Google Drive nehmen',1)}${btn('ul','Stand von diesem Gerät nehmen')}</div></div>`;
 else if(W.on&&W.state==='auth')h=`<div class="hint w"><b>Bitte neu bei Google anmelden.</b> Deine Eingaben sind auf diesem Gerät sicher.${f}<div class="nwb">${btn('login','Bei Google anmelden',1)}</div></div>`;
 else if(W.on&&W.state==='voll')h=`<div class="hint b"><b>Dein Google-Speicher ist voll.</b>${f} Schaffe Platz in Google Drive, dann geht es von selbst weiter.</div>`;
 else if(W.on&&W.state==='offline')h=`<div class="hint w">Gerade ohne Verbindung. Du kannst weiterarbeiten, der Abgleich folgt von selbst.${f}</div>`;
 else if(W.on&&W.state==='fehler')h=`<div class="hint b">Der Abgleich mit Google Drive hat nicht geklappt (${esc(W.note)}). Deine Eingaben sind auf diesem Gerät sicher.${f}<div class="nwb">${btn('sync','Noch einmal versuchen')}</div></div>`;
 else if(!W.on&&W.cfg())h=`<div class="hint w"><b>Noch ein Schritt:</b> Melde dich mit deinem Google-Konto an, damit deine Daten in Google Drive liegen.<div class="nwb">${btn('login','Bei Google anmelden',1)}</div></div>`;
 else if(!W.on&&PG==='start')h=`<div class="hint w">Die Daten liegen nur auf diesem Gerät. <a href="#backup" data-go="backup">Google Drive verbinden</a></div>`;
 if(!h&&PG==='start'&&kopieFaellig())h=`<div class="hint w"><b>Zeit für deine zweite Kopie.</b> ${APP.kopie&&APP.kopie.d?'Die letzte ist vom '+deDate(APP.kopie.d)+'.':'Du hast noch keine gemacht.'} Speichere die Datensicherung und den Ordner „SchaLoft“ aus Google Drive auf eine externe Festplatte oder einen Stick.<div class="nwb">${btn('ksave','1. Daten sichern',1)}${W.on?btn('open','2. Ordner in Drive öffnen'):''}${btn('kok','Erledigt')}${btn('kspaet','In 7 Tagen erinnern')}</div></div>`;
 if(bar.innerHTML!==h)bar.innerHTML=h;
 const v=$('web-ver');if(v)v.textContent=!W.on?'':working?' · Abgleich läuft …':n?` · ${n===1?'1 Datei wird':n+' Dateien werden'} hochgeladen`:W.last&&cState==='ok'?' · Mit Google Drive abgeglichen, '+new Date(W.last).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr':'';box()}
function box(){const e=$('web-box');if(!e||e.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;const c=W.cfg(),key=[W.on,!!c,W.pending,cState,W.last,working,W.upErr,W.gmail(),W.gmAus,W.gerV].join();if(e.dataset.k===key)return;e.dataset.k=key;
 e.innerHTML=W.on?`<p class="note" style="margin-top:0"><b>Verbunden.</b> Daten, Fotos und PDFs liegen in deinem Google Drive im Ordner „SchaLoft“. ${working?'Der Abgleich läuft gerade.':W.last?'Letzter Abgleich: '+uhr(W.last)+' Uhr.':''}${W.pending?' '+W.pending+' Datei(en) warten auf das Hochladen.':''}${W.upErr?' Letzter Fehler: '+esc(W.upErr):''}</p><div class="nwb">${btn('sync','Jetzt abgleichen',1)}${btn('open','Ordner in Google Drive öffnen')}</div>
<h3 style="margin:20px 0 6px;font-size:15px">Gmail</h3>${W.gmail()?`${W.mailHtml()}<p class="note" style="margin-top:0"><b>Verbunden.</b> Du kannst unter „Tickets“ Mails abrufen und aus der App Mails senden. Gelöscht oder geändert wird in Gmail nichts.</p><div class="nwb">${btn('gmoff','Gmail trennen')}</div>`:W.mailHtml()}
${W.gerHtml()}
<h3 style="margin:20px 0 6px;font-size:15px">Weiteres Gerät verbinden</h3><p class="note" style="margin-top:0">Öffne auf dem anderen Gerät den Kopplungslink oder scanne den Code mit der Kamera. Melde dich dort mit demselben Google-Konto an. Gib den Link nicht weiter.</p><div class="nwb">${btn('qr','Code anzeigen')}${btn('copy','Link kopieren')}</div><div id="web-qr"></div>
<h3 style="margin:20px 0 6px;font-size:15px">Dateien vom PC übernehmen</h3><p class="note" style="margin-top:0">Wähle am PC deinen bisherigen Ablageordner. Alle Fotos, Rechnungen und Akten kommen mit derselben Ordnerstruktur nach Google Drive. Vorhandene Dateien werden übersprungen.</p><div class="nwb"><label class="fbtn">Bisherigen Ordner wählen<input type="file" id="web-dir" webkitdirectory multiple></label></div><p class="note" id="web-dmsg" role="status"></p>
<h3 style="margin:20px 0 6px;font-size:15px">Verbindung trennen</h3><p class="note" style="margin-top:0">Trennt nur dieses Gerät. Die Daten bleiben hier und in Google Drive.</p><div class="nwb">${btn('logout','Dieses Gerät trennen')}</div>`
 :c?`<p class="note" style="margin-top:0">Die Zugangsdaten sind gespeichert. Melde dich jetzt an und setze bei Google den Haken für Google Drive.</p><div class="nwb">${btn('login','Bei Google anmelden',1)}${btn('reset','Zugangsdaten ändern')}</div>`
 :`<p class="note" style="margin-top:0">Damit deine Daten auf Handy, Tablet und PC gleich sind, verbindest du die App einmal mit deinem Google Drive. Sie sieht dort nur Dateien, die sie selbst angelegt hat.</p>
<div class="g"><div><label for="web-cid">Client-ID</label><input id="web-cid" autocomplete="off" spellcheck="false"></div><div><label for="web-sec">Clientschlüssel</label><input id="web-sec" type="password" autocomplete="off"></div></div><div class="nwb">${btn('cfg','Speichern und bei Google anmelden',1)}</div>
<p class="note">Bei Google als Weiterleitungs-URI eintragen: <b style="word-break:break-all">${esc(W.redir())}</b></p>
<h3 style="margin:20px 0 6px;font-size:15px">Schon auf einem anderen Gerät eingerichtet?</h3><label for="web-pair">Kopplungslink einfügen</label><input id="web-pair" autocomplete="off"><div class="nwb">${btn('pair','Übernehmen und anmelden')}</div>`;
 if(!$('web-msg'))e.insertAdjacentHTML('afterend','<p class="note" id="web-msg" role="alert" style="color:var(--bad)"></p>')}
const act={ksave:()=>{$('bexp').click();webToast('Die Datensicherung wird gespeichert. Lege sie auf deine Festplatte oder deinen Stick.')},kok:()=>{APP.kopie={d:tdyISO()};save();draw()},kspaet:()=>{APP.kopie=Object.assign({},APP.kopie,{sp:plus(7)});save();draw()},login:()=>W.login(),gmon:()=>W.gmailAn(),gmoff:()=>{if(Date.now()-gmT>15000){gmT=Date.now();webToast('Du meldest dich danach neu bei Google an, auch auf den anderen Geräten. Klicke zum Bestätigen noch einmal.');return}return W.gmailAus()},cfg:()=>{W.setCfg($('web-cid').value,$('web-sec').value);return W.login()},pair:()=>{W.pairRead($('web-pair').value);return W.login()},
 reset:()=>{localStorage.removeItem('web_cfg');draw()},sync:()=>{W.flush();return run(sync)},dl:()=>cDown(),ul:()=>cUp(true),logout:async()=>{if(W.pending||(APP.updated||0)>(CL.sync||0)){webToast('Es ist noch nicht alles hochgeladen. Gleiche erst ab, dann trennen.');return}CL.on=false;CL.sync=0;cSaveCfg();await W.logout()},
 open:()=>FD.shell.openPath('~/SchaLoft'),copy:async()=>webToast(await txKopie(W.pairLink())?'Kopplungslink kopiert.':'Kopieren ging hier nicht.'),qr:()=>{const q=qrcode(0,'M');q.addData(W.pairLink());q.make();$('web-qr').innerHTML=q.createSvgTag({scalable:true})}};
document.addEventListener('click',async e=>{const b=e.target&&e.target.closest?e.target.closest('[data-web]'):null;if(!b)return;const a=b.dataset.web,go=async()=>{const m=$('web-msg');if(m)m.textContent='';W.loginErr='';try{await act[a]()}catch(x){if(m)m.textContent=x.message;else webToast(x.message)}};if(['dl','ul','logout'].includes(a))confirm2(b,'Sicher? Nochmal klicken',go);else go()});
document.addEventListener('change',async e=>{if(!e.target||e.target.id!=='web-dir')return;const L=[...e.target.files].filter(f=>!/(^|\/)(\.|Thumbs\.db|desktop\.ini)/i.test(f.webkitRelativePath)),m=t=>{const x=$('web-dmsg');if(x)x.textContent=t};let n=0,sk=0,bad=0;
 try{await W.reindex()}catch(x){m('Google Drive ist gerade nicht erreichbar.');return}
 for(const f of L){const p='~/SchaLoft/'+f.webkitRelativePath.split('/').slice(1).join('/');if(/^~\/SchaLoft\/(.*\/)?Backup\//.test(p)){sk++;continue}try{if(await W.fs.exists(p))sk++;else{await W.fs.writeFile(p,f);n++;while(W.pending>8&&W.state==='ok')await new Promise(r=>setTimeout(r,400))}}catch(x){bad++}m(`${n+sk+bad} von ${L.length} Dateien geprüft …`)}
 m(`Fertig: ${n} übernommen, ${sk} übersprungen${bad?', '+bad+' nicht lesbar':''}. Lass die App offen, bis unten auf der Startseite nichts mehr hochgeladen wird.`);e.target.value=''});
window.webSync=()=>{CL.on=W.on;cState=W.on?'ok':'off';W.flush();frisch=true;return run(sync).finally(()=>{frisch=false})};
W.subs.push(draw);
const _sh=show;show=function(){const r=_sh.apply(this,arguments);if(PG==='backup')setTimeout(()=>{$('adv-cloud').open=true},0);draw();return r};
W.ready.then(()=>{CL.on=W.on;cState=W.on?'checking':'off';if(W.loginOk&&/backup/.test(location.hash))show('backup');if(W.loginErr||W.paired)show('backup');draw();if(W.on){run(sync);W.flush()}});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

/* SchaLoft Web: Verschlüsselung der App-Daten (AES-256-GCM).
   Ein zufälliger Datenschlüssel verschlüsselt die Daten. Er selbst liegt zweimal verpackt vor: einmal mit dem Passwort, einmal mit dem
   Wiederherstellungscode. Beides steht im „Kopf“ jeder Datei, deshalb reicht zum Öffnen die Datei plus Passwort oder Code. */
(function(){
'use strict';
const IT=600000,TE=new TextEncoder(),TD=new TextDecoder(),X=window.LKX;let geholt=Promise.resolve(),DK=null,KID='',UM=null;
const b64=u=>{let s='';u=new Uint8Array(u);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const imp=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
const kek=async(t,salt)=>imp(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:un(salt),iterations:IT},await crypto.subtle.importKey('raw',TE.encode(t),'PBKDF2',false,['deriveBits']),256));
const wrap=async(t,raw)=>{const s=b64(rnd(16)),iv=rnd(12);return {s,iv:b64(iv),d:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await kek(t,s),raw))}};
const unwrap=async(t,w)=>{try{return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(w.iv)},await kek(t,w.s),un(w.d)))}catch(e){return null}};
const seal=async(json,upd,raw,head)=>{const iv=rnd(12),d=await crypto.subtle.encrypt({name:'AES-GCM',iv},await imp(raw),TE.encode(json)),h=Object.assign({},head);delete h.min;return JSON.stringify({hvEnc:2,u:upd||0,head:h,iv:b64(iv),data:b64(d)})};
const open=async(c,raw)=>JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(c.iv)},await imp(raw),un(c.data))));
const rc=()=>lkRand(20),rcN=s=>String(s||'').trim().toUpperCase().replace(/[\s-]/g,''),rcF=s=>s.replace(/(.{4})/g,'$1 ').trim();
const an=()=>{const L=lkGet();return !!(L&&L.enc)},zu=()=>!!window.__encGuard&&!DK;
/* Speichern auf dem Gerät: läuft im Hintergrund, der jeweils neueste Stand gewinnt */
let will=false,lauf=null;
function schreib(){will=true;return lauf||(lauf=(async()=>{try{while(will){will=false;const t=await seal(JSON.stringify(APP),APP.updated,DK,lkGet());if(!an())return;try{localStorage.setItem(APPKEY,t)}catch(e){localStorage.removeItem(UNK);localStorage.setItem(APPKEY,t)}}svWarn(null)}catch(e){svWarn(e)}finally{lauf=null}})())}
const _put=svPut;svPut=()=>{if(!an())return zu()?true:_put();if(!DK)return true;schreib();return !window.__svFail};
const undoPut=async()=>{try{if(UM)localStorage.setItem(UNK,await seal(JSON.stringify(UM),0,DK,lkGet()))}catch(e){}};
const _us=undoSnap,_ui=undoInfo;undoInfo=()=>an()?UM:_ui();
undoSnap=(reason,noFile)=>{if(!an())return zu()?undefined:_us(reason,noFile);if(!DK)return;const json=JSON.stringify(APP),u=APP.updated;UM={reason,ts:new Date().toISOString(),json};undoPut();
 if(!noFile)pack(json,u).then(t=>saveBlob('Hausverwaltung_Sicherheitskopie_'+gdStamp()+'.json',new Blob([t],{type:'application/json'}))).catch(()=>{})};
const pack=async(json,upd)=>an()?seal(json,upd,DK,lkGet()):json;
const _abE=abEnc;abEnc=async(t,u,k)=>!k&&an()?pack(t,u):_abE(t,u,k);
/* Sicherung laden: eigener Schlüssel, sonst Passwort oder Wiederherstellungscode aus dem Feld */
const _md=bkMaybeDec;bkMaybeDec=async(j,pwA)=>{if(!j||j.hvEnc!==2)return _md(j,pwA);if(DK&&j.head.kid===KID)return open(j,DK);const p=pwA!==undefined?pwA:($('bk-pw')?$('bk-pw').value:'');if(!p)throw bkErr('Diese Sicherung ist verschlüsselt. Trag das damalige Passwort oder den Wiederherstellungscode im Passwortfeld ein und versuche es noch einmal.');
 const raw=await unwrap(p,j.head.wp)||await unwrap(rcN(p),j.head.wr);if(!raw)throw bkErr('Passwort oder Wiederherstellungscode stimmt nicht.');return open(j,raw)};
window.__enc={an,zu,pack,
 fremd:c=>c&&c.hvEnc===2&&!(DK&&c.head.kid===KID),
 auf:async c=>c&&c.hvEnc===2?open(c,DK):c,
 /* Kopf aus Drive übernehmen: neues Passwort oder ausgeschaltete Verschlüsselung von einem anderen Gerät */
 kopf:async(c,j)=>{const L=lkGet();if(!an())return;if(c.hvEnc===2){if((c.head.t||0)>(L.t||0))lkPut(Object.assign({},c.head,{min:L.min}))}else if(j.login&&(j.login.t||0)>(L.t||0)){await WEB.tresorAus();aus()}},
 /* Stand von einem Gerät mit Verschlüsselung: ablegen und nach dem Passwort fragen */
 nimm:async(c,upd)=>{const L=lkGet();await WEB.tresorAus();if(CL){CL.sync=upd;cSaveCfg()}localStorage.setItem(APPKEY,JSON.stringify(c));lkPut(Object.assign({},c.head,{min:L&&L.min!=null?L.min:10}));window.__encGuard=true;location.reload()},
 merk:()=>{try{localStorage.setItem(UNK,JSON.stringify({reason:'Übernahme aus Google Drive',ts:new Date().toISOString(),json:JSON.stringify(APP)}))}catch(e){}}};
function aus(){lkPut(null);DK=null;KID='';window.__encGuard=false;document.documentElement.classList.remove('enc');try{if(UM)localStorage.setItem(UNK,JSON.stringify(UM));else localStorage.removeItem(UNK)}catch(e){}UM=null}
/* Nach richtigem Passwort: entschlüsseln und App füllen */
async function laden(raw,L){const erst=!DK;DK=raw;KID=L.kid;if(!erst)return;try{await WEB.tresorAuf(raw)}catch(e){console.warn(e)}let A=null;const r=localStorage.getItem(APPKEY);try{const c=JSON.parse(r||'null');if(c&&c.hvEnc===2)A=await open(c,DK);else if(c&&c.objs)A=c}catch(e){try{localStorage.setItem('app1_defekt',r)}catch(x){}}
 try{const u=JSON.parse(localStorage.getItem(UNK)||'null');if(u&&u.hvEnc===2)UM=await open(u,DK);else if(u&&u.json){UM=u;await undoPut()}}catch(e){}
 window.__encGuard=false;document.documentElement.classList.add('enc');
 if(A){const up=A.updated;window.__webPull=true;try{setApp(A)}finally{window.__webPull=false}clearTimeout(cTimer);APP.updated=up;save(true);try{stRebase()}catch(e){}}else{CL.sync=0;cSaveCfg();if(r)setTimeout(()=>webToast('Der Stand auf diesem Gerät war nicht lesbar. Er wird aus Google Drive geholt.'),500)}
 show(PG);/* erst den neuesten Stand holen, bevor etwas gespeichert wird */
 if(window.webSync)geholt=WEB.ready.then(webSync).catch(()=>{})}
const _try=lkTry;lkTry=()=>an()?tryE():_try();
const tryE=X.einmal(async()=>{const L=lkGet();if(X.warte('lk-err'))return;$('lk-err').textContent='Wird geprüft …';const p=$('lk-in').value,raw=await unwrap(p,L.wp),u=$('lk-user').value.trim().toLowerCase()===L.user.trim().toLowerCase();$('lk-in').value='';if(!raw||!u){X.fehl('lk-err','Benutzername oder Passwort stimmt nicht.');return}await laden(raw,L);$('lk-err').textContent='';X.auf()});
const _rec=lkRecover;lkRecover=()=>an()?recE():_rec();
const recE=X.einmal(async()=>{const L=lkGet(),p=$('lk-np').value;if(X.warte('lk-err2'))return;if(p.length<8){$('lk-err2').textContent='Das neue Passwort braucht mindestens 8 Zeichen.';return}const raw=await unwrap(rcN($('lk-rc').value),L.wr);if(!raw){X.fehl('lk-err2','Der Wiederherstellungscode stimmt nicht.');return}
 await laden(raw,L);const N=Object.assign({},lkGet(),{wp:await wrap(p,raw),t:Date.now()});lkPut(N);svPut();geholt.then(()=>save());$('lk-rc').value=$('lk-np').value='';$('lk-err2').textContent='';X.auf();lkRender();webToast('Neues Passwort gespeichert. Dein Benutzername ist „'+N.user+'“.')});
/* Passwort ändern oder ausschalten */
const _setup=lkSetup;lkSetup=()=>an()?setupE():_setup();
const setupE=X.einmal(async()=>{const L=lkGet(),z=t=>{$('lk-msg').textContent=t},u=$('lk-u').value.trim(),a=$('lk-p1').value;if(u.length<2)return z('Bitte trag einen Benutzernamen ein.');if(a.length<8)return z('Das Passwort braucht mindestens 8 Zeichen.');if(a!==$('lk-p2').value)return z('Die beiden Passwörter stimmen nicht überein.');z('Wird gespeichert …');
 const raw=await unwrap($('lk-cur').value,L.wp);if(!raw)return z('Das aktuelle Passwort stimmt nicht.');lkPut(Object.assign({},L,{user:u,wp:await wrap(a,raw),t:Date.now()}));save();['lk-cur','lk-p1','lk-p2'].forEach(i=>{$(i).value=''});lkRender(true);z('Das neue Passwort gilt. Dein Wiederherstellungscode bleibt gleich.')});
let offT=0;const _off=lkOff;lkOff=()=>an()?offE():_off();
const offE=X.einmal(async()=>{const m=$('lk-msg');if(!await unwrap($('lk-cur').value,lkGet().wp)){m.textContent='Trag zum Ausschalten oben das aktuelle Passwort ein.';return}if(Date.now()-offT>15000){offT=Date.now();m.textContent='Damit endet auch die Verschlüsselung, die Daten sind dann wieder lesbar gespeichert. Klicke zum Bestätigen noch einmal.';return}
 offT=0;if(lauf)await lauf;try{await WEB.tresorAus()}catch(e){m.textContent='Das hat nicht geklappt, es wurde nichts ausgeschaltet. Lade die App neu und versuche es noch einmal.';return}aus();APP.login={off:true,t:Date.now()};save();$('lk-cur').value='';$('lk-rcbox').style.display='none';lkRender(true);m.textContent='Anmeldung und Verschlüsselung sind ausgeschaltet.'});
/* Sperren: Seite neu laden, damit Daten und Schlüssel aus dem Speicher verschwinden. Angefangene Eingaben bleiben dagegen erhalten. */
const offen=()=>{try{return !!(window.__stDirty&&window.__stDirty())||RPH.blobs.length||UBH.blobs.length||UE_REST.size||UBZ.items.length||RC.blobs.length||BT.items.length||GR.blobs.length||Object.keys(RGU).length||RPH.edit!==null||[...document.querySelectorAll('#tk-titel,#tk-text')].some(e=>e.value.trim())}catch(e){return true}};
const _lk=lkLock;lkLock=()=>{if(!an())return _lk();if(zu())return;_lk();if(!offen())(lauf||Promise.resolve()).then(WEB.tresorFertig).then(()=>{if(lkIsLocked()&&!window.__svFail)location.reload()})};

/* ---- Einschalten in zwei Schritten, erst nach bestandener Probe ---- */
let NEU=null;const msg=t=>{const e=$('enc-msg');if(e)e.textContent=t};
/* Erst den Code zeigen, dann verdeckt abfragen: So ist er wirklich notiert, bevor er gilt */
const codeH=()=>NEU.zeig?`<div class="hint w"><b>Dein neuer Wiederherstellungscode: <span id="enc-code">${rcF(NEU.code)}</span></b><br>Schreib ihn jetzt auf Papier. Im nächsten Schritt gibst du ihn vom Zettel ein. Bis dahin ändert sich nichts.</div><p style="margin:10px 0;display:flex;gap:8px;flex-wrap:wrap"><button class="p" id="enc-ok">Aufgeschrieben, weiter</button><button id="enc-no">Abbrechen</button></p>`
 :`<div style="max-width:380px"><label for="enc-c">Gib den ganzen Code von deinem Zettel ein (20 Zeichen)</label><input id="enc-c" autocomplete="off" autocapitalize="characters" spellcheck="false"></div><p style="margin:10px 0;display:flex;gap:8px;flex-wrap:wrap"><button class="p" id="enc-go">${an()?'Neuen Code übernehmen':'Jetzt verschlüsseln'}</button><button id="enc-zeig">Code noch einmal anzeigen</button><button id="enc-no">Abbrechen</button></p>`;
function box(){const e=$('enc-box');if(!e)return;const L=lkGet();
 e.innerHTML='<h3 style="margin:22px 0 6px;font-size:15px">Verschlüsselung</h3>'+(an()&&NEU?codeH():an()?'<div class="hint o">Deine Daten sind verschlüsselt, auf diesem Gerät und in Google Drive. Fotos und PDFs bleiben lesbar.</div><p class="note">Bewahre den Wiederherstellungscode gut auf. Sind Passwort und Code verloren, kann niemand die Daten zurückholen.</p><div style="max-width:300px"><label for="enc-p">Dein aktuelles Passwort</label><input id="enc-p" type="password" autocomplete="current-password"></div><p style="margin:10px 0"><button id="enc-neu">Neuen Wiederherstellungscode erzeugen</button></p>'
 :!L||!L.user?'<p class="note">Richte zuerst oben Benutzername und Passwort ein. Danach kannst du hier die Daten verschlüsseln.</p>'
 :NEU?codeH()
 :'<p class="note" style="margin-top:0">Macht Mieter, Verträge, IBAN und Abrechnungen ohne dein Passwort unlesbar, auf dem Gerät und in Google Drive. Schalte sie erst ein, wenn deine Daten vollständig übernommen sind. Vorher speichert die App eine lesbare Sicherungsdatei auf diesem Gerät.</p><div style="max-width:300px"><label for="enc-p">Dein aktuelles Passwort</label><input id="enc-p" type="password" autocomplete="current-password"></div><p style="margin:10px 0"><button class="p" id="enc-start">Verschlüsselung vorbereiten</button></p>')+'<p class="note" id="enc-msg" role="status"></p>'}
const start=X.einmal(async()=>{const p=$('enc-p').value;if(!await X.chk(lkGet(),p))return msg('Das Passwort stimmt nicht.');if(WEB.on&&cState!=='ok')return msg('Der Abgleich mit Google Drive ist noch nicht fertig. Warte kurz und versuche es noch einmal.');msg('Wird vorbereitet …');
 const raw=rnd(32),code=rc(),head={enc:true,user:lkGet().user,kid:b64(rnd(9)),wp:await wrap(p,raw),wr:await wrap(code,raw),t:Date.now()},j=JSON.stringify(APP),c=JSON.parse(await seal(j,APP.updated,raw,head));
 const a=await unwrap(p,c.head.wp),b=await unwrap(code,c.head.wr);if(!a||!b||JSON.stringify(await open(c,a))!==j||JSON.stringify(await open(c,b))!==j)return msg('Die Probe ist fehlgeschlagen. Es wurde nichts geändert.');
 await saveBlob('Hausverwaltung_Backup_vor_Verschluesselung_'+tdyISO()+'.json',new Blob([OHNEKEY()],{type:'application/json'}));NEU={raw,code,head,zeig:true};$('lk-rcbox').style.display='none';box();msg('Die Probe hat geklappt. Eine lesbare Sicherung wurde in deine Downloads gespeichert.')});
const go=X.einmal(async()=>{if(!NEU)return;if(rcN($('enc-c').value)!==NEU.code)return msg('Der Code stimmt nicht. Vergleiche ihn mit deinem Zettel oder lass ihn dir noch einmal anzeigen.');if(an()){lkPut(Object.assign({},lkGet(),{wr:NEU.wr,t:Date.now()}));NEU=null;save();box();return msg('Der neue Code gilt. Den alten Zettel kannst du wegwerfen.')}const alt=lkGet(),login=APP.login,H=Object.assign({},NEU.head,{min:alt.min,t:Date.now()});msg('Daten werden verschlüsselt …');
 UM=_ui();delete APP.login;APP.updated=Date.now();const t=await seal(JSON.stringify(APP),APP.updated,NEU.raw,H);
 try{localStorage.setItem(APPKEY,t)}catch(e){APP.login=login;UM=null;return msg('Der Speicher auf diesem Gerät reicht nicht. Es wurde nichts geändert.')}
 lkPut(H);DK=NEU.raw;KID=H.kid;NEU=null;document.documentElement.classList.add('enc');localStorage.removeItem('app1_defekt');try{await WEB.tresorAuf(DK)}catch(e){console.warn(e)}if(UM)await undoPut();else localStorage.removeItem(UNK);save();box();lkRender(true);$('lk-rcbox').style.display='none';
 if(!WEB.on)return msg('Fertig. Die Daten auf diesem Gerät sind verschlüsselt.');msg('Auf diesem Gerät fertig. Google Drive wird umgestellt, bitte lass die App offen …');
 for(let i=0;i<60&&(CL.sync||0)<APP.updated;i++)await new Promise(r=>setTimeout(r,500));if((CL.sync||0)<APP.updated){localStorage.setItem('enc_rest','1');return msg('Google Drive ist gerade nicht erreichbar. Die App holt das beim nächsten Öffnen nach.')}
 localStorage.setItem('enc_rest','1');await rest()});
const neu=X.einmal(async()=>{const L=lkGet();msg('Wird vorbereitet …');const raw=await unwrap($('enc-p').value,L.wp);if(!raw)return msg('Das Passwort stimmt nicht.');const code=rc(),wr=await wrap(code,raw);if(!await unwrap(code,wr))return msg('Die Probe ist fehlgeschlagen. Es wurde nichts geändert.');NEU={code,wr,zeig:true};box()});
/* Ältere lesbare Stände in Drive ersetzen */
async function rest(){try{const r=await WEB.umschluesseln(async t=>{let j;try{j=JSON.parse(t)}catch(e){return null}return j&&j.objs&&!j.hvEnc?seal(t,j.updated,DK,lkGet()):null});if(r.bad){msg('Verschlüsselt. '+r.bad+' ältere Datei(en) in Google Drive ließen sich noch nicht umstellen, die App versucht es beim nächsten Öffnen erneut.');return}localStorage.removeItem('enc_rest');msg('Fertig. Daten und ältere Backups in Google Drive sind verschlüsselt.')}catch(e){msg('Verschlüsselt. Ältere Backups in Google Drive werden beim nächsten Öffnen umgestellt.')}}
setInterval(()=>{if(DK&&WEB.on&&cState==='ok'&&localStorage.getItem('enc_rest')&&!rest.l){rest.l=true;rest()}},20000);
const _ren=lkRender;lkRender=k=>{_ren(k);const t=document.activeElement;if(!(t&&/^enc-/.test(t.id))&&!NEU)box()};
document.addEventListener('click',e=>{const i=e.target&&e.target.id;if(i==='enc-start')start();else if(i==='enc-neu')neu();else if((i==='enc-ok'||i==='enc-zeig')&&NEU){NEU.zeig=i==='enc-zeig';box();if(!NEU.zeig)$('enc-c').focus()}else if(i==='enc-go')go();else if(i==='enc-no'){NEU=null;box()}});
const s=document.createElement('style');s.textContent='html.enc #abp{display:none}';document.head.appendChild(s);
})();

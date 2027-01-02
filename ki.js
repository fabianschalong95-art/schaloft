/* SchaLoft Web: Rechnungen, Fotos und Zählerstände mit Google Gemini auslesen. Der Schlüssel steht in APP.gemini und wird mit den Daten abgeglichen. */
(function(){
'use strict';
const URLG='https://generativelanguage.googleapis.com/v1beta/models/',LINK='https://aistudio.google.com/apikey';
/* Alle mit kostenlosem Kontingent und Bildeingabe. Ist eines überlastet, ausgeschöpft oder abgeschaltet, folgt das nächste. */
const MODELLE=['gemini-helium','gemini-3.8-flash','gemini-3.5-flash-lite','gemini-flash-latest'];
const fehler=(code,text,mehr)=>Object.assign(new Error(text),{code,text},mehr);
const b64=blob=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result).split(',')[1]||'');f.onerror=()=>rej(fehler('bild','Das Bild konnte nicht gelesen werden.'));f.readAsDataURL(blob)});
function deute(st,j){const e=j&&j.error||{},m=String(e.message||''),all=m+JSON.stringify(e.details||'');
 if(st===401)return fehler('schluessel_neu','Google nimmt den Gemini-Schlüssel noch nicht an. Ein neuer Schlüssel braucht etwa eine Minute.');
 if(/API_KEY_INVALID|API key (not valid|expired|not found)/i.test(all))return fehler('schluessel','Der Gemini-Schlüssel ist ungültig oder gelöscht.');
 if(/FREE_TIER_VERIFICATION|must be verified/i.test(all)){const n=(m.match(/verify\?project=(\d+)/)||[])[1];return fehler('pruefen','Google möchte dein Projekt einmal mit dem Handy bestätigen. Den Link findest du in den Einstellungen unter „Auslesen mit KI“.',{link:'https://aistudio.google.com/'+(n?'verify?project='+n:'projects')})}
 if(/location is not supported/i.test(m))return fehler('ort','Google bietet Gemini an deinem Standort gerade nicht kostenlos an.');
 if(st===403)return fehler('schluessel','Google lehnt den Gemini-Schlüssel ab.');
 if(st===429)return fehler('rate_limited','Das kostenlose Kontingent ist gerade ausgeschöpft.',{weiter:true});
 if(st===404)return fehler('modell','Das Gemini-Modell gibt es nicht mehr.',{weiter:true});
 if(st>=500)return fehler('voll','Gemini ist gerade überlastet.',{weiter:true});
 return fehler('anfrage','Gemini konnte die Anfrage nicht verarbeiten (Fehler '+st+').',{weiter:st===400})}
async function eines(modell,key,parts,tools){const ab=new AbortController(),t=setTimeout(()=>ab.abort(),90000);let r,j;
 try{r=await fetch(URLG+modell+':generateContent',{method:'POST',signal:ab.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{role:'user',parts}],...(tools?{tools}:{generationConfig:{responseMimeType:'application/json'}})})});j=await r.json().catch(()=>null)}
 catch(e){throw ab.signal.aborted?fehler('zeit','Gemini hat nicht rechtzeitig geantwortet.'):fehler('offline','Gemini ist nicht erreichbar. Prüfe deine Internetverbindung.')}finally{clearTimeout(t)}
 if(!r.ok)throw deute(r.status,j);
 if(j&&j.promptFeedback&&j.promptFeedback.blockReason)throw fehler('image_rejected','Gemini hat das Bild abgelehnt.');
 const c=j&&j.candidates&&j.candidates[0],tx=(c&&c.content&&c.content.parts||[]).filter(p=>p.text&&!p.thought).map(p=>p.text).join('').replace(/^\s*```(?:json)?|```\s*$/g,'').trim();
 let d;try{d=JSON.parse(tools?tx.slice(tx.indexOf('{'),tx.lastIndexOf('}')+1):tx)}catch(e){throw fehler('antwort','Gemini hat keine lesbare Antwort geschickt.',{weiter:true})}
 if(Array.isArray(d))d=d[0];if(!d||typeof d!=='object')throw fehler('antwort','Gemini hat keine lesbare Antwort geschickt.',{weiter:true});return tools?{d,c}:d}
async function frage(key,prompt,bilder,tools,modelle){const parts=[];for(const b of bilder||[])parts.push({inlineData:{mimeType:b.type||'image/jpeg',data:await b64(b)}});parts.push({text:prompt});
 let erst=null;for(const m of modelle||MODELLE){try{return await eines(m,key,parts,tools)}catch(e){if(!erst||erst.code==='modell'||e.code==='rate_limited')erst=e;if(!e.weiter)throw e}}throw erst}
let letzter=null;
/* Mit Werkzeug: öffentliche Seite lesen (urlContext) oder Websuche. Die Websuche ist nur bei 2.5 kostenlos, und das nur für ältere Schlüssel, sonst mit Zahlungskonto. */
const SUCHE=['gemini-2.5-flash-lite','gemini-2.5-flash','gemini-3.5-flash-lite'];
async function netz(p,o){const {d,c}=await frage(window.kiKey(),p,[],o.tools,o.suche?SUCHE:null),g=c.groundingMetadata||{},u=(c.urlContextMetadata||{}).urlMetadata||[];
 return {d,gelesen:u.some(x=>/SUCCESS$/.test(x.urlRetrievalStatus||'')),such:g.searchEntryPoint&&String(g.searchEntryPoint.renderedContent||'')||'',Q:(g.groundingChunks||[]).filter(x=>x.web&&/^https:\/\//.test(x.web.uri||'')).slice(0,8).map(x=>({u:x.web.uri,t:String(x.web.title||'Quelle').slice(0,60)}))}}
window.GEMINI={netz,limits:async()=>({images:true}),json:async(p,o)=>{try{const d=await frage(window.kiKey(),p,o&&o.images);letzter=null;zeichne();return d}catch(e){letzter=e;zeichne();throw e}}};

/* ---- Einstellungen ---- */
const st=document.createElement('style');st.textContent='html:not(.ki) .kiui,html.ki .kiaus{display:none!important}#ki-box .nwb{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#ki-box input{width:100%;max-width:460px}#ki-box ol{padding-left:20px;margin:8px 0;font-size:14px}#ki-box li{margin:4px 0}';document.head.appendChild(st);
let laeuft=false,sicher=0,meld='',lvl='o',lnk='';
function zeichne(){const k=window.kiKey();document.documentElement.classList.toggle('ki',!!k);const e=$('ki-box');if(!e)return;const a=document.activeElement;if(e.contains(a)&&a.tagName==='INPUT'&&!laeuft&&!meld)return;
 const f=letzter,mt=meld||(f?'Letzter Versuch: '+f.text:''),ml=meld?lvl:'w',li=meld?lnk:f&&f.link;
 const hin=mt?`<div class="hint ${ml}" role="status" style="margin-top:10px">${esc(mt)}${li?` <a href="${esc(li)}" target="_blank" rel="noopener">Bei Google bestätigen</a>`:''}</div>`:'',offen=k&&!(window.__enc&&window.__enc.an())?'<div class="hint w" style="margin-top:10px">Die Verschlüsselung ist aus. Der Schlüssel steht dann lesbar in deinen Daten. Schalte sie unter „Anmeldung“ ein.</div>':'';
 const db=laeuft?' disabled':'',alt=$('ki-key')?$('ki-key').value:'';
 e.innerHTML=k?`<p class="note" style="margin-top:0"><b>Eingeschaltet auf allen deinen Geräten.</b> Schlüssel: •••• ${esc(k.slice(-4))}. Prüfe jeden gelesenen Wert, bevor du ihn übernimmst.</p>${hin}${offen}<div class="nwb"><button type="button" data-ki="test"${db}>${laeuft?'Wird getestet …':'Verbindung testen'}</button><button type="button" data-ki="weg"${db}>Schlüssel entfernen</button></div>`
 :`<p class="note" style="margin-top:0">Gemini liest Rechnungen, Verträge, Angebote, Fotos und Zählerstände und trägt die Werte ins Formular ein. Du prüfst sie und speicherst selbst. Dafür brauchst du einmal einen kostenlosen Schlüssel von Google.</p><ol><li><a href="${LINK}" target="_blank" rel="noopener">Google AI Studio öffnen</a> und mit deinem Google-Konto anmelden.</li><li>Auf „Create API key“ (API-Schlüssel erstellen) klicken und den Schlüssel kopieren. Kein Zahlungskonto einrichten.</li><li>Hier einfügen und speichern.</li></ol><label for="ki-key">Gemini-Schlüssel</label><input id="ki-key" type="password" autocomplete="new-password" spellcheck="false">${hin}<div class="nwb"><button type="button" class="p" data-ki="an"${db}>${laeuft?'Wird getestet …':'Speichern und testen'}</button></div>`;
 e.insertAdjacentHTML('beforeend','<p class="note">Zum Auslesen gehen das Bild oder der Text der Rechnung, des Vertrags oder des Angebots an Google, zusammen mit einer Anweisung und den Namen deiner Kostenarten und Vorräte. Mails und Mieterdaten aus der App werden nicht gesendet. Fotografiere keine Personen oder Ausweise. Gib den Schlüssel nicht weiter.</p>');
 if(alt&&$('ki-key'))$('ki-key').value=alt}
async function teste(key){await frage(key,'Antworte nur mit dem JSON-Objekt {"ok":true}.',[])}
const akt={an:async()=>{const key=$('ki-key').value.replace(/\s+/g,'');if(key.length<20||!/^[\x21-\x7e]+$/.test(key))throw fehler('leer','Bitte füge den ganzen Schlüssel ein.');
  let e=null;try{await teste(key)}catch(x){e=x;if(['schluessel','ort'].includes(x.code))throw x}
  APP.gemini={k:key};$('ki-key').value='';letzter=null;save();if(e)throw Object.assign(e,{text:'Der Schlüssel ist gespeichert, der Test ging aber noch nicht. '+e.text+(e.code==='schluessel_neu'?' Tippe gleich auf „Verbindung testen“.':'')});
  meld='Es funktioniert. Du kannst jetzt Rechnungen und Fotos auslesen.';lvl='o'},
 test:async()=>{await teste(window.kiKey());letzter=null;meld='Die Verbindung funktioniert.';lvl='o'},
 weg:async()=>{if(Date.now()-sicher>10000){sicher=Date.now();meld='Danach liest die App auf keinem Gerät mehr aus. Klicke zum Bestätigen noch einmal auf „Schlüssel entfernen“.';lvl='w';return}
  APP.gemini=null;letzter=null;save();meld='Der Schlüssel ist aus der App entfernt. Lösche ihn auch in Google AI Studio.';lvl='o'}};
document.addEventListener('click',async e=>{const b=e.target&&e.target.closest?e.target.closest('[data-ki]'):null;if(!b||laeuft)return;const a=b.dataset.ki;meld='';lnk='';laeuft=a!=='weg';zeichne();
 try{await akt[a]()}catch(x){meld=x.text||x.message;lvl='w';lnk=x.link||''}laeuft=false;zeichne()});
const _s=show;show=function(){if(PG!=='backup')meld='';const r=_s.apply(this,arguments);zeichne();return r};
if(window.WEB)window.WEB.subs.push(zeichne);zeichne();
})();

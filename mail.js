/* SchaLoft Web: Gmail direkt über die Schnittstelle von Google. Liest den Posteingang und sendet Mails, ändert oder löscht nichts.
   Der Zugriff ist freiwillig und wird je Gerät mit „Gmail verbinden“ erlaubt. */
(function(){
'use strict';
const W=WEB,B=W.g.gmail,TD=(b,c)=>new TextDecoder(c,{fatal:c==='utf-8'}).decode(b);
const err=c=>Object.assign(new Error(c),{code:c});
const un=s=>Uint8Array.from(atob(String(s||'').replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},utf=t=>new TextEncoder().encode(t);
/* ---- Lesen ---- */
const kopf=(m,n)=>{const h=((m.payload||{}).headers||[]).find(x=>String(x.name).toLowerCase()===n);return h?String(h.value||''):''};
function von(m){const f=kopf(m,'from'),x=f.match(/^\s*(.*?)\s*<([^<>]+)>\s*$/),a=(x?x[2]:f).trim(),n=x?x[1].replace(/^"(.*)"$/,'$1').replace(/\\(.)/g,'$1'):'';return {sender:a,addressDisplayNames:n?[{emailAddress:a,displayName:n}]:[]}}
const form=m=>Object.assign({id:m.id,subject:kopf(m,'subject'),date:new Date(Number(m.internalDate)||Date.now()).toISOString(),snippet:m.snippet||'',labelIds:m.labelIds||[]},von(m));
function text(p){const u=un((p.body||{}).data);try{return TD(u,'utf-8')}catch(e){const c=(p.headers||[]).find(h=>/^content-type$/i.test(h.name)),x=c&&/charset="?([\w-]+)/i.exec(c.value);try{return new TextDecoder(x&&!/utf-?8/i.test(x[1])?x[1]:'windows-1252').decode(u)}catch(y){return new TextDecoder('windows-1252').decode(u)}}}
/* HTML-Mail ohne Bilder und ohne Skripte als reiner Text */
function rein(h){const d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,head,title').forEach(e=>e.remove());d.querySelectorAll('br').forEach(e=>e.replaceWith('\n'));d.querySelectorAll('p,div,tr,li,h1,h2,h3,h4,blockquote,table').forEach(e=>e.append('\n'));return d.body.textContent.replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/ ?\n ?/g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
function teile(p){const R={plain:'',html:'',an:[]};(function geh(x){if(!x)return;if(x.filename)R.an.push(x.filename);else if(x.mimeType==='text/plain'&&x.body&&x.body.data)R.plain+=(R.plain?'\n':'')+text(x);else if(x.mimeType==='text/html'&&x.body&&x.body.data)R.html+=text(x);(x.parts||[]).forEach(geh)})(p);return R}
let ich=null;
const T={
 search_threads:async a=>{const l=await W.g.jget(B+'/threads?'+new URLSearchParams({q:a.query,maxResults:a.pageSize||50}));if(ich===null)try{ich=(await W.g.jget(B+'/profile')).emailAddress||''}catch(e){ich=''}
  const L=l.threads||[],out=[];let i=0;await Promise.all([1,2,3,4,5].map(async()=>{while(i<L.length){const k=i++,t=await W.g.jget(B+'/threads/'+L[k].id+'?format=metadata&metadataHeaders=Subject&metadataHeaders=From');out[k]={id:t.id,viewUrl:'https://mail.google.com/mail/u/'+(ich?'?authuser='+encodeURIComponent(ich):'0/')+'#all/'+t.id,messages:(t.messages||[]).filter(m=>!(m.labelIds||[]).some(x=>x==='DRAFT'||x==='TRASH')).map(form)}}}));
  return {threads:out,nextPageToken:l.nextPageToken}},
 get_message:async a=>{const m=await W.g.jget(B+'/messages/'+a.messageId+'?format=full'),t=teile(m.payload);return Object.assign(form(m),{plaintextBody:t.plain.trim()?t.plain:rein(t.html),attachments:t.an})},
 send_message:async a=>{try{await W.g.token()}catch(e){throw err(e.code==='auth'?'needs_reauth':'vorher_offline')}
  await W.g.api(B+'/messages/send',{method:'POST',einmal:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({raw:mime(a)})});return {}}};
/* ---- Senden ---- */
const zeile=x=>String(x||'').replace(/[\r\n]+/g,' ').trim();
function betreff(t){t=zeile(t);if(/^[\x20-\x7e]*$/.test(t)&&t.length<60)return t;const R=[];let s='';for(const c of t){if(utf(s+c).length>42){R.push(s);s=''}s+=c}if(s)R.push(s);return R.map(x=>'=?UTF-8?B?'+b64(utf(x))+'?=').join('\r\n ')}
function mime(a){const adr=l=>(l||[]).map(zeile).filter(Boolean).join(',\r\n '),H=['To: '+adr(a.to)];if(a.bcc&&a.bcc.length)H.push('Bcc: '+adr(a.bcc));
 H.push('Subject: '+betreff(a.subject),'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',b64(utf(String(a.body||'').replace(/\r?\n/g,'\r\n'))).replace(/.{76}/g,'$&\r\n'));
 return b64(utf(H.join('\r\n'))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
W.mail=async(t,a)=>{if(!W.on||!W.gmail())throw err('server_not_connected');if(!T[t])throw err('not_in_manifest');
 try{const r=await T[t](a||{});if(W.gmAus){W.gmAus=false;zeig()}return {payload:r}}catch(e){if(e.code==='aus'){W.gmAus=true;zeig()}throw e}};
/* ---- Meldungen und Knöpfe ---- */
const TXT={server_not_connected:'Gmail ist auf diesem Gerät noch nicht verbunden. Klicke unter Einstellungen, „Google Drive und Geräte“ auf „Gmail verbinden“.',needs_reauth:'Die Google-Anmeldung ist abgelaufen. Melde dich neu an.',auth:'Die Google-Anmeldung ist abgelaufen. Melde dich neu an.',aus:'Die Gmail API ist in deinem Google-Projekt noch nicht aktiviert. Den Link dazu findest du unter Einstellungen, „Google Drive und Geräte“.',not_granted:'Google hat den Zugriff auf Gmail nicht erlaubt. Verbinde Gmail neu und setze dabei alle Haken.',rate_limited:'Gerade sind zu viele Abfragen unterwegs. Warte kurz und versuche es erneut.',offline:'Gmail ist gerade nicht erreichbar. Prüfe deine Internetverbindung und versuche es noch einmal.',vorher_offline:'Gerade offline.',adresse:'Gmail hat die Mail abgelehnt. Prüfe die E-Mail-Adresse.'};
gmErr=e=>TXT[e&&e.code]||'Gmail hat nicht geantwortet. Versuche es gleich noch einmal.';
rpaErr=e=>{const c=e&&e.code;return c&&TXT[c]&&c!=='offline'?TXT[c]+' Die Mail wurde nicht gesendet.':'Unklar, ob die Mail raus ist. Schau in Gmail unter „Gesendet“ nach, bevor du sie noch einmal sendest.'};
const link=()=>'https://console.cloud.google.com/apis/library/gmail.googleapis.com?project='+((/^\d+/.exec((W.cfg()||{}).cid||'')||[''])[0]);
W.mailHtml=()=>!W.on?'<p class="note" style="margin-top:0">Verbinde zuerst Google Drive in den Einstellungen, danach geht es auch mit Gmail.</p>'
 :W.gmail()&&!W.gmAus?''
 :W.gmAus?`<div class="hint w"><b>Noch ein Schritt bei Google:</b> Öffne die Seite, klicke auf „Aktivieren“ und warte ein paar Minuten.<div class="nwb"><a class="lbtn" href="${link()}" target="_blank" rel="noopener noreferrer">Gmail API aktivieren</a></div></div>`
 :`<div class="hint w"><b>Gmail ist auf diesem Gerät noch nicht verbunden.</b><br>1. Aktiviere einmalig die Gmail API in deinem Google-Projekt.<br>2. Klicke auf „Gmail verbinden“ und setze bei Google alle Haken.<div class="nwb"><a class="lbtn" href="${link()}" target="_blank" rel="noopener noreferrer">1. Gmail API aktivieren</a><button type="button" class="p" data-web="gmon">2. Gmail verbinden</button></div></div>`;
function zeig(){const e=$('gm-con');if(!e)return;const h=W.mailHtml();if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}$('gm-get').parentElement.hidden=!(W.on&&W.gmail())}
W.subs.push(zeig);W.ready.then(zeig);
})();

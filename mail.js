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
function teile(p){const R={plain:'',html:'',an:[]};(function geh(x){if(!x)return;if(x.filename)R.an.push({name:x.filename,mime:String(x.mimeType||''),id:(x.body||{}).attachmentId,data:(x.body||{}).data,size:(x.body||{}).size||0});else if(x.mimeType==='text/plain'&&x.body&&x.body.data)R.plain+=(R.plain?'\n':'')+text(x);else if(x.mimeType==='text/html'&&x.body&&x.body.data)R.html+=text(x);(x.parts||[]).forEach(geh)})(p);return R}
let ich=null,AN={L:[]};
/* Der Absender einer Mail lässt sich fälschen. Google prüft ihn beim Empfang und schreibt das Ergebnis oben in die Mail. false = nicht bestätigt */
function echt(m){const a=kopf(m,'authentication-results');if(!a||!/^\s*mx\.google\.com\b/i.test(a))return true;const dm=/\bdmarc=(\w+)/i.exec(a);if(dm&&/^(pass|fail)$/i.test(dm[1]))return dm[1].toLowerCase()==='pass';
 const d=(von(m).sender.split('@')[1]||'').toLowerCase(),passt=x=>{x=String(x||'').toLowerCase().replace(/^.*@/,'').replace(/[>"]/g,'');return !!x&&!!d&&(x===d||d.endsWith('.'+x)&&x.includes('.')||x.endsWith('.'+d))};
 return a.split(';').some(t=>{const k=/\bdkim=pass\b/i.test(t)&&/header\.[id]=([^\s;]+)/i.exec(t),s=/\bspf=pass\b/i.test(t)&&/smtp\.mailfrom=([^\s;]+)/i.exec(t);return !!(k&&passt(k[1])||s&&passt(s[1]))})}
W.mailEcht=msg=>AN.msg!==msg||AN.echt!==false;
const T={
 search_threads:async a=>{const l=await W.g.jget(B+'/threads?'+new URLSearchParams({q:a.query,maxResults:a.pageSize||50}));if(ich===null)try{ich=(await W.g.jget(B+'/profile')).emailAddress||''}catch(e){ich=''}
  const L=l.threads||[],out=[];let i=0;await Promise.all([1,2,3,4,5].map(async()=>{while(i<L.length){const k=i++,t=await W.g.jget(B+'/threads/'+L[k].id+'?format=metadata&metadataHeaders=Subject&metadataHeaders=From');out[k]={id:t.id,viewUrl:'https://mail.google.com/mail/u/'+(ich?'?authuser='+encodeURIComponent(ich):'0/')+'#all/'+t.id,messages:(t.messages||[]).filter(m=>!(m.labelIds||[]).some(x=>x==='DRAFT'||x==='TRASH')).map(form)}}}));
  return {threads:out,nextPageToken:l.nextPageToken}},
 get_message:async a=>{const m=await W.g.jget(B+'/messages/'+a.messageId+'?format=full'),t=teile(m.payload);AN={msg:a.messageId,L:t.an,echt:echt(m)};const as=kopf(m,'auto-submitted');return Object.assign(form(m),{echt:echt(m),auto:!!as&&!/^no\b/i.test(as)||!!kopf(m,'x-autoreply'),plaintextBody:t.plain.trim()?t.plain:rein(t.html),attachments:t.an.map(x=>x.name)})},
 send_message:async a=>{try{await W.g.token()}catch(e){throw err(e.code==='auth'?'needs_reauth':'vorher_offline')}
  const an=[];for(const x of a.anh||[])an.push({name:x.name,u:new Uint8Array(await x.blob.arrayBuffer())});if(an.reduce((s,x)=>s+x.u.length,0)>3e6)throw err('zu_gross');
  await W.g.api(B+'/messages/send',{method:'POST',einmal:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({raw:mime(a,an)})});return {}}};
/* ---- Senden ---- */
const zeile=x=>String(x||'').replace(/[\r\n]+/g,' ').trim();
function betreff(t){t=zeile(t);if(/^[\x20-\x7e]*$/.test(t)&&t.length<60)return t;const R=[];let s='';for(const c of t){if(utf(s+c).length>42){R.push(s);s=''}s+=c}if(s)R.push(s);return R.map(x=>'=?UTF-8?B?'+b64(utf(x))+'?=').join('\r\n ')}
function mime(a,an){const adr=l=>(l||[]).map(zeile).filter(Boolean).join(',\r\n '),H=['To: '+adr(a.to)];if(a.bcc&&a.bcc.length)H.push('Bcc: '+adr(a.bcc));
 const um=u=>b64(u).replace(/.{76}/g,'$&\r\n'),T=['Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',um(utf(String(a.body||'').replace(/\r?\n/g,'\r\n')))];
 H.push('Subject: '+betreff(a.subject),'MIME-Version: 1.0');if(!an.length)H.push(...T);else{const g='schaloft'+Date.now()+Math.random().toString(36).slice(2);H.push('Content-Type: multipart/mixed; boundary="'+g+'"','','--'+g,...T);
  for(const x of an){const n=zeile(x.name).replace(/"/g,''),e=n.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^\x20-\x7e]/g,'_');const art=/\.jpe?g$/i.test(n)?'image/jpeg':/\.png$/i.test(n)?'image/png':'application/pdf';H.push('--'+g,'Content-Type: '+art+'; name="'+e+'"','Content-Transfer-Encoding: base64','Content-Disposition: attachment; filename="'+e+'"; filename*=UTF-8\'\''+encodeURIComponent(n).replace(/[\'()*]/g,c=>'%'+c.charCodeAt(0).toString(16)),'',um(x.u))}H.push('--'+g+'--','')}
 return b64(utf(H.join('\r\n'))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
W.mail=async(t,a)=>{if(!W.on||!W.gmail())throw err('server_not_connected');if(!T[t])throw err('not_in_manifest');
 try{const r=await T[t](a||{});if(W.gmAus){W.gmAus=false;zeig()}return {payload:r}}catch(e){if(e.code==='aus'){W.gmAus=true;zeig()}throw e}};
/* ---- Fotos und PDFs aus einer Mail. Kleine Bilder sind fast immer Logos aus der Signatur. ---- */
const istBild=x=>/^image\//.test(x.mime)||/\.(jpe?g|png|heic|heif|webp|gif)$/i.test(x.name),istPdf=x=>x.mime==='application/pdf'||/\.pdf$/i.test(x.name);
async function laden(msg){const L=AN.msg===msg?AN.L.filter(x=>istPdf(x)||istBild(x)&&x.size>=15000).slice(0,12):[],out=[];let bad=0;
 for(const x of L)try{const d=x.data||(await W.g.jget(B+'/messages/'+msg+'/attachments/'+x.id,{ms:120000})).data,b=new Blob([un(d)],{type:istPdf(x)?'application/pdf':/^image\//.test(x.mime)?x.mime:'image/jpeg'});
  let k=null;if(!istPdf(x))k=(await tkFread([new File([b],x.name,{type:b.type})])).L[0]||null;out.push(Object.assign({mail:1},k||{b,url:'',nm:x.name}))}catch(e){bad++}
 return {L:out,bad}}
W.mailAnh=laden;W.WARN='Achtung: Google konnte den Absender dieser Mail nicht bestätigen. Er könnte gefälscht sein. Frag im Zweifel telefonisch nach, bevor du antwortest oder etwas bezahlst.';
const schlecht=n=>n?' '+(n===1?'Ein Anhang konnte':n+' Anhänge konnten')+' nicht geladen werden, sieh in Gmail nach.':'';
const _drop=gmDrop;gmDrop=()=>{TKF.neu=TKF.neu.filter(x=>!x.mail);_drop();tkFneu()};
const _take=gmTake;gmTake=async id=>{await _take(id);const o=APP.cur,da=()=>GMX.src&&GMX.src.msg===id&&APP.cur===o;if(da()&&!W.mailEcht(id))webToast(W.WARN);if(!da()||AN.msg!==id||!AN.L.length)return;const b=$('tk-add');b.disabled=true;tkMsg('Anhänge der Mail werden geladen …');
 try{const r=await laden(id);if(!da()){tkMsg('');return}TKF.neu=TKF.neu.concat(r.L);tkFneu();tkMsg((r.L.length?tkAnz(r.L)+' aus der Mail übernommen. Mit ✕ entfernst du, was du nicht brauchst.':'')+schlecht(r.bad))}finally{b.disabled=false}};
const _note=gmNote;gmNote=async id=>{const m=(GMX.list||[]).find(x=>x.id===id),k=m&&gmTicket(m.thread);await _note(id);if(!k||!gmS().seen.includes(id)||AN.msg!==id||!AN.L.length)return;const ms=$('gm-msg').textContent;
 if(k.id!==APP.cur){gmMsg(ms+' Die Anhänge findest du in Gmail, das Ticket gehört zu einem anderen Objekt.');return}
 const o=cur();gmMsg(ms+' Anhänge werden geladen …');const r=await laden(id);let x='';if(r.L.length)try{x=' '+tkAnz(r.L)+' '+await tkFsave(o,k.t,r.L)+'.'}catch(e){r.bad+=r.L.length}if(PG==='tk'&&cur()===o)tkRender();gmMsg(ms+x+schlecht(r.bad))};
/* ---- Meldungen und Knöpfe ---- */
const TXT={server_not_connected:'Gmail ist auf diesem Gerät noch nicht verbunden. Klicke unter Einstellungen, „Google Drive und Geräte“ auf „Gmail verbinden“.',needs_reauth:'Die Google-Anmeldung ist abgelaufen. Melde dich neu an.',auth:'Die Google-Anmeldung ist abgelaufen. Melde dich neu an.',aus:'Die Gmail API ist in deinem Google-Projekt noch nicht aktiviert. Den Link dazu findest du unter Einstellungen, „Google Drive und Geräte“.',not_granted:'Google hat den Zugriff auf Gmail nicht erlaubt. Verbinde Gmail neu und setze dabei alle Haken.',rate_limited:'Gerade sind zu viele Abfragen unterwegs. Warte kurz und versuche es erneut.',offline:'Gmail ist gerade nicht erreichbar. Prüfe deine Internetverbindung und versuche es noch einmal.',vorher_offline:'Gerade offline.',zu_gross:'Der Anhang ist zu groß für den Versand aus der App. Nimm „In Gmail öffnen“ und häng ihn dort an.',adresse:'Gmail hat die Mail abgelehnt. Prüfe die E-Mail-Adresse.'};
gmErr=e=>TXT[e&&e.code]||'Gmail hat nicht geantwortet. Versuche es gleich noch einmal.';
rpaErr=e=>{const c=e&&e.code;return c&&TXT[c]&&c!=='offline'?TXT[c]+' Die Mail wurde nicht gesendet.':'Unklar, ob die Mail raus ist. Schau in Gmail unter „Gesendet“ nach, bevor du sie noch einmal sendest.'};
/* Abrechnung und Schreiben: das eben erstellte PDF an den Entwurf hängen und nach dem Senden in der Mieterakte vermerken */
let pdfs={};const _sb=saveBlob;saveBlob=async function(nm,b){if(window.__pdfStill&&/\.pdf$/i.test(String(nm)))pdfs[nm]=b;return _sb(nm,b)};
const _mx=mxSet;mxSet=function(h,M){(MX[h]||[]).forEach(m=>{if(m.anh)URL.revokeObjectURL(m.anh.url)});(M||[]).forEach(m=>{const b=m.pdf&&pdfs[m.pdf];if(!b)return;m.anh={name:m.pdf,blob:b,url:URL.createObjectURL(b)};m.send=true;const o=cur();
  m.done=an=>{const x=(o.akte||[]).slice().reverse().find(y=>y.name===m.pdf);if(x){x.mail={d:tdyISO(),an};save()}}});return _mx(h,M)};
const still=f=>async function(){pdfs={};window.__pdfStill=true;try{return await f.apply(this,arguments)}finally{window.__pdfStill=false;pdfs={}}};ltMail=still(ltMail);nkMail=still(nkMail);
const link=()=>'https://console.cloud.google.com/apis/library/gmail.googleapis.com?project='+((/^\d+/.exec((W.cfg()||{}).cid||'')||[''])[0]);
W.mailHtml=()=>!W.on?'<p class="note" style="margin-top:0">Verbinde zuerst Google Drive in den Einstellungen, danach geht es auch mit Gmail.</p>'
 :W.gmail()&&!W.gmAus?''
 :W.gmAus?`<div class="hint w"><b>Noch ein Schritt bei Google:</b> Öffne die Seite, klicke auf „Aktivieren“ und warte ein paar Minuten.<div class="nwb"><a class="lbtn" href="${link()}" target="_blank" rel="noopener noreferrer">Gmail API aktivieren</a></div></div>`
 :`<div class="hint w"><b>Gmail ist auf diesem Gerät noch nicht verbunden.</b><br>1. Aktiviere einmalig die Gmail API in deinem Google-Projekt.<br>2. Klicke auf „Gmail verbinden“ und setze bei Google alle Haken.<div class="nwb"><a class="lbtn" href="${link()}" target="_blank" rel="noopener noreferrer">1. Gmail API aktivieren</a><button type="button" class="p" data-web="gmon">2. Gmail verbinden</button></div></div>`;
function zeig(){const e=$('gm-con');if(!e)return;const h=W.mailHtml();if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}$('gm-get').parentElement.hidden=!(W.on&&W.gmail())}
const st=document.createElement('style');st.textContent='.tkf .tkd{display:flex;align-items:flex-end;box-sizing:border-box;width:136px;height:96px;padding:40px 10px 8px;border:1px solid var(--line,#c9d3e6);border-radius:8px;overflow:hidden;overflow-wrap:anywhere;font-size:13px;line-height:1.25}';document.head.append(st);
W.subs.push(zeig);W.ready.then(zeig);
})();

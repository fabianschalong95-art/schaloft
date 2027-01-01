/* SchaLoft Web: Mails bekannter Mieter werden von selbst zu Tickets, Antworten kommen in den Verlauf. Liest nur, in Gmail ändert sich nichts. */
(function(){
'use strict';
const W=window.WEB,ENC=window.__enc,MIN=60000;let last=0,wach=0,laeuft=false,meldung='';const spaeter=new Set();
/* Nur das Gerät arbeitet, das gerade benutzt wird. Sonst ändern zwei offene Geräte gleichzeitig die Daten. */
let aktiv=Date.now();['pointerdown','keydown','scroll'].forEach(n=>document.addEventListener(n,()=>{aktiv=Date.now()},{capture:true,passive:true}));
/* Nur die eingetragene Adresse zählt, kein Name. Dieselbe Adresse in mehreren Wohnungen: Ticket fürs ganze Haus. */
function mieter(){const M=new Map();APP.order.forEach(id=>APP.objs[id].units.forEach((u,i)=>rpaMails(u.email).filter(rpaMailOk).forEach(a=>{a=a.toLowerCase();if(!/^[a-z0-9._%+'-]+@[a-z0-9.-]+$/.test(a))return;const x=M.get(a);if(!x)M.set(a,{id,unit:String(i)});else if(x.id===id){if(x.unit!==String(i))x.unit='haus'}else x.id=null})));return M}
const an=()=>!(APP.gm&&APP.gm.auto&&APP.gm.auto.on===false);
const frei=()=>{const a=document.activeElement;return W.on&&W.gmail()&&!W.gmAus&&FD&&FD.fs&&!ENC.zu()&&document.visibilityState==='visible'&&Date.now()-aktiv<10*MIN&&navigator.onLine&&cState==='ok'&&W.last>0&&!(window.__stDirty&&window.__stDirty())&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!['checkbox','file','button'].includes(a.type))&&!GMX.busy&&!$('tk-add').disabled};
const gleich=async()=>{const m=await W.data.meta();return !!m&&m.updated===APP.updated};
async function hole(){if(!await gleich()){await cCheck();if(!await gleich())return -1}const M=mieter(),g=gmS();if(!g.auto){g.auto={on:true,ab:Date.now()};g.on=true;save();stRebase();return 0}
 const A=[...M].filter(x=>x[1].id).map(x=>x[0]);if(!A.length)return 0;const ab=Math.max(g.auto.ab||0,Date.now()-30*864e5);let n=0;
 for(let k=0;k<A.length;k+=20){const d=gmData({payload:await W.mail('search_threads',{query:'after:'+Math.floor(ab/1000)+' {'+A.slice(k,k+20).map(a=>'from:'+a).join(' ')+'}',pageSize:50}).then(r=>r.payload)});
  for(const t of (d.threads||[]).slice().reverse())for(const m of t.messages||[]){const a=String(m.sender||'').toLowerCase(),w=M.get(a),L=m.labelIds||[];
   if(!w||!w.id||Date.parse(m.date)<ab||gmS().seen.includes(m.id)||spaeter.has(m.id)||L.includes('SPAM')||L.includes('SENT')&&!L.includes('INBOX')||GMX.src&&GMX.src.msg===m.id)continue;
   const r=await eine(Object.assign({},m,{thread:t.id,url:gmUrl(t.viewUrl)}),w);if(r<0)return n||-1;n+=r}}
 return n}
async function eine(m,w){const f=(await W.mail('get_message',{messageId:m.id})).payload;if(f.auto){spaeter.add(m.id);return 0}
 const an=await W.mailAnh(m.id),tx=gmText(f.plaintextBody),sub=String(f.subject||'').replace(/^((re|aw|fw|fwd|wg|antwort):\s*)+/i,'').trim(),nm=gmName(m);
 /* Direkt vor dem Eintragen noch einmal prüfen: gleicher Stand wie in Drive, niemand tippt gerade */
 if(!await gleich()||!frei_()||gmS().seen.includes(m.id))return -1;
 const k=gmTicket(m.thread),o=APP.objs[k?k.id:w.id];if(!o)return 0;let t;const rest=an.bad?(an.bad===1?'Ein Anhang konnte':an.bad+' Anhänge konnten')+' nicht geladen werden, sieh in Gmail nach.':'';
 const fa=f.echt===false;if(k){t=k.t;tkLog(t,'Mail von '+nm+' vom '+deDate(gmDay(m))+':\n'+(tx||'(kein Text)'));if(!tkOpen(t))tkSetSt(t,'offen');if(!t.neu)t.neu='a'}
 else{const L=tkL(o),nr=o.tkNr=Math.max(o.tkNr||0,...L.map(x=>x.nr||0))+1;t={id:uid('t'),nr,titel:(sub||tx.split('\n')[0]||'Mail von '+nm).slice(0,150),art:TKART[0],unit:w.unit,von:nm===m.sender?nm:nm+' ('+m.sender+')',date:gmDay(m),bis:'',prio:'normal',text:tx,status:'offen',done:'',log:[{d:tdyISO(),t:'Ticket automatisch aus Mail angelegt'}],mail:{thread:m.thread,msg:m.id,url:m.url},neu:'t'};L.push(t)}
 if(fa){tkLog(t,W.WARN);t.fa=1}else delete t.fa;if(rest)tkLog(t,rest);gmSeen(m.id);save();if(an.L.length)try{await tkFsave(o,t,an.L)}catch(e){tkLog(t,'Die Anhänge der Mail konnten nicht abgelegt werden, sieh in Gmail nach.');save()}
 stRebase();await cCheck();return 1}
const frei_=()=>{const b=GMX.busy;GMX.busy=false;try{return frei()}finally{GMX.busy=b}};
async function los(hand){if(laeuft||!an()||!frei())return;laeuft=true;last=Date.now();GMX.busy=true;meldung='';let n=0;
 try{n=await hole();if(n<0)last=Date.now()-4.5*MIN}catch(e){console.warn(e);meldung=gmErr(e)}finally{GMX.busy=false;laeuft=false}
 if(n>0){gmDraw();if(PG==='start')dashRender();else if(PG==='tk')tkRender();webToast(n===1?'Eine neue Meldung von einem Mieter.':n+' neue Meldungen von Mietern.')}box()}
setInterval(()=>{if(Date.now()-last>5*MIN||wach&&Date.now()-last>MIN){wach=0;los()}},4000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){wach=1;aktiv=Date.now()}});
/* ---- Startseite ---- */
const N=document.createElement('div');N.id='am-neu';$('s-hints').after(N);
const neue=()=>APP.order.flatMap(id=>tkL(APP.objs[id]).filter(t=>t.neu&&tkOpen(t)).map(t=>({id,o:APP.objs[id],t}))).sort((a,b)=>String(b.t.date).localeCompare(String(a.t.date)));
function zeig(){const L=neue();N.innerHTML=!L.length?'':`<section><h2>${L.length===1?'1 neue Meldung':L.length+' neue Meldungen'} von Mietern</h2>${L.map(({id,o,t})=>`<div class="gmr" data-amid="${esc(t.id)}" data-amo="${esc(id)}"><b>${esc(t.titel)}</b><small>${esc([t.neu==='a'?'Antwort zu Ticket '+t.nr:'Ticket '+t.nr,APP.order.length>1?o.name:'',tkUn(o,t),t.von,deDate(t.date)].filter(Boolean).join(' · '))}${(t.fotos||[]).length?' · '+(t.fotos.length===1?'1 Anhang':t.fotos.length+' Anhänge'):''}</small>${t.fa?`<div class="hint w">${esc(W.WARN)}</div>`:''}<p>${esc((t.neu==='a'?((t.log||[]).filter(x=>/^Mail von /.test(x.t)).slice(-1)[0]||{t:''}).t.replace(/^[^\n]*\n/,''):t.text).slice(0,200))}</p><div class="nwb"><button type="button" class="p" data-am="auf">Ansehen</button>${t.neu==='a'?'<button type="button" data-am="ok">Gesehen</button>':'<button type="button" data-am="weg">Kein Ticket</button>'}</div></div>`).join('')}</section>`}
const _d=dashRender;dashRender=function(){const r=_d.apply(this,arguments);try{zeig()}catch(e){console.warn(e)}return r};
const _t=tkShow;tkShow=function(i){const t=tkL(cur())[i];if(t&&t.neu){delete t.neu;save()}return _t.apply(this,arguments)};
document.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('[data-am]'):null;if(!b)return;const z=b.closest('[data-amid]'),o=APP.objs[z.dataset.amo],i=o?tkL(o).findIndex(t=>t.id===z.dataset.amid):-1;if(i<0){zeig();return}const t=o.tickets[i],a=b.dataset.am;
 if(a==='auf'){if(APP.cur!==z.dataset.amo)switchObj(z.dataset.amo);go('tk');tkShow(i)}
 else if(a==='ok'){delete t.neu;save();dashRender()}
 else confirm2(b,'Sicher? Nochmal klicken',()=>{const j=o.tickets.indexOf(t);if(j<0)return;o.tickets.splice(j,1);if(APP.cur===z.dataset.amo)akkDel('k',j);save();(t.fotos||[]).forEach(f=>{if(f.disk&&FD&&FD.fs)FD.fs.rm(f.pfad).catch(()=>{})});dashRender();webToast('Entfernt. Die Mail liegt weiter in Gmail.')})});
/* ---- Schalter auf der Seite „Tickets“ ---- */
const B=document.createElement('div');B.id='am-box';B.style.marginTop='12px';$('gm-msg').after(B);
function box(){B.hidden=!(W.on&&W.gmail());if(B.hidden)return;const n=[...mieter().values()].filter(x=>x.id).length;const h=`<label style="display:flex;gap:8px;align-items:center;color:var(--tx);font-size:14px"><input type="checkbox" id="am-on"${an()?' checked':''} style="width:auto;min-width:0">Mails meiner Mieter automatisch als Ticket anlegen</label><p class="note">${!an()?'Ausgeschaltet.':n?`Gilt für ${n===1?'eine Mailadresse':n+' Mailadressen'} aus deinen Stammdaten. Die App schaut beim Öffnen und danach alle 5 Minuten nach.`:'Trage bei deinen Mietern in den Stammdaten die E-Mail ein, sonst erkennt die App sie nicht.'}${meldung?' '+esc(meldung):''}</p>`;if(B.dataset.h!==h){B.dataset.h=h;B.innerHTML=h}}
document.addEventListener('change',e=>{if(!e.target||e.target.id!=='am-on')return;const g=gmS(),v=e.target.checked;g.auto={on:v,ab:Date.now()};save();box()});
const _r=RENDER.tk;RENDER.tk=function(){const r=_r.apply(this,arguments);box();return r};W.subs.push(box);
W.mieterpost=()=>{last=0;return los()};
})();

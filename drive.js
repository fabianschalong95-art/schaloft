/* SchaLoft Web: Anmeldung bei Google, Dateiablage und Datenabgleich in Google Drive.
   Wird vor der App geladen und stellt ihr die Schnittstelle bereit, die sie aus Claude kennt (window.claude.use). */
(function(){
'use strict';
const CFG='web_cfg',TOK='web_tok',PK='web_pkce',ROOT='SchaLoft',SCOPE='https://www.googleapis.com/auth/drive.file',GSC=['https://www.googleapis.com/auth/gmail.readonly','https://www.googleapis.com/auth/gmail.send'];
const U=Object.assign({auth:'https://accounts.google.com/o/oauth2/v2/auth',token:'https://oauth2.googleapis.com/token',api:'https://www.googleapis.com/drive/v3',up:'https://www.googleapis.com/upload/drive/v3',gmail:'https://gmail.googleapis.com/gmail/v1/users/me'},window.__WEB_URLS||{});
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},wr=(k,v)=>{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))};
const err=(code,msg)=>{const e=new Error(msg||code);e.code=code;return e};
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const redir=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const W=window.WEB={state:'none',note:'',pending:0,last:0,on:false,cfg:()=>rd(CFG),redir,subs:[],emit(){this.subs.forEach(f=>{try{f()}catch(e){}})}};
const setState=(s,n)=>{W.state=s;W.note=n||'';W.emit()};

/* ---- Einrichtung und Anmeldung ---- */
/* Gmail nur, wenn es auf diesem Gerät ausdrücklich verbunden wurde (web_gm) */
W.gmail=()=>{const t=rd(TOK);return !!(t&&t.sc&&GSC.every(x=>t.sc.includes(x)))};
W.gmailAn=()=>{wr('web_gm',1);return W.login()};
W.gmailAus=async()=>{wr('web_gm',null);await weg();return W.login()};
W.setCfg=(cid,sec)=>{cid=String(cid||'').trim();sec=String(sec||'').trim();if(!/^[\w-]+\.apps\.googleusercontent\.com$/.test(cid))throw err('cfg','Die Client-ID endet auf „.apps.googleusercontent.com“. Kopiere sie bitte vollständig.');if(sec.length<10)throw err('cfg','Das Clientschlüssel-Feld ist leer oder unvollständig.');wr(CFG,{cid,sec})};
W.pairLink=()=>{const c=rd(CFG);return c?redir()+'#koppeln='+btoa(JSON.stringify([c.cid,c.sec])).replace(/=+$/,''):''};
W.pairRead=t=>{const m=String(t||'').match(/koppeln=([A-Za-z0-9+/]+)/);if(!m)throw err('cfg','Das ist kein Kopplungslink aus SchaLoft.');let a;try{a=JSON.parse(atob(m[1]))}catch(e){throw err('cfg','Der Kopplungslink ist unvollständig.')}W.setCfg(a[0],a[1])};
W.login=async()=>{const c=rd(CFG);if(!c)throw err('cfg','Bitte zuerst die Zugangsdaten eintragen.');
 const v=b64u(crypto.getRandomValues(new Uint8Array(48))),st=b64u(crypto.getRandomValues(new Uint8Array(16))),ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
 wr(PK,{v,st,t:Date.now()});
 location.assign(U.auth+'?'+new URLSearchParams({client_id:c.cid,redirect_uri:redir(),response_type:'code',scope:[SCOPE].concat(rd('web_gm')?GSC:[]).join(' '),access_type:'offline',prompt:'consent',state:st,code_challenge:ch,code_challenge_method:'S256'}))};
async function tokReq(p){const c=rd(CFG);if(!c)throw err('auth');let r;try{r=await fetch(U.token,{method:'POST',body:new URLSearchParams(Object.assign({client_id:c.cid,client_secret:c.sec},p))})}catch(e){throw err('offline')}
 let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw err(r.status>=500||r.status===429?'offline':'auth',j.error_description||j.error||'HTTP '+r.status);return j}
/* Rückkehr von Google: Code gegen Schlüssel tauschen */
async function back(){const q=new URLSearchParams(location.search);if(!q.has('code')&&!q.has('error'))return;const p=rd(PK);wr(PK,null);history.replaceState(null,'',redir()+'#backup');
 if(q.has('error')){W.loginErr='Die Anmeldung bei Google wurde abgebrochen.';return}
 if(!p||p.st!==q.get('state')){W.loginErr='Die Anmeldung passt nicht zu dieser App. Bitte starte sie noch einmal.';return}
 try{const j=await tokReq({grant_type:'authorization_code',code:q.get('code'),code_verifier:p.v,redirect_uri:redir()});
  if(!String(j.scope||'').split(' ').includes(SCOPE)){W.loginErr='Der Haken für Google Drive hat gefehlt. Melde dich noch einmal an und setze ihn.';return}
  const sc=GSC.filter(x=>String(j.scope).split(' ').includes(x));if(rd('web_gm')&&sc.length<GSC.length){wr('web_gm',null);W.loginErr='Google Drive ist verbunden, für Gmail fehlte aber ein Haken. Klicke noch einmal auf „Gmail verbinden“ und setze alle Haken.'}
  if(!j.refresh_token&&!(rd(TOK)||{}).rt){W.loginErr='Google hat keinen dauerhaften Zugang geschickt. Bitte melde dich noch einmal an.';return}
  wr(TOK,{sc,rt:j.refresh_token||rd(TOK).rt,at:j.access_token,exp:Date.now()+(j.expires_in-90)*1000});W.loginOk=true}
 catch(e){W.loginErr=e.code==='offline'?'Google war nicht erreichbar. Bitte versuche es noch einmal.':'Google hat die Zugangsdaten abgelehnt ('+e.message+'). Prüfe Client-ID und Clientschlüssel.'}}
let ref=null;
async function token(force){const t=rd(TOK);if(!t)throw err('auth');if(!force&&t.at&&t.exp>Date.now())return t.at;
 if(!ref)ref=tokReq({grant_type:'refresh_token',refresh_token:t.rt}).then(j=>{wr(TOK,{sc:t.sc,rt:j.refresh_token||t.rt,at:j.access_token,exp:Date.now()+(j.expires_in-90)*1000});return j.access_token}).finally(()=>{ref=null});
 return ref}
const weg=async()=>{const t=rd(TOK);wr(TOK,null);if(t)try{await fetch('https://oauth2.googleapis.com/revoke',{method:'POST',body:new URLSearchParams({token:t.rt})})}catch(e){}};
W.logout=async()=>{if(W.gerAus)await W.gerAus();wr('web_gm',null);wr(TOK,null);location.reload()};

/* ---- Zugriff auf die Drive-Schnittstelle ---- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function api(url,o){o=o||{};let forced=false;for(let n=0;;n++){let r;const at=await token();
  try{r=await fetch(url,{method:o.method||'GET',headers:Object.assign({Authorization:'Bearer '+at},o.headers||{}),body:o.body,signal:AbortSignal.timeout(o.ms||45000)})}catch(e){throw err('offline')}
  if(r.ok||r.status===308)return r;let j={};try{j=await r.json()}catch(e){}const why=((((j.error||{}).errors||[])[0])||{}).reason||'',msg=(j.error||{}).message||'HTTP '+r.status;
  if(r.status===401&&!forced){forced=true;await token(true);continue}
  if((r.status===429||r.status>=500||/rateLimit/i.test(why))&&n<3&&!(o.einmal&&r.status>=500)){await wait(600*Math.pow(2,n)+Math.random()*300);continue}
  if(url.startsWith(U.gmail)&&r.status<500&&r.status!==401)throw err(/accessNotConfigured/.test(why)||/has not been used in project|is disabled/.test(msg)?'aus':r.status===429||/rateLimit|quota/i.test(why)?'rate_limited':r.status===403?'not_granted':r.status===400?'adresse':'http',msg);
  throw err(r.status===401?'auth':r.status===429||r.status>=500?'offline':/storageQuota/i.test(why)?'voll':r.status===409?'doppelt':r.status===404?'weg':'http',msg)}}
const jget=async(u,o)=>(await api(u,o)).json();W.g={api,jget,token,gmail:U.gmail};
const F='id,name,mimeType,parents,size,modifiedTime,createdTime,webViewLink,appProperties',DIR='application/vnd.google-apps.folder';
const jpost=(u,b,m)=>jget(u,{method:m||'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
async function send(id,meta,data,mime){const m=id?'PATCH':'POST',u=U.up+'/files'+(id?'/'+id:'');
 if(data.byteLength<4e6){const b='x'+Math.random().toString(36).slice(2)+Date.now(),body=new Blob(['--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+b+'\r\nContent-Type: '+mime+'\r\n\r\n',data,'\r\n--'+b+'--']);
  return jget(u+'?uploadType=multipart&fields='+F,{method:m,headers:{'Content-Type':'multipart/related; boundary='+b},body,ms:180000})}
 const r=await api(u+'?uploadType=resumable&fields='+F,{method:m,headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':mime},body:JSON.stringify(meta)});
 return jget(r.headers.get('Location'),{method:'PUT',headers:{'Content-Type':mime},body:data,ms:600000})}

/* ---- Zwischenspeicher auf dem Gerät: Warteschlange und Dateiverzeichnis ---- */
let _db=null;const idb=()=>_db||(_db=new Promise((ok,no)=>{const r=indexedDB.open('schaloft_web',1);r.onupgradeneeded=()=>{r.result.createObjectStore('out',{keyPath:'n',autoIncrement:true});r.result.createObjectStore('kv')};r.onsuccess=()=>ok(r.result);r.onerror=()=>{_db=null;no(r.error)}}));
const tx=async(s,m,f)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||new Error('idb'))})};
let OUT=[];const outLoad=async()=>{OUT=(await tx('out','readonly',s=>s.getAll())).map(x=>({n:x.n,path:x.path,dir:x.dir,size:x.data?x.data.byteLength:0,t:x.t,tries:x.tries||0}));W.pending=OUT.filter(x=>!x.dir&&!over(x.path)).length;W.emit()};
let IX=null,ixT=0,ixP=null;
function build(files){const by=new Map(),kids=new Map();files.sort((a,b)=>String(a.createdTime).localeCompare(String(b.createdTime)));let root=null;
 for(const f of files){by.set(f.id,f);if((f.appProperties||{}).schaloft==='root'&&!root)root=f.id}
 for(const f of files){const p=(f.parents||[])[0];if(!p)continue;if(!kids.has(p))kids.set(p,new Map());const k=kids.get(p),alt=k.get(f.name);if(!(alt&&f.mimeType===DIR))k.set(f.name,f.id)}
 return {by,kids,root}}
let ixS=0;const ixSave=()=>{clearTimeout(ixS);ixS=setTimeout(()=>{if(IX)tx('kv','readwrite',s=>s.put([...IX.by.values()],'ix')).catch(()=>{})},400)};
const ixAdd=f=>{if(!f.createdTime)f.createdTime=new Date().toISOString();IX=build([...IX.by.values()].filter(x=>x.id!==f.id).concat(f));ixSave()};
async function index(max){if(IX&&Date.now()-ixT<(max===undefined?300000:max))return IX;if(ixP)return ixP;
 ixP=(async()=>{try{const L=[];let pt='';do{const j=await jget(U.api+'/files?'+new URLSearchParams(Object.assign({q:'trashed=false',spaces:'drive',pageSize:'1000',fields:'nextPageToken,files('+F+')'},pt?{pageToken:pt}:{})));L.push(...j.files);pt=j.nextPageToken||''}while(pt);IX=build(L);ixT=Date.now();ixSave();return IX}
  catch(e){if(IX&&e.code==='offline')return IX;if(e.code==='offline'){const s=await tx('kv','readonly',s=>s.get('ix')).catch(()=>null);if(s){IX=build(s);return IX}}throw e}finally{ixP=null}})();return ixP}
async function rootId(){const x=await index();if(x.root)return x.root;const f=await jpost(U.api+'/files?fields='+F,{name:ROOT,mimeType:DIR,parents:['root'],appProperties:{schaloft:'root'}});ixAdd(f);return f.id}
/* Pfade: „~/SchaLoft/Haus/…“. Alte Pfade vom PC („G:\…\Haus\…“) werden ab dem Objektordner wiedergefunden. */
const known=()=>{const S=new Set(['Steuer','Backup']);if(IX&&IX.root)for(const [n,id] of IX.kids.get(IX.root)||[])if(IX.by.get(id).mimeType===DIR)S.add(n);OUT.forEach(o=>S.add(o.path.split('/')[0]));return S};
function segs(p){const a=String(p||'').replace(/\\/g,'/').split('/').filter(x=>x&&x!=='.');if(a[0]==='~'&&a[1]===ROOT)return a.slice(2);const K=known(),i=a.findIndex(x=>K.has(x));return i>=0?a.slice(i):a}
function find(s){if(!IX||!IX.root)return null;let id=IX.root;for(const n of s){const k=IX.kids.get(id);id=k&&k.get(n);if(!id)return null}return IX.by.get(id)}
const outOf=s=>{const p=s.join('/');return OUT.filter(o=>o.path===p).pop()};
async function look(p){await index().catch(e=>{if(e.code!=='offline'&&e.code!=='auth')throw e});return find(segs(p))}
async function ensure(s){let id=await rootId();for(const n of s){const k=IX.kids.get(id),h=k&&k.get(n);if(h&&IX.by.get(h).mimeType===DIR){id=h;continue}const f=await jpost(U.api+'/files?fields='+F,{name:n,mimeType:DIR,parents:[id]});ixAdd(f);id=f.id}return id}
const MT={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',heic:'image/heic',json:'application/json',txt:'text/plain',csv:'text/csv',ics:'text/calendar',zip:'application/zip',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
const mimeOf=n=>MT[(String(n).split('.').pop()||'').toLowerCase()]||'application/octet-stream';
const over=p=>/(^|\/)Backup\//.test(p);
/* Warteschlange abarbeiten. Die Datei-Kennung wird vorher geholt und gemerkt, damit ein Abbruch keine Doppel erzeugt. */
let fl=null,again=false;
W.flush=()=>{if(!W.on)return Promise.resolve();if(fl){again=true;return fl}fl=(async()=>{const go=async()=>{await outLoad();for(const o of OUT.slice()){const x=await tx('out','readonly',s=>s.get(o.n));if(!x)continue;
   try{const s=x.path.split('/');if(x.dir)await ensure(s);else{const nm=s.pop(),dir=await ensure(s),ex=over(x.path)?find(x.path.split('/')):null;let f;
     if(ex)f=await send(ex.id,{},x.data,mimeOf(nm));
     else{if(!x.id){x.id=(await jget(U.api+'/files/generateIds?count=1&space=drive&type=files')).ids[0];await tx('out','readwrite',q=>q.put(x))}
      try{f=await send(null,{id:x.id,name:nm,parents:[dir]},x.data,mimeOf(nm))}catch(e){if(e.code!=='doppelt')throw e;f=await jget(U.api+'/files/'+x.id+'?fields='+F)}}
     ixAdd(f)}
    const now=await tx('out','readonly',q=>q.get(o.n));if(now&&now.t===x.t)await tx('out','readwrite',q=>q.delete(o.n))}
   catch(e){if(['offline','auth','voll'].includes(e.code))throw e;if(e.code==='weg'){ixT=0;await index(0)}x.tries=(x.tries||0)+1;await tx('out','readwrite',q=>q.put(x));W.upErr=e.message}}
   await outLoad()};
  try{do{again=false;if(navigator.locks)await navigator.locks.request('web-out',go);else await go()}while(again);W.upErr=OUT.length?W.upErr:'';if(['offline','auth','voll'].includes(W.state))setState('ok')}
  catch(e){W.fail(e)}finally{fl=null;W.emit()}})();return fl};
W.fail=e=>{const c=e&&e.code;setState(c==='offline'||c==='auth'||c==='voll'?c:'fehler',c==='offline'||c==='auth'||c==='voll'?'':String(e&&e.message||e).slice(0,140))};
async function put(path,data,dir){const p=segs(path).join('/');if(!p)return;if(dir&&(find(p.split('/'))||outOf(p.split('/'))))return;
 if(!dir&&over(p)){const o=outOf(p.split('/'));if(o){const x=await tx('out','readonly',s=>s.get(o.n));if(x){x.data=data;x.t=Date.now()+Math.random();await tx('out','readwrite',s=>s.put(x));W.flush();return}}}
 await tx('out','readwrite',s=>s.add({path:p,data:dir?null:data,dir:!!dir,t:Date.now()+Math.random()}));await outLoad();W.flush()}
const buf=async d=>{if(d instanceof Blob)return d.arrayBuffer();if(d instanceof ArrayBuffer)return d;return d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength)};
const fs={
 mkdir:async p=>{await look(p);await put(p,null,true)},
 exists:async p=>{const f=await look(p),s=segs(p),q=s.join('/');return !!f||!s.length||OUT.some(o=>o.path===q||o.path.startsWith(q+'/'))},
 writeFile:async(p,d)=>{await look(p);await put(p,await buf(d))},
 readdir:async p=>{const f=segs(p).length?await look(p):(await index(),IX.by.get(IX.root)),q=segs(p).join('/'),M=new Map();if(f)for(const [n,id] of IX.kids.get(f.id)||[]){const d=IX.by.get(id).mimeType===DIR;M.set(n,{name:n,isDirectory:d,isFile:!d})}
  OUT.forEach(o=>{if(q&&!o.path.startsWith(q+'/'))return;const r=(q?o.path.slice(q.length+1):o.path).split('/');if(!M.has(r[0])){const d=r.length>1||!!o.dir;M.set(r[0],{name:r[0],isDirectory:d,isFile:!d})}});return [...M.values()]},
 stat:async p=>{const f=await look(p),o=outOf(segs(p));if(o)return {size:o.size,mtimeMs:o.t};if(!f)throw err('ENOENT');return {size:Number(f.size||0),mtimeMs:Date.parse(f.modifiedTime)}},
 readFile:async(p,enc)=>{const f=await look(p),o=outOf(segs(p));let b;if(o)b=(await tx('out','readonly',s=>s.get(o.n))).data;else{if(!f)throw err('ENOENT');b=await (await api(U.api+'/files/'+f.id+'?alt=media',{ms:180000})).arrayBuffer()}return enc?new TextDecoder().decode(b):new Uint8Array(b)},
 rm:async p=>{const o=outOf(segs(p));if(o){await tx('out','readwrite',s=>s.delete(o.n));await outLoad()}const f=await look(p);if(!f){if(o)return;throw err('ENOENT')}await jpost(U.api+'/files/'+f.id+'?fields=id',{trashed:true},'PATCH');IX=build([...IX.by.values()].filter(x=>x.id!==f.id));ixSave()},
 realpath:async p=>p};
/* Fenster sofort öffnen, sonst blockiert es der Browser */
async function openDrive(p){const w=window.open('about:blank','_blank');try{const o=outOf(segs(p));let u;if(o&&!o.dir){const x=await tx('out','readonly',s=>s.get(o.n));u=URL.createObjectURL(new Blob([x.data],{type:mimeOf(x.path)}))}
  else{let f=await look(p);if(!f){await index(0);f=find(segs(p))}if(!f)throw err('ENOENT','Die Datei wurde im Ordner „SchaLoft“ in Google Drive nicht gefunden.');u=f.webViewLink}
  if(w){try{w.opener=null}catch(e){}w.location.href=u}else location.href=u}catch(e){if(w)w.close();const m=document.getElementById('web-toast');if(window.webToast)window.webToast(e.message==='ENOENT'||e.code==='ENOENT'?e.message:'Das ließ sich gerade nicht öffnen. Bist du online?');throw e}}
const FDx={fs,shell:{showItemInFolder:openDrive,openPath:openDrive,trashItem:p=>fs.rm(p)},permissions:{state:async()=>'granted',request:async()=>({'full-access':'granted'}),manage:async()=>{}}};

/* ---- Datenstand: eine Datei „SchaLoft_Daten.json“, lesbar wie jede Sicherung ---- */
const DN='SchaLoft_Daten.json';let dId=null;
async function dFind(){const j=await jget(U.api+'/files?'+new URLSearchParams({q:"trashed=false and appProperties has { key='schaloft' and value='daten' }",orderBy:'createdTime',spaces:'drive',pageSize:'5',fields:'files('+F+')'}));const f=j.files[0]||null;dId=f?f.id:null;return f}
W.data={
 meta:async()=>{let f;if(dId){try{f=await jget(U.api+'/files/'+dId+'?fields='+F+',trashed');if(f.trashed)f=await dFind()}catch(e){if(e.code!=='weg')throw e;f=await dFind()}}else f=await dFind();return f?{updated:Number((f.appProperties||{}).updated)||0,geraet:(f.appProperties||{}).geraet||''}:null},
 load:async()=>{if(!dId)await dFind();if(!dId)throw err('weg');return (await api(U.api+'/files/'+dId+'?alt=media',{ms:180000})).json()},
 save:async(text,updated)=>{const d=new TextEncoder().encode(text).buffer,ap={schaloft:'daten',updated:String(updated),geraet:/iPhone|Android.*Mobile/.test(navigator.userAgent)?'Handy':/iPad|Android/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform))?'Tablet':'PC'};
  const f=await send(dId,dId?{appProperties:ap}:{name:DN,parents:[await rootId()],appProperties:ap},d,'application/json');dId=f.id}};
W.fs=fs;W.gerOrdner=()=>ensure(['Backup','Geraete']);W.reindex=()=>index(0);

/* ---- Ersatz für die Claude-Umgebung ---- */
const listBk=async()=>{await index(0);const L=[];for(const f of IX.by.values())if(/^Hausverwaltung_(Backup|Auto)/.test(f.name))L.push({id:f.id,title:f.name,modifiedTime:f.modifiedTime,viewUrl:f.webViewLink});return L.sort((a,b)=>String(b.modifiedTime).localeCompare(String(a.modifiedTime)))};
const mcp={callTool:async(s,t,a)=>{if(s==='Gmail')return W.mail(t,a);if(s!=='Google Drive'||!W.on)throw err('server_not_connected');
 if(t==='search_files')return {payload:{files:(await listBk()).slice(0,a.pageSize||20)}};
 if(t==='create_file'){const dir=await ensure(['Backup']),f=await send(null,{name:a.title,parents:[dir]},new TextEncoder().encode(a.textContent).buffer,'application/json');ixAdd(f);return {payload:{id:f.id}}}
 if(t==='download_file_content')return {payload:await (await api(U.api+'/files/'+a.fileId+'?alt=media',{ms:180000})).text()};
 if(t==='trash_file'){await jpost(U.api+'/files/'+a.fileId+'?fields=id',{trashed:true},'PATCH');ixT=0;return {payload:{}}}
 throw err('unbekannt')}};
/* Lesbare Altstände nach dem Einschalten der Verschlüsselung ersetzen, auch ältere Fassungen in Drive */
const altWeg=async id=>{const j=await jget(U.api+'/files/'+id+'/revisions?pageSize=1000&fields=revisions(id)');for(const r of (j.revisions||[]).slice(0,-1))await api(U.api+'/files/'+id+'/revisions/'+r.id,{method:'DELETE'})};
W.umschluesseln=async f=>{let n=0,bad=0;await W.flush();await index(0);if(!dId)await dFind();if(dId)try{await altWeg(dId)}catch(e){bad++}
 for(const x of [...IX.by.values()])if(/^(Hausverwaltung_(Backup|Auto|Sicherheitskopie)|Konflikt_).*\.json$/.test(x.name))try{const t=await (await api(U.api+'/files/'+x.id+'?alt=media',{ms:180000})).text(),neu=await f(t);if(neu){ixAdd(await send(x.id,{},new TextEncoder().encode(neu).buffer,'application/json'));n++}await altWeg(x.id)}catch(e){bad++}
 return {n,bad}};
/* Verschlüsselter Bestand? Dann darf die App vor der Anmeldung nichts speichern. */
try{const r=localStorage.getItem('app1')||'',L=rd('lock1');if(r.startsWith('{"hvEnc":2')){window.__encGuard=true;if(!L||!L.enc){wr('lock1',Object.assign({min:10},JSON.parse(r).head));document.documentElement.classList.add('locked')}}else if(L&&L.enc)window.__encGuard=true}catch(e){window.__encGuard=true}
window.claude={use:async n=>{await W.ready;return n==='desktop'?(W.on?FDx:null):n==='mcp'?mcp:null}};
if(/^#koppeln=/.test(location.hash)){try{W.pairRead(location.hash);W.paired=true}catch(e){W.loginErr=e.message}history.replaceState(null,'',redir()+'#backup')}
W.ready=back().then(async()=>{W.on=!!(rd(CFG)&&rd(TOK));W.state=W.on?'ok':'none';if(W.on){try{const s=await tx('kv','readonly',s=>s.get('ix'));if(s&&!IX)IX=build(s);await outLoad()}catch(e){}}W.emit()});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
})();

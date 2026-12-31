/* SchaLoft Web: Anmeldung mit Benutzername und Passwort. Baut auf der App-Sperre auf und gilt für alle verbundenen Geräte.
   Gespeichert wird nur ein Prüfwert (PBKDF2, SHA-256, 600.000 Durchläufe, eigener Zufallswert), nie das Passwort. */
(function(){
'use strict';
const IT=600000,FK='lock_f',nu=s=>String(s||'').trim().toLowerCase();
const h=async(t,salt)=>{const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(t),'PBKDF2',false,['deriveBits']);return [...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(salt),iterations:IT},k,256))].map(x=>x.toString(16).padStart(2,'0')).join('')};
const chk=async(L,p)=>(L.it?await h(p,L.salt):await lkHash(p,L.salt))===L.hash,chkR=async(L,c)=>(L.it?await h(c,L.salt+'r'):await lkHash(c,L.salt+'r'))===L.rhash;
const fg=()=>{try{return JSON.parse(localStorage.getItem(FK))||{f:0,u:0}}catch(e){return {f:0,u:0}}},fp=v=>{try{if(v)localStorage.setItem(FK,JSON.stringify(v));else localStorage.removeItem(FK)}catch(e){}};
/* Fehlversuche zählen, auch über ein Neuladen hinweg. Die Wartezeit wächst. */
function warte(el){const s=Math.ceil((fg().u-Date.now())/1000);if(s>0){$(el).textContent='Zu viele Versuche. Bitte '+s+' Sekunden warten.';return true}return false}
function fehl(el,t){const x=fg();x.f++;if(x.f%5===0)x.u=Date.now()+30000*Math.pow(2,Math.min(x.f/5-1,5));fp(x);if(!warte(el))$(el).textContent=t}
const teile=L=>{lkPut(L.off?null:L);const c=Object.assign({},L);delete c.min;APP.login=c;save()};
const alle=()=>{const L=lkGet();$('lk-user').style.display=L&&!L.user?'none':'';$('lk-txt').textContent=L&&!L.user?'Die App ist gesperrt.':'Bitte melde dich an.'};
const auf=()=>{fp(null);lkUnlockUI()};
let busy=false;const einmal=f=>async()=>{if(busy)return;busy=true;try{await f()}finally{busy=false}};
lkTry=einmal(async()=>{const L=lkGet();if(!L){auf();return}if(warte('lk-err'))return;$('lk-err').textContent='Wird geprüft …';const ok=await chk(L,$('lk-in').value),u=!L.user||nu($('lk-user').value)===nu(L.user);$('lk-in').value='';
 if(ok&&u){$('lk-err').textContent='';auf()}else fehl('lk-err',L.user?'Benutzername oder Passwort stimmt nicht.':'Das stimmt nicht.')});
lkRecover=einmal(async()=>{const L=lkGet(),c=$('lk-rc').value.trim().toUpperCase().replace(/[\s-]/g,''),p=$('lk-np').value;if(!L||warte('lk-err2'))return;if(p.length<8){$('lk-err2').textContent='Das neue Passwort braucht mindestens 8 Zeichen.';return}
 if(!await chkR(L,c)){fehl('lk-err2','Der Wiederherstellungscode stimmt nicht.');return}
 if(L.user){L.hash=await h(p,L.salt);L.t=Date.now();teile(L)}else{L.hash=await lkHash(p,L.salt);lkPut(L)}$('lk-rc').value=$('lk-np').value='';$('lk-err2').textContent='';auf();lkRender();if(L.user)webToast('Neues Passwort gespeichert. Dein Benutzername ist „'+L.user+'“.')});
lkSetup=einmal(async()=>{const L=lkGet(),m=$('lk-msg'),u=$('lk-u').value.trim(),a=$('lk-p1').value,b=$('lk-p2').value,z=t=>{m.textContent=t};
 if(!(window.crypto&&crypto.subtle))return z('Das geht in diesem Browser nicht.');
 if(L&&!await chk(L,$('lk-cur').value))return z('Das aktuelle Passwort stimmt nicht.');if(u.length<2)return z('Bitte trag einen Benutzernamen ein.');if(a.length<8)return z('Das Passwort braucht mindestens 8 Zeichen.');if(a!==b)return z('Die beiden Passwörter stimmen nicht überein.');
 z('Wird gespeichert …');const salt=lkRand(20),rc=lkRand(16);teile({user:u,it:IT,salt,hash:await h(a,salt),rhash:await h(rc,salt+'r'),min:Number($('lk-min').value),t:Date.now()});
 ['lk-cur','lk-p1','lk-p2'].forEach(i=>{$(i).value=''});const x=$('lk-rcbox');x.style.display='block';x.innerHTML='<b>Wiederherstellungscode: '+rc.replace(/(.{4})/g,'$1 ').trim()+'</b><br>Schreib ihn jetzt auf und bewahre ihn getrennt vom Gerät auf. Er wird nur dieses eine Mal angezeigt. Ohne Passwort und ohne Code kommst du nicht mehr in die App.';lkRender(true);z('Die Anmeldung ist aktiv'+(window.WEB&&WEB.on?' und gilt nach dem nächsten Abgleich auch auf deinen anderen Geräten.':'.'))});
lkOff=einmal(async()=>{const L=lkGet(),m=$('lk-msg');if(!L)return;if(!await chk(L,$('lk-cur').value)){m.textContent='Trag zum Ausschalten oben das aktuelle Passwort ein.';return}
 teile({off:true,t:Date.now()});$('lk-cur').value='';$('lk-rcbox').style.display='none';lkRender(true);m.textContent='Die Anmeldung ist ausgeschaltet.'});
lkRender=keep=>{const L=lkGet();if(!$('lk-st'))return;$('lk-st').textContent=L?(L.user?'Die Anmeldung ist aktiv. Benutzername: '+L.user+'.':'Es ist nur eine PIN eingerichtet. Mit einem Benutzernamen und Passwort gilt die Anmeldung auf allen Geräten.')+(L.min?' Gesperrt wird nach '+L.min+' Minuten ohne Eingabe.':' Gefragt wird beim Öffnen der App.'):'Die Anmeldung ist nicht eingerichtet. Wer dein entsperrtes Gerät hat, kann die App öffnen.';
 ['lk-curw','lk-off','lk-now'].forEach(i=>{$(i).style.display=L?'':'none'});if(L){$('lk-min').value=String(L.min==null?10:L.min);if(!keep&&L.user)$('lk-u').value=L.user}if(!keep)$('lk-msg').textContent='';lkBtn()};
window.LKX={warte,fehl,auf,einmal,chk};
const _lock=lkLock;lkLock=()=>{alle();_lock();const L=lkGet();if(L&&L.user)try{$('lk-user').focus()}catch(e){}};
/* Beim Abgleich gilt die zuletzt geänderte Anmeldung. Eine eingelesene Sicherung ändert die Anmeldung nicht. */
const _set=setApp;setApp=function(A){if(window.__enc&&window.__enc.an()){delete A.login;return _set.apply(this,arguments)}const mein=APP&&APP.login,neu=A.login,nimm=window.__webDown&&neu&&(!mein||(neu.t||0)>=(mein.t||0))?neu:mein;if(nimm)A.login=nimm;else delete A.login;const r=_set.apply(this,arguments);
 if(window.__webDown&&nimm){const L=lkGet();if(nimm.off){if(L&&L.user){lkPut(null);auf()}}else if(!L||L.t!==nimm.t){lkPut(Object.assign({},nimm,{min:L&&L.min!=null?L.min:10}));if(!L)lkLock()}}return r};
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target)return;if(e.target.id==='lk-user')$('lk-in').focus();else if(e.target.id==='lk-np')lkRecover()});
alle();if(lkIsLocked())setTimeout(()=>{const L=lkGet();if(L)$(L.user?'lk-user':'lk-in').focus()},100);
})();

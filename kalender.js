/* SchaLoft Web: Monatskalender auf der Startseite. Punkte zeigen Termine, Fristen und Tickets mit Zieldatum. */
(function(){
'use strict';
const MO=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];let mon=null,tag='',obj='';
const st=document.createElement('style');st.textContent=`.kh{display:flex;align-items:center;gap:4px;margin:0 0 8px}.kh h2{margin:0 auto 0 0!important;font-size:17px!important;font-weight:750!important}.kh button{min-width:40px;min-height:40px;padding:4px 10px}
.kg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;text-align:center}.kg small{font-size:12px;color:var(--mu);font-weight:600;padding:2px 0 4px}
.kg button{position:relative;min-width:0;min-height:40px;padding:0 0 7px;border:1px solid transparent;border-radius:10px;background:none;box-shadow:none;color:var(--tx);font-size:14px;font-weight:550}.kg button:hover{background:var(--hd)}.kg .we{color:var(--mu)}
.kg .ev{background:var(--hd);font-weight:750;color:var(--tx)}.kg .td{border-color:var(--ac)}.kg [aria-pressed=true]{background:var(--ac2,var(--ac));color:#fff}.kg i{position:absolute;left:0;right:0;bottom:5px;display:flex;justify-content:center;gap:3px}.kg i b{width:5px;height:5px;border-radius:50%;background:var(--ac)}.kg i b.t{background:var(--bad)}.kg [aria-pressed=true] i b{background:#fff}
.kd{margin:8px 0 0;padding:10px 0 0;border-top:1px solid var(--bd)}.kd a{display:block;padding:7px 0;color:var(--tx);text-decoration:none;font-size:14px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}.kd a:hover{text-decoration:underline}.kd a small{display:block;color:var(--mu);font-weight:500}.board #s-kal{margin-bottom:16px}`;document.head.append(st);
/* Alle Einträge eines Monats, nach Tag. Wiederkehrende Termine auch in künftigen Monaten. */
function sammeln(m){const a=new Date(m.getFullYear(),m.getMonth(),1),e=new Date(m.getFullYear(),m.getMonth()+1,1),R={},add=(d,x)=>{if(d>=a&&d<e)(R[isoD(d)]=R[isoD(d)]||[]).push(x)};
 let E=[];try{E=allEvents()}catch(x){}E.forEach(ev=>{const d=evNext(ev,a);if(d)add(d,{t:ev.title,go:'frist',art:'Termin'})});
 try{tkL(cur()).forEach(t=>{const d=tkOpen(t)&&pDate(t.bis);if(d)add(d,{t:'Ticket '+t.nr+': '+t.titel,go:'tk',art:'Ticket, erledigen bis',tk:1})})}catch(x){}
 return R}
/* Ist im laufenden Monat nichts mehr offen, beginnt der Kalender beim nächsten Termin (höchstens ein Monat weiter) */
function anfang(){const h=dayStart(),m=new Date(h.getFullYear(),h.getMonth(),1),n=new Date(h.getFullYear(),h.getMonth()+1,1),heute=isoD(h);return !Object.keys(sammeln(m)).some(k=>k>=heute)&&Object.keys(sammeln(n)).length?n:m}
function zeig(){const fr=$('s-fr');if(!fr)return;let e=$('s-kal');if(!e){e=document.createElement('section');e.id='s-kal';fr.before(e)}
 if(obj!==APP.cur){obj=APP.cur;mon=null;tag=''}if(!mon)mon=anfang();
 const R=sammeln(mon),heute=isoD(dayStart()),y=mon.getFullYear(),m=mon.getMonth(),n=new Date(y,m+1,0).getDate(),vor=(mon.getDay()+6)%7,jetzt=heute.slice(0,7)===isoD(mon).slice(0,7);
 let g=['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<small aria-hidden="true">${x}</small>`).join('')+'<span></span>'.repeat(vor);
 for(let i=1;i<=n;i++){const k=isoD(new Date(y,m,i)),L=R[k]||[],w=(vor+i-1)%7;g+=`<button type="button" data-kt="${k}" class="${[w>4?'we':'',L.length?'ev':'',k===heute?'td':''].filter(Boolean).join(' ')}" aria-pressed="${k===tag}" aria-label="${i}. ${MO[m]}${k===heute?', heute':''}${L.length?', '+L.length+(L.length===1?' Eintrag':' Einträge'):''}">${i}${L.length?'<i>'+L.slice(0,3).map(x=>`<b${x.tk?' class="t"':''}></b>`).join('')+'</i>':''}</button>`}
 const L=tag?R[tag]||[]:[];
 e.innerHTML=`<div class="kh"><h2>${MO[m]} ${y}</h2>${jetzt?'':'<button type="button" data-km="0">Heute</button>'}<button type="button" data-km="-1" aria-label="Voriger Monat">‹</button><button type="button" data-km="1" aria-label="Nächster Monat">›</button></div><div class="kg">${g}</div>`
 +(tag?`<div class="kd" role="status"><b>${deDate(tag)}</b>${L.length?L.map(x=>`<a href="#${x.go}" data-go="${x.go}">${esc(x.t)}<small>${x.art}</small></a>`).join(''):'<p class="note" style="margin:6px 0">Nichts eingetragen.</p>'}<div class="nwb"><button type="button" data-kneu="${tag}">Termin eintragen</button></div></div>`:'')}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest?ev.target.closest('[data-kt],[data-km],[data-kneu]'):null;if(!b)return;const d=b.dataset;
 if(d.kneu){go('frist');$('ev-date').value=d.kneu;$('ev-title').focus();$('ev-title').scrollIntoView({block:'center'});return}
 if(d.kt)tag=tag===d.kt?'':d.kt;else{tag='';const h=dayStart();mon=d.km==='0'?new Date(h.getFullYear(),h.getMonth(),1):new Date(mon.getFullYear(),mon.getMonth()+Number(d.km),1)}
 zeig();const f=document.querySelector(d.kt?`[data-kt="${d.kt}"]`:`[data-km="${d.km}"]`)||document.querySelector('[data-km="1"]');if(f)f.focus({preventScroll:true})});
const _r=RENDER.start;RENDER.start=function(){_r();try{zeig()}catch(e){console.error(e)}};
try{if(PG==='start')zeig()}catch(e){}
})();

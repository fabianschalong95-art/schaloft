/* SchaLoft Web: Monatsansicht (B1), Plus-Knopf (B2), Suche (B3), aufgeräumte Einstellungen (B4) und Einrichtung in 5 Schritten (B5). */
(function(){
'use strict';
const ic=p=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`)}")`;
window.skIcon=ic;
const st=document.createElement('style');st.textContent=`#nav a.ni[data-go=mon]{--i:${ic("<rect x='3' y='5' width='18' height='14' rx='2'/><path d='M8 12l3 3 5-6'/>")}}
.page section:empty{display:none!important}
#mo-nav{display:flex;align-items:center;gap:10px;margin:0 0 14px;flex-wrap:wrap}#mo-nav h2{margin:0;min-width:150px;text-align:center}
.mor{display:flex;align-items:center;gap:14px;padding:12px 0;border-top:1px solid var(--bd)}.mor:first-of-type{border-top:0}.mor>div:first-child{flex:1;min-width:0}.mor b,.mor small{display:block;overflow-wrap:anywhere}.mor small{color:var(--mu);font-size:13px}
.mor .mob{display:flex;align-items:center;gap:10px;flex:none}.mor .mob>input{width:104px;min-width:0}.mor label.moc{display:flex;align-items:center;gap:8px;margin:0;font-size:14px;color:var(--tx);min-height:44px;cursor:pointer}.mor label.moc input{width:22px;height:22px;min-width:0;min-height:0;margin:0}
@media (max-width:600px){.mor{flex-wrap:wrap;gap:6px 14px}.mor>div:first-child{flex-basis:100%}.mor .mob{width:100%;justify-content:space-between}}
#pk.weg:not(:focus-visible){transform:translateY(160px);visibility:hidden}@media (prefers-reduced-motion:no-preference){#pk{transition:transform .25s,visibility .25s}}
#pk{position:fixed;right:18px;bottom:18px;z-index:45;width:56px;height:56px;border-radius:50%;padding:0;font-size:30px;line-height:1;box-shadow:0 8px 24px rgba(10,20,50,.3)}
#pk-m{position:fixed;right:18px;bottom:84px;z-index:46;background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:16px;box-shadow:0 14px 40px rgba(10,20,50,.28);padding:8px;display:grid;min-width:220px}#pk-m[hidden]{display:none}#pk-m button{justify-content:flex-start;text-align:left;border:0;background:none;box-shadow:none;min-height:46px;font-size:15px;color:var(--tx)}#pk-m button:hover,#pk-m button:focus-visible{background:var(--hd)}
main{padding-bottom:96px!important}@media (max-width:899px){#pk{bottom:calc(76px + env(safe-area-inset-bottom,0px));right:14px}#pk-m{bottom:calc(140px + env(safe-area-inset-bottom,0px));right:14px}main{padding-bottom:160px!important}}
@media print{#pk,#pk-m{display:none!important}}
.skd{border:0;border-radius:20px;padding:20px;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 40px);background:var(--card);color:var(--tx);box-shadow:0 30px 80px rgba(5,10,30,.4);box-sizing:border-box}.skd::backdrop{background:rgba(5,10,30,.5)}.skd h2{margin:0 0 14px}.skd .g{margin-bottom:12px}
#su-d{margin-top:max(5vh,12px);margin-bottom:auto}#su-q{width:100%;font-size:17px;min-height:48px}#su-r{margin-top:10px;display:grid;gap:2px}#su-r h3{font-size:13px;color:var(--mu);margin:12px 0 4px;font-weight:600}#su-r button{display:block;width:100%;text-align:left;border:0;background:none;box-shadow:none;padding:9px 10px;min-height:44px;color:var(--tx);font-weight:500;overflow-wrap:anywhere;white-space:normal}#su-r button:hover,#su-r button:focus-visible{background:var(--hd)}#su-r small{display:block;color:var(--mu);font-weight:400}
#sub{display:flex;align-items:center;gap:9px;color:#a9b6d8;background:none;border:0;box-shadow:none;border-radius:12px;font:inherit;font-weight:550;font-size:14.5px;padding:9px 12px;min-height:0;cursor:pointer;justify-content:flex-start;text-align:left}#sub:hover{color:#fff;background:rgba(255,255,255,.1)}#sub::before{content:"";flex:none;width:18px;height:18px;background:currentColor;-webkit-mask:${ic("<circle cx='11' cy='11' r='7'/><path d='M20 20l-4-4'/>")} center/contain no-repeat;mask:${ic("<circle cx='11' cy='11' r='7'/><path d='M20 20l-4-4'/>")} center/contain no-repeat}
@media (max-width:899px){#sub{margin-left:auto;width:42px;height:42px;min-width:0;padding:0;justify-content:center;background:rgba(255,255,255,.08);order:2}#sub span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#sub::before{width:20px;height:20px}#sub+#nset{margin-left:0}}
details.grp details.grp{box-shadow:none;margin:12px 0 0}
#s-einr .ein-p{display:flex;gap:6px;margin:0 0 16px}#s-einr .ein-p i{flex:1;height:6px;border-radius:3px;background:var(--bd)}#s-einr .ein-p i.on{background:var(--ac)}#s-einr .ein-w{border-top:1px solid var(--bd);padding:14px 0}#s-einr .ein-w:first-of-type{border-top:0;padding-top:0}#s-einr h3{font-size:15px;margin:0 0 10px}
#pg-start.einr>*:not(h1):not(#s-einr):not(#s-ver){display:none!important}body.einr #web-bar,body.einr #pk,body.ohnepk #pk{display:none}@media (max-width:600px){#mo-s .kpi{grid-template-columns:repeat(3,1fr);gap:8px}#mo-s .kpi div{padding:10px}#mo-s .kpi b{font-size:16px}}`;document.head.append(st);
/* Kurz in ein anderes Objekt schauen, ohne es auszuwählen */
const mit=window.skMit=(id,f)=>{const c=APP.cur,s=S;APP.cur=id;S=APP.objs[id].nk;try{return f(APP.objs[id])}finally{APP.cur=c;S=s}};
/* Ohne Mieter und ohne jedes Datum gilt eine Wohnung hier als leer (die Jahresübersicht rechnet dann mit vollem Soll) */
const frei=window.skFrei=u=>!tenAll(u)&&!(u.hist||[]).length&&!pDate(u.since)&&!pDate(u.bis);
const un=(u,i)=>u.n||'Wohnung '+(i+1);

/* ===== B1 Monatsansicht ===== */
const MO={d:null},mD=()=>MO.d||(MO.d=new Date(new Date().getFullYear(),new Date().getMonth(),1));
/* Mieten eines Monats für das gewählte Objekt */
function moL(d=mD()){const y=String(d.getFullYear()),m=d.getMonth(),L=[];const o=cur(),id=APP.cur;o.units.forEach((u,i)=>{const x=siCalc(y,i)[m],t=mietTeil(u,y,m);
 L.push({id,i,o,n:un(u,i),wer:t.j>0?tenAll(u):t.h.map(z=>z.h.tenant||z.h.name||'').filter(Boolean).join(', '),so:frei(u)&&!x.hasI?0:x.so,ist:x.ist,hasI:x.hasI,vor:vorUeb(y,m)})});return L}
/* Für das Haus auf der Startseite: Stand der Mieten im laufenden Monat */
window.skMiete=()=>moL(new Date()).map(x=>({n:x.n,s:x.o.units[x.i].stock,z:!(x.so>0)?'leer':voll(x)?'an':'aus'}));
const offen=x=>Math.max(0,Math.round((x.so-x.ist)*100)/100),voll=x=>x.hasI&&x.so>0&&offen(x)===0;
function moDraw(){const e=$('mo-b');if(!e)return;const d=mD(),L=moL(),Z=L.filter(x=>x.so>0),bz=Z.filter(voll).length,of=Z.reduce((a,x)=>a+offen(x),0),td=dayStart(),spaet=new Date(d.getFullYear(),d.getMonth(),4)<=td;
 $('mo-o').textContent=cur().name||'Dein Haus';$('mo-t').textContent=MON[d.getMonth()]+' '+d.getFullYear();
 $('mo-s').innerHTML=Z.length?`<div class="kpi"><div><b>${bz} von ${Z.length}</b><span>bezahlt</span></div><div><b>${fe(Z.reduce((a,x)=>a+x.ist,0))}</b><span>eingegangen</span></div><div><b>${fe(of)}</b><span>noch offen</span></div></div>`:'';
 e.innerHTML=L.map((x,k)=>{const teil=x.hasI&&x.so>0&&offen(x)>0&&x.ist>0,nm=x.n+(x.wer?', '+x.wer:'');
  if(!(x.so>0)&&!x.hasI)return `<div class="mor"><div><b>${esc(x.n)}</b><small>${x.vor?'Vor der Übernahme des Hauses':x.wer?esc(x.wer)+'. Keine Miete in den Stammdaten eingetragen.':'Nicht vermietet'}</small></div></div>`;
  return `<div class="mor"><div><b>${esc(x.n)}${x.wer?': '+esc(x.wer):''}</b><small>${fe(x.so)} fällig am 3.${voll(x)?'':teil?` <span class="pos">${fe(offen(x))} fehlen noch</span>`:spaet&&offen(x)>0?' <span class="pos">Noch nicht eingegangen</span>':''}${x.ist-x.so>0.005?' '+fe(x.ist-x.so)+' zu viel':''}</small></div><div class="mob"><input class="n" inputmode="decimal" data-mob="${x.id}|${x.i}" aria-label="Eingegangen, ${esc(nm)} (€)" placeholder="€" value="${x.hasI?esc(fn(x.ist,2)):''}"><label class="moc"><input type="checkbox" data-moc="${x.id}|${x.i}"${voll(x)?' checked':''}>bezahlt</label></div></div>`}).join('')||'<p class="note">Leg zuerst in den Stammdaten eine Wohnung an.</p>';
 $('mo-alle').hidden=!Z.some(x=>!x.hasI)}
function moSet(k,v){const [id,i]=k.split('|'),d=mD();mit(id,()=>{const r=payRec(String(d.getFullYear()),+i);r.ist[d.getMonth()]=v===true?fn(siCalc(String(d.getFullYear()),+i)[d.getMonth()].so,2):v})}
const P1=document.createElement('div');P1.className='page';P1.id='pg-mon';P1.innerHTML=`<h1>Mieteingang</h1><p class="sub"><b id="mo-o"></b>: alle Wohnungen in einem Monat. Setz den Haken, wenn die Miete da ist. Kam weniger oder mehr, trag den Betrag ein.</p><section><div id="mo-nav"><button type="button" id="mo-v" aria-label="Voriger Monat">‹</button><h2 id="mo-t" role="status"></h2><button type="button" id="mo-n" aria-label="Nächster Monat">›</button></div><div id="mo-s"></div><div id="mo-b"></div><div class="nwb" style="margin-top:12px"><button type="button" id="mo-alle">Alle offenen auf bezahlt setzen</button></div><p class="note">Die Beträge stehen auch unter <a href="#zahl" data-go="zahl">Zahlungen</a>, dort siehst du das ganze Jahr einer Wohnung.</p></section>`;
$('pg-zahl').before(P1);
document.addEventListener('change',e=>{const d=e.target&&e.target.dataset;if(!d)return;if(d.moc!==undefined){const k=d.moc;moSet(k,e.target.checked?true:'');save();moDraw();const n=document.querySelector(`[data-moc="${CSS.escape(k)}"]`);if(n)n.focus()}else if(d.mob!==undefined){const t=e.target.value.trim();moSet(d.mob,t===''?'':fn(P(t),2));save();setTimeout(()=>{if(PG==='mon'){const a=document.activeElement,z=a&&a.dataset&&(a.dataset.mob?`[data-mob="${CSS.escape(a.dataset.mob)}"]`:a.dataset.moc?`[data-moc="${CSS.escape(a.dataset.moc)}"]`:'');moDraw();const n=z&&document.querySelector(z);if(n)n.focus()}},0)}});

/* ===== Neue Seiten in Menü und Router ===== */
window.skSeite=(pg,titel,gruppe,nach,render)=>{PAGES.push(pg);const N=NAV.find(n=>n[0]===gruppe)[2];N.splice(N.indexOf(nach)+1,0,pg);const a=document.createElement('a');a.href='#'+pg;a.dataset.go=pg;a.className='ni';a.textContent=titel;document.querySelector(`#nav a.ni[data-go=${nach}]`).after(a);RENDER[pg]=render};
skSeite('mon','Mieteingang','m','akte',moDraw);

/* ===== Dialoge ===== */
function dlg(id,html){let d=$(id);if(!d){d=document.createElement('dialog');d.id=id;d.className='skd';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}d.innerHTML=html;if(!d.open)d.showModal();return d}
/* Erst weg von einer Seite mit ungespeicherten Änderungen. Bleibt sie offen, fragt die App selbst nach. */
function hin(id,pg){if(window.__stDirty&&window.__stDirty()&&(pg!==PG||(id&&id!==APP.cur))){go('start');if(PG!=='start')return false}if(id&&id!==APP.cur)switchObj(id);if(pg)go(pg);return !pg||PG===pg}
const zeig=s=>{const e=document.querySelector(s);if(e){const k=e.closest('.ucard')||e;k.scrollIntoView({block:'start'});try{e.focus({preventScroll:true})}catch(x){}}};

/* ===== B2 Plus-Knopf ===== */
const pk=document.createElement('button');pk.id='pk';pk.type='button';pk.className='p';pk.textContent='+';pk.setAttribute('aria-label','Neu anlegen');pk.setAttribute('aria-haspopup','menu');pk.setAttribute('aria-expanded','false');
const pm=document.createElement('div');pm.id='pk-m';pm.hidden=true;pm.setAttribute('role','menu');pm.innerHTML=[['rech','Rechnung'],['zahl','Zahlung'],['abl','Zählerstand'],['tk','Ticket']].map(x=>`<button type="button" role="menuitem" data-pk="${x[0]}">${x[1]}</button>`).join('');document.body.append(pm,pk);
const pkAuf=on=>{pm.hidden=!on;pk.setAttribute('aria-expanded',on)};
function pkRech(){dlg('pk-d',`<h2>Wofür ist die Rechnung?</h2><div class="g"><div style="grid-column:1/-1"><label for="pk-k">Art der Rechnung</label><select id="pk-k"><optgroup label="Nebenkosten ${esc(String(S.year||''))}">${S.costs.map((c,i)=>c.n?`<option value="${i}">${esc(c.n)}</option>`:'').join('')}<option value="neu">Andere Kostenart</option></optgroup><optgroup label="Haus"><option value="rep">Reparatur oder Handwerker</option><option value="vtr">Vertrag oder Versicherung</option></optgroup></select></div></div><div class="nwb"><button type="button" class="p" data-pkg="rech">Weiter</button><button type="button" data-pkg="zu">Abbrechen</button></div>`)}
function pkZahl(){const d=mD(),J=moL(d);dlg('pk-d',`<h2>Zahlung eintragen</h2><p class="note" style="margin-top:0">${esc(cur().name)}</p><div class="g"><div><label for="pk-w">Wohnung</label><select id="pk-w">${J.map(x=>`<option value="${x.id}|${x.i}">${esc(x.n+(x.wer?': '+x.wer:''))}</option>`).join('')}</select></div><div><label for="pk-mo">Monat</label><input type="month" id="pk-mo" value="${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}"></div><div><label for="pk-b">Betrag (€)</label><input class="n" id="pk-b" inputmode="decimal"></div></div><p class="note" id="pk-i" role="status"></p><div class="nwb"><button type="button" class="p" data-pkg="zahl">Speichern</button><button type="button" data-pkg="zu">Abbrechen</button></div>`);pkInfo(true)}
/* Zahlungen im gleichen Monat werden zusammengezählt */
function pkWahl(){const m=/^(\d{4})-(\d\d)$/.exec($('pk-mo').value);if(!m)return null;MO.d=new Date(+m[1],m[2]-1,1);return moL().find(x=>x.id+'|'+x.i===$('pk-w').value)||null}
function pkInfo(neu){const x=pkWahl();if(!x){$('pk-i').textContent='Bitte den Monat als Jahr und Monat eintragen, zum Beispiel '+tdyISO().slice(0,7)+'.';return}if(neu)$('pk-b').value=offen(x)>0?fn(offen(x),2):'';$('pk-i').textContent=x.hasI?'Schon eingetragen: '+fe(x.ist)+'. Der neue Betrag kommt dazu.':x.so>0?'Fällig sind '+fe(x.so)+'.':'Für diesen Monat ist keine Miete eingetragen.'}
document.addEventListener('change',e=>{const id=e.target&&e.target.id;if(id==='pk-w'||id==='pk-mo')pkInfo(true)});
document.addEventListener('click',e=>{const t=e.target,d=t&&t.dataset;if(!d)return;
 if(t===pk){pkAuf(pm.hidden);if(!pm.hidden)pm.firstElementChild.focus();return}if(!pm.hidden&&!d.pk)pkAuf(false);
 if(t.id==='mo-v'||t.id==='mo-n'){const x=mD();MO.d=new Date(x.getFullYear(),x.getMonth()+(t.id==='mo-v'?-1:1),1);moDraw()}
 else if(t.id==='mo-alle')confirm2(t,'Sicher? Nochmal klicken',()=>{moL().filter(x=>x.so>0&&!x.hasI).forEach(x=>moSet(x.id+'|'+x.i,true));save();moDraw()});
 else if(d.pk){pkAuf(false);if(d.pk==='rech')pkRech();else if(d.pk==='zahl')pkZahl();else if(d.pk==='abl'){if(hin('','abl'))zeig('#rg-sec h2')}else if(hin('','tk'))$('tk-titel').focus()}
 else if(d.pkg){const D=$('pk-d');if(d.pkg==='zu')D.close();
  else if(d.pkg==='rech'){const k=$('pk-k').value;D.close();
   if(k==='rep'){if(hin('','rep')){if(!$('rp-date').value)$('rp-date').value=tdyISO();$('rp-desc').focus()}}else if(k==='vtr'){if(hin('','vtr'))$('vt-name').focus()}
   else if(hin('','rech')){if(k==='neu')$('add').click();else{ZVO.add('c'+zvKey(k));RENDER.rech&&RENDER.rech();buildCosts();zeig(`#costs [data-akk="c${k}"]`)}}}
  else if(d.pkg==='zahl'){const x=pkWahl(),b=P($('pk-b').value);if(!x||!(b>0)){$('pk-i').textContent=x?'Bitte einen Betrag eintragen.':'Bitte den Monat als Jahr und Monat eintragen.';return}
   if(!hin('',PG==='zahl'?'zahl':''))return D.close();moSet($('pk-w').value,fn(x.ist+b,2));save();D.close();if(PG==='zahl'){RENDER.zahl();try{stRebase();stBar()}catch(y){}}if(PG==='mon')moDraw();webToast(fe(b)+' für '+x.n+' im '+MON[mD().getMonth()]+' eingetragen.')}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pm.hidden){pkAuf(false);pk.focus()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.documentElement.classList.contains('locked')){e.preventDefault();suAuf()}});

/* ===== B3 Suche ===== */
const sb=document.createElement('button');sb.id='sub';sb.type='button';sb.innerHTML='<span>Suchen</span>';$('nset').before(sb);
const SEITEN=[['start','Übersicht','heute'],['frist','Fristen und Wartung','termine kalender'],['tk','Tickets','mails gmail anfragen'],['rep','Reparaturen','handwerker mängel'],['schad','Schadensakte','wasserschaden versicherung sturm fotos schaden'],['ang','Angebote vergleichen','handwerker kostenvoranschlag zuschlag'],['akte','Mieterakte',''],['mon','Mieteingang','miete bezahlt monat'],['zahl','Zahlungen und Miete','mieterhöhung soll ist rückstand'],['brief','Schreiben','mahnung mietvertrag kaution wohnungsgeberbestätigung mieterhöhung'],['ueb','Wohnungsübergabe','protokoll einzug auszug unterschrift'],['stamm','Stammdaten','vermieter iban wohnung'],['nk','Nebenkosten','abrechnung'],['rech','Rechnungen und Vorräte','belege kosten'],['abl','Zählerablesung','zählerstand rundgang'],['vi','Verbrauchsinformation',''],['docs','Dokumente',''],['fin','Finanzen und Steuer','anlage v rendite kredit leerstand 15 prozent grenze anschaffungsnah sanierung'],['kred','Finanzierung','kredit darlehen restschuld tilgungsplan tilgung zinsen zinsbindung sondertilgung bank rate'],['verm','Vermögen','hauswert restschuld rendite eigenkapital wert'],['kasse','Hauskasse','was bleibt übrig gewinn monat jahresbericht bank pdf'],['san','Sanierungsplaner','modernisierung energieklasse maßnahmen kosten dämmung fenster'],['vtr','Verträge und Versicherungen','vertrags-check prüfen vergleichen angebot ki ampel'],['kon','Kontakte','handwerker firmen telefon'],['haus','Haus und Notfall','energieausweis schlüssel notfallmappe absperrhahn'],['backup','Einstellungen','sicherung backup google drive passwort anmeldung']];
let suT=[];
function suIndex(){const L=[],add=(g,t,s,x,f,id)=>L.push({g,t:String(t||''),s:String(s||''),x:(t+' '+s+' '+x).toLowerCase(),f,id});
 {const o=cur(),id=APP.cur,sub=(...a)=>a.filter(Boolean).join(' · ');
  o.units.forEach((u,i)=>{if(tenAll(u))add('Mieter',tenAll(u),sub(un(u,i)),[u.tel,u.email,u.note].join(' '),()=>{if(hin(id,'akte'))acGo(i)},id);(u.hist||[]).forEach(h=>{const n=[h.tenant,h.tenant2].filter(Boolean).join(', ')||h.name;if(n)add('Mieter',n,sub(un(u,i),'ausgezogen'+(h.bis?' am '+deDate(h.bis):'')),'',()=>{if(hin(id,'akte'))zeig('#ac-alt h2')},id)})});
  (o.tickets||[]).forEach((t,i)=>add('Tickets',t.titel,sub(t.nr?'Nr. '+t.nr:'',t.status,deDate(t.date)),[t.text,t.von,t.art].join(' '),()=>{if(hin(id,'tk'))tkShow(i)},id));
  (o.nk.costs||[]).forEach((c,i)=>{if(P(c.b)>0||c.bl||(c.belege||[]).length)add('Rechnungen',c.n||'Kosten',sub(String(o.nk.year||''),fe(P(c.b)),c.d?deDate(c.d):''),[c.b,c.firma,c.nr,...(c.belege||[]).map(b=>b.pfad)].join(' '),()=>{if(hin(id,'rech')){ZVO.add('c'+zvKey(i));buildCosts();zeig(`#costs [data-akk="c${i}"]`)}},id)});
  (o.repairs||[]).forEach((r,i)=>add('Reparaturen',r.desc,sub(r.firm,deDate(r.date),P(r.cost)?fe(P(r.cost)):''),r.status,()=>{window.__rpy='';window.__rpm='';ZVO.add('p'+(id+'|'+i));if(hin(id,'rep')){$('rp-filter').value='';renderRep();zeig(`#rp-list [data-akk="p${i}"]`)}},id));
  (o.vtr||[]).forEach((v,i)=>add('Verträge',v.art,sub(v.name,v.nr?'Nr. '+v.nr:''),v.note,()=>{ZVO.add('q'+(id+'|'+i));if(hin(id,'vtr'))zeig(`#vt-list [data-akk="q${i}"]`)},id));
  (o.schad||[]).forEach((x,i)=>add('Schäden',x.titel||x.art,sub(deDate(x.d),x.nr?'Nr. '+x.nr:''),[x.art,x.text].join(' '),()=>{ZVO.add('S'+(id+'|'+i));if(hin(id,'schad'))zeig(`#sd-list [data-akk="S${i}"]`)},id));
  (o.ang||[]).forEach((a,i)=>add('Angebote',a.titel,(a.L||[]).map(q=>q.firma).filter(Boolean).join(', '),a.text,()=>{ZVO.add('A'+(id+'|'+i));if(hin(id,'ang'))zeig(`#an-list [data-akk="A${i}"]`)},id));
  dkAll().forEach(x=>add('Dokumente',x.name,sub(x.unit,x.kat,x.jahr),x.info,()=>{if(hin(id,'docs')){Object.assign(DK,{obj:APP.cur,q:x.name,k:'',u:'',y:'',n:30});RENDER.docs()}},id))}
 (cur().kon||[]).forEach((k,i)=>add('Kontakte',k.firma||k.name,[k.gew,k.firma?k.name:'',k.tel].filter(Boolean).join(' · '),[k.mail,k.note].join(' '),()=>{ZVO.add('x'+zvKey(i));if(hin('','kon'))zeig(`#ko-list [data-akk="x${i}"]`)}));
 SEITEN.forEach(s=>add('Seiten',s[1],'',s[2],()=>hin('',s[0])));return L}
const GR=['Mieter','Tickets','Rechnungen','Reparaturen','Verträge','Kontakte','Dokumente','Seiten'];let suI=null;
function suZeig(){const e=$('su-r'),W=$('su-q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);suT=[];if(!W.length){e.innerHTML='<p class="note">Zum Beispiel ein Name, eine Firma oder „Mahnung“.</p>';return}
 const T=suI.filter(x=>W.every(w=>x.x.includes(w)));e.innerHTML=GR.map(g=>{const A=T.filter(x=>x.g===g),Z=A.slice(0,6);if(!Z.length)return '';return `<h3>${g}${A.length>6?' ('+A.length+', die ersten 6)':''}</h3>`+Z.map(x=>`<button type="button" data-suk="${suT.push(x)-1}">${esc(x.t||'Ohne Titel')}${x.s?`<small>${esc(x.s)}</small>`:''}</button>`).join('')}).join('')||'<p class="note">Nichts gefunden. Probier ein kürzeres Wort.</p>'}
function suAuf(){try{suI=suIndex()}catch(e){console.error(e);suI=[]}dlg('su-d','<h2>Suchen in '+esc(cur().name||'deinem Haus')+'</h2><input id="su-q" type="search" autocomplete="off" aria-label="Suchbegriff" placeholder="Mieter, Ticket, Rechnung, Vertrag, Dokument"><div id="su-r" role="region" aria-label="Treffer" aria-live="polite"></div><div class="nwb"><button type="button" id="su-x">Schließen</button></div>');suZeig();$('su-q').focus()}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='su-q')suZeig()});
document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.id==='su-q'&&e.key==='Enter'&&suT[0]){e.preventDefault();$('su-d').close();suT[0].f()}});
document.addEventListener('click',e=>{const t=e.target,b=t&&t.closest&&t.closest('[data-suk]');if(b){$('su-d').close();suT[+b.dataset.suk].f()}else if(t&&(t.id==='sub'||t.parentElement&&t.parentElement.id==='sub'))suAuf();else if(t&&t.id==='su-x')$('su-d').close()});

/* ===== B4 Einstellungen: ein Bereich „Sicherung“, Seltenes unter „Erweitert“ ===== */
{const G=k=>document.querySelector(`#pg-backup details.grp[data-g="${k}"]`),neu=(k,t,s,id)=>{const d=document.createElement('details');d.className='grp';d.dataset.g=k;d.id=id;d.innerHTML=`<summary><span class="gh"><span class="gt">${t}</span><span class="gs">${s}</span></span></summary><div class="gb"></div>`;return d};
 const A=$('adv-cloud'),s=neu('sicher','Sicherung','Backups speichern, prüfen und zurückholen','gs-sicher'),m=neu('mehr','Erweitert','Einheiten, Ablageordner, alte Mieterdaten, PDFs','gs-mehr'),sb=s.lastElementChild,box=$('web-box');
 while(box.nextSibling)sb.append(box.nextSibling);['sichern','auto','undo'].forEach(k=>sb.append(G(k)));['einheit','ordner','pflege','druck'].forEach(k=>m.lastElementChild.append(G(k)));
 A.after(s,G('sperre'),G('ki'),G('dark'),m);
 /* Unterbereich geht auf: der Bereich darum auch. Bereich geht zu: alles darin auch. */
 document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('grp'))return;if(d.open){const p=d.parentElement.closest('details.grp');if(p&&!p.open)p.open=true}else d.querySelectorAll('details.grp[open]').forEach(x=>{x.open=false})},true)}

/* ===== B5 Einrichtung in 5 Schritten, nur solange die App leer ist. Der Schritt steht nur auf diesem Gerät. ===== */
const EK='einr1',eGet=()=>{try{return JSON.parse(localStorage.getItem(EK)||'null')}catch(e){return null}},ePut=x=>{try{localStorage.setItem(EK,JSON.stringify(x))}catch(e){}};
const leer=()=>!APP.vm.name&&APP.order.length===1&&!cur().addr&&!cur().units.some(u=>tenAll(u)||P(u.kalt)>0);
const E=document.createElement('section');E.id='s-einr';$('s-hints').before(E);
const ET=['Wer vermietet?','Welches Haus?','Welche Wohnungen?','Wer wohnt dort?','Daten sichern'];let eS=null;
const ef=(l,a,x)=>`<div><label>${l}<input class="stm" ${a} ${x||''} style="margin-top:3px"></label></div>`;
function eDraw(){const z=eGet(),an=z?!z.f:leer(),p=$('pg-start');p.classList.toggle('einr',an);document.body.classList.toggle('einr',an&&PG==='start');if(!an){E.innerHTML='';E.hidden=true;return}E.hidden=false;eS=z&&z.s||1;const o=cur(),v=APP.vm,V=(k,l,x)=>ef(l,`data-vm="${k}" value="${esc(v[k]||'')}"`,x),U=(i,k,l,x)=>ef(l,`data-su="${i}" data-f="${k}" value="${esc(o.units[i][k]||'')}"`,x),n='inputmode="decimal"';
 const B=[()=>`<div class="g">${V('name','Dein Name')}${V('addr','Anschrift (Straße, PLZ Ort)')}${V('iban','IBAN für die Miete')}${V('tel','Telefon','type="tel"')}${V('mail','E-Mail','type="email"')}</div><p class="note">Steht später in Schreiben und Abrechnungen. Die IBAN kannst du auch später ergänzen.</p>`,
  ()=>`<div class="g">${ef('Name des Hauses',`data-ob="name" value="${esc(o.name==='Mein Haus'?'':o.name)}"`,'placeholder="Mein Haus"')}${ef('Anschrift (Straße, PLZ Ort)',`data-ob="addr" value="${esc(o.addr||'')}"`)}${ef('Gehört dir das Haus seit (optional)',`data-ob="ueb" value="${esc(o.ueb||'')}"`,'type="date"')}</div>${v.addr&&!o.addr?'<div class="nwb"><button type="button" data-ein="gleich">Gleiche Anschrift wie ich</button></div>':''}`,
  ()=>o.units.map((u,i)=>`<div class="ein-w"><h3>${esc(un(u,i))}</h3><div class="g">${U(i,'n','Name der Wohnung')}${U(i,'a','Wohnfläche (m²)',n)}${ufHtml(u,i,'stock','','Stockwerk')}${U(i,'kalt','Kaltmiete im Monat (€)',n)}${U(i,'nkv','Nebenkosten im Monat (€)',n)}</div>${o.units.length>1?`<div class="nwb"><button type="button" data-einx="${i}">Wohnung entfernen</button></div>`:''}</div>`).join('')+'<div class="nwb"><button type="button" data-ein="plus">+ Weitere Wohnung</button></div>',
  ()=>o.units.map((u,i)=>`<div class="ein-w"><h3>${esc(un(u,i))}</h3><div class="g">${U(i,'tenant','Name des Mieters (leer = nicht vermietet)')}${U(i,'since','Mietbeginn','type="date"')}${U(i,'tel','Telefon','type="tel"')}${U(i,'email','E-Mail','type="email"')}</div></div>`).join(''),
  ()=>`<p>Deine Daten liegen bisher nur auf diesem Gerät. Zwei Dinge lohnen sich jetzt:</p><div class="nwb"><button type="button" class="p" data-ein="drive">${window.WEB&&WEB.on?'Google Drive ist verbunden':'Google Drive verbinden'}</button><button type="button" data-ein="pw">Passwort setzen</button></div><p class="note">Mit Google Drive hast du eine Sicherung und denselben Stand auf allen Geräten. Mit Passwort sind die Daten verschlüsselt. Beides findest du später unter Einstellungen.</p>`][eS-1]();
 E.innerHTML=`<div class="ein-p" aria-hidden="true">${ET.map((x,i)=>`<i class="${i<eS?'on':''}"></i>`).join('')}</div><h2 tabindex="-1">Schritt ${eS} von 5: ${ET[eS-1]}</h2>${B}<div class="nwb" style="margin-top:18px"><button type="button" class="p" data-ein="vor">${eS<5?'Weiter':'Fertig'}</button>${eS>1?'<button type="button" data-ein="rueck">Zurück</button>':''}<button type="button" data-ein="aus">${eS===1?'Ohne Hilfe starten':'Den Rest später eintragen'}</button></div>${eS===1?'<p class="note">Nutzt du SchaLoft schon auf einem anderen Gerät? Dann <a href="#backup" data-go="backup">verbinde hier Google Drive</a>, deine Daten kommen von selbst.</p>':''}`}
/* Der Ort für das Datum in Schreiben steckt meistens schon in der Anschrift */
const ort=()=>{const m=/\b\d{5}\s+([^,]+)\s*$/.exec(APP.vm.addr||'');if(m&&!APP.vm.ort){APP.vm.ort=m[1].trim();syncS();save()}};
document.addEventListener('click',e=>{const t=e.target,d=t&&t.dataset;if(!d)return;if(d.einx!==undefined){confirm2(t,'Sicher? Nochmal klicken',()=>{removeUnit(+d.einx);eDraw()});return}if(!d.ein)return;const a=d.ein,z=s=>{ePut({s});eDraw();const h=E.querySelector('h2');if(h){h.focus({preventScroll:true});window.scrollTo(0,0)}};
 if(a==='vor'){if(eS===1)ort();if(eS===2&&!cur().name.trim()){cur().name='Mein Haus';save()}if(eS===2)fillObjSel();if(eS<5)z(eS+1);else{ePut({f:1});show('start')}}
 else if(a==='rueck')z(eS-1);else if(a==='aus'){ort();ePut({f:1});show('start')}
 else if(a==='gleich'){cur().addr=APP.vm.addr;syncS();save();eDraw()}else if(a==='plus'){$('st-addu').click();eDraw();const L=E.querySelectorAll('[data-f=n]');L[L.length-1].focus()}
 else if(a==='drive'||a==='pw'){ePut({f:1});go('backup');const g=a==='pw'?document.querySelector('#pg-backup [data-g=sperre]'):$('adv-cloud');setTimeout(()=>{g.open=true;g.scrollIntoView({block:'start'})},60)}});
{const r=RENDER.start;RENDER.start=function(){r();const k=document.querySelectorAll('#s-kpi>div')[1];if(k){k.dataset.go='mon';k.style.cursor='pointer'}eDraw()}}
{const s=show;show=function(pg){s(pg);document.body.classList.toggle('ohnepk',PG==='ueb');document.body.classList.toggle('einr',PG==='start'&&$('pg-start').classList.contains('einr'))}}
if(PG==='start'){heroBuild();eDraw()}
/* Plus-Knopf beim Herunterscrollen ausblenden, damit er nichts verdeckt */
let sy=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-sy)<12)return;pk.classList.toggle('weg',y>sy&&y>80&&pm.hidden);sy=y},{passive:true});
if(location.hash==='#mon')show('mon');
})();

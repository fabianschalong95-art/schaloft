/* SchaLoft Web: Datum in Ruhe tippen. Browser melden jede Ziffer als fertige Änderung (Jahr 0002, 0020 …), und die App zeichnete
   das Feld mitten im Tippen neu. Hier erfährt die App erst beim Verlassen des Feldes oder mit Enter vom neuen Datum. */
(function(){
'use strict';
let F=null,start='',tippt=false,maus=false,faellig=null;
const istD=e=>e&&e.tagName==='INPUT'&&e.type==='date';
const melde=e=>{e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
/* Dasselbe Feld nach dem Neuzeichnen wiederfinden */
const finde=e=>{if(!e||document.contains(e))return e;if(e.id)return document.getElementById(e.id);const a=[...e.attributes].filter(x=>x.name.startsWith('data-'));if(!a.length)return null;return document.querySelector(e.tagName.toLowerCase()+a.map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join(''))};
const alle=()=>[...document.querySelectorAll('input,select,textarea,button,a[href],summary,[tabindex]')].filter(e=>e.offsetParent);
/* 26 wird 2026, ein angefangenes Jahr wie 202 gilt nicht */
function glatt(e){const j=Number(e.value.slice(0,4));if(e.value&&j<100)e.value='20'+String(j).padStart(2,'0')+e.value.slice(4);else if(e.value&&j<1000)e.value=start}
function fertig(e){if(!e)return;faellig=null;tippt=false;glatt(e);if(e.value===start)return;start=e.value;melde(e)}
window.addEventListener('focusin',ev=>{const e=ev.target;if(!istD(e))return;if(e!==F){F=e;start=e.value;tippt=false}if(!e.max)e.max='9999-12-31'},true);
window.addEventListener('keydown',ev=>{const e=ev.target;if(!istD(e))return;if(ev.key==='Enter'){if(tippt)fertig(e)}else if(/^(\d|Backspace|Delete|ArrowUp|ArrowDown)$/.test(ev.key)&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){if(!tippt)start=e.value;tippt=true}},true);
['input','change'].forEach(n=>window.addEventListener(n,ev=>{if(ev.isTrusted&&tippt&&istD(ev.target)&&ev.target===F)ev.stopImmediatePropagation()},true));
window.addEventListener('pointerdown',ev=>{maus=true;if(ev.target===F&&tippt){glatt(F);tippt=false;if(F.value!==start)faellig=F}},true);
window.addEventListener('pointerup',()=>{maus=false;setTimeout(()=>{if(faellig&&document.activeElement!==faellig)fertig(faellig)},60)},true);
/* Klick auf einen Knopf: erst das Datum übernehmen, dann läuft der Klick weiter */
window.addEventListener('click',ev=>{if(faellig&&ev.target!==faellig)fertig(faellig)},true);
window.addEventListener('focusout',ev=>{const e=ev.target;if(!istD(e))return;if(!tippt&&faellig!==e){if(F===e)F=null;return}F=null;if(maus){tippt=false;faellig=e;return}
 const ziel=ev.relatedTarget;setTimeout(()=>{const nr=ziel?alle().indexOf(ziel):-1;fertig(e);if(ziel){const z=finde(ziel)||alle()[nr];if(z&&document.activeElement!==z){z.focus();if(z.select&&z.type!=='date')z.select()}}},0)},true);
['pagehide','visibilitychange'].forEach(n=>window.addEventListener(n,()=>{if(faellig||tippt&&F)fertig(faellig||F)},true));
window.addEventListener('paste',ev=>{const e=ev.target;if(!istD(e)||e.disabled||e.readOnly)return;const m=String(ev.clipboardData&&ev.clipboardData.getData('text')||'').trim().match(/^(\d{1,2})[.\/ -]?(\d{1,2})[.\/ -]?(\d{4}|\d{2})$/);if(!m)return;const v=(m[3].length===2?'20':'')+m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'),alt=e.value;e.value=v;if(!e.value){e.value=alt;return}ev.preventDefault();start=v;tippt=false;melde(e)},true);
})();

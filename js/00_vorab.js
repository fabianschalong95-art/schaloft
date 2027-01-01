/* SchaLoft 00: läuft im Kopf, bevor etwas zu sehen ist. */
/* Höhe der oberen Leiste für klebende Elemente */
(function(){function f(){var t=document.querySelector('.top');if(t)document.documentElement.style.setProperty('--hh',t.offsetHeight+'px')}window.addEventListener('load',f);window.addEventListener('resize',f);document.addEventListener('DOMContentLoaded',f);try{new ResizeObserver(f).observe(document.documentElement)}catch(e){}})();
/* Gesperrt? Dann gar nicht erst Inhalte zeigen */
try{if(localStorage.getItem('lock1'))document.documentElement.classList.add('locked')}catch(e){}
/* In einem fremden Rahmen geöffnet? Dann nichts anzeigen */
if(window.top!==window.self)document.documentElement.classList.add('rahmen');

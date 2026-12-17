/* Loud Thinking – the landing cover (20 November 2026).
   A few pages over the figure on arrival: the title in Sarah-Jane's hand, then short notes on finding your way.
   A click, a tap, Space, Enter or → turns the page; ← goes back; Skip or Escape closes it; after the last page it fades
   into the figure. Shown on every visit – nothing is stored in the browser (the privacy notice allows only two items).
   "Introduction" beside the plate's buttons opens it again. Reduced motion: no fades. */
(function(){
'use strict';
var cover=document.getElementById('cover'); if(!cover) return;
var pages=[].slice.call(cover.querySelectorAll('.cpage')), dots=cover.querySelector('.cdots'), i=0, back=null;
/* the visitors’ marks sit still behind the title, where they sit on the plate (figure.js, LT_traces) – a layer of its own, under the pages */
var tl=document.createElement('div'); tl.className='ctraces'; tl.setAttribute('aria-hidden','true'); cover.insertBefore(tl,cover.firstChild);
var tTimer=0;
function tracesOn(){var started=false; clearInterval(tTimer);
  function go(){if(!window.LT_traces) return; if(!started){LT_traces.start(tl); started=true;} else LT_traces.sync();}
  go(); tTimer=setInterval(go,started?2000:500);} /* the figure's script may still be loading: keep trying */
function tracesOff(){clearInterval(tTimer); tTimer=0; if(window.LT_traces) LT_traces.stop();}
var RM=function(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);};
/* each dot goes to its own page, forwards or back (17 December 2026 – they used to turn forward like the rest of the cover) */
if(dots) dots.innerHTML=pages.map(function(_,k){return '<button type="button" class="cdotb" data-page="'+k+'" aria-label="Page '+(k+1)+'"><span class="cdot"></span></button>';}).join('');
function show(k){
  i=Math.max(0,Math.min(pages.length-1,k));
  cover.classList.toggle('texty',i>0); /* the marks step back while a page of writing is showing (22 November 2026) */
  pages.forEach(function(p,n){p.classList.toggle('on',n===i); p.setAttribute('aria-hidden',String(n!==i));});
  if(dots) [].forEach.call(dots.children,function(d,n){d.firstChild.classList.toggle('on',n===i); if(n===i) d.setAttribute('aria-current','page'); else d.removeAttribute('aria-current');});
  var nx=cover.querySelector('.cnext'); if(nx) nx.textContent='Continue →';
  var st=cover.querySelector('.cstatus'); if(st) st.textContent='Page '+(i+1)+' of '+pages.length;
}
/* the title writes itself on (23 November 2026, Sarah-Jane's choice): each time the cover opens, her drawn title is
   uncovered from left to right over about two seconds, as if the pen were moving across, then stays. Reduced motion:
   it simply shows. Its alt text and the page title name it throughout. */
function writeTitle(){var n=0, iv=setInterval(function(){if(window.LT_traces&&LT_traces.write){clearInterval(iv); LT_traces.write();} else if(++n>40) clearInterval(iv);},50);} /* drawn in the marks' own layer (figure.js) */
var fromPlate=true; /* false only for the cover shown on arrival */
function open(){back=document.activeElement; cover.hidden=false; cover.classList.remove('out'); document.documentElement.classList.add('covered'); show(0); tracesOn(); writeTitle();
  if(!cover.hasAttribute('tabindex')) cover.setAttribute('tabindex','-1'); try{cover.focus({preventScroll:true});}catch(e){}}
function close(){
  if(cover.hidden) return;
  document.documentElement.classList.remove('covered');
  if(RM()){cover.hidden=true; tracesOff(); restore(); return;}
  cover.classList.add('out'); setTimeout(function(){cover.hidden=true; cover.classList.remove('out'); tracesOff(); restore();},800);
}
function restore(){var b=back; back=null; if(b&&b.focus&&document.contains(b)&&b!==document.body) try{b.focus({preventScroll:true});}catch(e){}}
/* the way on from the last page leads to the non-linear versions; the plate comes last, reached from there or by the
   cover's own "Make marks and comments here" (17 December 2026, Sarah-Jane: "finally the visitor gets to see what's
   forming them"). Skip and Escape still close onto the plate. */
/* the cover stays over the plate while it goes (the plate showed for a moment otherwise): only its contents fade, to white */
function onward(){if(RM()){location.href='nonlinear.html'; return;}
  [].forEach.call(cover.children,function(c){c.style.transition='opacity .5s'; c.style.opacity=0;});
  setTimeout(function(){location.href='nonlinear.html';},500);}
function next(){if(i<pages.length-1) show(i+1); else onward();}
cover.addEventListener('click',function(ev){
  /* Skip on arrival goes on to the representations, like Continue (17 December 2026, Sarah-Jane); when the cover was
     reopened from the plate (Introduction, the title), Skip returns to the plate */
  if(ev.target.closest('.cskip')){ev.preventDefault(); if(fromPlate) close(); else onward(); return;}
  var db=ev.target.closest('.cdotb'); if(db){ev.preventDefault(); show(+db.getAttribute('data-page')); return;}
  if(ev.target.closest('.ctgo')){ev.preventDefault(); close(); return;} /* "Make marks and comments here" (17 December 2026) closes the cover onto the figure */
  if(ev.target.closest('a')) return; /* links inside a page work as links */
  next();
});
document.addEventListener('keydown',function(ev){
  if(cover.hidden) return;
  if(ev.key==='Escape'){ev.preventDefault(); close();}
  else if(ev.key==='ArrowRight'||ev.key==='PageDown'){ev.preventDefault(); next();}
  else if(ev.key==='ArrowLeft'||ev.key==='PageUp'){ev.preventDefault(); show(i-1);}
},true);
/* Swipe with a thumb (20 November 2026): left for the next page, right for the one before. A tap still turns forward. */
var sx=null, sy=null, swiped=false;
cover.addEventListener('touchstart',function(ev){var t=ev.touches[0]; sx=t.clientX; sy=t.clientY; swiped=false;},{passive:true});
cover.addEventListener('touchend',function(ev){
  if(sx===null) return; var t=ev.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy; sx=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){swiped=true; if(dx<0) next(); else show(i-1);}
},{passive:true});
cover.addEventListener('click',function(ev){if(swiped){swiped=false; ev.stopImmediatePropagation(); ev.preventDefault();}},true);
var again=document.getElementById('introBtn'); if(again) again.addEventListener('click',open);
/* the title above the plate opens the cover too (4 December 2026); without script it is a plain link to the page, which opens on the cover */
var tlink=document.getElementById('titleLink'); if(tlink) tlink.addEventListener('click',function(ev){if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button>0) return; ev.preventDefault(); open();});
/* Coming back from the relations view (index.html#plate) goes straight to the plate, without the cover. */
/* Phones open on the four non-linear versions (6 December 2026, Sarah-Jane: a phone invites image first, and phones are
   for reading). Only an arrival with no particular place asked for: #plate (the figure) and #intro (the cover) stay here. */
var PHONE_ARRIVAL=!location.hash&&!!(window.matchMedia&&matchMedia('(hover:none) and (pointer:coarse)').matches)&&Math.min(screen.width,screen.height)<=500;
if(PHONE_ARRIVAL){location.replace('nonlinear.html');}
else if(location.hash==='#plate') cover.hidden=true; else {open(); fromPlate=false;}
})();

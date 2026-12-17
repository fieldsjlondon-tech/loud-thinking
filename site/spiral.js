/* Loud Thinking – spiral (sketch, 6 December 2026): the same sources and marks, the years wound into a spiral. 1879 sits
   at the centre; each turn is one period (25, 50 or 100 years), so years a period apart sit on the same ray and the figure
   shows recurrence and return rather than progress. Two inks only: black for sources, red for marks and connections.
   Reads timeline.json and /api/records; stores and sends nothing. */
(function(){
'use strict';
var HAND='#7A1F1F', NS='http://www.w3.org/2000/svg', Y0=1879, Y1=2026, PERIOD=50, WIND=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches), t0=0, W=800, C=W/2, R0=24, R1=W/2-30;
var fig=document.getElementById('spfig'), T=null, recs=[];
function el(t,a,p){var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e;}
function pos(year,lift){var f=(year-Y0)/(Y1-Y0), a=(year-Y0)/PERIOD*2*Math.PI-Math.PI/2, r=R0+(R1-R0)*f+(lift||0); return [C+r*Math.cos(a), C+r*Math.sin(a)];}
function draw(){
  fig.innerHTML=''; var svg=el('svg',{viewBox:'0 0 '+W+' '+W},fig);
  /* the spiral itself, faint, with a year at the start of each turn */
  var d=''; for(var y=Y0;y<=Y1;y+=0.25){var p=pos(y); d+=(y===Y0?'M':'L')+p[0].toFixed(1)+' '+p[1].toFixed(1);}
  el('path',{d:d,fill:'none',stroke:'#000','stroke-opacity':0.18,'stroke-width':1},svg);
  for(var t=Y0;t<=Y1+0.01;t+=PERIOD){var q=pos(t); var tx=el('text',{x:q[0]+6,y:q[1]-6,'font-size':10,'font-family':'Helvetica Neue, Arial, sans-serif','fill-opacity':0.55},svg); tx.textContent=Math.round(t);}
  var lane={}; T.strands.forEach(function(s,i){lane[s.name]=i;}); var n=T.strands.length;
  function lift(strand){return ((lane[strand]||0)-(n-1)/2)*2.2;} /* thinkers sit a hair apart across the line */
  var at={}, E={}; T.entries.forEach(function(e){E[e.id]=e;});
  T.entries.forEach(function(e){var p=pos(e.year,lift(e.strand)); at[e.id]=p;
    var g=el('g',{transform:'translate('+p[0].toFixed(1)+','+p[1].toFixed(1)+')'},svg);
    if(e.type==='Text') el('rect',{x:-3,y:-3,width:6,height:6,fill:'#fff',stroke:'#000','stroke-width':1.1},g);
    else el('circle',{r:3,fill:'#fff',stroke:'#000','stroke-width':1.1},g);
    el('circle',{r:8,fill:'transparent'},g); NLTip.bind(g,NLTip.entry(e),e.strand+' '+e.year);});
  /* marks: on the plate at their own year; joined ones draw a red thread between their two sources */
  recs.forEach(function(r){var dd=r.data; if(!dd||dd.surface==='text') return;
    var A=dd.from&&at[dd.from], B=dd.to&&at[dd.to];
    if(A&&B){var d2='M'+A[0].toFixed(1)+' '+A[1].toFixed(1)+'Q'+C+' '+C+' '+B[0].toFixed(1)+' '+B[1].toFixed(1), tg=el('g',{},svg); el('path',{d:d2,fill:'none',stroke:HAND,'stroke-opacity':0.55,'stroke-width':1.1},tg); el('path',{d:d2,fill:'none',stroke:'transparent','stroke-width':9},tg); NLTip.bind(tg,NLTip.mark(r,E),'Connection by '+(r.author||'Anonymous')); return;}
    var yr=dd.pts&&dd.pts[0]&&+dd.pts[0][0]; if(!yr||yr<Y0||yr>Y1) return;
    var p=pos(yr,10), g=el('g',{transform:'translate('+p[0].toFixed(1)+','+p[1].toFixed(1)+')'},svg);
    if(dd.form==='note') el('path',{d:'M0 -4L4 0L0 4L-4 0Z',fill:'#fff',stroke:HAND,'stroke-width':1.2},g);
    else if(dd.form==='wonder') el('rect',{x:-5,y:-2,width:10,height:4,fill:HAND,'fill-opacity':0.35},g);
    else el('path',{d:'M-4 2Q0 -4 4 1.5',fill:'none',stroke:HAND,'stroke-width':1.6,'stroke-linecap':'round'},g);
    el('circle',{r:8,fill:'transparent'},g); NLTip.bind(g,NLTip.mark(r,E),(dd.form==='note'?'Note':'Mark')+' by '+(r.author||'Anonymous'));});
}
Promise.all([fetch('timeline.json').then(function(r){return r.json();}),fetch('/api/records',{cache:'no-store'}).then(function(r){return r.ok?r.json():{records:[]};}).catch(function(){return {records:[]};})])
.then(function(a){T=a[0]; recs=((a[1]&&a[1].records)||[]).filter(function(r){return r.kind==='mark'&&!r.deleted;}); draw(); if(WIND) requestAnimationFrame(wind);});
/* winding (Sarah-Jane's choice, 6 December 2026): the length of a turn eases slowly between 25 and 100 years and back
   (about 48 seconds a cycle), so different moments slide into line with each other and apart again */
function wind(ts){if(!WIND) return; if(!t0) t0=ts; var u=(ts-t0)/1000, f=0.5-0.5*Math.cos(u/48*2*Math.PI); PERIOD=25*Math.pow(4,f);
  var lab=document.getElementById('spturn'); if(lab) lab.textContent='One turn = '+Math.round(PERIOD)+' years';
  var open=document.querySelector('.rtip'); if(!document.hidden&&!(open&&open.style.display==='block')) draw(); else if(open&&open.style.display==='block') t0+=16; requestAnimationFrame(wind);}
document.getElementById('spbar').addEventListener('click',function(ev){var w=ev.target.closest('[data-wind]'); if(w){WIND=true; t0=0; [].forEach.call(this.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',String(x===w));}); requestAnimationFrame(wind); return;}
  var b=ev.target.closest('[data-p]'); if(!b) return; WIND=false; PERIOD=+b.getAttribute('data-p'); var lab=document.getElementById('spturn'); if(lab) lab.textContent='One turn = '+PERIOD+' years';
  [].forEach.call(this.querySelectorAll('[data-wind]'),function(x){x.setAttribute('aria-pressed','false');});
  [].forEach.call(this.querySelectorAll('[data-p]'),function(x){x.setAttribute('aria-pressed',String(x===b));}); if(T) draw();});
})();

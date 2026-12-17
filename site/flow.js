/* Loud Thinking – flow (6 December 2026): the thinkers as centres of a field, after the phase portraits of dynamical
   systems: each thinker's first entry (usually the birth) is a centre that the field turns around, alternately one way
   and the other, with a slow drift towards now. The field is drawn faintly in black (print); visitors' marks are red
   streams that leave from where they were made and drift along it, fading. Reduced motion: the field and the marks, still.
   Reads timeline.json and /api/records; stores and sends nothing. */
(function(){
'use strict';
var HAND='122,31,31', cv=document.getElementById('flow'), cx=cv.getContext('2d'), W=cv.width, H=cv.height;
var STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches), X0=1874, X1=2031, centres=[], srcs=[], seeds=[], parts=[], LANES=1;
function px(year){return 60+(year-X0)/(X1-X0)*(W-120);} function py(lane){return 60+lane/(LANES-1||1)*(H-120);}
function field(x,y){var vx=0.35, vy=0; centres.forEach(function(c,i){var dx=x-c.x, dy=y-c.y, d2=dx*dx+dy*dy+900, k=c.s*5200/d2; vx+=-dy*k/Math.sqrt(d2)*8; vy+=dx*k/Math.sqrt(d2)*8;}); var m=Math.hypot(vx,vy)||1; return [vx/m,vy/m];}
function drawField(){cx.fillStyle='#fff'; cx.fillRect(0,0,W,H); cx.strokeStyle='rgba(0,0,0,0.13)'; cx.lineWidth=1.2;
  for(var gx=30;gx<W;gx+=46) for(var gy=30;gy<H;gy+=46){var x=gx, y=gy; cx.beginPath(); cx.moveTo(x,y); for(var s=0;s<14;s++){var v=field(x,y); x+=v[0]*4; y+=v[1]*4; cx.lineTo(x,y);} cx.stroke();}
  srcs.forEach(function(s){cx.fillStyle='#fff'; cx.strokeStyle='#000'; cx.lineWidth=2; if(s.text){cx.fillRect(s.x-5,s.y-5,10,10); cx.strokeRect(s.x-5,s.y-5,10,10);} else {cx.beginPath(); cx.arc(s.x,s.y,5,0,7); cx.fill(); cx.stroke();}});
  cx.fillStyle='#000'; cx.font='22px Helvetica Neue, Arial, sans-serif'; centres.forEach(function(c){cx.fillText(c.name,c.x+12,c.y-12);});}
var base=null;
function frame(){cx.putImageData(base,0,0);
  parts.forEach(function(p){var v=field(p.x,p.y); p.trail.push([p.x,p.y]); if(p.trail.length>40) p.trail.shift(); p.x+=v[0]*2.2; p.y+=v[1]*2.2; p.age++;
    if(p.age>p.life||p.x<0||p.x>W||p.y<0||p.y>H){p.x=p.sx; p.y=p.sy; p.age=0; p.trail=[];}
    cx.beginPath(); p.trail.forEach(function(q,i){if(i) cx.lineTo(q[0],q[1]); else cx.moveTo(q[0],q[1]);}); cx.lineTo(p.x,p.y);
    cx.strokeStyle='rgba('+HAND+','+(0.85*(1-p.age/p.life)).toFixed(2)+')'; cx.lineWidth=2.4; cx.stroke();});
  requestAnimationFrame(frame);}
Promise.all([fetch('timeline.json').then(function(r){return r.json();}),fetch('/api/records',{cache:'no-store'}).then(function(r){return r.ok?r.json():{records:[]};}).catch(function(){return {records:[]};})])
.then(function(a){var T=a[0], lane={}; LANES=T.strands.length; T.strands.forEach(function(s,i){lane[s.name]=i;});
  var first={}; T.entries.forEach(function(e){if(!first[e.strand]||e.year<first[e.strand].year) first[e.strand]=e;});
  Object.keys(first).forEach(function(n,i){var e=first[n]; centres.push({name:n,x:px(e.year),y:py(lane[n]),s:(lane[n]%2?1:-1)});});
  var E={}; T.entries.forEach(function(e){E[e.id]=e; srcs.push({x:px(e.year),y:py(lane[e.strand]),text:e.type==='Text',e:e});});
  var recs=((a[1]&&a[1].records)||[]).filter(function(r){return r.kind==='mark'&&!r.deleted&&r.data&&r.data.surface!=='text'&&r.data.form!=='link'&&r.data.pts&&r.data.pts.length;});
  recs.forEach(function(r,i){var q=r.data.pts[0], l=(q[1]-5)/9; var sx=px(+q[0]), sy=py(Math.max(0,Math.min(LANES-1,l)));
    parts.push({sx:sx,sy:sy,x:sx,y:sy,age:Math.floor((i*37)%260),life:260,trail:[],r:r});});
  /* click or tap: the nearest source, or the nearest red stream (where it is now, or where it began), opens the reading box */
  cv.style.cursor='pointer'; cv.addEventListener('click',function(ev){var b=cv.getBoundingClientRect(), k=W/b.width, x=(ev.clientX-b.left)*k, y=(ev.clientY-b.top)*k, best=null, bd=26*k;
    srcs.forEach(function(s2){var d=Math.hypot(s2.x-x,s2.y-y); if(d<bd){bd=d; best={h:NLTip.entry(s2.e)};}});
    parts.forEach(function(p){var d=Math.min(Math.hypot(p.x-x,p.y-y),Math.hypot(p.sx-x,p.sy-y)); if(d<bd){bd=d; best={h:NLTip.mark(p.r,E)};}});
    if(best){ev.stopPropagation(); NLTip.show(best.h,ev.clientX,ev.clientY);} else NLTip.hide();});
  drawField(); base=cx.getImageData(0,0,W,H);
  if(STILL){parts.forEach(function(p){cx.fillStyle='rgb('+HAND+')'; cx.beginPath(); cx.arc(p.sx,p.sy,4,0,7); cx.fill();});} else requestAnimationFrame(frame);});
})();

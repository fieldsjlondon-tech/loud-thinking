/* Loud Thinking – relations view (20 November 2026; brief: reference/relations-view-brief.md).
   The figure's sources and visitors' marks with no line of time, placed only by relation. Reads timeline.json and the
   public list of marks (/api/records) – the same data the figure shows – and stores nothing, sends nothing.
   Relations: a mark joined at both ends (it sits between its two sources); joined at one end; a note placed near a dot
   on the plate; "Returns to" in the spreadsheet (the data's own); each work tied loosely to its thinker (a cluster, not a
   chain). Things with relations someone made are drawn to the middle; things with none settle at the edge.
   Float and tilt (22 November 2026, Sarah-Jane's request – replaces "no idle drifting" on phones and tablets): on a touch
   screen everything sways gently around its settled place, always, so the picture feels alive; tilting the phone leans
   the whole picture with a soft spring, the hand's marks moving further than the print's sources, so the two inks part
   like layers. Both are added when drawing only – the settled layout itself is unchanged. iPhones ask once, on the
   first tap, before giving the tilt; without it the float carries on alone. Reduced motion: neither.
   Movement, each with a purpose:
   - on opening, everything starts where it sits on the figure – laid out by time – and drifts into its place by relation;
   - drag anything to pull its threads: what it is tied to follows; let go and it settles;
   - hover or tap something: its own relations stay strong, the rest steps back;
   - click (or tap) anything to zoom into its cluster – it, what it is related to, and a source's fellow works; click
     empty space to step back out; or zoom with + / − / Fit, pinch, or Ctrl/⌘ + scroll, and drag the background to move;
   - new marks are fetched every minute; when there are some, the picture eases to its new shape.
   The simulation runs a fixed number of steps per frame, so the same data always settles to the same picture.
   Reduced motion: no drifting – the picture appears settled, and a drag settles at once. */
(function(){
'use strict';
var HAND='#7A1F1F', SANS='Helvetica Neue, Helvetica, Arial, sans-serif';
var fig=document.getElementById('rfig'), tip=document.getElementById('rtip'), sum=document.getElementById('rsum'), keyEl=document.getElementById('rkey');
var TOUCH=!!(window.matchMedia&&matchMedia('(hover:none) and (pointer:coarse)').matches);
var RM=function(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);};
/* phones (23 November 2026, Sarah-Jane's request – "no text, mainly moving non-linear image"): the picture fills the
   screen, upright, with the words tucked away; one finger moves it about, two zoom. */
var PHONE=TOUCH&&Math.min(screen.width,screen.height)<=500;
if(PHONE) document.documentElement.classList.add('rphone');
var NS='http://www.w3.org/2000/svg', W=1000, Hh=820;
if(PHONE){var fw=Math.max(300,innerWidth), fh=Math.max(300,innerHeight-110); W=600; Hh=Math.round(Math.max(600,Math.min(1300,600*fh/fw)));}
var CX=W/2, CY=Hh/2+(PHONE?0:6), R=Math.min(W,Hh)/2-(PHONE?36:60);
var RECORDS=(/[?&]records=([\w.-]+)/.exec(location.search)||[])[1]||'/api/records';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function hash(s){var h=2166136261; for(var i=0;i<s.length;i++){h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return (h>>>0)/4294967296;}
function dateWords(t){var d=new Date(typeof t==='number'?t:Date.parse(t)); return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}
function short(t,n){t=String(t||'').replace(/\s+/g,' ').trim(); return t.length>n?t.slice(0,n-1)+'…':t;}
function el(tag,attrs,parent){var e=document.createElementNS(NS,tag); for(var k in attrs) e.setAttribute(k,attrs[k]); if(parent) parent.appendChild(e); return e;}

/* the browser's ownership token – the same one the figure uses (one of the two things the privacy notice allows) */
var OWNER_KEY='interference-owner-token', TOKEN=null;
try{TOKEN=localStorage.getItem(OWNER_KEY);}catch(e){}
function ensureToken(){if(TOKEN&&/^[A-Za-z0-9_-]{32,128}$/.test(TOKEN)) return TOKEN; var b=new Uint8Array(32); crypto.getRandomValues(b); var t=''; for(var i=0;i<b.length;i++) t+=String.fromCharCode(b[i]);
  TOKEN=btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); try{localStorage.setItem(OWNER_KEY,TOKEN);}catch(e){} return TOKEN;}
var hold=0, ramp=1000, T=null, nodes=[], NBY={}, edges=[], alpha=0, running=false, dragN=null, focusN=null, sig='';
var svg, gView, gRings, gEdges, gNodes, view={k:1,x:0,y:0}, CONNECT=false, pickA=null, pickDown=null, lastSaved=null;

Promise.all([fetch('timeline.json',{cache:'no-cache'}).then(function(r){return r.json();}),fetchMarks()])
.then(function(a){T=a[0]; setup(); rebuild(a[1],true); setInterval(function(){fetchMarks().then(function(recs){rebuild(recs,false);});},60000);},
      function(){fig.innerHTML='<p style="padding:20px 0">The data could not be loaded. Please reload the page.</p>';});
function fetchMarks(){return fetch(RECORDS,{cache:'no-store',headers:TOKEN?{'x-owner-token':TOKEN}:{}}).then(function(r){return r.ok?r.json():{records:[]};}).then(function(j){return (j&&j.records)||[];}).catch(function(){return [];});}

/* ---------- data → nodes and relations ---------- */
function rebuild(recs,first){
  var all=recs.filter(function(r){return r.kind==='mark'&&!r.deleted&&r.data&&Array.isArray(r.data.pts);});
  var marks=all.filter(function(r){return r.data.form!=='link';}), conns=all.filter(function(r){return r.data.form==='link';}); /* connections between any two things (23 November 2026) are relations, not things */
  var s=all.map(function(r){return r.id+(r.updated||'');}).sort().join(',');
  if(s===sig) return; sig=s;
  var lane={}; T.strands.forEach(function(st,i){lane[st.name]=5+i*9;});
  var H=10+9*(T.strands.length-1);
  /* where a thing sits on the figure – the start, laid out by time */
  function plate(x,y){return [((x-1952)/80), ((y-H/2)/H)*1.1];}
  var old=NBY; nodes=[]; NBY={}; edges=[];
  function add(n){var o=old[n.id]; n.deg=0; n.made=0; if(o){n.x=o.x;n.y=o.y;n.fx=o.fx;n.fy=o.fy;} else {n.x=n.p0[0]+(hash(n.id)-0.5)*0.01; n.y=n.p0[1]+(hash(n.id+'y')-0.5)*0.01; n.fresh=!first;} n.vx=0; n.vy=0; nodes.push(n); NBY[n.id]=n; return n;}
  function tie(a,b,k,made,ink){if(!a||!b||a===b) return; edges.push({a:a,b:b,k:k,ink:ink,made:made}); a.deg++; b.deg++; if(made){a.made++; b.made++;}}
  T.entries.forEach(function(e){add({id:e.id,src:true,e:e,p0:plate(e.year,lane[e.strand]||0),date:e.year});});
  var by={}; T.entries.forEach(function(e){(by[e.strand]=by[e.strand]||[]).push(e);});
  Object.keys(by).forEach(function(k){var l=by[k].slice().sort(function(a,b){return a.year-b.year;}); for(var i=1;i<l.length;i++) tie(NBY[l[0].id],NBY[l[i].id],0.02,false,'print');});
  T.entries.forEach(function(e){(e.returns||[]).forEach(function(r){tie(NBY[e.id],NBY[r],0.12,true,'print');});});
  var times=marks.map(function(r){return Date.parse(r.created)||0;}).filter(Boolean);
  var t0=times.length?Math.min.apply(null,times):Date.now(), t1=times.length?Math.max.apply(null,times):t0+1;
  marks.forEach(function(r){
    var d=r.data, onText=d.surface==='text', q=d.pts[0]||[1990,H/2];
    var m=add({id:r.id,mark:true,r:r,p0:onText?[((Date.parse(r.created)||t1)-t0)/((t1-t0)||1)*1.6-0.8,0.75]:plate(q[0],q[1]),t:Date.parse(r.created)||t1});
    if(onText) return; /* marks on the writing have nothing on the plate to relate to (yet) */
    var A=d.from&&NBY[d.from], B=d.to&&NBY[d.to];
    if(A&&B){tie(m,A,0.1,true,'hand'); tie(m,B,0.1,true,'hand');}
    else if(A||B) tie(m,A||B,0.06,true,'hand');
    else if(d.form==='note'&&d.pts[0]){var p=d.pts[0], best=null, bd=8; T.entries.forEach(function(e){var dd=Math.hypot(e.year-p[0],(lane[e.strand]||0)-p[1]); if(dd<bd){bd=dd;best=e;}}); if(best) tie(m,NBY[best.id],0.06,true,'hand');}
  });
  conns.forEach(function(r){tie(NBY[r.data.from],NBY[r.data.to],0.1,true,'hand');}); /* a connection pulls its two things together like any relation someone made */
  nodes.forEach(function(v){v.op=v.src?0.45+0.55*((v.e.year-1879)/(2026-1879)):0.5+0.5*((v.t-t0)/((t1-t0)||1));});
  draw();
  summary();
  fitScale(true); place();
  if(first&&!RM()){hold=60; ramp=0;}
  heat(first?1:0.5);
}

/* ---------- forces (as before), run step by step ---------- */
function tick(a){
  var n=nodes.length;
  for(var i=0;i<n;i++){var p=nodes[i]; for(var j=i+1;j<n;j++){var b=nodes[j], dx=p.x-b.x, dy=p.y-b.y, d2=dx*dx+dy*dy+1e-4, f=0.0009/d2*a; p.vx+=dx*f; p.vy+=dy*f; b.vx-=dx*f; b.vy-=dy*f;}}
  edges.forEach(function(e){var dx=e.b.x-e.a.x, dy=e.b.y-e.a.y, d=Math.sqrt(dx*dx+dy*dy)||1e-3, f=e.k*(d-0.06)*a; e.a.vx+=dx/d*f; e.a.vy+=dy/d*f; e.b.vx-=dx/d*f; e.b.vy-=dy/d*f;});
  nodes.forEach(function(v){
    if(v.fx!=null){v.x=v.fx; v.y=v.fy; v.vx=v.vy=0; return;}
    var r=Math.sqrt(v.x*v.x+v.y*v.y)||1e-3, target=v.made?0.5/(1+v.made):0.95, f=0.05*(r-target)*a;
    v.vx-=v.x/r*f; v.vy-=v.y/r*f; v.x+=v.vx; v.y+=v.vy; v.vx*=0.6; v.vy*=0.6;
  });
}
function heat(a){
  alpha=Math.max(alpha,a);
  if(RM()){while(alpha>0.004){tick(alpha); alpha*=0.994;} alpha=0; fitScale(true); place(); return;}
  if(!running){running=true; requestAnimationFrame(frame);}
}
function frame(){
  /* on opening: a moment on the timeline, then the drift eases in – one step a frame, so it can be watched */
  if(hold>0){hold--; if(hold>0){place(); requestAnimationFrame(frame); return;}}
  var ease=Math.min(1,++ramp/90); tick(alpha*ease); alpha*=ease<1?1:0.994;
  fitScale(false); place();
  if(alpha>0.004||dragN){if(alpha<0.02&&dragN) alpha=0.02; requestAnimationFrame(frame);} else {running=false; alpha=0;}
}

/* ---------- drawing: built once, then only moved ---------- */
function setup(){
  fig.innerHTML='';
  svg=el('svg',{viewBox:'0 0 '+W+' '+Hh,role:'img','aria-label':'Relations: sources and visitors’ marks placed by relation, not time'},fig);
  gView=el('g',{},svg);
  gRings=el('g',{},gView);
  el('ellipse',{cx:CX,cy:CY,rx:R*0.35,ry:R*0.35*YS,fill:'none',stroke:'#000','stroke-opacity':0.08},gRings);
  el('ellipse',{cx:CX,cy:CY,rx:R*1.04,ry:R*1.04*YS,fill:'none',stroke:'#000','stroke-opacity':0.08},gRings);
  var t1=el('text',{x:CX,y:CY-R*0.35*YS-6,'text-anchor':'middle','font-family':SANS,'font-size':10,'fill-opacity':0.35},gRings); t1.textContent='relational';
  var t2=el('text',{x:CX,y:CY-R*1.04*YS-6,'text-anchor':'middle','font-family':SANS,'font-size':10,'fill-opacity':0.35},gRings); t2.textContent='fixed';
  gEdges=el('g',{class:'edges'},gView); gNodes=el('g',{class:'nodes'},gView);
  /* zoom controls */
  var bar=document.createElement('div'); bar.className='rzoom'; bar.innerHTML='<button data-connect aria-pressed="false" class="rconnect"><img src="images/icons/connect.png" alt="" class="rico">Connect</button><button data-z="in" aria-label="Zoom in" title="Zoom in"><img src="images/icons/plus.png" alt="" class="rico"></button><button data-z="out" aria-label="Zoom out" title="Zoom out"><img src="images/icons/minus.png" alt="" class="rico"></button><button data-z="fit" aria-label="Fit" title="Fit"><img src="images/icons/fit.png" alt="" class="rico"></button>'; fig.appendChild(bar);
  bar.addEventListener('click',function(ev){if(ev.target.closest('[data-connect]')){setConnect(!CONNECT); return;} var b=ev.target.closest('[data-z]'); if(!b) return; var z=b.getAttribute('data-z'); if(z==='fit'){view={k:1,x:0,y:0};} else zoomAt(CX,CY,z==='in'?1.4:1/1.4); applyView();});
  bindInput();
}
var YS=PHONE?Math.max(1,(Hh/2-40)/R):1; /* a phone's tall screen: the picture is stretched upright to fill it */
function P(v){var o=off(v); return [CX+v.x*R*SC+o[0], CY+v.y*R*SC*YS+o[1]];}
/* ---------- float and tilt (22 November 2026) ---------- */
var FLOAT=TOUCH&&!RM(), FT=0, tilt={x:0,y:0,vx:0,vy:0,tx:0,ty:0,on:false,b0:null};
function off(v){
  if(!FLOAT||v===dragN) return [0,0];
  /* sizes are in screen pixels, turned into the picture's own units – on a phone the picture is drawn small, so
     the first version's 2–3 units came to about one pixel and looked still (Sarah-Jane, 23 November 2026) */
  var u=pxUnit(), h=hash(v.id), h2=hash(v.id+'f'), amp=(v.mark?7:4.5)*u, w1=2*Math.PI/(6+5*h), w2=2*Math.PI/(8+6*h2);
  var depth=(v.mark?1:0.45)*u;
  return [amp*Math.sin(FT*w1+h*6.28)+tilt.x*depth, amp*Math.cos(FT*w2+h2*6.28)+tilt.y*depth];}
var PXU=1, PXT=0;
function pxUnit(){if(FT-PXT>1||PXT===0){PXT=FT||1e-6; var w=svg&&svg.getBoundingClientRect().width; PXU=w?W/w/Math.max(1,view.k):1;} return PXU;}
function onTilt(ev){if(ev.gamma==null) return; if(tilt.b0==null) tilt.b0=ev.beta||0; tilt.on=true;
  var gx=Math.max(-1,Math.min(1,(ev.gamma||0)/30)), gy=Math.max(-1,Math.min(1,((ev.beta||0)-tilt.b0)/30));
  tilt.tx=gx*24; tilt.ty=gy*24;} /* up to 24 screen px for the marks, about 11 for the sources */
function askTilt(){document.removeEventListener('pointerdown',askTilt,true);
  var D=window.DeviceOrientationEvent; if(!D) return;
  if(typeof D.requestPermission==='function'){D.requestPermission().then(function(r){if(r==='granted') addEventListener('deviceorientation',onTilt);}).catch(function(){});}
  else addEventListener('deviceorientation',onTilt);}
var lastFT=0;
function floatLoop(ts){
  if(!document.hidden){var dt=lastFT?Math.min(0.05,(ts-lastFT)/1000):0; FT+=dt;
    /* the lean follows the phone with a soft spring: pulled towards the tilt, slowed, so it overshoots a little and settles */
    tilt.vx+=(tilt.tx-tilt.x)*0.04; tilt.vy+=(tilt.ty-tilt.y)*0.04; tilt.vx*=0.86; tilt.vy*=0.86; tilt.x+=tilt.vx; tilt.y+=tilt.vy;
    if(!running&&nodes.length&&nodes[0].el) place();}
  lastFT=ts; requestAnimationFrame(floatLoop);}
if(FLOAT){document.addEventListener('pointerdown',askTilt,true); if(!(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function')) askTilt(); requestAnimationFrame(floatLoop);}
var SC=1; /* the picture is kept inside the outer ring as it moves (eased, so it doesn't jump) */
function fitScale(now){var m=1; nodes.forEach(function(v){var r=Math.sqrt(v.x*v.x+v.y*v.y); if(r>m) m=r;}); var t=1/m; SC=now?t:SC+(t-SC)*0.08;}
function glyph(v){
  if(v.src){var e=v.e;
    if(e.type==='Text') return '<rect x="-4" y="-4" width="8" height="8" fill="#fff" stroke="#000" stroke-width="1.3"/>';
    if(e.type==='Birth') return '<circle r="5" fill="#fff" stroke="#000" stroke-width="1.6"/><circle r="1.4"/>';
    if(e.type==='Death') return '<rect x="-4" y="-4" width="8" height="8" fill="#fff" stroke="#000" stroke-width="1.3"/><path d="M-4 4L4 -4" stroke="#000"/>';
    return '<circle r="4" fill="#fff" stroke="#000" stroke-width="1.3"/>';}
  var d=v.r.data;
  if(d.form==='note') return '<path d="M0 -6L6 0L0 6L-6 0Z" fill="#fff" stroke="'+HAND+'" stroke-width="1.6"/><path d="M-2.6 -1.3H2.6M-2.6 1.3H2.6" stroke="'+HAND+'"/>';
  if(d.form==='wonder') return '<rect x="-7" y="-3" width="14" height="6" fill="'+HAND+'" fill-opacity="0.35"/>';
  return '<path d="M-6 3Q0 -6 6 2" fill="none" stroke="'+HAND+'" stroke-width="2.2" stroke-linecap="round"/>';
}
function draw(){
  gEdges.innerHTML=''; gNodes.innerHTML='';
  edges.forEach(function(e){var faint=!e.made&&e.ink==='print';
    e.el=el('line',{stroke:e.ink==='hand'?HAND:'#000','stroke-width':faint?0.5:0.9,'stroke-opacity':faint?0.18:0.7,class:faint?'tie':'rel'},gEdges);});
  nodes.forEach(function(v){
    var g=el('g',{'data-n':v.id,tabindex:0,role:'button',opacity:v.op.toFixed(2)},gNodes);
    var lab='';
    if(v.src&&(v.e.type==='Birth'||v.made)) lab='<text x="'+(PHONE?11:8)+'" y="'+(PHONE?5:3.5)+'" font-family="'+SANS+'" font-size="'+((v.made?10.5:9.5)*(PHONE?1.6:1))+'"'+(v.made?'':' fill-opacity="0.6"')+'>'+esc(v.e.type==='Birth'?v.e.strand:v.e.strand+' '+v.e.year)+'</text>';
    g.innerHTML='<circle class="hit" r="'+(PHONE?16:10)+'" fill="transparent"/>'+(PHONE?'<g transform="scale(1.4)">'+glyph(v)+'</g>':glyph(v))+lab;
    g.setAttribute('aria-label',v.src?v.e.strand+' '+v.e.year+': '+(v.e.orig||v.e.event):(v.r.data.form==='note'?'Note':v.r.data.form==='wonder'?'Wondering mark':'Mark')+' by '+(v.r.author||'Anonymous'));
    v.el=g;
  });
  if(focusN&&NBY[focusN.id]) setFocus(NBY[focusN.id]); else focusN=null;
  place();
}
function place(){
  nodes.forEach(function(v){var p=P(v); v.el.setAttribute('transform','translate('+p[0].toFixed(1)+','+p[1].toFixed(1)+')');});
  edges.forEach(function(e){var a=P(e.a), b=P(e.b); e.el.setAttribute('x1',a[0].toFixed(1)); e.el.setAttribute('y1',a[1].toFixed(1)); e.el.setAttribute('x2',b[0].toFixed(1)); e.el.setAttribute('y2',b[1].toFixed(1));});
}
function applyView(){gView.setAttribute('transform','translate('+view.x.toFixed(1)+','+view.y.toFixed(1)+') scale('+view.k.toFixed(3)+')'); fig.classList.toggle('zoomed',view.k>1.01);}
function zoomAt(px,py,f){var k=Math.min(8,Math.max(1,view.k*f)); f=k/view.k; view.x=px-(px-view.x)*f; view.y=py-(py-view.y)*f; view.k=k; if(k===1&&!PHONE){view.x=0;view.y=0;}}
function svgPt(ev){var r=svg.getBoundingClientRect(); return [(ev.clientX-r.left)*W/r.width,(ev.clientY-r.top)*Hh/r.height];}
function toWorld(p){return [((p[0]-view.x)/view.k-CX)/(R*SC), ((p[1]-view.y)/view.k-CY)/(R*SC*YS)];}

/* ---------- reading: hover, focus, tap; a thing's own relations stay strong ---------- */
function relOf(v){return edges.filter(function(e){return (e.a===v||e.b===v)&&!(!e.made&&e.ink==='print');});}
function setFocus(v){
  focusN=v; svg.classList.toggle('focus',!!v);
  nodes.forEach(function(n){n.el.classList.remove('on');}); edges.forEach(function(e){e.el.classList.remove('on');});
  if(!v) return; v.el.classList.add('on');
  edges.forEach(function(e){if(e.a===v||e.b===v){e.el.classList.add('on'); e.a.el.classList.add('on'); e.b.el.classList.add('on');}});
}
function tipFor(v){
  var rel=relOf(v).map(function(e){var o=e.a===v?e.b:e.a; return o.src?o.e.strand+' '+o.e.year:'a mark by '+(o.r.author||'Anonymous');});
  var rw='<div class="tn">'+(rel.length?'Related to: '+esc(rel.join('; ')):'No relation made yet')+'</div>';
  if(v.src){var e=v.e; return '<div class="ty">'+e.year+(e.end?'–'+e.end:'')+' · '+esc(e.strand)+'</div>'+(e.orig?'<div class="to">'+esc(e.orig)+'</div>':'')+(e.event&&e.event!==e.orig?'<div class="te">'+esc(e.event)+'</div>':'')+rw;}
  var r=v.r, d=r.data, t=[d.note,d.fwd&&('→ '+d.fwd),d.back&&('← '+d.back)].filter(Boolean).join(' ');
  return '<div class="ty">'+(d.form==='note'?'Note':d.form==='wonder'?'Wondering mark':'Mark')+(d.surface==='text'?' on the writing':'')+' · '+esc(r.author||'Anonymous')+' · '+esc(dateWords(r.created))+'</div>'+(t?'<div class="te">'+esc(short(t,320))+'</div>':'')+rw;
}
function show(v,x,y){tip.innerHTML=tipFor(v); tip.style.display='block'; var w=tip.offsetWidth,h=tip.offsetHeight, X=x+14, Y=y+14; if(X+w>innerWidth-8) X=x-w-14; if(Y+h>innerHeight-8) Y=y-h-14; tip.style.left=Math.max(4,X)+'px'; tip.style.top=Math.max(4,Y)+'px';}
function hide(){tip.style.display='none';}
function nodeOf(ev){var g=ev.target.closest&&ev.target.closest('[data-n]'); return g?NBY[g.getAttribute('data-n')]:null;}

/* ---------- input ---------- */
function bindInput(){
  var pan=null, moved=false, pinch=null, pts={}, down=[0,0];
  svg.addEventListener('pointerdown',function(ev){
    pts[ev.pointerId]=[ev.clientX,ev.clientY];
    if(Object.keys(pts).length===2){var k=Object.keys(pts); pinch={d:Math.hypot(pts[k[0]][0]-pts[k[1]][0],pts[k[0]][1]-pts[k[1]][1]),k:view.k}; dragN=null; pan=null; return;}
    var v=nodeOf(ev); moved=false; down=[ev.clientX,ev.clientY];
    if(CONNECT&&v){pickDown=v; ev.preventDefault(); return;} /* Connect: a tap picks, never drags */
    if(v){dragN=v; var w=toWorld(svgPt(ev)); v.fx=w[0]; v.fy=w[1]; try{svg.setPointerCapture(ev.pointerId);}catch(e){} hide(); setFocus(v); heat(0.3); ev.preventDefault(); return;}
    if(view.k>1.01||PHONE){pan={x:ev.clientX,y:ev.clientY,vx:view.x,vy:view.y}; try{svg.setPointerCapture(ev.pointerId);}catch(e){} ev.preventDefault();}
  });
  svg.addEventListener('pointermove',function(ev){
    if(pts[ev.pointerId]) pts[ev.pointerId]=[ev.clientX,ev.clientY];
    if(pinch){var k=Object.keys(pts); if(k.length===2){var d=Math.hypot(pts[k[0]][0]-pts[k[1]][0],pts[k[0]][1]-pts[k[1]][1]); var c=svgPt({clientX:(pts[k[0]][0]+pts[k[1]][0])/2,clientY:(pts[k[0]][1]+pts[k[1]][1])/2}); zoomAt(c[0],c[1],(pinch.k*d/pinch.d)/view.k); applyView();} return;}
    if(dragN){if(!moved&&Math.hypot(ev.clientX-down[0],ev.clientY-down[1])<5) return; var w=toWorld(svgPt(ev)); dragN.fx=w[0]; dragN.fy=w[1]; moved=true; if(RM()){tick(0.3); place();} return;}
    if(pan){var r=svg.getBoundingClientRect(), s=W/r.width; view.x=pan.vx+(ev.clientX-pan.x)*s; view.y=pan.vy+(ev.clientY-pan.y)*s; moved=true; applyView(); return;}
    if(ev.pointerType==='touch') return;
    var v=nodeOf(ev); if(v){show(v,ev.clientX,ev.clientY); if(focusN!==v) setFocus(v);} else {hide(); if(focusN) setFocus(null);}
  });
  function end(ev){
    delete pts[ev.pointerId]; if(Object.keys(pts).length<2) pinch=null;
    if(pickDown){var pv=pickDown; pickDown=null; if(Math.hypot(ev.clientX-down[0],ev.clientY-down[1])<8) pick(pv); return;}
    if(dragN){var v=dragN; v.fx=v.fy=null; dragN=null; heat(0.15); if(!moved){setFocus(v); zoomToCluster(v);} return;}
    if(pan){pan=null; return;}
  }
  svg.addEventListener('pointerup',end); svg.addEventListener('pointercancel',end);
  svg.addEventListener('lostpointercapture',function(ev){if(dragN||pan) end(ev);});
  svg.addEventListener('pointerleave',function(ev){if(!dragN&&!pan&&ev.pointerType!=='touch'){hide(); setFocus(null);}});
  svg.addEventListener('click',function(ev){if(CONNECT) return; if(!nodeOf(ev)&&!moved){hide(); setFocus(null); if(view.k>1.01) animateView({k:1,x:0,y:0});}}); /* a click on empty space steps back out */
  /* zoom with Ctrl/⌘ + scroll or a trackpad pinch; plain scrolling still scrolls the page */
  svg.addEventListener('wheel',function(ev){if(!(ev.ctrlKey||ev.metaKey)) return; ev.preventDefault(); var p=svgPt(ev); zoomAt(p[0],p[1],Math.exp(-ev.deltaY*0.01)); applyView();},{passive:false});
  fig.addEventListener('focusin',function(ev){var v=nodeOf(ev); if(!v) return; var b=v.el.getBoundingClientRect(); show(v,b.left+b.width/2,b.top+b.height/2); setFocus(v);});
  fig.addEventListener('focusout',function(){hide(); setFocus(null);});
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){hide(); setFocus(null);}});
  if(TOUCH) document.addEventListener('pointerdown',function(ev){if(!fig.contains(ev.target)&&!tip.contains(ev.target)){hide(); setFocus(null);}});
}


/* ---------- Connect (22 November 2026): tap one source, then another – a two-way relation, saved exactly like a
   Connect line made on the figure (a line from one dot to the other, with optional words each way), so it shows on
   the plate too, sends out ripples there, and appears in Admin's Connections. Phones too (Sarah-Jane's choice): this
   is the one thing a phone can add. Nothing new is stored in the browser – the figure's own ownership token is used. */
var cbox=document.createElement('div'); cbox.className='rconn'; cbox.setAttribute('role','status'); cbox.setAttribute('aria-live','polite'); cbox.hidden=true;
fig.parentNode.insertBefore(cbox,fig);
function laneOf(name){var i=T.strands.map(function(s){return s.name;}).indexOf(name); return i<0?0:5+i*9;}
function srcName(v){return v.e.strand+' '+v.e.year+(v.e.orig||v.e.event?' – '+short(v.e.orig||v.e.event,60):'');}
function ring(v,on){var r=v.el&&v.el.querySelector('.pickring'); if(on&&!r){r=el('circle',{class:'pickring',r:13,fill:'none',stroke:HAND,'stroke-width':2}); v.el.insertBefore(r,v.el.firstChild);} if(!on&&r) r.remove();}
function setConnect(on){
  CONNECT=on; var b=fig.querySelector('[data-connect]'); if(b) b.setAttribute('aria-pressed',String(on));
  fig.classList.toggle('connecting',on); if(pickA) ring(pickA,false); pickA=null; hide(); setFocus(null);
  if(on){cbox.hidden=false; cbox.innerHTML='<p><b>Connect:</b> '+(TOUCH?'tap':'click')+' one source, then another. <button data-cx>Done</button></p>';}
  else if(!lastSaved) cbox.hidden=true;
}
function pick(v){
  if(!v.src){cbox.innerHTML='<p>Only sources (the black squares and circles) can be connected here. <button data-cx>Done</button></p>'; return;}
  if(!pickA){pickA=v; ring(v,true); cbox.innerHTML='<p><b>From:</b> '+esc(srcName(v))+'. Now '+(TOUCH?'tap':'click')+' the source to connect it to. <button data-cx>Cancel</button></p>'; return;}
  if(v===pickA){ring(v,false); pickA=null; setConnect(true); return;}
  var A=pickA, B=v; ring(B,true);
  cbox.innerHTML='<form class="rform"><p><b>'+esc(srcName(A))+'</b><br>↔ <b>'+esc(srcName(B))+'</b></p>'+
    '<label>'+esc(A.e.strand+' '+A.e.year)+' → '+esc(B.e.strand+' '+B.e.year)+' (optional)<textarea name="fwd" maxlength="400" rows="2"></textarea></label>'+
    '<label>'+esc(B.e.strand+' '+B.e.year)+' → '+esc(A.e.strand+' '+A.e.year)+' (optional)<textarea name="back" maxlength="400" rows="2"></textarea></label>'+
    '<label>Sign it? (a pseudonym is fine – or leave blank)<input name="who" maxlength="60" autocomplete="off"></label>'+
    '<input name="hp" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">'+
    '<p><button type="submit">Save the connection</button> <button type="button" data-cx>Cancel</button> <span class="rmsg"></span></p></form>';
  var f=cbox.querySelector('form');
  f.onsubmit=function(ev){ev.preventDefault(); var msg=f.querySelector('.rmsg'), btn=f.querySelector('[type=submit]'); btn.disabled=true; msg.textContent='Saving…';
    var cut={window:3,counts:'all',order:'listed',ripples:'attached',reach:20,strands:T.strands.map(function(s){return s.name;})};
    var body={kind:'mark',author:f.who.value.trim(),hp:f.hp.value,data:{pts:[[A.e.year,laneOf(A.e.strand)],[B.e.year,laneOf(B.e.strand)]],arrows:'both',fwd:f.fwd.value.trim(),back:f.back.value.trim(),from:A.id,to:B.id,cut:cut}};
    fetch('/api/records',{method:'POST',cache:'no-store',headers:{'content-type':'application/json','x-owner-token':ensureToken()},body:JSON.stringify(body)})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok&&j.ok!==false,j:j};});},function(){return {ok:false,j:{error:'No connection – nothing was saved.'}};})
      .then(function(res){
        if(!res.ok){btn.disabled=false; msg.textContent='Not saved – '+((res.j&&res.j.error)||'please try again.'); return;}
        lastSaved=res.j.record&&res.j.record.id; ring(A,false); ring(B,false); pickA=null;
        cbox.innerHTML='<p>Connection saved – it is on the figure too. <button data-undo>Undo</button> <button data-cx>Done</button></p>';
        fetchMarks().then(function(recs){rebuild(recs,false);});});};
}
cbox.addEventListener('click',function(ev){
  if(ev.target.closest('[data-cx]')){ev.preventDefault(); lastSaved=null; if(pickA) ring(pickA,false); [].forEach.call(document.querySelectorAll('.pickring'),function(r){r.remove();}); pickA=null; setConnect(false); return;}
  if(ev.target.closest('[data-undo]')&&lastSaved){var id=lastSaved; cbox.innerHTML='<p>Undoing…</p>';
    fetch('/api/records/mark/'+encodeURIComponent(id),{method:'DELETE',cache:'no-store',headers:{'x-owner-token':ensureToken()}})
      .then(function(r){return r.ok;},function(){return false;}).then(function(ok){lastSaved=null;
        cbox.innerHTML=ok?'<p>Undone – the connection is removed. <button data-cx>Done</button></p>':'<p>Not undone – please try again, or remove it on the figure with the Eraser. <button data-cx>Done</button></p>';
        fetchMarks().then(function(recs){rebuild(recs,false);});});}
});

/* ---------- a click zooms into the cluster: the thing, what it is related to, and – for a source – its thinker's works ---------- */
function clusterOf(v){
  var set=[v];
  edges.forEach(function(e){if(e.made&&(e.a===v||e.b===v)) set.push(e.a===v?e.b:e.a);});
  if(v.src) nodes.forEach(function(n){if(n.src&&n.e.strand===v.e.strand) set.push(n);});
  return set;
}
function animateView(to,after){
  var from={k:view.k,x:view.x,y:view.y};
  if(RM()){view=to; applyView(); if(after) after(); return;}
  var t0=performance.now(), D=450;
  (function step(t){var f=Math.min(1,(t-t0)/D), e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
    view={k:from.k+(to.k-from.k)*e,x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e}; applyView();
    if(f<1) requestAnimationFrame(step); else if(after) after();})(t0);
}
function zoomToCluster(v){
  hide();
  var ps=clusterOf(v).map(P), xs=ps.map(function(p){return p[0];}), ys=ps.map(function(p){return p[1];});
  var x0=Math.min.apply(null,xs)-60, x1=Math.max.apply(null,xs)+120, y0=Math.min.apply(null,ys)-50, y1=Math.max.apply(null,ys)+50; /* room for labels on the right */
  var k=Math.max(1,Math.min(4,W/(x1-x0),Hh/(y1-y0))), cx=(x0+x1)/2, cy=(y0+y1)/2;
  animateView({k:k,x:W/2-cx*k,y:Hh/2-cy*k},function(){var b=v.el.getBoundingClientRect(); show(v,b.left+b.width/2,b.top+b.height/2);});
}

/* ---------- in words, and the key ---------- */
function summary(){
  var srcs=nodes.filter(function(v){return v.src;}), mks=nodes.filter(function(v){return v.mark;}), made=edges.filter(function(e){return e.made;});
  var top=srcs.filter(function(v){return v.made;}).sort(function(a,b){return b.made-a.made;}).slice(0,4).map(function(v){return v.e.strand+' '+v.e.year;});
  sum.textContent=srcs.length+' sources and '+mks.length+' marks; '+made.length+' relations made so far'+(top.length?' – the most related: '+top.join(', ')+'.':'.')+' '+mks.filter(function(v){return !v.made;}).length+' marks have no relation yet and sit at the edge. Click anything to zoom into its cluster (click empty space to step back); drag to pull its threads.';
  keyEl.innerHTML='<span><svg width="12" height="12"><rect x="2" y="2" width="8" height="8" fill="#fff" stroke="#000" stroke-width="1.3"/></svg>Text</span><span><svg width="12" height="12"><circle cx="6" cy="6" r="4" fill="#fff" stroke="#000" stroke-width="1.3"/></svg>Event</span><span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#fff" stroke="#000" stroke-width="1.6"/><circle cx="7" cy="7" r="1.4"/></svg>Thinker (birth)</span><span><svg width="16" height="12"><path d="M2 9Q8 0 14 8" fill="none" stroke="'+HAND+'" stroke-width="2.2" stroke-linecap="round"/></svg>Mark</span><span><svg width="14" height="14"><path d="M7 1L13 7L7 13L1 7Z" fill="#fff" stroke="'+HAND+'" stroke-width="1.6"/></svg>Note</span><span><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" stroke="'+HAND+'"/></svg>Relation someone made</span><span><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" stroke="#000"/></svg>Returns to (the data’s own)</span><span>Fainter = older</span>';
}
})();

/* ---------- limits on writing (23 November 2026, Sarah-Jane's request) ----------
   Under every box that has a character limit: the limit, how many characters are left as you type, and what to do if
   you need more. Added to any such box as it appears (notes, words on a line, queries, replies), so none is missed. */
(function(){
  function more(ta){return ta.name==='rtext'||/reply/i.test(ta.name)?'If you need more, add another reply, or share a link to a published document.'
    :'If you need more, write a series of notes or scribbles, numbered 1/2, 2/2…, or share a link to a published document.';}
  function fmt(n){return n.toLocaleString('en-GB');}
  function upd(ta){var p=ta.nextElementSibling; if(!p||!p.classList.contains('lim')) return; var max=+ta.getAttribute('maxlength'), left=max-ta.value.length;
    p.firstChild.textContent='Up to '+fmt(max)+' characters'+(ta.value.length?' – '+fmt(left)+' left':'')+'. ';}
  function add(root){[].forEach.call((root.querySelectorAll?root:document).querySelectorAll('textarea[maxlength]'),function(ta){
    if(ta.dataset.lim) return; ta.dataset.lim='1'; var p=document.createElement('p'); p.className='lim'; p.appendChild(document.createTextNode('')); p.appendChild(document.createTextNode(more(ta)));
    ta.parentNode.insertBefore(p,ta.nextSibling); upd(ta);});}
  document.addEventListener('input',function(ev){var t=ev.target; if(t&&t.tagName==='TEXTAREA'&&t.dataset.lim) upd(t);});
  new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1) add(n.parentNode||n);});});}).observe(document.body,{childList:true,subtree:true});
  add(document);
})();

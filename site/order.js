/* Loud Thinking – order of marking (6 December 2026): the figure's own history. x = the day each mark was made (first
   mark to today); y = the thinker's line it was made beside (its joined dot, else where it lies on the plate); marks on
   the writing in a row of their own beneath. Red: marks, and a connection's two ends joined by a thread. Black: the
   thinkers' names and the days. On opening, the marks appear in the order they were made (reduced motion: all at once).
   Reads timeline.json and /api/records; stores and sends nothing. */
(function(){
'use strict';
var HAND='#7A1F1F', NS='http://www.w3.org/2000/svg', W=960, L=130, R=20, TOP=24, ROW=34, fig=document.getElementById('ofig');
var STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* visitors' words, safe: escaped, and only plain web addresses become links, shown short (as on the figure) */
function words(t){return esc(t).replace(/https?:\/\/[^\s<>"']+/g,function(u){var raw=u.replace(/&amp;/g,'&'), d=''; try{d=new URL(raw).hostname.replace(/^www\./,'');}catch(e){return u;}
  return '<a href="'+u+'" target="_blank" rel="noopener noreferrer nofollow ugc">'+esc(raw.length>45?d+'/…':raw)+'</a>';}).replace(/\n/g,'<br>');}
var tip=document.createElement('div'); tip.className='rtip'; tip.setAttribute('role','dialog'); document.body.appendChild(tip);
function showTip(html,x,y){tip.innerHTML=html; tip.style.display='block'; tip.style.pointerEvents='auto'; var w=tip.offsetWidth,h=tip.offsetHeight, X=x+14, Y=y+14; if(X+w>innerWidth-8) X=x-w-14; if(Y+h>innerHeight-8) Y=y-h-14; tip.style.left=Math.max(4,X)+'px'; tip.style.top=Math.max(4,Y)+'px';}
function hideTip(){tip.style.display='none';}
document.addEventListener('keydown',function(ev){if(ev.key==='Escape') hideTip();});
document.addEventListener('click',function(ev){if(!tip.contains(ev.target)&&!(ev.target.closest&&ev.target.closest('[data-mk]'))) hideTip();});
function el(t,a,p){var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e;}
Promise.all([fetch('timeline.json').then(function(r){return r.json();}),fetch(((/[?&]records=([\w.-]+)/.exec(location.search)||[])[1])||'/api/records',{cache:'no-store'}).then(function(r){return r.ok?r.json():{records:[]};}).catch(function(){return {records:[]};})])
.then(function(a){var T=a[0], names=T.strands.map(function(s){return s.name;}), lane={}, E={};
  names.forEach(function(n,i){lane[n]=i;}); T.entries.forEach(function(e){E[e.id]=e;});
  var recs=((a[1]&&a[1].records)||[]).filter(function(r){return r.kind==='mark'&&!r.deleted&&r.data&&r.created;}).sort(function(x,y){return String(x.created).localeCompare(String(y.created));});
  if(!recs.length){fig.textContent='No marks yet.'; return;}
  var t0=Date.parse(recs[0].created), t1=Date.now(), rows=names.length+1, H=TOP+rows*ROW+40;
  var svg=el('svg',{viewBox:'0 0 '+W+' '+H},fig);
  function X(t){return L+(t-t0)/((t1-t0)||1)*(W-L-R);}
  function Y(i){return TOP+i*ROW+ROW/2;}
  names.concat(['the writing']).forEach(function(n,i){el('line',{x1:L,x2:W-R,y1:Y(i),y2:Y(i),stroke:'#000','stroke-opacity':0.12,'stroke-dasharray':'2 4'},svg);
    var tx=el('text',{x:L-10,y:Y(i)+4,'text-anchor':'end','font-size':12,'font-family':'Helvetica Neue, Arial, sans-serif','font-style':i===names.length?'italic':'normal'},svg); tx.textContent=n;});
  /* the days: a tick at the start of each week */
  for(var d=new Date(t0); d.getTime()<=t1; d.setDate(d.getDate()+7)){var x=X(d.getTime()); el('line',{x1:x,x2:x,y1:TOP+rows*ROW,y2:TOP+rows*ROW+6,stroke:'#000'},svg);
    var lt=el('text',{x:x,y:TOP+rows*ROW+20,'text-anchor':'middle','font-size':11,'font-family':'Helvetica Neue, Arial, sans-serif'},svg); lt.textContent=d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});}
  function rowOf(dd){if(dd.surface==='text') return names.length; var e=dd.from&&E[dd.from]||dd.to&&E[dd.to]; if(e) return lane[e.strand];
    var q=dd.pts&&dd.pts[0]; if(!q) return null; return Math.max(0,Math.min(names.length-1,Math.round((q[1]-5)/9)));}
  var items=[];
  recs.forEach(function(r,k){var dd=r.data, x=X(Date.parse(r.created)), jit=((k*37)%11-5)*1.6, g=el('g',{opacity:STILL?1:0},svg);
    var A=dd.from&&E[dd.from], B=dd.to&&E[dd.to];
    if(A&&B){var y1=Y(lane[A.strand]), y2=Y(lane[B.strand]); el('path',{d:'M'+x+' '+y1+'Q'+(x+18)+' '+((y1+y2)/2)+' '+x+' '+y2,fill:'none',stroke:HAND,'stroke-width':1.3,'stroke-opacity':0.8},g);
      el('circle',{cx:x,cy:y1,r:2.5,fill:HAND},g); el('circle',{cx:x,cy:y2,r:2.5,fill:HAND},g);}
    else {var row=rowOf(dd); if(row==null) return; var y=Y(row)+jit; g._pos=[x,Y(row)];
      if(dd.form==='note') el('path',{d:'M'+x+' '+(y-5)+'L'+(x+5)+' '+y+'L'+x+' '+(y+5)+'L'+(x-5)+' '+y+'Z',fill:'#fff',stroke:HAND,'stroke-width':1.3},g);
      else if(dd.form==='wonder') el('rect',{x:x-6,y:y-3,width:12,height:6,fill:HAND,'fill-opacity':0.35},g);
      else el('path',{d:'M'+(x-5)+' '+(y+2)+'Q'+x+' '+(y-5)+' '+(x+5)+' '+(y+2),fill:'none',stroke:HAND,'stroke-width':1.8,'stroke-linecap':'round'},g);}
    /* click (or tap, or Enter) to read what was said – what kind of mark, who, when, what it joins, and its words */
    var kind=dd.form==='note'?'Note':dd.form==='link'?'Connection':dd.form==='wonder'?'Wondering mark':'Mark', nm=function(e){return e.strand+' '+e.year+(e.orig||e.event?' – '+(e.orig||e.event):'');};
    var html='<div class="ty">'+esc(kind)+(dd.surface==='text'?' on the writing':'')+' · '+esc(r.author||'Anonymous')+' · '+esc(new Date(r.created).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}))+'</div>';
    if(A&&B) html+='<div class="tn">'+esc(nm(A))+'<br>↔ '+esc(nm(B))+'</div>'; else if(A||B) html+='<div class="tn">On '+esc(nm(A||B))+'</div>';
    if(dd.fwd) html+='<div class="te">'+(A&&B?esc(A.strand+' '+A.year+' → '+B.strand+' '+B.year)+': ':'→ ')+words(dd.fwd)+'</div>';
    if(dd.back) html+='<div class="te">'+(A&&B?esc(B.strand+' '+B.year+' → '+A.strand+' '+A.year)+': ':'← ')+words(dd.back)+'</div>';
    if(dd.note) html+='<div class="te">'+words(dd.note)+'</div>';
    if(!dd.fwd&&!dd.back&&!dd.note) html+='<div class="tn">No words – the mark itself.</div>';
el('circle',{cx:x,cy:(A&&B)?Y(lane[A.strand]):(rowOf(dd)!=null?Y(rowOf(dd))+jit:0),r:11,fill:'transparent'},g);
    g.setAttribute('data-mk','1'); g.setAttribute('tabindex','0'); g.setAttribute('role','button'); g.setAttribute('aria-label',kind+' by '+(r.author||'Anonymous')); g.style.cursor='pointer';
    (function(h){g.addEventListener('click',function(ev){var b=ev.currentTarget.getBoundingClientRect(); showTip(h,b.left+b.width/2,b.top+b.height/2);});
      g.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault(); var b=g.getBoundingClientRect(); showTip(h,b.left+b.width/2,b.top+b.height/2);}});})(html);
    items.push(g);});
  /* bunches (6 December 2026, Sarah-Jane: buried marks couldn't be read): marks on the same line within a few pixels of
     one another form a bunch; when the pointer comes onto it – or a finger taps it – it fans out into a ring, so each
     mark can be read, and closes again when the pointer leaves (or another bunch is opened) */
  var singles=items.filter(function(g){return g._pos;}).sort(function(a,b){return a._pos[1]-b._pos[1]||a._pos[0]-b._pos[0];}), bunches=[];
  singles.forEach(function(g){var b=bunches.filter(function(B){return Math.abs(B.y-g._pos[1])<2&&Math.abs(B.x1-g._pos[0])<12;})[0];
    if(b){b.m.push(g); b.x1=g._pos[0];} else bunches.push({m:[g],x0:g._pos[0],x1:g._pos[0],y:g._pos[1]});});
  var openB=null, TOUCHY=!!(window.matchMedia&&matchMedia('(hover:none)').matches);
  bunches.filter(function(B){return B.m.length>1;}).forEach(function(B){
    var cx=(B.x0+B.x1)/2, cy=B.y, n=B.m.length, R=Math.max(18,n*4.2), host=el('g',{class:'bunch'},svg);
    var pad=el('circle',{cx:cx,cy:cy,r:R+14,fill:'transparent','pointer-events':'none'},host);
    B.m.forEach(function(g){host.appendChild(g); g.style.transition='transform .25s ease';});
    function spread(on){if(on&&openB&&openB!==close) openB(); pad.setAttribute('pointer-events',on?'all':'none');
      B.m.forEach(function(g,i){var a=i/n*2*Math.PI-Math.PI/2; g.style.transform=on?'translate('+(cx+R*Math.cos(a)-g._pos[0]).toFixed(1)+'px,'+(cy+R*Math.sin(a)-g._pos[1]).toFixed(1)+'px)':'';});
      B.open=on; openB=on?close:null; host.parentNode.appendChild(host);}
    function close(){spread(false);}
    host.addEventListener('mouseenter',function(){spread(true);});
    host.addEventListener('mouseleave',function(){spread(false);});
    /* on touch, the first tap opens the bunch; a tap on a mark then reads it */
    host.addEventListener('click',function(ev){if(!B.open){ev.stopPropagation(); ev.preventDefault(); spread(true);}},true);
    host.addEventListener('focusin',function(){if(!B.open) spread(true);});
  });
  document.addEventListener('click',function(ev){if(openB&&TOUCHY&&!(ev.target.closest&&ev.target.closest('.bunch'))) openB();});
  if(!STILL){var i=0; (function step(){var n=Math.max(1,Math.ceil(items.length/90)); for(var j=0;j<n&&i<items.length;j++,i++){items[i].style.transition='opacity .5s'; items[i].setAttribute('opacity',1);} if(i<items.length) setTimeout(step,60);})();}
});
})();

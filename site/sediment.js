/* Loud Thinking – Sedimented Ripple Time (17 December 2026; Sarah-Jane's phrase, from an earlier work).
   Each day on which marks were made on the plate lays down one layer – the oldest at the bottom, the newest on top.
   Across every layer run the years (1879 to now), as on the plate. In its layer each mark lies as it was drawn, pressed
   flat to the layer's depth; a mark joined to a dot sends its ripples out from that dot, set into the layer as it
   spreads (up to ±20 years, as on the plate). As newer layers settle, older ones are pressed thinner, so the earliest
   marking becomes a fine, packed seam. The sources' own waves (black, the print) run through every layer as the ground.
   Click or tap a mark to read it; click a layer for its day. New marks are fetched every minute and lay a new layer
   on top. Reduced motion: drawn settled, nothing moves. Reads timeline.json and /api/records; stores and sends nothing. */
(function(){
'use strict';
var HAND='#7A1F1F', NS='http://www.w3.org/2000/svg', W=960, L=176, R=16, TOP=14, AX=34, Y0=1879, Y1=new Date().getFullYear(), fig=document.getElementById('sfig'), sum=null;
var STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches), SANS='Helvetica Neue, Arial, sans-serif';
var HMAX=120, HMIN=9, PRESS=0.74; /* the newest layer's depth, the thinnest an old one gets, and how much each newer layer presses the ones below */
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* visitors' words, safe: escaped, and only plain web addresses become links, shown short (as on the figure) */
function words(t){return esc(t).replace(/https?:\/\/[^\s<>"']+/g,function(u){var raw=u.replace(/&amp;/g,'&'), d=''; try{d=new URL(raw).hostname.replace(/^www\./,'');}catch(e){return u;}
  return '<a href="'+u+'" target="_blank" rel="noopener noreferrer nofollow ugc">'+esc(raw.length>45?d+'/…':raw)+'</a>';}).replace(/\n/g,'<br>');}
var tip=document.createElement('div'); tip.className='rtip'; tip.setAttribute('role','dialog'); document.body.appendChild(tip);
function showTip(html,x,y){tip.innerHTML=html; tip.style.display='block'; tip.style.pointerEvents='auto'; var w=tip.offsetWidth,h=tip.offsetHeight, X=x+14, Y=y+14; if(X+w>innerWidth-8) X=x-w-14; if(Y+h>innerHeight-8) Y=y-h-14; tip.style.left=Math.max(4,X)+'px'; tip.style.top=Math.max(4,Y)+'px';}
function hideTip(){tip.style.display='none';}
document.addEventListener('keydown',function(ev){if(ev.key==='Escape') hideTip();});
document.addEventListener('click',function(ev){if(!tip.contains(ev.target)&&!(ev.target.closest&&ev.target.closest('[data-rd]'))) hideTip();});
function el(t,a,p){var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e;}
function X(y){return L+(y-Y0)/(Y1-Y0)*(W-L-R);}
function dayOf(iso){var d=new Date(iso); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function nice(day){return new Date(day+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
var T=null, names=[], lane={}, E={}, PH=0, shownDays={}, first=true;
function recsUrl(){return ((/[?&]records=([\w.-]+)/.exec(location.search)||[])[1])||'/api/records';}
function fetchRecs(){return fetch(recsUrl(),{cache:'no-store'}).then(function(r){return r.ok?r.json():{records:[]};}).catch(function(){return {records:[]};}).then(function(j){return (j&&j.records)||[];});}
Promise.all([fetch('timeline.json').then(function(r){return r.json();}),fetchRecs()]).then(function(a){
  T=a[0]; names=T.strands.map(function(s){return s.name;}); names.forEach(function(n,i){lane[n]=5+9*i;}); T.entries.forEach(function(e){E[e.id]=e;});
  PH=5+9*(names.length-1)+8;
  build(a[1]); setInterval(function(){fetchRecs().then(build);},60000);
});
function build(all){
  /* lines and notes with points, on the plate and on the writing (connections have no points of their own). Marks on the
     writing have a day but no year: they sit in their day's layer, beside its date (17 December 2026, Sarah-Jane) */
  var recs=all.filter(function(r){var d=r.data; return r.kind==='mark'&&!r.deleted&&!r.hidden&&d&&r.created&&d.form!=='link'&&Array.isArray(d.pts)&&d.pts.length;})
    .sort(function(x,y){return String(x.created).localeCompare(String(y.created));});
  fig.innerHTML=''; if(!recs.length){fig.textContent='No marks yet.'; return;}
  var days=[], byDay={}; recs.forEach(function(r){var k=dayOf(r.created); if(!byDay[k]){byDay[k]=[]; days.push(k);} byDay[k].push(r);});
  var n=days.length, hs=days.map(function(d,i){return Math.max(HMIN,HMAX*Math.pow(PRESS,n-1-i));}), total=hs.reduce(function(s,h){return s+h;},0);
  var H=TOP+total+AX, svg=el('svg',{viewBox:'0 0 '+W+' '+H},fig), defs=el('defs',{},svg);
  /* layers from the top down: newest first; record each layer's top */
  var tops=[], y=TOP; for(var i=n-1;i>=0;i--){tops[i]=y; y+=hs[i];}
  var base=TOP+total;
  /* the ground: the sources' own waves, rings from each thinker's first entry running forward in time, through every layer */
  var ground=el('g',{'pointer-events':'none'},svg);
  T.strands.forEach(function(s){var x0=X(s.first); for(var r=6;x0+r*(W-L-R)/(Y1-Y0)<W-R;r+=6){var rx=r*(W-L-R)/(Y1-Y0);
    el('path',{d:'M'+(x0+rx).toFixed(1)+' '+TOP+'V'+base.toFixed(1),stroke:'#000','stroke-opacity':(0.07*(1-r/160)).toFixed(3),'stroke-width':0.6,fill:'none'},ground);}});
  T.entries.forEach(function(e){if(e.year>=Y0&&e.year<=Y1) el('rect',{x:(X(e.year)-1.6).toFixed(1),y:(base+3).toFixed(1),width:3.2,height:3.2,fill:'none',stroke:'#000','stroke-width':0.7},svg);});
  /* the years beneath */
  for(var yr=1880;yr<=Y1;yr+=20){el('line',{x1:X(yr),x2:X(yr),y1:base+9,y2:base+14,stroke:'#000'},svg); var tx=el('text',{x:X(yr),y:base+26,'text-anchor':'middle','font-size':11,'font-family':SANS},svg); tx.textContent=yr;}
  var marksAll=0, newKeys=[];
  days.forEach(function(day,i){
    var h=hs[i], top=tops[i], g=el('g',{class:'sdlay','data-rd':'1',tabindex:'0',role:'button','aria-label':'Layer of '+nice(day)+', '+byDay[day].length+' mark'+(byDay[day].length===1?'':'s')},svg);
    var cid='sdc'+i; el('rect',{x:L,y:top,width:W-L-R,height:h},el('clipPath',{id:cid},defs));
    /* the layer's ground and its edge – a faint line where one layer settles on another */
    el('rect',{x:L,y:top,width:W-L-R,height:h,fill:'#fff','fill-opacity':0},g);
    el('line',{class:'sdedge',x1:L,x2:W-R,y1:top+h,y2:top+h,stroke:'#000','stroke-opacity':0.18,'stroke-width':0.6},g);
    if(h>=13){var lb=el('text',{x:L-8,y:top+Math.min(h/2+4,15),'text-anchor':'end','font-size':h>=30?11:9,'font-family':SANS},g); lb.textContent=nice(day).replace(/ \d{4}$/,'');}
    var inner=el('g',{'clip-path':'url(#'+cid+')'},g), k=h/PH; /* how far this layer presses the plate's depth */
    function LY(py){return top+Math.max(0,Math.min(PH,py))*k;}
    /* notes last, so a note's diamond lies on top of any line beside it and is the thing a click finds (17 December 2026:
       a reply line drawn over note 2 kept opening instead of it) */
    var onText=byDay[day].filter(function(r){return r.data.surface==='text';});
    if(onText.length){ /* the day's marks on the writing, a small cluster in the margin to the left of the date */
      var cx0=8, cx1=L-66, sz=Math.max(1.6,Math.min(4.5,h/5)), st=sz*2.6, cols=Math.max(1,Math.floor((cx1-cx0)/st)), rows=Math.ceil(onText.length/cols);
      var sy=Math.min(st,(h-4)/Math.max(1,rows)), y0c=top+2+sy/2+Math.max(0,(h-4-rows*sy)/2);
      onText.forEach(function(r,q){var d=r.data, px=cx1-(q%cols)*st-sz, py=y0c+Math.floor(q/cols)*sy, tg=el('g',{'data-rd':'1'},g); marksAll++;
        if(d.form==='note') el('path',{d:'M'+px+' '+(py-sz)+'L'+(px+sz)+' '+py+'L'+px+' '+(py+sz)+'L'+(px-sz)+' '+py+'Z',fill:'#fff',stroke:HAND,'stroke-width':1},tg);
        else el('path',{d:'M'+(px-sz)+' '+(py+sz*0.4)+'Q'+px+' '+(py-sz)+' '+(px+sz)+' '+(py+sz*0.4),fill:'none',stroke:HAND,'stroke-width':h>=30?1.4:1,'stroke-linecap':'round'},tg);
        var ht=el('circle',{cx:px,cy:py,r:Math.max(4,sz*1.4),fill:'transparent'},tg); ht.style.cursor='pointer';
        tg.addEventListener('click',function(ev){ev.stopPropagation(); showTip(readMark(r),ev.clientX,ev.clientY);});});}
    byDay[day].filter(function(r){return r.data.surface!=='text';}).sort(function(x,y){return (x.data.form==='note')-(y.data.form==='note');}).forEach(function(r){var d=r.data, P=d.pts; marksAll++;
      var mg=el('g',{'data-rd':'1',tabindex:'-1'},inner);
      /* ripples: from each dot the mark is joined to, rings set into the layer (wide across the years, pressed flat in depth) */
      [d.from,d.to].forEach(function(id){var e=id&&E[id]; if(!e) return; var cx=X(e.year), cy=LY(lane[e.strand]);
        for(var yrs=2;yrs<=20;yrs+=2){var rx=yrs*(W-L-R)/(Y1-Y0), ry=Math.max(0.6,yrs*9*k*0.45);
          el('ellipse',{cx:cx.toFixed(1),cy:cy.toFixed(1),rx:rx.toFixed(1),ry:ry.toFixed(1),fill:'none',stroke:HAND,'stroke-width':0.7,'stroke-opacity':(0.55*(1-yrs/22)).toFixed(2)},mg);}});
      /* the mark itself, as drawn, pressed to the layer's depth */
      if(d.form==='note'){var nx=X(P[0][0]), ny=LY(P[0][1]), s=Math.max(2,Math.min(5,h/6));
        el('path',{d:'M'+nx+' '+(ny-s)+'L'+(nx+s)+' '+ny+'L'+nx+' '+(ny+s)+'L'+(nx-s)+' '+ny+'Z',fill:'#fff',stroke:HAND,'stroke-width':1.1},mg);}
      else el('path',{d:P.map(function(p,j){return (j?'L':'M')+X(p[0]).toFixed(1)+' '+LY(p[1]).toFixed(1);}).join(''),fill:'none',stroke:HAND,'stroke-width':h>=30?1.5:1,'stroke-linecap':'round','stroke-linejoin':'round','stroke-opacity':0.85},mg);
      /* a wider, invisible copy to catch the pointer */
      var hit=d.form==='note'?el('circle',{cx:X(P[0][0]),cy:LY(P[0][1]),r:8,fill:'transparent'},mg):el('path',{d:P.map(function(p,j){return (j?'L':'M')+X(p[0]).toFixed(1)+' '+LY(p[1]).toFixed(1);}).join(''),fill:'none',stroke:'transparent','stroke-width':10},mg);
      hit.style.cursor='pointer';
      mg.addEventListener('click',function(ev){ev.stopPropagation(); showTip(readMark(r),ev.clientX,ev.clientY);});
    });
    g.addEventListener('click',function(ev){showTip(readDay(day,byDay[day]),ev.clientX,ev.clientY);});
    g.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault(); var b=g.getBoundingClientRect(); showTip(readDay(day,byDay[day]),b.left+80,b.top+b.height/2);}});
    if(!shownDays[day]){newKeys.push(g); shownDays[day]=1;}
  });
  /* settling: on opening, the layers come down one after another, oldest first; later, a new day's layer settles on top */
  if(!STILL){var list=first?Array.prototype.slice.call(svg.querySelectorAll('.sdlay')).reverse():newKeys;
    list.forEach(function(g,j){g.style.opacity=0; g.style.transform='translateY(-14px)'; g.style.transition='opacity .7s ease, transform .9s ease';
      setTimeout(function(){g.style.opacity=1; g.style.transform='';},120+j*(first?Math.min(160,2400/list.length):0));});}
  first=false;
  /* no summary line beneath the picture (17 December 2026, Sarah-Jane) */
}
function nm(e){return e.strand+' '+e.year+(e.orig||e.event?' – '+(e.orig||e.event):'');}
function readMark(r){var d=r.data, A=d.from&&E[d.from], B=d.to&&E[d.to], kind=d.form==='note'?'Note':d.form==='wonder'?'Wondering mark':'Mark';
  var html='<div class="ty">'+esc(kind)+(d.surface==='text'?' on the writing':'')+' · '+esc(r.author||'Anonymous')+' · '+esc(new Date(r.created).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}))+'</div>';
  if(A&&B) html+='<div class="tn">'+esc(nm(A))+'<br>↔ '+esc(nm(B))+'</div>'; else if(A||B) html+='<div class="tn">On '+esc(nm(A||B))+'</div>';
  if(d.fwd) html+='<div class="te">'+(A&&B?esc(A.strand+' '+A.year+' → '+B.strand+' '+B.year)+': ':'→ ')+words(d.fwd)+'</div>';
  if(d.back) html+='<div class="te">'+(A&&B?esc(B.strand+' '+B.year+' → '+A.strand+' '+A.year)+': ':'← ')+words(d.back)+'</div>';
  if(d.note) html+='<div class="te">'+words(d.note)+'</div>';
  if(!d.fwd&&!d.back&&!d.note) html+='<div class="tn">No words – the mark itself.</div>';
  return html;}
function readDay(day,rs){var who={}; rs.forEach(function(r){var a=r.author||'Anonymous'; who[a]=(who[a]||0)+1;});
  return '<div class="ty">'+esc(nice(day))+'</div><div class="te">'+rs.length+' mark'+(rs.length===1?'':'s')+' laid down: '+Object.keys(who).map(function(a){return esc(a)+(who[a]>1?' ('+who[a]+')':'');}).join(', ')+'</div>';}
})();

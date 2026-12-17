/* the reading box shared by the non-linear versions (6 December 2026): click, tap or Enter on a source or a mark to read
   it – what it is, who, when, what it joins, its words. Visitors' words are escaped; only plain web addresses become
   links, shown short. Escape or a click elsewhere closes it. */
window.NLTip=(function(){
  function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function words(t){return esc(t).replace(/https?:\/\/[^\s<>"']+/g,function(u){var raw=u.replace(/&amp;/g,'&'), d=''; try{d=new URL(raw).hostname.replace(/^www\./,'');}catch(e){return u;}
    return '<a href="'+u+'" target="_blank" rel="noopener noreferrer nofollow ugc">'+esc(raw.length>45?d+'/…':raw)+'</a>';}).replace(/\n/g,'<br>');}
  var tip=document.createElement('div'); tip.className='rtip'; tip.setAttribute('role','dialog'); document.body.appendChild(tip);
  function show(html,x,y){tip.innerHTML=html; tip.style.display='block'; tip.style.pointerEvents='auto'; var w=tip.offsetWidth,h=tip.offsetHeight, X=x+14, Y=y+14; if(X+w>innerWidth-8) X=x-w-14; if(Y+h>innerHeight-8) Y=y-h-14; tip.style.left=Math.max(4,X)+'px'; tip.style.top=Math.max(4,Y)+'px';}
  function hide(){tip.style.display='none';}
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape') hide();});
  document.addEventListener('click',function(ev){if(!tip.contains(ev.target)&&!(ev.target.closest&&ev.target.closest('[data-nlread]'))) hide();},true);
  function nm(e){return e.strand+' '+e.year+(e.orig||e.event?' – '+(e.orig||e.event):'');}
  function entry(e){return '<div class="ty">'+esc(e.year)+' · '+esc(e.strand)+'</div>'+(e.orig?'<div class="to">'+esc(e.orig)+'</div>':'')+(e.event&&e.event!==e.orig?'<div class="te">'+esc(e.event)+'</div>':'')+(e.eng?'<div class="tn">English translation: '+esc(e.eng)+'</div>':'');}
  function mark(r,E){var dd=r.data||{}, A=dd.from&&E[dd.from], B=dd.to&&E[dd.to];
    var kind=dd.form==='note'?'Note':dd.form==='link'?'Connection':dd.form==='wonder'?'Wondering mark':'Mark';
    var h='<div class="ty">'+esc(kind)+(dd.surface==='text'?' on the writing':'')+' · '+esc(r.author||'Anonymous')+' · '+esc(new Date(r.created).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}))+'</div>';
    if(A&&B) h+='<div class="tn">'+esc(nm(A))+'<br>↔ '+esc(nm(B))+'</div>'; else if(A||B) h+='<div class="tn">On '+esc(nm(A||B))+'</div>';
    if(dd.fwd) h+='<div class="te">'+(A&&B?esc(A.strand+' '+A.year+' → '+B.strand+' '+B.year)+': ':'→ ')+words(dd.fwd)+'</div>';
    if(dd.back) h+='<div class="te">'+(A&&B?esc(B.strand+' '+B.year+' → '+A.strand+' '+A.year)+': ':'← ')+words(dd.back)+'</div>';
    if(dd.note) h+='<div class="te">'+words(dd.note)+'</div>';
    if(!dd.fwd&&!dd.back&&!dd.note) h+='<div class="tn">No words – the mark itself.</div>';
    return h;}
  /* make an SVG element readable: pointer, keyboard, click */
  function bind(g,html,label){g.setAttribute('data-nlread','1'); g.setAttribute('tabindex','0'); g.setAttribute('role','button'); if(label) g.setAttribute('aria-label',label); g.style.cursor='pointer';
    g.addEventListener('click',function(){var b=g.getBoundingClientRect(); show(typeof html==='function'?html():html,b.left+b.width/2,b.top+b.height/2);});
    g.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault(); var b=g.getBoundingClientRect(); show(typeof html==='function'?html():html,b.left+b.width/2,b.top+b.height/2);}});}
  return {show:show,hide:hide,entry:entry,mark:mark,bind:bind,esc:esc};
})();

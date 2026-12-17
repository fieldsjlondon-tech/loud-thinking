/* Admin view. Unlinked; the passphrase is checked on the server for every request and is held
   only in this tab's memory (never in browser storage). */
(function(){
'use strict';
var PASS='', WHO='Admin', DATA=null, FILTER='all';
var $=function(id){return document.getElementById(id);};
/* The spreadsheet's entries, so marks attached to them can be described in words rather than by internal labels. */
var ENT={}, LISTED=[], X0=1874, X1=2031, H=64;
fetch('timeline.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(t){
  LISTED=(t.strands||[]).map(function(x){return x.name;});
  H=10+9*Math.max(0,LISTED.length-1);
  (t.entries||[]).forEach(function(e){ENT[e.id]={id:e.id,strand:e.strand,year:e.year,title:e.orig||e.event||'',words:[e.orig,e.event].filter(Boolean).join(' ')};});
  if(DATA) render();}).catch(function(){});
function cut(t,n){t=String(t||'');return t.length>n?t.slice(0,n-1)+'…':t;}
/* An entry in plain words: strand, year and title – or a query added as a dot, by its number. */
function nodeWords(id){
  if(!id) return null;
  var e=ENT[id]; if(e) return esc(e.strand)+' '+esc(e.year)+(e.title?' – <i class="ser">'+esc(cut(e.title,60))+'</i>':'');
  var q=qById(id); if(q&&q.data) return esc(q.data.strand||'')+' '+esc(q.data.year||'')+' – <i class="ser">'+esc(cut(q.data.title,60))+'</i> (Q'+esc(q.data.n)+')';
  /* a connection's end may be any mark, note, wash or image (23 November 2026) */
  var m=((DATA&&DATA.records)||[]).filter(function(x){return x.id===id&&x.kind==='mark';})[0];
  if(m&&m.data){var md=m.data, k=md.form==='note'?'a note':md.form==='wonder'?'a wondering mark':'a mark', w=(md.note||md.fwd||md.back||'').replace(/\s+/g,' ').trim();
    return k+' by '+esc(m.author||'Anonymous')+(md.surface==='text'?' on the writing':'')+(w?' – “'+esc(cut(w,40))+'”':'')+(m.deleted?' (deleted)':m.hidden?' (hidden)':'');}
  if(/^img-/.test(id)) return 'the image '+esc(id.replace(/^img-/,''));
  return 'something no longer on the figure';
}
/* A small sketch of the mark on the plate: the frame, the seven strands as hairlines, the mark in the hand's red. */
function sketch(d){
  var pts=d.pts||[], o=[], lane=function(name){var i=LISTED.indexOf(name); return i<0?H/2:5+i*9;}; /* lanes 9 apart since 18 November 2026 */
  o.push('<svg class="sk" viewBox="'+X0+' 0 '+(X1-X0)+' '+H+'" preserveAspectRatio="none" width="190" height="78" aria-hidden="true">');
  o.push('<rect x="'+X0+'" y="0" width="'+(X1-X0)+'" height="'+H+'" fill="#fff" stroke="#000" stroke-width="1" vector-effect="non-scaling-stroke"/>');
  LISTED.forEach(function(n){var y=lane(n); o.push('<line x1="'+X0+'" x2="'+X1+'" y1="'+y+'" y2="'+y+'" stroke="#000" stroke-width="0.5" stroke-dasharray="2 3" vector-effect="non-scaling-stroke"/>');});
  if(d.form==='wonder'&&d.free&&pts.length>1){o.push('<polyline points="'+pts.map(function(q){return q[0]+','+q[1];}).join(' ')+'" fill="none" stroke="#7A1F1F" stroke-opacity="0.35" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linecap="round"/>');}
  else if(d.form==='wonder'&&pts.length>1){var y=lane(d.strand); o.push('<rect x="'+Math.min(pts[0][0],pts[1][0])+'" y="'+(y-2.5)+'" width="'+Math.max(0.5,Math.abs(pts[1][0]-pts[0][0]))+'" height="5" fill="#7A1F1F" fill-opacity="0.35"/>');}
  else if(d.form==='note'&&pts[0]) o.push('<circle cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="2" fill="#7A1F1F" vector-effect="non-scaling-stroke"/>');
  else if(pts.length>1) o.push('<polyline points="'+pts.map(function(p){return (+p[0])+','+(+p[1]);}).join(' ')+'" fill="none" stroke="#7A1F1F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>');
  o.push('</svg>');
  return o.join('');
}
function span(pts){var xs=(pts||[]).map(function(p){return +p[0];}).filter(isFinite); if(!xs.length) return ''; var a=Math.round(Math.min.apply(null,xs)), b=Math.round(Math.max.apply(null,xs)); return a===b?String(a):a+'–'+b;}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* Feedback on each card (22 November 2026): what happened to this record just now – shown beside its buttons for a
   few seconds, then fades. Kept by id, so it survives the list being redrawn after a save. */
var NOTE={};
function noteSpan(id){var n=NOTE[id]; if(!n||Date.now()-n.at>6000) return '<span class="cardnote" data-note="'+esc(id)+'"></span>';
  return '<span class="cardnote '+(n.err?'err':'ok')+'" data-note="'+esc(id)+'">'+esc(n.t)+'</span>';}
function setNote(id,t,err){NOTE[id]={t:t,at:Date.now(),err:!!err}; [].forEach.call(document.querySelectorAll('[data-note="'+id+'"]'),function(el){el.textContent=t; el.className='cardnote'+(err?' err':(t==='Saving…'||t==='Hiding…'||t==='Unhiding…'||t==='Unsaved'?' wait':' ok'));});}
function when(iso){if(!iso)return '';var d=new Date(iso);return d.toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});}
function call(method,path,body){
  return fetch('/api/admin/'+path,{method:method,cache:'no-store',credentials:'omit',
    headers:{'content-type':'application/json','x-admin-pass':PASS},body:body?JSON.stringify(body):undefined})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){j=j||{};j.status=r.status;j.ok=r.ok&&j.ok!==false;return j;});},
          function(){return {ok:false,error:'No connection.'};});
}
function setStatus(t,err){var s=$('status');s.textContent=t;s.setAttribute('data-kind',err?'err':'ok');}

$('login').addEventListener('submit',function(e){
  e.preventDefault();
  PASS=$('pass').value; WHO=$('who').value.trim()||'Admin';
  $('loginStatus').textContent='Checking…';
  call('POST','check',{}).then(function(j){
    if(!j.ok){$('loginStatus').textContent=j.error||'Not accepted.';PASS='';return;}
    $('pass').value=''; $('login').hidden=true; $('main').hidden=false; load();
  });
});
$('refresh').onclick=function(){load();};

function load(){
  setStatus('Loading…');
  call('GET','overview').then(function(j){
    if(!j.ok){setStatus('Could not load – '+(j.error||j.status),true);return;}
    DATA=j; render(); setStatus('Loaded '+when(new Date().toISOString()));
  });
}

function summary(r){
  var d=r.data||{};
  if(r.kind==='mark'){
    var h='', A=nodeWords(d.from), B=nodeWords(d.to);
    if(d.form==='link') h+='<div class="meta">A connection between '+A+'<br>and '+B+'</div>';
    else if(d.form==='wonder') h+='<div class="meta">A wondering mark on '+esc(d.strand)+', '+span(d.pts)+'</div>';
    else if(d.form==='note') h+='<div class="meta">A note placed on its own, near '+span(d.pts)+'</div>';
    else if(A&&B) h+='<div class="meta">Connects '+A+'<br>with '+B+'</div>';
    else if(A||B) h+='<div class="meta">From '+(A||'a free end')+'<br>to '+(B||'a free end')+'</div>';
    else h+='<div class="meta">A freehand line, not attached to any entry, across '+span(d.pts)+'</div>';
    if(d.fwd) h+='<div>→ '+esc(d.fwd)+'</div>';
    if(d.back) h+='<div>← '+esc(d.back)+'</div>';
    if(d.note) h+='<div>'+esc(d.note)+'</div>';
    if(!d.fwd&&!d.back&&!d.note&&d.form!=='wonder') h+='<div class="meta">No words left on it.</div>';
    return '<div class="mk">'+sketch(d)+'<div>'+h+'</div></div>';
  }
  if(r.kind==='query') return '<div class="q">'+qn(r)+' – '+esc(d.title)+'</div><div class="meta">'+(d.strand?esc(d.strand)+' '+(d.approx?'c. ':'')+esc(d.year)+(d.type?' · '+esc(KIND[d.type]||d.type):''):'suggested new strand')+' · '+esc(d.status==='added'?(d.strand?'added as a dot':'added as a strand'):d.status)+(d.orig?' · '+esc(d.orig):'')+(d.eng?' · translation '+esc(d.eng):'')+'</div>'+(d.note?'<div>'+esc(d.note)+'</div>':'');
  if(r.kind==='reply'){var q=qById(d.query);return '<div class="meta">Reply to '+(q?qn(q):'a query no longer there')+(d.action?' · '+esc(actWord(q,d.action)):'')+'</div>'+(d.text?'<div>'+esc(d.text)+'</div>':'');}
  return '<div class="q">'+esc(d.title)+'</div><div class="meta">'+esc(d.year)+(d.end?'–'+esc(d.end):'')+' · '+esc(d.strand)+' · '+esc(d.type)+(d.orig?' · '+esc(d.orig):'')+(d.eng?' · translation '+esc(d.eng):'')+'</div>'+(d.note?'<div>'+esc(d.note)+'</div>':'');
}
var ACT={add:'Add as dot','leave-open':'Leave open',withdraw:'Withdraw'}, KIND={Text:'a text',Event:'an event',Other:'something else'};
function qn(q){var d=q.data||{}; return (d.strand?'Q':'S')+esc(d.n);} /* Q for suggested dots, S for suggested strands */
function actWord(q,a){return a==='add'&&q&&q.data&&!q.data.strand?'Add as strand':ACT[a];}
/* only actions that would change something: nothing already applied can be applied again */
function actionOptions(q){var d=q.data||{}, k=d.decided, o='<option value="">No action</option>';
  if(d.status!=='added') o+='<option value="add">'+(d.strand?'Add as dot':'Add as strand')+'</option>';
  if(!(d.status==='open'&&k&&k.action==='leave-open')) o+='<option value="leave-open">Leave open</option>';
  if(d.status!=='withdrawn') o+='<option value="withdraw">Withdraw</option>';
  return o;}
function qById(id){var rs=(DATA&&DATA.records)||[];for(var i=0;i<rs.length;i++) if(rs[i].kind==='query'&&rs[i].id===id) return rs[i]; return null;}
/* A query with its thread, oldest reply first, and a reply box that can carry an action. */
function qBlock(q){
  var d=q.data||{}, reps=(DATA.records||[]).filter(function(r){return r.kind==='reply'&&r.data&&r.data.query===q.id;}).sort(function(a,b){return a.created<b.created?-1:1;});
  var hist=(d.history||[]).map(function(h){return '<s>'+esc(h.year||'')+' '+esc(h.title)+'</s>';}).join(' ');
  return '<div class="qb'+(d.status==='withdrawn'?' wd':'')+'">'+row(q)+(hist?'<div class="meta">Corrected from: '+hist+'</div>':'')+
    '<div class="thread">'+(reps.length?reps.map(row).join(''):'<p class="empty">No replies yet.</p>')+'</div>'+
    (q.hidden?'':'<div class="qreply"><textarea maxlength="1000" placeholder="Reply in the thread (shown publicly under your name)"></textarea><div class="row"><select aria-label="Action">'+actionOptions(q)+'</select><button data-act="reply" data-id="'+esc(q.id)+'">Reply</button></div></div>')+'</div>';
}
function row(r){
  var cls='rec'+(r.hidden?' hidden':'')+(r.deleted?' deleted':'');
  var flags=(r.hidden?'<span class="flag hid">hidden'+(r.hiddenBy?' by '+esc(r.hiddenBy):'')+(r.hiddenAt?', '+esc(when(r.hiddenAt)):'')+'</span>':'')+(r.deleted?'<span class="flag">deleted by its author</span>':'')+(r.kind==='entry'&&r.data&&r.data.provisional?'<span class="flag">provisional</span>':'')+(r.kind==='entry'&&r.data&&r.data.accepted?'<span class="flag">accepted by '+esc(r.data.accepted.by)+', '+esc(when(r.data.accepted.at))+'</span>':'');
  return '<div class="'+cls+'"><div><div class="meta">'+({mark:'Mark',entry:'Entry',query:'Query',reply:'Reply'}[r.kind]||r.kind)+' by <b>'+esc(r.author)+'</b> · '+esc(when(r.created))+(r.updated!==r.created?' (changed '+esc(when(r.updated))+')':'')+flags+'</div><div class="body">'+summary(r)+'</div></div>'+
    '<div class="acts">'+noteSpan(r.id)+(r.kind==='mark'&&r.data&&r.data.surface!=='text'&&r.data.form!=='wonder'&&!r.deleted?'<button data-goconn="'+esc(r.id)+'" title="Change what this mark is joined to">Connections →</button>':'')+'<button data-act="'+(r.hidden?'unhide':'hide')+'" data-kind="'+esc(r.kind)+'" data-id="'+esc(r.id)+'">'+(r.hidden?'Unhide':'Hide')+'</button><button data-act="erase" data-kind="'+esc(r.kind)+'" data-id="'+esc(r.id)+'" title="Remove completely – for erasure requests">Erase</button></div></div>';
}
function render(){
  var recs=DATA.records||[];
  var since=DATA.since;
  var fresh=recs.filter(function(r){return !since||r.created>since;});
  $('newHead').textContent=since?'Since your last visit ('+when(since)+') – '+fresh.length:'Everything so far (first visit) – '+fresh.length;
  $('newList').innerHTML=fresh.length?fresh.map(row).join(''):'<p class="empty">Nothing new.</p>';
  var shown=recs.filter(function(r){return FILTER==='all'||(FILTER==='hidden'?!!r.hidden:!r.hidden);});
  var nh=recs.filter(function(r){return r.hidden;}).length;
  $('allHead').textContent='All contributions ('+recs.length+(nh?', '+nh+' hidden':'')+')';
  [].forEach.call(document.querySelectorAll('[data-filter]'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-filter')===FILTER));});
  $('allList').innerHTML=shown.length?shown.map(row).join(''):'<p class="empty">'+(recs.length?'Nothing '+FILTER+'.':'No contributions yet.')+'</p>';
  renderAttach(recs); renderConn(recs);
  var qs=recs.filter(function(r){return r.kind==='query';}).sort(function(a,b){return (a.data.n||0)-(b.data.n||0);});
  var dots=qs.filter(function(r){return r.data&&r.data.strand;}), strs=qs.filter(function(r){return r.data&&!r.data.strand;});
  $('qList').innerHTML='<h3>Suggested dots (Q)</h3>'+(dots.length?dots.map(qBlock).join(''):'<p class="empty">None yet.</p>')+
    '<h3>Suggested strands (S)</h3>'+(strs.length?strs.map(qBlock).join(''):'<p class="empty">None yet.</p>');
  var cs=DATA.counts||[], tot=cs.reduce(function(t,c){t.o+=c.opens||0;t.m+=c.marked||0;t.x+=c.moreTools||0;return t;},{o:0,m:0,x:0});
  $('countList').innerHTML=cs.length?'<table class="counts"><thead><tr><th>Date</th><th>Page opens</th><th>Visits with a mark</th><th>Opened More tools…</th></tr></thead><tbody>'+
    '<tr class="tot"><td>All days</td><td>'+tot.o+'</td><td>'+tot.m+'</td><td>'+tot.x+'</td></tr>'+
    cs.map(function(c){return '<tr><td>'+esc(c.date)+'</td><td>'+(c.opens||0)+'</td><td>'+(c.marked||0)+'</td><td>'+(c.moreTools||0)+'</td></tr>';}).join('')+'</tbody></table>':'<p class="empty">Nothing counted yet.</p>';
  var dec=DATA.decisions||[];
  $('decList').innerHTML=dec.length?dec.map(function(d){return '<div class="dec">'+esc(when(d.at))+' – <b>'+esc(d.action)+'</b> '+esc(d.target.kind)+' '+esc(d.target.id)+' by '+esc(d.by)+'</div>';}).join(''):'<p class="empty">No decisions yet.</p>';
}

document.addEventListener('click',function(e){
  var b=e.target.closest('button[data-act]'); if(!b) return;
  var act=b.dataset.act, kind=b.dataset.kind, id=b.dataset.id;
  if(act==='erase'){
    if(!confirm('Erase this '+kind+' completely? This cannot be undone. Use it for erasure requests; use Hide for anything else.')) return;
    b.disabled=true; setStatus('Erasing…');
    call('POST','erase',{kind:kind,id:id,by:WHO}).then(function(j){if(j.ok){setStatus('Erased.');load();}else{b.disabled=false;setStatus('Not erased – '+(j.error||j.status),true);}});
    return;
  }
  if(act==='renumber'){
    if(!confirm('Renumber every suggestion in order of arrival – suggested dots Q1, Q2…, suggested strands S1, S2…? Numbers people have already seen may change.')) return;
    b.disabled=true; setStatus('Renumbering…');
    call('POST','renumber',{by:WHO}).then(function(j){b.disabled=false; if(j.ok){setStatus('Renumbered: '+j.queries+' suggested dots, '+j.strands+' suggested strands ('+j.changed+' changed).');load();} else setStatus('Not renumbered – '+(j.error||j.status),true);});
    return;
  }
  if(act==='resetcounts'){
    if(!confirm('Reset the visit counters to zero? Every day’s totals are removed.')) return;
    b.disabled=true; setStatus('Resetting…');
    call('POST','counters-reset',{by:WHO}).then(function(j){b.disabled=false; if(j.ok){setStatus('Counters reset ('+j.removed+' days removed).');load();} else setStatus('Not reset – '+(j.error||j.status),true);});
    return;
  }
  if(act==='reply'){
    var f=b.closest('.qreply'), text=f.querySelector('textarea').value.trim(), action=f.querySelector('select').value||null;
    if(!text&&!action){setStatus('Write a reply, or choose an action.',true);return;}
    b.disabled=true; setStatus('Sending…');
    fetch('/api/records',{method:'POST',cache:'no-store',credentials:'omit',headers:{'content-type':'application/json','x-admin-pass':PASS},
      body:JSON.stringify({kind:'reply',author:WHO,data:{query:id,text:text,action:action}})})
      .then(function(r){return r.json().then(function(j){j.ok=r.ok&&j.ok!==false;return j;});})
      .then(function(j){if(j.ok){setStatus(action?'Replied – '+ACT[action]+'.':'Replied.');load();}else{b.disabled=false;setStatus('Not sent – '+(j.error||'server error'),true);}},
            function(){b.disabled=false;setStatus('Not sent – no connection.',true);});
    return;
  }
  b.disabled=true; setStatus(act==='hide'?'Hiding…':'Unhiding…'); setNote(id,act==='hide'?'Hiding…':'Unhiding…');
  call('POST','hide',{kind:kind,id:id,by:WHO,hidden:act==='hide'}).then(function(j){if(j.ok){setStatus(act==='hide'?'Hidden.':'Unhidden.'); setNote(id,act==='hide'?'Hidden':'Unhidden – back on the plate'); load();}else{b.disabled=false;setStatus('Not changed – '+(j.error||j.status),true); setNote(id,'Not changed – '+(j.error||j.status),true);}});
});

/* Archive: every record, hidden ones included, without ownership hashes. */
$('exportAll').onclick=function(){
  if(!DATA) return;
  var out={format:'interference-figure-archive',version:1,saved:new Date().toISOString(),records:DATA.records,decisions:DATA.decisions};
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));a.download='interference-archive.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
};
/* Import merges by id. Accepts the full archive, or a pen-layer file exported from the figure. */
function toRecords(j){
  if(j&&Array.isArray(j.records)) return j.records;
  if(j&&Array.isArray(j.strokes)){
    var out=j.strokes.map(function(s){return {kind:'mark',id:s.id,author:s.by||j.from||'',created:s.created,updated:s.updated,
      data:{form:s.form,pts:s.points,arrows:s.arrows,pen:s.pen==='author'?'vermilion':s.pen,fwd:s.reading&&s.reading.forward,back:s.reading&&s.reading.back,note:s.note,from:s.from&&(s.from.node||s.from),to:s.to&&(s.to.node||s.to),cut:s.cut}};});
    (j.entries||[]).forEach(function(e){out.push({kind:'entry',id:e.id,author:e.by,created:e.created,updated:e.updated,data:e});});
    return out;
  }
  return null;
}
$('importFile').onchange=function(ev){
  var f=ev.target.files&&ev.target.files[0]; if(!f) return;
  f.text().then(function(t){
    var recs=toRecords(JSON.parse(t)); if(!recs){setStatus('Import failed – not an archive or pen-layer file',true);return;}
    setStatus('Importing '+recs.length+'…');
    return call('POST','import',{records:recs}).then(function(j){
      if(j.ok){setStatus('Imported: '+j.created+' new, '+j.updated+' updated, '+j.skipped+' skipped (unchanged, older or incomplete).');load();}
      else setStatus('Import failed – '+(j.error||j.status),true);
    });
  }).catch(function(){setStatus('Import failed – could not read the file',true);});
  ev.target.value='';
};

/* ---------- Notes and lines not joined to a dot (20 November 2026) ----------
   For each free note, and each free end of a line on the plate, the nearest dot (within about one lane); Attach saves
   the mark with that dot as its end (a note: its dot), as an admin update. Nothing changes until Attach is pressed. */
function entryNear(p){
  if(!p) return null; var best=null, bd=10;
  Object.keys(ENT).forEach(function(id){var e=ENT[id], i=LISTED.indexOf(e.strand); if(i<0) return; var d=Math.hypot(e.year-p[0],(5+i*9)-p[1]); if(d<bd){bd=d;best={e:e,d:d};}});
  return best;
}

/* the dot it most likely means: one its words name (a title, or a thinker with a year), else the nearest; any can be chosen */
var STOP={the:1,and:1,of:1,a:1,an:1,in:1,on:1,to:1,for:1,'with':1,from:1,at:1,by:1,'is':1,as:1,born:1,dies:1,text:1};
function entryNamed(txt){
  var t=String(txt||'').toLowerCase(), best=null, bs=0;
  Object.keys(ENT).forEach(function(id){var e=ENT[id], sc=0;
    var words=String(e.words||e.title||'').toLowerCase().replace(/[^a-zà-ÿ0-9 ]/g,' ').split(/\s+/).filter(function(w,i,arr){return w.length>4&&!STOP[w]&&arr.indexOf(w)===i;}); /* each word once, even when the title is in both languages */
    words.forEach(function(w){if(t.indexOf(w)>=0) sc+=2;});
    if(t.indexOf(String(e.year))>=0) sc+=1;
    if(t.indexOf(String(e.strand).toLowerCase())>=0||(e.strand==='Wittgenstein'&&/\blw\b/.test(t))) sc+=1.5;
    if(sc>bs){bs=sc;best=e;}});
  return bs>=2.5?best:null;
}
function attachRow(r,x,txt){
  var named=entryNamed(txt), pick=named||(x.near&&x.near.e)||null;
  var opts=LISTED.map(function(sn){var es=Object.keys(ENT).map(function(id){return ENT[id];}).filter(function(e){return e.strand===sn;}).sort(function(a,b){return a.year-b.year;});
    return '<optgroup label="'+esc(sn)+'">'+es.map(function(e){return '<option value="'+esc(e.id)+'"'+(pick&&pick.id===e.id?' selected':'')+'>'+esc(e.year+' – '+cut(e.title,48))+'</option>';}).join('')+'</optgroup>';}).join('');
  var why=named?'its words name '+nodeWords(named.id):(x.near?'nearest dot: '+nodeWords(x.near.e.id):'no dot near it');
  return '<div class="row"><span class="hint">Suggested – '+why+'</span></div><div class="row"><select data-pick="'+esc(r.id)+'|'+x.end+'"><option value="">Leave free</option>'+opts+'</select> <button data-attach="'+esc(r.id)+'" data-end="'+x.end+'">Attach</button>'+noteSpan(r.id)+'</div>';
}
function renderAttach(recs){
  var box=$('attachList'); if(!box) return;
  var rows=[];
  recs.forEach(function(r){
    if(r.kind!=='mark'||r.deleted||r.hidden||!r.data||r.data.surface==='text'||r.data.form==='wonder'||r.data.form==='link') return;
    var d=r.data, pts=d.pts||[];
    if(d.form==='note'){ if(d.from) return; var n=entryNear(pts[0]); rows.push({r:r,end:'from',near:n,what:'Note'}); return; }
    if(!d.from){rows.push({r:r,end:'from',near:entryNear(pts[0]),what:'Line – its start'});}
    if(!d.to){rows.push({r:r,end:'to',near:entryNear(pts[pts.length-1]),what:'Line – its end'});}
  });
  rows=rows.filter(function(x){return matchQ(x.r);});
  $('attachHead').textContent='Notes and lines not joined to a dot ('+rows.length+')';
  box.innerHTML=rows.length?rows.map(function(x){var r=x.r, d=r.data, txt=d.note||d.fwd||d.back||'';
    return '<div class="item"><div class="meta">'+esc(x.what)+' · '+esc(r.author||'Anonymous')+' · '+esc(when(r.created))+'</div>'+sketch(d)+
      (txt?'<p>'+esc(cut(txt,160))+'</p>':'')+
      attachRow(r,x,txt)+'</div>';}).join(''):'<p class="empty">Every note and line is joined to a dot.</p>';
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-attach]'); if(!b||!DATA) return;
  var r=(DATA.records||[]).filter(function(x){return x.kind==='mark'&&x.id===b.getAttribute('data-attach');})[0]; if(!r) return;
  var sel=document.querySelector('[data-pick="'+r.id+'|'+b.getAttribute('data-end')+'"]'), node=sel&&sel.value; if(!node){setStatus('Choose a dot first.',true); return;}
  var data=JSON.parse(JSON.stringify(r.data)); data[b.getAttribute('data-end')]=node;
  b.disabled=true; setStatus('Attaching…'); setNote(r.id,'Saving…');
  fetch('/api/records/mark/'+encodeURIComponent(r.id),{method:'PUT',cache:'no-store',credentials:'omit',headers:{'content-type':'application/json','x-admin-pass':PASS},body:JSON.stringify({data:data})})
    .then(function(res){return res.json().catch(function(){return {};}).then(function(j){return {ok:res.ok&&j.ok!==false,error:j&&j.error};});},function(){return {ok:false,error:'No connection.'};})
    .then(function(j){if(j.ok){setStatus('Attached.'); setNote(r.id,'Saved – now joined'); load();} else {b.disabled=false; setStatus('Not attached – '+(j.error||'error'),true); setNote(r.id,'Not saved – '+(j.error||'error'),true);}});
});

/* ---------- Connections (21 November 2026) ----------
   Every note joined to a dot and every line with a joined end, with a menu for each end (the dot it joins, or "Not
   joined") and Save, as an admin update. A search box filters this list and the "not joined" list: it looks in the
   author, the words, the date and the names of the dots. */
function searchText(r){var d=r.data||{};
  return [r.id, r.author||'Anonymous', d.note, d.fwd, d.back, when(r.created), d.from&&plainNode(d.from), d.to&&plainNode(d.to)].filter(Boolean).join(' ').toLowerCase();}
function plainNode(id){var e=ENT[id]; if(e) return e.strand+' '+e.year+' '+e.words; var q=qById(id); return q&&q.data?(q.data.strand+' '+q.data.year+' '+(q.data.title||'')+' Q'+q.data.n):'';}
function matchQ(r){var q=(($('connSearch')||{}).value||'').trim().toLowerCase(); if(!q) return true; var t=searchText(r);
  return q.split(/\s+/).every(function(w){return t.indexOf(w)>=0;});}
function dotMenu(key,cur){
  var opts=LISTED.map(function(sn){var es=Object.keys(ENT).map(function(id){return ENT[id];}).filter(function(e){return e.strand===sn;}).sort(function(a,b){return a.year-b.year;});
    return '<optgroup label="'+esc(sn)+'">'+es.map(function(e){return '<option value="'+esc(e.id)+'"'+(cur===e.id?' selected':'')+'>'+esc(e.strand+' '+e.year+' – '+cut(e.title,44))+'</option>';}).join('')+'</optgroup>';}).join('');
  var known=!cur||ENT[cur];
  return '<select data-conn="'+esc(key)+'"><option value="">Not joined</option>'+(known?'':'<option value="'+esc(cur)+'" selected>'+esc(cut(plainNode(cur)||'(a dot no longer on the figure)',60))+'</option>')+opts+'</select>';}
function renderConn(recs){
  var box=$('connList'); if(!box) return;
  var rows=recs.filter(function(r){var d=r.data; return r.kind==='mark'&&!r.deleted&&!r.hidden&&d&&d.surface!=='text'&&d.form!=='wonder'&&d.form!=='link'&&(d.from||d.to);});
  var total=rows.length; rows=rows.filter(matchQ);
  rows.sort(function(a,b){return String(b.created||'').localeCompare(String(a.created||''));});
  $('connHead').textContent='Notes and lines joined to a dot ('+(rows.length===total?total:rows.length+' of '+total)+')';
  box.innerHTML=rows.length?rows.map(function(r){var d=r.data, note=d.form==='note', txt=d.note||[d.fwd,d.back].filter(Boolean).join(' / ');
    return '<div class="item"><div class="meta">'+(note?'Note':'Line')+' · '+esc(r.author||'Anonymous')+' · '+esc(when(r.created))+'</div>'+sketch(d)+
      (txt?'<p>'+esc(cut(txt,200))+'</p>':'')+
      '<div class="row"><span class="hint">'+(note?'On: ':'Start: ')+'</span>'+dotMenu(r.id+'|from',d.from||'')+'</div>'+
      (note?'':'<div class="row"><span class="hint">End: </span>'+dotMenu(r.id+'|to',d.to||'')+'</div>')+
      '<div class="row"><button data-connsave="'+esc(r.id)+'" disabled>Save</button>'+noteSpan(r.id)+'</div></div>';}).join('')
    :'<p class="empty">'+(total?'Nothing matches the search.':'No note or line is joined to a dot yet.')+'</p>';
}
document.addEventListener('input',function(ev){if(ev.target&&ev.target.id==='connSearch'&&DATA){var recs=DATA.records||[]; renderAttach(recs); renderConn(recs);
  if(ev.target.value){var cb=$('connBox'), ab=$('attachBox'); if(cb) cb.open=true; if(ab) ab.open=true;}}});
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-connsave]'); if(!b||!DATA) return;
  var id=b.getAttribute('data-connsave'), r=(DATA.records||[]).filter(function(x){return x.kind==='mark'&&x.id===id;})[0]; if(!r) return;
  var data=JSON.parse(JSON.stringify(r.data)), changed=false;
  ['from','to'].forEach(function(end){var sel=document.querySelector('[data-conn="'+id+'|'+end+'"]'); if(!sel) return; var v=sel.value||null; if((data[end]||null)!==v){data[end]=v; changed=true;}});
  if(!changed){setStatus('Nothing to change.'); setNote(id,'Nothing to change'); return;}
  b.disabled=true; setStatus('Saving…'); setNote(id,'Saving…');
  fetch('/api/records/mark/'+encodeURIComponent(r.id),{method:'PUT',cache:'no-store',credentials:'omit',headers:{'content-type':'application/json','x-admin-pass':PASS},body:JSON.stringify({data:data})})
    .then(function(res){return res.json().catch(function(){return {};}).then(function(j){return {ok:res.ok&&j.ok!==false,error:j&&j.error};});},function(){return {ok:false,error:'No connection.'};})
    .then(function(j){if(j.ok){setStatus('Saved.'); setNote(id,(data.from||data.to)?'Saved':'Saved – no longer joined (now in the list below)'); load();} else {b.disabled=false; setStatus('Not saved – '+(j.error||'error'),true); setNote(id,'Not saved – '+(j.error||'error'),true);}});
});
/* a changed menu marks its card Unsaved and wakes its Save button */
document.addEventListener('change',function(ev){var sel=ev.target; if(!sel||!sel.getAttribute) return;
  var c=sel.getAttribute('data-conn'); if(!c) return; var id=c.split('|')[0], b=document.querySelector('[data-connsave="'+id+'"]'); if(b) b.disabled=false; setNote(id,'Unsaved');});
/* filter for All contributions, and the jump from a mark to its card in Connections */
document.addEventListener('click',function(ev){
  var f=ev.target.closest&&ev.target.closest('[data-filter]'); if(f&&DATA){FILTER=f.getAttribute('data-filter'); render(); return;}
  var g=ev.target.closest&&ev.target.closest('[data-goconn]'); if(!g||!DATA) return;
  var id=g.getAttribute('data-goconn'), s=$('connSearch'); s.value=id; var recs=DATA.records||[]; renderAttach(recs); renderConn(recs);
  var card=document.querySelector('#connList [data-connsave="'+id+'"]'), box=card?$('connBox'):$('attachBox'); if(box) box.open=true;
  s.scrollIntoView({behavior:'smooth',block:'start'});
});

/* ---------- Marks as pictures (20 November 2026) ----------
   The same two exports as `npm run export-marks` / `export-marks:bare`, made here in the browser from the records this
   page already holds (hidden ones included, with "hidden" in the file name): one PNG per mark, packed into a ZIP that is
   downloaded – nothing is sent anywhere. "With context": the mark in red on a faint outline of the plate (or of the
   statement page), its author, date, connection and words beneath. "Marks only": the red mark alone, cropped, on a
   transparent ground. */
var MK_HAND='#7A1F1F', MK_SANS='Helvetica Neue, Helvetica, Arial, sans-serif';
function mkEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function mkWrap(t,n){var lines=[]; String(t||'').split(/\n/).forEach(function(para){var cur=''; para.split(/\s+/).forEach(function(w){if(cur&&(cur+' '+w).length>n){lines.push(cur);cur=w;}else cur=(cur?cur+' ':'')+w;}); lines.push(cur);}); return lines;}
function mkDate(t){var d=new Date(typeof t==='number'?t:Date.parse(t)); return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}
function mkDay(t){var d=new Date(typeof t==='number'?t:Date.parse(t)); return isNaN(d)?'undated':d.toISOString().slice(0,10);}
var MK_CTX=null;
function mkContext(){
  if(MK_CTX) return Promise.resolve(MK_CTX);
  return Promise.all([fetch('timeline.json',{cache:'no-cache'}).then(function(r){return r.json();}),fetch('index.html',{cache:'no-cache'}).then(function(r){return r.text();})]).then(function(a){
    var tl=a[0], doc=new DOMParser().parseFromString(a[1],'text/html'), st=doc.getElementById('statement');
    var paras=st?[].map.call(st.querySelectorAll('p'),function(p){return {sign:p.classList.contains('signoff'),t:p.textContent.replace(/\s+/g,' ').trim()};}):[];
    MK_CTX={tl:tl,paras:paras,byId:{}}; tl.entries.forEach(function(e){MK_CTX.byId[e.id]=e;}); return MK_CTX;});
}
var MX0=1874, MX1=2031, MK=9, MPL=130, MPT=24;
function mkPlate(C){
  var strands=C.tl.strands.map(function(s,i){return {name:s.name,lane:5+i*9};}), Hh=10+9*(strands.length-1), PW=(MX1-MX0)*MK, PH=Hh*MK;
  var px=function(x){return MPL+(x-MX0)*MK;}, py=function(y){return MPT+y*MK;};
  var o='<rect x="'+MPL+'" y="'+MPT+'" width="'+PW+'" height="'+PH+'" fill="none" stroke="#bbb" stroke-width="1"/>';
  strands.forEach(function(s){o+='<line x1="'+MPL+'" y1="'+py(s.lane)+'" x2="'+(MPL+PW)+'" y2="'+py(s.lane)+'" stroke="#ddd" stroke-width="1"/><text x="'+(MPL-8)+'" y="'+(py(s.lane)+4)+'" text-anchor="end" font-family="'+MK_SANS+'" font-size="12" fill="#999">'+mkEsc(s.name)+'</text>';});
  for(var y=1880;y<=2030;y+=10) o+='<line x1="'+px(y)+'" y1="'+(MPT+PH)+'" x2="'+px(y)+'" y2="'+(MPT+PH+5)+'" stroke="#bbb"/><text x="'+px(y)+'" y="'+(MPT+PH+18)+'" text-anchor="middle" font-family="'+MK_SANS+'" font-size="11" fill="#999">'+y+'</text>';
  C.tl.entries.forEach(function(e){var s=strands.filter(function(x){return x.name===e.strand;})[0]; if(s) o+='<circle cx="'+px(e.year)+'" cy="'+py(s.lane)+'" r="2.5" fill="#ccc"/>';});
  return {svg:o,w:MPL+PW+20,h:MPT+PH+30,map:function(q){return [px(q[0]),py(q[1])];},strands:strands};
}
function mkPage(C,phone){
  var W=phone?400:600, CH=phone?50:94, LH=phone?24:20, GAP=phone?16:11, FS=phone?16:12.5, OX=30, OY=24, y=0, o='';
  C.paras.forEach(function(p){(p.sign?[p.t]:mkWrap(p.t,CH)).forEach(function(ln){o+='<text x="'+(OX+(p.sign?W:0))+'" y="'+(OY+y+LH*0.72)+'"'+(p.sign?' text-anchor="end"':'')+' font-family="'+MK_SANS+'" font-size="'+FS+'" fill="#aaa">'+mkEsc(ln)+'</text>'; y+=LH;}); y+=GAP;});
  return {svg:o,w:W+2*OX,h:OY+y+10,map:function(q){return [OX+q[0],OY+q[1]];}};
}
function mkMark(d,map,laneY){
  var pts=(d.pts||[]).map(map);
  if(d.form==='note'){var p=pts[0]||[0,0],x=p[0],y=p[1]; return '<path d="M'+x+' '+(y-8)+'L'+(x+8)+' '+y+'L'+x+' '+(y+8)+'L'+(x-8)+' '+y+'Z" fill="#fff" stroke="'+MK_HAND+'" stroke-width="2"/><path d="M'+(x-3.5)+' '+(y-1.7)+'H'+(x+3.5)+'M'+(x-3.5)+' '+(y+1.7)+'H'+(x+3.5)+'" stroke="'+MK_HAND+'" stroke-width="1.2"/>';}
  if(d.form==='wonder'){
    if(laneY!=null){var a=map([d.pts[0][0],laneY]), b=map([d.pts[1][0],laneY]); return '<rect x="'+Math.min(a[0],b[0])+'" y="'+(a[1]-7)+'" width="'+Math.max(2,Math.abs(b[0]-a[0]))+'" height="14" fill="'+MK_HAND+'" fill-opacity="0.3"/>';}
    var xs=pts.map(function(p){return p[0];}), ys=pts.map(function(p){return p[1];}); return '<rect x="'+Math.min.apply(null,xs)+'" y="'+(Math.min.apply(null,ys)-7)+'" width="'+Math.max(2,Math.max.apply(null,xs)-Math.min.apply(null,xs))+'" height="'+Math.max(14,Math.max.apply(null,ys)-Math.min.apply(null,ys)+14)+'" fill="'+MK_HAND+'" fill-opacity="0.3"/>';
  }
  if(pts.length<2) return '';
  return '<path d="M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1);}).join('L')+'" fill="none" stroke="'+MK_HAND+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
}
/* one mark → { name, svg, scale } */
function mkPicture(r,C,bare){
  var d=r.data||{}, onText=d.surface==='text', ctx=onText?mkPage(C,d.page==='phone'):mkPlate(C);
  var laneY=null; if(!onText&&d.form==='wonder'){var s=ctx.strands.filter(function(x){return x.name===d.strand;})[0]; laneY=s?s.lane:null;}
  var name=mkDay(r.created)+'_'+(String(r.author||'Anonymous').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'Anonymous')+'_'+(onText?'writing-':'')+(d.form||'line')+(r.hidden?'_hidden':'')+'_'+r.id+'.png';
  var body=mkMark(d,ctx.map,laneY);
  if(bare){
    var xs=[],ys=[]; (d.pts||[]).map(ctx.map).forEach(function(p){xs.push(p[0]);ys.push(p[1]);});
    if(laneY!=null){var a=ctx.map([d.pts[0][0],laneY]),b=ctx.map([d.pts[1][0],laneY]); xs.push(a[0],b[0]); ys.push(a[1]-7,a[1]+7);}
    if(!xs.length) return null;
    var m=14,x0=Math.min.apply(null,xs)-m,y0=Math.min.apply(null,ys)-m,w=Math.max.apply(null,xs)-Math.min.apply(null,xs)+2*m,h=Math.max.apply(null,ys)-Math.min.apply(null,ys)+2*m;
    return {name:name,w:w,h:h,scale:4,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" viewBox="'+x0.toFixed(1)+' '+y0.toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1)+'">'+body+'</svg>'};
  }
  var words=[{t:(d.form==='note'?'Note':d.form==='wonder'?'Wondering mark':'Mark')+(onText?' on the writing':'')+' · '+(r.author||'Anonymous')+' · '+mkDate(r.created)+(r.hidden?' · hidden':''),b:true}];
  var f=d.from&&C.byId[d.from], t=d.to&&C.byId[d.to];
  if(d.form==='note'&&f) words.push({t:'On '+f.strand+' '+f.year});
  else if(f||t) words.push({t:(f?f.strand+' '+f.year:'Start')+' → '+(t?t.strand+' '+t.year:'End')});
  if(d.note) mkWrap(d.note,110).forEach(function(l){words.push({t:l});});
  if(d.fwd) mkWrap('→ '+d.fwd,110).forEach(function(l){words.push({t:l});});
  if(d.back) mkWrap('← '+d.back,110).forEach(function(l){words.push({t:l});});
  var W=Math.max(ctx.w,760), Ht=ctx.h+20+words.length*19+14;
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+Ht+'" viewBox="0 0 '+W+' '+Ht+'"><rect width="'+W+'" height="'+Ht+'" fill="#fff"/>'+ctx.svg+body;
  words.forEach(function(wd,i){svg+='<text x="30" y="'+(ctx.h+26+i*19)+'" font-family="'+MK_SANS+'" font-size="'+(wd.b?13:14)+'"'+(wd.b?' font-weight="600"':'')+' fill="'+(wd.b?'#000':'#222')+'">'+mkEsc(wd.t)+'</text>';});
  return {name:name,w:W,h:Ht,scale:2,svg:svg+'</svg>'};
}
function mkPng(p){return new Promise(function(res,rej){var img=new Image(); img.onload=function(){var c=document.createElement('canvas'); c.width=Math.ceil(p.w*p.scale); c.height=Math.ceil(p.h*p.scale); var g=c.getContext('2d'); g.scale(p.scale,p.scale); g.drawImage(img,0,0,p.w,p.h); c.toBlob(function(b){b?b.arrayBuffer().then(function(ab){res(new Uint8Array(ab));}):rej(new Error('PNG'));},'image/png');}; img.onerror=function(){rej(new Error('SVG'));}; img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(p.svg);});}
/* a plain ZIP (stored, not compressed – PNGs are compressed already) */
var CRC=(function(){var t=new Uint32Array(256); for(var n=0;n<256;n++){var c=n; for(var k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0;} return t;})();
function crc32(u){var c=0xFFFFFFFF; for(var i=0;i<u.length;i++) c=CRC[(c^u[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0;}
function zip(files){
  var enc=new TextEncoder(), parts=[], central=[], off=0, now=new Date(), dt=((now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1))&0xFFFF, dd=(((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate())&0xFFFF;
  files.forEach(function(f){var nm=enc.encode(f.name), crc=crc32(f.data), h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x0800,true); h.setUint16(8,0,true); h.setUint16(10,dt,true); h.setUint16(12,dd,true); h.setUint32(14,crc,true); h.setUint32(18,f.data.length,true); h.setUint32(22,f.data.length,true); h.setUint16(26,nm.length,true); h.setUint16(28,0,true);
    parts.push(new Uint8Array(h.buffer),nm,f.data);
    var c=new DataView(new ArrayBuffer(46)); c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,0x0800,true); c.setUint16(10,0,true); c.setUint16(12,dt,true); c.setUint16(14,dd,true); c.setUint32(16,crc,true); c.setUint32(20,f.data.length,true); c.setUint32(24,f.data.length,true); c.setUint16(28,nm.length,true); c.setUint32(42,off,true);
    central.push(new Uint8Array(c.buffer),nm); off+=30+nm.length+f.data.length;});
  var csize=central.reduce(function(a,u){return a+u.length;},0), e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true); e.setUint16(8,files.length,true); e.setUint16(10,files.length,true); e.setUint32(12,csize,true); e.setUint32(16,off,true);
  return new Blob(parts.concat(central,[new Uint8Array(e.buffer)]),{type:'application/zip'});
}
function exportMarks(bare,btn){
  if(!DATA) return;
  var marks=(DATA.records||[]).filter(function(r){return r.kind==='mark'&&!r.deleted&&r.data&&Array.isArray(r.data.pts)&&r.data.pts.length;}).sort(function(a,b){return String(a.created).localeCompare(String(b.created));});
  if(!marks.length){setStatus('No marks to export.');return;}
  btn.disabled=true; setStatus('Making '+marks.length+' pictures…');
  mkContext().then(function(C){
    var files=[], i=0;
    function next(){
      if(i>=marks.length){
        files.push({name:'README.txt',data:new TextEncoder().encode('Exported '+new Date().toISOString()+' from the admin page: '+files.length+' marks, one PNG each ('+(bare?'the red marks alone, cropped, on a transparent ground':'each mark on a faint outline of the plate or the statement page, with its words')+'). Hidden marks are included, with "hidden" in the file name.\n')});
        var a=document.createElement('a'); a.href=URL.createObjectURL(zip(files)); a.download='loud-thinking-'+(bare?'marks-only':'marks')+'-'+new Date().toISOString().slice(0,10)+'.zip'; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);
        btn.disabled=false; setStatus('Downloaded '+(files.length-1)+' pictures as a ZIP.'); return;
      }
      var p=mkPicture(marks[i++],C,bare); if(!p){next();return;}
      mkPng(p).then(function(u){files.push({name:p.name,data:u}); if(i%10===0) setStatus('Making pictures… '+i+' of '+marks.length); next();},function(){next();});
    }
    next();
  },function(){btn.disabled=false; setStatus('Could not read the figure’s data to draw the marks.',true);});
}
if($('exportMarks')) $('exportMarks').onclick=function(){exportMarks(false,this);};
if($('exportMarksBare')) $('exportMarksBare').onclick=function(){exportMarks(true,this);};
})();

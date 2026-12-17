(function(){
'use strict';
/* Interference figure – shared script for the figure page (index.html) and the large view (large.html).
   Data: timeline.json, generated from the master spreadsheet by scripts/build-timeline.mjs.
   Marks are saved to the shared figure through /api/records (Netlify Functions + Blobs).
   The only thing kept in the visitor's browser is the ownership token (OWNER_KEY below). */
var LARGE=document.body.getAttribute('data-large')==='1';
var API='/api/records';
var OWNER_KEY='interference-owner-token';
var POLL_MS=60000;
var PRIVACY_URL='https://sarahjanefield.com/privacy-cookies';

fetch('timeline.json',{cache:'no-cache'}).then(function(r){if(!r.ok) throw new Error(r.status);return r.json();})
  .then(start,function(){var f=document.getElementById('fig');if(f) f.innerHTML='<p style="padding:24px 0">The timeline data could not be loaded. Please reload the page.</p>';});

function start(DATA){
var X0=1874, X1=2031, H=64, YEAR_END=2026;
var FIRST_YEAR=Math.min.apply(null,DATA.strands.map(function(s){return s.first;}));
var NUMW=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
/* the plate's title (18 November 2026): no longer a count of thinkers, so it no longer corrects itself when a strand is added */
var TITLE_HEAD='‘Thinking’ through sources via the apparatus';
var TITLE=TITLE_HEAD+': an interference figure, '+FIRST_YEAR+'–Now', TITLE_OLD=null;
/* the title as markup: when a suggested strand has been added, the old count stays visible, struck through */
function titleHTML(){return (TITLE_OLD?'<s>'+esc(TITLE_OLD)+'</s> ':'')+esc(TITLE);}
function syncTitle(){['figTitle','capTitle'].forEach(function(id){var el=document.getElementById(id), h=titleHTML(); if(el&&el.innerHTML!==h) el.innerHTML=h;});}
var BORN_NOTE="Rovelli argues Born’s role in founding quantum mechanics has been widely underestimated.";
/* The cut the figure is drawn under. Viewers set it; each mark records the cut it was made under. */
var COUNTS={texts:{w:'texts only',types:{Text:1}},'texts-events':{w:'texts and events',types:{Text:1,Event:1}},all:{w:'texts, events and lives',types:null}};
var ORDERS={listed:'as listed',first:'by first entry',crossings:'by number of drawn crossings'};
var RIPPLES={off:'off',attached:'attached marks','both-notes':'attached marks with both notes filled'};
var REACHES=[5,10,15,20,25,30,40];
var CUT={window:3,counts:'all',order:'listed',ripples:'attached',reach:20};
var SHOW='both'; /* data / readings / both – what is shown, not part of the cut */
var SPREAD=2;    /* provisional dates: ring origins range across ±2 years */
function keyOf(map,v){if(map[v])return v;for(var k in map){if((map[k].w||map[k])===v)return k;}return null;}
function normCut(c){
  if(!c||typeof c!=='object') return null;
  var w=Math.round(+c.window);
  return {window:(w>=1&&w<=10)?w:3,counts:keyOf(COUNTS,c.counts)||'all',order:keyOf(ORDERS,c.order)||'listed',
    ripples:keyOf(RIPPLES,c.ripples)||'off',reach:REACHES.indexOf(+c.reach)>=0?+c.reach:20,
    strands:Array.isArray(c.strands)?LISTED.filter(function(s){return c.strands.indexOf(s.name)>=0;}).map(function(s){return s.name;}):LISTED.map(function(s){return s.name;})};
}
function cutVisible(){return LISTED.filter(function(s){return vis[s.name];}).map(function(s){return s.name;});}
function cutRecord(){return {window:CUT.window,counts:CUT.counts,order:CUT.order,ripples:CUT.ripples,reach:CUT.reach,strands:cutVisible()};}
function cutWords(c){
  c=c||cutRecord();
  var hidden=LISTED.filter(function(s){return c.strands.indexOf(s.name)<0;}).map(function(s){return s.name;});
  return 'line density is the number of distinct strands with an entry within ±'+c.window+' years, counting '+COUNTS[c.counts].w+', with strands '+ORDERS[c.order]+(hidden.length?', leaving out '+hidden.join(', '):'')+
    '; '+(c.ripples==='off'?'readings send out no ripples':'ripples from '+RIPPLES[c.ripples]+', up to ±'+c.reach+' years');
}
function caption(){
  return 'Wave form is a declared figure for co-presence, not a physical model. This is a representation made under the cut stated here – '+cutWords()+' – and it changes when the cut changes. It does not mirror relations fixed before it was drawn. Marks are attributed readings, each recording the cut it was made under; readings also send out ripples. Spread sources are provisional dates. Wondering marks – washes of the hand’s ink over a span of years – are gaps, not readings, and send out no ripples.'+(under?' Printed faintly beneath is the pattern under the previous cut – '+cutWords(under.cut)+'.':'')+(MARKS_WORDS[MARKS]?' Showing '+MARKS_WORDS[MARKS]+'.':'')+'';
}
var SANS='Helvetica Neue, Helvetica, Arial, sans-serif', SERIF='Iowan Old Style, Palatino Linotype, Palatino, Book Antiqua, Georgia, serif';
var SW=0.75, RING_W=0.55, DBL_W=0.3, DBL_G=0.9, PEN_W=2.3;
/* Two inks only. Black is the print: data, wave pattern, axes, controls. Deep red is the hand: every visitor
   mark, query and highlight – and nothing else. There is no pen colour to choose: ink varies only with use
   (a stroke's weight follows the speed it was drawn at; overlapping marks darken). */
var INK='#000', HAND='#7A1F1F', PEN_C=HAND, C_HEAD=INK;
var MARK_OP=0.85, WASH_OP=0.3; /* the hand's strength: marks, and wondering washes – shared by the plate and the cover's traces (22 Nov 2026) */
function penC(){return HAND;}
var WORK_TITLE='Loud Thinking';
var BARAD_LINE=''; /* the Barad credit line removed from the page and the exports (17 December 2026, Sarah-Jane) */
var TYPES={'Relativity':'solid','Quantum mechanics':'dashed','McLuhan':'dotted','Flusser':'dashdot','Kittler':'double','Rovelli':'longdash','Barad':'dashdotdot','Wittgenstein':'longshort','Derrida':'threedot','Kirby':'threedash'};
var SHORT={'Relativity':'Relativity','Quantum mechanics':'Quantum','McLuhan':'McLuhan','Flusser':'Flusser','Kittler':'Kittler','Rovelli':'Rovelli','Barad':'Barad','Wittgenstein':'Wittgenstein','Derrida':'Derrida','Kirby':'Kirby'};
var DASH={solid:'',dashed:'4.5 3',dotted:'1 2.6',dashdot:'7 2.6 1.2 2.6',double:'',longdash:'13 4.5',dashdotdot:'8 2.4 1.2 2.4 1.2 2.4',longshort:'10 2.4 3 2.4',threedot:'1 1.6 1 1.6 1 4.5',threedash:'2.4 1.6 2.4 1.6 2.4 5'};
var LABEL={solid:'solid',dashed:'dashed',dotted:'dotted',dashdot:'dash-dot',double:'double line',longdash:'long dash',dashdotdot:'dash-dot-dot',longshort:'long-short dash',threedot:'three dots',threedash:'three short dashes'};
/* strands added from visitors' suggestions get line styles of their own, unlike any of the seven */
var EXTRA_TYPES=['shortdash','dashdot3','pairdash','dotdotdash'];
DASH.shortdash='2.2 2.2'; DASH.dashdot3='9 2 1.2 2 1.2 2 1.2 2'; DASH.pairdash='5 1.6 5 5'; DASH.dotdotdash='1 2 1 2 6 2';
/* ---------- switches in the address (each off by default; the default page is unchanged) ----------
   ?projection=1 – for a projector: every line at least 2px (one plate unit is one CSS pixel, so 2px at 1080p), the wave
   pattern heavier still, a dimmer paper-toned ground instead of pure white, larger labels.
   ?ground=dark – the same page inverted (dark ground, light lines, a lighter red for the hand), for comparison only.
   Exports (SVG, PNG, JSON) never change: they are always drawn with the default lines and inks. */
var QS=location.search;
var PROJ=/[?&]projection=1(&|$)/.test(QS), GDARK=/[?&]ground=dark(&|$)/.test(QS);
var GROUND=PROJ?'#E8E3D9':'#fff';
var DEF_INK={SW:SW,RING_W:RING_W,DBL_W:DBL_W,DBL_G:DBL_G,PEN_W:PEN_W,HAND:HAND,DASH:DASH};
var RING_GAP=5.5; /* the closest rings may come on screen, in pixels (the density rule itself is unchanged) */
if(PROJ){RING_GAP=12;SW=2;RING_W=2.5;DBL_W=2;DBL_G=2.4;PEN_W=3.4;
  var PDASH={}; Object.keys(DASH).forEach(function(k){PDASH[k]=DASH[k]?DASH[k].split(' ').map(function(n){return Math.round(n*1.8*100)/100;}).join(' '):'';}); DASH=PDASH;}
/* dark ground: the page is inverted by a CSS filter (figure.css, html.gdark), so the hand is set to the red that the
   filter turns into a light, clearly visible red on the dark ground */
if(GDARK){HAND='#C84A4A';PEN_C=HAND;}
document.documentElement.classList.toggle('proj',PROJ); document.documentElement.classList.toggle('gdark',GDARK);
LABEL.shortdash='short dash'; LABEL.dashdot3='dash-dot-dot-dot'; LABEL.pairdash='paired dash'; LABEL.dotdotdash='dot-dot-dash';

/* ---------- data ---------- */
/* LISTED: the strands as the spreadsheet lists them. STRANDS: the same strands in the order the cut sets. */
var LISTED=DATA.strands.map(function(s,i){return {name:s.name,first:s.first,last:s.last,type:TYPES[s.name]||Object.keys(DASH)[i%Object.keys(DASH).length],i:i,noline:s.line===false};});
var LBY={}; LISTED.forEach(function(s){LBY[s.name]=s;});
var STRANDS=[], SBY={}, ENTRIES=[], EBY={}, ACCEPTED={}, DECISIONS=[], dataVer=0;
/* Strand suggestions (S1, S2…): each has a lane below the seven. Open ones are a faint dashed red lane; withdrawn ones are
   struck through; added ones become strands of their own (black, with their own line style), empty until dots are added. */
var SUGG_LANES=[], ACC_STR=[], LANE_GAP=9;
function byN(a,b){return ((a.data&&a.data.n)||0)-((b.data&&b.data.n)||0);}
function entryTitle(e){return e.orig||e.event||'';}
/* The pattern's entries: the spreadsheet, plus contributed entries (provisional until accepted).
   Rebuilt whenever the cut or the shared data changes. */
function buildData(){
  var sugg=queries.filter(function(q){return q.data&&!q.data.strand;}).sort(byN);
  ACC_STR=sugg.filter(function(q){return q.data.status==='added';});
  var lanes=sugg.filter(function(q){return q.data.status==='added'||shownQ(q);}); /* added strands always show; others follow the marks view */
  LBY={}; LISTED.forEach(function(s){LBY[s.name]=s;});
  ACC_STR.forEach(function(q,j){var nm=q.data.title; LBY[nm]={name:nm,first:null,last:null,type:EXTRA_TYPES[j%EXTRA_TYPES.length],i:LISTED.length+j,extra:true,q:q}; if(vis[nm]===undefined) vis[nm]=true;});
  var raw=DATA.entries.map(function(e,k){
    var acc=ACCEPTED[e.id]||null;
    return {id:e.id,year:e.year,end:e.end,strand:e.strand,type:e.type,event:e.event,orig:e.orig,eng:e.eng,note:e.note,returns:e.returns||null,read:!!e.read,sheet:true,flagged:!!e.provisional,provisional:!!e.provisional&&!acc,accepted:acc};
  });
  contrib.forEach(function(r){
    var d=r.data||{}; if(!LBY[d.strand]||!isFinite(+d.year)) return;
    raw.push({id:r.id,year:+d.year,end:d.end?+d.end:null,strand:d.strand,type:d.type,event:d.title,orig:d.orig||null,eng:d.eng||null,note:d.note||null,
      contributed:true,by:r.author,mine:!!r.mine,created:r.created,provisional:d.provisional!==false&&!d.accepted,accepted:d.accepted||null});
  });
  /* a query the editor has added as a dot joins the pattern as a point (a solid black dot); open and withdrawn queries are ghosts and do not count */
  queries.forEach(function(q){var d=q.data||{}; if(d.status!=='added'||!LBY[d.strand]||!isFinite(+d.year)) return;
    raw.push({id:q.id,year:+d.year,end:null,strand:d.strand,type:d.type||'Text',event:d.title,orig:d.orig||null,eng:d.eng||null,note:d.note||null,contributed:true,by:q.author,mine:!!q.mine,created:q.created,provisional:!!d.approx,accepted:null,query:q});});
  var fl={}; LISTED.forEach(function(s){fl[s.name]={first:s.first,last:s.last};}); ACC_STR.forEach(function(q){fl[q.data.title]={first:Infinity,last:-Infinity};});
  raw.forEach(function(e){var f=fl[e.strand]; if(e.year<f.first) f.first=e.year; var b=e.end||e.year; if(b>f.last) f.last=b;});
  var order=LISTED.slice();
  if(CUT.order==='first') order.sort(function(a,b){return fl[a.name].first-fl[b.name].first||a.i-b.i;});
  else if(CUT.order==='crossings'){var cc=crossCounts(raw); order.sort(function(a,b){return (cc[b.name]||0)-(cc[a.name]||0)||a.i-b.i;});}
  var n=order.length;
  /* lanes are 9 units apart whatever their number: the first seven keep the places they had, and marks placed among them
     stay where they were; thinkers added later take lanes below (18 November 2026) */
  LANE_GAP=9;
  STRANDS=order.map(function(s,i){return {name:s.name,first:fl[s.name].first,last:fl[s.name].last,type:s.type,lane:5+i*LANE_GAP,i:i,li:s.i,noline:!!s.noline};});
  /* lanes for suggested strands, in S order, below the seven: the seven keep exactly their places */
  SUGG_LANES=[];
  lanes.forEach(function(q,k){var lane=5+(n+k)*LANE_GAP;
    if(q.data.status==='added'){var nm=q.data.title, f=fl[nm]; STRANDS.push({name:nm,first:isFinite(f.first)?f.first:null,last:isFinite(f.last)?f.last:null,type:LBY[nm].type,lane:lane,i:n+k,li:LBY[nm].i,extra:true,q:q});}
    else SUGG_LANES.push({q:q,lane:lane});});
  H=10+LANE_GAP*(n-1+lanes.length);
  syncTitle();
  SBY={}; STRANDS.forEach(function(s){SBY[s.name]=s;});
  var seen={};
  ENTRIES=raw.map(function(e,idx){
    var key=e.strand+'|'+e.year, k=seen[key]||0; seen[key]=k+1;
    e.idx=idx; e.dup=k; e.s=SBY[e.strand]; e.born=!!e.sheet&&e.strand==='Quantum mechanics'&&/\*/.test(e.event||''); return e;
  });
  ENTRIES.forEach(function(e){
    var s=e.s, r=e.year-s.first;
    if(s.extra&&r<=0){e.x=e.year;e.y=s.lane+e.dup*1.2;return;} /* an added strand has no birth: its first dot is just a dot */
    if(r<=0){e.x=s.first;e.y=s.lane;e.source=true;return;}
    var th=e.dup*1.8/r; e.x=s.first+r*Math.cos(th); e.y=s.lane+r*Math.sin(th);
  });
  EBY={}; ENTRIES.forEach(function(e){EBY[e.id]=e;});
  /* a strand whose source date is provisional is drawn as a spread source */
  STRANDS.forEach(function(s){s.spread=ENTRIES.some(function(e){return e.strand===s.name&&e.source&&e.provisional;});});
  dataVer++;
}
/* "Drawn crossings": marks attached at both ends to entries on two different strands count once for each strand. */
function crossCounts(raw){
  var sOf={}, cc={}; raw.forEach(function(e){sOf[e.id]=e.strand;});
  (strokes||[]).forEach(function(st){if(st.draft||isNote(st)||!st.from||!st.to) return; var a=sOf[st.from], b=sOf[st.to]; if(a&&b&&a!==b){cc[a]=(cc[a]||0)+1;cc[b]=(cc[b]||0)+1;}});
  return cc;
}

/* ---------- state ---------- */
/* strokes = everything drawn (others' marks, then this visitor's own); only `mine` can be edited here. */
var others=[], mine=[], strokes=[], undoS=[], redoS=[], contrib=[], queries=[], replies=[], draftQ=null;
/* The underprint: the pattern as it stood before the last change of cut, printed faintly beneath (one layer back only). */
var under=null, shown=null;
var vis={}; LISTED.forEach(function(s){vis[s.name]=true;});
var tstrokes=[]; /* marks on the writing beneath the plate (surface 'text'): kept apart, so the plate never sees them */
var links=[]; /* connections between any two things (23 November 2026): form 'link', from/to any id – see linkEnd */
function isText(st){return !!st&&st.surface==='text';}
function onPlate(q){return q[0]>=X0-50&&q[0]<=X1+50&&q[1]>=-50&&q[1]<=H+4;} /* a line stops at the foot of the plot (below it the plate clips what is drawn) */
function rebuild(){var all=others.concat(mine); links=all.filter(isLink); all=all.filter(function(s){return !isLink(s);}); strokes=all.filter(function(s){return !isText(s);}); tstrokes=all.filter(isText); tdraw(); if(window.LT_traces) LT_traces.sync();}
var drawnBy=''; /* the name given this visit – kept in memory only, never stored */
/* Touch screens (no hover): the figure is view-only by default, so scrolling and pinch-zoom work
   normally, and the pen layer starts off. Marking by touch is Connect: tap two entries.
   ?touch=1 forces this, for testing on a desktop. */
/* A touch screen only when the main pointer is a finger AND there is no mouse, trackpad or pen anywhere: some desktop
   browsers report a coarse pointer when a tablet, drawing pad or a linked iPad is attached, and those should still be desktops. */
var mq=function(q){return !!(window.matchMedia&&matchMedia(q).matches);};
var TOUCH=(mq('(hover:none) and (pointer:coarse)')&&!mq('(any-pointer:fine)')&&!mq('(any-hover:hover)'))||/[?&]touch=1/.test(location.search);
document.documentElement.classList.toggle('touch',TOUCH);
/* Narrow screens: below NF_MAX the plate is drawn at PLATE_MIN wide in a sideways-scrolling box,
   unless Fit is on. Wider windows are drawn exactly as before. */
var NF_MAX=640, PLATE_MIN=900, NF=false, AVAIL=0, fitMode=false, TOUCH_R=22;
/* On narrow screens the figure is the long view (turned, time running down) on its own page, with the choices on a second page;
   "Full plate" shows the usual plate instead, scrolling sideways. */
var longMode=true, LONG=false, PAGE='figure';
/* Phones (a touch screen whose shorter side is 500px or less, measured inside the iframe when embedded):
   PHP, upright – the whole plate fitted to the width, view-only, with a prompt to turn sideways;
   PHL, sideways – the plate fills the screen with every tool, and the controls open as an overlay. */
var PHONE=false, PHL=false, PHP=false, ovlOpen=false, rotNoteGone=false, phoneKey='';
/* Figure only: the controls hidden and the figure enlarged (FIGL: drawn as the large view's height-filling plate, on wider screens) */
var FIGONLY=false, FIGL=false;
/* Which marks are shown: everyone's, this browser's own, or none. Remembered in this browser only (never sent to the server). */
/* Everyone's marks show on arrival (20 November 2026 – the clean plate of 10 November didn't bring more marks).
   "Hide other marks (N)" hides other people's; a visitor's own marks always show. Nothing about this is stored. */
var MARKS='all';
/* Play (20 November 2026; animated 21 November): from the moment Play is pressed, the plate's marks draw themselves
   one after another in the order they were made, each traced like a pen, spread across the whole run of the years –
   so the plate fills with red as the years play. A mark's progress follows the year line (animT), so Pause holds it
   and moving the year line by hand ends the replay and shows every mark. playMk = {idx: id → place in that order, len}. */
var playMk=null;
function playProg(st){ /* 0 = not drawn yet, 1 = whole; null when no replay is running or the mark isn't part of it */
  if(!playMk||isText(st)) return null; var k=playMk.idx[st.id]; if(k===undefined) return null;
  var span=YEAR_END-1879, f=Math.max(0,Math.min(1,(animT-1879)/span)), n=playMk.len;
  var dd=Math.min(0.12,Math.max(0.02,2.5/n)), start=n>1?k/(n-1)*(0.92-dd):0;
  return Math.max(0,Math.min(1,(f-start)/dd));}
function playHeld(st){var p=playProg(st); return p!==null&&p<=0;}
function shownSt(st){return !playHeld(st)&&(MARKS==='all'||(MARKS==='mine'&&!!st.mine))&&(!dFilter||isText(st)||dFilter(st));}
var dFilter=null; /* set only while an earlier arrangement is drawn (no marks in it); null = all */
function shownQ(q){return MARKS==='all'||(MARKS==='mine'&&!!q.mine);}
var MARKS_WORDS={all:'',mine:'your marks only – those made in this browser',none:'no marks'};
var tool='hand', layerOn=true, arrowNew='both', connectA=null, tapStart=null;
function arrowsOf(st){return st.arrows||(st.arrow?'end':'none');}
var view=null, zoomF=1, W=0, LY=null, rings=null;
var animT=YEAR_END, phase=0, playing=false, rippling=false, lastTs=0, SPEED=2; /* Play: years per second (halved 13 Nov 2026) */
var figEl=document.getElementById('fig'), tip=document.getElementById('tip'), pop=document.getElementById('pop'), wrapEl=document.getElementById('figwrap');
var hscroll=document.getElementById('hscroll'), plateEl=document.getElementById('plate'), laneCol=document.getElementById('lanecol');

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* an image's own web link (the editor's, from the Images tab): shown as its words with the domain beside it, never the
   long address itself (23 November 2026) */
function imgLink(im){if(!im.url||!/^https?:\/\//i.test(im.url)) return ''; var d=''; try{d=new URL(im.url).hostname.replace(/^www\./,'');}catch(e){return '';}
  return '<div class="tn"><a class="ext" href="'+esc(im.url)+'" target="_blank" rel="noopener noreferrer">'+esc(im.urltext||d)+'</a>'+(im.urltext?' ('+esc(d)+')':'')+'</div>';}
function f2(n){return Math.round(n*100)/100;}
/* Contributed text, made safe for the page: everything is escaped, and only plain http:// and https:// addresses
   become links – opening in a new tab, marked as user-contributed, with their domain shown beside them.
   Anything inside something that looks like an HTML tag stays plain text, so pasted HTML never makes a link. */
function linkify(t){
  var out=[], str=String(t==null?'':t), parts=str.split(/(<[^>]*>)/);
  parts.forEach(function(part,i){
    if(i%2){out.push(esc(part));return;} /* a tag-like piece: shown as typed */
    var re=/https?:\/\/[^\s<>"'`]+/gi, last=0, m;
    while((m=re.exec(part))){
      var raw=m[0], trail='';
      /* leave trailing punctuation outside the link, and a closing bracket that has no opening one inside it */
      while(/[.,;:!?'"]$/.test(raw)||(/\)$/.test(raw)&&(raw.split('(').length<raw.split(')').length))){trail=raw.slice(-1)+trail;raw=raw.slice(0,-1);}
      var u=null; try{u=new URL(raw);}catch(e){}
      out.push(esc(part.slice(last,m.index)));
      if(u&&(u.protocol==='http:'||u.protocol==='https:')&&u.hostname){
        /* a long address is shown short (23 November 2026): its domain and first path step, then "…" – the whole
           address is still the link, and shows on hover; a short one is shown as typed, with its domain beside it */
        var dom=u.hostname.replace(/^www\./,''), bare=raw.replace(/^https?:\/\/(www\.)?/i,'');
        if(bare.length>40){var seg=u.pathname.split('/').filter(Boolean)[0]; var lab=dom+(seg?'/'+(seg.length>20?seg.slice(0,18):seg):'')+'/…';
          out.push('<a class="ext" href="'+esc(u.href)+'" title="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer nofollow ugc">'+esc(lab)+'</a>');}
        else out.push('<a class="ext" href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer nofollow ugc">'+esc(raw)+'</a> <span class="dom">('+esc(dom)+')</span>');
      } else out.push(esc(raw));
      out.push(esc(trail)); last=m.index+m[0].length;
    }
    out.push(esc(part.slice(last)));
  });
  return out.join('').replace(/\n/g,'<br>');
}

/* ---------- density: distinct visible strands with a counted entry within ±window years ----------
   A provisional entry is a spread source: it counts anywhere across ±2 years of its date. */
function countAt(t){
  var set={},n=0,W=CUT.window,types=COUNTS[CUT.counts].types;
  for(var i=0;i<ENTRIES.length;i++){var e=ENTRIES[i]; if(!vis[e.strand]||set[e.strand]) continue; if(types&&!types[e.type]) continue;
    var sp=e.provisional?SPREAD:0, a=e.year-sp, b=(e.end||e.year)+sp; if(b>=t-W&&a<=t+W){set[e.strand]=1;n++;}}
  return n;
}
function buildRings(unit){
  var out={};
  STRANDS.forEach(function(s){
    if(!vis[s.name]) return;
    var list=[], t=s.first; if(t==null){out[s.name]=[];return;} /* an added strand with no dots yet */
    for(var g=0;g<4000;g++){
      var active=t<=s.last, c=Math.max(countAt(t),1);
      t+= (active?2:6)*unit/c;
      if(t>YEAR_END) break;
      list.push(t);
    }
    out[s.name]=list;
  });
  return out;
}

/* "Linguistic turn" and "…and return" (18 November 2026): not strands but two lightly shaded bands. A declared approximation,
   not a computed overlap of rings (once begun, every set of rings overlaps across most of the plate). Each band has its own
   thinkers: it covers the years between any two texts by two of them published at most 10 years apart (for the return, one
   of the two is always Kirby, who joins quantum physics to Derrida), and spans their lanes. Black ink at low opacity. */
var LT_W=10, LT_LABEL='Linguistic turn and return';
var LT_BANDS=[{label:'Linguistic turn',names:['Wittgenstein','Derrida']},
              {label:'…and return',names:['Barad','Kittler','Kirby'],anchor:'Kirby',fade:true}];
var ltCache=null;
function ltBands(){
  var key=dataVer+'|'+STRANDS.map(function(s){return vis[s.name]?1:0;}).join('');
  if(ltCache&&ltCache.key===key) return ltCache.bands;
  var bands=LT_BANDS.map(function(B){
    var names=B.names.filter(function(n){return vis[n]&&SBY[n];}), out={label:B.label,names:B.names,fade:!!B.fade,spans:[],y0:0,y1:0};
    if(names.length<2||(B.anchor&&names.indexOf(B.anchor)<0)) return out;
    var yrs={}; names.forEach(function(n){yrs[n]=ENTRIES.filter(function(e){return e.strand===n&&e.type==='Text';}).map(function(e){return e.year;});});
    var sp=[]; names.forEach(function(a,i){names.slice(i+1).forEach(function(b){if(B.anchor&&a!==B.anchor&&b!==B.anchor) return;
      yrs[a].forEach(function(ya){yrs[b].forEach(function(yb){if(Math.abs(ya-yb)<=LT_W) sp.push([Math.min(ya,yb),Math.max(ya,yb)]);});});});});
    sp.sort(function(p,q){return p[0]-q[0];});
    sp.forEach(function(p){var l=out.spans[out.spans.length-1]; if(l&&p[0]<=l[1]) l[1]=Math.max(l[1],p[1]); else out.spans.push([p[0],p[1]]);});
    var ls=names.map(function(n){return SBY[n].lane;}); out.y0=Math.min.apply(null,ls)-LANE_GAP/2; out.y1=Math.max.apply(null,ls)+LANE_GAP/2;
    return out;
  });
  ltCache={key:key,bands:bands}; return bands;
}
/* what the plate shows, in words, for screen readers */
function figDesc(){
  var lined=STRANDS.filter(function(s){return !s.noline;}).map(function(s){return s.name;}), bare=STRANDS.filter(function(s){return s.noline;}).map(function(s){return s.name;});
  var lt=ltBands();
  return TITLE+'. Each thinker is a source of waves running forward in time, '+FIRST_YEAR+' to '+YEAR_END+'. With a line: '+lined.join(', ')+'.'+(bare.length?' Points and waves without a line: '+bare.join(', ')+'.':'')+
    lt.filter(function(b){return b.spans.length;}).map(function(b){return ' A shaded band, “'+b.label+'” ('+b.names.join(', ')+'), covers '+b.spans.map(function(p){return Math.round(p[0])+'–'+Math.round(p[1]);}).join(' and ')+'.';}).join('');
}
/* ---------- layout ---------- */
function layout(w,forExport){
  var narrow=w<640, pad=narrow?12:24;
  if(LARGE&&!forExport){
    var vh=document.documentElement.clientHeight||window.innerHeight||0;
    var avail=vh>=320?vh:Math.round(w*0.6);
    var pL=narrow?58:(PROJ?156:118), pR=w-(narrow?8:14), pT=24, pB=avail-34, pW=pR-pL;
    return {w:w,h:Math.ceil(avail),narrow:narrow,pad:pad,plotL:pL,plotR:pR,plotW:pW,plotT:pT,plotH:pB-pT,plotB:pB,k0:pW/(X1-X0),cols:1,colW:1,keyT:0,capT:0,capLines:[],unit:Math.max(1,RING_GAP/(pW/(X1-X0))),large:true};
  }
  var plotL=narrow?(PROJ&&!forExport?74:60):(PROJ&&!forExport?150:112), plotR=w-pad, plotW=plotR-plotL, k0=plotW/(X1-X0);
  /* no title over the plate: its own title is set beneath it, as a figure caption. */
  var plotT=forExport?30:24, plotH=H*k0, plotB=plotT+plotH;
  var colW=narrow?150:212, cols=Math.max(1,Math.floor((w-2*pad)/colW));
  var keyT=plotB+(narrow?46:52);
  var strandRows=Math.ceil((LISTED.length+ACC_STR.length)/cols);
  var glyphs=keyItems().length-LISTED.length, glyphRows=Math.ceil(glyphs/cols);
  var keyH=18+(strandRows+glyphRows)*18+8;
  var capLines=forExport?exportLines((w-2*pad)/5.6):[];
  var capT=keyT+keyH+10;
  var h=capT+CAP_GAP+capH(capLines)+18, noKey=false, keyL=null;
  if(!forExport){ /* on screen the key sits at the very bottom of the page, in its own panel */
    noKey=true; capT=plotB+(narrow?50:56); h=capT+CAP_GAP+capH(capLines)+6;
    /* narrow screens: the key fits the screen, not the scrolling plate, and the caption is set as text below the plate */
    var kw=NF?AVAIL:w, kn=kw<640, kpad=kn?12:24, kcolW=PROJ?(NF?340:280):(NF?280:colW), kcols=Math.max(1,Math.floor((kw-2*kpad)/kcolW));
    var kH=(NF||PROJ)?18+(Math.ceil((LISTED.length+ACC_STR.length)/kcols)+Math.ceil(glyphs/kcols))*18+8:keyH;
    capLines=[]; h=plotB+40; /* on screen the plate's title, the Barad credit and the artist's statement are set as text beneath it (#figcap); exports keep the full caption */
    keyL={w:kw,h:Math.ceil(kH+18),narrow:kn,pad:kpad,cols:kcols,colW:(kw-2*kpad)/kcols,keyT:24,capLines:[]};
  }
  return {noKey:noKey,keyL:keyL,w:w,h:Math.ceil(h),narrow:narrow,pad:pad,plotL:plotL,plotR:plotR,plotW:plotW,plotT:plotT,plotH:plotH,plotB:plotB,k0:k0,cols:cols,colW:(w-2*pad)/cols,keyT:keyT,capT:capT,capLines:capLines,unit:Math.max(1,(forExport?5.5:RING_GAP)/k0)};
}
function layoutLong(Wd){
  /* plate x (time) runs down the screen, plate y (strands) across it: plotT/plotB are the screen's left and right edges of the plot */
  var plotT=16, plotH=Math.max(120,Wd-plotT-34), k0=plotH/H, plotL=54, plotW=(X1-X0)*k0, plotR=plotL+plotW;
  return {long:true,noKey:true,keyL:layout(Wd).keyL,w:Math.ceil(plotR+14),h:Wd,narrow:true,pad:12,plotL:plotL,plotR:plotR,plotW:plotW,plotT:plotT,plotH:plotH,plotB:plotT+plotH,k0:k0,cols:1,colW:1,keyT:0,capT:0,capLines:[],unit:Math.max(1,5.5/k0)};
}
var CAP_GAP=19, UNDER_OP=0.2, MORE_URL='https://sjffieldscribbles.uk/category/loudthinking/';
/* Exports carry what the page shows beneath the plate: the plate's title, the Barad credit, the artist's statement
   and the sign-off – read from the page itself, so the two never drift apart. Titles stay in italics. */
function pageText(){
  var st=document.getElementById('statement'), paras=[], sign='', note='';
  if(st) [].forEach.call(st.querySelectorAll('p'),function(p){if(p.classList.contains('signoff')) sign=p.textContent.trim(); else if(p.classList.contains('snote')) note=p.textContent.replace(/\s+/g,' ').trim(); else paras.push(p.textContent.replace(/\s+/g,' ').trim());});
  var sl=document.getElementById('slink'), more=sl?sl.textContent.replace(/\s+/g,' ').trim():'';
  return {title:TITLE,titleCorrectedFrom:TITLE_OLD||undefined,credit:BARAD_LINE||undefined,statement:paras,note:note||undefined,signoff:sign,more:more?MORE_URL:undefined,view:MARKS==='all'?'everyone’s marks':MARKS==='mine'?'your marks only (made in this browser)':'no marks'};
}
function tokensOf(p){var out=[]; [].forEach.call(p.childNodes,function(n){var it=n.nodeName==='I', em=n.nodeName==='EM'; String(n.textContent).replace(/\s+/g,' ').split(' ').forEach(function(w){if(w) out.push({w:w,i:it,em:em});});}); return out;} /* i: a title (serif italic); em: emphasis (italic in the sentence's own sans) */
function wrapTokens(tks,max){var lines=[],cur=[],len=0; tks.forEach(function(t){if(len&&len+1+t.w.length>max){lines.push(cur);cur=[];len=0;} cur.push(t); len+=(len?1:0)+t.w.length;}); if(cur.length) lines.push(cur); return lines;}
function exportLines(max){
  var out=[], st=document.getElementById('statement');
  if(BARAD_LINE||MARKS!=='all') out.push({t:(BARAD_LINE?[{w:BARAD_LINE,i:false}]:[]).concat(MARKS==='all'?[]:[{w:'Showing '+(MARKS==='mine'?'your marks only – those made in this browser.':'no marks.'),i:false}]),small:true});
  if(st) [].forEach.call(st.querySelectorAll('p'),function(p,pi){
    if(p.classList.contains('signoff')){out.push({t:[{w:p.textContent.trim(),i:false}],right:true,gap:6});return;}
    wrapTokens(tokensOf(p),max).forEach(function(ln,li){out.push({t:ln,gap:li===0?10:0});});
  });
  if(document.getElementById('slink')) out.push({t:[{w:'For more information: '+MORE_URL,i:false}],small:true,gap:6});
  return out;
}
function capH(lines){return lines.reduce(function(a,l){return a+15+(l.gap||0);},0);} /* the plate's own title, set in italic above the caption */
function wrapText(t,max){var words=t.split(' '),lines=[],cur='';words.forEach(function(wd){if((cur+' '+wd).trim().length>max&&cur){lines.push(cur);cur=wd;}else cur=(cur+' '+wd).trim();});if(cur)lines.push(cur);return lines;}
function baseView(L){return {x0:X0,y0:0,k:L.k0};}
function clampView(v,L){
  var spanX=L.plotW/v.k, spanY=L.plotH/v.k;
  v.x0=spanX>=X1-X0?X0-(spanX-(X1-X0))/2:Math.min(Math.max(v.x0,X0),X1-spanX);
  v.y0=spanY>=H?-(spanY-H)/2:Math.min(Math.max(v.y0,0),H-spanY); return v;
}
function PX(x,v,L){return L.plotL+(x-v.x0)*v.k;}
function PY(y,v,L){return L.plotT+(y-v.y0)*v.k;}
function toData(px,py){return [view.x0+(px-LY.plotL)/view.k, view.y0+(py-LY.plotT)/view.k];}

/* ---------- drawing primitives ---------- */
function strokeAttrs(type,w){var d=DASH[type];return 'stroke="#000" stroke-width="'+(w||SW)+'" fill="none"'+(d?' stroke-dasharray="'+d+'"':'');}
function sample(type,x,y,len){
  if(type==='double') return '<line x1="'+x+'" y1="'+(y-1.1)+'" x2="'+(x+len)+'" y2="'+(y-1.1)+'" '+strokeAttrs('solid',0.45)+'/><line x1="'+x+'" y1="'+(y+1.1)+'" x2="'+(x+len)+'" y2="'+(y+1.1)+'" '+strokeAttrs('solid',0.45)+'/>';
  return '<line x1="'+x+'" y1="'+y+'" x2="'+(x+len)+'" y2="'+y+'" '+strokeAttrs(type)+'/>';
}
function sampleSvg(type,w,h){return '<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+sample(type,0,h/2,w)+'</svg>';}
function arc(cx,cy,R){return 'M'+f2(cx)+' '+f2(cy-R)+'A'+f2(R)+' '+f2(R)+' 0 0 1 '+f2(cx)+' '+f2(cy+R);}
function arcL(cx,cy,R){return 'M'+f2(cx)+' '+f2(cy-R)+'A'+f2(R)+' '+f2(R)+' 0 0 0 '+f2(cx)+' '+f2(cy+R);}
function circleTouchesRectL(cx,cy,R,L){ /* left half, for rings running back in time */
  if(cx<L.plotL||cx-R>L.plotR) return false;
  var nx=Math.max(L.plotL,Math.min(cx,L.plotR)), ny=Math.max(L.plotT,Math.min(cy,L.plotB));
  if(Math.hypot(nx-cx,ny-cy)>R) return false;
  var fx=Math.max(Math.abs(L.plotL-cx),Math.abs(L.plotR-cx)), fy=Math.max(Math.abs(L.plotT-cy),Math.abs(L.plotB-cy));
  return Math.hypot(fx,fy)>=R;
}
/* Provisional date: the node glyph in square brackets set at ±2 years (never closer than the glyph). */
function brackets(x,y,half,c){
  var a='M'+f2(x-half+3)+' '+f2(y-7)+'H'+f2(x-half)+'V'+f2(y+7)+'H'+f2(x-half+3), b='M'+f2(x+half-3)+' '+f2(y-7)+'H'+f2(x+half)+'V'+f2(y+7)+'H'+f2(x+half-3);
  return '<path d="'+a+b+'" fill="none" stroke="'+(c||'#000')+'" stroke-width="1.2"/>';
}
/* An attached mark follows its nodes when the cut moves them: each end's shift is spread along the stroke. */
function isWonder(st){return !!st&&st.form==='wonder';}
function isLink(st){return !!st&&st.form==='link';}
/* a free wondering mark (6 December 2026, Sarah-Jane's choice): a broad pale brush that goes wherever the hand goes, across
   lines and between them – not only along one strand. Still a gap, not a reading: no ripples. Older washes keep their strand. */
function isFreeW(st){return isWonder(st)&&!!st.free&&!isText(st);}
var BRUSH_W=14; /* the brush's width in screen pixels */
function dispPts(st){
  var pp=playProg(st); if(pp!==null&&pp<1&&st.pts&&st.pts.length>1){var full=dispPts0(st); if(!full||full.length<2) return full;
    if(isWonder(st)&&!st.free){var a0=full[0],b0=full[1]; return [a0,[a0[0]+(b0[0]-a0[0])*pp,b0[1]]];}
    var m=Math.max(2,Math.ceil(pp*full.length)); return full.slice(0,m);}
  return dispPts0(st);
}
function dispPts0(st){
  if(isFreeW(st)) return st.pts;
  if(isWonder(st)){var ws=SBY[st.strand], ly=ws?ws.lane:0; return [[st.pts[0][0],ly],[st.pts[1][0],ly]];} /* a wondering mark follows its strand when the order changes */
  var P=st.pts; if(isNote(st)||!P||P.length<2) return P;
  var A=st.from&&EBY[st.from], B=st.to&&EBY[st.to]; if(!A&&!B) return P;
  var a0=P[0], b0=P[P.length-1];
  var dA=A?[A.x-a0[0],A.y-a0[1]]:[0,0], dB=B?[B.x-b0[0],B.y-b0[1]]:[0,0];
  if(Math.abs(dA[0])+Math.abs(dA[1])+Math.abs(dB[0])+Math.abs(dB[1])<1e-6) return P;
  var key=dataVer+'|'+(st.from||'')+'|'+(st.to||'');
  if(st._dp&&st._dp.key===key&&st._dp.P===P) return st._dp.v;
  var cum=[0]; for(var i=1;i<P.length;i++) cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  var tot=cum[cum.length-1]||1;
  var v=P.map(function(p,i){var f=cum[i]/tot;return [p[0]+dA[0]*(1-f)+dB[0]*f,p[1]+dA[1]*(1-f)+dB[1]*f];});
  st._dp={key:key,P:P,v:v}; return v;
}
function midPoint(P){
  var cum=[0]; for(var i=1;i<P.length;i++) cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  var half=cum[cum.length-1]/2; for(var j=1;j<P.length;j++) if(cum[j]>=half){var f=(half-cum[j-1])/((cum[j]-cum[j-1])||1);return [P[j-1][0]+(P[j][0]-P[j-1][0])*f,P[j-1][1]+(P[j][1]-P[j-1][1])*f];}
  return P[0];
}
function bothNotes(st){return !!(st.fwd&&st.back);}
/* Readings send out ripples: a mark attached at both ends is a source at each end. Rings run forward
   and back in time by the density rule – 2 years ÷ count within the mark's span, 6 years ÷ count
   beyond it, count floored at 1 – up to ±reach years from each end. */
function ripplesFor(st,unit){
  if(CUT.ripples==='off'||isNote(st)||st.draft||!st.from||!st.to) return null;
  var A=EBY[st.from], B=EBY[st.to]; if(!A||!B||!vis[A.strand]||!vis[B.strand]) return null;
  if(CUT.ripples==='both-notes'&&!bothNotes(st)) return null;
  var key=dataVer+'|'+unit+'|'+st.from+'|'+st.to;
  if(st._rip&&st._rip.key===key) return st._rip;
  var lo=Math.min(A.year,B.year), hi=Math.max(A.year,B.year), R=CUT.reach;
  function radii(y0,dir){var out=[],t=y0; for(var g=0;g<3000;g++){var c=Math.max(countAt(t),1); t+=dir*((t>=lo&&t<=hi)?2:6)*unit/c; var r=Math.abs(t-y0); if(r>R) break; out.push(r);} return out;}
  var ends=[A]; if(B!==A) ends.push(B);
  st._rip={key:key,lo:lo,hi:hi,ends:ends.map(function(N){return {N:N,fwd:radii(N.year,1),back:radii(N.year,-1)};})};
  return st._rip;
}
function circleTouchesRect(cx,cy,R,L){
  if(cx>L.plotR||cx+R<L.plotL) return false;
  var nx=Math.max(L.plotL,Math.min(cx,L.plotR)), ny=Math.max(L.plotT,Math.min(cy,L.plotB));
  if(Math.hypot(nx-cx,ny-cy)>R) return false;
  var fx=Math.max(Math.abs(L.plotL-cx),Math.abs(L.plotR-cx)), fy=Math.max(Math.abs(L.plotT-cy),Math.abs(L.plotB-cy));
  return Math.hypot(fx,fy)>=R;
}
function nodeGlyph(e,x,y){
  var x_=+x, y_=+y;
  var halo=function(r){return '<rect x="'+(x_-r)+'" y="'+(y_-r)+'" width="'+(2*r)+'" height="'+(2*r)+'" fill="#fff"/>';};
  if(e.type==='Other') return halo(7.5)+'<path d="M'+x_+' '+(y_-5.5)+'L'+(x_+5.2)+' '+(y_+4.2)+'L'+(x_-5.2)+' '+(y_+4.2)+'Z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linejoin="miter"/>'; /* something else */
  if(e.source) return halo(8)+'<line x1="'+(x_-9)+'" y1="'+y_+'" x2="'+(x_+9)+'" y2="'+y_+'" stroke="#000" stroke-width="1.5"/><line x1="'+x_+'" y1="'+(y_-9)+'" x2="'+x_+'" y2="'+(y_+9)+'" stroke="#000" stroke-width="1.5"/><circle cx="'+x_+'" cy="'+y_+'" r="5" fill="#fff" stroke="#000" stroke-width="1.5"/>';
  /* a text Sarah-Jane has read (the spreadsheet's Read column, 17 December 2026): the closed book, in place of the square */
  if(e.type==='Text'&&e.read) return halo(8)+'<rect x="'+(x_-4)+'" y="'+(y_-5.5)+'" width="8" height="11" fill="#000"/><path d="M'+(x_-2.2)+' '+(y_-5.5)+'V'+(y_+5.5)+'" stroke="#fff" stroke-width="0.9"/>';
  if(e.type==='Text') return halo(8)+'<rect x="'+(x_-5)+'" y="'+(y_-5)+'" width="10" height="10" fill="#fff" stroke="#000" stroke-width="1.5"/>';
  if(e.type==='Death') return halo(8)+'<rect x="'+(x_-5)+'" y="'+(y_-5)+'" width="10" height="10" fill="#fff" stroke="#000" stroke-width="1.5"/><line x1="'+(x_-5)+'" y1="'+(y_+5)+'" x2="'+(x_+5)+'" y2="'+(y_-5)+'" stroke="#000" stroke-width="1.5"/>';
  return halo(7.5)+'<circle cx="'+x_+'" cy="'+y_+'" r="4.8" fill="#fff" stroke="#000" stroke-width="1.5"/>';
}
function glyphKey(kind,x,y){
  var e={source:kind==='source',type:kind==='Read'?'Text':kind,read:kind==='Read'};
  return nodeGlyph(e,x,y);
}
function penPath(pts,v,L){
  var d='';for(var i=0;i<pts.length;i++){d+=(i?'L':'M')+f2(PX(pts[i][0],v,L))+' '+f2(PY(pts[i][1],v,L));}return d;
}
/* Ink from use: the pointer is sampled at a steady rate, so the gap between stored points follows the hand's
   speed. Where the hand slowed the line is a little heavier, where it hurried a little lighter – relative to
   the stroke's own usual pace, so the same gesture reads the same at any zoom. Nothing extra is stored. */
function inkWidths(P){
  var n=P.length-1, d=[], i; if(n<2) return null;
  for(i=0;i<n;i++) d.push(Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]));
  var m=d.slice().sort(function(a,b){return a-b;})[n>>1]||0; if(!(m>0)) return null;
  var raw=d.map(function(x){var r=x/m;return Math.max(0.72,Math.min(1.28,1.28-0.28*r));});
  return raw.map(function(w,j){var a=raw[Math.max(0,j-1)],b=raw[Math.min(n-1,j+1)];return Math.round(PEN_W*(a+2*w+b)/4*10)/10;});
}
function inkPath(P,v,L,extra){
  var ws=inkWidths(P), cap=' fill="none" stroke="'+HAND+'" stroke-linecap="round" stroke-linejoin="round"';
  if(!ws) return '<path d="'+penPath(P,v,L)+'"'+cap+' stroke-width="'+PEN_W+'"'+(extra||'')+'/>';
  var out=[], s=0;
  for(var j=1;j<=ws.length;j++){
    if(j===ws.length||ws[j]!==ws[s]){out.push('<path d="'+penPath(P.slice(s,j+1),v,L)+'"'+cap+' stroke-width="'+ws[s]+'"/>');s=j;}
  }
  return out.join('');
}
/* A free-standing note: one point, drawn as a small open diamond with two text strokes, in the pen's colour. */
function isNote(st){return st&&st.form==='note';}
function noteGlyphAt(x,y,c){
  return '<path d="M'+f2(x)+' '+f2(y-6)+'L'+f2(x+6)+' '+f2(y)+'L'+f2(x)+' '+f2(y+6)+'L'+f2(x-6)+' '+f2(y)+'Z" fill="#fff" stroke="'+c+'" stroke-width="1.6" stroke-linejoin="miter"/>'+
    '<path d="M'+f2(x-2.6)+' '+f2(y-1.3)+'H'+f2(x+2.6)+'M'+f2(x-2.6)+' '+f2(y+1.3)+'H'+f2(x+2.6)+'" stroke="'+c+'" stroke-width="1"/>';
}
function arrowPath(pts,v,L){
  if(pts.length<2) return '';
  var n=pts.length-1, ex=PX(pts[n][0],v,L), ey=PY(pts[n][1],v,L), bx=ex, by=ey;
  for(var i=n-1;i>=0;i--){bx=PX(pts[i][0],v,L);by=PY(pts[i][1],v,L);if(Math.hypot(ex-bx,ey-by)>=14) break;}
  var a=Math.atan2(ey-by,ex-bx), l=12, s=0.46;
  return 'M'+f2(ex-l*Math.cos(a-s))+' '+f2(ey-l*Math.sin(a-s))+'L'+f2(ex)+' '+f2(ey)+'L'+f2(ex-l*Math.cos(a+s))+' '+f2(ey-l*Math.sin(a+s));
}

function bothGlyph(x,y,c){return '<circle cx="'+f2(x)+'" cy="'+f2(y)+'" r="3.4" fill="#fff" stroke="'+c+'" stroke-width="1.5"/><circle cx="'+f2(x)+'" cy="'+f2(y)+'" r="1" fill="'+c+'"/>';}
/* the triangle ("something else", a kind of suggested dot) joins the key only once one is on the plate (18 November 2026) */
function keyHasOther(){return ENTRIES.some(function(e){return e.type==='Other';})||queries.some(function(q){var d=q.data||{}; return !!d.strand&&d.type==='Other'&&shownQ(q);});}
function keyItems(){
  var items=LISTED.map(function(s){return {t:'line',type:s.type,label:s.noline?s.name+' – waves only, '+LABEL[s.type]:s.name+' – '+LABEL[s.type]};})
    .concat(ACC_STR.map(function(q){var x=LBY[q.data.title]; return {t:'line',type:x.type,label:q.data.title+' – '+LABEL[x.type]+' (S'+q.data.n+', added)'};}));
  var anyRead=ENTRIES.some(function(e){return e.read;})||IMAGES.some(function(im){return im.book&&!im.unread;}); /* "Read" in the key only once a text is marked read */
  return items.concat([{t:'g',k:'source',label:'Birth (source)'},{t:'g',k:'Text',label:'Key text (book, paper)'},{t:'g',k:'Read',label:'Book read – hover or tap to read about it',ifRead:1},{t:'g',k:'Event',label:'Event'}].concat(keyHasOther()?[{t:'g',k:'Other',label:'Something else'}]:[]).concat([{t:'g',k:'Death',label:'Death'},
    {t:'prov',label:'Provisional or approximate date – spread, ±'+SPREAD+' years'},{t:'star',label:'Max Born (see hover)'},
    {t:'pen',label:'Mark – a reading, by hand'},
    {t:'arrow',label:'Reading in both directions'},{t:'both',label:'Both notes written'},{t:'ripple',label:'Reading ripples – hairlines'},{t:'note',label:'Note – a reading placed on its own'},
    {t:'qghost',label:'Query – a suggested dot, numbered'},{t:'qadded',label:'Query added – drawn as its kind'},{t:'qwd',label:'Query withdrawn – struck through, kept'},
    {t:'slane',label:'Suggested strand – open, numbered'},
    {t:'band',label:'Linguistic turn; …and return (shaded)'}].concat(IMAGES.some(function(im){return !im.book;})?[{t:'img',label:'Image – hover or tap to see it'}]:[]).concat(IMAGES.some(function(im){return im.book&&im.unread;})?[{t:'bookun',label:'Book not yet read'}]:[]).concat([{t:'ret',label:'Returning waves – click a dot that returns to earlier work'},{t:'under',label:'Underprint – the pattern under the previous cut'}]))).filter(function(it){return !it.ifRead||anyRead;});
}
/* ---------- render the whole plate ---------- */
/* Projection and dark ground: the screen drawing is adjusted; an export is always drawn with the default inks and lines. */
function render(L,v,opt){
  if(!PROJ&&!GDARK) return renderCore(L,v,opt);
  if(opt&&opt.exp){var keep={SW:SW,RING_W:RING_W,DBL_W:DBL_W,DBL_G:DBL_G,PEN_W:PEN_W,HAND:HAND,DASH:DASH};
    SW=DEF_INK.SW;RING_W=DEF_INK.RING_W;DBL_W=DEF_INK.DBL_W;DBL_G=DEF_INK.DBL_G;PEN_W=DEF_INK.PEN_W;HAND=PEN_C=DEF_INK.HAND;DASH=DEF_INK.DASH;
    try{return renderCore(L,v,opt);}finally{SW=keep.SW;RING_W=keep.RING_W;DBL_W=keep.DBL_W;DBL_G=keep.DBL_G;PEN_W=keep.PEN_W;HAND=PEN_C=keep.HAND;DASH=keep.DASH;}}
  var s=renderCore(L,v,opt);
  if(!PROJ) return s;
  return s.replace(/stroke-width="([\d.]+)"/g,function(m,w){return +w<2?'stroke-width="2"':m;}) /* every line at least 2px */
    .replace(/font-size="([\d.]+)"/g,function(m,z){return 'font-size="'+f2(z*1.3)+'"';})          /* larger labels */
    .replace(/fill="#fff"/g,'fill="'+GROUND+'"');                                                   /* the paper-toned ground */
}
function renderCore(L,v,opt){
  opt=opt||{}; var exp=!!opt.exp, onlyPen=!!opt.onlyPen, part=opt.part||'all';
  var ALL=part==='all', BASE=ALL||part==='base', SONLY=part.indexOf('strand:')===0?part.slice(7):null, RN=ALL||!!SONLY;
  var TOP=!exp&&(ALL||part==='top'), PENP=(layerOn||onlyPen)&&(ALL||part==='pen');
  var cid='pc-'+part.replace(/[^A-Za-z0-9]/g,'');
  function want(s){return ALL||SONLY===s.name;}
  var o=[];
  /* The long view (phones): the same plate turned a quarter turn – time runs down the page, strands become columns.
     Drawn in the plate's own coordinates inside a transposing group; its words are set upright by longText(). */
  var LG=!!L.long, TX=!LG, SVW=LG?L.h:L.w, SVH=LG?L.w:L.h;
  o.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+SVW+' '+SVH+'" width="'+SVW+'" height="'+SVH+'" role="img" aria-label="'+esc(figDesc())+'"'+(opt.cls?' class="'+opt.cls+'"':'')+(opt.z!=null?' data-z="'+f2(opt.z)+'"':'')+'>');
  if(L.plotW) o.push('<defs><clipPath id="'+cid+'"><rect x="'+L.plotL+'" y="'+L.plotT+'" width="'+L.plotW+'" height="'+L.plotH+'"/></clipPath></defs>'); /* the key panel has no plot */
  if(LG) o.push('<g transform="matrix(0 1 1 0 0 0)">');
  if(ALL) o.push('<rect width="'+L.w+'" height="'+L.h+'" fill="#fff"/>');
  if(!onlyPen){
    // the underprint: the previous cut's pattern, faint, beneath the present one
    if(under&&!exp&&(ALL||part==='base')){
      var UT=animT, ud='';
      o.push('<g clip-path="url(#'+cid+')" opacity="'+UNDER_OP+'">');
      under.strands.forEach(function(s){var list=under.rings[s.name]||[], cx=PX(s.first,v,L), cy=PY(s.lane,v,L), d='';
        for(var i=0;i<list.length;i++){if(list[i]>UT) break; var R=(list[i]-s.first)*v.k; if(R>=0.8&&circleTouchesRect(cx,cy,R,L)) d+=arc(cx,cy,R);}
        if(d) o.push('<path d="'+d+'" '+strokeAttrs(s.type==='double'?'solid':s.type,RING_W)+'/>');});
      o.push('</g>');
    }
    // the linguistic turn, and the return: light bands over the rings
    if(TOP||(exp&&BASE)){o.push('<g clip-path="url(#'+cid+')">'); /* over the rings (beneath the points), so it reads through them */
      ltBands().forEach(function(b,bi){b.spans.forEach(function(sp,i){var xa=PX(sp[0],v,L), xb=PX(sp[1],v,L), ya=PY(b.y0,v,L), yb=PY(b.y1,v,L);
        /* no hard edges: every band fades out at its sides, top and bottom; the return also emerges – its first span fades in
           from nothing over its first half, along time */
        var gid='lt-'+cid+'-'+bi+'-'+i, rx=f2(Math.min(xa,xb)), ry=f2(Math.min(ya,yb)), rw=f2(Math.abs(xb-xa)), rh=f2(Math.abs(yb-ya));
        var hs=(b.fade&&i===0)?[[0,0],[0.5,1],[0.88,1],[1,0]]:[[0,0],[0.18,1],[0.82,1],[1,0]];
        o.push('<defs><linearGradient id="'+gid+'h" x1="0" y1="0" x2="1" y2="0">'+hs.map(function(p){return '<stop offset="'+p[0]+'" stop-color="#000" stop-opacity="'+p[1]+'"/>';}).join('')+'</linearGradient>'+
          '<linearGradient id="'+gid+'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.25" stop-color="#fff" stop-opacity="1"/><stop offset="0.75" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
          '<mask id="'+gid+'m"><rect x="'+rx+'" y="'+ry+'" width="'+rw+'" height="'+rh+'" fill="url(#'+gid+'v)"/></mask></defs>');
        o.push('<rect x="'+rx+'" y="'+ry+'" width="'+rw+'" height="'+rh+'" fill="url(#'+gid+'h)" fill-opacity="0.15" mask="url(#'+gid+'m)"/>');
        if(TX&&i===0) o.push('<text x="'+f2(Math.min(xa,xb)+(b.fade?Math.abs(xb-xa)*0.3:3))+'" y="'+f2(Math.min(ya,yb)+Math.abs(yb-ya)*0.25+4)+'" font-family="'+SERIF+'" font-style="italic" font-size="'+(L.narrow?8.5:10)+'" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">'+esc(b.label)+'</text>');});});
      o.push('</g>');}
    if(TOP&&retAnim) o.push(returnSVG(L,v,cid));
    // rings
    if(RN){
    o.push('<g clip-path="url(#'+cid+')">');
    STRANDS.forEach(function(s){
      if(!vis[s.name]||!want(s)) return;
      var cx0=PX(s.first,v,L), cx=cx0, cy=PY(s.lane,v,L), list=rings[s.name]||[], d='', d2='';
      var T=exp?YEAR_END:animT, ph=exp?0:phase;
      for(var i=0;i<list.length;i++){
        var ti=list[i]; if(ph){var nx=i+1<list.length?list[i+1]:ti+(ti-(i?list[i-1]:s.first)); ti=ti+ph*(nx-ti);}
        if(ti>T) break;
        /* a spread source: successive rings start from origins across ±2 years */
        if(s.spread) cx=cx0+(((i%5)-2)*SPREAD/2)*v.k;
        var R=(ti-s.first)*v.k; if(R<0.8) continue;
        if(s.type==='double'){
          if(circleTouchesRect(cx,cy,R+DBL_G,L)) d+=arc(cx,cy,R+DBL_G);
          if(R>DBL_G+0.1&&circleTouchesRect(cx,cy,R-DBL_G,L)) d2+=arc(cx,cy,R-DBL_G);
        } else if(circleTouchesRect(cx,cy,R,L)) d+=arc(cx,cy,R);
      }
      var wk=SHOW==='readings'?0.45:1; /* readings forward: the data pattern stays, in a finer line */
      if(d) o.push('<path d="'+d+'" '+(s.type==='double'?strokeAttrs('solid',DBL_W*wk):strokeAttrs(s.type,RING_W*wk))+'/>');
      if(d2) o.push('<path d="'+d2+'" '+strokeAttrs('solid',DBL_W*wk)+'/>');
      if(s.extra){o.push(sample(s.type,L.plotL,cy,L.plotW)); if(s.first==null) return;} /* an added strand's lane runs the whole width, empty until dots are added */
      // lane hairline over active years
      var laneEnd=Math.min(s.last,exp?YEAR_END:animT);
      if(laneEnd>s.first&&!s.noline) /* a thinker without a line: points and waves only */ o.push(sample(s.type,cx0,cy,(laneEnd-s.first)*v.k).replace(/<line/g,'<line data-lane="1"'));
    });
    o.push('</g>');
    }
    if(BASE) o.push('<rect x="'+L.plotL+'" y="'+L.plotT+'" width="'+L.plotW+'" height="'+L.plotH+'" fill="none" stroke="#000" stroke-width="'+SW+'"/>');
    /* suggested strands: a faint dashed red lane with its number and name; withdrawn ones struck through and kept */
    if(BASE&&SUGG_LANES.length){o.push('<g clip-path="url(#'+cid+')">');
      SUGG_LANES.forEach(function(sl){var y=PY(sl.lane,v,L), wd=sl.q.data.status==='withdrawn';
        o.push('<line x1="'+L.plotL+'" y1="'+f2(y)+'" x2="'+L.plotR+'" y2="'+f2(y)+'" stroke="'+HAND+'" stroke-width="1" stroke-dasharray="6 4" opacity="0.6"/>');
        if(wd) for(var sx2=L.plotL+24;sx2<L.plotR;sx2+=48) o.push('<line x1="'+f2(sx2-4)+'" y1="'+f2(y+5)+'" x2="'+f2(sx2+4)+'" y2="'+f2(y-5)+'" stroke="'+HAND+'" stroke-width="1" opacity="0.8"/>');
        if(!exp) o.push('<line data-query="'+esc(sl.q.id)+'" x1="'+L.plotL+'" y1="'+f2(y)+'" x2="'+L.plotR+'" y2="'+f2(y)+'" stroke="transparent" stroke-width="12"/>');});
      o.push('</g>');}
    if(BASE&&TX) SUGG_LANES.forEach(function(sl){var y=PY(sl.lane,v,L), d=sl.q.data, wd=d.status==='withdrawn', nm=String(d.title||''), mx=L.narrow?10:14;
      if(nm.length>mx) nm=nm.slice(0,mx-1)+'…';
      o.push('<text'+(exp?'':' data-query="'+esc(sl.q.id)+'"')+' x="'+(L.plotL-8)+'" y="'+f2(y+3.5)+'" text-anchor="end" font-family="'+SANS+'" font-size="'+(L.narrow?9:10.5)+'" fill="'+HAND+'"'+(wd?' text-decoration="line-through"':'')+' style="cursor:pointer">S'+esc(d.n)+' '+esc(nm)+'</text>');});
    // lane labels
    if(TX) STRANDS.forEach(function(s){
      if(!(ALL||SONLY===s.name)) return;
      var y=PY(s.lane,v,L); if(y<L.plotT-2||y>L.plotB+2) return;
      var lab=L.narrow?(SHORT[s.name]||s.name):s.name; if(s.extra&&lab.length>(L.narrow?10:16)) lab=lab.slice(0,L.narrow?9:15)+'…';
      o.push('<text x="'+(L.plotL-8)+'" y="'+f2(y+3.5)+'" text-anchor="end" font-family="'+SANS+'" font-size="'+(L.narrow?9:10.5)+'"'+(vis[s.name]?'':' text-decoration="line-through"')+(exp?'':' data-lane="'+esc(s.name)+'" style="cursor:pointer"')+'>'+esc(lab)+'</text>');
    });
    // axis
    if(BASE){
    var xa=v.x0, xb=v.x0+L.plotW/v.k, ay=L.plotB, decPx=10*v.k, step=decPx>=30?10:(decPx>=15?20:50);
    if(v.k>=5){for(var yr=Math.ceil(xa);yr<=xb;yr++){var xp=PX(yr,v,L);o.push('<line x1="'+f2(xp)+'" y1="'+ay+'" x2="'+f2(xp)+'" y2="'+(ay+2.5)+'" stroke="#000" stroke-width="'+SW+'"/>');}}
    for(var dy=Math.ceil(xa/10)*10;dy<=xb;dy+=10){
      var xp2=PX(dy,v,L);
      o.push('<line x1="'+f2(xp2)+'" y1="'+ay+'" x2="'+f2(xp2)+'" y2="'+(ay+6)+'" stroke="#000" stroke-width="'+SW+'"/>');
      if(TX&&dy%step===0) o.push('<text x="'+f2(xp2)+'" y="'+(ay+17)+'" text-anchor="middle" font-family="'+SANS+'" font-size="'+(L.narrow?8.5:10)+'">'+dy+'</text>');
    }
    [1879,2026].forEach(function(yr){
      if(yr<xa||yr>xb) return; var xp=PX(yr,v,L);
      o.push('<line x1="'+f2(xp)+'" y1="'+ay+'" x2="'+f2(xp)+'" y2="'+(ay+22)+'" stroke="#000" stroke-width="'+SW+'"/>');
      if(TX) o.push('<text x="'+f2(xp+(yr===1879?3:-3))+'" y="'+(ay+31)+'" text-anchor="'+(yr===1879?'start':'end')+'" font-family="'+SERIF+'" font-style="italic" font-size="'+(L.narrow?9:11)+'">'+yr+'</text>');
    });
    }
    // nodes
    if(RN){
    o.push('<g clip-path="url(#'+cid+')">');
    var TN=exp?YEAR_END:animT;
    ENTRIES.forEach(function(e){
      if(!vis[e.strand]||e.year>TN||!want(e.s)) return;
      var x=PX(e.x,v,L), y=PY(e.y,v,L), age=TN-e.year;
      if(!exp&&age<2.2&&TN<YEAR_END){var pr=7+age*14, pc='#000';
        (e.provisional?[-SPREAD,0,SPREAD]:[0]).forEach(function(dx){o.push('<circle cx="'+f2(x+dx*v.k)+'" cy="'+f2(y)+'" r="'+f2(pr)+'" fill="none" stroke="'+pc+'" stroke-width="1" opacity="'+f2(1-age/2.2)+'"/>');});}
      if(e.end){var x2=PX(e.end,v,L);o.push('<line x1="'+f2(x)+'" y1="'+f2(y+6)+'" x2="'+f2(x2)+'" y2="'+f2(y+6)+'" stroke="#000" stroke-width="'+SW+'"/><line x1="'+f2(x2)+'" y1="'+f2(y+3)+'" x2="'+f2(x2)+'" y2="'+f2(y+9)+'" stroke="#000" stroke-width="'+SW+'"/><line x1="'+f2(x)+'" y1="'+f2(y+3)+'" x2="'+f2(x)+'" y2="'+f2(y+9)+'" stroke="#000" stroke-width="'+SW+'"/>');}
      o.push(nodeGlyph(e,f2(x),f2(y)));
      if(e.provisional) o.push(brackets(x,y,Math.max(10,SPREAD*v.k)));
      if(e.born) o.push('<text x="'+f2(x+5.5)+'" y="'+f2(y-5)+'" font-family="'+SERIF+'" font-size="13">*</text>');
    });
    if(!exp) ghostQueries().forEach(function(q){var d=q.data, s=SBY[d.strand]; if(!s||!vis[d.strand]||!want(s)||d.year>animT) return;
      o.push('<circle data-query="'+esc(q.id)+'" cx="'+f2(PX(d.year,v,L))+'" cy="'+f2(PY(s.lane,v,L))+'" r="10" fill="transparent"/>');});
    if(!exp) ENTRIES.forEach(function(e){if(!vis[e.strand]||e.year>animT||!want(e.s))return;o.push('<circle data-node="'+e.id+'" cx="'+f2(PX(e.x,v,L))+'" cy="'+f2(PY(e.y,v,L))+'" r="10" fill="transparent"/>');});
    o.push('</g>');
    }
    if(TOP){var hx=PX(animT,v,L);
      if(hx>=L.plotL&&hx<=L.plotR){o.push('<line x1="'+f2(hx)+'" y1="'+(L.plotT-8)+'" x2="'+f2(hx)+'" y2="'+(L.plotB+8)+'" stroke="'+C_HEAD+'" stroke-width="1"/>');
        o.push('<path d="M'+f2(hx-4)+' '+(L.plotT-14)+'L'+f2(hx+4)+' '+(L.plotT-14)+'L'+f2(hx)+' '+(L.plotT-8)+'Z" fill="'+C_HEAD+'"/>');
        var flip=L.narrow&&hx+34>L.w; /* on a narrow plate the year sits left of the line near the right edge, so it is not cut off */
        if(TX) o.push('<text x="'+f2(flip?hx-7:hx+7)+'" y="'+(L.plotT-8)+'"'+(flip?' text-anchor="end"':'')+' font-family="'+SANS+'" font-size="10.5" fill="'+C_HEAD+'">'+Math.floor(animT)+'</text>');}}
    /* queries sit over the whole print, as a proof's margin queries do: ghost dots (open, or withdrawn and struck through) and the numbers beside them */
    if(TOP||(exp&&ALL)){var TQ=exp?YEAR_END:animT; o.push('<g clip-path="url(#'+cid+')">');
      ghostQueries().forEach(function(q){var d=q.data, s=SBY[d.strand]; if(!s||!vis[d.strand]||d.year>TQ) return; o.push(ghostGlyph(q,PX(d.year,v,L),PY(s.lane,v,L),TX,null,Math.max(10,SPREAD*v.k)));});
      if(TX) ENTRIES.forEach(function(e){if(e.query&&shownQ(e.query)&&vis[e.strand]&&e.year<=TQ) o.push(qTag(e.query,PX(e.x,v,L),PY(e.y,v,L)));});
      o.push('</g>');}
  }
  // pen layer
  /* the editor's images: a quiet black corner-frame marker on the plate (print ink – they are mine, not a visitor's) */
  if(!onlyPen&&!IMG_OFF&&(ALL||part==='pen')&&IMAGES.length){
    o.push('<g clip-path="url(#'+cid+')">');
    IMAGES.forEach(function(im){var p=imgXY(im); if(!p) return; o.push(imageMarker(PX(p[0],v,L),PY(p[1],v,L),im,exp));});
    o.push('</g>');
  }
  if(PENP){
    o.push('<g id="penlayer" clip-path="url(#'+cid+')">');
    if(SHOW!=='data'){
      var TR=exp?YEAR_END:animT;
      strokes.filter(shownSt).forEach(function(st){
        var rp=ripplesFor(st,L.unit); if(!rp||TR<rp.hi) return; var d='';
        rp.ends.forEach(function(en){
          var cx=PX(en.N.x,v,L), cy=PY(en.N.y,v,L);
          en.fwd.forEach(function(r){if(en.N.year+r>TR) return; var R=r*v.k; if(R>=0.8&&circleTouchesRect(cx,cy,R,L)) d+=arc(cx,cy,R);});
          en.back.forEach(function(r){var R=r*v.k; if(R>=0.8&&circleTouchesRectL(cx,cy,R,L)) d+=arcL(cx,cy,R);});
        });
        if(d) o.push('<path d="'+d+'" fill="none" stroke="'+HAND+'" stroke-width="'+RING_W+'" stroke-opacity="0.85"/>');
      });
    }
    /* each mark is one group multiplied onto what lies beneath it: where two marks cross, the ink darkens */
    strokes.filter(shownSt).forEach(function(st){
      /* each mark at 85% strength, so where marks cross they darken – but over the print the hand stays red (20 November
         2026: "multiply" did the darkening before, and turned the ink black over dense print and inside the turnable stage) */
      var G='<g opacity="'+MARK_OP+'"'+(exp?' data-stroke-id="'+esc(st.id)+'"':'')+'>';
      if(isFreeW(st)){o.push(G+'<path d="'+penPath(dispPts(st),v,L)+'" fill="none" stroke="'+HAND+'" stroke-opacity="'+WASH_OP+'" stroke-width="'+BRUSH_W+'" stroke-linecap="round" stroke-linejoin="round"/>'+(exp&&st.note?'<title>'+esc(st.note)+'</title>':'')+'</g>'); return;}
      if(isWonder(st)){var ws=SBY[st.strand]; if(!ws||!vis[st.strand]) return; var wx1=PX(st.pts[0][0],v,L), wx2=PX(st.pts[1][0],v,L);
        o.push(G+'<rect x="'+f2(wx1)+'" y="'+f2(PY(ws.lane,v,L)-6)+'" width="'+f2(Math.max(1,wx2-wx1))+'" height="12" fill="'+HAND+'" fill-opacity="'+WASH_OP+'"/>'+(exp&&st.note?'<title>'+esc(st.note)+'</title>':'')+'</g>'); return;}
      if(isNote(st)){var nx=PX(st.pts[0][0],v,L), ny=PY(st.pts[0][1],v,L), nf=st.from&&EBY[st.from];
        o.push(G+(nf?'<line x1="'+f2(nx)+'" y1="'+f2(ny)+'" x2="'+f2(PX(nf.x,v,L))+'" y2="'+f2(PY(nf.y,v,L))+'" stroke="'+HAND+'" stroke-width="0.9"/>':'')+noteGlyphAt(nx,ny,HAND)+(exp&&st.note?'<title>'+esc(st.note)+'</title>':'')+'</g>'); return;}
      var P=dispPts(st), g=[G];
      if(exp&&(st.fwd||st.back||st.note)) g.push('<title>'+esc([st.fwd&&('→ '+st.fwd),st.back&&('← '+st.back),st.note].filter(Boolean).join(' | '))+'</title>');
      g.push(inkPath(P,v,L));
      var am=arrowsOf(st);
      if(am!=='none') g.push('<path d="'+arrowPath(P,v,L)+'" fill="none" stroke="'+HAND+'" stroke-width="'+PEN_W+'" stroke-linecap="round" stroke-linejoin="round"/>');
      if(am==='both') g.push('<path d="'+arrowPath(P.slice().reverse(),v,L)+'" fill="none" stroke="'+HAND+'" stroke-width="'+PEN_W+'" stroke-linecap="round" stroke-linejoin="round"/>');
      if(bothNotes(st)){var m=midPoint(P);g.push(bothGlyph(PX(m[0],v,L),PY(m[1],v,L),HAND));}
      g.push('</g>'); o.push(g.join(''));
    });
    /* connections (23 November 2026): a straight line when both ends are on the plate; a small ring where one end is */
    links.filter(shownSt).forEach(function(lk){var A=linkEnd(lk.from), B=linkEnd(lk.to); if(!A||!B) return;
      var G='<g opacity="'+MARK_OP+'"'+(exp?' data-stroke-id="'+esc(lk.id)+'"':'')+'>';
      if(A.surf==='plate'&&B.surf==='plate'){var P=[[A.x,A.y],[B.x,B.y]], am=arrowsOf(lk), g=[G];
        g.push('<path d="M'+f2(PX(A.x,v,L))+' '+f2(PY(A.y,v,L))+'L'+f2(PX(B.x,v,L))+' '+f2(PY(B.y,v,L))+'" fill="none" stroke="'+HAND+'" stroke-width="1.6" stroke-linecap="round"/>');
        if(am!=='none') g.push('<path d="'+arrowPath(P,v,L)+'" fill="none" stroke="'+HAND+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>');
        if(am==='both') g.push('<path d="'+arrowPath(P.slice().reverse(),v,L)+'" fill="none" stroke="'+HAND+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>');
        g.push('</g>'); o.push(g.join(''));}
      else {var E=A.surf==='plate'?A:(B.surf==='plate'?B:null); if(E) o.push(G+linkRing(PX(E.x,v,L),PY(E.y,v,L))+'</g>');}
    });
    if(!exp&&draftQ&&SBY[draftQ.strand]){var dqx=PX(draftQ.year,v,L), dqy=PY(SBY[draftQ.strand].lane,v,L);
      o.push(ghostGlyph(null,dqx,dqy,false,draftQ.type||'Event')+(TX?'<text x="'+f2(dqx+8)+'" y="'+f2(dqy-7)+'" font-family="'+SANS+'" font-size="10" fill="'+HAND+'">Q?</text>':''));}
    /* Connect: the first entry tapped, ringed in the hand's ink until the second is tapped */
    if(!exp&&tool==='connect'&&connectA){var ca=linkEnd(connectA); if(ca&&ca.surf==='plate')
      o.push('<circle cx="'+f2(PX(ca.x,v,L))+'" cy="'+f2(PY(ca.y,v,L))+'" r="13" fill="none" stroke="'+HAND+'" stroke-width="2"/>');}
    o.push('</g>');
  }
  if(!exp&&layerOn&&(ALL||part==='pen')){
    o.push('<g clip-path="url(#'+cid+')">');
    strokes.filter(shownSt).forEach(function(st){if(isNote(st)){o.push('<circle data-stroke="'+esc(st.id)+'" cx="'+f2(PX(st.pts[0][0],v,L))+'" cy="'+f2(PY(st.pts[0][1],v,L))+'" r="11" fill="transparent"/>');return;}o.push('<path data-stroke="'+esc(st.id)+'" d="'+penPath(dispPts(st),v,L)+'" fill="none" stroke="transparent" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>');});
    links.filter(shownSt).forEach(function(lk){var A=linkEnd(lk.from), B=linkEnd(lk.to); if(!A||!B) return;
      if(A.surf==='plate'&&B.surf==='plate') o.push('<path data-stroke="'+esc(lk.id)+'" d="M'+f2(PX(A.x,v,L))+' '+f2(PY(A.y,v,L))+'L'+f2(PX(B.x,v,L))+' '+f2(PY(B.y,v,L))+'" fill="none" stroke="transparent" stroke-width="12"/>');
      else {var E=A.surf==='plate'?A:(B.surf==='plate'?B:null); if(E) o.push('<circle data-stroke="'+esc(lk.id)+'" cx="'+f2(PX(E.x,v,L))+'" cy="'+f2(PY(E.y,v,L))+'" r="9" fill="transparent"/>');}
    });
    o.push('</g>');
  }
  if(TOP){
    o.push('<g clip-path="url(#'+cid+')"><g id="penlive"></g></g>');
    o.push('<rect data-scrub="1" x="'+L.plotL+'" y="'+L.plotB+'" width="'+L.plotW+'" height="36" fill="transparent" style="cursor:ew-resize"/>');
    var sx=PX(animT,v,L), hw=TOUCH?22:8; /* a finger needs a wider handle than a mouse */
    if(sx>=L.plotL-8&&sx<=L.plotR+8) o.push('<rect data-scrub="1" x="'+f2(sx-hw)+'" y="'+(L.plotT-18)+'" width="'+(2*hw)+'" height="'+(L.plotH+26)+'" fill="transparent" style="cursor:ew-resize"/>');
  }
  if(!onlyPen&&!L.large&&!LG&&((ALL&&!L.noKey)||part==='key')){
    // key
    var kx=L.pad, ky=L.keyT;
    o.push('<line x1="'+L.pad+'" y1="'+(ky-14)+'" x2="'+(L.w-L.pad)+'" y2="'+(ky-14)+'" stroke="#000" stroke-width="'+SW+'"/>');
    o.push('<text x="'+kx+'" y="'+(ky+2)+'" font-family="'+SANS+'" font-size="9" letter-spacing="1.1">KEY</text>');
    var items=keyItems();
    items.forEach(function(it,i){
      var NS=items.filter(function(x){return x.t==='line';}).length, col=i<NS?i%L.cols:(i-NS)%L.cols, row=i<NS?Math.floor(i/L.cols):Math.ceil(NS/L.cols)+Math.floor((i-NS)/L.cols);
      var x=kx+col*L.colW, y=ky+18+row*18;
      if(it.t==='line') o.push(sample(it.type,x,y-3.5,30));
      else if(it.t==='g') o.push(glyphKey(it.k,x+15,y-3.5));
      else if(it.t==='star') o.push('<text x="'+(x+12)+'" y="'+(y+1)+'" font-family="'+SERIF+'" font-size="13">*</text>');
      else if(it.t==='pen') o.push('<path d="M'+x+' '+(y-2)+'L'+(x+5)+' '+(y-5)+'L'+(x+11)+' '+(y-3.2)+'L'+(x+17)+' '+(y-5.6)+'L'+(x+24)+' '+(y-3)+'L'+(x+30)+' '+(y-4.6)+'" fill="none" stroke="'+(it.c||PEN_C)+'" stroke-width="'+PEN_W+'" stroke-linecap="round" stroke-linejoin="round"/>');
      else if(it.t==='note') o.push(noteGlyphAt(x+15,y-3.5,PEN_C));
      else if(it.t==='prov') o.push(glyphKey('Text',x+15,y-3.5)+brackets(x+15,y-3.5,10));
      else if(it.t==='both') o.push('<line x1="'+x+'" y1="'+(y-3.5)+'" x2="'+(x+30)+'" y2="'+(y-3.5)+'" stroke="'+PEN_C+'" stroke-width="'+PEN_W+'" stroke-linecap="round"/>'+bothGlyph(x+15,y-3.5,PEN_C));
      else if(it.t==='ripple') o.push('<path d="'+arc(x+2,y-3.5,5)+arc(x+2,y-3.5,9)+arc(x+2,y-3.5,13)+arcL(x+28,y-3.5,5)+arcL(x+28,y-3.5,9)+'" fill="none" stroke="'+PEN_C+'" stroke-width="'+RING_W+'"/>');
      else if(it.t==='qghost'||it.t==='qwd') o.push(ghostGlyph({data:{n:it.t==='qghost'?1:2,status:it.t==='qwd'?'withdrawn':'open'}},x+15,y-3.5,false)+'<text x="'+(x+22)+'" y="'+(y-8)+'" font-family="'+SANS+'" font-size="9" fill="'+HAND+'">Q'+(it.t==='qghost'?1:2)+'</text>'+(it.t==='qwd'?'<line x1="'+(x+21)+'" y1="'+(y-11.5)+'" x2="'+(x+35)+'" y2="'+(y-11.5)+'" stroke="'+HAND+'"/>':''));
      else if(it.t==='slane') o.push('<line x1="'+x+'" y1="'+(y-3.5)+'" x2="'+(x+30)+'" y2="'+(y-3.5)+'" stroke="'+HAND+'" stroke-width="1" stroke-dasharray="6 4" opacity="0.6"/><text x="'+(x+31)+'" y="'+(y-6)+'" text-anchor="end" font-family="'+SANS+'" font-size="8" fill="'+HAND+'">S1</text>');
      else if(it.t==='qadded') o.push(nodeGlyph({type:'Text'},x+15,y-3.5)+'<text x="'+(x+22)+'" y="'+(y-8)+'" font-family="'+SANS+'" font-size="9" fill="'+HAND+'">Q3</text>');
      else if(it.t==='wonder') o.push('<rect x="'+x+'" y="'+(y-9.5)+'" width="30" height="12" fill="'+HAND+'" fill-opacity="0.3"/><line x1="'+x+'" y1="'+(y-3.5)+'" x2="'+(x+30)+'" y2="'+(y-3.5)+'" '+strokeAttrs('solid')+'/>');
      else if(it.t==='book'||it.t==='bookun') o.push(imageMarker(x+15,y-3.5,{id:'k',alt:'',book:true,unread:it.t==='bookun'},true).replace(/<title>.*?<\/title>/,''));
      else if(it.t==='img') o.push(imageMarker(x+15,y-3.5,{id:'k',alt:''},true).replace(/<title>.*?<\/title>/,''));
      else if(it.t==='ret') o.push('<path d="'+arcL(x+24,y-3.5,6)+arcL(x+24,y-3.5,11)+arcL(x+24,y-3.5,16)+'" fill="none" stroke="#000" stroke-width="'+f2(RING_W*1.6)+'"/><circle cx="'+(x+24)+'" cy="'+(y-3.5)+'" r="2" fill="#000"/>');
      else if(it.t==='band') o.push('<rect x="'+x+'" y="'+(y-9)+'" width="30" height="11" fill="#000" fill-opacity="0.15"/>');
      else if(it.t==='under') o.push('<g opacity="'+UNDER_OP+'"><path d="'+arc(x,y-3.5,6)+arc(x,y-3.5,11)+arc(x,y-3.5,16)+arc(x,y-3.5,21)+'" '+strokeAttrs('solid',RING_W)+'/></g>');
      else if(it.t==='arrow') o.push('<path d="M'+x+' '+(y-3.5)+'L'+(x+30)+' '+(y-3.5)+'M'+(x+21)+' '+(y-8)+'L'+(x+30)+' '+(y-3.5)+'L'+(x+21)+' '+(y+1)+'M'+(x+9)+' '+(y-8)+'L'+x+' '+(y-3.5)+'L'+(x+9)+' '+(y+1)+'" fill="none" stroke="'+PEN_C+'" stroke-width="'+PEN_W+'" stroke-linecap="round" stroke-linejoin="round"/>');
      o.push('<text x="'+(x+38)+'" y="'+y+'" font-family="'+SANS+'" font-size="'+(L.narrow?9:10.5)+'">'+esc(it.label)+'</text>');
    });
  }
  if(!onlyPen&&!L.large&&!LG&&(ALL||part==='top')){
    if(L.capLines.length) o.push('<text x="'+L.pad+'" y="'+L.capT+'" font-family="'+SERIF+'" font-style="italic" font-size="'+(L.narrow?11.5:12.5)+'">'+(TITLE_OLD?'<tspan text-decoration="line-through">'+esc(TITLE_OLD)+'</tspan> ':'')+esc(TITLE)+'</text>');
    var cy=L.capT+CAP_GAP;
    L.capLines.forEach(function(ln){cy+=ln.gap||0;
      var body=ln.t.map(function(tk){return tk.i?'<tspan font-family="'+SERIF+'" font-style="italic">'+esc(tk.w)+'</tspan>':tk.em?'<tspan font-style="italic">'+esc(tk.w)+'</tspan>':esc(tk.w);}).join(' ');
      o.push('<text x="'+(ln.right?L.w-L.pad:L.pad)+'" y="'+cy+'"'+(ln.right?' text-anchor="end"':'')+' font-family="'+SANS+'" font-size="'+(ln.small?9.5:(L.narrow?9.5:10.5))+'">'+body+'</text>'); cy+=15;});
  }
  if(LG) o.push('</g>');
  o.push('</svg>');
  return o.join('');
}
/* The long view's words, set upright over the turned plate: title, strand names across the top, years down the right. */
function longText(L,v){
  var o=['<svg xmlns="http://www.w3.org/2000/svg" class="ltext" viewBox="0 0 '+L.h+' '+L.w+'" width="'+L.h+'" height="'+L.w+'" aria-hidden="true">'];
  STRANDS.forEach(function(s,i){
    var x=PY(s.lane,v,L); if(x<L.plotT-2||x>L.plotB+2) return;
    o.push('<text x="'+f2(x)+'" y="'+(i%2?37:26)+'" text-anchor="middle" font-family="'+SANS+'" font-size="9.5"'+(vis[s.name]?'':' text-decoration="line-through"')+' data-lane="'+esc(s.name)+'" style="cursor:pointer"'+'>'+esc(SHORT[s.name]||s.name)+'</text>');
  });
  SUGG_LANES.forEach(function(sl){var x=PY(sl.lane,v,L); o.push('<text x="'+f2(x)+'" y="37" text-anchor="middle" font-family="'+SANS+'" font-size="9.5" fill="'+HAND+'"'+(sl.q.data.status==='withdrawn'?' text-decoration="line-through"':'')+'>S'+esc(sl.q.data.n)+'</text>');});
  queries.forEach(function(q){var d=q.data||{}, s=d.strand&&SBY[d.strand]; if(!s||!vis[s.name]||d.year>animT||!shownQ(q)) return; o.push(qTag(q,PY(s.lane,v,L),PX(d.year,v,L)));});
  var ya=v.x0, yb=v.x0+L.plotW/v.k, step=10*v.k>=30?10:(10*v.k>=15?20:50);
  for(var dy=Math.ceil(ya/10)*10;dy<=yb;dy+=10) if(dy%step===0) o.push('<text x="'+f2(L.plotB+9)+'" y="'+f2(PX(dy,v,L)+3)+'" font-family="'+SANS+'" font-size="9">'+dy+'</text>');
  var hy=PX(animT,v,L); if(hy>=L.plotL&&hy<=L.plotR) o.push('<text x="1" y="'+f2(hy-4)+'" font-family="'+SANS+'" font-size="9.5" fill="'+C_HEAD+'">'+Math.floor(animT)+'</text>');
  o.push('</svg>');
  return o.join('');
}

/* ---------- screen draw ---------- */
var raf=0;
function faceOff(){var m=((theta%180)+180)%180;return Math.min(m,180-m);}
function offFront(){var m=((theta%360)+360)%360;return Math.min(m,360-m)>0.5;}
var theta=0, turnBase=0, turnAuto=false, turnClock=0, turnEase=null, TURN_MAX=66;
/* Phones: one flat drawing unless the figure is turning – eleven stacked layers scroll badly on a phone. */
function wantFlat(){return !!(LY&&LY.long);} /* the long view never turns */
function topSvg(){return figEl.querySelector('svg.top')||figEl.querySelector('svg.flat');}
function stageHTML(){
  if(wantFlat()) return '<div class="stage">'+render(LY,view,{cls:'flat'})+longText(LY,view)+'</div>';
  var n=STRANDS.length, D=Math.min(1300,LY.plotW*0.9), step=D/(n+1), zb=-D/2;
  var h='<div class="stage"><div class="scene" style="transform:rotateY('+f2(theta)+'deg)">';
  h+=render(LY,view,{part:'base',z:zb});
  STRANDS.forEach(function(s,i){h+=render(LY,view,{part:'strand:'+s.name,cls:'layer',z:zb+step*(i+1)});});
  h+=render(LY,view,{part:'pen',cls:'layer',z:D/2});
  h+='</div>'+render(LY,view,{part:'top',cls:'top'})+(LY.long?longText(LY,view):'')+'</div>';
  return h;
}
var keyEl=null;
function draw(){raf=0; var lc=(drag&&(drag.kind==='pen'||(drag.kind==='move'&&isNote(drag.st))))||tool==='pen'||tool==='note'?lastCatch:null, fa=document.activeElement, fid=fa&&figEl.contains(fa)&&fa.getAttribute&&fa.getAttribute('data-image'); figEl.innerHTML=stageHTML(); if(fid){var fe=figEl.querySelector('[data-image="'+fid+'"]'); if(fe){imgRefocus=true; try{fe.focus({preventScroll:true});}catch(x){} imgRefocus=false;}} applyTurn(); earlierAfterDraw(); if(lc) showCatch(lc); /* the catch ring survives a redraw */
  if(!keyEl) keyEl=document.getElementById('keyfig');
  if(keyEl&&LY.keyL){var kh=render(LY.keyL,view,{part:'key'}); if(keyEl._k!==kh){keyEl.innerHTML=kh;keyEl._k=kh;}}
  if(NF) drawNarrow(); tdraw();}
/* Narrow screens: the strand labels stay fixed on the left while the plate scrolls sideways,
   and the caption is set as text below the plate, its first sentence always showing. */
function drawNarrow(){
  var cap=caption()+(LONG?' On this screen the plate is turned a quarter turn: time runs downwards and each strand is a column.':''), cut=cap.indexOf('. ')+1, cf=document.getElementById('capFirst'), cr=document.getElementById('capRest');
  syncTitle();
  if(cf&&cf.textContent!==BARAD_LINE) cf.textContent=BARAD_LINE;
  var stm=document.getElementById('statement'); if(cr&&stm&&!tpage&&!cr.innerHTML){ var sl0=document.getElementById('slink'); var sm0=document.getElementById('smail'); cr.innerHTML=stm.innerHTML+(sl0?'<p class="slink">'+sl0.innerHTML+'</p>':'')+(sm0?'<p class="slink">'+sm0.innerHTML+'</p>':'')+(document.getElementById('scode')?'<p class="slink">'+document.getElementById('scode').innerHTML+'</p>':''); }
  if(!laneCol) return;
  if(fitMode||LONG||PHONE){if(laneCol.innerHTML){laneCol.innerHTML='';laneCol._h='';}return;}
  var L=LY, v=view, o=['<svg xmlns="http://www.w3.org/2000/svg" width="'+L.plotL+'" height="'+L.h+'" viewBox="0 0 '+L.plotL+' '+L.h+'">'];
  o.push('<rect x="0" y="'+(L.plotT-1)+'" width="'+L.plotL+'" height="'+(L.h-L.plotT+1)+'" fill="#fff"/>');
  o.push('<line x1="'+(L.plotL-0.4)+'" y1="'+L.plotT+'" x2="'+(L.plotL-0.4)+'" y2="'+L.plotB+'" stroke="#000" stroke-width="'+SW+'"/>');
  STRANDS.forEach(function(s){
    var y=PY(s.lane,v,L); if(y<L.plotT-2||y>L.plotB+2) return;
    o.push('<text x="'+(L.plotL-8)+'" y="'+f2(y+3.5)+'" text-anchor="end" font-family="'+SANS+'" font-size="'+(L.narrow?9:10.5)+'"'+(vis[s.name]?'':' text-decoration="line-through"')+' data-lane="'+esc(s.name)+'" style="cursor:pointer"'+'>'+esc(L.narrow?(SHORT[s.name]||s.name):s.name)+'</text>');
  });
  o.push('</svg>');
  var h=o.join(''); if(laneCol._h!==h){laneCol.innerHTML=h;laneCol._h=h;}
  syncLaneCol();
}
function syncLaneCol(){if(laneCol) laneCol.classList.toggle('off',!NF||fitMode||LONG||PHONE||!hscroll||hscroll.scrollLeft<2||offFront());}
if(hscroll) hscroll.addEventListener('scroll',function(){syncLaneCol();if(TOUCH)hideTip();},{passive:true});
function applyTurn(){var sc=figEl.querySelector('.scene');
  if(!sc){if(!wantFlat()) draw(); else {figEl.classList.remove('turned'); if(NF) syncLaneCol();} return;}
  if(wantFlat()){draw();return;}
  /* layers sit together when face-on and separate as the figure turns, so the flat view is exact */
  var sep=Math.min(1,faceOff()/28); sep=sep*sep*(3-2*sep);
  sc.style.transform='rotateY('+f2(theta)+'deg)';
  [].forEach.call(sc.querySelectorAll('svg[data-z]'),function(el){var z=+el.getAttribute('data-z')*sep;el.style.transform=z?'translateZ('+f2(z)+'px)':'';});
  figEl.classList.toggle('turned',offFront()); syncTurn(); if(NF) syncLaneCol();}
function req(){if(!raf) raf=requestAnimationFrame(draw);}
function relayout(){
  var vw0=window.innerWidth||0, vh0=window.innerHeight||0, de0=document.documentElement;
  PHONE=!LARGE&&TOUCH&&!!plateEl&&Math.min(vw0,vh0)<=500; PHL=PHONE&&vw0>vh0; PHP=PHONE&&!PHL;
  de0.classList.toggle('phone',PHONE); de0.classList.toggle('phl',PHL); de0.classList.toggle('php',PHP);
  if(!PHL&&ovlOpen) closeOverlay();
  if(PHONE&&tool!=='hand') toHand(); /* phones are for reading and playing only, either way up (decided 16 November 2026) */
  syncPhone();
  var outer=document.querySelector('.wrap'), cs=outer&&getComputedStyle(outer);
  var inner=outer?outer.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight):0; /* still right when the figure page is hidden */
  AVAIL=Math.round((hscroll&&hscroll.clientWidth)||inner||wrapEl.clientWidth||960);
  NF=!LARGE&&!!plateEl&&AVAIL<NF_MAX; var wasKey=phoneKey; LONG=NF&&longMode&&!PHONE; phoneKey=LONG+'|'+PHL+'|'+PHP;
  var de=document.documentElement; de.classList.toggle('nf',NF); de.classList.toggle('long',LONG||PHP); de.classList.toggle('pg-choices',(LONG||PHP)&&PAGE==='choices');
  if(phoneKey!==wasKey||!relayout.hinted){relayout.hinted=true;syncHint();syncConnect();}
  var wide=NF&&!fitMode&&!LONG&&!PHONE;
  FIGL=(FIGONLY&&!NF)||PHL;
  if(plateEl){plateEl.style.width=wide?PLATE_MIN+'px':'';plateEl.style.margin='';}
  var w=wide?PLATE_MIN:Math.max(320,Math.round(figEl.clientWidth||wrapEl.clientWidth||960));
  if(FIGL){ /* figure only: the whole plate, as large as fits the window below the cut line and above the footer */
    var pf=document.querySelector('.printfoot'), vh=(document.documentElement.clientHeight||window.innerHeight||0)-(wrapEl.getBoundingClientRect().top+(window.scrollY||0))-(pf?pf.offsetHeight+6:0)-(figCtl?figCtl.offsetHeight+22:0)-16;
    var fitW=Math.floor((vh-24-40)*(X1-X0)/H+112+24);
    if(PHL){ /* phone held sideways: the plate fills the width (inside the notch areas); the page scrolls a little
      to reach the bottom when the browser's own bars leave too little height (chosen 15 November 2026) */
      var room=Math.max(320,w), pw=room;
      w=pw; if(plateEl){plateEl.style.width=pw+'px';plateEl.style.margin='0 0 0 '+Math.floor((room-pw)/2)+'px';}
    }
    else if(fitW<w){w=Math.max(480,fitW); if(plateEl){plateEl.style.width=w+'px';plateEl.style.margin='0 auto';}}
  }
  var cx=null,cy=null;
  if(view&&LY){cx=view.x0+LY.plotW/view.k/2;cy=view.y0+LY.plotH/view.k/2;}
  buildData();
  if((LONG||PHONE)&&(theta||turnAuto||turnEase)){turnAuto=false;turnEase=null;theta=0;syncTurn();}
  placeDrawPanel();
  syncCutLine();
  W=w; LY=LONG?layoutLong(AVAIL):layout(w); rings=buildRings(LY.unit);
  if(LY.large&&!view) zoomF=Math.max(1,(LY.plotH/H)/LY.k0);
  view={x0:X0,y0:0,k:LY.k0*zoomF};
  if(cx!=null){view.x0=cx-LY.plotW/view.k/2;view.y0=cy-LY.plotH/view.k/2;}
  clampView(view,LY);
  shown={rings:rings,cut:cutRecord(),strands:STRANDS.filter(function(s){return vis[s.name];}).map(function(s){return {name:s.name,first:s.first,lane:s.lane,type:s.type};})};
  draw(); fitPage();
}
function zoomAt(px,py,f){
  var nz=Math.min(24,Math.max(1,zoomF*f)); f=nz/zoomF; if(f===1) return;
  var d=toData(px,py); zoomF=nz; view.k=LY.k0*zoomF;
  view.x0=d[0]-(px-LY.plotL)/view.k; view.y0=d[1]-(py-LY.plotT)/view.k; clampView(view,LY); hideTip(); req();
}
function svgPoint(ev){var svg=topSvg();var r=svg.getBoundingClientRect();var s=(LY.long?LY.h:LY.w)/r.width,a=(ev.clientX-r.left)*s,b=(ev.clientY-r.top)*s;return LY.long?[b,a,s]:[a,b,s];} /* in plate coordinates, turned back in the long view */
function inPlot(p){return p[0]>=LY.plotL&&p[0]<=LY.plotR&&p[1]>=LY.plotT&&p[1]<=LY.plotB;}

/* ---------- toolbar ---------- */
var sg=document.getElementById('strandGroup'), strandBtns={};
/* One switch per thinker (22 November 2026): the Sources buttons in Tools and the thinker's name on the plate both call
   this, and both read the same setting (vis), so they can never disagree. */
function toggleStrand(name){if(!(name in vis)) return; vis[name]=!vis[name]; var b=strandBtns[name]; if(b) b.setAttribute('aria-pressed',String(vis[name])); hideTip(); cutChanged();}
document.addEventListener('click',function(ev){var t=ev.target&&ev.target.closest&&ev.target.closest('[data-lane]'); if(!t||t.closest('#fig')) return; ev.preventDefault(); toggleStrand(t.getAttribute('data-lane'));});
LISTED.forEach(function(s){
  var b=document.createElement('button'); b.className='strandbtn'; b.setAttribute('aria-pressed','true');
  b.innerHTML=sampleSvg(s.type,24,8)+'<span>'+esc(SHORT[s.name]||s.name)+'</span>'; b.title=s.name+' ('+s.first+'–'+s.last+')';
  b.onclick=function(){toggleStrand(s.name);};
  sg.appendChild(b); strandBtns[s.name]=b;
});
/* zoom: − + Fit sit beside Hand in the tool row (and, on upright phones, in the View group) */
function zoomFit(){zoomF=1;view=clampView(baseView(LY),LY);draw();}
[].forEach.call(document.querySelectorAll('[data-zoom]'),function(b){b.onclick=function(){var z=b.dataset.zoom;
  if(z==='fit') zoomFit(); else zoomAt(LY.plotL+LY.plotW/2,LY.plotT+LY.plotH/2,z==='in'?1.5:1/1.5);};});
var toolBtns=[].slice.call(document.querySelectorAll('[data-tool]'));
syncTitle();
var HOME_TOOL='hand'; /* the tool a visitor starts with and returns to with Done: Pen, except on phones and in the large view */
function setTool(t){if(drag||tdrag) endAllQuiet(); if(PHONE&&t!=='hand'){t='hand';} if(/^(Query|Wonder):/.test(statusEl.textContent)) setStatus(''); /* each tool's line is now the hint beneath the tool row */ if(ovlOpen&&t!=='hand') closeOverlay(); tool=t;toolBtns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.tool===t));});figEl.className=t;closePop();
  if(t!=='connect'&&connectA){connectA=null;req();} syncConnect();
  if(t!=='hand'&&(theta||turnAuto)){turnAuto=false;turnEase=null;theta=0;syncTurn();draw();}
  syncToolPrompt(); tSync();}
toolBtns.forEach(function(b){b.onclick=function(){setTool(b.dataset.tool);};});
function setMarks(v){MARKS=v==='all'?'all':'mine'; layerOn=true; syncMarksUI(); hideTip(); syncCutLine(); if(LY) relayout(); refreshPanel();}
/* how many marks by other people the figure holds: drawn marks, notes, wondering marks and queries with a dot */
function othersCount(){return strokes.concat(tstrokes).filter(function(st){return !st.mine&&!st.draft;}).length+queries.filter(function(q){return !q.mine&&q.data&&q.data.strand;}).length;}
function syncOthers(){var n=othersCount(), t=(MARKS==='all'?'Hide other marks':'Show other marks')+' ('+n+')';
  ['othersBtn','pOthers'].forEach(function(id){var b=document.getElementById(id); if(!b) return; b.hidden=n===0; if(b.textContent!==t) b.textContent=t; b.setAttribute('aria-pressed',String(MARKS==='all'));});
  var so=document.getElementById('seeOthers'); if(so) so.hidden=MARKS==='all'||n===0;}
['othersBtn','pOthers','seeOthers'].forEach(function(id){var b=document.getElementById(id); if(b) b.onclick=function(){setMarks(MARKS==='all'?'mine':'all');};});
function syncMarksUI(){[].forEach.call(document.querySelectorAll('select.marksview'),function(sel){if(sel.value!==MARKS) sel.value=MARKS;}); syncOthers();}
[].forEach.call(document.querySelectorAll('select.marksview'),function(sel){sel.onchange=function(){setMarks(sel.value);};});
syncMarksUI();
/* the plate bar (narrow and touch screens only): Fit, and Connect */
var mbar=document.getElementById('mbar'), fitBtn=document.getElementById('fitBtn'), connectBtn=document.getElementById('connectBtn'), connectDone=document.getElementById('connectDone'), connectMsgEl=document.getElementById('connectMsg');
function connectMsg(t){if(connectMsgEl) connectMsgEl.textContent=t||''; if(tool==='connect'&&toolPromptText&&t) toolPromptText.textContent=t; syncPfloat();}
var drawBtn=document.getElementById('drawBtn');
var IDLE_MSG='To add a reading: press Connect, then tap one entry and then another. Or press Draw to draw freehand.';
function syncConnect(){
  if(!connectBtn) return; var on=tool==='connect', dr=tool==='pen'&&HOME_TOOL!=='pen', busy=tool!==HOME_TOOL;
  connectBtn.setAttribute('aria-pressed',String(on)); if(drawBtn) drawBtn.setAttribute('aria-pressed',String(dr));
  [].forEach.call(document.querySelectorAll('[data-mtool]'),function(b){b.setAttribute('aria-pressed',String(tool===b.dataset.mtool));});
  connectDone.hidden=!busy; mbar.classList.toggle('active',busy);
  if(!busy) connectMsg(PHONE?'':(TOUCH||LONG?IDLE_MSG:''));
  else if(on){if(!connectA&&!popCtx) connectMsg('Connect: tap a first entry.');}
  else if(dr) connectMsg('Draw: draw with your finger on the figure. Press Done to scroll again.');
  else if(tool==='query') connectMsg('Query: tap a strand at the year you propose. It becomes a numbered query. Press Done to leave Query.');
  else if(tool==='wonder') connectMsg('Wonder: drag along a strand to lay a wash over a span of years – a gap, not a reading. Press Done to scroll again.');
  else connectMsg('Tool: '+tool+'. Press Done to scroll again.');
}
if(drawBtn) drawBtn.onclick=function(){setTool(tool==='pen'?'hand':'pen');};
[].forEach.call(document.querySelectorAll('[data-mtool]'),function(b){b.onclick=function(){setTool(tool===b.dataset.mtool?'hand':b.dataset.mtool);};});
if(fitBtn) fitBtn.onclick=function(){fitMode=!fitMode;fitBtn.setAttribute('aria-pressed',String(fitMode));fitBtn.textContent=fitMode?'Full size':'Fit';
  fitBtn.title=fitMode?'Draw the plate at a readable size, scrolling sideways':'Show the whole plate at once';closePop();hideTip();zoomF=1;view=null;relayout();if(hscroll)hscroll.scrollLeft=0;};
if(connectBtn) connectBtn.onclick=function(){setTool(tool==='connect'?'hand':'connect');};
if(connectDone) connectDone.onclick=function(){setTool(HOME_TOOL);};
/* the page bar (narrow screens): Figure / Choices, and the long view or the full plate */
var pbar=document.getElementById('pbar'), plateModeBtn=document.getElementById('plateMode');
function setPage(pg){PAGE=pg; closePop(); hideTip();
  [].forEach.call(document.querySelectorAll('#pbar [data-page]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.page===PAGE));});
  document.documentElement.classList.toggle('pg-choices',(LONG||PHP)&&PAGE==='choices'); window.scrollTo(0,0); if(PAGE==='figure') relayout();}
if(pbar) pbar.addEventListener('click',function(e){var b=e.target.closest('[data-page]'); if(b) setPage(b.dataset.page);});
if(plateModeBtn) plateModeBtn.onclick=function(){longMode=!longMode; plateModeBtn.textContent=longMode?'Full plate':'Long figure';
  plateModeBtn.title=longMode?'The plate the usual way round, scrolling sideways':'The plate turned so that time runs down the page';
  PAGE='figure'; setPage('figure'); zoomF=1; view=null; relayout(); if(hscroll) hscroll.scrollLeft=0;};
var HINT0=null;
function syncHint(){var hl=document.getElementById('hintline'); if(!hl) return; if(HINT0===null) HINT0=hl.innerHTML;
  hl.innerHTML=PHONE?'On a phone the figure is for reading and playing: tap an entry or a mark to read it, and use Play, Ripple and Show other marks. '+(PHL?'Controls opens the choices. ':'On <b>Choices</b>: set the cut; Cuts… lists every cut marks were made under. ')+'To mark the figure, open it on a computer or tablet.'
    :LONG?'On this screen the plate is turned a quarter turn: time runs downwards and each strand is a column. Tap an entry or a mark to read it; pinch to zoom. <b>Connect</b>: tap one entry, then another, to make a two-way connection and, if you wish, leave words on it; <b>Done</b> leaves Connect. <b>Show marks</b> brings in everyone’s readings – on a touch screen they start hidden. <b>Full plate</b> shows the figure the usual way round. Here on <b>Choices</b>: set the cut, and Cuts… lists every cut marks were made under; Show data, readings or both; Query proposes a dot (Queries… shows every thread); Wonder lays a wash along a strand. Pen draws freehand with a mouse or stylus. You can change or erase only your own marks.'
    :TOUCH?'Tap an entry or a mark to read it. Pinch to zoom; on a narrow screen, scroll sideways along the plate, or Fit to see it whole. Connect: tap one entry, then another, to make a two-way connection and, if you wish, leave words on it; Done leaves Connect. On a touch screen the pen layer starts off – turn it on under Pen layer to see everyone’s marks. Pen draws freehand with a mouse or stylus. Cut: set how the pattern is made; Cuts… lists every cut marks were made under. Query: tap a strand at a year to propose a dot; Queries… lists every thread. Wonder: drag along a strand to lay a wash – a gap, not a reading. You can change or erase only your own marks.'
    :HINT0;}
/* Where the controls sit below the figure (no side column: narrow windows and tablets), the drawing panel – prompt,
   Undo, More tools… – moves up to sit directly under the plate, above the essay; with a side column it stays at its top. */
var penGroupEl=document.getElementById('penGroup'), penHome=penGroupEl&&penGroupEl.parentNode, penNext=penGroupEl&&penGroupEl.nextSibling;
function placeDrawPanel(){if(!penGroupEl||!penHome||LARGE) return;
  var side=document.querySelector('.side'), sideCol=side&&getComputedStyle(side).position==='sticky';
  var under=!sideCol&&!PHONE&&!FIGONLY, mb=document.getElementById('mbar');
  if(under&&penGroupEl.parentNode===penHome&&mb){mb.parentNode.insertBefore(penGroupEl,mb); penGroupEl.classList.add('under');}
  else if(!under&&penGroupEl.parentNode!==penHome){penHome.insertBefore(penGroupEl,penNext); penGroupEl.classList.remove('under');}}

/* ---------- More tools…, the note after a first mark, signing, and the three counters ---------- */
var visitIds={}, savedShown=false, signedAs='';
var moreBtn=document.getElementById('moreBtn'), moreTools=document.getElementById('moreTools'), MORE_KEY='interference-more-tools';
function setMore(open,byUser){if(!moreTools) return; moreTools.hidden=!open; moreBtn.setAttribute('aria-expanded',String(open)); moreBtn.textContent=open?'Fewer tools':'More tools…';
  try{localStorage.setItem(MORE_KEY,open?'1':'0');}catch(e){}
  if(open&&byUser) countOnce('more');}
if(moreBtn) moreBtn.onclick=function(){setMore(moreTools.hidden,true);};
try{if(localStorage.getItem(MORE_KEY)==='1') setMore(true,false);}catch(e){}
/* after the first mark is saved: say so, offer other people's marks, and offer to sign */
function showSaved(){if(savedShown) return; savedShown=true; var n=document.getElementById('savedNote'); if(n) n.hidden=false; var si=document.getElementById('signName'); if(si&&!si.value) si.value=drawnBy||''; syncOthers(); flashP('Your mark is saved.');}
var signEl=document.getElementById('signName');
if(signEl) signEl.addEventListener('change',function(){var name=signEl.value.trim(); var was=signedAs; signedAs=name; drawnBy=name;
  /* marks made in this visit, unsigned or signed with the previous name, take the new signature */
  var changed=0; mine.forEach(function(st){if(visitIds[st.id]&&!st.draft&&(st.by==='Anonymous'||(was&&st.by===was))){st.by=name||'Anonymous';changed++;}});
  if(changed){rebuild(); sync(); draw();}
  setStatus(name?'Your marks are signed “'+name+'”.':'Your marks are unsigned (Anonymous).');});
/* Counting, so we can tell whether this helps: three daily totals and nothing else – no identifiers, no IP, no time but the date */
var counted={};
function countOnce(e){if(LARGE||counted[e]) return; counted[e]=1;
  try{fetch('/api/count',{method:'POST',credentials:'omit',cache:'no-store',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({e:e})}).catch(function(){});}catch(x){}}

/* ---------- what each tool does: one short line directly above the tool row, for whichever tool is chosen ----------
   (draft wording, November 2026 – to be rewritten). The same line works for mouse and touch; tool buttons have no hover tooltips.
   Above the plate only Done remains (and Connect's step-by-step messages), while a tool other than the starting one is in use. */
var TOOL_HINTS={
  pen:'Pen: draw anywhere. Start or end on a dot and your line joins it.',
  hand:'Hand: zoom in with + and −, then drag to move around. '+(TOUCH?'Tap':'Click')+' a mark or a dot to read it.',
  wonder:'Wonder: brush anywhere on the plate, or drag across words, to mark what you’re wondering about.',
  note:'Note: '+(TOUCH?'tap':'click')+' a mark to write on it, or a space to leave a note.',
  move:'Move: drag one of your own loose marks somewhere else.',
  erase:'Eraser: rub across your own marks to take them out – Undo brings them back.',
  connect:'Connect: '+(TOUCH?'tap':'click')+' anything – a dot, a mark, a note, an image, here or on the writing – then anything else, to join them.',
  query:'Query: '+(TOUCH?'tap':'click')+' a strand at a year to suggest something missing.'};
var toolPrompt=document.getElementById('toolPrompt'), toolPromptText=document.getElementById('toolPromptText'), toolDone=document.getElementById('toolDone'), toolHint=document.getElementById('toolHint');
function syncToolPrompt(){
  if(toolHint){var h=TOOL_HINTS[tool]||''; if(toolHint.textContent!==h) toolHint.textContent=h;}
  if(tool!=='query') qPreview(null);
  if(!toolPrompt) return; var on=tool!==HOME_TOOL; toolPrompt.hidden=!on; if(!on||tool!=='connect') toolPromptText.textContent='';}
if(toolDone) toolDone.onclick=function(){setTool(HOME_TOOL);};
/* "How it works": the full reference for the tools, behind a small link */
(function(){var hb=document.getElementById('howBtn'), hp=document.getElementById('howPanel'); if(!hb||!hp) return;
  hb.onclick=function(){hp.hidden=!hp.hidden; hb.setAttribute('aria-expanded',String(!hp.hidden));};})();
/* Query: a faint numbered-to-be dot follows the pointer along the nearest strand, with its year, before anyone clicks */
function qPreview(p){
  var g=figEl.querySelector('#penlive'); if(!g) return; var old=g.querySelector('.qprev'); if(old) old.remove();
  if(!p||!LY||!inPlot(p)) return; var ln=laneNear(p[1],14*p[2]); if(!ln) return;
  var yr=Math.max(X0,Math.min(YEAR_END,Math.round(toData(p[0],p[1])[0]))), x=PX(yr,view,LY), y=PY(ln.lane,view,LY), NS='http://www.w3.org/2000/svg';
  var w=document.createElementNS(NS,'g'); w.setAttribute('class','qprev'); w.setAttribute('pointer-events','none');
  var c=document.createElementNS(NS,'circle'); c.setAttribute('cx',f2(x)); c.setAttribute('cy',f2(y)); c.setAttribute('r','5'); c.setAttribute('fill','#fff'); c.setAttribute('stroke',HAND); c.setAttribute('stroke-width','1.3'); c.setAttribute('stroke-dasharray','2 1.7');
  var t=document.createElementNS(NS,'text'); t.setAttribute('x',f2(x+8)); t.setAttribute('y',f2(y-7)); t.setAttribute('font-family',SANS); t.setAttribute('font-size','10'); t.setAttribute('fill',HAND); t.setAttribute('stroke','#fff'); t.setAttribute('stroke-width','3'); t.setAttribute('paint-order','stroke'); t.textContent=ln.name+' '+yr+'?';
  w.appendChild(c); w.appendChild(t); g.appendChild(w);
}

/* ---------- phones ---------- */
var pfloat=document.getElementById('pfloat'), pmsg=document.getElementById('pmsg'), pDone=document.getElementById('pDone'), pCtl=document.getElementById('pCtl');
var povl=document.getElementById('povl'), povlBody=document.getElementById('povlBody'), rotnote=document.getElementById('rotnote');
var sideEl=document.getElementById('side'), anchors=[];
/* The controls overlay (phone, sideways): the plate bar and the side panel move into it while it is open, and back after. */
function openOverlay(){if(!povl||ovlOpen) return; ovlOpen=true; closePop(); hideTip();
  [mbar,sideEl].forEach(function(el){if(!el) return; var c=document.createComment('home'); el.parentNode.insertBefore(c,el); anchors.push([el,c]); povlBody.appendChild(el);});
  povl.hidden=false; pCtl.setAttribute('aria-expanded','true'); syncPfloat();}
function closeOverlay(){if(!povl||!ovlOpen) return; ovlOpen=false;
  anchors.forEach(function(p){p[1].parentNode.insertBefore(p[0],p[1]); p[1].remove();}); anchors=[];
  povl.hidden=true; pCtl.setAttribute('aria-expanded','false'); syncPfloat();}
if(pCtl) pCtl.onclick=function(){if(ovlOpen) closeOverlay(); else openOverlay();};
var povlClose=document.getElementById('povlClose'); if(povlClose) povlClose.onclick=closeOverlay;
if(pDone) pDone.onclick=function(){setTool(HOME_TOOL);};
var pFlash=0, pFlashT=0;
function syncPfloat(){if(!pfloat) return; var busy=tool!==HOME_TOOL;
  if(pDone) pDone.hidden=!(PHL&&busy);
  var t=Date.now()<pFlash?pmsg.dataset.flash:(busy&&connectMsgEl?connectMsgEl.textContent:'');
  if(pmsg&&pmsg.textContent!==t) pmsg.textContent=t;}
function flashP(t){if(!PHL||!pmsg) return; pmsg.dataset.flash=t; pFlash=Date.now()+3500; syncPfloat(); clearTimeout(pFlashT); pFlashT=setTimeout(syncPfloat,3600);}
/* back to reading without losing an unsaved mark's box */
function toHand(msg){if(tool==='hand') return;
  if(popCtx&&(popCtx.draft||popCtx.qdraft)){tool='hand'; toolBtns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.tool==='hand'));}); figEl.className='hand'; if(connectA){connectA=null;} syncConnect();}
  else setTool('hand');
  if(msg) setStatus(msg);}
function syncPhone(){if(rotnote) rotnote.hidden=true; syncPfloat();}
/* the phone line about where scribbling works can be closed, for this visit only (nothing is stored) */
[].forEach.call(document.querySelectorAll('.pnoteX'),function(b){b.onclick=function(){document.documentElement.classList.add('pnotegone'); if(PHL) relayout();};});
var rotX=document.getElementById('rotX'); if(rotX) rotX.onclick=function(){rotNoteGone=true; syncPhone();};

/* ---------- Figure only, and fullscreen ---------- */
function cutLineWords(){
  var c=cutRecord(), hidden=LISTED.filter(function(s){return c.strands.indexOf(s.name)<0;}).map(function(s){return s.name;});
  return '±'+c.window+' years · '+COUNTS[c.counts].w+' · strands '+ORDERS[c.order]+(hidden.length?' · leaving out '+hidden.join(', '):'')+' · '+(c.ripples==='off'?'no ripples':'ripples from '+RIPPLES[c.ripples]+', ±'+c.reach+' years')+(MARKS==='all'?' · everyone’s marks':' · your marks only');
}
function syncCutLine(){var el=document.getElementById('cutLine'); if(el){var t=cutLineWords(); if(el.textContent!==t) el.textContent=t;}}
var figOnlyBtn=document.getElementById('figOnlyBtn'), fullBtn=document.getElementById('fullBtn');
function setFigOnly(on){
  FIGONLY=!!on; document.documentElement.classList.toggle('figonly',FIGONLY);
  if(figOnlyBtn){figOnlyBtn.textContent=FIGONLY?'Show controls':'Figure only';figOnlyBtn.setAttribute('aria-pressed',String(FIGONLY));figOnlyBtn.title=FIGONLY?'Bring back the controls (Escape)':'Hide the controls and enlarge the figure';}
  if(!FIGONLY&&fsActive()) exitFS(); syncFigCtl();
  closePop(); hideTip(); zoomF=1; view=null; window.scrollTo(0,0); relayout();
}
if(figOnlyBtn) figOnlyBtn.onclick=function(){setFigOnly(!FIGONLY);};
/* true fullscreen, only where the browser and the embedding page allow it (an iframe needs allow="fullscreen") */
var FS_OK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
function fsActive(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
function exitFS(){var f=document.exitFullscreen||document.webkitExitFullscreen; if(f){var r=f.call(document); if(r&&r.catch) r.catch(function(){});}}
function syncFS(){if(!fullBtn) return; fullBtn.hidden=!FS_OK||LARGE; fullBtn.textContent=fsActive()?'Leave fullscreen':'Fullscreen'; syncFigCtl();}
/* Figure only: the row beneath the figure – Play, Ripple, Turn, Show controls, Fullscreen – each standing in for its usual button */
var figCtl=document.getElementById('figctl');
function syncFigCtl(){if(!figCtl) return; [].forEach.call(figCtl.querySelectorAll('[data-proxy]'),function(b){var t=document.getElementById(b.dataset.proxy); if(!t) return;
  var txt=b.dataset.proxy==='playBtn'?(playing?'Pause':'Play'):(t.getAttribute('aria-label')||t.textContent); if(b.textContent!==txt) b.textContent=txt; b.hidden=!!t.hidden||(b.dataset.proxy==='turnBtn'&&(LONG||PHONE));
  if(t.hasAttribute('aria-pressed')&&b.dataset.proxy!=='figOnlyBtn') b.setAttribute('aria-pressed',t.getAttribute('aria-pressed'));});}
if(figCtl) figCtl.addEventListener('click',function(e){var b=e.target.closest('[data-proxy]'); if(!b) return; var t=document.getElementById(b.dataset.proxy); if(t) t.click();});
if(fullBtn) fullBtn.onclick=function(){
  if(fsActive()){exitFS();return;}
  if(!FIGONLY) setFigOnly(true);
  var el=document.documentElement, f=el.requestFullscreen||el.webkitRequestFullscreen;
  try{var r=f&&f.call(el); if(r&&r.catch) r.catch(function(){setStatus('This page cannot go fullscreen here.');});}catch(e){setStatus('This page cannot go fullscreen here.');}
};
['fullscreenchange','webkitfullscreenchange'].forEach(function(n){document.addEventListener(n,function(){syncFS(); setTimeout(relayout,60);});});
syncFS();
/* collapsible sections on narrow screens */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gtoggle'); if(!b) return;
  var g=b.parentNode, open=!g.classList.contains('open'); g.classList.toggle('open',open); b.setAttribute('aria-expanded',String(open));});
var arrowBtn=document.getElementById('arrowBtn');
var ARROW_LABEL={both:'Arrows: both ends',end:'Arrow: end only',none:'No arrows'};
arrowBtn.onclick=function(){arrowNew=arrowNew==='both'?'end':(arrowNew==='end'?'none':'both');arrowBtn.textContent=ARROW_LABEL[arrowNew];arrowBtn.setAttribute('aria-pressed',String(arrowNew!=='none'));};
var undoBtn=document.getElementById('undoBtn'), redoBtn=document.getElementById('redoBtn');
function snap(){return JSON.stringify(mine.filter(function(s){return !s.draft;}));}
function commit(prev){undoS.push(prev);if(undoS.length>200)undoS.shift();redoS=[];afterChange();}
function afterChange(){rebuild();undoBtn.disabled=!undoS.length;redoBtn.disabled=!redoS.length;sync();draw();}
/* Undo and redo act on this visitor's own marks only; the change is then saved to the figure. */
function undo(){if(!undoS.length)return;closePop();redoS.push(snap());mine=JSON.parse(undoS.pop());afterChange();}
function redo(){if(!redoS.length)return;closePop();undoS.push(snap());mine=JSON.parse(redoS.pop());afterChange();}
undoBtn.onclick=undo; redoBtn.onclick=redo;
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&(drag||tdrag)){e.preventDefault(); cancelDrag(); return;}
  if(e.target&&/TEXTAREA|INPUT|SELECT/.test(e.target.tagName)) return;
  if(LARGE&&e.key===' '){e.preventDefault();document.getElementById('playBtn').click();return;}
  if(e.key==='t'&&!e.metaKey&&!e.ctrlKey){document.getElementById('turnBtn').click();return;}
  if(LARGE&&(e.key==='0'||e.key==='f')){zoomFit();return;}
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();}
  else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}
  else if((e.key==='Delete'||e.key==='Backspace')&&pop.style.display==='block'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
    /* Delete (or Backspace) removes the mark of yours whose box is open – the same as its Delete button, and Undo brings it back */
    var db=pop.querySelector('[data-act=delstroke]'); if(db){e.preventDefault(); db.click();}}
  else if(e.key==='Escape'&&tip.classList.contains('timg')&&tip.style.display==='block'){hideTip();}
  else if(e.key==='Escape'){if(pop.style.display==='block'||!FIGONLY) closePop(); else setFigOnly(false);}
});
document.getElementById('clearBtn').onclick=function(){
  var n=mine.filter(function(s){return !s.draft;}).length;
  if(!n){setStatus('You have no marks of your own to clear.');return;}
  openPop(LY.plotL+LY.plotW/2-120,LY.plotT+20,'<p>Delete all '+n+' of your own mark'+(n>1?'s':'')+' from the figure? Other people’s marks are not affected. Undo can bring yours back.</p><div class="row"><button data-act="clearyes">Delete my marks</button><button data-act="cancel">Cancel</button></div>');
};

/* ---------- the cut: viewers set it ---------- */
function opt(v,label,cur){return '<option value="'+esc(v)+'"'+(String(v)===String(cur)?' selected':'')+'>'+esc(label)+'</option>';}
var cutGroup=document.getElementById('cutGroup');
function cutControls(){
  var w=''; for(var i=1;i<=10;i++) w+=opt(i,'±'+i+' years',CUT.window);
  cutGroup.innerHTML='<button class="gtoggle" aria-expanded="'+cutGroup.classList.contains('open')+'"><img src="images/icons/cut.png" alt="" class="tico">Cut</button><span class="glabel"><img src="images/icons/cut.png" alt="" class="tico">Cut</span>'+
    '<label class="sel">Window <select id="cutWindow">'+w+'</select></label>'+
    '<label class="sel">Counts as an entry <select id="cutCounts">'+Object.keys(COUNTS).map(function(k){return opt(k,COUNTS[k].w,CUT.counts);}).join('')+'</select></label>'+
    '<label class="sel">Strand order <select id="cutOrder">'+Object.keys(ORDERS).map(function(k){return opt(k,ORDERS[k],CUT.order);}).join('')+'</select></label>'+
    '<label class="sel">Readings send out ripples <select id="cutRipples">'+Object.keys(RIPPLES).map(function(k){return opt(k,RIPPLES[k],CUT.ripples);}).join('')+'</select></label>'+
    '<label class="sel">Ripple reach <select id="cutReach">'+REACHES.map(function(r){return opt(r,'±'+r+' years',CUT.reach);}).join('')+'</select></label>'+
    '<button id="cutsBtn" aria-expanded="false" aria-controls="panel">Cuts…</button>';
  [['cutWindow','window',Number],['cutCounts','counts',String],['cutOrder','order',String],['cutRipples','ripples',String],['cutReach','reach',Number]].forEach(function(c){
    document.getElementById(c[0]).onchange=function(e){CUT[c[1]]=c[2](e.target.value);cutChanged();};
  });
  document.getElementById('cutsBtn').onclick=function(){togglePanel('cuts');};
}
function cutChanged(){closePop();hideTip(); if(shown) under=shown; relayout();refreshPanel();}
function restoreCut(c){
  c=normCut(c); if(!c) return;
  CUT.window=c.window;CUT.counts=c.counts;CUT.order=c.order;CUT.ripples=c.ripples;CUT.reach=c.reach;
  LISTED.forEach(function(s){vis[s.name]=c.strands.indexOf(s.name)>=0; if(strandBtns[s.name]) strandBtns[s.name].setAttribute('aria-pressed',String(vis[s.name]));});
  cutControls(); syncPanelBtns(); cutChanged(); setStatus('Cut restored – '+cutWords(),'');
}
var showGroup=document.getElementById('showGroup');
function showControls(){
  showGroup.innerHTML='<span class="glabel">Show</span>'+['data','readings','both'].map(function(k){return '<button data-show="'+k+'" aria-pressed="'+(SHOW===k)+'">'+k.charAt(0).toUpperCase()+k.slice(1)+'</button>';}).join('');
  [].forEach.call(showGroup.querySelectorAll('[data-show]'),function(b){b.onclick=function(){SHOW=b.dataset.show;showControls();draw();};});
}

/* ---------- panel: the Cuts record, and Add entry ---------- */
var panel=document.getElementById('panel'), panelKind='';
function syncPanelBtns(){
  var a=document.getElementById('cutsBtn'), b=document.getElementById('queriesBtn');
  if(a) a.setAttribute('aria-expanded',String(panelKind==='cuts')); if(b) b.setAttribute('aria-expanded',String(panelKind==='queries'));
}
function togglePanel(k){panelKind=panelKind===k?'':k;
  var anchor=panelKind==='queries'?(document.getElementById('queriesBtn')||{}).closest&&document.getElementById('queriesBtn').closest('.group'):panelKind==='cuts'?document.getElementById('cutGroup'):null;
  if(anchor&&anchor.parentNode&&anchor.nextSibling!==panel) anchor.parentNode.insertBefore(panel,anchor.nextSibling);
  refreshPanel(true); syncPanelBtns(); if(panelKind) panel.scrollIntoView({block:'nearest'});}
function refreshPanel(force){
  if(!panelKind){panel.hidden=true;panel.innerHTML='';return;}
  if(!force&&panel.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; /* don't wipe a form being typed in */
  panel.hidden=false; panel.innerHTML=panelKind==='cuts'?cutsHTML():queriesHTML();
}
function cutsList(){
  var groups={}, order=[];
  strokes.forEach(function(st){if(st.draft) return; var c=normCut(st.cut), k=c?JSON.stringify(c):'none';
    if(!groups[k]){groups[k]={cut:c,n:0,by:{},first:st.created||'',k:k};order.push(k);}
    var g=groups[k]; g.n++; if(st.by) g.by[st.by]=1; if(st.created&&(!g.first||st.created<g.first)) g.first=st.created;});
  return order.map(function(k){return groups[k];}).sort(function(a,b){return (a.first||'')<(b.first||'')?-1:1;});
}
function decisionWords(d){
  var t=d.target||{}, e=EBY[t.id], what;
  var q=t.kind==='query'&&qById(t.id);
  if(d.action==='add'||d.action==='leave-open'||d.action==='withdraw') what=(d.action==='add'?'added ':d.action==='withdraw'?'withdrew ':'left open ')+(q?qName(q)+' (<i class="ser">'+esc(q.data.title)+'</i>)':'a query no longer shown')+(d.action==='add'?(q&&!q.data.strand?' as a strand':' as a dot'):'');
  else if(d.action==='accept'||d.action==='unaccept') what=(d.action==='accept'?'accepted the date of ':'returned to provisional the date of ')+(e?'<i class="ser">'+esc(entryTitle(e))+'</i> ('+esc(e.strand)+' '+e.year+')':'an entry no longer shown');
  else what=(d.action==='hide'?'hid ':'unhid ')+(t.kind==='entry'?'a contributed entry':'a mark');
  return esc(dateWords(d.at))+' – '+esc(d.by||'the editor')+' '+what;
}
function cutsHTML(){
  var cur=JSON.stringify(normCut(cutRecord()));
  var list=cutsList();
  var h='<h2 class="ph">Cuts</h2><p class="hint">The current cut: '+esc(cutWords())+'.</p>';
  h+='<h3 class="ph3">Cuts that marks were made under</h3>';
  h+=list.length?'<ul class="cuts">'+list.map(function(g,i){
    var names=Object.keys(g.by), who=names.slice(0,6).join(', ')+(names.length>6?' and '+(names.length-6)+' more':'');
    return '<li>'+(g.cut?'<button data-restore="'+i+'"'+(g.k===cur?' aria-pressed="true"':'')+'>'+(g.k===cur?'Current':'Restore')+'</button> ':'')+
      '<span>'+(g.cut?esc(cutWords(g.cut)):'No cut recorded (imported from before cuts were kept)')+'</span><br><span class="meta">'+g.n+' mark'+(g.n>1?'s':'')+(who?' by '+esc(who):'')+(g.first?' · first '+esc(dateWords(g.first)):'')+'</span></li>';}).join('')+'</ul>':'<p class="hint">No marks yet.</p>';
  var dec=DECISIONS.filter(function(d){return /^((un)?(accept|hide)|add|leave-open|withdraw)$/.test(d.action);});
  h+='<h3 class="ph3">Decisions about the data and the marks</h3>';
  h+=dec.length?'<ul class="cuts">'+dec.map(function(d){return '<li>'+decisionWords(d)+'</li>';}).join('')+'</ul>':'<p class="hint">No decisions yet.</p>';
  return h;
}
panel.addEventListener('click',function(e){
  if(e.target.closest('[data-others]')){setMarks('all');return;}
  var r=e.target.closest('[data-restore]'); if(r){var g=cutsList()[+r.dataset.restore]; if(g&&g.cut) restoreCut(g.cut); return;}
  var go=e.target.closest('[data-goq]'); if(go){var gq=qById(go.dataset.goq); if(gq&&gq.data.strand){hideTip(); figEl.scrollIntoView({block:'nearest'}); var s=SBY[gq.data.strand]; if(s) openQuery(gq.id,[PX(gq.data.year,view,LY),PY(s.lane,view,LY)]);} return;}
});

/* ---------- queries: proposals for a dot, numbered Q1, Q2… with a thread each ---------- */
function qById(id){for(var i=0;i<queries.length;i++) if(queries[i].id===id) return queries[i]; return null;}
function repliesOf(id){return replies.filter(function(r){return r.data&&r.data.query===id;}).sort(byCreated);}
/* Q1, Q2… for suggested dots; S1, S2… for suggested strands */
function qName(q){var d=q.data||{}; return (d.strand?'Q':'S')+(d.n||'?');}
var KIND_WORDS={Text:'a text',Event:'an event',Other:'something else'};
function qYear(d){return (d.approx?'c. ':'')+d.year;}
/* Ghost dots: queries on a strand that are not (or no longer) in the pattern – open, or withdrawn and struck through. */
function ghostQueries(){return queries.filter(function(q){var d=q.data||{};return shownQ(q)&&d.strand&&LBY[d.strand]&&d.status!=='added'&&isFinite(+d.year);});}
function oldValues(q,key){var d=q.data||{},seen={},out=[];(d.history||[]).forEach(function(h){var v=h[key];if(v!=null&&v!==''&&v!==d[key]&&!seen[v]){seen[v]=1;out.push(v);}});return out;}
function struckThen(olds,now){return olds.map(function(v){return '<s>'+esc(v)+'</s> ';}).join('')+esc(now);}
var ACT_WORDS={add:'Add as dot','leave-open':'Leave open',withdraw:'Withdraw'};
function actWord(q,a){return a==='add'&&q&&q.data&&!q.data.strand?'Add as strand':ACT_WORDS[a];}
var qListOpen=false; /* whether 'All queries so far' is unfolded – kept across refreshes of the panel */
document.addEventListener('toggle',function(e){if(e.target&&e.target.id==='qAll') qListOpen=e.target.open;},true);
function statusWords(q){var d=q.data||{},k=d.decided;
  if(d.status==='added') return (d.strand?'Added as a dot':'Added as a strand')+(k?' by '+esc(k.by)+', '+esc(dateWords(k.at)):'');
  if(d.status==='withdrawn') return 'Withdrawn'+(k?' by '+esc(k.by)+', '+esc(dateWords(k.at)):'');
  return 'Open'+(k&&k.action==='leave-open'?' – left open by '+esc(k.by)+', '+esc(dateWords(k.at)):'');}
/* the margin query: its number beside the dot, struck through when withdrawn, with any corrected years struck beside it */
function qTag(q,x,y){
  var d=q.data||{}, t=qName(q), cw=5.7, tx=x+8, ty=y-7, f=' font-family="'+SANS+'" font-size="10" fill="'+HAND+'" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke"';
  var o='<text x="'+f2(tx)+'" y="'+f2(ty)+'"'+f+'>'+t+'</text>';
  if(d.status==='withdrawn') o+='<line x1="'+f2(tx-1)+'" y1="'+f2(ty-3.5)+'" x2="'+f2(tx+t.length*cw+1)+'" y2="'+f2(ty-3.5)+'" stroke="'+HAND+'" stroke-width="1"/>';
  var ox=tx+t.length*cw+5;
  oldValues(q,'year').forEach(function(v){var s=String(v);o+='<text x="'+f2(ox)+'" y="'+f2(ty)+'"'+f+'>'+s+'</text><line x1="'+f2(ox-1)+'" y1="'+f2(ty-3.5)+'" x2="'+f2(ox+s.length*cw+1)+'" y2="'+f2(ty-3.5)+'" stroke="'+HAND+'" stroke-width="1"/>';ox+=s.length*cw+5;});
  return o;
}
function ghostShape(type,x,y){var a=' fill="#fff" stroke="'+HAND+'" stroke-width="1.3" stroke-dasharray="2 1.7"';
  if(type==='Text') return '<rect x="'+f2(x-5)+'" y="'+f2(y-5)+'" width="10" height="10"'+a+'/>';
  if(type==='Other') return '<path d="M'+f2(x)+' '+f2(y-5.5)+'L'+f2(x+5.2)+' '+f2(y+4.2)+'L'+f2(x-5.2)+' '+f2(y+4.2)+'Z"'+a+'/>';
  return '<circle cx="'+f2(x)+'" cy="'+f2(y)+'" r="5"'+a+'/>';}
function ghostGlyph(q,x,y,tx,type,half){
  var d=(q&&q.data)||{}, wd=d.status==='withdrawn';
  var g='<rect x="'+f2(x-7.5)+'" y="'+f2(y-7.5)+'" width="15" height="15" fill="#fff"/>'+ghostShape(type||d.type||(q?'Text':'Event'),x,y)+(d.approx&&half?brackets(x,y,half,HAND):'');
  if(wd) g+='<line x1="'+f2(x-8)+'" y1="'+f2(y+6)+'" x2="'+f2(x+8)+'" y2="'+f2(y-6)+'" stroke="'+HAND+'" stroke-width="1.3"/>';
  return g+(tx&&q?qTag(q,x,y):'');
}
function queryTip(q){
  var d=q.data||{}, n=repliesOf(q.id).length;
  var h='<div class="ty">'+qName(q)+' · '+statusWords(q)+'</div>';
  h+='<div class="to"'+(d.status==='withdrawn'?' style="text-decoration:line-through"':'')+'>'+struckThen(oldValues(q,'title'),d.title)+'</div>';
  h+='<div class="tn">'+(d.strand?esc(d.strand)+' '+struckThen(oldValues(q,'year'),qYear(d))+(d.type?' · '+KIND_WORDS[d.type]:''):'Suggested new strand')+'</div>';
  if(d.orig) h+='<div class="tn">Original title: '+esc(d.orig)+'</div>';
  if(d.eng) h+='<div class="tn">Translation: '+esc(d.eng)+'</div>';
  if(d.note) h+='<div class="te">'+linkify(d.note)+'</div>';
  h+='<div class="tn">Proposed by '+esc(q.author||'someone')+(q.mine?' (yours)':'')+', '+esc(dateWords(q.created))+'</div>';
  h+='<div class="tn">'+(n?n+' repl'+(n>1?'ies':'y'):'No replies yet')+' – '+(TOUCH?'tap':'click')+' to read the thread</div>';
  return h;
}
/* A query's thread: the proposal, every reply in order, and – for its proposer – a reply box. */
function threadHTML(q){
  var d=q.data||{}, wd=d.status==='withdrawn', reps=repliesOf(q.id);
  var h='<div class="qthread" data-q="'+esc(q.id)+'">';
  h+='<p class="qh"><b>'+qName(q)+'</b> <span'+(wd?' class="struck"':'')+'>'+(d.strand?esc(d.strand)+' '+struckThen(oldValues(q,'year'),qYear(d))+(d.type?' · '+KIND_WORDS[d.type]:''):'Suggested new strand')+' – <i class="ser">'+struckThen(oldValues(q,'title'),d.title)+'</i></span></p>';
  h+='<p class="meta">'+statusWords(q)+'. Proposed by '+esc(q.author)+(q.mine?' (yours)':'')+', '+esc(dateWords(q.created))+'.</p>';
  if(d.orig) h+='<p class="meta">Original title: '+esc(d.orig)+'</p>';
  if(d.eng) h+='<p class="meta">Translation: '+esc(d.eng)+'</p>';
  if(d.note) h+='<p>'+linkify(d.note)+'</p>';
  (d.history||[]).forEach(function(c){h+='<p class="meta">Corrected '+esc(dateWords(c.at))+' – was <s>'+(c.strand?esc(c.strand)+' ':'')+esc(c.year==null?'':c.year)+' '+esc(c.title)+'</s></p>';});
  if(reps.length) h+='<ul class="thread">'+reps.map(function(r){var rd=r.data||{};return '<li><b>'+esc(r.author)+'</b>, '+esc(dateWords(r.created))+(rd.action?' – <i>'+esc(actWord(q,rd.action))+'</i>':'')+(rd.text?': '+linkify(rd.text):'')+'</li>';}).join('')+'</ul>';
  if(q.mine){
    h+='<div class="qreplybox"><label class="nl">Reply in this thread</label><textarea name="rtext" maxlength="1000"></textarea>'+
      '<label class="nl">Sign it? (a pseudonym is fine – or leave blank)</label><input name="rby" class="txt" maxlength="60" value="'+esc(drawnBy||'')+'">'+
      '<p class="err" role="alert"></p><div class="row"><button data-qact="reply">Reply</button>'+(d.status==='open'?'<button data-qact="correct">Correct…</button><button data-qact="withdraw">Withdraw…</button>':'')+'</div><div class="qedit"></div></div>';
  }
  return h+'</div>';
}
function queriesHTML(){
  var list=queries.filter(function(q){return shownQ(q)&&q.data&&q.data.strand;}).sort(byN);
  var slist=queries.filter(function(q){return q.data&&!q.data.strand&&(shownQ(q)||q.data.status==='added');}).sort(byN);
  var h='<h2 class="ph">Queries</h2><p class="hint">If you think something is missing – a text, an event, anything that belongs on a strand – suggest it. Your suggestion is numbered and shown as a faint dot, with its thread listed here, oldest first. I’ll reply in the thread – adding it, leaving it open, or withdrawing it. If something is corrected or withdrawn, the earlier version stays visible, struck through. To suggest a whole new strand, use the box below.</p>';
  /* the form comes first; everyone's queries are folded away below it, so a long list never buries the form.
     Each query can also be read on the figure, by its faint dot. */
  h+='<h3 class="ph3" id="newStrandHead">Suggest a new strand</h3>'+queryFormHTML(null,'strand');
  h+='<h3 class="ph3">Suggested strands</h3>'+(slist.length?'<ol class="queries">'+slist.map(function(q){return '<li>'+threadHTML(q)+'</li>';}).join('')+'</ol>':'<p class="hint">None yet.</p>');
  h+='<details class="qall" id="qAll"'+(qListOpen?' open':'')+'><summary>'+(MARKS==='all'?'All suggested dots so far':'Your suggested dots')+' ('+list.length+')</summary>'+(MARKS==='all'?'':'<p class="hint">Other people’s queries show with their marks – <button class="inline" data-others="1">show other marks</button>.</p>')+''+
    (list.length?'<ol class="queries">'+list.map(function(q){return '<li>'+threadHTML(q)+(q.data&&q.data.strand?'<button class="goq" data-goq="'+esc(q.id)+'">Show on the figure</button>':'')+'</li>';}).join('')+'</ol>':'<p class="hint">None yet.</p>')+'</details>';
  return h;
}
/* the proposal form: mode 'new' (a dot at a strand and year), 'edit' (a correction) or 'strand' (the 'Suggest a new strand' box) */
function queryFormHTML(q,mode,pre){
  var d=(q&&q.data)||pre||{}, dot=mode!=='strand'&&!(mode==='edit'&&!d.strand);
  var h='<form class="qf eform" novalidate data-mode="'+mode+'"'+(q?' data-id="'+esc(q.id)+'"':'')+'>';
  if(mode==='new') h+='<p class="wide">On <b>'+esc(d.strand)+'</b>, around '+esc(d.year)+'. It appears as a faint dot with its number until I reply.</p><input type="hidden" name="strand" value="'+esc(d.strand)+'">';
  if(mode==='edit'&&dot) h+='<label>Strand <select name="strand">'+STRANDS.slice().sort(function(a,b){return (a.li||0)-(b.li||0);}).map(function(s){return opt(s.name,s.name,d.strand);}).join('')+'</select></label>';
  if(dot){var ty=d.type||(q?'Text':'');
    h+='<fieldset class="wide qkind"><legend>What kind of thing is it?</legend>'+[['Text','A text'],['Event','An event'],['Other','Something else']].map(function(k){return '<label class="rad"><input type="radio" name="type" value="'+k[0]+'"'+(ty===k[0]?' checked':'')+'> '+k[1]+'</label>';}).join('')+'</fieldset>';
    h+='<label class="wide">What is it? (in your own words) <input name="title" maxlength="300" required value="'+esc(d.title||'')+'"></label>';
    h+='<label>Year (approximate is fine) <input name="year" type="text" inputmode="numeric" maxlength="12" required value="'+esc(d.year||'')+'"></label>';
    h+='<label class="chk"><input type="checkbox" name="approx"'+(d.approx?' checked':'')+'> The year is approximate</label>';
    h+='<div class="wide textonly"'+(ty==='Text'?'':' hidden')+'><label>Original title (optional) <input name="orig" maxlength="300" value="'+esc(d.orig||'')+'"></label><label>Translation year (optional) <input name="eng" maxlength="40" value="'+esc(d.eng||'')+'"></label></div>';
  } else h+='<label class="wide">Strand name <input name="title" maxlength="300" required value="'+esc(d.title||'')+'"></label>';
  h+='<label class="wide">'+(dot?'A note (optional)':'A short note on why')+' <textarea name="note" maxlength="600">'+esc(d.note||'')+'</textarea></label>';
  h+='<label>Sign it? (a pseudonym is fine – or leave blank) <input name="by" maxlength="60" value="'+esc((q&&q.author!=='Anonymous'&&q.author)||drawnBy||'')+'"></label>'+HP;
  h+='<p class="wide consent">Your entry and the name you give may be used in research and publication, with credit. <a href="'+PRIVACY_URL+'" target="_blank" rel="noopener">Privacy notice</a></p>';
  if(mode==='edit') h+='<p class="wide hint">The earlier version stays visible, struck through beside the new.</p>';
  h+='<p class="wide err" role="alert"></p><div class="wide row"><button type="submit">'+(mode==='edit'?'Save correction':mode==='strand'?'Send suggestion':'Send query')+'</button>'+(mode==='strand'?'':'<button type="button" data-qact="cancelform">'+(mode==='new'?'Discard':'Cancel')+'</button>')+'<span class="status qfstatus" role="status" aria-live="polite"></span></div></form>';
  return h;
}
function openQuery(id,p){var q=qById(id); if(!q) return; hideTip(); openPop(p[0]+8,p[1]+8,threadHTML(q)+'<div class="row"><button data-act="cancel">Close</button></div>',null);}
function laneNear(py,rad){var best=null,bd=rad;STRANDS.forEach(function(s){if(!vis[s.name])return;var d=Math.abs(PY(s.lane,view,LY)-py);if(d<bd){bd=d;best=s;}});return best;}
function queryNear(px,py,rad){var best=null,bd=rad;ghostQueries().forEach(function(q){var s=SBY[q.data.strand];if(!s||!vis[s.name]||q.data.year>animT)return;var d=Math.hypot(PX(q.data.year,view,LY)-px,PY(s.lane,view,LY)-py);if(d<bd){bd=d;best=q;}});return best?{q:best,d:bd}:null;}
function proposeAt(p,rad){
  var ln=laneNear(p[1],rad); if(!ln||!inPlot(p)){setStatus((TOUCH?'Tap':'Click')+' on one of the strands, at the year you propose.');return;}
  var yr=Math.round(toData(p[0],p[1])[0]); yr=Math.max(X0,Math.min(YEAR_END,yr));
  draftQ={strand:ln.name,year:yr}; draw();
  openPop(PX(yr,view,LY)+8,PY(ln.lane,view,LY)+8,'<p>Propose a dot – a numbered query</p>'+queryFormHTML(null,'new',draftQ),{qdraft:true});
}
/* the dot form: original title and translation year only for a text; the faint draft dot takes the chosen kind's shape */
document.addEventListener('change',function(e){var t=e.target; if(!t||t.name!=='type') return; var f=t.closest('form.qf'); if(!f) return;
  var to=f.querySelector('.textonly'); if(to) to.hidden=t.value!=='Text';
  if(draftQ&&f.dataset.mode==='new'){draftQ.type=t.value; draw();}});
function upsert(list,rec){return list.filter(function(x){return x.id!==rec.id;}).concat(rec.deleted||rec.hidden?[]:[rec]);}
function afterQueryChange(msg){lastKey=''; relayout(); refreshPanel(); setStatus(msg,'ok');}
document.addEventListener('submit',function(ev){
  var f=ev.target; if(!f.classList||!f.classList.contains('qf')) return; ev.preventDefault();
  var v=function(n){return f.elements[n]?(f.elements[n].value||'').trim():'';}, err=f.querySelector('.err'), st=f.querySelector('.qfstatus');
  var mode=f.dataset.mode, id=f.dataset.id, strand=v('strand')||null, by=v('by');
  err.textContent='';
  if(!v('title')){err.textContent=f.elements.year?'Say what it is.':'Give the new strand a name.';return;}
  var y=null, approx=false, tsel=f.querySelector('input[name=type]:checked'), type=tsel?tsel.value:'Other';
  if(f.elements.year){var raw=v('year'), m=raw.match(/\d{4}/); y=m?Number(m[0]):NaN;
    if(!Number.isInteger(y)||y<X0||y>YEAR_END){err.textContent='Give a year between '+X0+' and '+YEAR_END+' – an approximate one is fine.';return;}
    approx=(f.elements.approx&&f.elements.approx.checked)||/c\.|ca\.|circa|about|around|approx|~|\?|\d{4}s/i.test(raw);}
  if(by) drawnBy=by; else by='Anonymous';
  var data=f.elements.year?{strand:strand,year:y,type:type,approx:approx,title:v('title'),orig:type==='Text'?(v('orig')||null):null,eng:type==='Text'?(v('eng')||null):null,note:v('note')||null}
    :{strand:null,title:v('title'),note:v('note')||null};
  var btn=f.querySelector('button[type=submit]'); btn.disabled=true; st.textContent='Sending…';
  var hp=f.elements.website?f.elements.website.value:'';
  (mode==='edit'?api('PUT','/query/'+encodeURIComponent(id),{author:by,data:data,hp:hp}):api('POST','',{kind:'query',author:by,data:data,hp:hp})).then(function(j){
    btn.disabled=false;
    if(!j.ok){st.textContent='';err.textContent='Not saved – '+(j.error||('the server answered '+j.status));return;}
    if(j.ignored){st.textContent='Not saved.';return;}
    queries=upsert(queries,j.record);
    if(mode==='new'){draftQ=null;popCtx=null;closePop();}
    else if(pop.contains(f)) closePop();
    afterQueryChange(mode==='edit'?qName(j.record)+' corrected – the old values stay, struck through':mode==='strand'?qName(j.record)+' – your suggestion for a new strand – is in the queries list':qName(j.record)+' added to the figure as a query');
  },function(){btn.disabled=false;st.textContent='';err.textContent='Not saved – no connection. Nothing was sent; try again when you are back online.';});
});
function sendReply(box,q,text,action){
  var by=(box.querySelector('[name=rby]').value||'').trim(), err=box.querySelector('.err');
  if(!by) by='Anonymous'; else drawnBy=by;
  if(!text&&!action){err.textContent='Write a reply first.';return;}
  err.textContent=''; [].forEach.call(box.querySelectorAll('button'),function(b){b.disabled=true;});
  api('POST','',{kind:'reply',author:by,data:{query:q.id,text:text,action:action}}).then(function(j){
    [].forEach.call(box.querySelectorAll('button'),function(b){b.disabled=false;});
    if(!j.ok){err.textContent='Not sent – '+(j.error||('the server answered '+j.status));return;}
    replies=upsert(replies,j.record); if(j.query) queries=upsert(queries,j.query);
    var inPop=pop.contains(box); if(inPop) closePop();
    afterQueryChange(action==='withdraw'?qName(q)+' withdrawn – it stays on the figure, struck through':'Reply added to '+qName(q)+'’s thread');
  },function(){[].forEach.call(box.querySelectorAll('button'),function(b){b.disabled=false;});err.textContent='Not sent – no connection.';});
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-qact]'); if(!b) return;
  var act=b.dataset.qact;
  if(act==='cancelform'){var f=b.closest('form'); if(f&&f.dataset.mode==='new'){closePop();return;} if(f) f.remove(); return;}
  var th=b.closest('.qthread'), q=th&&qById(th.dataset.q); if(!q) return;
  var box=th.querySelector('.qreplybox');
  if(act==='reply'){sendReply(box,q,(box.querySelector('[name=rtext]').value||'').trim(),null);return;}
  if(act==='withdraw'){if(!confirm('Withdraw '+qName(q)+'? Its dot and number stay on the figure, struck through.')) return; sendReply(box,q,(box.querySelector('[name=rtext]').value||'').trim(),'withdraw');return;}
  if(act==='correct'){var ed=box.querySelector('.qedit'); ed.innerHTML=queryFormHTML(q,'edit'); var t=ed.querySelector('[name=title]'); if(t) t.focus();}
});
var qBtn=document.getElementById('queriesBtn'); if(qBtn) qBtn.onclick=function(){togglePanel('queries');};
cutControls(); showControls();

/* ---------- popover ---------- */
var popCtx=null, popClient=null;
function openPop(x,y,html,ctx){
  if(LY.long){var sw=x;x=y;y=sw;} /* the long view is turned: plate time runs down the screen */
  var svg=topSvg(), sr=svg.getBoundingClientRect(), wr=wrapEl.getBoundingClientRect(), s=sr.width/(LY.long?LY.h:LY.w);
  if(popClient){sr={left:popClient.x-x,top:popClient.y-y}; s=1; popClient=null;} /* a box for the writing: placed by its screen position */
  pop.innerHTML=html; pop.style.display='block'; popCtx=ctx||null;
  /* measured from the plate's place in the page, so the box lands by the mark when the plate is scrolled sideways */
  var left=sr.left-wr.left+x*s, top=sr.top-wr.top+y*s, pw=pop.offsetWidth, ww=wrapEl.clientWidth;
  pop.style.left=Math.max(0,Math.min(left,ww-pw))+'px'; pop.style.top=Math.max(0,top)+'px';
  /* a box for one of your saved marks opens without the cursor in its text, so the Delete key can remove the mark;
     click into the text to type */
  var first=pop.querySelector('[data-act=delstroke]')?null:(pop.querySelector('textarea')||pop.querySelector('input[name=by]:not([value]),input[name=by][value=""]')); if(first) first.focus();
}
/* Closing the "save this mark?" box without saving discards the unsaved mark – and says so. */
function closePop(){
  var c=popCtx; pop.style.display='none';pop.innerHTML='';popCtx=null;
  if(c&&c.qdraft&&draftQ){draftQ=null;draw();}
  if(c&&c.draft){var had=findMine(c.id),wasNote=isNote(had);mine=mine.filter(function(s){return s.id!==c.id;});if(had){rebuild();setStatus((wasNote?'Note':'Mark')+' not saved – discarded');draw();}}
  if(tool==='connect'&&c) connectMsg(connectA?'':'Tap a first entry for another reading, or press Done.');
}
function popErr(msg){var el=pop.querySelector('.err');if(el){el.textContent=msg;}var by=pop.querySelector('[name=by]');if(by&&!by.value.trim())by.focus();}
function hpVal(){var h=pop.querySelector('[name=website]');return h?h.value:'';}
function applyAttach(st,c){
  if(c.from&&EBY[c.from]){var n=EBY[c.from];st.pts[0]=[n.x,n.y];st.from=c.from;}
  if(c.to&&EBY[c.to]){var m=EBY[c.to];st.pts[st.pts.length-1]=[m.x,m.y];st.to=c.to;}
}
pop.addEventListener('click',function(e){
  var a=e.target.closest('[data-act]'); if(!a) return; var act=a.dataset.act;
  if(act==='cancel'){closePop();return;}
  if(act==='clearyes'){var p=snap();mine=[];popCtx=null;closePop();commit(p);return;}
  if(act==='savedraft'&&popCtx){var st=findMine(popCtx.id);if(!st){closePop();return;}
    var name=pop.querySelector('[name=by]').value.trim();
    if(name) drawnBy=name; st.by=name||'Anonymous'; if(hpVal()) st.hp=hpVal();
    var prev=JSON.stringify(mine.filter(function(s){return s.id!==st.id&&!s.draft;}));
    var attach=a.dataset.attach==='1', c=popCtx; delete st.draft; popCtx=null;
    if(attach) applyAttach(st,c);
    closePop(); commit(prev);
    if(attach){var last=st.pts[st.pts.length-1]; openNote(st,[PX(last[0],view,LY),PY(last[1],view,LY)]);}
    return;}
  if(act==='savenote'&&popCtx){var st2=findMine(popCtx.id);if(!st2){closePop();return;}
    var nm=pop.querySelector('[name=by]').value.trim();
    var leg=pop.querySelector('[name=legacy]');
    if(isNote(st2)&&!(leg&&leg.value.trim())){popErr('Write the note first.');pop.querySelector('[name=legacy]').focus();return;}
    var p3=st2.draft?JSON.stringify(mine.filter(function(s){return s.id!==st2.id&&!s.draft;})):snap();
    if(st2.draft){delete st2.draft;popCtx.draft=false;}
    st2.by=nm||'Anonymous'; if(nm) drawnBy=nm;
    var fw=pop.querySelector('[name=fwd]'), bk=pop.querySelector('[name=back]');
    if(fw) st2.fwd=fw.value.trim(); if(bk) st2.back=bk.value.trim();
    if(leg) st2.note=leg.value.trim();
    var am=pop.querySelector('input[name=arrows]:checked'); if(am) st2.arrows=am.value; else if(!isNote(st2)) st2.arrows=arrowsOf(st2); delete st2.arrow;
    if(pop.querySelector('[name=detach]')&&pop.querySelector('[name=detach]').checked){delete st2.from;delete st2.to;}
    if(hpVal()) st2.hp=hpVal();
    closePop();commit(p3);return;}
  if(act==='delstroke'&&popCtx){var p4=snap();var id=popCtx.id;mine=mine.filter(function(s){return s.id!==id&&!(isLink(s)&&(s.from===id||s.to===id));});closePop();commit(p4);return;} /* your connections to it go with it */
  if(act==='importname'&&popCtx){var nm2=pop.querySelector('[name=by]').value.trim();
    if(!nm2){popErr('A name is needed for marks in the file that have none.');return;}
    drawnBy=nm2; var j=popCtx.json; closePop(); doImport(j); return;}
});
function findMine(id){for(var i=0;i<mine.length;i++) if(mine[i].id===id) return mine[i]; return null;}
function findStroke(id){for(var i=0;i<strokes.length;i++) if(strokes[i].id===id) return strokes[i]; for(var j=0;j<links.length;j++) if(links[j].id===id) return links[j]; return null;}
/* ---------- connections between anything and anything (23 November 2026, Sarah-Jane: "connect anything to anything") ----------
   A connection joins any two things – a dot, a line or scribble, a wash, a note, an image, on the plate or on the writing –
   and is stored as its own record (form 'link', from/to the two ids), so the things themselves are never changed. Both
   ends on the plate, or both on the writing: a straight red line between them, its arrows as chosen. One end on each:
   no line can cross from the writing to the plate reliably (tried 13 November), so each end carries a small red ring
   and the pop-ups name what it is connected to. Connections send out no ripples; a Connect between two dots is still a
   two-way reading, as before. If either end is hidden, erased or switched off, the connection is not drawn. */
function linkPoint(st){
  if(isNote(st)) return st.pts[0];
  if(isFreeW(st)) return st.pts[Math.floor(st.pts.length/2)];
  if(isWonder(st)){if(isText(st)) return [(st.pts[0][0]+st.pts[1][0])/2,(st.pts[0][1]+st.pts[1][1])/2]; var ln=SBY[st.strand]; return ln&&vis[st.strand]?[(st.pts[0][0]+st.pts[1][0])/2,ln.lane]:null;}
  return st.pts.length?st.pts[Math.floor(st.pts.length/2)]:null;}
function linkEnd(id){ /* where a connection's end sits now: {surf:'plate'|'text', x, y} in that surface's own units, or null */
  var e=EBY[id]; if(e) return vis[e.strand]?{surf:'plate',x:e.x,y:e.y}:null;
  for(var i=0;i<strokes.length;i++) if(strokes[i].id===id){var st=strokes[i]; if(!shownSt(st)) return null; var q=linkPoint(st); return q?{surf:'plate',x:q[0],y:q[1]}:null;}
  for(var j=0;j<tstrokes.length;j++) if(tstrokes[j].id===id){var t=tstrokes[j]; if(!shownSt(t)||!tHere(t)) return null; var r=linkPoint(t); return r?{surf:'text',x:r[0],y:r[1]}:null;}
  var im=IBY[id]; if(im){var c=imgXY(im); return c?{surf:'plate',x:c[0],y:c[1]}:null;}
  return null;}
function endName(id,short){
  var e=EBY[id]; if(e) return short?e.strand+' '+e.year:shortName(e);
  var st=null; strokes.concat(tstrokes).forEach(function(x){if(x.id===id) st=x;});
  if(st){var k=isNote(st)?'note':isWonder(st)?'wondering mark':'mark', w=(st.note||st.fwd||st.back||'').replace(/\s+/g,' ').trim();
    return (short?k.charAt(0).toUpperCase()+k.slice(1):'The '+k)+' by '+(st.by||'Anonymous')+(isText(st)?' on the writing':'')+(!short&&w?' – “'+(w.length>40?w.slice(0,38)+'…':w)+'”':'');}
  var im=IBY[id]; if(im) return (im.book?'Book':'Image')+(short?'':' – '+(im.alt.length>50?im.alt.slice(0,48)+'…':im.alt));
  return 'something no longer on the figure';}
/* what Connect picks under the pointer: the topmost mark, note, wash or image there – looking beneath any connection
   lying on top (a connection's end sits on the middle of the mark it joins) */
function pickUnder(ev,attr){var els=document.elementsFromPoint?document.elementsFromPoint(ev.clientX,ev.clientY):[ev.target];
  for(var i=0;i<els.length;i++){var e=els[i], id=e.getAttribute&&e.getAttribute(attr);
    if(id){var st=attr==='data-tstroke'?findT(id):findStroke(id); if(st&&!isLink(st)) return id;}
    var im=attr==='data-stroke'&&e.closest&&e.closest('[data-image]'); if(im) return im.getAttribute('data-image');}
  return null;}
function linksOf(id){return links.filter(function(l){return shownSt(l)&&(l.from===id||l.to===id);});}
function connectedTo(id){var L=linksOf(id); if(!L.length) return ''; return '<div class="tn">Connected to: '+L.map(function(l){return esc(endName(l.from===id?l.to:l.from,true));}).join('; ')+'</div>';}
function linkRing(x,y){return '<circle cx="'+f2(x)+'" cy="'+f2(y)+'" r="6.5" fill="none" stroke="'+HAND+'" stroke-width="1.6"/><circle cx="'+f2(x)+'" cy="'+f2(y)+'" r="2" fill="'+HAND+'"/>';}
function titleYear(e){return entryTitle(e)+', '+e.year;}
function dateWords(iso){var d=new Date(iso);return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
function nodeName(e){return e.strand+' '+e.year+(e.orig?' – '+e.orig:'');}
function shortName(e){var t=e.orig||e.event||'';if(t.length>46)t=t.slice(0,44)+'…';return e.strand+' '+e.year+' – '+t;}
function nearestNode(px,py,v,L){
  var best=null,bd=26; /* a line's end (or a note) joins the nearest entry within this distance in screen pixels (14, then 22: too easy to miss) */
  ENTRIES.forEach(function(e){if(!vis[e.strand])return;var d=Math.hypot(PX(e.x,v,L)-px,PY(e.y,v,L)-py);if(d<bd){bd=d;best=e;}});
  return best;
}

/* ---------- tooltip ---------- */
function showTip(html,ev){tip.innerHTML=html;tip.style.display='block';var w=tip.offsetWidth,h=tip.offsetHeight;var x=ev.clientX+14,y=ev.clientY+14;if(x+w>innerWidth-8)x=ev.clientX-w-14;if(y+h>innerHeight-8)y=ev.clientY-h-14;tip.style.left=Math.max(4,x)+'px';tip.style.top=Math.max(4,y)+'px';}
function hideTip(){tip.style.display='none'; tip.classList.remove('timg'); tip.style.width='';}
function nodeTip(e){
  var h='<div class="ty">'+e.year+(e.end?'–'+e.end:'')+'</div>';
  if(e.orig){h+='<div class="to">'+esc(e.orig)+'</div>';if(e.event&&e.event!==e.orig)h+='<div class="te">'+esc(e.event)+'</div>';}
  else if(e.type==='Text') h+='<div class="to">'+esc(e.event)+'</div>';
  else h+='<div class="te">'+esc(e.event)+'</div>';
  if(e.eng) h+='<div class="tn">English translation: '+esc(e.eng)+'</div>';
  if(e.returns&&e.returns.length) h+='<div class="tn">Returns to '+e.returns.map(function(id){var t=EBY[id]; return t?esc(t.strand+' '+t.year):'';}).filter(Boolean).join(', ')+' – click to send its waves back</div>';
  if(e.query) h+='<div class="tn">'+qName(e.query)+' – proposed by '+esc(e.query.author)+'; '+statusWords(e.query).replace(/^A/,'a')+'. '+(TOUCH?'Tap':'Click')+' for the thread.</div>';
  else if(e.contributed) h+='<div class="tn">Added by '+esc(e.by||'someone')+(e.mine?' (yours)':'')+'</div>';
  if(e.provisional) h+='<div class="tn">Provisional date – drawn as a spread source, ±'+SPREAD+' years'+(e.sheet?' (see the spreadsheet’s Notes)':'')+'</div>';
  else if(e.accepted) h+='<div class="tn">Date accepted by '+esc(e.accepted.by||'the editor')+(e.accepted.at?', '+esc(dateWords(e.accepted.at)):'')+'</div>';
  if(e.note&&!/^\*See Notes/.test(e.note)) h+='<div class="tn">'+esc(e.note)+'</div>';
  h+='<div class="ts">'+sampleSvg(e.s.type,22,8)+'<span>'+esc(e.strand)+' · '+esc(e.type)+'</span></div>';
  h+=connectedTo(e.id);
  if(e.born) h+='<div class="tb">* '+esc(BORN_NOTE)+'</div>';
  return h;
}
function strokeTip(st){
  if(isLink(st)){var lh='<div class="ts"><svg width="18" height="8" aria-hidden="true"><line x1="0" y1="4" x2="18" y2="4" stroke="'+HAND+'" stroke-width="1.6" stroke-linecap="round"/></svg><span>Connection · '+esc(st.by||'Anonymous')+(st.mine?' · yours':'')+'</span></div>'+
      '<div class="tn">'+esc(endName(st.from))+'<br>↔ '+esc(endName(st.to))+'</div>';
    if(st.fwd) lh+='<div class="tn">'+esc(endName(st.from,true))+' → '+esc(endName(st.to,true))+'</div><div class="te">'+linkify(st.fwd)+'</div>';
    if(st.back) lh+='<div class="tn">'+esc(endName(st.to,true))+' → '+esc(endName(st.from,true))+'</div><div class="te">'+linkify(st.back)+'</div>';
    return lh;}
  return strokeTip0(st)+connectedTo(st.id);}
function strokeTip0(st){
  var h='', f=st.from&&EBY[st.from], t=st.to&&EBY[st.to], a=f?f.strand+' '+f.year:'Start', b=t?t.strand+' '+t.year:'End';
  if(isWonder(st)&&isText(st)) return '<div class="ts"><svg width="22" height="12" aria-hidden="true"><rect width="22" height="12" fill="'+HAND+'" fill-opacity="0.3"/></svg><span>Wondering mark on the writing · '+esc(st.by||'Unnamed')+(st.mine?' · yours':'')+'</span></div>'+(st.note?'<div class="te">'+linkify(st.note)+'</div>':'');
  if(isFreeW(st)){var xs=st.pts.map(function(q){return q[0];}); return '<div class="ts"><svg width="22" height="12" aria-hidden="true"><rect width="22" height="12" fill="'+HAND+'" fill-opacity="0.3"/></svg><span>Wondering mark · '+esc(st.by||'Unnamed')+(st.mine?' · yours':'')+'</span></div><div class="tn">'+Math.round(Math.min.apply(null,xs))+'–'+Math.round(Math.max.apply(null,xs))+' – a gap, not a reading</div>'+(st.note?'<div class="te">'+linkify(st.note)+'</div>':'');}
  if(isWonder(st)) return '<div class="ts"><svg width="22" height="12" aria-hidden="true"><rect width="22" height="12" fill="'+HAND+'" fill-opacity="0.3"/></svg><span>Wondering mark · '+esc(st.by||'Unnamed')+(st.mine?' · yours':'')+'</span></div><div class="tn">'+esc(st.strand)+', '+Math.round(st.pts[0][0])+'–'+Math.round(st.pts[1][0])+' – a gap, not a reading</div>'+(st.note?'<div class="te">'+linkify(st.note)+'</div>':'');
  if(isNote(st)) return '<div class="ts"><svg width="16" height="14" aria-hidden="true">'+noteGlyphAt(8,7,HAND)+'</svg><span>Note'+(st.from&&EBY[st.from]?' on '+esc(EBY[st.from].strand+' '+EBY[st.from].year):'')+' · '+esc(st.by||'Unnamed')+(st.mine?' · yours':'')+'</span></div>'+(st.note?'<div class="te">'+linkify(st.note)+'</div>':'');
  h+='<div class="ts"><svg width="18" height="8" aria-hidden="true"><line x1="0" y1="4" x2="18" y2="4" stroke="'+HAND+'" stroke-width="2.3" stroke-linecap="round"/></svg><span>'+esc(st.by||'Unnamed')+(st.mine?' · yours':'')+'</span></div>';
  if(st.fwd) h+='<div class="tn">'+esc(a)+' → '+esc(b)+'</div><div class="te">'+linkify(st.fwd)+'</div>';
  if(st.back) h+='<div class="tn">'+esc(b)+' → '+esc(a)+'</div><div class="te">'+linkify(st.back)+'</div>';
  if(st.note) h+='<div class="te">'+linkify(st.note)+'</div>';
  if(f||t) h+='<div class="tn">'+(f?'From '+esc(shortName(f)):'Free start')+'<br>'+(t?'To '+esc(shortName(t)):'Free end')+'</div>';
  return h;
}

/* ---------- pointer interaction ---------- */
var drag=null, dragPid=null;
function capture(ev){dragPid=ev.pointerId; try{figEl.setPointerCapture(ev.pointerId);}catch(e){}} /* a pointer the browser no longer tracks cannot be captured; carry on without */
/* A finger on the plate only taps: a tap reads an entry or a mark, and anything else is the browser's
   own scrolling and pinch-zoom. Mouse and stylus work as before (Pen stays freehand). */
var TAP_TOOLS={hand:1,connect:1,note:1,query:1}; /* Pen, Wonder and the Eraser are not here: a finger draws, washes or rubs with them */
figEl.addEventListener('pointerdown',function(ev){
  var onScrub=!!(ev.target&&ev.target.getAttribute&&ev.target.getAttribute('data-scrub'));
  if(ev.pointerType==='touch'&&TAP_TOOLS[tool]&&!onScrub){tapStart={x:ev.clientX,y:ev.clientY,id:ev.pointerId};return;}
  onDown(ev);
});
figEl.addEventListener('pointerup',function(ev){
  var s=tapStart; tapStart=null;
  if(!s||s.id!==ev.pointerId||ev.pointerType!=='touch'||Math.hypot(ev.clientX-s.x,ev.clientY-s.y)>10) return;
  touchTap(ev);
});
figEl.addEventListener('pointercancel',function(){tapStart=null;});
/* On a touch screen a finger always scrolls the page, whatever the tool. Only a stylus on the Pen,
   or a finger on one of your own unattached marks with Move, holds the page still to draw or drag. */
if(TOUCH) figEl.addEventListener('touchstart',function(ev){
  var t=ev.touches&&ev.touches[0]; if(!t||ev.touches.length>1) return;
  if(ev.target&&ev.target.getAttribute&&ev.target.getAttribute('data-scrub')){ev.preventDefault();return;} /* dragging the year: hold the page still */
  if(tool==='move'){var sid=ev.target.getAttribute&&ev.target.getAttribute('data-stroke'), ms=sid&&findMine(sid); if(ms&&!ms.from&&!ms.to) ev.preventDefault();}
},{passive:false});
function nodeAt(px,py,rad){ /* the nearest entry drawn on screen within rad (plate units) */
  var best=null,bd=rad;
  ENTRIES.forEach(function(e){if(!vis[e.strand]||e.year>animT)return;var d=Math.hypot(PX(e.x,view,LY)-px,PY(e.y,view,LY)-py);if(d<bd){bd=d;best=e;}});
  return best;
}
function touchTap(ev){
  var p=svgPoint(ev), n=nodeAt(p[0],p[1],TOUCH_R*p[2]); /* p[2]: plate units per screen pixel, so the target is 44px across at any zoom */
  if(tool==='connect'){connectTap(n,p,pickUnder(ev,'data-stroke'),null);return;}
  if(tool==='pen'){setStatus('Pen draws with a mouse or stylus. With a finger, use Connect: tap one entry, then another.');return;}
  if(tool==='query'){closePop();hideTip();proposeAt(p,TOUCH_R*p[2]);return;}
  if(tool!=='hand'){onDown(ev);return;}
  closePop();
  var imt=imageAt(p[0],p[1],TOUCH_R*p[2]); if(imt){showImage(imt,ev);return;} /* an image point opens on tap; × or a tap elsewhere closes it */
  /* whichever is nearest the finger – an entry, a mark or a note – within 22px */
  var sm=layerOn?strokeAt(p[0],p[1],TOUCH_R*p[2]):null;
  var dn=n?Math.hypot(PX(n.x,view,LY)-p[0],PY(n.y,view,LY)-p[1]):Infinity;
  var qn=queryNear(p[0],p[1],TOUCH_R*p[2]);
  if(qn&&qn.d<dn&&!(sm&&sm.d<qn.d)){openQuery(qn.q.id,p);return;}
  if(n&&n.query&&!(sm&&sm.d<dn)){openQuery(n.query.id,p);return;}
  if(sm&&sm.d<dn) showTip(strokeTip(sm.st),ev);
  else if(n){ if(n.returns&&n.returns.length) startReturn(n.id); showTip(nodeTip(n),ev); } /* a tapped entry that returns to earlier work also sends its waves back */
  else hideTip();
}
function strokeAt(px,py,rad){ /* the nearest drawn mark or note within rad (plate units) */
  var best=null,bd=rad;
  strokes.forEach(function(st){if(st.draft||!shownSt(st)) return;
    var P=dispPts(st)||[], d=Infinity;
    if(isNote(st)||P.length<2){if(P[0]) d=Math.hypot(PX(P[0][0],view,LY)-px,PY(P[0][1],view,LY)-py);}
    else for(var i=1;i<P.length;i++){
      var ax=PX(P[i-1][0],view,LY), ay=PY(P[i-1][1],view,LY), bx=PX(P[i][0],view,LY), by=PY(P[i][1],view,LY), dx=bx-ax, dy=by-ay, L2=dx*dx+dy*dy;
      var t=L2?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L2)):0; d=Math.min(d,Math.hypot(ax+t*dx-px,ay+t*dy-py));}
    if(d<bd){bd=d;best=st;}});
  return best?{st:best,d:bd}:null;
}
function connectTap(n,p,id,at){ /* n: a dot under the pointer; id: anything else picked (a mark, note, wash or image, here or on the writing) */
  closePop(); hideTip(); id=n?n.id:id; var tapW=TOUCH?'tap':'click';
  if(!id){connectMsg(connectA?'Now '+tapW+' a second thing – a dot, a mark, a note or an image, on the plate or the writing.':tapW.charAt(0).toUpperCase()+tapW.slice(1)+' anything – a dot, a mark, a note or an image – then something to connect it to.');return;}
  if(!connectA){connectA=id; connectMsg('From '+endName(id,true)+'. Now '+tapW+' a second thing.'); draw(); tKey=''; tdraw(); return;}
  if(connectA===id){connectA=null; connectMsg(tapW.charAt(0).toUpperCase()+tapW.slice(1)+' a first thing.'); draw(); tKey=''; tdraw(); return;}
  var a=connectA; connectA=null; tKey='';
  var A=EBY[a], B=EBY[id], st, nid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  /* two dots: a straight two-way reading, as before (it sends out ripples); anything else: a connection of its own */
  if(A&&B) st={id:nid,pts:[[A.x,A.y],[B.x,B.y]],arrows:'both',fwd:'',back:'',mine:true,draft:true,cut:cutRecord(),from:A.id,to:B.id};
  else st={id:nid,form:'link',pts:[],arrows:'both',fwd:'',back:'',note:'',mine:true,draft:true,cut:null,from:a,to:id};
  mine.push(st); rebuild(); draw();
  connectMsg('Leave words on it if you wish, then Save – or Discard.');
  if(at) at(st); else {var E=linkEnd(id)||(B?{x:B.x,y:B.y}:null); openNote(st,E&&E.surf!=='text'?[PX(E.x,view,LY),PY(E.y,view,LY)]:[PX(X0+20,view,LY),PY(10,view,LY)]);}
}
/* tapping away from the plate puts a touch tooltip away */
if(TOUCH){document.addEventListener('pointerdown',function(ev){if(!figEl.contains(ev.target)&&!tip.contains(ev.target))hideTip();});window.addEventListener('scroll',hideTip,{passive:true});}
/* The Eraser rubs (23 November 2026, Sarah-Jane's choice): hold it down and rub across your marks – every one of your
   own marks the eraser passes over is taken out at once, on the plate or the writing; other people's are left alone.
   Whole marks go, never part of one, so a line's ties to its dots stay as they were. One rub is one change: a single
   Undo brings back everything it took. Escape while rubbing puts them back. */
function rubAt(d,el){var g=el&&el.closest&&el.closest('[data-stroke],[data-tstroke]'); if(!g) return;
  var id=g.getAttribute('data-stroke')||g.getAttribute('data-tstroke'), st=findMine(id);
  if(!st){if(id) d.others++; return;}
  var gone=mine.filter(function(s){return s.id===id||(isLink(s)&&(s.from===id||s.to===id));}); /* your connections to it go with it */
  mine=mine.filter(function(s){return gone.indexOf(s)<0;}); gone.forEach(function(g){d.gone.push(g);}); rebuild(); draw();}
/* every few pixels along the path, so a quick rub doesn't jump over a thin line */
function rubMove(d,ev){var evs=ev.getCoalescedEvents?ev.getCoalescedEvents():[ev]; if(!evs.length) evs=[ev];
  evs.forEach(function(e2){var x=e2.clientX, y=e2.clientY, a=d.last||[x,y], n=Math.max(1,Math.ceil(Math.hypot(x-a[0],y-a[1])/4));
    for(var i=1;i<=n;i++) rubAt(d,document.elementFromPoint(a[0]+(x-a[0])*i/n,a[1]+(y-a[1])*i/n));
    d.last=[x,y];});}
function rubEnd(d){
  if(d.gone.length){commit(d.prev); setStatus(d.gone.length===1?'Mark rubbed out – Undo brings it back.':d.gone.length+' marks rubbed out – Undo brings them back.');}
  else if(d.others) setStatus('Only the person who drew a mark can erase it.');}
function rubCancel(d){if(d.gone.length){mine=mine.concat(d.gone); rebuild(); draw();}}
function onDown(ev){
  if(ev.button!==0&&ev.pointerType==='mouse') return;
  var p=svgPoint(ev); closePop();
  var ln=ev.target.closest&&ev.target.closest('[data-lane]'); if(ln){ev.preventDefault(); toggleStrand(ln.getAttribute('data-lane')); return;} /* a thinker's name switches it off and on */
  if(ev.target.getAttribute&&ev.target.getAttribute('data-scrub')){
    /* an image or book marker under the year line's handle (at Now, 2026) opens, rather than the year moving (17 December 2026) */
    var uim=imageAt(p[0],p[1],8*(p[2]||1));
    if(uim){ev.preventDefault(); setTimeout(function(){openImageView(uim,figEl.querySelector('[data-image="'+uim.id+'"]'));},0); return;} /* after the press has finished closing other boxes */
    ev.preventDefault(); capture(ev); hideTip(); playing=false; playMk=null; drag={kind:'scrub',t0:animT}; scrubTo(p[0]); return;
  }
  var sid=ev.target.getAttribute&&ev.target.getAttribute('data-stroke');
  /* Connect works with a mouse or stylus too: click one entry, then another */
  if(tool==='connect'){connectTap(nodeAt(p[0],p[1],14*p[2]),p,pickUnder(ev,'data-stroke'),null);return;}
  if(tool==='erase'){ev.preventDefault(); capture(ev); hideTip(); drag={kind:'erase',prev:snap(),gone:[],others:0,last:[ev.clientX,ev.clientY]}; rubAt(drag,ev.target); return;}
  if(tool==='note'){
    if(sid){var st=findStroke(sid);openNote(st,p);return;}
    if(!inPlot(p)) return;
    var nn={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),form:'note',pts:[toData(p[0],p[1])].map(function(q){return [Math.round(q[0]*1000)/1000,Math.round(q[1]*1000)/1000];}),arrows:'none',fwd:'',back:'',note:'',mine:true,draft:true,cut:cutRecord()};
    var nAt=nearestNode(p[0],p[1],view,LY); if(nAt) nn.from=nAt.id; /* a note placed on or beside a dot belongs to it (20 November 2026) */
    mine.push(nn); rebuild(); draw(); openNote(nn,p); return;
  }
  if(tool==='move'){
    if(!sid) return;
    var ms=findMine(sid);
    if(!ms){setStatus('Only the person who made a mark can move it.');return;}
    if(isWonder(ms)){setStatus('A wondering mark lies along its strand. To change it, erase it and lay it again.');return;}
    if((ms.from||ms.to)&&!isNote(ms)){setStatus('This mark is attached to entries, so it stays with them. To move it, detach it first (Note, then “Detach from nodes”).');return;}
    ev.preventDefault(); capture(ev); hideTip();
    if(isLink(ms)) return; drag={kind:'move',id:sid,st:ms,start:toData(p[0],p[1]),orig:ms.pts.map(function(q){return q.slice();}),prev:snap(),moved:false};
    return;
  }
  if(!inPlot(p)) return;
  var rad=(ev.pointerType==='touch'?TOUCH_R:12)*p[2];
  if(tool==='query'){hideTip();proposeAt(p,rad);return;}
  if(tool==='wonder'){
    if(!inPlot(p)) return; ev.preventDefault(); capture(ev); hideTip();
    var wl=document.createElementNS('http://www.w3.org/2000/svg','path'); wl.setAttribute('fill','none'); wl.setAttribute('stroke',HAND); wl.setAttribute('stroke-opacity',String(WASH_OP)); wl.setAttribute('stroke-width',String(BRUSH_W)); wl.setAttribute('stroke-linecap','round'); wl.setAttribute('stroke-linejoin','round');
    var wg=figEl.querySelector('#penlive'); wg&&wg.appendChild(wl);
    drag={kind:'wonder',free:true,pts:[toData(p[0],p[1])],d:'M'+f2(p[0])+' '+f2(p[1]),len:0,live:wl}; wl.setAttribute('d',drag.d); return;
  }
  if(tool==='hand'){var qid=ev.target.getAttribute&&ev.target.getAttribute('data-query'), nid0=ev.target.getAttribute&&ev.target.getAttribute('data-node');
    if(qid){openQuery(qid,p);return;}
    if(nid0&&EBY[nid0]&&EBY[nid0].query){openQuery(nid0,p);return;}}
  if(tool==='pen'){
    ev.preventDefault(); capture(ev); hideTip();
    var live=document.createElementNS('http://www.w3.org/2000/svg','path');
    live.setAttribute('fill','none');live.setAttribute('stroke',HAND);live.setAttribute('stroke-width',PEN_W);live.setAttribute('stroke-linecap','round');live.setAttribute('stroke-linejoin','round');
    var g=figEl.querySelector('#penlive'); g&&g.appendChild(live);
    drag={kind:'pen',pts:[toData(p[0],p[1])],live:live,d:'M'+f2(p[0])+' '+f2(p[1]),sx:p[0],sy:p[1],len:0,sid:sid,qid:ev.target.getAttribute&&ev.target.getAttribute('data-query'),nid:ev.target.getAttribute&&ev.target.getAttribute('data-node'),iid:ev.target.closest&&ev.target.closest('[data-image]')?ev.target.closest('[data-image]').getAttribute('data-image'):null};
  } else if(tool==='hand'){
    capture(ev);
    if(!LONG&&!PHONE&&(ev.shiftKey||offFront()||turnAuto)){turnAuto=false;turnEase=null;syncTurn();hideTip();drag={kind:'turn',sx:ev.clientX,th0:theta};}
    else drag={kind:'pan',sx:p[0],sy:p[1],x0:view.x0,y0:view.y0,moved:false,sid:sid,nid:ev.target.getAttribute&&ev.target.getAttribute('data-node'),iid:ev.target.closest&&ev.target.closest('[data-image]')?ev.target.closest('[data-image]').getAttribute('data-image'):null};
  }
}
figEl.addEventListener('pointermove',function(ev){
  if(drag&&ev.pointerType==='mouse'&&ev.buttons===0){endDrag(ev);return;} /* the button was let go where we could not hear it: end the drag now */
  if(drag&&drag.kind==='pen'){
    var evs=ev.getCoalescedEvents?ev.getCoalescedEvents():[ev]; if(!evs.length) evs=[ev];
    showCatch(svgPoint(ev));
    evs.forEach(function(e2){var p=svgPoint(e2);var q=toData(p[0],p[1]);var last=drag.pts[drag.pts.length-1];
      if(Math.hypot((q[0]-last[0])*view.k,(q[1]-last[1])*view.k)<0.8) return;
      drag.len+=Math.hypot((q[0]-last[0])*view.k,(q[1]-last[1])*view.k)/(p[2]||1); drag.pts.push(q);drag.d+='L'+f2(p[0])+' '+f2(p[1]);});
    drag.live.setAttribute('d',drag.d); return;
  }
  if(drag&&drag.kind==='erase'){rubMove(drag,ev);return;}
  if(drag&&drag.kind==='scrub'){scrubTo(svgPoint(ev)[0]);return;}
  if(drag&&drag.kind==='wonder'&&drag.free){var wevs=ev.getCoalescedEvents?ev.getCoalescedEvents():[ev]; if(!wevs.length) wevs=[ev];
    wevs.forEach(function(e2){var p=svgPoint(e2), q=toData(p[0],p[1]), last=drag.pts[drag.pts.length-1], dd=Math.hypot((q[0]-last[0])*view.k,(q[1]-last[1])*view.k);
      if(dd<0.8) return; drag.len+=dd/(p[2]||1); drag.pts.push(q); drag.d+='L'+f2(p[0])+' '+f2(p[1]);});
    drag.live.setAttribute('d',drag.d); return;}
  if(drag&&drag.kind==='wonder'){var pw=svgPoint(ev); drag.b=Math.max(X0,Math.min(YEAR_END,toData(pw[0],pw[1])[0])); wonderLive(); return;}
  if(drag&&drag.kind==='move'){
    var pm=svgPoint(ev); if(isNote(drag.st)) showCatch(pm); var q=toData(pm[0],pm[1]), dx=q[0]-drag.start[0], dy=q[1]-drag.start[1];
    /* keep the whole mark inside the figure */
    var xs=drag.orig.map(function(a){return a[0];}), ys=drag.orig.map(function(a){return a[1];});
    dx=Math.max(X0-Math.min.apply(null,xs),Math.min(X1-Math.max.apply(null,xs),dx));
    dy=Math.max(-Math.min.apply(null,ys),Math.min(H-Math.max.apply(null,ys),dy));
    if(Math.hypot(dx*view.k,dy*view.k)>1) drag.moved=true;
    drag.st.pts=drag.orig.map(function(a){return [a[0]+dx,a[1]+dy];}); req(); return;
  }
  if(drag&&drag.kind==='turn'){theta=drag.th0+(ev.clientX-drag.sx)*0.35;syncTurn();applyTurn();return;}
  if(drag&&drag.kind==='pan'){
    var p2=svgPoint(ev); var dx=p2[0]-drag.sx, dy=p2[1]-drag.sy; if(Math.abs(dx)+Math.abs(dy)>2) drag.moved=true;
    view.x0=drag.x0-dx/view.k; view.y0=drag.y0-dy/view.k; clampView(view,LY); hideTip(); req(); return;
  }
  if(tool==='query'&&ev.pointerType!=='touch'){qPreview(svgPoint(ev));return;}
  if((tool==='pen'||tool==='note')&&ev.pointerType!=='touch') showCatch(svgPoint(ev)); /* where a line or a note would catch */
  if(ev.pointerType==='touch') return; /* no hover on a touch screen: a tap reads instead */
  var t=ev.target;
  /* the playhead handle sits above the marks: look beneath it for a mark to read */
  if(t.getAttribute&&t.getAttribute('data-scrub')&&document.elementsFromPoint){
    var under=document.elementsFromPoint(ev.clientX,ev.clientY);
    for(var ui=0;ui<under.length;ui++){var u=under[ui];if(u.getAttribute&&(u.getAttribute('data-node')||u.getAttribute('data-stroke')||u.getAttribute('data-query')||(u.closest&&u.closest('[data-image]')))){t=u;break;}}
  }
  var imk=t.closest&&t.closest('[data-image]'); if(imk&&IBY[imk.getAttribute('data-image')]){showImage(IBY[imk.getAttribute('data-image')],ev);return;}
  if(t.getAttribute&&t.getAttribute('data-scrub')){var sp=svgPoint(ev), sim=imageAt(sp[0],sp[1],8*(sp[2]||1)); if(sim){showImage(sim,ev);return;}} /* a marker under the year handle (at Now) */
  var nid=t.getAttribute&&t.getAttribute('data-node'), sid=t.getAttribute&&t.getAttribute('data-stroke');
  var qid=t.getAttribute&&t.getAttribute('data-query');
  if(qid&&qById(qid)) showTip(queryTip(qById(qid)),ev);
  else if(nid&&EBY[nid]) showTip(nodeTip(EBY[nid]),ev);
  else if(sid){var st=findStroke(sid);var h=st&&strokeTip(st);if(h)showTip(h,ev);else hideTip();}
  else hideTip();
});
function wonderLive(){var d=drag; if(!d||!d.live) return; var a=PX(Math.min(d.a,d.b),view,LY), b=PX(Math.max(d.a,d.b),view,LY); d.live.setAttribute('x',f2(a)); d.live.setAttribute('width',f2(Math.max(1,b-a)));}
function scrubTo(px){var yr=view.x0+(px-LY.plotL)/view.k;animT=Math.min(YEAR_END,Math.max(1879,yr));syncPlay();req();}
var HP='<input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">';
var PUBLIC_LINE='<p class="hint">Your mark and the name you give appear publicly on the figure. <a href="'+PRIVACY_URL+'" target="_blank" rel="noopener">Privacy notice</a></p>';
function byField(v){return '<label class="nl" for="nby">Sign it? (a pseudonym is fine – or leave blank)</label><input id="nby" name="by" maxlength="60" class="txt" value="'+esc(v||'')+'"><p class="err" role="alert"></p>';}
function endDrag(ev){
  if(!drag) return; var d=drag; drag=null; ev=ev||{};
  try{figEl.releasePointerCapture(ev.pointerId!=null?ev.pointerId:dragPid);}catch(e){}
  if(d.kind==='erase'){rubEnd(d); return;}
  if(d.kind==='move'){
    if(pendingDraw){pendingDraw=false;buildData();}
    if(d.moved){d.st.pts=d.st.pts.map(function(q){return [Math.round(q[0]*1000)/1000,Math.round(q[1]*1000)/1000];});
      if(isNote(d.st)){var mn=nearestNode(PX(d.st.pts[0][0],view,LY),PY(d.st.pts[0][1],view,LY),view,LY), was=d.st.from; if(mn) d.st.from=mn.id; else delete d.st.from; /* dropped on a dot: attached to it; away from any: free */
        setStatus(mn?(was===mn.id?'Note moved – still on ':'Note attached to ')+mn.strand+' '+mn.year:(was?'Note detached – it stands on its own':'Note moved'));}
      commit(d.prev);}
    else d.st.pts=d.orig;
    draw(); return;
  }
  /* a click on a mark (no drag) opens it, so the links in its notes can be followed */
  if(d.kind==='pan'&&!d.moved&&d.sid){var cs=findStroke(d.sid); if(cs){hideTip(); openNote(cs,[d.sx,d.sy]);} return;}
  if(d.kind==='pan'&&!d.moved&&d.iid&&IBY[d.iid]){openImageView(IBY[d.iid]); return;}
  if(d.kind==='pan'&&!d.moved&&d.nid&&startReturn(d.nid)) return;
  if(d.kind==='wonder'&&d.free){if(d.live&&d.live.remove) d.live.remove();
    var wp=d.pts.filter(onPlate).map(function(q){return [Math.round(q[0]*1000)/1000,Math.round(q[1]*1000)/1000];});
    if(wp.length<2||d.len<15){draw(); setStatus('Brush across the plate to lay a wash – anywhere, any direction.'); return;}
    var fst={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),form:'wonder',free:true,pts:wp,arrows:'none',fwd:'',back:'',note:'',mine:true,draft:true,cut:cutRecord()};
    var lq=wp[wp.length-1]; mine.push(fst); rebuild(); draw(); openNote(fst,[PX(lq[0],view,LY),PY(lq[1],view,LY)]); return;}
  if(d.kind==='wonder'){
    var lo=Math.min(d.a,d.b), hi=Math.max(d.a,d.b);
    if((hi-lo)*view.k<4){draw();setStatus('Drag along the strand to cover a span of years.');return;}
    var wst={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),form:'wonder',strand:d.strand,pts:[[Math.round(lo*100)/100,0],[Math.round(hi*100)/100,0]],arrows:'none',fwd:'',back:'',note:'',mine:true,draft:true,cut:cutRecord()};
    mine.push(wst); rebuild(); draw(); openNote(wst,[PX(hi,view,LY),PY(SBY[d.strand].lane,view,LY)]); return;
  }
  if(d.kind==='pen'){
    /* under 15 screen pixels is a click or a wobble, not a line: it reads what is under it and nothing is saved */
    if(d.pts.length<2||d.len<15){draw(); if(d.iid&&IBY[d.iid]){openImageView(IBY[d.iid]); return;}
      if(ev&&ev.pointerType==='touch'&&ev.clientX!=null){touchTap(ev);return;}
      if(d.sid){var ts=findStroke(d.sid); if(ts){hideTip(); openNote(ts,[d.sx,d.sy]);}} else if(d.qid) openQuery(d.qid,[d.sx,d.sy]); else if(d.nid&&EBY[d.nid]&&EBY[d.nid].query) openQuery(d.nid,[d.sx,d.sy]); else if(d.nid) startReturn(d.nid);
      return;}
    var prev=snap();
    /* a line stops at the plate's edge: what was drawn beyond it is not kept */
    var cut=0; while(cut<d.pts.length&&onPlate(d.pts[cut])) cut++;
    if(cut<d.pts.length){d.pts=d.pts.slice(0,cut); if(d.pts.length<2){draw(); setStatus('Lines stay on the plate – start and end inside it.'); return;} d.clipped=1;}
    var st={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),pts:d.pts.map(function(q){return [Math.round(q[0]*1000)/1000,Math.round(q[1]*1000)/1000];}),arrows:arrowNew,fwd:'',back:'',mine:true,cut:cutRecord()};
    var a=st.pts[0], b=st.pts[st.pts.length-1];
    var na=nearestNode(PX(a[0],view,LY),PY(a[1],view,LY),view,LY), nb=nearestNode(PX(b[0],view,LY),PY(b[1],view,LY),view,LY);
    if(na===nb&&na&&st.pts.length>2){ var da=Math.hypot(PX(na.x,view,LY)-PX(a[0],view,LY),PY(na.y,view,LY)-PY(a[1],view,LY)), db=Math.hypot(PX(na.x,view,LY)-PX(b[0],view,LY),PY(na.y,view,LY)-PY(b[1],view,LY)); if(da<db) nb=null; else na=null; }
    st.by=drawnBy||'Anonymous'; visitIds[st.id]=1;
    if(na||nb) applyAttach(st,{from:na&&na.id,to:nb&&nb.id});
    /* say what the line joined, so a line that missed an entry at one end is noticed at once */
    var nm=function(e){return e.strand+' '+e.year;};
    afterSyncNote=na&&nb?' – joining '+nm(na)+' and '+nm(nb)+'. Click the line to add words.'
      :(na||nb)?' – joined to '+nm(na||nb)+' only; the other end is free. To join two entries, start and end the line on their dots.'
      :' – not joined to any entry.';
    if(d.clipped) afterSyncNote+=' Only the part on the plate is kept – lines stay on the plate.';
    mine.push(st); commit(prev); return;
    /* Ask before saving: attach to nodes, and/or the name to save it under. */
    st.draft=true; mine.push(st); rebuild(); draw();
    var html=(na||nb)
      ?'<p>Attach this mark?</p>'+(na?'<p>Start → <i class="ser">'+esc(shortName(na))+'</i></p>':'')+(nb?'<p>End → <i class="ser">'+esc(shortName(nb))+'</i></p>':'')
      :'<p>Save this mark to the figure?</p>';
    html+=byField(drawnBy)+HP+'<div class="row">'+((na||nb)?'<button data-act="savedraft" data-attach="1">Attach and save</button><button data-act="savedraft">Save unattached</button>':'<button data-act="savedraft">Save</button>')+'<button data-act="cancel">Discard</button></div>'+PUBLIC_LINE;
    openPop(PX(b[0],view,LY)+10,PY(b[1],view,LY)+10,html,{id:st.id,draft:true,from:na&&na.id,to:nb&&nb.id});
  }
  if(pendingDraw){pendingDraw=false;relayout();}
}
figEl.addEventListener('pointerup',endDrag); figEl.addEventListener('pointercancel',endDrag);
/* ---------- every drag ends, however the pointer goes (November 2026) ----------
   A drag – the year cursor, Pen, Wonder, Move, Hand – used to end only when the plate itself heard the release.
   A release outside the plate, the window or the iframe, a lost pointer capture, or switching tab left it running,
   and the year cursor then followed the mouse with no button held. Now a release anywhere, the browser cancelling
   or losing the pointer, the window losing focus, choosing a tool, or a move with no button held all end it as a
   release would; Escape cancels it and puts things back as they were. The writing's page is treated the same way. */
function cancelDrag(){
  if(drag){var d=drag; drag=null; try{figEl.releasePointerCapture(dragPid);}catch(e){}
    if(d.live&&d.live.remove) d.live.remove();
    if(d.kind==='scrub'&&d.t0!=null){animT=d.t0; syncPlay();}
    if(d.kind==='move') d.st.pts=d.orig;
    if(d.kind==='erase') rubCancel(d);
    if(d.kind==='pan'){view.x0=d.x0; view.y0=d.y0;}
    if(d.kind==='turn'){theta=d.th0; syncTurn(); applyTurn();}
    if(pendingDraw){pendingDraw=false; relayout();} else draw();}
  tCancel();
}
function tCancel(){if(!tdrag) return; var t=tdrag; tdrag=null; try{tsvg.releasePointerCapture(tPid);}catch(e){}
  if(t.live) t.live.remove(); if(t.kind==='erase') rubCancel(t); if(t.kind==='move'){t.st.pts=t.orig; tKey=''; tdraw();}}
function endAllDrags(ev){if(drag) endDrag(ev); if(tdrag) tUp(ev||{});}
function endAllQuiet(){endAllDrags({});}
window.addEventListener('pointerup',endAllDrags);
window.addEventListener('pointercancel',function(ev){if(drag) endDrag(ev); tCancel();}); /* on the writing a cancelled stroke is dropped, as before */
window.addEventListener('pointermove',function(ev){if((drag||tdrag)&&ev.pointerType==='mouse'&&ev.buttons===0) endAllDrags(ev);});
figEl.addEventListener('lostpointercapture',function(ev){if(drag&&ev.pointerId===dragPid) endDrag(ev);});
window.addEventListener('blur',endAllQuiet);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden') endAllQuiet();});
window.addEventListener('contextmenu',function(){if(drag||tdrag) endAllQuiet();});
figEl.addEventListener('dragstart',function(ev){ev.preventDefault();}); /* no browser drag of an image or text mid-mark */
figEl.addEventListener('pointerleave',function(ev){if(ev.pointerType==='touch')return; qPreview(null); /* a lifted finger 'leaves' at once: keep its box open */ if(!drag)hideTip();});
figEl.addEventListener('wheel',function(ev){
  if(!(ev.ctrlKey||ev.metaKey)) return; ev.preventDefault(); var p=svgPoint(ev); if(!inPlot(p)) return;
  zoomAt(p[0],p[1],Math.exp(-ev.deltaY*0.0022));
},{passive:false});
function openNote(st,p){
  if(!st) return;
  if(!st.mine){
    openPop(p[0]+8,p[1]+8,strokeTip(st)+'<p class="hint">'+(isNote(st)?'Written':'Drawn')+' by '+esc(st.by||'someone else')+'. Only the person who made it can change it.</p><div class="row"><button data-act="cancel">Close</button></div>',null);
    return;
  }
  if(isLink(st)){var am0=arrowsOf(st), a0=endName(st.from,true), b0=endName(st.to,true);
    var lh2='<p>A connection between <b>'+esc(endName(st.from))+'</b> and <b>'+esc(endName(st.to))+'</b>. Leave words on it in either direction if you wish – or none.</p>'+
      '<label class="nl" for="nfwd">'+esc(a0)+' → '+esc(b0)+'</label><textarea id="nfwd" name="fwd" maxlength="400" placeholder="Optional">'+esc(st.fwd||'')+'</textarea>'+
      '<label class="nl" for="nback">'+esc(b0)+' → '+esc(a0)+'</label><textarea id="nback" name="back" maxlength="400" placeholder="Optional">'+esc(st.back||'')+'</textarea>'+
      byField(st.by||drawnBy)+
      '<div class="row">'+['both','end','none'].map(function(k){return '<label><input type="radio" name="arrows" value="'+k+'"'+(am0===k?' checked':'')+'> '+{both:'Arrows both ends',end:'End only',none:'None'}[k]+'</label>';}).join(' ')+'</div>'+HP+
      '<div class="row"><button data-act="savenote">Save</button>'+(st.draft?'<button data-act="cancel">Discard</button>':'<button data-act="delstroke" title="Or press the Delete key">Delete connection</button><button data-act="cancel">Cancel</button>')+'</div>'+
      '<p class="hint">Your connection and the name you give appear publicly on the figure. <a href="'+PRIVACY_URL+'" target="_blank" rel="noopener">Privacy notice</a></p>';
    openPop(p[0]+8,p[1]+8,lh2,{id:st.id,draft:!!st.draft}); return;}
  var f=st.from&&EBY[st.from], t=st.to&&EBY[st.to];
  var A=f?shortName(f):'the start of this mark', B=t?shortName(t):'the end of this mark', At=f?titleYear(f):'the start of this mark', Bt=t?titleYear(t):'the end of this mark', a=f?f.strand+' '+f.year:'Free start', b=t?t.strand+' '+t.year:'Free end', am=arrowsOf(st);
  var oneEnd=!isNote(st)&&!isWonder(st)&&!!(f||t)&&!(f&&t);
  if(isNote(st)||(!(f&&t)&&!st.fwd&&!st.back)){
    /* a free-standing note, or a mark joined at one end or none: one plain note, since there are no two entries to read between */
    var W_=isWonder(st);
    var nh=(isText(st)&&W_&&st.draft?'<p>Save this wash over the words? A note is optional.</p>':'')+(oneEnd?'<p>This line is joined to <i class="ser">'+esc(titleYear(f||t))+'</i> at one end only; the other end is free. To make a two-way reading, draw a line that starts and ends on two entries’ dots, or use Connect.</p>':'')+(st.draft&&!(isText(st)&&W_)?(W_?'<p>Save this wondering mark? It marks a gap, not a reading, and sends out no ripples. A note is optional.</p>':'<p>Place a note here?</p>'):'')+
      (isNote(st)&&f?'<p class="hint">On <i class="ser">'+esc(titleYear(f))+'</i> – a thin red line ties this note to its dot.</p>':'')+
      (isNote(st)&&f&&!st.draft?'<div class="row"><label><input type="checkbox" name="detach"> Detach from this dot</label></div>':'')+
      '<label class="nl" for="nnote">Note'+(isNote(st)?' (required)':' (optional)')+'</label><textarea id="nnote" name="legacy" maxlength="400" placeholder="'+(isNote(st)?'Write your note here':'Optional')+'">'+esc(st.note||'')+'</textarea>'+
      byField(st.by||drawnBy)+
      (isNote(st)||W_?'':'<div class="row">'+['both','end','none'].map(function(k){return '<label><input type="radio" name="arrows" value="'+k+'"'+(am===k?' checked':'')+'> '+{both:'Arrows both ends',end:'End only',none:'None'}[k]+'</label>';}).join(' ')+'</div>')+HP+
      '<div class="row"><button data-act="savenote">Save</button>'+(st.draft?'<button data-act="cancel">Discard</button>':'<button data-act="delstroke" title="Or press the Delete key">Delete '+(isNote(st)?'note':W_?'wondering mark':'mark')+'</button><button data-act="cancel">Cancel</button>')+'</div>'+
      (isNote(st)||W_||oneEnd||isText(st)?'':'<p class="hint">Not attached to any entry. Draw from one entry to another to make a two-way reading.</p>')+
      '<p class="hint">Your '+(isNote(st)?'note':'mark')+' and the name you give appear publicly on the figure. <a href="'+PRIVACY_URL+'" target="_blank" rel="noopener">Privacy notice</a></p>';
    openPop(p[0]+8,p[1]+8,nh,{id:st.id,draft:!!st.draft});
    return;
  }
  /* the connection is simply listed, each way; any words are the visitor's own, and none are required */
  var ttl=function(e,fb){return e?esc(entryTitle(e))+' ('+e.year+')':fb;}, conn=function(x,y,fx,fy){return '<p class="q">'+ttl(x,fx)+' → '+ttl(y,fy)+'</p>';};
  var html='<p>A two-way connection. Leave words on it in either direction if you wish – or none.</p>'+
    '<label class="nl" for="nfwd">'+esc(a)+' → '+esc(b)+'</label>'+conn(f,t,'the free start','the free end')+'<textarea id="nfwd" name="fwd" maxlength="400" placeholder="Optional">'+esc(st.fwd||'')+'</textarea>'+
    '<label class="nl" for="nback">'+esc(b)+' → '+esc(a)+'</label>'+conn(t,f,'the free end','the free start')+'<textarea id="nback" name="back" maxlength="400" placeholder="Optional">'+esc(st.back||'')+'</textarea>'+
    (st.note?'<label class="nl">Earlier note</label><textarea name="legacy" maxlength="400">'+esc(st.note)+'</textarea>':'')+
    byField(st.by||drawnBy)+
    '<div class="row">'+['both','end','none'].map(function(k){return '<label><input type="radio" name="arrows" value="'+k+'"'+(am===k?' checked':'')+'> '+{both:'Arrows both ends',end:'End only',none:'None'}[k]+'</label>';}).join(' ')+'</div>'+
    ((f||t)&&!st.draft?'<div class="row"><label><input type="checkbox" name="detach"> Detach from nodes</label></div>':'')+HP+
    '<div class="row"><button data-act="savenote">Save</button>'+(st.draft?'<button data-act="cancel">Discard</button>':'<button data-act="delstroke" title="Or press the Delete key">Delete mark</button><button data-act="cancel">Cancel</button>')+'</div>'+PUBLIC_LINE;
  openPop(p[0]+8,p[1]+8,html,{id:st.id,draft:!!st.draft});
}
/* ---------- shared saving ---------- */
var statusEl=document.getElementById('status'), pendingDraw=false;
function setStatus(t,kind){if(kind!=='count') flashP(t);statusEl.textContent=t;statusEl.setAttribute('data-kind',kind||'');var fs=document.getElementById('fstatus');if(fs){fs.textContent=t;fs.setAttribute('data-kind',kind||'');}}

/* The ownership token: the one thing kept in this browser. It lets the visitor edit and delete
   their own marks; the server stores only its hash. */
function newToken(){var b=new Uint8Array(32);crypto.getRandomValues(b);var s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
var TOKEN=null, tokenKept=true;
try{TOKEN=localStorage.getItem(OWNER_KEY);}catch(e){}
if(!TOKEN||!/^[A-Za-z0-9_-]{32,128}$/.test(TOKEN)){TOKEN=newToken();try{localStorage.setItem(OWNER_KEY,TOKEN);if(localStorage.getItem(OWNER_KEY)!==TOKEN)tokenKept=false;}catch(e){tokenKept=false;}}

function api(method,path,body){
  return fetch(API+(path||''),{method:method,cache:'no-store',credentials:'omit',
    headers:{'content-type':'application/json','x-owner-token':TOKEN},body:body?JSON.stringify(body):undefined})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){j=j||{};j.status=r.status;j.ok=r.ok&&j.ok!==false;return j;});});
}
function markData(st){if(isLink(st)) return {form:'link',pts:[],arrows:arrowsOf(st),fwd:st.fwd||'',back:st.back||'',note:st.note||'',from:st.from||null,to:st.to||null,cut:null};
  return {surface:isText(st)?'text':undefined,page:isText(st)&&st.page==='phone'?'phone':undefined,form:isNote(st)?'note':(isWonder(st)?'wonder':'line'),free:isFreeW(st)||undefined,strand:st.strand||null,pts:st.pts,arrows:arrowsOf(st),fwd:st.fwd||'',back:st.back||'',note:st.note||'',from:st.from||null,to:st.to||null,cut:st.cut||null};}
function sig(st){return JSON.stringify([st.by||'',markData(st)]);}
function fromRecord(r){
  var d=r.data||{};
  var st={id:r.id,form:d.form==='note'||d.form==='wonder'||d.form==='link'?d.form:undefined,strand:d.strand||undefined,pts:(d.pts||[]).map(function(p){return [+p[0],+p[1]];}),arrows:d.arrows||'both',fwd:d.fwd||'',back:d.back||'',note:d.note||'',by:r.author||'',mine:!!r.mine,cut:d.cut||null,created:r.created,updated:r.updated};
  if(d.surface==='text'){st.surface='text'; if(d.page==='phone') st.page='phone';}
  if(d.form==='wonder'&&d.free) st.free=true;
  if(d.from) st.from=d.from;
  if(d.to) st.to=d.to;
  return st;
}
var synced={};        /* id → signature of own marks as the server last confirmed them */
var serverDeleted={}; /* own marks soft-deleted on the server (so undo restores rather than re-creates) */
var syncing=false, syncAgain=false, afterSyncNote='';
function pendingOps(){
  var ops=[], cur={};
  mine.forEach(function(st){if(st.draft)return;cur[st.id]=1;
    if(!(st.id in synced)) ops.push({t:serverDeleted[st.id]?'restore':'create',st:st});
    else if(synced[st.id]!==sig(st)) ops.push({t:'update',st:st});});
  Object.keys(synced).forEach(function(id){if(!cur[id]) ops.push({t:'delete',id:id});});
  return ops;
}
function sendOp(op){
  if(op.t==='delete') return api('DELETE','/mark/'+encodeURIComponent(op.id));
  var body={author:op.st.by,data:markData(op.st),hp:op.st.hp||''};
  if(op.t==='create'){body.kind='mark';body.id=op.st.id;
    return api('POST','',body).then(function(j){
      if(j.status===409){delete body.kind;delete body.id;body.deleted=false;return api('PUT','/mark/'+encodeURIComponent(op.st.id),body);}
      return j;});}
  body.deleted=false;
  return api('PUT','/mark/'+encodeURIComponent(op.st.id),body);
}
/* Sends this visitor's changes to the figure, one at a time, and reports truthfully what happened. */
function sync(){
  if(syncing){syncAgain=true;return;}
  var ops=pendingOps(); if(!ops.length) return;
  if(!tokenKept&&!sync.warned){sync.warned=true;}
  syncing=true; setStatus('Saving…','busy');
  var failed=null, done=0;
  (function next(){
    if(!ops.length){
      syncing=false;
      if(failed) setStatus('Not saved – '+failed,'err');
      else setStatus((done>1?'All '+done+' changes saved to the figure':'Saved to the figure')+afterSyncNote,'ok');
      afterSyncNote='';
      if(syncAgain){syncAgain=false;sync();}
      return;
    }
    var op=ops.shift();
    sendOp(op).then(function(j){
      if(j.ok||(op.t==='delete'&&j.status===404)){
        done++; saveGen++;
        if(op.t==='delete'){delete synced[op.id];serverDeleted[op.id]=1;}
        else{if(op.t==='create'){visitIds[op.st.id]=1; showSaved(); countOnce('mark');} synced[op.st.id]=sig(op.st);delete serverDeleted[op.st.id];delete op.st.hp;if(j.record&&j.record.updated)op.st.updated=j.record.updated;if(j.record&&j.record.created)op.st.created=j.record.created;}
      } else failed=(j.error||('the server answered '+j.status)).replace(/\.$/,'')+'.';
      next();
    },function(){failed='no connection. Your change is kept on this page until you leave it, and will be retried.';ops=[];next();});
  })();
}

/* Fetch everyone's marks. Runs on load, when the page regains focus, and once a minute while visible. */
var lastPoll=0, polling=false, loadedOnce=false, lastKey='', saveGen=0; /* saveGen: counts saves, so a refresh that began before a save never undoes it */
function byCreated(a,b){return (a.created||'')<(b.created||'')?-1:(a.created||'')>(b.created||'')?1:0;}
function poll(force){
  if(polling||(!force&&Date.now()-lastPoll<5000)) return;
  polling=true; lastPoll=Date.now(); var gen=saveGen;
  api('GET','').then(function(j){
    polling=false;
    if(!j.ok){setStatus(loadedOnce?'Could not refresh – showing marks as last loaded':'Could not load the shared marks – '+(j.error||'server error'),'err');return;}
    loadedOnce=true; applyServer(j,gen!==saveGen);
    /* a plain count (never overwrites a save report or an error) – kept current on every refresh */
    var info=statusEl.getAttribute('data-kind')||'';
    if(!statusEl.textContent||info===''||info==='count'||(info==='err'&&!syncing&&!pendingOps().length)){
      var n=strokes.filter(function(s){return !s.draft;}).length;
      setStatus(n?n+' mark'+(n>1?'s':'')+' on the figure':'No marks yet','count');
    }
    if(pendingOps().length) sync();
  },function(){polling=false;setStatus(loadedOnce?'Offline – showing marks as last loaded':'Could not reach the figure – no shared marks shown','err');});
}
function applyServer(j,stale){
  var list=j.records||[], o=[], my=[], ents=[], qs=[], rs=[];
  ACCEPTED=j.accepted&&typeof j.accepted==='object'?j.accepted:{}; DECISIONS=Array.isArray(j.decisions)?j.decisions:[];
  list.forEach(function(r){
    if(r.kind==='entry'){if(!r.deleted&&!r.hidden) ents.push(r);return;}
    if(r.kind==='query'){if(!r.deleted&&!r.hidden&&r.data) qs.push(r);return;}
    if(r.kind==='reply'){if(!r.deleted&&!r.hidden&&r.data) rs.push(r);return;}
    if(r.kind!=='mark'||r.deleted||r.hidden) return;
    var st=fromRecord(r); (st.mine?my:o).push(st);
  });
  others=o.sort(byCreated); contrib=ents; queries=qs; replies=rs;
  if(!stale&&!syncing&&!pendingOps().length){
    /* nothing of ours waiting to be saved: take the server's copy (an admin may have hidden or erased one) */
    var drafts=mine.filter(function(s){return s.draft;});
    mine=my.sort(byCreated).concat(drafts);
    synced={}; my.forEach(function(st){synced[st.id]=sig(st);});
  }
  rebuild();
  var key=JSON.stringify(strokes.map(function(s){return [s.id,s.updated||''];}))+'|'+JSON.stringify(contrib.map(function(r){return [r.id,r.updated];}))+'|'+JSON.stringify(queries.concat(replies).map(function(r){return [r.id,r.updated];}))+'|'+JSON.stringify(ACCEPTED);
  syncOthers(); if(key!==lastKey){lastKey=key; if(drag) pendingDraw=true; else {hideTip();relayout();} refreshPanel();}
}
function startSync(){
  if(!tokenKept) (document.querySelector('.share')||document.getElementById('hintline')).insertAdjacentHTML('afterbegin','<b>This browser is blocking storage, so after you leave this page you won’t be able to edit the marks you draw now.</b> ');
  poll(true);
  setInterval(function(){if(document.visibilityState==='visible') poll();},POLL_MS);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible') poll();});
  window.addEventListener('focus',function(){poll();});
  window.addEventListener('online',function(){sync();poll(true);});
  window.addEventListener('beforeunload',function(e){if(syncing||pendingOps().length){e.preventDefault();e.returnValue='';}});
}

/* ---------- archive (Import / Export JSON) ---------- */
function payload(){
  return {format:'interference-figure-pen-layer',version:2,saved:new Date().toISOString(),
    view:MARKS==='all'?'everyone’s marks':MARKS==='mine'?'showing your marks only (made in this browser); this file still holds every mark':'showing no marks; this file still holds every mark',
    cut:cutRecord(),cutInWords:cutLineWords(),text:pageText(),show:SHOW,
    axis:{x:'year (CE), '+X0+'–'+X1,y:'plot units, 0 (top) – '+H+' (bottom); one unit = one year at the figure’s fixed aspect'},
    lanes:STRANDS.map(function(s){return {strand:s.name,y:Math.round(s.lane*100)/100,first:s.first,last:s.last};}),
    strokes:strokes.concat(tstrokes).filter(function(st){return !st.draft;}).map(function(st){var o={id:st.id,surface:isText(st)?'text (the writing beneath the plate, in its own page units)':undefined,page:isText(st)&&st.page==='phone'?'phone (the narrower page set for phones)':undefined,form:isNote(st)?'note':(isWonder(st)?'wonder':'line'),strand:st.strand||undefined,points:st.pts,arrows:arrowsOf(st),reading:{forward:st.fwd||'',back:st.back||''},note:st.note||'',ink:'hand',by:st.by||'',created:st.created||null,updated:st.updated||null,cut:st.cut||null};
      if(st.from&&EBY[st.from]) o.from={node:st.from,year:EBY[st.from].year,strand:EBY[st.from].strand,title:EBY[st.from].orig||EBY[st.from].event};
      else if(st.from) o.from={node:st.from};
      if(st.to&&EBY[st.to]) o.to={node:st.to,year:EBY[st.to].year,strand:EBY[st.to].strand,title:EBY[st.to].orig||EBY[st.to].event};
      else if(st.to) o.to={node:st.to};
      return o;}),
    queries:queries.map(function(q){return {id:q.id,n:q.data.n,by:q.author,created:q.created,updated:q.updated,strand:q.data.strand,year:q.data.year,title:q.data.title,orig:q.data.orig,eng:q.data.eng,note:q.data.note,status:q.data.status,decided:q.data.decided,history:q.data.history,
      thread:repliesOf(q.id).map(function(r){return {by:r.author,at:r.created,text:r.data.text,action:r.data.action};})};}),
    entries:contrib.map(function(r){var d=r.data||{};return {id:r.id,by:r.author,created:r.created,updated:r.updated,year:d.year,end:d.end,strand:d.strand,type:d.type,title:d.title,orig:d.orig,eng:d.eng,note:d.note,provisional:d.provisional,accepted:d.accepted};})};
}
function laneMap(j){
  if(!j||!Array.isArray(j.lanes)) return function(y){return y;};
  var pairs=[]; j.lanes.forEach(function(l){var s=SBY[l.strand]; if(s&&isFinite(l.y)) pairs.push([Number(l.y),s.lane]);});
  pairs.sort(function(a,b){return a[0]-b[0];});
  if(pairs.length<2||pairs.every(function(p){return Math.abs(p[0]-p[1])<0.01;})) return function(y){return y;};
  return function(y){
    var i=0; while(i<pairs.length-2&&y>pairs[i+1][0]) i++;
    var a=pairs[i], b=pairs[i+1]; return a[1]+(y-a[0])*(b[1]-a[1])/(b[0]-a[0]);
  };
}
function fromPayload(j){
  if(!j||!Array.isArray(j.strokes)) throw new Error('not a pen-layer file');
  var mapY=laneMap(j);
  return j.strokes.filter(function(s){return Array.isArray(s.points)&&(s.points.length>1||(s.form==='note'&&s.points.length===1&&s.note));}).map(function(s,i){
    var id=String(s.id||''); if(!/^[A-Za-z0-9_-]{4,64}$/.test(id)) id='imp'+i+Date.now().toString(36);
    var o={id:id,pts:s.points.map(function(p){return [Number(p[0]),Number(p[1])];}).filter(function(p){return isFinite(p[0])&&isFinite(p[1]);}),arrows:(['both','end','none'].indexOf(s.arrows)>=0?s.arrows:(s.arrow?'end':'none')),fwd:String((s.reading&&s.reading.forward)||'').slice(0,400),back:String((s.reading&&s.reading.back)||'').slice(0,400),note:String(s.note||'').slice(0,400),by:String(s.by||'').slice(0,60),cut:s.cut&&typeof s.cut==='object'?s.cut:null,mine:true};
    if(/^text/.test(s.surface||'')){o.surface='text';if(/^phone/.test(s.page||''))o.page='phone';if(s.form==='note'){o.form='note';o.pts=o.pts.slice(0,1);}else if(s.form==='wonder'){o.form='wonder';o.pts=o.pts.slice(0,2);o.arrows='none';}return o;}
    if(s.form==='note'){o.form='note';o.pts=o.pts.slice(0,1);o.arrows='none';}
    if(s.form==='wonder'&&LBY[s.strand]){o.form='wonder';o.strand=s.strand;o.pts=o.pts.slice(0,2);o.arrows='none';return o;}
    o.pts=o.pts.map(function(p){return [p[0],Math.round(mapY(p[1])*1000)/1000];});
    var fn=s.from&&(s.from.node||s.from), tn=s.to&&(s.to.node||s.to);
    if(typeof fn==='string'){o.from=fn;if(EBY[fn])o.pts[0]=[EBY[fn].x,EBY[fn].y];}
    if(typeof tn==='string'){o.to=tn;if(EBY[tn])o.pts[o.pts.length-1]=[EBY[tn].x,EBY[tn].y];}
    return o;});
}
/* Import merges by id: your own marks are updated, new ids are added as yours,
   and marks already on the figure under someone else's name are left alone. */
function doImport(jj){
  var add; try{add=fromPayload(jj);}catch(e){setStatus('Import failed – not a pen-layer JSON file','err');return;}
  if(jj.from) add.forEach(function(s){if(!s.by)s.by=String(jj.from).slice(0,60);});
  if(add.some(function(s){return !s.by;})&&!drawnBy){
    openPop(LY.plotL+LY.plotW/2-120,LY.plotT+20,'<p>Some marks in this file have no name. Who drew them?</p>'+byField('')+'<div class="row"><button data-act="importname">Import</button><button data-act="cancel">Cancel</button></div>'+PUBLIC_LINE,{json:jj});
    return;
  }
  var prev=snap(), n=0, skipped=0, otherIds={};
  others.forEach(function(o){otherIds[o.id]=1;});
  add.forEach(function(s){
    s.by=s.by||drawnBy;
    if(otherIds[s.id]){skipped++;return;}
    if(findMine(s.id)) mine=mine.map(function(m){return m.id===s.id?s:m;}); else mine.push(s);
    n++;
  });
  if(!n){setStatus('Nothing imported'+(skipped?' – '+skipped+' mark'+(skipped>1?'s are':' is')+' already on the figure under someone else’s name':''),'');return;}
  afterSyncNote=' (imported '+n+(skipped?'; '+skipped+' left as they are, already on the figure under someone else’s name':'')+')';
  commit(prev);
}

/* ---------- export ---------- */
function download(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);}
function exportLayout(){return layout(1600,true);}
function figureSVG(){var dF=dFilter; dFilter=null; try{return figureSVG0();}finally{dFilter=dF;}}
function figureSVG0(){var L=exportLayout();var keep=rings;rings=buildRings(L.unit);var s=render(L,baseView(L),{exp:true});rings=keep;return {svg:'<?xml version="1.0" encoding="UTF-8"?>\n'+s,L:L};}
document.getElementById('exFigSvg').onclick=function(){download('interference-figure.svg',new Blob([figureSVG().svg],{type:'image/svg+xml'}));};
document.getElementById('exLayerSvg').onclick=function(){
  var L=exportLayout(); var s=render(L,baseView(L),{exp:true,onlyPen:true});
  s=s.replace('<rect width="'+L.w+'" height="'+L.h+'" fill="#fff"/>','');
  download('interference-pen-layer.svg',new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n<!-- Pen layer: '+(MARKS==='all'?'every mark on the figure':MARKS==='mine'?'your marks only (made in this browser)':'no marks shown')+'. Same coordinate frame as interference-figure.svg (1600 px wide, full view). Cut: '+cutLineWords()+' -->\n'+s],{type:'image/svg+xml'}));
};
document.getElementById('exLayerJson').onclick=function(){download('interference-pen-layer.json',new Blob([JSON.stringify(payload(),null,1)],{type:'application/json'}));};
document.getElementById('imJson').onchange=function(ev){
  var f=ev.target.files&&ev.target.files[0]; if(!f) return;
  f.text().then(function(t){doImport(JSON.parse(t));}).catch(function(){setStatus('Import failed – not a pen-layer JSON file','err');});
  ev.target.value='';
};
document.getElementById('exFigPng').onclick=function(){
  var r=figureSVG(), scale=3, img=new Image(), url=URL.createObjectURL(new Blob([r.svg],{type:'image/svg+xml'}));
  setStatus('Rendering PNG…');
  img.onload=function(){var c=document.createElement('canvas');c.width=r.L.w*scale;c.height=r.L.h*scale;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
    c.toBlob(function(b){if(b){download('interference-figure.png',b);setStatus('PNG ready');}else setStatus('PNG failed','err');},'image/png');};
  img.onerror=function(){setStatus('PNG failed','err');};
  img.src=url;
};

/* ---------- the cover's marks (23 November 2026; replaces the flying traces of 21 November) ----------
   Behind the cover's title, every live line and wondering wash sits still, where it sits on the plate – the plate fitted
   to the screen, so overlaps on the cover are the overlaps in the work – drawn in the order they were made, oldest
   underneath, at the plate's own strength (MARK_OP, WASH_OP), so the cover only ever gets denser. Marks on the writing
   have no place on the plate: they sit where they sit on the writing's page, fitted to the screen the same way. Shapes
   only – no notes, names or words; deleted and hidden marks never appear; new ones join as they arrive. No limit on
   how many. The layer ignores the mouse and touch (pointer-events: none) and stores nothing. */
window.LT_traces=(function(){
  var host=null, key='', wr0=0, tw=0, wraf=0, gifsOn=false, gifT=0;
  /* a picture can be dragged out of the way of another (17 December 2026): with the mouse or a finger, for this visit
     only – nothing is stored, and the next opening of the cover puts every picture back at its place. The one moved
     last sits on top of the other pictures (the marks stay above them all). A drag never turns the page. */
  var moved={}, order=[], cdrag=null, justDragged=0;
  /* the editor's pictures on the cover (17 December 2026): every image on the plate, at its own place there (the plate
     fitted to the screen as for the marks, so pictures that overlap on the plate overlap here; one at the plate's edge is nudged just inside the screen), drawn beneath the marks at
     full strength. The cover fetches only a small copy (build-images, -cover.webp); an animated GIF shows its still first
     and its animation is fetched once the title has written itself on – never for visitors who ask for less motion, or
     whose browser asks to save data. Books have no picture and are not on the cover. */
  function covImgs(){return (typeof IMAGES!=='undefined'?IMAGES:[]).filter(function(im){return !im.book&&imgXY(im);});}
  function gifOK(){var c=navigator.connection, phone=PHONE||(mq('(hover: none) and (pointer: coarse)')&&Math.min(screen.width,screen.height)<=500); /* phones: stills only (17 December 2026, her choice – the four GIFs are about 50 MB) */
    return !phone&&!mq('(prefers-reduced-motion: reduce)')&&!(c&&c.saveData);}
  function covSrc(im){return im.still&&gifsOn&&gifOK()?im.src:(im.cover||im.still||im.src);}
  function gifsLater(){if(gifsOn||gifT||!gifOK()||!covImgs().some(function(im){return im.still;})) return;
    gifT=setTimeout(function(){gifT=0; if(!host) return; gifsOn=true;
      [].forEach.call(host.querySelectorAll('image[data-gif]'),function(el){el.setAttribute('href',el.getAttribute('data-gif'));});},2800);}
  /* the write-on: the title uncovered left to right over 2.2 s after 0.3 s, eased; reduced motion – shown whole */
  function wrF(){if(!wr0||mq('(prefers-reduced-motion: reduce)')) return 1; var t=(performance.now()-wr0)/1000-0.3; if(t<=0) return 0; var x=Math.min(1,t/2.2); return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}
  function wrW(w){return w*wrF();}
  function wrTick(){wraf=0; var r=host&&host.querySelector('#ltWriteR'); if(r) r.setAttribute('width',f2(wrW(tw))); if(host&&wrF()<1) wraf=requestAnimationFrame(wrTick);}
  function items(){return strokes.concat(tstrokes).filter(function(st){return !st.draft&&!isNote(st)&&st.pts&&st.pts.length>=2;})
    .sort(function(a,b){return String(a.created||'').localeCompare(String(b.created||''));});}
  function build(){
    if(!host) return; var list=LY?items():[], vw=host.clientWidth||innerWidth, vh=host.clientHeight||innerHeight; /* the title shows even before the plate is laid out */
    var tbk=document.querySelector('.cover .ctitle'), tbr=tbk?tbk.getBoundingClientRect():{left:0,top:0,width:0};
    var k2=list.map(function(st){return st.id+':'+st.pts.length+':'+(st.pts[0]||[]).join(',');}).join('|')+';'+(LY?1:0)+';'+vw+'x'+vh+';'+Math.round(tbr.left)+','+Math.round(tbr.top)+','+Math.round(tbr.width);
    if(cdrag) return; /* never rebuilt under a picture being dragged */
    k2+=';'+JSON.stringify(moved)+order.join(',');
    if(k2===key) return; key=k2;
    /* the plate's drawing area and the writing's page, each fitted (whole, centred) into the screen */
    var bv=LY?baseView(LY):null, px0=LY?PX(X0,bv,LY):0, px1=LY?PX(X1,bv,LY):1, py0=LY?PY(0,bv,LY):0, py1=LY?PY(H,bv,LY):1;
    function fit(x0,y0,w,h,H){H=H||vh; var k=Math.min(vw/w,H/h)*0.96; return {k:k,ox:(vw-w*k)/2-x0*k,oy:(H-h*k)/2-y0*k};}
    /* the plate is pulled in above the title and "research, performed", so nothing lies under the writing (17 December 2026,
       Sarah-Jane – replaces the white edge round the words) */
    var tblk=document.querySelector('.cover .ctp .ctblock'), tbb=tblk&&tblk.getBoundingClientRect(), hbb=host.getBoundingClientRect(), PH=vh;
    if(tbb&&tbb.height&&tbb.top-hbb.top>vh*0.45) PH=tbb.top-hbb.top-12;
    var fp=fit(px0,py0,px1-px0,py1-py0,PH), th=(tinner&&tinner.offsetHeight)||TW*1.2, ft=fit(0,0,TW,th);
    var o=[];
    if(LY){var pw=(px1-px0)*fp.k, S=Math.max(44,pw*0.11);
      covImgs().sort(function(a,b){return order.indexOf(a.id)-order.indexOf(b.id);}).forEach(function(im){var p=imgXY(im), cx=PX(p[0],bv,LY)*fp.k+fp.ox, cy=PY(p[1],bv,LY)*fp.k+fp.oy, sc=S/Math.max(im.w,im.h), w=im.w*sc, h=im.h*sc, mv=moved[im.id]||[0,0];
        o.push('<image class="cimg" data-id="'+esc(im.id)+'" href="'+esc(covSrc(im))+'"'+(im.still?' data-gif="'+esc(im.src)+'"':'')+' x="'+f2(Math.min(Math.max(4,cx-w/2+mv[0]),vw-w-4))+'" y="'+f2(Math.min(Math.max(4,cy-h/2+mv[1]),(mv[1]?vh:PH)-h-4))+'" width="'+f2(w)+'" height="'+f2(h)+'" preserveAspectRatio="xMidYMid meet"/>');});}
    list.forEach(function(st){var P, f;
      if(isText(st)){f=ft; P=st.pts;}
      else{f=fp;
        if(isFreeW(st)) P=st.pts.map(function(q){return [PX(q[0],bv,LY),PY(q[1],bv,LY)];});
        else if(isWonder(st)){var ln=SBY[st.strand]; if(!ln) return; P=[[PX(st.pts[0][0],bv,LY),PY(ln.lane-6/LY.k0,bv,LY)],[PX(st.pts[1][0],bv,LY),PY(ln.lane+6/LY.k0,bv,LY)]];}
        else P=st.pts.map(function(q){return [PX(q[0],bv,LY),PY(q[1],bv,LY)];});}
      var Q=P.map(function(q){return [q[0]*f.k+f.ox,q[1]*f.k+f.oy];});
      if(isFreeW(st)){o.push('<path d="'+Q.map(function(q,i){return (i?'L':'M')+f2(q[0])+' '+f2(q[1]);}).join('')+'" fill="none" stroke="'+HAND+'" stroke-opacity="'+WASH_OP+'" stroke-width="'+Math.max(3,BRUSH_W*f.k/LY.k0*0.6)+'" stroke-linecap="round" stroke-linejoin="round"/>'); return;}
      if(isWonder(st)){var x=Math.min(Q[0][0],Q[1][0]), y=Math.min(Q[0][1],Q[1][1]);
        o.push('<rect x="'+f2(x)+'" y="'+f2(y)+'" width="'+f2(Math.abs(Q[1][0]-Q[0][0]))+'" height="'+f2(Math.max(3,Math.abs(Q[1][1]-Q[0][1])))+'" fill="'+HAND+'" fill-opacity="'+WASH_OP+'"/>');}
      else o.push('<path d="'+Q.map(function(q,i){return (i?'L':'M')+f2(q[0])+' '+f2(q[1]);}).join('')+'" fill="none" stroke="'+HAND+'" stroke-opacity="'+MARK_OP+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>');
    });
    /* a white ground across the whole screen under the marks: some browsers draw this layer's white a shade off the
       page's white, which showed as a pale band where the marks were (23 November 2026) – filled edge to edge, there is no edge */
    /* the drawn title, in this same layer on top of the marks, so the write-on needs no layer of its own (a separate
       layer showed as a pale band while it played – 23 November 2026). The page's own <img> stays, unseen, for its name. */
    var ti=document.querySelector('.cover .ctitle'), tb=ti&&ti.getBoundingClientRect(), hb=host.getBoundingClientRect(), tt='';
    if(tb&&tb.width) tt='<clipPath id="ltWrite"><rect id="ltWriteR" x="'+f2(tb.left-hb.left)+'" y="'+f2(tb.top-hb.top-20)+'" width="'+f2(wrW(tb.width))+'" height="'+f2(tb.height+40)+'"/></clipPath>'+
      '<image href="'+esc(ti.getAttribute('src'))+'" x="'+f2(tb.left-hb.left)+'" y="'+f2(tb.top-hb.top)+'" width="'+f2(tb.width)+'" height="'+f2(tb.height)+'" clip-path="url(#ltWrite)"/>';
    tw=tb?tb.width:0;
    if(wr0&&!wraf&&wrF()<1) wraf=requestAnimationFrame(wrTick); /* keep writing, however the layer was rebuilt */
    host.innerHTML='<svg width="'+vw+'" height="'+vh+'" viewBox="0 0 '+vw+' '+vh+'" aria-hidden="true" focusable="false"><rect width="'+vw+'" height="'+vh+'" fill="#fff"/>'+o.join('')+tt+'</svg>';
    var cv=host.closest&&host.closest('.cover'); if(cv) cv.classList.toggle('ltdrawn',!!tt);
    if(LY) gifsLater(); /* the page's own title steps aside only once this one is drawn */
  }
  function onResize(){if(host){key=''; build();}}
  function cDown(ev){var el=ev.target; if(!el||!el.classList||!el.classList.contains('cimg')||(ev.button>0&&ev.pointerType==='mouse')) return;
    ev.preventDefault(); ev.stopPropagation(); var id=el.getAttribute('data-id');
    order=order.filter(function(x){return x!==id;}); order.push(id); /* to the top of the pictures, still beneath the marks */
    var p=el.parentNode, lastImg=[].filter.call(p.querySelectorAll('image.cimg'),function(x){return x!==el;}).pop(); if(lastImg&&lastImg.nextSibling) p.insertBefore(el,lastImg.nextSibling);
    cdrag={el:el,id:id,x0:ev.clientX,y0:ev.clientY,ex:+el.getAttribute('x'),ey:+el.getAttribute('y'),m:moved[id]||[0,0],far:0};
    try{el.setPointerCapture(ev.pointerId);}catch(e){} el.classList.add('dragging');}
  function cMove(ev){if(!cdrag) return; ev.preventDefault(); var dx=ev.clientX-cdrag.x0, dy=ev.clientY-cdrag.y0; cdrag.far=Math.max(cdrag.far,Math.hypot(dx,dy));
    var el=cdrag.el, w=+el.getAttribute('width'), h=+el.getAttribute('height'), vw=host.clientWidth||innerWidth, vh=host.clientHeight||innerHeight;
    el.setAttribute('x',f2(Math.min(Math.max(4,cdrag.ex+dx),vw-w-4))); el.setAttribute('y',f2(Math.min(Math.max(4,cdrag.ey+dy),vh-h-4)));}
  function cUp(ev){if(!cdrag) return; var d=cdrag; cdrag=null; d.el.classList.remove('dragging');
    moved[d.id]=[d.m[0]+(+d.el.getAttribute('x')-d.ex), d.m[1]+(+d.el.getAttribute('y')-d.ey)];
    if(d.far>4) justDragged=Date.now(); key=''; build();}
  function cClick(ev){if(Date.now()-justDragged<400||(ev.target&&ev.target.classList&&ev.target.classList.contains('cimg')&&Date.now()-justDragged<400)){ev.stopImmediatePropagation(); ev.preventDefault();}}
  function cTouch(ev){if(ev.target&&ev.target.classList&&ev.target.classList.contains('cimg')) ev.stopPropagation();} /* a finger dragging a picture is not a swipe to the next page */
  function wire(on){var f=on?'addEventListener':'removeEventListener', cv=host&&host.closest&&host.closest('.cover'); if(!host) return;
    host[f]('pointerdown',cDown); host[f]('pointermove',cMove); host[f]('pointerup',cUp); host[f]('pointercancel',cUp);
    host[f]('touchstart',cTouch,{passive:true}); host[f]('touchend',cTouch); if(cv) cv[f]('click',cClick,true);}
  return {
    start:function(el){host=el; moved={}; order=[]; cdrag=null; key=''; build(); wire(true); addEventListener('resize',onResize);},
    stop:function(){wire(false); host=null; cdrag=null; clearTimeout(gifT); gifT=0; removeEventListener('resize',onResize);},
    sync:function(){if(host) build();},
    write:function(){wr0=performance.now(); if(host){key=''; build(); if(!wraf) wraf=requestAnimationFrame(wrTick);}}
  };
})();

/* ---------- animation ---------- */
var playBtn=document.getElementById('playBtn'), rippleBtn=document.getElementById('rippleBtn'), scrub=document.getElementById('scrub'), yearOut=document.getElementById('yearOut');
function syncPlay(){playBtn.setAttribute('aria-pressed',String(playing));if(playBtn.dataset.st!==String(playing)){playBtn.dataset.st=String(playing);playBtn.innerHTML='<img class="pico" src="images/cover/'+(playing?'pause':'play')+'.png" alt="">'; playBtn.setAttribute('aria-label',playing?'Pause':'Play'); playBtn.title=playing?'Pause':'Play';}rippleBtn.setAttribute('aria-pressed',String(rippling));scrub.value=String(animT);yearOut.textContent=String(Math.floor(animT));syncFigCtl();}
function playMarksStart(){var L=strokes.filter(function(st){return !st.draft&&!isText(st);}).slice().sort(function(a,b){return String(a.created||'').localeCompare(String(b.created||''));});
  var idx={}; L.forEach(function(st,k){idx[st.id]=k;}); playMk={idx:idx,len:L.length};}
function tick(ts){
  if(!(playing||rippling||turnAuto||turnEase)){lastTs=0;looping=false;return;}
  var dt=lastTs?Math.min(0.1,(ts-lastTs)/1000):0; lastTs=ts;
  if(playing){
    animT+=dt*SPEED; if(animT>=YEAR_END){animT=YEAR_END; playing=false; playMk=null; draw();}
  }
  if(rippling){phase=(phase+dt*0.4)%1;}
  if(turnAuto){turnClock+=dt; theta=turnBase+turnClock*5;} /* Turn: degrees per second (15 until 13 Nov 2026; now a full turn in 72 s) */
  if(turnEase){turnEase.t+=dt; var k=Math.min(1,turnEase.t/0.9), ee=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; theta=turnEase.from+(turnEase.to-turnEase.from)*ee; if(k>=1){turnEase=null; theta=((theta%360)+360)%360<0.5?0:theta; syncTurn();}}
  syncPlay(); if(playing||rippling){if(!drag||drag.kind==='turn') draw();} else applyTurn();
  requestAnimationFrame(tick);
}
var looping=false;
function startLoop(){if(!looping){looping=true;lastTs=0;requestAnimationFrame(tick);}}
playBtn.onclick=function(){
  if(playing){playing=false;syncPlay();return;}
  if(animT>=YEAR_END-0.05){animT=1879; playMarksStart();}
  else if(!playMk) playMarksStart();
  playing=true; hideTip(); syncPlay(); startLoop();
};
rippleBtn.onclick=function(){rippling=!rippling; if(!rippling){phase=0;draw();} syncPlay(); startLoop();};
var turnBtn=document.getElementById('turnBtn');
function syncTurn(){var on=turnAuto||offFront();turnBtn.setAttribute('aria-pressed',String(on));
  /* icon only (22 November 2026): Sarah-Jane's drawings, with the name as the spoken label and the hover title */
  if(turnBtn.dataset.st!==String(on)){turnBtn.dataset.st=String(on); turnBtn.innerHTML='<img class="pico" src="images/icons/'+(on?'flatten':'turn')+'.png" alt="">'; turnBtn.setAttribute('aria-label',on?'Flatten':'Turn'); turnBtn.title=on?'Flatten':'Turn';}
  syncFigCtl();}
turnBtn.onclick=function(){
  if(LONG||PHONE) return; /* no Turn in the long view or on phones */
  if(turnAuto||offFront()){turnAuto=false;turnEase={from:theta,to:Math.round(theta/360)*360,t:0};}
  else{if(tool!=='hand')setTool('hand');turnAuto=true;turnClock=0;turnBase=theta;turnEase=null;}
  hideTip();syncTurn();startLoop();
};
scrub.oninput=function(){animT=parseFloat(scrub.value);playing=false;playMk=null;syncPlay();req();};

/* ---------- the writing as a fixed page ----------
   The artist's statement beneath the plate is set as a printed page that never reflows: its line breaks are fixed
   (by character count, as in the exports), and the page is scaled as a whole to fit its column – so a mark stays on
   the same words on every screen. The same tools and ink work here: Pen (freehand), Wonder (a wash over words),
   Note, Eraser and Move; Hand reads a mark. Marks here are stored like any other, with surface 'text' and points in
   the page's own units (TW wide); they join no entry, send out no ripples and belong to no cut. Connect and Query
   are for the plate. The page's original text stays in #statement (hidden), which the exports still read. */
var tPid=null, TW=600, TCH=94, tLay='d', tpage=null, tinner=null, tsvg=null, tmk=null, tlive=null, tHome=null, tScale=1, tKey='', tdrag=null, tLines=[];
var IDV={x0:0,y0:0,k:1}, IDL={plotL:0,plotT:0};
function pageTokens(p){var out=[], sp=false;
  [].forEach.call(p.childNodes,function(n){var it=n.nodeName==='I', em=n.nodeName==='EM';
    String(n.textContent).split(/(\s+)/).forEach(function(w){if(!w) return; if(/^\s+$/.test(w)){sp=true;return;} out.push({w:w,i:it,em:em,sp:sp&&out.length>0}); sp=false;});});
  return out;}
function pageLines(p,max){ max=max||TCH; /* words are tokens joined without a space (a title and its comma); lines break only between words */
  var words=[]; pageTokens(p).forEach(function(t){if(!words.length||t.sp) words.push([t]); else words[words.length-1].push(t);});
  var lines=[], cur=[], len=0;
  words.forEach(function(w){var l=w.reduce(function(a,t){return a+t.w.length;},0); if(cur.length&&len+1+l>max){lines.push(cur);cur=[];len=0;} len+=(cur.length?1:0)+l; cur.push(w);});
  if(cur.length) lines.push(cur); return lines;}
function lineHTML(ln){return ln.map(function(w){return w.map(function(t){var x=esc(t.w); return t.i?'<i>'+x+'</i>':t.em?'<em>'+x+'</em>':x;}).join('');}).join(' ');}
/* phones have their own page: narrower and set larger, so it reads at phone size. Its line breaks differ from the
   desktop page, so a mark on the writing is shown only on the kind of page it was made on (page 'phone' or not). */
function tPg(){return tLay==='p'?'phone':undefined;}
function tHere(st){return (st.page==='phone')===(tLay==='p');}
function tSetLay(){tLay=PHONE?'p':'d'; TW=tLay==='p'?400:600; TCH=tLay==='p'?50:94;}
function pageHTML(){var stm=document.getElementById('statement'), html='';
  [].forEach.call(stm.querySelectorAll('p'),function(p){
    if(p.classList.contains('signoff')){html+='<div class="tl tsign">'+esc(p.textContent.trim())+'</div>'; return;}
    html+='<div class="tp">'+pageLines(p).map(function(ln){return '<div class="tl">'+lineHTML(ln)+'</div>';}).join('')+'</div>';
  });
  return html;}
function buildPage(){
  var stm=document.getElementById('statement'); if(!stm||LARGE) return;
  tSetLay(); var html=pageHTML();
  tpage=document.createElement('div'); tpage.className='tpage'; tpage.id='tpage';
  tpage.innerHTML='<div class="tinner">'+html+'<svg class="tmarks" xmlns="http://www.w3.org/2000/svg" aria-label="Marks on the writing"><rect class="tbg" x="-40" y="-10" fill="transparent"/><g class="tmk"></g><g class="tlive"></g></svg></div>';
  tinner=tpage.firstChild; tsvg=tinner.querySelector('svg'); tmk=tsvg.querySelector('.tmk'); tlive=tsvg.querySelector('.tlive');
  tHome=stm.parentNode; tHome.insertBefore(tpage,stm); stm.hidden=true;
  var cr=document.getElementById('capRest'); if(cr) cr.innerHTML='';
  var cb=document.getElementById('capbox'); if(cb) cb.addEventListener('toggle',fitPage);
  tsvg.addEventListener('pointerdown',tDown); tsvg.addEventListener('pointermove',tMove);
  tsvg.addEventListener('pointerup',tUp); tsvg.addEventListener('pointercancel',function(){tCancel();}); tsvg.addEventListener('lostpointercapture',function(ev){if(tdrag&&ev.pointerId===tPid&&ev.pointerType==='mouse'&&ev.buttons===0) tUp(ev);});
  tsvg.addEventListener('pointerleave',function(){if(!tdrag) hideTip();});
  fitPage(); tSync(); tdraw();
}
/* on narrow screens the page sits in the collapsible box under the plate; elsewhere beneath the plate's title */
function fitPage(){if(!tpage) return;
  if(PHONE){var cbw=(document.getElementById('capbox')||{}).clientWidth; if(cbw) document.documentElement.style.setProperty('--fs-phone',Math.max(14,16*Math.min(1,cbw/400)).toFixed(2)+'px');} /* phones: every line of text is set at the statement page's own size on this screen, so they match */
  if((PHONE?'p':'d')!==tLay){tSetLay(); [].slice.call(tinner.children).forEach(function(c){if(c!==tsvg) c.remove();}); tsvg.insertAdjacentHTML('beforebegin',pageHTML()); tpage.classList.toggle('tphone',tLay==='p'); tKey=''; tdraw();}
  var home=NF?document.getElementById('capRest'):tHome; if(home&&tpage.parentNode!==home) home.appendChild(tpage);
  var sl=document.getElementById('slink'); if(sl&&tpage.nextSibling!==sl) tpage.parentNode.insertBefore(sl,tpage.nextSibling);
  var sm=document.getElementById('smail'); if(sm&&sl&&sl.nextSibling!==sm) sl.parentNode.insertBefore(sm,sl.nextSibling);
  var sc=document.getElementById('scode'); if(sc&&sm&&sm.nextSibling!==sc) sm.parentNode.insertBefore(sc,sm.nextSibling); /* the code download follows (17 December 2026) */ /* the email line for images follows the link */ /* the link to more information follows the page, outside it, so it stays clickable and moves no marks */
  var cw=tpage.parentNode?tpage.parentNode.clientWidth:TW; if(!cw) return;
  tScale=Math.min(1,cw/TW); tinner.style.transform='scale('+tScale+')';
  var h=tinner.offsetHeight; tpage.style.height=Math.ceil(h*tScale)+'px';
  tsvg.setAttribute('width',TW); tsvg.setAttribute('height',h); tsvg.setAttribute('viewBox','0 0 '+TW+' '+h);
  var bg=tsvg.querySelector('.tbg'); bg.setAttribute('width',TW+80); bg.setAttribute('height',h+20);
  tLines=[].map.call(tinner.querySelectorAll('.tl'),function(l){return [l.offsetTop,l.offsetTop+l.offsetHeight];});
}
function tRect(){if(!tinner||!tinner.offsetParent) return null; var r=tinner.getBoundingClientRect(); return {left:r.left,top:r.top,s:tScale};}
function tPt(ev){var r=tinner.getBoundingClientRect(); return [(ev.clientX-r.left)/tScale,(ev.clientY-r.top)/tScale];}
var T_DRAW={pen:1,wonder:1,note:1};
function tSync(){if(!tpage) return; tpage.className='tpage t-'+tool+(T_DRAW[tool]?' drawing':'')+(tLay==='p'?' tphone':'');}
function findT(id){for(var i=0;i<tstrokes.length;i++) if(tstrokes[i].id===id) return tstrokes[i]; for(var j=0;j<links.length;j++) if(links[j].id===id) return links[j]; return null;}
function tArrow(P){return '<path d="'+arrowPath(P,IDV,IDL)+'" fill="none" stroke="'+HAND+'" stroke-width="'+PEN_W+'" stroke-linecap="round" stroke-linejoin="round"/>';}
function tdraw(){if(!tmk) return;
  var vis=tstrokes.filter(shownSt).filter(tHere), key=MARKS+'|'+tLay+'|'+vis.map(function(s){return s.id+':'+s.pts.length+':'+(s.pts[0]||[]).join(',')+':'+(s.pts[s.pts.length-1]||[]).join(',')+(s.draft?'d':'')+arrowsOf(s)+(s.note?'n':'');}).join('|');
  key+='|L'+links.filter(shownSt).map(function(l){var A=linkEnd(l.from),B=linkEnd(l.to); return l.id+(A?A.surf+A.x+','+A.y:'-')+(B?B.surf+B.x+','+B.y:'-')+arrowsOf(l);}).join(',')+'|C'+(tool==='connect'?connectA:'');
  if(key===tKey) return; tKey=key; var o=[];
  vis.forEach(function(st){var id=esc(st.id);
    if(isWonder(st)){var a=st.pts[0], b=st.pts[1]; o.push('<rect data-tstroke="'+id+'" x="'+f2(Math.min(a[0],b[0]))+'" y="'+f2(Math.min(a[1],b[1]))+'" width="'+f2(Math.abs(b[0]-a[0]))+'" height="'+f2(Math.abs(b[1]-a[1]))+'" fill="'+HAND+'" fill-opacity="0.25"/>'); return;}
    if(isNote(st)){var q=st.pts[0]; o.push('<g data-tstroke="'+id+'">'+noteGlyphAt(q[0],q[1],HAND)+'<circle cx="'+f2(q[0])+'" cy="'+f2(q[1])+'" r="10" fill="transparent"/></g>'); return;}
    var P=st.pts, am=arrowsOf(st);
    o.push(inkPath(P,IDV,IDL)); if(am!=='none') o.push(tArrow(P)); if(am==='both') o.push(tArrow(P.slice().reverse()));
    o.push('<path data-tstroke="'+id+'" d="'+penPath(P,IDV,IDL)+'" fill="none" stroke="transparent" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>');
  });
  /* connections on the writing: a line when both ends are here, a ring where one end is (23 November 2026) */
  links.filter(shownSt).forEach(function(lk){var A=linkEnd(lk.from), B=linkEnd(lk.to); if(!A||!B) return; var id=esc(lk.id);
    if(A.surf==='text'&&B.surf==='text'){var P=[[A.x,A.y],[B.x,B.y]], am=arrowsOf(lk);
      o.push('<g opacity="'+MARK_OP+'"><path d="M'+f2(A.x)+' '+f2(A.y)+'L'+f2(B.x)+' '+f2(B.y)+'" fill="none" stroke="'+HAND+'" stroke-width="1.6" stroke-linecap="round"/>'+(am!=='none'?tArrow(P):'')+(am==='both'?tArrow(P.slice().reverse()):'')+'</g>');
      o.push('<path data-tstroke="'+id+'" d="M'+f2(A.x)+' '+f2(A.y)+'L'+f2(B.x)+' '+f2(B.y)+'" fill="none" stroke="transparent" stroke-width="12"/>');}
    else {var E=A.surf==='text'?A:(B.surf==='text'?B:null); if(E) o.push('<g opacity="'+MARK_OP+'">'+linkRing(E.x,E.y)+'</g><circle data-tstroke="'+id+'" cx="'+f2(E.x)+'" cy="'+f2(E.y)+'" r="9" fill="transparent"/>');}
  });
  if(tool==='connect'&&connectA){var ca=linkEnd(connectA); if(ca&&ca.surf==='text') o.push('<circle cx="'+f2(ca.x)+'" cy="'+f2(ca.y)+'" r="13" fill="none" stroke="'+HAND+'" stroke-width="2"/>');}
  tmk.innerHTML=o.join('');
}
function tOpen(st,ev){if(!st) return; hideTip(); popClient={x:ev.clientX+8,y:ev.clientY+8}; openNote(st,[0,0]);}
function onPage(q){return q[0]>=-40&&q[0]<=TW+40&&q[1]>=-10&&q[1]<=(tinner?tinner.offsetHeight:4000)+10;}
function tNewId(){return 's'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function lineAt(y){for(var i=0;i<tLines.length;i++) if(y<tLines[i][1]) return tLines[i]; return tLines[tLines.length-1]||[y-10,y+10];}
function tWash(d){var a=lineAt(Math.min(d.a[1],d.b[1])), b=lineAt(Math.max(d.a[1],d.b[1])); return [[Math.min(d.a[0],d.b[0]),a[0]+2],[Math.max(d.a[0],d.b[0]),b[1]-2]];}
function tDown(ev){
  if(ev.button>0) return;
  var p=tPt(ev), tg=ev.target.closest&&ev.target.closest('[data-tstroke]'), sid=tg&&tg.getAttribute('data-tstroke');
  if(tool==='connect'){ev.preventDefault(); connectTap(null,null,pickUnder(ev,'data-tstroke'),function(st){tOpen(st,ev);}); return;}
  if(tool==='query'){setStatus('Query works on the plate; on the writing, use Pen or Note.');return;}
  if(tool==='erase'){ev.preventDefault(); tPid=ev.pointerId; try{tsvg.setPointerCapture(ev.pointerId);}catch(e){} hideTip(); tdrag={kind:'erase',prev:snap(),gone:[],others:0,last:[ev.clientX,ev.clientY]}; rubAt(tdrag,ev.target); return;}
  if(tool==='hand'){if(sid){ev.preventDefault(); tOpen(findT(sid),ev);} return;}
  if(tool==='note'){ev.preventDefault(); /* keeps the box's text field in focus */ if(sid){tOpen(findT(sid),ev);return;}
    var nn={id:tNewId(),surface:'text',page:tPg(),form:'note',pts:[[f2(p[0]),f2(p[1])]],arrows:'none',fwd:'',back:'',note:'',mine:true,draft:true,cut:null};
    mine.push(nn); rebuild(); tOpen(nn,ev); return;}
  if(tool==='move'){if(!sid) return; var ms=findMine(sid); if(!ms){setStatus('Only the person who made a mark can move it.');return;} if(isLink(ms)) return;
    ev.preventDefault(); tPid=ev.pointerId; try{tsvg.setPointerCapture(ev.pointerId);}catch(e){} hideTip();
    tdrag={kind:'move',st:ms,start:p,orig:ms.pts.map(function(q){return q.slice();}),prev:snap(),moved:false}; return;}
  if(tool==='pen'){ev.preventDefault(); tPid=ev.pointerId; try{tsvg.setPointerCapture(ev.pointerId);}catch(e){} hideTip();
    var live=document.createElementNS('http://www.w3.org/2000/svg','path');
    live.setAttribute('fill','none'); live.setAttribute('stroke',HAND); live.setAttribute('stroke-width',PEN_W); live.setAttribute('stroke-linecap','round'); live.setAttribute('stroke-linejoin','round');
    tlive.appendChild(live); tdrag={kind:'pen',pts:[p],live:live,d:'M'+f2(p[0])+' '+f2(p[1]),len:0,sid:sid}; return;}
  if(tool==='wonder'){ev.preventDefault(); tPid=ev.pointerId; try{tsvg.setPointerCapture(ev.pointerId);}catch(e){} hideTip();
    var wl=document.createElementNS('http://www.w3.org/2000/svg','rect'); wl.setAttribute('fill',HAND); wl.setAttribute('fill-opacity','0.25');
    tlive.appendChild(wl); tdrag={kind:'wonder',a:p,b:p,live:wl}; tWashLive(); return;}
}
function tWashLive(){var r=tWash(tdrag); tdrag.live.setAttribute('x',f2(r[0][0])); tdrag.live.setAttribute('y',f2(r[0][1])); tdrag.live.setAttribute('width',f2(Math.max(1,r[1][0]-r[0][0]))); tdrag.live.setAttribute('height',f2(r[1][1]-r[0][1]));}
function tMove(ev){
  if(tdrag&&ev.pointerType==='mouse'&&ev.buttons===0){tUp(ev);return;}
  if(!tdrag){if(ev.pointerType==='touch') return; var tg=ev.target.closest&&ev.target.closest('[data-tstroke]'), st=tg&&findT(tg.getAttribute('data-tstroke')); if(st) showTip(strokeTip(st),ev); else hideTip(); return;}
  if(tdrag.kind==='pen'){var evs=ev.getCoalescedEvents?ev.getCoalescedEvents():[ev]; if(!evs.length) evs=[ev];
    evs.forEach(function(e2){var q=tPt(e2), last=tdrag.pts[tdrag.pts.length-1], dd=Math.hypot(q[0]-last[0],q[1]-last[1]); if(dd*tScale<0.8) return;
      tdrag.len+=dd*tScale; tdrag.pts.push(q); tdrag.d+='L'+f2(q[0])+' '+f2(q[1]);});
    tdrag.live.setAttribute('d',tdrag.d); return;}
  if(tdrag.kind==='erase'){rubMove(tdrag,ev); return;}
  if(tdrag.kind==='wonder'){tdrag.b=tPt(ev); tWashLive(); return;}
  if(tdrag.kind==='move'){var q2=tPt(ev), dx=q2[0]-tdrag.start[0], dy=q2[1]-tdrag.start[1]; if(Math.hypot(dx,dy)*tScale>1) tdrag.moved=true;
    tdrag.st.pts=tdrag.orig.map(function(a){return [a[0]+dx,a[1]+dy];}); tKey=''; tdraw();}
}
function tUp(ev){
  var d=tdrag; if(!d) return; tdrag=null; ev=ev||{}; try{tsvg.releasePointerCapture(ev.pointerId!=null?ev.pointerId:tPid);}catch(e){}
  if(d.live) d.live.remove();
  if(d.kind==='erase'){rubEnd(d); return;}
  if(d.kind==='move'){if(d.moved){d.st.pts=d.st.pts.map(function(q){return [f2(q[0]),f2(q[1])];}); commit(d.prev);} else {d.st.pts=d.orig; tKey=''; tdraw();} return;}
  if(d.kind==='pen'){
    if(d.pts.length<2||d.len<15){if(d.sid&&ev.clientX!=null) tOpen(findT(d.sid),ev); return;} /* a click, not a line */
    /* a line on the writing stops at the page's edge, as one on the plate stops at the plate's */
    var cut=0; while(cut<d.pts.length&&onPage(d.pts[cut])) cut++;
    if(cut<d.pts.length){d.pts=d.pts.slice(0,cut); if(d.pts.length<2){setStatus('Lines on the writing stay on its page.'); return;} d.clipped=1;}
    var prev=snap(), st={id:tNewId(),surface:'text',page:tPg(),pts:d.pts.map(function(q){return [f2(q[0]),f2(q[1])];}),arrows:'none', /* under words, plain lines; arrows can be added in the mark's box */fwd:'',back:'',note:'',mine:true,cut:null};
    st.by=drawnBy||'Anonymous'; visitIds[st.id]=1; afterSyncNote=' – on the writing.'+(d.clipped?' Only the part on the page is kept – lines on the writing stay on its page.':''); mine.push(st); commit(prev); return;}
  if(d.kind==='wonder'){var r=tWash(d);
    if((r[1][0]-r[0][0])*tScale<6){setStatus('Drag across some words to lay a wash over them.');return;}
    var w={id:tNewId(),surface:'text',page:tPg(),form:'wonder',pts:[[f2(r[0][0]),f2(r[0][1])],[f2(r[1][0]),f2(r[1][1])]],arrows:'none',fwd:'',back:'',note:'',mine:true,draft:true,cut:null};
    mine.push(w); rebuild(); tOpen(w,ev); return;}
}
window.addEventListener('resize',function(){fitPage();});



/* ---------- start ---------- */
/* Phones fire resize when the address bar slides away; only a change of width (or any change, in the
   large view, which fills the window's height) redraws, so an open note is not lost while scrolling. */
/* Re-measure on every resize and turn of the phone – including inside an iframe – so the plate and the touch
   coordinates always match what is on screen. A change of height alone (an on-screen keyboard, a sliding
   address bar) redraws only where the plate is fitted to the window's height, and never while typing.
   A half-made mark survives a turn: an unsaved draft keeps its box open; a stroke cut off by the turn is
   offered for saving; Connect resets only when the phone turns upright, where the figure is for reading. */
var rt=0, lastWW=window.innerWidth, lastWH=window.innerHeight, lastOr=window.innerWidth>window.innerHeight;
function onViewport(){
  var w=window.innerWidth, h=window.innerHeight, or=w>h, a=document.activeElement, typing=!!a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName);
  var turned=or!==lastOr, heightOnly=w===lastWW&&!turned;
  if(heightOnly&&!(LARGE||FIGL)) return;
  if(heightOnly&&(typing||Math.abs(h-lastWH)<40)) return;
  lastWW=w; lastWH=h; lastOr=or; clearTimeout(rt);
  rt=setTimeout(function(){
    if(drag){var d0=drag; if(d0.kind==='pen'||d0.kind==='wonder'||d0.kind==='move') endDrag({pointerId:-1}); else drag=null;}
    var keep=!!(popCtx&&(popCtx.draft||popCtx.qdraft));
    if(!keep) closePop(); hideTip(); relayout();
    if(keep&&pop.style.display==='block'&&!PHL){pop.style.left='0px';pop.style.top='0px';try{wrapEl.scrollIntoView({block:'start'});}catch(e){}}
  },turned?60:120);
}
window.addEventListener('resize',onViewport); window.addEventListener('orientationchange',onViewport);
if(window.visualViewport) window.visualViewport.addEventListener('resize',onViewport);
/* ---------- the catch: a ring round the dot a line's end, or a note, would join if let go here (20 November 2026) ----------
   Shown while drawing with Pen, when Note is chosen, and while moving a note. In the hand's ink: it is the hand's own
   connection being made. Gone as soon as the pointer is away from every dot. */
var lastCatch=null;
function showCatch(p){
  lastCatch=p;
  var g=figEl.querySelector('#penlive'); if(!g) return;
  var ring=g.querySelector('.catchring'), n=p&&inPlot(p)?nearestNode(p[0],p[1],view,LY):null;
  if(!n){if(ring) ring.remove(); return;}
  if(!ring){ring=document.createElementNS('http://www.w3.org/2000/svg','circle'); ring.setAttribute('class','catchring'); ring.setAttribute('fill','none'); ring.setAttribute('stroke',HAND); ring.setAttribute('stroke-width','1.6'); ring.setAttribute('r','10'); g.appendChild(ring);}
  ring.setAttribute('cx',f2(PX(n.x,view,LY))); ring.setAttribute('cy',f2(PY(n.y,view,LY)));
}
function hideCatch(){lastCatch=null; var r=figEl.querySelector('.catchring'); if(r) r.remove();}
figEl.addEventListener('pointerleave',hideCatch);

/* ---------- Images on the plate (20 November 2026) ----------
   The editor's own images (visitors can't add them – they can email them instead). Defined on the spreadsheet's Images
   tab and carried in timeline.json; the web copies live in site/images/plate/ (npm run images). Each sits at a year on
   a thinker's lane (or at a plate height), shown by a quiet black corner-frame marker, and opens in the same pop-up as
   the notes and dots (#tip): same placement, same edge-keeping, same dismissal. The picture is fetched only when its
   pop-up first opens. Markers are in the pen layer, so they move with Turn and zoom as notes do; they always show
   (they are not other people's marks), and are not part of the Earlier arrangement. Exports carry the marker (with its
   alt text as a title in SVG), not the picture. Tab reaches each marker; focus or Enter opens it, Escape closes it. */
var IMAGES=(DATA.images||[]).filter(function(im){return im&&im.alt&&(im.src||im.book);}), IBY={}, IMG_OFF=false, imgRefocus=false;
IMAGES.forEach(function(im){IBY[im.id]=im;});
function imgXY(im){var y=im.strand?(SBY[im.strand]&&SBY[im.strand].lane):im.y; return (y==null||!isFinite(y))?null:[im.year,y];}
function imageMarker(x,y,im,exp){
  /* a book of the editor's (17 December 2026): a small closed book in print ink, its spine on the left – a text, like the
     strands' squares, but off any strand */
  if(im.book) return '<g'+(exp?'':' data-image="'+esc(im.id)+'" tabindex="0" role="button" aria-label="Book: '+esc(im.alt)+'" class="imk"')+'>'+(exp?'<title>Book: '+esc(im.alt)+'</title>':'')+
    '<rect x="'+f2(x-7)+'" y="'+f2(y-7)+'" width="14" height="14" fill="#fff" fill-opacity="0.85"/>'+(im.unread? /* not yet read: the book in outline (17 December 2026) */
      '<rect x="'+f2(x-3.6)+'" y="'+f2(y-5.1)+'" width="7.2" height="10.2" fill="#fff" stroke="#000" stroke-width="1.1"/><path d="M'+f2(x-1.6)+' '+f2(y-5.1)+'V'+f2(y+5.1)+'" stroke="#000" stroke-width="0.9"/></g>':
      '<rect x="'+f2(x-4)+'" y="'+f2(y-5.5)+'" width="8" height="11" fill="#000"/><path d="M'+f2(x-2.2)+' '+f2(y-5.5)+'V'+f2(y+5.5)+'" stroke="#fff" stroke-width="0.9"/></g>');
  var a=5, b=2, d='M'+f2(x-a)+' '+f2(y-b)+'V'+f2(y-a)+'H'+f2(x-b)+'M'+f2(x+b)+' '+f2(y-a)+'H'+f2(x+a)+'V'+f2(y-b)+'M'+f2(x+a)+' '+f2(y+b)+'V'+f2(y+a)+'H'+f2(x+b)+'M'+f2(x-b)+' '+f2(y+a)+'H'+f2(x-a)+'V'+f2(y+b);
  return '<g'+(exp?'':' data-image="'+esc(im.id)+'" tabindex="0" role="button" aria-label="Image: '+esc(im.alt)+'" class="imk"')+'>'+(exp?'<title>Image: '+esc(im.alt)+'</title>':'')+
    '<rect x="'+f2(x-7)+'" y="'+f2(y-7)+'" width="14" height="14" fill="#fff" fill-opacity="0.85"/><path d="'+d+'" fill="none" stroke="#000" stroke-width="1.4"/></g>';
}
function imageAt(px,py,rad){var best=null, bd=Infinity; IMAGES.forEach(function(im){var p=imgXY(im); if(!p) return; var dd=Math.hypot(PX(p[0],view,LY)-px,PY(p[1],view,LY)-py); if(dd<bd&&dd<=Math.max(rad,12)){bd=dd;best=im;}}); return best;}
/* animated GIFs on the plate (6 December 2026): shown exactly as supplied, fetched only when opened; for visitors who
   ask for less motion, the still of the first frame until they choose to play it (in the large view) */
/* the editor's captions (Images tab): titles between asterisks are set in italics – *Birth* – as titles are elsewhere
   (6 December 2026). Only in these captions, which are hers; visitors' words are never given this. */
function capText(t){return linkify(t).replace(/\*([^*<>]+)\*/g,'<i>$1</i>');}
function gifStill(im){return !!im.still&&mq('(prefers-reduced-motion: reduce)')&&!im._play;}
function imgSrc(im){return gifStill(im)?im.still:im.src;}
function imageTip(im,dw,dh){
  var links=(im.links||[]).map(function(id){var e=EBY[id]; return e?esc(e.strand+' '+e.year)+(entryTitle(e)?' – <i>'+esc(entryTitle(e))+'</i>':''):'';}).filter(Boolean);
  return (TOUCH?'<button class="tipx" aria-label="Close the image">×</button>':'')+
    '<div class="ts"><svg width="14" height="14" aria-hidden="true">'+imageMarker(7,7,im,true).replace(/<title>.*?<\/title>/,'')+'</svg><span>Image</span></div>'+
    '<img src="'+esc(imgSrc(im))+'" width="'+Math.round(dw)+'" height="'+Math.round(dh)+'" alt="'+esc(im.alt)+'" decoding="async">'+(gifStill(im)?'<div class="tn">A still from an animation – '+(TOUCH?'tap':'click')+' to open it and play it.</div>':'')+
    (im.caption?'<div class="te">'+capText(im.caption)+'</div>':'')+(im.credit?'<div class="tn">'+linkify(im.credit)+'</div>':'')+imgLink(im)+
    (links.length?'<div class="tn">On the figure: '+links.join('; ')+'</div>':'');
}
/* the picture at a sensible size: about a third of the screen on a computer; on a phone most of its width */
function showImage(im,ev){
  if(im.book){tip.classList.remove('timg'); tip.style.width=''; tip._im=null;
    showTip((TOUCH?'<button class="tipx" aria-label="Close">×</button>':'')+'<div class="ts"><svg width="14" height="14" aria-hidden="true">'+imageMarker(7,7,im,true).replace(/<title>.*?<\/title>/,'')+'</svg><span>Book</span></div>'+
      (im.caption?'<div class="te">'+capText(im.caption)+'</div>':'')+(im.credit?'<div class="tn">'+linkify(im.credit)+'</div>':'')+imgLink(im),ev); return;}
  var vw=window.innerWidth||800, vh=window.innerHeight||600, small=PHONE||vw<700;
  var dw=Math.min(im.still?Infinity:im.w, small?vw*0.85:Math.min(vw*0.34,520), (small?vh*0.42:vh*0.34)*im.w/im.h), dh=dw*im.h/im.w; /* GIFs all at the same size, whatever their own pixels */
  tip.classList.add('timg'); tip.style.width=Math.round(dw+20)+'px'; tip._im=im;
  showTip(imageTip(im,dw,dh)+'<div class="tn tenl">'+(TOUCH?'Tap the picture to enlarge it':'Click to enlarge')+'</div>',ev);
}
function showImageAt(el){var r=el.getBoundingClientRect(), im=IBY[el.getAttribute('data-image')]; if(im) showImage(im,{clientX:r.left+r.width/2,clientY:r.top+r.height/2});}
figEl.addEventListener('focusin',function(ev){var el=ev.target.closest&&ev.target.closest('[data-image]'); if(el) showImageAt(el);});
figEl.addEventListener('focusout',function(ev){var el=ev.target.closest&&ev.target.closest('[data-image]'); if(el&&!imgRefocus&&tip.classList.contains('timg')) hideTip();});
figEl.addEventListener('keydown',function(ev){var el=ev.target.closest&&ev.target.closest('[data-image]'); if(el&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault(); var im=IBY[el.getAttribute('data-image')]; if(im) openImageView(im,el);}});
tip.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('.tipx')){ev.preventDefault(); hideTip(); return;}
  if(ev.target.tagName==='IMG'&&tip.classList.contains('timg')&&tip._im){ev.preventDefault(); openImageView(tip._im);}});
/* the larger view: click a marker (or Enter on it, or tap the picture in its pop-up) to keep the image open, as large
   as the window allows, until it is closed – the ×, Escape, or a click outside it (20 November 2026) */
var iv=document.getElementById('imgview'), ivImg=iv&&iv.querySelector('img'), ivCap=iv&&iv.querySelector('.ivcap'), ivBack=null;
function openImageView(im,from){if(!iv) return; if(im.book){var bm=(from&&from.getBoundingClientRect)?from:figEl.querySelector('[data-image="'+im.id+'"]'); if(bm) showImageAt(bm); return;} /* a book has no picture to enlarge: its box stays */ hideTip(); ivBack=from||document.activeElement;
  ivImg.src=imgSrc(im); ivImg.alt=im.alt; ivImg.width=im.w; ivImg.height=im.h;
  /* a GIF, or any small picture (the 512-pixel 2022 original), is drawn large like the others, though it has few pixels of its own */
  if(im.still||Math.max(im.w,im.h)<800){var vw2=innerWidth||800, vh2=innerHeight||600, k=Math.min(vw2*0.9/im.w, vh2*0.8/im.h, 1200/im.w); ivImg.style.width=Math.round(im.w*k)+'px'; ivImg.style.height=Math.round(im.h*k)+'px'; ivImg.style.maxWidth='none';}
  else {ivImg.style.width=''; ivImg.style.height=''; ivImg.style.maxWidth='';}
  var links=(im.links||[]).map(function(id){var e=EBY[id]; return e?esc(e.strand+' '+e.year)+(entryTitle(e)?' – <i>'+esc(entryTitle(e))+'</i>':''):'';}).filter(Boolean);
  ivCap.innerHTML=(im.caption?'<div class="te">'+capText(im.caption)+'</div>':'')+(im.credit?'<div class="tn">'+linkify(im.credit)+'</div>':'')+imgLink(im)+(links.length?'<div class="tn">On the figure: '+links.join('; ')+'</div>':'')+(gifStill(im)?'<div class="tn">A still from an animation, shown still because your device asks for less motion. <button class="ivplay">Play the animation</button></div>':'');
  iv._im=im; iv.hidden=false; var x=iv.querySelector('.ivx'); if(x) try{x.focus({preventScroll:true});}catch(e){}}
function closeImageView(){if(!iv||iv.hidden) return; iv.hidden=true; ivImg.removeAttribute('src'); var b=ivBack; ivBack=null; if(b&&b.focus&&document.contains(b)) try{b.focus({preventScroll:true});}catch(e){}}
if(iv){iv.addEventListener('click',function(ev){var pb=ev.target.closest&&ev.target.closest('.ivplay'); if(pb&&iv._im){iv._im._play=true; ivImg.src=iv._im.src; pb.parentNode.remove(); return;}
  if(ev.target===iv||(ev.target.closest&&ev.target.closest('.ivx'))) closeImageView();});
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&!iv.hidden){ev.preventDefault(); ev.stopPropagation(); closeImageView();}},true);}

/* ---------- Returning waves (18 November 2026) ----------
   The sources' own waves run forward in time. An entry that returns to earlier work (the spreadsheet's "Returns to"
   column) also sends its waves back: click it and black rings travel backwards from it, and each earlier entry it
   returns to lights up as they arrive – later readings re-reading earlier ones. Print ink, not the hand: this is the
   data's own relation. Reduced motion: shown complete, then fades. */
var retAnim=null, RET_SPEED=16, RET_GAP=3;
function startReturn(id){
  var N=EBY[id]; if(!N||!N.returns||!N.returns.length) return false;
  var T=N.returns.map(function(r){return EBY[r];}).filter(function(t){return t&&vis[t.strand];}); if(!T.length) return false;
  var maxD=Math.max.apply(null,T.map(function(t){return Math.hypot(N.x-t.x,N.y-t.y);}));
  retAnim={id:id,t0:performance.now(),maxD:maxD,T:T,rm:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
  hideTip(); setStatus(N.strand+' '+N.year+' returns to '+T.map(function(t){return t.strand+' '+t.year;}).join(', ')+'.');
  figEl.classList.add('returning'); /* the rest of the pattern steps back while the waves return */
  (function loop(){if(!retAnim) return; draw(); figEl.classList.toggle('returning',retAlpha(retElapsed())>0.35); if(retAnim&&retDone()){retAnim=null; figEl.classList.remove('returning'); draw(); return;} requestAnimationFrame(loop);})();
  return true;
}
function retElapsed(){var a=retAnim; return a.rm?Math.max(a.maxD+RET_GAP,(performance.now()-a.t0)/1000*RET_SPEED*0.25+a.maxD):(performance.now()-a.t0)/1000*RET_SPEED;}
function retAlpha(el){var a=retAnim, end=a.maxD+RET_GAP*3; return el<=end?1:Math.max(0,1-(el-end)/(RET_SPEED*1.6));}
function retDone(){return retAlpha(retElapsed())<=0;}
function returnSVG(L,v,cid){
  var a=retAnim, N=EBY[a.id]; if(!N) return '';
  var el=retElapsed(), al=retAlpha(el), cx=PX(N.x,v,L), cy=PY(N.y,v,L), d='';
  for(var j=0;j<40;j++){var r=el-j*RET_GAP; if(r<=0) break; if(r>a.maxD+1) continue; var R=r*v.k; if(R>=0.8&&circleTouchesRectL(cx,cy,R,L)) d+=arcL(cx,cy,R);}
  var o='<g clip-path="url(#'+cid+')" opacity="'+f2(al)+'">';
  if(d) o+='<path d="'+d+'" fill="none" stroke="#000" stroke-width="'+f2(RING_W*2)+'"/>';
  a.T.forEach(function(t){var dist=Math.hypot(N.x-t.x,N.y-t.y); if(el<dist) return; var k=Math.min(1,(el-dist)/2);
    o+='<circle cx="'+f2(PX(t.x,v,L))+'" cy="'+f2(PY(t.y,v,L))+'" r="'+f2(7+5*(1-k))+'" fill="none" stroke="#000" stroke-width="1.6"/>';});
  return o+'</g>';
}

/* ---------- Earlier arrangement (18 November 2026) ----------
   One toggle in More tools: the plate as it stood before the last restructure (site/strata.json – stratum 1, the seven
   thinkers with Kittler's line, until 18 November 2026) laid faintly over the present one, as a visible record of the
   figure's own revisions. Drawn from the spreadsheet; marks are not part of it and never copied. (It replaces the Depth
   view prototype, which was tried and dropped the same day.) */
var EARLIER=false, STRATA=null, eSig='';
var dEl=document.getElementById('dlayers'), dSay=document.getElementById('depthSay'), earlierBtn=document.getElementById('earlierBtn');
var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function dWords(k){var p=String(k).split('-'); return (+p[2])+' '+MONTHS[+p[1]-1]+' '+p[0];}
fetch('strata.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).then(function(j){STRATA=(j&&j.strata)||[]; eSig=''; if(EARLIER) req();},function(){STRATA=[];});
/* an earlier plate: drawn from the spreadsheet with that stratum's thinkers and lanes, then the present data is restored */
function dPlateHTML(stm){
  var oL=LISTED, oE=DATA.entries, oU=under, oF=dFilter, oR=rings, names=stm.lanes.map(function(l){return l.strand;});
  try{
    LISTED=names.map(function(n,i){var d=DATA.strands.filter(function(x){return x.name===n;})[0]||{}; return {name:n,first:d.first,last:d.last,type:TYPES[n]||'solid',i:i,noline:false};});
    DATA.entries=oE.filter(function(e){return names.indexOf(e.strand)>=0;});
    under=null; dFilter=function(){return false;}; IMG_OFF=true;
    buildData(); rings=buildRings(LY.unit);
    return render(LY,view,{}).replace('<rect width="'+LY.w+'" height="'+LY.h+'" fill="#fff"/>','').replace(/(id="|url\(#)(lt-)?pc-/g,'$1$2pce-');
  } finally {LISTED=oL; DATA.entries=oE; under=oU; dFilter=oF; IMG_OFF=false; buildData(); rings=oR;}
}
function earlierAfterDraw(){
  if(!dEl) return;
  var stm=STRATA&&STRATA[0];
  if(!EARLIER||!stm||LY.long){if(dEl.innerHTML){dEl.innerHTML=''; eSig='';} if(dSay) dSay.hidden=true; return;}
  var sig=LY.w+'|'+LY.h+'|'+f2(view.x0)+','+f2(view.y0)+','+f2(view.k)+'|'+JSON.stringify(cutRecord())+'|'+stm.ended;
  if(sig!==eSig){eSig=sig; dEl.innerHTML='<div class="dlayer">'+dPlateHTML(stm)+'</div>';}
  dEl.style.top=figEl.offsetTop+'px'; dEl.style.left=figEl.offsetLeft+'px'; dEl.style.width=LY.w+'px'; dEl.style.height=LY.h+'px';
  if(dSay){dSay.hidden=false; var t='Earlier arrangement, shown faintly: the plate as it stood until '+dWords(stm.ended)+' – '+stm.lanes.length+' thinkers, Kittler with his own line.'; if(dSay.textContent!==t) dSay.textContent=t;}
}
function setEarlier(on){EARLIER=!!on; document.documentElement.classList.toggle('earlier',EARLIER); if(earlierBtn) earlierBtn.setAttribute('aria-pressed',String(EARLIER)); eSig=''; draw();}
if(earlierBtn) earlierBtn.onclick=function(){setEarlier(!EARLIER);};

if(LARGE) document.body.classList.add('large');
/* ?view=figure opens the page in Figure only (for embeds); Show controls and Escape still bring the controls back */
buildPage();
if(!LARGE&&/[?&]view=figure(&|$)/.test(location.search)) setFigOnly(true); else relayout();
HOME_TOOL=(!LARGE&&!TOUCH)?'pen':'hand'; setTool(HOME_TOOL); /* touch screens start in Hand, so a finger scrolls; Pen is one tap away */
syncConnect(); startSync(); countOnce('open');
} // end start()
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

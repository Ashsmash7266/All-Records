/* All Records v4 (31 Dec 2026; built on v3, 29 Dec 2026). Private to Ash: covers and videos belong to their owners.
   catalogue.json = songs + sets, art/<id>.webp = covers. YouTube plays the sound (needs the page to be opened from localhost or https). */
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
let CAT,songs=[],byId={},setsById={},all=[];
const ST=(()=>{try{return JSON.parse(localStorage.getItem('allrecords.v3'))||{}}catch{return{}}})();
ST.liked=ST.liked||[];ST.vol=ST.vol??70;ST.mode=ST.mode||'deck';
const save=()=>{try{localStorage.setItem('allrecords.v3',JSON.stringify(ST))}catch{}};
const PK={art:{b:null,x:{},u:{}},disc:{b:null,x:{},u:{}}};
const fromPack=(k,s)=>{const p=PK[k],x=p.x[s.id];if(!p.b||!x)return null;return p.u[s.id]||(p.u[s.id]=URL.createObjectURL(p.b.slice(x[0],x[0]+x[1],'image/webp')))};
const art=s=>(s.art&&fromPack('art',s))||s.img||'icon.svg';
const disc=s=>(s.disc&&fromPack('disc',s))||art(s);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)};

/* ---------- player ---------- */
const P={cur:null,queue:[],hist:[],playing:false,pos:0,shuffle:false,repeat:false,yt:null,ready:false,failed:false,clock:0,real:false};
function setColours(s){const r=document.documentElement.style,p=s?.pal||['#1a1512','#e8a15a','#ffd9a8'];r.setProperty('--c1',p[0]);r.setProperty('--c2',p[1]);r.setProperty('--c3',p[2])}
function loadYT(){return new Promise(res=>{
  if(!/^https?:$/.test(location.protocol)||/claude\.(ai|com)|claudeusercontent/.test(location.hostname)){res(false);return}
  if(window.YT&&YT.Player){res(true);return}
  const t=setTimeout(()=>res(false),5000),s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(t);res(false)};
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(t);res(true)};document.head.appendChild(s)})}
let ytWanted=null;
async function initYT(){
  const ok=await loadYT();if(!ok){P.failed=true;showNoYT();return}
  P.yt=new YT.Player('yt',{width:'640',height:'360',playerVars:{playsinline:1,rel:0,modestbranding:1,origin:location.origin},events:{
    onReady(){P.ready=true;P.yt.setVolume(ST.vol);if(ytWanted){const w=ytWanted;ytWanted=null;cueYT(w.s,w.go)}},
    onStateChange(e){if(e.data===0)next(true);else if(e.data===1){P.real=true;setPlaying(true)}else if(e.data===2&&P.real)setPlaying(false)},
    onError(){P.failed=true;showNoYT('YouTube would not play this one here.');if(P.playing)setTimeout(()=>next(true),1800)}}});
}
function showNoYT(note){const n=$('#noyt');n.hidden=false;if(P.yt?.getIframe)P.yt.getIframe().style.display='none';else $('#yt').style.display='none';
  $('#v-note').textContent=note||(location.protocol==='file:'||/claude/.test(location.hostname)?'Sound plays only when this page is opened on your PC (localhost). This preview has no sound.':'')}
function cueYT(s,go){const id=s.vid||s.aud;if(!id)return;if(!P.ready){ytWanted={s,go};return}
  P.failed=false;$('#noyt').hidden=true;P.yt.getIframe().style.display='';P.real=false;
  go?P.yt.loadVideoById(id):P.yt.cueVideoById(id)}
function setPlaying(v){if(P.playing===v)return;P.playing=v;paint();if(!v)P.clockT=0}
function select(s,go){
  if(P.cur&&P.cur!==s)P.hist.push(P.cur);P.cur=s;P.pos=0;ST.last=s.id;save();
  setColours(s);paint(true);
  const yurl='https://music.youtube.com/watch?v='+(s.vid||s.aud);
  $('#v-link').href=yurl;$('#v-cover').src=art(s);
  if(P.yt||ytWanted||!P.failed){P.real=false;cueYT(s,go)}
  P.playing=!!go;paint();
  if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:s.t,artist:s.by,artwork:[{src:new URL(art(s),location.href).href,sizes:'640x640',type:'image/webp'}]})}
}
function play(s,list){
  if(list){const i=list.indexOf(s);P.queue=[...list.slice(i+1),...list.slice(0,i)];if(P.shuffle)mix()}
  select(s,true)}
function mix(){for(let i=P.queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[P.queue[i],P.queue[j]]=[P.queue[j],P.queue[i]]}}
function next(auto){
  if(P.repeat&&auto&&P.cur){select(P.cur,true);return}
  if(!P.queue.length)P.queue=all.filter(s=>s!==P.cur).sort(()=>Math.random()-.5).slice(0,25);
  select(P.queue.shift(),true)}
function prev(){if(P.pos>4||!P.hist.length){seek(0);return}const s=P.hist.pop();if(P.cur)P.queue.unshift(P.cur);P.cur=null;select(s,true)}
function toggle(){if(!P.cur){play(all[0],all);return}
  if(P.yt&&P.ready&&!P.failed&&P.real){P.playing?P.yt.pauseVideo():P.yt.playVideo()}
  else if(P.yt&&P.ready&&!P.failed){P.yt.playVideo();P.playing=true;paint()}
  else{P.playing=!P.playing;paint()}}
function seek(t){P.pos=clamp(t,0,P.cur?P.cur.dur:0);if(P.yt&&P.ready&&P.real)P.yt.seekTo(P.pos,true)}
setInterval(()=>{ // clock: real position from YouTube, else a quiet stand-in clock so the preview still moves
  if(!P.cur)return;
  if(P.yt&&P.ready&&P.real&&P.yt.getCurrentTime){P.pos=P.yt.getCurrentTime()||P.pos;const d=P.yt.getDuration?.();if(d>1)P.cur.dur=Math.round(d)}
  else if(P.playing){P.pos+=.5;if(P.pos>=P.cur.dur)next(true)}
  tick()},500);

/* ---------- bar and stage ---------- */
function paint(full){$$('.disc').forEach(d=>{const on=P.cur&&d.dataset.id===P.cur.id;d.classList.toggle('on',!!on);d.classList.toggle('spin',!!on&&P.playing)});
  const s=P.cur;document.body.classList.toggle('playing',P.playing);$('#stage').classList.toggle('playing',P.playing);
  $('#play').innerHTML=P.playing?'&#10074;&#10074;':'&#9654;';
  $('#shuf').classList.toggle('on',P.shuffle);$('#rep').classList.toggle('on',P.repeat);
  if(!s)return;
  if(full){
    $('#b-title').textContent=s.t;$('#b-by').textContent=s.by;$('#b-cover').src=art(s);
    $('#s-title').textContent=s.t;$('#s-by').textContent=s.by+' · '+(setsById[s.set]?.t||'');
    for(const id of['d-cover','r-cover','r-frame'])$('#'+id).src=art(s);for(const id of['d-label','r-label'])$('#'+id).src=disc(s);if(typeof ROOM!=='undefined')ROOM.song(s);
    $('#r-title').textContent=s.t;$('#r-by').textContent=s.by;
    document.title=s.t+' · All Records';renderQueue();$$('.on[data-id]').forEach(e=>e.classList.remove('on'));$$('[data-id="'+s.id+'"]').forEach(e=>e.classList.add('on'));
  }
  likePaint()}
function tick(){const s=P.cur;if(!s)return;$('#t0').textContent=fmt(P.pos);$('#t1').textContent=fmt(s.dur);const sk=$('#seek');if(!tick.drag)sk.value=Math.round(P.pos/s.dur*1000)}
function likePaint(){const y=P.cur&&ST.liked.includes(P.cur.id);$$('.like').forEach(b=>b.classList.toggle('y',!!y))}
function like(id){const i=ST.liked.indexOf(id);i<0?ST.liked.push(id):ST.liked.splice(i,1);save();likePaint();if(page()==='liked')route()}
function mode(m){ST.mode=m;save();const st=$('#stage');st.dataset.mode=m;$$('.modes button').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));(typeof ROOM!=='undefined')&&ROOM.sync()}
function openStage(v){const st=$('#stage');st.hidden=!v;if(v)mode(ST.mode);(typeof ROOM!=='undefined')&&ROOM.sync()}
function renderQueue(){$('#qlist').innerHTML=P.queue.slice(0,40).map(s=>rowS(s,false)).join('')||'<p class="none">The queue is empty. Pick a record and it fills up.</p>'}

/* ---------- pages ---------- */
const page=()=>document.body.dataset.page;
const card=(s,list)=>`<button class="card" data-id="${s.id}" data-play="${list}"><div class="art"><img loading="lazy" src="${art(s)}" alt=""><span class="play">&#9654;</span></div><b>${esc(s.t)}</b><small>${esc(s.by)}</small></button>`;
const rowS=(s,n)=>`<div class="row-s${P.cur===s?' on':''}" data-id="${s.id}" role="button" tabindex="0" data-play="${n===false?'queue':'x'}"><img loading="lazy" src="${art(s)}" alt=""><span><b>${esc(s.t)}</b><small>${esc(s.by)}</small></span><button class="lk${ST.liked.includes(s.id)?' y':''}" data-like="${s.id}" aria-label="Like">${ST.liked.includes(s.id)?'&#9829;':'&#9825;'}</button><span class="d">${fmt(s.dur)}</span></div>`;
const FONT={tide:["Fraunces",600],drive:["Righteous",400],ember:["Alfa Slab One",400],grove:["Cormorant Garamond",700],orbit:["Comfortaa",700],dunes:["Marcellus",400],city:["Audiowide",400],aurora:["Josefin Sans",600],stage:["Abril Fatface",400],glass:["Cinzel Decorative",700],storm:["Anton",400],crystal:["Limelight",400],neon:["Tilt Neon",400]};
const discCard=s=>{const f=FONT[s.w]||['system-ui',700];return `<button class="disc${P.cur===s?' on':''}${P.cur===s&&P.playing?' spin':''}" data-id="${s.id}" data-play="ctx"><span class="dd"><img loading="lazy" src="${disc(s)}" alt=""></span><b style="font-family:'${f[0]}',system-ui,sans-serif;font-weight:${f[1]}">${esc(s.t)}</b><small><i class="pill ${s.src}">${s.src==='Billboard'?'Decade':s.src}</i>${esc(s.by)}</small></button>`};
const setSongs=id=>songs.filter(s=>s.set===id);
const LISTS=[
 {id:'top',t:'YouTube top 25',f:()=>songs.filter(s=>s.src==='YouTube'&&s.rank&&s.rank<=25).sort((a,b)=>a.rank-b.rank)},
 {id:'sp',t:'Spotify top 100',f:()=>songs.filter(s=>s.src==='Spotify'&&s.rank).sort((a,b)=>a.rank-b.rank).slice(0,100)},
 {id:'nf',t:'Songs from your shows',f:()=>songs.filter(s=>s.src==='Netflix')},
 {id:'dec',t:'The decade 2016 to 2025',f:()=>songs.filter(s=>s.src==='Billboard')},
 {id:'fast',t:'Loud and fast',f:()=>all.filter(s=>s.bpm>=118)},
 {id:'slow',t:'Late shift',f:()=>all.filter(s=>s.bpm&&s.bpm<=80)}];
const listById=id=>LISTS.find(l=>l.id===id);
function shelf(title,list,link){return `<h3 class="row">${esc(title)}${link?`<a data-nav="${link}">See all</a>`:''}</h3><div class="rail">${list.map(s=>card(s,'shelf')).join('')}</div>`}
function setCard(a){const ss=setSongs(a.id).slice(0,4);const imgs=ss.length>=4?`<div class="collage">${ss.map(s=>`<img loading="lazy" src="${art(s)}" alt="">`).join('')}</div>`:`<img loading="lazy" src="${ss[0]?art(ss[0]):'icon.svg'}" alt="">`;
  return `<button class="card" data-set="${a.id}"><div class="art">${imgs}</div><b>${esc(a.t)}</b><small>${a.n} songs · ${esc(a.by)}</small></button>`}
let ctxList=[];
function route(){
  const h=(location.hash||'#home').slice(1),[p,arg]=h.split('/');document.body.dataset.page=['home','search','records','sets','liked'].includes(p)?p:p==='set'||p==='list'?'sets':'home';
  const v=$('#view');let html='';
  if(p==='search'){v.innerHTML=`<h1>Search</h1><p class="sub">Songs, artists, sets</p><input id="sq" type="search" placeholder="Try Arcane, Djo, Dune" autocomplete="off" aria-label="Search" value="${esc(arg?decodeURIComponent(arg):'')}"><div id="sr"></div>`;const q=$('#sq');q.oninput=()=>doSearch(q.value);doSearch(q.value);if(!matchMedia('(pointer:coarse)').matches)q.focus();$('#main').scrollTop=0;return}
  if(p==='records'){const src=arg||'All';const list=all.filter(s=>src==='All'||s.src===src);ctxList=list;
    html=`<h1>Records</h1><p class="sub">Every song is a picture record, pressed with its own artwork. ${list.length} records.</p><div class="chips">${['All','Spotify','YouTube','Netflix','Billboard'].map(x=>`<button data-nav="records/${x}" class="${x===src?'on':''}">${x==='All'?'Everything':x==='Billboard'?'Decade':x}</button>`).join('')}</div><div class="discs">${list.map(discCard).join('')}</div>`}
  else if(p==='sets'){html=`<h1>Sets</h1><p class="sub">${CAT.sets.length} sets of records</p><div class="grid">${CAT.sets.filter(a=>a.n).map(setCard).join('')}</div>`}
  else if(p==='liked'){const l=ST.liked.map(i=>byId[i]).filter(Boolean);ctxList=l;html=`<h1>Liked</h1><p class="sub">${l.length} songs</p>${l.length?`<button class="btn" data-playall="1">&#9654; Play</button><div class="list" style="margin-top:14px">${l.map(s=>rowS(s)).join('')}</div>`:'<p class="none">Tap the heart on a song and it lands here.</p>'}`}
  else if(p==='set'||p==='list'){
    const a=p==='set'?setsById[arg]:listById(arg);if(!a){location.hash='#home';return}
    const l=p==='set'?setSongs(arg):a.f();ctxList=l;
    html=`<div class="hero"><div class="art">${l[0]?`<img src="${art(l[0])}" alt="">`:''}</div><div><p class="sub" style="margin:0">${p==='set'?'Set':'Playlist'}</p><h1>${esc(a.t)}</h1><p class="sub">${p==='set'?esc(a.by)+' · ':''}${l.length} songs${a.about?' · '+esc(a.about):''}</p><button class="btn" data-playall="1">&#9654; Play</button><button class="btn ghost" data-playall="shuf">&#8644; Shuffle</button></div></div><div class="list">${l.map(s=>rowS(s)).join('')}</div>`}
  else{ // home
    const last=byId[ST.last]||all[0];const rnd=[...all].sort((a,b)=>hash(a.id)-hash(b.id));
    const hr=new Date().getHours(),g=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
    html=`<h1>${g}, Ash</h1><p class="sub">${all.length} records · ${CAT.sets.filter(a=>a.n).length} sets</p>
    <div class="chips"><button data-act="shuffle-all" class="on">&#8644; Shuffle everything</button><button data-act="room">Open the Room</button></div>`+
    (ST.last?shelf('Pick up where you left off',[last,...rnd.slice(0,9)]):'')+
    LISTS.slice(0,4).map(l=>shelf(l.t,l.f().slice(0,12),'list/'+l.id)).join('')+
    `<h3 class="row">Sets<a data-nav="sets">See all</a></h3><div class="rail">${CAT.sets.filter(a=>a.n>2).slice(0,14).map(setCard).join('')}</div>`+
    shelf('Pulled at random',rnd.slice(10,26));ctxList=all}
  v.innerHTML=html;$('#main').scrollTop=0;shelfCtx=null}
let shelfCtx=null;
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0)+(new Date().getDate()))%99991;return h};
function doSearch(q){q=q.trim().toLowerCase();const r=$('#sr');if(!q){r.innerHTML='<p class="none">Type a song, artist or set.</p>';return}
  const w=q.split(/\s+/),hit=all.filter(s=>{const t=(s.t+' '+s.by+' '+(setsById[s.set]?.t||'')).toLowerCase();return w.every(x=>t.includes(x))});
  const hs=CAT.sets.filter(a=>a.n&&w.every(x=>(a.t+' '+a.by).toLowerCase().includes(x))).slice(0,8);ctxList=hit;
  r.innerHTML=(hs.length?`<h3 class="row">Sets</h3><div class="grid">${hs.map(setCard).join('')}</div>`:'')+`<h3 class="row">Songs (${hit.length})</h3><div class="list">${hit.slice(0,80).map(s=>rowS(s)).join('')||'<p class="none">Nothing like that in the crate.</p>'}</div>`;
  history.replaceState(null,'','#search/'+encodeURIComponent(q))}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target;
  let b=t.closest('[data-like]');if(b){e.stopPropagation();like(b.dataset.like);b.classList.toggle('y');b.innerHTML=b.classList.contains('y')?'&#9829;':'&#9825;';return}
  b=t.closest('[data-nav]');if(b){location.hash='#'+b.dataset.nav;return}
  b=t.closest('[data-set]');if(b){location.hash='#set/'+b.dataset.set;return}
  b=t.closest('[data-act]');if(b){if(b.dataset.act==='shuffle-all'){P.shuffle=true;const l=[...all].sort(()=>Math.random()-.5);play(l[0],l)}else if(b.dataset.act==='room'){if(!P.cur)select(all[Math.floor(Math.random()*all.length)],false);mode('room');openStage(true)}return}
  b=t.closest('[data-playall]');if(b){const l=[...ctxList];if(!l.length)return;if(b.dataset.playall==='shuf'){P.shuffle=true;l.sort(()=>Math.random()-.5)}play(l[0],l);return}
  b=t.closest('[data-id]');if(b&&b.dataset.play){const s=byId[b.dataset.id];if(b.dataset.play==='queue'){P.queue=P.queue.filter(x=>x!==s);select(s,true)}else{const l=b.dataset.play==='shelf'?$$('[data-id]',b.parentElement).map(x=>byId[x.dataset.id]):ctxList.includes(s)?ctxList:[s,...all];play(s,l)}}
});
document.addEventListener('keydown',e=>{const el=e.target;if(el.tagName==='INPUT'&&el.type!=='range'&&el.type!=='search')return;
  if(el.matches('.row-s')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();el.click();return}
  if(el.tagName==='INPUT'&&el.type==='search')return;
  if(e.key===' '&&el.tagName!=='BUTTON'){e.preventDefault();toggle()}
  else if(e.key==='ArrowRight'&&e.altKey)next();else if(e.key==='ArrowLeft'&&e.altKey)prev();else if(e.key==='Escape'){if(document.body.classList.contains('calm'))calm(false);else openStage(false)}});
$('#play').onclick=toggle;$('#next').onclick=()=>next();$('#prev').onclick=prev;
$('#shuf').onclick=()=>{P.shuffle=!P.shuffle;if(P.shuffle)mix();paint();toast(P.shuffle?'Shuffle on':'Shuffle off')};
$('#rep').onclick=()=>{P.repeat=!P.repeat;paint();toast(P.repeat?'Repeat this song':'Repeat off')};
$('#b-open').onclick=()=>{if(!P.cur)return toast('Pick a record first');openStage(true)};
$('#close').onclick=()=>openStage(false);
const calm=v=>{document.body.classList.toggle('calm',v);if(v&&P.cur){mode('room');openStage(true)}if(typeof ROOM!=='undefined')setTimeout(()=>ROOM.fit(),50);if(v&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});if(!v&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
$('#mon').onclick=()=>{if(!P.cur)select(all[Math.floor(Math.random()*all.length)],false);calm(true)};$('#calmx').onclick=()=>calm(false);
$('#qbtn').onclick=()=>{const q=$('#queue');q.hidden=!q.hidden;renderQueue()};
$$('.modes button').forEach(b=>b.onclick=()=>mode(b.dataset.mode));
$('#s-like').onclick=$('#b-like').onclick=()=>P.cur&&like(P.cur.id);
$('#seek').oninput=e=>{tick.drag=true;P.cur&&($('#t0').textContent=fmt(e.target.value/1000*P.cur.dur))};
$('#seek').onchange=e=>{tick.drag=false;P.cur&&seek(e.target.value/1000*P.cur.dur)};
$('#vol').oninput=e=>{ST.vol=+e.target.value;save();P.yt&&P.ready&&P.yt.setVolume(ST.vol)};
if('mediaSession' in navigator){const m=navigator.mediaSession;m.setActionHandler('play',toggle);m.setActionHandler('pause',toggle);m.setActionHandler('nexttrack',()=>next());m.setActionHandler('previoustrack',prev)}
window.addEventListener('hashchange',route);

/* ---------- Cortana link (PC only, localhost). Same commands as the old window. ---------- */
function cortana(){
  if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return;
  const U='http://localhost:8848',ask=async(p,o)=>{try{const r=await fetch(U+p,o);return r.ok?await r.json():null}catch{return null}};
  const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
  const find=q=>{q=norm(q);if(!q)return null;const w=q.split(' ');let best=null,bs=0;for(const s of all){const t=norm(s.t),tb=t+' '+norm(s.by);let sc=0;if(t===q)sc=100;else if(t.includes(q))sc=60;else if(tb.includes(q))sc=50;else if(w.every(x=>tb.includes(x)))sc=40;if(sc>bs){bs=sc;best=s}}return bs>=40?best:null};
  const run=c=>{const a=c.action,g=c.arg;
   if(a==='play'){if(!P.playing)toggle()}else if(a==='pause'){if(P.playing)toggle()}else if(a==='toggle')toggle();
   else if(a==='next')next();else if(a==='prev')prev();
   else if(a==='play_song'){const s=find(g);if(s)play(s,[s,...all])}
   else if(a==='view'){const m={deck:'deck',room:'room',video:'video'}[g];if(m){mode(m);if(P.cur)openStage(true)}}
   else if(a==='volume'){const v=clamp(+g||0,0,100);$('#vol').value=v;$('#vol').oninput({target:$('#vol')})}
   else if(a==='shuffle'){const q=norm(g),l=all.filter(x=>norm(x.t+' '+x.by+' '+(setsById[x.set]?.t||'')).includes(q)).sort(()=>Math.random()-.5);if(l.length)play(l[0],l)}};
  setInterval(async()=>{const r=await ask('/cmd/next');if(r?.cmds)for(const c of r.cmds)try{run(c)}catch{}},1000);
  setInterval(()=>ask('/now',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({song:P.cur?.t,artist:P.cur?.by,playing:!!P.playing,view:ST.mode,source:'yt'})}),3000);
}

/* ---------- start ---------- */
Promise.all([fetch('catalogue.json').then(r=>r.json()),...['art','disc'].map(k=>fetch(k+'.json').then(r=>r.json()).catch(()=>({})))]).then(([c,ax,dx])=>{PK.art.x=ax;PK.disc.x=dx;
  /* big cover packs load after the first screen, then repaint */
  ['art','disc'].forEach(k=>fetch(k+'.pack').then(r=>r.blob()).then(b=>{PK[k].b=b;if(typeof route==='function'){route();paint(true)}}).catch(()=>{}));
  CAT=c;songs=c.songs;for(const s of songs)byId[s.id]=s;for(const a of c.sets)setsById[a.id]=a;
  all=songs.filter(s=>!s.same);for(const s of songs)s.al={src:s.src,own:0};
  $('#lists').innerHTML=LISTS.map(l=>`<button data-nav="list/${l.id}">${esc(l.t)}</button>`).join('');
  const last=byId[ST.last];if(last){P.cur=last;select(last,false)}
  route();paint(true);tick();initYT();cortana();
  {const q=new URLSearchParams(location.search).get('stage');if(q){const s=byId[new URLSearchParams(location.search).get('song')]||all[3];select(s,false);P.playing=true;paint();mode(q);openStage(true)}}
  window.AR={P,play,next,prev,toggle,mode,openStage,select,all:()=>all,byId};
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}).catch(e=>{$('#view').innerHTML='<p class="none">Could not load catalogue.json. Open this page through the Cortana server or the preview link, not by double-clicking the file.<br><small>'+esc(e.message||e)+'</small></p>';console.error(e)});

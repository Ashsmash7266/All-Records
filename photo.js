/* photo.js - the photoreal Room. The room itself is a Blender (Cycles) render in photo/*.webp; this file lays the live parts on top:
   your cover on the sleeve and framed print, the picture-disc spinning on the platter, a rendered brass tonearm that sweeps over
   and drops on the record then follows the song, lamp glow on the beat, and soft wall lines. No WebGL, so it runs on any phone.
   Needs the app globals P, art, disc, all, setsById, play, toggle, mode, and photo/meta.json written by tools/room/post.py. */
const PHOTO=(()=>{
  const W=1800,H=900;let X=null;
  const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e};
  const px=(q)=>q.map(p=>[p[0]*W,p[1]*H]);
  /* homography from the unit square to a quad (TL,TR,BR,BL), returned as a CSS matrix3d for an element of size s x s */
  function H3(q,sw,sh){sh=sh||sw;
    const src=[[0,0],[sw,0],[sw,sh],[0,sh]],A=[],B=[];
    for(let i=0;i<4;i++){const[x,y]=src[i],[u,v]=q[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);B.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);B.push(v)}
    const n=8;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[B[i],B[m]]=[B[m],B[i]];
      for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];B[r]-=f*B[i]}}
    const h=Array(n);for(let i=n-1;i>=0;i--){let s2=B[i];for(let c=i+1;c<n;c++)s2-=A[i][c]*h[c];h[i]=s2/A[i][i]}
    return{h,css:`matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`}}
  function inv(h,x,y){ /* screen point -> unit coords (0..1) of the quad */
    const a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],k=h[7];
    const det=a*(e-f*k)-b*(d-f*g)+c*(d*k-e*g);
    const m=[[(e-f*k),(c*k-b),(b*f-c*e)],[(f*g-d),(a-c*g),(c*d-a*f)],[(d*k-e*g),(b*g-a*k),(a*e-b*d)]];
    const X1=m[0][0]*x+m[0][1]*y+m[0][2],Y1=m[1][0]*x+m[1][1]*y+m[1][2],Z1=m[2][0]*x+m[2][1]*y+m[2][2];return[X1/Z1,Y1/Z1]}
  const inPoly=(p,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){if((q[i][1]>p[1])!==(q[j][1]>p[1])&&p[0]<(q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c}return c};
  const loadImg=u=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('missing '+u));i.src=u});

  async function start(room){
    const meta=await (await fetch('photo/meta.json')).json();
    const S={meta,room,spin:0,vel:0,phase:0,lyI:-1,lyKey:'',px:0,py:0,drag:null,t:0};X=S;
    const root=el('div','ph',room);const bg=el('img','ph-bg',root);bg.src='photo/plate.webp';bg.draggable=false;const st=el('div','ph-stage',root);S.root=root;S.st=st;
    const plate=el('img','ph-plate',st);plate.src='photo/plate.webp';plate.draggable=false;
    await new Promise((res,rej)=>{plate.onload=res;plate.onerror=()=>rej(new Error('missing photo/plate.webp'))});
    const Q=meta.quads;
    /* cover on a standing sleeve and a darker print on the wall */
    const mk=(q,cls,ar)=>{ar=ar||1;const e=el('div',cls,st);e.style.width=1000*ar+'px';e.style.height='1000px';const g=H3(px(q),1000*ar,1000);e.style.transform=g.css;S[cls+'H']=g.h;const i=el('img','',e);return{e,i,g}};
    S.sleeve=mk(Q.sleeve,'ph-sleeve');S.print=mk(Q.print,'ph-print',1.64);
    /* picture disc */
    const pq=px(Q.platter),pe=el('div','ph-disc',st);pe.style.width=pe.style.height='1000px';const pg=H3(pq,1000);pe.style.transform=pg.css;S.pg=pg;
    S.dimg=el('img','',pe);S.disc=pe;
    const hl=el('img','ph-hl',st);hl.src='photo/hilite.webp';hl.draggable=false;
    /* arm frames: two layers for cross fades */
    S.arms={};S.armEls=[el('img','ph-arm',st),el('img','ph-arm',st)];
    const names=[];for(let i=0;i<8;i++)names.push('s'+i);for(let i=0;i<20;i++)names.push('p'+i);
    const bx=meta.armBox;S.armEls.forEach(e=>{e.style.left=bx.x0*W+'px';e.style.top=bx.y0*H+'px';e.style.width=(bx.x1-bx.x0)*W+'px';e.style.height=(bx.y1-bx.y0)*H+'px';e.draggable=false});
    const ld=n=>loadImg('photo/arm_'+n+'.webp').then(i=>{S.arms[n]=i.src}).catch(()=>{});
    await ld('s0');names.filter(n=>n!=='s0').forEach(n=>ld(n)); /* the rest load in the background */
    S.armEls[0].src=S.arms.s0;
    /* lamp glow, wall text, vignette */
    S.glow=el('div','ph-glow',st);const L=Q.lamp;S.glow.style.left=L[0]*W+'px';S.glow.style.top=(L[1]*H-25)+'px';
    S.txt=el('div','ph-txt',st);for(let i=0;i<3;i++)el('p','',S.txt);
    {const z=px(Q.textzone),w=z[1][0]-z[0][0];S.txt.style.left=z[0][0]+'px';S.txt.style.top=(z[0][1]+70)+'px';S.txt.style.width=w+'px';S.txt.style.fontSize=Math.round(w*.082)+'px'}
    el('div','ph-vig',root);
    /* ---- the amp: two VU meters, a 2 x 12 LED ladder, four knobs and a speed fader, all drawn live over the render ---- */
    S.vu=Q.vu.map(q=>{const e=el('div','ph-vu',st);e.style.width='270px';e.style.height='200px';e.style.transform=H3(px(q),270,200).css;
      e.innerHTML='<svg viewBox="0 0 270 200" width="270" height="200"><defs><radialGradient id="vg'+Math.random().toString(36).slice(2,5)+'" cx=".5" cy="1.1" r="1"><stop offset="0" stop-color="#fff3cf"/><stop offset="1" stop-color="#f0b95d"/></radialGradient></defs><rect width="270" height="200" fill="#f6d089"/>'+
      Array.from({length:21},(_,i)=>{const a=(-48+i*4.8)*Math.PI/180,big=i%5===0,r1=150,r2=r1+(big?26:14),cx=135,cy=185;return '<line x1="'+(cx+Math.sin(a)*r1)+'" y1="'+(cy-Math.cos(a)*r1)+'" x2="'+(cx+Math.sin(a)*r2)+'" y2="'+(cy-Math.cos(a)*r2)+'" stroke="'+(i>14?'#c9201c':'#2a1a0c')+'" stroke-width="'+(big?6:3)+'"/>'}).join('')+
      '<text x="135" y="118" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="40" fill="#2a1a0c">VU</text><g class="nd" style="transform-origin:135px 185px"><line x1="135" y1="185" x2="135" y2="36" stroke="#1a0d08" stroke-width="5" stroke-linecap="round"/></g><rect x="0" y="0" width="270" height="200" fill="none" stroke="#0007" stroke-width="10"/></svg>';
      return{e,nd:e.querySelector('.nd'),v:0}});
    {const e=el('div','ph-led',st);e.style.width='250px';e.style.height='200px';e.style.transform=H3(px(Q.led),250,200).css;S.led=e;S.ledc=[];for(let r=0;r<12;r++)for(let c=0;c<2;c++){const d=el('i','',e);d.className='l'+(r>=10?' r':r>=7?' a':'');d.style.gridRow=String(12-r);d.style.gridColumn=String(c+1);S.ledc.push(d)}}
    S.kv=JSON.parse(localStorage.getItem('ar-room-knobs')||'null')||[.62,.6,.85];S.kv[3]=Math.min(1,Math.max(0,(ST.vol??80)/100));
    S.knob=Q.knobs.map((q,i)=>{const e=el('div','ph-knob'+(i===3?' big':''),st);e.style.width=e.style.height='100px';e.style.transform=H3(px(q),100).css;const p=el('b','',e);return{e,p,q:px(q)}});
    S.rates=[.5,.75,1,1.25,1.5];S.ri=2;S.fq=px(Q.fader);S.fh=el('div','ph-fader',st);
    S.vp=document.querySelector('.pane[data-pane=video]');S.stg=document.getElementById('stage');
    S.vq=px(Q.screen);{const e=el('div','ph-scr',st);e.style.width='640px';e.style.height='360px';e.style.transform=H3(S.vq,640,360).css;S.scr=el('img','',e)}
if(S.vp){S.vp.classList.add('ph-vp')}
    applyKnobs(S);setRate(S,2,true);setInterval(()=>{if(S.stg&&S.stg.dataset.mode!=='room'){S.stg.classList.remove('ph-on');if(S.vp)S.vp.style.transform=''}},250);
    /* look-around: the scene eases toward the mouse (a few degrees, never drastic) */
    S.lx=S.ly=0;S.mx=S.my=0;S.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!S.reduce)addEventListener('pointermove',e=>{if(S.drag)return;S.mx=e.clientX/innerWidth-.5;S.my=e.clientY/innerHeight-.5},{passive:true});
    /* pointer */
    const toSt=e=>{const b=root.getBoundingClientRect();return[(e.clientX-b.left-S.ox)/S.sc,(e.clientY-b.top-S.oy)/S.sc]};
    const onDisc=p=>{const[u,v]=inv(S.pg.h,p[0],p[1]);return Math.hypot(u/1000-.5,v/1000-.5)<.5};
    const radOf=p=>{const[u,v]=inv(S.pg.h,p[0],p[1]);return Math.hypot(u/1000-.5,v/1000-.5)*2*.14};
    root.addEventListener('dragstart',e=>e.preventDefault());root.style.touchAction='none';root.style.userSelect='none';
    root.addEventListener('pointerdown',e=>{e.preventDefault();const p=toSt(e);
      const ki=S.knob.findIndex(k=>{const c=k.q.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]),r=Math.hypot(k.q[0][0]-k.q[2][0],k.q[0][1]-k.q[2][1])/2*1.15;return Math.hypot(p[0]-c[0],p[1]-c[1])<Math.max(r,16)});
      const fd=Math.abs(p[0]-S.fq[0][0])<26&&p[1]>S.fq[1][1]-22&&p[1]<S.fq[0][1]+22;
      const ar=ki<0&&!fd&&nearArm(S,p);
      S.drag={p,moved:false,arm:ar,disc:ki<0&&!fd&&!ar&&onDisc(p),a:ang(S,p),sleeve:ki<0&&!fd&&inPoly(p,px(Q.sleeve)),knob:ki,v0:ki>=0?S.kv[ki]:0,fader:fd,screen:ki<0&&!fd&&inPoly(p,S.vq)};root.setPointerCapture(e.pointerId)});
    root.addEventListener('pointermove',e=>{const b=root.getBoundingClientRect();S.px=((e.clientX-b.left)/b.width-.5);S.py=((e.clientY-b.top)/b.height-.5);const d=S.drag;if(!d)return;const p=toSt(e);
      if(Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>10)d.moved=true;
      if(d.knob>=0&&d.moved){const v=Math.max(0,Math.min(1,d.v0-(p[1]-d.p[1])/450));S.kv[d.knob]=v;applyKnobs(S);if(d.knob===3){ST.vol=Math.round(v*100);try{save()}catch(e){}const vi=document.getElementById('vol');if(vi)vi.value=ST.vol;try{P.yt&&P.ready&&P.yt.setVolume(ST.vol)}catch(e){}}else save2(S);return}
      if(d.fader){const a=S.fq[0],b2=S.fq[1],dx=b2[0]-a[0],dy=b2[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy);const i=Math.round(Math.max(0,Math.min(1,t))*4);if(i!==S.ri)setRate(S,i);return}
      if(d.arm&&d.moved&&P.cur){const r=radOf(p),dur=P.cur.dur||200,f=Math.min(1,Math.max(0,(.125-r)/.075));
        if(r>.135)hint(S,'Let go to pause');else{hint(S,fmt2(f*dur));seekT(S,f*dur)}return}
      if(d.disc&&d.moved&&P.cur){const a=ang(S,p);let dd=a-d.a;if(dd>Math.PI)dd-=2*Math.PI;if(dd<-Math.PI)dd+=2*Math.PI;d.a=a;
        S.scratching=true;S.spin+=dd;S.vel=0;const now=performance.now();S.flick=dd/Math.max(.008,(now-(S.lastT||now))/1000)*.35;S.lastT=now;
        S.sc0=(S.sc0==null?P.pos:S.sc0)+dd/(2*Math.PI)*7.2;const dur=P.cur.dur||200;S.sc0=Math.max(0,Math.min(dur-1,S.sc0));hint(S,fmt2(S.sc0));seekT(S,S.sc0)}});
    root.addEventListener('pointerleave',()=>{if(!S.drag)root.style.cursor=''});
    root.addEventListener('pointermove',e=>{if(S.drag){root.style.cursor='grabbing';return}const p=toSt(e);
      const ki=S.knob.some(k=>{const c=k.q.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]),r=Math.hypot(k.q[0][0]-k.q[2][0],k.q[0][1]-k.q[2][1])/2*1.15;return Math.hypot(p[0]-c[0],p[1]-c[1])<Math.max(r,16)});
      const fd=Math.abs(p[0]-S.fq[0][0])<26&&p[1]>S.fq[1][1]-22&&p[1]<S.fq[0][1]+22;
      root.style.cursor=ki||fd?'ns-resize':nearArm(S,p)?'grab':onDisc(p)?'grab':(inPoly(p,px(Q.sleeve))||inPoly(p,S.vq))?'pointer':''});
    const up=e=>{const d=S.drag;S.drag=null;S.scratching=false;if(S.hint)S.hint.hidden=true;root.style.cursor='';
      if(d&&d.moved&&d.arm&&P.cur&&P.playing){const r=radOf(toSt(e));if(r>.135||r<.025)toggle()}
      if(d&&d.moved&&d.disc){S.vel=Math.max(-8,Math.min(8,S.flick||0))}
      if(!d||d.moved)return;if(d.knob>=0||d.fader)return;if(d.screen){toggle();return}if(d.sleeve)mode('cover');else if(d.disc)toggle();else{const p=toSt(e);if(onDisc(p))toggle()}};
    root.addEventListener('pointerup',up);root.addEventListener('pointercancel',()=>{S.drag=null});
    S.tips={};for(const k in (meta.tips||{})){const v=meta.tips[k];S.tips[k]=[v.tip[0]*W,v.tip[1]*H]}S.pivot=meta.tips&&meta.tips.s0?[meta.tips.s0.pivot[0]*W,meta.tips.s0.pivot[1]*H]:null;S.curTip=S.tips.s0||null;window.__PS=S;S.hint=document.getElementById('hint');
    S.vh=H3(S.vq,640,360).css;size();if(P.cur)setSong(P.cur);return S}

  const fmt2=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  function hint(S,txt){if(S.hint){S.hint.textContent=txt;S.hint.hidden=false}}
  function seekT(S,t){const n=performance.now();if(n-(S.lastSeek||0)<70)return;S.lastSeek=n;try{seek(t)}catch(e){}}
  function ang(S,p){const[u,v]=inv(S.pg.h,p[0],p[1]);return Math.atan2(v/1000-.5,u/1000-.5)}
  function nearArm(S,p){const a=S.pivot,b=S.curTip;if(!a||!b)return false;const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let t=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;t=Math.max(.15,Math.min(1.08,t));return Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1])<34}
  const save2=S=>localStorage.setItem('ar-room-knobs',JSON.stringify(S.kv.slice(0,3)));
  function applyKnobs(S){S.knob.forEach((k,i)=>{k.p.style.transform='rotate('+(-135+S.kv[i]*270)+'deg)'});
    if(S.stg)S.stg.style.setProperty('--scr',String(.25+S.kv[0]*1.1));
    S.txt.style.opacity=String(Math.min(1,S.kv[2]*1.15))}
  function setRate(S,i,quiet){S.ri=Math.max(0,Math.min(4,i));const a=S.fq[0],b=S.fq[1],t=S.ri/4;
    S.fh.style.left=(a[0]+(b[0]-a[0])*t)+'px';S.fh.style.top=(a[1]+(b[1]-a[1])*t)+'px';
    if(!quiet)try{P.yt&&P.ready&&P.yt.setPlaybackRate(S.rates[S.ri])}catch(e){}}
  function size(){const S=X;if(!S)return;const b=S.room.getBoundingClientRect();if(!b.width||!b.height)return;
    const asp=b.width/b.height,por=asp<.9;S.root.classList.toggle('por',por);
    const x0=por?.03:0,x1=por?.82:1,rw=W*(x1-x0),rh=H;
    const sc=Math.min(b.width/rw,b.height/rh);S.sc=sc;S.cx=b.width/2;S.cy=b.height/2;
    S.ox=b.width/2-sc*W*(x0+x1)/2;S.oy=b.height/2-sc*H/2;tf(S)}
  function tf(S){const ry=S.lx*6,rx=-S.ly*4,s=`translate(${S.cx}px,${S.cy}px) perspective(1500px) rotateY(${ry}deg) rotateX(${rx}deg) translate(${-S.cx}px,${-S.cy}px) translate(${S.ox+S.lx*-30}px,${S.oy+S.ly*-18}px) scale(${S.sc})`;
    S.st.style.transform=s;if(S.vp){const on=S.stg&&S.stg.classList.contains('ph-on');S.vp.style.transform=on?s:'';S.vp.style.setProperty('--vh',S.vh||'none')}
    const bg=S.root.firstChild;if(bg)bg.style.transform=`translate(${S.lx*18}px,${S.ly*10}px) scale(1.02)`}

  function setSong(s){const S=X;if(!S||!s)return;S.cur=s;S.lyI=-1;
    S.sleeve.i.src=art(s);S.dimg.src=disc(s);if(S.scr)S.scr.src=art(s);
    const i=all.indexOf(s),prev=all[(i-1+all.length)%all.length];S.print.i.src=art(prev)}
  function lines(s){const st=(setsById[s.set]||{}).t||'';return[s.t,'by '+s.by,st?'from '+st:'',s.bpm?Math.round(s.bpm)+' beats a minute':'',s.rank?'number '+s.rank+' on the list':'',s.t].filter(Boolean)}
  function wall(S){const s=P.cur;if(!s)return;const L=lines(s),i=Math.floor(P.pos/6)%L.length;if(i===S.lyI&&S.lyKey===s.id)return;S.lyI=i;S.lyKey=s.id;
    const p=S.txt.children,prev=L[(i+L.length-1)%L.length];p[0].textContent=prev===L[i]?'':prev;p[1].textContent=L[i];p[2].textContent=L[(i+1)%L.length]}

  function showArm(S,a,b,mix){const ta=S.tips[a],tb=S.tips[b||a];if(ta&&tb)S.curTip=[ta[0]+(tb[0]-ta[0])*mix,ta[1]+(tb[1]-ta[1])*mix]; /* a,b frame names; mix 0..1 weight of b */
    if(!S.arms[a])a='s0';if(!S.arms[b])b=a;const[e0,e1]=S.armEls;if(e0.dataset.n!==a){e0.src=S.arms[a];e0.dataset.n=a}if(e1.dataset.n!==b){e1.src=S.arms[b];e1.dataset.n=b}
    e0.style.opacity=mix>.99?0:1;e1.style.opacity=mix}
  function frame(dt){const S=X;if(!S||!S.cur)return;const pl=P.playing;S.t+=dt;wall(S);
    const dur=S.cur.dur||200,f=Math.min(1,Math.max(0,P.pos/dur));
    S.phase+=((pl?8:0)-S.phase)*Math.min(1,dt*(pl?2.4:2.0));if(Math.abs((pl?8:0)-S.phase)<.01)S.phase=pl?8:0;
    const ph=S.phase,pi=Math.min(19,Math.max(0,f*19)),p0=Math.floor(pi),p1=Math.min(19,p0+1);
    if(ph<=7){const i=Math.floor(ph),j=Math.min(7,i+1);showArm(S,'s'+i,'s'+j,ph-i)}
    else{const mix=ph-7;const pf='p'+(mix>.5?p0:p0);showArm(S,'s7','p'+(pi-p0>.5?p1:p0),mix)}
    /* platter */
    if(!S.scratching){S.sc0=null;S.vel+=((pl?3.5:0)-S.vel)*Math.min(1,dt*(pl?1.6:.9));S.spin+=S.vel*dt}S.dimg.style.transform=`rotate(${S.spin}rad)`;
    /* lamp pulse */
    const bpm=S.cur.bpm||100,beat=(P.pos*bpm/60)%1,pulse=pl?Math.exp(-beat*3.2):0;
    const vs=.35+.65*(S.kv[3]);
    S.vu.forEach((m,i)=>{const tg=pl?Math.min(1,(.26+.5*pulse*(i?.9:1)+.1*Math.sin(S.t*3.1+i*1.7)**2+.05*Math.random())*vs*1.25):0;m.v+=(tg-m.v)*Math.min(1,dt*(tg>m.v?16:5));m.nd.style.transform='rotate('+(-48+m.v*96)+'deg)';
      for(let r=0;r<12;r++){const on=m.v*13>r;S.ledc[r*2+i].classList.toggle('on',on)}});
    S.glow.style.opacity=(.5+.4*pulse+.03*Math.sin(S.t*7))*Math.min(1.4,S.kv[1]*1.6);
    if(!S.drag){S.lx+=(S.mx-S.lx)*Math.min(1,dt*2.6);S.ly+=(S.my-S.ly)*Math.min(1,dt*2.6)}else{S.lx*=.9;S.ly*=.9}
    if(!(S.drag&&S.drag.knob===3)){const vv=Math.min(1,Math.max(0,(+ST.vol||0)/100));if(Math.abs(vv-S.kv[3])>.004){S.kv[3]=vv;applyKnobs(S)}}
    tf(S);const on=S.room.classList.contains('ph')&&S.stg&&S.stg.dataset.mode==='room';S.stg&&S.stg.classList.toggle('ph-on',!!on)}
  return{start,size,frame,setSong,get ready(){return !!X}}
})();

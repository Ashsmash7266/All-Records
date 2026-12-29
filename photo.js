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
    await Promise.all(names.map(n=>loadImg('photo/arm_'+n+'.webp').then(i=>{S.arms[n]=i.src})));
    S.armEls[0].src=S.arms.s0;
    /* lamp glow, wall text, vignette */
    S.glow=el('div','ph-glow',st);const L=Q.lamp;S.glow.style.left=L[0]*W+'px';S.glow.style.top=(L[1]*H-25)+'px';
    S.txt=el('div','ph-txt',st);for(let i=0;i<3;i++)el('p','',S.txt);
    el('div','ph-vig',root);
    /* pointer */
    const toSt=e=>{const b=root.getBoundingClientRect();return[(e.clientX-b.left-S.ox)/S.sc,(e.clientY-b.top-S.oy)/S.sc]};
    const onDisc=p=>{const[u,v]=inv(S.pg.h,p[0],p[1]);return Math.hypot(u/1000-.5,v/1000-.5)<.5};
    const radOf=p=>{const[u,v]=inv(S.pg.h,p[0],p[1]);return Math.hypot(u/1000-.5,v/1000-.5)*2*.14};
    root.addEventListener('pointerdown',e=>{const p=toSt(e);S.drag={p,moved:false,disc:onDisc(p),sleeve:inPoly(p,px(Q.sleeve))};root.setPointerCapture(e.pointerId)});
    root.addEventListener('pointermove',e=>{const b=root.getBoundingClientRect();S.px=((e.clientX-b.left)/b.width-.5);S.py=((e.clientY-b.top)/b.height-.5);const d=S.drag;if(!d)return;const p=toSt(e);
      if(Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>10)d.moved=true;
      if(d.disc&&d.moved&&P.cur){const r=radOf(p);const f=Math.min(1,Math.max(0,(.125-r)/.075));P.seek(f*(P.cur.dur||200))}});
    const up=e=>{const d=S.drag;S.drag=null;if(!d||d.moved)return;if(d.sleeve)mode('cover');else if(d.disc)toggle();else{const p=toSt(e);if(onDisc(p))toggle()}};
    root.addEventListener('pointerup',up);root.addEventListener('pointercancel',()=>{S.drag=null});
    size();if(P.cur)setSong(P.cur);return S}

  function size(){const S=X;if(!S)return;const b=S.room.getBoundingClientRect();if(!b.width||!b.height)return;
    const asp=b.width/b.height,por=asp<.9;S.root.classList.toggle('por',por);
    const sc=por?b.width/(W*.62):Math.max(b.width/W,b.height/H);S.sc=sc;const fx=por?.37:.5,fy=asp>2?.3:.5;
    S.ox=por?b.width/2-W*sc*fx:Math.min(0,Math.max(b.width-W*sc,b.width/2-W*sc*fx));S.oy=por?b.height/2-H*sc*.5:Math.min(0,Math.max(b.height-H*sc,b.height/2-H*sc*fy));
    S.st.style.transform=`translate(${S.ox}px,${S.oy}px) scale(${sc})`}

  function setSong(s){const S=X;if(!S||!s)return;S.cur=s;S.lyI=-1;
    S.sleeve.i.src=art(s);S.dimg.src=disc(s);
    const i=all.indexOf(s),prev=all[(i-1+all.length)%all.length];S.print.i.src=art(prev)}
  function lines(s){const st=(setsById[s.set]||{}).t||'';return[s.t,'by '+s.by,st?'from '+st:'',s.bpm?Math.round(s.bpm)+' beats a minute':'',s.rank?'number '+s.rank+' on the list':'',s.t].filter(Boolean)}
  function wall(S){const s=P.cur;if(!s)return;const L=lines(s),i=Math.floor(P.pos/6)%L.length;if(i===S.lyI&&S.lyKey===s.id)return;S.lyI=i;S.lyKey=s.id;
    const p=S.txt.children,prev=L[(i+L.length-1)%L.length];p[0].textContent=prev===L[i]?'':prev;p[1].textContent=L[i];p[2].textContent=L[(i+1)%L.length]}

  function showArm(S,a,b,mix){ /* a,b frame names; mix 0..1 weight of b */
    const[e0,e1]=S.armEls;if(e0.dataset.n!==a){e0.src=S.arms[a];e0.dataset.n=a}if(e1.dataset.n!==b){e1.src=S.arms[b];e1.dataset.n=b}
    e0.style.opacity=mix>.99?0:1;e1.style.opacity=mix}
  function frame(dt){const S=X;if(!S||!S.cur)return;const pl=P.playing;S.t+=dt;wall(S);
    const dur=S.cur.dur||200,f=Math.min(1,Math.max(0,P.pos/dur));
    S.phase+=((pl?8:0)-S.phase)*Math.min(1,dt*(pl?2.4:2.0));if(Math.abs((pl?8:0)-S.phase)<.01)S.phase=pl?8:0;
    const ph=S.phase,pi=Math.min(19,Math.max(0,f*19)),p0=Math.floor(pi),p1=Math.min(19,p0+1);
    if(ph<=7){const i=Math.floor(ph),j=Math.min(7,i+1);showArm(S,'s'+i,'s'+j,ph-i)}
    else{const mix=ph-7;const pf='p'+(mix>.5?p0:p0);showArm(S,'s7','p'+(pi-p0>.5?p1:p0),mix)}
    /* platter */
    S.vel+=((pl?3.5:0)-S.vel)*Math.min(1,dt*(pl?1.6:.9));S.spin+=S.vel*dt;S.dimg.style.transform=`rotate(${S.spin}rad)`;
    /* lamp pulse */
    const bpm=S.cur.bpm||100,beat=(P.pos*bpm/60)%1,pulse=pl?Math.exp(-beat*3.2):0;S.glow.style.opacity=.5+.4*pulse+.03*Math.sin(S.t*7);
    S.st.style.setProperty('--par',`${S.px*-10}px`);S.root.style.setProperty('--px',`${S.px*14}px`)}
  return{start,size,frame,setSong,get ready(){return !!X}}
})();

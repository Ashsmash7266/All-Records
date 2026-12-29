/* reel.js - the Room, rebuilt in 3D after the reel (vinylformacos) and the Cortana Music deck:
   dark slatted wall above, warm lit plaster below with big soft wall lines, a cream turntable with a picture disc and a
   brass tonearm that drops onto the record, the sleeve on a stand, a framed print, a lamp, and a stack of other records.
   Everything reacts to the song: the lamp pulses on the beat, the arm follows the song, the wall lines move with the clock.
   Uses THREE3 (old/three.js) and the app globals: P, art, disc, all, byId, play, toggle, mode. */
const REEL=(()=>{
  const T=window.THREE3;let R=null;
  const col=(h)=>new T.Color(h);
  function wood(w,h,base,grain,n){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=0;i<n;i++){g.strokeStyle=grain+(8+(i*7)%22).toString(16).padStart(2,'0');g.lineWidth=1+(i%3);g.beginPath();const y=(i*53)%h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+(i%5)-2,w*.6,y-(i%7)+3,w,y+(i%4));g.stroke()}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
  function init(canvas,box){
    const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false});r.setPixelRatio(Math.min(devicePixelRatio||1,2));
    r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
    const sc=new T.Scene();sc.background=col('#0d0807');sc.fog=new T.Fog('#0d0807',9,18);
    const cam=new T.PerspectiveCamera(34,1,.1,40);
    const S={r,sc,cam,box,songs:{},tex:{},spin:0,vel:0,armR:.95,armLift:1,lamp:1,lyI:-1,lyKey:'',tx:0,ty:0,drag:null,queueSongs:[],hit:[]};
    /* lights */
    sc.add(new T.AmbientLight('#ffd9b0',.35));
    const lamp=new T.PointLight('#ffb15c',16,9,1.6);lamp.position.set(2.15,1.15,.15);sc.add(lamp);S.lampL=lamp;
    const wash=new T.SpotLight('#ffc98a',30,12,1.0,.8,1.2);wash.position.set(-.4,3.3,2.4);wash.target.position.set(-.8,1.4,-1);sc.add(wash,wash.target);S.wash=wash;
    const kick=new T.DirectionalLight('#7c8cff',.25);kick.position.set(-4,3,3);sc.add(kick);
    /* wall: dark slats on top, plaster below */
    const slatTex=wood(512,512,'#3a2417','#150b06',70);slatTex.repeat.set(1,1);
    const slatMat=new T.MeshStandardMaterial({map:slatTex,roughness:.8,color:'#8a6244'});
    for(let i=0;i<44;i++){const m=new T.Mesh(new T.BoxGeometry(.26,2.4,.12),slatMat);m.position.set(-5.5+i*.26,3.27,-1.1);sc.add(m)}
    const back=new T.Mesh(new T.PlaneGeometry(14,3),new T.MeshStandardMaterial({color:'#070403',roughness:1}));back.position.set(0,2.6,-1.2);sc.add(back);
    const pl=new T.Mesh(new T.PlaneGeometry(14,2.3),new T.MeshStandardMaterial({color:'#e8cdb0',roughness:.95}));pl.position.set(0,.9,-1);sc.add(pl);S.plaster=pl;
    const trim=new T.Mesh(new T.BoxGeometry(14,.07,.1),new T.MeshStandardMaterial({color:'#2a1a10',roughness:.6}));trim.position.set(0,2.05,-.98);sc.add(trim);
    /* warm glow strip under the slats */
    const glow=new T.Mesh(new T.PlaneGeometry(14,.22),new T.MeshBasicMaterial({color:'#ffb066',transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false}));glow.position.set(0,1.97,-.99);sc.add(glow);
    /* desk */
    const deskT=wood(1024,512,'#5a3524','#24100a',90);deskT.repeat.set(3,1);
    const desk=new T.Mesh(new T.BoxGeometry(9,.14,3.4),new T.MeshStandardMaterial({map:deskT,roughness:.5,color:'#b98363'}));desk.position.set(0,-.07,.55);sc.add(desk);
    const below=new T.Mesh(new T.PlaneGeometry(20,8),new T.MeshStandardMaterial({color:'#0b0605',roughness:1}));below.rotation.x=-Math.PI/2;below.position.y=-.5;sc.add(below);
    /* turntable */
    const TT=new T.Group();TT.position.set(.25,0,.35);sc.add(TT);S.tt=TT;
    const plinth=new T.Mesh(new T.BoxGeometry(2.1,.2,1.55),new T.MeshStandardMaterial({color:'#efe4d2',roughness:.55}));plinth.position.y=.1;TT.add(plinth);
    const edge=new T.Mesh(new T.BoxGeometry(2.12,.03,1.57),new T.MeshStandardMaterial({color:'#b79f84',roughness:.5}));edge.position.y=.03;TT.add(edge);
    const C=new T.Vector3(-.2,.2,.02);S.C=C;
    const rim=new T.Mesh(new T.CylinderGeometry(.68,.68,.05,64),new T.MeshStandardMaterial({color:'#bfa97f',metalness:.8,roughness:.3}));rim.position.copy(C).y+=.025;TT.add(rim);
    const plat=new T.Group();plat.position.copy(C).y+=.06;TT.add(plat);S.plat=plat;
    const dm=new T.MeshStandardMaterial({color:'#111',roughness:.35,metalness:.3});
    const vin=new T.Mesh(new T.CylinderGeometry(.62,.62,.012,64),dm);plat.add(vin);
    const label=new T.Mesh(new T.CircleGeometry(.62,64),new T.MeshStandardMaterial({color:'#fff',roughness:.4,metalness:.1}));label.rotation.x=-Math.PI/2;label.position.y=.0085;plat.add(label);S.label=label;
    const spin=new T.Mesh(new T.CylinderGeometry(.015,.015,.04,12),new T.MeshStandardMaterial({color:'#ddd',metalness:1,roughness:.2}));spin.position.y=.02;plat.add(spin);
    const knob=new T.Mesh(new T.CylinderGeometry(.035,.035,.03,16),new T.MeshStandardMaterial({color:'#c9a45a',metalness:.9,roughness:.3}));knob.position.set(.8,.215,.55);TT.add(knob);
    /* tonearm */
    const pivot=new T.Vector3(.72,.2,-.42);S.pivot=pivot;
    const base=new T.Mesh(new T.CylinderGeometry(.09,.1,.13,24),new T.MeshStandardMaterial({color:'#222',roughness:.4,metalness:.4}));base.position.copy(pivot).y+=.07;TT.add(base);
    const armG=new T.Group();armG.position.copy(pivot).y+=.15;TT.add(armG);S.armG=armG;
    const armM=new T.Mesh(new T.CylinderGeometry(.013,.013,1,10),new T.MeshStandardMaterial({color:'#d6b36a',metalness:.9,roughness:.25}));armM.rotation.z=Math.PI/2;armM.position.x=.5;armG.add(armM);S.armM=armM;
    const head=new T.Mesh(new T.BoxGeometry(.13,.025,.06),new T.MeshStandardMaterial({color:'#1a1a1a',roughness:.5}));armG.add(head);S.head=head;
    const cw=new T.Mesh(new T.CylinderGeometry(.04,.04,.1,16),new T.MeshStandardMaterial({color:'#777',metalness:.7,roughness:.4}));cw.rotation.z=Math.PI/2;cw.position.x=-.12;armG.add(cw);
    /* sleeve on a stand */
    const SL=new T.Group();SL.position.set(-1.9,0,-.05);SL.rotation.y=.12;sc.add(SL);S.sl=SL;
    const slv=new T.Mesh(new T.PlaneGeometry(1.05,1.05),new T.MeshStandardMaterial({color:'#fff',roughness:.6}));slv.position.y=.66;slv.rotation.x=-.06;SL.add(slv);S.slv=slv;
    const st=new T.Mesh(new T.BoxGeometry(1.3,.08,.2),new T.MeshStandardMaterial({color:'#7a5232',roughness:.5}));st.position.set(0,.04,.08);SL.add(st);
    const lip=new T.Mesh(new T.BoxGeometry(1.3,.06,.04),new T.MeshStandardMaterial({color:'#7a5232',roughness:.5}));lip.position.set(0,.1,.17);SL.add(lip);
    /* framed print */
    const fr=new T.Group();fr.position.set(1.05,1.55,-.95);sc.add(fr);
    const frm=new T.Mesh(new T.BoxGeometry(1.5,1.05,.07),new T.MeshStandardMaterial({color:'#1b1410',roughness:.5}));fr.add(frm);
    const mat=new T.Mesh(new T.PlaneGeometry(1.34,.9),new T.MeshStandardMaterial({color:'#efe6d8',roughness:.9}));mat.position.z=.04;fr.add(mat);
    const prt=new T.Mesh(new T.PlaneGeometry(1.1,.68),new T.MeshStandardMaterial({color:'#444',roughness:.8}));prt.position.z=.045;fr.add(prt);S.print=prt;
    /* lamp */
    const LP=new T.Group();LP.position.set(2.35,0,-.35);sc.add(LP);S.lp=LP;
    const lb=new T.Mesh(new T.CylinderGeometry(.2,.24,.06,32),new T.MeshStandardMaterial({color:'#9a7a3c',metalness:.9,roughness:.3}));lb.position.y=.03;LP.add(lb);
    const ls=new T.Mesh(new T.CylinderGeometry(.03,.03,.45,12),new T.MeshStandardMaterial({color:'#9a7a3c',metalness:.9,roughness:.3}));ls.position.y=.27;LP.add(ls);
    const bulb=new T.Mesh(new T.SphereGeometry(.09,24,16),new T.MeshBasicMaterial({color:'#ffe2a8'}));bulb.position.y=.62;LP.add(bulb);S.bulb=bulb;
    const shade=new T.Mesh(new T.SphereGeometry(.24,32,20,0,Math.PI*2,0,Math.PI*.78),new T.MeshStandardMaterial({color:'#ffd9a0',emissive:'#ff9a3c',emissiveIntensity:.9,transparent:true,opacity:.82,roughness:.4,side:T.DoubleSide}));shade.position.y=.64;shade.scale.y=1.25;LP.add(shade);S.shade=shade;
    const halo=new T.Sprite(new T.SpriteMaterial({map:null,color:'#ffb35c',transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));
    {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,190,110,1)');gr.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);halo.material.map=new T.CanvasTexture(c)}
    halo.scale.set(1.8,1.8,1);halo.position.set(0,.68,0);LP.add(halo);S.halo=halo;
    /* a stack of other records lying on the desk */
    S.stack=[];const SK=new T.Group();SK.position.set(1.7,0,.95);sc.add(SK);S.skg=SK;
    for(let i=0;i<3;i++){const m=new T.Mesh(new T.BoxGeometry(.95,.012,.95),[0,1,2,3,4,5].map((k)=>new T.MeshStandardMaterial({color:k===2?'#ffffff':'#d8cdbd',roughness:.6})));
      m.position.set((i%2?.05:-.04),.012+i*.014,0);m.rotation.y=(i-1)*.14;SK.add(m);S.stack.push(m)}
    /* wall lines */
    const tc=document.createElement('canvas');tc.width=2048;tc.height=512;const tg=tc.getContext('2d');
    const tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;tt.anisotropy=4;
    const tm=new T.Mesh(new T.PlaneGeometry(3.3,.825),new T.MeshBasicMaterial({map:tt,transparent:true,depthWrite:false}));tm.position.set(-1.45,1.62,-.985);sc.add(tm);
    S.tc=tc;S.tg=tg;S.tt=tt;S.tm=tm;
    S.raycaster=new T.Raycaster();
    /* pointer */
    const ptr=e=>{const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*2-1,y:-((e.clientY-b.top)/b.height*2-1),px:e.clientX,py:e.clientY}};
    const pick=p=>{S.raycaster.setFromCamera({x:p.x,y:p.y},cam);const objs=[plat,vin,label,slv,armM,...S.stack];const h=S.raycaster.intersectObjects(objs,false)[0];return h?h:null};
    const deskPt=p=>{S.raycaster.setFromCamera({x:p.x,y:p.y},cam);const pln=new T.Plane(new T.Vector3(0,1,0),-.26);const v=new T.Vector3();return S.raycaster.ray.intersectPlane(pln,v)?TT.worldToLocal(v):null};
    canvas.addEventListener('pointerdown',e=>{const p=ptr(e);const h=pick(p);S.drag={p0:p,moved:false,hit:h&&h.object,seek:false};
      if(h&&(h.object===armM)||(h&&(h.object===vin||h.object===label||h.object===plat)&&false))S.drag.seek=true;canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener('pointermove',e=>{const p=ptr(e);S.tx=p.x;S.ty=p.y;const d=S.drag;if(!d)return;
      if(Math.hypot(p.x-d.p0.x,p.y-d.p0.y)>.02)d.moved=true;
      if(d.seek&&d.moved){const q=deskPt(p);if(q){const rr=Math.hypot(q.x-S.C.x,q.z-S.C.z);const f=1-Math.min(1,Math.max(0,(rr-.25)/.35));const dur=P.cur?.dur||200;P.seek(f*dur)}}});
    const up=e=>{const d=S.drag;S.drag=null;if(!d||d.moved)return;const o=d.hit;
      if(!o){return}
      if(o===slv)mode('cover');
      else if(S.stack.includes(o)){const s=S.queueSongs[S.stack.indexOf(o)];if(s)play(s,[s,...all.filter(x=>x!==s)])}
      else toggle()};
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',()=>{S.drag=null});
    canvas.addEventListener('pointerleave',()=>{S.tx=0;S.ty=0});
    return S}
  const loader=new T.TextureLoader();loader.setCrossOrigin('anonymous');
  function tex(url,cb){if(!url)return;loader.load(url,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;cb(t)},undefined,()=>{})}
  function setSong(s){const S=R;if(!S||!s)return;
    S.cur=s;const pal=s.pal||['#1a1512','#e8a15a','#ffd9a8'];
    tex(art(s),t=>{S.slv.material.map=t;S.slv.material.needsUpdate=true});
    tex(disc(s),t=>{t.center.set(.5,.5);S.label.material.map=t;S.label.material.needsUpdate=true});
    /* other records: the songs around this one in the list */
    const i=all.indexOf(s),near=[-1,1,2].map(d=>all[(i+d+all.length)%all.length]);S.queueSongs=near;
    near.forEach((n,k)=>tex(art(n),t=>{const m=S.stack[k];m.material[2].map=t;m.material[2].needsUpdate=true;if(k===0){S.print.material.map=t;S.print.material.color.set('#8a8a8a');S.print.material.needsUpdate=true}}));
    S.lampC=new T.Color(pal[1]).lerp(new T.Color('#ffb15c'),.65);S.lyI=-1}
  function lines(s){const st=(setsById[s.set]||{}).t||'';return[s.t,'by '+s.by,st?'from '+st:'',s.bpm?Math.round(s.bpm)+' beats a minute':'',s.rank?'number '+s.rank+' on the list':'',s.t].filter(Boolean)}
  function drawWall(S){const s=P.cur;if(!s)return;const L=lines(s);const i=Math.floor(P.pos/6)%L.length;if(i===S.lyI&&S.lyKey===s.id)return;S.lyI=i;S.lyKey=s.id;
    const g=S.tg,W=S.tc.width,H=S.tc.height;g.clearRect(0,0,W,H);g.textBaseline='top';
    const rows=[[L[(i+L.length-1)%L.length]===L[i]?'':L[(i+L.length-1)%L.length],.2,96],[L[i],1,128],[L[(i+1)%L.length],.2,96]];
    let y=14;for(const [txt,al,fs0] of rows){if(!txt)continue;let fs=fs0;g.font=fs+'px Georgia,"Times New Roman",serif';while(g.measureText(txt).width>W-60&&fs>40){fs-=4;g.font=fs+'px Georgia,"Times New Roman",serif'}
      g.fillStyle='rgba(72,40,22,'+al+')';g.fillText(txt,30,y);y+=fs*1.22}
    S.tt.needsUpdate=true}
  function size(){const S=R;if(!S)return;const b=S.box.getBoundingClientRect();if(!b.width||!b.height)return;S.r.setSize(b.width,b.height,false);S.cam.aspect=b.width/b.height;
    const asp=S.cam.aspect,por=asp<.9,ext=por?1.8:3.15;S.por=por;
    S.sl.position.set(por?-1.2:-1.9,0,por?-.35:-.05);S.lp.position.x=por?1.85:2.35;S.tm.position.x=por?.2:-1.45;S.lampL.position.x=S.lp.position.x-.2;const fov=S.cam.fov*Math.PI/180;const dist=ext/(Math.tan(fov/2)*asp);S.dist=Math.max(4.6,Math.min(dist,12));S.cam.updateProjectionMatrix()}
  function frame(dt){const S=R;if(!S)return;const s=P.cur,pl=P.playing;
    drawWall(S);
    const bpm=(s&&s.bpm)||100,beat=(P.pos*bpm/60)%1,pulse=pl?Math.exp(-beat*3.2):0;
    /* platter */
    S.vel+=((pl?3.5:0)-S.vel)*Math.min(1,dt*(pl?1.6:.9));S.spin+=S.vel*dt;S.plat.rotation.y=-S.spin;
    /* arm: drops on the record when playing and follows the song; lifts back to rest when paused */
    const dur=(s&&s.dur)||200,f=Math.min(1,Math.max(0,P.pos/dur));
    const want=pl?.58-.33*f:.95;
    S.armR+=(want-S.armR)*Math.min(1,dt*(pl?2.2:1.6));S.armLift+=((pl?0:1)-S.armLift)*Math.min(1,dt*3);
    const dirP=Math.atan2(S.pivot.z-S.C.z,S.pivot.x-S.C.x),ang=dirP+.9,stx=S.C.x+Math.cos(ang)*S.armR,stz=S.C.z+Math.sin(ang)*S.armR;
    const dx=stx-S.pivot.x,dz=stz-S.pivot.z,len=Math.hypot(dx,dz);
    S.armG.rotation.y=Math.atan2(-dz,dx);S.armM.scale.y=len;S.armM.position.x=len/2;S.head.position.x=len;S.head.rotation.y=0;
    S.armG.position.y=S.pivot.y+.15+S.armLift*.06;S.armG.rotation.z=-S.armLift*.04;
    /* lamp + glow breathe with the beat */
    const flick=.96+.04*Math.sin(performance.now()/130);
    S.lampL.intensity=(13+4*pulse)*flick;S.halo.material.opacity=.42+.25*pulse;S.shade.material.emissiveIntensity=.8+.5*pulse;S.wash.intensity=19+3*pulse;
    /* camera: slow drift and a small lean toward the pointer */
    const t=performance.now()/1000;const cx=Math.sin(t*.15)*.12+S.tx*.45,cy=1.25+S.ty*.1+Math.sin(t*.11)*.03;
    S.cam.position.set(cx+(S.por?.3:0),cy+(S.por?.55:.45),S.dist);S.cam.lookAt(cx*.35+(S.por?.3:0),S.por?1.0:.98,0);
    S.r.render(S.sc,S.cam)}
  return{
    get ready(){return !!R},
    start(canvas,box){R=init(canvas,box);size();return R},
    setSong,size,frame,
    dispose(){if(R){R.r.dispose();R=null}}
  };
})();

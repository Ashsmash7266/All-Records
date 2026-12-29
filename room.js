/* room.js - the Room view: the old app's real 3D record deck (old/stage.js + three.js, unchanged copies) inside All Records v3,
   with the reel's warm lamp, a vignette and big soft title text on top. Loads only when the Room is first opened.
   If 3D cannot start (no WebGL) the flat CSS room underneath stays. */
const ROOM=(()=>{
  const R={stage:null,loading:false,flat:false,on:false,last:0};
  const load=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('could not load '+src));document.head.appendChild(s)});
  const MAP={deck:'record',needle:'needle',cover:'cover',room:'record'};
  const wanted=()=>!$('#stage').hidden&&!!MAP[$('#stage').dataset.mode];
  async function start(){
    if(R.stage||R.loading||R.flat)return;R.loading=true;
    try{
      for(const f of['three.js','worlds.js','worlds2.js','shim.js','art.js','stage.js'])await load('old/'+f);
      const st=startStage($('#gl'),$('#room'));R.stage=st;st.mode='record';
      st.onTap=(w,s)=>{if(s)play(s,[s,...all.filter(x=>x!==s)]);else if(w==='sleeve')mode(ST.mode==='cover'?'deck':'cover');else if(w==='deck'||w==='disc')toggle()};
      st.onHint=t=>{const h=$('#hint');h.textContent=t;h.hidden=!t};
      $('#room').classList.add('gl');fit();{const h=$('#hint');h.textContent='Drag the arm to move through the song. Tap the sleeve for the cover. Tap a crate record to play it.';h.hidden=false;setTimeout(()=>{if(h.textContent.startsWith('Drag the arm'))h.hidden=true},6000)}if(P.cur)st.setSong(P.cur,true);
    }catch(e){R.flat=true;$('#room').classList.remove('gl');console.warn('3D deck failed, using the flat room',e)}
    R.loading=false;sync();
  }
  let lyKey='',lyI=-1;
  function lines(s){const st=(setsById[s.set]||{}).t||'';return[s.t,'by '+s.by,st?'from '+st:'',(s.bpm?Math.round(s.bpm)+' beats a minute':''),s.rank?('number '+s.rank+' on the list'):'',s.t].filter(Boolean)}
  function lyr(){const s=P.cur;if(!s)return;const L=lines(s),el=$('#ly');if(!el)return;if(lyKey!==s.id){lyKey=s.id;lyI=-1}
    const i=Math.floor(P.pos/6)%L.length;if(i===lyI)return;lyI=i;const p=el.children;p[0].textContent=L[(i+L.length-1)%L.length]===L[i]?'':L[(i+L.length-1)%L.length];p[1].textContent=L[i];p[2].textContent=L[(i+1)%L.length]}
  function fit(){const st=R.stage;if(!st)return;const r=$('#room').getBoundingClientRect();if(!r.width||!r.height)return;st.size();
    const tall=r.height>r.width*1.1;st.free={l:0,r:r.width,t:r.height*(tall?.26:.25),b:r.height};}
  function loop(t){
    if(!R.on)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-R.last)/1000||.016);R.last=t;
    const cur=P.cur;if(cur){const b=P.pos*(cur.bpm||100)/60,k=b%1,h=(b*2)%1,pl=P.playing;
      PL.B=pl?Math.exp(-k*3.2)*.7:PL.B*.9;PL.M=pl?(.3+.25*Math.sin(b*.8)**2):PL.M*.9;PL.H=pl?Math.exp(-h*3)*.5:PL.H*.9;
      for(let i=0;i<64;i++)PL.fft[i]=pl?Math.max(0,(.5+.4*Math.sin(b*.7+i*.4))*(1-i/90)*(.6+.4*PL.B)):PL.fft[i]*.92;PL.vol=ST.vol/100}
    lyr();$('#room .vig').style.opacity=P.playing?.82+.18*Math.exp(-((P.pos*(cur?.bpm||100)/60)%1)*3):1;
    try{R.stage.frame(dt)}catch(e){R.flat=true;R.on=false;$('#room').classList.remove('gl');console.warn(e)}}
  function sync(){const w=wanted();if(w&&!R.stage&&!R.flat){start();return}
    const on=w&&!!R.stage&&!R.flat;if(on)R.stage.mode=MAP[$('#stage').dataset.mode];if(on&&!R.on){R.on=true;fit();requestAnimationFrame(t=>{R.last=t;loop(t)})}else if(!on)R.on=false;if(on)fit()}
  function song(s){if(R.stage)try{R.stage.setSong(s,!R.on)}catch(e){console.warn(e)}}
  addEventListener('resize',()=>{if(R.on)fit()});
  return{sync,song,fit,get stage(){return R.stage},get on(){return R.on},get flat(){return R.flat}};
})();

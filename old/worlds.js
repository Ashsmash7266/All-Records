/* Eight living worlds. Each is a fragment shader that takes three colours (A dark, C main, D bright), a per-song variation V,
   and the music (B bass, M mids, H highs). The same world looks different for every song. */
const PRE=`precision highp float;uniform vec2 R,O,P;uniform float T,B,M,H,V;uniform vec3 A,C,D;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
const mat2 Q=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=Q*p*2.03;a*=.5;}return s;}
float stars(vec2 u,float k){vec2 g=u*k,i=floor(g),f=fract(g)-.5;float r=h2(i);vec2 o=vec2(h2(i+7.),h2(i+13.))-.5;float d=length(f-o*.7);return step(.86,r)*smoothstep(.09,.0,d)*(.5+.5*sin(T*(1.+r*3.)+r*60.));}
`;
const POST=`void main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y)-O;vec3 c=world(u);c=max(c,0.);c=c/(1.+c*.35)*1.18;c=pow(c,vec3(.92));vec2 q=gl_FragCoord.xy/R-.5;c*=1.-dot(q,q)*.7;c+=(h2(gl_FragCoord.xy+T)-.5)/160.;gl_FragColor=vec4(c,1.);}`;
const WORLDS={
tide:`
float wv(vec2 p){float s=0.,a=.34+.12*V+B*.05;vec2 d=vec2(.3,1.);float w=.55,t=T*1.1;for(int i=0;i<5;i++){float x=dot(d,p)*w+t;s+=a*(exp(sin(x)-1.)*1.6-.6);p+=d*cos(x)*a*.35;d=Q*d;w*=1.75;a*=.52;t*=1.18;}return s;}
vec3 mo(){return normalize(vec3(.32-P.x*.05,.30+.16*V,1.));}
vec3 sky(vec3 r){vec3 m=mo();float d=max(dot(r,m),0.);vec3 c=mix(C*.55+D*.12,A,smoothstep(0.,.5,r.y));vec2 q=r.xz/(r.y+.12);float cl=smoothstep(.45,.95,fbm(q*.9+vec2(T*.03,V*9.)));c=mix(c,C*.7+D*.35*pow(d,6.),cl*.5*smoothstep(0.,.2,r.y));c+=D*(pow(d,40.)*.3+pow(d,400.)*.4);c=mix(c,D*1.25+.12,smoothstep(.9975,.9982,d)*(1.-cl*.35)*(.86+.14*n2(r.xy*60.)));return c;}
vec3 world(vec2 u){vec3 ro=vec3(P.x*.3,2.1,T*.5),r=normalize(vec3(u.x-P.x*.05,u.y-.12+sin(T*.4)*.012,1.75));vec3 c;
 if(r.y<-.004){float t=min(ro.y/-r.y,220.);for(int i=0;i<6;i++){vec3 p=ro+r*t;t=mix(t,(ro.y-wv(p.xz))/-r.y,.7);}vec3 p=ro+r*t;float e=.02+t*.012;float h=wv(p.xz);vec3 n=normalize(vec3(h-wv(p.xz+vec2(e,0)),e*1.6,h-wv(p.xz+vec2(0,e))));n=normalize(mix(n,vec3(0,1,0),clamp(t/160.,0.,.75)));
  vec3 f=reflect(r,n);f.y=abs(f.y);float fr=.04+.96*pow(1.-max(dot(n,-r),0.),5.);c=mix(A*.45+C*.10,sky(f),clamp(fr*1.1,0.,1.));float s=max(dot(f,mo()),0.);c+=D*(pow(s,90.)*.9+pow(s,900.)*2.5);c+=C*.35*max(h,0.)*exp(-t*.05);c+=(D*.6+.25)*smoothstep(.42,.72,h+n2(p.xz*7.)*.18)*exp(-t*.06)*(.35+B*.6);c=mix(c,C*.5+D*.1,smoothstep(20.,190.,t)*.8);}
 else{c=sky(r);c+=stars(u,26.)*smoothstep(.12,.5,u.y)*.8;}
 vec2 q=u-vec2(-.62,.115);float a=atan(q.y-.40,q.x),w=T*.6;vec2 b=vec2(cos(w),.0);float beam=0.;if(q.y>-.02){float L=length(q-vec2(0,.40));float dir=sign(b.x);beam=smoothstep(.10,.0,abs((q.y-.40)/(abs(q.x)+.05)-.05))*step(0.,q.x*dir)*abs(b.x)*exp(-L*1.0);}
 c+=D*beam*.75;float isl=-.02+.10*smoothstep(.42,.0,abs(q.x))-.02*n2(q*20.);vec3 dk=A*.16;if(abs(q.x)<.42&&q.y>-.045&&q.y<isl)c=dk;float tw=.034-.022*clamp(q.y/.40,0.,1.);if(abs(q.x)<tw&&q.y>.0&&q.y<.36)c=mix(dk,C*.35,smoothstep(-tw,tw,q.x)*.8);if(abs(q.x)<.022&&q.y>=.36&&q.y<.375)c=dk;if(abs(q.x)<.013&&q.y>=.375&&q.y<.42)c=D*1.6;if(q.y>=.42&&q.y<.45&&abs(q.x)<(.45-q.y)*.7)c=dk;c+=D*.028/(length(q-vec2(0,.40))+.03)*(.6+B*.5);return c;}`,
drive:`
float ht(vec2 p){float k=smoothstep(1.6,7.5,abs(p.x));return k*(n2(p*.33+V*20.)*3.6+n2(p*.9)*.9)*(.55+.12*abs(p.x)*.5);}
vec3 world(vec2 u){float sp=T*5.;vec3 ro=vec3(P.x*.5,.95,sp),r=normalize(vec3(u.x,u.y-.02,1.35));vec3 c=mix(C*.75,A,smoothstep(-.02,.75,u.y));c+=D*.16*exp(-abs(u.y)*5.);
 vec2 s=u-vec2(0,.36);float d=length(s),rad=.44+B*.012;vec3 sc=mix(C*1.25,D*1.25,smoothstep(-.4,.4,s.y));float cut=smoothstep(.0,.02,sin((s.y+.02)*46.+T*.7)+.55+s.y*4.2);c+=stars(u,24.)*smoothstep(.1,.7,u.y)*smoothstep(rad,rad+.1,d);c=mix(c,sc,smoothstep(rad,rad-.006,d)*cut);c+=C*.35*exp(-max(d-rad,0.)*4.5);
 float cl=smoothstep(.5,.8,fbm(vec2(u.x*1.4+T*.02,u.y*7.)))*smoothstep(.0,.25,u.y)*smoothstep(.75,.35,u.y);c=mix(c,A*1.2+C*.2,cl*.5);
 float t=.4;bool hit=false;for(int i=0;i<64;i++){vec3 p=ro+r*t;float g=p.y-ht(p.xz);if(g<.004*t){hit=true;break;}t+=max(g*.55,.02*t*.4);if(t>46.)break;}
 if(hit||r.y<0.&&t<46.){vec3 p=ro+r*t;float w=.012+t*.0026;vec2 g=abs(fract(p.xz)-.5);float ln=max(smoothstep(.5-w*2.,.5-w*.3,g.x),smoothstep(.5-w*3.,.5-w*.5,g.y));float hh=ht(p.xz);vec3 b=A*.35+C*.05*hh;float eq=B*exp(-abs(p.z-ro.z-14.*fract(T*.5))*.6);vec3 lc=mix(D,C,clamp(hh*.45,0.,1.));b+=lc*ln*(.75+eq*3.+M*.5);b+=sc*.0;
  if(abs(p.x)<1.3){b=mix(b,A*.22,.93);b+=D*smoothstep(.035,.0,abs(p.x))*step(.5,fract(p.z*.25))*1.3;b+=D*smoothstep(.05,.0,abs(abs(p.x)-1.22))*1.4;float rf=exp(-abs(p.x)*1.4);b+=mix(C,D,.4)*rf*.34*(.6+.4*n2(vec2(p.x*9.,p.z*1.5)));}
  c=mix(b,C*.75+D*.16,1.-exp(-t*t*.0012));}
 return c;}`,
ember:`
vec3 rampf(float x){return mix(mix(A*.25,C*1.15,smoothstep(.05,.45,x)),mix(D*1.5,vec3(1.35,1.25,1.05),smoothstep(.75,1.15,x)),smoothstep(.38,.8,x));}
vec3 world(vec2 u){u.x+=P.x*.05;vec2 q=u*vec2(1.,.82)+vec2(0,.62);float t=T*(1.+V*.4);vec2 w=vec2(fbm(q*2.2+vec2(0,-t*1.1)),fbm(q*2.2+vec2(5.2,-t*1.3)));
 float y=max(q.y,0.);float wd=.62*pow(max(1.-y*.62,0.),.8)*(1.+B*.14)+.05;float x=q.x+(w.x-.5)*.62*y;float body=1.-abs(x)/wd;float n=fbm(vec2(x*3.4,y*2.1-t*1.9)+w*1.7);float tong=fbm(vec2(x*6.5,y*2.6-t*2.8)+w*.8);
 float f=body*1.25+(n-.5)*1.5+(tong-.5)*.7-y*.62;f=smoothstep(-.05,1.25,f)*1.3*smoothstep(-.14,.10,q.y);
 vec3 c=A*.35+C*.20*exp(-length(u-vec2(0,-.35))*1.5)*(1.+B*.8);float sm=fbm(u*1.7+vec2(w.x,-t*.35));c+=C*.10*sm*smoothstep(-.4,.9,u.y);c=mix(c,rampf(f),smoothstep(.02,.32,f));c+=C*.42*exp(-abs(x)*2.4)*exp(-y*1.05);
 for(int i=0;i<4;i++){float k=float(i);vec2 g=u*(3.2+k*1.7)+vec2(sin(t*.7+k+u.y*2.)*.5,-t*(1.2+k*.35));vec2 id=floor(g);vec2 o=vec2(h2(id+k*9.),h2(id+31.))-.5;float r=h2(id+77.);float e=length((fract(g)-.5-o*.45)*vec2(1.,.7));c+=mix(C,D,r)*step(.80,r)*(.016/(e+.016))*smoothstep(.24,.0,e)*(1.+.6*exp(-abs(u.x)*2.))*(.9+H*1.8)*smoothstep(1.7,-.2,u.y);}
 float gr=-.60+.035*n2(vec2(u.x*5.,1.))+.05*exp(-u.x*u.x*4.);if(u.y<gr){float z=(gr-u.y);float cr=n2(vec2(u.x*9./(z+.35),z*22.));c=A*.16+C*.9*smoothstep(.62,.8,cr)*exp(-abs(u.x)*1.5)*(.5+B)+C*.45*exp(-z*5.)*exp(-abs(u.x)*1.4);}
 return c;}`,
grove:`
vec3 world(vec2 u){vec2 L=vec2(.24-P.x*.08,.48);vec3 lt=mix(C,D,.8);float dl=length((u-L)*vec2(1.,.8));vec3 c=mix(C*.62+A*.2,lt*1.05,exp(-dl*1.25));c+=lt*.55*exp(-dl*4.5);float sw=T*.04;
 for(int i=0;i<7;i++){float k=float(i),z=1.-k/6.;float sc=mix(1.15,5.6,z);float gx=(u.x+sw*(1.35-z)*1.5+P.x*.2*(1.-z))*sc+k*13.7+V*31.;vec3 fog=mix(C*.75+D*.12,lt,exp(-dl*1.4)*.8);vec3 col=mix(A*.13,fog,pow(z,.8)*.80);
  float id=floor(gx),r=h1(id+k*17.),o=(r-.5)*.40+sin(u.y*1.3+r*9.)*.04;float w=(.075+.10*r)*(1.+.7*exp(-(u.y+.85)*4.))*(1.-.10*u.y);float x=fract(gx)-.5-o;float tr=smoothstep(.022,-.008,abs(x)-w)*step(.22,r);
  float bark=n2(vec2(x*46.+r*9.,u.y*4.5+r*50.));float rim=smoothstep(w*.15,w,x*sign(L.x-u.x))*exp(-dl*.8);vec3 tc=mix(col,col*vec3(1.2,.95,.8),1.-z)*(.7+.55*bark)+lt*rim*.55*(1.-z*.7);
  float br=9.;for(int j=0;j<2;j++){float bj=h1(id*3.+float(j)+k);float by=.18+bj*.75;br=min(br,abs(u.y-by-abs(x)*(.5+bj))+step(.42,abs(x))*9.);}tr=max(tr,smoothstep(.016/sc*1.6,.0,br)*step(.45,r)*step(.0,u.y));
  float gy=-.52-.42*(1.-z)+.06*n2(vec2(gx*1.3,k));float fr=abs(fract(gx*6.)-.5)*2.;float fh=(1.-fr)*(.05+.10*h1(floor(gx*6.)+k*5.))*(1.6-z);float gd=smoothstep(.008,-.008,u.y-gy-fh);
  float lf=fbm(vec2(gx*1.5,u.y*sc*1.5)+k*7.)+.28*n2(vec2(gx*7.,u.y*sc*7.));float cn=smoothstep(.0,.05,lf-(1.46-.66*u.y-.13*k*.5));
  c=mix(c,tc,tr);c=mix(c,col*(.8+.5*lf)+lt*.10*exp(-dl*1.2),cn);c=mix(c,col*(.75+.35*h1(floor(gx*6.)))+C*.05*(1.-z),gd);c=mix(c,fog,(.05+.10*z)*smoothstep(.5,-.6,u.y)*(1.+B*.5));}
 vec2 e=u-L;float an=atan(e.x,-e.y);float ray=fbm(vec2(an*2.6+T*.05,T*.06))*.6+n2(vec2(an*7.-T*.04,3.))*.4;c+=lt*smoothstep(.40,.78,ray)*(.42+B*.6)*exp(-dl*.9)*smoothstep(.0,.5,dl)*step(-1.9,-abs(an));c+=lt*.22*exp(-dl*2.6);
 for(int i=0;i<3;i++){float k=float(i);vec2 g=u*(3.4+k*1.6)+vec2(sin(T*.3+k*2.)*.6+T*.05,cos(T*.23+k)*.5);vec2 id=floor(g);float r=h2(id+k*11.);vec2 o=vec2(sin(T*.8+r*40.),cos(T*.6+r*70.))*.22;float d=length(fract(g)-.5-o);c+=(D*.8+.2)*step(.72,r)*.010/(d+.012)*smoothstep(.27,.0,d)*(.5+.5*sin(T*2.+r*50.)+H*1.5);}
 return c;}`,
orbit:`
vec3 neb(vec2 u){float f=fbm(u*1.3+vec2(V*13.,T*.01)),g=fbm(u*2.6+f*2.+vec2(T*.015,4.));vec3 c=A*.28+C*.55*pow(f,2.2)*g*1.8+D*.35*pow(g,4.)*f*2.;return c+stars(u,18.)*1.1+stars(u+3.,42.)*.7+vec3(.4)*stars(u-9.,80.);}
vec3 world(vec2 u){vec3 c=neb(u+vec2(T*.004,0.)+P*.03);vec2 q=u-vec2(.06,.05);float rad=.60+B*.012;float tl=.38+V*.25;mat2 mt=mat2(cos(tl),sin(tl),-sin(tl),cos(tl));vec2 p=mt*q;vec3 L=normalize(vec3(-.75,.42,.55));L.xy=mt*L.xy;
 float sq=.27+P.y*.05;vec2 rp=vec2(p.x,p.y/sq);float rr=length(rp);float bd=n2(vec2(rr*34.+V*9.,1.))*.6+n2(vec2(rr*110.,7.))*.4;float ring=smoothstep(.80,.84,rr)*smoothstep(1.42,1.30,rr)*(.25+.85*bd)*(1.-.85*smoothstep(.018,.0,abs(rr-1.10)));float an=atan(rp.y,rp.x);float gl=.85+.35*n2(vec2(rr*160.,an*40.+T*1.5));vec3 rc=mix(C*.9+.12,D*1.15,smoothstep(.8,1.35,rr)*.8+bd*.2)*gl*(1.+M*.5);
 float back=step(0.,p.y);float d=length(p);if(back>.5)c=mix(c,rc,ring*.88);
 float g=exp(-max(d-rad,0.)*7.)*.55;c+=C*g*smoothstep(-.7,.8,dot(normalize(p),L.xy))*(1.+B);
 if(d<rad){float z=sqrt(rad*rad-d*d);vec3 n=vec3(p,z)/rad;float la=n.y,lo=atan(n.x,n.z)+T*.07;float wb=fbm(vec2(lo*2.2,la*7.)+V*5.);float bands=fbm(vec2(lo*.7+wb*.7,la*9.+wb*2.2));vec3 s=mix(A*1.1+C*.32,C*1.05,smoothstep(.25,.6,bands));s=mix(s,D*1.05,smoothstep(.55,.82,bands)*.85);vec2 st=vec2(lo-1.2-floor((lo-1.2)/6.283+.5)*6.283,(la+.28)*2.6);float sp=length(st*vec2(1.5,2.));s=mix(s,D*1.25+.05*sin(sp*40.-T*2.),smoothstep(.42,.25,sp)*.8);
  float df=dot(n,L);float li=smoothstep(-.12,.75,df);vec2 sh=vec2(p.x+L.x*.5*z,(p.y+z*.55*L.y)/sq);float sr=length(sh);li*=1.-.55*smoothstep(.80,.86,sr)*smoothstep(1.42,1.3,sr)*step(p.y,.12);s*=li*1.25+.02;float rim=pow(1.-n.z,3.);s+=mix(C,D,.5)*rim*smoothstep(-.3,.6,df)*.9;c=mix(c,s,smoothstep(rad,rad-.006,d));}
 if(back<.5){float shd=1.;c=mix(c,rc*shd,ring*.92);}
 vec2 mp=u-vec2(-.72+.1*sin(T*.05),.62);float md=length(mp);if(md<.075){vec3 n=vec3(mp,sqrt(.0057-md*md))/.075;c=(C*.4+.45)*(max(dot(n,normalize(vec3(-.75,.42,.55))),0.)*1.1+.02)*(.7+.5*fbm(mp*50.));}
 return c;}`,
dunes:`
float ht(vec2 p){p.x+=V*40.;float a=n2(p*.16)*1.9;float r=1.-abs(sin(p.y*.42+n2(p*.22)*4.2+p.x*.13));return a+pow(r,1.7)*1.25;}
vec3 world(vec2 u){vec3 ro=vec3(T*.35+P.x*.6,0.,T*.8);ro.y=ht(ro.xz)*.3+3.1;vec3 r=normalize(vec3(u.x,u.y-.22,1.55));vec2 sp=vec2(.30,.42+.12*V);float sd=length(u-sp);
 vec3 sk=mix(D*.95+C*.25,A*1.1+C*.25,smoothstep(-.05,1.1,u.y));sk+=D*.55*exp(-sd*2.4);sk=mix(sk,D*1.35+.18,smoothstep(.235,.228,sd));sk+=C*.18*fbm(vec2(u.x*1.2+T*.03,u.y*6.))*smoothstep(0.,.3,u.y);vec2 m2=u-vec2(-.52,.88);float d2=length(m2);sk=mix(sk,mix(sk,D*.9+.1,.6),smoothstep(.07,.066,d2)*smoothstep(-.06,.05,m2.x+m2.y*.3));
 float t=.6;bool hit=false;for(int i=0;i<70;i++){vec3 p=ro+r*t;float g=p.y-ht(p.xz);if(g<.003*t){hit=true;break;}t+=g*.48;if(t>70.)break;}
 vec3 c=sk;if(hit){vec3 p=ro+r*t;float e=.03+t*.004;float h=ht(p.xz);vec3 n=normalize(vec3(h-ht(p.xz+vec2(e,0)),e,h-ht(p.xz+vec2(0,e))));float rp=sin((p.x*.7+p.z+n2(p.xz*1.2)*1.1)*17.)*.10*exp(-t*.11);n=normalize(n+vec3(rp,0,rp));vec3 L=normalize(vec3(.86,.34+.14*V,.22));float df=max(dot(n,L),0.);float sh=1.;float st=.25;for(int i=0;i<10;i++){vec3 q=p+L*st;sh=min(sh,clamp((q.y-ht(q.xz))*3.5/st+.35,0.,1.));st+=.45;}
  vec3 al=mix(C*1.15,D*1.05,.22+.3*n2(p.xz*.7)+.25*df);c=al*(df*sh*1.9+.05)+mix(A,C,.25)*(.35+.35*n.y);vec3 hf=normalize(L-r);c+=D*pow(max(dot(n,hf),0.),40.)*sh*.35;c+=D*step(.992,h2(floor(p.xz*60.)))*sh*exp(-t*.4)*(1.+H*4.);float dst=smoothstep(.55,.85,fbm(vec2(p.x*.5-T*1.4,p.z*.8)))*smoothstep(1.4,2.9,h);c+=D*dst*(.22+B*.5);c=mix(c,D*.75+C*.4,(1.-exp(-t*.020))*.9);}
 c+=D*.10*smoothstep(.5,.9,fbm(vec2(u.x*2.-T*.5,u.y*5.)))*smoothstep(.35,-.5,u.y)*(1.+B);return c;}`,
city:`
float bh(vec2 i){if(abs(i.x+.5)<1.)return 0.;float r=h2(i+V*17.);return 1.2+pow(r,2.2)*7.5+step(.93,r)*3.;}
vec3 fogc(vec3 r){return mix(C*.55,A*.5,smoothstep(-.05,.65,r.y))+D*.22*exp(-abs(r.y)*7.)*smoothstep(.55,.0,abs(r.x));}
vec4 trc(vec3 ro,vec3 r,int nst){vec2 i=floor(ro.xz),s=sign(r.xz),iv=1./max(abs(r.xz),1e-4);vec2 tm=(s*(i-ro.xz)+max(s,0.))*iv;float t=0.;vec3 nn=vec3(0);for(int k=0;k<46;k++){if(k>=nst)break;float h=bh(i);if(h>0.){float y=ro.y+r.y*t;if(y<h)return vec4(t,i,nn.x>.5?1.:2.);if(r.y<0.){float tt=(h-ro.y)/r.y;if(tt<min(tm.x,tm.y))return vec4(tt,i,3.);}}if(tm.x<tm.y){t=tm.x;tm.x+=iv.x;i.x+=s.x;nn.x=1.;}else{t=tm.y;tm.y+=iv.y;i.y+=s.y;nn.x=0.;}if(ro.y+r.y*t<0.)break;}return vec4(-1.);}
vec3 shade(vec3 ro,vec3 r,vec4 q){vec3 f=fogc(r);if(q.x<0.)return f;vec3 p=ro+r*q.x;vec3 c=A*.10;if(q.w<2.5){vec2 w=vec2(q.w<1.5?p.z:p.x,p.y);vec2 g=w*vec2(12.,10.);vec2 id=floor(g),fr=fract(g);float rn=h2(id+q.yz*37.);float bl=h2(q.yz+5.);float on=step(.56+.18*sin(T*.05+bl*9.),rn);float wn=smoothstep(.14,.2,fr.x)*smoothstep(.86,.8,fr.x)*smoothstep(.2,.28,fr.y)*smoothstep(.82,.74,fr.y);float eq=step(p.y/9.,(bl>.5?B:M)*1.1);vec3 wc=mix(mix(C*1.1+.1,D*1.2,step(.5,h2(id+3.))),vec3(1.,.86,.62),step(.72,h2(id+9.))*.65);float fl=mix(wn,.42,smoothstep(4.,13.,q.x));c+=wc*on*fl*(.72+eq*.5);
   float sg=step(.80,bl)*step(.35,fract(w.x))*step(fract(w.x),.52)*smoothstep(.9,1.,p.y)*smoothstep(3.6,3.5,p.y);c=mix(c,D*(1.1+B*1.5)*(.45+.55*step(.3,fract(p.y*3.2))),sg);c+=C*.24*exp(-p.y*1.3)*(1.+B);}else c=A*.13+D*.5*step(.985,h2(floor(p.xz*3.)))*(.5+.5*sin(T*3.));
  return mix(c,f*1.25,1.-exp(-q.x*q.x*.0075));}
vec3 world(vec2 u){vec3 ro=vec3(.5+sin(T*.13)*.35+P.x*.3-.5,1.55+.3*sin(T*.1),T*.9),r=normalize(vec3(u.x+sin(T*.1)*.06,u.y-.03,1.25));vec4 q=trc(ro,r,46);float tg=r.y<0.?-ro.y/r.y:1e5;vec3 c;
 if(r.y<0.&&(q.x<0.||q.x>tg)){vec3 p=ro+r*tg;vec3 n=normalize(vec3((n2(p.xz*vec2(9.,5.)+T*.4)-.5)*.10,1.,(n2(p.zx*vec2(6.,9.)-T*.3)-.5)*.10));vec3 f=reflect(r,n);vec3 rf=shade(p+vec3(0,.01,0),f,trc(p+vec3(0,.01,0),f,24));float wet=.25+.4*smoothstep(.35,.65,n2(p.xz*1.6));c=A*.08+rf*wet;float ln=smoothstep(.03,.012,abs(p.x))*step(.5,fract(p.z*.8));c+=D*ln*.35;
  for(int k=0;k<2;k++){float s=k==0?1.:-1.;float z=fract(p.z*.16+(k==0?T*.35:-T*.75)+.37*float(k))-.5;float d=length(vec2((p.x-s*.42)*1.6,z*4.5));vec3 lc=k==0?vec3(1.3,.12,.10):vec3(1.2,1.1,.95);c+=lc*.06/(d*d*9.+.05)*.55;}c=mix(c,fogc(r),1.-exp(-tg*tg*.0042));}
 else c=shade(ro,r,q);
 for(int k=0;k<3;k++){float z=1.+float(k)*.9;vec2 g=vec2(u.x*16.*z+u.y*1.4,u.y*1.5*z+T*(5.+z));vec2 id=floor(g);float rr=h2(id+float(k)*31.);vec2 f=fract(g);c+=(C*.4+.35)*step(.80,rr)*smoothstep(.10,.0,abs(f.x-.5))*smoothstep(0.,.5,f.y)*smoothstep(1.,.6,f.y)*.22/z;}
 return c;}`,
aurora:`
float mt(float x,float k){return fbm(vec2(x*1.3+k*7.+V*11.,k))*.62+.10*n2(vec2(x*9.,k));}
vec3 sky(vec2 u){vec3 c=mix(C*.16+A*.6,A*.22,smoothstep(0.,1.1,u.y));c+=stars(u,22.)*.9+stars(u+5.,50.)*.6;vec3 a=vec3(0);vec3 r=normalize(vec3(u.x,u.y+.18,1.1));float j=h2(gl_FragCoord.xy)*.8;for(int i=0;i<26;i++){float k=float(i)+j;float hgt=.8+k*.045;vec3 p=r*(hgt/(r.y+.08));vec2 q=p.xz*.62+vec2(T*.035+V*6.,T*.012);float w=n2(q*.7)*3.2;float s=sin(q.x*2.1+w+sin(q.y*1.3+T*.11)*1.6+n2(q*3.)*.7);float rib=pow(max(1.-abs(s),0.),9.);rib+=.35*pow(max(1.-abs(sin(q.x*1.1-w*.8+q.y*.9+2.)),0.),12.);rib*=.45+.75*n2(vec2(q.x*13.+T*.35,q.y*4.));float f=k/26.;vec3 col=mix(D*1.1,C,smoothstep(.05,.65,f));a+=col*rib*exp(-f*2.3)*smoothstep(0.,.10,f+.03)*.19;}
 c+=a*(1.9+B*1.1+M*.4)*smoothstep(.02,.32,u.y);return c;}
vec3 land(vec2 u){vec3 c=sky(u);for(int i=0;i<3;i++){float k=float(i);float x=u.x*(1.+k*.35)+T*.006*(k+1.)+P.x*.05*(k+1.);float h=mt(x,k)*(.80-k*.20)-.02;float d=u.y-h;vec3 m=mix(C*.16+A*.42,A*.10,k/2.);float sn=smoothstep(.05,.0,-d-.09*n2(vec2(x*18.,u.y*26.)))*step(k,1.5);m+=(D*.22+C*.15)*sn*smoothstep(.25,.5,h)*(.7+B*.6);c=mix(c,m,smoothstep(.004,-.004,d));}return c;}
vec3 world(vec2 u){float w=-.26;vec2 v=u;v.y-=w;vec3 c;if(v.y>0.){c=land(v);float x=u.x*17.;float tr=0.;for(int i=0;i<2;i++){float k=float(i),id=floor(x*(1.+k*.6)+k*5.),f=fract(x*(1.+k*.6)+k*5.)-.5;float h=(.07+.13*h1(id+k*9.))*smoothstep(.15,.9,abs(u.x)+.12*k);tr=max(tr,step(abs(f),.42*(1.-v.y/max(h,.001))*(.65+.35*fract(v.y*42.)))*step(v.y,h));}c=mix(c,A*.06,tr);}
 else{float dp=-v.y;float rp=(n2(vec2(u.x*5./(dp+.12),dp*50./(dp+.25)+T*1.2))-.5)*.10*dp/(dp+.12);vec2 q=vec2(u.x+rp,dp*1.02+rp*.7);c=land(q)*(.72-.35*dp)+C*.03;c+=D*.10*smoothstep(.012,.0,dp);}
 return c;}`};

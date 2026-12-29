/* Five more living worlds, made for the real songs: a lit stage, a stained glass window, a storm, a crystal cluster and a neon sign. Same inputs as worlds.js. */
Object.assign(WORLDS,{
stage:`
vec3 world(vec2 u){vec2 w=u+P*.03;float hz=fbm(w*1.5+vec2(T*.05,-T*.04));vec3 c=mix(A*.25,A*1.25,smoothstep(-1.,.7,u.y))*(.5+.8*hz);
 vec2 k=w-vec2(0,.12);float rr=length(k);float led=smoothstep(.62,.60,rr);vec2 g=fract(k*34.)-.5;float dt=smoothstep(.36,.2,length(g));float an=atan(k.y,k.x);float ray=.5+.5*sin(an*(10.+floor(V*4.)*4.)+sin(rr*9.-T)*1.2);vec3 sc=mix(C*.55,D*.9,ray*smoothstep(.05,.6,rr));c=mix(c,c*.4+sc*dt*(.55+B*.5),led*.85);c+=D*smoothstep(.02,.0,abs(rr-.62))*(.7+B)+C*.10/(abs(rr-.62)+.10)*.35;
 for(int i=0;i<8;i++){float f=float(i),x=(f-3.5)*.27;float a=sin(T*.33+f*1.9+V*7.)*.42-x*.35;vec2 q=w-vec2(x,1.06),d=vec2(sin(a),-cos(a));float al=dot(q,d),pp=abs(q.x*d.y-q.y*d.x);float wd=.018+al*.10;float b=smoothstep(wd,.0,pp)*step(0.,al)*exp(-al*.6)*(.35+.95*hz);vec3 bc=mix(C*1.2,D*1.2,mod(f,2.));c+=bc*b*(.38+B*.45);c+=(bc+.3)*.0042/(dot(q,q)+.004);}
 float tr=step(.97,w.y)+step(abs(w.y-.90),.012);float ds=smoothstep(.02,.0,abs(fract(w.x*6.+(w.y-.93)*7.*sign(sin(w.x*18.85)))-.5)-.04);if(w.y>.90&&w.y<.985)tr=max(tr,ds);c=mix(c,A*.12,clamp(tr,0.,1.)*.9);
 float fl=-.46;if(w.y<fl){float z=(fl-w.y);vec3 f=A*.18+(C*.5+D*.35)*exp(-abs(w.x)*2.2)*exp(-z*3.)*(.5+.7*n2(vec2(w.x*3.,z*40.)));f+=D*smoothstep(.36,.0,length(vec2(w.x,(z-.12)*3.2)))*.7;c=f;}
 for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec2 q=w-vec2(s*.80,-.20);vec2 b=abs(q)-vec2(.155,.27);float bx=max(b.x,b.y);if(bx<0.){vec2 cq=vec2(q.x,abs(q.y)-.135);float r=length(cq);vec3 a=A*.22;a+=C*.35*smoothstep(.012,.0,abs(r-.108));a+=A*.5*smoothstep(.10,.03,r);a+=D*.25*smoothstep(-.02,.0,bx);c=a;}}
 vec2 m=w-vec2(0,-.02);float st=min(abs(m.x)+step(.0,m.y)*9.+step(m.y,-.50)*9.,length(max(abs(m-vec2(0,-.50))-vec2(.11,.008),0.)));vec2 h=m-vec2(-.045,.055);h=mat2(.80,.60,-.60,.80)*h;float mic=length(max(abs(h)-vec2(.010,.055),0.))-.018;float ball=length(h-vec2(0,.085))-.042;c=mix(c,A*.10,smoothstep(.011,.007,st));c=mix(c,A*.10,smoothstep(.004,.0,mic));vec3 gm=mix(A*.4,D*1.3,smoothstep(-.03,.05,h.y-.07+h.x*.6))*(.55+.45*step(.3,fract(h.x*60.))*step(.3,fract(h.y*60.)));c=mix(c,gm,smoothstep(.004,.0,ball));c+=D*smoothstep(.03,.0,abs(ball))*.35;
 for(int j=0;j<3;j++){float f=float(j),y=-.66-f*.13,s=9.-f*2.2,x=w.x*s+f*3.7+V*11.+P.x*(f+1.)*.2;float i=floor(x);float hh=h1(i+f*31.);vec2 q=vec2(fract(x)-.5,(w.y-y-hh*.05-B*.012*sin(i*3.+T*6.))*s);float hd=min(length(q*vec2(1.,.85))-.27,length(vec2(q.x,max(q.y+.75,0.)))-.02);hd=min(hd,max(abs(q.x)-.46+.22*smoothstep(-.6,-.25,q.y),q.y+.38));float arm=step(.62,hh)*1.;vec2 aq=q-vec2(.30,.25);float ad=length(vec2(aq.x+.08*sin(aq.y*4.),max(abs(aq.y)-.55,0.)))-.075;if(arm>.5)hd=min(hd,ad);c=mix(c,mix(A*.32,A*.05,f*.5),smoothstep(.03,-.02,hd));c+=mix(C,D,.5)*smoothstep(.07,.0,abs(hd+.02))*smoothstep(-.4,.35,q.y)*(.30-.09*f)*(.6+B*.6);}
 vec2 cg=w*vec2(9.,9.)+vec2(sin(T*.7+w.y*4.),T*.8);vec2 ci=floor(cg),cf=fract(cg)-.5;float cr=h2(ci+V*20.);float ca=cr*20.+T*2.;cf=mat2(cos(ca),-sin(ca),sin(ca),cos(ca))*cf;float cd=step(.80,cr)*step(abs(cf.x),.12)*step(abs(cf.y),.055);c=mix(c,mix(C,D,step(.9,cr))*1.35,cd*.9*smoothstep(-.75,-.2,w.y));return c;}`,
glass:`
vec3 gl(float i){vec3 a=mix(C*1.15,D*1.1,step(.45,i));a=mix(a,mix(A*2.2+.03,C*.6,.4),step(.78,i));return mix(a,a.gbr,step(.90,i)*.75);}
vec3 world(vec2 u){vec2 w=u-vec2(0,.12)+P*.02;float r=length(w),a=atan(w.y,w.x);float R0=.78;float wl=fbm(u*5.+3.);vec2 bk=vec2(u.x*2.6+step(1.,mod(u.y*5.,2.))*.5,u.y*5.);vec2 bf=abs(fract(bk)-.5);float mo=smoothstep(.5,.46,bf.x)*smoothstep(.5,.42,bf.y);vec3 c=(A*.55+.02)*(.45+.6*wl)*(.55+.45*mo)*(.8+.4*h2(floor(bk)));
 c+=mix(C,D,.4)*.09*exp(-(r-R0)*4.)*(1.+B);
 float N=12.;float ld=0.;float id=0.;
 float s1=6.28318/N;float am=mod(a+s1*.5,s1)-s1*.5;float ai=floor((a+s1*.5)/s1);vec2 q=vec2(cos(am),sin(am))*r;
 if(r<R0){float d=9.;
  float c0=r-.13;float pet=length((q-vec2(.33,0))*vec2(.62,1.35))-.115;float cir=length(q-vec2(.655,0))-.080;float am2=mod(a,s1)-s1*.5;vec2 q2=vec2(cos(am2),sin(am2))*r;float dm=length(q2-vec2(.565,0))-.052;
  float hf=V*4.;
  if(c0<0.){float n=6.;float t=6.28318/n;float x=mod(a+T*.0,t)-t*.5;d=min(abs(c0),r*abs(abs(x)-t*.5));id=.2+.6*step(.5,fract((floor(a/t))*.5));d=min(d,abs(r-.055));if(r<.055)id=.5;}
  else if(pet<0.){d=min(abs(pet)*1.2,abs(q.y)+.0+step(q.x,.24)*9.);id=.5+.0*ai;id=q.y>0.?.52:.30;d=min(d,abs(q.x-.30));if(q.x<.30)id=.80;}
  else if(cir<0.){d=abs(cir);float f=length(q-vec2(.655,0));d=min(d,abs(f-.036));id=f<.036?.60:mod(ai+20.,2.)<.5?.10:.93;}
  else if(dm<0.){d=abs(dm);id=.55;}
  else{d=min(min(abs(c0),pet*1.1),min(cir,dm));d=min(d,r*abs(abs(am)-s1*.5));d=min(d,abs(r-.50)*1.);id=r<.5?.84:.22;d=min(d,abs(R0-r));}
  float tx=fbm(w*14.+id*40.);float sun=.72+.55*exp(-length(w-vec2(.22*sin(T*.12+V*6.),.25))*2.2);vec3 g=gl(fract(id+.0*hf));g*=(.55+.65*tx)*sun*(1.+B*.35);g+=g*g*.55;float ln=smoothstep(.011,.016,d);c=mix(vec3(.012)+A*.10,g,ln);c+=D*.10*smoothstep(.006,.0,abs(d-.010));}
 float rim=abs(r-R0-.035);if(rim<.035){float z=1.-rim/.035;c=(A*.9+.05)*(.35+.9*z*(.5+.5*dot(normalize(w),vec2(-.4,.9))))*(.8+.3*n2(vec2(a*60.,r*40.)));c*=.75+.25*smoothstep(.0,.06,abs(fract(a/6.28318*24.)-.5));}
 float sh=0.;for(int i=0;i<7;i++){float f=float(i);float x=(u.x-.10*f+.3)+(u.y-.12)*.45;sh+=smoothstep(.09,.0,abs(x-.0))*0.+smoothstep(.055,.0,abs(fract(x*1.6+f*.143+V)-.5))*.12;}
 float dn=smoothstep(.25,-.9,u.y);c+=mix(C,D,.5+.5*sin(u.x*7.+V*9.))*sh*dn*(.45+.5*fbm(u*2.+T*.06));
 vec2 dg=u*16.+vec2(T*.12,T*.2);float du=step(.93,h2(floor(dg)))*smoothstep(.14,.0,length(fract(dg)-.5));c+=D*du*.5*(.4+H);return c;}`,
storm:`
float bx(float y,float s){return (n2(vec2(y*2.2,s))-.5)*.62+(n2(vec2(y*6.,s+5.))-.5)*.24+(n2(vec2(y*17.,s+9.))-.5)*.10;}
vec3 world(vec2 u){vec2 w=u+P*.04;float hor=-.40;float seed=floor(T*.45)+V*50.;float ph=fract(T*.45);float fl=(exp(-ph*3.)+.6*exp(-abs(ph-.22)*18.))*.8+.45+B*.4;float x0=(h1(V*77.)-.5)*.9;
 vec2 cp=vec2(w.x*1.1/(.55+abs(w.y-hor)*.55),w.y*1.6);float n=fbm(cp*1.5+vec2(T*.05,V*9.));float n3=fbm(cp*3.2+n*2.2-vec2(T*.03,0.));float cl=smoothstep(.25,.85,n*.6+n3*.55);
 vec3 c=mix(A*.45,A*1.5+C*.12,cl);float lit=exp(-length((w-vec2(x0,.45))*vec2(1.,1.3))*1.8);c+=mix(C,D,.45)*lit*fl*(.25+1.05*n3)*cl*1.2;c+=C*.30*smoothstep(.5,.0,abs(w.y-hor))*(.4+.4*n);
 for(int j=0;j<3;j++){float f=float(j);float s=V*50.+f*13.7;float y=w.y;float top=f<.5?1.2:.55-f*.22;float bot=f<.5?hor:.0-f*.16;float xx=x0+bx(y,V*50.)-bx(1.,V*50.);if(f>.5){float yy=top-y;xx+=(f<1.5?1.:-1.)*yy*.85+bx(y,s)*.55-bx(top,s)*.55;}float d=abs(w.x-xx);float m=step(y,top)*step(bot,y);float tk=f<.5?1.:.45*smoothstep(bot,top,y);c+=((D*.6+.75)*smoothstep(max(.013*tk,.003),.002,d)*1.6+mix(C,D,.5)*.016*tk/(d+.012)*.8)*m*fl;}
 for(int k=0;k<3;k++){float f=float(k);float h=hor+.20-f*.085+(fbm(vec2(w.x*(1.5+f*1.1)+V*30.+f*8.,f))-.45)*(.50-f*.10);if(w.y<h){float e=smoothstep(.03,.0,h-w.y);c=mix(mix(A*.55+C*.14,A*.12,f*.5),mix(C,D,.4),e*.30*fl*exp(-abs(w.x-x0)*1.2));}}
 if(w.y<hor-.13){float z=hor-.13-w.y;float rp=n2(vec2(w.x*7./(z+.25),z*38.-T*1.6));vec3 g=A*.28+C*.08;float xr=x0+(rp-.5)*.20*(1.+z*2.);g+=mix(C,D,.6)*fl*(.05/(abs(w.x-xr)+.05))*.65*(.4+rp)*exp(-z*1.3);g+=C*.16*smoothstep(.55,.9,rp);c=g;float hp=w.y*1.;vec2 rg=vec2(w.x*9.,z*22.);vec2 ri=floor(rg);float rt=fract(T*1.3+h2(ri)*7.);float rd=length((fract(rg)-.5)*vec2(1.,1.));c+=D*.25*smoothstep(.05,.0,abs(rd-rt*.45))*(1.-rt)*step(.5,h2(ri+3.));}
 vec2 r=vec2(w.x*26.+w.y*5.,w.y*2.2+T*5.);float ra=step(.80,h2(floor(r)))*smoothstep(.5,.35,abs(fract(r.x)-.5)+.25)*smoothstep(0.,.5,fract(r.y));c+=(C*.4+.25)*ra*.12*(.5+fl*.5);return c;}`,
crystal:`
float cry(vec3 p,vec3 b,float ax,float az,float h,float r){p-=b;float s=sin(az),c=cos(az);p.xy=mat2(c,-s,s,c)*p.xy;s=sin(ax);c=cos(ax);p.yz=mat2(c,-s,s,c)*p.yz;vec3 q=abs(p);float hx=max(q.x*.866+q.z*.5,q.z)-r;float tip=max(q.x*.866+q.z*.5,q.z)*.80+(p.y-h)*.60-r*.0;return max(max(hx,tip),-p.y-.6);}
float mp(vec3 p){float d=cry(p,vec3(0.),.05,.04,1.35+V*.3,.34);d=min(d,cry(p,vec3(.42,-.1,.1),.10,-.42,.95,.23));d=min(d,cry(p,vec3(-.45,-.1,.05),-.06,.46,1.10-V*.2,.25));d=min(d,cry(p,vec3(.10,-.15,.52),.55,-.12,.62,.19));d=min(d,cry(p,vec3(-.30,-.2,.50),.42,.62,.55,.15));d=min(d,cry(p,vec3(.62,-.2,.42),.35,-.85,.60,.14));d=min(d,cry(p,vec3(-.85,-.2,.1),.05,.95,.62,.15));return d;}
vec3 world(vec2 u){float a=.25*sin(T*.16)+V*1.2+P.x*.25;vec3 ro=vec3(sin(a)*3.4,.95+P.y*.2,cos(a)*3.4),f=normalize(vec3(0.,.42,0.)-ro),r0=normalize(cross(vec3(0,1,0),f)),up=cross(f,r0);vec3 r=normalize(f*1.9+r0*u.x+up*u.y);
 float bg=fbm(u*1.6+vec2(T*.03,V*7.));vec3 c=mix(A*.35,A*1.3,bg)+C*.22*exp(-length(u-vec2(0,.05))*1.6)*(1.+B);
 float sr=.5+.5*sin(atan(u.y+.15,u.x)*22.+V*9.);c+=D*.10*pow(sr,6.)*smoothstep(1.4,.2,length(u))*(.6+M);
 float t=1.8,gl=0.;bool hit=false;for(int i=0;i<64;i++){float d=mp(ro+r*t);gl+=.012/(.05+abs(d));if(d<.0015){hit=true;break;}t+=d*.85;if(t>7.)break;}
 float tf=ro.y+.42;float ft=r.y<0.?-(ro.y+.42)/r.y:99.;
 if(hit&&t<ft){vec3 p=ro+r*t;vec2 e=vec2(.0015,0);vec3 n=normalize(vec3(mp(p+e.xyy)-mp(p-e.xyy),mp(p+e.yxy)-mp(p-e.yxy),mp(p+e.yyx)-mp(p-e.yyx)));vec3 rf=refract(r,n,.72);vec3 l=normalize(vec3(.5,.9,.6));float in1=fbm(rf.xy*3.2+p.xy*1.4+n.xz*4.);float in2=n2(rf.zy*9.+p.yx*3.);float fr=pow(1.-max(dot(-r,n),0.),3.);vec3 b=mix(A*1.1+C*.25,C*1.25,in1);b=mix(b,D*1.2,smoothstep(.55,.8,in2)*.65);b*=.55+.6*max(dot(n,l),0.);b+=D*pow(max(dot(reflect(r,n),l),0.),40.)*1.4;b+=mix(C,D,.6)*fr*.9;b+=C*(.75+B*1.3)*exp(-(p.y+.35)*2.4);vec3 rr=reflect(r,n);b+=mix(C,D,.5)*.35*smoothstep(.55,.75,n2(rr.xy*5.));float ed=1.-smoothstep(.0,.05,abs(mp(p+n*.0+cross(n,r)*.03)));b+=D*.10*ed;c=b;}
 else if(ft<20.){vec3 p=ro+r*ft;float d=length(p.xz);vec2 vq=p.xz*2.2;float rk=fbm(vq);c=mix(A*.22,A*.75,rk);float cr=smoothstep(.05,.0,abs(fbm(vq*1.4+4.)-.5));c+=C*cr*exp(-d*.9)*(1.1+B*1.6);c+=mix(C,D,.3)*.55*exp(-d*1.25)*(1.+B);c=mix(c,A*.5+C*.05,smoothstep(3.,9.,d));}
 c+=mix(C,D,.35)*gl*.10*(.8+B*.8);vec2 g=u*11.+vec2(sin(T*.3),-T*.35);float h=h2(floor(g));c+=D*step(.90,h)*smoothstep(.16*h,.0,length(fract(g)-.5))*(.7+H*1.4);return c;}`,
neon:`
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float hrt(vec2 p){p.y+=.42;p/=.86;p.x=abs(p.x);if(p.y+p.x>1.)return (sqrt(dot(p-vec2(.25,.75),p-vec2(.25,.75)))-.35355)*.86;return sqrt(min(dot(p-vec2(0,1),p-vec2(0,1)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y)*.86;}
float sh(vec2 p){float k=floor(V*5.);if(k<1.)return abs(hrt(p));
 if(k<2.){float r=9.;for(int i=0;i<5;i++){float a=float(i)*1.25664+1.5708,b=a+.62832,c=a+1.25664;vec2 o=vec2(cos(a),sin(a))*.48,m=vec2(cos(b),sin(b))*.21,n=vec2(cos(c),sin(c))*.48;r=min(r,min(sg(p,o,m),sg(p,m,n)));}return r;}
 if(k<3.){float r=sg(p,vec2(-.40,-.28),vec2(.40,-.28));p.x=abs(p.x);r=min(r,sg(p,vec2(.40,-.28),vec2(.50,.24)));r=min(r,sg(p,vec2(.50,.24),vec2(.23,-.02)));r=min(r,sg(p,vec2(.23,-.02),vec2(.0,.38)));r=min(r,abs(length(p-vec2(.0,.45))-.05));r=min(r,abs(length(p-vec2(.51,.31))-.045));return r;}
 if(k<4.){float r=sg(p,vec2(.12,.50),vec2(-.27,-.02));r=min(r,sg(p,vec2(-.27,-.02),vec2(.0,-.02)));r=min(r,sg(p,vec2(.0,-.02),vec2(-.13,-.50)));r=min(r,sg(p,vec2(-.13,-.50),vec2(.28,.10)));r=min(r,sg(p,vec2(.28,.10),vec2(.03,.10)));return min(r,sg(p,vec2(.03,.10),vec2(.12,.50)));}
 float r=abs(length(p)-.46);r=min(r,abs(length(p-vec2(-.17,.13))-.05));r=min(r,abs(length(p-vec2(.17,.13))-.05));vec2 q=p-vec2(0,.0);if(q.y<-.06)r=min(r,abs(length(q)-.27));return r;}
vec3 world(vec2 u){vec2 w=u+P*.03;vec2 b=vec2(w.x*3.1,w.y*8.);b.x+=.5*step(1.,mod(b.y,2.));vec2 i=floor(b),f=fract(b);vec2 e=min(f,1.-f)*vec2(1./3.1,1./8.);float ed=min(e.x,e.y);float m=smoothstep(.006,.016,ed+(n2(w*40.)-.5)*.006);float tn=h2(i+V*9.);float gr=fbm(w*16.);vec3 br=mix(A*.8+C*.03,A*1.6+.02,tn)*(.55+.7*gr);vec3 al=mix(A*.35,br,m);
 vec2 p=w-vec2(0,.14);float fk=.90+.10*step(.08,fract(T*.37+V))+.0;float on=(.80+B*.45)*fk;float d=sh(p);float d2=sh(p*1.17)/1.17;float s2=abs(d2);
 float gx=sh(p+vec2(.03,0.))-sh(p-vec2(.03,0.)),gy=sh(p+vec2(0.,.03))-sh(p-vec2(0.,.03));float rl=dot(normalize(vec2(gx,gy)+1e-4),vec2(f.x<.5?-1.:1.,f.y<.5?-1.:1.)*(1.-smoothstep(.008,.03,ed)));
 float l1=.085/(d+.10),l2=.05/(s2+.09);vec3 c=al*(.20+C*3.2*l1*on+D*1.8*l2*on)*(1.+rl*.25);c+=C*.05*l1*on;
 float sw=smoothstep(.020,.012,abs(sh(p-vec2(.018,-.028))));c*=1.-.35*sw;
 float tb=smoothstep(.017,.011,d);c=mix(c,mix(C*1.3,vec3(1.35),smoothstep(.013,.0,d)*.80)*on,tb);c+=C*1.1*on*exp(-d*24.)*.75+C*.35*on*exp(-d*6.);float t2=smoothstep(.009,.005,s2);c=mix(c,mix(D*1.2,vec3(1.25),.45)*on,t2);c+=D*.7*on*exp(-s2*34.)*.6;
 for(int k=0;k<2;k++){float x=(float(k)*2.-1.)*.20;float w0=abs(w.x-x-.01*sin(w.y*9.));c=mix(c,A*.10,smoothstep(.007,.004,w0)*step(.58,p.y));}
 float fl=-.80;if(w.y<fl){float z=fl-w.y;vec2 q=vec2(w.x+(n2(vec2(w.x*8.,z*30.+T*.3))-.5)*.10,-.80+z*2.4);float rd=sh(q-vec2(0,-.1)-vec2(0,.14));c=A*.16+(C*.22/(rd+.12)*.35+D*.05)*on*(.5+.6*n2(vec2(w.x*3.,z*9.)));c+=C*.5*exp(-z*30.)*.4;}
 float sm=fbm(w*1.8+vec2(T*.06,-T*.09));c+=mix(C,D,.3)*smoothstep(.45,.9,sm)*.16*on*smoothstep(.6,-.8,w.y);return c;}`
});

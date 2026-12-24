/* TinVin LIVE worlds: the host opens a door to another world and every phone watching sees it around the video.
   Six ready-made worlds, drawn live by the phone's graphics chip (WebGL, no library, no pictures to download).
   The middle stays open for the face. Changing worlds opens a round golden portal from the middle.
   Light on phones: one small canvas, at most 30 pictures a second, smaller still when a phone is slow.
   This file is only downloaded when a LIVE uses a world. */
(function () {
  "use strict";
  var LIST = [["", "🚫", "Off"], ["galaxy", "🌀", "Galaxy"], ["doors", "🚪", "Hall of doors"], ["ocean", "🐠", "Ocean"],
    ["palace", "🏰", "Sky palace"], ["neon", "🌆", "Neon city"], ["forest", "🧚", "Magic forest"]];
  var STEP = 1000 / 30, OPEN = 1.5;                        // OPEN = seconds the portal takes

  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var HEAD = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH", "precision highp float;", "#else", "precision mediump float;", "#endif",
    "uniform vec2 res;uniform float t,R,side,thin;",
    "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
    "float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}",
    // small twinkling lights on a grid; k = cells per screen height, d = share of cells that have one
    "float dots(vec2 q,float k,float d){vec2 g=q*k,i=floor(g),f=fract(g)-.5;float r=h(i);if(r>d)return 0.;",
    " vec2 o=vec2(h(i+3.1),h(i+7.7))-.5;float l=length(f-o*.6);return smoothstep(.16,0.,l)*(.55+.45*sin(t*(1.5+r*9.)+r*40.));}",
    // the opening for the face: an arch. Negative inside.
    "float arch(vec2 q,float A){float w=A*mix(.37,.47,thin);float yc=mix(.14,.2,thin),yb=mix(-.2,-.3,thin);",
    " return q.y>yc?length(vec2(q.x,q.y-yc))-w:max(abs(q.x)-w,yb-q.y);}"
  ].join("\n");
  var TAIL = [
    "void main(){",
    " vec2 uv=gl_FragCoord.xy/res;float A=res.x/res.y;vec2 q=vec2((uv.x-.5)*A,uv.y-.5);",
    // while the portal opens: the new world inside the ring, the old one outside it
    " float r=length(q-vec2(0.,.03));",
    " if((side>.5&&r>R)||(side<-.5&&r<=R))discard;",
    " float d=arch(q,A);",
    " vec3 rim;vec4 w=world(q,uv,A,d,rim);",
    " float m=smoothstep(-.025,.06,d)*mix(.95,.8,thin);",
    " float a=max(m,w.a);",
    " vec3 c=w.rgb*a;",
    // the glowing frame of the door
    " float run=.75+.25*sin(atan(q.y,q.x)*3.-t*1.6);",
    " float g=(exp(-abs(d)*190.)*.9+exp(-abs(d)*38.)*.35)*run*(1.-thin*.6);",
    " c+=rim*g;a=max(a,min(1.,g));",
    " gl_FragColor=vec4(c,a);",
    "}"
  ].join("\n");

  var SRC = {
    galaxy: [
      "vec4 world(vec2 q,vec2 uv,float A,float d,out vec3 rim){",
      " rim=vec3(1.,.78,.4);",
      " float n=fbm(q*3.+vec2(t*.02,0.)),n2=fbm(q*5.-vec2(0.,t*.03));",
      " vec3 c=mix(vec3(.015,.01,.06),vec3(.16,.04,.32),n)+vec3(.02,.14,.32)*pow(n2,3.)*2.2;",
      // the spiral high above
      " vec2 s=(q-vec2(0.,.40))*vec2(1.,1.7);float l=length(s),an=atan(s.y,s.x);",
      " float arm=pow(.5+.5*cos(an*2.+log(l+.001)*7.-t*.55),3.);",
      " float body=exp(-l*6.5);",
      " c+=mix(vec3(.35,.55,1.),vec3(1.,.8,.5),exp(-l*12.))*body*(.35+1.6*arm*(.5+vn(s*38.)))+vec3(1.,.92,.75)*exp(-l*30.);",
      " float st=dots(q+vec2(t*.004,0.),38.,.22)+dots(q-vec2(t*.009,t*.002),17.,.16);",
      " c+=vec3(.85,.9,1.)*st;",
      // a shooting star now and then
      " float k=floor(t/3.4),u=fract(t/3.4)*3.4;vec2 o=vec2((h(vec2(k,1.))-.3)*A,.46-h(vec2(k,2.))*.12);",
      " vec2 dir=normalize(vec2(-.8,-.45)),p=q-o-dir*u*.55;float along=dot(p,-dir),off=abs(dot(p,vec2(-dir.y,dir.x)));",
      " if(u<.9&&along>0.&&along<.18)c+=vec3(.8,.9,1.)*exp(-off*600.)*(1.-along/.18)*(1.-u/.9)*1.6;",
      // golden floor of light running toward the middle
      " float fy=-.17-q.y;if(fy>0.){float z=.11/(fy+.012);float x=q.x*z*9.;",
      "  float gx=smoothstep(.09,0.,abs(fract(x)-.5)),gz=smoothstep(.09,0.,abs(fract(z*2.2+t*.5)-.5));",
      "  float fade=smoothstep(0.,.1,fy);c=mix(c,vec3(.03,.015,.05),fade*.85);c+=vec3(1.,.68,.25)*max(gx,gz)*fade*.55+vec3(1.,.7,.3)*exp(-fy*34.)*.9;}",
      " return vec4(c,st*.75*step(0.,q.y));}"
    ],
    doors: [
      // one floating door: a glowing golden frame with a turning galaxy behind it
      "void door(vec2 q,vec2 at,float s,vec3 tint,float seed,inout vec3 c,inout float a){",
      " vec2 p=(q-at-vec2(0.,sin(t*.8+seed)*.008))/s;",
      " float e=p.y>.45?length(vec2(p.x,p.y-.45))-.5:max(abs(p.x)-.5,-.75-p.y);",
      " if(e>.6)return;",
      " vec2 v=p-vec2(0.,.05);float l=length(v),an=atan(v.y,v.x);",
      " float sw=pow(.5+.5*cos(an*2.+l*11.-t*1.4+seed),2.);",
      " vec3 in_=tint*(.12+sw*exp(-l*1.6)*.95)+vec3(1.)*exp(-l*9.)*.8+vec3(dots(p+seed,9.,.2))*.7;",
      " float inside=smoothstep(.02,-.02,e);c=mix(c,in_,inside);",
      " float fr=smoothstep(.07,.02,abs(e-.03));c=mix(c,vec3(1.,.82,.42)*(1.+.25*sin(p.y*9.-t*3.)),fr);",
      " float gl=exp(-max(e,0.)*7.)*(1.-inside);c+=mix(tint,vec3(1.,.7,.3),.5)*gl*.45;",
      " a=max(a,max(inside,fr)*.96);}",
      "vec4 world(vec2 q,vec2 uv,float A,float d,out vec3 rim){",
      " rim=vec3(1.,.75,.32);",
      " float n=fbm(q*4.+vec2(0.,t*.02));",
      " vec3 c=mix(vec3(.02,.012,.03),vec3(.12,.07,.14),n);float a=0.;",
      " vec2 s=(q-vec2(0.,.43))*vec2(1.,2.);float l=length(s);",
      " float arm=pow(.5+.5*cos(atan(s.y,s.x)*3.+log(l+.001)*8.-t*.6),3.);",
      " c+=mix(vec3(.4,.6,1.),vec3(1.,.75,.4),exp(-l*9.))*exp(-l*7.)*(.3+1.5*arm)+vec3(1.,.9,.7)*exp(-l*34.);",
      " c+=vec3(1.,.86,.6)*dots(q,34.,.12);",
      // lines of light up the walls
      " float col=floor(q.x*70.);if(h(vec2(col,4.))<.3){float u=fract(q.y*(.9+h(vec2(col,1.)))-t*(.12+h(vec2(col,2.))*.2)+h(vec2(col,3.)));",
      "  c+=vec3(1.,.65,.22)*smoothstep(.7,1.,u)*smoothstep(.18,.0,abs(fract(q.x*70.)-.5))*.7;}",
      // shining floor with a path of light
      " float fy=-.2-q.y;if(fy>0.){float z=.12/(fy+.015);float x=q.x*z*8.;",
      "  float g=max(smoothstep(.07,0.,abs(fract(x)-.5)),smoothstep(.07,0.,abs(fract(z*2.+t*.35)-.5)));",
      "  c=vec3(.035,.022,.02)+vec3(1.,.66,.24)*(g*.6*smoothstep(0.,.07,fy)+exp(-abs(q.x)*14.)*.3+exp(-fy*30.)*.8)+c*.15*vn(vec2(q.x*60.,q.y*9.+t));}",
      " float W=A*.5;",
      " for(int i=0;i<3;i++){float f=float(i);float s=.09-f*.017,y=-.15+f*.19,x=W-s*.36;",
      "  vec3 lt=i==1?vec3(1.,.55,.2):vec3(.25,.7,1.),rt=i==1?vec3(.6,.35,1.):vec3(1.,.6,.22);",
      "  door(q,vec2(-x,y),s,lt,f*2.1,c,a);door(q,vec2(x,y+.02),s,rt,f*2.1+1.,c,a);}",
      " return vec4(c,a*smoothstep(-.035,.035,d));}"
    ],
    ocean: [
      "float fish(vec2 p,float s,float flap){p/=s;float b=length(p*vec2(1.,2.1))-.5;",
      " vec2 k=p+vec2(.62,0.);float tl=max(abs(k.y+flap*k.x*.5)-(.05-k.x)*.8,abs(k.x)-.2);return smoothstep(.08,-.04,min(b,tl));}",
      "vec4 world(vec2 q,vec2 uv,float A,float d,out vec3 rim){",
      " rim=vec3(.35,.95,1.);",
      " float y=uv.y;vec3 c=mix(vec3(.0,.03,.09),vec3(.02,.33,.48),smoothstep(0.,.75,y));",
      " c=mix(c,vec3(.45,.92,.95),pow(smoothstep(.6,1.05,y),2.)*.8);",
      // sun rays from the surface
      " vec2 o=q-vec2(.05,.72);float an=atan(o.x,-o.y);",
      " float ray=pow(vn(vec2(an*16.+t*.28,0.))*vn(vec2(an*37.-t*.4,3.)),1.5);c+=vec3(.55,.95,1.)*ray*smoothstep(0.,.9,y)*1.3;",
      // the net of light under water
      " vec2 p=q*11.;p+=vec2(sin(p.y*1.3+t*.9),cos(p.x*1.1-t*.7))*.7;float cs=1.-abs(sin(p.x+sin(p.y+t*.5)));float cs2=1.-abs(sin(p.y*1.2+sin(p.x-t*.4)));",
      " c+=vec3(.3,.85,.8)*pow(cs*cs2,3.)*(.18+.3*smoothstep(.5,1.,y)+.45*smoothstep(.22,0.,y));",
      // fish swimming past
      " float cover=0.;",
      " for(int i=0;i<5;i++){float f=float(i),dir=mod(f,2.)<.5?1.:-1.;float sp=.045+h(vec2(f,9.))*.05;",
      "  float x=(fract(t*sp/(A+.3)+h(vec2(f,5.)))-.5)*(A+.3)*dir;",
      "  float yy=(i<2?.36+f*.06:-.36+f*.035)+sin(t*.9+f*2.)*.018;float s=.036+h(vec2(f,2.))*.03;",
      "  vec2 fp=vec2((q.x-x)*dir,q.y-yy);float k=fish(fp,s,sin(t*9.+f*3.));",
      "  vec3 fc=i==0?vec3(1.,.55,.12):i==1?vec3(1.,.85,.25):i==2?vec3(.95,.4,.6):i==3?vec3(.5,.8,1.):vec3(1.,.5,.15);",
      "  fc*=.75+.4*smoothstep(-.3,.3,fp.y/s);fc=mix(fc,vec3(0.),smoothstep(.1,.05,length(fp/s-vec2(.27,.07))));",
      "  c=mix(c,fc,k);cover=max(cover,k);}",
      // weeds and sand
      " float sand=.1+vn(vec2(q.x*11.,2.))*.05;c=mix(c,vec3(.13,.1,.08)*(.7+vn(q*90.)*.6)+vec3(.2,.6,.55)*pow(cs*cs2,3.),smoothstep(sand,sand-.012,y));",
      " for(int i=0;i<10;i++){float f=float(i);float x=((f+.5)/10.-.5)*A+(h(vec2(f,1.))-.5)*.04;",
      "  if(abs(f-4.5)<2.)continue;float hh=.12+h(vec2(f,3.))*.17;float up=clamp(y/hh,0.,1.);",
      "  float sx=x+sin(up*4.+t*1.1+f)*.018*up;float k=smoothstep(.009*(1.-up)+.002,.0,abs(q.x-sx))*step(y,hh);",
      "  c=mix(c,mix(vec3(.02,.2,.12),vec3(.2,.65,.3),up),k);cover=max(cover,k);}",
      // bubbles rising
      " float bub=0.;for(int i=0;i<2;i++){float f=float(i),K=13.+f*9.;vec2 g=vec2(q.x*K,q.y*K-t*(1.1+f*.8));vec2 id=floor(g);",
      "  if(h(id+f*11.)<.1){vec2 v=fract(g)-.5;v.x+=sin(t*2.+id.y)*.16;float l=length(v),rr=.12+h(id+2.)*.16;",
      "   bub+=smoothstep(.05,0.,abs(l-rr))*.75+smoothstep(.07,0.,length(v-vec2(-rr,rr)*.45));}}",
      " c+=vec3(.75,.97,1.)*bub;",
      " return vec4(c,max(cover*.95*smoothstep(-.05,.03,d),min(1.,bub*.8)));}"
    ],
    palace: [
      // towers with round golden domes and pointed tips, seen against the sunset
      "float tower(vec2 p,float w,float hh){float b=max(abs(p.x)-w,max(p.y-hh,-p.y-.2));",
      " vec2 k=p-vec2(0.,hh+w*.55);float dome=max(length(k*vec2(1.,1.05))-w*1.18,hh-p.y);",
      " float tip=max(max(abs(p.x)-(hh+w*3.4-p.y)*.2,hh+w*1.4-p.y),p.y-hh-w*3.4);return min(min(b,dome),tip);}",
      "vec4 world(vec2 q,vec2 uv,float A,float d,out vec3 rim){",
      " rim=vec3(1.,.86,.55);",
      " float y=uv.y;vec3 c=mix(vec3(1.,.62,.38),vec3(.93,.45,.55),smoothstep(.2,.55,y));c=mix(c,vec3(.2,.2,.52),smoothstep(.5,.95,y));",
      " vec2 sun=q-vec2(A*.3,.3);float sl=length(sun);c+=vec3(1.,.8,.45)*(smoothstep(.046,.04,sl)+exp(-sl*11.)*.75);",
      " c+=vec3(1.,.82,.5)*pow(vn(vec2(atan(sun.y,sun.x)*13.+t*.2,1.)),3.)*exp(-sl*4.)*.55;",
      " float cl=fbm(vec2(q.x*4.+t*.04,q.y*11.));c=mix(c,vec3(1.,.82,.72),smoothstep(.52,.8,cl)*smoothstep(.55,.85,y)*.8);",
      " c+=vec3(1.)*dots(q,30.,.1)*smoothstep(.75,1.,y);",
      // the palace on both sides of the door
      " float W=A*.5;vec2 p=vec2(abs(q.x)-W,q.y+.25);",
      " float e=tower(p+vec2(.012,0.),.026,.27+step(0.,q.x)*.05);e=min(e,tower(p+vec2(.066,0.),.019,.13));e=min(e,tower(p+vec2(.112,0.),.013,.07));",
      " float body=smoothstep(.003,-.001,e);",
      " vec3 gold=mix(vec3(.5,.24,.16),vec3(1.,.77,.38),smoothstep(-.1,.38,p.y))*(.75+.35*smoothstep(-.03,.0,p.x));",
      " vec2 wg=vec2(q.x*95.,q.y*48.),wf=fract(wg)-.5;float win=step(h(floor(wg)),.4)*smoothstep(.22,.1,abs(wf.x))*smoothstep(.34,.22,abs(wf.y))*step(p.y,.17)*smoothstep(-.008,-.014,e);",
      " gold=mix(gold,vec3(1.,.95,.65),win);gold+=vec3(1.,.9,.6)*smoothstep(.004,0.,abs(e+.002))*.55;",
      " c=mix(c,gold,body);",
      // soft clouds you float on
      " float cover=body*.96;",
      " for(int i=0;i<3;i++){float f=float(i);float lvl=.29-f*.085;",
      "  float n=fbm(vec2(q.x*(6.+f)+t*(.05+f*.035)*(f==1.?-1.:1.)+f*5.,q.y*9.));float k=smoothstep(.0,.07,lvl+(n-.5)*.22-y);",
      "  vec3 cc=mix(vec3(.72,.42,.6),vec3(1.,.88,.8),smoothstep(lvl-.1,lvl+.05,y+(n-.5)*.2));c=mix(c,cc-f*.04,k);cover=max(cover,k*.9);}",
      " float sp=dots(q-vec2(0.,t*.025),24.,.1);c+=vec3(1.,.9,.55)*sp*1.4;",
      " return vec4(c,max(cover*smoothstep(-.05,.03,d),sp*.9));}"
    ],
    neon: [
      "vec4 world(vec2 q,vec2 uv,float A,float d,out vec3 rim){",
      " rim=mix(vec3(1.,.2,.75),vec3(.2,.9,1.),.5+.5*sin(q.y*7.+t*1.2));",
      " float y=uv.y;vec3 c=mix(vec3(.55,.08,.45),vec3(.03,.01,.11),smoothstep(.22,.8,y));",
      " c+=vec3(.8,.9,1.)*dots(q,36.,.12)*smoothstep(.6,.9,y);",
      // striped sun
      " vec2 s=q-vec2(0.,.39);float sl=length(s);float cut=step(.0,sin(s.y*190.+t*2.))+step(.02,s.y);",
      " c=mix(c,mix(vec3(1.,.15,.6),vec3(1.,.85,.3),smoothstep(-.1,.1,s.y)),smoothstep(.092,.088,sl)*min(cut,1.));c+=vec3(1.,.25,.6)*exp(-sl*11.)*.45;",
      // two rows of buildings
      " for(int i=0;i<2;i++){float f=float(i),K=17.-f*6.;float x=q.x*K+f*3.3,id=floor(x),lx=fract(x);",
      "  float edge=smoothstep(.0,.5,abs(q.x)/A);float top=-.19+h(vec2(id,f))*(.13+.3*edge)+edge*(.12+f*.14);",
      "  if(q.y<top&&lx>.06&&lx<.94){vec3 b=mix(vec3(.11,.04,.22),vec3(.03,.012,.08),f);",
      "   vec2 wg=vec2(lx*4.,q.y*85.),wf=fract(wg)-.5;float on=h(floor(wg)+id*7.+f);on*=step(.62,fract(on*3.+floor(t*.4+on*9.)*.13));",
      "   float win=step(.01,on)*smoothstep(.34,.2,abs(wf.x))*smoothstep(.3,.18,abs(wf.y));",
      "   vec3 wc=h(vec2(id,3.+f))<.5?vec3(.2,.95,1.):vec3(1.,.3,.8);b+=wc*win*(.55+.35*f);",
      "   b+=wc*(smoothstep(.006,0.,top-q.y)+f*smoothstep(.08,.02,abs(lx-.09))*.8);c=b;}}",
      // the road of light
      " float fy=-.2-q.y;if(fy>0.){float z=.1/(fy+.012);float x=q.x*z*10.;",
      "  float gx=smoothstep(.08,0.,abs(fract(x)-.5)),gz=smoothstep(.1,0.,abs(fract(z*2.4+t*1.3)-.5));",
      "  c=vec3(.05,.008,.1)+vec3(1.,.15,.7)*max(gx,gz)*smoothstep(0.,.06,fy)*.85+vec3(.25,.85,1.)*exp(-fy*40.);}",
      // flying cars
      " float car=0.;for(int i=0;i<3;i++){float f=float(i);float x=(fract(t*(.13+f*.06)+f*.37)-.5)*(A+.5)*(i==1?-1.:1.);",
      "  vec2 v=q-vec2(x,.35+f*.045);float back=v.x*(i==1?1.:-1.);car+=exp(-abs(v.y)*520.)*smoothstep(.12,0.,back)*step(0.,back)+exp(-length(v)*190.);}",
      " vec3 cc=vec3(.55,.95,1.);c+=cc*car;",
      " return vec4(c,min(1.,car)*.9);}"
    ],
    forest: [
      "vec4 world(vec2 q,vec2 uv,float A,float d,out vec3 rim){",
      " rim=vec3(.55,1.,.6);",
      " float y=uv.y;vec3 c=mix(vec3(.01,.07,.07),vec3(.04,.16,.27),smoothstep(.2,1.,y));",
      " vec2 m=q-vec2(-A*.2,.37);float ml=length(m);c+=vec3(.85,.95,1.)*(smoothstep(.042,.037,ml)*(.85+.3*vn(m*80.))+exp(-ml*13.)*.55);",
      " c+=vec3(.7,.9,1.)*dots(q,34.,.14)*smoothstep(.65,.9,y);",
      // far trees
      " for(int i=0;i<2;i++){float f=float(i),K=15.-f*5.;float x=q.x*K+f*2.7,id=floor(x),lx=fract(x)-.5;",
      "  float top=-.06+h(vec2(id,f+5.))*.17-f*.11+abs(q.x)*.5;float tri=(top-q.y)*(1.5-f*.3)+vn(vec2(q.y*90.,id))*.13;",
      "  if(q.y<top&&abs(lx)<tri)c=mix(vec3(.025,.13,.12),vec3(.008,.05,.05),f);}",
      " c=mix(c,vec3(.2,.55,.5),smoothstep(.45,.85,fbm(vec2(q.x*5.+t*.07,q.y*14.)))*smoothstep(.32,.14,y)*.55);",
      // big trunks and leaves around the door
      " float W=A*.5,ax=abs(q.x);float bend=sin(q.y*7.+step(0.,q.x)*2.)*.012+vn(vec2(q.y*30.,q.x*9.))*.012;",
      " float trunk=smoothstep(-.004,.004,ax-(W-.04-smoothstep(-.2,-.5,q.y)*.07-bend));",
      " vec3 bark=vec3(.055,.035,.03)*(.6+vn(vec2(q.x*160.,q.y*22.))*.9)+vec3(.15,.55,.4)*exp(-abs(ax-(W-.04-bend))*260.)*.7;",
      " c=mix(c,bark,trunk);",
      " vec2 lw=q*11.+vec2(sin(t*.7+q.y*6.)*.12,0.);lw+=vec2(vn(lw*2.2),vn(lw*2.2+7.))*.55;float lf=fbm(lw)+smoothstep(.25,.52,q.y+ax*.55)*.62-.63;float leaf=smoothstep(0.,.09,lf);",
      " c=mix(c,mix(vec3(.008,.06,.045),vec3(.07,.3,.17),smoothstep(.2,.8,fbm(lw*2.6+3.)))+vec3(.1,.3,.2)*smoothstep(.09,.0,lf)*.6,leaf);",
      // glowing mushrooms
      " float cover=max(trunk,leaf)*.96;",
      " for(int i=0;i<6;i++){float f=float(i);float sx=mod(f,2.)<.5?-1.:1.;",
      "  vec2 at=vec2(sx*(W-.03-floor(f/2.)*.037),-.37+floor(f/2.)*.028+h(vec2(f,8.))*.02);float s=.026+h(vec2(f,6.))*.014;vec2 v=(q-at)/s;",
      "  float cap=smoothstep(.1,-.05,max(length(v*vec2(1.,1.4))-1.,-v.y));float stem=smoothstep(.06,0.,max(abs(v.x)-.22,abs(v.y+.6)-.6));",
      "  vec3 mc=i<2?vec3(.3,.95,1.):i<4?vec3(1.,.45,.85):vec3(1.,.8,.3);float pulse=.75+.25*sin(t*2.+f);",
      "  c=mix(c,vec3(.75,.85,.7),stem);c=mix(c,mc*(.8+.4*v.y)+step(.55,vn(v*4.+f))*.35,cap);c+=mc*exp(-length(v)*1.5)*.4*pulse;cover=max(cover,max(cap,stem));}",
      // fireflies
      " float fl=0.;for(int i=0;i<18;i++){float f=float(i);vec2 b=vec2((h(vec2(f,1.))-.5)*A,h(vec2(f,2.))*.8-.42);",
      "  b+=vec2(sin(t*(.3+h(vec2(f,3.))*.5)+f),cos(t*(.25+h(vec2(f,4.))*.4)+f*2.))*.04;float l=length(q-b);",
      "  fl+=(smoothstep(.0055,.0015,l)+exp(-l*120.)*.5)*(.5+.5*sin(t*(1.+h(vec2(f,7.))*2.)+f*5.));}",
      " c+=vec3(.95,1.,.45)*fl;",
      " return vec4(c,max(cover*smoothstep(-.04,.035,d),min(1.,fl)));}"
    ]
  };

  // the ring of the portal: turning golden light with sparks
  var RING = [
    "void main(){",
    " vec2 uv=gl_FragCoord.xy/res;float A=res.x/res.y;vec2 q=vec2((uv.x-.5)*A,uv.y-.5)-vec2(0.,.03);",
    " float r=length(q),an=atan(q.y,q.x),e=r-R;",
    " float sw=vn(vec2(an*5.+t*6.,r*22.-t*3.))*.6+vn(vec2(an*11.-t*9.,r*40.))*.6;",
    " float g=exp(-abs(e)*70.)*(.55+sw)+exp(-abs(e)*16.)*.35*sw;",
    " g+=smoothstep(.76,.95,vn(vec2(an*30.+t*4.,(r-t*.5)*26.)))*exp(-abs(e)*14.)*1.1;",
    " g*=side;",
    " vec3 c=mix(vec3(1.,.62,.18),vec3(1.,.95,.75),clamp(g-.5,0.,1.))*g+vec3(.3,.7,1.)*exp(-abs(e+.035)*60.)*.5*side;",
    " gl_FragColor=vec4(c,clamp(g,0.,1.));",
    "}"
  ].join("\n");

  var cv = null, gl = null, progs = {}, quad = null;
  var id = "", from = "", want = "";                        // the world now, the one the portal is leaving, the one asked for
  var k = 1, raf = 0, last = 0, clock = 0, scale = .75, slow = 0, drawn = 0, tag = null, tagT = 0;
  var calm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  // each world is prepared the first time it is used
  function prog(name) {
    if (progs[name]) return progs[name];
    var body = name === "ring" ? RING : SRC[name].join("\n") + "\n" + TAIL;
    var p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, HEAD + "\n" + body));
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}; ["res", "t", "R", "side", "thin"].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return (progs[name] = { p: p, u: u });
  }
  function pass(name, R, side) {
    var P = prog(name);
    gl.useProgram(P.p);
    gl.uniform2f(P.u.res, cv.width, cv.height); gl.uniform1f(P.u.t, clock);
    gl.uniform1f(P.u.R, R); gl.uniform1f(P.u.side, side);
    gl.uniform1f(P.u.thin, document.body.classList.contains("multi") ? 1 : 0);   // guests on screen: cover less
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function size() {
    var w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  }
  function setup() {
    progs = {}; quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function drop() {
    cancelAnimationFrame(raf); raf = 0; clearTimeout(tagT);
    if (tag) tag.remove(); tag = null;
    if (cv) { var lose = gl && gl.getExtension("WEBGL_lose_context"); cv.remove(); if (lose) lose.loseContext(); }
    cv = null; gl = null; progs = {}; id = from = want = ""; k = 1;
  }
  function paint() {
    size();
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (k >= 1) { if (id) pass(id, 9, 0); return; }
    var A = cv.width / cv.height, far = Math.sqrt(A * A / 4 + .3) + .08;
    var e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, R = e * far;
    if (from) pass(from, R, -1);
    if (id) pass(id, R, 1);
    pass("ring", R, Math.min(1, k * 8, (1 - k) * 4));
  }
  function safePaint() { try { paint(); return true; } catch (e) { drop(); return false; } }   // a phone that cannot draw it shows the video as before
  // the name of the world, shown for a moment while the door opens
  function title(w) {
    clearTimeout(tagT); if (tag) tag.remove(); tag = null;
    var it = LIST.filter(function (x) { return x[0] === w; })[0];
    if (!w || !it) return;
    tag = document.createElement("div"); tag.id = "uvName"; tag.innerHTML = "<i></i><b></b>";
    tag.firstChild.textContent = it[1]; tag.lastChild.textContent = it[2];
    document.body.appendChild(tag);
    tagT = setTimeout(function () { if (tag) tag.remove(); tag = null; }, 2600);
  }
  function go(w) {
    from = id; id = w; k = 0; title(w);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var ms = now - last;
    if (ms < STEP - 4 || !gl || gl.isContextLost()) return;
    last = now;
    var dt = Math.min(.1, ms / 1000);
    clock = (clock + dt) % 3600;
    if (k < 1) {
      k = Math.min(1, k + dt / OPEN);
      if (k >= 1) { from = ""; if (want !== id) go(want); else if (!id) { drop(); return; } }
    }
    if (!safePaint()) return;
    // a phone that cannot keep up gets a smaller picture (the video comes first)
    if (ms < 400) { drawn++; if (ms > 58) slow++; }
    if (drawn >= 60) { if (slow > 24 && scale > .4) scale *= .8; drawn = slow = 0; }
  }
  function still() { from = ""; k = 1; clock = 6; safePaint(); }
  function open() {
    cv = document.createElement("canvas"); cv.id = "uvCv"; cv.setAttribute("aria-hidden", "true");
    gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) { cv = null; return false; }
    // above the video, under the weather, the buttons and the comments
    document.body.insertBefore(cv, document.getElementById("wxCv") || document.querySelector(".top"));
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); });
    cv.addEventListener("webglcontextrestored", function () { try { setup(); } catch (x) { drop(); } });
    try { setup(); } catch (e) { drop(); return false; }
    return true;
  }
  function set(w) {
    w = SRC[w] ? w : "";
    if (w === want) return;
    if (!cv) {
      if (!w || !open()) return;
      last = performance.now(); clock = drawn = slow = 0;
    }
    want = w;
    if (calm.matches) { id = w; if (!w) { drop(); return; } title(w); still(); return; }
    if (k >= 1) go(w);                                      // mid-door: the next one opens right after
    if (!raf) raf = requestAnimationFrame(frame);
  }
  var rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (cv && !raf) safePaint(); }, 250);
  });
  function off() { if (cv) drop(); }

  window.TVUV = { list: LIST, set: set, off: off, get: function () { return want; }, has: function (w) { return !!SRC[w]; } };
})();

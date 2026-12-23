/* Bombardier double-deck coaches of Israel Railways: body, paint and front end, rebuilt from about 45 photographs.
   Window, door and grille positions were measured from side-on photos, using the known car length as scale.
   z runs back from the front, y is height above the rail, x is to the right of travel. All in metres. */
const DoubleDeck=(()=>{
const RED='#c9211a', WHITE='#e3e5e2', GREY='#7f888e', MASK='#717b83', INK='#14181c', RUBBER='#23282d', METAL='#98a1a6';
const S=SPEC.dd.sec, LE=SPEC.dd.L.end, LM=SPEC.dd.L.mid, ROOF=3.97, BAND=[2.57,2.9];
const ease=(v,a,b)=>{const t=clamp01((v-a)/(b-a));return t*t*(3-2*t);};

/* ---- Front: a flat face leaning back, a cap sloping up to the roof ridge, and broad red cheeks ---- */
const lean=y=>{const t=clamp01((y-3.82)/(S.yt-3.82)),k=Math.max(0,y-1.45);return .06+.33*k*k/(k+.25)+.22*Math.max(0,1.35-y)**2+1.55*(1-Math.pow(1-Math.pow(t,1.6),.62));};
const face=y=>mix(.86,.98,ease(y,1.7,3.9)), edge=y=>Math.min(face(y),S.hw(y)*.96);
const nose=(a,y)=>{const h=S.hw(y),x=Math.abs(a)*h,c=edge(y),w=h-c,o=Math.max(0,x-c),t=w>0?Math.min(1,o/w):0;return lean(y)+(.05+.42*ease(y,3.7,4.35))*Math.min(x,c)**2+.15*o+w*1.85*(1-Math.sqrt(1-t*t));};
// Flat sheet wrapped round the front, so paint is not stretched
const QT=[0],PT=[0],N=400;for(let i=1;i<=N;i++){const f=b=>[S.w*b,nose(b,2.3)],[x0,z0]=f((i-1)/N),[x1,z1]=f(i/N);QT.push(QT[i-1]+Math.hypot(x1-x0,z1-z0));const g=k=>[mix(S.yb,S.yt,k),lean(mix(S.yb,S.yt,k))],[a0,b0]=g((i-1)/N),[a1,b1]=g(i/N);PT.push(PT[i-1]+Math.hypot(a1-a0,b1-b0));}
const look=(T,v)=>{const k=clamp01(v)*N,i=Math.min(N-1,Math.floor(k));return T[i]+(T[i+1]-T[i])*(k-i);}, Q=x=>Math.sign(x)*look(QT,Math.abs(x)/S.w), P=y=>S.yb+look(PT,(y-S.yb)/(S.yt-S.yb)), TOP=P(S.yt);

function front(p){
  const both=pts=>[...pts,...pts.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[Q(x),P(y)]),rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]].map(([x,y])=>[Q(x),P(y)]);
  p.fill(RED).r(-9,P(ROOF),9,99,GREY).r(-9,-9,9,P(1.27),WHITE).r(-9,-9,9,P(.96),'#1c2024');p.poly(rect(-.98,.9,.98,1.285),'#1c2024');
  p.poly(both([[.70,1.56],[.80,1.62],[.845,1.76],[.90,2.7],[.965,3.6],[1.0,3.99]]),MASK).r(-1,P(3.9),1,P(ROOF)+.01,GREY);
  p.line(both([[.70,1.56],[.80,1.62],[.845,1.76],[.90,2.7],[.965,3.6]]).slice(0,5),.012,'#5c2a28').line(both([[.70,1.56],[.80,1.62],[.845,1.76],[.90,2.7],[.965,3.6]]).slice(5),.012,'#5c2a28');
  p.poly(both([[.735,1.91],[.765,1.94],[.80,2.7],[.865,3.80],[.845,3.83]]),INK);
  p.path(both([[.71,2.42],[.735,2.7],[.79,3.42]]));p.cut();
  p.poly(both([[.80,3.485],[.82,3.78]]),'#16221f').text('בית שמש',0,P(3.635),.20,'#ff8b2c');
  for(const s of [1,-1]){p.poly(rect(s*.20,1.965,s*.715,2.365),'#262c32');p.line([...rect(s*.20,1.965,s*.715,2.365),[Q(s*.20),P(1.965)]],.012,'#05070a');for(const [x,c] of [[.33,'#fdf4d6'],[.56,'#fff3c8']])p.dot(Q(s*x),P(2.17),.098,'#0c0f12').dot(Q(s*x),P(2.17),.082,'#c9d0d4').dot(Q(s*x),P(2.17),.066,c);}
  p.poly(both([[.17,1.55],[.205,1.84]]),'#30363b').poly(both([[.15,1.575],[.182,1.815]]),'#eef0f1').logo(0,P(1.695),.25,C.blue);
  p.text('BOMBARDIER',Q(.50),P(1.735),.045,WHITE).text(p.no,0,P(1.415),.165,'#e9c722');
  p.poly(rect(-.12,4.10,.12,4.29),'#3a4146').poly(rect(-.085,4.125,.085,4.265),'#d9d5c4').line(rect(-1.2,ROOF,1.2,ROOF+.001),.01,'#6d767c');
}
const DOORS={end:[[22.3,24.25]],mid:[[2.05,4.0],[22.3,24.25]]}, DY=[1.2,3.14];
// Window with a dark rubber edge and a thin metal frame. hop: the opening strip at the top
const win=(p,a,b,c,d,hop)=>{p.round(a-.07,b-.07,c+.07,d+.07,.13,RUBBER).round(a-.035,b-.035,c+.035,d+.035,.10,METAL);p.win(a,b,c,d,.08,0);if(hop)p.r(a,b+(d-b)*.74,c,b+(d-b)*.74+.035,METAL);};
function louvre(p,a,b,c,d){p.r(a-.03,b-.03,c+.03,d+.03,'#8f1d18').r(a,b,c,d,'#3a100d');for(let y=b+.03;y<d;y+=.075)p.r(a+.03,y,c-.03,y+.03,'#8a221c');for(const k of [.33,.66])p.r(mix(a,c,k)-.015,b,mix(a,c,k)+.015,d,'#701813');}
function side(p,part,right){
  const end=part==='end',L=end?LE:LM,A=end?5.55:5.2,B=L-(end?5.12:5.2);
  p.fill(RED).r(-1,ROOF,L+1,9,GREY).r(-1,ROOF-.012,L+1,ROOF+.008,'#6d767c').r(end?3.12:-1,BAND[0],L+1,BAND[1],WHITE);
  p.poly([[-1,1.27],[A-.75,1.27],[A-.45,1.12],[B+.45,1.12],[B+.75,1.27],[L+1,1.27],[L+1,-1],[-1,-1]],WHITE).r(-1,-1,L+1,.62,'#2a2f34');
  for(let z=A+.6;z<B-1;z+=2.1)p.line([[z,.68],[z,1.08]],.01,'#a9adab').r(z+.4,.40,z+1.4,.56,'#1d2125');
  if(end)p.poly([[-1,.96],[1.75,.96],[1.75,-1],[-1,-1]],'#1c2024');
  const x=end?[[13.25,14.47],[14.91,16.13],[16.57,17.79],[18.23,19.45],[19.95,20.65]]:[[5.5,6.2],...Array.from({length:8},(_,i)=>[6.65+i*1.62,7.85+i*1.62]),[19.63,20.33]];
  x.forEach(([a,b],i)=>{const w=b-a>1;win(p,a,3.24,b,3.87,w&&i%2===(right?0:1));win(p,a,1.40,b,2.12,w&&i%2===(right?1:0));});
  const sg=end?13.4:12.65;p.round(sg,2.63,sg+1.0,2.84,.02,'#6f787d').r(sg+.04,2.665,sg+.96,2.805,'#161a1d').text('בית שמש',sg+.5,2.735,.085,'#c98a3a');
  // Car ends: one narrow window over a grille, or one wide window over the logo
  win(p,L-1.08,2.32,L-.48,2.98,1);louvre(p,L-1.10,1.52,L-.44,2.14);
  if(!end){win(p,.62,2.32,1.55,2.98,1);p.logo(1.08,1.80,.78,WHITE);}
  else{louvre(p,5.0,1.3,6.9,3.22);louvre(p,8.2,1.3,10.1,3.22);p.logo(4.0,1.86,.82,WHITE).r(5.6,3.5,5.85,3.72,'#3a100d');
    p.line([[3.02,1.12],[3.02,3.14],[3.02,3.24,2.9,3.24],[2.35,3.24],[1.72,3.2,1.42,1.3]],.022,'#54120f').line([[2.24,1.12],[2.24,3.12],[2.94,3.12],[2.94,1.12]],.016,'#54120f');
    p.round(2.29,2.27,2.79,3.03,.09,INK);p.win(2.34,2.32,2.74,2.98,.07,0);p.poly([[1.83,2.27],[2.14,2.27],[2.14,3.03],[2.06,3.03]],INK);p.dot(2.86,2.0,.025,'#e3e5e2');}
  for(const [a,b] of DOORS[part]){p.r(a-.07,DY[0]-.05,b+.07,DY[1]+.07,'#7d1712').r(a-.03,DY[0]-.05,b+.03,DY[1]+.03,INK);}
  for(const z of [A-1.2,B+1.2])p.r(z,.5,z+.01,.6,INK);
  // The body stops above the bogies
  const cut=pts=>{p.path(pts);p.cut();};cut([[end?1.75:-1,-1],[end?1.75:-1,1.0],[A-.25,1.0],[A,.75],[A,-1]]);cut([[L+1,-1],[L+1,1.0],[B+.25,1.0],[B,.75],[B,-1]]);
}

// A block with rounded corners, running along the train from z0 to z1
const pad=(g,x,y,z0,z1,w,h,k=1)=>{const P=[[z0,0],[z0,.90],[z0+.02,1],[z1,k],[z1,0]];return g.grid(32,4,(u,v)=>{const [z,m]=P[Math.round(v*4)],t=u*2*Math.PI,c=Math.cos(t),s=Math.sin(t),q=n=>Math.sign(n)*Math.pow(Math.abs(n),.42);return [x+q(c)*w/2*m,y+q(s)*h/2*m,z];},{wrap:true,out:p=>[p[0]-x,p[1]-y,p[2]-(z0+z1)/2]});};
const DK=[.12,.13,.15,0,.6], BOX=[.19,.20,.22,0,.5], REDM=[.79,.13,.10,0,.36], LT=[.80,.81,.80,.3,.4], GLASS=[.13,.17,.20,0,.06];
function body(add,part,no,V){
  const end=part==='end',L=end?LE:LM,NU=78,K={skin:1,cut:[-1,0,0,S.w*1.06,-.02,0,.6],ex:[0,2.9,0],inner:[.84,.85,.84]},z0=y=>end?nose(1,y):0;
  for(const s of [1,-1]){const F={...K,near:s<0,views:V},p=new Paint(-.02,L+.02,S.yb-.02,S.yt+.02,s>0,120);p.no=no;side(p,part,s>0);for(const [a,b] of DOORS[part])p.open(a,DY[0],b,DY[1]);
    add('skin',new Geo().grid(NU,1,(u,v)=>{const [h,y]=S.P(u);return [s*h,y,mix(z0(y),L,v)];},{uv:q=>p.uv(q[2],q[1]),out:q=>[q[0],Math.max(0,q[1]-S.ys)*3,0]}),MAT.shell,{...F,tex:p});
    const g=new Geo();for(const [a,b,c,d] of p.holes)g.grid(5,1,(u,v)=>{const y=mix(b-.02,d+.02,u);return [s*(S.hw(y)-.02),y,mix(a-.02,c+.02,v)];},{out:()=>[s,0,0]});add('windows',g,GLASS,{...F,glass:.88,inner:null});
    // White door leaves, each with one tall rounded window near the middle
    const [y0,y1]=DY,q=new Paint(0,1,y0,y1,s>0,240);q.fill('#d9dcd9').r(.486,y0,.514,y1,INK).r(0,y0,.012,y1,'#8b9195').r(.988,y0,1,y1,'#8b9195').r(0,y0,1,y0+.05,'#aab0b2');
    for(const x of [.285,.60]){const g=q.g;g.save();for(const [e,c] of [[.028,INK]]){g.beginPath();g.ellipse(x+.0575,y1-.36,.0575+e/2,.11+e,0,0,7);g.ellipse(x+.0575,y0+.80,.0575+e/2,.11+e,0,0,7);g.rect(x-e/2,y0+.80,.115+e,y1-y0-1.16);g.fillStyle=c;g.fill();}g.beginPath();g.ellipse(x+.0575,y1-.36,.0575,.11,0,0,7);g.ellipse(x+.0575,y0+.80,.0575,.11,0,0,7);g.rect(x,y0+.80,.115,y1-y0-1.16);q.cut();g.restore();}
    for(const x of [.06,.88])q.r(x,y0+.62,x+.075,y0+.79,'#2f55b5');q.dot(.45,y0+1.0,.02,'#5a6168');
    for(const h of [0,1]){const dg=new Geo(),gl=new Geo();for(const [a,b] of DOORS[part]){const m=(a+b)/2,c=h?m:a,d=h?b:m;dg.grid(6,1,(u,v)=>{const y=mix(y0,y1,u);return [s*(S.hw(y)-.012),y,mix(c,d,v)];},{uv:e=>q.uv((e[2]-a)/(b-a),e[1]),out:()=>[s,0,0]});gl.grid(4,1,(u,v)=>{const y=mix(y0+.6,y1-.15,u);return [s*(S.hw(y)-.035),y,mix(c+.08,d-.08,v)];},{out:()=>[s,0,0]});}
      const w=(DOORS[part][0][1]-DOORS[part][0][0])/2,mv=S=>M4.move(s*.07*clamp01((S.doors||0)*7),0,(h?1:-1)*w*.98*clamp01(((S.doors||0)-.12)/.88));add('doors',dg,MAT.shell,{...F,tex:q,move:mv});add('doors',gl,GLASS,{...F,move:mv,glass:.88,inner:null});}
  }
  // Louvres let into the sloping sides of the roof
  const fr=new Geo(),sl=new Geo(),patch=(g,s,a,b,c,d,o)=>g.grid(5,1,(u,v)=>{const y=mix(c,d,u);return [s*(S.hw(y)+o*.6),y+o*.8,mix(a,b,v)];},{out:()=>[s,1,0]});
  const lv=(a,b,c,d,o)=>{for(const s of [1,-1]){patch(fr,s,a,b,c,d,o);const n=Math.round((b-a)/.13);for(let i=0;i<n;i++)patch(sl,s,mix(a,b,(i+.2)/n),mix(a,b,(i+.6)/n),c+.03,d-.03,o+.018);}};
  lv(L-1.25,L-.35,4.10,4.30,.012);lv(L-3.75,L-1.75,4.05,4.38,.03);if(end)for(const [a,b] of [[4.0,5.7],[6.0,7.7],[8.0,9.8]])lv(a,b,4.02,4.42,.07);else lv(.3,2.5,4.05,4.38,.03);
  add('skin',fr,[.10,.11,.12,0,.7],{...K,inner:null});add('skin',sl,[.30,.32,.34,.2,.5],{...K,inner:null});
  for(const e of end?[1]:[0,1]){for(const [a,b,m] of [[1.0,ROOF,[.50,.10,.08,0,.5]],[ROOF,S.yt,[.42,.45,.47,0,.5]]])add('endwall',new Geo().grid(16,14,(u,v)=>{const y=mix(a,b,v);return [(u*2-1)*S.hw(y)*.998,y,e?L:0];},{out:()=>[0,0,e?1:-1]}),m,{...K,inner:[.84,.85,.84],views:V});
    const b=new Geo();for(let i=0;i<4;i++)for(const [x,y,w,h] of [[0,3.35,1.5,.14],[-.7,2.25,.14,2.2],[.7,2.25,.14,2.2],[0,1.16,1.5,.1]])b.box(x,y,(e?L+.035:-.035)+(e?1:-1)*i*.066,w,h,.05);add('gangway',b,MAT.black,{views:e?V:''});}
  const well=new Geo();for(const z of [(end?5.55:5.2)+.02,L-(end?5.12:5.2)-.02])well.box(0,.80,z,2*S.w-.06,.90,.04);add('underframe',well,DK,{views:V});
  if(!end)return;
  /* ---- Driving end ---- */
  const f=new Paint(-Q(S.w)-.02,Q(S.w)+.02,S.yb-.02,TOP+.02,true,200),F={...K,ex:[0,0,-1.8],views:'cab'};f.no=no;front(f);
  add('front',new Geo().grid(80,NU,(u,v)=>{const [h,y]=S.P(v),k=u*2-1,m=Math.abs(k),c=h>0?edge(y)/h:1,a=Math.sign(k)*(m<.4?c*m/.4:c+(1-c)*Math.sin((m-.4)/.6*Math.PI/2));return [a*h,y,nose(a,y)];},{uv:q=>f.uv(Q(q[0]),P(q[1])),out:q=>[q[0],.4,-.7]}),MAT.shell,{...F,tex:f});
  const on=(x,y,o=0)=>[x,y,nose(x/S.hw(y),y)+o];
  add('windscreen',new Geo().grid(16,12,(u,v)=>{const y=mix(2.38,3.45,v);return on(mix(-.82,.82,u),y,.025);},{out:()=>[0,.3,-1]}),GLASS,{...F,glass:.86,inner:null});
  const w=new Geo(),arm=(a,b,r)=>{for(let i=0;i<5;i++)w.rod(on(mix(a[0],b[0],i/5),mix(a[1],b[1],i/5),-.045),on(mix(a[0],b[0],(i+1)/5),mix(a[1],b[1],(i+1)/5),-.045),r,r,6);};arm([-.02,2.02],[.44,2.86],.018);arm([-.08,2.05],[.40,2.90],.013);arm([.49,2.55],[.42,3.28],.015);add('windscreen',w,MAT.black,F);
  // Horn on the roof cap, mirrors, and the rails beside the cab doors
  const hz=lean(4.45);add('horn',new Geo().rod([0,4.42,hz+.06],[0,4.70,hz-.02],.075,.075,18).box(0,4.66,hz-.05,.13,.10,.12),DK,{...F,inner:null,ex:[0,2.9,0]});
  for(const s of [1,-1]){const m=new Geo(),r=new Geo(),h=S.hw(2.6);pad(m,s*(h+.10),2.60,1.46,1.74,.15,.50);r.rod([s*(h-.02),2.62,1.62],[s*(h+.08),2.62,1.62],.03,.03,8);add('camera',m,REDM,{...K,inner:null,views:'cab',near:s<0});for(const z of [2.12,3.14]){r.rod([s*(S.w+.06),1.22,z],[s*(S.w+.06),2.32,z],.018,.018,10);for(const y of [1.25,2.29])r.rod([s*(S.w-.02),y,z],[s*(S.w+.06),y,z],.015,.015,8);}add('handrail',r,LT,{...K,inner:null,views:'cab',near:s<0});}
  // Buffers with wide pads in dark housings, hook, screw link and hoses, and the black skirt with its track guard
  const b=new Geo(),bh=new Geo();for(const s of [1,-1]){pad(bh,s*.875,1.08,-.26,.16,.50,.38,1.12);bh.rod([s*.875,1.06,-.2],[s*.875,1.06,-.42],.13,.11,20);pad(b,s*.875,1.06,-.50,-.40,.68,.38);}add('buffers',bh,BOX,{views:'cab',ex:[0,0,-.9]});add('buffers',b,DK,{views:'cab',ex:[0,0,-1.3]});
  const c=new Geo(),hs=new Geo();c.box(0,1.02,.0,.34,.24,.2).rod([0,1.04,-.1],[0,1.04,-.3],.05,.045,12).rod([0,1.04,-.3],[0,1.16,-.36],.045,.02,12).rod([.03,.98,-.26],[.04,.66,-.30],.022,.022,8).rod([-.03,.98,-.26],[-.04,.66,-.30],.022,.022,8).box(0,.66,-.30,.16,.05,.05);
  for(const s of [1,-1])for(const x of [.27,.42]){let q=null;for(let i=0;i<=10;i++){const t=i/10,n=[s*(x+.03*Math.sin(t*Math.PI)),1.12-.62*Math.sin(t*Math.PI*.5)+.10*t*t,-.02-.24*Math.sin(t*Math.PI)];if(q)hs.rod(q,n,.026,.026,8);q=n;}}add('coupler',c,MAT.steel,{views:'cab',ex:[0,0,-1.1]});add('coupler',hs,MAT.black,{views:'cab',ex:[0,0,-1.0]});
  const pl=new Geo(),pz=x=>.10+Math.pow(Math.abs(x)/1.2,3)*1.0;pl.grid(26,3,(u,v)=>{const x=(u*2-1)*1.2;return [x,mix(.74,.17,v),pz(x)+(1-v)*.10];}).box(0,.80,.25,2.2,.10,.35);add('plough',pl,DK,{views:'cab',ex:[0,-.5,-.7]});
}
return {body};
})();

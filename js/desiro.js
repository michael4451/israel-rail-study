/* Desiro HC of Israel Railways, rebuilt from about 30 photographs and the Siemens data sheet.
   Photos were corrected for perspective with known lengths: 26.226 m end car, 25.2 m middle car and 18.58 m between bogies.
   z runs back from the nose, y is height above the rail, x is to the right of travel. All in metres. */
const Desiro=(()=>{
const BLUE='#2243b0', RED='#e02a20', WHITE='#eef0f1', INK='#14171b';
const E=SPEC.desiro.sec.end, M=SPEC.desiro.sec.mid, W=E.w, LE=SPEC.desiro.L.end, LM=SPEC.desiro.L.mid;

/* ---- Nose: a blunt dome. Quarter ellipse seen from the side, rounded corners seen from above ---- */
const A=3.3, Y0=2.2, B=E.yt-Y0, FLAT=.12, BULGE=2.5;
const KX=y=>mix(.55,.86,ease(y,1.13,1.34)); // the corners are squarer low down, around the crash boxes
function ease(v,a,b){const t=clamp01((v-a)/(b-a));return t*t*(3-2*t);}
const nose=(a,y)=>{const t=clamp01((Math.abs(a)-FLAT)/(1-FLAT)),v=Math.max(0,(y-Y0)/B);return A*(1-Math.sqrt(Math.max(0,1-Math.pow(v,BULGE))*(1-KX(y)*t*t*t)));};
// The front is painted on a sheet wrapped around it: q is the distance around the corner, p the distance up and over the dome
const QT=[0],PT=[0];for(let i=1;i<=400;i++){const f=b=>[W*b,nose(b,Y0)],[x0,z0]=f((i-1)/400),[x1,z1]=f(i/400);QT.push(QT[i-1]+Math.hypot(x1-x0,z1-z0));const g=k=>[B*k,A*(1-Math.sqrt(Math.max(0,1-Math.pow(k,BULGE))))],[a0,b0]=g((i-1)/400),[a1,b1]=g(i/400);PT.push(PT[i-1]+Math.hypot(a1-a0,b1-b0));}
const look=(T,v)=>{const k=clamp01(v)*400,i=Math.min(399,Math.floor(k));return T[i]+(T[i+1]-T[i])*(k-i);};
const Q=x=>Math.sign(x)*look(QT,Math.abs(x)/W), P=y=>y<=Y0?y:Y0+look(PT,(y-Y0)/B), TOP=P(E.yt);
// A point on the flank, given as (z,y), found on that sheet. Points behind the nose carry straight on
const wrap=(z,y)=>{const e=nose(1,y),h=E.hw(y);if(z>=e)return [Q(h)+z-e,P(y)];const v=Math.max(0,(y-Y0)/B),r=(1-Math.pow(1-z/A,2)/Math.max(1e-6,1-Math.pow(v,BULGE)))/KX(y),a=r<=0?FLAT:FLAT+(1-FLAT)*Math.cbrt(r);return [Q(Math.min(1,a)*h),P(y)];};
const fine=pts=>{const o=[];pts.forEach((p,i)=>{const n=pts[(i+1)%pts.length],k=Math.max(1,Math.ceil(Math.hypot(n[0]-p[0],n[1]-p[1])/.12));for(let j=0;j<k;j++)o.push([mix(p[0],n[0],j/k),mix(p[1],n[1],j/k)]);});return o;};

/* ---- Paint shared by the nose and the side of an end car, in (z,y) ---- */
const ARCH=Array.from({length:25},(_,i)=>{const t=i/24*1.28;return [4.5-2.45*Math.cos(t),2.3+1.42*Math.sin(t)];});
function flank(poly){
  poly([[.1,.3],[.1,1.36],[.9,1.40],[1.6,1.47],[2.35,1.63],[3.6,1.86],[4.9,2.03],[6.7,1.92],[8.4,1.8],[LE+.1,1.8],[LE+.1,.3]],BLUE);
  poly([[.42,1.13],[LE+.1,1.13],[LE+.1,1.25],[.42,1.25]],WHITE);
  poly([...ARCH,[4.62,3.62],[4.24,2.72],[3.2,2.50]],BLUE);
  const strip=(pts,w,c)=>poly([...pts,...pts.slice().reverse().map(([z,y])=>[z+w*.6,y-w*.8])],c);
  strip([[1.12,1.96],...ARCH],.022,'#20262e');strip([[2.36,2.36],[2.36,.45]],.012,'#1b2a5c');
}
const marks=(p,z,no)=>{p.text(no,z-.1,.98,.15,WHITE).line([[z-.95,.62],[z-.6,.62],[z-.6,.95],[z-.95,.95],[z-.95,.62]],.02,'#cfd8f2').text('GC',z-.775,.785,.11,'#cfd8f2');};
const vent=(p,a,b,c,d,n)=>{p.round(a,b,c,d,.04,'#c4c8cb');for(let i=0;i<n;i++)p.r(a+.05,mix(b,d,(i+.3)/n),c-.05,mix(b,d,(i+.75)/n),'#33393f');};
const grid=(p,a,b,c,d,n,m)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)p.r(mix(a,c,i/n),mix(b,d,j/m),mix(a,c,(i+.78)/n),mix(b,d,(j+.62)/m),'#2c3238');};
const win=(p,a,b,c,d,hop)=>{p.win(a,b,c,d,.09,.055,INK);if(hop)p.r(a,b+(d-b)*.66,c,b+(d-b)*.66+.05,INK);};
const sign=(p,a,b,c,d)=>{p.round(a,b,c,d,.03,INK).text('ירושלים',(a+c)/2,(b+d)/2,.09,'#ff9f2e');};
const DOORS={end:[[8.6,10.35],[19.55,21.3]],mid:[[5.85,7.65],[17.2,19.0]]}, DY=[.68,2.94];
function skirt(p,z){p.path([[z-2.0,.2],[z-1.78,.86],[z-1.15,.86],[z-1.02,1.0],[z+1.02,1.0],[z+1.15,.86],[z+1.78,.86],[z+2.0,.2]]);p.cut();} // stepped cut-out over a bogie
function doorTrim(p,part){for(const [a,b] of DOORS[part]){p.r(a-.10,.5,b+.10,1.25,WHITE).r(a-.45,3.02,b+.45,3.05,'#5a6168');p.r(a-.06,DY[0]-.04,b+.06,DY[1]+.05,'#1a1d22');}}
function sideEnd(p,right){
  p.fill(WHITE);flank((pts,c)=>p.poly(pts,c));
  const cap=(()=>{let y=E.ys;while(E.hw(y)>.80)y+=.01;return y;})();p.poly([[2,cap],[3.75,cap],[3.95,cap+.03],[3.98,5],[2,5]],BLUE);p.line([[3.33,3.78],[3.33,5]],.025,'#3a4149');
  p.line([[4.7,3.60],[LE,3.60]],.018,'#a9afb4');p.r(5.1,3.0,8.2,3.07,BLUE).r(10.8,3.0,19.1,3.07,BLUE).r(21.75,3.0,LE,3.07,BLUE);
  vent(p,3.5,3.86,4.25,4.12,6);grid(p,6.2,3.84,7.15,4.12,5,4);grid(p,7.4,3.84,8.35,4.12,5,4);
  win(p,3.62,2.70,4.16,3.42);win(p,5.55,1.98,7.75,2.88,1);
  const row=right?[[10.8,11.95],[12.4,14.4,1],[14.9,17.0],[17.55,18.8]]:[[11.05,12.2],[12.65,14.9,1],[15.35,16.6],[17.75,19.0]];for(const [a,b,h] of row)win(p,a,1.5,b,2.36,h);
  sign(p,...(right?[15.4,2.62,16.6,2.82]:[13.1,2.62,14.3,2.82]));win(p,22.1,1.95,23.9,2.74,1);win(p,24.3,1.95,25.6,2.74);
  doorTrim(p,'end');for(const z of [10.5,19.18])p.r(z,1.13,z+.2,1.25,RED);
  p.logo(4.0,1.63,.82,WHITE);marks(p,3.05,p.no);for(const [z,y] of [[2.62,1.5],[2.95,1.45],[3.2,1.5]])p.line([[z-.06,y-.09],[z+.06,y-.09],[z+.06,y+.09],[z-.06,y+.09],[z-.06,y-.09]],.012,'#c8d2f0');
  p.text('94 95 000'+p.no[0]+' '+p.no.slice(1)+' IL-IR',14.6,.82,.10,WHITE,{w:600});skirt(p,4.9);skirt(p,23.48);
}
function sideMid(p){
  p.fill(WHITE).r(0,.2,LM,1.8,BLUE).r(0,1.0,LM,1.12,WHITE).r(0,3.0,5.5,3.07,BLUE).r(8.0,3.0,16.85,3.07,BLUE).r(19.35,3.0,LM,3.07,BLUE);p.line([[0,3.22],[LM,3.22]],.015,'#a9afb4');
  win(p,.85,1.95,2.75,2.74,1);win(p,3.25,1.95,4.35,2.74);win(p,22.3,1.95,24.5,2.74,1);
  for(const [a,b,h] of [[8.2,9.8,1],[10.2,11.9],[12.35,14.05],[14.5,16.2,1]])win(p,a,1.19,b,2.0,h);
  for(const [a,b] of [[7.95,9.85],[10.1,12.0],[12.25,14.05],[14.3,16.15]])p.win(a,3.36,b,4.02,.12,.045,'#3c444b');for(const [a,b] of [[5.4,7.4],[16.6,18.6]])p.win(a,3.56,b,3.86,.13,.05,'#3c444b');
  sign(p,12.6,2.16,13.8,2.34);doorTrim(p,'mid');for(const z of [7.85,16.85])p.r(z,1.0,z+.2,1.12,RED);
  p.logo(20.8,2.35,1.05,BLUE).text('94 95 000'+p.no[0]+' '+p.no.slice(1)+' IL-IR',9.6,.76,.10,WHITE,{w:600});skirt(p,2.7);skirt(p,22.5);
}
function front(p){
  p.fill(WHITE);for(const s of [1,-1])flank((pts,c)=>p.poly(fine(pts).map(([z,y])=>{const [q,h]=wrap(z,y);return [s*q,h];}),c));
  p.r(-1.25,.3,1.25,1.36,BLUE);
  p.poly([[-.90,1.5],[-.90,1.8],[-.92,2.6],[-.93,P(3.6)],[-.84,P(4.1)],[-.72,TOP+.1],[.72,TOP+.1],[.84,P(4.1)],[.93,P(3.6)],[.92,2.6],[.90,1.8],[.90,1.5]],BLUE); // centre panel, over the dome
  p.poly([[-.55,1.79],[-.55,2.05],[.55,2.05],[.55,1.79]],WHITE);
  p.poly([[-.92,2.5],[-.93,P(3.6)],[-.88,P(3.9)],[-.82,P(3.95)],[.82,P(3.95)],[.88,P(3.9)],[.93,P(3.6)],[.92,2.5],[0,2.45]],INK); // windscreen with its black border
  p.path([[-.81,2.62],[-.83,P(3.5)],[.83,P(3.5)],[.81,2.62],[0,2.58]]);p.cut();
  p.r(-.74,P(3.57),.74,P(3.84),'#07080a').text('ירושלים',.2,P(3.705),.19,'#ffa526').r(-.68,P(3.61),-.38,P(3.8),'#ffa526').text('724',-.53,P(3.705),.14,'#111');
  p.poly([[-.21,P(3.985)],[-.15,P(4.11)],[.15,P(4.11)],[.21,P(3.985)]],INK).poly([[-.16,P(4.0)],[-.11,P(4.095)],[.11,P(4.095)],[.16,P(4.0)]],'#fff6d8');
  p.text('SIEMENS',.60,2.43,.055,WHITE).line([[-.2,2.2],[.24,2.2],[.27,2.40],[-.17,2.40],[-.2,2.2]],.01,'#16296b');
  for(const s of [1,-1]){const f=pts=>pts.map(([q,y])=>[s*q,y]);p.poly(f([[.52,1.79],[.53,2.06],[1.25,2.07],[1.86,1.95],[1.18,1.76]]),INK);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)p.dot(s*(.62+i*.062),1.855+j*.062,.023,'#fff3cf');p.poly(f([[.96,1.83],[1.0,2.01],[1.25,2.02],[1.62,1.95],[1.16,1.82]]),'#dbe5ec').poly(f([[1.02,1.86],[1.06,1.97],[1.2,1.96],[1.16,1.86]]),'#fff');}
  p.logo(0,1.92,.30,BLUE).text(p.no,0,1.665,.115,WHITE);
  p.path([[-.80,.2],[-.80,.62],[-1.2,.64],[-1.2,1.36],[-.80,1.36],[-.80,1.54],[.80,1.54],[.80,1.36],[1.2,1.36],[1.2,.64],[.80,.62],[.80,.2]]);p.cut(); // coupler bay and crash boxes
}

const BL=[.13,.26,.68,0,.4], SKIN=[.92,.93,.94,0,.34], GREY=[.52,.55,.58,.3,.5], DARK=[.13,.14,.15,0,.55], GLASS=[.13,.17,.21,0,.06];
const chamfer=y=>Math.max(0,(y-3.4)*.72); // the roof of a middle car is cut back at both ends
// Raised roof cover with sloping sides and ends
function cover(g,z0,z1,xb,yb,xt,yt,e){const p=[[-xb,yb],[-xt,yt],[xt,yt],[xb,yb]],q=(i,z)=>[p[i][0],p[i][1],z];
  g.quad(q(0,z0),q(0,z1),q(1,z1-e),q(1,z0+e)).quad(q(1,z0+e),q(1,z1-e),q(2,z1-e),q(2,z0+e)).quad(q(2,z0+e),q(2,z1-e),q(3,z1),q(3,z0)).quad(q(0,z0),q(1,z0+e),q(2,z0+e),q(3,z0)).quad(q(0,z1),q(1,z1-e),q(2,z1-e),q(3,z1));return g;}

function car(part,no){
  const nodes=[],add=(id,geo,mat,o={})=>{nodes.push({id,geo,mat,views:'',at:[0,0,0],ex:[0,0,0],...o});},end=part==='end',S=end?E:M,L=end?LE:LM,V=end?'':'inside',piv=SPEC.desiro.piv[part],wb=SPEC.desiro.wb[part],NU=60;
  const K={skin:1,cut:[-1,0,0,S.w*1.06,-.02,0,.6],ex:[0,2.9,0],inner:[.84,.85,.86]},z0=y=>end?nose(1,y):chamfer(y),z1=y=>end?L:L-chamfer(y);
  for(const s of [1,-1]){const N={near:s<0};
    const p=new Paint(-.02,L+.02,S.yb-.02,S.yt+.02,s>0,120);p.no=no;(end?sideEnd:sideMid)(p,s>0);for(const [a,b] of DOORS[part])p.open(a,DY[0],b,DY[1]);
    add('skin',new Geo().grid(NU,1,(u,v)=>{const [h,y]=S.P(u);return [s*h,y,mix(z0(y),z1(y),v)];},{uv:q=>p.uv(q[2],q[1]),out:q=>[q[0],Math.max(0,q[1]-S.ys)*3,0]}),MAT.shell,{...K,...N,tex:p,views:V});
    const g=new Geo();for(const [a,b,c,d] of p.holes)g.grid(5,1,(u,v)=>{const y=mix(b-.03,d+.03,u);return [s*(S.hw(y)-.02),y,mix(a-.03,c+.03,v)];},{out:()=>[s,0,0]});add('windows',g,GLASS,{...K,...N,views:V,glass:.86,inner:null});
    const [y0,y1]=DY,q=new Paint(0,1,y0,y1,s>0,240);q.fill(RED).r(.488,y0,.512,y1,'#14171b').r(0,y0,.012,y1,'#7d1712').r(.988,y0,1,y1,'#7d1712');for(const x of [.155,.625])q.win(x,y0+.78,x+.22,y1-.16,.07,.035,'#101318');for(const x of [.255,.735])q.round(x-.035,y1-.30,x+.045,y1-.2,.01,'#e9ecee');q.dot(.455,y1-.2,.02,'#d9dde0').dot(.46,y0+1.05,.018,'#d9dde0');
    for(const h of [0,1]){const dg=new Geo(),gl=new Geo();for(const [a,b] of DOORS[part]){const m=(a+b)/2,c=h?m:a,d=h?b:m;dg.grid(6,1,(u,v)=>{const y=mix(y0,y1,u);return [s*(S.hw(y)-.008),y,mix(c,d,v)];},{uv:e=>q.uv((e[2]-a)/(b-a),e[1]),out:()=>[s,0,0]});gl.grid(4,1,(u,v)=>{const y=mix(y0+.7,y1-.1,u);return [s*(S.hw(y)-.03),y,mix(c+.08,d-.08,v)];},{out:()=>[s,0,0]});}
      const w=(DOORS[part][0][1]-DOORS[part][0][0])/2,mv=S=>M4.move(s*.07*clamp01((S.doors||0)*7),0,(h?1:-1)*w*.98*clamp01(((S.doors||0)-.12)/.88));add('doors',dg,MAT.shell,{...K,...N,tex:q,move:mv,views:V});add('doors',gl,GLASS,{...K,...N,move:mv,views:V,glass:.86,inner:null});}
  }
  /* Ends of the car: blue walls, and on middle cars the sloping roof above them */
  for(const e of end?[1]:[0,1]){const g=new Geo(),t=new Geo(),wall=(G,a,b)=>G.grid(16,14,(u,v)=>{const y=mix(a,b,v);return [(u*2-1)*S.hw(y)*.998,y,e?z1(y):z0(y)];},{out:()=>[0,.6,e?1:-1]});wall(g,S.yb,end?S.yt:3.4);if(!end)wall(t,3.4,S.yt);
    add('endwall',g,BL,{...K,views:V});if(!end)add('endwall',t,SKIN,{...K,views:V});
    const b=new Geo();for(let i=0;i<5;i++)for(const [x,y,w,h] of [[0,3.0,1.72,.12],[-.8,1.95,.12,2.1],[.8,1.95,.12,2.1],[0,.92,1.72,.1]])b.box(x,y,(e?L+.04:-.04)+(e?1:-1)*i*.072,w,h,.05);add('gangway',b,MAT.black,{views:e?V:''});}
  piv.forEach((z,i)=>bogie(add,{zp:z,ax:[-wb/2,wb/2],r:SPEC.desiro.r,power:end,mag:1,first:!i&&end,dir:i?-1:1,frame:GREY,shoe:DARK}));
  saloon(add,{S:{...S,hw:S.hw},floors:SPEC.desiro.floors[part],seats:SPEC.desiro.seats[part],upper:end?null:SPEC.desiro.upper,shelf:end?null:[[7.75,9.3],[15.75,17.1]],V});
  const u=new Geo(),a=piv[0]+2.0,b=piv[1]-2.0;u.box(0,S.yb+.03,(a+b)/2,2*S.w-.12,.07,b-a);add('underframe',u,MAT.frame,{views:V});const eq=new Geo();for(const [z,l] of end?[[9.0,2.2],[17.6,2.4]]:[])eq.box(0,.40,z,2.3,.3,l);if(end)add('underframe',eq,DARK);
  if(!end){const c=new Geo(),d=new Geo();for(const [p,q] of [[1.05,4.5],[LM-4.5,LM-1.05]]){cover(c,p,q,1.17,4.02,.66,4.70,.12);for(const s of [1,-1])for(const k of [.35,.68]){const z=mix(p,q,k),m=M4.spin([s*.92,4.37,z],[0,0,1],-s*Math.atan2(.68,.51));d.box(s*.92,4.37,z,.42,.03,.75,m);}}add('aircon',c,SKIN,{views:V,ex:[0,3.4,0]});add('aircon',d,DARK,{views:V,ex:[0,3.4,0]});return nodes;}

  /* ---- Front end ---- */
  const f=new Paint(-3,3,S.yb-.02,TOP+.02,true,200),F={...K,ex:[0,0,-1.8]};f.no=no;front(f);
  add('front',new Geo().grid(72,NU,(u,v)=>{const [h,y]=S.P(v),a=Math.sin((u-.5)*Math.PI);return [a*h,y,nose(a,y)];},{uv:q=>f.uv(Q(q[0]),P(q[1])),out:q=>[q[0],.4,-.7]}),MAT.shell,{...F,tex:f,views:'cab'});
  const on=(x,y,o=0)=>[x,y,nose(x/S.hw(y),y)+o];
  add('windscreen',new Geo().grid(20,14,(u,v)=>{const y=mix(2.52,3.56,v);return on(mix(-.88,.88,u),y,.03);},{out:()=>[0,.3,-1]}),GLASS,{...F,views:'cab',glass:.86,inner:null});
  const w=new Geo(),arm=(a,b,r)=>{for(let i=0;i<6;i++)w.rod(on(mix(a[0],b[0],i/6),mix(a[1],b[1],i/6),-.045),on(mix(a[0],b[0],(i+1)/6),mix(a[1],b[1],(i+1)/6),-.045),r,r,6);};arm([-.02,2.34],[.42,3.0],.017);arm([-.1,2.36],[.38,3.04],.012);arm([.34,2.66],[.46,3.36],.014);w.rod(on(-.06,2.34,0),on(-.06,2.34,-.07),.04,.04,10);add('windscreen',w,MAT.black,{...F,views:'cab'});
  for(const s of [1,-1]){const c=new Geo();c.rod([s*(S.hw(3.3)+.07),3.32,4.36],[s*(S.hw(3.3)+.05),3.31,4.62],.085,.045,16).rod([s*(S.hw(3.3)-.05),3.32,4.44],[s*(S.hw(3.3)+.05),3.32,4.44],.03);add('camera',c,SKIN,{...K,views:'cab',near:s<0});}
  /* Coupler bay, crash boxes and the rounded skirt */
  const bay=new Geo();bay.box(0,1.0,1.15,2.3,1.2,.05).box(0,1.56,.62,1.6,.05,1.0);for(const s of [1,-1])bay.box(s*.74,1.0,.75,.04,1.0,.8);add('coupler',bay,MAT.black,{views:'cab',ex:[0,0,-.9]});
  const cb=new Geo(),rib=new Geo(),hs=new Geo();for(const s of [1,-1]){cb.box(s*.93,1.0,.10,.40,.68,.4);for(let i=0;i<6;i++)rib.box(s*.94,.70+i*.12,-.12,.41,.035,.08);hs.box(s*.965,1.0,.52,.47,.76,.72);}add('crashbox',cb,DARK,{views:'cab',ex:[0,0,-1.4]});add('crashbox',rib,[.20,.21,.22,0,.45],{views:'cab',ex:[0,0,-1.4]});add('crashbox',hs,BL,{views:'cab',ex:[0,0,-1.1]});
  const c=new Geo();c.box(0,1.0,-.12,.52,.42,.26).box(0,1.33,.0,.62,.14,.34).rod([-.12,1.0,-.25],[-.12,1.0,-.44],.11,.035,20).rod([.13,1.0,-.24],[.13,1.0,-.27],.10,.10,20).rod([0,1.0,0],[0,1.0,1.1],.10).rod([.26,.82,-.15],[.05,.66,-.4],.03,.02,8);add('coupler',c,MAT.steel,{views:'cab',ex:[0,0,-1.1]});
  const lm=new Geo();for(const x of [-.17,.17])lm.rod([x,1.47,.35],[x,1.47,.10],.06,.10,20);add('coupler',lm,GREY,{views:'cab',ex:[0,0,-.9]});
  const pl=new Geo(),pz=x=>.12+Math.pow(Math.abs(x)/1.24,2.7)*1.75;pl.grid(30,3,(u,v)=>{const x=(u*2-1)*1.24;return [x,mix(.60,.16,v),pz(x)+(1-v)*.05];}).grid(30,1,(u,v)=>{const x=(u*2-1)*1.24;return [x,.60,mix(pz(x)+.05,2.0,v)];});add('plough',pl,DARK,{views:'cab',ex:[0,-.5,-.7]});
  cab(add,1.75,1.42,'cab',-.3);add('bulkhead',new Geo().grid(12,12,(u,v)=>{const y=mix(1.3,4.2,v);return [(u*2-1)*(S.hw(y)-.12),y,4.95];}),MAT.white,{views:'cab',ex:[0,0,.7]});
  /* ---- Roof: raised covers with the electrical equipment under them, then the pantograph ---- */
  const cv=new Geo(),gr=new Geo();for(const [p,q] of [[4.2,8.7],[8.72,12.2],[12.22,16.0]]){cover(cv,p,q,.74,4.26,.50,4.58,p<5?1.5:.02);for(const s of [1,-1]){const z=mix(p,q,.62),m=M4.spin([s*.63,4.43,z],[0,0,1],-s*Math.atan2(.32,.24));gr.box(s*.63,4.43,z,.24,.03,1.0,m);}}add('skin',cv,SKIN,{...K});add('skin',gr,DARK,{...K});
  const y=4.24,k=new Geo();k.box(0,y,6.5,1.3,.5,2.6).box(0,y,10.4,1.3,.5,2.4);add('converter',k,MAT.box,{views:'power',ex:[0,1.5,0]});const r=new Geo();fins(r,0,y,14.1,1.3,.48,2.6,16);add('resistor',r,MAT.alu,{views:'power',ex:[0,1.5,0]});
  const ac=new Geo();cover(ac,22.4,25.6,.74,4.26,.66,4.60,.3);add('aircon',ac,SKIN,{views:'power',ex:[0,1.3,0]});const fa=new Geo();for(const q of [23.3,24.7])vcyl(fa,0,4.60,q,.05,.36,22);add('aircon',fa,DARK,{views:'power',ex:[0,1.3,0]});
  const t=new Geo();fins(t,0,.50,13.3,2.2,.36,3.6,16);add('transformer',t,MAT.tank,{views:'power',ex:[0,-1.0,0]});
  const mb=new Geo();mb.box(-.35,4.60,17.0,.5,.26,.8);add('breaker',mb,MAT.box,{views:'power panto',ex:[0,2.2,0]});const cl=new Geo();cl.rod([-.35,4.80,16.7],[-.35,4.80,19.2],.025);for(const q of [16.8,17.8,18.9])for(let i=0;i<4;i++)vcyl(cl,-.35,4.50+i*.07,q,.035,.065,12);add('roofline',cl,MAT.ceramic,{views:'power panto',ex:[0,2.2,0]});
  panto(add,19.3,4.50,'panto power',5.5,[.24,.26,.29,.3,.5]);
  return nodes;
}
return {car,nose};
})();

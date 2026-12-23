/* 3D trains. Overall length, width and height come from the figures in data.js; equipment positions are simplified for study.
   Each car is built once at z = 0 and then placed in the train, so identical cars share their shapes and paint. */
const MAT={ // colour, metalness, roughness
  shell:[.93,.94,.95,0,.30],white:[.92,.93,.94,0,.35],glass:[.05,.08,.11,0,.06],metal:[.78,.80,.82,1,.32],steel:[.60,.62,.65,1,.38],wheel:[.50,.51,.53,1,.42],dark:[.17,.19,.22,0,.6],black:[.07,.07,.08,0,.85],frame:[.25,.28,.31,.2,.6],
  copper:[.80,.48,.28,1,.36],hot:[.62,.40,.28,1,.5],green:[.25,.50,.38,0,.5],blue:[.16,.36,.68,0,.5],seat:[.13,.22,.52,0,.8],seat2:[.33,.45,.62,0,.8],floor:[.55,.58,.60,0,.75],box:[.70,.72,.74,.4,.5],teal:[.18,.52,.56,.2,.45],orange:[.88,.48,.14,0,.5],yellow:[.93,.74,.14,0,.45],red:[.80,.17,.14,0,.4],spring:[.86,.62,.12,.1,.45],ceramic:[.52,.22,.14,0,.25],tank:[.36,.40,.44,.3,.5],rail:[.55,.50,.46,1,.4],sleeper:[.64,.63,.60,0,.9],wood:[.45,.36,.28,0,.9],screen:[.12,.45,.62,0,.3],alu:[.75,.77,.79,.6,.45]};
const mix=(a,b,t)=>a+(b-a)*t, clamp01=x=>Math.max(0,Math.min(1,x)), rotX=t=>M4.spin([0,0,0],[1,0,0],t), rotY=t=>M4.spin([0,0,0],[0,1,0],t);

/* Body cross-section: straight sides from yb to ys, then a rounded roof up to yt. P(s) walks from sill to roof centre */
const section=(w,yb,ys,yt,n)=>({w,yb,ys,yt,P(s){if(s<=.4)return [w,yb+(ys-yb)*s/.4];const q=(s-.4)/.6*Math.PI/2;return [w*Math.pow(Math.max(0,Math.cos(q)),2/n),ys+(yt-ys)*Math.pow(Math.sin(q),2/n)];},
  hw(y){return y<=ys?w:w*Math.pow(Math.max(0,1-Math.pow(Math.min(1,(y-ys)/(yt-ys)),n)),1/n);}});
/* Cab front as a depth over the cross-section. a runs from -1 to 1 across. R: how far the corners curve back, rho: how much of the width curves */
const nose=(y0,y1,rake,pow,R,rho,base=0)=>(a,y)=>{const t=clamp01((Math.abs(a)-(1-rho))/rho);return base+rake*Math.pow(clamp01((y-y0)/(y1-y0)),pow)+R*(1-Math.sqrt(1-t*t*.995));};

const SPEC={
 desiro:{sec:section(1.41,.42,3.05,4.62,2.5),L:{end:26.226,mid:25.2},gap:.73,r:.46,piv:{end:[4.9,23.48],mid:[2.7,22.5]},wb:{end:2.6,mid:2.3},zf:nose(1.05,4.62,4.0,1.45,2.3,.95),floors:{end:[[1.7,8.7,1.28],[8.7,19.3,.8],[19.3,26.1,1.28]],mid:[[.1,4.3,1.25],[4.3,20.9,.73],[20.9,25.1,1.25]]},upper:[6.2,19.0,2.72],seats:{end:[[6.6,8.6,1.28],[10.9,17.3,.8],[19.6,25.6,1.28]],mid:[[.6,4.1,1.25],[6.4,18.9,.73],[21.1,24.6,1.25],[7.4,17.8,2.72]]}},
 dd:{sec:section(1.39,.34,3.0,4.6,2.7),L:{end:26.77,mid:26.3},gap:.5,r:.46,piv:{end:[3.6,23.6],mid:[3.25,23.05]},wb:{end:2.5,mid:2.5},zf:nose(1.7,4.6,1.55,1.25,.75,.7),floors:{end:[[.7,5.0,1.45],[5.0,10.6,1.2],[10.6,20.8,.44],[20.8,26.7,1.22]],mid:[[.1,5.2,1.22],[5.2,21.7,.44],[21.7,26.2,1.22]]},upperE:[10.8,20.6,2.6],upper:[5.4,21.5,2.6],seats:{end:[[10.9,20.5,.44],[10.9,20.5,2.6],[24.2,26.2,1.22]],mid:[[.4,2.4,1.22],[5.6,21.2,.44],[5.6,21.2,2.6],[24.3,25.9,1.22]]}},
 viaggio:{sec:section(1.4,.5,2.95,4.02,2.7),L:{end:25.6,mid:26.1},gap:.3,r:.46,piv:{end:[3.4,22.4],mid:[3.55,22.55]},wb:{end:2.5,mid:2.5},zf:nose(1.9,4.02,1.35,1.1,.8,.6),floors:{end:[[.5,5.4,1.25],[5.4,19.8,1.03],[19.8,25.5,1.25]],mid:[[.1,5.6,1.25],[5.6,20.6,1.03],[20.6,26,1.25]]},seats:{end:[[8.4,21.6,1.03]],mid:[[.5,2.4,1.25],[4.4,21.8,1.03],[23.9,25.7,1.25]]}},
 ic3:{sec:section(1.55,.55,2.85,3.85,3.2),L:{end:20.3,mid:17.2},gap:.3,r:.43,piv:{end:[3.0],mid:[-.15,17.35]},wb:{end:2.5,mid:2.7},zf:()=>.3,floors:{end:[[.4,20.2,1.15]],mid:[[.1,17.1,1.15]]},seats:{end:[[5.2,19.8,1.15]],mid:[[2.7,14.9,1.15]]}},
 traxx:{sec:section(1.47,1.05,3.3,3.84,4),L:18.9,r:.625,pv:10.39,ax:[-1.3,1.3],zf:nose(2.05,3.84,1.05,1,.55,.5,.03),roof:3.84},
 euro4000:{sec:section(1.42,1.0,2.9,4.04,2.6),L:23.02,r:.533,pv:13.9,ax:[-1.85,0,1.85],zf:nose(2.0,4.04,1.35,1.15,.75,.6,.03),cyl:8,roof:4.04},
 euro3200:{sec:section(1.42,1.0,2.9,4.04,2.6),L:21,r:.5585,pv:12.4,ax:[-1.4,1.4],zf:nose(2.0,4.04,1.35,1.15,.75,.6,.03),cyl:6,roof:4.04},
 jt42bw:{sec:section(1.425,1.0,3.25,4.02,3),L:20.46,r:.533,pv:11.9,ax:[-1.4,1.4],zf:nose(2.2,4.02,.5,1,.32,.4,.02),cyl:6,roof:4.02},
 jt42cw:{sec:section(1.4,1.0,3.35,4.3,3),L:21.095,r:.533,pv:12.7,ax:[-1.85,0,1.85],zf:nose(2.3,4.3,.6,1,.4,.45,.02),cyl:6,roof:4.3},
 g12:{L:14,r:.508,pv:7.6,ax:[-1.2,1.2],cyl:6}
};
const LIV={desiro:'desiro',dd:'dd',viaggio:'viaggio',ic3:'ic3',traxx:'traxx',euro4000:'euro',euro3200:'euro',jt42bw:'bw',jt42cw:'cw',g12:'g12'};
const NO={desiro:'4042',dd:'2007',viaggio:'804',ic3:'7047',traxx:'3011',euro4000:'1402',euro3200:'1303',jt42bw:'760',jt42cw:'708',g12:'120'};
// Trains as they run. [prototype, part, facing backwards]
const CONSIST={desiro:[['desiro','end'],['desiro','mid'],['desiro','mid'],['desiro','end',1]],dd:[['dd','end'],['dd','mid'],['dd','mid'],['traxx','loco',1]],viaggio:[['viaggio','end'],['viaggio','mid'],['viaggio','mid'],['euro3200','loco',1]],ic3:[['ic3','end'],['ic3','mid'],['ic3','end',1]]};

/* ---------- parts shared by all trains ---------- */
const rev=(g,prof,seg,x0=0)=>g.grid(seg,prof.length-1,(u,v)=>{const [x,r]=prof[Math.round(v*(prof.length-1))],t=u*2*Math.PI;return [x+x0,Math.cos(t)*r,Math.sin(t)*r];},{wrap:true});
const coil=(g,x,y,z,h,R,n=5,w=.022)=>g.grid(6,n*14,(u,v)=>{const t=v*n*2*Math.PI,q=u*2*Math.PI,r=R+Math.cos(q)*w;return [x+Math.cos(t)*r,y+v*h+Math.sin(q)*w,z+Math.sin(t)*r];},{wrap:true});
const vcyl=(g,x,y,z,h,r,seg=18)=>g.rod([x,y,z],[x,y+h,z],r,r,seg);

function bogie(add,o){ // o: zp, ax, r, power, coils, mag, first, dir, joint
  const {zp,ax,r,first}=o,V=first?'bogie':'',at=[0,0,zp],turn=S=>rotY((S.turn||0)*.13*o.dir),N=(id,g,m,x={})=>add(id,g,m,{views:V,at,move:turn,...x}),z0=ax[0],z1=ax[ax.length-1],xb=1.0;
  const pf=[[.62,.11],[.66,.12],[.67,r-.09],[.68,r-.02],[.683,r+.024],[.692,r+.029],[.706,r+.022],[.718,r+.003],[.752,r],[.812,r-.007],[.818,r-.02],[.815,r-.085],[.77,r-.10],[.75,.16],[.80,.14],[.80,0]];
  const wg=new Geo(),dg=new Geo();for(const s of [1,-1])rev(wg,pf.map(([x,q])=>[x*s,q]),40);rev(wg,[[-.75,.085],[.75,.085]],18);
  for(let k=0;k<6;k++){const t=k/6*2*Math.PI;for(const s of [1,-1])wg.box(s*.765,Math.cos(t)*r*.58,Math.sin(t)*r*.58,.05,.07,.07);}
  if(o.power)for(const s of [1,-1])rev(dg,[[s*.775,r*.42],[s*.80,r*.42],[s*.80,r*.78],[s*.775,r*.78]],32);else for(const x of [-.36,0,.36])rev(dg,[[x-.055,.12],[x-.055,.31],[x-.02,.315],[x-.02,.2],[x+.02,.2],[x+.02,.315],[x+.055,.31],[x+.055,.12]],32);
  for(const a of ax){const mv=S=>M4.mul(turn(S),M4.mul(M4.move(0,r,a),rotX(-(S.spin||0)*2.4/r)));N('wheels',wg,MAT.wheel,{move:mv,ex:[0,-.55,0]});N('brakes',dg,MAT.steel,{move:mv,ex:[0,-.55,0]});}
  const f=new Geo(),ab=new Geo(),sp=new Geo(),ss=new Geo(),yF=r+.17;
  for(const s of [1,-1]){f.box(s*xb,yF+.03,(z0+z1)/2,.17,.2,z1-z0+.75);if(ax.length===2)f.box(s*xb,yF-.09,0,.17,.16,(z1-z0)*.5);
    for(const a of ax){ab.box(s*xb,r,a,.24,.27,.30).rod([s*(xb+.11),r,a],[s*(xb+.17),r,a],.11,.10,18);for(const d of [-.3,.3]){coil(sp,s*xb,r-.09,a+d,.24,.075,4,.017);ab.box(s*xb,r-.12,a+d,.2,.05,.2);}ab.box(s*xb,r-.09,a,.14,.06,.62);}}
  const cr=ax.length===3?[-.93,.93]:[-.18,.18];for(const z of cr)f.box(0,yF,z,2*xb,.18,.22);for(const z of [z0-.42,z1+.42])f.box(0,yF,z,2*xb,.1,.1);
  N('bframe',f,MAT.frame);N('axlebox',ab,MAT.dark,{ex:[0,-.28,0]});N('primary',sp,MAT.spring,{ex:[0,-.28,0]});
  if(o.coils)for(const s of [1,-1])for(const d of [-.24,.24])coil(ss,s*(xb+.02),yF+.12,d,.42,.115,5,.024);
  if(!o.coils){const g=new Geo();for(const s of [1,-1])g.grid(24,8,(u,v)=>{const p=[[0,0],[0,.24],[.03,.27],[.09,.29],[.13,.26],[.17,.29],[.23,.27],[.26,.24],[.26,0]][Math.round(v*8)],t=u*2*Math.PI;return [s*xb*.98+Math.cos(t)*p[1]*.85,yF+.12+p[0],Math.sin(t)*p[1]];},{wrap:true});N('secondary',g,MAT.black,{ex:[0,.45,0]});}else N('secondary',ss,MAT.spring,{ex:[0,.45,0]});
  const br=new Geo();for(const a of ax)if(o.power)for(const s of [1,-1])br.box(s*.70,r+.02,a+(a<0?-1:1)*r*.62,.24,.2,.12);else for(const x of [-.36,0,.36])br.box(x,r+.08,a+(a<=0?1:-1)*.34,.18,.14,.22);N('caliper',br,MAT.orange,{ex:[0,.2,0]});
  if(o.power){const m=new Geo(),gb=new Geo();ax.forEach((a,i)=>{const d=(ax.length===3?(i===0?1:-1):(a<0?1:-1))*.56;m.rod([-.42,r+.04,a+d],[.36,r+.04,a+d],.27,.27,26).box(-.03,r+.2,a+d,.5,.3,.3);gb.box(.49,r,a+d*.5,.16,.46,.98);});N('motor',m,MAT.teal,{ex:[0,.75,0]});N('gearbox',gb,MAT.alu,{ex:[.9,.3,0]});}
  if(o.mag){const m=new Geo();for(const s of [1,-1]){m.box(s*.7525,.15,0,.13,.15,1.15);for(const d of [-.4,.4])m.box(s*.7525,.32,d,.05,.2,.05);}N('magbrake',m,MAT.red,{ex:[0,-.75,0]});}
  const d=new Geo();for(const s of [1,-1]){const x=s*(xb+.2);d.rod([x,yF+.28,-.75],[x,yF+.28,.05],.045).rod([x,yF+.28,.05],[x,yF+.28,.75],.025);d.box(x-s*.06,yF+.2,-.75,.14,.2,.08).box(x-s*.06,yF+.34,.75,.14,.16,.08);}N('dampers',d,MAT.metal,{ex:[.45,.1,0]});
}

/* Painted body shell with its windows, end walls and doors */
function shell(add,o){
  const {S,L,liv,part,no,zf,zr,at=[0,0,0],V='',name}=o,W=LIVERY[liv],mid=(S.yb+S.yt)/2,cut=[-1,0,0,S.w*1.06,-.02,0,.6],up=[0,2.9,0],K={at,skin:1,cut,ex:up,inner:[.80,.82,.83]},NU=34;
  for(const s of [1,-1]){
    const p=new Paint(-.02,L+.02,S.yb-.02,S.yt+.02,s>0);p.no=no;p.name=name;W.side(p,L,part);
    const D=W.doors&&W.doors[part]||[];for(const [a,b] of D)p.open(a,W.door.y[0],b,W.door.y[1]);for(const z of o.over||[])p.open(z-1.95,-1,z+1.95,1.0);
    const F=(hw,y,v)=>[s*hw,y,mix(zf?zf(1,y):0,L-(zr?zr(1,y):0),v)];
    add('skin',new Geo().grid(NU,1,(u,v)=>{const [h,y]=S.P(u);return F(h,y,v);},{uv:q=>p.uv(q[2],q[1]),out:q=>[q[0],Math.max(0,q[1]-S.ys)*3,0]}),MAT.shell,{...K,tex:p,views:V,near:s<0});
    const g=new Geo();for(const [a,b,c,d] of p.holes)g.grid(4,1,(u,v)=>{const y=mix(b-.03,d+.03,u);return [s*(S.hw(y)-.025),y,mix(a-.03,c+.03,v)];});add('windows',g,MAT.glass,{...K,views:V,glass:1,near:s<0});
    if(D.length){const [y0,y1]=W.door.y,q=new Paint(0,1,y0,y1,s>0,160);q.fill(W.door.c).r(.49,y0,.51,y1,'#15181c').r(0,y0,.02,y1,'#15181c').r(.98,y0,1,y1,'#15181c');for(const x of [.13,.60])q.win(x,y0+.85,x+.27,y1-.18,.06,.03);
      for(const h of [0,1]){const dg=new Geo(),gl=new Geo();for(const [a,b] of D){const m=(a+b)/2,z0=h?m:a,z1=h?b:m;dg.grid(6,1,(u,v)=>{const y=mix(y0,y1,u);return [s*(S.hw(y)+.004),y,mix(z0,z1,v)];},{uv:e=>q.uv(((e[2]-a)/(b-a)),e[1]),out:()=>[s,0,0]});gl.grid(4,1,(u,v)=>{const y=mix(y0+.8,y1-.12,u);return [s*(S.hw(y)-.02),y,mix(z0+.08,z1-.08,v)];});}
        const w=(D[0][1]-D[0][0])/2,mv=S=>M4.move(s*.07*clamp01((S.doors||0)*7),0,(h?1:-1)*w*.98*clamp01(((S.doors||0)-.12)/.88));add('doors',dg,MAT.shell,{...K,tex:q,move:mv,views:V,near:s<0});add('doors',gl,MAT.glass,{...K,move:mv,views:V,glass:1,near:s<0});}}
  }
  for(const e of [0,1]){const f=e?zr:zf;if(f){ // a cab
      const p=new Paint(-S.w-.02,S.w+.02,S.yb-.02,S.yt+.02,!e,150);p.no=no;W.front(p);const Z=(a,y)=>e?L-f(a,y):f(a,y),k={...K,ex:[0,o.loco?2.9:0,e?1.8:-1.8]},v=e?'':V+' cab';
      add('front',new Geo().grid(44,NU,(u,v)=>{const [h,y]=S.P(v),a=Math.sin((u-.5)*Math.PI);return [a*h,y,Z(a,y)];},{uv:q=>p.uv(q[0],q[1]),out:()=>[0,.4,e?1:-1]}),MAT.shell,{...k,tex:p,views:v});
      const g=new Geo();for(const [a,b,c,d] of p.holes)g.grid(14,8,(u,v)=>{const x=mix(a,c,u),y=mix(b,d,v);return [x,y,Z(Math.max(-1,Math.min(1,x/Math.max(.05,S.hw(y)))),y)+(e?-.03:.03)];});add('windscreen',g,MAT.glass,{...k,views:v,glass:1});
      const w=new Geo();for(const x of [-.32,.32]){const q=t=>{const y=mix(p.holes[0][1]+.02,p.holes[0][1]+.62,t),X=x+t*.12;return [X,y,Z(X/S.hw(y),y)+(e?.035:-.035)];};w.rod(q(0),q(1),.012,.012,6);}add('windscreen',w,MAT.black,{...k,views:v});
    }else{const g=new Geo().grid(20,NU,(u,v)=>{const [h,y]=S.P(v);return [(u*2-1)*h,y,e?L:0];});add('endwall',g,MAT.frame,{...K,views:V});const b=new Geo();for(let i=0;i<3;i++)for(const [x,y,w,h] of [[0,3.12,1.3,.1],[-.62,2.1,.1,2.05],[.62,2.1,.1,2.05],[0,1.12,1.3,.08]])b.box(x,y,(e?L+.05:-.05)+(e?1:-1)*i*.1,w,h,.07);add('gangway',b,MAT.black,{at,views:e?V:'',ex:[0,0,0]});}}
}
const plough=(add,z,r,V,m=MAT.frame)=>{const g=new Geo();g.grid(16,3,(u,v)=>{const x=(u*2-1)*1.22;return [x,mix(.78,.16,v),z+.18+Math.abs(x)*.28-v*.14];});add('plough',g,m,{views:V,ex:[0,-.5,-.9]});};
const buffers=(add,z,dir,V,hook=true)=>{const g=new Geo(),h=new Geo();for(const s of [1,-1]){g.rod([s*.875,1.05,z],[s*.875,1.05,z-dir*.5],.10,.12,18).box(s*.875,1.05,z-dir*.52,.56,.36,.05);}add('buffers',g,MAT.dark,{views:V,ex:[0,0,-dir*1.1]});
  h.box(0,1.03,z-dir*.2,.09,.12,.5).rod([-.09,1.0,z-dir*.42],[.09,1.0,z-dir*.42],.035).box(-.09,.78,z-dir*.42,.04,.45,.05).box(.09,.78,z-dir*.42,.04,.45,.05).rod([-.11,.56,z-dir*.42],[.11,.56,z-dir*.42],.04);for(const s of [1,-1])for(const x of [.32,.45])h.rod([s*x,.98,z-dir*.05],[s*x,.62,z-dir*.22],.025,.025,8);add('coupler',h,MAT.steel,{views:V,ex:[0,0,-dir*1.1]});};
const autocoupler=(add,z,y,V)=>{const g=new Geo();g.box(0,y,z-.28,.46,.38,.2).rod([-.1,y,z-.38],[-.1,y,z-.56],.10,.03,18).rod([.11,y,z-.36],[.11,y,z-.39],.085,.085,18).rod([0,y,z-.2],[0,y,z+.9],.08).box(0,y+.27,z-.22,.34,.12,.24);add('coupler',g,MAT.steel,{views:V,ex:[0,0,-1.1]});};
function cab(add,z,fl,V,x=-.32){const d=new Geo(),s=new Geo(),c=new Geo(),b=new Geo();d.box(0,fl+.42,z,2.2,.84,.5).box(0,fl+.88,z+.06,2.2,.06,.72,M4.spin([0,fl+.88,z],[1,0,0],-.16));for(const q of [-.72,-.34,.04])s.box(x+.34+q,fl+1.06,z-.16,.32,.24,.04,M4.spin([0,fl+1.0,z-.16],[1,0,0],.45));
  c.box(x,fl+.5,z+.92,.5,.12,.48).box(x,fl+.9,z+1.16,.48,.78,.1,M4.spin([x,fl+.5,z+1.14],[1,0,0],.12)).box(x,fl+1.38,z+1.24,.26,.2,.08).rod([x,fl,z+.95],[x,fl+.45,z+.95],.05,.05,10);b.box(x-.26,fl+.98,z+.2,.04,.18,.04).box(x+.3,fl+.98,z+.2,.04,.18,.04).box(x+.42,fl+.94,z+.1,.12,.06,.12);
  add('desk',d,MAT.dark,{views:V,ex:[0,.2,0]});add('desk',s,{0:.12,1:.45,2:.62,3:0,4:.3},{views:V,glow:.7,ex:[0,.2,0]});add('desk',b,MAT.red,{views:V,ex:[0,.2,0]});add('cabseat',c,MAT.seat,{views:V,ex:[0,.6,.6]});}
function saloon(add,o){ // floors, seats, stairs
  const {S,floors,seats,upper,V,mat=MAT.seat}=o,fg=new Geo(),sg=new Geo(),st=new Geo(),w=S.w-.09;floors.forEach(([a,b,y],i)=>{fg.box(0,y-.05,(a+b)/2,2*w,.09,b-a);const n=floors[i+1];if(n&&Math.abs(n[2]-y)>.12&&Math.abs(n[2]-y)<1){const k=Math.round(Math.abs(n[2]-y)/.19),dn=n[2]<y;for(let j=1;j<k;j++)st.box(0,mix(y,n[2],j/k)-.05,b+(dn?1:-1)*j*.24-(dn?.0:0),.8,.1,.26);}});
  add('floor',fg,MAT.floor,{views:V,ex:[0,0,0]});
  if(upper){const [a,b,y]=upper,u=new Geo();u.box(0,y-.06,(a+b)/2,2*w,.11,b-a);add('upperdeck',u,MAT.floor,{views:V,ex:[0,1.1,0]});for(const [e,d] of [[a,1],[b,-1]]){const f=floors.find(q=>q[0]<=e-d*.8&&q[1]>=e-d*.8)||floors[0],n=8;for(let j=0;j<n;j++)st.box(-.85,mix(f[2],y,(j+1)/n)-.04,e-d*(1.7-j*.22),.8,.07,.26);}}
  if(st.v.length)add('stairs',st,MAT.yellow,{views:V,ex:[0,.5,0]});
  const seat=(x,z,y,d,g)=>{g.box(x,y+.42,z,.46,.12,.46).box(x,y+.82,z+d*.25,.45,.76,.10,M4.spin([x,y+.45,z+d*.22],[1,0,0],d*.14)).box(x,y+1.22,z+d*.31,.28,.16,.09).box(x,y+.18,z,.08,.36,.3);};
  const hi=new Geo();for(const [a,b,y] of seats){const up=upper&&y>2;for(let z=a+.35,i=0;z<b-.2;i++){const d=i%2?1:-1;for(const x of [-1.05,-.57,.57,1.05]){if(up&&x<0&&(z<a+1.0||z>b-1.0))continue;const q=up||y>1.1?Math.min(1,(S.hw(y+1.25)-.32)/1.05):1;seat(x*q,z,y,d,up?hi:sg);}z+=d>0?.62:1.12;}}
  add('seats',sg,mat,{views:V,ex:[0,.55,0]});if(hi.v.length)add('seats',hi,mat,{views:V,ex:[0,1.75,0]});
}
function panto(add,z,y0,V,wire){ // two-arm pantograph that follows the wire height
  const l1=1.4,l2=1.45,top=wire-y0-.2,H=S=>mix(.3,top,S.panto??1),K=S=>{const d=H(S),a=(l1*l1-l2*l2+d*d)/(2*d);return {d,a,h:Math.sqrt(Math.max(0,l1*l1-a*a))};},at=[0,y0+.2,z],E=[0,1.3,0];
  const b=new Geo();b.box(0,-.05,0,1.0,.07,.12).box(-.45,-.05,.55,.08,.07,1.4).box(.45,-.05,.55,.08,.07,1.4).box(0,-.05,1.2,1.0,.07,.1).rod([0,.05,.15],[0,.05,.95],.06);add('panto',b,MAT.red,{views:V,at,ex:[0,.7,0]});
  const ins=new Geo();for(const [x,q] of [[-.45,0],[.45,0],[-.45,1.2],[.45,1.2]])for(let i=0;i<4;i++)vcyl(ins,x,-.24+i*.04,q,.022,.07,12);add('insulators',ins,MAT.ceramic,{views:V,at,ex:[0,.35,0]});
  const lo=new Geo();lo.rod([0,0,0],[0,0,l1],.055,.045,12).rod([.0,-.09,.1],[0,-.07,l1-.1],.018,.018,8);add('panto',lo,MAT.red,{views:V,at,ex:[0,.7,0],move:S=>{const k=K(S);return rotX(-Math.atan2(k.a,k.h));}});
  const hi=new Geo();for(const s of [1,-1])hi.rod([0,0,0],[s*.42,0,l2],.028,.022,10);hi.rod([-.42,0,l2],[.42,0,l2],.022);add('panto',hi,MAT.red,{views:V,at,ex:[0,.7,0],move:S=>{const k=K(S);return M4.mul(M4.move(0,k.a,k.h),rotX(-Math.atan2(k.d-k.a,-k.h)));}});
  const hd=new Geo();for(const q of [-.18,.18]){hd.box(0,.05,q,1.06,.045,.05);for(const s of [1,-1])hd.rod([s*.52,.05,q],[s*.78,-.13,q],.02,.018,8);}for(const s of [1,-1])hd.box(s*.42,.01,0,.04,.05,.4);add('head',hd,MAT.black,{views:V,at,ex:[0,1.3,0],move:S=>M4.move(0,K(S).d-.08,0)});
  const w=new Geo();w.rod([0,wire,z-5],[0,wire,z+5],.008,.008,6).rod([0,wire+.75,z-5],[0,wire+.75,z+5],.008,.008,6);for(let q=-4;q<=4;q+=2)w.rod([0,wire,z+q],[0,wire+.75,z+q],.004,.004,5);add('wire',w,MAT.copper,{views:V,noWhole:1,ex:[0,2.2,0]});
}
/* Two-stroke V engine, alternator and cooling group */
function diesel(add,z,fl,n,V,big=1){const len=n*.46*big+.5,a=new Geo(),c=new Geo(),e=new Geo(),t=new Geo(),al=new Geo(),f=new Geo(),y=fl+.12;
  a.box(0,y+.36,z+len/2,.95,.72,len).box(0,y+.03,z+len/2,.7,.3,len);for(const s of [1,-1]){const m=M4.spin([0,y+.6,0],[0,0,1],-s*.39);a.box(0,y+1.0,z+len/2,.44,.72,len-.2,m);for(let i=0;i<n;i++){const q=z+.45+i*.46*big;c.box(0,y+1.42,q,.40,.16,.36*big,m);a.box(s*.49,y+.38,q,.03,.3,.26);}}
  e.rod([0,y+1.62,z+.3],[0,y+1.62,z+len-.1],.13,.13,18);for(let i=0;i<n;i++)for(const s of [1,-1])e.rod([0,y+1.6,z+.45+i*.46*big],[s*.32,y+1.38,z+.45+i*.46*big],.055,.055,10);
  t.lathe([[-.35,.05],[-.32,.24],[-.12,.32],[.02,.32],[.08,.22],[.2,.22],[.28,.36],[.40,.36],[.46,.08]].map(([q,r])=>[q,r]),28);const tm=M4.move(0,y+1.55,z+len+.22);
  al.rod([0,y+.62,z-1.25],[0,y+.62,z-.05],.56,.56,32).rod([0,y+.62,z-1.5],[0,y+.62,z-1.25],.34,.44,28);f.box(0,y+.62,z+len+.12,.9,.5,.22);
  const P={views:V};add('engine',a,MAT.green,P);add('cylinders',c,MAT.orange,{...P,ex:[0,.9,0]});add('exhaust',e,MAT.hot,{...P,ex:[0,1.5,0]});add('turbo',t,MAT.metal,{...P,at:[0,y+1.55,z+len+.22],ex:[0,1.0,.8]});add('alternator',al,MAT.teal,{...P,ex:[0,0,-1.4]});add('engine',f,MAT.green,P);return z+len;}
function radiator(add,z0,z1,y0,yR,V,wo=1.18,wi=.45){const g=new Geo(),h=new Geo();for(const s of [1,-1]){const m=(p)=>p;h.quad([s*wo,y0+1.1,z0],[s*wo,y0+1.1,z1],[s*wi,yR-.35,z1],[s*wi,yR-.35,z0]).quad([s*(wo-.08),y0+1.06,z0],[s*(wo-.08),y0+1.06,z1],[s*(wi-.08),yR-.40,z1],[s*(wi-.08),yR-.40,z0]);for(let z=z0;z<=z1+.01;z+=(z1-z0)/12)g.rod([s*wo,y0+1.1,z],[s*wi,yR-.35,z],.02,.02,6);}add('radiator',h,MAT.copper,{views:V,ex:[0,.6,1.2]});add('radiator',g,MAT.box,{views:V,ex:[0,.6,1.2]});
  const n=2;for(let i=0;i<n;i++){const zc=mix(z0,z1,(i+.5)/n),b=new Geo(),r=Math.min(.55,(z1-z0)/n/2-.06);for(let k=0;k<8;k++)b.box(r*.52,0,0,r*.86,.02,.2,M4.mul(M4.spin([0,0,0],[0,1,0],k*Math.PI/4),rotX(.5)));vcyl(b,0,-.06,0,.12,.1);add('fans',b,MAT.steel,{views:V,at:[0,yR-.16,zc],ex:[0,1.5,1.2],move:S=>rotY(-(S.spin||0)*9)});const ring=new Geo().grid(28,1,(u,v)=>[Math.cos(u*6.2832)*(r+.03),v*.18-.09,Math.sin(u*6.2832)*(r+.03)],{wrap:true});add('fans',ring,MAT.dark,{views:V,at:[0,yR-.16,zc],ex:[0,1.5,1.2]});}}
const fins=(g,x,y,z,w,h,d,n=9)=>{g.box(x,y,z,w,h,d);for(let i=0;i<n;i++)g.box(x,y,z-d/2+(i+.5)*d/n,w+.12,h*.8,.02);return g;};

/* ---------- complete vehicles ---------- */
function locomotive(type,no){
  const s=SPEC[type],P=[],add=(id,geo,mat,o={})=>{P.push({id,geo,mat,views:'',at:[0,0,0],ex:[0,0,0],...o});},b0=.62,B=s.L-2*b0,S=s.sec,el=type==='traxx',cz=s.L/2,fl=1.25,G='power';
  if(type==='g12')return hood(s,no,P,add);
  shell(add,{S,L:B,liv:LIV[type],no,zf:s.zf,zr:s.zf,at:[0,0,b0],loco:1,name:type==='euro4000'?'EURO 4000':type==='euro3200'?'EURO 3200':''});
  const uf=new Geo();uf.box(0,fl-.12,cz,2*S.w-.1,.2,B-.5);for(const x of [-1.0,1.0])uf.box(x,fl-.3,cz,.16,.24,B-.8);add('underframe',uf,MAT.frame,{ex:[0,0,0]});
  for(const e of [0,1]){const dz=cz+(e?1:-1)*s.pv/2;bogie(add,{zp:dz,ax:s.ax,r:s.r,power:1,coils:1,first:!e,dir:e?-1:1});}
  buffers(add,b0+.08,1,'cab');buffers(add,s.L-b0-.08,-1,'');plough(add,.55,s.r,'cab');{const g=new Geo();g.grid(16,3,(u,v)=>{const x=(u*2-1)*1.22;return [x,mix(.78,.16,v),s.L-.73-Math.abs(x)*.28+v*.14];});add('plough',g,MAT.frame);}
  cab(add,b0+1.35,fl+.12,'cab',el?-.35:-.3);const wall=new Geo().box(0,(fl+S.yt)/2-.1,b0+3.0,2*S.w-.25,S.yt-fl-.5,.06);add('bulkhead',wall,MAT.white,{views:'cab',ex:[0,0,.8]});const w2=new Geo().box(0,(fl+S.yt)/2-.1,s.L-b0-3.0,2*S.w-.25,S.yt-fl-.5,.06);add('bulkhead',w2,MAT.white);
  if(el){
    const t=new Geo();fins(t,0,.72,cz,2.2,.72,3.0,14);t.rod([-1.0,1.15,cz-1],[1.0,1.15,cz-1],.1);add('transformer',t,MAT.tank,{views:G,ex:[0,-1.0,0]});
    const c=new Geo();for(const q of [-2.1,2.1])for(const x of [-.86])c.box(x,fl+1.0,cz+q,.85,1.9,2.6);add('converter',c,MAT.box,{views:G,ex:[-1.0,0,0]});const cl=new Geo();for(const q of [-3,-2.1,-1.2,1.2,2.1,3])cl.box(-.42,fl+1.1,cz+q,.03,1.4,.75);add('converter',cl,MAT.blue,{views:G,ex:[-1.0,0,0]});
    const bl=new Geo();for(const q of [-4.7,4.7]){bl.box(.75,fl+.55,cz+q,.95,1.1,.95);vcyl(bl,.75,fl+1.1,cz+q,.9,.38,24);}add('blowers',bl,MAT.teal,{views:G,ex:[1.0,0,0]});
    const cb=new Geo();cb.box(.85,fl+.95,cz-2.6,.8,1.8,1.7).box(.85,fl+.95,cz-.9,.8,1.8,1.3);add('cabinets',cb,MAT.white,{views:G,ex:[1.0,0,0]});const co=new Geo();co.box(.8,fl+.4,cz+1.6,.7,.8,1.2);for(const q of [2.6,3.0,3.4])vcyl(co,.8,fl,cz+q,1.5,.17,18);add('compressor',co,MAT.orange,{views:G,ex:[1.0,0,0]});
    const br=new Geo();fins(br,0,s.roof+.17,cz+1.7,1.7,.32,2.2,18);fins(br,0,s.roof+.17,cz-1.9,1.7,.32,1.5,12);add('resistor',br,MAT.alu,{views:G+' panto',ex:[0,1.0,0]});
    const ln=new Geo();ln.rod([-.75,s.roof+.42,cz-4.6],[-.75,s.roof+.42,cz+4.6],.025);for(const q of [-4,-2.4,-.8,.8,2.4,4])for(let i=0;i<4;i++)vcyl(ln,-.75,s.roof+.08+i*.08,cz+q,.04,.075,12);add('roofline',ln,MAT.ceramic,{views:G+' panto',ex:[0,1.3,0]});const mb=new Geo();mb.box(-.62,s.roof+.16,cz-.05,.5,.28,.7);add('breaker',mb,MAT.blue,{views:G+' panto',ex:[0,1.6,0]});
    panto(add,cz-6.3,s.roof,'panto',5.5);{const Q=[];panto((id,g,m,o)=>Q.push([id,g,m,o]),cz+5.1,s.roof,'',5.5);for(const [id,g,m,o] of Q){if(id==='wire')continue;const f=o.move;add(id,g,m,{...o,move:f&&(()=>f({panto:0}))});}}
    const ac=new Geo();ac.box(0,s.roof+.06,b0+2.35,1.5,.26,.8);ac.box(0,s.roof+.06,s.L-b0-2.35,1.5,.26,.8);add('aircon',ac,MAT.alu,{ex:[0,1.0,0]});
  }else{
    const n=s.cyl,zE=b0+(s.L>21.5?6.6:6.0),z1=diesel(add,zE,fl,n,G,n===8?.92:1);const cb=new Geo();cb.box(-.7,fl+.95,b0+3.7,.95,1.85,1.1).box(.7,fl+.95,b0+3.7,.95,1.85,1.1);add('cabinets',cb,MAT.white,{views:G,ex:[0,0,-2.2]});
    radiator(add,z1+1.15,s.L-b0-3.6,fl,S.yt-.02,G);const co=new Geo();co.box(-.6,fl+.35,z1+1.8,.7,.7,.9);vcyl(co,.6,fl,z1+1.7,.9,.26);add('compressor',co,MAT.orange,{views:G,ex:[0,0,.6]});
    const tk=new Geo();const tl=s.pv-s.ax[s.ax.length-1]*2-1.7;tk.grid(24,1,(u,v)=>{const t=u*2*Math.PI,q=Math.pow(Math.abs(Math.cos(t)),.4)*Math.sign(Math.cos(t)),w=Math.pow(Math.abs(Math.sin(t)),.4)*Math.sign(Math.sin(t));return [q*1.25,.66+w*.38,cz+(v-.5)*tl];},{wrap:true});for(const e of [-1,1])tk.box(0,.66,cz+e*tl/2,2.36,.7,.03);add('fueltank',tk,MAT.tank,{views:G,ex:[0,-1.0,0]});
    const ex=new Geo();ex.box(0,S.yt-.02,zE+n*.23,.8,.18,1.5);vcyl(ex,0,fl+1.7,z1+.2,S.yt-fl-1.7,.16);add('silencer',ex,MAT.dark,{views:G,ex:[0,2.1,0]});const db=new Geo();fins(db,0,S.yt-.05,b0+4.3,1.5,.26,1.5,12);add('resistor',db,MAT.alu,{views:G,ex:[0,1.5,-2.2]});
  }
  return P;
}
function hood(s,no,P,add){ // G12: narrow hoods, walkway and one cab
  const L=s.L-1.2,at=[0,0,.6],cz=s.L/2,W=LIVERY.g12,K={at,skin:1,inner:[.6,.6,.58],cut:[-1,0,0,1.5,-.02,0,.6],ex:[0,2.6,0]},fl=1.35,zc=8.6,zd=11.0;
  const box=(z0,z1,w,yt,draw,id,ends)=>{const S=section(w,fl,yt-.35,yt,3.4);for(const e of [1,-1]){const p=new Paint(z0-.02,z1+.02,fl-.02,yt+.02,e>0);p.no=no;draw(p);add(id,new Geo().grid(26,1,(u,v)=>{const [h,y]=S.P(u);return [e*h,y,mix(z0,z1,v)];},{uv:q=>p.uv(q[2],q[1]),out:q=>[q[0],Math.max(0,q[1]-S.ys)*3,0]}),MAT.shell,{...K,tex:p});const g=new Geo();for(const [a,b,c,d] of p.holes)g.grid(1,1,(u,v)=>[e*(w-.02),mix(b,d,u),mix(a,c,v)]);if(p.holes.length)add('windows',g,MAT.glass,{...K,glass:1,views:'cab'});}
    ends.forEach((dr,i)=>{const p=new Paint(-w-.02,w+.02,fl-.02,yt+.02,!i,140);p.no=no;dr(p);add(id==='cabin'?'cabin':'front',new Geo().grid(16,26,(u,v)=>{const [h,y]=S.P(v);return [(u*2-1)*h,y,i?z1:z0];},{uv:q=>p.uv(q[0],q[1]),out:()=>[0,0,i?1:-1]}),MAT.shell,{...K,tex:p,views:id==='cabin'?'cab':''});const g=new Geo();for(const [a,b,c,d] of p.holes)g.grid(1,1,(u,v)=>[mix(a,c,u),mix(b,d,v),(i?z1-.02:z0+.02)]);if(p.holes.length)add('windscreen',g,MAT.glass,{...K,glass:1,views:'cab'});});return S;};
  box(.3,zc,.92,3.85,p=>W.side(p,L),'skin',[W.front,p=>p.fill('#2a4f7c')]);
  const cw=p=>{LIVERY.g12.cab(p);for(const x of [-1.15,.72])p.win(x,2.6,x+.45,3.2,.05);};
  box(zc,zd,1.42,4.02,p=>{LIVERY.g12.cab(p);p.win(9.0,2.55,9.75,3.2,.05).win(9.9,2.55,10.65,3.2,.05).logo(9.8,2.1,.6,'#e8a74a');},'cabin',[cw,cw]);
  box(zd,L-.3,.92,2.9,p=>{p.fill('#2a4f7c').r(-9,1.62,99,1.72,'#ece6d2').grille(11.4,1.9,11.9,2.6);},'skin',[p=>p.fill('#2a4f7c'),p=>{p.fill('#c33a34').text(no,0,2.55,.22,C.white).lamp(-.55,2.5,.1).lamp(.55,2.5,.1);}]);
  const uf=new Geo();uf.box(0,fl-.12,cz,2.8,.2,L).box(-1.32,fl-.35,cz,.1,.3,L*.5).box(1.32,fl-.35,cz,.1,.3,L*.5);add('underframe',uf,MAT.frame);const rl=new Geo();for(const e of [1,-1]){rl.rod([e*1.36,fl+.95,.9],[e*1.36,fl+.95,9.1],.02,.02,6);for(let z=.9;z<9.3;z+=1.17)rl.rod([e*1.36,fl,z],[e*1.36,fl+.95,z],.016,.016,6);}add('handrail',rl,MAT.yellow,{ex:[0,.2,0]});
  for(const e of [0,1])bogie(add,{zp:cz+(e?1:-1)*s.pv/2,ax:s.ax,r:s.r,power:1,coils:1,first:!e,dir:e?-1:1});
  buffers(add,.62,1,'');buffers(add,s.L-.62,-1,'cab');plough(add,.55,s.r,'',MAT.yellow);
  const D=new Geo();D.box(-.55,fl+.75,9.55,.5,1.1,.7).box(-.55,fl+1.32,9.6,.5,.06,.8);add('desk',D,MAT.dark,{views:'cab',ex:[0,.2,0]});const c=new Geo();c.box(-.75,fl+.62,10.5,.48,.12,.46).box(-.75,fl+1.0,10.75,.46,.7,.1).rod([-.75,fl,10.5],[-.75,fl+.6,10.5],.05);add('cabseat',c,MAT.seat,{views:'cab',ex:[0,.6,0]});
  const z1=diesel(add,4.2,fl,6,'power',.72);radiator(add,.75+.6,2.55+.0,fl-.35,3.8,'power',.84,.34);const cb=new Geo();cb.box(0,fl+.8,12.4,1.5,1.3,.9);add('cabinets',cb,MAT.white,{views:'power',ex:[0,0,1.2]});const co=new Geo();co.box(0,fl+.35,z1+.75,.8,.7,.6);add('compressor',co,MAT.orange,{views:'power',ex:[0,0,1]});
  const tk=new Geo();tk.box(0,.78,cz,2.3,.72,2.6);add('fueltank',tk,MAT.tank,{views:'power',ex:[0,-1,0]});const ex=new Geo();for(const z of [5.3,6.9])ex.box(0,3.95,z,.4,.42,.3);add('silencer',ex,MAT.dark,{views:'power',ex:[0,1.6,0]});return P;
}
function coach(type,part,no){
  const s=SPEC[type],S=s.sec,L=s.L[part],end=part==='end',P=[],add=(id,geo,mat,o={})=>{P.push({id,geo,mat,views:'',at:[0,0,0],ex:[0,0,0],...o});},showIn=type==='viaggio'||type==='ic3'||!end?'inside':'',piv=s.piv[part],wb=s.wb[part],em=type==='desiro'&&end;
  shell(add,{S,L,liv:LIV[type],part,no,zf:end?s.zf:null,V:showIn&&!(end&&type!=='desiro')?showIn:'',over:piv.filter(z=>z>0&&z<L)});
  piv.forEach((z,i)=>bogie(add,{zp:z,ax:[-wb/2,wb/2],r:s.r,power:em||(type==='ic3'),mag:type!=='ic3',first:!i&&end,dir:i?-1:1}));
  const I=end&&showIn?'':showIn,up=type==='dd'?(end?s.upperE:s.upper):type==='desiro'&&!end?s.upper:null;saloon(add,{S,floors:s.floors[part],seats:s.seats[part],upper:up,V:I,mat:type==='viaggio'?MAT.seat2:MAT.seat});
  const u=new Geo(),lo=[...piv.filter(z=>z>0&&z<L)],a=(lo[0]||0)+2.0,b=(lo[1]||L+1.2)-2.0;u.box(0,S.yb+.03,(a+b)/2,2*S.w-.12,.07,b-a);add('underframe',u,MAT.frame,{views:I});
  if(end){cab(add,type==='desiro'?2.5:type==='ic3'?.75:1.35,type==='desiro'?1.35:type==='dd'?1.5:1.25,'cab',type==='ic3'?0:-.3);if(type!=='ic3')add('bulkhead',new Geo().box(0,2.55,type==='desiro'?5.7:type==='dd'?4.2:4.0,2*S.w-.2,2.3,.06),MAT.white,{views:'cab',ex:[0,0,.7]});}
  if(type==='desiro'){
    if(end){autocoupler(add,.35,.92,'cab');const pl=new Geo().grid(20,3,(u,v)=>{const x=(u*2-1)*1.25;return [x,mix(.62,.14,v),.5+Math.pow(Math.abs(x)/1.25,2.4)*1.6];});add('plough',pl,MAT.dark,{views:'cab',ex:[0,-.5,-.6]});
      const y=3.72;const cv=new Geo();cv.box(0,y,9.4,1.9,.62,2.6).box(0,y,12.4,1.9,.62,2.4);add('converter',cv,MAT.box,{views:'power',ex:[0,1.3,0]});const r=new Geo();fins(r,0,y,15.0,1.7,.55,1.5,14);add('resistor',r,MAT.alu,{views:'power',ex:[0,1.3,0]});const ac=new Geo();ac.box(0,y,17.4,1.9,.6,2.2);for(const q of [-.5,.5])vcyl(ac,0,y+.3,17.4+q,.1,.36,22);add('aircon',ac,MAT.white,{views:'power',ex:[0,1.3,0]});
      const t=new Geo();fins(t,0,.52,13.2,2.0,.36,3.4,16);add('transformer',t,MAT.tank,{views:'power',ex:[0,-1.0,0]});const mb=new Geo();mb.box(-.3,4.72,19.0,.6,.24,.8);add('breaker',mb,MAT.blue,{views:'power panto',ex:[0,2.2,0]});const cl=new Geo();cl.rod([-.3,4.86,19.4],[-.3,4.86,20.6],.025).rod([-.3,4.8,17.2],[-.3,4.8,18.6],.02);for(const q of [17.6,18.3])for(let i=0;i<3;i++)vcyl(cl,-.3,4.64+i*.06,q,.03,.06,12);add('roofline',cl,MAT.ceramic,{views:'power panto',ex:[0,2.2,0]});panto(add,20.4,4.62,'panto power',5.5);}
    else{const ac=new Geo();for(const z of [2.4,22.6]){ac.box(0,3.75,z,1.8,.6,2.6);}add('aircon',ac,MAT.white,{views:'inside',ex:[0,2,0]});}
  }
  if(type==='dd'||type==='viaggio'){
    if(end){buffers(add,.05,1,'cab');plough(add,.3,s.r,'cab');const z=type==='dd'?7.6:5.6,fl=1.25,k=type==='dd'?1:.8,e=new Geo(),g=new Geo(),r=new Geo(),x=new Geo();e.box(0,fl+.5*k,z-.55,.8,.9*k,1.7);for(let i=0;i<6;i++)for(const q of [-.2,.2])e.box(q,fl+1.0*k,z-1.2+i*.27,.26,.16,.2);g.rod([0,fl+.52*k,z+.32],[0,fl+.52*k,z+1.35],.42*k,.42*k,28);r.box(0,fl+.75*k,z-1.7,1.6,1.3*k,.14);for(let i=0;i<8;i++)r.box(0,fl+.2*k+i*.16*k,z-1.79,1.5,.03,.03);x.rod([.3,fl+1.1*k,z-.5],[.3,S.yt-.1,z-.5],.08,.08,14).box(.3,fl+1.75*k,z-.5,.36,.36,.9);add('genset',e,MAT.yellow,{views:'power',ex:[0,0,0]});add('alternator',g,MAT.teal,{views:'power',ex:[0,0,.9]});add('radiator',r,MAT.copper,{views:'power',ex:[0,0,-.8]});add('silencer',x,MAT.dark,{views:'power',ex:[0,.9,0]});const c=new Geo();c.box(.75,fl+.85,z+2.0,.9,1.6,.6);add('cabinets',c,MAT.white,{views:'power',ex:[.8,0,0]});const tk=new Geo();tk.box(0,.72,z,2.0,.55,2.0);add('fueltank',tk,MAT.tank,{views:'power',ex:[0,-.8,0]});}
    else buffers(add,.02,1,'',true);const ac=new Geo();if(type==='viaggio')for(const z of end?[12]:[8,18]){ac.box(0,S.yt+.1,z,1.7,.3,3);for(const q of [-.8,.8])vcyl(ac,0,S.yt+.25,z+q,.08,.4,22);}else for(const z of end?[24]:[2.6,23.7])ac.box(0,S.yt-.62,z,1.8,.6,2.4);add('aircon',ac,MAT.alu,{views:I,ex:[0,3.6,0]});
  }
  if(type==='ic3'){
    if(end){const ring=new Geo(),yb=S.yb+.12,yt=S.yt+.02;const O=u=>{const t=u*2*Math.PI,c=Math.cos(t),q=Math.sin(t),e=.42;return [Math.sign(c)*Math.pow(Math.abs(c),e)*1.30,(yb+yt)/2+Math.sign(q)*Math.pow(Math.abs(q),e)*((yt-yb)/2-.26)];};ring.grid(72,14,(u,v)=>{const [x,y]=O(u),t=v*2*Math.PI,cx=x/1.3,cy=(y-(yb+yt)/2)/((yt-yb)/2-.26),l=Math.hypot(cx,cy),r=.27;return [x+cx/l*Math.cos(t)*r,y+cy/l*Math.cos(t)*r,.12+Math.sin(t)*.34];},{wrap:true});add('diaphragm',ring,MAT.black,{views:'cab',ex:[0,0,-1.3]});autocoupler(add,.35,.8,'cab');plough(add,.2,s.r,'cab',MAT.yellow);
      for(const z of [9.2,14.2]){const e=new Geo(),g=new Geo(),r=new Geo();e.box(-.2,.72,z,1.1,.5,1.7);for(let i=0;i<4;i++)e.box(.45,.78,z-.6+i*.4,.3,.3,.3);g.rod([-.2,.7,z+.85],[-.2,.7,z+1.55],.26,.2,20);r.box(-1.1,.75,z,.2,.55,1.5);for(let i=0;i<7;i++)r.box(-1.22,.75,z-.65+i*.21,.03,.5,.05);const V='power';add('engine',e,MAT.green,{views:V,ex:[0,-.9,0]});add('gearshift',g,MAT.alu,{views:V,ex:[0,-.9,.6]});add('radiator',r,MAT.copper,{views:V,ex:[-.8,-.9,0]});}
      const sh=new Geo();sh.rod([-.2,.62,7.9],[-.1,.5,4.3],.05);add('cardan',sh,MAT.steel,{views:'power',ex:[0,-.9,-.4]});}
    const ac=new Geo();for(const z of end?[10]:[8.6]){ac.box(0,S.yt+.02,z,1.6,.2,2.4);}add('aircon',ac,MAT.alu,{views:I,ex:[0,3.6,0]});
  }
  return P;
}

const isLoco=id=>!CONSIST[id];
function buildModel(t){
  const nodes=[],made={},list=CONSIST[t.id]||[[t.id,'loco']],seen={};let z=0;
  for(const [type,part,back] of list){const key=type+part,P=made[key]||(made[key]=part==='loco'?locomotive(type,NO[type]):coach(type,part,NO[type])),s=SPEC[type],L=part==='loco'?s.L:s.L[part],lead=!seen[key]&&(part!=='loco'||list.length===1),base=back?M4.mul(M4.move(0,0,z+L),rotY(Math.PI)):M4.move(0,0,z);seen[key]=1;
    for(const n of P)nodes.push({...n,base,main:lead,ghost:lead&&['skin','front','cabin','underframe','endwall'].includes(n.id),car:nodes.car||0,ex:n.ex,cut:n.cut&&(back?[-n.cut[0],...n.cut.slice(1)]:n.cut)});z+=L+(s.gap??.05);}
  const g=new Geo(),sl=new Geo(),a=-2.5,b=z+1.5;for(const x of [-.7525,.7525])g.box(x,-.02,(a+b)/2,.07,.04,b-a).box(x,-.09,(a+b)/2,.018,.11,b-a).box(x,-.16,(a+b)/2,.15,.025,b-a);for(let q=a+.3;q<b;q+=.62)sl.box(0,-.26,q,2.5,.17,.26);
  const T={views:'',at:[0,0,0],ex:[0,0,0],base:M4.id(),track:1};nodes.push({...T,id:'track',geo:g,mat:MAT.rail},{...T,id:'track',geo:sl,mat:MAT.sleeper});
  return {nodes,len:z,t};
}

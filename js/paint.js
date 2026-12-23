/* The paint shop: every body side and cab front is drawn on a canvas in metres, then wrapped onto the 3D shell.
   Colours, stripes, logo and numbers follow photographs of the real trains in Israeli service. Clear pixels become window and door openings. */
class Paint{
  // Covers a0..a1 along the train (or across the front) and y0..y1 above the rail. mir: this face is seen from the mirrored side, so lettering is flipped
  constructor(a0,a1,y0,y1,mir,k=100){Object.assign(this,{a0,a1,y0,y1,mir,holes:[]});this.c=document.createElement('canvas');this.c.width=Math.ceil((a1-a0)*k);this.c.height=Math.ceil((y1-y0)*k);
    const g=this.g=this.c.getContext('2d');g.setTransform(k,0,0,-k,-a0*k,y1*k);this.uv=(a,y)=>[(a-a0)/(a1-a0),(y1-y)/(y1-y0)];}
  fill(c){return this.r(this.a0,this.y0,this.a1,this.y1,c);}
  r(a,b,c,d,col){this.g.fillStyle=col;this.g.fillRect(a,b,c-a,d-b);return this;}
  path(pts){const g=this.g;g.beginPath();pts.forEach((p,i)=>p.length===6?g.bezierCurveTo(...p):p.length===4?g.quadraticCurveTo(...p):i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();return g;}
  poly(pts,c){this.path(pts);this.g.fillStyle=c;this.g.fill();return this;}
  line(pts,w,c){const g=this.g;g.beginPath();pts.forEach((p,i)=>p.length===6?g.bezierCurveTo(...p):p.length===4?g.quadraticCurveTo(...p):i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.lineWidth=w;g.strokeStyle=c;g.stroke();return this;}
  round(a,b,c,d,r,col){const g=this.g;g.beginPath();g.roundRect(a,b,c-a,d-b,r);g.fillStyle=col;g.fill();return this;}
  cut(){const g=this.g;g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill();g.globalCompositeOperation='source-over';}
  win(a,b,c,d,r=.09,f=.05,col='#15181c'){if(f)this.round(a-f,b-f,c+f,d+f,r+f,col);this.g.beginPath();this.g.roundRect(a,b,c-a,d-b,r);this.cut();this.holes.push([a,b,c,d]);return this;}
  screen(pts,box){this.path(pts);this.cut();this.holes.push(box);return this;} // shaped windscreen with its bounding box
  open(a,b,c,d){this.g.beginPath();this.g.rect(a,b,c-a,d-b);this.cut();return this;} // doorway
  dot(a,y,r,c){const g=this.g;g.beginPath();g.arc(a,y,r,0,7);g.fillStyle=c;g.fill();return this;}
  text(t,a,y,h,c,o={}){const g=this.g;g.save();g.translate(a,y);g.scale(this.mir?-1:1,-1);g.font=`${o.w||700} ${h*1.35}px "Segoe UI",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,0,0);g.restore();return this;}
  // The Israel Railways mark: two tracks joining at a set of points
  logo(a,y,w,c,turn=0){const g=this.g,k=w/174;g.save();g.translate(a,y);g.scale(this.mir?-k:k,-k);g.rotate(turn);g.fillStyle=c;for(let i=0;i<2;i++){g.beginPath();g.moveTo(-87,-26);g.lineTo(-16,-26);g.lineTo(-3,-4);g.lineTo(-74,-4);g.closePath();g.fill();
    g.beginPath();g.moveTo(-31,-53);g.lineTo(-8,-53);g.quadraticCurveTo(-2,-28,20,-28);g.lineTo(73,-28);g.lineTo(82,-4);g.lineTo(14,-4);g.bezierCurveTo(-12,-6,-22,-24,-31,-53);g.closePath();g.fill();g.rotate(Math.PI);}g.restore();return this;}
  ribs(a,b,c,d,step,vert,dark='#0002',light='#fff3'){for(let v=vert?a:b;v<(vert?c:d);v+=step){if(vert)this.r(v,b,v+.03,d,dark).r(v+.03,b,v+.05,d,light);else this.r(a,v,c,v+.03,dark).r(a,v+.03,c,v+.05,light);}return this;}
  grille(a,b,c,d,col='#20262b',l='#59636b'){this.r(a,b,c,d,col);for(let y=b+.05;y<d;y+=.09)this.r(a+.03,y,c-.03,y+.025,l);return this;}
  lamp(a,y,r,c='#fdf6dc'){return this.dot(a,y,r*1.35,'#1a1e22').dot(a,y,r,c);}
}
const C={white:'#eef1f3',blue:'#25419c',red:'#d62f27',dkred:'#7d1712',grey:'#8e969c',lgrey:'#c6cace',dark:'#23282d',black:'#101316',silver:'#bfc4c9',vblue:'#2946a6',sky:'#3488cf',navy:'#36436b',bw:'#b3202c',yellow:'#f3cf26',petrol:'#1f5b80',maroon:'#74222c',steel:'#cfd3d7'};

/* Each livery has side(p,L,part) and front(p). Windows and doors listed here also decide where glass and door leaves are built. */
const LIVERY={
 desiro:{
  doors:{end:[[9.1,10.5],[17.6,19.0]],mid:[[4.55,5.95],[19.25,20.65]]},door:{y:[.8,2.86],c:C.red},
  side(p,L,part){p.fill(C.white);const B=C.blue;
   if(part==='end'){p.r(2,.4,L,1.98,B);p.poly([[0,.4],[4,.4],[4,1.98],[2.4,1.98],[1.4,1.6,0,1.35]],B);p.poly([[2.35,1.9],[3.1,2.9,4.3,3.42],[7.6,3.36],[7.6,3.28],[6.1,3.24],[5.55,2.6],[5.5,1.9]],B);
    p.poly([[.2,1.02],[2.2,1.08,4.2,1.02],[L,1.02],[L,1.17],[4.2,1.17],[2.2,1.36,.2,1.3]],C.white);
    p.win(4.35,2.12,4.95,3.0,.08);for(const [a,b] of [[6.9,8.5],[11.1,11.9],[14.3,15.1],[15.45,17.0],[19.6,20.6],[20.9,22.0],[22.9,23.9],[24.2,25.2]])p.win(a,2.02,b,2.84);
    p.r(12.4,2.95,13.3,3.08,C.dark).logo(6.0,1.6,1.05,C.white).text(p.no,3.5,.75,.2,C.white);p.text('RAKEVET ISRAEL  רכבת ישראל',13.4,1.5,.2,C.white,{w:600});}
   else{p.r(0,.4,L,2.2,B).r(0,1.0,L,1.13,C.white).r(6.1,3.1,19.1,3.18,B);for(let i=0;i<7;i++)p.win(6.35+i*1.82,1.32,7.85+i*1.82,2.08);for(let i=0;i<7;i++)p.win(6.35+i*1.82,3.3,7.85+i*1.82,3.98,.1);
    for(const z of [1.0,2.35,21.35,22.7])p.win(z,1.95,z+1.1,2.76);p.logo(3.6,1.55,1.0,C.white).logo(21.6,1.55,1.0,C.white);}},
  front(p){p.fill(C.white);const B=C.blue;p.r(-2,.3,2,1.22,B);p.poly([[-.98,1.62],[-1.02,2.6,-.72,4.5],[.72,4.5],[1.02,2.6,.98,1.62]],B);p.poly([[-.86,1.98],[-.9,3,-.62,4.1],[.62,4.1],[.9,3,.86,1.98],[0,1.84]],C.black);
   p.screen([[-.74,2.1],[-.76,3,-.55,3.72],[.55,3.72],[.76,3,.74,2.1],[0,2.0]],[-.8,1.95,.8,3.78]);for(const s of [-1,1]){p.poly([[s*.55,1.3],[s*1.38,1.38],[s*1.38,1.66],[s*.62,1.52]],C.black);p.lamp(s*.78,1.42,.055).lamp(s*.98,1.46,.055).dot(s*1.14,1.5,.05,'#e02a22');}
   p.logo(0,1.42,.46,B).text(p.no,0,1.05,.16,C.white).r(-.5,3.82,.5,4.0,'#2b1b05').text('ירושלים',0,3.91,.12,'#ffb52e');}},
 dd:{
  doors:{end:[[22.5,23.9]],mid:[[2.75,4.15],[22.65,24.05]]},door:{y:[1.22,3.2],c:'#c3c6c8'},
  side(p,L,part){p.fill(C.red).r(0,4.12,L,4.8,C.grey).r(0,2.58,L,2.9,C.steel).r(0,.3,L,1.02,C.lgrey).r(0,.96,L,1.02,C.dkred);
   const up=(a,n)=>{for(let i=0;i<n;i++)p.win(a+i*1.62,3.12,a+1.3+i*1.62,3.86,.12,.05,'#5d6469');},low=(a,n)=>{for(let i=0;i<n;i++)p.win(a+i*1.62,1.2,a+1.3+i*1.62,2.1,.1,.05,'#5d6469');};
   if(part==='end'){p.grille(5.7,1.35,7.3,3.6,'#4a0f0c','#8a231c').grille(7.9,1.35,9.7,3.6,'#4a0f0c','#8a231c');up(11.1,6);low(11.1,6);p.win(1.9,2.35,2.45,3.15,.08).r(2.75,1.2,3.5,3.25,'#b7221c').line([[2.72,1.2],[2.72,3.28],[3.53,3.28],[3.53,1.2]],.03,C.dkred);p.win(20.95,1.95,21.9,2.8).win(24.7,1.95,25.9,2.8);p.logo(4.6,1.75,.9,C.white).text(p.no,10.4,1.7,.16,C.white);}
   else{up(5.5,10);low(5.5,10);for(const z of [.8,25.0])p.win(z,1.95,z+1.05,2.8);p.logo(4.75,1.65,.62,C.white).logo(22.1,1.65,.62,C.white);}},
  front(p){p.fill(C.red).r(-2,.3,2,1.35,C.lgrey);p.poly([[-1.5,4.8],[-1.5,4.1],[-1.0,3.95],[1.0,3.95],[1.5,4.1],[1.5,4.8]],C.grey);p.round(-1.12,1.75,1.12,3.92,.2,C.black);p.win(-1.02,2.36,1.02,3.4,.14,0);p.r(-.92,3.5,.92,3.78,'#22301a').text('בית שמש',0,3.64,.2,'#c6e23a');
   for(const s of [-1,1])p.lamp(s*.78,2.02,.085).lamp(s*.54,2.02,.085).dot(s*.98,2.02,.05,'#e02a22');p.r(-.24,1.86,.24,2.2,'#dfe3e6').logo(0,2.03,.4,C.blue).text(p.no,.72,1.52,.17,C.yellow);}},
 viaggio:{
  doors:{end:[[22.1,23.3]],mid:[[2.6,3.8],[22.3,23.5]]},door:{y:[1.03,3.0],c:'#dfe4ea'},
  side(p,L,part){p.fill(C.vblue).r(0,.3,L,1.0,'#5b6570');const W=C.white;
   if(part==='end'){p.poly([[-.2,1.15],[1.1,1.2],[2.4,3.1,5.4,3.15],[L,3.15],[L,3.42],[5.2,3.42],[1.6,3.4,-.2,1.75]],W);p.poly([[5.6,1.05],[6.7,1.6,8.4,1.62],[L,1.62],[L,1.86],[8.4,1.86],[6.2,1.8,5.2,1.05]],W);
    p.win(1.95,2.2,2.5,3.0,.08).grille(5.2,2.0,6.5,3.0,'#5d6a86','#8794b0');p.line([[2.9,1.05],[2.9,3.1],[3.7,3.1],[3.7,1.05]],.025,'#16296b');for(let i=0;i<4;i++)p.win(8.6+i*1.9,2.02,10.0+i*1.9,2.9);p.win(16.6,2.02,18,2.9).win(19.2,2.02,20.6,2.9).win(24,2.02,25,2.9);p.logo(7.55,2.35,.95,W).text(p.no,4.3,1.4,.18,W);}
   else{p.r(0,3.15,L,3.42,W).r(0,1.62,L,1.86,W);for(let i=0;i<9;i++)p.win(4.7+i*1.93,2.02,6.15+i*1.93,2.9);for(const z of [.9,24.2])p.win(z,2.02,z+1.0,2.9);p.logo(4.2,2.45,.0001,W);}},
  front(p){p.fill(C.vblue).r(-2,.3,2,1.12,'#5b6570');for(const s of [-1,1]){p.poly([[s*.42,1.12],[s*.72,1.3,s*.78,1.98],[s*1.5,2.12],[s*1.5,1.12]],C.white);p.line([[s*.84,1.26],[s*1.2,1.26],[s*1.2,1.86],[s*.84,1.8],[s*.84,1.26]],.02,'#7f8a96');p.lamp(s*1.02,1.42,.075).lamp(s*1.02,1.66,.06,'#e02a22');}
   p.round(-.98,2.2,.98,3.12,.12,C.black);p.win(-.9,2.26,.9,3.06,.1,0);p.round(-.8,3.22,.8,3.5,.05,C.black).text('נהריה',0,3.36,.18,'#ffb52e');p.logo(0,1.86,.62,C.white).text(p.no,0,1.45,.26,C.white);}},
 traxx:{
  side(p,L){p.fill(C.silver).ribs(3.0,1.35,L-3.0,3.42,.42,true);const R=C.red;p.r(1.7,3.4,L-1.7,3.56,R).r(.4,1.12,L-.4,1.32,R);
   for(const m of [0,1]){const x=z=>m?L-z:z;p.line([[x(.05),1.24],[x(.55),1.3],[x(1.05),2.2,x(1.95),3.48]],.1,R);p.win(Math.min(x(1.62),x(2.12)),2.35,Math.max(x(1.62),x(2.12)),3.1,.1);p.line([[x(2.3),1.35],[x(2.3),3.2],[x(2.92),3.2],[x(2.92),1.35]],.025,'#7e858b');}
   p.logo(L/2-3.4,2.45,1.15,C.blue).logo(L/2+3.4,2.45,1.15,C.blue).text('91 95 000'+p.no[0]+' '+p.no.slice(1)+' IL-IR',L/2,1.22,.11,C.white,{w:600});},
  front(p){p.fill(C.silver);p.line([[-1.42,1.2],[1.42,1.2]],.1,C.red);for(const s of [-1,1])p.line([[s*1.42,1.2],[s*1.4,2.3],[s*1.12,3.7]],.09,C.red);p.poly([[-1.26,2.28],[-1.02,3.72],[1.02,3.72],[1.26,2.28],[0,2.1]],C.black);
   p.screen([[-1.16,2.42],[-.98,3.5],[-.03,3.5],[-.03,2.36]],[-1.2,2.3,0,3.55]);p.screen([[1.16,2.42],[.98,3.5],[.03,3.5],[.03,2.36]],[0,2.3,1.2,3.55]);p.lamp(-.24,2.24,.05).lamp(.24,2.24,.05);
   for(const s of [-1,1]){p.poly([[s*.86,1.42],[s*1.24,1.48],[s*1.28,2.02],[s*.9,2.0]],C.black);p.lamp(s*1.04,1.82,.075).dot(s*1.04,1.6,.06,'#e02a22');}p.r(-.75,3.55,.75,3.7,'#2b1b05').logo(0,1.86,.72,C.blue).text(p.no,0,1.5,.15,C.blue);}},
 euro:{
  side(p,L){p.fill(C.silver).ribs(3.3,1.6,L-3.3,3.4,.13,false);const R='#cf2f2c',B=C.sky;p.r(0,1.1,L,1.48,R);
   for(const m of [0,1]){const x=z=>m?L-z:z;p.poly([[x(-.1),1.1],[x(2.9),1.1],[x(2.0),2.35],[x(-.1),2.35]],R);p.poly([[x(-.1),2.3],[x(1.95),2.42],[x(2.55),3.2],[x(3.4),3.5],[x(4.6),4.6],[x(-.1),4.6]],B);p.win(Math.min(x(1.66),x(2.36)),2.55,Math.max(x(1.66),x(2.36)),3.12,.1);p.line([[x(2.6),1.5],[x(2.6),3.35],[x(3.2),3.35],[x(3.2),1.5]],.025,'#7e858b');}
   p.r(4.6,3.52,L-4.6,3.6,B).grille(4.9,3.62,L*.62,3.98).logo(L/2,2.45,1.15,C.sky).grille(L-6.4,1.7,L-4.9,3.3,'#5d656c','#8c959c').text(p.name,L-4.0,2.0,.13,'#cf2f2c');},
  front(p){p.fill(C.sky);const R='#cf2f2c';p.poly([[-1.6,2.12],[0,1.86,1.6,2.12],[1.6,1.9],[0,1.62,-1.6,1.9]],C.steel);p.poly([[-1.6,1.92],[0,1.64,1.6,1.92],[1.6,.9],[-1.6,.9]],R);p.poly([[-1.14,2.5],[-.98,3.5],[.98,3.5],[1.14,2.5],[0,2.4]],C.black);p.screen([[-1.04,2.58],[-.9,3.4],[.9,3.4],[1.04,2.58],[0,2.5]],[-1.08,2.45,1.08,3.45]);
   for(const s of [-1,1])p.lamp(s*1.0,1.56,.085).lamp(s*.76,1.52,.085).dot(s*.86,2.16,.075,'#d3211c');p.r(-.34,3.72,.34,3.92,C.black).lamp(-.16,3.82,.07).lamp(.16,3.82,.07);p.logo(0,1.42,.4,C.steel).text(p.no,.42,2.24,.2,C.white);}},
 bw:{
  side(p,L){p.fill(C.white).r(0,1.05,L,2.72,C.navy).r(0,1.42,L,1.5,C.white).ribs(2.9,1.5,L-2.9,3.5,.12,false,'#0003','#fff2');
   for(const m of [0,1]){const x=z=>m?L-z:z;p.r(Math.min(x(1.3),x(2.9)),1.05,Math.max(x(1.3),x(2.9)),3.7,C.white);p.r(Math.min(x(-.1),x(1.3)),1.05,Math.max(x(-.1),x(1.3)),3.55,C.bw);p.win(Math.min(x(.62),x(1.15)),2.42,Math.max(x(.62),x(1.15)),3.08,.07);p.line([[x(1.7),1.15],[x(1.7),3.2],[x(2.4),3.2],[x(2.4),1.15]],.025,'#7e858b');}
   p.logo(5.4,2.95,1.1,C.navy).logo(L-5.4,2.95,1.1,C.navy).grille(L/2-1.5,2.8,L/2+2.5,3.45,'#454d55','#7d868d').text(p.no,3.6,1.9,.24,C.white);},
  front(p){p.fill(C.bw).r(-2,3.35,2,4.6,C.white).r(-.92,2.2,.92,3.4,C.white).r(-2,2.12,2,2.2,C.dark);p.poly([[-1.02,2.12],[1.02,2.12],[0,1.16]],C.white);p.round(-.98,2.42,.98,3.28,.08,C.black);p.win(-.92,2.48,.92,3.22,.08,0);
   p.r(-.26,3.55,.26,3.85,C.black).lamp(-.12,3.7,.085).lamp(.12,3.7,.085).lamp(-.62,3.66,.075).lamp(.62,3.66,.075);for(const s of [-1,1])p.lamp(s*1.2,1.96,.075).dot(s*1.2,1.74,.06,'#ff5a50');p.logo(0,1.86,.86,'#27335c').text(p.no,.72,1.26,.24,'#4a0b12');}},
 cw:{
  side(p,L){p.fill(C.petrol).r(0,2.55,L,3.62,C.yellow).r(0,3.62,L,5,C.maroon).ribs(2.9,1.2,L-2.9,3.6,.12,false,'#0002','#fff1');
   for(const m of [0,1]){const x=z=>m?L-z:z;p.win(Math.min(x(.7),x(1.25)),2.62,Math.max(x(.7),x(1.25)),3.3,.07);p.line([[x(1.7),1.15],[x(1.7),3.4],[x(2.4),3.4],[x(2.4),1.15]],.025,'#123a53');}p.logo(L/2,1.95,1.2,C.white).grille(L/2-2,2.75,L/2+2.4,3.5,'#5a5320','#a08f2c').text(p.no,3.6,1.6,.26,C.white);},
  front(p){p.fill(C.petrol).r(-2,2.3,2,3.66,C.yellow).r(-2,3.66,2,5,C.maroon).round(-1.02,2.5,1.02,3.4,.12,C.black);p.win(-.94,2.57,.94,3.33,.1,0);p.r(-.26,3.78,.26,4.06,C.black).lamp(-.12,3.92,.085).lamp(.12,3.92,.085);for(const s of [-1,1])p.lamp(s*1.16,2.02,.08).dot(s*1.16,1.72,.06,'#ff5a50');p.logo(0,1.9,.8,C.white).text(p.no,.5,1.42,.25,C.white);}},
 ic3:{
  doors:{end:[[4.0,4.95]],mid:[[1.4,2.35],[15.4,16.35]]},door:{y:[1.1,3.05],c:'#5fa3e6'},
  side(p,L,part){p.fill('#d5d9dc').r(0,.3,L,1.05,'#5e666d').r(0,1.86,L,2.82,C.navy).r(0,1.42,L,1.86,'#4a93de').ribs(0,2.85,L,3.5,.12,false,'#0001','#fff3');
   if(part==='end'){p.poly([[-.1,1.05],[2.2,1.05],[3.2,3.9],[-.1,3.9]],C.red);p.win(2.0,2.0,2.6,2.8,.07);for(let i=0;i<9;i++)p.win(5.5+i*1.62,1.95,6.8+i*1.62,2.74);p.logo(12.5,1.64,.62,C.white).text(p.no,3.5,1.25,.14,C.dark);}
   else for(let i=0;i<7;i++)p.win(2.95+i*1.72,1.95,4.35+i*1.72,2.74);},
  front(p){p.fill('#1b1d20').round(-.76,1.12,.76,2.95,.18,C.yellow).round(-.68,1.18,.68,1.86,.12,C.red).round(-.62,1.98,.62,2.88,.12,C.black);p.win(-.56,2.04,.56,2.82,.1,0);for(const s of [-1,1])p.lamp(s*.54,1.66,.06).lamp(s*.54,1.38,.06,'#e02a22');p.logo(0,1.52,.72,C.white).text(p.no,.42,1.92,.08,C.dark);}},
 g12:{
  side(p,L){ // long hood in front, cab near the back
   p.fill('#2a4f7c').r(0,3.3,L,4.6,'#c9c3b2');p.poly([[0,1.4],[3.2,1.4],[2.0,4.2],[0,4.2]],'#3f86b8');p.r(0,1.2,1.5,4.2,'#c33a34');p.line([[2.05,3.36],[3.35,1.66],[L,1.66]],.09,'#ece6d2').line([[2.05,3.32],[L,3.32]],.09,'#ece6d2');p.grille(1.0,1.9,2.0,3.1,'#2a2322','#5c4a46');for(const z of [5.4,6.6])p.grille(z,1.9,z+.5,3.1,'#5d3f33','#8b6554');p.logo(L-1.1,2.2,.7,'#e8a74a');},
  front(p){p.fill('#c33a34').r(-.35,3.2,.35,3.5,C.black).text(p.no,0,3.35,.2,C.white).lamp(-.55,3.35,.1).lamp(.55,3.35,.1).logo(0,2.3,.5,C.white);}}
};
LIVERY.g12.cab=p=>{p.fill('#2a4f7c').r(-9,3.25,99,4.8,'#c9c3b2').r(-9,1.62,99,1.72,'#ece6d2');};

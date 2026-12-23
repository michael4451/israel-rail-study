/* A small WebGL2 viewer: mesh building, painted textures, lighting with shadows, cutaways, picking and touch camera.
   Coordinates are metres: x to the right of travel, y up from the rail, z backwards from the front of the train. */
const M4={
  id:()=>[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
  mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;},
  move:(x,y,z)=>[1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1],
  // Rotation by t radians about the line through p with direction d
  spin(p,d,t){const l=Math.hypot(...d),[x,y,z]=d.map(v=>v/l),c=Math.cos(t),s=Math.sin(t),k=1-c;
    const m=[c+x*x*k,y*x*k+z*s,z*x*k-y*s,0, x*y*k-z*s,c+y*y*k,z*y*k+x*s,0, x*z*k+y*s,y*z*k-x*s,c+z*z*k,0, 0,0,0,1];
    for(let r=0;r<3;r++)m[12+r]=p[r]-(m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]);return m;},
  pt:(m,p)=>[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r])
};
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}};

class Geo{
  constructor(){this.v=[];this.i=[];}
  /* Surface from f(u,v). wrap joins the u edges; out(p,u,v) gives the outward direction, needed only for skins that show their inside. */
  grid(nu,nv,f,{wrap,out,uv}={}){
    const base=this.v.length/8,P=[],N=[],W=nu+1;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(f(i/nu,j/nv));N.push([0,0,0]);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*W+i,q=[a,a+1,a+W,a+W+1],n=V3.cross(V3.sub(P[q[3]],P[q[0]]),V3.sub(P[q[2]],P[q[1]]));
      for(const k of q)for(let c=0;c<3;c++)N[k][c]+=n[c];this.i.push(base+q[0],base+q[1],base+q[2],base+q[1],base+q[3],base+q[2]);}
    if(wrap)for(let j=0;j<=nv;j++){const s=V3.add(N[j*W],N[j*W+nu]);N[j*W]=s;N[j*W+nu]=s;}
    P.forEach((p,k)=>{let n=V3.norm(N[k]);if(out&&V3.dot(n,out(p,(k%W)/nu,Math.floor(k/W)/nv))<0)n=V3.mul(n,-1);const q=uv?uv(p):[0,0];this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],q[0],q[1]);});
    return this;
  }
  quad(a,b,c,d){return this.grid(1,1,(u,v)=>{const p=V3.add(V3.mul(a,1-u),V3.mul(b,u)),q=V3.add(V3.mul(d,1-u),V3.mul(c,u));return V3.add(V3.mul(p,1-v),V3.mul(q,v));});}
  box(x,y,z,w,h,d,m){const c=[];for(let k=0;k<8;k++){const p=[x+(k&1?w:-w)/2,y+(k&2?h:-h)/2,z+(k&4?d:-d)/2];c.push(m?M4.pt(m,p):p);}
    for(const [a,b,e,f] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])this.quad(c[a],c[b],c[e],c[f]);return this;}
  /* Round bar between two points, with optional end caps */
  rod(a,b,r0,r1=r0,seg=14,cap=true){const d=V3.norm(V3.sub(b,a)),x=V3.norm(V3.cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),y=V3.cross(d,x);
    const at=(u,v,r)=>{const t=u*2*Math.PI,c=V3.add(V3.mul(a,1-v),V3.mul(b,v));return V3.add(c,V3.add(V3.mul(x,Math.cos(t)*r),V3.mul(y,Math.sin(t)*r)));};
    this.grid(seg,1,(u,v)=>at(u,v,r0+(r1-r0)*v),{wrap:true});if(cap){this.grid(seg,1,(u,v)=>at(u,0,r0*v));this.grid(seg,1,(u,v)=>at(u,1,r1*v));}return this;}
  /* Solid of revolution about the z axis from [z,r] points. mod(z,r,t) may adjust each point. */
  lathe(prof,seg=48,{mod,inside,t0=0,t1=2*Math.PI}={}){const n=prof.length-1;
    return this.grid(seg,n,(u,v)=>{const t=t0+u*(t1-t0);let [z,r]=prof[Math.round(v*n)];if(mod)[z,r]=mod(z,r,t);return [Math.sin(t)*r,Math.cos(t)*r,z];},{wrap:t1-t0>6.28,out:p=>inside?[-p[0],-p[1],0]:[p[0],p[1],0]});}
}

const GLV=(()=>{
const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 c;out vec2 tc;uniform mat4 M,VP,SM;out vec3 w,l,nn;out vec4 s;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;l=p;tc=c;nn=mat3(M)*n;s=SM*vec4(w,1.);gl_Position=VP*q;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 w,l,nn;in vec4 s;in vec2 tc;out vec4 o;uniform sampler2D tx;uniform int ht;
uniform vec4 clip;uniform vec3 col,inner,eye,sun;uniform vec2 mat;uniform float alpha,glow,sel,bias;uniform int mode;uniform sampler2DShadow sh;
float shade(vec3 g){vec3 q=s.xyz/s.w*.5+.5;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;
 float b=bias*(1.+2.5*(1.-abs(dot(g,sun)))),t=0.;vec2 e=1./vec2(textureSize(sh,0));
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)t+=texture(sh,vec3(q.xy+vec2(i,j)*e,q.z-b));return t/9.;}
vec3 sky(vec3 d){float h=d.y;vec3 up=mix(vec3(.86,.93,1.),vec3(.30,.52,.80),clamp(h*1.3,0.,1.));return mix(vec3(.30,.34,.39),up,smoothstep(-.12,.10,h));}
void main(){
 if(dot(l,clip.xyz)>clip.w)discard;
 vec3 base=col;if(ht==1){vec4 T=texture(tx,tc);if(T.a<.5)discard;base=T.rgb;}
 if(mode==1){o=vec4(col,1.);return;} if(mode==2){o=vec4(1.);return;}
 if(mode==3){float a=(1.-shade(vec3(0.,1.,0.)))*.34;o=vec4(vec3(.02,.06,.11)*a,a);return;}
 vec3 V=normalize(eye-w),g=normalize(cross(dFdx(w),dFdy(w)));if(dot(g,V)<0.)g=-g;
 vec3 N=normalize(nn);bool in_=dot(N,g)<0.;if(in_)N=-N;
 vec3 b=in_&&inner.x>=0.?inner:base;b=pow(b,vec3(2.2));float me=in_&&inner.x>=0.?0.:mat.x,ro=mat.y;
 float nl=max(dot(N,sun),0.),nv=max(dot(N,V),.001),sd=nl>0.?shade(g):0.;
 vec3 amb=mix(vec3(.30,.32,.35),vec3(.72,.82,.95),N.y*.5+.5);
 vec3 F0=mix(vec3(.04),b,me),F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-ro*.8);
 vec3 R=reflect(-V,N),H=normalize(V+sun);float sp=mix(260.,8.,sqrt(ro));
 vec3 c=b*(1.-me)*(amb*.62+vec3(1.,.96,.89)*nl*sd*1.02);
 c+=F*mix(pow(sky(R),vec3(1.6)),amb*.6,ro)*(in_?.35:1.);
 c+=F*pow(max(dot(N,H),0.),sp)*(sp+8.)/25.*nl*sd*(1.-ro*.6);
 c+=b*glow; c=mix(c,vec3(.95,.16,.03)*(.35+.65*(nl*sd*.7+.3+N.y*.12)),sel);
 c=c*(1.+c*.12)/(1.+c*.55);c=pow(c*1.22,vec3(1./2.2));
 float a=alpha;if(a<1.)a=clamp(a+.5*pow(1.-nv,2.5),0.,1.);
 o=vec4(c*a,a);}`;
const RAD=Math.PI/180;
class Viewer{
  constructor(canvas,{onPick}={}){
    this.c=canvas;this.onPick=onPick;this.nodes=[];this.cam={t:[0,0,0],yaw:38,pitch:16,d:80};this.state={};this.sel=null;this.ground=null;this.dead=false;this.spinning=false;this.fov=14;
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;});canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;this.setup();this.nodes.forEach(n=>{n.geo.gl=null;if(n.tex)n.tex.gl=null;});this.draw();});
    this.setup();this.input();this.ro=new ResizeObserver(()=>this.draw());this.ro.observe(canvas);
  }
  setup(){
    const g=this.g=this.c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g)throw Error('no-webgl');
    const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x;};
    const p=this.p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
    this.u={};for(const n of ['M','VP','SM','clip','col','inner','eye','sun','mat','alpha','glow','sel','bias','mode','sh','tx','ht'])this.u[n]=g.getUniformLocation(p,n);
    const Z=this.Z=2048;this.st=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.st);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,Z,Z,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
    for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,k,v);
    this.sf=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.sf);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,this.st,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
    this.pf=null;g.bindFramebuffer(g.FRAMEBUFFER,null);this.gq=null;
  }
  up(geo){ // upload once, measure bounds
    const g=this.g;if(geo.gl)return geo.gl;const v=geo.f||(geo.f=new Float32Array(geo.v)),i=geo.ix||(geo.ix=new Uint32Array(geo.i));geo.v=geo.i=null;
    if(!geo.bb){const b=geo.bb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let k=0;k<v.length;k+=8)for(let c=0;c<3;c++){b[c]=Math.min(b[c],v[k+c]);b[c+3]=Math.max(b[c+3],v[k+c]);}}
    const a=g.createVertexArray();g.bindVertexArray(a);const vb=g.createBuffer(),ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,i,g.STATIC_DRAW);
    g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,32,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,3,g.FLOAT,false,32,12);g.enableVertexAttribArray(2);g.vertexAttribPointer(2,2,g.FLOAT,false,32,24);g.bindVertexArray(null);
    return geo.gl={a,vb,ib,n:i.length};
  }
  /* Painted canvas to texture, once. A texture is {c:canvas}; clear pixels become openings. */
  paint(t){const g=this.g;if(t.gl)return t.gl;const x=t.gl=g.createTexture();g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,t.c);g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);const a=g.getExtension('EXT_texture_filter_anisotropic');if(a)g.texParameterf(g.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,g.getParameter(a.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));g.activeTexture(g.TEXTURE0);return x;}
  load(nodes,groundY){const g=this.g;new Set(this.nodes.map(n=>n.geo)).forEach(q=>{if(q.gl){g.deleteVertexArray(q.gl.a);g.deleteBuffer(q.gl.vb);g.deleteBuffer(q.gl.ib);q.gl=null;}});new Set(this.nodes.map(n=>n.tex).filter(Boolean)).forEach(t=>{if(t.gl)g.deleteTexture(t.gl);t.gl=null;});this.nodes=nodes;this.groundY=groundY;this.sel=null;}
  // A node is drawn when show(node) is true; place(node) gives its extra matrix; look(node) its clip and alpha.
  visible(){return this.nodes.filter(n=>this.show(n));}
  bounds(ns){const B=[1e9,1e9,1e9,-1e9,-1e9,-1e9],pts=[];for(const n of ns){this.up(n.geo);const b=n.geo.bb,m=this.place(n);for(let k=0;k<8;k++){const p=M4.pt(m,[b[k&1?3:0],b[k&2?4:1],b[k&4?5:2]]);pts.push(p);for(let c=0;c<3;c++){B[c]=Math.min(B[c],p[c]);B[c+3]=Math.max(B[c+3],p[c]);}}}return {B,pts,mid:[0,1,2].map(c=>(B[c]+B[c+3])/2),r:Math.hypot(B[3]-B[0],B[4]-B[1],B[5]-B[2])/2};}
  basis(cam){const y=cam.yaw*RAD,p=cam.pitch*RAD,back=[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)],right=V3.norm(V3.cross([0,1,0],back));return {back,right,up:V3.cross(back,right)};}
  fit(ns=this.visible(),to={},pad=1.12,now=false){
    if(!ns.length)return;const cam={...this.cam,...to},b=this.bounds(ns),k=this.basis(cam),ty=Math.tan(this.fov*RAD)/pad,tx=ty*this.c.clientWidth/Math.max(1,this.c.clientHeight);
    const solve=t=>{let d=.3;for(const p of b.pts){const q=V3.sub(p,t),f=V3.dot(q,k.back);d=Math.max(d,Math.abs(V3.dot(q,k.right))/tx+f,Math.abs(V3.dot(q,k.up))/ty+f);}return d;};
    let t=b.mid,d=solve(t);for(let it=0,s=b.r*.3;it<40;it++){let hit=false;for(const v of [k.right,k.up])for(const sg of [s,-s]){const q=V3.add(t,V3.mul(v,sg)),e=solve(q);if(e<d-1e-4){t=q;d=e;hit=true;}}if(!hit)s*=.5;}
    this.fly({t,d,yaw:cam.yaw,pitch:cam.pitch},now);
  }
  fly(to,now){if(now||matchMedia('(prefers-reduced-motion: reduce)').matches){this.cam={...to};this.flight=null;this.draw();return;}
    const a=this.cam;let dy=((to.yaw-a.yaw+540)%360)-180;this.flight={a:{...a},to:{...to,yaw:a.yaw+dy},s:performance.now()};this.draw();}
  draw(){if(this.q||this.dead)return;this.q=requestAnimationFrame(t=>{this.q=0;this.frame(t);});}
  frame(t){
    if(this.dead||this.lost)return;
    if(this.flight){const f=this.flight,k=Math.min(1,(performance.now()-f.s)/650),e=1-Math.pow(1-k,3),m=(a,b)=>a+(b-a)*e;this.cam={t:f.a.t.map((v,i)=>m(v,f.to.t[i])),yaw:m(f.a.yaw,f.to.yaw),pitch:m(f.a.pitch,f.to.pitch),d:Math.exp(m(Math.log(f.a.d),Math.log(f.to.d)))};if(k>=1)this.flight=null;}
    if(this.spinning){this.state.spin=(this.state.spin||0)+Math.min(.05,(t-(this.lt||t))/1000);} this.lt=t;
    this.render();if(this.flight||this.spinning)this.draw();else this.lt=0;
  }
  matrices(){const c=this.cam,k=this.basis(c),e=V3.add(c.t,V3.mul(k.back,c.d)),a=this.c.width/this.c.height,f=1/Math.tan(this.fov*RAD),R=this.span||100,n=Math.max(.02,c.d*.03,c.d-R*1.3),z=c.d+R*2;
    const view=[k.right[0],k.up[0],k.back[0],0,k.right[1],k.up[1],k.back[1],0,k.right[2],k.up[2],k.back[2],0,-V3.dot(k.right,e),-V3.dot(k.up,e),-V3.dot(k.back,e),1],proj=[f/a,0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0];
    return {eye:e,VP:M4.mul(proj,view)};}
  render(){
    const g=this.g,u=this.u,dpr=Math.min(2,devicePixelRatio||1),W=Math.round(this.c.clientWidth*dpr),H=Math.round(this.c.clientHeight*dpr);if(!W||!H)return;if(this.c.width!==W||this.c.height!==H){this.c.width=W;this.c.height=H;}
    const list=this.visible().map(n=>({n,m:this.place(n),k:this.look(n)}));if(!list.length)return;
    const b=this.bounds(list.map(x=>x.n)),onG=this.ground&&this.groundY!=null;this.span=b.r*2;const {eye,VP}=this.matrices(),sun=V3.norm([-.45,.80,-.42]);
    // Shadow map: a view from the sun that covers everything visible
    const zx=V3.norm(V3.cross([0,1,0],sun)),yx=V3.cross(sun,zx),r=b.r*1.04,o=b.mid,SM=[zx[0]/r,yx[0]/r,-sun[0]/r,0,zx[1]/r,yx[1]/r,-sun[1]/r,0,zx[2]/r,yx[2]/r,-sun[2]/r,0,-V3.dot(zx,o)/r,-V3.dot(yx,o)/r,V3.dot(sun,o)/r,1];
    g.useProgram(this.p);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.uniform3fv(u.sun,sun);g.uniform3fv(u.eye,eye);g.uniformMatrix4fv(u.SM,false,SM);g.uniform1f(u.bias,.0011);g.uniform1i(u.sh,0);g.activeTexture(g.TEXTURE0);
    g.uniform1i(u.tx,1);const put=(x,mode)=>{const q=this.up(x.n.geo),t=x.n.tex;g.uniform1i(u.ht,t?1:0);if(t){const y=this.paint(t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,y);g.activeTexture(g.TEXTURE0);}g.uniformMatrix4fv(u.M,false,x.m);g.uniform4fv(u.clip,x.k.clip||[0,0,0,1]);if(mode!==2&&mode!==1){const s=x.n.mat;g.uniform3f(u.col,s[0],s[1],s[2]);g.uniform2f(u.mat,s[3],s[4]);g.uniform3fv(u.inner,x.n.inner||[-1,0,0]);g.uniform1f(u.alpha,x.k.alpha);g.uniform1f(u.glow,x.n.glow||0);g.uniform1f(u.sel,this.sel&&this.sel===x.n.id?.72:0);}
      g.bindVertexArray(q.a);g.drawElements(g.TRIANGLES,q.n,g.UNSIGNED_INT,0);};
    this.put=put;
    g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,this.sf);g.viewport(0,0,this.Z,this.Z);g.clear(g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(u.VP,false,SM);g.uniform1i(u.mode,2);list.forEach(x=>x.k.alpha>=1&&put(x,2));
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,this.st);g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(u.VP,false,VP);g.uniform1i(u.mode,0);
    list.forEach(x=>x.k.alpha>=1&&put(x,0));
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
    if(onG&&eye[1]>this.groundY){if(!this.gq){this.gq=new Geo().grid(1,1,(a,c)=>[(a-.5)*400,0,(c-.5)*400]);}g.uniform1i(u.mode,3);put({n:{geo:this.gq},m:M4.move(o[0],this.groundY,o[2]),k:{}},2);}
    g.uniform1i(u.mode,0);const side=x=>{const v=x.n.geo.f,m=x.m;return (m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12])*Math.sign(eye[0]);};list.filter(x=>x.k.alpha<1).map(x=>[side(x),x]).sort((a,b)=>a[0]-b[0]).forEach(x=>put(x[1],0)); /* panes nearest the eye go last */g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null);
  }
  pick(px,py){ // draw ids at screen size, read one pixel
    this.render();const g=this.g,u=this.u,W=Math.round(this.c.clientWidth),H=Math.round(this.c.clientHeight);if(!W||!H)return null;
    if(!this.pf||this.pw!==W||this.ph!==H){this.pw=W;this.ph=H;this.pf=this.pf||g.createFramebuffer();const c=g.createRenderbuffer(),d=g.createRenderbuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.pf);g.bindRenderbuffer(g.RENDERBUFFER,c);g.renderbufferStorage(g.RENDERBUFFER,g.RGBA8,W,H);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,c);g.bindRenderbuffer(g.RENDERBUFFER,d);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,W,H);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d);}
    g.bindFramebuffer(g.FRAMEBUFFER,this.pf);g.viewport(0,0,W,H);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(u.VP,false,this.matrices().VP);g.uniform1i(u.mode,1);
    const vis=this.visible();vis.forEach((n,i)=>{const k=this.look(n);if(k.alpha<1&&!n.glass)return;g.uniform3f(u.col,((i+1)&255)/255,((i+1)>>8)/255,0);this.put({n,m:this.place(n),k},1);});
    // Take the nearest hit within a fingertip, so thin parts can be tapped
    const R=7,x0=Math.max(0,Math.round(px)-R),y0=Math.max(0,Math.round(H-py)-R),w=Math.min(2*R+1,W-x0),h=Math.min(2*R+1,H-y0),a=new Uint8Array(w*h*4);g.readPixels(x0,y0,w,h,g.RGBA,g.UNSIGNED_BYTE,a);g.bindFramebuffer(g.FRAMEBUFFER,null);
    let best=null,bd=1e9;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const id=a[(j*w+i)*4]+a[(j*w+i)*4+1]*256;if(!id)continue;const d=Math.hypot(x0+i-px,y0+j-(H-py));if(d<bd){bd=d;best=vis[id-1];}}
    this.draw();return best;
  }
  input(){
    const c=this.c,P=new Map();let moved=0,down=0,ld=0,lm=null;
    const orbit=(dx,dy)=>{this.flight=null;this.cam.yaw+=dx*.35;this.cam.pitch=Math.max(-80,Math.min(88,this.cam.pitch+dy*.3));this.draw();};
    const pan=(dx,dy)=>{this.flight=null;const k=this.basis(this.cam),s=2*Math.tan(this.fov*RAD)*this.cam.d/c.clientHeight;this.cam.t=V3.add(this.cam.t,V3.add(V3.mul(k.right,-dx*s),V3.mul(k.up,dy*s)));this.draw();};
    this.zoom=f=>{this.flight=null;this.cam.d=Math.max(.6,Math.min((this.span||100)*6,this.cam.d*f));this.draw();};
    c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1){moved=0;down=performance.now();}else moved=99;ld=0;lm=null;});
    c.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];
      if(P.size===1){moved+=Math.hypot(dx,dy);P.set(e.pointerId,[e.clientX,e.clientY]);if(moved>5)(e.buttons&2||e.shiftKey?pan:orbit)(dx,dy);return;}
      P.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(ld&&d){this.zoom(ld/d);pan(m[0]-lm[0],m[1]-lm[1]);}ld=d;lm=m;});
    const end=e=>{if(!P.delete(e.pointerId))return;ld=0;lm=null;if(e.type==='pointerup'&&!P.size&&moved<=5&&performance.now()-down<700&&e.button===0){const r=c.getBoundingClientRect();this.onPick&&this.onPick(this.pick(e.clientX-r.left,e.clientY-r.top));}};
    c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);c.addEventListener('contextmenu',e=>e.preventDefault());
    c.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode?16:1)))*.0035));},{passive:false});
    c.addEventListener('keydown',e=>{const k={ArrowLeft:()=>orbit(-24,0),ArrowRight:()=>orbit(24,0),ArrowUp:()=>orbit(0,24),ArrowDown:()=>orbit(0,-24),'+':()=>this.zoom(.85),'=':()=>this.zoom(.85),'-':()=>this.zoom(1.18)}[e.key];if(k){e.preventDefault();k();}});
  }
  destroy(){this.dead=true;cancelAnimationFrame(this.q);this.ro.disconnect();const x=this.g.getExtension('WEBGL_lose_context');x&&x.loseContext();}
}
return Viewer;})();

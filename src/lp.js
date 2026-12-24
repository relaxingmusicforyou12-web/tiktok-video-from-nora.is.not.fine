// Low-poly toy world: our own couple (she: dark hair + sleep mask, he: ginger quiff), their sets and props.
import * as THREE from 'three';
import {V,cl,ss,rng,tex,ik} from './kit.js';
const T3=THREE;
export const F=(c,o={})=>new T3.MeshStandardMaterial({color:c,roughness:.82,flatShading:true,...o});
export const add=(g,geo,m,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{const o=new T3.Mesh(geo,m);o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);o.castShadow=o.receiveShadow=true;g.add(o);return o};
// every facet gets a slightly different shade: the hand-cut look
export function facet(geo,color,j=.05,seed=3,o={}){const g=geo.index?geo.toNonIndexed():geo;const n=g.attributes.position.count,a=new Float32Array(n*3),r=rng(seed),c=new T3.Color(color),q=new T3.Color();for(let i=0;i<n;i+=6){q.copy(c).offsetHSL((r()-.5)*.012,0,(r()-.5)*j);for(let k=i;k<Math.min(n,i+6);k++)a.set([q.r,q.g,q.b],k*3)}g.setAttribute('color',new T3.BufferAttribute(a,3));return[g,F('#fff',{vertexColors:true,...o})]}
export const bx=(w,h,d,k=1)=>new T3.BoxGeometry(w,h,d,k,k,k);
const N=2.7,HD=[.66,.72,.6],pn=(x,y,z)=>Math.pow(Math.abs(x)**N+Math.abs(y)**N+Math.abs(z)**N,-1/N);
const faceZ=(x,y)=>HD[2]*Math.pow(Math.max(.02,1-Math.abs(x/HD[0])**N-Math.abs(y/HD[1])**N),1/N);
function headG(f,a=16,b=12){const g=new T3.SphereGeometry(1,a,b),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=pn(x,y,z)*(f?f(x,y,z):1);p.setXYZ(i,x*k*HD[0],y*k*HD[1],z*k*HD[2])}return g}
// ---------- face: painted on a patch that hugs the head ----------
function drawFace(g,p,o){const W=512;g.clearRect(0,0,W,W);g.lineCap=g.lineJoin='round';
 if(o.sil){g.fillStyle='#e9dcff';g.font='800 330px Poppins';g.textAlign='center';g.fillText('?',256,380);return}
 if(p.blush>0){g.fillStyle=`rgba(235,90,80,${.38*p.blush})`;for(const s of[-1,1]){g.beginPath();g.ellipse(256+s*150,300,48,30,0,0,7);g.fill()}}
 if(o.freckles){g.fillStyle='#b8683c';for(const[x,y]of[[-150,285],[-122,300],[-168,305],[150,285],[122,300],[168,305]]){g.beginPath();g.arc(256+x,y,5,0,7);g.fill()}}
 for(const s of[-1,1]){const x=256+s*98+p.gx*20,y=222-p.gy*16;const big=1+.28*p.wideEye;const lid=cl(Math.max(p.lid+(s>0?p.twitch*(.35+.35*Math.sin(p.wt*4.2)):0),p.blink));
  if(lid>.86){g.strokeStyle='#1c1216';g.lineWidth=11;g.beginPath();g.moveTo(x-30,y+4);g.quadraticCurveTo(x,y+18,x+30,y+4);g.stroke()}
  else{g.save();if(p.wideEye>.05){g.fillStyle='#fff';g.beginPath();g.ellipse(x-p.gx*8,y,46*big,54*big,0,0,7);g.fill()}
   g.beginPath();g.rect(x-90,y-60*big+lid*98*big,180,200);g.clip();const k=p.wideEye>.05?.62:1;g.fillStyle='#1c1216';g.beginPath();g.ellipse(x+p.gx*10*p.wideEye,y,30*k*big,39*k*big,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-9,y-13,8.5*k,0,7);g.fill();g.restore();
   if(lid>.08){g.strokeStyle=o.lidC;g.lineWidth=12;g.beginPath();g.moveTo(x-37,y-41*big+lid*80*big);g.lineTo(x+37,y-41*big+lid*80*big);g.stroke()}
   if(o.lash){g.strokeStyle='#1c1216';g.lineWidth=8;for(const q of[0,1]){g.beginPath();g.moveTo(x+s*(28-q*3),y-22-q*12+lid*60);g.lineTo(x+s*(46-q*4),y-34-q*18+lid*60);g.stroke()}}}
  g.strokeStyle=o.brow;g.lineWidth=o.browW||20;const by=128-p.by*70+(s>0?-p.br2*50:0),a=p.ba*38;g.beginPath();g.moveTo(x-s*42,by-a*-1);g.lineTo(x+s*42,by-a);g.stroke()}
 // mouth
 const mx=256+p.gx*14+p.mx*20,my=382,w=(58+22*p.wide)*(1-.25*p.open),h=78*p.open,c=p.curve*24;
 if(h<7){g.strokeStyle='#5a2320';g.lineWidth=12;g.beginPath();if(p.wob>0)for(let i=0;i<=16;i++)g.lineTo(mx-w+i/8*w,my+Math.sin(i*1.6+p.wt)*9*p.wob);else{g.moveTo(mx-w,my-c);g.quadraticCurveTo(mx,my+c,mx+w,my-c)}g.stroke()}
 else{g.fillStyle='#4a1619';g.beginPath();g.moveTo(mx-w,my-c*.5);g.quadraticCurveTo(mx,my-h*.45-c*.2,mx+w,my-c*.5);g.quadraticCurveTo(mx+w*.7,my+h,mx,my+h);g.quadraticCurveTo(mx-w*.7,my+h,mx-w,my-c*.5);g.fill();g.save();g.clip();g.fillStyle='#fff6ec';g.fillRect(mx-w,my-h*.6,w*2,h*.45+6);g.fillStyle='#e0666a';g.beginPath();g.ellipse(mx,my+h*1.02,w*.6,h*.42,0,0,7);g.fill();g.restore()}
 if(p.sweat>0){g.fillStyle='#8fd8ff';for(const[x,q]of[[70,0],[438,.45],[410,.8]]){const u=(p.wt*.09+q)%1,y=110+u*190;g.globalAlpha=p.sweat*(1-u*.6);g.beginPath();g.moveTo(x,y-24);g.quadraticCurveTo(x+17,y+4,x,y+14);g.quadraticCurveTo(x-17,y+4,x,y-24);g.fill()}g.globalAlpha=1}}
export const P0={yaw:0,pitch:0,roll:0,lean:0,tilt:0,twist:0,dy:0,lid:.1,gx:0,gy:0,by:0,br2:0,ba:0,curve:0,open:0,wide:0,wideEye:0,blush:0,sweat:0,blink:0,mx:0,wob:0,wt:0,nose:1,red:0,twitch:0,L:[-.62,.42,.72],R:[.62,.42,.72]};
export function makeLP(o){const root=new T3.Group(),torso=new T3.Group(),head=new T3.Group();root.add(torso);torso.add(head);const sil=o.sil;const E=sil?{emissive:'#2a1a55',emissiveIntensity:.8}:{};
 const col=(c)=>sil?'#2b1c4f':c;const [hg,sm]=facet(headG(),col(o.skin),.035,o.seed,E);const base=sm.color.clone(),sk=F(col(o.skin),E),skB=sk.color.clone(),slv=F(col(o.top),E);add(head,hg,sm);head.position.y=1.98;
 // torso, neck, collar
 const tg=new T3.CylinderGeometry(.47,.56,1.28,8,3);{const p=tg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*.68)}const[tt,tm]=facet(tg,col(o.top),.05,o.seed+1,E);add(torso,tt,tm,[0,.64,0],[0,Math.PI/8,0]);
 add(torso,new T3.CylinderGeometry(.19,.22,.3,7),sk,[0,1.32,0]);
 if(!sil){add(torso,new T3.TorusGeometry(.25,.055,5,9),F(o.trim),[0,1.24,.02],[Math.PI/2-.15,0,0]);for(let i=0;i<3;i++)add(torso,new T3.IcosahedronGeometry(.045,0),F(o.trim),[0,1.0-i*.27,.405+i*.02]);
  if(o.pocket)add(torso,bx(.24,.24,.05),F(o.trim),[.22,.92,.37],[-.05,.18,0]);if(o.dots){const r=rng(5);for(let i=0;i<16;i++){const a=(r()-.5)*2.2,y=.15+r()*.95;if(Math.abs(a)<.25)continue;add(torso,new T3.TetrahedronGeometry(.055),F(o.trim),[Math.sin(a)*.5,y,Math.cos(a)*.36],[r()*3,r()*3,0])}}}
 // arms
 const arms=[-1,1].map(s=>{const[ag,am]=facet(new T3.CylinderGeometry(.16,.2,1,7,2),col(o.top),.05,o.seed+7+s,E);const u=add(torso,ag,am),[fg,fm]=facet(new T3.CylinderGeometry(.1,.125,1,7,2),col(o.skin),.03,o.seed+9,E);const f=add(torso,fg,fm);const h=new T3.Group();torso.add(h);add(h,new T3.IcosahedronGeometry(.16,1),sk,[0,.05,0],[0,0,0],[1,1.1,.72]);add(h,bx(.07,.17,.08),sk,[-s*.14,.08,.03],[0,0,s*.7]);add(torso,new T3.IcosahedronGeometry(.225,1),slv,[s*.5,1.08,0]);const el=add(torso,new T3.IcosahedronGeometry(.165,1),slv);return{s,u,f,h,el}});
 const span=(m,a,b)=>{m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());m.scale.y=a.distanceTo(b)};
 // legs (hidden under the blanket in bed)
 const mk=()=>{const g=new T3.Group();root.add(g);g.visible=false;return g},stand=mk(),sit=mk();const pm=F(col(o.pants),E),fm=F(col(o.foot),E);
 for(const s of[-1,1]){add(stand,new T3.CylinderGeometry(.24,.17,1.35,7),pm,[s*.26,-.62,0]);add(stand,bx(.3,.2,.5),fm,[s*.27,-1.36,.12]);add(sit,new T3.CylinderGeometry(.24,.21,.95,7),pm,[s*.27,.04,.42],[Math.PI/2,0,0]);add(sit,new T3.CylinderGeometry(.2,.16,1,7),pm,[s*.27,-.48,.86]);add(sit,bx(.3,.2,.5),fm,[s*.27,-1.05,1.0])}
 // hair
 const hm=c=>facet(c[0],col(o.hair),.07,c[1]||4,{roughness:.6,...E});const hair=(g,seed,p,r,s)=>{const[a,b]=hm([g,seed]);return add(head,a,b,p,r,s)};const hats={};
 if(o.kind==='she'){hair(headG((x,y,z)=>{const a=Math.abs(Math.atan2(x,z)),part=.5+.2*x;const inF=ss(-.04,.08,part-y)*ss(-.05,.12,.98-a);return 1.15*(1-inF)+.86*inF},26,18),4);
  hair(new T3.CylinderGeometry(.6,.42,1.5,9,3),8,[0,-.55,-.3],[.08,0,0],[1.12,1,.55]);for(const s of[-1,1])hair(new T3.CylinderGeometry(.17,.08,1.15,6,3),9+s,[s*.62,-.6,.14],[-.05,0,-s*.03]);
  const m=new T3.Group();head.add(m);const mc=F('#8f7bea',{roughness:.5});add(m,new T3.TorusGeometry(.72,.05,5,20),F('#ffd166'),[0,.44,-.04],[Math.PI/2-.12,0,0],[1.03,.95,1]);for(const s of[-1,1])add(m,new T3.CylinderGeometry(.25,.25,.1,9),mc,[s*.25,.5,.63],[Math.PI/2-.25,0,0],[1.1,1,.82]);add(m,bx(.2,.14,.09),mc,[0,.51,.65],[-.25,0,0]);
  for(const s of[-1,1])add(m,new T3.TorusGeometry(.1,.018,4,9,Math.PI),F('#fff'),[s*.25,.53,.7],[-.25,0,Math.PI]);hats.mask=m;
  const j=new T3.Group();head.add(j);j.visible=false;const wm=F('#f6f1e6');for(const s of[-1,1])for(let k=0;k<5;k++)add(j,new T3.CylinderGeometry(.19,.19,.34,8),wm,[s*(.72+.03*k),.42-k*.3,.12-.03*k],[Math.PI/2,0,0]);for(let k=0;k<5;k++){const a=(k-2)*.42;add(j,new T3.CylinderGeometry(.2,.2,.55,8),wm,[Math.sin(a)*.6,.72+Math.cos(a)*.08,.12],[Math.PI/2,0,0])}hats.wig=j}
 if(o.kind==='he'){hair(headG((x,y,z)=>{const a=Math.abs(Math.atan2(x,z));const inF=Math.max(ss(-.04,.07,.6-y)*ss(-.05,.1,1.25-a),ss(-.3,-.45,y));return 1.09*(1-inF)+.86*inF},24,16),4);for(const[x,y,z,s,r]of[[-.38,.72,.36,.26,.3],[-.1,.84,.4,.32,.1],[.2,.82,.36,.3,-.25],[.44,.68,.28,.24,-.5],[0,.8,.02,.34,0],[-.3,.74,-.1,.3,0],[.32,.74,-.1,.3,0]])hair(new T3.IcosahedronGeometry(s,0),x*9|0,[x,y,z],[r,r*2,r],[1.15,.8,1])}
 if(sil){hair(headG((x,y,z)=>1.08,14,10),4,[0,.03,-.06]);head.children.at(-1).scale.set(1.04,1.03,.9);for(const[x,y,z,s]of[[-.7,.1,-.1,.42],[.7,.1,-.1,.42],[-.72,-.4,-.1,.4],[.72,-.4,-.1,.4],[-.45,.65,-.1,.42],[.45,.65,-.1,.42],[0,.85,-.1,.42],[-.65,-.85,-.15,.34],[.65,-.85,-.15,.34]])hair(new T3.IcosahedronGeometry(s,1),3,[x,y,z])}
 for(const s of[-1,1])if(o.kind==='he')add(head,new T3.IcosahedronGeometry(.16,1),sk,[s*.68,-.05,-.02],[0,0,0],[.6,1.1,.9]);
 const nose=add(head,new T3.ConeGeometry(.085,.2,5),F(col(o.nose),{emissive:col(o.nose),emissiveIntensity:.25}),[0,-.07,.66],[Math.PI/2,0,0]);if(sil)nose.visible=false;
 // face patch
 const cv=document.createElement('canvas');cv.width=cv.height=512;const g2=cv.getContext('2d'),ct=new T3.CanvasTexture(cv);ct.colorSpace=T3.SRGBColorSpace;ct.anisotropy=4;const pg=new T3.PlaneGeometry(1.08,1.08,20,20),pp=pg.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i);pp.setXYZ(i,x,y,faceZ(x,y)+.018)}pg.computeVertexNormals();
 const fp=new T3.Mesh(pg,sil?new T3.MeshBasicMaterial({map:ct,transparent:true,depthWrite:false}):new T3.MeshStandardMaterial({map:ct,transparent:true,roughness:.6,depthWrite:false}));head.add(fp);const hot=new T3.Color('#ff5a3c');
 function pose(p){torso.position.y=p.dy;torso.rotation.set(p.lean,p.twist,p.tilt);head.rotation.set(p.pitch,p.yaw,p.roll);nose.scale.set(1+.25*(p.nose-1)/6,p.nose,1);nose.position.z=.62+.1*p.nose;sm.color.copy(base).lerp(hot,.42*p.red);sk.color.copy(skB).lerp(hot,.5*p.red);drawFace(g2,p,o);ct.needsUpdate=true;
  for(const a of arms){const sh=V(a.s*.5,1.08,0),q=a.s<0?p.L:p.R;const[e,h]=ik(sh,V(...q),.55,.56,V(a.s*.7,-.7,-.35));span(a.u,sh,e);span(a.f,e,h);a.el.position.copy(e);a.h.position.copy(h);a.h.quaternion.setFromUnitVectors(V(0,1,0),h.clone().sub(e).normalize())}}
 pose(P0);return{root,torso,head,pose,glow(k){if(sil)root.traverse(m=>{if(m.isMesh&&m.material.emissive)m.material.emissiveIntensity=k})},stand,sit,hats}}
// ---------- bits ----------
export const sign=(w,h,txt,o={})=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new (o.lit?T3.MeshStandardMaterial:T3.MeshBasicMaterial)({map:tex(Math.round(512*w/Math.max(w,h)),Math.round(512*h/Math.max(w,h)),(g,W,H)=>{g.fillStyle=o.bg||'#fff';if(o.round){g.beginPath();g.roundRect(8,8,W-16,H-16,o.round);g.fill();g.lineWidth=12;g.strokeStyle=o.line||'#1c1216';g.stroke()}else if(o.bg!=='none')g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';for(const[t,x,y,s,c]of txt){g.fillStyle=c||'#1c1216';g.font=`800 ${s}px Poppins`;g.fillText(t,x*W,y*H,W*.92)}}),transparent:true,side:2,...(o.lit?{roughness:.8}:{toneMapped:false}),depthWrite:o.bg!=='none'}));if(o.lit)m.receiveShadow=true;return m};
export const sun=(s,c,i,p,t=[0,1.5,0],w=7)=>{const l=new T3.DirectionalLight(c,i);l.position.set(...p);l.target.position.set(...t);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:1,far:40});l.shadow.bias=-.0004;l.shadow.normalBias=.03;l.shadow.radius=5;s.add(l,l.target);return l};
export const pt=(s,c,i,p,d=12)=>{const l=new T3.PointLight(c,i,d,1.6);l.position.set(...p);s.add(l);return l};
export const cloth=(w,d,nx,nz,f,seed)=>{const g=new T3.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position,r=rng(seed);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,x+(r()-.5)*.09,f(x,z)+(r()-.5)*.075,z+(r()-.5)*.09)}return g};
export function pillow(s,p,r,c,k=1){const g=new T3.SphereGeometry(1,12,8),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),m=Math.pow(x**4+y**4,-.25)||1;const e=Math.min(1.35,Math.hypot(x,y)*0+m);q.setXYZ(i,x*Math.min(e,1.3)*.95*k,y*Math.min(e,1.3)*.62*k,z*.3*k)}const[a,b]=facet(g,c,.04,7);return add(s,a,b,p,r)}
export function stars(s,n,R=26,seed=9,zmax=-5){const r=rng(seed),ps=[];for(let i=0;i<n;i++){const a=r()*7,b=(r()-.5)*2.6;ps.push(Math.sin(a)*R*(.6+r()*.5),b*R*.6,zmax-r()*14)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(ps,3));const m=new T3.Points(g,new T3.PointsMaterial({color:'#fff',size:.11,sizeAttenuation:true}));s.add(m);return m}
// ---------- the bedroom ----------
export function bedroom(){const s=new T3.Scene();s.background=new T3.Color('#3b2440');const hemi=new T3.HemisphereLight('#ffe3d8','#6a4560',1.35);s.add(hemi);const key=sun(s,'#ffd9ae',1.9,[-5.5,8,9]);const rim=pt(s,'#ff8f6b',16,[4.5,5,-1.2]);
 const wg=new T3.PlaneGeometry(16,12,10,8);const[wa,wm]=facet(wg,'#a4506a',.028,2);add(s,wa,wm,[0,4,-1.6]).castShadow=false;add(s,bx(16,.3,.12),F('#f0d2b4'),[0,-1.0,-1.5]);
 add(s,new T3.PlaneGeometry(16,14,8,8),F('#8a5a48'),[0,-1.2,4],[-Math.PI/2,0,0]);
 // bed
 const wood=F('#7a4632');add(s,bx(5.3,2.7,.3),wood,[0,1.15,-1.2]);for(let i=0;i<5;i++)add(s,bx(.92,2.2,.16),F(i%2?'#8d5540':'#96603f'),[-2+i,1.2,-1.02]);for(const x of[-2.65,2.65])add(s,bx(.3,3.2,.4),wood,[x,1.3,-1.2]);add(s,bx(5,.9,6),F('#efe0cd'),[0,-.15,1.9]);
 for(const x of[-1.1,1.1])pillow(s,[x,1.15,-.72],[-.22,x*.05,x*.04],'#fff1de',1.02);
 const bl=(x,z)=>{const leg=e=>Math.exp(-(((x-e)/.42)**2));const side=ss(2.2,2.7,Math.abs(x));return .66+.2*(leg(-1.45)+leg(-.75)+leg(.8)+leg(1.5))*ss(4.6,3.2,z)+.12*ss(1.2,.2,z)-1.25*side-1.3*ss(4.7,5.1,z)};
 const[ba,bm]=facet(cloth(6,5,26,22,(x,z)=>bl(x,z+2.8),6),'#3f5fa8',.075,12);add(s,ba,bm,[0,0,2.8]);const[ca,cm]=facet(cloth(5.3,.55,24,3,(x,z)=>bl(x,z+.55)+.1,3),'#ffe9c9',.04,5);add(s,ca,cm,[0,0,.55]);
 // night stand + lamp on her side, clock on his
 for(const x of[-3.55,3.55]){add(s,bx(1.3,1.5,1.2),wood,[x,-.3,-.6]);add(s,bx(1.05,.5,.08),F('#96603f'),[x,.0,.02]);add(s,new T3.IcosahedronGeometry(.07,0),F('#ffd166'),[x,0,.1])}
 const lamp=new T3.Group();s.add(lamp);lamp.position.set(-3.45,.45,-.6);add(lamp,new T3.CylinderGeometry(.28,.34,.12,8),F('#ffd166'),[0,.06,0]);add(lamp,new T3.CylinderGeometry(.06,.09,.8,6),F('#ffd166'),[0,.5,0]);const sh=F('#ffdca0',{emissive:'#ff9d4a',emissiveIntensity:1.5,side:2});const shd=add(lamp,new T3.CylinderGeometry(.34,.6,.7,9,1,true),sh,[0,1.15,0]);shd.castShadow=false;const ll=pt(s,'#ffab5e',15,[-3.2,1.9,.3],14);
 const clk=new T3.Group();s.add(clk);clk.position.set(3.35,.75,-.35);clk.rotation.y=-.3;add(clk,bx(1,.55,.4),F('#2b2030'));const cs=sign(.88,.42,[['02:47',.5,.54,170,'#ff5a4a']],{bg:'#120a10'});cs.position.z=.21;clk.add(cs);
 // window with moon and a visitor
 const w=new T3.Group();s.add(w);w.position.set(.9,4.55,-1.5);add(w,bx(2.7,2.9,.1),new T3.MeshBasicMaterial({color:'#3a43a8'}),[0,0,-.1]).castShadow=false;for(const[x,y,a,b]of[[0,1.45,3,.2],[0,-1.45,3.2,.24],[-1.4,0,.2,3],[1.4,0,.2,3],[0,.45,2.7,.09]])add(w,bx(a,b,.25),F('#f0d2b4'),[x,y,.03]);const mo=add(w,new T3.IcosahedronGeometry(.32,1),new T3.MeshBasicMaterial({color:'#fff3c4'}),[-.8,.95,.0]);mo.scale.z=.15;const r=rng(2);for(let i=0;i<16;i++)add(w,new T3.TetrahedronGeometry(.028),new T3.MeshBasicMaterial({color:'#fff'}),[(r()-.5)*2.4,(r()-.4)*2.2,-.02]);
 // pictures of the happy couple
 for(const[x,y,c]of[[-1.9,4.6,'#ffd166'],[-2.8,3.75,'#7fd6c2']]){add(s,bx(1.0,1.1,.1),F('#f0d2b4'),[x,y,-1.5],[0,0,x*.02]);const p=sign(.8,.9,[['\u2665',.5,.55,260,'#e8455a']],{bg:c,lit:1});p.position.set(x,y,-1.43);p.rotation.z=x*.02;s.add(p)}
 return{s,set(on){hemi.intensity=on?1.35:.34;hemi.color.set(on?'#ffe3c8':'#8ea2ff');key.intensity=on?1.9:.75;key.color.set(on?'#ffd9ae':'#8fa6ff');ll.intensity=on?15:0;sh.emissiveIntensity=on?1.1:0;rim.intensity=on?16:5;rim.color.set(on?'#ff8f6b':'#7a8cff')},lamp,win:w}}
// ---------- lying in the dark, seen from above ----------
export function nightBed(){const s=new T3.Scene();s.background=new T3.Color('#11132e');s.add(new T3.HemisphereLight('#7f93ff','#2a1c44',.55));sun(s,'#9fb4ff',1.7,[4.5,6,7],[0,1,0],6);pt(s,'#b06bff',5,[-4,3,3]);
 const[a,b]=facet(cloth(9,12,18,24,()=>0,4),'#6a76b8',.05,3);add(s,a,b,[0,1,-.85],[Math.PI/2,0,0]);for(const x of[-1.12,1.12])pillow(s,[x,2.35,-.45],[0,0,x*.06],'#c9d0ff',1.22);
 const f=(x,z)=>.42+.36*(Math.exp(-(((x+1.12)/.62)**2))+Math.exp(-(((x-1.12)/.62)**2)));const[c,d]=facet(cloth(8,5,30,18,f,8),'#33498f',.07,9);add(s,c,d,[0,-1.72,.12],[Math.PI/2,0,0]);const[e,g]=facet(cloth(8,.6,30,3,(x,z)=>f(x,z)+.09,2),'#aab4f0',.04,5);add(s,e,g,[0,.62,.12],[Math.PI/2,0,0]);return{s}}
// ---------- a universe that doesn't exist ----------
export function space(){const s=new T3.Scene();s.background=new T3.Color('#1a0f3d');s.add(new T3.HemisphereLight('#c7a8ff','#40206e',1.0));sun(s,'#ffe0f0',2.0,[-4,6,8]);pt(s,'#ff5fb0',30,[3.5,1,2]);pt(s,'#49d8ff',26,[-3.5,3,1]);const st=stars(s,420);
 const pl=[];for(const[x,y,z,r,c,ring]of[[-3.2,5.6,-6,1.5,'#ff7f9f',1],[3.4,-1.8,-5,1.9,'#5fd0c4',0],[3.1,6.2,-9,1.0,'#ffd166',0]]){const[g,m]=facet(new T3.IcosahedronGeometry(r,2),c,.12,r*9|0);const p=add(s,g,m,[x,y,z]);p.castShadow=false;pl.push(p);if(ring){const q=add(s,new T3.TorusGeometry(r*1.65,.13,4,30),F('#ffe3a8'),[x,y,z],[1.25,.3,0],[1,1,.25]);q.castShadow=false}}
 const hz=[];for(let i=0;i<9;i++){const h=add(s,new T3.OctahedronGeometry(.14,0),F('#ff5a7a',{emissive:'#ff2a5a',emissiveIntensity:.8}));hz.push(h)}
 const card=sign(2.9,.75,[['UNIVERS INEXISTENT',.5,.53,46,'#fff']],{bg:'#e8303f',round:26,line:'#fff'});card.position.set(0,4.75,-.2);s.add(card);return{s,tick(t){pl.forEach((p,i)=>p.rotation.y=t*(.2+.1*i));st.rotation.z=t*.01;card.rotation.z=.05*Math.sin(t*2);hz.forEach((h,i)=>{const u=(t*.35+i/9)%1;h.position.set(Math.sin(i*2.4+t)*.9,1.2+u*3.6,-.9+.2*Math.cos(i));h.scale.setScalar(Math.sin(Math.PI*u)*1.2+.01);h.rotation.y=t*2+i})}}}
// ---------- alone for ever ----------
export function dark(){const s=new T3.Scene();s.background=new T3.Color('#07060c');s.add(new T3.HemisphereLight('#6a78b8','#0a0812',.22));const l=new T3.SpotLight('#ffeec4',240,18,.36,.55,1.7);l.position.set(.6,9.2,6.2);l.target.position.set(0,.6,.2);l.castShadow=true;l.shadow.mapSize.set(1024,1024);s.add(l,l.target);
 add(s,new T3.CircleGeometry(14,24),F('#4a4460'),[0,-1.16,0],[-Math.PI/2,0,0]);const c=add(s,new T3.ConeGeometry(3.3,11,24,1,true),new T3.MeshBasicMaterial({color:'#ffeec4',transparent:true,opacity:.035,side:2,depthWrite:false}),[0,4.3,.6]);c.castShadow=c.receiveShadow=false;
 const w=F('#8a5a40');add(s,bx(1.2,.12,1.1),w,[0,-.2,.25]);add(s,bx(1.2,1.5,.12),w,[0,.6,-.32]);for(const x of[-.5,.5])for(const z of[-.2,.7])add(s,bx(.12,1,.12),w,[x,-.7,z]);
 const web=sign(1.5,1.5,[],{bg:'none'});web.material.map=tex(256,256,g=>{g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*250,Math.sin(a)*250);g.stroke()}for(let k=1;k<6;k++){g.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI/2,r=k*44;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.stroke()}});web.position.set(1.0,2.15,-.25);web.rotation.z=.2;s.add(web);
 const sp=new T3.Group();s.add(sp);const bk=F('#2a2233');add(sp,new T3.IcosahedronGeometry(.13,1),bk);add(sp,new T3.IcosahedronGeometry(.08,0),bk,[0,-.15,.02]);for(const q of[-1,1])for(let i=0;i<4;i++)add(sp,bx(.22,.02,.02),bk,[q*.17,.05-.05*i,0],[0,0,q*(.6-.4*i)]);add(sp,bx(.012,8,.012),new T3.MeshBasicMaterial({color:'#aaa'}),[0,4.1,0]);
 const r=rng(8),du=[];for(let i=0;i<26;i++){const d=add(s,new T3.TetrahedronGeometry(.025),new T3.MeshBasicMaterial({color:'#ffeec4'}));d.u=[(r()-.5)*3,r()*6,(r()-.5)*2+.6];d.castShadow=false;du.push(d)}
 return{s,tick(t){sp.position.set(1.15,3.0-.5*Math.sin(t*1.2),.35);du.forEach((d,i)=>d.position.set(d.u[0]+.2*Math.sin(t+i),(d.u[1]-t*.25+60)%6-1,d.u[2]))}}}
// ---------- love court ----------
export function court(){const s=new T3.Scene();s.background=new T3.Color('#4a2a22');s.add(new T3.HemisphereLight('#ffe6c4','#5a3424',.95));sun(s,'#ffe0b0',2.3,[-5,9,9],[0,2,0],8);pt(s,'#ff9a5a',22,[4,5,1]);
 for(let i=-5;i<=5;i++)add(s,bx(1.12,9,.2),F(i%2?'#7b4a32':'#855339'),[i*1.15,3,-2.6]);add(s,bx(14,.3,.4),F('#a86f45'),[0,5.6,-2.45]);add(s,new T3.PlaneGeometry(16,14,8,8),F('#6d3f2e'),[0,-1.4,4],[-Math.PI/2,0,0]);
 const d=F('#99613c'),d2=F('#b57a4a');add(s,bx(4.6,2.7,1.1),d,[0,1.0,.1]);add(s,bx(5,.22,1.5),d2,[0,2.42,.15]);for(const x of[-1.5,0,1.5])add(s,bx(1.2,1.7,.1),d2,[x,1.05,.68]);
 const sg=sign(3.7,.72,[['TRIBUNALUL IUBIRII',.5,.54,50,'#ffe9b0']],{bg:'#5a1f2b',round:14,line:'#ffd166'});sg.position.set(0,6.4,-2.2);s.add(sg);
 for(const x of[-2.1,2.1]){add(s,bx(.09,1.5,.09),F('#ffd166'),[x*.8,4.75,-2.2]);add(s,bx(1.2,.07,.07),F('#ffd166'),[x*.8,5.35,-2.2],[0,0,x*.07]);for(const q of[-.55,.55])add(s,new T3.CylinderGeometry(.27,.12,.14,8),F('#ffd166'),[x*.8+q,4.9+q*x*.07,-2.2])}
 const gv=new T3.Group();s.add(gv);add(gv,new T3.CylinderGeometry(.045,.055,.85,6),d,[0,.42,0]);add(gv,new T3.CylinderGeometry(.17,.17,.5,8),d2,[0,.88,0],[0,0,Math.PI/2]);add(s,new T3.CylinderGeometry(.32,.36,.12,9),d,[1.0,2.58,.5]);
 // dock
 const dk=new T3.Group();s.add(dk);dk.position.set(0,0,5.2);add(dk,bx(2.5,1.25,.16),d2,[0,.0,.75]);for(let i=-3;i<=3;i++)add(dk,new T3.CylinderGeometry(.045,.045,1.9,6),F('#d9d2c8',{metalness:.3}),[i*.36,1.5,.75]);add(dk,bx(2.7,.14,.26),d,[0,.66,.75]);const pl=sign(1.4,.42,[['ACUZAT',.5,.55,110,'#fff']],{bg:'#e8303f',round:18,line:'#fff'});pl.position.set(0,.05,.85);dk.add(pl);for(let i=-3;i<=3;i++)dk.children[1+i+3].visible=Math.abs(i)>1;
 return{s,gv,dk}}
// ---------- who is Sarah? ----------
export function board(){const s=new T3.Scene();s.background=new T3.Color('#2a2036');s.add(new T3.HemisphereLight('#ffe6c4','#3a2540',.8));sun(s,'#ffe0b0',2.0,[-3,5,8],[0,2,0],6);const[a,b]=facet(new T3.PlaneGeometry(9,11,14,16),'#c08a55',.06,3);add(s,a,b,[0,2,0]);
 const card=(x,y,w,h,r,t,o)=>{const g=new T3.Group();s.add(g);g.position.set(x,y,.09);g.rotation.z=r;const p=sign(w,h,t,{lit:1,...o});p.castShadow=true;g.add(p);add(g,new T3.IcosahedronGeometry(.09,1),F('#e8303f'),[0,h*.44,.07]);return g};
 card(0,2.35,2.5,3.3,-.03,[['CĂUTATĂ',.5,.1,82,'#a01c28'],['?',.5,.47,330,'#2b1c4f'],['SARAH',.5,.82,92,'#1c1216'],['(nu există)',.5,.93,40,'#1c1216']],{bg:'#fff0cf'});
 const q=[[-1.75,4.55,'NAȘTERE?',.09],[1.75,4.6,'ADRESĂ?',-.08],[-1.8,.3,'POZĂ?',-.08],[1.8,.25,'CINE?!',.1]];for(const[x,y,t,r]of q)card(x,y,1.35,1.15,r,[[t,.5,.8,78,'#1c1216'],['?',.5,.36,200,'#8f7bea']],{bg:'#ffffff'});
 for(const[x,y]of q){const a=V(x,y+.5,.2),b=V(0,3.8,.2),m=add(s,bx(.035,a.distanceTo(b),.035),F('#e8303f'));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}return{s}}

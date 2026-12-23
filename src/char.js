import * as THREE from 'three';
import {V,cl,ss,rng,tex,knit,M,mesh,box,ball,limbGeo,ik} from './kit.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const N=2.5,HS=[1,.95,.94];
const pn=(x,y,z)=>Math.pow(Math.abs(x)**N+Math.abs(y)**N+Math.abs(z)**N,-1/N);
export const faceZ=(x,y)=>HS[2]*Math.pow(Math.max(.02,1-Math.abs(x/HS[0])**N-Math.abs(y/HS[1])**N),1/N);
function headGeo(f){const g=new THREE.SphereGeometry(1,128,96),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=pn(x,y,z)*(f?f(x,y,z):1);p.setXYZ(i,x*k*HS[0],y*k*HS[1],z*k*HS[2])}g.computeVertexNormals();return g}
function strip(mat,n=28){const g=new THREE.BufferGeometry(),K=6;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*(K+1)*3),3));const idx=[];for(let i=0;i<n;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;idx.push(a,b,a+1,a+1,b,b+1)}g.setIndex(idx);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;
 m.set=(up,lo,w,cx,off)=>{const p=g.attributes.position;for(let i=0;i<=n;i++){const u=-Math.cos(i/n*Math.PI),x=cx+u*w;for(let k=0;k<=K;k++){const y=lo(u)+(up(u)-lo(u))*k/K;p.setXYZ(i*(K+1)+k,x,y,faceZ(x,y)+off)}}p.needsUpdate=true};return m}
export function makeChar(o){
 const root=new THREE.Group(),torso=new THREE.Group(),head=new THREE.Group();root.add(torso);torso.add(head);head.position.set(0,2.36,.06);
 const skin=M(o.skin,{roughness:.55}),hair=M(o.hair,{roughness:o.kind==='bob'?.5:.72}),kn=knit(9,9);
 const top=M(o.stripes?'#fff':o.top,{roughness:.92,bumpMap:kn,bumpScale:1.6,map:o.stripes?tex(8,256,(g,w,h)=>{g.fillStyle=o.top;g.fillRect(0,0,w,h);g.fillStyle=o.stripes;for(let i=0;i<5;i++)g.fillRect(0,i*51+14,w,20)}):null});
 const arm=M(o.stripes?'#fff':o.top,{roughness:.92,bumpMap:knit(5,9),bumpScale:1.6,map:o.stripes?tex(8,256,(g,w,h)=>{g.fillStyle=o.top;g.fillRect(0,0,w,h);g.fillStyle=o.stripes;for(let i=0;i<5;i++)g.fillRect(0,i*51+20,w,20)}):null});
 const plain=M(o.top,{roughness:.92,bumpMap:knit(14,3),bumpScale:1.5}),pants=M(o.pants,{roughness:.85}),sock=M(o.sock,{roughness:.95});
 // torso
 const tg=new RoundedBoxGeometry(1.5,1.66,1.02,10,.4),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const y=tp.getY(i),k=1.05-.17*ss(-.5,.8,y);tp.setX(i,tp.getX(i)*k);tp.setZ(i,tp.getZ(i)*(k+.04*Math.cos(y*2)))}tg.computeVertexNormals();torso.add(mesh(tg,top,[0,.8,0]));
 torso.add(mesh(new THREE.TorusGeometry(.4,.13,16,48),plain,[0,1.56,.04],[Math.PI/2,0,0]));torso.add(mesh(new THREE.TorusGeometry(.62,.1,12,48),plain,[0,.06,0],[Math.PI/2,0,0]));
 const legs=new THREE.Group();root.add(legs);
 // legs
 for(const s of[-1,1]){const kx=s*(o.kneeW||.42);legs.add(mesh(limbGeo([V(s*.36,.3,-.1),V(s*.38,.34,.75),V(kx,.27,1.28),V(kx,-.3,1.45),V(kx,-1.2,1.42)],u=>.335-.06*u,34,24),pants));
  legs.add(mesh(limbGeo([V(kx,-1.05,1.42),V(kx,-1.25,1.42),V(kx,-1.4,1.42)],u=>.25,8,20),sock));const f=box(.5,.36,.88,.18,o.slip?M(o.slip,{roughness:.95}):sock,[kx,-1.47,1.62]);legs.add(f)}
 const stand=new THREE.Group();stand.visible=false;root.add(stand);for(const s of[-1,1])stand.add(mesh(limbGeo([V(s*.36,.35,0),V(s*.38,-.8,.03),V(s*.38,-1.95,0)],u=>.35-.07*u,24,24),pants),box(.52,.36,.9,.18,o.slip?M(o.slip,{roughness:.95}):sock,[s*.38,-2.02,.18]));
 // head
 const hairG=new THREE.Group(),baldG=new THREE.Group(),hats={};head.add(hairG,baldG);baldG.visible=false;
 head.add(mesh(headGeo(),skin));
 for(const s of[-1,1])head.add(ball(.17,skin,[s*.98,-.1,-.02],[.6,1,.9]));
 const noseM=M(o.nose,{roughness:.5}),n0=noseM.color.clone();head.add(ball(.115,noseM,[0,-.13,faceZ(0,-.13)+.03],[1.1,.9,.9]));
 if(o.kind==='bob'){
  const g=headGeo((x,y,z)=>{const ang=Math.abs(Math.atan2(x,z)),fr=.53+.04*Math.cos(x*4.5+.7);const inF=ss(-.02,.05,fr-y)*ss(-.02,.09,1.03-ang+.12*ss(.1,-.7,y));const gr=.012*Math.sin(Math.atan2(x,z)*26+y*2);let k=1.13+gr+.05*ss(.2,-.7,y);return k*(1-inF)+.9*inF});
  const p=g.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i),x=p.getX(i),z=p.getZ(i);if(y<-.78){const q=ss(-.78,-1.2,y);p.setY(i,-.78+(y+.78)*.35)}}g.computeVertexNormals();head.add(mesh(g,hair));
  head.add(mesh(new THREE.TorusGeometry(.1,.028,12,32),M('#ffc94d',{metalness:.7,roughness:.25}),[-1.0,-.42,.42],[0,.7,0]),mesh(new THREE.TorusGeometry(.1,.028,12,32),M('#ffc94d',{metalness:.7,roughness:.25}),[1.0,-.42,.42],[0,-.7,0]));
  const clip=box(.34,.09,.07,.035,M('#ffd95e',{roughness:.3}),[.62,.66,.86],[-.45,.5,.25]);head.add(clip);
  for(const[x,y]of[[-.42,-.2],[-.52,-.12],[-.34,-.1],[.42,-.2],[.52,-.12],[.34,-.1]])head.add(ball(.02,M('#d9885f'),[x,y,faceZ(x,y)],[1,1,.35]));
 }else{
  hairG.add(mesh(headGeo((x,y,z)=>{const a=Math.abs(Math.atan2(x,z));const inF=ss(-.02,.08,.62-y)*ss(-.05,.1,1.3-a);const low=ss(-.35,-.55,y);return 1.05*(1-Math.max(inF,low))+.9*Math.max(inF,low)}),hair));
  const r=rng(11),n=150;for(let i=0;i<n;i++){const y=1-i/n*1.35,a=i*2.39996,q=Math.sqrt(Math.max(0,1-y*y)),x=Math.sin(a)*q,z=Math.cos(a)*q;if(z>.0&&y<.66&&Math.abs(x)<.93)continue;if(y<-.3)continue;const k=pn(x,y,z)*(1.07+r()*.07);const b=ball(.17+r()*.075,hair,[x*k,y*k*.98,z*k*.96]);hairG.add(b)}
  for(const s of[-1,1])head.add(mesh(new THREE.TorusGeometry(.3,.032,14,56),M('#2b211d',{roughness:.25}),[s*.37,.1,faceZ(.37,.1)+.12],[0,s*.16,0]));
  head.add(mesh(new THREE.TorusGeometry(.085,.028,10,24,Math.PI),M('#2b211d',{roughness:.25}),[0,.12,faceZ(0,.1)+.15]));
  for(const s of[-1,1])head.add(mesh(limbGeo([V(s*.66,.13,.98),V(s*.92,.1,.62),V(s*1.03,.05,.05)],u=>.025,12,10),M('#2b211d',{roughness:.25})));
 }
 // barely anything left: a hint of stubble, a shine and one brave curl
 if(o.kind!=='bob'){const st=headGeo((x,y,z)=>{const a=Math.abs(Math.atan2(x,z)),f=ss(-.03,.03,.6+.1*Math.cos(x*3)-y)*ss(-.05,.05,1.25-a),l=ss(-.15,-.22,y);return 1.008*(1-Math.max(f,l))+.9*Math.max(f,l)});baldG.add(mesh(st,M('#9a6644',{roughness:.6})));
  baldG.add(mesh(limbGeo([V(.02,.93,.12),V(.05,1.05,.12),V(-.03,1.15,.16),V(-.09,1.07,.2),V(-.02,1.03,.2)],u=>.032-.018*u,26,10),hair));
  const sh=ball(.17,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.75}),[-.4,.76,.52],[1.1,.32,.25]);sh.rotation.set(-.75,-.35,.28);sh.castShadow=false;baldG.add(sh)}
 // hats
 {const g=new THREE.Group(),red=M('#d62839',{roughness:.85}),wh=M('#fffaf2',{roughness:1});const c=mesh(limbGeo([V(0,.62,0),V(0,1.05,-.03),V(.08,1.45,-.05),V(.42,1.68,0),V(.85,1.5,.08)],u=>.98*Math.pow(1-u,.75)+.06,40,36),red);g.add(c);const br=mesh(new THREE.TorusGeometry(.98,.17,18,60),wh,[0,.68,0],[Math.PI/2,0,0]);g.add(br,ball(.2,wh,[.9,1.45,.09]));g.visible=false;head.add(g);hats.santa=g;
  const a=new THREE.Group(),bn=M('#8a5a35',{roughness:.8});for(const s of[-1,1]){a.add(mesh(limbGeo([V(s*.42,.95,.1),V(s*.6,1.4,.1),V(s*.95,1.75,.08)],()=>.075,20,12),bn),mesh(limbGeo([V(s*.6,1.38,.1),V(s*.45,1.62,.12),V(s*.48,1.85,.12)],()=>.06,16,12),bn),mesh(limbGeo([V(s*.75,1.57,.1),V(s*1.05,1.52,.12),V(s*1.2,1.62,.12)],()=>.055,16,12),bn))}a.visible=false;head.add(a);hats.antlers=a}
 // eyes
 const eyes=[],brows=[],white=M('#fffaf2',{roughness:.2}),blk=M('#17100e',{roughness:.12}),lidM=M(o.lid,{roughness:.6}),glint=new THREE.MeshBasicMaterial({color:'#fff'});
 for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.36,.08,faceZ(.36,.08)-.1);e.rotation.y=s*.14;e.scale.set(1,1.14,1);head.add(e);e.add(mesh(new THREE.SphereGeometry(.215,40,30),white));e.children[0].castShadow=false;
  const g=new THREE.Group();e.add(g);const pu=mesh(new THREE.SphereGeometry(.2175,32,16,0,Math.PI*2,0,.56),blk,[0,0,0],[Math.PI/2,0,0]);pu.castShadow=false;g.add(pu);
  const gl=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),glint);gl.position.set(-.04,.07,.206);e.add(gl);
  const up=mesh(new THREE.SphereGeometry(.232,40,18,0,Math.PI*2,0,Math.PI/2),lidM),lo=mesh(new THREE.SphereGeometry(.229,40,18,0,Math.PI*2,0,Math.PI/2),lidM);up.castShadow=lo.castShadow=false;e.add(up,lo);eyes.push({g,up,lo,gl,s});
  const b=mesh(new THREE.CapsuleGeometry(.052,.27,8,16),M(o.brow,{roughness:.7}));head.add(b);brows.push({b,s})}
 const mouthM=new THREE.MeshBasicMaterial({color:'#4a1517',side:2}),tongueM=new THREE.MeshBasicMaterial({color:'#e0666a',side:2}),teethM=new THREE.MeshBasicMaterial({color:'#fff6ec',side:2});const mo=strip(mouthM),to=strip(tongueM),te=strip(teethM);head.add(mo,to,te);
 // disguise
 const mou=new THREE.Group();for(const s of[-1,1])mou.add(mesh(limbGeo([V(0,.03,0),V(s*.16,.05,.03),V(s*.33,-.03,0),V(s*.47,.09,-.07)],u=>.012+.085*Math.pow(Math.sin(Math.PI*(.18+.8*u)),.9),22,14),M('#17100e',{roughness:.45})));mou.position.set(0,-.29,faceZ(0,-.29)+.06);mou.visible=false;head.add(mou);
 const tie=new THREE.Group();for(const s of[-1,1]){const q=mesh(new THREE.ConeGeometry(.2,.36,20),M('#7a2140',{roughness:.5}),[s*.19,0,0],[0,0,s*Math.PI/2]);q.scale.z=.45;tie.add(q)}tie.add(ball(.09,M('#5d1730'),[0,0,.03]));tie.position.set(0,1.42,.62);tie.visible=false;torso.add(tie);
 // arms
 const arms=[-1,1].map(s=>{const a=mesh(new THREE.BufferGeometry(),arm);a.frustumCulled=false;torso.add(a);const h=new THREE.Group();h.add(ball(.215,skin,[0,0,0],[1,1.05,.85]));const th=ball(.09,skin,[-s*.17,.09,.06],[1,1.4,1]);h.add(th);const cuff=mesh(new THREE.TorusGeometry(.175,.075,12,28),plain);torso.add(h,cuff);return{s,a,h,cuff}});
 const c0=skin.color.clone(),l0=lidM.color.clone(),cR=new THREE.Color('#ee4a34'),lR=new THREE.Color('#c9321f');
 return{root,torso,head,legs,stand,mou,tie,hairG,baldG,hats,pose(p){const rg=cl(p.rage||0);skin.color.copy(c0).lerp(cR,.8*rg);lidM.color.copy(l0).lerp(lR,.8*rg);noseM.color.copy(n0).lerp(lR,.8*rg);
  torso.rotation.set(p.leanX,p.twist,p.leanZ);torso.scale.set(1-.012*p.br,1+.012*p.br,1+.02*p.br);
  head.rotation.set(p.pitch,p.yaw,p.roll,'YXZ');head.position.set(0,2.36+p.hy,.06+p.hz);
  for(const e of eyes){e.g.rotation.set(-p.gy,p.gx,0);const L=cl(Math.max(p.lid,p.blink));e.up.rotation.set(-.75+1.62*L,0,0);e.lo.rotation.set(Math.PI+.62-.45*p.squint-.1*p.blink,0,0);e.gl.visible=L<.75}
  for(const{b,s}of brows){const y=.435+p.by+(s<0?p.bl:p.br2);const x=s*.37;b.position.set(x,y,faceZ(x,y)+(o.kind==='bob'?.09+.1*ss(.45,.56,y):.07));b.rotation.set(0,s*.3,Math.PI/2-s*p.ba,'YXZ')}
  const op=p.open,w=(.21+.05*p.wide)*(1-.28*op*(1-p.wide*.5)),c=-p.curve*.1,mx=p.mx*.12,my=-.43;const rr=u=>Math.sqrt(Math.max(0,1-u*u));
  const mid=u=>my+c*(u*u-.45),up=u=>mid(u)+(.022+.05*op)*rr(u),lo=u=>mid(u)-(.022+.2*op)*rr(u);mo.set(up,lo,w,mx,.012);
  to.visible=te.visible=op>.22;if(to.visible){to.set(u=>Math.max(lo(u*.7)+.004,lo(u*.7)+.085*op*rr(u)),u=>lo(u*.7)+.012,w*.7,mx,.017);te.set(u=>up(u*.78)-.012,u=>up(u*.78)-.012-.045*op,w*.78,mx,.017)}
  for(const A of arms){const T=A.s<0?p.L:p.R;const S=V(A.s*.66,1.2,.02);const[e,h]=ik(S,V(...T),.78,.76,V(A.s*.9,-.8,-.25));A.a.geometry.dispose();const wr=h.clone().lerp(e,.2);A.a.geometry=limbGeo([V(A.s*.42,1.22,0),S,S.clone().lerp(e,.55),e,e.clone().lerp(wr,.6),wr],u=>.265-.075*u,30,20);A.h.position.copy(h);const d=h.clone().sub(e).normalize();A.h.quaternion.setFromUnitVectors(V(0,1,0),d);A.cuff.position.copy(wr);A.cuff.quaternion.setFromUnitVectors(V(0,0,1),d)}
 }}}

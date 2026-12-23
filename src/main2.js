import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {V,cl,ss,rng} from './kit.js';import {makeChar,faceZ} from './char.js';import {envFor,livingRoom,ice,kitchen,bowl,barRoom,barBack,doorSet,potatoSet,phoneSet,bubble,PIC7} from './sets.js';
import T1 from '../eps/ep1/timeline.json';import T2 from '../eps/ep2/timeline.json';import T3 from '../eps/ep3/timeline.json';import T4 from '../eps/ep4/timeline.json';import T5 from '../eps/ep5/timeline.json';import T6 from '../eps/ep6/timeline.json';import T5ro from '../eps/ep5_ro/timeline.json';import T7ro from '../eps/ep7_ro/timeline.json';import T6ro from '../eps/ep6_ro/timeline.json';import {direct} from './direct.js';
const EPQ=new URLSearchParams(location.search).get('ep')||'1',EP=parseInt(EPQ),TL={'5_ro':T5ro,'6_ro':T6ro,'7_ro':T7ro}[EPQ]||[T1,T2,T3,T4,T5,T6][EP-1];
const W=1080,H=1920,FPS=30;
// ---------- acting ----------
const base={rage:0,leanX:0,twist:0,leanZ:0,yaw:0,pitch:0,roll:0,hy:0,hz:0,gx:0,gy:0,lid:.2,squint:0,by:0,bl:0,br2:0,ba:0,curve:0,mx:0,L:[-.42,.5,1.0],R:[.42,.5,1.0]};
const {J,T,eats,C,hit,gas}=direct(TL,EP);
const E=(x)=>x<=0?0:x>=1?1:1-Math.pow(1-x,3)*(1+0);
const back=x=>x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
function track(keys,t){const o={};for(const k in base)o[k]=Array.isArray(base[k])?[...base[k]]:base[k];for(const[tk,v]of keys){if(t<tk&&tk>0)break;for(const k in v){const d=k==='gx'||k==='gy'?.1:k==='L'||k==='R'?.42:k==='lid'||k[0]==='b'?.18:.36;const e=tk===0?1:(k==='L'||k==='R'||k==='yaw')?back((t-tk)/d):E((t-tk)/d);if(Array.isArray(v[k]))for(let i=0;i<3;i++)o[k][i]+=(v[k][i]-o[k][i])*e;else o[k]+=(v[k]-o[k])*e}}return o}
const blinks=s=>{const r=rng(s),a=[];let t=1.1+r();while(t<60){a.push(t);t+=1.6+r()*2.6}return a};const BL={J:blinks(5),T:blinks(23)};
function speech(w,t){for(const l of TL.lines){if((l.w!==w&&!(w==='T'&&l.w==='X'))||t<l.s-.03||t>l.e+.06)continue;const at=x=>l.env[Math.round(cl(x,0,l.env.length-1))]||0;const k=(t-l.s)*FPS;const e=(at(k)*2+at(k+1)+at(k-1))/4;let wide=0;for(const[q,a,b]of l.words)if(t>=a&&t<=b){const c=q[Math.min(q.length-1,Math.floor((t-a)/(b-a+.001)*q.length))].toLowerCase();wide='ouw'.includes(c)?-1.2:'eiy'.includes(c)?.8:0;if('mbp'.includes(c))return{open:e*1.2,wide:0,e}}return{open:cl(Math.pow(e/.17,.8)*.95),wide,e}}return{open:0,wide:0,e:0}}
function perform(ch,w,t){const p=track(w==='J'?J:T,t),s=speech(w,t),o=w==='J'?0:1.7;p.br=Math.sin(t*1.9+o);p.open=s.open;p.wide=s.wide;p.blink=0;for(const b of BL[w]){const d=Math.abs(t-b);if(d<.1)p.blink=1-ss(.02,.1,d)}
 p.pitch+=.012*Math.sin(t*1.3+o)-.22*s.e;p.roll+=.012*Math.sin(t*.9+o*2);p.yaw+=.015*Math.sin(t*.7+o);p.hy+=.012*Math.sin(t*1.9+o)+.12*s.e;
 if(w==='J'){const q=p.rage;p.open=Math.min(1.45,p.open*(1+.55*q));p.wide+=.9*q;const sh=q*(.25+s.e*5);p.yaw+=.012*sh*Math.sin(t*71);p.roll+=.014*sh*Math.sin(t*83+1);p.hy+=.02*sh*Math.sin(t*64);
  if(s.e>.02){const b=Math.abs(Math.sin(t*10))*.34*q*Math.min(1,s.e*8);p.L[1]+=b;p.R[1]+=b}}
 if(w==='T'&&hit){const u=t-hit;if(u>0){const k=Math.exp(-u*5);p.leanZ-=.34*k*Math.min(1,u*18);p.roll-=.4*k*Math.min(1,u*18)}}
 if(w==='T')for(const e of eats){const u=t-e;if(u>0&&u<1.0){const a=ss(0,.1,u)*(1-ss(.2,.32,u)),m=ss(.2,.42,u)*(1-ss(.62,.98,u));const mix=(q,k)=>{for(let i=0;i<3;i++)p.R[i]+=(q[i]-p.R[i])*k};mix([.25,.82,1.0],Math.max(a,ss(.62,.7,u)*0));mix([.12,1.72,1.24],m);p.open=Math.max(p.open,.55*ss(.28,.4,u)*(1-ss(.5,.6,u)))}if(u>.62&&u<1.7&&s.open<.1){p.open=.1+.1*Math.sin(u*17);p.mx=.5*Math.sin(u*8.5)*(1-ss(1.6,2,u));p.curve*=.4}}
 ch.pose(p)}
window.SHOTS=C.map(c=>c[0]);window.DUR=TL.dur;
// ---------- render ----------
let r,comp,sets={},cam,out,ctx,rp,ao,june,theo;
window.init=async(aoOn=true)=>{for(const[w,f]of[['800','Poppins-ExtraBold'],['700','Poppins-Bold']]){const q=new FontFace('Poppins',`url(fonts/${f}.ttf)`,{weight:w});await q.load();document.fonts.add(q)}
 r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
 const env=envFor(r);sets.L=EP===3?barRoom(env):livingRoom(env,EP===2,EP===5);if(EP===3)sets.P=barBack(env);if(EP===4){sets.D=doorSet(env);sets.O={s:potatoSet(env)};sets.H={s:phoneSet(env)}};sets.I=ice(env);sets.K=kitchen(env);
 june=makeChar({kind:'bob',skin:'#f3bd9c',lid:'#e39c86',nose:'#ea9f84',brow:'#6e2413',hair:'#b8431f',top:'#a78be0',pants:'#3c4170',sock:'#ff9fb0',kneeW:.36});june.root.position.set(-1.27,0,.3);
 theo=makeChar({kind:'curls',skin:'#c98a5e',lid:'#ad6f49',nose:'#b87449',brow:'#22130f',hair:'#2f1d18',top:'#fbeeda',stripes:'#d8492f',pants:'#4c6b52',sock:'#fbeeda',slip:'#7a5bb5',kneeW:.46});theo.root.position.set(1.27,0,.3);
 const b=bowl();b.position.set(0,.33,1.0);theo.torso.add(b);sets.L.add(june.root,theo.root);if(EP===3){b.visible=june.legs.visible=theo.legs.visible=false;theo.tie.visible=true}
 if(EP===4){b.visible=false;theo.hairG.visible=false;theo.baldG.visible=true}if(EP===5){june.hats.antlers.visible=theo.hats.santa.visible=true;for(const c of theo.hairG.children)if(c.position.y>.42)c.visible=false}
 if(EP===6||EP===7){sets.L.bub=EP===7?bubble(PIC7):bubble();sets.L.add(sets.L.bub)}
 fxInit(b);
 cam=new THREE.PerspectiveCamera(28,W/H,2,90);const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});comp=new EffectComposer(r,rt);rp=new RenderPass(sets.L,cam);comp.addPass(rp);
 if(aoOn){ao=new GTAOPass(sets.L,cam,W/2,H/2);ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.5,scale:1.1,samples:8});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:8});ao.blendIntensity=.85;comp.addPass(ao);comp.setSize(W,H);ao.setSize(W/2,H/2)}
 comp.addPass(new OutputPass());out=document.createElement('canvas');out.width=W;out.height=H;ctx=out.getContext('2d')};
window.draw=(f,q=.95)=>{const t=f/FPS;let i=C.findLastIndex(c=>c[0]<=t+1e-4);const c=C[i],end=(C[i+1]||[TL.dur])[0],u=cl((t-c[0])/(end-c[0]));const e=c[7]?ss(0,.35,u):u;const L=(a,b)=>a.map((v,k)=>v+(b[k]-v)*e);
 const sc=c[1]==='I'?sets.I.s:'POH'.includes(c[1])?sets[c[1]].s:sets[c[1]];cam.fov=c[6];cam.position.set(...L(c[2],c[4]));cam.position.x+=.05*Math.sin(t*.9);cam.position.y+=.04*Math.sin(t*1.2+1);{const q=track(J,t).rage*speech('J',t).e;cam.position.x+=.55*q*Math.sin(t*57);cam.position.y+=.55*q*Math.sin(t*67+2)}if(EP===7&&t>hit){const k=.16*(1-ss(1,1.7,t-hit));cam.position.x+=k*Math.sin(t*61);cam.position.y+=k*Math.sin(t*73+1)}cam.lookAt(...L(c[3],c[5]));cam.updateProjectionMatrix();
 if(c[1]==='L'){perform(june,'J',t);perform(theo,'T',t);fx(t)}
 if(c[1]==='I'){sets.I.s.snow(t);const x=t-c[0];if(!c[8]){const d=ss(.35,.7,x);sets.I.p.pose({nod:.32*d,look:-.15+.1*Math.sin(x*3),flap:.12*d+.05*Math.sin(x*6),tilt:.05*Math.sin(x*4),blink:x>1.05&&x<1.17?1:0})}
  else{const l=back((x-.25)/.4);const b=.5-.5*Math.cos(Math.max(0,x-.8)*Math.PI*2/.55);sets.I.p.pose({lift:.95*l,bend:x>.8?b*.9:0,flap:.25*l+.35*(x>.8?b:0),tilt:.03*Math.sin(x*5),blink:x>.6&&x<.72?1:0})}}
 if(c[1]==='K')sets.K.pose(t);
 if(EP===3&&c[1]==='L')barFx(t,c);
 if(EP===4){const D=c[1]==='D',x=t-c[0];const S=D?sets.D:sets.L;if(theo.root.parent!==S)S.add(theo.root);if(D){perform(theo,'T',t);const o=ss(.35,.85,x),w=ss(.8,1.5,x);S.door.rotation.y=-1.95*back(cl((x-.35)/.6));theo.root.visible=x>.35;theo.root.position.set(0,.55+.09*Math.abs(Math.sin(w*9)),-3+3.6*w);theo.legs.visible=false;theo.stand.visible=true;for(const r of S.rays){r.rotation.z+=0;r.children[0].material.opacity=.42*o}S.rays.forEach((r,i)=>r.rotation.z=i/12*Math.PI*2+t*.35)}else{theo.stand.visible=false;theo.root.visible=theo.legs.visible=true;theo.root.position.set(1.27,0,.3)}
  if(c[1]==='O'){const P=sets.O.s.P;P.rotation.set(0,.35*Math.sin(x*2.2),.05*Math.sin(x*3));P.scale.setScalar(.8+.2*back(cl(x/.35)))}
  if(c[1]==='H'){const P=sets.H.s.P;const k=back(cl(x/.4));P.position.y=-7*(1-k);P.rotation.set(-.04,-.16+.12*Math.sin(x*1.5),.05);sets.H.s.heart.scale.setScalar(.75*(1+.1*Math.sin(x*9)))}}
 if(EP===6||EP===7){const B=sets.L.bub,X=TL.lines.filter(l=>l.w==='X'),i=X.findIndex(l=>t>=l.s-.2&&t<l.e+.35);B.visible=i>=0;if(i>=0){const l=X[i],x=t-l.s+.2,o=1-ss(.2,.35,t-l.e);B.position.set(1.42,5.0+.05*Math.sin(t*2),.7);B.dots.forEach((d,k)=>d.scale.set(1,1,.45).multiplyScalar(Math.max(.001,back(cl((x-k*.07)/.22))*o)));B.cl.scale.setScalar(Math.max(.001,back(cl((x-.14)/.32))*o));B.pics.forEach((p,k)=>p.visible=k===i);B.cl.rotation.z=.03*Math.sin(t*2.4)}}
 if(EP===5){const S=sets.L;S.lts.forEach(b=>b.material.color.setScalar(1)&&b.material.color.set(Math.sin(t*5+b.u*1.7)>-.2?(b.u%3?'#ffe08a':'#ff9aa8'):'#8a5a2a'));const g=S.gift,yl0=(g.position.x=c[10]?.75:0),yl=speech('J',t).e;g.rotation.set(-.05,.12*Math.sin(t*.8),.012*Math.sin(t*2)+.25*yl*Math.sin(t*40));S.tree.rotation.z=.12*yl*Math.sin(t*34)}
 if(c[1]==='P'){const e=speech('B',t),x=t-c[0];sets.P.p.pose({talk:Math.min(1,e.open*1.1),lid:.42,nod:.05-.5*e.e+.05*Math.sin(x*2),look:-.12+.22*ss(.35,.7,x),tilt:.02*Math.sin(x*3),flap:.1,blink:x>.25&&x<.37?1:0});sets.P.p.fl[0].q.rotation.set(-.9,0,-.25+.06*Math.sin(x*11));sets.P.s.rag.position.set(-.62+.07*Math.sin(x*11),1.2+.06*Math.cos(x*11),1.08)}
 rp.scene=sc;if(ao)ao.scene=sc;comp.render();ctx.drawImage(r.domElement,0,0);
 const g=ctx.createRadialGradient(W/2,H*.47,H*.3,W/2,H*.47,H*.68);g.addColorStop(0,'rgba(20,5,20,0)');g.addColorStop(1,'rgba(20,5,20,.42)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(EP===7&&t>hit){const a=.42*ss(0,.25,t-hit)*(1-ss(1.5,3.2,t-hit));if(a>0){const g=ctx.createRadialGradient(W*.35,H*.6,80,W*.35,H*.6,H*.75);g.addColorStop(0,`rgba(150,205,60,${a})`);g.addColorStop(1,`rgba(110,160,40,${a*.55})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
 // caption: one word at a time
 let cur=null;for(const l of TL.lines)l.words.forEach((w,k)=>{const nx=l.words[k+1];const en=nx?Math.min(nx[1],w[2]+.5):Math.max(w[2],l.e)+.15;if(t>=w[1]-.03&&t<en)cur=[w,l]});
 if(cur){const[w,l]=cur,p=ss(0,.09,t-w[1]+.03);let s=w[0].toUpperCase().replace(/[.,]+$/,'');const blp=s==='FUCK';if(blp)s='F*CK';const hot=blp||(l.w==='J'||EP===4&&l.w==='T')&&/[A-Z]{2}/.test(w[0]);ctx.save();ctx.translate(W/2,H*.695);const z=.82+.18*p;ctx.font=`800 ${hot?128:96}px Poppins`;const fit=Math.min(1,900/ctx.measureText(s).width);ctx.scale(z*fit,z*fit);if(hot)ctx.rotate(.03*Math.sin(t*45));ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;ctx.lineWidth=20;ctx.strokeStyle='#17101a';ctx.strokeText(s,0,0);ctx.shadowColor='transparent';ctx.fillStyle=hot?'#ff4a3c':l.w==='J'||l.w==='N'?'#fff':l.w==='X'?'#a9dcff':l.w==='B'?'#7ff0e2':'#ffe27a';ctx.fillText(s,0,0);ctx.restore()}
 return out.toDataURL('image/jpeg',q)};

// ---------- steam, pillow, popcorn ----------
let gasP=[],puffs=[],pops=[],stuck=[];
function fxInit(b){const S=sets.L,g=new THREE.SphereGeometry(1,20,14);gas.forEach(([t0,d,z],q)=>{const r=rng(q*91+5);for(let i=0;i<[9,18,60][q];i++){const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:i%3?'#a9d14a':'#c8e06a',transparent:true,opacity:0,roughness:1,emissive:'#7fae2a',emissiveIntensity:.35,depthWrite:false}));m.u={t:t0+r()*d,x:q===2?(r()-.25)*4.6:.25+r()*2.1*z,y:.5+r()*(q===2?3.6:1.7),z:r()*(q===2?.5:1.3),s:(.16+.24*r())*z,l:q===2?1.6+r()*.8:1.1+r()*.6};m.visible=false;S.add(m);gasP.push(m)}});
for(let i=0;i<22;i++){const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#fff',transparent:true,opacity:0,roughness:1,emissive:'#fff',emissiveIntensity:.35,depthWrite:false}));S.add(m);puffs.push(m)}
 const pm=new THREE.MeshStandardMaterial({color:'#fff0c2',roughness:.85}),r=rng(77);if(hit){for(let i=0;i<60;i++){const m=new THREE.Mesh(g,pm);m.scale.setScalar(.075+r()*.035);m.castShadow=true;m.u=[(r()-.5)*5,3.5+r()*5,(r()-.2)*3.2];S.add(m);pops.push(m)}
  for(const[x,y,z]of[[-.45,.98,.5],[.3,1.08,.35],[.72,.85,.4],[-.05,.95,.78],[-.8,.72,.35],[.5,.72,.88]]){const m=new THREE.Mesh(g,pm);m.scale.setScalar(.1);m.position.set(x*1.17,y*1.2,z*1.25);theo.head.add(m);stuck.push(m)}}}
function fx(t){const S=sets.L,P=.7;
 if(EP===7){for(const m of gasP){const o=m.u,u=(t-o.t)/o.l;m.visible=u>0&&u<1;if(m.visible){const e=1-Math.pow(1-u,2.2);m.position.set(-1.2+o.x*e,.55+o.y*e,1.15+o.z*e);m.scale.setScalar(o.s*(.35+1.1*e));m.material.opacity=(o.l>1.5?.42:.62)*Math.min(1,u*7)*(1-u)}}
  let y=0,s=0;gas.forEach(([t0,d,z],q)=>{const u=(t-t0)/d;if(u>0&&u<1){const w=Math.sin(Math.PI*u);y+=[.05,.12,.95][q]*w;s+=z*w}});june.root.position.set(-1.27+.022*s*Math.sin(t*88),y,.3);june.root.rotation.z=.02*s*Math.sin(t*79);theo.root.position.x=1.27+.012*s*Math.sin(t*83);
  const x=t-hit-.55,p=S.print;if(x>0){const a=.42*Math.sin(Math.min(1,x/.28)*Math.PI/2)+.05*Math.sin(x*22)*Math.exp(-x*3),f=Math.max(0,x-.5);p.rotation.z=-a-.5*f;p.position.set(1.75-Math.cos(-a)*1.75-Math.sin(a)*5.0+f*.25,5-(Math.cos(a)*5.0-Math.sin(a)*1.75)-7*f*f,0);p.visible=p.position.y>-7}}puffs.forEach((m,i)=>{const s=i%2?1:-1,ph=(i/22)*P*1,k=Math.floor((t-ph)/P),u=(t-ph)/P-k,born=k*P+ph,rg=track(J,Math.max(0,born)).rage;const on=ss(.6,.9,rg);m.visible=on>.02;const r=rng(i*31+k)();m.position.set(-1.27+s*(1.12+u*1.0),2.45+u*(.75+.5*r),.35+.2*r);m.scale.setScalar((.1+.28*Math.sqrt(u))*(.8+.4*r));m.material.opacity=on*.85*(1-u)*Math.min(1,u*8)});
 if(EP!==3&&S.balloons)S.balloons.forEach((b,i)=>{b.position.y=b.u+.08*Math.sin(t*1.4+i*2);b.rotation.y=.25*Math.sin(t*.8+i)});if(S.flames)S.flames.forEach((f,i)=>f.scale.set(1,1.8+.3*Math.sin(t*19+i*2),1));
 if(hit){if(EP!==7){const p=S.pillow,g0=hit-1.0,th=hit-.2;if(t>=g0){if(t<th){const w=ss(g0+.35,th,t);p.position.set(-1.27-.25*w,1.25+.25*w,1.95);p.rotation.set(-.1,0,.12*Math.sin(t*50))}else if(t<hit){const u=(t-th)/.2;p.position.set(-1.5+2.75*u,1.5+.85*u+.35*Math.sin(u*Math.PI),1.95-.05*u);p.rotation.set(0,0,-u*3)}else{const u=t-hit,d=Math.max(0,u-.28);p.position.set(1.27+.04*u,Math.max(-.25,2.35-6*d*d),1.75+Math.min(.75,d*2.6));p.rotation.set(-.2*d*4,0,-3.14+d);p.scale.z=1-.4*Math.exp(-u*9)}}}
  const u=t-hit;for(const m of pops){m.visible=u>0&&u<2;if(m.visible){const[a,b,c]=m.u;m.position.set(1.27+a*u*.8,.8+b*u-6.5*u*u,1.4+c*u)}}for(const m of stuck)m.visible=u>.05}}
// ---------- profile picture: clean background, no caption, square crop ----------
window.portrait=(o)=>{const S=sets.L;S.traverse(m=>{if(m.isMesh)m.userData.v??=m.visible});for(const c of S.children)if(!c.isLight&&c!==june.root&&c!==theo.root&&!puffs.includes(c)&&!(c.isObject3D&&!c.isMesh&&!c.isGroup))c.visible=false;
 S.background=new THREE.Color(o.bg);theo.root.visible=!o.solo;june.root.position.set(o.jx,0,.75);theo.root.position.set(o.tx,-.02,.1);
 const {J:Jk,T:Tk}={J:track(J,29.8),T:track(T,o.tt)};Object.assign(Jk,{yaw:o.jyaw,gx:o.jgx,lid:.02,ba:-.62,curve:.8,rage:.95,open:o.open,wide:1.4,blink:0,br:0,by:.0,leanX:.05,pitch:-.02,roll:-.04});Object.assign(Tk,{yaw:-.12,gx:-.42,gy:0,lid:.0,by:.12,ba:.3,curve:-.35,open:0,wide:0,blink:0,br:0,roll:.09,pitch:0,leanZ:0});june.pose(Jk);theo.pose(Tk);
 puffs.forEach((m,i)=>{const s=i%2?1:-1,u=(i>>1)/11,r=rng(i*7)();m.visible=o.solo||s<0;m.position.set(o.jx+s*(1.15+u*.75),2.75+u*(.75+.3*r),.2);m.scale.setScalar(.17+.26*Math.sqrt(u));m.material.opacity=.95*(1-u*.55)});
 cam.fov=28;cam.position.set(o.cx,2.45,o.d);cam.lookAt(o.cx,o.cy,.5);cam.updateProjectionMatrix();rp.scene=S;ao.scene=S;comp.render();const c=document.createElement('canvas');c.width=c.height=1080;c.getContext('2d').drawImage(r.domElement,0,(H-W)/2,W,W,0,0,W,W);return c.toDataURL('image/png')};

// ---------- bar episode: he slides in, the moustache falls off ----------
function barFx(t,c){const l=TL.lines,inn=l[2].s-.55,fall=l[14].s+.35,ins=c[9];const u=cl((t-inn)/.5);theo.root.position.x=ins?1.27:1.27+6*(1-back(u));theo.root.position.y=ins?0:.18*Math.sin(Math.PI*u);theo.root.rotation.z=ins?0:-.12*Math.sin(Math.PI*u);
 const m=theo.mou,d=t-fall;m.visible=d<1.1;const y0=-.29,z0=faceZ(0,-.29)+.06;if(d<0){m.position.set(0,y0+.012*Math.sin(t*2),z0);m.rotation.set(0,0,.03*Math.sin(t*3))}else{const h=Math.min(d,.45),f=Math.max(0,d-.45);m.position.set(.1*h,y0-.05*h-5*f*f,z0+.35*f);m.rotation.set(0,0,-1.25*ss(0,.4,d)-3*f)}
 const buzz=(Math.sin(t*37)>.96||(t>l[12].s&&t<l[12].s+.9&&Math.sin(t*50)>0))?.45:1;sets.L.neon.material.opacity=buzz;sets.L.nl.intensity=38*buzz}

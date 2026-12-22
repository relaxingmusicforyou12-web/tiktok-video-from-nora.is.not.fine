import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {V,cl,ss,rng} from './kit.js';import {makeChar} from './char.js';import {envFor,livingRoom,ice,kitchen,bowl} from './sets.js';
import TL from './timeline.json';
const W=1080,H=1920,FPS=30;
// ---------- acting ----------
const base={leanX:0,twist:0,leanZ:0,yaw:0,pitch:0,roll:0,hy:0,hz:0,gx:0,gy:0,lid:.2,squint:0,by:0,bl:0,br2:0,ba:0,curve:0,mx:0,L:[-.42,.5,1.0],R:[.42,.5,1.0]};
const lap0=0,lap={L:[-.4,.66,1.02],R:[.4,.66,1.02]},cross={L:[.38,.92,.82],R:[-.34,.72,.92]},hips={L:[-.95,.42,.35],R:[.95,.42,.35]};
const hold={L:[-.6,.52,1.0],R:[.6,.52,1.0]};
// June sits left, looks at Theo with +yaw. ba>0 = inner brow up (worried), <0 = angry
const J=[
[0,{...lap,yaw:.45,gx:.45,lid:.22,curve:-.6,by:.06}],[1.5,{yaw:.5,gx:.5}],
[2.35,{yaw:.42,gx:.5,lid:.42,ba:-.22,br2:.1,curve:.3,leanZ:-.03}],[3.6,{roll:-.08,pitch:.04}],[4.8,{yaw:.3,gx:.35,lid:.45}],
[7.4,{...cross,yaw:0,gx:0,roll:0,lid:.45,ba:-.18,by:-.02,curve:.65,br2:0}],[8.3,{yaw:.18,gx:.65}],[9.1,{yaw:.5,gx:.35,ba:-.35}],[10.7,{pitch:.08,lid:.35}],[11.8,{pitch:0,lid:.45}],
[14.1,{lid:.02,by:.1,ba:-.05,curve:.2,yaw:.35,gx:.45}],[14.95,{pitch:-.05,roll:.07,lid:.3}],[15.6,{lid:.4,ba:-.3,roll:0}],
[16.7,{yaw:.45,gx:.4,ba:-.42,curve:.7,leanX:.06}],[18.0,{pitch:.1}],[19,{pitch:0}],
[20.45,{yaw:.62,gx:.3,L:[-.15,.85,1.1],R:[1.15,1.35,1.0],leanX:.12,lid:0,ba:-.5,curve:.4,twist:.2}],[21.9,{...cross,leanX:0,twist:0,lid:.35}],
[24.1,{yaw:-.25,gx:.55,lid:.45,ba:-.3,curve:.6,pitch:-.06}],[25.55,{gx:-.2,yaw:-.38,lid:.55,pitch:-.13}],
[27.5,{yaw:.5,gx:.35,lid:-.05,by:.16,ba:-.25,curve:.3,pitch:0,leanX:.1,...hips}],[28.6,{leanX:.03,ba:-.45,by:0,lid:.25}],
[30.55,{...lap,L:[-.75,1.1,1.0],R:[.75,1.1,1.0],yaw:.4,gx:.3,ba:-.5,lid:0,leanX:.1,curve:.5}],[31.8,{L:[-.5,.7,1.0],R:[.5,.7,1.0]}],
[34.25,{yaw:.35,gx:.35,R:[.55,1.45,1.12],L:[-.42,.5,1],pitch:.04}],[35.1,{R:[.62,1.15,1.35],pitch:.14,lid:.1}],[36.4,{...cross,pitch:0,lid:.4,curve:.7}],
[38.75,{gx:.6,yaw:.25,lid:.5,curve:.6}],[39.8,{yaw:-.42,gx:-.3,pitch:-.12,lid:.55,twist:-.14}],
[43.2,{gx:.0}],[45.5,{gx:.75,lid:.3,pitch:-.05}],[46.3,{yaw:.05,gx:.65,twist:0,pitch:0,ba:.05,by:.06,curve:.1,lid:.2}],[46.95,{yaw:.45,gx:.35,lid:-.05,by:.15,ba:.22,curve:-.35,roll:-.09,...lap}],[47.8,{curve:-.8}]];
const T=[
[0,{...hold,yaw:0,gx:0,gy:.12,lid:.28,curve:-.25,by:.03}],[1.4,{gx:-.45,yaw:-.12}],[2.2,{gx:0,yaw:0}],[2.9,{gx:-.5,yaw:-.15,lid:.1}],
[5.0,{yaw:-.2,gx:.25,gy:.35,pitch:-.08,lid:.05,ba:.2,by:.08,curve:-.1}],[7.2,{gy:.3,gx:.1,yaw:.08,pitch:-.05,lid:.18,curve:-.3}],
[8.7,{yaw:-.35,gx:-.4,gy:0,pitch:0,lid:.1,ba:.1}],[11.9,{yaw:-.3,gx:-.3,lid:.35,curve:-.9,ba:.15,by:.05,roll:.05}],[13.2,{pitch:.05,lid:.5}],[14.2,{pitch:0,lid:.25}],
[15.5,{yaw:.02,gx:.1,gy:.1,lid:.55,curve:-1,roll:.06}],[16.9,{gx:-.4,curve:-.2,lid:.15,roll:0}],[18.1,{lid:.0,curve:.1}],
[19.1,{yaw:.1,gx:.55,lid:.02,ba:.2,by:.1,curve:.1,roll:.08}],[19.95,{yaw:-.3,gx:-.4}],[20.5,{leanZ:-.12,lid:-.1,by:.17,ba:.3,roll:-.06}],
[22.0,{leanZ:-.02,yaw:-.35,gx:-.3,lid:.05,by:.12,ba:.35,curve:.35,roll:0}],[24.2,{curve:.25}],[27.0,{yaw:0,gx:0,ba:.05,by:.06,lid:.22,curve:-.9,pitch:.05}],[27.6,{pitch:0,gx:-.5,lid:.0,curve:.2}],
[28.5,{yaw:-.1,gx:-.55,ba:.35,by:.12,curve:.3,leanZ:-.05}],[29.1,{yaw:-.35,gx:-.35,roll:.08}],[30.6,{leanZ:-.14,lid:-.1,by:.18}],
[36.3,{leanZ:0,yaw:0,gx:.3,gy:.3,lid:.12,by:.06,ba:.1,curve:.1,roll:0}],[37.0,{yaw:-.28,gx:-.35,gy:0,lid:.3,br2:.12,curve:-.4,pitch:.03}],[38.6,{lid:.35,curve:-.6}],
[39.2,{curve:.2,lid:.05,br2:0,ba:.25}],[41.0,{yaw:-.25,gx:-.4,ba:.3,by:.12,lid:.03,curve:.15,roll:.1}],[42.6,{yaw:.0,gx:0,roll:0,gy:.05,lid:.25,ba:.05,curve:0}],
[44.2,{yaw:-.08,gx:-.45,lid:.3,curve:-.35,by:.05}],[45.1,{yaw:-.22,gx:-.35,pitch:.05,br2:.14}],[46.4,{pitch:0,curve:-.8,lid:.35}],[47.5,{pitch:.1}]];
const eats=[4.05,10.2,16.3,25.2,35.4,42.75];
const E=(x)=>x<=0?0:x>=1?1:1-Math.pow(1-x,3)*(1+0);
const back=x=>x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
function track(keys,t){const o={};for(const k in base)o[k]=Array.isArray(base[k])?[...base[k]]:base[k];for(const[tk,v]of keys){if(t<tk&&tk>0)break;for(const k in v){const d=k==='gx'||k==='gy'?.1:k==='L'||k==='R'?.42:k==='lid'||k[0]==='b'?.18:.36;const e=tk===0?1:(k==='L'||k==='R'||k==='yaw')?back((t-tk)/d):E((t-tk)/d);if(Array.isArray(v[k]))for(let i=0;i<3;i++)o[k][i]+=(v[k][i]-o[k][i])*e;else o[k]+=(v[k]-o[k])*e}}return o}
const blinks=s=>{const r=rng(s),a=[];let t=1.1+r();while(t<60){a.push(t);t+=1.6+r()*2.6}return a};const BL={J:blinks(5),T:blinks(23)};
function speech(w,t){for(const l of TL.lines){if(l.w!==w||t<l.s-.03||t>l.e+.06)continue;const at=x=>l.env[Math.round(cl(x,0,l.env.length-1))]||0;const k=(t-l.s)*FPS;const e=(at(k)*2+at(k+1)+at(k-1))/4;let wide=0;for(const[q,a,b]of l.words)if(t>=a&&t<=b){const c=q[Math.min(q.length-1,Math.floor((t-a)/(b-a+.001)*q.length))].toLowerCase();wide='ouw'.includes(c)?-1.2:'eiy'.includes(c)?.8:0;if('mbp'.includes(c))return{open:e*1.2,wide:0,e}}return{open:cl(Math.pow(e/.17,.8)*.95),wide,e}}return{open:0,wide:0,e:0}}
function perform(ch,w,t){const p=track(w==='J'?J:T,t),s=speech(w,t),o=w==='J'?0:1.7;p.br=Math.sin(t*1.9+o);p.open=s.open;p.wide=s.wide;p.blink=0;for(const b of BL[w]){const d=Math.abs(t-b);if(d<.1)p.blink=1-ss(.02,.1,d)}
 p.pitch+=.012*Math.sin(t*1.3+o)-.22*s.e;p.roll+=.012*Math.sin(t*.9+o*2);p.yaw+=.015*Math.sin(t*.7+o);p.hy+=.012*Math.sin(t*1.9+o)+.12*s.e;
 if(w==='J'&&t>38&&t<46.3){p.R[1]+=.05*ss(.3,.9,Math.sin(t*9))}
 if(w==='T')for(const e of eats){const u=t-e;if(u>0&&u<1.0){const a=ss(0,.1,u)*(1-ss(.2,.32,u)),m=ss(.2,.42,u)*(1-ss(.62,.98,u));const mix=(q,k)=>{for(let i=0;i<3;i++)p.R[i]+=(q[i]-p.R[i])*k};mix([.25,.82,1.0],Math.max(a,ss(.62,.7,u)*0));mix([.12,1.72,1.24],m);p.open=Math.max(p.open,.55*ss(.28,.4,u)*(1-ss(.5,.6,u)))}if(u>.62&&u<2.0&&s.open<.1){p.open=.1+.1*Math.sin(u*17);p.mx=.5*Math.sin(u*8.5)*(1-ss(1.6,2,u));p.curve*=.4}}
 ch.pose(p)}
// ---------- cameras: [start,set,pos0,target0,pos1,target1,fov] ----------
const C=[
[0,'L',[0,3.0,20.5],[0,1.95,0],[0,2.8,18.7],[0,1.95,0],28],
[2.38,'L',[.6,2.4,12.6],[-1.2,1.75,.5],[.4,2.4,11.6],[-1.2,1.8,.5],28],
[4.95,'L',[-.5,2.4,12.6],[1.25,1.75,.5],[-.3,2.4,12.0],[1.25,1.8,.5],28],
[5.98,'I',[.9,1.5,9.6],[0,1.35,0],[.3,1.5,8.2],[0,1.4,0],30],
[7.62,'L',[0,2.6,18],[0,1.8,0],[0,2.5,17.2],[0,1.85,0],28],
[9.08,'L',[1.0,2.3,12],[-1.2,1.8,.5],[.7,2.3,10.8],[-1.2,1.95,.5],28],
[11.9,'L',[-.7,2.4,12.6],[1.25,1.7,.5],[-.5,2.4,11.8],[1.25,1.75,.5],28],
[14.2,'L',[.1,2.4,10.4],[-1.2,2.05,.5],[0,2.4,9.4],[-1.2,2.1,.5],28],
[15.5,'L',[1.8,2.8,18],[0,1.8,0],[1.5,2.7,17.4],[0,1.8,0],28],
[16.7,'L',[2.3,2.5,11.6],[-1.15,1.8,.5],[1.8,2.5,10.8],[-1.15,1.9,.5],28],
[19.15,'L',[-.2,2.4,11.6],[1.25,1.85,.5],[-.1,2.4,10.8],[1.25,1.9,.5],28],
[20.42,'L',[-.6,2.5,17.2],[0,1.8,0],[-.4,2.5,16.6],[0,1.85,0],28],
[22.05,'L',[-1.2,2.3,12.2],[1.25,1.75,.5],[-.9,2.3,11.2],[1.25,1.85,.5],28],
[24.1,'L',[.2,2.4,12],[-1.2,1.8,.5],[0,2.4,11],[-1.2,1.9,.5],28],
[27.05,'L',[0,2.4,11.4],[1.25,1.85,.5],[.1,2.4,11.1],[1.25,1.85,.5],28],
[27.62,'L',[.3,2.4,11.2],[-1.2,1.9,.5],[.1,2.4,8.9],[-1.2,2.15,.5],28],
[28.62,'L',[0,2.6,18],[0,1.8,0],[0,2.6,17],[0,1.85,0],28],
[30.55,'L',[.7,2.4,12.4],[-1.2,1.75,.5],[.4,2.4,11.4],[-1.2,1.85,.5],28],
[32.2,'K',[1.3,1.1,13.2],[0,.35,0],[.5,1.0,11.2],[0,.35,0],30],
[34.3,'L',[.2,2.4,11.8],[-1.2,1.85,.5],[0,2.4,10.2],[-1.2,1.95,.5],28],
[36.45,'L',[-.4,2.4,12.2],[1.25,1.75,.5],[-.2,2.4,11],[1.25,1.85,.5],28],
[38.75,'L',[-1.2,2.7,17.6],[0,1.8,0],[-.9,2.7,16.8],[0,1.85,0],28],
[41.05,'L',[-.4,2.4,11.6],[1.25,1.8,.5],[-.3,2.4,11],[1.25,1.85,.5],28],
[42.5,'L',[0,3.0,20.5],[0,1.95,0],[0,2.9,19.5],[0,1.95,0],28],
[44.15,'L',[-.8,2.4,12.4],[1.25,1.75,.5],[-.5,2.4,11.5],[1.25,1.8,.5],28],
[46.25,'L',[.4,2.4,11.4],[-1.2,1.85,.5],[.2,2.4,9.9],[-1.2,2.0,.5],28],
[48.05,'I',[.5,1.6,10.2],[0,1.55,0],[.2,1.7,9.6],[0,1.65,0],30]];
window.SHOTS=C.map(c=>c[0]);window.DUR=TL.dur;
// ---------- render ----------
let r,comp,sets={},cam,out,ctx,rp,ao,june,theo;
window.init=async(aoOn=true)=>{for(const[w,f]of[['800','Poppins-ExtraBold'],['700','Poppins-Bold']]){const q=new FontFace('Poppins',`url(fonts/${f}.ttf)`,{weight:w});await q.load();document.fonts.add(q)}
 r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
 const env=envFor(r);sets.L=livingRoom(env);sets.I=ice(env);sets.K=kitchen(env);
 june=makeChar({kind:'bob',skin:'#f3bd9c',lid:'#e39c86',nose:'#ea9f84',brow:'#6e2413',hair:'#b8431f',top:'#a78be0',pants:'#3c4170',sock:'#ff9fb0',kneeW:.36});june.root.position.set(-1.27,0,.3);
 theo=makeChar({kind:'curls',skin:'#c98a5e',lid:'#ad6f49',nose:'#b87449',brow:'#22130f',hair:'#2f1d18',top:'#fbeeda',stripes:'#d8492f',pants:'#4c6b52',sock:'#fbeeda',slip:'#7a5bb5',kneeW:.46});theo.root.position.set(1.27,0,.3);
 const b=bowl();b.position.set(0,.33,1.0);theo.torso.add(b);sets.L.add(june.root,theo.root);
 cam=new THREE.PerspectiveCamera(28,W/H,2,90);const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});comp=new EffectComposer(r,rt);rp=new RenderPass(sets.L,cam);comp.addPass(rp);
 if(aoOn){ao=new GTAOPass(sets.L,cam,W/2,H/2);ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.5,scale:1.1,samples:8});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:8});ao.blendIntensity=.85;comp.addPass(ao);comp.setSize(W,H);ao.setSize(W/2,H/2)}
 comp.addPass(new OutputPass());out=document.createElement('canvas');out.width=W;out.height=H;ctx=out.getContext('2d')};
window.draw=(f,q=.95)=>{const t=f/FPS;let i=C.findLastIndex(c=>c[0]<=t+1e-4);const c=C[i],end=(C[i+1]||[TL.dur])[0],u=cl((t-c[0])/(end-c[0]));const e=c[0]===27.62?ss(0,.45,u):u;const L=(a,b)=>a.map((v,k)=>v+(b[k]-v)*e);
 const sc=c[1]==='I'?sets.I.s:sets[c[1]];cam.fov=c[6];cam.position.set(...L(c[2],c[4]));cam.position.x+=.05*Math.sin(t*.9);cam.position.y+=.04*Math.sin(t*1.2+1);cam.lookAt(...L(c[3],c[5]));cam.updateProjectionMatrix();
 if(c[1]==='L'){perform(june,'J',t);perform(theo,'T',t)}
 if(c[1]==='I'){sets.I.s.snow(t);const x=t-c[0];if(c[0]<10){const d=ss(.35,.7,x);sets.I.p.pose({nod:.32*d,look:-.15+.1*Math.sin(x*3),flap:.12*d+.05*Math.sin(x*6),tilt:.05*Math.sin(x*4),blink:x>1.05&&x<1.17?1:0})}
  else{const l=back((x-.25)/.4);const b=.5-.5*Math.cos(Math.max(0,x-.8)*Math.PI*2/.55);sets.I.p.pose({lift:.95*l,bend:x>.8?b*.9:0,flap:.25*l+.35*(x>.8?b:0),tilt:.03*Math.sin(x*5),blink:x>.6&&x<.72?1:0})}}
 if(c[1]==='K')sets.K.pose(t);
 rp.scene=sc;if(ao)ao.scene=sc;comp.render();ctx.drawImage(r.domElement,0,0);
 const g=ctx.createRadialGradient(W/2,H*.47,H*.3,W/2,H*.47,H*.68);g.addColorStop(0,'rgba(20,5,20,0)');g.addColorStop(1,'rgba(20,5,20,.42)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // caption: one word at a time
 let cur=null;for(const l of TL.lines)l.words.forEach((w,k)=>{const nx=l.words[k+1];const en=nx?Math.min(nx[1],w[2]+.5):Math.max(w[2],l.e)+.15;if(t>=w[1]-.03&&t<en)cur=[w,l]});
 if(cur){const[w,l]=cur,p=ss(0,.09,t-w[1]+.03);let s=w[0].toUpperCase().replace(/[.,]$/,'');ctx.save();ctx.translate(W/2,H*.695);const z=.82+.18*p;ctx.scale(z,z);ctx.font='800 96px Poppins';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;ctx.lineWidth=20;ctx.strokeStyle='#17101a';ctx.strokeText(s,0,0);ctx.shadowColor='transparent';ctx.fillStyle=l.w==='J'?'#fff':'#ffe27a';ctx.fillText(s,0,0);ctx.restore()}
 return out.toDataURL('image/jpeg',q)};

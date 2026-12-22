import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function tex(w,h,f,rx=1,ry=1,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
export const knit=(rx,ry)=>tex(64,64,(g,w,h)=>{g.fillStyle='#555';g.fillRect(0,0,w,h);g.lineWidth=9;g.lineCap='round';for(let i=0;i<2;i++)for(let j=-1;j<3;j++){const x=i*32+16,y=j*32;g.strokeStyle='#ddd';g.beginPath();g.moveTo(x-11,y);g.lineTo(x,y+20);g.lineTo(x+11,y);g.stroke()}},rx,ry,false);
export const weave=(rx,ry)=>tex(64,64,(g,w,h)=>{const r=rng(4);for(let y=0;y<64;y+=4)for(let x=0;x<64;x+=4){const v=110+((x+y)/4%2)*70+r()*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,4,4)}},rx,ry,false);
export const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.7,...o});
export function mesh(g,m,p=[0,0,0],r=[0,0,0]){const o=new THREE.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;return o}
export const box=(w,h,d,r,m,p,q)=>mesh(new RoundedBoxGeometry(w,h,d,6,Math.min(r,w/2.01,h/2.01,d/2.01)),m,p,q);
export const ball=(r,m,p,s=[1,1,1])=>{const o=mesh(new THREE.SphereGeometry(r,40,28),m,p);o.scale.set(...s);return o};
export const cyl=(a,b,h,m,p,q,open=false)=>mesh(new THREE.CylinderGeometry(a,b,h,48,1,open),m,p,q);
export const lathe=(pts,m,p)=>mesh(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),56),m,p);
// bendy limb with rounded ends; r = radius function of u
export function limbGeo(pts,r,N=26,K=18){const c=new THREE.CatmullRomCurve3(pts,false,'centripetal');const fr=c.computeFrenetFrames(N,false);
 const pos=[],uv=[],idx=[];for(let i=0;i<=N;i++){const u=i/N,p=c.getPoint(u),R=r(u);for(let k=0;k<=K;k++){const a=k/K*Math.PI*2,q=p.clone().addScaledVector(fr.normals[i],Math.cos(a)*R).addScaledVector(fr.binormals[i],Math.sin(a)*R);pos.push(q.x,q.y,q.z);uv.push(k/K,u)}}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const n=g.attributes.normal;for(let i=0;i<=N;i++){const a=i*(K+1),b=a+K;const v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}return g}
export function ik(s,h,a,b,pole){const d=h.clone().sub(s);let L=d.length();const mx=(a+b)*.995;if(L>mx){d.multiplyScalar(mx/L);h=s.clone().add(d);L=mx}
 const x=(a*a-b*b+L*L)/(2*L),y=Math.sqrt(Math.max(0,a*a-x*x));const n=d.normalize();const p=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();return[s.clone().addScaledVector(n,x).addScaledVector(p,y),h]}

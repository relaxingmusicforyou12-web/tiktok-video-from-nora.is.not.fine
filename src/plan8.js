// Episode 8 "Cine e Sarah?": every shot starts on a spoken word. [line, anchor, set, camera from, camera to, his moods, her moods, options]
const two=[[.35,3.0,15],[0,2.15,0]],two2=[[0,2.9,13.4],[0,2.15,0]];
const S=(x,d,y)=>[[-1.1+x,2.45,d],[-1.1,y,0]],H=(x,d,y)=>[[1.15+x,2.45,d],[1.15,y,0]];
const sM=[S(.8,9,1.85),S(.6,8,1.9)],sC=[S(.5,6.9,1.98),S(.4,6.1,2.02)],sX=[S(.35,5.6,2.1),S(.3,4.7,2.15)],hM=[H(-.8,9,1.95),H(-.6,8,2.0)],hC=[H(-.5,7,2.05),H(-.4,6.2,2.1)],hX=[H(-.35,5.7,2.18),H(-.3,4.8,2.22)];
const hS=[[[1.2,2.5,9.6],[1.5,1.95,0]],[[1.4,2.5,8.8],[1.55,2.0,0]]];
const sp=[[[.5,3.0,16.5],[0,3.0,0]],[[0,3.0,15],[0,3.0,0]]],nb=[[[.2,1.3,15],[0,1.35,0]],[[0,1.35,13.6],[0,1.45,0]]];
export const SHOTS=[
 [0,'=0','bed',...sX,'idle','glare'],[0,'w6','bed',two,two2,'phone','glare'],[0,'w11','bed',...hC,'phone>.35 gulp','glare'],
 [1,-.06,'bed',...hX,'gulp','glare'],
 [2,-.12,'bed',...sM,'listen','ask'],[2,'w5','bed',...hC,'listen>.5 huh','ask'],[2,'w7','bed',...sX,'huh','lean'],
 [3,-.12,'bed',...hC,'reason','side'],[3,'w5','bed',two2,two,'reason2','side'],
 [4,-.1,'bed',...sX,'huh','cold'],
 [5,-.12,'bed',...hC,'think','cold'],[5,'w3','bed',...hX,'think2','cold'],
 [6,-.1,'bed',...hS,'sign','cold',{card:'DA'}],[6,'w3','space',...sp,'float','sil'],[6,'w7','space',[[-2.6,2.2,10],[0,2.7,0]],[[-1.4,2.4,9],[0,2.8,0]],'float2','sil2'],
 [7,-.1,'bed',...hS,'sign','cold',{card:'NU'}],[7,'w3','bed',[[-1.9,2.5,8.6],[.7,2.0,.5]],[[-1.6,2.5,7.8],[.6,2.05,.5]],'lie','cold'],[7,'w6','bed',...sX,'lie','know'],
 [8,-.1,'bed',...hC,'oath','know'],
 [9,-.1,'dark',[[.5,2.6,17],[0,2.5,0]],[[.2,2.5,15],[0,2.5,0]],'alone',''],[9,'w5','dark',[[-.8,2.0,9.4],[0,1.75,.2]],[[-.5,2.0,8],[0,1.8,.2]],'alone2',''],[9,'w8','bed',two,two2,'oath','melt'],
 [10,-.15,'bed',...sC,'hope','ponder'],
 [11,-.12,'bed',...sX,'hope','ask'],
 [12,-.1,'bed',...hX,'deny','ask'],[12,'w3','bed',two2,two,'deny','side'],
 [13,-.12,'bed',...sC,'huh','lean'],[13,'w3','bed',...sX,'huh','cold'],
 [14,-.12,'bed',two,two2,'huh','cold'],[14,'w6','court',[[1.1,1.3,17],[0,3.7,0]],[[.4,1.5,14.5],[0,3.8,0]],'dock','judge',{gavel:.32}],[14,'w9','court',[[.5,2.3,14.6],[0,1.5,5.2]],[[.2,2.2,13],[0,1.6,5.2]],'dock','judge',{dock:1}],
 [15,-.1,'court',[[.4,3.6,8.4],[0,3.45,-.6]],[[.2,3.7,7.2],[0,3.55,-.6]],'dock','judge2',{gavel:.75}],
 [16,-.12,'bed',...hC,'panic','cold',{names:1,spin:1}],[16,'w3','bed',...hM,'panic','cold',{names:1,spin:2}],[16,'w7','bed',...hX,'panic2','cold',{names:1,spin:3}],
 [17,-.12,'bed',...hX,'blurt','cold',{hold:1}],
 [18,-.25,'bed',two2,two,'dead','rise0'],
 [19,-.12,'bed',...sC,'dead','rise'],[19,'w1','bed',[[-.6,2.0,8.2],[-1.0,2.55,0]],[[-.8,2.1,6.4],[-1.05,2.65,0]],'dead','rage',{shake:1}],
 [20,-.12,'bed',...hM,'shrug','rageM'],[20,'w4','bed',...hX,'dead2','rageM'],[20,'w7','board',[[.8,1.6,15],[0,1.2,0]],[[.3,1.6,12],[0,1.35,0]],'',''],[20,'w10','board',[[-1.4,1.9,11],[0,1.4,0]],[[-.6,1.8,9.8],[0,1.4,0]],'',''],
 [21,-.12,'bed',[[-1.7,2.8,12],[-2.0,2.0,0]],[[-1.9,2.7,11],[-2.1,2.0,0]],'dead','lamp',{off:.55}],[21,'w3','night',...nb,'up','turn'],
 [22,-.2,'night',[[-.6,1.9,9.4],[-1.0,1.65,0]],[[-.8,1.9,8.2],[-1.05,1.7,0]],'up','away'],[22,'w6','night',[[.8,1.9,8.4],[1.12,1.7,0]],[[1,1.9,7],[1.12,1.75,0]],'up2','away'],
 [23,-.15,'night',nb[1],nb[0],'up','away'],[23,'w4','court',[[-.6,2.2,14.2],[0,1.5,5.2]],[[-.2,2.2,12.8],[0,1.6,5.2]],'dock','judge',{dock:1}],[23,'w8','space',...sp,'float','sil'],[23,'w14','board',[[1.5,1.9,11],[0,1.4,0]],[[.6,1.8,9.6],[0,1.4,0]],'',''],
 [23,'w19','space',[[1.4,2.6,13],[0,2.8,0]],[[.4,2.8,15.5],[0,3.0,0]],'lost','sil',{gone:.7}],[23,'w23','night',[[-.4,1.9,10],[-.6,1.6,0]],[[-.2,1.9,9],[-.5,1.65,0]],'up','away'],[23,'w26','night',[[.8,1.9,8],[1.12,1.7,0]],[[1,1.9,6.4],[1.12,1.8,0]],'up2','away'],
 [23,'e.3','bed',[[1.5,3.1,13],[1.0,3.0,0]],[[1.2,3.2,11.2],[1.0,3.25,0]],'awake>.95 spook','hide',{visitor:.55}]];
const Z={},hold={L:[-.4,.72,.72],R:[.4,.72,.72]},lap={L:[-.42,.5,.85],R:[.42,.5,.85]};
export const MH={idle:{...lap},phone:{L:[-.2,.85,.8],R:[.2,.85,.8],pitch:.28,gy:-.7,lid:.35,curve:.8},gulp:{...lap,yaw:-.4,gx:-1,wideEye:.8,by:.25,curve:-.4,wob:.5,sweat:.5,lid:0},listen:{...lap,yaw:-.38,gx:-.8,curve:.3},huh:{...lap,yaw:-.3,gx:-.7,wideEye:.6,by:.2,br2:.3,curve:-.35,roll:.1},
 reason:{L:[-.7,1.0,.8],R:[.72,1.0,.8],yaw:-.4,gx:-.8,by:.25,ba:-.35,curve:.4},reason2:{L:[-.95,.95,.7],R:[.5,.6,.8],yaw:-.5,gx:-.9,by:.2,ba:-.3,curve:.7,tilt:.06},think:{L:[-.3,.62,.8],R:[.2,1.38,.78],gx:.6,gy:.9,pitch:-.12,yaw:.12,by:.2,br2:.35,curve:-.2,mx:.6},think2:{L:[-.3,.62,.8],R:[.2,1.38,.78],gx:-.6,gy:.9,pitch:-.1,yaw:-.1,by:.15,br2:.4,curve:-.4,sweat:.9,wob:.4},
 sign:{...lap,R:[.86,1.1,.62],yaw:.12,gx:.7,gy:.3,by:.2,curve:-.3,wideEye:.4,sweat:.6},lie:{...lap,yaw:-.55,gx:-.7,wideEye:.5,curve:.9,by:.25,sweat:.7,nose:7},oath:{L:[-.9,.95,.6],R:[-.02,.98,.62],yaw:-.32,gx:-.7,by:.25,ba:-.45,curve:.7,pitch:-.08},
 alone:{...lap,lean:.12,pitch:.25,lid:.4,ba:-.7,curve:-.9,gy:-.5},alone2:{...lap,lean:.08,pitch:-.05,lid:.25,ba:-.8,curve:-1,gy:.7,wideEye:.4},hope:{...hold,yaw:-.35,gx:-.8,by:.3,ba:-.3,curve:.9,wideEye:.4},deny:{L:[-.75,1.35,.7],R:[.75,1.35,.7],yaw:-.38,gx:-.8,wideEye:1,by:.35,ba:-.4,curve:-.3,sweat:1},
 dock:{L:[-.42,1.1,.8],R:[.42,1.1,.8],pitch:-.06,gy:.7,wideEye:.6,ba:-.6,by:.2,curve:-.9,sweat:1},panic:{L:[-.62,1.62,.35],R:[.62,1.62,.35],wideEye:1,by:.35,ba:-.4,wob:1,sweat:1,red:.35,gx:.2},panic2:{L:[-.62,1.62,.35],R:[.62,1.62,.35],wideEye:1.15,by:.4,ba:-.5,wob:1,sweat:1,red:.6},
 blurt:{...lap,yaw:-.12,gx:-.5,wideEye:1.1,by:.4,curve:.2,sweat:.6},dead:{...lap,yaw:-.2,gx:-.9,wideEye:.9,by:.3,wob:.7,sweat:1},dead2:{...lap,yaw:0,gx:0,wideEye:1,by:.1,wob:.5,sweat:1},shrug:{L:[-1.0,1.0,.55],R:[1.0,1.0,.55],yaw:.05,by:.35,br2:.2,curve:-.7,roll:.12,wideEye:.4},
 float:{L:[-1.0,.85,.2],R:[.9,1.3,.3],yaw:-.3,gx:-.7,curve:.9,blush:1,by:.25,ba:-.1},float2:{L:[-1.0,.85,.2],R:[.7,1.4,.3],yaw:-.2,gx:.6,wideEye:.9,curve:-.5,by:.3,sweat:1},lost:{L:[-1.0,.95,.4],R:[.9,.9,.4],yaw:-.4,gx:-.9,wideEye:.9,curve:-.6,by:.35,br2:.2},
 up:{L:[-.3,.98,.72],R:[.3,.98,.72],wideEye:.9,by:.1,curve:-.5},up2:{L:[-.3,.98,.72],R:[.3,.98,.72],wideEye:1,by:.2,curve:-.8,wob:.25,yaw:-.1,gx:-.8},awake:{...hold,wideEye:.9,lid:.05,curve:-.6},spook:{L:[-.34,1.2,.7],R:[.34,1.2,.7],wideEye:1.25,by:.45,wob:1,gx:.9,yaw:.1,sweat:.8}};
export const MS={glare:{L:[.32,.78,.62],R:[-.3,.92,.66],yaw:.38,gx:.85,lid:.36,ba:.95,curve:-.9},ask:{...lap,yaw:.36,gx:.8,lid:.12,ba:.35,by:.1,br2:.2,curve:-.3},lean:{...hold,yaw:.45,gx:.8,lid:.3,ba:.75,curve:-.5,tilt:-.12,lean:.08},side:{L:[.32,.78,.62],R:[-.3,.92,.66],yaw:.1,gx:1,lid:.42,ba:.55,curve:-.6},cold:{L:[.32,.78,.62],R:[-.3,.92,.66],yaw:.28,gx:.8,lid:.44,ba:.8,curve:-.7,pitch:.06},
 know:{L:[.32,.78,.62],R:[-.3,.92,.66],yaw:.3,gx:.8,lid:.52,ba:.6,br2:.45,curve:.5,roll:.06},melt:{...hold,yaw:.38,gx:.8,by:.3,ba:-.3,curve:.9,blush:1,roll:.1},ponder:{L:[-.2,1.38,.78],R:[.3,.62,.8],yaw:-.08,gx:-.5,gy:.95,pitch:-.12,by:.2,br2:.3,mx:-.6,curve:-.1},
 judge:{L:[-.5,.95,.85],R:[.8,1.25,.8],lid:.3,ba:1,curve:-1,gy:-.6,pitch:.12},judge2:{L:[-.5,.95,.85],R:[.8,1.25,.8],lid:.22,ba:1.05,curve:-.7,gy:-.4,pitch:.1,lean:.12},rise0:{...hold,yaw:.38,gx:.9,lid:0,wideEye:.7,by:.35,curve:-.2},rise:{...hold,yaw:.42,gx:.8,wideEye:1,ba:.6,curve:-.6,dy:.28,red:.4},
 rage:{L:[-.95,1.5,.55],R:[.98,1.4,.65],yaw:.4,gx:.7,wideEye:.9,ba:1.15,curve:-.8,dy:.6,red:1,lean:.1},rageM:{L:[-.72,.4,.35],R:[.72,.4,.35],yaw:.45,gx:.9,lid:.15,ba:1.1,curve:-1,dy:.3,red:.7},lamp:{L:[-1.05,1.25,.2],R:[.3,.6,.8],yaw:-.35,gx:-.6,lid:.4,ba:.8,curve:-.8,tilt:.16},
 turn:{ry:-2.0,lid:.9,curve:-.6},away:{ry:-1.15,yaw:-.2,lid:.4,ba:.6,curve:-.9,gx:-.6,L:[-.2,1.0,.6],R:[.1,1.0,.65]},sil:{L:[-.8,1.35,.3],R:[1.0,.85,.2],yaw:.25,roll:.1},sil2:{L:[-.9,1.6,.3],R:[1.0,.85,.2],yaw:-.1,roll:-.1},hide:{}};
export function plan(TL){const L=TL.lines,at=(i,o)=>typeof o==='number'?L[i].s+o:o[0]==='='?+o.slice(1):o[0]==='e'?L[i].e+ +o.slice(1):L[i].words[+o.slice(1)][1]-.06;const C=SHOTS.map(([i,o,...r])=>[Math.max(0,at(i,o)),...r]);for(let i=1;i<C.length;i++)if(C[i][0]-C[i-1][0]<.45)console.error('short shot',i,(C[i][0]-C[i-1][0]).toFixed(2));return C}

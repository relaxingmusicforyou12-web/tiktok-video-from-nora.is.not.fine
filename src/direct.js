// Turns "who feels what on which line" into acting keys and camera cuts.
const H={cross:{L:[.38,.92,.82],R:[-.34,.72,.92]},hips:{L:[-.95,.42,.35],R:[.95,.42,.35]},fists:{L:[-.8,1.15,1.05],R:[.8,1.15,1.05]},point:{L:[-.95,.42,.35],R:[1.15,1.4,.95]},wild:{L:[-1.35,1.75,.75],R:[1.3,1.75,.8]},lap:{L:[-.4,.66,1.02],R:[.4,.66,1.02]},grab:{L:[-.62,1.15,1.35],R:[.62,1.15,1.35]},throwR:{L:[-.3,.9,1.1],R:[1.1,1.5,1.0]},hold:{L:[-.6,.52,1],R:[.6,.52,1]}};
const Z={leanX:0,leanZ:0,twist:0,pitch:0,roll:0,by:0,br2:0,gy:0};
const JM={glare:{...Z,...H.cross,yaw:.32,gx:.5,lid:.42,ba:-.5,curve:1,rage:.4},stare:{...Z,...H.cross,yaw:.12,gx:.7,lid:.35,ba:-.45,curve:.7,rage:.45},
 yell:{...Z,...H.fists,yaw:.5,gx:.32,lid:-.05,ba:-.6,curve:.7,leanX:.13,twist:.14,rage:.72},point:{...Z,...H.point,yaw:.6,gx:.28,lid:0,ba:-.6,curve:.7,leanX:.14,twist:.22,rage:.7},
 wild:{...Z,...H.wild,yaw:.38,gx:.35,lid:-.12,ba:-.62,curve:.8,pitch:-.08,leanX:.05,rage:1},shock:{...Z,...H.hips,yaw:.45,gx:.38,lid:-.12,by:.13,ba:-.3,curve:.6,leanX:.1,rage:.6},
 shut:{...Z,...H.fists,yaw:.3,gx:0,lid:1,ba:-.55,curve:.8,leanX:.08,rage:.65},grab:{...Z,...H.grab,yaw:.35,gx:.35,lid:0,ba:-.65,curve:.9,twist:-.22,rage:1},fling:{...Z,...H.throwR,yaw:.6,gx:.25,lid:.1,ba:-.65,curve:.9,twist:.4,leanX:.15,rage:1},boil:{...Z,...H.fists,yaw:.0,gx:0,lid:.05,ba:-.68,curve:1.1,leanX:.08,rage:1}};
const TM={idle:{...Z,...H.hold,yaw:0,gx:0,gy:.1,lid:.28,ba:.03,curve:-.25,by:.03},blank:{...Z,yaw:-.3,gx:-.35,lid:.12,by:.08,ba:.18,curve:.05},huh:{...Z,yaw:-.3,gx:-.35,lid:.02,by:.13,ba:.32,curve:.15,roll:.12},
 think:{...Z,yaw:.12,gx:.3,gy:.4,pitch:-.1,lid:.08,by:.12,ba:.15,curve:.15,roll:-.05},happy:{...Z,yaw:-.25,gx:-.35,lid:.32,by:.08,ba:.1,curve:-1.1,roll:.07},proud:{...Z,yaw:-.05,gx:.1,pitch:-.1,lid:.5,by:.08,br2:.08,curve:-.9},
 scared:{...Z,yaw:-.32,gx:-.35,leanZ:-.15,lid:-.12,by:.17,ba:.38,curve:.8,roll:-.05}};
const cams={W:[[0,2.9,19.6],[0,1.95,0],[0,2.75,18],[0,1.95,0]],M:[[-.7,2.6,17.4],[0,1.85,0],[-.4,2.6,16.5],[0,1.9,0]],M2:[[.9,2.6,17.4],[0,1.85,0],[.6,2.6,16.5],[0,1.9,0]],
 J:[[.5,2.4,12.3],[-1.2,1.85,.5],[.2,2.4,11.1],[-1.2,1.95,.5]],JC:[[.2,2.3,10.6],[-1.2,2.05,.5],[0,2.3,9.3],[-1.2,2.15,.5]],JL:[[-1.7,1.2,11.8],[-1.2,2.0,.5],[-1.4,1.1,10.6],[-1.2,2.1,.5]],JZ:[[.1,2.4,11.9],[-1.3,1.95,.5],[-.1,2.4,9.6],[-1.3,2.12,.5]],
 T:[[-.5,2.4,12.3],[1.25,1.8,.5],[-.3,2.4,11.3],[1.25,1.9,.5]],TC:[[-.1,2.4,11],[1.25,1.95,.5],[0,2.4,10],[1.25,2.0,.5]],TH:[[-.6,3.3,11.8],[1.25,1.85,.5],[-.4,3.2,11],[1.25,1.9,.5]],
 K:[[1.3,1.1,13.2],[0,.35,0],[.5,1.0,11.2],[0,.35,0]],I:[[.9,1.5,9.8],[0,1.45,0],[.3,1.6,8.9],[0,1.55,0]]};
// per episode: j/t = [line, offset s (or "e"+offset from line end), mood]; c = [line, offset, camera]
const EP={1:{c:[[0,'=0','JZ'],[1,-.12,'TC'],[2,-.1,'M'],[2,1.45,'JC'],[3,-.12,'T'],[4,-.12,'JL'],[4,1.6,'JZ'],[5,-.1,'TH'],[6,-.1,'J'],[7,-.62,'TC'],[8,-.12,'JZ'],[8,'w1','K'],[8,'w2','JC'],[9,-.12,'T'],[10,-.08,'JZ'],[11,-.15,'T'],[11,'w4','M2'],[12,-.12,'W'],[13,-.75,'TC'],[13,'e.12','JZ']],
  j:[[0,'=0','point'],[0,'e.1','glare'],[2,-.12,'yell'],[2,1.4,'wild'],[3,.1,'stare'],[4,-.12,'yell'],[4,1.5,'wild'],[5,.2,'glare'],[6,-.12,'point'],[6,'e.1','stare'],[8,-.12,'yell'],[8,'w2','wild'],[9,.1,'glare'],[10,-.1,'wild'],[11,.2,'glare'],[12,-.15,'grab'],[12,'h','fling'],[13,-.4,'glare'],[13,'e.05','boil']],
  t:[[0,'=0','idle'],[0,1.2,'blank'],[1,-.1,'huh'],[2,.2,'scared'],[3,-.1,'happy'],[4,.1,'scared'],[5,-.1,'proud'],[6,.2,'blank'],[7,-.62,'think'],[7,-.05,'huh'],[8,0,'scared'],[9,-.1,'huh'],[10,.1,'scared'],[11,-.15,'think'],[11,.45,'happy'],[12,.1,'scared'],[13,-.7,'blank'],[13,-.05,'huh']],eat:[[3,'e.1'],[5,'e.05']]},
 2:{c:[[0,'=0','JZ'],[1,-.12,'T'],[2,-.12,'JL'],[2,'w2','W'],[3,-.15,'TC'],[4,-.1,'JZ'],[5,-.15,'T'],[6,-.12,'J'],[6,'w3','JC'],[7,-.65,'M'],[7,-.1,'TC'],[8,-.12,'JZ'],[9,-.12,'T'],[10,-.12,'JL'],[10,'w3','JZ'],[11,-1.35,'M'],[11,-.45,'TC'],[11,'w1','I'],[11,'e.95','JZ']],
  j:[[0,'=0','point'],[0,'e.1','glare'],[2,-.12,'yell'],[2,'w2','wild'],[3,.1,'glare'],[4,-.12,'point'],[5,.3,'stare'],[6,-.12,'shock'],[6,'w3','yell'],[6,'e-.25','shut'],[7,.35,'glare'],[8,-.12,'yell'],[9,.2,'stare'],[10,-.12,'yell'],[10,'w3','wild'],[10,'e.15','glare'],[11,'e.3','boil']],
  t:[[0,'=0','idle'],[0,1.1,'blank'],[1,-.1,'think'],[1,.95,'happy'],[2,.2,'scared'],[3,-.15,'huh'],[4,.1,'scared'],[5,-.15,'happy'],[6,.2,'scared'],[7,-.65,'think'],[7,-.1,'huh'],[8,.1,'scared'],[9,-.1,'huh'],[9,.5,'happy'],[10,.1,'scared'],[11,-1.3,'think'],[11,-.1,'proud']],eat:[[1,'e.15'],[5,'e.1']]}};
export function direct(TL,ep){const D=EP[ep],L=TL.lines,hit=ep===1?L[12].s+1.0:0;const at=(i,o)=>typeof o==='number'?L[i].s+o:o[0]==='='?+o.slice(1):o[0]==='e'?L[i].e+ +o.slice(1):o[0]==='w'?L[i].words[+o.slice(1)][1]-.06:hit-.22;
 const keys=(a,m)=>a.map(([i,o,k])=>[Math.max(0,at(i,o)),m[k]]).sort((x,y)=>x[0]-y[0]);
 const C=D.c.map(([i,o,k])=>[Math.max(0,at(i,o)),k==='K'?'K':k==='I'?'I':'L',...cams[k],k==='K'||k==='I'?30:28,k==='JZ',k==='I']);
 for(let i=1;i<C.length;i++)if(C[i][0]-C[i-1][0]<.3)console.error('short shot',i,C[i][0]-C[i-1][0]);
 return{J:keys(D.j,JM),T:keys(D.t,TM),eats:D.eat.map(([i,o])=>at(i,o)),C,hit}}

// node shoot.js still tag f1,f2,... | node shoot.js range workers
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const EP=process.argv[2];const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0];if(u==='/')return s.setHeader('content-type','text/html'),s.end('<body><script src="'+(process.env.BUNDLE||'bundle2.js')+'"></script>');const f=path.join(__dirname,path.normalize(u));fs.existsSync(f)?s.end(fs.readFileSync(f)):(s.statusCode=404,s.end())});
const page=async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>m.type()==='error'&&!/favicon|404/.test(m.text())&&console.log('ERR',m.text().slice(0,400)));p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.goto('http://localhost:'+srv.address().port+'/?ep='+EP);await p.evaluate(()=>init(true));return[b,p]};
const save=async(p,f,o)=>{const d=await p.evaluate(f=>draw(f),f);fs.writeFileSync(o+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(o+'.tmp',o)};
srv.listen(0,async()=>{const[,,,mode,a,b]=process.argv;const t0=Date.now();
 const list=mode==='still'?b.split(',').map(Number):null,dir=mode==='still'?`out/${a}`:`out/ep${EP}_frames`;fs.mkdirSync(dir,{recursive:true});
 const probe=mode==='still'?list:Array.from({length:Math.floor(JSON.parse(fs.readFileSync('eps/ep'+EP+'/timeline.json')).dur*30)},(_,i)=>i).filter(i=>!fs.existsSync(`${dir}/${String(i).padStart(5,'0')}.jpg`));
 let n=0;const nw=mode==='still'?Math.min(3,probe.length):+a;await Promise.all(Array.from({length:nw},async()=>{const[br,p]=await page();while(probe.length){const f=probe.shift();await save(p,f,`${dir}/${String(f).padStart(5,'0')}.jpg`);if(++n%50===0)console.log(n,((Date.now()-t0)/1000/n).toFixed(2)+'s/f')}await br.close()}));
 console.log('done',n,(Date.now()-t0)/1000);process.exit()});

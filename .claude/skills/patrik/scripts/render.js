const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),http=require('http');
const [,,mode,...a]=process.argv;
(async()=>{const srv=http.createServer((q,r)=>{const p='.'+q.url.split('?')[0];if(p.includes('..')||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('html')?'text/html':p.endsWith('js')?'text/javascript':'application/octet-stream'});r.end(fs.readFileSync(p))}).listen(0);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`);const end=await pg.evaluate(()=>init());
if(mode=='still'){for(const t of a){await pg.evaluate(t=>frame(t),+t);await pg.screenshot({path:`still_${t}.png`})}}
else{const k=+a[0],n=+a[1],N=Math.round(end*30),f0=Math.floor(N*k/n),f1=Math.floor(N*(k+1)/n);
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-threads','1',`part${k}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let f=f0;f<f1;f++){await pg.evaluate(t=>frame(t),f/30);const s=await pg.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();srv.close()})();

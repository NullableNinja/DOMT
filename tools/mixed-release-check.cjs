// Serves one file of another release on the first load. The page must mend itself and keep the save.
// node tools/mixed-release-check.cjs <dist> <other dist> [file] [level], for example /volume-2.json 1500
const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const D=process.argv[2],OLD=process.argv[3],K='unfolded-save-v1',FILE=process.argv[4]||'/progress.mjs',AT=+process.argv[5]||9;
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/json'};
let mixed=1,stop=false;const log=[];
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(stop)return q.socket.destroy();if(u==='/')u='/index.html';let root=D;if(u===FILE&&mixed>0){mixed--;root=OLD;log.push('old file served')}
 fs.readFile(root+u,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:393,height:852}}),p=await c.newPage();p.on('pageerror',e=>log.push('error: '+e.message.slice(0,90)));
 const save={coins:777,highest:AT,stars:Object.fromEntries(Array.from({length:AT-1},(_,i)=>[i+1,3])),streak:2,companions:{0:1},equipped:0,boosts:{cut:1,cross:1,prism:1},settings:{theme:'dark',music:false,sound:false,motion:true},mode:'journey',journey:null,trial:null,seen:{}};
 await p.addInitScript(([K,v])=>{if(!localStorage[K])localStorage[K]=JSON.stringify(v);localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}'},[K,save]);
 const url='http://localhost:'+s.address().port;await p.goto(url);let ok=true;
 const play=p.locator('.hm-play').first();await play.waitFor({timeout:20000}).catch(()=>ok=false);
 const kept=await p.evaluate(K=>{const v=JSON.parse(localStorage[K]);return [v.highest,v.coins].join()},K);
 console.log(JSON.stringify({started:ok,kept,log}));await b.close();s.close();process.exit(ok&&kept.startsWith('9,')?0:1)});

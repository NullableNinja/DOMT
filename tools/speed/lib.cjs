// Measures a local build on a stand-in host. Every host name resolves to this process, so nothing can leave the machine.
const {chromium}=require('playwright');const http2=require('http2'),zlib=require('zlib'),fs=require('fs');
const os=require('os'),path=require('path'),{execFileSync}=require('child_process');
// A throwaway certificate, because the game only offers its offline copy over HTTPS.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'speed-'));
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',dir+'/k.pem','-out',dir+'/c.pem','-days','30','-subj','/CN=test'],{stdio:'ignore'});
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/json'};
exports.start=async(o={})=>{const w={root:o.root||path.join(__dirname,'../../dist'),sent:[],pre:0,delay:0,down:false,hits:[]};
 const srv=http2.createSecureServer({allowHTTP1:true,key:fs.readFileSync(dir+'/k.pem'),cert:fs.readFileSync(dir+'/c.pem')},async(q,r)=>{if(w.down){(q.stream?.session||q.socket).destroy();return}
  if(/supabase/.test((q.headers[':authority']||q.headers.host))){const h={'access-control-allow-origin':'*','access-control-allow-headers':'apikey,content-type','access-control-allow-methods':'POST','content-type':'application/json'};if(q.method==='OPTIONS'){w.pre++;r.writeHead(200,h);return r.end()}
   let b='';for await(const c of q)b+=c;w.sent.push({f:q.url.split('/').pop(),b:JSON.parse(b)});r.writeHead(200,h);const j=JSON.parse(b);return r.end(j.p_events===null?'{"error":"invalid"}':'{"ok":true}')}
  let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/DOMT/,'')||'/';if(u==='/')u='/index.html';if(w.delay)await new Promise(z=>setTimeout(z,w.delay));
  // hold(path) says what to wait for before a file is sent, or 'missing'.
  const held=w.hold?.(u);if(held==='missing'){r.writeHead(404);return r.end()}if(held)await held;
  fs.readFile(w.root+u,(e,d)=>{if(d&&/(mjs|css|html|js|json|svg|webmanifest)$/.test(u)){d=zlib.gzipSync(d)}w.hits.push([u,d?.length||0]);if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'text/plain','cache-control':w.fresh?'no-store':'max-age=600',...(/(mjs|css|html|js|json|svg|webmanifest)$/.test(u)?{'content-encoding':'gzip'}:{})});r.end(d)})}).listen(0);
 await new Promise(r=>srv.on('listening',r));const port=srv.address().port;
 const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
 w.b=await chromium.launch({env,args:['--host-resolver-rules=MAP * 127.0.0.1:'+port,'--ignore-certificate-errors','--no-proxy-server',...(o.args||[])]});
 w.url='https://nullableninja.github.io/DOMT/';w.stop=async()=>{await w.b.close();srv.close();setTimeout(()=>process.exit(),300)};return w};
exports.saveAt=(n,x={})=>{const stars={};for(let i=1;i<n;i++)stars[i]=i%4?3:2;return {coins:1240,highest:n,stars,streak:2,companions:{0:1,1:2,2:1},equipped:1,boosts:{cut:3,cross:3,prism:2},settings:{theme:x.theme||'dark',music:false,sound:false,motion:x.motion??true,training:false,...x.settings},mode:'journey',journey:null,trial:null,seen:{}}};
exports.page=async(w,n,o={})=>{const c=await w.b.newContext({viewport:{width:o.w||393,height:o.h||852},ignoreHTTPSErrors:true,serviceWorkers:o.sw?'allow':'block',hasTouch:true,isMobile:true,deviceScaleFactor:o.dpr||2,reducedMotion:o.reduced?'reduce':'no-preference'});
 await c.addInitScript(([s,human,noAge])=>{if(!noAge&&location.protocol==='https:')localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}';if(human)Object.defineProperty(navigator,'webdriver',{get:()=>false});if(location.protocol==='https:'&&s)localStorage['unfolded-save-v1']??=JSON.stringify(s)},[n?exports.saveAt(n,o):null,!!o.human,!!o.noAge]);
 return exports.tab(c,w,o)};
exports.tab=async(c,w,o={})=>{const p=await c.newPage();p.setDefaultTimeout(15000);p.err=[];p.on('pageerror',e=>p.err.push(e.message+(e.stack||'').slice(0,300)));p.on('console',m=>m.type()==='error'&&p.err.push(m.text()));
 if(!o.noGoto){await p.goto(w.url);await p.waitForSelector('.hm-play,.cell:not(.hole)');await p.waitForTimeout(600)}return p};
exports.clear=async p=>{for(let i=0;i<8&&!await p.locator('#modal').isHidden();i++){const g=p.locator('#modal :is(.dk-go,[data-action=start-board]):visible');await (await g.count()?g.first():p.locator('#modal button').last()).click({timeout:2500}).catch(()=>{});await p.waitForTimeout(450)}};
exports.play=async p=>{await exports.clear(p);await p.locator('.hm-play').click();await p.waitForSelector('.cell:not(.hole)');await p.waitForTimeout(700);await exports.clear(p)};
exports.hint=p=>p.evaluate(async()=>{const S=JSON.parse(localStorage['unfolded-save-v1']);const s=S[S.mode];if(s?.status!=='playing')return 0;const v=new URL(document.querySelector('script[type=module][src]').src).search;const x=(await import(location.origin+'/DOMT/engine.mjs'+v)).suggest(s);return x&&[x.a,x.b]});
exports.move=async p=>{const m=await exports.hint(p);if(!m)return false;for(const i of m)await p.locator('.cell[data-i="'+i+'"]').tap({timeout:4000}).catch(()=>{});return true};
// Plays in the page until the level ends.
exports.finish=async(p,max=70)=>{for(let k=0;k<max;k++){const st=await p.evaluate(()=>{const S=JSON.parse(localStorage['unfolded-save-v1']);return S[S.mode]?.status});if(st!=='playing')break;if(!await p.locator('#modal').isHidden())await exports.clear(p);await exports.move(p);await p.waitForFunction(()=>{const c=document.querySelector('.cell');return !document.querySelector('.board.busy')},null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(700);if(await p.locator('.pts-skip').count())await p.locator('.pts-skip').tap().catch(()=>{})}};

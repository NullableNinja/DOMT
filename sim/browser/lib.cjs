const {chromium}=require('playwright');require('fs').mkdirSync(__dirname+'/shots',{recursive:true});const fs=require('fs');const R=__dirname+'/../../dist/',D=__dirname+'/';
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/json'};
exports.D=D;exports.chromium=chromium;
exports.open=async(b,n,o={})=>{const c=await b.newContext({viewport:{width:o.w||393,height:o.h||852},serviceWorkers:'block'});await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:fs.readFileSync(R+u),contentType:T[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
 await c.clock.install({time:new Date(o.time||'2027-01-05T19:00:00')});
 const s=JSON.parse(fs.readFileSync(D+(o.save||'save-'+n+'.json')));Object.assign(s,o.patch||{});
 await c.addInitScript(s=>{localStorage['unfolded-save-v1']??=JSON.stringify(s)},s);const p=await c.newPage();p.setDefaultTimeout(9000);p.err=[];p.on('pageerror',e=>p.err.push(e.message));p.on('console',m=>m.type()==='error'&&p.err.push(m.text()));
 await p.goto('http://x.test/');await p.waitForSelector('.hm-play');await p.waitForTimeout(900);return p};
exports.save=p=>p.evaluate(()=>JSON.parse(localStorage['unfolded-save-v1']));
exports.txt=async(p,sel='#modal')=>(await p.locator(sel).first().innerText().catch(()=>'')).replace(/\s*\n\s*/g,' / ').slice(0,700);
exports.shot=(p,n)=>p.screenshot({path:D+'shots/'+n+'.png'});
exports.mods=async()=>({E:await import(R+'engine.mjs'),P:await import(__dirname+'/../../play-policy.mjs'),G:await import(R+'progress.mjs')});
// play the current board until it ends. lose=true makes random moves
exports.playBoard=async(p,M,{seed=1,lose=false,skill=true,log=()=>{}}={})=>{const bot=M.P.policy(seed);let t0=Date.now(),guard=0;
 for(;guard++<60;){const s=await exports.save(p),b=s[s.mode];if(!b||b.status!=='playing')break;
  if(!await p.locator('#modal').isHidden()){log('MID '+await exports.txt(p));await p.locator('#modal button').last().click().catch(()=>{});await p.waitForTimeout(300);continue}
  const need=M.G.GIFTS[b.partner||0][2];
  if(skill&&!lose&&!b.payday&&!b.bonus&&(b.charge||0)>=need&&await p.locator('.dk-mate.full').count()){await p.locator('.dk-mate').click().catch(()=>{});await p.waitForTimeout(150);const g=b.goals.find(g=>g.kind==='color'&&g.done<g.total);let i=b.tiles.findIndex(t=>t&&t.c>=0&&(!g||t.c===g.c)&&!t.p);if(i<0)i=b.tiles.findIndex(t=>t&&t.c>=0);await p.locator('.cell[data-i="'+i+'"]').click({timeout:2500}).catch(()=>{});}
  else{let m;try{const l=M.E.legalMoves(b);m=lose?l[Math.floor(Math.random()*l.length)]:bot.choose(b)}catch{break}
   for(const i of (m.a===m.b?[m.a,m.a]:[m.a,m.b]))await p.locator('.cell[data-i="'+i+'"]').click({timeout:2500}).catch(()=>{})}
  // wait for turn to settle
  for(let k=0;k<60;k++){await p.waitForTimeout(120);const busy=await p.locator('.dk-hint').first().isDisabled().catch(()=>false);if(!busy)break;if(!await p.locator('#modal').isHidden())break}
 }
 return {ms:Date.now()-t0,guard}};

// The paper theater in a real browser: node tools/check-sticks.cjs [dist]
// A first move goes past the hanging goals, a tap ends every movement, the buttons answer during it, calm mode
// stands still, and nothing moves at rest.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
let chromium;try{({chromium}=require('playwright'))}catch{({chromium}=require('/opt/node22/lib/node_modules/playwright'))}
const DIST=path.resolve(process.argv[2]||path.join(__dirname,'../dist')),TYPE={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/json',json:'application/json'};
const APP=fs.readFileSync(DIST+'/app.mjs','utf8')+"\n;window.__run=code=>eval('(async()=>{'+code+'})()');";
const WIN='{const s=state();busy=false;closeModal();for(const g of s.goals||[])g.done=g.total;s.obstacles=s.obstacles.map(()=>null);s.moves=5;s.turn=9;s.introduced=true;s.status="won";finalize()}',LOSE='{const s=state();busy=false;closeModal();s.moves=0;s.turn=9;s.introduced=true;s.status="lost";finalize()}';
(async()=>{
 const b=await chromium.launch(),errors=[];
 const open=async motion=>{
  const c=await b.newContext({viewport:{width:393,height:852},serviceWorkers:'block'}),stars={};for(let i=1;i<98;i++)stars[i]=3;
  await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:u==='app.mjs'?APP:fs.readFileSync(path.join(DIST,u)),contentType:TYPE[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
  await c.addInitScript(s=>{localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}';localStorage['unfolded-save-v1']??=JSON.stringify(s)},{coins:4200,highest:98,stars,streak:4,companions:{0:1,1:2},equipped:1,boosts:{},mode:'journey',journey:null,trial:null,seen:{bring:true,intro:true,skill:true,crew:true},path:{from:1,skip:0,world:8},settings:{motion,theme:'dark',music:false,sound:false,training:false}});
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto('http://x.test/');await p.waitForFunction(()=>window.__run);await p.waitForTimeout(700);return p;
 };
 const run=(p,x)=>p.evaluate(x=>window.__run(x),x);
 const moving=p=>p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.target?.closest?.('.sg-stage,.sg-rail,.dk-stars,.sg-hung')).length);
 const p=await open(true);
 // 1. A swipe on a piece beside the card is a move, and the card is gone at once.
 await run(p,'begin(98,"journey")');await p.waitForSelector('.sg-card');await p.waitForTimeout(700);
 const spot=await p.evaluate(()=>{for(const c of document.querySelectorAll('#board .cell:not(:disabled)')){const r=c.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(document.elementFromPoint(x,y)===document.querySelector('.dk-call'))return [x,y]}});
 assert.ok(spot,'some pieces are in sight beside the card');
 await p.mouse.move(...spot);await p.mouse.down();assert.equal(await p.locator('.dk-call').count(),0,'the card is away as the finger comes down');
 assert.ok(await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y).closest('#board'),spot),'and the board is free');await p.mouse.up();await p.waitForTimeout(400);assert.equal(await p.locator('.sg-ghost').count(),0);
 // 2. A tap in the middle of it all ends the movement, and the figure stands.
 await run(p,WIN);await p.waitForTimeout(450);assert.ok(await moving(p)>0,'it plays');
 await p.mouse.click(200,420);await p.waitForTimeout(60);
 assert.equal(await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.target?.closest?.('.sg-stage')).length),0,'a tap skips it');
 const box=await p.locator('.sg-pup').boundingBox(),sheet=await p.locator('.dk-end').boundingBox();assert.ok(box.y>=0&&box.y+box.height<sheet.y,'the figure is in view, above the sheet');
 await p.waitForTimeout(1800);assert.equal(await moving(p),0,'nothing moves at rest');
 // 3. Next answers while the coworker is still on the way up.
 await p.evaluate(()=>document.querySelector('.win .dk-go').click());await p.waitForTimeout(500);assert.ok(await p.evaluate(()=>document.querySelector('#modal').hidden||!document.querySelector('.win')),'on to the next');
 // After a loss.
 await run(p,'begin(99,"journey");'+LOSE);await p.waitForTimeout(250);await p.evaluate(()=>document.querySelector('.loss .dk-go').click());await p.waitForTimeout(300);assert.equal(await p.locator('.loss').count(),0,'trying again waits for nothing');
 await p.context().close();
 // 4. Calm mode: everything there, and only fades.
 const q=await open(false);await run(q,'begin(98,"journey")');
 const fades=()=>q.evaluate(()=>document.getAnimations().filter(a=>a.effect.target?.closest?.('.sg-stage,.sg-rail,.dk-stars')).every(a=>a.effect.getKeyframes().every(f=>!f.translate&&!f.rotate&&!f.scale&&!f.transform)));
 assert.ok(await fades());await q.waitForTimeout(300);await q.locator('.dk-call').press('Enter');assert.equal(await q.locator('.dk-call,.sg-ghost').count(),0);
 await run(q,WIN);assert.ok(await fades());await q.waitForTimeout(400);assert.ok(await q.locator('.sg-pup').isVisible());
 await b.close();assert.deepEqual(errors,[]);console.log('sticks and string in the browser: ok');
})().catch(e=>{console.error(e);process.exit(1)});

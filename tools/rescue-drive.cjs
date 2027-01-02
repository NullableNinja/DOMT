// Opens the local build right at a Rescue and plays it. const d=require('./tools/rescue-drive.cjs')
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../dist/');
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/json'};
exports.chromium=chromium;
exports.saveAt=(n,o={})=>{const stars={};for(let i=1;i<n;i++)stars[i]=i%4?3:2;return {coins:1240,highest:n,stars,streak:2,path:{from:Math.max(1,n-1),skip:0,world:Math.floor((n-1)/10)},companions:{0:1,1:2,2:1},equipped:1,boosts:{cut:3,cross:3,prism:2},settings:{theme:o.theme||'dark',music:false,sound:false,motion:o.motion??true,training:false},mode:'journey',journey:null,trial:null,seen:{},...o.save}};
exports.open=async(b,o={})=>{
 const c=await b.newContext({viewport:{width:o.w||393,height:o.h||852},deviceScaleFactor:o.dpr||1,hasTouch:true,serviceWorkers:'block'});
 await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:fs.readFileSync(R+u),contentType:T[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
 await c.addInitScript(([s,clock])=>{localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}';localStorage['unfolded-save-v1']??=JSON.stringify(s);if(clock===false)localStorage['unfolded-save-v1-clock-v1']='off'},[exports.saveAt(o.level||36,o),o.clock]);
 const p=await c.newPage();p.setDefaultTimeout(9000);p.err=[];p.on('pageerror',e=>p.err.push(e.message));p.on('console',m=>m.type()==='error'&&p.err.push(m.text()));
 await p.goto('http://x.test/');await p.waitForTimeout(1200);return p};
// Puts every greeting away and presses Play until the card of the stage is up.
exports.enter=async p=>{for(let i=0;i<14;i++){
 if(await p.locator('#modal [data-action=start-board]').count())return true;
 if(!await p.locator('#modal').isHidden()){await p.locator('#modal button.primary,#modal button').first().click({timeout:2000}).catch(()=>{});await p.waitForTimeout(400);continue}
 await p.locator('button.hm-play').first().click({timeout:2000}).catch(()=>{});await p.waitForTimeout(600)}return false};
exports.state=p=>p.evaluate(()=>{const s=JSON.parse(localStorage['unfolded-save-v1']);return s[s.mode]});
exports.move=async p=>{const m=await p.evaluate(async()=>{const v=new URL(document.querySelector('script[type=module][src]').src).search,all=JSON.parse(localStorage['unfolded-save-v1']),s=all[all.mode];if(s.status!=='playing')return 0;const x=(await import('/engine.mjs'+v)).suggest(s);return x&&[x.a,x.b]});
 if(!m)return false;for(const i of new Set(m))await p.locator('.cell[data-i="'+i+'"]').click({timeout:2500}).catch(()=>{});return true};
// Until the board rests again.
exports.rest=async(p,ms=6000)=>{await p.waitForTimeout(150);await p.waitForFunction(()=>!document.querySelector('#board.at-work')||!document.querySelector('#modal').hidden,null,{timeout:ms}).catch(()=>{});await p.waitForTimeout(150)};

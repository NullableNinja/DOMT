// Plays a level in the real app, and compares the saved board with the recording played again. Then watches it.
//   node tools/playback-check.cjs 145 lose 393 852 dark name     (or win). SHOTS=folder keeps pictures.
// Below level 142 there is no way to watch yet, so only the recording is compared there.
// Run it after any change to attempt() in app.mjs: act() in dist/replay.mjs has to do the same.
const {chromium}=require('playwright');const fs=require('fs');const R=__dirname+'/../dist/',OUT=process.env.SHOTS||'';
const L={};
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/json'};
L.saveAt=(n,x={})=>{const stars={};for(let i=1;i<n;i++)stars[i]=i%4?3:2;return {coins:1240,highest:n,stars,streak:2,companions:{0:1,1:2,2:1},equipped:1,boosts:{cut:3,cross:3,prism:2},settings:{theme:x.theme||'dark',music:false,sound:false,motion:x.motion??true,training:false,large:!!x.large},mode:'journey',journey:null,trial:null,seen:{}}};
L.launch=()=>chromium.launch();
L.open=async(b,n,o={})=>{const c=await b.newContext({viewport:{width:o.w||393,height:o.h||852},serviceWorkers:'block',deviceScaleFactor:o.scale||1});
 await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:fs.readFileSync(R+u),contentType:T[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
 await c.addInitScript(([s,g])=>{localStorage['unfolded-save-v1']??=JSON.stringify(s);localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"keeps-1"}';if(g)localStorage['unfolded-games-v1']??=g},[L.saveAt(n,o),o.games||'']);
 const p=await c.newPage();p.setDefaultTimeout(9000);p.err=[];p.on('pageerror',e=>p.err.push(e.message));p.on('console',m=>m.type()==='error'&&p.err.push(m.text()));
 await p.goto('http://x.test/');await p.waitForSelector('.hm-play');await p.waitForTimeout(600);return p};
L.clear=async p=>{for(let i=0;i<8&&!await p.locator('#modal').isHidden();i++){if(await p.locator('#modal [data-action=start-board]').count())return;const g=p.locator('#modal .dk-go');await (await g.count()?g.first():p.locator('#modal button').last()).click().catch(()=>{});await p.waitForTimeout(700)}};
L.state=p=>p.evaluate(()=>{const s=JSON.parse(localStorage['unfolded-save-v1']);return s[s.mode]});
L.start=async p=>{await L.clear(p);await p.locator('.hm-play').click();await p.waitForTimeout(700);for(let i=0;i<5;i++){const b=p.locator('[data-action=start-board]');if(await b.count()){await b.first().click().catch(()=>{});await p.waitForTimeout(600)}else break}};
(async()=>{
 const [,,n,how,w,h,theme,tag]=process.argv,b=await L.launch(),p=await L.open(b,+n,{w:+w,h:+h,theme,motion:false,scale:2});await L.start(p);
 const shot=x=>OUT?p.screenshot({path:OUT+'/'+tag+'-'+x+'.png'}):null;let s;
 for(let k=0;k<60;k++){s=await L.state(p);if(s.status!=='playing')break;if(await p.locator('#modal').isVisible())await L.clear(p);
  const m=await p.evaluate(async([k,how])=>{const v=new URL(document.querySelector('script[type=module][src]').src).search;const q=JSON.parse(localStorage['unfolded-save-v1']),s=q[q.mode],e=await import('/engine.mjs'+v);if(how==='win')return e.suggest(s);const all=e.legalMoves(s).filter(m=>!s.tiles[m.a].p&&!s.tiles[m.b].p);return (all.length?all:e.legalMoves(s))[0]},[k,how]);
  const key=s.rng+'.'+s.turn;await p.locator('.cell[data-i="'+m.a+'"]').click().catch(()=>{});if(m.a!==m.b)await p.locator('.cell[data-i="'+m.b+'"]').click().catch(()=>{});
  for(let w=0;w<30;w++){await p.waitForTimeout(120);const t=await L.state(p);if(t.rng+'.'+t.turn!==key&&!await p.locator('.board.at-work').count())break}}
 await p.waitForTimeout(1500);s=await L.state(p);const g=await p.evaluate(()=>JSON.parse(localStorage['unfolded-games-v1']).games);
 const {replay,core}=await import('../dist/replay.mjs'),r=replay(g[0].text),sort=x=>Array.isArray(x)?x.map(sort):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])])):x;
 {const A=sort(core(s)),B=sort(core(r.states.at(-1)));console.log(tag,'differs in',[...new Set([...Object.keys(A),...Object.keys(B)])].filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k])).map(k=>k+':'+JSON.stringify(A[k])+'/'+JSON.stringify(B[k])).join(' ').slice(0,300))};console.log(tag,s.status,'games',g.length,'identical',JSON.stringify(sort(core(s)))===JSON.stringify(sort(core(r.states.at(-1)))),g[0].text.length);
 await shot('sheet');const d=await p.evaluate(()=>{const e=document.querySelector('#modal .dialog'),r=document.querySelector('#modal [data-action=watch]')?.getBoundingClientRect(),x=e.getBoundingClientRect();return {dialog:[x.top|0,x.bottom|0,innerHeight],link:r&&[r.width|0,r.height|0,r.bottom|0]}});console.log(tag,JSON.stringify(d));
 if(d.link){await p.locator('#modal [data-action=watch]').click();await p.waitForSelector('.wt');await p.waitForTimeout(3500);await shot('watch');const over=await p.locator('.wt .ls-stamp').count();console.log(tag,over?'WRONG: the stamp of the win lies on the goals':'goals in sight');if(over)process.exitCode=1;console.log(tag,await p.locator('.wt-now').innerText());await p.locator('.wt-play:visible,.wt-go:visible').first().click({timeout:4000});await p.locator('[data-watch=close]').click();await p.waitForTimeout(600);console.log(tag,'back on',await p.locator('#modal h2').innerText())}
 console.log(tag,p.err);await b.close()})().catch(e=>{console.log(process.argv[8],String(e).slice(0,400));process.exit(1)});

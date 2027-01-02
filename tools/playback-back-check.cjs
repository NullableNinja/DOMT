// "Try from here" and the way back to the film, and where the keyboard is after Pip has shown his move.
//   node tools/playback-back-check.cjs [width height theme]      SHOTS=folder keeps pictures.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert');const R=__dirname+'/../dist/',OUT=process.env.SHOTS||'';
const [W=393,H=852,theme='dark']=process.argv.slice(2);
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/json'};
(async()=>{
 const level=145,b=await chromium.launch(),c=await b.newContext({viewport:{width:+W,height:+H},serviceWorkers:'block',deviceScaleFactor:2});
 await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:fs.readFileSync(R+u),contentType:T[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
 await c.addInitScript(s=>{localStorage['unfolded-save-v1']??=JSON.stringify(s);localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"keeps-1"}'},
  {coins:1240,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,2])),streak:2,companions:{0:1,1:2},equipped:1,boosts:{cut:3,cross:3,prism:2},settings:{theme,music:false,sound:false,motion:false,training:false},mode:'journey',journey:null,seen:{}});
 const p=await c.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 const shot=x=>OUT?p.screenshot({path:OUT+'/'+x+'-'+W+'.png'}):null,save=()=>p.evaluate(()=>JSON.parse(localStorage['unfolded-save-v1'])),say=x=>console.log('ok  '+x);
 const clear=async()=>{for(let i=0;i<9&&!await p.locator('#modal').isHidden();i++){await p.waitForTimeout(560);const g=p.locator('#modal :is(.dk-go,.close)');await(await g.count()?g.first():p.locator('#modal button').last()).click().catch(()=>{});await p.waitForTimeout(500)}};
 const start=async()=>{const g=p.locator('[data-action=start-board]:visible');for(let i=0;i<4&&await g.count();i++){await p.waitForTimeout(560);await g.first().click().catch(()=>{});await p.waitForTimeout(400)}};
 // Plays until the board is over. `best` follows the hint, otherwise the first swipe there is.
 const play=async(best,stop=99)=>{for(let k=0;k<stop;k++){const q=await save(),s=q[q.mode];if(s.status!=='playing')break;await start();
  const m=await p.evaluate(async best=>{const v=new URL(document.querySelector('script[type=module][src]').src).search,q=JSON.parse(localStorage['unfolded-save-v1']),s=q[q.mode],e=await import('/engine.mjs'+v);if(best)return e.suggest(s);const all=e.legalMoves(s),plain=all.filter(m=>!s.tiles[m.a].p&&!s.tiles[m.b].p);return (plain.length?plain:all)[0]},best);
  for(const i of m.a===m.b?[m.a]:[m.a,m.b])await p.locator('.cell[data-i="'+i+'"]').click({timeout:2500}).catch(()=>{});
  for(let w=0;w<40;w++){await p.waitForTimeout(90);const t=await save();if(t[t.mode].rng+'.'+t[t.mode].turn!==s.rng+'.'+s.turn&&!await p.locator('.board.at-work').count())break}}await p.waitForTimeout(900)};
 const own=q=>JSON.stringify([q.coins,q.highest,q.streak,q.boosts,q.journey,q.stars]),at=()=>p.locator('.wt-range').inputValue(),focus=()=>p.evaluate(()=>document.activeElement?.className||document.activeElement?.tagName);

 await p.goto('http://x.test/');await p.waitForSelector('.hm-play');await p.waitForTimeout(600);await clear();await p.locator('.hm-play').click();await p.waitForTimeout(600);await start();
 await play(false);assert.equal((await save()).journey.status,'lost');let before=own(await save());const real=JSON.stringify((await save()).journey);
 await p.locator('#modal [data-action=watch]').click();await p.waitForSelector('.wt');await p.locator('.wt-range').focus();await p.keyboard.press('End');
 await p.waitForFunction(()=>!/looking/.test(document.querySelector('.wt-mind').textContent),null,{timeout:60000});
 await p.locator('.wt-next').click();await p.waitForSelector('.wt.tipped');const move=await at();
 // 1. The keyboard.
 await p.waitForFunction(()=>document.querySelector('.wt.tipped'));await p.locator('.wt-demo').focus();await p.keyboard.press('Enter');await p.waitForSelector('.wt:not(.tipped)');assert.match(await focus(),/wt-play/);
 await p.waitForSelector('.wt.tipped');await p.waitForTimeout(150);assert.match(await focus(),/wt-demo/);say('after Pip’s move the keyboard is back on his button');
 await p.locator('.wt-go').focus();await p.keyboard.press('Enter');await p.waitForTimeout(150);assert.match(await focus(),/wt-play/);await p.keyboard.press('Enter');say('Keep watching leaves it on Play');
 await p.locator('.wt-range').fill(move);await p.waitForSelector('.wt.tipped');
 // 2. Practice, pause, back.
 await p.locator('[data-watch=try]').click();await p.waitForSelector('#board .cell');let q=await save();assert.equal(q.mode,'trial');assert.equal(own(q),before);
 await play(true,1);await start();await p.locator('.dk-top [data-action=pause]').click();await p.waitForTimeout(500);await shot('pause');
 await p.locator('#modal [data-action=film]').click();await p.waitForSelector('.wt.tipped');assert.equal(await at(),move);assert.equal((await save()).mode,'journey');await p.waitForTimeout(1500);assert.equal(await at(),move);await shot('film');say('from the pause sheet back to the same move, and it waits there');
 // 3. Again, to the end, after a fresh start of the page.
 await p.locator('[data-watch=try]').click();await p.waitForSelector('#board .cell');await p.waitForTimeout(300);await p.reload();await p.waitForTimeout(1500);await clear();
 if(!await p.locator('#board').count())await p.evaluate(()=>{const x=document.createElement('button');x.dataset.action='play';document.querySelector('#main').append(x);x.click()});
 await p.waitForSelector('#board .cell');const turn=(await save()).trial.turn;
 // A new visit may have brought its piece of news, and a letter with tools in it. The level itself is as it was.
 q=await save();assert.equal(JSON.stringify(q.journey),real);before=own(q);
 await play(false);q=await save();assert.equal(q.trial.status,'lost');await shot('lost');assert.equal(own(q),before);
 await p.locator('#modal [data-action=retry]').click();await p.waitForTimeout(900);q=await save();assert.equal(q.trial.turn,turn);assert.equal(q.trial.status,'playing');say('Try again starts at the same moment, also after the page was closed');
 await play(true);q=await save();console.log('    the second try was',q.trial.status);await shot(q.trial.status);
 await p.locator('#modal [data-action=film]').click();await p.waitForSelector('.wt');assert.equal(await at(),move);say('from the '+q.trial.status+' sheet back to the same move');
 // 4. From the film back to where it was opened.
 await p.locator('[data-watch=close]').click();await p.waitForTimeout(700);assert.match(await p.locator('#modal h2').innerText(),/Out of moves/);assert.equal(await p.locator('#modal [data-action=watch]').count(),1);assert.equal(own(await save()),before);say('the back arrow leads to the result of the real game, and nothing of it has changed');
 // 5. A recording that is gone takes its button along.
 await p.locator('#modal [data-action=watch]').click();await p.waitForSelector('.wt');await p.locator('.wt-range').fill(move);await p.waitForSelector('.wt.tipped');await p.locator('[data-watch=try]').click();await p.waitForSelector('#board .cell');
 await p.evaluate(()=>localStorage.removeItem('unfolded-games-v1'));await p.reload();await p.waitForTimeout(1500);await clear();
 if(!await p.locator('#board').count())await p.evaluate(()=>{const x=document.createElement('button');x.dataset.action='play';document.querySelector('#main').append(x);x.click()});
 await p.waitForSelector('#board .cell');await start();await p.locator('.dk-top [data-action=pause]').click();await p.waitForTimeout(400);assert.equal(await p.locator('#modal [data-action=film]').count(),0);say('without the recording there is no button');
 assert.deepEqual(errors,[]);await b.close();
})().catch(e=>{console.error('WRONG',e.message.slice(0,700));process.exit(1)});

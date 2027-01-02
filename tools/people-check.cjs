// Several people in a real browser: switching in the middle of a level, an older version on the same
// storage, the question after a break, removing and bringing back, a full disk, two tabs.
// node tools/people-check.cjs <dist> [older dist]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const D=path.resolve(process.argv[2]||'dist'),OLD=process.argv[3]&&path.resolve(process.argv[3]),K='unfolded-save-v1',L='unfolded-people-v1';
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',json:'application/json',webmanifest:'application/json'};
const saveAt=n=>({coins:1240,highest:n,stars:Object.fromEntries(Array.from({length:n-1},(_,i)=>[i+1,2])),streak:2,companions:{0:1,1:2},equipped:1,boosts:{cut:3,cross:3,prism:2},settings:{theme:'light',music:false,sound:false,motion:false,training:false},mode:'journey',journey:null,trial:null,seen:{}});
(async()=>{
 const b=await chromium.launch();let root=D;const errors=[];
 const fresh=async n=>{
  const c=await b.newContext({viewport:{width:393,height:852},serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:fs.readFileSync(root+'/'+u),contentType:T[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
  const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('http://x.test/seed',r=>r.fulfill({body:'<p>',contentType:'text/html'}));await p.goto('http://x.test/seed');
  await p.evaluate(([k,s])=>{if(s)localStorage[k]=JSON.stringify(s)},[K,n&&saveAt(n)]);await start(p);return p};
 const start=async p=>{await p.goto('http://x.test/');await p.waitForSelector('.hm-play')};
 const clear=async p=>{for(let i=0;i<9&&!await p.locator('#modal').isHidden();i++){await p.waitForTimeout(560);const go=p.locator('#modal :is(.dk-go,.close)');await(await go.count()?go.first():p.locator('#modal button').last()).click();await p.waitForTimeout(150)}};
 const disk=(p,k)=>p.evaluate(k=>localStorage[k]??null,k),list=async p=>JSON.parse(await disk(p,L));
 const again=p=>p.waitForEvent('load'),tap=(p,s)=>p.locator(s).first().click();
 const swap=async(p,id)=>{await tap(p,'.pp-me');const l=again(p);await tap(p,'.pp-card[data-id="'+id+'"]');await l;await p.waitForSelector('.hm-play, #board')};
 const say=x=>console.log('ok  '+x);

 // 1. One player: no trace but the row in Settings.
 const p=await fresh(45);await clear(p);
 assert.equal(await p.locator('.pp-me').count(),0);assert.equal(await disk(p,L),null);
 await tap(p,'[data-action=settings]');assert.equal(await p.locator('.pp-set').innerText(),'Add another player');
 say('one player sees one row in Settings');
 // 2. Play a move, then add somebody. The half played board must come back as it was.
 await tap(p,'#modal .close');await tap(p,'.hm-play');
 const go=p.locator('[data-action=start-board]');await go.waitFor().then(()=>p.waitForTimeout(600)).then(()=>go.click()).catch(()=>{});await p.waitForSelector('#board .cell');
 const v=await p.evaluate(()=>new URL(document.querySelector('script[type=module][src]').src).search);
 for(let n=0;n<2;n++){const m=await p.evaluate(async([v,k])=>{const s=JSON.parse(localStorage[k]),x=(await import('/engine.mjs'+v)).suggest(s[s.mode]);return [x.a,x.b]},[v,K]);for(const i of m)await p.locator('.cell[data-i="'+i+'"]').click();await p.waitForFunction(([k,n])=>{const s=JSON.parse(localStorage[k]);return s[s.mode].turn>n},[K,n]);await p.waitForTimeout(900)}
 // Play was left open on the board: switch from Settings there.
 await p.locator('[data-action=pause]:visible').first().click();await tap(p,'#modal [data-action=settings]');
 const board=JSON.parse(await disk(p,K)).journey;assert.equal(board.turn,2);
 await tap(p,'.pp-set');await tap(p,'.pp-pick[data-id="13"]');await p.fill('#ppName','<img src=x onerror=alert(1)>');
 const loaded=again(p);await tap(p,'[data-action=who-keep]');await loaded;await p.waitForSelector('.hm-play');
 const mia=(await list(p)).on;assert.match(mia,/^[a-z0-9]{8}$/);assert.equal(JSON.parse(await disk(p,K+'~'+mia)).highest,1);
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark','The new player has settings of their own');
 const same=async where=>{const j=JSON.parse(await disk(p,K)).journey;assert.deepEqual([j.turn,j.moves,j.score,JSON.stringify(j.tiles)],[board.turn,board.moves,board.score,JSON.stringify(board.tiles)],where)};
 await same('after adding');await clear(p);await swap(p,'first');await same('after coming back');
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'light');
 say('a half played board survives the switch, two taps there and back');
 // 3. The question after a break, answered by the one who was here.
 await p.evaluate(l=>{const d=JSON.parse(localStorage[l]);d.seen-=3600000;localStorage[l]=JSON.stringify(d)},L);
 // Leaving the page notes the time, so set it back once more on the way in.
 await p.addInitScript(l=>{if(sessionStorage.late){delete sessionStorage.late;const d=JSON.parse(localStorage[l]);d.seen-=3600000;localStorage[l]=JSON.stringify(d)}},L);
 await p.evaluate(()=>{sessionStorage.late=1});await start(p);
 assert.equal(await p.locator('#modal h2').innerText(),'Who’s playing?');assert.equal(await p.locator('.pp-card').count(),3);await tap(p,'.pp-card.on');await clear(p);
 await start(p);assert.equal(await p.locator('.pp-card').count(),0,'Not asked again at once');
 say('the question comes after a break and only then');
 // 4. An older version: the first player, unchanged, and everybody is there again afterwards.
 if(OLD){
  const other=await disk(p,K+'~'+mia),people=await disk(p,L);
  root=OLD;await start(p);await p.waitForTimeout(300);await same('in the older version');assert.equal(JSON.parse(await disk(p,K)).highest,45);assert.equal(await p.locator('.pp-me').count(),0);
  assert.equal(await disk(p,K+'~'+mia),other);assert.equal(JSON.parse(await disk(p,L)).people.length,JSON.parse(people).people.length);
  root=D;await start(p);await same('back in this version');assert.equal(await p.locator('.pp-me').count(),1);
  say('an older version plays the first save and leaves the others alone')
 }
 // 5. Reset touches one player. Removing asks twice and can be undone.
 await clear(p);await swap(p,mia);await clear(p);await tap(p,'[data-action=settings]');await tap(p,'[data-action=reset-confirm]');const r=again(p);await tap(p,'[data-action=reset]');await r;await p.waitForSelector('.hm-play');
 assert.equal(JSON.parse(await disk(p,K)).highest,45);await clear(p);await swap(p,'first');await clear(p);
 await tap(p,'.pp-me');await tap(p,'[data-action=who-list]');await tap(p,'[data-action=who-remove][data-id="'+mia+'"]');
 assert.equal(await p.locator('#modal img').count(),0,'A nickname is only text');
 await tap(p,'[data-action=who-sure]');assert.equal((await list(p)).people.filter(x=>x.gone).length,0,'Nothing yet');await tap(p,'[data-action=who-gone]');
 assert.equal((await list(p)).people.filter(x=>x.gone).length,1);assert(await disk(p,K+'~'+mia));
 await tap(p,'[data-action=who-back]');assert.equal((await list(p)).people.filter(x=>x.gone).length,0);
 say('reset is for one player, removing asks twice and comes back');
 // 6. The disk is full: nobody is switched and nothing is lost.
 await tap(p,'#modal .close');
 await p.evaluate(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&k!=='x')throw Object.assign(new DOMException('full','QuotaExceededError'));return set.call(this,k,v)}});
 await tap(p,'.pp-me');await tap(p,'.pp-card[data-id="'+mia+'"]');await p.waitForTimeout(500);assert.equal((await list(p)).on,'first');await same('on a full disk');
 say('a full disk switches nobody');
 // 7. Two tabs, two players: each keeps to their own save.
 await start(p);await clear(p);const q=await p.context().newPage();q.setDefaultTimeout(9000);q.on('pageerror',e=>errors.push(e.message));await start(q);await clear(q);await swap(q,mia);await clear(q);
 const was=await disk(p,K+'~'+mia);await p.bringToFront();await tap(p,'[data-action=settings]');await tap(p,'#modal [data-action=hints]');
 assert.equal(JSON.parse(await disk(p,K)).settings.hints,false);assert.equal(await disk(p,K+'~'+mia),was);assert.equal(await p.locator('#saveWarning').count(),0);
 say('two tabs for two players do not meet');
 // 8. A brand new player on a brand new device is asked nothing.
 const n=await fresh(0);assert.equal(await n.locator('.pp-me,.pp-card').count(),0);assert.equal(await disk(n,L),null);
 say('a new device asks nothing');
 assert.deepEqual(errors,[]);await b.close()
})().catch(e=>{console.error(e);process.exit(1)});

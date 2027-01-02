// Several people in a real browser: switching in the middle of a level, an older version on the same
// storage, the question after a break, removing and bringing back, a full disk, two tabs.
// node tools/people-check.cjs <dist> [older dist ...]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const D=path.resolve(process.argv[2]||'dist'),OLD=process.argv.slice(3).map(x=>path.resolve(x)),K='unfolded-save-v1',L='unfolded-people-v1';
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',json:'application/json',webmanifest:'application/json'};
const version=dir=>(fs.readFileSync(dir+'/online.mjs','utf8').match(/VERSION='([^']+)/)||[])[1];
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
 const clear=async(p,stay)=>{for(let i=0;i<9&&!await p.locator('#modal').isHidden();i++){await p.waitForTimeout(560);if(await p.locator('#modal .ag').count()){for(const k of {age:['n3','n0','age','agree'],agree:['agree'],grownup:['later']}[await p.locator('#modal .ag').getAttribute('data-step')]){const b=p.locator('#modal [data-action=age][data-id='+k+']');if(k==='agree'&&!await b.count())continue;await b.click();await p.waitForTimeout(80)}await p.waitForTimeout(600);if(!stay&&!await p.locator('.hm-play').count())await start(p);continue}const go=p.locator('#modal :is(.dk-go,.close)');await(await go.count()?go.first():p.locator('#modal button').last()).click();await p.waitForTimeout(150)}};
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
 // Five people by now, four of them with games of their own.
 await p.evaluate(([K,L,s])=>{const d=JSON.parse(localStorage[L]);[2,5,8].forEach((face,i)=>{const id='aaaaaaa'+i;d.people.push({id,face,name:'P'+i,at:1});for(const end of ['','-recovery','-code-v1','-place-v1'])localStorage[K+'~'+id+end]=end?'{"of":'+i+'}':JSON.stringify({...s,highest:10+i})});localStorage[L]=JSON.stringify(d)},[K,L,saveAt(9)]);
 const others=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.includes('~')).sort()));
 for(const old of OLD){
  const other=await others(),people=await disk(p,L);
  root=old;await start(p);await p.waitForTimeout(300);await same('in the older version');assert.equal(JSON.parse(await disk(p,K)).highest,45);assert.equal(await p.locator('.pp-me').count(),0);
  await clear(p);await tap(p,'[data-action=settings]');await tap(p,'#modal [data-action=motion]');const wrote=JSON.parse(await disk(p,K)).settings.motion;
  // safekeep.mjs lets a build write a save of its own version or older. A newer one it opens, and says it will not write.
  if(version(old)===version(D)){assert.equal(wrote,true,'The same version saves');await tap(p,'#modal [data-action=motion]')}
  else{assert.equal(wrote,false,'An older version does not write a newer save');assert.match(await p.locator('#saveWarning').innerText(),/newer version/)}
  assert.equal(await others(),other);assert.equal(JSON.parse(await disk(p,L)).people.length,JSON.parse(people).people.length);
  root=D;await start(p);await same('back in this version');assert.equal(await p.locator('.pp-me').count(),1);
  say('version '+version(old)+' ('+path.basename(path.dirname(old))+') opens the first game'+(version(old)===version(D)?' and saves it':', read only')+', and leaves four others alone')
 }
 await p.evaluate(([K,L])=>{const d=JSON.parse(localStorage[L]);d.people=d.people.filter(x=>!/^aaaaaaa/.test(x.id));localStorage[L]=JSON.stringify(d);for(const k of Object.keys(localStorage))if(k.includes('~aaaaaaa'))localStorage.removeItem(k)},[K,L]);await start(p);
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
 // Both play at once. Every write is noted: none may carry the other's name.
 for(const w of [p,q])await w.evaluate(()=>{window.wrote=new Set();const set=Storage.prototype.setItem,del=Storage.prototype.removeItem;Storage.prototype.setItem=function(k,v){if(this===localStorage)wrote.add(k);return set.call(this,k,v)};Storage.prototype.removeItem=function(k){if(this===localStorage)wrote.add(k);return del.call(this,k)}});
 await tap(p,'#modal .close');
 const board2=async w=>{await tap(w,'.hm-play');await w.waitForTimeout(600);for(let i=0;i<5&&!await w.locator('#modal').isHidden();i++){const g=w.locator('#modal :is([data-action=start-board],.dk-go)');if(await g.count())await g.first().click().catch(()=>{});await w.waitForTimeout(600)}await w.waitForSelector('#board .cell')};
 await board2(p);await board2(q);
 const turns=async(w,k)=>{const s=JSON.parse(await disk(w,k));return s[s.mode].turn};
 const go2=async(w,k)=>{const n=await turns(w,k),m=await w.evaluate(async([v,k])=>{const s=JSON.parse(localStorage[k]),x=(await import('/engine.mjs'+v)).suggest(s[s.mode]);return [x.a,x.b]},[v,k]);for(const i of m)await w.locator('.cell[data-i="'+i+'"]').click({timeout:4000}).catch(()=>{});await w.waitForFunction(([k,n])=>{const s=JSON.parse(localStorage[k]);return s[s.mode].turn>n},[k,n])};
 const mk=K+'~'+mia;await p.bringToFront();await go2(p,K);await q.bringToFront();await go2(q,mk);await p.bringToFront();await p.waitForTimeout(700);await go2(p,K);
 const wp=await p.evaluate(()=>[...wrote]),wq=await q.evaluate(()=>[...wrote]);
 assert(wp.includes(K)&&!wp.some(k=>k.includes('~')),'Dad wrote '+wp);assert(wq.includes(mk)&&wq.every(k=>k.includes('~'+mia)||k===L||/-(stats|tally)-v1$/.test(k)),'Mia wrote '+wq);
 assert.equal(JSON.parse(await disk(p,K)).highest,45);assert.equal(JSON.parse(await disk(p,mk)).highest,1);
 say('two windows play at once and write only under their own keys');await q.close();
 // A backup file of one person asks before it goes into another's game, and says into whose.
 await start(p);await clear(p);await swap(p,'first');await clear(p);const file=await p.evaluate(async([v,k])=>(await import('/transfer.mjs'+v)).encodeSave(JSON.parse(localStorage[k])),[v,mk]),mine=await disk(p,K);
 await tap(p,'[data-action=settings]');await tap(p,'#modal [data-action=saves]');await p.setInputFiles('#saveFile',{name:'mia.json',mimeType:'application/json',buffer:Buffer.from(file)});
 await p.waitForFunction(()=>/^Load this save for Pip/.test(document.querySelector('#modal h2')?.innerText));assert.equal(await disk(p,K),mine,'Nothing before a yes');await tap(p,'#modal [data-action=saves]');assert.equal(await disk(p,K),mine);
 say('a backup file says whose game it would replace, and asks');
 // Storage switched off, as some private windows do: one game that says it cannot be kept, no second player.
 {const c=await b.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:fs.readFileSync(root+'/'+u),contentType:T[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
  await c.addInitScript(()=>Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('no','SecurityError')}}));const w=await c.newPage();w.setDefaultTimeout(9000);w.on('pageerror',e=>errors.push(e.message));await start(w);assert.equal(await w.locator('#saveWarning').count(),1);
  await clear(w,true);if(!await w.locator('.hm-play').count()){await w.locator('[data-action=pause]:visible').first().click();await w.locator('#modal [data-action=settings]').click()}else await w.locator('[data-action=settings]').first().click();await w.locator('[data-action=who-add]').click();await w.locator('[data-action=who-keep]').click();await w.waitForTimeout(400);assert.equal(await w.locator('.hm-play,#board').count(),1);assert.match(await w.locator('#toast').innerText(),/no room|won’t|space/i);await c.close();say('without storage nobody is added and the game still runs')}
 // 8. A brand new player on a brand new device is asked nothing.
 const n=await fresh(0);assert.equal(await n.locator('.pp-me,.pp-card').count(),0);assert.equal(await disk(n,L),null);
 say('a new device asks nothing');
 assert.deepEqual(errors,[]);await b.close()
})().catch(e=>{console.error(e);process.exit(1)});

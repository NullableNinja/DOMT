// How a new version reaches somebody who plays. Serves a release, then the next one, and looks at the page.
// node tools/update-check.cjs <work folder> [older dist folders, as name=path ...] [only=part of a name]
// The work folder receives copies of this tree with other version numbers (about 60 MB each).
const L=require('./speed/lib.cjs'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const TREE=path.join(__dirname,'..'),WORK=path.resolve(process.argv[2]),args=process.argv.slice(3),only=args.find(x=>x.startsWith('only='))?.slice(5)||'';
const older=args.filter(x=>!x.startsWith('only=')).map(x=>x.split('='));
fs.mkdirSync(WORK,{recursive:true});
function release(v){const to=path.join(WORK,'v'+v);fs.rmSync(to,{recursive:true,force:true});fs.mkdirSync(to);
 for(const f of fs.readdirSync(TREE))if(!/^(\.git|node_modules|art-source|docs|output)$/.test(f))fs.cpSync(path.join(TREE,f),path.join(to,f),{recursive:true});
 for(const [f,a,b] of [['dist/online.mjs',/VERSION='[\d.]+'/,"VERSION='"+v+"'"],['dist/app.mjs',/createVault\(KEY,'[\d.]+'\)/,"createVault(KEY,'"+v+"')"]]){const p=path.join(to,f),t=fs.readFileSync(p,'utf8');if(!a.test(t))throw Error(f);fs.writeFileSync(p,t.replace(a,b))}
 execFileSync('node',['make-worker.mjs'],{cwd:to,stdio:'ignore'});return path.join(to,'dist')}
const HERE=path.join(TREE,'dist'),B=release('3.9.1'),C=release('3.9.2'),mine=/VERSION='([\d.]+)'/.exec(fs.readFileSync(HERE+'/online.mjs','utf8'))[1];
let bad=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const check=(name,ok,x='')=>{if(!ok)bad++;console.log((ok?'ok   ':'BAD  ')+name+(x===''?'':'  '+x))};
const version=p=>p.evaluate(async()=>{const s=document.querySelector('script[type=module][src]').src;return (await import(s.replace('app.mjs','online.mjs'))).VERSION});
const save=p=>p.evaluate(()=>{const s=JSON.parse(localStorage['unfolded-save-v1']),b=s[s.mode];return JSON.stringify([s.highest,s.coins,s.mode,b?.level,b?.turn,b?.moves,b?.score,b?.tiles?.map(t=>t&&[t.kind??t.k??t.c,t.power??t.p])])});
const waiting=p=>p.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting);
// waitForFunction takes a promise for an answer, so this asks itself.
const until=async(p,f,ms=90000)=>{for(const end=Date.now()+ms;Date.now()<end;await sleep(200))if(await p.evaluate(f).catch(()=>false))return true;return false};
const installed=p=>until(p,()=>navigator.serviceWorker.controller&&navigator.serviceWorker.getRegistration().then(r=>r.active?.state==='activated'&&!r.installing&&!r.waiting));
const arrived=p=>until(p,()=>navigator.serviceWorker.getRegistration().then(r=>!!r.waiting));
const ask=p=>p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update().catch(()=>{})});
const open=p=>p.waitForSelector('.hm-play,.cell:not(.hole)',{timeout:60000}).then(()=>p.waitForFunction(()=>!document.getElementById('fold'))).then(()=>sleep(700));
const again=async p=>{await p.reload().catch(()=>{});await open(p)};
const loads=p=>{let n=0;p.on('framenavigated',f=>{if(f===p.mainFrame())n++});return ()=>{const x=n;n=0;return x}};
const hide=(p,on)=>p.evaluate(on=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>on});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>on?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))},on).catch(()=>{});
const caches_=p=>p.evaluate(async()=>(await caches.keys()).filter(k=>/^domt-https/.test(k)).length);
const first=async(w,root,n=60)=>{w.root=root;w.fresh=true; // No other store than the worker's own, so a mix would show.
 w.down=false;w.delay=0;w.hold=null;const p=await L.page(w,n,{sw:true,motion:false});await L.clear(p);check('  first visit, offline copy stands',await installed(p));return p};
const half=async p=>{await L.play(p);for(let i=0;i<2;i++){await L.move(p);await sleep(1600)}};
const PARTS={
 async 'a refresh brings it'(w){const p=await first(w,HERE),n=loads(p);await half(p);const was=await save(p);
  w.root=B;await ask(p);check('it waits',await arrived(p));check('the board in play is left alone',await p.locator('.up-note').count()===0&&await version(p)===mine);n();
  await again(p);check('one refresh, new version',await version(p)==='3.9.1',await version(p));const k=n();check('loaded twice, not more',k===2,k);
  check('half a board is as it was',await save(p)===was);await sleep(5500);n();await again(p);check('the next start loads once',n()===1);check('the old files are gone',await caches_(p)===1,await caches_(p));
  check('no errors',!p.err.length,p.err.join().slice(0,300));await p.context().close()},
 async 'in the middle of a move'(w){const p=await first(w,HERE);await half(p);w.root=B;await ask(p);await arrived(p);const before=await save(p);
  await L.move(p);await sleep(60);await again(p);const now=await save(p);check('new version',await version(p)==='3.9.1');check('the board is the one before or after the move',!!JSON.parse(now)[3]&&JSON.parse(now)[3]===JSON.parse(before)[3]&&[0,1].includes(JSON.parse(now)[4]-JSON.parse(before)[4]),now.slice(0,60));
  await L.play(p);check('and it goes on',await L.move(p));await p.context().close()},
 async 'the note on the map, and Settings'(w){const p=await first(w,HERE);w.root=B;await ask(p);await arrived(p);check('the note comes by itself',await until(p,()=>!!document.querySelector('.up-note'),8000));
  await p.screenshot({path:WORK+'/note-393.png'});
  for(const [W,H] of [[320,568],[568,320],[852,393]]){await p.setViewportSize({width:W,height:H});await sleep(500);await p.screenshot({path:WORK+'/note-'+W+'.png'})}await p.setViewportSize({width:393,height:852});
  const was=await save(p);await p.locator('.up-note').tap();await until(p,()=>!document.getElementById('fold'),20000);await open(p);check('a press brings it',await version(p)==='3.9.1');check('the save is the same',await save(p)===was);check('the note is gone',await p.locator('.up-note').count()===0);
  await p.screenshot({path:WORK+'/after-393.png'});await sleep(4500);
  w.root=C;await half(p);const b=await save(p);await ask(p);await arrived(p);await sleep(500);await p.evaluate(()=>document.querySelector('[data-action=settings]').click());
  const row=p.locator('.up-row button');check('Settings has the line',await until(p,()=>!!document.querySelector('.up-row'),5000));await row.scrollIntoViewIfNeeded();await p.screenshot({path:WORK+'/settings-393.png'});await p.setViewportSize({width:320,height:568});await row.scrollIntoViewIfNeeded();await p.screenshot({path:WORK+'/settings-320.png'});
  await row.tap();await sleep(1500);await open(p).catch(()=>{});await sleep(1200);check('from a board: new version',await version(p)==='3.9.2');check('back on the same board',await p.locator('.cell:not(.hole)').count()>20&&await save(p)===b);
  await L.clear(p);check('and it can be played on',await L.move(p));check('no errors',!p.err.length,p.err.join().slice(0,300));await p.context().close()},
 async 'two tabs'(w){const a=await first(w,HERE);const b=await L.tab(a.context(),w);await L.clear(b);await half(a);await hide(a,true);
  // Tab a plays on and has the last word about the save.
  await again(b);await again(a);await half(a);const was=await save(a);w.root=B;await ask(b);await arrived(b);const n=loads(a);await again(b);check('the refreshed tab has the new version',await version(b)==='3.9.1');
  const label=await a.evaluate(()=>new URL(document.querySelector('script[type=module][src]').src).search);
  check('the other tab keeps its own files',await a.evaluate(async([l,v])=>(await(await fetch('online.mjs'+l)).text()).includes("VERSION='"+v+"'"),[label,mine]));
  check('also with no network',await(async()=>{w.down=true;const x=await a.evaluate(async([l,v])=>(await(await fetch('online.mjs'+l)).text()).includes("VERSION='"+v+"'"),[label,mine]);w.down=false;return x})());
  await sleep(3500);check('a board in play is not taken away',n()===0);check('two sets of files while two are open',await caches_(b)===2,await caches_(b));
  await hide(a,false);await a.locator('.topbar [data-action=map],.brand,[data-action=home]').first().tap().catch(()=>{});await sleep(900);await L.clear(a);
  if(!await a.locator('.hm-play').count()){await a.evaluate(()=>document.querySelector('[data-action=map]')?.click());await sleep(800)}
  check('on the map it says so',await until(a,()=>!!document.querySelector('.up-note'),6000));
  n();await hide(a,true);await sleep(600);await open(a);check('out of sight on the map it follows',await version(a)==='3.9.1'&&n()>=1,await version(a));
  const now=JSON.parse(await save(a)),old=JSON.parse(was);check('the save is whole',now[0]===old[0]&&now[1]===old[1]&&now[3]===old[3],JSON.stringify(now).slice(0,70));
  await sleep(1500);check('once',n()===0);await b.close();await again(a);await sleep(5000);check('the old files are gone',await caches_(a)===1,await caches_(a));check('no errors',!a.err.concat(b.err).length,a.err.concat(b.err).join().slice(0,300));await a.context().close()},
 async 'offline'(w){const p=await first(w,HERE);await half(p);const was=await save(p);w.root=B;await ask(p);await arrived(p);w.down=true;await again(p);check('the downloaded version opens with no network',await version(p)==='3.9.1');check('the save is the same',await save(p)===was);await again(p);check('and once more',await version(p)==='3.9.1');w.down=false;
  await p.context().close();const q=await first(w,HERE);w.down=true;await again(q);check('no new version, no network: as today',await version(q)===mine);await q.context().close()},
 async 'slow line, and cut off'(w){const p=await first(w,HERE);await half(p);const was=await save(p);w.root=B;w.delay=40;
  let sent=0;w.hold=()=>{if(++sent>120)w.down=true};await ask(p);await sleep(3000);check('cut off: nothing waits',!await waiting(p),sent+' files sent');
  await again(p);check('the game starts as it was',await version(p)===mine&&await save(p)===was);w.down=false;w.hold=null;
  const t=Date.now();await again(p);check('slow line: the start does not wait for it',Date.now()-t<9000&&await version(p)===mine,Date.now()-t+' ms');
  await ask(p);check('the rest arrives',await arrived(p));await again(p);check('then a refresh brings it',await version(p)==='3.9.1'&&await save(p)===was);await p.context().close()},
 async 'hourly'(w){const p=await first(w,HERE);await p.addInitScript(()=>{const t=Date.now;window.skip=0;Date.now=()=>t()+skip});await again(p);await sleep(5500);await p.evaluate(()=>{window.asked=0;const u=ServiceWorkerRegistration.prototype.update;ServiceWorkerRegistration.prototype.update=function(){asked++;return u.call(this)}});
  const back=async()=>{await hide(p,true);await hide(p,false);return p.evaluate(()=>asked)};check('back after a minute: no question',await back()===0);await p.evaluate(()=>{skip=3.7e6});check('back after an hour: one',await back()===1);check('and not a second',await back()===1);await p.context().close()},
};
// Releases that do not know the question. This one takes over by itself there, and every open page must keep its own release whole.
const sha=b=>require('crypto').createHash('sha256').update(b).digest('hex');
const files=root=>JSON.parse(/const assets=(\[[\s\S]*?\]);/.exec(fs.readFileSync(root+'/sw.js','utf8'))[1]);
// Everything the page could ask for, by its bare name and with its label. What does not come from `root` is named.
const strange=async(p,root)=>{const list=files(root),got=await p.evaluate(async list=>{const l=new URL(document.querySelector('script[type=module][src]').src).search,out={};
  const hex=async r=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
  for(const f of list){out[f]=[];for(const u of /\.(mjs|css|json)$/.test(f)?[f,f+l]:[f])out[f].push(await fetch(u).then(hex,()=>'none'))}return out},list);
 return list.filter(f=>got[f].some(x=>x!==sha(fs.readFileSync(path.join(root,f)))))};
for(const [name,root] of older)PARTS['with '+name]=async w=>{const p=await first(w,root),c=p.context(),b=await L.tab(c,w);await L.clear(b);
  await again(p);await half(p);const was=await save(p),v=await version(p),lp=loads(p),lb=loads(b);
  const mixed=files(HERE).filter(f=>fs.existsSync(path.join(root,f))&&!fs.readFileSync(path.join(root,f)).equals(fs.readFileSync(path.join(HERE,f))));
  w.root=HERE;await ask(p);check('it takes over by itself',await until(p,()=>navigator.serviceWorker.getRegistration().then(async r=>r.active?.state==='activated'&&!r.waiting&&!r.installing&&(await caches.keys()).filter(k=>/^domt-https/.test(k)).length===2)));
  check('no page was loaded again',lp()===0&&lb()===0);check('nor when looked at again',await(async()=>{for(const x of [p,b]){await hide(x,true);await hide(x,false)}await sleep(1500);return lp()===0&&lb()===0})());
  check('the board is as it was',await save(p)===was&&await p.locator('.cell:not(.hole)').count()>20);
  for(const [down,say] of [[false,'with a line'],[true,'offline']]){w.down=down;for(const [x,who] of [[p,'the page in play'],[b,'the second tab']]){const odd=await strange(x,root);check(who+', '+say+': all '+files(root).length+' files are its own',!odd.length,odd.length?odd.length+' are not: '+odd.slice(0,8).join(' '):mixed.length+' differ in the new one')}}
  const t0=JSON.parse(await save(p))[4];await L.move(p);let t1=t0;for(let k=0;k<20&&t1===t0;k++){await sleep(400);t1=JSON.parse(await save(p))[4]}await sleep(1500);check('a move offline',t1>t0);
  // The browser puts the worker to sleep now and then. It has to know everybody again.
  const cdp=await c.newCDPSession(p);await cdp.send('ServiceWorker.enable');await cdp.send('ServiceWorker.stopAllWorkers');await sleep(800);const odd=await strange(b,root);check('also after the worker was asleep',!odd.length,odd.slice(0,8).join(' '));w.down=false;
  const now=await save(p);check('still '+v,await version(p)===v);await again(p);check('the first refresh brings this version',await version(p)===mine,await version(p));check('the save came along',await save(p)===now);
  check('the second tab keeps its own',!(await strange(b,root)).length);await b.close();await again(p);await sleep(5500);check('alone: the old files are gone',await caches_(p)===1,await caches_(p));
  w.root=B;await ask(p);await arrived(p);check('from here on it waits',await version(p)===mine);await again(p);check('and a refresh is enough',await version(p)==='3.9.1'&&await save(p)===now);
  // Now the way back is that older release, which does not answer.
  w.root=root;await ask(p);await arrived(p);const n=loads(p);await sleep(3200);check('no button that could not work',await p.locator('.up-note').count()===0);await again(p);check('a start with a deaf one waiting: as today',await version(p)==='3.9.1'&&n()<=2);
  await again(p);check('and no wait the second time',n()===1);const err=p.err.concat(b.err).filter(x=>!/ERR_FAILED|Failed to load/.test(x));check('no errors',!err.length,err.join().slice(0,300));await c.close()};
// A tab of that release that is loading at the moment, and a download that breaks off.
for(const [name,root] of older)PARTS['cut off after '+name]=async w=>{const p=await first(w,root);await half(p);const was=await save(p),v=await version(p);w.root=HERE;let n=0;w.hold=()=>{if(++n>200)w.down=true};await ask(p);await sleep(9000);
  check('half a release never takes over',!(await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>!!r.installing||!!r.waiting))),n+' files sent');const odd=await strange(p,root);check('the page has its own files',!odd.length,odd.slice(0,6).join(' '));
  w.hold=null;await again(p);check('offline it starts as it was',await version(p)===v&&await save(p)===was);w.down=false;await ask(p);await until(p,()=>navigator.serviceWorker.getRegistration().then(async r=>!r.installing&&!r.waiting&&(await caches.keys()).filter(k=>/^domt-https/.test(k)).length===2));await again(p);check('the rest arrives, then a refresh',await version(p)===mine&&await save(p)===was,await version(p));await p.context().close()};
(async()=>{const w=await L.start({root:HERE});for(const [k,f] of Object.entries(PARTS)){if(only&&!k.includes(only))continue;console.log('-- '+k);try{await f(w)}catch(e){bad++;console.log('BAD  '+k+': '+e.message.slice(0,400))}for(const c of w.b.contexts())await c.close().catch(()=>{})}
 console.log(bad?bad+' bad':'ok');await w.b.close();process.exit(bad?1:0)})();

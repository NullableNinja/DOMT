// The first questions in a real browser, on the stand-in host of tools/speed: who sees what, what is sent, what comes back.
//   NODE_PATH=$(npm root -g) node tools/age-check.cjs [folder for screenshots] [part of a name] [dist]
// It sees which release state the build is in. For the other one: tools/age-approved.mjs.
const L=require('./speed/lib.cjs'),assert=require('assert'),path=require('path');const out=process.argv[2]==='-'?'':process.argv[2],root=path.resolve(process.argv[4]||path.join(__dirname,'../dist'));
const code=require('fs').readFileSync(root+'/age.mjs','utf8'),A=/^export const APPROVED=true/m.test(code),KIDS=/^export const ALL_CHILDREN=true/m.test(code);
const yes=async p=>{if(A)await p.click('[data-id=agree]')},alone=async p=>{if(A){await p.waitForSelector('[data-id=later]');await p.click('[data-id=later]')}};
const SLOT='unfolded-save-v1-age-v1',shot=(p,n)=>out?p.screenshot({path:path.join(out,n+'.png')}):0;
const tap=async(p,digits,ok='.ag-ok')=>{for(const c of digits)await p.click('[data-action=age][data-id=n'+c+']');await p.click(ok)};
const until=(p,x)=>p.waitForFunction(x=>document.querySelector('.ag')?.dataset.step===x,x);
const step=p=>p.evaluate(()=>document.querySelector('.ag')?.dataset.step||null),notes=p=>p.evaluate(k=>JSON.parse(localStorage[k]||'null'),SLOT);
const solve=async p=>{const t=await p.textContent('.ag-big'),[a,b]=t.match(/is (\d+) × (\d+)/).slice(1).map(Number);return String(a*b)};
const fresh=async(w,o={})=>{const p=await L.page(w,0,{human:true,noAge:true,noGoto:true,...o});await p.goto(w.url+(o.hash||''));return p};
const old=async(w,o={})=>{const p=await L.page(w,o.level||25,{human:true,noAge:true,noGoto:true,...o});if(o.before)await p.addInitScript(o.before);await p.goto(w.url);return p};
const everybodyAChild={async 'children only: no question'(w){const p=await fresh(w);if(A)await alone(p);else{await p.waitForSelector('.hm-play');await p.waitForTimeout(500);assert.equal(await step(p),null);await p.click('.hm-play')}await p.waitForSelector('.cell:not(.hole)');
  await p.goto(w.url+'?2');await p.waitForSelector('.hm-play');await p.click('[data-action=settings]');assert.equal(await p.locator('[data-action=stats]').count(),0);await p.click('[data-id=about]');await until(p,'about');assert.equal(await p.locator('[data-id=change]').count(),0);await p.click('#modal .close');await p.click('#modal [data-action=cloud]');await until(p,'sum');assert.equal(w.sent.length,0);return p}};
const cases=KIDS?everybodyAChild:{
 async 'new, 34'(w){const p=await fresh(w);await p.waitForSelector('.ag');await p.waitForTimeout(500);assert.equal(w.sent.length,0,'nothing sent before the answer');
  assert.equal(await p.evaluate(()=>!!document.getElementById('fold')),false);await p.keyboard.press('Escape');assert.equal(await step(p),'age','Escape does not skip it');
  await p.keyboard.type('134');await p.keyboard.press('Enter');assert.equal(await step(p),'age');assert.match(await p.textContent('#ageNote'),/odd/);
  await p.keyboard.type('34');await p.keyboard.press('Enter');if(A){assert.equal(await step(p),'agree');
  await p.reload();await p.waitForSelector('.ag');assert.equal(await step(p),'agree','a reload does not bring the age back')}
  await yes(p);await p.waitForSelector('.cell:not(.hole)');assert.equal(await p.evaluate(()=>document.body.dataset.page),'play');
  assert.deepEqual(await notes(p),A?{group:'grown',by:'self',terms:'2027-01',ok:[],met:'2027-01'}:{group:'grown',by:null,terms:null,ok:[],met:'keeps-1'});
  await p.waitForTimeout(400);assert.ok(w.sent.some(x=>x.f==='domt_tally'),'the day counts once there is an answer');
  await p.reload();await p.waitForSelector('.hm-play,.cell:not(.hole)');assert.equal(await step(p),null,'asked once');return p},
 async 'new, 9'(w){const p=await fresh(w);await p.waitForSelector('.ag');await tap(p,'9');await alone(p);await p.waitForSelector('.cell:not(.hole)');
  await p.goto(w.url+'?2');await p.waitForSelector('.hm-play');await p.waitForTimeout(500);assert.equal(await step(p),null,'not asked again');
  await p.click('[data-action=settings]');assert.equal(await p.locator('[data-action=stats]').count(),0,'no switch for totals');await shot(p,'settings-child');
  await p.click('#modal [data-action=cloud]');await until(p,'sum');await shot(p,'sum');await tap(p,'5');assert.match(await p.textContent('#ageNote'),/another/);
  await p.click('#modal .close');assert.equal(await p.textContent('#modal h2'),'Settings','Settings comes back');
  await p.click('#modal [data-action=cloud]');await until(p,'sum');await tap(p,await solve(p));await p.waitForSelector('#cloudRecord');assert.deepEqual((await notes(p)).ok,['cloud']);
  await p.evaluate(()=>{const m=document.getElementById('modal');m.innerHTML='<div class="dialog"><h2 id="won">Won</h2><button data-action="pass-send" data-link="#file/c/12/4210/0">Share</button></div>';window.shared=[];navigator.share=async x=>{shared.push(x.url)}});
  await p.click('[data-action=pass-send]');assert.equal(await step(p),'sum');await tap(p,await solve(p));await p.waitForFunction(()=>shared.length);assert.equal(await p.locator('#won').count(),1,'the result comes back');
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')));await p.waitForTimeout(300);assert.ok(!w.sent.some(x=>/count|tally/.test(x.f)),'no totals: '+JSON.stringify(w.sent));return p},
 async 'new, 9, grown-up agrees'(w){if(!A)return;const p=await fresh(w);await p.waitForSelector('.ag');await tap(p,'9');await p.click('[data-id=adult]');await p.waitForSelector('.cell:not(.hole)');const d=await notes(p);assert.equal(d.by,'adult');assert.deepEqual(d.ok,[]);return p},
 async 'new, a friend sent a link'(w){const p=await fresh(w,{hash:'#file/c/12/4210/0'});await p.waitForSelector('.ag');await tap(p,'14');await yes(p);await p.waitForSelector('#modal .dk-go');assert.match(await p.textContent('#modal'),/4,210/);return p},
 async 'new, rescue link'(w){const p=await fresh(w,{hash:'#recover'});await p.waitForSelector('#modal h2');assert.match(await p.textContent('#modal h2'),/recovery/);await p.click('#modal .close');assert.equal(await step(p),null);return p},
 async 'a child comes back after a week'(w){if(!A)return;const p=await old(w,{before:()=>{const day=Math.floor(Date.now()/864e5);localStorage['unfolded-save-v1-age-v1']??=JSON.stringify({group:'child',by:null,terms:null,ok:[],met:'2027-01',day:day-9})}});await p.waitForSelector('.ag');assert.equal(await step(p),'grownup');await p.click('[data-id=later]');await p.reload();await p.waitForSelector('.hm-play');await p.waitForTimeout(500);assert.equal(await step(p),null);return p},
 async 'agreed once the pages are approved'(w){if(!A)return;const p=await old(w,{before:()=>{localStorage['unfolded-save-v1-age-v1']??=JSON.stringify({group:'grown',by:null,terms:null,ok:[],met:'keeps-1'})}});await p.waitForSelector('.ag');assert.equal(await step(p),'agree');await yes(p);assert.equal((await notes(p)).by,'self');return p},
 async 'new, 17'(w){const p=await fresh(w);await p.waitForSelector('.ag');await tap(p,'17');await yes(p);await p.waitForSelector('.cell:not(.hole)');await p.waitForTimeout(300);await p.evaluate(()=>dispatchEvent(new Event('pagehide')));await p.waitForTimeout(300);assert.equal(w.sent.length,0,'nothing is counted');
  await p.goto(w.url+'?2');await p.waitForSelector('.hm-play');await p.click('[data-action=settings]');assert.equal(await p.getAttribute('[data-action=stats]','aria-checked'),'false');return p},
 async 'plays already, closes it'(w){const p=await old(w);await p.waitForSelector('.ag');await shot(p,'existing');const before=await p.evaluate(()=>localStorage['unfolded-save-v1']);await p.click('#modal .close');assert.equal(await p.locator('#modal').isHidden(),true);
  assert.equal(await p.evaluate(()=>localStorage['unfolded-save-v1']),before,'the save is untouched');await p.reload();await p.waitForSelector('.hm-play');await p.waitForTimeout(500);assert.equal(await step(p),null,'once');
  await L.play(p);assert.equal(w.sent.length,0,'no totals without an answer');return p},
 async 'plays already, 34'(w){const p=await old(w);await p.waitForSelector('.ag');await tap(p,'34');await yes(p);await p.waitForTimeout(300);assert.equal(await step(p),null);assert.equal(await p.evaluate(()=>document.body.dataset.page),'map','stays on the map');
  await p.click('[data-action=settings]').catch(async()=>{await L.clear(p);await p.click('[data-action=settings]')});assert.equal(await p.getAttribute('[data-action=stats]','aria-checked'),'true');await shot(p,'settings-grown');
  await p.click('[data-action=age][data-id=about]');await until(p,'about');await shot(p,'about');await p.click('[data-id=change]');await tap(p,'14');await yes(p);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage['unfolded-save-v1-stats-v1']).on),false,'13 to 15: totals start off');return p},
 async 'plays already, 14, had totals on'(w){const p=await old(w,{level:40,before:()=>{localStorage['unfolded-save-v1-stats-v1']??=JSON.stringify({on:true,queue:[{m:'journey',l:3,e:'loss'}],at:{}})}});await p.waitForSelector('.ag');await tap(p,'14');await yes(p);await p.waitForTimeout(300);
  assert.equal(w.sent.filter(x=>/count|tally/.test(x.f)).length,0);return p},
 async 'a tablet for two'(w){const kid='abcdefgh',p=await old(w,{before:()=>{localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}';
   localStorage['unfolded-people-v1']??=JSON.stringify({v:1,on:'abcdefgh',seen:Date.now(),people:[{id:'first',face:0,name:'Big',at:0},{id:'abcdefgh',face:3,name:'Small',at:Date.now()}]})}});
  await p.waitForSelector('.ag');assert.equal(await step(p),'age','the second player is asked for an age of their own');await p.waitForTimeout(300);assert.equal(w.sent.length,0,'nothing before the answer');await tap(p,'9');await alone(p);await p.waitForSelector('.cell:not(.hole)');
  const d=await p.evaluate(()=>[localStorage['unfolded-save-v1-age-v1'],localStorage['unfolded-save-v1~abcdefgh-age-v1']].map(x=>JSON.parse(x).group));assert.deepEqual(d,['grown','child']);
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')));await p.waitForTimeout(300);assert.equal(w.sent.length,0);
  await p.goto(w.url+'?2');await p.waitForSelector('.hm-play');assert.equal(await step(p),null);await p.click('.pp-me');const l=p.waitForEvent('load');await p.click('.pp-card[data-id=first]');await l;await p.waitForSelector('.hm-play');await L.clear(p);await p.click('[data-action=settings]');
  assert.equal(await p.locator('[data-action=stats]').count(),1,'the grown-up has the switch');assert.equal(await p.getAttribute('[data-action=stats]','aria-checked'),'false','and it went off for the device');return p},
 async 'two people, one loading screen each'(w){let open;w.hold=u=>/\/app\.mjs/.test(u)?gate:0;let gate;
  const visit=async on=>{gate=new Promise(r=>open=r);const p=await L.page(w,40,{human:true,noAge:true,noGoto:true,w:320,h:568,theme:'dark'});
   await p.addInitScript(on=>{const s=JSON.parse(localStorage['unfolded-save-v1']);s.seen={plane:true};localStorage['unfolded-save-v1']=JSON.stringify(s);localStorage['unfolded-save-v1~abcdefgh']??=JSON.stringify({highest:1,settings:{theme:'light'}});
    localStorage['unfolded-people-v1']??=JSON.stringify({v:1,on,seen:Date.now(),people:[{id:'first',face:0,name:'Big',at:0},{id:'abcdefgh',face:3,name:'Small',at:Date.now()}]})},on);
   await p.goto(w.url,{waitUntil:'commit'});await p.waitForSelector('#fold.up');await shot(p,'load-'+on);
   return [p,await p.evaluate(()=>[document.documentElement.dataset.theme,document.querySelector('.fold-name').textContent,getComputedStyle(document.querySelector('.fold-pip')).display!=='none'])]};
  const [a,first]=await visit('first');assert.deepEqual(first,['dark','Paper Airplane',false]);open();await a.waitForSelector('.hm-play');
  const [p,second]=await visit('abcdefgh');assert.deepEqual(second,['light','',true],'the new player has a look of their own');open();
  await p.waitForSelector('.ag');await p.waitForTimeout(400);await shot(p,'second-age');const d=await p.evaluate(()=>{const x=document.querySelector('.age-dialog');return x.scrollHeight-x.clientHeight});assert.ok(d<=1,'it fits: '+d);
  await p.click('[data-id=other]');await p.waitForSelector('.pp-card[data-id=first]');await shot(p,'second-other');const l=p.waitForEvent('load');await p.click('.pp-card[data-id=first]');await l;await p.waitForSelector('.hm-play');return p},
 async 'pages, offline'(w){const p=await fresh(w,{sw:true});await p.waitForSelector('.ag');await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:45000});w.down=true;
  for(const f of A?['privacy','terms']:['keeps']){await p.goto(w.url+f+'.html');assert.match(await p.textContent('h1'),/Privacy|Terms|keeps/);assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('h1')).backgroundColor),'rgb(216, 52, 60)','its style is there')}w.down=false;return p}
};
(async()=>{const only=process.argv[3];let bad=0;
 await Promise.all(Object.entries(cases).filter(([n])=>!only||n.includes(only)).map(async([name,f],i)=>{const w=await L.start({root});w.stop=async()=>w.b.close();
  try{const p=await f(w);if(p)assert.deepEqual(p.err.filter(e=>!/ERR_|Failed to load/.test(e)),[]);console.log('ok  ',name)}catch(e){bad++;console.log('FAIL',name,e.message.slice(0,400))}await w.b.close()}));
 process.exit(bad?1:0)})();

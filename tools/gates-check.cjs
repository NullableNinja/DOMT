// The gates for grown-ups on the whole page: a made level leaves only after the question, and the corner of the
// settings knows who is 16. For a child, a player nobody has asked yet, and an adult.
//   NODE_PATH=$(npm root -g) node tools/gates-check.cjs [dist]
const L=require('./speed/lib.cjs'),assert=require('assert'),path=require('path'),root=path.resolve(process.argv[2]||path.join(__dirname,'../dist'));
const SLOT='unfolded-save-v1-age-v1';
(async()=>{let bad=0;
 for(const group of ['child','grown',null]){const w=await L.start({root});
  try{
   const p=await L.page(w,130,{human:true,noAge:true,noGoto:true});
   await p.addInitScript(([k,g])=>{if(g)localStorage[k]??=JSON.stringify({group:g,by:g==='grown'?'self':null,terms:null,ok:[],met:'keeps-1'});globalThis.gone=[];navigator.share=async x=>{gone.push(x)};navigator.canShare=()=>true},[SLOT,group]);
   await p.goto(w.url);await p.waitForSelector('.hm-play');await p.waitForTimeout(600);
   // One level on the shelf that its maker has beaten.
   await p.evaluate(async()=>{const v=new URL(document.querySelector('script[type=module][src]').src).search,m=await import('./maker.mjs'+v),c=await import('./maker-code.mjs'+v),s=await import('./maker-store.mjs'+v),l=m.newDraft();l.goals=[{c:0,n:10}];l.obstacles[9]={type:'crate',hp:1,max:1};
    const say=x=>{try{return c.writeLevel(x)}catch{return null}};let code=say(l);if(!code||!c.readLevel(code)){const r=m.surprise(JSON.parse(localStorage['unfolded-save-v1']),()=>.4);code=say(r.level||r)}
    const shelf=s.shelfHere?.()||s.openShelf();shelf.put(code);shelf.beat(code,true,7,40)});
   await p.reload();await p.waitForSelector('.hm-play');await p.waitForTimeout(700);
   for(let i=0;i<6&&await p.locator('#modal').isVisible();i++){await p.locator('#modal :is(.close,[data-action=close],[data-action*=later],[data-action*=skip])').first().click({timeout:2000}).catch(()=>p.locator('#modal button:visible').last().click({timeout:2000}).catch(()=>{}));await p.waitForTimeout(500)}
   const sum=()=>p.evaluate(()=>/\d+ × \d+/.test(document.getElementById('modal').innerText)),asked=()=>p.evaluate(()=>document.querySelector('#modal .ag')?.dataset.step||null),gone=()=>p.evaluate(()=>gone.length);
   await p.evaluate(()=>document.querySelector('nav [data-tab=hq],[data-tab=hq]')?.click());await p.waitForTimeout(700);
   if(!await p.locator('[data-action=maker]:visible').count()){await p.locator('[data-action=things]:visible').first().click();await p.waitForTimeout(700)}
   await p.locator('[data-action=maker]:visible').first().click();await p.waitForSelector('[data-mk=send]:visible');
   await p.locator('[data-mk=send]:visible').first().click();await p.waitForTimeout(900);
   if(group==='grown'){assert.equal(await gone(),1,'an adult just sends');assert.equal(await p.locator('#modal').isVisible(),false)}
   else{
    assert.equal(await gone(),0,'nothing leaves before the question');assert.equal(await asked(),group?'sum':'age');
    if(group){const [a,b]=(await p.textContent('#modal .ag-big')).match(/(\d+) × (\d+)/).slice(1).map(Number);for(const c of String(a*b))await p.click('[data-action=age][data-id=n'+c+']');await p.click('.ag-ok');await p.waitForFunction(()=>gone.length===1);assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage[k]).ok,SLOT),['share'])}
    else await p.locator('#modal .close').click();
   }
   await p.goto(w.url+'?2');await p.waitForSelector('.hm-play');await p.waitForTimeout(700);
   for(let i=0;i<6&&await p.locator('#modal').isVisible();i++){await p.locator('#modal :is(.close,[data-action=close],[data-action*=later])').first().click({timeout:2000}).catch(()=>{});await p.waitForTimeout(500)}
   await p.click('[data-action=settings]');await p.locator('[data-action=gr-open]').click();await p.waitForTimeout(500);
   assert.equal(await sum(),group!=='grown','the sum in front of the corner');assert.equal(await p.locator('[data-action=gr-limit]').count()>0,group==='grown');
   assert.deepEqual(p.err.filter(e=>!/ERR_|Failed to load|vibrate/.test(e)),[]);console.log('ok  ',group||'nobody asked yet');
  }catch(e){bad++;console.log('FAIL',group,e.message.slice(0,500))}
  await w.b.close()}
 // Wiping or replacing a whole game: under 13 each way asks the sum, and away from the sum is back where it was.
 for(const group of ['child','teen','grown']){const w=await L.start({root});
  try{
   const p=await L.page(w,38,{human:true,noAge:true,noGoto:true});
   await p.addInitScript(([k,g])=>{localStorage[k]??=JSON.stringify({group:g,by:g==='child'?'adult':'self',terms:null,ok:['cloud'],met:'keeps-1'});
    const s=localStorage['unfolded-save-v1'];localStorage['unfolded-save-v1~miamiami']??=s;localStorage['unfolded-save-v1~miamiami-age-v1']??='{"group":"teen","by":"self","ok":[]}';
    localStorage['unfolded-people-v1']??=JSON.stringify({v:1,on:'first',seen:Date.now(),people:[{id:'first',face:0,name:'Ben',at:1},{id:'miamiami',face:3,name:'Mia',at:2}]})},[SLOT,group]);
   await p.goto(w.url);await p.waitForSelector('.hm-play');await p.waitForTimeout(700);
   const M='#modal ',tap=q=>p.locator(M+q).first().click(),step=()=>p.evaluate(()=>document.querySelector('#modal .ag')?.dataset.step||''),title=()=>p.evaluate(()=>document.querySelector('#modal h2')?.textContent||''),level=()=>p.evaluate(()=>JSON.parse(localStorage['unfolded-save-v1']).highest);
   const away=async()=>{for(let i=0;i<6&&await p.locator('#modal').isVisible();i++){await p.locator('#modal .close, #modal [data-action=close]').first().click({timeout:2000}).catch(()=>{});await p.waitForTimeout(400)}},settings=async()=>{await away();await p.click('[data-action=settings]');await p.waitForTimeout(200)};
   const solve=async()=>{const [a,b]=(await p.textContent('#modal .ag-big')).match(/(\d+) × (\d+)/).slice(1).map(Number);for(const c of String(a*b))await tap('[data-action=age][data-id=n'+c+']');await tap('.ag-ok')};
   // what opens it, and the sheet it leads to
   const through=async(name,open,before,after)=>{
    await open();await p.waitForTimeout(450);
    if(group==='child'){assert.equal(await step(),'sum',name);if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],'gate-'+name.replace(/\W+/g,'-')+'.png')});await tap('.close');await p.waitForTimeout(200);assert.match(await title(),before,name+': back where it was');await open();await p.waitForTimeout(450);await solve();await p.waitForTimeout(250)}
    else assert.equal(await step(),'',name);
    assert.match(await title(),after,name)};
   await settings();await through('remove a player',async()=>{if(!await p.locator(M+'[data-action=who-remove]').count()){await tap('.pp-set');await tap('[data-action=who-list]')}await tap('[data-action=who-remove][data-id=miamiami]')},/Players/,/Remove Mia/);
   // The records stay open under the question: the same button works afterwards.
   await p.evaluate(k=>localStorage[k+'-code-v1']='0123456789ABCDEFGHJK','unfolded-save-v1');await settings();await tap('[data-action=cloud]');await tap('[data-action=cloud-erase]');
   await through('delete the cloud save',()=>tap('[data-action=cloud-wipe]'),/Cloud saves/,/Cloud saves/);await p.waitForFunction(()=>/Your cloud save is deleted/.test(document.querySelector('#modal').innerText));assert.equal(await p.evaluate(()=>localStorage['unfolded-save-v1-code-v1']??null),null);
   await settings();await through('start over',()=>tap('[data-action=reset-confirm]'),/Settings/,/Start over/);assert.equal(await level(),38);
   const load=async()=>{if(!await p.locator(M+'[data-action=accept-import]').count()){await tap('[data-action=saves]');const [d]=await Promise.all([p.waitForEvent('download'),tap('[data-action=export]')]);const text=require('fs').readFileSync(await d.path(),'utf8');
     await p.setInputFiles('#saveFile',{name:'s.json',mimeType:'application/json',buffer:Buffer.from(text)});await p.waitForSelector(M+'[data-action=accept-import]')}};
   await settings();await load();
   if(group==='child'){await tap('[data-action=accept-import]');await p.waitForTimeout(450);assert.equal(await step(),'sum','a file');await tap('.close');assert.match(await title(),/Load this save/);await tap('[data-action=accept-import]');await p.waitForTimeout(450);const l=p.waitForEvent('load');await solve();await l}
   else{const l=p.waitForEvent('load');await tap('[data-action=accept-import]');await l}
   await p.waitForSelector('.hm-play');assert.equal(await level(),38);
   assert.deepEqual(p.err.filter(e=>!/ERR_|Failed to load|vibrate/.test(e)),[]);console.log('ok  ','wipe or replace:',group);
  }catch(e){bad++;console.log('FAIL wipe',group,e.message.slice(0,500))}
  await w.b.close()}
 console.log(bad?'gates: '+bad+' failed':'gates ok');process.exit(bad?1:0)})();

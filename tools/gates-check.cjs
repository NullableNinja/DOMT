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
 console.log(bad?'gates: '+bad+' failed':'gates ok');process.exit(bad?1:0)})();

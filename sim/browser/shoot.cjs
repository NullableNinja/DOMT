const L=require('./lib.cjs');
const V={p393:[393,852],s320:[320,568],l412:[412,915],land:[852,393]};
(async()=>{const b=await L.chromium.launch(),M=await L.mods();
const views=(process.argv[2]||'p393').split(','),themes=(process.argv[3]||'dark').split(',');
const {COMP}=await import(__dirname+'/../../dist/office.mjs');
for(const v of views)for(const th of themes){const [w,h]=V[v];
 const base=JSON.parse(require('fs').readFileSync(__dirname+'/save-700.json'));
 const comp=Object.fromEntries(COMP.filter(c=>c.unlock<700).map(c=>[c.sprite,1]));
 const kinds=[...new Map(COMP.map(c=>[c.tool,c.sprite]))];
 const only=process.argv[4];
 {const stars={...base.stars,700:3,701:3,702:3},p=await L.open(b,700,{w,h,patch:{journey:null,mode:'journey',highest:703,stars,companions:comp,equipped:22,seen:{...base.seen,crew:undefined},settings:{...base.settings,theme:th}}});await p.waitForTimeout(3500);for(let i=0;i<5&&!(await L.txt(p)).includes('New tricks');i++){console.log(v,th,'first:',(await L.txt(p)).slice(0,60));await p.locator('#modal button').last().click({timeout:3000}).catch(()=>{});await p.waitForTimeout(1800)}await L.shot(p,v+'-'+th+'-letter');console.log(v,th,'letter:',(await L.txt(p)).slice(0,330));await p.context().close()}
 for(const [k,sp] of (only==='letter'?[]:only?kinds.filter(([k])=>only.split(',').includes(k)):v==='p393'&&th==='dark'?kinds:kinds.slice(0,2))){
  const p=await L.open(b,700,{w,h,patch:{journey:null,mode:'journey',companions:comp,equipped:sp,seen:{...base.seen,crew:k==='square'?undefined:true},settings:{...base.settings,theme:th,motion:true}}});
  const n=v+'-'+th+'-'+k,shot=x=>L.shot(p,n+'-'+x),T={timeout:4000};
  try{
  if(k==='square'){await p.waitForTimeout(1200);await shot('home');}
  const close=async()=>{for(let i=0;i<6&&!await p.locator('#modal').isHidden();i++){await p.locator('#modal button').last().click(T).catch(()=>{});await p.waitForTimeout(500)}};await close();
  await p.locator('.hm-play').first().click(T);await p.waitForTimeout(1500);if(!await p.locator('#modal').isHidden())await shot('begin');
  for(let i=0;i<4&&!await p.locator('.cell').count();i++){await p.locator('.dk-go').first().click(T).catch(()=>{});await p.waitForTimeout(900)}await close();
  const step=async()=>{const s=await L.save(p);const m=M.E.suggest(s.journey);for(const i of m.a===m.b?[m.a,m.a]:[m.a,m.b])await p.locator('.cell[data-i="'+i+'"]').click(T).catch(()=>{});await p.waitForTimeout(3500)};
  await step();await shot('charging');
  for(let i=0;i<9&&!await p.locator('.dk-mate.full').count();i++)await step();
  await shot('ready');await p.locator('.dk-mate').click(T);await p.waitForTimeout(600);await shot('armed');const fit=await p.locator('#boardstatus').evaluate(e=>e.scrollWidth<=e.clientWidth+1);console.log(n,'status',await p.locator('#boardstatus').innerText(),'fits',fit);
  const s=await L.save(p);const c=s.journey.tiles.map((t,i)=>i).filter(i=>s.journey.tiles[i]&&M.E.move(s.journey,i,i,{booster:k,record:false}).valid);const at=c.find(i=>i%s.journey.n>1&&i%s.journey.n<6&&i>18)??c[0];
  if(at!==undefined){await p.locator('.cell[data-i="'+at+'"]').click(T);await p.waitForTimeout(350);await shot('aim');{const q=await L.save(p);if(!q.journey.uses){console.log(n,'status',await p.locator('#boardstatus').innerText(),'fits',await p.locator('#boardstatus').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'toast',await p.locator('#toast.show').count());const nb=c.find(i=>i===at+1);if(nb!==undefined){await p.locator('.cell[data-i="'+nb+'"]').click(T);await p.waitForTimeout(200);console.log(n,'moved aim, uses',(await L.save(p)).journey.uses||0);await p.locator('.cell[data-i="'+at+'"]').click(T);await p.waitForTimeout(200)}}}
   let q=await L.save(p);if(!q.journey.uses){await p.locator('.cell[data-i="'+at+'"]').click(T);await p.waitForTimeout(450);await shot('fire')}await p.waitForTimeout(3500);await shot('used');q=await L.save(p);console.log(n,'uses',q.journey.uses,'free',q.journey.free,'moves',s.journey.moves,'->',q.journey.moves);
   await close();await p.locator('.dk-mate').click(T);await p.waitForTimeout(600);await shot('card')}
  if(k==='square'||k==='lines'){await p.reload();await p.waitForTimeout(1500);await close();await p.evaluate(()=>{});const s2=await L.save(p);console.log('after reload uses',s2.journey.uses);}
  }catch(e){console.log(n,'ERR',e.message.slice(0,300));await shot('err')}
  console.log(n,p.err.slice(0,4));await p.context().close();
 }}
await b.close()})();

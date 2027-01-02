const L=require('./lib.cjs');const fs=require('fs');
const C=[[61,1],[100,5],[104,3],[152,11],[203,10],[301,22],[305,2],[340,4],[701,16],[710,18],[1501,23],[1506,7],[2901,13],[2910,19],[3502,6]];
(async()=>{const b=await L.chromium.launch(),M=await L.mods();const {COMP}=await import(__dirname+'/../../dist/office.mjs');const {skillOf,ready,aimless}=await import(__dirname+'/../../dist/crew.mjs');
const F=__dirname+'/play.txt',done=fs.existsSync(F)?fs.readFileSync(F,'utf8'):'';for(const [lv,sp] of C){if(('\n'+done).includes('\n'+lv+' '))continue;const base=JSON.parse(fs.readFileSync(__dirname+'/save-700.json'));const stars={};for(let i=1;i<lv;i++)stars[i]=i%4?3:2;
 const p=await L.open(b,700,{patch:{highest:lv,stars,streak:3,journey:null,mode:'journey',companions:Object.fromEntries(COMP.filter(c=>c.unlock<lv).map(c=>[c.sprite,1])),equipped:sp,seen:{...base.seen,crew:true},settings:{...base.settings,motion:false,training:false}}});
 const T={timeout:3000};let skill='';
 const close=async()=>{for(let i=0;i<6&&!await p.locator('#modal').isHidden();i++){await p.locator('#modal button').last().click(T).catch(()=>{});await p.waitForTimeout(400)}};
 try{await close();await p.locator('.hm-play').first().click(T);await p.waitForTimeout(1200);for(let i=0;i<5&&!await p.locator('.cell').count();i++){await p.locator('.dk-go').first().click(T).catch(()=>{});await p.waitForTimeout(800)}await close();
 const B=M.P.policy(lv*31+sp);let s,g=0,start;
 for(;g++<70;){s=(await L.save(p)).journey;start??=s?.initialMoves+'/'+M.E.makeLevel(lv).moves;if(!s||s.status!=='playing')break;
  if(!await p.locator('#modal').isHidden()){await p.locator('#modal button').last().click(T).catch(()=>{});await p.waitForTimeout(400);continue}
  const k=skillOf(s);let taps;
  if(ready(s)&&!skill.includes('BAD')){await p.locator('.dk-mate').click(T);await p.waitForTimeout(150);let best=-1,at=-1;for(let i=0;i<s.tiles.length;i++){const q=M.E.move(s,i,i,{booster:k.tool,record:false});if(!q.valid)continue;const n=(aimless(k.tool)?1:M.E.skillCells(s,k.tool,i).reduce((a,j)=>a+1+(s.obstacles[j]?2:0),0));if(n>best){best=n;at=i}}
   if(at>=0){await p.locator('.cell[data-i="'+at+'"]').click(T);await p.waitForTimeout(200);const q=(await L.save(p)).journey;if(!q.uses)await p.locator('.cell[data-i="'+at+'"]').click(T);skill=k.tool+'@'+s.moves}else{skill='BAD none '+k.tool;await p.locator('.dk-mate').click(T).catch(()=>{})}}
  else{const m=B.choose(s);for(const i of m.a===m.b?[m.a,m.a]:[m.a,m.b])await p.locator('.cell[data-i="'+i+'"]').click(T).catch(()=>{})}
  for(let k=0;k<50;k++){await p.waitForTimeout(100);const z=(await L.save(p)).journey;if(z?.status!=='playing')break;if(!await p.locator('.dk-hint').first().isDisabled().catch(()=>false))break}}
 await p.waitForTimeout(3500);await L.shot(p,'play-'+lv);const e=(await L.save(p)).journey;
 const say=(...a)=>{const x=a.map(v=>Array.isArray(v)?JSON.stringify(v):String(v)).join(' ');console.log(x);fs.appendFileSync(F,x+'\n')};say(lv,COMP[sp].name,'moves',start,e?.status||s?.status,'left',s?.moves,'boss',s?.boss,'skill',skill,'steps',g,'err',p.err.slice(0,3),'|',(await L.txt(p)).slice(0,110));
 }catch(e){console.log(lv,sp,'ERR',e.message.slice(0,200));await L.shot(p,'play-err-'+lv)}await p.context().close()}
await b.close()})();

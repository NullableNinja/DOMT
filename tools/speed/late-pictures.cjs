// The board must be playable and show every piece while the pictures are late or missing.
// late-pictures.cjs [dist] [folder for screenshots]
const L=require('./lib.cjs'),path=require('path');const [,,root,out='.']=process.argv;
// 'late' holds the pictures until five seconds after the board opened, so a slow machine tests the same thing.
const pieces=/board-pieces/,all=/webp$/;
const cases=[['on time',pieces,'now',393,852,'dark'],['pieces late',pieces,'late',393,852,'dark'],['every picture late',all,'late',412,915,'light'],['pieces missing',pieces,'missing',320,568,'light'],['pieces missing, then there',pieces,'back',852,393,'dark']];
(async()=>{const w=await L.start({root:root&&path.resolve(root)});let bad=0;
 for(const [name,which,how,W,H,theme] of cases){let open;const gate=new Promise(r=>open=r);let gone=how==='missing'||how==='back';w.hold=u=>which.test(u)?gone?'missing':how==='late'?gate:0:0;
  const p=await L.page(w,112,{w:W,h:H,theme,noGoto:true});const t=Date.now(),tag=name.replace(/\W+/g,'-');await p.goto(w.url,{waitUntil:'commit'});
  await p.waitForSelector('.hm-play');const play=Date.now()-t;await L.clear(p);await p.locator('.hm-play').tap();await p.waitForSelector('.board .cell:not(.hole) .gem');
  const plain=()=>p.evaluate(()=>document.documentElement.classList.contains('plain-pieces'));
  const drawn=()=>p.evaluate(()=>{const g=document.querySelector('.board .gem:not(.special)'),s=getComputedStyle(g,'::before');return s.backgroundImage.slice(0,24)+' '+(s.clipPath==='none'?'whole':'cut')});
  await p.waitForTimeout(350);const first=await plain();await p.screenshot({path:path.join(out,tag+'-1.png')});const opened=Date.now()-t,look=await drawn();setTimeout(open,5000);
  await L.clear(p);const turn=()=>p.evaluate(()=>{const s=JSON.parse(localStorage['unfolded-save-v1']);return s[s.mode].turn});const before=await turn();await L.move(p);await p.waitForTimeout(1800);const moved=await turn()>before;
  const during=await plain();if(how==='back')gone=false;if(how!=='missing')await p.waitForFunction(()=>!document.documentElement.classList.contains('plain-pieces'),null,{timeout:45000}).catch(()=>{});await p.waitForTimeout(700);const last=await plain();await p.screenshot({path:path.join(out,tag+'-2.png')});
  const ok=moved&&last===(how==='missing')&&first===(how!=='now');if(!ok)bad++;
  console.log(ok?'ok  ':'FAIL',name,'| Play after',play,'ms | board after',opened,'ms, plain',first,look,'| moved',moved,'while plain',during,'| at the end plain',last,await drawn(),'| page errors',p.err.filter(e=>!/404/.test(e)));await p.context().close()}
 process.exitCode=bad?1:0;await w.stop()})().catch(e=>{console.log('THREW',e.message);process.exit(1)})

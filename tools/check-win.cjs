// Plays wins with everything at once and ordinary ones, and counts what stands under the picture:
// node tools/check-win.cjs [--shots folder]. Two blocks at the most, one for an ordinary win, at every size, with large text too.
const fs=require('fs'),path=require('path');let chromium;try{({chromium}=require('playwright'))}catch{({chromium}=require('/opt/node22/lib/node_modules/playwright'))}
const DIST=path.join(__dirname,'../dist'),at=process.argv.indexOf('--shots'),SHOTS=at>0?process.argv[at+1]:'';
const SIZES=['320x568','360x640','375x667','393x852','412x915','568x320','740x360','852x393','932x430'];
const TYPE={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/json',json:'application/json'};
const APP=fs.readFileSync(DIST+'/app.mjs','utf8')+"\n;window.__mod=n=>import('./'+n+'.mjs'+new URL(import.meta.url).search);window.__run=code=>eval('(async()=>{'+code+'})()');";
const play=(n,mode='journey')=>'busy=false;closeModal();save.highest=Math.max(save.highest,'+n+');'+(mode==='journey'?'delete save.stars['+n+'];save.highest='+n+';':'')+'begin('+n+',"'+mode+'");';
const week=(q,k)=>'{const {thisWeek,caseView}=await __mod("caseweek"),wk=thisWeek(),t=caseView(save).t;save.benefits.case.weeks[wk]={n:0,p:0,t,k:'+k+',q:'+q+'};state().clues='+k+'}';
const win=(more='')=>'{const s=state();busy=false;for(const g of s.goals||[])g.done=g.total;if(s.boss!=null)s.bossHP=0;s.obstacles=s.obstacles.map(()=>null);s.moves=3;s.score=12480;s.turn=9;s.introduced=true;s.status="won";'+more+'finalize()}';
const ALL='s.streakGift=true;s.gift="cross";s.purse=12;',WARM='save.cocoa={got:3,used:2,left:540000,day:0,run:0};',pets={own:{tack:200,crumple:200},looks:{},wins:{tack:4},on:'tack'};
// What a level finds for the week: four things take the first ranks, one more only moves the bar.
const FOUR='state().clues=4;',ONE='state().clues=1;';
// Just enough for the first page of the story.
const PAGE=week(0,6);
// name, level, save, code, most blocks
const CASES=[
 ['everything',98,{streak:4,pets},play(98)+week(1,20)+WARM+win(ALL),2],
 ['everything-early',52,{streak:4},play(52)+week(1,20)+win(ALL),2],
 ['everything-late',317,{streak:9,pets},play(317)+week(0,99)+WARM+win(ALL),2],
 ['part-of-a-world',96,{streak:9,pets},play(96)+week(1,20)+win(ALL),2],
 ['ninth',99,{streak:9,pets},play(99)+week(1,20)+win(ALL),2],
 ['boss',100,{streak:9,pets},play(100)+week(1,20)+win(ALL),2],
 ['boss-late',310,{streak:49,pets},play(310)+week(0,99)+WARM+win(ALL),2],
 ['gems',98,{streak:4,pets},play(98)+win(ALL+'save.stars=Object.fromEntries(Array.from({length:97},(_,i)=>[i+1,3]));'),2],
 // Two wins right after each other: the first takes the medals and the first line about stars, the second is a day like any other.
 ['ordinary-row',98,{streak:5},play(97)+FOUR+win()+'await new Promise(r=>setTimeout(r,300));'+play(98)+ONE+win(),1],
 ['ordinary-late',314,{streak:10},play(313)+FOUR+win()+'await new Promise(r=>setTimeout(r,300));'+play(314)+ONE+win(),1],
 ['page-no-room',52,{streak:4},play(52)+PAGE+win('s.gift="cross";'),2],['page-with-row',52,{streak:4},play(52)+PAGE+win(),2],['page-alone',52,{streak:0},play(52)+PAGE+win(),2],
 ['ordinary-no-row',98,{streak:0},play(97)+FOUR+win()+'await new Promise(r=>setTimeout(r,300));save.streak=0;'+play(98)+win(),1]
];
const count=()=>{
 const m=document.querySelector('#modal'),on=e=>e.checkVisibility()&&e.getBoundingClientRect().height>2&&e.textContent.trim(),find=q=>[...m.querySelectorAll(q)].filter(on);
 const blocks=find('.dk-said>p,.dk-story,.st-row,.wn-row,.dk-loot,.wr-week,.ms-more,.co-row,.pz-after,.pts-slip'),text=blocks.map(e=>e.className.split(' ')[0]+': '+e.textContent.replace(/\s+/g,' ').trim().slice(0,60));
 return {n:blocks.length,text,twice:find('.st-row').length>0&&blocks.some(e=>/more wins?\b.*\b(bring|free)|Next win: free/.test(e.textContent)&&!e.matches('.st-row')),sheet:!!m.querySelector('.dk-end.win,.dk-closed')};
};
(async()=>{
 const b=await chromium.launch(),faults=[];
 const one=async([name,n,more,code,most])=>{
  const c=await b.newContext({viewport:{width:393,height:852},serviceWorkers:'block',reducedMotion:'reduce'}),stars={};for(let i=1;i<n;i++)stars[i]=i%4?3:2;
  await c.route('http://x.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:u==='app.mjs'?APP:fs.readFileSync(path.join(DIST,u)),contentType:TYPE[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
  await c.addInitScript(s=>{localStorage['unfolded-save-v1']??=JSON.stringify(s)},{coins:4200,highest:n,stars,companions:{0:1,1:2,2:1},equipped:1,boosts:{cut:3,cross:3,prism:4},mode:'journey',journey:null,trial:null,seen:{'mark-gold':true,'mark-coin':true,'mark-item':true,bring:true,intro:true,skill:true,crew:true},path:{from:1,skip:0,world:Math.floor((n-1)/10)-1},settings:{hints:true,motion:false,theme:'dark',music:false,sound:false,training:false},...more});
  const p=await c.newPage();p.on('pageerror',e=>faults.push(name+': '+e.message));await p.goto('http://x.test/');await p.waitForFunction(()=>window.__run&&document.querySelector('.hm-play'));await p.waitForTimeout(500);
  let said='';
  for(const z of SIZES)for(const large of [false,true]){
   const [w,h]=z.split('x').map(Number);await p.setViewportSize({width:w,height:h});await p.evaluate(l=>document.documentElement.classList.toggle('large',l),large);
   // Played once at the first size, then only turned and stretched, as a phone does it. Every block is chosen anew for each win.
   if(!said)await p.evaluate(x=>__run(x),code);await p.waitForTimeout(said?60:500);
   const r=await p.evaluate(count);if(!said){said=r.text.join(' | ')||'nothing';console.log(name.padEnd(17),r.n,said)}
   if(!r.sheet)faults.push(name+': no win sheet');if(r.n>most)faults.push(name+' '+z+(large?' large':'')+': '+r.n+' blocks');if(r.twice)faults.push(name+': two counters');
   if(SHOTS&&['320x568','393x852','852x393'].includes(z)){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,name+'-'+z+(large?'-large':'')+'.png')})}
  }
  // A page of the week counts as read only when the sheet says it.
  if(name.startsWith('page')){const [told,read]=await p.evaluate(()=>__run('const {caseView}=await __mod("caseweek"),{pagesRead}=await __mod("pages"),x=document.querySelector("#modal .dk-said .cw-note");return [!!x&&!x.closest("[data-out]"),pagesRead(caseView(save))]'));console.log(name.padEnd(17),'page said:',told,' pages read:',read);if(told!==read>0)faults.push(name+': a page is read only when it is said')}
  await c.close();
 };
 const todo=[...CASES];await Promise.all([1,2,3].map(async()=>{while(todo.length)await one(todo.shift())}));
 await b.close();console.log(faults.length?[...new Set(faults)].join('\n'):'win sheets: two blocks at the most, one for an ordinary win');process.exitCode=faults.length?1:0;
})().catch(e=>{console.error(e);process.exit(1)});

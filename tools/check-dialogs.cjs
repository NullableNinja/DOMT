// Opens every dialog of the game on small and sideways phones, with normal and large text, and says
// what is wrong with each: words under a button, things past the edge of the screen or out of their own
// paper, things on top of each other. Also compares the tab bar and the top buttons between tabs.
//
//   node tools/check-dialogs.cjs                 everything (about fifteen minutes on a quiet machine)
//   node tools/check-dialogs.cjs --part 2/4      a quarter of it
//   node tools/check-dialogs.cjs --only bring    groups or dialogs whose name has this in it
//   node tools/check-dialogs.cjs --only map      the map: what is next stands clear, and the painting has no gap
//   ... --top                                    on a small phone, does each sheet open at its top, also after a long one?
//   ... --shots <folder>                         a picture of each fault
//   ... --every                                  a picture of every dialog at every size
//   ... --theme light   --dist <folder>   --sizes 320x568,852x393
//
// A new dialog needs a line in LOOKS. The end of the report names each modal( call that no line reached.
// Ends with code 1 when something is wrong.
const fs=require('fs'),path=require('path'),http=require('http');
let chromium;try{({chromium}=require('playwright'))}catch{({chromium}=require('/opt/node22/lib/node_modules/playwright'))}
const arg=k=>{const i=process.argv.indexOf('--'+k);return i<0?null:process.argv[i+1]},has=k=>process.argv.includes('--'+k);
const DIST=path.resolve(arg('dist')||path.join(__dirname,'../dist')),SHOTS=arg('shots'),THEME=arg('theme')||'dark';
const SIZES=(arg('sizes')||'320x568,360x640,375x667,393x852,412x915,568x320,740x360,852x393,932x430').split(',').map(x=>x.split('x').map(Number));
const TYPE={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/json'};

// The page gets two things the game does not have: a way to run a line inside app.mjs, and a list of the
// lines that opened a dialog.
const source=fs.readFileSync(path.join(DIST,'app.mjs'),'utf8');
const SITES=source.split('\n').flatMap((l,i)=>/(^|[^.\w])modal\(/.test(l.replace(/function modal\(|modal:\(\.\.\.x\)=>modal\(\.\.\.x\)/g,''))?[i+1]:[]);
const patched=source.replace('function modal(markup',"function modal(markup,...rest){(window.__sites??=new Set);for(const m of new Error().stack.matchAll(/app\\.mjs[^:]*:(\\d+)/g))window.__sites.add(+m[1]);return openModal(markup,...rest)}\nfunction openModal(markup").split('\n');
// One line more above everything after it: folded back so that line numbers stay true.
const at=patched.findIndex(l=>l.startsWith('function openModal('));patched[at-1]+=' '+patched[at];patched.splice(at,1);
const APP=patched.join('\n')+"\n;window.__mod=n=>import('./'+n+'.mjs'+new URL(import.meta.url).search);window.__run=code=>eval('(async()=>{'+code+'})()');";

const seen={};for(const k of ['mark-gold','mark-coin','mark-item','bring','intro','skill','crew'])seen[k]=true;
function saveAt(n,x={}){
 const stars={};for(let i=1;i<n;i++)stars[i]=i%4?3:2;
 return {coins:4200,highest:n,stars,streak:4,companions:{0:1,1:2,2:1},equipped:1,boosts:{cut:3,cross:3,prism:4},mode:'journey',journey:null,trial:null,seen,
  path:{from:1,skip:0,world:Math.floor((n-1)/10)-1},...x,settings:{hints:true,large:false,theme:THEME,music:false,sound:false,motion:false,training:false,...x.settings}};
}
// Ready-made lines for LOOKS.
const act=(a,x={})=>'{const e=document.createElement("button");e.dataset.action="'+a+'";Object.assign(e.dataset,'+JSON.stringify(x)+');$("app").append(e);$("app").inert=false;e.click();e.remove()}';
const level=(n,mode='journey')=>'begin('+n+',"'+mode+'")';
// A level met for the first time, by somebody who knows everything but `news`.
const first=(n,known='{}')=>'busy=false;closeModal();save.highest='+n+';save.seen='+known+';save.stars={};if(save.extras)save.extras.redline={};save.journey=null;'+level(n);
const end=(won,more='')=>'{const s=state();busy=false;if('+won+'){for(const g of s.goals||[])g.done=g.total;if(s.boss!=null)s.bossHP=0;s.obstacles=s.obstacles.map(()=>null);s.moves=5;s.score=12480}else s.moves=0;s.turn=9;s.introduced=true;s.status=('+won+')?"won":"lost";'+more+'finalize()}';
const story=(q,clues)=>'{const {thisWeek,caseView}=await __mod("caseweek"),wk=thisWeek(),t=caseView(save).t;save.benefits.case.weeks[wk]={n:0,p:0,t,k:'+clues+',q:'+q+'};state().clues='+clues+'}';
// Hot cocoa that is still warm.
const WARM='save.cocoa={got:3,used:2,left:540000,day:0,run:0};';
const pets={own:{tack:200,crumple:200},looks:{},wins:{tack:4},on:'tack'};
// A dialog no button leads to any more, opened with the very words of app.mjs.
const words=(said,b)=>{const line=source.split('\n').find(l=>l.includes(said))||'',from=line.indexOf("modal('<h2>"+said);return from<0?'throw new Error("gone from app.mjs")':'const b='+JSON.stringify(b)+';'+line.slice(from).replace(/break;.*$/,'')};
const CARD=n=>'document.querySelectorAll("#main [data-action=ware]")['+n+'].click();';
// The lines here go back to earlier levels by hand. The vault has to allow that, or its warning lies over the next sheets.
const KEEP=fs.readFileSync(path.join(DIST,'safekeep.mjs'),'utf8').replace(/if\(!explicit&&level\(s\)<level\(old\)\)[^\n]*/,'');
// [group, level, save, [[name, line to run], ...]]
const LOOKS=[
 ['menus',136,{pets,coins:9000},[
  ['settings',act('settings')],['help',act('help')],['install','showInstall()'],['cloud','openCloud()'],['saves','savePanel()'],['lost-place','chooseCheckpoint()'],
  ['lost-place-2','chooseCheckpoint();$("resumeLevel").value=900;reviewLevel()'],['start-over',act('reset-confirm')],['safe-card','modal(safeCard(save),true,"sync-dialog")'],['ask-card','modal(askCard(save,navigator.userAgent),true,"sync-dialog")'],
  ['restore','{pendingSave=null;const list=vault.copies();if(list.length)reviewCopy(0);else savePanel()}'],['import','savePanel();{const x=encodeSave(save);await reviewSave(new Blob([typeof x==="string"?x:JSON.stringify(x)]))}',600],
  ['stop-card',act('map-stop',{level:134})],['stop-boss',act('map-stop',{level:130})],['worlds',act('map-worlds')],['coming','modal(laterCard(save,(await __mod("schedule")).SCHEDULE.find(f=>f.id==="staff"),creature,""),false,"dk-dialog")'],
  ['jump','openJump()'],['mix','pairGuide()'],['field-guide','openRules()'],['field-guide-all','openRules(true)'],['plans',act('roadmap')],['ball','aboutStreak()'],['row-long','save.streak=99;save.stats.row=400;aboutStreak()'],['cocoa','const {cupSheet}=await __mod("cocoa-ui");modal(cupSheet(save),true,"co-dialog")'],['cocoa-news','const {cupSheet}=await __mod("cocoa-ui");modal(cupSheet(save,true),false,"co-dialog")']]],
 ['staff',136,{pets,coins:9000},[
  ['coworker',act('coworker',{id:2})],['coworker-locked',act('coworker',{id:20})],['coworker-pip',act('coworker',{id:0})],['coworker-rank-20','save.companions[2]=20;'+act('coworker',{id:2})+'save.companions[2]=1;'],['coworker-rank-9','save.companions[1]=9;'+act('coworker',{id:1})+'save.companions[1]=2;'],['gems',act('pets')+act('pet-gems')],['pet-story',act('pets')+act('pet',{id:'tack'})+act('pet-story',{page:0})]]],
 ['shop',136,{pets,coins:9000},[
  ['ware-paper',act('window',{id:'papers'})+CARD(1)],['ware-tower','openWare("tower")'],['ware-tool',act('window',{id:'effects'})+CARD(1)],['ware-outfit',act('window',{id:'outfits'})+CARD(2)],['tools-on-board',level(136)+';busy=false;closeModal();openShop()']]],
 ['books',136,{pets,coins:9000},[
  ['letter',act('mail')+'showLetter(1)'],['print','modal(printDetails(save,printIds[0],creature,true),true,"print-dialog")'],['print-closed','modal(printDetails(save,printIds.at(-1),creature,false),true,"print-dialog")'],['shelf',act('shelf')],['item',act('collection')+'openSet("toys");{const b=document.querySelector("#main [data-action=item]");b&&b.click()}'],
  ['stamp',act('album')+act('stamp',{id:3})],['stamp-empty',act('album')+act('stamp',{id:60})],['redline-file',act('redline-file')],['hq-find','save.extras.rooms={0:"111"};'+act('ft-goto',{id:0})+act('inspect-room',{id:1})],['hq-floors',act('hq')+act('ft-floors')],['story-page',act('story-page',{page:12})],
  ['find-2','offerFind(null,"stamps-2","+15 coins")||modal(foundCard(save,"stamps-2",creature,"+15 coins"),false,"dk-dialog")'],['talk','const {SCENES}=await __mod("redline-story");modal(talkCard(SCENES[0],{art:{pip:dressedPip(save,creature),redline:bossFigure(24,"smug","portrait")},key:"stamps-2",set:"stamps"}),false,"dk-dialog")']]],
 ['news',96,{seen:{}},[
  ['skills-letter','modal(crewNews(save,creature,""),false,"dk-dialog")'],['story-news','modal(caseNewsCard(save,""),false,"dk-dialog")'],['errands-news','modal(newsCard(creature,"",newPortraits(save),errandsPaid()),false,"dk-dialog")'],
  ['features','','each-feature']]],
 ['opening',28,{seen:{},streak:0,settings:{training:true}},[
  ['lessons','','each-lesson'],...[10,20,30,60,100,160,240,250].map(n=>['boss-'+n,first(n)])]],
 ['opening-later',251,{seen:{},settings:{training:true}},[
  ['skill',level(96)+';busy=false;closeModal();chooseSkill()'],['shuffle',level(96)+';closeModal();busy=false;askShuffle()']]],
 ['pause',136,{},[
  ['pause',level(136)+';closeModal();busy=false;openPause()'],['pause-boss',level(130)+';closeModal();busy=false;openPause()'],['board-list',level(136)+';closeModal();modal(boardSheet(save,state()))'],['board-list-boss',level(250,'trial')+';closeModal();modal(boardSheet(save,state()))'],['goals',level(136)+';closeModal();state().introduced=true;showGoals()'],['restart',level(136)+';closeModal();busy=false;state().turn=3;state().score=900;'+act('retry')],['practice-card',level(130,'trial')+';showGoals()'],
  ['payday-card','launchPayday(3);closeModal();showGoals()'],['payday-pause','closeModal();openPause()','same'],['payday-done',end(true,'s.loot=96;'),'same'],['race','launchRival(1,true)'],['race-pause','closeModal();busy=false;openPause()','same'],['race-won',end(true),'same'],['race-lost','launchRival(2,true);'+end(false)],
  ['bonus-won','playBonus(4,false);'+end(true)],['bonus-lost','playBonus(5,false);'+end(false)],['shift','launchShift("rush")'],['shift-won','launchShift("rush","new");'+end(true,'s.score??=0;')],['shift-lost','launchShift("overtime","new");'+end(false)],['lesson','startLesson("plane")'],['lesson-won',end(true),'same'],['lesson-lost','startLesson("row");'+end(false)],
  ['test-room','await (await __mod("waiting")).openTests();launchTest("payday",true);closeModal();rateTrial(state())'],['daily-won','daily();'+end(true)],['daily-lost','save.challenge=null;daily();'+end(false)]]],
 ['sides',136,{},[
  ['rescue','playBonus(3,false)'],['rescue-pause','playBonus(3,false);closeModal();openPause()'],['rescue-won','playBonus(3,false);'+end(true)],['rescue-lost','playBonus(3,false);'+end(false)],['rush','playBonus(4,false)'],['rush-pause','playBonus(4,false);closeModal();openPause()'],['stars-left',act('stars-left',{near:100})]]],
 ['rare',136,{coins:9000,settings:{training:true}},[
  ['new-on-board',level(136)+';busy=false;closeModal();save.settings.training=true;save.seen={};opening.keys=new Set;teachNew(state())'],['new-on-board-2',level(96)+';busy=false;closeModal();save.seen={};opening.keys=new Set;teachNew(state())'],
  ['new-shift',words('Restart this shift?',{dataset:{id:'rush'}})],['more-moves-early','save.highest=136;'+level(136)+';busy=false;closeModal();{const s=state();s.turn=9;s.moves=4;s.introduced=true;for(const g of s.goals)g.done=g.total-2}'+act('more-moves')],['found','busy=false;closeModal();save.medals={...save.medals,0:true};save.rewards={...save.rewards,waiting:["medals-0"]};offerFind()'],
  ['mix-done','beginLab(["plane","row"]);closeModal();busy=false;{const s=state();s.status="won";s.combo=3;s.demonstrated={name:"Special delivery",pieces:34,seals:3}}showResult()'],
  ['practice-done','startSample("gold",96);closeModal();busy=false;state().status="won";state().sampleReceipt={foil:[1,2]};showResult()'],['practice-pause','startSample("gold",96);closeModal();busy=false;openPause()'],
  ['week-start','ebDemo=false;ebView="revenge";startWeek({action:"week-start",view:"revenge",stage:0,practice:0});if($("modal").hidden)showGoals(true)'],['week-goals','closeModal();busy=false;save.extras.redline={w0:true};state().introduced=true;showGoals()','same'],['week-pause','closeModal();busy=false;openPause()','same'],['week-lost','closeModal();state().status="lost";showResult()','same'],
  ['week-employee','ebView="employee";startWeek({action:"week-start",view:"employee",stage:0,practice:0});if($("modal").hidden)showGoals()'],['week-employee-won','closeModal();state().status="won";state().score=12480;showResult()','same'],
  ['daily-race','save.challenge=null;daily();'+end(true)+'{const link=passFor(save,state());versus=link;closeModal();showResult()}'],['daily-race-lost','state().status="lost";closeModal();showResult();versus=""','same']]],
 ['seasons',136,{coins:9000},[
  ...[...Array(12).keys()].map(i=>['season-'+(i+1),'const {seasonCard}=await __mod("season-ui"),{seasonAt}=await __mod("seasons"),{START}=await __mod("season-data");modal(seasonCard(seasonAt(START+'+i+'),worldStyle(2)),false,"dk-dialog")']),
  ...[0,4,9].map(i=>['season-page-'+(i+1),act('season',{id:i})]),['opening-win','playBonus(OPENING,false);'+end(true)]]],
 ['bring',248,{coins:4100},[
  ['bring',level(248)+';busy=false;closeModal();bring.act("bring",{})'],['bring-packed',level(248)+';busy=false;closeModal();bring.act("bring",{});$("modal").querySelector(".br-pick").click()'],['bring-boss',level(250)+';busy=false;closeModal();state().introduced=true;bring.act("bring",{})']]],
 ['lost',248,{coins:4100,streak:6,highest:248},[
  ['loss',level(248)+';'+end(false)],['loss-story',level(248)+';'+story(1,6)+end(false)],['loss-rank',level(248)+';'+story(0,99)+end(false)],['more-moves',level(248)+';'+end(false)+act('more-moves')],['loss-gift',level(248)+';save.benefits.help.level=248;save.benefits.help.losses=1;'+end(false)],['loss-gift-5',level(248)+';save.benefits.help.level=248;save.benefits.help.losses=4;'+end(false)],['loss-again',level(248)+';state().boughtMoves=5;'+end(false)],['loss-poor',level(248)+';save.coins=10;'+end(false)],['loss-more','save.coins=4100;save.streak=12;'+level(248)+';state().boughtMoves=10;'+end(false)+act('more-help')],['loss-boss','save.highest=250;'+level(250)+';'+end(false)],['bring-from-loss','save.highest=248;'+level(248)+';'+end(false)+'bring.act("bring",{})']]],
 ['won',98,{coins:4100,streak:9,pets:{...pets,wins:{tack:4}}},[
  ['win',level(98)+';'+end(true)],['win-bar','save.highest=98;'+level(98)+';'+story(2,3)+end(true)],['win-bar-full','save.highest=98;delete save.stars[98];'+level(98)+';'+story(2,40)+end(true)],['win-bar-late','save.highest=304;'+level(304)+';'+story(4,3)+end(true)+'save.highest=98;'],['win-story','save.highest=98;'+level(98)+';'+story(1,20)+end(true)],['win-purse','save.highest=97;delete save.stars[97];'+level(97)+';'+end(true,'s.purse=12;')],['win-replay',level(92,'replay')+';'+end(true)],['win-practice',level(92,'trial')+';'+end(true)],['win-row-99','save.highest=99;save.streak=99;save.stats.row=99;'+level(99)+';'+end(true)],['win-row-gone','save.highest=98;delete save.stars[98];save.streak=0;'+level(98)+';'+end(true)]]],
 ['won-boss',250,{coins:4100,streak:9,pets:{...pets,wins:{tack:9}}},[
  ['boss-win',level(250)+';'+story(0,99)+end(true,'s.purse=9;')],['world','save.journey.status="won";$("modal").hidden=true;offerWorld()','same'],['world-later',act('ft-later'),'same'],['boss-replay',level(240,'replay')+';'+end(true)]]],
 ['won-early',20,{coins:400,streak:5},[
  ['boss-win-20',level(20)+';'+end(true)],['world-2','$("modal").hidden=true;offerWorld()','same'],['world-2-later',act('ft-later'),'same'],['win-first','save.highest=3;save.stars={1:3,2:3};'+level(3)+';'+end(true)]]],
 // Above level 100 the ball, the cup and the prizes share one row.
 ['won-late',304,{coins:4100,streak:9,pets:{...pets,wins:{tack:9}}},[
  ['win-row',level(304)+';'+end(true)],['win-row-prizes','save.highest=307;'+level(307)+';'+story(1,20)+end(true,'s.streakGift=true;s.gift="cross";')],['boss-row','save.highest=310;'+level(310)+';'+story(0,99)+end(true,'s.streakGift=true;')],
  // Everything at once: a long row with its gift, a warm cup, a gift from the story and medals.
  ...[[317,9],[318,24],[319,49],[321,99]].map(([l,n])=>['win-full-'+(n+1),'save.highest='+l+';save.streak='+n+';'+WARM+level(l)+';'+story(1,20)+end(true,'s.streakGift=true;s.gift="cross";s.purse=12;')]),
  ...[[340,9],[350,49],[370,99]].map(([l,n])=>['boss-full-'+(n+1),'save.highest='+l+';save.streak='+n+';'+WARM+level(l)+';'+story(0,99)+end(true,'s.streakGift=true;')])]],
 ['pass',60,{},[
  ['case-offer','{const s=begin(58,"replay");}'+end(true)+'{const link=passFor(save,state());window.__pass=link;modal(passOffer(save,link,creature,null),false,"dk-dialog sheet")}'],['case-played','playPass(window.__pass);closeModal();'+end(true)+'','same']]],
];

// A second way to a card that is opened above by another line.
const SAME=['modal(seasonCard(','Restart this shift?','modal(card,false','modal(askCard(','modal(safeCard(','modal(laterCard(',"case 'print-view'","case 'found-talk'","case 'board-list'","case 'crew-say'",'modal(passOffer(','<div id="cloudRecord">'];

// Runs in the page. Everything a dialog can get wrong, as [kind, words].
function audit(){
 const W=innerWidth,H=innerHeight,m=document.querySelector('#modal'),d=m.querySelector('.dialog'),out=[],say=(k,t)=>{const x=k+'|'+t;if(!out.includes(x))out.push(x)};
 const short=t=>t.replace(/\s+/g,' ').trim().slice(0,46),clear=c=>!c||c==='transparent'||/, 0\)$/.test(c);
 const shown=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&+getComputedStyle(e).opacity>.15;
 const name=e=>short(e.getAttribute?.('aria-label')||e.innerText||'')||'.'+String(e.className?.baseVal??e.className).split(' ')[0];
 const style=document.createElement('style');style.textContent='#modal *{pointer-events:auto!important}';document.head.append(style);
 const words=[];
 for(const w=document.createTreeWalker(d,4);w.nextNode();){
  const n=w.currentNode,e=n.parentElement;if(!n.data.trim()||!e||e.closest('option,script,style,[hidden]')||!shown(e))continue;
  let hid=false;for(let p=e;p&&p!==d;p=p.parentElement)if(getComputedStyle(p).clip==='rect(0px, 0px, 0px, 0px)'||getComputedStyle(p).clipPath==='inset(50%)'||p.offsetWidth===1)hid=true;
  if(!hid)words.push({n,e,t:short(n.data)});
 }
 const lines=w=>{const r=document.createRange();r.selectNodeContents(w.n);return [...r.getClientRects()].filter(x=>x.width>3&&x.height>3)};
 // A strip with its own backing that stays at the foot while the words pass under it, with a soft edge.
 const fade=()=>m.classList.contains('cut')&&getComputedStyle(m,'::after').content!=='none'?H-parseFloat(getComputedStyle(m,'::after').height):H;
 const soft=(e,y=0)=>{if(y>fade())return true;for(let p=e;p&&p!==m;p=p.parentElement){const c=getComputedStyle(p);if(c.position==='sticky'&&/gradient/.test((p.matches('button')?'':c.backgroundImage)+(getComputedStyle(p,'::before').content!=='none'?getComputedStyle(p,'::before').backgroundImage:'')))return true}return false};
 const rollers=[m,...d.querySelectorAll('*'),d].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+2&&e.clientHeight>40);
 const was=rollers.map(e=>e.scrollTop),places=rollers.length?[0,.5,1]:[0];
 const pics='.dk-star,.dk-tag,.goalicon,.tb-portrait,.pay-coin,.rk-pin';
 for(const at of places){
  rollers.forEach(e=>e.scrollTop=(e.scrollHeight-e.clientHeight)*at);if(at===1)m.classList.remove('cut');
  for(const w of words)for(const r of lines(w)){
   const y=(r.top+r.bottom)/2;if(at===0&&!rollers.length&&(r.bottom>H+1||r.top<-1)||at===0&&r.top<-1||at===1&&r.bottom>H+1)say('off the screen, up or down',w.t);
   if(r.right>W+1||r.left<-1)say('off the screen, sideways',w.t);
   if(y<0||y>H)continue;
   for(const x of [r.left+2,(r.left+r.right)/2,r.right-2]){
    if(x<0||x>W)continue;const top=document.elementFromPoint(x,y);
    if(!top||top.matches('.dk-hand')||top.contains(w.e)||w.e.contains(top)||soft(top,y))continue;
    if(!m.contains(top)){say('under something else',w.t+'  <  '+name(top));continue}
    const b=top.closest('button,a')||top;if(b.contains(w.e))continue;
    // The picture of a pet or a coworker stands in a square that is mostly clear.
    const pal=top.closest('.creature,.pet')?.getBoundingClientRect();if(pal&&Math.min(x-pal.left,pal.right-x)<pal.width*.24)continue;
    // A see-through box on top of words hides nothing.
    const c=getComputedStyle(top);if(!b.matches('button,a')&&clear(c.backgroundColor)&&c.backgroundImage==='none'&&!top.closest('svg,img')&&!short(top.innerText||''))continue;
    // Cut by its own scrolling box: that is how scrolling looks.
    if(rollers.some(e=>e!==m&&e.contains(w.e)&&(y<e.getBoundingClientRect().top||y>e.getBoundingClientRect().bottom)))continue;
    say(b.matches('button,a')?'under a button':'under something',w.t+'  <  '+name(b));
   }
  }
  // Small notes that fly in over a result: they may cover the picture, not the words or the buttons.
  if(at===0)for(const e of document.querySelectorAll('.fg-moment,.cw-moment')){const q=e.getBoundingClientRect();if(!shown(e))continue;const over=(r,t)=>{if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>4&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>4)say('under a flying note',t+'  <  '+name(e))};for(const w of words)for(const r of lines(w))over(r,w.t);for(const b of d.querySelectorAll('button'))if(shown(b))over(b.getBoundingClientRect(),name(b))
   // Not the face of a beaten boss either: it is the best picture of the game.
   for(const s of d.querySelectorAll('.dk-closed .dk-star,.dk-stamp')){const r=s.getBoundingClientRect(),turned=s.matches('.dk-stamp')?Math.max(3,(r.right-q.right)*.087):6;over(new DOMRect(r.left,r.top+turned,r.width,r.height-2*turned),'.'+s.className)}const face=d.querySelector('.dk-closed-boss .creature')?.getBoundingClientRect();if(face)over(new DOMRect(face.left+face.width*.28,face.top+face.height*.28,face.width*.46,face.height*.32),'the face of the boss')}
  // A picture or a little board belongs inside its paper.
  if(at===0)for(const e of d.querySelectorAll('.dk-mini-board,.dk-steps,.dk-exhibit,.cl-case,.rk-ring,.rk-pin')){if(!shown(e))continue;const r=e.getBoundingClientRect(),q=e.closest('.dk-sheet')?.getBoundingClientRect();if(r.top<-1||r.left<-1||r.right>W+1)say('picture off the screen',name(e));else if(q&&(r.top<q.top-1||r.bottom>q.bottom+1))say('picture out of its paper',name(e))}
  if(at===0){
   for(const e of d.querySelectorAll(pics)){if(!shown(e))continue;const r=e.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;if(y<0||y>H)continue;const top=document.elementFromPoint(x,y);if(top&&!e.contains(top)&&!top.contains(e)&&!soft(top,y)&&getComputedStyle(top).backgroundColor!=='rgba(0, 0, 0, 0)')say('picture covered','.'+e.className+'  <  '+name(top.closest('button')||top))}
   for(const e of d.querySelectorAll('button,a,input,select')){if(!shown(e))continue;const r=e.getBoundingClientRect();if(r.width<2)continue;if(r.right>W+1||r.left<-1)say('button off the screen',name(e))}
   const bs=[...d.querySelectorAll('button,a')].filter(shown).map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].width>8);
   bs.forEach(([a,r],i)=>bs.slice(i+1).forEach(([b,q])=>{if(a.contains(b)||b.contains(a)||soft(a,r.bottom)||soft(b,q.bottom))return;const w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>3&&h>3)say('buttons on top of each other',name(a)+'  x  '+name(b))}));
   // Words outside their own paper, and words cut off inside it.
   for(const w of words){
    for(let p=w.e;p&&p!==d.parentElement;p=p.parentElement){
     const c=getComputedStyle(p),box=p.getBoundingClientRect();
     if(/hidden|clip/.test(c.overflowX)&&p.scrollWidth>p.clientWidth+2&&lines(w).some(r=>r.right>box.right+1)){say('words cut short',w.t);break}
     if(!clear(c.backgroundColor)||c.borderTopWidth!=='0px'||c.backgroundImage!=='none'){
      if(c.display==='inline')break;
      for(const r of lines(w))if(r.right>box.right+1.5||r.left<box.left-1.5)say('words outside their paper',w.t);else if(p.matches('button,em,small,b,span')&&(r.bottom-r.height*.2>box.bottom+1||r.top+r.height*.2<box.top-1))say('words outside their paper, up or down',w.t);
      break;
     }
    }
   }
   const all=words.flatMap(w=>lines(w).map(r=>({w,r})));
   all.forEach((a,i)=>all.slice(i+1).forEach(b=>{if(a.w===b.w||a.w.e.contains(b.w.e)||b.w.e.contains(a.w.e)||soft(a.w.e,a.r.bottom)||soft(b.w.e,b.r.bottom))return;const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom-a.r.height*.22,b.r.bottom-b.r.height*.22)-Math.max(a.r.top+a.r.height*.22,b.r.top+b.r.height*.22);if(w>3&&h>2)say('words on words',a.w.t+'  x  '+b.w.t)}));
   // A tall dialog has to look cut: the last line in view is cut through, or a soft strip stands below it.
   if(rollers.length){
    const box=rollers.at(-1)===m?{bottom:H}:rollers.at(-1).getBoundingClientRect(),low=Math.min(H,box.bottom),hidden=words.filter(w=>lines(w).some(r=>r.top>low-4));
    const cut=rollers.find(e=>e.classList.contains('cut')),edge=fade()<H||cut&&[getComputedStyle(cut,'::after'),...[...cut.querySelectorAll('.sh-stick,.brief-actions,.primary')].map(e=>getComputedStyle(e,'::before'))].some(c=>c.content!=='none'&&c.backgroundImage.includes('gradient'))||document.elementsFromPoint(W/2,low-12).some(e=>soft(e));
    if(hidden.length&&!edge)say('goes on below without a sign',hidden[0].t);
   }
  }
 }
 rollers.forEach((e,i)=>e.scrollTop=was[i]);if(rollers.includes(m))m.classList.add('cut');style.remove();
 return out.map(x=>x.split('|'));
}
// The bar and the buttons at the top must not move from tab to tab.
function frame(){
 const q=s=>document.querySelector(s)?.getBoundingClientRect(),n=q('#app .navigation'),r=x=>x?[x.left,x.top,x.width,x.height].map(Math.round).join(' '):'none';
 return {bar:r(n),on:Math.round(q('#app .navigation button.active')?.height||0),color:getComputedStyle(document.querySelector('#app .navigation')).backgroundColor,coins:r(q('#app .topright .currency')),gear:r(q('#app .topright [data-action=settings]'))};
}
// On the map the next stop and the two after it stand clear of everything that stays put, whatever level it is.
// The painted page reaches both sides on any phone. On a wide screen it is a column in the middle.
function mapFrame(){
 const box=e=>e.getBoundingClientRect(),all=q=>[...document.querySelectorAll(q)].filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&box(e).width>2),out=[];
 const now=document.querySelector('.mp-stop.now'),at=+now?.dataset.place,still=all('.hm-front>:not(.hm-slot):not(.hm-go),.hm-slot>*>*,.hm-slot>button,.hm-go>*,.mp-where,#app .topright>*,#app .topbar button'),view=box(document.querySelector('.mp'));
 const stops=[...document.querySelectorAll('.mp-stop')].filter(e=>+e.dataset.place>=at).sort((a,b)=>a.dataset.place-b.dataset.place).slice(0,3);
 if(!now)return [['no next stop on the map','']];
 stops.forEach((e,i)=>{const r=box(e),what=['the next stop','the stop after it','the second stop after it'][i];
  if(r.top<view.top-1||r.bottom>view.bottom+1||r.left<view.left-1||r.right>view.right+1)out.push([what+' is off the screen','']);
  for(const b of still){const q=box(b),w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>2&&h>2)out.push([what+' is under something',(b.getAttribute('aria-label')||b.innerText||b.className).replace(/\s+/g,' ').slice(0,30)])}});
 const t=box(document.querySelector('.mp-art')),gap=Math.round(Math.max(t.left-view.left,view.right-t.right));if(gap>0&&view.width<=620)out.push(['a gap beside the painting',gap+' px']);
 return out;
}
(async()=>{
 const server=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0].slice(1))||'index.html',send=(b)=>{r.writeHead(200,{'content-type':TYPE[u.split('.').pop()]||'text/plain','cache-control':'max-age=600'});r.end(b)};if(u==='app.mjs')return send(APP);if(u==='safekeep.mjs')return send(KEEP);fs.readFile(path.join(DIST,u),(e,b)=>{if(e){r.writeHead(404);return r.end()}send(b)})});
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const URL='http://127.0.0.1:'+server.address().port+'/';
 const only=arg('only'),[k,of]=(arg('part')||'1/1').split('/').map(Number);
 let looks=LOOKS.map(x=>[...x]);
 if(only)looks=looks.map(([g,...x])=>only.startsWith('feature-')?[g,x[0],x[1],x[2].filter(y=>y[0]==='features')]:only.startsWith('lesson-')?[g,x[0],x[1],x[2].filter(y=>y[0]==='lessons')]:[g,x[0],x[1],g.includes(only)?x[2]:x[2].filter((y,i,all)=>{const next=all.slice(i+1).findIndex(z=>z[2]!=='same'),own=all.slice(i,next<0?all.length:i+1+next);return y[0].includes(only)||y[2]==='same'&&own[0]===y&&(y[0].includes(only)||all.slice(i+1).some(z=>z[2]==='same'&&z[0].includes(only)))||y[2]!=='same'&&own.some(z=>z[0].includes(only))})]).filter(x=>x[3].some(y=>x[0].includes(only)||y[0].includes(only)||y[0]==='features'||y[0]==='lessons'&&only.startsWith('lesson-')));
 else if(of>1)looks=looks.filter((x,i)=>i%of===k-1);
 if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
 const b=await chromium.launch(),reached=new Set(),faults=new Map(),trouble=[];let count=0;
 const open=async(n,save)=>{
  const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:1,serviceWorkers:'block',bypassCSP:true,reducedMotion:'reduce',timezoneId:'America/Chicago'});
  await c.addInitScript(s=>{localStorage['unfolded-save-v1']??=JSON.stringify(s);localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}'},saveAt(n,save));
  const p=await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>trouble.push('page: '+e.message));
  await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__run&&document.querySelector('.hm-play'));await p.waitForTimeout(500);
  await p.evaluate(()=>{__run('closeModal()')}).catch(()=>{});return p;
 };
 const atTop=async(p,name)=>{
  await p.waitForTimeout(450);count++;
  const r=await p.evaluate(()=>{const m=document.querySelector('#modal'),d=m.querySelector('.dialog');if(!d||m.hidden||d.querySelector('[data-long]'))return null;const t=d.querySelector('h2')?.getBoundingClientRect();return [Math.round(m.scrollTop),Math.round(d.scrollTop),t&&t.height>2?Math.round(t.top):0]});
  if(!r)trouble.push(name+': no dialog opened');else if(r[0]||r[1]||r[2]<0){faults.set(name+'|opens rolled down|'+r.join(' '),['320x568']);if(SHOTS)await p.screenshot({path:path.join(SHOTS,name+'-top.png')})}
 };
 const measure=async(p,name)=>{
  await p.waitForTimeout(250);if(await p.evaluate(()=>document.querySelector('#modal').hidden)){trouble.push(name+': no dialog opened');return}
  count++;
  // The gem news is gone after two seconds. It is put back for every size.
  const note=await p.evaluate(()=>document.querySelector('.fg-moment')?.outerHTML||'');
  for(const [w,h] of SIZES){await p.setViewportSize({width:w,height:h});for(const large of [false,true]){
   await p.evaluate(([l,note])=>{document.documentElement.classList.toggle('large',l);dispatchEvent(new Event('resize'));if(note){document.querySelector('.fg-moment')?.remove();document.body.insertAdjacentHTML('beforeend',note)}},[large,note]);await p.waitForTimeout(90);
   const tag=w+'x'+h+(large?' Large':''),first=await p.evaluate(audit);let list=first;
   // A busy machine lays the page out late. Only what is still wrong half a second later is a fault.
   if(first.length){await p.waitForTimeout(500);const again=await p.evaluate(audit);list=again.filter(([k,t])=>first.some(([j,u])=>j===k&&u===t))}
   for(const [kind,t] of list){const key=name+'|'+kind+'|'+t;if(!faults.has(key))faults.set(key,[]);faults.get(key).push(tag)}
   if(SHOTS&&(list.length||has('every')))await p.screenshot({path:path.join(SHOTS,name+'-'+tag.replace(' ','-')+'.png')});
  }}
  await p.setViewportSize({width:393,height:852});await p.evaluate(()=>document.documentElement.classList.remove('large'));
 };
 // Each one is opened over a long sheet that was read to its end, which is how somebody gets from one to the next.
 const LONG=`busy=false;booster=null;returnBrief=backToResult=false;closeModal();modal('<h2>Long</h2><div data-long style="height:3000px"></div>',false,'dk-dialog');$('modal').scrollTop=2000`;
 const look=has('top')?atTop:measure;
 for(const [group,n,save,list] of looks){
  const p=await open(n,save);if(has('top'))await p.setViewportSize({width:320,height:568});
  for(const [name,code,how] of list){
   try{
    if(how==='each-feature'){
     const ids=await p.evaluate(()=>__run('return (await __mod("schedule")).SCHEDULE.map(f=>f.id)'));
     for(const id of ids){if(only?.startsWith('feature-')&&only!=='feature-'+id)continue;await p.evaluate(id=>__run('modal(introCard(save,(await __mod("schedule")).SCHEDULE.find(f=>f.id==="'+id+'"),creature,""),false,"dk-dialog")'),id);await look(p,'feature-'+id)}
     continue;
    }
    if(how==='each-lesson'){
     // The first level of each thing that gets a card: a tile, a power, a fold.
     const news=await p.evaluate(()=>__run('const {encounterKeys}=await __mod("training"),{makeLevel}=await __mod("engine"),met=new Set,out=[];for(let n=1;n<=1000;n++)for(const k of encounterKeys(makeLevel(n)))if(!met.has(k)){met.add(k);out.push([k,n])}return out'));
     const quiet=[];await p.addStyleTag({content:'#saveWarning{display:none!important}'}); // The test save goes back in levels, and the game objects.
     for(const [k,n] of [...news,['twofer',33]]){
      if(only&&!group.includes(only)&&!('lesson-'+k).includes(only))continue;
      const known=JSON.stringify(Object.fromEntries(news.filter(x=>x[0]!==k&&k!=='twofer').map(x=>[x[0],true])));
      await p.evaluate(c=>__run(c),first(n,known));await p.waitForTimeout(150);
      if(await p.evaluate(()=>document.querySelector('#modal').hidden))quiet.push(k+' '+n);else await look(p,'lesson-'+k);
     }
     if(quiet.length)process.stderr.write('(no card for '+quiet.join(', ')+') ');
     continue;
    }
    if(how!=='same'&&has('top')&&!/click|dismiss/.test(code))await p.evaluate(c=>__run(c),LONG);
    else if(how!=='same')await p.evaluate(()=>__run('busy=false;booster=null;returnBrief=backToResult=false;closeModal()'));
    await p.evaluate(()=>document.querySelectorAll('.fg-moment,.cw-moment').forEach(e=>e.remove()));await p.evaluate(c=>__run(c),code);if(typeof how==='number')await p.waitForTimeout(how);
    if(!only||group.includes(only)||name.includes(only))await look(p,name);
   }catch(e){trouble.push(name+': '+e.message.split('\n')[0])}
  }
  for(const x of await p.evaluate(()=>[...window.__sites||[]]))reached.add(x);
  await p.context().close();process.stderr.write(group+' ');
 }
 if(!only&&k===of||only==='tabs'){
  const p=await open(136,{pets});
  for(const [w,h] of SIZES){await p.setViewportSize({width:w,height:h});for(const large of [false,true]){
   await p.evaluate(l=>document.documentElement.classList.toggle('large',l),large);const all={};
   for(const t of ['map','events','hq','companions','pets']){await p.evaluate(t=>{__run('navigate("'+t+'");closeModal();scrollTo(0,0)')},t);await p.waitForTimeout(120);all[t]=await p.evaluate(frame)}
   for(const what of Object.keys(all.map))for(const t of Object.keys(all))if(all[t][what]!==all.map[what]){const key='tabs|'+what+' moves from Map to '+t+'|'+all.map[what]+'  >  '+all[t][what];if(!faults.has(key))faults.set(key,[]);faults.get(key).push(w+'x'+h+(large?' Large':''))}
  }}
  await p.context().close();
 }
 if(!only&&k===of||only==='map'){
  // Mail and the punch clock wait above Play, which makes the strip at the bottom as tall as it gets.
  for(const n of [1,5,11,61,62,63,64,65,66,67,68,69,70,71])for(const side of n===66||n===71?[true,false]:[false]){
   const p=await open(n,{pets});const own=side?'':'skipStop(save);';
   for(const [w,h] of [...SIZES,[526,900],[600,960]]){await p.setViewportSize({width:w,height:h});for(const large of [false,true]){
    await p.evaluate(l=>document.documentElement.classList.toggle('large',l),large);
    await p.evaluate(async([own])=>{await __run('closeModal();'+own+'(await __mod("map-view")).forgetSpot();navigate("map");closeModal()')},[own]);await p.waitForTimeout(140);
    const tag=w+'x'+h+(large?' Large':''),name='map at '+(side?'the stop before ':'')+n,list=await p.evaluate(mapFrame);
    for(const [what,t] of list){const key=name+'|'+what+'|'+t;if(!faults.has(key))faults.set(key,[]);faults.get(key).push(tag)}
    if(SHOTS&&(list.length||has('every')))await p.screenshot({path:path.join(SHOTS,name.replace(/ /g,'-')+'-'+tag.replace(' ','-')+'.png')});
   }}
   await p.context().close();
  }
 }
 await b.close();server.close();
 let last='';for(const [key,tags] of faults){const [name,kind,t]=key.split('|');if(name!==last)console.log('\n'+name);last=name;console.log('  '+kind+': '+t+'   ['+(tags.length===SIZES.length*2?'every size':tags.join(', '))+']')}
 console.log('\n'+count+' dialogs at '+SIZES.length*2+' sizes, '+faults.size+' faults');
 if(trouble.length)console.log('Trouble:\n  '+[...new Set(trouble)].join('\n  '));
 const lines=source.split('\n'),missed=SITES.filter(x=>!reached.has(x)&&!SAME.some(y=>lines[x-1].includes(y)));
 console.log('REACHED '+SITES.filter(x=>reached.has(x)).join(' '));
 if(!only&&of===1&&missed.length)console.log('No line in LOOKS opens these:\n  '+missed.map(x=>'app.mjs:'+x+' '+lines[x-1].trim().slice(0,110)).join('\n  '));
 process.exitCode=faults.size||trouble.length?1:0;
})();

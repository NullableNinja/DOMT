// One album for everything a player can collect. Ownership always comes from the records
// each feature already keeps, so nothing here can add, move or lose an item.
import {dayIndex} from './progress.mjs';
import {MEDALS,PAYING,isTrip,hasMedal,medalSteps} from './medals.mjs';
import {COLORS,REGIONS} from './engine.mjs';
import {DEPARTMENTS,VOLUMES} from './office.mjs';
import {SPOTS,designAt} from './fitout.mjs';
import {bonusInfo} from './bonus.mjs';
import {albumStamps} from './opening-bonus.mjs';
import {stampArt} from './album.mjs';
import {dies,hasDie} from './benefits.mjs';
import {nextRose} from './caseweek.mjs';
import {rosette,foil} from './benefits-ui.mjs';
import {ownsPrint,printArt,printInfo,secretAt} from './overtime.mjs';
import {assignments,orders} from './orders.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {icon} from './book.mjs';
import {LOST,lostArt} from './lostart.mjs';
import {isOpen,opensText} from './schedule.mjs';
import {pageHead} from './sheets.mjs';
import {seals,cardView,CARD} from './events.mjs';
import {monthSeal,MONTHS} from './events-ui.mjs';
import {pins as PINS,pin as pinArt} from './weekend.mjs';
import {portraitAt} from './redline-story.mjs';
import {pinsWon,pinNext,pinDays} from './pins.mjs';
import {cardsTop} from './cards-ui.mjs';

const range=(n,from=0)=>Array.from({length:n},(_,i)=>i+from);
const thisMonth=()=>{const d=new Date();return d.getFullYear()*12+d.getMonth()};
const SEALS=Object.keys(assignments).map(Number).sort((a,b)=>a-b);
const TOOLS={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
const medalGems=[[0],[0,'row'],[0,'plane'],[1,'prism'],[4,'bomb'],[2],[3],[1],[4],[0,'stamp'],[5],[3,'crane'],[2,'plane'],[0,'bomb'],[1,'col'],[3,'prism'],[1,'plane'],[2,'stamp'],[5,'crane']];
const medalArt=i=>'<span class="cl-medal">'+gem(...medalGems[i])+'</span>';
const sealArt=l=>'<span class="cl-seal"><b>✪</b><small>'+l+'</small></span>';
const pipArt=(n,draw)=>'<span class="cl-pip">'+draw(0)+'<small>'+n+'</small></span>';
// `ids` lists a whole set, or one volume of it. Volumes follow the 50 levels of a storybook volume.
const SETS=[
 {id:'gold',name:'Golden Paper',feature:'gold',how:'Spot a shiny piece. Match it to keep it.',ids:()=>range(6),has:(s,i)=>s.benefits.gold[i]>0,
  name1:i=>'Golden '+COLORS[i],hint:()=>'Every fourth level starts with one',more:(s,i)=>s.benefits.gold[i]+' kept',art:i=>foil(i),pay:{prism:2},go:['eb-open','About Golden Paper','data-view="gold" data-demo="0"']},
 {id:'lost',name:'Lost property',feature:'hq',how:'Fill the first three spots of a floor at HQ, and look behind them.',ids:()=>range(18),has:(s,i)=>!!s.finds[Math.floor(i/3)+'-'+i%3],
  name1:i=>LOST[i],hint:(i,s)=>{const f=Math.floor(i/3);return designAt(s,f*5+i%3)?'Ready on floor '+(f+1)+'!':'Floor '+(f+1)+' · Behind the '+SPOTS[i%3].toLowerCase()},ready:(s,i)=>!!designAt(s,Math.floor(i/3)*5+i%3),
  art:lostArt,pay:{coins:200},go:i=>['studio','Go to floor '+(Math.floor(i/3)+1),'data-id="'+Math.floor(i/3)+'"']},
 {id:'medals',name:'Medals',how:'Little goals you meet along the way.',ids:()=>range(MEDALS.length),has:hasMedal,
  // The reward never asks for the three from trips, which came later to this list.
  needs:()=>range(PAYING),ask:'All but the three trip medals',
  name1:i=>MEDALS[i][0],hint:(i,s)=>isTrip(i)&&!isOpen(s,'trips')?'Trips: '+opensText(s,'trips').toLowerCase():MEDALS[i][1],more:(s,i)=>MEDALS[i][1],progress:medalSteps,art:medalArt,known:true,pay:{prism:3}},
 {id:'stamps',name:'Stamps',feature:'stamps',how:'Win the bonus stages on the map to keep their stamps.',vol:5,total:REGIONS.length,ids:v=>range(5,v*5+1),has:(s,n)=>!!s.stamps[n],
  name1:n=>bonusInfo(n).stamp,hint:(n,s)=>s.stars[n*10]?'On the map, after level '+(n*10+5):'Beat level '+n*10,art:(n,d,s)=>stampArt(n,s.stamps[n]),pay:{prism:1}},
 {id:'rosettes',name:'Rosettes',feature:'shredder',how:'Finish a Case of the Week to earn one.',ids:()=>range(6),has:(s,i)=>hasDie(s.benefits,i),
  name1:i=>dies[i],hint:(i,s)=>nextRose(s.benefits)===i?'Next one up':'From a later case',ready:(s,i)=>nextRose(s.benefits)===i,art:i=>rosette(i),pay:{coins:100,prism:1},go:['events','Open Events','']},
 {id:'seals',name:'Gold seals',feature:'seals',how:'Meet the extra goal on a level marked ✪. Replays count.',vol:50,total:SEALS.length,ids:v=>SEALS.filter(l=>Math.floor((l-1)/50)===v),has:(s,l)=>!!s.mastery?.[l],
  name1:l=>orders[assignments[l]].name,hint:(l,s)=>'Level '+l,more:(s,l)=>orders[assignments[l]].text+' on level '+l,ready:(s,l)=>s.highest>=l,art:sealArt,known:true,pay:{cross:1},go:l=>['map-level','Play level '+l,'data-level="'+l+'"']},
 {id:'pips',name:'Where’s Pip?',feature:'mail',how:'Finish a world, then lift the flaps in its Storybook pop-up.',vol:5,total:REGIONS.length,ids:v=>range(5,v*5+1),has:(s,n)=>!!s.extras.found[n],
  name1:n=>REGIONS[n-1]?.name||'World '+n,hint:(n,s)=>s.stars[n*10]?'Pop-up ready':'Finish world '+n,ready:(s,n)=>!!s.stars[n*10],art:pipArt,pay:{cut:1},go:n=>['read-new','Open the pop-up','data-page="'+(n-1)+'"']},
 // Months never run out and none can be missed: any twelve seals finish the set.
 {id:'months',name:'Month seals',feature:'card',how:'Play on '+CARD.at(-1)[0]+' days in one month. Any days count.',goal:12,ids:s=>[...new Set([...seals(s),thisMonth()])],has:(s,n)=>seals(s).includes(n),
  name1:n=>MONTHS[n%12]+' '+Math.floor(n/12),hint:(n,s)=>cardView(s).list.length+' of '+CARD.at(-1)[0]+' days this month',ready:()=>true,art:n=>monthSeal(n),known:true,pay:{prism:3},go:['punch','Open today’s page','']},
 {id:'letters',name:'Night Mail',feature:'mail',how:'Each letter has its own clue. Open it, then stamp it.',ids:()=>range(12,1),has:(s,i)=>!!s.extras.read[i],
  name1:i=>printInfo('h'+i).title,hint:(i,s)=>secretAt(s,i)?'Ready to stamp':'Sealed letter',ready:(s,i)=>secretAt(s,i),art:(i,d)=>printArt('h'+i,d),print:'h',pay:{coins:200},go:['mail','Open Night Mail','']},
 {id:'badges',name:'Wrong staff IDs',feature:'mail',how:'Fit out one of the first six floors and a misprinted badge turns up.',ids:()=>range(6,1),has:(s,i)=>ownsPrint(s,'e'+i),
  name1:i=>printInfo('e'+i).title,hint:i=>'Fit out floor '+i,art:(i,d)=>printArt('e'+i,d),print:'e',pay:{coins:200},go:i=>['studio','Fit out '+DEPARTMENTS[i-1].name,'data-id="'+(i-1)+'"']},
 {id:'races',name:'Redline portraits',feature:'gold',how:'Redline drops by every 50 levels, from level 55, and leaves a portrait.',ids:()=>range(20,1),has:(s,i)=>ownsPrint(s,'r'+i),
  name1:i=>printInfo('r'+i).title,hint:i=>'Beat level '+portraitAt(i),talk:i=>'r'+i,art:(i,d)=>printArt('r'+i,d),print:'r',pay:{coins:300}},
 {id:'pins',name:'Redline’s pins',feature:'goals',how:'Finish all three of today’s goals on any 5 days and Redline hands over a pin.',ids:()=>range(6),has:(s,i)=>pinsWon(s).has(i),
  name1:i=>PINS[i][0],hint:(i,s)=>pinNext(s)===i?pinDays(s)+' of 5 days':'From later days',more:(s,i)=>PINS[i][2],talk:i=>'w'+i,art:i=>pinArt(i),pay:{cross:1}}
];
const BY_ID=Object.assign(Object.create(null),Object.fromEntries(SETS.map(x=>[x.id,x])));
export const SET_IDS=SETS.map(x=>x.id);
const split=key=>{const [id,n]=String(key).split('-');return [BY_ID[id],Number(n)]};
const setOpen=(s,x)=>!x.feature||isOpen(s,x.feature);
const lastVolume=s=>Math.max(VOLUMES.length-1,Math.floor((s.highest-1)/50));
const volumes=(s,x)=>!x.vol?[undefined]:range(lastVolume(s)+1).filter(v=>x.ids(v).length);
const setKey=(x,v)=>x.vol?x.id+'-'+v:x.id;
const itemKey=(x,i)=>x.id+'-'+i;
const keys={stamps:s=>Object.fromEntries(albumStamps(s).map(n=>[n,1])),seals:s=>s.mastery,pips:s=>s.extras.found};
// Long sets count what is stored. Short ones check each item.
const ownedIn=(s,x)=>x.vol?Object.keys(keys[x.id](s)||{}).map(Number).filter(i=>x.id!=='seals'||assignments[i]):(x.goal?x.ids(s):x.ids()).filter(i=>x.has(s,i));
export const ownedItems=s=>new Set(SETS.flatMap(x=>ownedIn(s,x).map(i=>itemKey(x,i))));
export function countSet(s,id,v){
 const x=BY_ID[id];
 if(x.vol&&v===undefined){const n=ownedIn(s,x).length;return {found:n,total:Math.max(x.total,n)}}
 if(x.goal){const n=ownedIn(s,x).length;return {found:n,total:Math.max(x.goal,n)}}
 const ids=x.ids(v);return {found:ids.filter(i=>x.has(s,i)).length,total:ids.length};
}

// Rewards. A set pays once, when the player collects it.
const complete=(s,x,v)=>{if(x.goal)return ownedIn(s,x).length>=x.goal;const ids=(x.needs||x.ids)(v);return ids.length>0&&ids.every(i=>x.has(s,i))};
export function rewardState(s,key){
 const [x,v]=split(key);if(!x||!setOpen(s,x)||x.vol&&!Number.isSafeInteger(v))return 'open';
 return s.rewards?.sets?.[setKey(x,v)]?'paid':complete(s,x,x.vol?v:undefined)?'ready':'open';
}
const prize=pay=>Object.entries(pay).map(([k,n])=>k==='coins'?n+' coins':n+' '+TOOLS[k]).join(' + ');
export function claimSet(s,key){
 if(rewardState(s,key)!=='ready')return '';
 const [x,v]=split(key);
 for(const [k,n] of Object.entries(x.pay))if(k==='coins')s.coins+=n;else s.boosts[k]+=n;
 ((s.rewards??={}).sets??={})[setKey(x,v)]=true;
 // The set is closed, so nothing in it is news any more.
 for(const k of s.rewards.waiting||[]){const [y,i]=split(k);if(y===x&&volumeOf(x,i)===(x.vol?v:undefined))dropFind(s,k)}
 return prize(x.pay);
}
// Volumes of a long set that hold an uncollected reward, oldest first.
const readyIn=(s,x)=>!setOpen(s,x)?[]:x.vol?[...new Set(ownedIn(s,x).map(i=>Math.floor((i-1)/x.vol)))].sort((a,b)=>a-b).filter(v=>rewardState(s,setKey(x,v))==='ready'):rewardState(s,x.id)==='ready'?[undefined]:[];
export const rewardsReady=s=>SETS.reduce((n,x)=>n+readyIn(s,x).length,0);
const volumeOf=(x,i)=>x.vol?Math.floor((i-1)/x.vol):undefined;

// New finds wait in a short queue until the player is between levels. Features that have
// not been introduced stay quiet; their own introduction counts what was kept.
export function queueFinds(s,before,now=ownedItems(s)){
 const fresh=isOpen(s,'gold')?[...now].filter(k=>!before.has(k)&&setOpen(s,split(k)[0])):[];
 if(fresh.length){const r=s.rewards??={};r.waiting=[...(r.waiting||[]),...fresh.filter(k=>!r.waiting?.includes(k))].slice(-12)}
 return now;
}
// What was earned before its page opened, shown once it does: Redline's portraits and pins with
// Golden Paper, misprinted badges with Night Mail. They come one at a time, between levels.
const KEPT={gold:['races','pins'],mail:['badges']};
export function queueKept(s,feature){
 const keys=(KEPT[feature]||[]).flatMap(id=>ownedIn(s,BY_ID[id]).filter(i=>!(BY_ID[id].talk&&s.extras?.redline?.[BY_ID[id].talk(i)])).map(i=>itemKey(BY_ID[id],i)));
 if(keys.length){const r=s.rewards??={};r.waiting=[...new Set([...(r.waiting||[]),...keys])].slice(-12)}
}
// Portraits that came with beaten levels instead of races, for players who were far along already.
export const newPortraits=s=>isOpen(s,'gold')?range(20,1).filter(i=>ownsPrint(s,'r'+i)&&!(s.extras?.rivals?.[i]>0)).length:0;
export function dropFind(s,key){
 const r=s.rewards;if(!r?.waiting)return;
 r.waiting=r.waiting.filter(k=>k!==key);if(!r.waiting.length)delete r.waiting;
}
// Finds nobody has looked at yet, in one set or in all. Opening the set is looking.
const unseen=(s,x,v)=>(s.rewards?.waiting||[]).filter(k=>{const [y,i]=split(k);return y&&setOpen(s,y)&&y.has(s,i)&&(!x||y===x&&(v===undefined||volumeOf(x,i)===v))});
export const findsUnseen=s=>isOpen(s,'gold')?unseen(s).length:0;
export function seeSet(s,key){const {id,v}=parseSet(s,key);for(const k of unseen(s,BY_ID[id],v))dropFind(s,k)}
// Whether a win sheet really shows its medals: win-room.mjs hides what has no room.
export const medalSaid=root=>[...root.querySelectorAll('.dk-loot>*,.wn-row>*')].some(x=>/medal/i.test(x.textContent)&&x.getClientRects().length>0);
export function medalsTold(s,names){MEDALS.forEach(([name],i)=>{if(names.includes(name))dropFind(s,'medals-'+i)})}
export function nextFind(s){
 for(const key of [...(s.rewards?.waiting||[])]){const [x,i]=split(key);if(x&&x.has(s,i))return key;dropFind(s,key)}
 return null;
}
const bar=(n,total)=>'<span class="cl-bar" aria-hidden="true"><i style="width:'+(total?100*n/total:0)+'%"></i></span>';
const artFor=(x,i,draw,s)=>'<span class="cl-art '+x.id+'" aria-hidden="true">'+x.art(i,draw,s)+'</span>';
export function foundCard(s,key,draw,note=''){
 const [x,i]=split(key),v=volumeOf(x,i),c=countSet(s,x.id,v),set=setKey(x,v),ready=rewardState(s,set)==='ready';
 return '<div class="dk-card in-card cl-found" data-found="'+key+'"><span class="dk-tab">You found this!</span><div class="dk-sheet"><div class="cl-case">'+artFor(x,i,draw,s)+'</div><h2>'+x.name1(i)+'</h2>'+
  '<p class="cl-where"><b>'+x.name+(v===undefined?'':' · '+volumeName(v))+'</b><span>'+c.found+' of '+c.total+'</span>'+bar(c.found,c.total)+'</p>'+
  (ready?'<p class="in-kept"><small>Set finished!</small><b>'+prize(x.pay)+'</b></p>':'')+(note?'<p class="cl-note">'+note+'</p>':'')+'</div>'+
  // Redline's finds come with a short scene, one tap away.
  (x.talk&&!s.extras?.redline?.[x.talk(i)]?'<button class="dk-go" data-action="found-talk" data-id="'+x.talk(i)+'"'+(ready?' data-set="'+set+'"':'')+'>Hear from Redline</button><button class="cl-link" data-action="found-done"'+(ready?' data-id="'+set+'">Collect it':'>Keep it')+'</button></div>':
  (ready?'<button class="dk-go" data-action="found-done" data-id="'+set+'">Collect it</button>':'<button class="dk-go" data-action="found-done">Keep it</button>')+
  '<button class="cl-link" data-action="set" data-id="'+set+'">See the set</button></div>');
}
const volumeName=v=>v<VOLUMES.length?'Volume '+(v+1):'Endless '+(v-VOLUMES.length+1);

/* ---- Album ---- */
const cover=(x,draw,s)=>{
 const all=x.goal?x.ids(s):x.ids(0),mine=ownedIn(s,x);
 return artFor(x,(x.vol||x.goal?mine.at(-1):mine[0])??all[0]??x.ids()[0],draw,s);
};
export function albumPage(s,draw,cards){
 const open=SETS.filter(x=>setOpen(s,x)),found=open.reduce((n,x)=>n+ownedIn(s,x).length,0);
 // The cards come first. Until Golden Paper opens the page has nothing else; the medals have a door of their own.
 const head='<section class="sh-page cl">'+pageHead('Collection',{small:s.cards?'':found+' found',back:'things',label:'Back to My things'})+cardsTop(s,draw,undefined,cards);
 if(!isOpen(s,'gold'))return head+'</section>';
 return head+(s.cards?'<h2 class="sh-label" id="also">Medals, stamps and more</h2>':'')+
  '<div class="cl-sets">'+[...open,...SETS.filter(x=>!setOpen(s,x))].map(x=>{
   if(!setOpen(s,x))return '<div class="sh-card cl-set later"><span class="cl-art '+x.id+'" aria-hidden="true">'+x.art((x.goal?x.ids(s):x.ids(0))[0]??x.ids()[0],draw,s)+'</span><b>'+x.name+'</b><small>'+opensText(s,x.feature)+'</small></div>';
   const {found:n,total}=countSet(s,x.id),ready=readyIn(s,x);
   return '<button class="sh-card cl-set'+(n?'':' none')+(ready.length?' ready':'')+'" data-action="set" data-id="'+(x.vol?setKey(x,ready[0]??newIn(s,x)??startVolume(s,x)):x.id)+'">'+cover(x,draw,s)+'<b>'+x.name+'</b><small>'+n+' of '+total+'</small>'+bar(n,total)+(ready.length?'<em>Reward!</em>':unseen(s,x).length?'<i class="cl-dot"><span class="sr-only">New</span></i>':'')+'</button>';
  }).join('')+'</div></section>';
}
const newIn=(s,x)=>{const k=unseen(s,x)[0];return k&&volumeOf(x,split(k)[1])};
// Open a long set where there is something to do.
function startVolume(s,x){
 const list=volumes(s,x),here=Math.floor((s.highest-1)/50);
 const v=list.filter(v=>v<=here).find(v=>x.ids(v).some(i=>!x.has(s,i)&&x.ready?.(s,i)));
 return v??(list.includes(here)?here:list.filter(v=>v<=here).at(-1)??list[0]);
}
export function parseSet(s,key){
 const [id,n]=String(key).split('-'),x=BY_ID[id]||BY_ID.gold;
 if(!x.vol)return {id:x.id,v:undefined,key:x.id};
 const list=volumes(s,x),v=list.includes(Number(n))&&n!==undefined?Number(n):startVolume(s,x);
 return {id:x.id,v,key:setKey(x,v)};
}
// The same strip tops every page: how to find them, how many, and what the set pays.
export function setTop(s,key){
 const {id,v}=parseSet(s,key),x=BY_ID[id],c=countSet(s,id,v),state=rewardState(s,setKey(x,v));
 return '<article class="sh-card cl-top"><p>'+x.how+'</p><div class="cl-count"><b>'+c.found+' of '+c.total+' found</b>'+bar(c.found,c.total)+'</div>'+
  (state==='ready'?'<button class="tb-go" data-action="claim-set" data-id="'+setKey(x,v)+'">Collect '+prize(x.pay)+'</button>':
   '<p class="cl-prize">'+(x.pay.coins?coinArt():icon({cut:4,cross:5,prism:6}[Object.keys(x.pay)[0]]))+'<span>'+(state==='paid'?'✓ Set reward collected':(x.ask||(x.goal?'Find '+x.goal:'Find them all'))+': <b>'+prize(x.pay)+'</b>')+'</span></p>')+'</article>';
}
export function setPage(s,key,draw){
 const {id,v}=parseSet(s,key),x=BY_ID[id],ids=x.goal?x.ids(s):x.ids(v),list=volumes(s,x),at=list.indexOf(v);
 const pager=x.vol?'<div class="sh-volume"><button data-action="set" aria-label="Previous volume" data-id="'+setKey(x,list[at-1]??v)+'" '+(at?'':'disabled')+'>‹</button><b class="cl-vol">'+volumeName(v)+'<small>'+(VOLUMES[v]||'')+'</small></b><button data-action="set" aria-label="Next volume" data-id="'+setKey(x,list[at+1]??v)+'" '+(at<list.length-1?'':'disabled')+'>›</button></div>':'';
 return '<section class="sh-page cl">'+pageHead(x.name,{small:'Collection',back:'collection',label:'Back to the collection'})+setTop(s,key)+pager+
  '<div class="cl-grid'+(x.print?' prints':'')+'">'+ids.map(i=>{
   const has=x.has(s,i),ready=!has&&x.ready?.(s,i),sealed=x.print&&!has;
   return '<button class="sh-card cl-item '+x.id+(has?' has':ready?' ready':'')+'" data-action="item" data-id="'+itemKey(x,i)+'" aria-label="'+(has?x.name1(i)+', found':'Not found yet. '+(x.known?x.name1(i)+'. ':'')+x.hint(i,s))+'">'+(sealed?'<span class="cl-art" aria-hidden="true"><span class="ah-reverse"><b>✦</b><strong>'+String(i).padStart(2,'0')+'</strong></span></span>':artFor(x,i,draw,s))+(x.print?'':'<b>'+(has||x.known?x.name1(i):'???')+'</b>')+(has?'':'<small>'+x.hint(i,s)+'</small>')+'</button>';
  }).join('')+'</div></section>';
}
// Prints and stamps already have a detail card of their own, so only the others need one.
export function itemTarget(s,key){
 const [x,i]=split(key);
 return !x?null:x.id==='stamps'?{stamp:i}:x.id==='letters'&&!x.has(s,i)?{item:key}:x.print?{print:x.print+i}:{item:key};
}
export function itemCard(s,key,draw){
 const [x,i]=split(key);if(!x||!Number.isInteger(i)||!(x.goal?x.ids(s):x.ids(volumeOf(x,i))).includes(i))return '';
 const has=x.has(s,i),p=x.progress?.(s,i),go=typeof x.go==='function'?x.go(i):x.go;
 return '<div class="cl-card"><span class="cl-big'+(has?'':' cl-hidden')+'">'+artFor(x,i,draw,s)+'</span><h2><small>'+x.name+'</small>'+(has||x.known?x.name1(i):'Not found yet')+'</h2><p>'+(has?x.more?.(s,i)||'✓ In your collection':x.id==='seals'?x.more(s,i):x.hint(i,s))+'</p>'+
  (!has&&p?'<div class="cl-count"><b>'+p[0].toLocaleString()+' of '+p[1].toLocaleString()+'</b>'+bar(p[0],p[1])+'</div>':'')+
  (go&&(has?x.id==='pips':!x.ready||x.ready(s,i)||['lost','gold','rosettes'].includes(x.id))?'<button class="primary" data-action="'+go[0]+'" '+go[2]+'>'+go[1]+'</button><button class="secondary" data-action="close">Close</button>':'<button class="primary" data-action="close">Close</button>')+'</div>';
}

// The HQ page: one room, its five spots and one button. What is for sale and what it costs is in
// fitout.mjs, what a floor looks like in floors.mjs, and rooms.mjs draws it.
import {DEPARTMENTS,EQUIPMENT,officeStatus} from './office.mjs';
import {coinArt} from './cashart.mjs';
import {hqTabs} from './places.mjs';
import {isOpen} from './schedule.mjs';
import {dayIndex} from './progress.mjs';
import {roomScene,pieceArt} from './rooms.mjs';
import {colorsOf} from './cutouts.mjs';
import {floorName,floorPlan,pieceInfo} from './floors.mjs';
import {SPOTS,PARTY,priceOf,roomOf,tierOf,designAt,spotState,floorsOpen,floorsToDo,nextSpot,standingOn,canPay,worldsDone,fitAndKeep} from './fitout.mjs';
const count=n=>n.toLocaleString('en-US');
const finds=[
 ['A sock is ringing.','The brass key is under a missing key report.','8 unresolved socks. 9 signed confessions.'],
 ['The adding machine has requested a raise.','Someone deducted the decimal point.','Receipts go in. Even longer receipts come out.'],
 ['An empty chair has won Employee of the Month.','The roses were promoted to management.','The break room has filed for a longer break.'],
 ['Last week’s records are still warm.','It shreds documents in alphabetical order.','One drawer is labelled Things We Should Have Kept.'],
 ['The server is hiding behind the monitor.','The motherboard wants to talk to your supervisor.','The network is a single, heavily unionized wire.'],
 ['Someone framed the original blank page.','The chair signed for its own delivery.','The CEO’s pen has been doing all the work.']
];
// Something the last owner lost turns up behind each of the first three pieces on floors 1 to 6.
export const findReady=(s,f,k)=>f<6&&k<3&&!!designAt(s,f*5+k)&&!s.finds?.[f+'-'+k];

// What the page shows. from: 'world' when a finished world led here, so the button leads back.
let at=null;
const todayOf=x=>x??dayIndex();
export function openOffice(s,{w=null,floor=null,from='',fresh=false,today}={}){
 if(w===null){
  const n=nextSpot(s,todayOf(today)),here=Array.from({length:5},(_,k)=>(floor??-9)*5+k);
  w=floor===null?n>=0?n:standingOn(s)*5:here.find(w=>spotState(s,w,todayOf(today))==='open')??here[0];
 }
 at={w,design:designAt(s,w)||1,before:false,fresh,from};
}
export const officeFloor=()=>at?Math.floor(at.w/5):0;
const lock='<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M5 11V7a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="2" y="9" width="16" height="12" rx="3" fill="currentColor"/></svg>';
const eye='<svg viewBox="0 0 28 22" aria-hidden="true"><path d="M2 11Q14-4 26 11 14 26 2 11Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="14" cy="11" r="4" fill="currentColor"/></svg>';
const shower=()=>'<div class="ft-shower" aria-hidden="true">'+Array.from({length:22},(_,k)=>'<i style="left:'+(3+(k*37)%94)+'%;--l:'+((k%5)-2)*12+'px;--d:'+(k%7)*.05+'s;background:'+['#ffc531','#e9485a','#3fc1a5','#fff2d4','#8f7be8'][k%5]+'"></i>').join('')+'</div>';

// The one button, for whatever is selected.
function doNext(s,today){
 const {w,design,from}=at,state=spotState(s,w,today),price=priceOf(w);
 if(state==='open')return canPay(s,w)?{action:'ft-fit',id:w+'-'+design,text:(w%5===PARTY?'Cut the ribbon':'Fit it out')+' <span>'+coinArt()+count(price)+'</span>',label:SPOTS[w%5]+', '+pieceInfo(Math.floor(w/5),w%5,design).name+', for '+count(price)+' coins'}:
  {text:count(price-s.coins)+' more coins',off:true};
 if(state==='done'&&designAt(s,w)!==design)return {action:'ft-fit',id:w+'-'+design,text:'Switch for free'};
 if(from)return {action:'map',text:'Back to the map'};
 const n=nextSpot(s,today,Math.floor(w/5));
 if(n>=0&&n!==w)return {action:'ft-spot',id:n,text:'Next: '+(Math.floor(n/5)===Math.floor(w/5)?SPOTS[n%5].toLowerCase():'floor '+(Math.floor(n/5)+1))};
 return {action:'map',text:'Back to the map'};
}
function wording(s,today){
 const {w,design}=at,f=Math.floor(w/5),k=w%5,state=spotState(s,w,today);
 if(state==='locked')return '<b>'+SPOTS[k]+'</b> This spot is yours once World '+count(w+1)+' is finished.';
 if(state==='rest')return '<b>Grand reopening</b> The staff move in when the other four spots are done.';
 if(state==='tomorrow')return '<b>Grand reopening</b> One party a day. This one is tomorrow.';
 // The first time, the page says what it wants. After one purchase the furniture speaks for itself.
 if(state==='open'&&!s.fit?.spots&&(k>2||!tierOf(s,f)))return 'Every world you finished left a bare spot. Pick a look for this one.';
 const x=pieceInfo(f,k,design);
 return x.line;
}
export function headquarters(s,draw,today=dayIndex()){
 if(!at||at.w>=floorsOpen(s)*5)openOffice(s,{today});
 const {w,design,before,fresh}=at,f=Math.floor(w/5),k=w%5,have=roomOf(s,f),state=k=>spotState(s,f*5+k,today),now=state(k),open=now==='open'||now==='done';
 const floors=floorsOpen(s),small=worldsDone(s)<2,trying=open&&have[k]!==design,bare=[0,1,2,3,4].filter(k=>state(k)==='open'&&!(trying&&!before&&k===at.w%5&&k>0)),go=doNext(s,today);
 const scene=roomScene(f,before?[0,0,0,0,0]:have,{show:trying&&!before?{spot:k,design}:null,bare:before?[]:bare,fresh:fresh?k:-1,draw});
 const pin=before||fresh?-1:[0,1,2].find(k=>findReady(s,f,k))??-1,plan=floorPlan(f);
 return '<section class="tb tb-hq'+(small?' small':'')+'"><h1 class="sr-only">Headquarters</h1>'+(isOpen(s,'stamps')?hqTabs('hq'):'')+
 '<div class="ft-frame" data-floor="'+f+'">'+scene.replace(/<\/div>$/,(pin>=0?'<button class="ft-pin p'+pin+(plan.flip?' flip':'')+'" data-action="inspect-room" data-id="'+pin+'" aria-label="Something turned up behind the '+SPOTS[pin].toLowerCase()+'"><b>!</b></button>':'')+'</div>')+(fresh?shower():'')+
  (trying||before?'<span class="ft-flag">'+(before?'Before':'Preview')+'</span>':'')+'</div>'+
 '<div class="ft-bar">'+(floors>1?'<button data-action="ft-floor" data-id="'+(f-1)+'" aria-label="Floor below"'+(f?'':' disabled')+'>‹</button>':'')+
  (floors>1?'<button class="ft-name" data-action="ft-floors" aria-label="Floor '+(f+1)+', '+floorName(f)+'. All floors">':'<p class="ft-name">')+'<small>Floor '+count(f+1)+(small?'':' · '+tierOf(s,f)+' of 5')+'</small><b'+(floorName(f).length>16?' class="long"':floorName(f).length>12?' class="mid"':'')+'>'+floorName(f)+'</b>'+(floors>1?'</button>':'</p>')+
  (have.some(Boolean)?'<button class="ft-see" data-action="ft-before" aria-pressed="'+before+'" aria-label="'+(before?'See it now':'See original')+'">'+eye+'<span>'+(before?'See it now':'See original')+'</span></button>':'')+
  (floors>1?'<button data-action="ft-floor" data-id="'+(f+1)+'" aria-label="Floor above"'+(f<floors-1?'':' disabled')+'>›</button>':'')+'</div>'+
 '<article class="ft-card" style="'+colorsOf(plan.scheme)+'">'+
  (small?'':'<div class="ft-spots" role="group" aria-label="Five spots">'+SPOTS.map((name,i)=>{
   const st=state(i),shut=st==='locked'||st==='rest'||st==='tomorrow',d=i===k?design:have[i]||1;
   return '<button class="'+st+'" data-action="ft-spot" data-id="'+(f*5+i)+'" aria-pressed="'+(i===k)+'" aria-label="'+name+', '+({done:'done',open:count(priceOf(f*5+i))+' coins',locked:'after World '+count(f*5+i+1),rest:'comes last',tomorrow:'tomorrow'})[st]+'"><span>'+(shut?lock:pieceArt(f,i,d))+(st==='done'?'<i>✓</i>':'')+'</span>'+name+'</button>'}).join('')+'</div>')+
  (open?'<div class="ft-picks">'+[1,2].map(d=>{const x=pieceInfo(f,k,d);return '<button data-action="ft-pick" data-id="'+d+'" aria-pressed="'+(d===design)+'">'+pieceArt(f,k,d)+'<b>'+x.name+'</b>'+(have[k]===d?'<i>✓</i>':'')+'</button>'}).join('')+'</div>':'')+
  '<p class="ft-say" aria-live="polite">'+wording(s,today)+'</p>'+
  (small&&now==='done'?'<p class="ft-say">Every world you finish leaves another bare spot.</p>':'')+
  '<button class="tb-go" '+(go.action?'data-action="'+go.action+'"':'')+(go.id!=null?' data-id="'+go.id+'"':'')+(go.label?' aria-label="'+go.label+'"':'')+(go.off?' disabled':'')+'>'+go.text+'</button></article></section>';
}
// Every tap on the page. store() keeps the save and says whether it worked.
// Returns what the app should do: {draw, sound, toast, fitted}.
export function officeAct(s,{action,id},store,today=dayIndex()){
 if(!at)openOffice(s,{today});
 const n=Number(id);
 switch(action){
  case 'ft-floor':if(n>=0&&n<floorsOpen(s))openOffice(s,{floor:n,from:at.from,today});break;
  case 'ft-spot':if(n>=0&&n<floorsOpen(s)*5)at={w:n,design:designAt(s,n)||1,before:false,fresh:false,from:Math.floor(n/5)===Math.floor(at.w/5)?at.from:''};break;
  case 'ft-pick':if(n===1||n===2)Object.assign(at,{design:n,before:false,fresh:false});break;
  case 'ft-before':Object.assign(at,{before:!at.before,fresh:false});break;
  case 'ft-fit':{
   // The button must still be about what is on the screen.
   if(id!==at.w+'-'+at.design)break;
   const got=fitAndKeep(s,at.w,at.design,store,today);
   if(got?.failed)return {draw:true,toast:'That didn’t save, so nothing was bought.'};
   if(got){Object.assign(at,{before:false,fresh:true});return {draw:true,fitted:true,paid:got.paid,sound:at.w%5===PARTY&&got.paid?'win':'unfold',floor:Math.floor(at.w/5)}}
  }
 }
 return {draw:true};
}
// The offer under "World complete": this world's own spot, or the next one there are coins for.
export function worldSpot(s,i,today=dayIndex()){
 const w=spotState(s,i,today)==='open'&&canPay(s,i)?i:nextSpot(s,today);
 return w>=0&&canPay(s,w)?w:-1;
}
export const spotFace=w=>{const f=Math.floor(w/5);return '<span class="ft-face" style="'+colorsOf(floorPlan(f).scheme)+'">'+pieceArt(f,w%5,1)+'</span>'};
export function spotOffer(w){
 const f=Math.floor(w/5),k=w%5,x=pieceInfo(f,k,1);
 return '<div class="bs-offer ft-offer" style="'+colorsOf(floorPlan(f).scheme)+'">'+pieceArt(f,k,1)+'<p><small>'+(k===PARTY?'Floor '+count(f+1)+' is ready':'World '+count(w+1)+' left a bare spot')+'</small><b>'+(k===PARTY?'Grand reopening':x.name)+'</b></p><span class="bs-pay">'+coinArt()+count(priceOf(w))+'</span></div>'+
  '<div class="bs-go"><button class="bs-skip" data-action="ft-later">Later</button><button class="dk-go" data-action="ft-world" data-id="'+w+'"><span>'+(k===PARTY?'See the floor':'See the spot')+'</span></button></div>';
}
// On the map, every fitted world shows its piece.
export function mapPiece(s,w){
 const d=w<1000?designAt(s,w):0;if(!d)return '';
 const f=Math.floor(w/5);
 return '<i class="mp-piece k'+w%5+'" aria-hidden="true" style="'+colorsOf(floorPlan(f).scheme)+'">'+pieceArt(f,w%5,d)+'</i>';
}
// Behind the floor's name: where the player is, what is worth doing next, and below it all the others.
export function floorsCard(s,today=dayIndex()){
 const here=officeFloor(),me=standingOn(s),n=nextSpot(s,today,me),top=[me],next=(f=>f===me?nextAfter(s,today,me):f)(n<0?me:Math.floor(n/5));
 if(next>=0&&next!==me)top.push(next);
 const todo=floorsToDo(s).filter(f=>!top.includes(f)),done=Array.from({length:floorsOpen(s)},(_,f)=>f).filter(f=>!top.includes(f)&&!todo.includes(f)).reverse();
 const row=f=>{const gear=f<6?EQUIPMENT[f]:null,say=f===me?'You are here':f===next?'Next':'';return '<button data-action="ft-goto" data-id="'+f+'"'+(f===here?' aria-current="true"':'')+' aria-label="Floor '+(f+1)+', '+floorName(f)+', '+(say?say+', ':'')+tierOf(s,f)+' of 5 spots done"><b>'+count(f+1)+'</b><span>'+floorName(f)+(say?'<em>'+say+'</em>':'')+(gear?'<small>'+gear.name+': '+(officeStatus(s,f).equipped?gear.desc:'yours after level '+(f*50+50))+'</small>':'')+'</span><i>'+roomOf(s,f).map((d,k)=>'<u class="'+(d?'on':spotState(s,f*5+k,today)==='open'?'open':'')+'"></u>').join('')+'</i></button>'};
 const rest=[...todo,...done];
 return '<div class="ft-list"><h2>All floors</h2><div>'+top.map(row).join('')+(rest.length?'<h3>The other floors</h3>':'')+rest.map(row).join('')+'</div></div>';
}
// The next floor with something to do, leaving out the one named.
function nextAfter(s,today,me){
 const all=floorsToDo(s).filter(f=>f!==me&&[0,1,2,3,4].some(k=>spotState(s,f*5+k,today)==='open'));
 return all.find(f=>tierOf(s,f)>0)??all[0]??-1;
}
export function hotspot(s,f,k){
 return '<div class="tb-find"><small>'+floorName(f)+'</small><h2>Behind the '+SPOTS[k].toLowerCase()+'</h2><p>'+finds[f][k]+'</p><button class="tb-go" data-action="find" data-id="'+k+'">Collect 15 coins</button></div>';
}
// A swipe over the room goes up or down a floor.
export function swipeOffice(root,go){
 const el=root.querySelector('.ft-frame');if(!el)return;
 let from=null;
 el.addEventListener('pointerdown',e=>{from=e.isPrimary?[e.clientX,e.clientY]:null});
 el.addEventListener('pointerup',e=>{
  if(!from)return;
  const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;
  if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.6)go(+el.dataset.floor+(dx<0?1:-1));
 });
}

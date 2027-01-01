// Home: the storybook map fills the screen. On top of it stay the world button, one calm slot
// and the big Play button. What the map looks like is in map.mjs, how it moves in map-view.mjs.
import {icon} from './book.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {paydayInfo} from './payday.mjs';
import {rivalInfo,rivalOpen,rivalWon} from './rival.mjs';
import {availableSecrets} from './overtime.mjs';
import {staffSummary} from './staffbenefits.mjs';
import {weekSummary} from './weekend.mjs';
import {isOpen,opensText} from './schedule.mjs';
import {ownedItems,rewardsReady} from './collect.mjs';
import {nextStop,worldOf} from './stops.mjs';
import {count} from './map.mjs';
import {mapShell} from './map-view.mjs';

// The first three levels are only the office, Pip and Play.
export const firstDays=save=>save.highest<4;
// Rooms come up on the way after each boss, so only the welcome room and one that is
// half played still ask for attention here.
export function nextPayday(save){
 if(nextStop(save).kind==='payday')return null;
 if(save.payday?.status==='playing'&&save.payday.turn)return save.payday.payday;
 return save.paydays?.[-1]==null?-1:null;
}
// Things that are ready now, most useful first. Home shows only the first one.
const due=(kind,art,name,note,attrs)=>'<button class="hm-due" data-due="'+kind+'" '+attrs+'><span class="art" aria-hidden="true">'+art+'</span><span><b>'+name+'</b><small>'+note+'</small></span><i aria-hidden="true">›</i></button>';
export function nudges(save,draw=()=>''){
 const out=[],perks=save.benefits&&save.highest>=4;
 if(perks&&isOpen(save,'trips')&&staffSummary(save).expeditions==='Collect your prize')out.push(due('trip',gem(1,'plane'),'Trip complete','Collect your prize','data-action="eb-open" data-view="expeditions" data-demo="0"'));
 if(save.highest>=6&&isOpen(save,'payday')){
  const id=nextPayday(save),on=save.payday?.status==='playing'&&save.payday.turn;
  if(id!=null)out.push(due('payday',coinArt(),'Payday',on?paydayInfo(id).name+' · Half played':'Six free moves','data-action="paydays"'));
 }
 const mail=isOpen(save,'mail')&&availableSecrets(save).filter(i=>!save.extras.read[i]).length;
 if(mail)out.push(due('mail',icon(1),'Night Mail',mail+' unread letter'+(mail===1?'':'s'),'data-action="mail"'));
 if(isOpen(save,'races'))for(let id=20;id>0;id--){
  if(!rivalOpen(save,id))continue;
  if(!rivalWon(save,id)&&save.highest-rivalInfo(id).level<=10)out.push(due('race',draw(24),'Race Redline',rivalInfo(id).name,'data-action="rivals"'));
  break;
 }
 if(perks&&isOpen(save,'events')&&save.highest>=10&&/^Stage/.test(weekSummary(save).revenge))out.push(due('weekend',draw(24),'Redline’s Revenge',weekSummary(save).revenge,'data-action="eb-open" data-view="revenge" data-demo="0"'));
 return out;
}
const mapIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 7l4-4 4 4M8 17l4 4 4-4M12 3v18"/></svg>';
// clock: markup for the punch clock. While it is there, the other prompt steps aside.
export function homeView(save,draw,{clock=''}={}){
 const fresh=firstDays(save),x=nextStop(save),side=x.kind!=='level',run=save.journey,level=save.highest;
 const cont=run?.status==='playing'&&run.level===level&&run.introduced,now=fresh?'':nudges(save,draw)[0]||'';
 return '<section class="hm'+(fresh?' fresh':'')+'"><h1 class="sr-only">Level '+count(level)+'. World '+count(worldOf(level)+1)+'</h1>'+mapShell()+
  (level>10?'<button class="mp-where" data-action="map-worlds" aria-label="Jump to another world">'+mapIcon+'<b>World '+count(worldOf(level)+1)+'</b></button>':'')+
  '<div class="hm-front"><button class="mp-back off" data-action="map-here">Back to '+(side?x.kind==='payday'?'Payday':'the bonus case':count(level))+'</button>'+
  (level===1?'<p class="hm-note">Welcome to Lost &amp; Found. Help me find the rest of the office.</p>':'<div class="hm-slot"><div data-slot="clock">'+clock+'</div>'+now+'</div>')+
  '<button class="hm-play" data-action="'+(side?'path-next':'map-level')+'" data-level="'+level+'"><span>'+(side?(x.playing?'Continue ':'Play ')+(x.kind==='payday'?'Payday':'bonus case'):(cont?'Continue':'Play')+' level '+count(level))+'</span></button>'+
  (fresh?'<p class="hm-hint">The rest of the office opens up as you go.</p>':'<div class="tb-pair hm-two"><button class="tb-plain" data-action="benefits">Benefits</button><button class="tb-plain" data-action="drawer">Drawer</button></div>')+'</div></section>';
}
// Everything that is always there, out of the way until wanted.
export function drawerView(save,page,streak,stamp,install=''){
 const unread=availableSecrets(save).filter(i=>!save.extras.read[i]).length;
 const file=(action,art,name,note,attrs='',feature='')=>{const open=!feature||isOpen(save,feature);return '<button data-action="'+action+'" '+attrs+(open?'':' class="later"')+'>'+art+'<span><b>'+name+'</b><small>'+(open?note:opensText(save,feature))+'</small></span></button>'};
 return '<div class="hm-files"><h2>Drawer</h2>'+streak+'<div>'+
  file('chapters',icon(0),'Storybook','Read the case so far')+file('collection',icon(2),'Collection',isOpen(save,'gold')?rewardsReady(save)?'Reward to collect!':ownedItems(save).size+' found':'','','gold')+
  (stamp?file('stamp',icon(7),'Bonus case',stamp.name,'data-id="'+stamp.id+'"','stamps'):'')+
  file('paydays',icon(6),'Payday','Collect coins','','payday')+file('extras',icon(1),'After Hours',unread?unread+' unread letter'+(unread===1?'':'s'):'Letters, races and prints','','mail')+
  file('train',icon(5),'Training','Practice each rule')+file('jump',icon(4),'Practice','Play any level')+
 '</div>'+install+'<button class="text-btn" data-action="testroom">Test room</button></div>';
}

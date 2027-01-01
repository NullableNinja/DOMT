// Case map: one chapter on two strings, one big Play button, at most two things that are ready now.
import {REGIONS,BOSSES} from './engine.mjs';
import {CHAPTERS,chaptersDone} from './progress.mjs';
import {icon,worldStyle,pageLine} from './book.mjs';
import {assignments} from './orders.mjs';
import {gem} from './art.mjs';
import {paydayInfo} from './payday.mjs';
import {rivalInfo,rivalOpen,rivalWon} from './rival.mjs';
import {availableSecrets} from './overtime.mjs';
import {staffSummary} from './staffbenefits.mjs';
import {weekSummary} from './weekend.mjs';
import {isOpen,opensText} from './schedule.mjs';
import {ownedItems,rewardsReady} from './collect.mjs';
import {stopsFor,nextStop} from './stops.mjs';
import {coinArt} from './cashart.mjs';
import {toughKind,toughTag} from './tough.mjs';

// A bonus case or Payday between two levels. Its tag is smaller than a numbered one.
function sideStop(x,k){
 const pay=x.kind==='payday',name=pay?'Payday':'Bonus case';
 return '<button class="hm-tag side '+x.state+'" style="--i:'+k+'" data-action="'+(x.state==='ready'?'path-next':pay?x.state==='done'?'paydays':'payday':'stamp')+'" data-id="'+x.id+'" aria-label="'+name+' after level '+x.after+({ready:', ready',done:', done',skipped:', not played yet',locked:', locked'})[x.state]+'" '+(x.state==='locked'?'disabled':'')+'><span class="hm-paper">'+(pay?coinArt():icon(7))+(x.state==='done'?'<i class="hm-tick" aria-hidden="true">✓</i>':'')+'</span>'+peg+'</button>';
}
// The first three levels are only the office, Pip and Play.
export const firstDays=save=>save.highest<4;
// Rooms come up on the way after each boss, so only the welcome room and one that is
// half played still ask for attention here.
export function nextPayday(save){
 if(nextStop(save).kind==='payday')return null;
 if(save.payday?.status==='playing'&&save.payday.turn)return save.payday.payday;
 return save.paydays?.[-1]==null?-1:null;
}
export function nudges(save){
 const out=[],perks=save.benefits&&save.highest>=4;
 if(perks&&isOpen(save,'trips')&&staffSummary(save).expeditions==='Collect your prize')out.push('<button class="hm-race hm-trip" data-action="eb-open" data-view="expeditions" data-demo="0"><b>Trip complete</b>Collect your prize</button>');
 if(save.highest>=6&&isOpen(save,'payday')){
  const id=nextPayday(save);
  if(id!=null)out.push('<button class="hm-ticket" data-action="paydays" aria-label="Payday is '+(save.payday?.status==='playing'?'in progress':'ready')+'. '+paydayInfo(id).name+', six moves"><span><b>Payday</b>'+paydayInfo(id).name+'</span><span><b>6</b>moves</span></button>');
 }
 const mail=isOpen(save,'mail')&&availableSecrets(save).filter(i=>!save.extras.read[i]).length;
 if(mail)out.push('<button class="hm-letter" data-action="mail" aria-label="Night Mail, '+mail+' unread"><b>Night Mail</b><span>'+gem(4)+'</span>'+(mail>1?'<i>'+mail+'</i>':'')+'</button>');
 if(out.length<2&&isOpen(save,'races'))for(let id=20;id>0;id--){
  if(!rivalOpen(save,id))continue;
  if(!rivalWon(save,id)&&save.highest-rivalInfo(id).level<=10)out.push('<button class="hm-race" data-action="rivals"><b>Race Redline</b>'+rivalInfo(id).name+'</button>');
  break;
 }
 if(out.length<2&&perks&&isOpen(save,'events')&&save.highest>=10&&/^Stage/.test(weekSummary(save).revenge))out.push('<button class="hm-race" data-action="eb-open" data-view="revenge" data-demo="0"><b>Redline’s Revenge</b>'+weekSummary(save).revenge+'</button>');
 return out.slice(0,2);
}
const peg='<svg class="hm-peg" viewBox="0 0 10 22" aria-hidden="true"><path d="M1 0h3.5v22H2.5L1 15zM5.5 0H9v15l-1.5 7h-2z" fill="#f0c987"/><path d="M0 8h10" stroke="#8a95a8" stroke-width="2.5"/></svg>';
const rope='<svg class="hm-rope" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3Q200 37 400 3" fill="none" stroke="#140c1999" stroke-width="3" transform="translate(0 2)" vector-effect="non-scaling-stroke"/><path d="M0 3Q200 37 400 3" fill="none" stroke="#f3dcae" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>';
function stop(save,l,k,boss,creature){
 const earned=save.stars[l]||0,now=l===save.highest,gold=l in assignments&&isOpen(save,'seals'),open=l<=save.highest;
 const label='Level '+l+(boss?', '+boss.name:'')+(toughKind(l)?', tough file':'')+(gold?save.mastery?.[l]?', gold seal earned':', optional gold seal':'')+(now?', ready':earned?', '+earned+' stars':open?'':', locked');
 return '<button class="hm-tag '+(boss?'boss ':'')+(now?'now':earned?'done':'next')+(String(l).length>3?' long':'')+'" style="--i:'+k+'" data-action="map-level" data-level="'+l+'" aria-label="'+label+'" '+(open?'':'disabled')+'><span class="hm-paper">'+(boss?creature(boss.sprite):'')+'<b>'+l+'</b>'+(earned?'<small aria-hidden="true">'+[1,2,3].map(i=>'<i class="'+(i<=earned?'on':'')+'">★</i>').join('')+'</small>':'')+(gold?'<em class="'+(save.mastery?.[l]?'earned':'')+'" aria-hidden="true">✪</em>':'')+toughTag(l)+'</span>'+peg+'</button>';
}
export function homeView(save,page,creature,{wall='',mate='',clock=''}={}){
 const i=page%BOSSES.length,r=REGIONS[page]||REGIONS[i],start=page*10+1,here=Math.floor((save.highest-1)/10);
 const active=page===here,locked=page>here,endless=page>=REGIONS.length,fresh=firstDays(save);
 const target=active?save.highest:start+9,run=save.journey,cont=run?.status==='playing'&&run.level===target&&run.introduced;
 const perks=isOpen(save,'shredder')?'<button data-action="benefits" aria-label="Employee Benefits. Events, trips, wardrobe and prizes"><span>Benefits</span></button>':'<button class="later" data-action="benefits" aria-label="Employee Benefits. '+opensText(save,'shredder')+'"><span>Benefits</span><em>'+opensText(save,'shredder').replace('Opens at level','Level').replace('Opens soon','Soon')+'</em></button>';
 const ready=fresh?[]:nudges(save);
 const note=locked?'Finish chapter '+page+' to open level '+start+'.':fresh&&save.highest===1?'Welcome to Lost &amp; Found. Help me find the rest of the office.':pageLine(page,chaptersDone(save,page));
 const stops=stopsFor(save,page),tags=stops.map((x,k)=>x.kind==='level'?stop(save,x.id,k,x.boss?BOSSES[i]:null,creature):sideStop(x,k));
 const fold=stops.some(x=>x.kind==='bonus')||tags.length<11?6:5,due=active?nextStop(save):null,side=due&&due.kind!=='level'?due:null;
 return '<section class="hm'+(fresh?' fresh':'')+'" style="'+worldStyle(i)+'"><div class="hm-room" aria-hidden="true"></div>'+
 '<header class="hm-title">'+(fresh?'':'<button data-action="map-prev" aria-label="Previous chapter" '+(page?'':'disabled')+'>‹</button>')+'<h1><small>'+(endless?'Endless · Volume '+(page-REGIONS.length+1):'Chapter '+(page+1))+'</small><span>'+r.name+'</span></h1>'+(fresh?'':'<button data-action="map-next" aria-label="Next chapter" '+(page>=Math.max(REGIONS.length-1,here+1)?'disabled':'')+'>›</button>')+'</header>'+
 '<div class="hm-row">'+rope+tags.slice(0,fold).join('')+'</div><div class="hm-row two">'+rope+tags.slice(fold).join('')+'</div>'+
 '<div class="hm-desk">'+(clock?'<div class="hm-clock">'+clock+'</div>':'')+'<div class="hm-mate">'+(mate||creature(save.equipped))+'</div>'+(wall?'<div class="hm-wall">'+wall+'</div>':'')+
 (ready.length?'<div class="hm-ready n'+ready.length+'">'+ready.join('')+'</div>':'<p class="hm-note">'+note+'</p>')+'</div>'+
 '<div class="hm-front">'+(fresh?'':'<div class="hm-cabinet">'+perks+'<button data-action="drawer" aria-label="Open the drawer. Storybook, stamps, training and more"><span>Drawer</span></button></div>')+
 '<button class="hm-play" data-action="'+(side?'path-next':active?'map-level':'current-page')+'" data-level="'+target+'"><span>'+(side?(side.playing?'Continue ':'Play ')+(side.kind==='payday'?'Payday':'bonus case'):active?(cont?'Continue':'Play')+' level '+target:'Back to level '+save.highest)+'</span></button></div>'+
 (fresh?'<p class="hm-hint">The rest of the office opens up as you go.</p>':'')+'</section>';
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

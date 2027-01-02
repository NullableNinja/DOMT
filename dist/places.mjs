// Where everything lives. The punch clock on the map opens what is new today, Events has the week, HQ has what is owned,
// Staff has people and trips, Pets has the pets and their gems, Settings has help and the save. docs/where-things-live.md lists it all.
import {comma} from './numbers.mjs';
import {albumStamps} from './opening-bonus.mjs';
import {icon} from './book.mjs';
import {gem} from './art.mjs';
import {stampArt} from './album.mjs';
import {dies,hasDie} from './benefits.mjs';
import {MEDALS,medalCount} from './medals.mjs';
import {isOpen,opensText} from './schedule.mjs';
import {ownedItems,rewardsReady,findsUnseen} from './collect.mjs';
import {availableSecrets,mailArt} from './overtime.mjs';
import {staffSummary,dressedPip} from './staffbenefits.mjs';
import {rosette} from './benefits-ui.mjs';
import {scrapNote} from './scrapbook.mjs';
import {HEART} from './favorites.mjs';
import {cardsNote} from './cards-ui.mjs';
import {packs,prizesReady,countOf,shownBook} from './cards.mjs';
import {tableIcon,tableDoor} from './maker-door.mjs';

// The tab that lights up for each page.
const INSIDE={map:['play','watch','today'],daily:['events'],hq:['things','scrapbook','pictures','games','medals','storybook','issues','showtime','collection','set','album','mail','prints','makes','draft'],companions:[],pets:['pet']};
// Detail screens that once hung off the Benefits page. Each goes back to its new home.
export const BACK={employee:'events',revenge:'events',shredder:'things',gold:'collection',expeditions:'companions',profile:'companions',wardrobe:'things',assist:'settings',campaign:'map'};
const tabFor={events:'daily',collection:'hq',companions:'companions',things:'hq'};
export const tabOf=(page,view='')=>page==='benefits'?tabFor[BACK[view]]||'':Object.hasOwn(INSIDE,page)?page:Object.keys(INSIDE).find(t=>INSIDE[t].includes(page))||'';

// One row or tile that opens something. Closed ones say when they open.
export function door(s,{action,attrs='',feature='',art,name,note,ready=false,dot=false}){
 const open=!feature||isOpen(s,feature);
 return '<button class="dr'+(open?ready?' ready':dot?' dot':'':' later')+'" data-action="'+action+'" '+attrs+'><span class="dr-art" aria-hidden="true">'+art+'</span><span><b>'+name+'</b><small>'+(open?note:opensText(s,feature))+'</small></span></button>';
}
export const hqTabs=on=>'<div class="sh-tabs">'+[['hq','Rooms'],['things','My things']].map(([a,name])=>'<button data-action="'+a+'" aria-pressed="'+(a===on)+'">'+name+'</button>').join('')+'</div>';
const of=(n,total)=>comma(n)+' of '+comma(total);
export function thingsPage(s,draw,games=''){
 const letters=availableSecrets(s).filter(i=>!s.extras.read[i]).length,reward=isOpen(s,'gold')&&rewardsReady(s),stamps=albumStamps(s).length;
 const pictures=Object.keys(s.stars).filter(l=>l%10===0&&s.stars[l]).length;
 return '<section class="tb tb-things"><header class="tb-head"><h1 class="tb-sign">Headquarters</h1></header>'+hqTabs('things')+'<div class="dr-grid">'+
  door(s,{action:'chapters',art:icon(0),name:'Storybook',note:'The story so far'})+
  door(s,{action:'maker',feature:'maker',art:tableIcon(),name:'Your levels',note:'Draw one, send it',ready:!tableDoor()})+
  door(s,{action:'pictures',art:icon(2),name:'Finished pictures',note:pictures?comma(pictures)+' finished':'Beat a boss to finish one'})+
  door(s,{action:'scrapbook',feature:'scrapbook',art:'<span class="fv-still">'+HEART+'</span>',name:'Scrapbook',note:scrapNote(s)})+
  door(s,{action:'collection',feature:s.cards?'':'gold',art:'<span class="eb-foil">'+gem(0)+'<i></i></span>',name:'Collection',note:cardsNote(s)||(reward?'Reward to collect!':isOpen(s,'gold')?comma(ownedItems(s).size)+' found':countOf(s,shownBook(s).id)+' cards'),ready:!!(reward||packs(s)||prizesReady(s)),dot:findsUnseen(s)>0})+
  door(s,{action:'album',feature:'stamps',art:stampArt(1,1),name:'Stamps',note:stamps+(stamps===1?' stamp':' stamps')})+
  door(s,{action:'eb-open',attrs:'data-view="shredder" data-demo="0"',feature:'shredder',art:rosette(s.benefits.pin??0),name:'Rosettes',note:of(dies.filter((_,i)=>hasDie(s.benefits,i)).length,dies.length)+' earned'})+
  door(s,{action:'eb-open',attrs:'data-view="wardrobe" data-demo="0"',feature:'trips',art:dressedPip(s,draw),name:'Pip’s wardrobe',note:staffSummary(s).wardrobe})+
  door(s,{action:'mail',feature:'mail',art:'<span class="in-mail">'+mailArt(1)+'</span>',name:'Night Mail',note:letters?letters+' unread letter'+(letters===1?'':'s'):of(Object.keys(s.extras.read).length,12)+' letters stamped',ready:!!letters})+
  // The Collection holds the medals once it is open.
  (isOpen(s,'gold')?'':door(s,{action:'medals',art:icon(7),name:'Medals',note:of(medalCount(s),MEDALS.length)}))+
  games+'</div></section>';
}
// The two doors on the Staff page.
export function staffDoors(s,draw){
 const note=staffSummary(s),pin=s.benefits.pin;
 return '<div class="dr-grid">'+door(s,{action:'eb-open',attrs:'data-view="expeditions" data-demo="0"',feature:'trips',art:gem(1,'plane'),name:'Trips',note:note.expeditions,ready:note.expeditions==='Collect your prize'})+
  door(s,{action:'eb-open',attrs:'data-view="profile" data-demo="0"',feature:'trips',art:draw(s.benefits.staff.badge)+(pin===null?'':rosette(pin)),name:'My badge',note:note.profile})+'</div>';
}

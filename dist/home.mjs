// Home: the storybook map fills the screen. On top of it stay the world button, one calm slot
// and the big Play button. What the map looks like is in map.mjs, how it moves in map-view.mjs.
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {paydayInfo} from './payday.mjs';
import {availableSecrets,mailIcon} from './overtime.mjs';
import {staffSummary} from './staffbenefits.mjs';
import {isOpen} from './schedule.mjs';
import {nextStop,worldOf} from './stops.mjs';
import {count} from './map.mjs';
import {skipLine} from './side-stage.mjs';
import {newPage} from './pages.mjs';
import {coinNews} from './shopfront.mjs';
import {wareArt} from './wares.mjs';
import {itemArt} from './caseweek-ui.mjs';
import {seasonPrompt} from './season-ui.mjs';
import {mapShell} from './map-view.mjs';
import {icon} from './book.mjs';
import {nextSpot,canPay,spotState} from './fitout.mjs';
import {spotFace} from './hq-door.mjs';
import {rowTag} from './streak-ui.mjs';
import {shownRow} from './streak.mjs';
import {packPrompt} from './cards-ui.mjs';

// The first three levels are only the office, Pip and Play.
export const firstDays=save=>save.highest<4;
// Rooms stand on the way, so only one that is half played asks for attention here.
export function nextPayday(save){
 if(nextStop(save).kind==='payday')return null;
 if(save.payday?.status==='playing'&&save.payday.turn)return save.payday.payday;
 return null;
}
// Things that are ready now, most useful first. Home shows only the first one.
const due=(kind,art,name,note,attrs)=>'<button class="hm-due" data-due="'+kind+'" '+attrs+'><span class="art" aria-hidden="true">'+art+'</span><span><b>'+name+'</b><small>'+note+'</small></span><i aria-hidden="true">›</i></button>';
export function nudges(save,draw=()=>''){
 const out=[],perks=save.benefits&&save.highest>=4;
 if(perks&&isOpen(save,'trips')&&staffSummary(save).expeditions==='Collect your prize')out.push(due('trip',gem(1,'plane'),'Trip complete','Collect your prize','data-action="eb-open" data-view="expeditions" data-demo="0"'));
 if(save.highest>=6&&isOpen(save,'payday')){
  const id=nextPayday(save);
  if(id!=null)out.push(due('payday',coinArt(),'Payday',paydayInfo(id).name+' · Half played','data-action="payday" data-id="'+id+'"'));
 }
 const suit=coinNews(save);
 if(suit)out.push(due('coins',wareArt(save,'outfit',suit,draw),'Coins buy outfits',suit.name+' for Pip · '+suit.cost,'data-action="window" data-id="outfits"'));
 const mail=isOpen(save,'mail')&&availableSecrets(save).filter(i=>!save.extras.read[i]).length;
 if(mail)out.push(due('mail',mailIcon,'Night Mail',(Object.keys(save.extras.read).length?'':'A small mystery. ')+mail+' letter'+(mail===1?'':'s')+' to open','data-action="mail"'));
 // Only until the page has been opened once. After that, finished worlds lead there.
 if(perks&&!save.fit&&save.highest>20&&isOpen(save,'hq')){
  const w=nextSpot(save),f=Math.floor(w/5),n=w<0||!canPay(save,w)?0:[0,1,2,3,4].filter(k=>spotState(save,f*5+k)==='open').length;
  if(n)out.unshift(due('fit',spotFace(w),'Fit out the office','Floor '+count(f+1)+' has '+(n===1?'a bare spot':n+' bare spots'),'data-action="hq"'));
 }
 // Yesterday's work, out today. Only a Payday left half way comes first.
 const page=perks&&newPage(save);
 if(page)out.splice(out.findIndex(x=>x.includes('Half played'))+1,0,due('page',itemArt(page.id),'A new page','This week’s story: '+page.title,'data-action="events"'));
 // The season's page comes after the week's own.
 const thread=perks&&seasonPrompt(save);
 if(thread)out.splice(page?out.findIndex(x=>x.includes('data-due="page"'))+1:0,0,due('season',thread.art,thread.name,'A new page to read','data-action="season" data-id="'+thread.index+'"'));
 // A card pack can wait, so everything else comes first.
 const pack=packPrompt(save);
 if(pack)out.push(due('pack',pack.art,pack.name,pack.note,'data-action="cards-open"'));
 return out;
}
const mapIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 7l4-4 4 4M8 17l4 4 4-4M12 3v18"/></svg>';
// A Payday left half way comes before the bookmark, and the bookmark before everything else.
const halfPayday=save=>save.payday?.status==='playing'&&save.payday.turn>0&&nextPayday(save)!=null;
// clock: markup for the punch clock, which lies next to the one prompt.
// bar: the event that is running, under the top row.
// cup: hot cocoa, beside Play.
// mark: the kept place after a few days away. It has the space to itself.
export function homeView(save,draw,{clock='',mark='',cup='',bar=''}={}){
 const fresh=firstDays(save),x=nextStop(save),side=x.kind!=='level',run=save.journey,level=save.highest;
 const cont=run?.status==='playing'&&run.level===level&&run.introduced,due=fresh?[]:nudges(save,draw),half=halfPayday(save)&&due.find(x=>x.includes('data-due="payday"')),now=half||due[0]||'';
 if(half)mark='';
 return '<section class="hm'+(fresh?' fresh':'')+(!side&&shownRow(save)?' has-row':'')+(bar?' has-bar':'')+'"><h1 class="sr-only">Level '+count(level)+'. World '+count(worldOf(level)+1)+'</h1>'+mapShell()+
  bar+(!fresh?'<button class="mp-where" data-action="map-worlds" aria-label="Jump to another world">'+mapIcon+'<b><i>World </i><span>'+count(worldOf(level)+1)+'</span></b></button>':'')+
  '<div class="hm-front"><button class="mp-back off" data-action="map-here">Back to '+(side?x.kind==='payday'?'Payday':x.rush?'Rush Hour':x.rescue?'the rescue':'the bonus':count(level))+'</button>'+
  (level===1?'<p class="hm-note">Welcome to Lost &amp; Found. Help me find the rest of the office.</p>':'<div class="hm-slot">'+(mark||'<div data-slot="clock">'+clock+'</div>'+now)+'</div>')+
  (cup?'<div class="hm-go">':'')+'<button class="hm-play" data-action="'+(side?'path-next':'map-level')+'" data-level="'+level+'"><span>'+(side?(x.playing?'Continue ':'Play ')+(x.kind==='payday'?'Payday':x.rush?'Rush Hour':x.rescue?'Rescue':'bonus'):(cont?'Continue':'Play')+' level '+count(level))+'</span>'+(side?'':rowTag(save))+'</button>'+(cup?cup+'</div>':'')+skipLine(x)+
  (fresh?'<p class="hm-hint">The rest of the office opens up as you go.</p>':'')+'</div></section>';
}

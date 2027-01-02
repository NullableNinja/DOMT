// Home: the storybook map fills the screen. On top of it stay the world button, one calm slot
// and the big Play button. What the map looks like is in map.mjs, how it moves in map-view.mjs.
import {icon} from './book.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {paydayInfo} from './payday.mjs';
import {rivalInfo,rivalOpen,rivalWon} from './rival.mjs';
import {availableSecrets} from './overtime.mjs';
import {staffSummary} from './staffbenefits.mjs';
import {isOpen} from './schedule.mjs';
import {nextStop,worldOf} from './stops.mjs';
import {count} from './map.mjs';
import {newPage} from './pages.mjs';
import {itemArt} from './caseweek-ui.mjs';
import {seasonPrompt} from './season-ui.mjs';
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
 // Yesterday's work, out today. Only a Payday left half way comes first.
 const page=perks&&newPage(save);
 if(page)out.splice(out.findIndex(x=>x.includes('Half played'))+1,0,due('page',itemArt(page.id),'A new page',page.title,'data-action="events"'));
 // The season's page comes after the week's own.
 const thread=perks&&seasonPrompt(save);
 if(thread)out.splice(page?out.findIndex(x=>x.includes('data-due="page"'))+1:0,0,due('season',thread.art,thread.name,'A new page to read','data-action="season" data-id="'+thread.index+'"'));
 return out;
}
const mapIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 7l4-4 4 4M8 17l4 4 4-4M12 3v18"/></svg>';
// clock: markup for the punch clock, which lies next to the one prompt.
export function homeView(save,draw,{clock='',tag=''}={}){
 const fresh=firstDays(save),x=nextStop(save),side=x.kind!=='level',run=save.journey,level=save.highest;
 const cont=run?.status==='playing'&&run.level===level&&run.introduced,now=fresh?'':nudges(save,draw)[0]||'';
 return '<section class="hm'+(fresh?' fresh':'')+'"><h1 class="sr-only">Level '+count(level)+'. World '+count(worldOf(level)+1)+'</h1>'+mapShell()+
  (!fresh?'<button class="mp-where" data-action="map-worlds" aria-label="Jump to another world">'+mapIcon+'<b><i>World </i><span>'+count(worldOf(level)+1)+'</span></b></button>':'')+
  (fresh?'':tag)+'<div class="hm-front"><button class="mp-back off" data-action="map-here">Back to '+(side?x.kind==='payday'?'Payday':'the bonus case':count(level))+'</button>'+
  (level===1?'<p class="hm-note">Welcome to Lost &amp; Found. Help me find the rest of the office.</p>':'<div class="hm-slot"><div data-slot="clock">'+clock+'</div>'+now+'</div>')+
  '<button class="hm-play" data-action="'+(side?'path-next':'map-level')+'" data-level="'+level+'"><span>'+(side?(x.playing?'Continue ':'Play ')+(x.kind==='payday'?'Payday':'bonus case'):(cont?'Continue':'Play')+' level '+count(level))+'</span></button>'+
  (fresh?'<p class="hm-hint">The rest of the office opens up as you go.</p>':'')+'</div></section>';
}

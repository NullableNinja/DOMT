// The one page for today, behind the punch clock on the map: today's stamp with a peek at tomorrow's,
// the goals, Today's File, who is at the door and what opens next. Events keeps the week.
// Nothing here pays or counts. The rules are in events.mjs, stamps.mjs, daygoals.mjs,
// today-file.mjs, pets.mjs and pages.mjs.
import {dayIndex} from './progress.mjs';
import {icon,worldStyle} from './book.mjs';
import {coinArt} from './cashart.mjs';
import {isOpen,opensText,opensAt} from './schedule.mjs';
import {cardView,freshStamp,prizeText,monthOf,days,stickerCount,nthAt} from './events.mjs';
import {prizeFor,worth,isBig,isSticker,pictureOf,STICKERS,ROW} from './stamps.mjs';
import {MONTHS,monthSeal} from './events-ui.mjs';
import {goalView} from './daygoals.mjs';
import {goalsCard} from './daygoals-ui.mjs';
import {fileCard,fileView} from './today-card.mjs';
import {unfinished} from './retired.mjs';
import {helperArt} from './treasures.mjs';
import {itemArt,ITEM_IDS,caseShort} from './caseweek-ui.mjs';
import {caseView} from './caseweek.mjs';
import {foundIn,pagesOpen,pagesRead,pageDay,weekday} from './pages.mjs';
import {shapeSays} from './caseshape.mjs';
import {company,nextUp,doorOpen,petsOpen} from './pets.mjs';
import {figure} from './pets-ui.mjs';
import {availableSecrets,mailIcon} from './overtime.mjs';
import {pageHead} from './sheets.mjs';
import {seasonOnCard} from './season-ui.mjs';

const toolIcon={cut:4,cross:5,prism:6},toolName={cut:'Scissors',cross:'Crosscut',prism:'Confetti'},helpName={row:'Rocket',bomb:'Popper'};
const sticker=nth=>itemArt(ITEM_IDS[pictureOf(nth)]);
function prizeArt(s,p,month,nth){
 return p.seal?monthSeal(month):p.sticker?'<span class="td-sticker">'+sticker(nth)+'</span>':p.treat?'<span class="td-pet">'+figure(s,company(s).id,{mini:true})+'</span>':p.tool?icon(toolIcon[p.tool]):p.help?helperArt(p.help):coinArt();
}
const short=(s,p)=>p.seal?'Month seal':p.sticker?'Sticker':p.treat?'Pet treat':p.tool?toolName[p.tool]:p.help?helpName[p.help]:p.coins+' coins';

// What the next days bring for somebody who wins once on each of them, today first. Days off move
// it all along and lose nothing, because stamps follow the count and not the date.
export function upcoming(s,day=dayIndex(),n=7){
 const v=cardView(s,day),out=[];let month=monthOf(day),at=v.list.length+(v.stamped?0:1),nth=nthAt(s,day,at);
 for(let k=0;k<n;k++){
  if(k){const m=monthOf(day+k);at=m===month?at+1:1;month=m;if(isSticker(at))nth++}
  out.push({away:k,at,month,nth,prize:prizeFor(s,at,nth)});
 }
 return out;
}
// The best one after tomorrow. The seal comes first, then whatever is worth the most.
const rank=p=>(p.seal?1000:0)+worth(p);
export const bestSoon=list=>list.slice(2).reduce((a,b)=>rank(b.prize)>rank(a.prize)?b:a);

// Pip sums the page up in one breath.
export function pipToday(s,day=dayIndex()){
 const v=cardView(s,day),g=goalView(s,day),left=g?g.goals.filter(x=>!x.met).length:0,file=isOpen(s,'file')&&!fileView(s,day).won;
 if(!v.stamped)return 'Win any level and I’ll stamp us in.';
 const rest=[left?left+(left===1?' goal':' goals'):'',file?'one small file':''].filter(Boolean).join(' and ');
 return rest?'Stamped! Still here if you like: '+rest+'.':'That’s everything for today. Even the clock is impressed.';
}
function ticket(s,x,label,now=''){
 const p=x.prize;
 return '<li class="'+now+(isBig(x.at)?' big':'')+'"><small>'+label+'</small><span class="td-art" aria-hidden="true">'+prizeArt(s,p,x.month,x.nth)+(now.includes('on')?'<i class="td-ink">✓</i>':'')+'</span><b>'+short(s,p)+'</b><em>'+(now.includes('on')?'Yours':p.sticker&&p.tool?'+ '+toolName[p.tool]:(p.sticker||p.treat||p.seal)&&p.coins?'+ '+p.coins+' coins':'')+'</em></li>';
}
// The same word as on the map.
const going=s=>s.journey?.level===s.highest&&s.journey.status==='playing'&&!!s.journey.introduced;
function stampCard(s,draw,day){
 const v=cardView(s,day),list=upcoming(s,day),best=bestSoon(list),fresh=freshStamp();
 return '<article class="ev-card td-stamps"><div class="td-pip"><span aria-hidden="true">'+draw(0)+'</span><p>'+pipToday(s,day)+'</p></div>'+
  '<ol class="td-days">'+ticket(s,list[0],'Today','now'+(v.stamped?' on':'')+(fresh?' fresh':''))+ticket(s,list[1],list[1].month===list[0].month?'Tomorrow':'New card')+ticket(s,best,'In '+(best.away+!v.stamped)+' stamps')+'</ol>'+
  ('<button class="ev-go '+(v.stamped?'plain':'red')+'" data-action="resume">'+(going(s)?'Continue':'Play')+' level '+s.highest.toLocaleString('en-US')+'</button>')+monthCard(s,day,v)+'</article>';
}
// The whole month, folded away. Every slot shows what it pays.
function monthCard(s,day,v){
 const month=monthOf(day),n=v.list.length,name=MONTHS[month%12],found=Math.min(STICKERS,stickerCount(s));
 const slots=v.prizes.map((p,i)=>{
  const at=i+1,stamp=v.list[i],pic=isSticker(at),nth=nthAt(s,day,at);
  return '<li class="'+(stamp?'on':'')+(isBig(at)?' big':'')+(i===n&&!v.stamped?' next':'')+'">'+
   (stamp?pic?'<span class="td-stuck" aria-hidden="true" style="--r:'+((stamp*37)%22-11)+'deg">'+sticker(nth)+'</span>':'<span class="ev-stamp" aria-hidden="true" style="--r:'+((stamp*37)%22-11)+'deg"><b>'+stamp+'</b></span>':
    '<span class="tc-prize" aria-hidden="true">'+prizeArt(s,p,month,nth)+(p.coins&&!p.seal&&!p.sticker&&!p.treat?'<b>'+p.coins+'</b>':'')+'</span>')+
   '<span class="sr-only">Stamp '+at+': '+(stamp?name+' '+stamp+', paid':prizeText(p))+'</span></li>';
 }).join('');
 return '<details class="td-month tc"><summary><span>'+name+' card'+seasonOnCard(s,month,day)+'</span><b>'+days(n)+'</b></summary><ol>'+slots+'</ol>'+
  '<p class="ev-fine">Every stamp pays. Any days count, and days off cost nothing.</p>'+
  '<h4>Stickers<span>'+found+' of '+STICKERS+'</span></h4><div class="td-sheet" role="img" aria-label="'+found+' of '+STICKERS+' stickers found">'+ITEM_IDS.slice(0,STICKERS).map((id,i)=>'<i class="'+(i<found?'':'no')+'">'+(i<found?itemArt(id):'')+'</i>'+((i+1)%ROW?'':'<em class="'+(i<found?'got':'')+'">'+(i<found?'✓':icon(toolIcon.prism))+'</em>')).join('')+'</div>'+
  '<p class="ev-fine">'+(found<STICKERS?'A full row brings 1 Confetti, and a full sheet puts a stamp on your badge. Take as long as you like.':'The sheet is full. Its stamp is on your badge.')+'</p></details>';
}
// One slim row: a picture, a few words and where it leads.
const row=({id,art,name,note,attrs='',hot=false})=>'<'+(attrs?'button':'div')+' class="td-row'+(hot?' hot':'')+(attrs?'':' later')+'" data-today="'+id+'" '+attrs+'><span class="td-pic" aria-hidden="true">'+art+'</span><span><b>'+name+'</b><small>'+note+'</small></span>'+(attrs?'<i aria-hidden="true">›</i>':'')+'</'+(attrs?'button':'div')+'>';
function petRow(s,day){
 const p=petsOpen(s)&&nextUp(s);if(!p)return null;
 const here=doorOpen(s,day);
 return {id:'pet',art:figure(s,p.id,{mini:true}),name:p.name+(here?' is at the door':' comes tomorrow'),note:here?'You earned this one. Let it in?':p.kind,attrs:'data-action="pet" data-id="'+p.id+'"',hot:here};
}
// A page that can be read now, or else the next one to come: a day, an egg, or a few more finds.
function pageRow(s,day){
 if(!isOpen(s,'shredder')||!s.benefits?.case)return null;
 const v=caseView(s,day),open=pagesOpen(v,day),found=foundIn(v),hot=open>pagesRead(v),soon=weekday(day)+1===open;
 const name=hot?'A new page to read':found>open?'Page '+(open+1)+' opens '+(soon?'tomorrow':pageDay(open)):v.shape?.egg&&!v.done?shapeSays(v.shape,v.q).replace(/\.$/,''):v.done?'This week’s case is closed':'This week’s case';
 return {id:'page',art:itemArt(v.story.id),name,note:hot||found>open||v.shape?.egg||v.done?v.story.title:caseShort(s,day),attrs:'data-action="events"',hot};
}
function letterRow(s){
 const list=isOpen(s,'mail')?availableSecrets(s).filter(i=>!s.extras.read[i]):[];
 return list.length?{id:'letter',art:mailIcon,name:list.length===1?'A letter is waiting':list.length+' letters are waiting',note:'Night Mail',attrs:'data-action="mail"',hot:true}:null;
}
// A guest or a new page is only there today, so it goes above the goals. Letters can wait.
const first=x=>x.hot&&['pet','page'].includes(x.id),list=rows=>rows.length?'<div class="td-rows">'+rows.map(row).join('')+'</div>':'';
export function todayPage(s,draw,date=new Date()){
 const day=dayIndex(date),rows=[...unfinished(s,day).map(([name,attrs])=>({id:'unfinished',art:icon(0),name,note:'You were in the middle of this.',attrs,hot:true})),petRow(s,day),letterRow(s),pageRow(s,day)].filter(Boolean).sort((a,b)=>b.hot-a.hot);
 // Only the next thing to open is announced, and only when it is not far off.
 const later=[['goals','Today’s goals',0],['file','Today’s File',1]].find(([id])=>!isOpen(s,id)&&(opensAt(s,id)??0)<=s.highest+20);
 return '<section class="sh-page ev td" style="'+worldStyle(0)+'">'+pageHead('Today',{small:date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})})+
  (isOpen(s,'card')?stampCard(s,draw,day):'')+list(rows.filter(first))+goalsCard(s,draw,day)+(isOpen(s,'file')?fileCard(s,day):'')+list(rows.filter(x=>!first(x)))+
  (later?row({id:'later',art:icon(later[2]),name:later[1],note:opensText(s,later[0])}):'')+'</section>';
}

// The Events page and the time card. The Case of the Week is the headline. Below it: what is
// new today, and Payday.
import {today,dayIndex} from './progress.mjs';
import {icon,worldStyle} from './book.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {isOpen,opensText} from './schedule.mjs';
import {cardView,freshStamp,prizeText,SMALL,days} from './events.mjs';
import {goalView} from './daygoals.mjs';
import {unfinished} from './retired.mjs';
import {clockArt} from './clockart.mjs';
import {goalsCard} from './daygoals-ui.mjs';
import {caseCard} from './caseweek-ui.mjs';
import {caseView} from './caseweek.mjs';
import {paydayInfo} from './payday.mjs';

export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const toolIcon={cut:4,cross:5,prism:6};
// A scalloped paper seal. Each month has its own color and piece in the middle.
const TONES=['#3d5299','#9c3769','#2f7f4b','#7965ac','#b85b12','#b92833','#0a746b','#8a4b08','#674490','#d14b24','#35273d','#24649f'];
const scallop=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return '<circle cx="'+(50+37*Math.cos(a)).toFixed(1)+'" cy="'+(50+37*Math.sin(a)).toFixed(1)+'" r="12"/>'}).join('');
export function monthSeal(month){
 const m=month%12;
 return '<span class="ev-seal" role="img" aria-label="'+MONTHS[m]+' '+Math.floor(month/12)+' seal"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="'+TONES[m]+'">'+scallop+'<circle cx="50" cy="50" r="40"/></g><circle cx="50" cy="50" r="33" fill="#fff2d4"/><circle cx="50" cy="50" r="33" fill="none" stroke="#ffc531" stroke-width="4"/></svg>'+gem(m%6)+'</span>';
}
const prizeArt=(p,month)=>p.seal?monthSeal(month):p.tool?icon(toolIcon[p.tool]):coinArt();
const chip=(p,got='')=>'<span class="ev-prize'+(got?' got':'')+'">'+(got||(p.tool?icon(toolIcon[p.tool]):coinArt())+'<b>'+prizeText(p)+'</b>')+'</span>';
const go=(label,attrs,tone='')=>'<button class="ev-go '+tone+'" '+attrs+'>'+label+'</button>';
function item({id,art,name,line,meter='',prize='',button='',done=false}){
 return '<article class="ev-item'+(done?' done':'')+'" data-event="'+id+'"><div class="ev-art" aria-hidden="true">'+art+'</div><div class="ev-text"><h3>'+name+'</h3><p>'+line+'</p>'+meter+'</div>'+
  (prize||button?'<div class="ev-foot">'+prize+button+'</div>':'')+'</article>';
}
const closed=(s,id,name,art)=>'<article class="ev-item later"><div class="ev-art" aria-hidden="true">'+art+'</div><div class="ev-text"><h3>'+name+'</h3><p>'+opensText(s,id)+'</p></div></article>';

// Every slot shows what it pays. A win stamps the next one and pays it on the spot.
export function timeCard(s,draw,tone,date){
 const day=dayIndex(date),month=date.getFullYear()*12+date.getMonth(),v=cardView(s,day),short=MONTHS[month%12].slice(0,3),n=v.list.length,fresh=freshStamp();
 const slots=v.prizes.map((prize,i)=>{
  const at=i+1,stamp=v.list[i],big=prize!==SMALL;
  return '<li class="'+(stamp?'on':'')+(big?' big':'')+(i===n&&!v.stamped?' next':'')+(fresh&&i===n-1?' fresh':'')+'">'+
   (stamp?'<span class="ev-stamp" aria-hidden="true" style="--r:'+((stamp*37)%22-11)+'deg"><b>'+stamp+'</b></span>':'<span class="tc-prize" aria-hidden="true">'+prizeArt(prize,month)+(prize.coins&&!prize.seal?'<b>'+prize.coins+'</b>':'')+'</span>')+
   '<span class="sr-only">Stamp '+at+(stamp?', '+short+' '+stamp:'')+': '+prizeText(prize)+(stamp?', paid':'')+'</span></li>';
 }).join('');
 const big=v.big&&v.big[0]<=v.size?v.big:null,left=big&&big[0]-n;
 return '<article class="ev-card tc"><header><h3>'+MONTHS[month%12]+' time card</h3><b>'+days(n)+'</b></header><ol>'+slots+'</ol>'+
  '<p>'+(v.stamped?'Stamped and paid for today.':v.next?'Win any level today for '+prizeText(v.next)+'.':'')+(big&&(left>1||v.stamped)?' '+(left===1?'The next stamp is ':left+' more stamps to ')+(big[1].seal?'the month seal':prizeText(big[1]))+'.':!v.next?' The card is full. Lovely work.':'')+'</p>'+
  (v.stamped||!v.next?'':go('Play level '+s.highest,'data-action="resume"',tone))+
  '<p class="ev-fine">Every stamp pays. Any days count, and days off cost nothing.</p></article>';
}
// Payday rooms still to empty. They have no closing date.
function payday(s,tone){
 const left=[-1,...Object.keys(s.stars).filter(l=>l%10===0&&s.stars[l]).map(l=>l/10)].filter(i=>s.paydays?.[i]==null).length,half=s.payday?.status==='playing'&&s.payday.turn;
 return item({id:'payday',art:coinArt(),name:'Payday',line:half?paydayInfo(s.payday.payday).name+' is half played.':left?left+(left===1?' room':' rooms')+' to empty.':'Every room is empty. Beat a boss for the next one.',done:!left&&!half,button:go(half?'Continue':left?'Play':'Open','data-action="paydays"',tone)});
}
// Short on purpose: this week's story, what is new today, and Payday. One button is red.
export function eventsPage(s,draw,date=new Date()){
 const index=dayIndex(date),day=isOpen(s,'daily')?today(s,index):null,card=isOpen(s,'card')?cardView(s,index):null;
 const resume=s.challenge?.status==='playing'&&s.challenge.day===index,story=isOpen(s,'shredder');
 let red=story&&!caseView(s,index).done;
 const tone=open=>open&&!red?(red=true,'red'):open?'':'plain';
 const rows=[
  goalsCard(s,draw,index),
  ...unfinished(s,index).map(([name,attrs])=>item({id:'unfinished',art:icon(0),name,line:'You were in the middle of this.',button:go('Finish it',attrs,tone(true))})),
  day?item({id:'daily',art:icon(1),name:'Case of the Day',line:day.won?'Solved. Best score '+day.best.toLocaleString()+'.':'One new puzzle, one free fold.',done:day.won,
   prize:chip({coins:70+10*Math.min(5,s.days.last===index-1?s.days.run+1:s.days.last===index?s.days.run:1)},day.won?'Paid ✓':''),
   button:go(day.won?'Open':resume?'Continue':'Play',day.won?'data-action="daily"':'data-action="start-daily"',tone(!day.won))}):'',
  card?item({id:'card',art:'<span class="tc-clock">'+clockArt(date)+'</span>',name:'Time card',line:days(card.list.length)+' this month.'+(card.stamped?' Stamped today.':card.next?' Today’s stamp: '+prizeText(card.next)+'.':''),done:card.stamped,
   button:go('Open','data-action="punch"',tone(!card.stamped&&!goalView(s,index)))}):''
 ].filter(Boolean);
 // Only the next thing to open is announced. A page of closed doors helps nobody.
 const later=[['goals','Today’s goals',gem(3,'row')],['shredder','Case of the Week',icon(0)],['daily','Case of the Day',icon(1)]].find(([id])=>!isOpen(s,id));
 return '<section class="tb ev" style="'+worldStyle(0)+'"><header class="tb-head"><h1 class="tb-sign">Events</h1></header>'+
  (story?caseCard(s,draw,index):'')+
  (rows.length?'<h2 class="tb-label" id="ev-today">Today<span>'+date.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})+'</span></h2>'+rows.join(''):'')+
  (isOpen(s,'payday')?'<h2 class="tb-label">Any day</h2>'+payday(s,tone(false)):'')+
  (later?closed(s,...later):'')+'</section>';
}

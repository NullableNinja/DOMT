// The Events page. The Case of the Week is the headline. Below it: what is on today, the
// smaller weekly extras behind one line, and this month.
import {today,tasks,dayIndex} from './progress.mjs';
import {icon,worldStyle} from './book.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {weekSummary} from './weekend.mjs';
import {isOpen,opensText} from './schedule.mjs';
import {cardView,goalView,seals,freshStamp,prizeText,SMALL,ALL_THREE,GAME_PRIZES,days,gameOfDay,gamePays,gameCoins,GAME_IDS} from './events.mjs';
import {GAMES} from './minigames.mjs';
import {caseCard} from './caseweek-ui.mjs';
import {caseView} from './caseweek.mjs';
import {paydayInfo} from './payday.mjs';
import {rivalInfo,rivalOpen,rivalWon} from './rival.mjs';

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
const bar=(n,max)=>'<span class="tb-bar" role="img" aria-label="'+n.toLocaleString()+' of '+max.toLocaleString()+'"><i style="width:'+100*Math.min(1,n/max)+'%"></i></span>';
const go=(label,attrs,tone='')=>'<button class="ev-go '+tone+'" '+attrs+'>'+label+'</button>';
function item({id,art,name,line,meter='',prize='',button='',done=false}){
 return '<article class="ev-item'+(done?' done':'')+'" data-event="'+id+'"><div class="ev-art" aria-hidden="true">'+art+'</div><div class="ev-text"><h3>'+name+'</h3><p>'+line+'</p>'+meter+'</div>'+
  (prize||button?'<div class="ev-foot">'+prize+button+'</div>':'')+'</article>';
}
const closed=(s,id,name,art)=>'<article class="ev-item later"><div class="ev-art" aria-hidden="true">'+art+'</div><div class="ev-text"><h3>'+name+'</h3><p>'+opensText(s,id)+'</p></div></article>';

// One thing at a time wears red: a prize to collect first, then the next thing to play.
function choose(list){
 const pick=list.find(x=>x.ready)||list.find(x=>x.open);
 return x=>x===pick?'red':x.ready||x.open?'':'plain';
}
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
function weekGoals(v,tone){
 const met=v.goals.filter(g=>g.met).length;
 return '<article class="ev-card ev-goals"><header><h3>Weekly goals</h3><b>'+met+' of 3</b></header><ul>'+v.goals.map(g=>
  '<li class="'+(g.met?'met':'')+'"><div><strong>'+g.text+'</strong>'+bar(g.n,g.max)+'<small>'+g.n.toLocaleString('en-US')+' / '+g.max.toLocaleString('en-US')+'</small></div>'+chip(g.prize,g.paid?'Paid ✓':'')+'</li>').join('')+
  '</ul><p class="ev-all">All three'+chip(ALL_THREE,v.all?'Paid ✓':'')+'</p>'+
  (v.ready?go('Collect','data-action="event-collect" data-id="goals"',tone):v.all?'':go('Keep playing','data-action="resume"',tone))+'</article>';
}
// Things with no closing date: Payday rooms still to play and Redline's races.
function anyDay(s,draw,tone){
 const out=[],ids=[-1,...Object.keys(s.stars).filter(l=>l%10===0&&s.stars[l]).map(l=>l/10)],left=ids.filter(i=>s.paydays?.[i]==null).length,half=s.payday?.status==='playing'&&s.payday.turn;
 if(isOpen(s,'payday'))out.push(item({id:'payday',art:coinArt(),name:'Payday',line:half?paydayInfo(s.payday.payday).name+' is half played.':left?left+(left===1?' room':' rooms')+' to empty.':'Every room is empty. Beat a boss for the next one.',done:!left&&!half,button:go(half?'Continue':left?'Play':'Open','data-action="paydays"',tone)}));
 if(isOpen(s,'races')){const open=Array.from({length:20},(_,i)=>i+1).filter(i=>rivalOpen(s,i)),won=open.filter(i=>rivalWon(s,i)).length,next=open.find(i=>!rivalWon(s,i));
  out.push(item({id:'races',art:draw(24),name:'Redline’s races',line:(next?rivalInfo(next).name+' is open. ':'')+won+' of 20 portraits won.',done:won===20,button:go(next?'Race':'Open','data-action="rivals"',tone)}))}
 return out.join('');
}
export function eventsPage(s,draw,date=new Date()){
 const index=dayIndex(date),weekday=(date.getDay()+6)%7,day=isOpen(s,'daily')?today(s,index):null;
 const errands=day?tasks(day).map(([k,,max,pay])=>({done:day.claimed.includes(k),met:day[k]>=max,pay})):[],owed=errands.filter(e=>e.met&&!e.done);
 const games=isOpen(s,'games'),pays=games&&gamePays(s,index),won=gameCoins(s,index),game=GAMES[gameOfDay(index)];
 const weekly=isOpen(s,'events'),summary=weekly?weekSummary(s):{},goals=isOpen(s,'goals')?goalView(s,index):null,card=isOpen(s,'card')?cardView(s,index):null;
 const staffDone=/^Top honors/.test(summary.employee),revengeOpen=/^Stage/.test(summary.revenge);
 const list={
  errands:{ready:owed.length>0},card:{open:!!card&&!card.stamped},goals:{ready:!!goals?.ready,open:!!goals&&!goals.all},
  daily:{open:!!day&&!day.won},game:{open:pays&&!won},employee:{open:weekly&&!staffDone},revenge:{open:weekly&&revengeOpen}};
 // The case card has the page's red button. Here only a prize that is waiting wears red.
 const caseOpen=!caseView(s,index).done,ready=Object.values(list).some(x=>x.ready),tone=caseOpen&&!ready?x=>x.open?'':'plain':choose([list.errands,list.daily,list.game,list.card,list.revenge,list.employee,list.goals]);
 const resume=s.challenge?.status==='playing'&&s.challenge.day===index;
 const todayRows=[
  day?item({id:'daily',art:icon(1),name:'Case of the Day',line:day.won?'Solved. Best score '+day.best.toLocaleString()+'.':'One new puzzle, one free fold.',done:day.won,
   prize:chip({coins:70+10*Math.min(5,s.days.last===index-1?s.days.run+1:s.days.last===index?s.days.run:1)},day.won?'Paid ✓':''),
   button:go(day.won?'Open':resume?'Continue':'Play',day.won?'data-action="daily"':'data-action="start-daily"',tone(list.daily))}):'',
  day?item({id:'errands',art:icon(0),name:'Errands',line:owed.length?(owed.length===1?'A prize is':owed.length+' prizes are')+' ready.':errands.filter(e=>e.done).length+' of 3 done.',done:errands.every(e=>e.done),
   prize:chip({coins:errands.filter(e=>!e.done).reduce((n,e)=>n+e.pay,0)},errands.every(e=>e.done)?'Paid ✓':''),
   button:go(owed.length?'Collect':'Open','data-action="daily"',tone(list.errands))}):'',
  games?item({id:'game',art:game.art,name:game.name,line:pays?won?'Beat today’s best for more.':'Your best game today pays.':'Prize collected. Play for fun.',done:!pays,
   prize:pays?'<span class="ev-prize">'+coinArt()+'<b>'+(won?'Up to '+(GAME_PRIZES.at(-1)-won)+' more':GAME_PRIZES[0]+' to '+GAME_PRIZES.at(-1)+' coins')+'</b></span>':chip({},'Paid ✓'),
   button:go(pays?'Play':'Play again','data-action="game" data-id="'+gameOfDay(index)+'"',tone(list.game))})+
   '<div class="tb-pair ev-more">'+GAME_IDS.filter(id=>id!==gameOfDay(index)).map(id=>'<button class="tb-plain" data-action="game" data-id="'+id+'">'+GAMES[id].name+'</button>').join('')+'</div>':''
 ].filter(Boolean);
 const weekRows=[
  goals?weekGoals(goals,tone(list.goals)):'',
  ...(weekly?[item({id:'employee',art:draw(2),name:'Employee of the Week',line:staffDone?'Top of the office! Nice.':(summary.employee.match(/\d/)?.[0]||0)+' of 3 scores beaten.',done:staffDone,
   prize:chip({coins:65},staffDone?'Paid ✓':''),button:go(staffDone?'Open':'Race','data-action="eb-open" data-view="employee" data-demo="0"',tone(list.employee))}),
  item({id:'revenge',art:draw(24),name:'Redline’s Revenge',line:revengeOpen?summary.revenge+'.':weekday<4?'Friday to Sunday. Practice any day.':'Weekend cleared!',done:weekday>=4&&!revengeOpen,
   prize:chip({coins:50},weekday>=4&&!revengeOpen?'Paid ✓':''),button:go(revengeOpen?'Battle':weekday<4?'Practice':'Open','data-action="eb-open" data-view="revenge" data-demo="0"',tone(list.revenge))})]:
   [])
 ].filter(Boolean);
 const kept=seals(s),parts=[...(day?[day.won,errands.every(e=>e.done)]:[]),...(games?[!pays]:[])],todayAll=parts.length,todayDone=parts.filter(Boolean).length;
 const met=goals?goals.goals.filter(g=>g.met).length:0,extras=[...(goals?[met+' of 3 goals']:[]),...(weekly?['2 contests']:[])].join(' · ');
 const any=anyDay(s,draw,'plain');
 // Only the next thing to open is announced. A page of closed doors helps nobody.
 const later=[['daily','Case of the Day',icon(1)],['events','Weekly contests',draw(24)],['card','Time card',icon(1)],['games','Mini games',gem(1,'plane')],['goals','Weekly goals',icon(7)]].find(([id])=>!isOpen(s,id));
 return '<section class="tb ev" style="'+worldStyle(0)+'"><header class="tb-head"><h1 class="tb-sign">Events</h1></header>'+
  (isOpen(s,'shredder')?caseCard(s,draw,index,ready?'':'red'):'')+
  ([day,extras,card].filter(Boolean).length>1?'<nav class="ev-jump" aria-label="Jump to">'+[...(day?[['today','Today',todayDone+' of '+todayAll+' done',list.errands.ready]]:[]),...(extras?[['week','Extras',goals?met+' of 3 goals':'2 contests',list.goals.ready]]:[]),...(card?[['month','Month',days(card.list.length),false]]:[])]
   .map(([id,name,note,ready])=>'<button data-action="event-jump" data-id="'+id+'"'+(ready?' class="ready"':'')+'><b>'+name+'</b><small>'+(ready?'Prize ready!':note)+'</small></button>').join('')+'</nav>':'')+
  (todayRows.length?'<h2 class="tb-label" id="ev-today">Today<span>'+date.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})+'</span></h2>'+todayRows.join(''):'')+
  (weekRows.length?'<details class="cw-extras" id="ev-week"'+(list.goals.ready?' open':'')+'><summary><b>Weekly extras</b><small>'+extras+'</small></summary>'+weekRows.join('')+'</details>':'')+
  (card?'<h2 class="tb-label" id="ev-month">This month</h2>'+timeCard(s,draw,tone(list.card),date):'')+
  (any?'<h2 class="tb-label" id="ev-any">Any day</h2>'+any:'')+
  (later?closed(s,...later):'')+
  (kept.length&&isOpen(s,'gold')?'<button class="ev-seals" data-action="set" data-id="months"><b>Month seals · '+kept.length+'</b><span>'+monthSeal(kept.at(-1))+'<i aria-hidden="true">›</i></span></button>':'')+'</section>';
}

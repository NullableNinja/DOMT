// The punch clock on Home. The first win of the day stamps Pip's time card and pays for it.
// punchClock() is a button that can hang anywhere, and punchSheet() is the card behind it.
// The rules and the save live in events.mjs.
import {cardView,stampPrize,freshStamp,prizeText,monthOf,days} from './events.mjs';
import {timeCard} from './events-ui.mjs';
import {isOpen} from './schedule.mjs';
import {caseView,LAST} from './caseweek.mjs';
import {itemArt} from './caseweek-ui.mjs';
import {dayIndex} from './progress.mjs';

// Drawn here so it stays sharp at any size. The hands show the real time.
export function clockArt(date=null){
 const h=date?date.getHours()%12*30+date.getMinutes()/2:300,m=date?date.getMinutes()*6:60;
 return '<svg class="pc-art" viewBox="0 0 80 78" aria-hidden="true"><path d="M9 6h62a7 7 0 0 1 7 7v60a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V13a7 7 0 0 1 7-7z" fill="#7d1a24"/><path d="M9 1h62a7 7 0 0 1 7 7v60a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V8a7 7 0 0 1 7-7z" fill="#d1343b"/><path d="M9 1h62a7 7 0 0 1 7 7v3a7 7 0 0 0-7-7H9a7 7 0 0 0-7 7V8a7 7 0 0 1 7-7z" fill="#f0777a"/>'+
  '<circle cx="40" cy="31" r="25" fill="#7d1a24"/><circle cx="40" cy="30" r="24" fill="#ffc531"/><circle cx="40" cy="30" r="19.5" fill="#fff6e2"/><path d="M40 13.5v4M40 42.500v4M23.5 30h4M52.5 30h4" stroke="#8a6a5d" stroke-width="2.6" stroke-linecap="round"/>'+
  '<g stroke="#2e1d2f" stroke-linecap="round"><path d="M40 30V20" stroke-width="4" transform="rotate('+h+' 40 30)"/><path d="M40 30V16" stroke-width="2.6" transform="rotate('+m+' 40 30)"/></g><circle cx="40" cy="30" r="2.8" fill="#c62a26"/><path d="M12 63h56" stroke="#3b0d14" stroke-width="6" stroke-linecap="round"/></svg>';
}
// What Pip says about the next stamp. Any days count, so nothing here counts down.
const WORDS={cut:'Scissors. Real ones.',cross:'a Crosscut. Mind your sleeves.',prism:'Confetti.'};
const prizeWords=p=>p.seal?'the month seal!':p.tool?WORDS[p.tool]:prizeText(p)+'.';
export function pipSays(s,day=dayIndex()){
 const v=cardView(s,day),n=v.list.length;
 if(!v.next)return 'The card is full. Even the clock is impressed.';
 const now=prizeWords(v.next);
 if(!v.stamped)return 'Win any level and I’ll stamp us in. Today’s stamp is '+now;
 if(monthOf(day+1)!==monthOf(day))return 'Tomorrow we get a new card. I love that smell.';
 const left=v.big?v.big[0]-n:0;
 return 'Next stamp: '+now+(left>1&&v.big[0]<=v.size?' At '+v.big[0]+', '+prizeWords(v.big[1]):'');
}
// The Case of the Week, once it is open: a thin bar on the clock and one row under the card.
const story=(s,day)=>isOpen(s,'shredder')&&s.benefits?caseView(s,day):null;
export function punchClock(s,{date=new Date()}={}){
 if(!s.events||!isOpen(s,'card'))return '';
 const day=dayIndex(date),v=cardView(s,day),n=v.list.length,c=story(s,day);
 return '<button class="pc'+(v.stamped?' on':'')+'" data-action="punch" aria-label="Punch clock. '+(v.stamped?'Stamped today. ':'Not stamped yet today. ')+days(n)+' this month.'+(c?' Case of the Week, '+c.n+' of '+LAST+'.':'')+'">'+
  clockArt(date)+'<span class="pc-slip" aria-hidden="true">'+(v.stamped?'<b>'+days(n)+'</b>':'<b>Punch in</b>')+'<i class="pc-ink">✓</i></span>'+
  (c?'<span class="pc-fed" aria-hidden="true"><i style="width:'+c.n/LAST*100+'%"></i></span>':'')+'</button>';
}
export function punchSheet(s,draw,date=new Date()){
 const day=dayIndex(date),c=story(s,day);
 return '<div class="pc-sheet"><h2>Punch clock</h2><div class="pc-pip">'+draw(0)+'<p>'+pipSays(s,day)+'</p></div>'+timeCard(s,draw,'red',date)+
  (c?'<button class="pc-case" data-action="events">'+itemArt(c.story.id)+'<span><b>'+c.story.title+'</b><span class="tb-bar"><i style="width:'+c.n/LAST*100+'%"></i></span><small>'+(c.next?c.n+' of '+LAST+' '+c.story.many:'Case closed')+'</small></span></button>':'')+'</div>';
}
// Ka-chunk, once for each new stamp, when the clock is really on screen.
export function playClock(root,s,{sound,buzz,motion}){
 const clock=root.querySelector('.pc');if(!clock||!freshStamp('clock'))return false;
 const say=document.createElement('span');say.className='pc-say';say.setAttribute('role','status');say.textContent=pipSays(s);
 const coins=stampPrize(cardView(s).list.length).coins,pay=document.createElement('span');pay.className='pc-pay';pay.setAttribute('aria-hidden','true');pay.textContent=coins?'+'+coins:'';
 const land=()=>{if(!clock.isConnected)return;sound('warning');buzz([26]);clock.after(say);if(coins&&motion){clock.after(pay);setTimeout(()=>pay.remove(),1500)}setTimeout(()=>say.remove(),6000)};
 if(motion){clock.classList.add('punching');setTimeout(land,520)}else land();
 return true;
}

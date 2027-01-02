// The punch clock on Home. The first win of the day stamps Pip's time card and pays for it.
// punchClock() is a button that can hang anywhere. Behind it is the page for today, see today-page.mjs.
// The rules and the save live in events.mjs.
import {cardView,freshStamp,prizeText,monthOf,days} from './events.mjs';
import {company} from './pets.mjs';
import {isOpen} from './schedule.mjs';
import {clockArt} from './clockart.mjs';
export {clockArt};
import {goalTicks,goalWords} from './daygoals-ui.mjs';
import {dayIndex} from './progress.mjs';

// What Pip says about the next stamp. Any days count, so nothing here counts down.
const WORDS={cut:'Scissors. Real ones.',cross:'a Crosscut. Mind your sleeves.',prism:'Confetti.',row:'a Rocket. Point it away from me.',bomb:'a Popper. Earplugs, everyone.'};
const prizeWords=(s,p)=>p.seal?'the month seal!':p.sticker?p.tool?'the last sticker of a row!':'a sticker!':p.tool||p.help?WORDS[p.tool||p.help]:p.treat?'a treat for '+company(s).name+'.':prizeText(p)+'.';
export function pipSays(s,day=dayIndex()){
 const v=cardView(s,day),n=v.list.length;
 if(!v.next)return 'The card is full. Even the clock is impressed.';
 const now=prizeWords(s,v.next);
 if(!v.stamped)return 'Win any level and I’ll stamp us in. Today’s stamp is '+now;
 if(monthOf(day+1)!==monthOf(day))return 'Tomorrow we get a new card. I love that smell.';
 const left=v.big?v.big[0]-n:0;
 return 'Next stamp: '+now+(left>1&&v.big[0]<=v.size?' At '+v.big[0]+', '+prizeWords(s,v.big[1]):'');
}
export function punchClock(s,{date=new Date()}={}){
 if(!s.events||!isOpen(s,'card'))return '';
 const day=dayIndex(date),v=cardView(s,day),n=v.list.length;
 return '<button class="pc'+(v.stamped?' on':'')+'" data-action="punch" aria-label="Punch clock. '+(v.stamped?'Stamped today. ':'Not stamped yet today. ')+days(n)+' this month.'+goalWords(s,day)+'">'+
  clockArt(date)+'<span class="pc-slip" aria-hidden="true">'+(v.stamped?'<b>'+days(n)+'</b>':'<b>Punch in</b>')+''+goalTicks(s,day)+'<i class="pc-ink">✓</i></span></button>';
}
// Ka-chunk, once for each new stamp, when the clock is really on screen.
// paid(from, n): the coins of the stamp set off from the clock.
export function playClock(root,s,{sound,buzz,motion,paid=()=>{}}){
 const clock=root.querySelector('.pc');if(!clock||!freshStamp('clock'))return false;
 const say=document.createElement('span');say.className='pc-say';say.setAttribute('role','status');say.textContent=pipSays(s);
 const coins=cardView(s).prizes[cardView(s).list.length-1].coins,pay=document.createElement('span');pay.className='pc-pay';pay.setAttribute('aria-hidden','true');pay.textContent=coins?'+'+coins:'';
 const land=()=>{if(!clock.isConnected)return;sound('warning');buzz([26]);clock.after(say);if(coins&&motion){paid(clock,coins);clock.after(pay);setTimeout(()=>pay.remove(),1500)}setTimeout(()=>{say.remove();clock.classList.remove('punching')},6000)};
 if(motion){clock.classList.add('punching');setTimeout(land,520)}else land();
 return true;
}

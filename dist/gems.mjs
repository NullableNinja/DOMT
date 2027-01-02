// Folded Gems. What a player has earned is worked out from the save every time, so everything
// done before gems existed counts. Only spending is stored, and it is stored with the thing it
// bought (a pet keeps the price that was paid for it), so the two can never disagree.
// Promise: these rates may go up but never down, or a spent balance could fall below zero.
import {storyHalf,storyDone} from './caseweek.mjs';
import {extraGems} from './caseladder.mjs';
// Each way to earn: what it reads, and a name a player would use.
import {fullDays} from './daygoals.mjs';
const keys=(o,ok)=>Object.keys(o||{}).filter(ok).length;
// Every ten stars make one step. All stars count, also those won before this existed. A level never loses a star,
// so a step is never taken back.
export const STEP=10,STEP_GEMS=5;
export const starsOf=s=>Object.values(s.stars||{}).reduce((a,b)=>a+b,0);
export const starSteps=s=>Math.floor(starsOf(s)/STEP);
export const toStep=s=>STEP-starsOf(s)%STEP;
const weeks=s=>Object.values(s.benefits?.case?.weeks||{});
// past: no longer a way to earn, so it is listed only for players it has already paid. Keep the
// records it reads (stats.dailies, events.weeks) in the save, or their gems would be taken back.
export const WAYS=[
 {id:'fives',gems:3,name:'Beat a new level ending in 5',count:s=>keys(s.stars,l=>l%10===5&&s.stars[l]>0)},
 {id:'bosses',gems:8,name:'Beat a new boss level',count:s=>keys(s.stars,l=>l%10===0&&s.stars[l]>0)},
 {id:'fifties',gems:20,name:'Beat every 50th level, on top of the boss',count:s=>keys(s.stars,l=>l%50===0&&s.stars[l]>0)},
 {id:'stars',gems:STEP_GEMS,name:'Every 10 stars, replays too',count:starSteps},
 {id:'half',gems:5,name:'Case of the Week, rank 5',count:s=>weeks(s).filter(storyHalf).length},
 {id:'story',gems:5,name:'Case of the Week, rank 8',count:s=>weeks(s).filter(storyDone).length},
 // The gem prizes further up the ladder. Each one is a single gem here, so a rank can hold any number.
 {id:'ranks',gems:1,name:'Case of the Week, gems from higher ranks',count:s=>weeks(s).reduce((n,w)=>n+extraGems(w.q||0),0)},
 // events.done only ever gains dates, so a full day is never taken back.
 {id:'days',gems:1,name:'A day with all three goals done',count:fullDays},
 {id:'daily',gems:2,name:'Solve Today’s File',count:s=>s.stats?.dailies||0},
 // Bit 8 is the prize for all three goals. It is paid once a week and never cleared.
 {id:'goals',gems:6,name:'Weeks with every goal done',past:true,count:s=>Object.values(s.events?.weeks||{}).filter(w=>w.p>=8).length}
];
export const counts=s=>Object.fromEntries(WAYS.map(w=>[w.id,w.count(s)]));
export const earned=s=>WAYS.reduce((n,w)=>n+w.count(s)*w.gems,0);
export const spent=s=>Object.values(s.pets?.own||{}).reduce((n,price)=>n+price,0);
export const gems=s=>Math.max(0,earned(s)-spent(s));
// A copy from another device may only ever have earned the same or more, one way at a time.
export const keepsGems=(a,b)=>{const x=counts(a),y=counts(b);return WAYS.every(w=>y[w.id]>=x[w.id])};

/* ---- Drawing ---- */
export const gemArt=(cls='')=>'<svg class="fg'+(cls?' '+cls:'')+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 44 19 24 46 4 19z" fill="#123f78"/><path d="M14 7h20l10 11-20 25L4 18z" fill="#1c6fc4"/><path d="M14 7 4 18h11z" fill="#8fd0ff"/><path d="M14 7h20l-10 11z" fill="#d9f2ff"/><path d="M14 7l1 11h9z" fill="#5fb4f5"/><path d="M34 7l-1 11h-9z" fill="#3f95e4"/><path d="M34 7l10 11H33z" fill="#2a7ccf"/><path d="M4 18h11l9 25z" fill="#4aa3ee"/><path d="M15 18h18l-9 25z" fill="#2f87db"/><path d="M15 18h9v25z" fill="#74c2fb"/><path d="M33 18h11L24 43z" fill="#1a5ca8"/></svg>';
export const gemCount=n=>'<span class="fg-sum">'+gemArt()+'<b>'+n.toLocaleString('en-US')+'</b><span class="sr-only"> folded gems</span></span>';
export const gemChip=s=>'<button class="fg-chip" data-action="pet-gems" aria-label="'+gems(s).toLocaleString('en-US')+' folded gems. How to earn more">'+gemArt()+'<b>'+gems(s).toLocaleString('en-US')+'</b></button>';
export function gemSheet(s){
 const c=counts(s);
 return '<div class="tb-card fg-card"><div class="fg-big" aria-hidden="true">'+gemArt()+'</div><h2>Folded gems</h2><p>You have <b>'+gems(s).toLocaleString('en-US')+'</b>. They come from playing, and everything you did before today counted.</p><ul class="fg-ways">'+
  WAYS.filter(w=>!w.past||c[w.id]).map(w=>'<li><span><b>'+w.name+'</b><small>'+(c[w.id]?c[w.id].toLocaleString('en-US')+' so far':'None yet')+'</small></span><strong>'+gemArt()+'+'+w.gems+'</strong></li>').join('')+'</ul></div>';
}
// A square of blue paper folds itself into a gem above whatever is on screen, then tucks away.
// It never takes a tap and it is gone in two seconds.
export function gemMoment(n,{moving=true}={}){
 const el=document.createElement('div');el.className='fg-moment'+(moving?'':' calm');el.setAttribute('role','status');
 el.innerHTML='<span class="fg-paper" aria-hidden="true"><i></i><i></i><i></i><i></i>'+gemArt()+'</span><b>+'+n.toLocaleString('en-US')+'<span class="sr-only"> folded gems</span></b>';
 document.body.append(el);return {el,ms:moving?2500:2000};
}

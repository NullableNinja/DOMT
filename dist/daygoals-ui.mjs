// Today's goals: the card behind the punch clock, one line on the Events page, three ticks on the
// clock itself, and the slip that drops in when a goal is met. The rules are in daygoals.mjs.
import {goalView,takeNews,keepNews,ALL} from './daygoals.mjs';
import {coinArt} from './cashart.mjs';
import {gem} from './art.mjs';

const star='<svg class="dg-star" viewBox="0 0 32 32"><path d="M16 3l4 8.600 9.300 1.100-6.900 6.400 1.900 9.300L16 23.700l-8.300 4.700 1.900-9.300L2.700 12.700 12 11.600z" fill="#ffc531" stroke="#8a4b08" stroke-width="2.400" stroke-linejoin="round"/></svg>';
const art=([kind,x],s,draw)=>kind==='piece'?gem(x):kind==='mix'?'<span class="dg-mix">'+gem(1)+gem(0)+gem(3)+'</span>':kind==='power'?gem(3,x):kind==='mate'?draw(s.equipped||0):kind==='moves'?'<b class="dg-moves">5</b>':star;
const pay=(n,got)=>'<span class="dg-pay'+(got?' got':'')+'">'+(got?'<b>✓</b><span class="sr-only">Paid</span>':coinArt()+'<b>'+n+'</b><span class="sr-only"> coins</span>')+'</span>';
export function goalsCard(s,draw,day){
 const v=goalView(s,day);if(!v)return '';
 return '<article class="ev-card dg"><header><h3>Today’s goals</h3><b>'+v.goals.filter(g=>g.met).length+' of 3</b></header><ul>'+v.goals.map(g=>
  '<li'+(g.met?' class="met"':'')+'><span class="dg-art" aria-hidden="true">'+art(g.art,s,draw)+'</span><div><strong>'+g.text+'</strong><span class="tb-bar" role="img" aria-label="'+g.n+' of '+g.max+'"><i style="width:'+100*g.n/g.max+'%"></i></span></div>'+pay(g.coins,g.met)+'</li>').join('')+
  '</ul><p class="dg-all"><span>'+(v.all?'All three done. New ones tomorrow.':'All three')+'</span>'+pay(ALL,v.all)+'</p></article>';
}
// Three ticks, filled as the goals are met.
export function goalTicks(s,day){
 const v=goalView(s,day);
 return v?'<span class="dg-ticks" aria-hidden="true">'+v.goals.map(g=>'<i'+(g.met?' class="on"':'')+'></i>').join('')+'</span>':'';
}
export const goalWords=(s,day)=>{const v=goalView(s,day);return v?' '+v.goals.filter(g=>g.met).length+' of 3 goals done.':''};
// For the Events page, which only points to the clock.
export const goalLine=(s,day)=>{const v=goalView(s,day);return v?v.all?'Today’s goals are all done.':'Today’s goals: '+v.goals.filter(g=>g.met).length+' of 3 done.':''};
// The coins are already paid. This never takes a tap and is gone in three seconds.
let slip=null;
// The next level's goals are in the same place, so a slip never stays for them. One that was up too briefly to
// read comes back after the first move.
const READ=1400;
export function putAwaySlip(now=performance.now()){
 if(slip?.isConnected){slip.remove();if(now-slip.since<READ)keepNews(slip.list)}
 slip=null;
}
// Returns how long it stays, in milliseconds, so that the next celebration can wait for it.
export function goalSlip({sound,buzz,motion}){
 const list=takeNews();if(!list.length)return 0;
 slip?.remove();
 const el=slip=document.createElement('div');el.className='dg-slip'+(motion?'':' calm');el.setAttribute('role','status');el.list=list;el.since=performance.now();
 el.innerHTML='<small>'+(list.length>1?'Goals met':'Goal met')+'</small>'+list.map((g,k)=>'<p style="--k:'+k+'"'+(g.i===3?' class="all"':'')+'><i aria-hidden="true">✓</i><span>'+g.text+'</span><b>+'+g.coins+coinArt()+'</b></p>').join('');
 document.body.append(el);sound('gift');buzz([14,32,20]);
 // While a skill is being aimed its instructions have this spot, so the slip steps aside and comes back after.
 const stays=2600+600*list.length;let left=stays;
 const tick=()=>{if(!el.isConnected)return;if(getComputedStyle(el).visibility!=='hidden')left-=200;if(left>0)setTimeout(tick,200);else el.remove()};setTimeout(tick,200);
 return stays;
}

// The week's race on the event's page. Who is in it and why is in race.mjs.
import {race,ribbonOf,mondayCoins,PLANT} from './race.mjs';
import {COMP} from './office.mjs';
import {coinArt} from './cashart.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>n.toLocaleString('en-US'),short=i=>(COMP[i]||COMP[0]).name.replace(/^Professor /,'').split(' ')[0];
export const placeWords=n=>n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
// A paper ribbon: gold, silver, bronze, and a friendly blue one for everybody else.
const TONES=[,['#ffc531','#c07f12','#fff2b8'],['#c9d4e0','#7f8fa3','#ffffff'],['#e0935a','#9a5427','#ffd9b8'],['#5fa8e6','#2b66a3','#d9eeff']];
export function ribbonArt(place){
 const [a,b,c]=TONES[ribbonOf(place)],petals=Array.from({length:10},(_,i)=>{const t=i*Math.PI/5;return '<circle cx="'+(20+11.5*Math.cos(t)).toFixed(1)+'" cy="'+(17+11.5*Math.sin(t)).toFixed(1)+'" r="4.600"/>'}).join('');
 return '<svg class="rc-ribbon" viewBox="0 0 40 50" aria-hidden="true"><path d="M12 26L6 47l7-3 5 5 4-20z" fill="'+b+'"/><path d="M28 26l6 21-7-3-5 5-4-20z" fill="'+b+'"/><g fill="'+a+'">'+petals+'<circle cx="20" cy="17" r="11.500"/></g><circle cx="20" cy="17" r="9.500" fill="'+c+'"/><text x="20" y="22.500" text-anchor="middle" font-size="15" font-weight="900" fill="#2e1d2f">'+place+'</text></svg>';
}
const plant='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M17 38h26l-4 19H21z" fill="#c9683c"/><path d="M17 38h13v19h-9z" fill="#e0855a"/><path d="M14 33h32v7H14z" fill="#e0855a"/><path d="M30 34Q28 20 31 8" fill="none" stroke="#2f7f4b" stroke-width="3.500"/><path d="M31 20Q46 20 51 6 33 4 31 20z" fill="#57b072"/><path d="M30 28Q14 27 9 13q17-1 21 15z" fill="#2f9350"/><circle cx="25" cy="47" r="1.900" fill="#2e1d2f"/><circle cx="35" cy="47" r="1.900" fill="#2e1d2f"/><path d="M27 51q3 2.500 6 0" fill="none" stroke="#2e1d2f" stroke-width="1.700" stroke-linecap="round"/></svg>';
// draw: the app's own way to show a face. item: the picture of what is counted.
export function racePart(s,v,draw,item){
 const rows=race(s,v.week,v.t),me=rows.find(x=>x.me),ahead=rows[me.place-2];
 // A lone player has no name here yet and is simply "You".
 const name=x=>x.who===PLANT?'Paper plant':x.me?'You':x.name?esc(x.name):short(x.who);
 const note=x=>x.who===PLANT?'Finds nothing. It is a plant.':x.office?'From the office':x.me?(x.name?esc(x.name):''):'Plays here';
 const say=ahead?'<b>'+fmt(ahead.n-me.n+(ahead.office?0:1))+' more</b> and you pass '+name(ahead)+'.':rows.some(x=>!x.office&&!x.me)||me.n?'<b>You are in front!</b>':'';
 return '<section class="rc" aria-label="This week’s race"><h4>Who finds the most?</h4><p class="rc-say">'+say+'</p><ol class="rc-list">'+rows.map(x=>
  '<li class="'+(x.me?'me':x.office?'office':'home')+'"><b class="rc-place">'+(x.place<=3?ribbonArt(x.place):x.place)+'</b><span class="rc-face" aria-hidden="true">'+(x.who===PLANT?plant:draw(x.who))+'</span><span class="rc-name"><b>'+name(x)+'</b>'+(note(x)?'<small>'+note(x)+'</small>':'')+'</span><span class="rc-n"><i aria-hidden="true">'+item+'</i>'+fmt(x.n)+'</span></li>').join('')+'</ol>'+
  '<p class="rc-prize"><i aria-hidden="true">'+coinArt()+'</i><span>'+(me.n?'<b>'+mondayCoins(v.q)+' coins for you on Monday.</b> ':'<b>Everybody who finds something gets coins on Monday.</b> ')+'The more you find, the more you get. The place only brings a ribbon.</span></p></section>';
}
// Said once, the first time a row of wins finds more. No card: one line in the same place.
export const firstWords=x=>x.row+' wins in a row find x'+x.times+'. Keep the row going for more.';
// Said once, when a new week has begun. On the map it takes the place of the prompts above Play, so the way
// stays clear. Returns what later.mjs needs, or null where there is no such place.
export const overWords=x=>'Last week: '+placeWords(x.place)+' place. '+x.coins+' coins for you.';
const slip=html=>{const root=document.querySelector('.hm-slot');if(!root)return null;const el=document.createElement('div');el.className='rc-over';el.setAttribute('role','status');el.innerHTML=html;root.append(el);return {el,ms:4200}};
export const firstSlip=x=>slip('<strong class="wb-tag">x'+x.times+'</strong><span><b>'+x.row+' wins in a row!</b><small>Now you find more in every new level</small></span>');
export const overSlip=x=>slip(ribbonArt(x.place)+'<span><b>Last week: '+placeWords(x.place)+' place</b><small>'+x.coins+' coins for what you found</small></span>');
// One line about the week before, all through this week.
export const lastRace=w=>w?.place?'<p class="rc-last">'+ribbonArt(w.place)+'<span><b>Last week: '+placeWords(w.place)+' place</b>'+w.coins+' coins, and the ribbon is yours.</span></p>':'';

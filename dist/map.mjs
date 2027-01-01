// The storybook map: one tall paper building, one storey per world, level 1 at the bottom.
// Where everything stands and what it looks like. map-view.mjs scrolls it.
import {REGIONS,BOSSES} from './engine.mjs';
import {DEPARTMENTS,VOLUMES} from './office.mjs';
import {describeGoals} from './objectives.mjs';
import {makeLevel} from './engine.mjs';
import {assignments,orderFor} from './orders.mjs';
import {isOpen} from './schedule.mjs';
import {stopsFor,nextStop,worldOf,WORLD,WORLDS,FLOOR} from './stops.mjs';
import {icon} from './book.mjs';
import {coinArt} from './cashart.mjs';
import {PAGES} from './map-art.mjs';
export {worldOf};

// Twelve places on a storey, bottom to top, in percent of its width and height. They sit on
// the road of art-source/map/layout-guide.png. A page can move its own in map-art.mjs.
export const SLOTS=[[57,92],[72,88],[84,79],[70,71],[50,66],[30,61],[16,52],[28,43],[50,38],[72,32],[52,22],[20,14]];
export const BONUS=5,BOSS=10,PAY=11;
// Where Pip waits beside each place without covering the next one.
const BESIDE=[[-19,-.5],[16,1],[-20,.5],[18,0],[1,-11],[15,-7],[20,0],[-16,-1],[4,9.5],[17,-.5],[23,0],[-3,11.5]];
const ROAD='M100 303V282L144 264 168 237 140 213 100 198 60 183 32 156 56 129 100 114 144 96 104 66 40 42 100 15V-3';
export const slotOf=x=>x.kind==='bonus'?BONUS:x.kind==='payday'?PAY:(k=>k<5?k:k+1)((x.id-1)%WORLD);
// One number per place in the whole building: twelve to a storey.
export const placeOf=x=>worldOf(x.kind==='level'?x.id:x.after)*SLOTS.length+slotOf(x);
export const worldAt=place=>Math.floor(place/SLOTS.length);
export function spotOf(place){
 const w=worldAt(place),p=pageFor(w),s=place-w*SLOTS.length;
 return p?.stops?.[s]||SLOTS[s];
}
// Height above the ground in storeys, for the scroller and for Pip's feet.
export const heightOf=place=>worldAt(place)+1-spotOf(place)[1]/100;
export function pipAt(place){
 const [x,y]=spotOf(place),[dx,dy]=BESIDE[place%SLOTS.length];
 return {x:Math.max(11,Math.min(89,x+dx)),h:worldAt(place)+1-(y+dy)/100};
}

// A world's own painting first. Then the same room on an earlier lap of the six floors,
// then another painting from the same department. Otherwise a room from offices.webp.
const LAP=30;
export function pageFor(w,pages=PAGES){
 if(pages[w+1])return pages[w+1];
 const all=Object.keys(pages).map(Number),same=all.filter(n=>(n-1)%LAP===w%LAP);
 if(same.length)return pages[same[Math.floor(w/LAP)%same.length]];
 const floor=Math.floor(w%LAP/FLOOR),near=all.filter(n=>Math.floor((n-1)%LAP/FLOOR)===floor);
 return near.length?pages[near[w%near.length]]:null;
}
// Five different crops of each of the six stand-in rooms.
const CROP=[3,18,32.5,10.5,25];
export const standIn=w=>{const f=Math.floor(w/FLOOR)%6;return '--x:'+(CROP[w%FLOOR]+(f%2?64.3:0)).toFixed(1)+'%;--y:'+Math.floor(f/2)*50+'%'};

// The torn edge between colour and grey. Always the same number of points, so it can rise.
export const inkEdge=y=>{let o='0% 101%,0% '+y.toFixed(2)+'%';for(let i=1;i<=20;i++)o+=','+i*5+'% '+(y+(i%2?1:-.8)+Math.sin(i*2.1)*.8).toFixed(2)+'%';return 'polygon('+o+',100% 101%)'};
// How far up a storey the colour has come. It reaches the level Pip stands on, and -4 is all of it.
export function inkOf(w,highest){
 const n=highest-1-w*WORLD;
 return n<0?106:n>=WORLD?-4:spotOf(w*SLOTS.length+(n<5?n:n+1))[1]-(n===9?8:6);
}
export const count=n=>n.toLocaleString('en-US');
export const storeyName=w=>REGIONS[w]?.name||'Volume '+count(w-WORLDS+1);
const department=w=>w<WORLDS?VOLUMES[Math.floor(w/FLOOR)]||DEPARTMENTS[Math.floor(w/FLOOR)%6].name:'Endless';
export const plate=w=>'<small>'+department(w)+(w<WORLDS?' · World '+count(w+1):'')+'</small>'+storeyName(w);
const stars=n=>[1,2,3].map(i=>'<i'+(i<=n?' class="on"':'')+'>★</i>').join('');

// The sentence a locked place answers with.
export const whyLocked=x=>x.kind==='level'?'Level '+count(x.id)+' opens when you beat level '+count(x.id-1)+'.':(x.kind==='payday'?'Payday':'The bonus case')+' opens when you beat level '+count(x.after)+'.';
function levelStop(s,x,here,draw,tough){
 const boss=x.boss?BOSSES[worldOf(x.id)%BOSSES.length]:null,open=x.state!=='locked',gold=x.id in assignments&&isOpen(s,'seals'),seal=gold&&s.mastery?.[x.id],hard=!boss&&!!tough?.(x.id);
 const label='Level '+count(x.id)+(boss?', '+boss.name:'')+(hard?', tough file':'')+(x.stars?', '+x.stars+' star'+(x.stars===1?'':'s'):'')+(gold?seal?', gold seal earned':', optional gold seal':'')+(open?x.stars?'':', ready':', locked');
 return {cls:(boss?'boss ':'')+(hard?'tough ':'')+(here?'now':x.state==='done'?'done':open?'open':'lock')+' d'+Math.min(6,String(x.id).length),label,
  attrs:'data-level="'+x.id+'" data-action="'+(!open?'map-locked':x.state==='done'?'map-stop':'map-level')+'"',
  html:(boss?draw(boss.sprite):'')+'<b>'+x.id+'</b>'+(x.stars?'<small>'+stars(x.stars)+'</small>':'')+(hard?'<u>Tough</u>':'')+(gold?'<em'+(seal?' class="earned"':'')+'>✪</em>':'')};
}
function sideStop(x,here){
 const pay=x.kind==='payday',say={ready:', ready',done:', done',skipped:', not played yet',locked:', locked'}[x.state];
 return {cls:'side '+(pay?'pay ':'bonus ')+(here?'now':x.state==='locked'?'lock':x.state==='done'?'done':'open'),label:(pay?'Payday':'Bonus case')+' after level '+count(x.after)+say,
  attrs:'data-id="'+x.id+'" data-action="'+(x.state==='locked'?'map-locked':x.state==='ready'?'path-next':pay?x.state==='done'?'paydays':'payday':'stamp')+'"',
  html:(pay?coinArt():icon(7))+(x.state==='done'?'<u class="tick">✓</u>':'')};
}
export function stopsHTML(s,w,draw,{tough}={}){
 const due=placeOf(nextStop(s));
 return stopsFor(s,w).map(x=>{
  const place=placeOf(x),[left,top]=spotOf(place),here=place===due,v=x.kind==='level'?levelStop(s,x,here,draw,tough):sideStop(x,here);
  return '<button class="mp-stop '+v.cls+'" tabindex="'+(here?0:-1)+'" data-place="'+place+'" '+v.attrs+(x.state==='locked'?' data-why="'+whyLocked(x)+'"':'')+(here?' aria-current="step"':'')+' aria-label="'+v.label+'" style="left:'+left+'%;top:'+top+'%">'+v.html+'</button>';
 }).join('');
}
const road=ink=>'<svg class="mp-road'+(ink?' mp-ink':'')+'" viewBox="0 0 200 300" aria-hidden="true"><path class="r1" d="'+ROAD+'"/><path class="r2" d="'+ROAD+'"/><path class="r3" d="'+ROAD+'"/></svg>';
// One storey. Finished ones are a single picture; only the newest carries the grey print too.
export function storeyHTML(s,w,draw,{tough,ink=inkOf(w,s.highest),extras=''}={}){
 const full=ink<=-4;
 return '<section class="mp-storey'+(full?' full':'')+'" data-world="'+w+'" aria-label="World '+count(w+1)+', '+storeyName(w)+'" style="--k:'+w+';'+standIn(w)+';--ink:'+inkEdge(ink)+'">'+
  '<div class="mp-art" aria-hidden="true">'+(full?'':'<i class="mp-pic grey"></i>')+'<i class="mp-pic mp-ink"></i><i class="mp-frame"></i>'+(full?'':road(false))+road(true)+'</div>'+extras+
  stopsHTML(s,w,draw,{tough})+'<h2 class="mp-plate">'+plate(w)+'</h2></section>';
}
// What waits above the newest storey: the next world, still folded flat.
export function roofHTML(w){
 const next=w+1,level=next*WORLD;
 return '<button class="mp-pleats" data-action="map-locked" data-why="Beat level '+count(level)+' to unfold this world." tabindex="-1" aria-label="Next: '+storeyName(next)+', still folded up. Beat level '+count(level)+' to unfold it" style="'+standIn(next)+'"><span class="mp-slats" aria-hidden="true"><i></i><i></i><i></i></span><span class="mp-plate">'+plate(next)+'</span></button>'+
  '<p class="mp-sky">Still folded up. Beat level '+count(level)+' to open it.</p>';
}

/* ---- Cards opened from the map ---- */
export function stopCard(s,l,draw,action=''){
 const w=worldOf(l),b=makeLevel(l),boss=b.boss!=null?BOSSES[w%BOSSES.length]:null,n=s.stars[l]||0,order=isOpen(s,'seals')?orderFor(b):null,best=s.bests?.[l];
 return '<div class="mp-card"><h2><small>'+storeyName(w)+'</small>Level '+count(l)+'</h2>'+(boss?'<div class="mp-who">'+draw(boss.sprite)+'<b>'+boss.name+'</b></div>':'')+
  '<p class="mp-stars" role="img" aria-label="'+n+' of 3 stars">'+stars(n)+'</p>'+(best?'<p>Best score <b>'+best.toLocaleString('en-US')+'</b></p>':'')+
  '<ul>'+describeGoals(b).map(g=>'<li>'+g.text+'</li>').join('')+'<li>'+b.moves+' moves</li></ul>'+
  (order?'<p class="mp-seal'+(s.mastery?.[l]?' earned':'')+'"><i aria-hidden="true">✪</i><span><b>Gold seal'+(s.mastery?.[l]?' earned':'')+'</b>'+order.text+'</span></p>':'')+
  '<button class="tb-go" data-action="map-level" data-level="'+l+'">'+(action||'Play again')+'</button></div>';
}
// Newest first, like the building. The level box reaches the rest of a very tall one.
export function worldsCard(s,at){
 const top=worldOf(s.highest),here=worldOf(s.highest),rows=[];
 for(let f=Math.floor(top/FLOOR);f>=0&&rows.length<220;f--){
  const from=f*FLOOR;
  rows.push('<section><h3>'+(from<WORLDS?department(from):'Endless')+'</h3><div>'+Array.from({length:FLOOR},(_,k)=>{
   const w=from+k,open=w<=top;let n=0;for(let l=w*WORLD+1;l<=(w+1)*WORLD;l++)n+=s.stars[l]||0;
   return '<button '+(open?'data-action="map-world" data-world="'+w+'"':'disabled')+(w===at?' aria-current="true"':'')+' aria-label="World '+count(w+1)+(open?', '+storeyName(w)+', '+n+' of 30 stars'+(w===here?', you are here':''):', still folded up')+'"><b>'+(w+1)+'</b><small>'+(open?'★'+n:'')+'</small></button>';
  }).join('')+'</div></section>');
 }
 return '<div class="mp-worlds"><h2>Jump to a world</h2><form data-map-level><label for="mapLevel">Level number</label><input id="mapLevel" type="number" inputmode="numeric" min="1" max="'+s.highest+'" placeholder="1 to '+s.highest+'"><button class="tb-plain" type="submit">Go</button></form><div class="mp-list">'+rows.join('')+'</div>'+(isOpen(s,'hq')?'':'<button class="tb-plain wide" data-action="chapters">Read the storybook</button>')+'</div>';
}

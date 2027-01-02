// The storybook map: one tall paper building, one storey per world, level 1 at the bottom.
// Where everything stands and what it looks like. map-view.mjs scrolls it.
import {toughKind,toughTag} from './tough.mjs';
import {REGIONS,BOSSES} from './engine.mjs';
import {DEPARTMENTS,VOLUMES} from './office.mjs';
import {describeGoals} from './objectives.mjs';
import {makeLevel} from './engine.mjs';
import {assignments,orderFor} from './orders.mjs';
import {isOpen} from './schedule.mjs';
import {stopsFor,nextStop,missed,worldOf,WORLD,WORLDS,FLOOR} from './stops.mjs';
import {OPENING} from './opening-bonus.mjs';
import {stageFace} from './side-stage.mjs';
import {PAGES} from './map-art.mjs';
import {mapPiece} from './hq.mjs';
export {worldOf};

// Twelve places on a storey, bottom to top, in percent of its width and height. They sit on
// the cream road, which is the same on every painting in art-source/map. A page can move its own in map-art.mjs.
export const SLOTS=[[57,92.3],[71.5,88],[81,78.8],[67,70.6],[49.5,65.8],[31,60.7],[20.5,49.7],[35,42.3],[50,37.5],[70,32],[51.5,22.5],[22,14]];
// Each storey has two side stages: halfway up, and behind the boss.
export const HALF=5,BOSS=10,TOP=11;
// Where Pip waits beside each place without covering a number, a side stage's label or a world sign.
const BESIDE=[[-18,-2.8],[17.5,1],[-30,.5],[18,-3],[1,-13],[20,-6.5],[-1,-13],[-18,-4],[2,12.5],[18,-.5],[21,-2],[-3,16]];
const LINE=[[100,303],[100,288],[114,277],[143,262.5],[162,237],[134,213],[97,196.5],[66,180],[36,153],[66,129],[100,112.5],[139,96],[103,67.5],[44,42],[78,26],[95,16],[99,6],[99,-3]];
const ROAD='M'+LINE.map(p=>p.join(' ')).join('L');
// Pip's paw prints, left and right of the stitching, one path for every storey.
const PRINTS=(()=>{
 let d='',next=5,side=1;const n=v=>v.toFixed(1);
 for(let i=1;i<LINE.length;i++){
  const [ax,ay]=LINE[i-1],[bx,by]=LINE[i],len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len;
  for(;next<len;next+=6.5,side=-side){
   const dot=(along,out,r)=>{const x=ax+ux*(next+along)-uy*(side*3.6+out),y=ay+uy*(next+along)+ux*(side*3.6+out);d+='M'+n(x-r)+' '+n(y)+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+-2*r+' 0'};
   dot(0,0,1.15);dot(1.7,-1.2,.55);dot(2.1,0,.55);dot(1.7,1.2,.55);
  }
  next-=len;
 }
 return d;
})();
export const slotOf=x=>x.kind!=='level'?x.after%WORLD?HALF:TOP:(k=>k<5?k:k+1)((x.id-1)%WORLD);
// One number per place in the whole building: twelve to a storey.
export const placeOf=x=>worldOf(x.kind==='level'?x.id:x.after)*SLOTS.length+slotOf(x);
export const worldAt=place=>Math.floor(place/SLOTS.length);
export function spotOf(place){
 const w=worldAt(place),p=pageFor(w),s=place-w*SLOTS.length;
 return p?.stops?.[s]||SLOTS[s];
}
// Height above the ground in storeys, for the scroller and for Pip's feet.
export const heightOf=place=>worldAt(place)+1-spotOf(place)[1]/100;
// open: the side of Pip away from the number, where a pet may stand.
export function pipAt(place){
 const [x,y]=spotOf(place),[dx,dy]=BESIDE[place%SLOTS.length];
 return {x:Math.max(11,Math.min(89,x+dx)),h:worldAt(place)+1-(y+dy)/100,open:Math.abs(dx)<6?(x<50?'east':'west'):dx<0?'west':'east'};
}

// A world's own painting first. Later laps of the building deal the thirty floors again in a
// new order. Each half of a lap keeps its own fifteen, so a floor never returns within fifteen.
const LAP=30,SPLIT=15,STRIDE=[1,2,7,4,11,8,13,14];
export function floorFor(w){
 const lap=Math.floor(w/LAP),i=w%LAP,half=i<SPLIT?0:SPLIT;
 return half+((i%SPLIT)*STRIDE[lap%STRIDE.length]+lap*4)%SPLIT;
}
// Later campaign volumes have a building of their own: five pages, one for each world of a floor,
// numbered from the first world. 301 to 305 are the Print Shop.
const suite=(w,pages)=>w>=300&&w<WORLDS?pages[Math.floor(w/100)*100+w%FLOOR+1]:null;
export function pageFor(w,pages=PAGES){
 const house=pages[w+1]||suite(w,pages);if(house)return house;
 if(pages[w+1]||pages[floorFor(w)+1])return pages[w+1]||pages[floorFor(w)+1];
 const all=Object.keys(pages).map(Number),floor=Math.floor(w%LAP/FLOOR),near=all.filter(n=>Math.floor((n-1)%LAP/FLOOR)===floor);
 return near.length?pages[near[w%near.length]]:null;
}
// Past the painted building each volume has its own hour of the day. The light fades in from
// the storey below, so no edge shows where two volumes meet. A new building opens in plain daylight.
const LIGHT=['#ffe2b8','#ffc9cf','#c3c6ff','#bfeee0','#ffd69a','#e3c4ff','#b9dcff'];
const light=w=>w<LAP||w%100<FLOOR&&suite(w,PAGES)?'#ffffff':LIGHT[Math.floor((w-LAP)/FLOOR)%LIGHT.length];
export const lightOf=w=>light(w)===(w?light(w-1):'#ffffff')?light(w)==='#ffffff'?'':'linear-gradient('+light(w)+','+light(w)+')':'linear-gradient(0deg,'+(w?light(w-1):'#ffffff')+','+light(w)+' 45%)';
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
export const whyLocked=x=>x.kind==='level'?'Level '+count(x.id)+' opens when you beat level '+count(x.id-1)+'.':(x.kind==='payday'?'Payday':'The bonus stage')+' opens when you beat level '+count(x.after)+'.';
function levelStop(s,x,here,draw){
 const boss=x.boss?BOSSES[worldOf(x.id)%BOSSES.length]:null,open=x.state!=='locked',gold=x.id in assignments&&isOpen(s,'seals'),seal=gold&&s.mastery?.[x.id],hard=toughKind(x.id);
 const label='Level '+count(x.id)+(boss?', '+boss.name:'')+(hard?', tough file':'')+(x.stars?', '+x.stars+' star'+(x.stars===1?'':'s'):'')+(gold?seal?', gold seal earned':', optional gold seal':'')+(open?x.stars?'':', ready':', locked');
 return {cls:(boss?'boss ':'')+(hard?'tough ':'')+(here?'now':x.state==='done'?'done':open?'open':'lock')+' d'+Math.min(6,String(x.id).length),label,
  attrs:'data-level="'+x.id+'" data-action="'+(!open?'map-locked':x.state==='done'?'map-stop':'map-level')+'"',
  html:(boss?draw(boss.sprite):'')+'<b>'+x.id+'</b>'+(x.stars?'<small>'+stars(x.stars)+'</small>':'')+toughTag(x.id)+(gold?'<em'+(seal?' class="earned"':'')+'>✪</em>':'')};
}
function sideStop(s,x,here){
 const pay=x.kind==='payday',won=x.state==='done',say={ready:', ready',done:pay?', paid '+count(s.paydays[x.id]||0)+' coins':', won',skipped:', not played yet',locked:', locked'}[x.state];
 return {cls:'side '+(pay?'pay ':'bonus ')+(here?'now':x.state==='locked'?'lock':won?'done':'open'),label:(pay?'Payday':'Bonus stage')+' after level '+count(x.after)+say,
  attrs:'data-id="'+x.id+'" data-action="'+(x.state==='locked'||won&&pay?'map-locked':x.state==='ready'?'path-next':won&&x.id!==OPENING?'stamp':pay?'payday':'bonus')+'"'+(won&&pay?' data-why="This Payday paid '+count(s.paydays[x.id]||0)+' coins."':''),
  html:stageFace(x)};
}
export function stopsHTML(s,w,draw){
 const due=placeOf(nextStop(s));
 return stopsFor(s,w).map(x=>{
  const place=placeOf(x),[left,top]=spotOf(place),here=place===due,v=x.kind==='level'?levelStop(s,x,here,draw):sideStop(s,x,here);
  return '<button class="mp-stop '+v.cls+'" tabindex="'+(here?0:-1)+'" data-place="'+place+'" '+v.attrs+(x.state==='locked'?' data-why="'+whyLocked(x)+'"':'')+(here?' aria-current="step"':'')+' aria-label="'+v.label+'" style="left:'+left+'%;top:'+top+'%">'+v.html+'</button>';
 }).join('');
}
const road=ink=>'<svg class="mp-road'+(ink?' mp-ink':'')+'" viewBox="0 0 200 300" aria-hidden="true"><path class="r1" d="'+ROAD+'"/><path class="r2" d="'+ROAD+'"/><path class="r3" d="'+ROAD+'"/>'+(ink?'<path class="paws" d="'+PRINTS+'"/>':'')+'</svg>';
// One storey. Finished ones are a single picture; only the newest carries the grey print too.
export function storeyHTML(s,w,draw,{ink=inkOf(w,s.highest),extras=''}={}){
 const full=ink<=-4;
 return '<section class="mp-storey'+(full?' full':'')+'" data-world="'+w+'" aria-label="World '+count(w+1)+', '+storeyName(w)+'" style="--k:'+w+';'+standIn(w)+';--ink:'+inkEdge(ink)+(lightOf(w)?';--light:'+lightOf(w):'')+'">'+
  '<div class="mp-art" aria-hidden="true">'+(full?'':'<i class="mp-pic grey"></i>')+'<i class="mp-pic mp-ink"></i><i class="mp-frame"></i>'+(full?'':road(false))+road(true)+'</div>'+extras+mapPiece(s,w)+
  stopsHTML(s,w,draw)+'<h2 class="mp-plate">'+plate(w)+'</h2></section>';
}
// What waits above the newest storey: the next world, still folded flat.
export function roofHTML(w){
 const next=w+1,level=next*WORLD;
 return '<button class="mp-pleats" data-action="map-locked" data-why="Beat level '+count(level)+' to unfold this world." tabindex="-1" aria-label="Next: '+storeyName(next)+', still folded up. Beat level '+count(level)+' to unfold it" style="'+standIn(next)+'"><span class="mp-slats" aria-hidden="true"><i></i><i></i><i></i></span><span class="mp-plate">'+plate(next)+'<small class="mp-wait">Folded up. Beat level '+count(level)+'.</small></span></button>';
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
   const w=from+k,open=w<=top,wait=open?missed(s,w):0;let n=0;for(let l=w*WORLD+1;l<=(w+1)*WORLD;l++)n+=s.stars[l]||0;
   return '<button '+(open?'data-action="map-world" data-world="'+w+'"':'disabled')+(w===at?' aria-current="true"':'')+' aria-label="World '+count(w+1)+(open?', '+storeyName(w)+', '+n+' of 30 stars'+(wait?', '+wait+(wait===1?' side stage':' side stages')+' waiting':'')+(w===here?', you are here':''):', still folded up')+'"><b>'+(w+1)+'</b><small>'+(open?'★'+n:'')+'</small>'+(wait?'<i></i>':'')+'</button>';
  }).join('')+'</div></section>');
 }
 return '<div class="mp-worlds"><h2>Jump to a world</h2><form data-map-level><label for="mapLevel">Level number</label><input id="mapLevel" type="number" inputmode="numeric" min="1" max="'+s.highest+'" placeholder="1 to '+s.highest+'"><button class="tb-plain" type="submit">Go</button></form><div class="mp-list">'+(rows.some(r=>r.includes('<i></i>'))?'<p class="mp-key"><i></i>A bonus stage or Payday is waiting</p>':'')+rows.join('')+'</div>'+(isOpen(s,'hq')?'':'<button class="tb-plain wide" data-action="chapters">Read the storybook</button>')+'</div>';
}

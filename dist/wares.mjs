// Shelves of things to keep: papers, outfits, effects, parties, treasures, upgrades and the months.
// Markup only; spend.mjs holds the rules and looks.mjs plays the moving previews.
import {comma} from './numbers.mjs';
import {PAPERS,OUTFITS,GOODS,MONTHS,SHELVES,STARTING,findGood,floorPrice} from './catalog.mjs';
import {owns,using,onSale,monthNow,floors,goalOf,treasuresOut} from './spend.mjs';
import {pipIn,wears} from './staffbenefits.mjs';
import {gem,obstacleMarkup} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {pageHead} from './sheets.mjs';
import {treasureArt,helperArt} from './treasures.mjs';
export const fmt=comma;
// Real pieces and obstacles on the real paper, so the sample is honest.
const PIECES=[[0],[1],[2],[3],[4],[5],[0,'row'],[1],[4,'prism'],[2],[5],[3,'bomb']],SHOWN={1:'ink',7:'frost',9:'staple'};
export const paperSample=id=>'<span class="pp-sample" data-sheet="'+id+'" aria-hidden="true"><span class="pp-board">'+PIECES.map(([c,p],i)=>'<span class="dk-mini cell'+(p?' pp-power':'')+'"><span class="piece">'+gem(c,p)+'</span>'+(SHOWN[i]?obstacleMarkup({boss:null,turn:0},0,{type:SHOWN[i],hp:1,goal:true},false):'')+'</span>').join('')+'</span></span>';
const effectSample=id=>'<span class="pp-burst" aria-hidden="true"><span>'+[0,1,3].map(c=>'<span class="dk-mini cell"><span class="piece">'+gem(c)+'</span></span>').join('')+'</span><canvas data-effect="'+id+'"></canvas></span>';
const showSample=id=>'<span class="pp-show" aria-hidden="true"><b>★★★</b><canvas data-show="'+id+'"></canvas></span>';
export const price=n=>'<small class="pp-price">'+coinArt()+fmt(n)+'</small>';
export function wareArt(s,kind,x,draw){
 return kind==='paper'?paperSample(x.id):kind==='outfit'?'<span class="pp-pip" aria-hidden="true">'+pipIn(x.look,draw)+'</span>':
  kind==='effect'?effectSample(x.id):kind==='show'?showSample(x.id):'<span class="pp-thing'+(kind==='upgrade'?' tool':'')+'" aria-hidden="true">'+(kind==='upgrade'?helperArt(x.id):treasureArt(x.id,Math.max(1,floors(s))))+'</span>';
}
// A treasure is in use while it stands anywhere on the map.
const inUse=(s,kind,x)=>kind==='outfit'?wears(s,x.look):kind==='upgrade'?owns(s,kind,x.id):kind==='treasure'&&x.id!=='none'?treasuresOut(s).includes(x.id):using(s,kind)===x.id;
const nearest=(s,kind,id)=>kind==='treasure'&&using(s,kind)===id;
// Said before paying. Only what is worn or shown one at a time replaces anything.
const WHAT={paper:'paper',outfit:'outfit',effect:'effect',show:'party'};
const keeps=(s,kind)=>WHAT[kind]?'One '+WHAT[kind]+' at a time. You keep the one you have now, and switching back is free.':kind==='treasure'&&treasuresOut(s).length?'It goes next to Pip. The ones you have move down a floor.':'';
const USING={paper:'On your desk',outfit:'Wearing',effect:'In use',show:'In use',treasure:'On the map',upgrade:'Working'};
export function wareTile(s,kind,x,draw){
 const own=owns(s,kind,x.id),on=inUse(s,kind,x);
 return '<button class="sh-card pp-card k-'+kind+(on?' on':'')+'" data-action="ware" data-kind="'+kind+'" data-id="'+x.id+'" aria-label="'+x.name+', '+(on?USING[kind]:own?'yours':fmt(x.cost)+' coins')+'">'+wareArt(s,kind,x,draw)+'<b>'+x.name+'</b>'+(x.does?'<small class="pp-does">'+x.does+'</small>':'')+(on?'<small class="pp-on">'+USING[kind]+'</small>':own?'<small>'+(x.cost?'Yours':'Free')+'</small>':price(x.cost))+'</button>';
}
export const KIND_OF={papers:'paper',outfits:'outfit',effects:'effect',shows:'show',treasures:'treasure',upgrades:'upgrade'};
const named=m=>new Date(Date.UTC(Math.floor(m/12),m%12,1)).toLocaleDateString('en-US',{month:'long',timeZone:'UTC'});
// What a shelf holds right now, as [kind, item] pairs.
export function stockOf(s,shelf,now=monthNow()){
 if(shelf==='month')return MONTHS.flatMap(m=>[['paper',m.paper],['outfit',m.outfit]]).filter(([k,x])=>onSale(x,now)||owns(s,k,x.id));
 const kind=KIND_OF[shelf];if(!kind)return [];
 const list={paper:PAPERS,outfit:OUTFITS}[kind]||GOODS[kind].list.filter(x=>!x.at);
 return [...list,...GOODS[kind].list.filter(x=>x.at&&owns(s,kind,x.id))].map(x=>[kind,x]);
}
export const tally=(s,list)=>{const sold=list.filter(([,x])=>x.cost);return [sold.filter(([k,x])=>owns(s,k,x.id)).length,sold.length]};
export function towerTile(s){
 const n=floors(s),on=treasuresOut(s).includes('tower');
 return '<button class="sh-card pp-tower'+(on?' on':'')+'" data-action="tower"><span class="pp-thing">'+treasureArt('tower',Math.max(1,n))+'</span><span><b>Paper tower</b><small>'+(n?fmt(n)+(n===1?' floor':' floors')+' so far. It never ends.':'Build it floor by floor. It never ends.')+'</small>'+price(floorPrice(n))+'</span></button>';
}
function monthShelf(s,draw,now){
 const list=stockOf(s,'month',now),latest=MONTHS.filter(m=>m.at<=now).at(-1),next=MONTHS.find(m=>m.at>now);
 const fresh=list.filter(([,x])=>x.at===latest.at),older=list.filter(([,x])=>x.at!==latest.at).sort((a,b)=>b[1].at-a[1].at);
 const grid=rows=>'<div class="pp-grid pairs">'+rows.map(([k,x])=>wareTile(s,k,x,draw)).join('')+'</div>';
 return '<h2 class="sh-label">'+named(latest.at)+'</h2>'+grid(fresh)+(older.length?'<h2 class="sh-label">Earlier months</h2>'+grid(older):'')+
  '<p class="sh-note">Everything here stays in the shop, so there is no rush.'+(next?' '+named(next.at)+' brings '+next.paper.name+' and '+next.outfit.name+'.':'')+'</p>';
}
export function waresPage(s,draw,view='papers',now=monthNow()){
 const shelf=SHELVES.find(x=>x.id===view&&(KIND_OF[x.id]||x.id==='month'))||SHELVES.find(x=>x.id==='papers'),list=stockOf(s,shelf.id,now),[has,all]=tally(s,list);

 return '<section class="sh-page pp">'+pageHead(shelf.name,{small:has+' of '+all+' yours',back:'shop',label:'Back to the shop'})+'<p class="sh-note">'+shelf.note+'</p>'+
  (shelf.id==='month'?monthShelf(s,draw,now):(shelf.id==='treasures'?towerTile(s):'')+'<div class="pp-grid'+(shelf.id==='upgrades'?' wide':'')+'">'+list.map(([k,x])=>wareTile(s,k,x,draw)).join('')+'</div>')+'</section>';
}
const VERB={paper:'Use this paper',outfit:'Wear it',effect:'Use this effect',show:'Use this party',treasure:'Put it next to Pip'};
export function wareCard(s,kind,id,draw,now=monthNow()){
 const x=findGood(kind,id);if(!x||!onSale(x,now)&&!owns(s,kind,id))return '';
 const own=owns(s,kind,id),on=inUse(s,kind,x),short=x.cost-s.coins,goal=goalOf(s)?.x===x;
 const attrs='data-kind="'+kind+'" data-id="'+id+'"';
 const main=!own?'<button class="primary" data-action="buy-ware" '+attrs+(short>0?' disabled':'')+'>'+(short>0?fmt(short)+' more to go':'Buy for '+fmt(x.cost)+' coins')+'</button>':
  kind==='upgrade'?'<button class="primary" disabled>Working</button>':
  on&&kind!=='outfit'&&(kind!=='treasure'||nearest(s,kind,id))?'<button class="primary" disabled>'+(kind!=='treasure'?USING[kind]:id==='none'?'Nothing out':'Next to Pip')+'</button>':
  '<button class="primary" data-action="use-ware" data-kind="'+kind+'" data-id="'+(on&&kind==='outfit'?'':id)+'">'+(on&&kind==='outfit'?'Take it off':id==='none'?'Put them all away':VERB[kind])+'</button>';
 return '<div class="pp-detail k-'+kind+'">'+wareArt(s,kind,x,draw)+'<h2>'+x.name+'</h2><p>'+(x.does?'<b>'+x.does+'</b> ':'')+x.note+'</p>'+(own||!keeps(s,kind)?'':'<p class="pp-keeps">'+keeps(s,kind)+'</p>')+
  (short>0&&!own?'<div class="pp-save"><span class="pp-bar"><i style="width:'+Math.min(100,s.coins/x.cost*100)+'%"></i></span><small>'+fmt(s.coins)+' of '+fmt(x.cost)+'</small></div>':'')+main+
  (kind==='show'&&id!==STARTING.show?'<button class="secondary" data-action="try-show" data-id="'+id+'">See it full size</button>':'')+
  (short>0&&!own?'<button class="secondary" data-action="save-for" '+attrs+' aria-pressed="'+goal+'">'+(goal?'✓ Saving for this':'Save for this')+'</button>':'')+
  '<button class="secondary" data-action="close">'+(own?'Close':'Not now')+'</button></div>';
}
export function towerCard(s){
 const n=floors(s),cost=floorPrice(n),short=cost-s.coins,on=using(s,'treasure')==='tower';
 return '<div class="pp-detail k-treasure"><span class="pp-thing" aria-hidden="true">'+treasureArt('tower',Math.max(1,n))+'</span><h2>Paper tower</h2><p>'+(n?'<b>'+fmt(n)+(n===1?' floor.':' floors.')+'</b> ':'')+'It stands on the map. Each floor costs a little more, and there is no top floor.</p>'+
  '<button class="primary" data-action="add-floor"'+(short>0?' disabled':'')+'>'+(short>0?fmt(short)+' more to go':'Add floor '+fmt(n+1)+' for '+fmt(cost)+' coins')+'</button>'+
  (n&&!on?'<button class="secondary" data-action="use-ware" data-kind="treasure" data-id="tower">Put it next to Pip</button>':'')+'<button class="secondary" data-action="close">'+(n?'Done':'Not now')+'</button></div>';
}

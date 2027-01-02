// The front of the supply shop and its two counters: tools and single-use helpers.
// Shelves open with the player's level, so a new one always has the page to itself.
import {SHELVES,HELPERS,HELPER_MAX,KIT,MONTHS} from './catalog.mjs';
import {owns,using,goalOf,monthNow} from './spend.mjs';
import {inDesk,shelfOpen} from './helpers.mjs';
import {isOpen} from './schedule.mjs';
import {pageHead} from './sheets.mjs';
import {coinArt,tillArt} from './cashart.mjs';
import {helperArt} from './treasures.mjs';
import {wareArt,waresPage,stockOf,tally,price,fmt} from './wares.mjs';

export const openShelves=s=>SHELVES.filter(x=>shelfOpen(s,x.id));
const visited=(s,id)=>['tools','papers','outfits'].includes(id)||!!s.rewards?.visited?.[id];
// The dot on the coin button: a shelf has opened since the last look at the front page.
export const unseen=s=>isOpen(s,'tools')&&openShelves(s).length>(s.rewards?.shelves||3);
export function look(s){if(unseen(s))(s.rewards??={}).shelves=openShelves(s).length}
// What coins are for, said once on the map: when they first buy Pip an outfit, and until the shop has been
// looked at. It makes room for the punch clock. The mark is the one a shelf leaves when it is opened.
const TOLD=[7,12];
export function coinNews(s){
 if(!isOpen(s,'tools')||s.highest<TOLD[0]||s.highest>TOLD[1]||s.rewards?.visited?.outfits||Object.keys(s.rewards||{}).some(k=>['papers','outfits'].includes(k)))return null;
 const x=stockOf(s,'outfits').map(([,x])=>x).filter(x=>x.cost).sort((a,b)=>a.cost-b.cost)[0];
 return x&&s.coins>=x.cost?x:null;
}
export function coinsTold(s){if(s.rewards?.visited?.outfits)return false;((s.rewards??={}).visited??={}).outfits=true;return true}
// Opening a shelf takes its "New" tag away. Returns true when there is something to save.
export function visit(s,id){
 if(visited(s,id)||!shelfOpen(s,id))return false;
 ((s.rewards??={}).visited??={})[id]=true;return true;
}
// Everything still to buy on open shelves, cheapest first.
const wanted=s=>openShelves(s).flatMap(x=>stockOf(s,x.id)).filter(([k,x])=>!owns(s,k,x.id)).sort((a,b)=>a[1].cost-b[1].cost);
// What the player is saving for comes first. Otherwise the nicest thing they can pay for right now,
// and only when there is none, the cheapest one to save for.
function saving(s,draw){
 const goal=goalOf(s),list=wanted(s),near=list.filter(([,x])=>x.cost<=s.coins).at(-1)||list[0],[kind,x]=goal?[goal.kind,goal.x]:near||[];
 if(!x)return '';
 const ready=s.coins>=x.cost;
 return '<button class="sh-card sf-goal'+(ready?' ready':'')+'" data-action="ware" data-kind="'+kind+'" data-id="'+x.id+'"><span><small>'+(goal?ready?'You can get it now!':'Saving for':'Next up')+'</small><b>'+x.name+'</b>'+(ready?price(x.cost):'<span class="pp-bar"><i style="width:'+Math.min(100,s.coins/x.cost*100)+'%"></i></span>')+'</span><em>'+(ready?'Look':fmt(x.cost-s.coins)+' to go')+'</em></button>';
}
// The picture on a shelf is the next thing to get there, or the one in use when it is all bought.
function face(s,id,draw,icon){
 if(id==='tools')return '<span class="sf-tools" aria-hidden="true">'+icon(4)+icon(5)+icon(6)+'</span>';
 if(id==='helpers')return '<span class="sf-tools two" aria-hidden="true">'+helperArt('start')+helperArt('saver')+'</span>';
 const list=stockOf(s,id).filter(([,x])=>x.cost),[kind,x]=list.find(([k,x])=>!owns(s,k,x.id))||list.find(([k,x])=>using(s,k)===x.id)||list.at(-1);
 return wareArt(s,kind,x,draw);
}
function tile(s,x,draw,icon){
 const list=stockOf(s,x.id),[has,all]=tally(s,list),first=list.filter(([k,i])=>!owns(s,k,i.id)).sort((a,b)=>a[1].cost-b[1].cost)[0];
 const sub=x.id==='tools'?Object.values(s.boosts).reduce((a,b)=>a+b,0)+' in your desk':x.id==='helpers'?HELPERS.reduce((n,h)=>n+inDesk(s,h.id),0)+' in your desk':has===all?'All yours':has?has+' of '+all+' yours':'From '+fmt(first[1].cost);
 return '<button class="sh-card pp-card sf-shelf s-'+x.id+'" data-action="window" data-id="'+x.id+'">'+face(s,x.id,draw,icon)+'<b>'+x.name+'</b><small>'+sub+'</small>'+(visited(s,x.id)?'':'<i class="sf-new">New</i>')+'</button>';
}
function monthBanner(s,draw,now){
 const m=MONTHS.filter(m=>m.at<=now).at(-1),has=['paper','outfit'].filter(k=>owns(s,k,m[k].id)).length;
 const month=new Date(Date.UTC(Math.floor(m.at/12),m.at%12,1)).toLocaleDateString('en-US',{month:'long',timeZone:'UTC'});
 return '<button class="sh-card sf-month" data-action="window" data-id="month">'+wareArt(s,'paper',m.paper,draw)+wareArt(s,'outfit',m.outfit,draw)+'<span><small>'+month+'</small><b>'+m.paper.name+' and '+m.outfit.name+'</b><small>'+(has===2?'Both yours':has?'1 of 2 yours':'New this month, here to stay')+'</small></span>'+(visited(s,'month')?'':'<i class="sf-new">New</i>')+'</button>';
}
export function shopPage(s,draw,BOOST,icon,view='',now=monthNow()){
 if(view==='tools')return toolsPage(s,BOOST,icon);
 if(view==='helpers')return helpersPage(s);
 if(view)return waresPage(s,draw,view,now);
 const open=openShelves(s),later=SHELVES.find(x=>!open.includes(x)&&x.at>s.highest);
 return '<section class="sh-page sf">'+pageHead('Supply shop',{small:'Coins come from playing',aside:'<span class="sf-till" aria-hidden="true">'+tillArt()+'</span>'})+saving(s,draw)+
  (open.some(x=>x.id==='month')?monthBanner(s,draw,now):'')+
  '<div class="pp-grid sf-shelves">'+open.filter(x=>x.id!=='month').map(x=>tile(s,x,draw,icon)).join('')+'</div>'+
  (isOpen(s,'payday')?'<button class="sh-plain" data-action="paydays">Find a Payday on the map</button>':'')+
  (later?'<p class="sh-note sf-later">A new shelf opens at level '+later.at+'.</p>':'')+'</section>';
}
const counter=({art,name,text,have,action,data,cost,coins,full,label})=>{
 const short=cost-coins;
 return '<li class="sh-card sf-item"><span class="sf-art">'+art+(have===undefined?'':'<em aria-label="'+have+' in your desk">×'+fmt(have)+'</em>')+'</span><span class="sf-copy"><b>'+name+'</b><small>'+text+'</small></span><button class="sf-buy" data-action="'+action+'" '+data+' aria-label="'+(label||'Buy one '+name)+' for '+cost+' coins"'+(short>0||full?' disabled':'')+'>'+price(cost)+'<small>'+(full?'Desk full':short>0?fmt(short)+' short':'Buy')+'</small></button></li>';
};
const kit=s=>counter({art:helperArt('kit'),name:'Desk kit',text:'One of each tool, for 25 coins less.',action:'buy-kit',data:'',cost:KIT.cost,coins:s.coins});
function toolsPage(s,BOOST,icon){
 return '<section class="sh-page sf">'+pageHead('Tools',{small:'Never cost a move',back:'shop',label:'Back to the shop'})+
  '<ul class="sf-list">'+BOOST.map((b,k)=>counter({art:icon(4+k),name:b.name,text:b.desc,have:s.boosts[b.id],action:'buy',data:'data-boost="'+b.id+'"',cost:b.cost,coins:s.coins})).join('')+kit(s)+'</ul>'+
  '<p class="sh-note">They wait under the board. Not used in Today’s File.</p></section>';
}
function helpersPage(s){
 const ready=h=>['row','bomb'].includes(h.id)&&isOpen(s,'bring')||h.id==='saver'&&isOpen(s,'streak');
 return '<section class="sh-page sf">'+pageHead('Helpers',{small:'Each works once',back:'shop',label:'Back to the shop'})+
  '<ul class="sf-list">'+HELPERS.filter(h=>ready(h)||inDesk(s,h.id)).map(h=>counter({art:helperArt(h.id),name:h.name,text:'<strong>'+h.does+'</strong> '+h.when,have:inDesk(s,h.id),action:'buy-helper',data:'data-id="'+h.id+'"',cost:h.cost,coins:s.coins,full:inDesk(s,h.id)>=HELPER_MAX})).join('')+'</ul>'+
  '<p class="sh-note">You never need one to win. None of them work in Today’s File.</p></section>';
}
// What was just bought, in a few words.
export const thanks=(kind,x)=>({paper:'New paper on your desk.',outfit:'Looking sharp, Pip.',effect:x.name+' on your next match.',show:x.name+' after your next win.',treasure:x.name+' stands next to Pip now.',upgrade:x.name+' installed.'})[kind];

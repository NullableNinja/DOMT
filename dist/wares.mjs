// The shop window: board papers and outfits for Pip. Markup only; spend.mjs holds the rules.
import {PAPERS,OUTFITS,owns,paperOf} from './spend.mjs';
import {pipIn,wears} from './staffbenefits.mjs';
import {gem,obstacleMarkup} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {pageHead} from './sheets.mjs';
const fmt=n=>n.toLocaleString('en-US');
// Real pieces and obstacles on the real paper, so the sample is honest.
const PIECES=[[0],[1],[2],[3],[4],[5],[0,'row'],[1],[4,'prism'],[2],[5],[3,'bomb']],SHOWN={1:'ink',7:'frost',9:'staple'};
export const paperSample=id=>'<span class="pp-sample" data-sheet="'+id+'" aria-hidden="true"><span class="pp-board">'+PIECES.map(([c,p],i)=>'<span class="dk-mini cell'+(p?' pp-power':'')+'"><span class="piece">'+gem(c,p)+'</span>'+(SHOWN[i]?obstacleMarkup({boss:null,turn:0},0,{type:SHOWN[i],hp:1,goal:true},false):'')+'</span>').join('')+'</span></span>';
const price=n=>'<small class="pp-price">'+coinArt()+fmt(n)+'</small>';
const art=(kind,x,draw)=>kind==='paper'?paperSample(x.id):'<span class="pp-pip" aria-hidden="true">'+pipIn(x.look,draw)+'</span>';
const using=(s,kind,x)=>kind==='paper'?paperOf(s)===x.id:wears(s,x.look);
export function waresPage(s,draw,view='papers'){
 const kind=view==='outfits'?'outfit':'paper',list=kind==='paper'?PAPERS:OUTFITS;
 const has=list.filter(x=>x.cost&&owns(s,kind,x.id)).length,next=[...PAPERS.map(x=>['paper',x]),...OUTFITS.map(x=>['outfit',x])].filter(([k,x])=>!owns(s,k,x.id)).sort((a,b)=>a[1].cost-b[1].cost)[0];
 return '<section class="sh-page pp">'+pageHead('Shop window',{small:has+' of '+list.filter(x=>x.cost).length+' yours'})+
  '<div class="sh-tabs">'+[['papers','Board papers'],['outfits','Pip’s outfits']].map(([id,name])=>'<button data-action="window" data-id="'+id+'" aria-pressed="'+(id===view)+'">'+name+'</button>').join('')+'</div>'+
  '<div class="pp-grid">'+list.map(x=>{
   const own=owns(s,kind,x.id),on=using(s,kind,x);
   return '<button class="sh-card pp-card'+(on?' on':'')+'" data-action="ware" data-kind="'+kind+'" data-id="'+x.id+'" aria-label="'+x.name+', '+(on?'in use':own?'yours':fmt(x.cost)+' coins')+'">'+art(kind,x,draw)+'<b>'+x.name+'</b>'+(on?'<small class="pp-on">'+(kind==='paper'?'On your desk':'Wearing')+'</small>':own?'<small>Yours</small>':price(x.cost))+'</button>';
  }).join('')+'</div>'+
  '<p class="sh-note">Just for looks. Levels play the same.'+(next&&s.coins<next[1].cost?' '+fmt(next[1].cost-s.coins)+' more coins for the '+next[1].name+'.':'')+'</p></section>';
}
export function wareCard(s,kind,id,draw){
 const x=(kind==='paper'?PAPERS:OUTFITS).find(x=>x.id===id);if(!x)return '';
 const own=owns(s,kind,id),on=using(s,kind,x),short=x.cost-s.coins;
 return '<div class="pp-detail">'+art(kind,x,draw)+'<h2>'+x.name+'</h2><p>'+x.note+'</p>'+
  (own?'<button class="primary" data-action="use-ware" data-kind="'+kind+'" data-id="'+(on?'':id)+'" '+(on&&kind==='paper'?'disabled':'')+'>'+(on?(kind==='paper'?'On your desk':'Take it off'):kind==='paper'?'Use this paper':'Wear it')+'</button>':
   '<button class="primary" data-action="buy-ware" data-kind="'+kind+'" data-id="'+id+'" '+(short>0?'disabled':'')+'>'+(short>0?fmt(short)+' more coins to go':'Buy for '+fmt(x.cost)+' coins')+'</button>')+
  '<button class="secondary" data-action="close">'+(own?'Close':'Not now')+'</button></div>';
}

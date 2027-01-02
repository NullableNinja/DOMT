// The drafting table: markup and hands. maker.mjs knows what a drawing may be.
import {OBSTACLES,SHAPES,COLORS} from './engine.mjs';
import {obstacleMarkup,guideIcon,gem} from './art.mjs';
import {titleOf} from './maker-code.mjs';
import {tray,missing,paint,setJob,setMoves,setColors,setSheet,surprise,newDraft} from './maker.mjs';

const ICON=Object.fromEntries(Object.entries({
 undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 0 12h-3',clear:'M6 9h20M12 9V5h8v4M8 9l2 18h12l2-18M14 14v8M18 14v8',
 cut:'M9 9a4 4 0 1 0 .1 0M9 23a4 4 0 1 0 .1 0M12 11l16 12M12 21 28 9',erase:'M5 21 17 7l10 8-11 13h-6zM11 14l10 9'
}).map(([k,d])=>[k,'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>']));
const DICE='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="6" fill="currentColor"/><g fill="var(--mk-pip)"><circle cx="11" cy="11" r="2.6"/><circle cx="21" cy="11" r="2.6"/><circle cx="16" cy="16" r="2.6"/><circle cx="11" cy="21" r="2.6"/><circle cx="21" cy="21" r="2.6"/></g></svg>';
export const FEEL=['Gentle','Just right','Tough','Very tough'];
const shown={turn:0,boss:null};
export function cells(l,bad=[]){
 return l.mask.map((ok,i)=>{
  const o=l.obstacles[i],def=o&&OBSTACLES[o.type],where='row '+(Math.floor(i/l.n)+1)+', column '+(i%l.n+1);
  return '<button class="cell mk-cell'+(ok?'':' mk-hole')+(def?.solid?' solid-cell':'')+(bad.includes(i)?' mk-bad':'')+'" data-i="'+i+'" tabindex="'+(i?-1:0)+'" aria-label="'+(!ok?'Cut out':def?def.name+(o.color===undefined?'':', '+COLORS[o.color]):'Empty')+', '+where+'">'+
   (ok&&!def?.solid?'<i class="mk-sheet"></i>':'')+(o?obstacleMarkup(shown,i,{...o,hp:def.hp,goal:true},!!def.solid):'')+'</button>';
 }).join('');
}
const cutout=x=>'<i class="mk-mini" style="--n:'+x.n+'">'+x.mask.map(ok=>'<i'+(ok?' class="on"':'')+'></i>').join('')+'</i>';
const sheets=SHAPES.filter(x=>x.n<=9).slice(0,48);
const pot=(id,art,name,on)=>'<button class="mk-pot" data-mk="tool" data-id="'+id+'" aria-pressed="'+on+'"><span>'+art+'</span><small>'+name+'</small></button>';
const step=(what,id,value,label)=>'<span class="mk-step"><button data-mk="'+what+'" data-id="'+id+'" data-by="-1" aria-label="Fewer '+label+'">−</button><b>'+value+'</b><button data-mk="'+what+'" data-id="'+id+'" data-by="1" aria-label="More '+label+'">+</button></span>';
const short=t=>t==='bubble'?'Bubbles':t==='ink'?'Ink':OBSTACLES[t].name.replace(/^(Cardboard|Paper|Sealed|Packing|Frozen|Security|Desk|Petty cash) /,'').replace(/^./,c=>c.toUpperCase());
function drawer(save,v){
 const l=v.level;
 if(v.part==='sheet')return '<div class="mk-tray">'+pot('cut',ICON.cut,'Cut',v.tool==='cut')+sheets.map((x,k)=>'<button class="mk-pot" data-mk="sheet" data-id="'+k+'" aria-label="'+x.name+'">'+cutout(x)+'</button>').join('')+'</div>';
 if(v.part==='job')return '<div class="mk-job"><div class="mk-tray">'+COLORS.slice(0,l.colors).map((name,c)=>{const g=l.goals.find(x=>x.c===c);return '<span class="mk-want'+(g?' on':'')+'"><button data-mk="job" data-id="'+c+'" data-by="1" aria-label="Collect more '+name+'">'+gem(c)+'<b>'+(g?g.total:'+')+'</b></button>'+(g?'<button class="mk-less" data-mk="job" data-id="'+c+'" data-by="-1" aria-label="Collect fewer '+name+'">−</button>':'')+'</span>'}).join('')+'</div>'+
  '<div class="mk-steps"><label>Moves'+step('moves','',l.moves,'moves')+'</label><label>Colors'+step('colors','',l.colors,'colors')+'</label></div></div>';
 return '<div class="mk-tray">'+pot('erase',ICON.erase,'Erase',v.tool==='erase')+tray(save).map(t=>pot(t,guideIcon(t),short(t),v.tool===t)).join('')+'</div>';
}
export function tablePage(save,v){
 const l=v.level,need=missing(l),n=v.feel;
 return '<section class="mk" data-part="'+v.part+'"><header class="mk-top"><button class="mk-round" data-mk="leave" aria-label="Back">‹</button><button class="mk-name" data-mk="title"><small>Your level</small>'+titleOf(l)+'</button>'+
  '<button class="mk-round" data-mk="undo" aria-label="Undo"'+(v.past.length?'':' disabled')+'>'+ICON.undo+'</button></header>'+
  '<div class="mk-paper"><div class="mk-board" role="group" aria-label="Your board" style="--n:'+l.n+'">'+cells(l,need?.cells)+'</div></div>'+
  '<div class="mk-desk"><div class="mk-tabs" role="group" aria-label="What to change">'+[['sheet','Shape'],['things','Obstacles'],['job','Goals']].map(([id,name])=>'<button data-mk="part" data-id="'+id+'" aria-pressed="'+(v.part===id)+'">'+name+'</button>').join('')+'</div>'+
  drawer(save,v)+
  '<footer class="mk-foot"><button class="mk-round mk-dice" data-mk="dice" aria-label="Surprise me">'+DICE+'</button><button class="mk-round" data-mk="clear" aria-label="Clear the sheet">'+ICON.clear+'</button>'+
  (need?'<p class="mk-need" role="status">'+need.text+'</p>':'<p class="mk-gauge" data-feel="'+(n??'')+'" role="status"><span>'+FEEL.map((_,k)=>'<i'+(n!=null&&k<=n?' class="on"':'')+'></i>').join('')+'</span>'+(n==null?'Measuring…':FEEL[n])+'</p>')+
  '<button class="mk-go" data-mk="try"'+(need?' disabled':'')+'>Play it</button></footer></div></section>';
}
export {paint,setJob,setMoves,setColors,setSheet,surprise,newDraft,sheets};

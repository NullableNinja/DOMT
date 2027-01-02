import {onVolume} from './volumes.mjs';
// The lists come with the long file's own volume.
let funFiles={};
onVolume(v=>{if(v.rules?.funFiles)funFiles=v.rules.funFiles});
// Different goals for the long file. The planner in long-file.mjs still chooses the shape, the
// scenario and the rhythm. A level listed here changes what it asks for, using goals from the
// levels before it: color orders, mail rules, plain clear-outs. A thousand switches over as a whole.
const lists={e:['','wind','current','portals','seams','restore'],g:['','row','plane','kite','bomb','col','stamp','fan','prism','crane'],
 f:['','clips','ticket','blot','pin','address','postage','express','letters'],r:['','order-bulk','order-two','order-three','delivery','rescue','restore','seams','fold']};
// One letter for each field. Lists store a position, cover is a percentage and a boss counts in tens.
const fields={m:'moves',s:'seed',k:'colors',c:'collect',n:'collection',a:'amount',t:'tier',z:'size',v:'cover',b:'bossHP',e:'extra',g:'giftPower',f:'fastener',r:'recipe'};
const scale={v:100,b:.1};
export const orderRecipes=[
 ['order-bulk','Bulk Order','One customer wants a lot of one thing.'],
 ['order-two','Two-Item Order','Fill both halves of the order before you run out of moves.'],
 ['order-three','Three-Way Split','Three departments. Three colors. One of you.']
];
export function pack(level,deal,page){
 let out=String((level-1)%100).padStart(2,'0');
 for(const [k,name] of Object.entries(fields)){
  const now=deal[name]??null;
  if(now===(page[name]??null)&&!['m','s','k'].includes(k))continue;
  const code=lists[k]?lists[k].indexOf(now||''):Math.round((now||0)*(scale[k]||1));
  if(code<0)throw Error('Cannot store '+name+' '+now+' on '+level);
  out+=k+code.toString(36).toUpperCase();
 }
 return out;
}
const open=new Map();
export function funDeal(level){
 const start=Math.floor((level-1)/1000)*1000+1,file=funFiles[start];
 if(!file)return null;
 const line=Math.floor((level-1)/100);
 if(!open.has(line)){
  if(open.size>20)open.clear();
  open.set(line,new Map(file[line%10].split(' ').filter(Boolean).map(w=>[+w.slice(0,2),w.slice(2)])));
 }
 const word=open.get(line).get((level-1)%100);
 if(!word)return null;
 const deal={collectFoil:false};
 for(const [,k,v] of word.matchAll(/([a-z])([0-9A-Z]+)/g)){
  const n=parseInt(v,36);
  deal[fields[k]]=lists[k]?lists[k][n]||(k==='e'?'':null):Math.round(n/(scale[k]||1)*100)/100;
 }
 return deal;
}

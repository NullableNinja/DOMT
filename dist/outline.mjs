// The dark line around everything on the board. One place for its colour and weight.
// Units are hundredths of a tile, so 4 is 1.6 px on a 40 px tile and 2.5 is 1 px.
// After a change run node tools/outline-art.mjs, then node make-worker.mjs.
export const INK='#0d0a10',LINE=4;

const num=x=>Number(x)||0;
const bright=c=>{
 const h=c.slice(1),n=h.length<6?[...h].map(x=>parseInt(x+x,16)):[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
 return (n[0]*.3+n[1]*.59+n[2]*.11)/255;
};
const solid=c=>!!c&&c!=='none'&&!(/^#(...|.{6})(.|..)$/.test(c)&&(c.length===5||c.length===9)&&parseInt(c.length===5?c[4]+c[4]:c.slice(7),16)<200);
const at=(tag,k)=>tag.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
function outlineOf(tag,kind){
 if(kind==='path')return at(tag,'d');
 if(kind==='circle'){const x=num(at(tag,'cx')),y=num(at(tag,'cy')),r=num(at(tag,'r'));return 'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0 '+r+' '+r+' 0 1 0 -'+2*r+' 0z'}
 const x=num(at(tag,'x')),y=num(at(tag,'y')),w=num(at(tag,'width')),h=num(at(tag,'height')),r=Math.min(num(at(tag,'rx')),w/2,h/2);
 return 'M'+(x+r)+' '+y+'h'+(w-2*r)+(r?'a'+r+' '+r+' 0 0 1 '+r+' '+r:'')+'v'+(h-2*r)+(r?'a'+r+' '+r+' 0 0 1 -'+r+' '+r:'')+'h-'+(w-2*r)+(r?'a'+r+' '+r+' 0 0 1 -'+r+' -'+r:'')+'v-'+(h-2*r)+(r?'a'+r+' '+r+' 0 0 1 '+r+' -'+r:'')+'z';
}
// Everything a picture covers, grown by one line and filled with ink. Put it under the
// picture and only an even edge shows. Groups are kept, so moving parts take their edge along.
// Shapes that share a width become one path: a whole crate costs one extra element.
export function silhouette(art,line=LINE){
 const root={open:'',kids:[],cuts:new Map()},stack=[root];
 for(const [tag,end,kind] of art.matchAll(/<(\/?)(g|path|circle|rect)\b[^>]*>/g)){
  const now=stack.at(-1);
  if(kind==='g'){
   if(end)stack.pop();
   else{const g={open:tag,kids:[],cuts:new Map()};now.kids.push(g);stack.push(g)}
   continue;
  }
  const fill=at(tag,'fill')??(/style="fill/.test(tag)?'#777777':'#000000'),edge=at(tag,'stroke'),filled=solid(fill),edged=solid(edge);
  if(!filled&&!edged)continue;
  const own=edged?num(at(tag,'stroke-width')||1):0;
  // A dark rim is already part of the line. A light one is paper, so the line goes outside it.
  const width=edged&&filled&&bright(edge)<.34?Math.max(own,2*line):own+2*line;
  const key=(filled?'f':'n')+width+(at(tag,'transform')||''),d=outlineOf(tag,kind);
  const cut=now.cuts.get(key)||{filled,width,turn:at(tag,'transform'),d:''};cut.d+=d;now.cuts.set(key,cut);
 }
 const draw=g=>[...g.cuts.values()].map(c=>'<path d="'+c.d+'" fill="'+(c.filled?INK:'none')+'" stroke="'+INK+'" stroke-width="'+c.width+'" stroke-linejoin="round" stroke-linecap="round"'+(c.turn?' transform="'+c.turn+'"':'')+'/>').join('')+
  g.kids.map(k=>{const body=draw(k);return body?k.open+body+'</g>':''}).join('');
 return draw(root);
}
const inked=new Map();
export function outlined(art,line=LINE){
 if(!art)return art;
 const key=line+art;let out=inked.get(key);
 if(!out){out=silhouette(art,line)+art;if(inked.size<600)inked.set(key,out)}
 return out;
}

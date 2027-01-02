// A level somebody made, written into a link and read back. Only numbers go in: a board, its obstacles, the
// job, a coworker's face and two tiles of a title. A link comes from anywhere, so reading is strict: every
// number has its range, the same level has exactly one spelling, and anything odd is null.
//   #file/m1/<level>           a level, before anybody finished it
//   #file/m1/<level>/<card>    the same, with the moves and time of whoever sent it
//   #file/m1/<level>/<card>/<recording>   room for a recording of that game. Nothing reads it yet.
// The digit is the version of this writing. A game that meets a higher one says "Update first". Whatever an
// older game would read wrongly or not at all needs a new digit: a longer TYPES too. A game from before these
// links says that the link is damaged.
import {OBSTACLES} from './engine.mjs';

// The place in this list is the number in the link. New ones go to the end, and none ever moves.
// Not here: what only works with a part of the board that the table cannot draw (gate, pod) or a boss.
export const TYPES='crate bubble tape slime ink glue envelope frost laminate staple wax cocoon ribbon scorch foil corrugated elementseal press shutter cache crease colorlock safe cabinet copier shredder mailbox archivebox desk vault memo payroll spotlight carbon paperwork blackout lanyard clock magnet contract overtime docket audit receipt'.split(' ');
export const TINTED=['elementseal','colorlock','receipt'];
// Two tiles make a title. There is nothing to type, so a stranger's link has nothing to say.
export const FIRST='Sleepy Wobbly Sneaky Tiny Giant Golden Soggy Crunchy Secret Lucky Grumpy Dizzy Brave Fancy Lazy Noisy Spotty Bouncy Messy Frozen Spicy Lost Magic Polite Rusty Shiny Silly Stormy Tangled Upside-down Very_late Wild'.split(' ').map(w=>w.replace('_',' '));
export const SECOND='Stapler Lunch Monday Meeting Elevator Teapot Cactus Drawer Printer Sandwich Umbrella Parcel Paperclip Sofa Stairs Window Goldfish Cookie Sock Ladder Lamp Inbox Hat Pencil Carpet Keyhole Puddle Rocket Sneeze Spoon Trumpet Weekend'.split(' ');
export const titleOf=l=>'The '+FIRST[l.title[0]]+' '+SECOND[l.title[1]];

export const SIZES=[6,7,8,9],MOVES=[5,60],GOALS=3,STEP=5,MOST=60,KINDS=7,TINTS=12,FACES=24,TIME=3599,TURNS=127;
const VERSION=1,ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const whole=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const bitsFor=n=>Math.ceil(Math.log2(n+1));

function writer(){
 const bits=[];
 return {bits,put(x,n){for(let k=n-1;k>=0;k--)bits.push(x>>>k&1)},
  text(){let t='';for(let i=0;i<bits.length;i+=6){let v=0;for(let k=0;k<6;k++)v=v*2+(bits[i+k]||0);t+=ABC[v]}return t}};
}
function reader(text){
 const bits=[];for(const ch of text){const v=ABC.indexOf(ch);for(let k=5;k>=0;k--)bits.push(v>>k&1)}
 let at=0;
 return {bits,get(n){if(at+n>bits.length)throw RangeError('short');let v=0;while(n--)v=v*2+bits[at++];return v},at:()=>at};
}
// Catches a link that lost its end or a letter on the way. It is no secret and proves nothing.
function sum(bits){let h=2166136261;for(const b of bits)h=Math.imul(h^(b+7),16777619)>>>0;return (h^h>>>15)&262143}

// The level as the rest of the game sees it: n, mask, obstacles ({type,color?} or null), colors, moves, seed,
// goals ([{c,total}]), face, title. True only if each part is within its limits. A drawing on the table may
// still have nothing to do in it.
export function formed(l){
 const size=l?.n*l?.n;
 if(!l||!SIZES.includes(l.n)||!Array.isArray(l.mask)||l.mask.length!==size||!l.mask.every(x=>typeof x==='boolean'))return false;
 if(!Array.isArray(l.obstacles)||l.obstacles.length!==size||!whole(l.colors,4,6)||!whole(l.moves,...MOVES)||!whole(l.seed,0,65535)||!whole(l.face,0,FACES-1))return false;
 if(!Array.isArray(l.title)||l.title.length!==2||!whole(l.title[0],0,FIRST.length-1)||!whole(l.title[1],0,SECOND.length-1))return false;
 if(!Array.isArray(l.goals)||l.goals.length>GOALS||new Set(l.goals.map(g=>g?.c)).size!==l.goals.length||
  !l.goals.every(g=>whole(g?.c,0,l.colors-1)&&whole(g.total,STEP,MOST)&&g.total%STEP===0))return false;
 const on=l.obstacles.filter(Boolean);
 return l.obstacles.every((o,i)=>o===null||l.mask[i]&&TYPES.includes(o?.type)&&(TINTED.includes(o.type)?whole(o.color,0,l.colors-1):o.color===undefined))&&
  new Set(on.map(o=>o.type)).size<=KINDS&&on.filter(o=>o.color!==undefined).length<=TINTS;
}
export const sound=l=>formed(l)&&(l.goals.length>0||l.obstacles.some(Boolean));
export function writeLevel(l){
 if(!sound(l))return null;
 const w=writer(),kinds=[...new Set(l.obstacles.filter(Boolean).map(o=>o.type))].sort((a,b)=>TYPES.indexOf(a)-TYPES.indexOf(b)),wide=bitsFor(kinds.length);
 w.put(VERSION,3);w.put(l.n-6,2);w.put(l.colors-4,2);w.put(l.moves,6);w.put(l.seed,16);w.put(l.face,5);w.put(l.title[0],5);w.put(l.title[1],5);
 w.put(l.goals.length,2);for(const g of l.goals){w.put(g.c,3);w.put(g.total/STEP,4)}
 // A whole sheet is one bit. Otherwise one bit for each space.
 const cut=l.mask.includes(false);w.put(+cut,1);if(cut)for(const ok of l.mask)w.put(+ok,1);
 w.put(kinds.length,3);for(const k of kinds)w.put(TYPES.indexOf(k),6);
 l.obstacles.forEach((o,i)=>{if(!l.mask[i]||!wide)return;w.put(o?kinds.indexOf(o.type)+1:0,wide);if(o?.color!==undefined)w.put(o.color,3)});
 w.put(sum(w.bits),18);
 return w.text();
}
// The longest level: 9 by 9, cut, seven kinds, twelve of them tinted, three goals.
export const LONGEST=Math.ceil((3+2+2+6+16+5+5+5+2+GOALS*7+1+81+3+KINDS*6+81*3+TINTS*3+18)/6);
export function readLevel(text){
 if(typeof text!=='string'||text.length>LONGEST||!/^[\w-]{10,}$/.test(text))return null;
 try{
  const r=reader(text);if(r.get(3)!==VERSION)return null;
  const n=r.get(2)+6,size=n*n,l={n,colors:r.get(2)+4,moves:r.get(6),seed:r.get(16),face:r.get(5),title:[r.get(5),r.get(5)],goals:[]};
  for(let k=r.get(2);k>0;k--)l.goals.push({c:r.get(3),total:r.get(4)*STEP});
  l.mask=r.get(1)?Array.from({length:size},()=>r.get(1)===1):Array(size).fill(true);
  const kinds=Array.from({length:r.get(3)},()=>TYPES[r.get(6)]),wide=bitsFor(kinds.length);
  if(kinds.includes(undefined))return null;
  l.obstacles=l.mask.map(ok=>{
   const k=ok&&wide?r.get(wide):0;if(!k)return null;
   if(k>kinds.length)throw RangeError('kind');
   return {type:kinds[k-1],...(TINTED.includes(kinds[k-1])?{color:r.get(3)}:{})};
  });
  // One level, one spelling. This also checks the sum, the order of the kinds and the empty bits at the end.
  return writeLevel(l)===text?l:null;
 }catch{return null}
}
// Who sends it and how they did: {maker, face, moves, seconds}. Anybody can write any card.
export function writeCard(c){
 if(!c||!whole(c.face,0,FACES-1)||!whole(c.moves,1,TURNS)||!whole(c.seconds,1,TIME)||typeof c.maker!=='boolean')return null;
 const w=writer();w.put(+c.maker,1);w.put(c.face,5);w.put(c.moves,7);w.put(c.seconds,12);w.put(0,5);return w.text();
}
export function readCard(text){
 if(typeof text!=='string'||!/^[\w-]{5}$/.test(text))return null;
 const r=reader(text),c={maker:r.get(1)===1,face:r.get(5),moves:r.get(7),seconds:r.get(12)};
 return writeCard(c)===text?c:null;
}
const SHAPE=/^#file\/m1\/([\w-]{10,200})(?:\/([\w-]{5})(?:\/([\w-]{1,600}))?)?$/;
// Written by a game newer than this one.
export const isNewer=link=>{const m=typeof link==='string'&&/^#file\/m([1-9]\d{0,3})\//.exec(link.slice(0,20));return !!m&&+m[1]>VERSION};
export function readMade(link){
 const m=typeof link==='string'&&link.length<=900&&SHAPE.exec(link);if(!m)return null;
 const level=readLevel(m[1]),card=m[2]?readCard(m[2]):null;
 return !level||m[2]&&!card?null:{code:m[1],level,card,recording:m[3]||null};
}
export const madeLink=(code,card=null)=>{const c=card&&writeCard(card);return '#file/m'+VERSION+'/'+code+(c?'/'+c:'')};
export const unknownType=t=>!Object.hasOwn(OBSTACLES,t);

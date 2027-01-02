// Good news that waits its turn: goals met, a new rank in the Case of the Week, the end of its race, folded gems, today's stamp and what
// a machine or a clock paid. Nothing of it lies
// over a win, a finished picture or Payday. It comes one at a time, on the map or after a move on the next level,
// and a reload in between loses none of it. What is still unsaid stays on this device only, beside the save.
import {slot} from './people.mjs';
const KEY=slot('unfolded-news-v1');
// Up for less than this, nobody has read it, and it comes back. The gap keeps two of them apart.
export const READ=1400,GAP=500;
const whole=(n,top=1e6)=>Number.isSafeInteger(n)&&n>0&&n<=top,text=(x,n=160)=>typeof x==='string'&&x.length>0&&x.length<=n;
const KINDS={
 goals:x=>Array.isArray(x.list)&&x.list.length>0&&x.list.length<=8&&x.list.every(g=>g&&[0,1,2,3].includes(g.i)&&whole(g.coins)&&text(g.text)),
 rank:x=>whole(x.q,999)&&whole(x.week,1e5)&&!!x.prize&&typeof x.prize==='object'&&(x.prize.keep?text(x.prize.id,40):x.prize.rose?true:['cut','cross','prism'].includes(x.prize.tool)),
 gems:x=>whole(x.n),
 stamp:x=>text(x.text),
 race:x=>whole(x.place,15)&&whole(x.coins,1000),
 times:x=>whole(x.times,6)&&whole(x.row),
 // A card pack waits. On a board it says nothing, and the map asks again.
 pack:x=>whole(x.n,1e5),
 note:x=>text(x.text,400)
};
const fits=x=>!!x&&Object.hasOwn(KINDS,x.kind)&&KINDS[x.kind](x);
export function createLater({store,show,free,stays,pause=(f,ms)=>setTimeout(f,ms),clock=()=>performance.now()}){
 let list=[],up=null,watching=false,turn;
 const disk=()=>store||globalThis.localStorage;
 try{const x=JSON.parse(disk().getItem(KEY));if(Array.isArray(x))list=x.filter(fits).slice(0,12)}catch{}
 const keep=()=>{try{list.length?disk().setItem(KEY,JSON.stringify(list)):disk().removeItem(KEY)}catch{}};
 const heard=x=>{const i=list.indexOf(x);if(i>=0){list.splice(i,1);keep()}};
 function away(){
  if(!up)return;
  const {el,item,since}=up;up=null;el.remove?.();if(clock()-since>=READ)heard(item);
 }
 function watch(){
  if(watching)return;watching=true;
  let rest=0;
  const look=()=>{
   if(up){
    const old=up.item;
    if(!stays()||clock()-up.since>=up.ms)away();
    else if(clock()-up.since>=READ)heard(old);
    if(!up)rest=clock()+GAP;
   }else if(list.length&&clock()>=rest){
    // On a board one is enough for one move.
    const now=free();
    if(now!==false&&now!==undefined&&(now===true||now!==turn)){const item=list[0],shown=show(item);turn=now===true?undefined:now;if(shown)up={...shown,item,since:clock()};else heard(item)}
   }
   if(up||list.length)pause(look,150);else watching=false;
  };
  pause(look,60);
 }
 const api={
  add(x){
   if(!fits(x))return;
   // The same kind again joins what is waiting, so a long absence is still one line.
   const same=list.find(y=>y.kind===x.kind&&y!==up?.item&&(x.kind==='gems'||x.kind==='pack'||x.kind==='goals'&&y.list.length+x.list.length<=4||x.kind==='rank'&&y.week===x.week&&!y.prize.keep));
   if(!same)list.push(x);else if(x.kind==='gems')same.n+=x.n;else if(x.kind==='goals')same.list.push(...x.list);else Object.assign(same,x);
   keep();watch();
  },
  start(){if(list.length)watch()},
  away,
  // The page that shows it in full has been opened, so nobody has to be told any more.
  told(kind){if(up?.item.kind===kind)away();list=list.filter(x=>x.kind!==kind);keep()},
  clear(){away();list=[];keep()},
  get up(){return !!up},get waiting(){return list.length}
 };
 return api;
}

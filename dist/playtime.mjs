// How long somebody may play a day, if they or a grown-up picked a time. Counting only, no drawing.
// Nothing of this is in the save: it stays on the device, and a backup, a friend's file or the cloud never has it.
// It belongs to one person. keyFor() is the only place that knows the name.
import {dayIndex} from './progress.mjs';
import {slot} from './people.mjs';
// Whoever plays, or somebody else on this device whose time a grown-up picks.
export const keyFor=id=>slot('unfolded-playtime-v1',id);
export const LIMITS=[0,15,30,45,60,90],MORE=10;
// Somebody is playing if the screen was touched within the last two minutes.
export const IDLE=120;
// A longer gap between two looks means the phone slept. That was no playing.
const GAP=20,KEEP=8;
const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max,plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
// days: seconds played on each of the last days. more: [day, second of that day up to which more was asked for].
export const fresh=()=>({limit:0,ask:false,lock:false,days:{},more:null});
export function clean(x){
 const r=fresh();if(!plain(x))return r;
 if(LIMITS.includes(x.limit))r.limit=x.limit;
 r.ask=x.ask===true;r.lock=x.lock===true;
 if(plain(x.days))for(const [d,n] of Object.entries(x.days))if(whole(+d,1e6)&&Number.isFinite(n)&&n>=0&&n<=86400)r.days[+d]=n;
 if(Array.isArray(x.more)&&x.more.length===2&&whole(x.more[0],1e6)&&Number.isFinite(x.more[1])&&x.more[1]>=0&&x.more[1]<=2*86400)r.more=x.more;
 return r;
}
// A clock that was ahead and is right again: what was played on those days that have not come yet was played
// today. So turning the clock back and forth wins no time, and a wrong year costs one day at most.
export function settle(r,day){
 let n=r.days[day]||0;
 for(const d of Object.keys(r.days))if(+d>day){n+=r.days[d];delete r.days[d]}
 if(r.more&&r.more[0]>day)r.more=null;
 r.days[day]=Math.min(86400,n);
 for(const d of Object.keys(r.days).map(Number).sort((a,b)=>b-a).slice(KEEP))delete r.days[d];
 return r;
}
export function createPlaytime({key=keyFor(),store,now=()=>performance.now(),today=dayIndex,visible=()=>!document.hidden}={}){
 const disk=()=>store||globalThis.localStorage;
 let last=now(),touched=-Infinity,memory=null;
 // Read again every time: a second tab may have counted, or a grown-up may have changed something there.
 const read=()=>{let raw=null;try{raw=disk().getItem(key)}catch{return memory||fresh()}
  try{return clean(JSON.parse(raw))}catch{return fresh()}};
 const keep=r=>{memory=r;try{disk().setItem(key,JSON.stringify(r))}catch{}};
 const change=f=>{const r=settle(read(),today());f(r);keep(r);return r};
 return {
  touch(){touched=now()},
  // Called every few seconds. The time between two calls is measured by a clock nobody can set.
  tick(){
   const t=now(),gap=(t-last)/1000;last=t;
   if(!visible()||gap<=0||gap>GAP||t-touched>IDLE*1000||!read().limit)return;
   change(r=>{r.days[today()]+=gap});
  },
  view(){const r=settle(read(),today());return {limit:r.limit,ask:r.ask,lock:r.lock,used:r.days[today()],extra:!!r.more&&r.more[0]===today()}},
  due(){const r=settle(read(),today());return r.limit>0&&r.days[today()]>=Math.max(r.limit*60,r.more?.[0]===today()?r.more[1]:0)},
  more(){change(r=>{r.more=[today(),r.days[today()]+MORE*60]})},
  setLimit(n){if(LIMITS.includes(n))change(r=>{r.limit=n;r.more=null;if(!n)r.days={}})},
  set(name,on){if(name==='ask'||name==='lock')change(r=>{r[name]=!!on})}
 };
}

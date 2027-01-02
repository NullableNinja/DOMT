// A player's own levels, kept beside the save in a key of their own. Older versions of the game refuse a
// whole save with a field they do not know (docs/fit-rollback.md), and they never look at this key. In a
// backup file the shelf rides in front, see packShelf.
import {slot} from './people.mjs';
import {readLevel,readCard,writeCard,formed,TIME,TURNS} from './maker-code.mjs';
// Everybody who plays on this device has a shelf of their own.
export const KEY=slot('unfolded-makes-v1'),SHELF=30,FRIENDS=20;
const whole=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const fresh=()=>({v:1,own:[],friends:[],draft:null,told:false,won:{own:false,friend:false}});
const best=r=>whole(r?.m,1,TURNS)&&whole(r?.t,1,TIME)?{m:r.m,t:r.t}:{};
const list=(a,max,more=()=>({}))=>{
 const seen=new Set();
 return (Array.isArray(a)?a:[]).filter(r=>r&&!seen.has(r.code)&&readLevel(r.code)&&seen.add(r.code)).slice(0,max).map(r=>({code:r.code,...best(r),...more(r)}));
};
// Whatever is damaged is left out. The rest stays.
export function clean(x){
 const s=fresh();if(!x||x.v!==1)return s;
 s.own=list(x.own,SHELF);s.friends=list(x.friends,FRIENDS,r=>readCard(r.card)?{card:r.card}:{});
 const d=x.draft;if(d&&formed(d.level))s.draft={level:{n:d.level.n,mask:d.level.mask,obstacles:d.level.obstacles,colors:d.level.colors,moves:d.level.moves,seed:d.level.seed,goals:d.level.goals,face:d.level.face,title:d.level.title},auto:d.auto===true,from:readLevel(d.from)?d.from:null};
 s.told=x.told===true;s.won={own:x.won?.own===true,friend:x.won?.friend===true};
 return s;
}
export function openShelf(store=globalThis.localStorage){
 let data;try{data=clean(JSON.parse(store.getItem(KEY)))}catch{data=fresh()}
 const keep=()=>{try{store.setItem(KEY,JSON.stringify(data));return true}catch{return false}};
 const better=(r,moves,seconds)=>{
  const m=Math.min(TURNS,Math.max(1,moves)),t=Math.min(TIME,Math.max(1,seconds)),news={moves:!r.m||m<r.m,time:!r.t||t<r.t,first:!r.m};
  r.m=Math.min(r.m||TURNS,m);r.t=Math.min(r.t||TIME,t);return news;
 };
 return {
  get data(){return data},keep,
  join(other){data=joinShelf(data,other);keep()},
  again(text){try{data=clean(JSON.parse(text))}catch{}},
  own:code=>data.own.find(r=>r.code===code),friend:code=>data.friends.find(r=>r.code===code),
  get full(){return data.own.length>=SHELF},
  // Puts a drawing on the shelf. One that nobody has beaten yet is replaced by its next try.
  put(code,from=null){
   if(this.own(code))return true;
   const old=data.own.findIndex(r=>r.code===from&&!r.m);
   if(old>=0)data.own[old]={code};else{if(this.full)return false;data.own.unshift({code})}
   keep();return true;
  },
  drop(code){data.own=data.own.filter(r=>r.code!==code);if(data.draft?.from===code)data.draft.from=null;keep()},
  // A friend's level, the newest first. The last ones stay, so that an answer can still be sent.
  meet(code,card){
   const r=this.friend(code)||{code};if(card)r.card=writeCard(card);
   data.friends=[r,...data.friends.filter(x=>x!==r)].slice(0,FRIENDS);keep();return r;
  },
  beat(code,mine,moves,seconds){
   const r=mine?this.own(code):this.friend(code);if(!r)return null;
   const news=better(r,moves,seconds),k=mine?'own':'friend';news.prize=!data.won[k];data.won[k]=true;keep();return {...r,...news};
  }
 };
}
// One shelf for the whole page. Another tab of the game may write to it too.
let one=null;
export function shelfHere(){
 if(!one){one=openShelf();globalThis.addEventListener?.('storage',e=>{if(e.key===KEY&&e.newValue)one.again(e.newValue)})}
 return one;
}
// Backup. The file is the save as ever, with one text in front: {"version":"makes1:...","fit":...,"version":2}.
// A name that comes twice counts as its last value in every browser, so a game that knows nothing of this
// reads the same save as before. Nothing else would pass: old versions refuse every unknown field.
const TAG='makes1:';
export function packShelf(raw,data){
 const rows=[...data.own.map(r=>['o',r.code,r.m||0,r.t||0]),...data.friends.map(r=>['f',r.code,r.m||0,r.t||0,r.card||''])].map(r=>r.join('.'));
 return rows.length?'{"version":"'+TAG+[+data.won.own+''+ +data.won.friend,...rows].join(' ')+'",'+raw.slice(1):raw;
}
export function unpackShelf(raw){
 const m=/^\s*\{"version":"makes1:([01][01])((?: [of]\.[\w-]+\.\d+\.\d+(?:\.[\w-]*)?){1,50})",/.exec(String(raw).slice(0,12000));if(!m)return null;
 const rows=m[2].trim().split(' ').map(r=>r.split('.')),row=r=>({code:r[1],m:+r[2],t:+r[3],card:r[4]});
 return clean({v:1,own:rows.filter(r=>r[0]==='o').map(row),friends:rows.filter(r=>r[0]==='f').map(row),won:{own:m[1][0]==='1',friend:m[1][1]==='1'},told:true});
}
// A loaded backup never takes a level away: both shelves together, the better result of each.
export function joinShelf(a,b){
 const mix=(x,y)=>[...new Map([...x,...y].map(r=>[r.code,r])).keys()].map(code=>{const p=x.find(r=>r.code===code),q=y.find(r=>r.code===code);return {...q,...p,...(p?.m&&q?.m?{m:Math.min(p.m,q.m),t:Math.min(p.t,q.t)}:{}),...(!p?.m&&q?.m?{m:q.m,t:q.t}:{})}});
 return clean({...a,own:mix(a.own,b.own),friends:mix(a.friends,b.friends),won:{own:a.won.own||b.won.own,friend:a.won.friend||b.won.friend}});
}

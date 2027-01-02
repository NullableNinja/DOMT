// A game is the board it began with and what the player did. Nothing else is needed: every random number
// comes from s.rng, which is part of the board. This file turns a game into a short text and back, and
// plays it again. It knows nothing about the page or the save. The text is described in docs/playback.md.
import {makeLevel,move,shuffleBoard,extendBoard,finale} from './engine.mjs';
import {bonusBoard} from './bonus.mjs';
import {paydayBoard,afterPaydayMove} from './payday.mjs';
import {OPENING,pipJoins} from './opening-bonus.mjs';
import {onDuty,skillOf,useSkill,chargeUp} from './crew.mjs';
import {MOVE_PACK} from './spend.mjs';

const copy=x=>JSON.parse(JSON.stringify(x));
/* ---- What counts as the same board ---- */
// Coins, clues and gold are keepsakes that ride along. They never change how a board plays (see KEEP in
// millroom.mjs), and they depend on the save, so a recording leaves them out. So do prizes and notes.
const RIDES=['coin','clue','gilded'],NOTES=['purse','clues','rewarded','reward','introduced','winBonus','personalBest','history','demoMove',
 'events','changedHazards','lostStreak','lostCaught','brought','cocoa','headStart','streakStart','assisted','attempts','pass','followUp','masteryCount','first','gift','medals','unlocked','equipment','cup','told','masteryAward','stampBonus','streakGift','fromGame'];
export function core(s){
 const b=copy(s);for(const k of NOTES)delete b[k];
 for(const t of b.tiles)if(t)for(const k of RIDES)delete t[k];
 return b;
}
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
// Short enough to send, long enough to notice any change: 32 bits over everything that decides the game.
export function printOf(s){
 const text=JSON.stringify(sorted(core(s)));let h=0x811c9dc5;
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
 h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;
 return (h>>>0).toString(36);
}

/* ---- One action ---- */
// {k:'swap',a,b} a tap is a swap with itself · {k:'tool',id,a} · {k:'skill',a} · {k:'fold',id,a,b}
// {k:'shuffle'} · {k:'more'} five moves bought in time · {k:'on',party} five moves after the last one
const ordinary=s=>!s.testId&&!s.payday&&!s.bonus&&!s.shift&&!s.lesson&&!s.combinationDemo;
// The same things app.mjs does to a board around a move, in the same order. Returns null for an action that
// this board does not allow. `frames` are there to be shown.
export function act(s,x,{record=false}={}){
 if(x.k==='shuffle'){const r=shuffleBoard(s);return r.valid?{state:r.state,frames:[],permutation:r.permutation}:null}
 if(x.k==='more'||x.k==='on'){
  if(x.k==='more'?s.status!=='playing':s.status!=='lost')return null;
  const next=x.k==='on'?extendBoard(s):copy(s);
  if(x.k==='more')next.moves+=MOVE_PACK;
  if(!x.free)next.boughtMoves=(next.boughtMoves||0)+MOVE_PACK;
  if(x.party)next.superConfetti=true;else if(x.k==='on')delete next.superConfetti;
  return {state:next,frames:[]};
 }
 const skill=x.k==='skill',tool=skill?skillOf(s).tool:x.k==='tool'?x.id:null,fold=x.k==='fold'?x.id:false,b=x.b??x.a;
 const r=move(s,x.a,b,{booster:tool,book:fold,record,measure:!record});if(!r.valid)return null;
 const next=r.state;
 if(s.payday)afterPaydayMove(s,next,r.frames,x.a,b);
 const pip=pipJoins(next);
 if(pip&&record)r.frames.push({kind:'mechanic',indices:pip.spots,events:[],state:next});
 if(!s.payday){
  if(skill)useSkill(next);
  // A level counts what was cleared. A bonus stage or a friend's board also counts what a hazard touched.
  else if(!tool&&s.day==null)chargeUp(next,r.frames.reduce((n,f)=>n+(f.kind==='clear'||s.bonus||!s.once?f.indices?.length||0:0),0));
 }
 if(next.status==='won'&&(ordinary(next)||next.bonus===OPENING)&&!next.concept){
  const show=finale(next);if(show){next.spare={moves:show.moves,bonus:show.bonus};next.score=show.score}
 }
 return {state:next,frames:r.frames};
}

/* ---- Text ---- */
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',CELLS=81;
const two=n=>AB[n>>6]+AB[n&63],un=t=>{const a=AB.indexOf(t[0]),b=AB.indexOf(t[1]);return t.length===2&&a>=0&&b>=0?a*64+b:NaN};
// Kinds of action. Add new ones at the end: old recordings hold these numbers.
const TOOLS=['cut','cross','prism'],FOLD_IDS=['book','copy','tear','accordion','fusion'];
const WAYS=n=>[0,1,n,-1,-n];                    // 0-4 tap, right, down, left, up
const TOOL=5,SKILL=8,FOLD=9,OTHER=20;            // 5-7 tools, 8 skill, 9-13 folds
const OTHERS=[{k:'shuffle'},{k:'more'},{k:'on'},{k:'on',party:true},{k:'on',free:true}];
export function packActions(list,n){
 return list.map(x=>{
  if(x.k==='swap'){const way=x.a===x.b?0:WAYS(n).indexOf(x.b-x.a);if(way<0)throw Error('Not a swipe');return two(way*CELLS+x.a)}
  if(x.k==='tool')return two((TOOL+TOOLS.indexOf(x.id))*CELLS+x.a);
  if(x.k==='skill')return two(SKILL*CELLS+x.a);
  if(x.k==='fold')return two((FOLD+FOLD_IDS.indexOf(x.id))*CELLS+x.a)+two(x.b);
  return two(OTHER*CELLS+OTHERS.findIndex(o=>o.k===x.k&&!!o.party===!!x.party&&!!o.free===!!x.free));
 }).join('');
}
export function unpackActions(text,n){
 const list=[];if(text.length%2)return null;
 for(let i=0;i<text.length;i+=2){
  const v=un(text.slice(i,i+2)),kind=Math.floor(v/CELLS),a=v%CELLS;
  if(!(v>=0))return null;
  if(kind===OTHER){if(!OTHERS[a])return null;list.push({...OTHERS[a]});continue}
  if(a>=n*n)return null;
  if(kind<TOOL)list.push({k:'swap',a,b:a+WAYS(n)[kind]});
  else if(kind<SKILL)list.push({k:'tool',id:TOOLS[kind-TOOL],a});
  else if(kind===SKILL)list.push({k:'skill',a});
  else if(FOLD_IDS[kind-FOLD]){i+=2;const b=un(text.slice(i,i+2));if(!(b<n*n))return null;list.push({k:'fold',id:FOLD_IDS[kind-FOLD],a,b})}
  else return null;
 }
 return list;
}
// Which board it was: L level.variant.partner · D a Today's File or a friend's link · B bonus stage · P Payday
function dealt(base){
 const m=/^([LDBP])(\d{1,8})(?:\.(\d{1,10}))?(?:\.(\d{1,2}))?$/.exec(base);if(!m)return null;
 const [,kind,n,variant=0,mate=0]=m;
 if(kind==='B')return bonusBoard(+n);if(kind==='P')return paydayBoard(+n);
 const b=makeLevel(+n,+variant);
 return kind==='L'?onDuty(b,+mate):Object.assign(b,{partner:0,charge:0,uses:0});
}
const baseOf=s=>s.payday?'P'+s.payday:s.bonus?'B'+s.bonus:(s.once?'L':'D')+s.level+'.'+s.variant+(s.once?'.'+(s.partner||0):'');
export const levelOfBase=base=>{const m=/^([LDBP])(\d+)/.exec(base)||[];return m[1]==='L'||m[1]==='D'?+m[2]:m[1]?+m[2]===OPENING?1:+m[2]*10:0};
const b64=t=>btoa(unescape(encodeURIComponent(t))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''),from64=t=>decodeURIComponent(escape(atob(t.replaceAll('-','+').replaceAll('_','/'))));
const P=['row','col','plane','bomb','prism','kite','stamp','fan','crane','dragon'],NUM={m:'moves',i:'initialMoves',c:'charge',b:'chargeBonus',d:'day'};
// What was different from the board as it is dealt: moves, a power brought along, charge. Anything that has no
// short form goes in whole, as [name, value] pairs, and a name that is gone as [name].
function patchOf(from,to){
 const out=[],a=core(from),b=core(to);
 for(const [k,f] of Object.entries(NUM))if(a[f]!==b[f]&&Number.isInteger(b[f])){if(f==='initialMoves'&&b[f]===b.moves)continue;out.push(k+b[f])}
 if(b.superConfetti===true&&!a.superConfetti)out.push('s');
 a.tiles.forEach((t,i)=>{const u=b.tiles[i];if(t&&u&&t.p!==u.p&&t.c===u.c&&P.includes(u.p))out.push('t'+i+'x'+P.indexOf(u.p))});
 const made=patched(from,out.join('~')),c=core(made),rest=[];
 for(const k of new Set([...Object.keys(c),...Object.keys(b)]))if(JSON.stringify(sorted(c[k]))!==JSON.stringify(sorted(b[k])))rest.push(k in b?[k,b[k]]:[k]);
 if(rest.length)out.push('j'+b64(JSON.stringify(rest)));
 return out.join('~');
}
function patched(from,patch){
 const s=core(from);
 for(const part of patch?patch.split('~'):[]){
  const k=part[0],v=part.slice(1);
  if(NUM[k]){s[NUM[k]]=+v;if(k==='m')s.initialMoves=+v}
  else if(k==='s')s.superConfetti=true;
  else if(k==='t'){const [i,p]=v.split('x').map(Number);if(!s.tiles[i]||!P[p])throw Error('No such piece');s.tiles[i].p=P[p]}
  else if(k==='j')for(const [name,...value] of JSON.parse(from64(v))){if(['__proto__','constructor','prototype'].includes(name))throw Error('Odd name');if(value.length)s[name]=value[0];else delete s[name]}
  else throw Error('Unknown part');
 }
 if(s.payday)s.history=[];
 return s;
}
export const FORMAT='g1',LONGEST=2400;
// The head of a recording, made before the first action. Put the actions and the last print behind it.
export function headOf(start,version){
 const base=baseOf(start),from=dealt(base);
 return [FORMAT,version.replaceAll(/[^\w.-]/g,''),base,patchOf(from,start),printOf(start)].join('!');
}
export const textOf=(head,actions,end)=>head+'!'+actions+'!'+end;
// Only reads. Anything odd is null.
export function readGame(text){
 if(typeof text!=='string'||text.length>LONGEST)return null;
 const [form,version,base,patch,start,actions,end,more]=text.split('!');
 if(form!==FORMAT||end===undefined||more!==undefined||!/^[LDBP][\d.]+$/.test(base)||!/^[a-z0-9]{1,7}$/.test(start)||!/^[a-z0-9]{0,7}$/.test(end))return null;
 return {version,base,patch,start,actions,end};
}
// Plays it all again. Gives every board on the way, or why it cannot: 'odd' for a text that is no game,
// 'changed' when this version deals or plays it differently.
export function replay(text){
 const g=readGame(text);if(!g)return {ok:false,why:'odd'};
 try{
  const start=patched(dealt(g.base),g.patch);
  if(printOf(start)!==g.start)return {ok:false,why:'changed',game:g};
  const actions=unpackActions(g.actions,start.n);if(!actions)return {ok:false,why:'odd'};
  const states=[start];
  for(const x of actions){const r=act(states.at(-1),x);if(!r)return {ok:false,why:'changed',game:g};states.push(r.state)}
  if(g.end&&printOf(states.at(-1))!==g.end)return {ok:false,why:'changed',game:g};
  return {ok:true,game:g,actions,states};
 }catch{return {ok:false,why:'odd'}}
}

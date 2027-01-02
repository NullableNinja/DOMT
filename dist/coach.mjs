// Pip looks at a finished game and finds the moments that mattered. Nothing here is certain, and nothing here
// says it is: from a board, a careful player (play-policy.mjs) plays on many times with other pieces falling in,
// and the share of those games that is won is the chance at that board. Two moves are compared the same way, from
// the board before the refill, so that luck nobody could see never counts as a mistake.
//   const c=createCoach(game); while(!c.step());  one small piece of work at a time, for idle moments
import {move,legalMoves,POWERS,COLORS} from './engine.mjs';
import {policy,readBoard,valueOf} from './play-policy.mjs';
import {manyOf} from './objectives.mjs';
import {act} from './replay.mjs';
import {OPENING} from './opening-bonus.mjs';

export const TIPS=3,LINE=16,PROBE=12,PROOF=120;
// How much better a move must do in the proof before Pip says anything: twice the noise, and worth telling.
// A move with a reason that can be seen is worth telling a little sooner than one without.
export const MARGIN=.1,BLIND=.13;
const mix=(a,b)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+0x7f4a7c15,0xc2b2ae35);h^=h>>>15;return h>>>0};
// Is the second number really bigger? A share can look certain in a few games, so it counts two more on each side.
const clear=(a,b,n,times,margin)=>{const p=(a+2)/(n+4),q=(b+2)/(n+4);return (b-a)/n>=margin&&b-a>=times*n*Math.sqrt((p*(1-p)+q*(1-q))/n)};
const same=(x,y)=>x.k===y.k&&(x.a===y.a&&x.b===y.b||x.a===y.b&&x.b===y.a);
// One game played on from this board, with other pieces to come. Gives true if it is won. It stops for breath
// after every move, so that a slow phone never holds up the picture.
export function* playOn(s,seed,first=null){
 let b=JSON.parse(JSON.stringify(s));b.rng=mix(seed,0x51ed27);
 if(first){const r=act(b,first);if(!r)return false;b=r.state;yield}
 const p=policy(mix(seed,77));
 for(let k=0;b.status==='playing'&&k<120;k++){
  const m=p.choose(b),r=move(b,m.a,m.b,{record:false,inPlace:true});if(!r.valid)return false;b=r.state;yield;
 }
 return b.status==='won';
}
const turn=(s,x)=>x.k==='swap'&&s.status==='playing'&&!s.payday&&!s.opening;
// What else could have been done here: the moves that do most for the goals, and what a careful player likes the
// look of. The same thoughts as a hint, one move at a time.
export function* others(s,x){
 const all=legalMoves(s),info=readBoard(s,true),worth=[],hp=b=>b.obstacles.reduce((n,o)=>n+(o?.type==='permit'?o.hp*15:o?.goal?o.hp:0),0);
 for(const m of all){
  const r=move(s,m.a,m.b,{record:false});yield;if(!r.valid)continue;const b=r.state;
  worth.push({m,v:(b.status==='won'?1e5:0)+(s.bossHP-b.bossHP)*6+(hp(s)-hp(b))*12+b.tiles.filter(t=>t?.p).length*4+s.goals.reduce((n,g,k)=>n+(b.goals[k].done-g.done)*(g.kind==='obstacles'?45:g.kind==='concept'?5000:20),0)});
 }
 const list=worth.sort((a,b)=>b.v-a.v).slice(0,3).map(y=>y.m);
 list.push(...all.map(m=>({m,v:valueOf(s,m,info,'fair')})).sort((a,b)=>b.v-a.v).slice(0,2).map(y=>y.m));
 const out=[];for(const {a,b} of list){const y={k:'swap',a,b};if(!same(x,y)&&!out.some(z=>same(z,y)))out.push(y)}
 return out.slice(0,4);
}

/* ---- Words ---- */
const WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],words=t=>t.replace(/^\d+/,n=>WORDS[n]||n);
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
// What is said when nothing can be seen.
const NO_REASON='worked out better when I tried it.';
const most=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,2);
// What a move does before anything new falls in. Only that was there to be seen.
export function effectOf(s,x){
 const r=act(s,x,{record:true});if(!r)return null;
 const upTo=r.frames.findIndex(f=>f.kind==='fall'),seen=(upTo<0?r.frames:r.frames.slice(0,upTo)).filter(f=>f.kind==='clear'),end=seen.at(-1)?.state;
 if(!end)return null;
 const p=s.tiles[x.a]?.p,q=x.b===undefined||x.a===x.b?null:s.tiles[x.b]?.p;
 return {...gains(s,end),power:p&&q?'both':p||q||'',made:seen.flatMap(f=>f.created||[]).map(i=>end.tiles[i]?.p).find(Boolean)||'',foiled:r.frames.some(f=>f.foiled),
  marks:held(end)-held(s),kept:end.tiles.flatMap(t=>t?.p?[t.p]:[])};
}
// How many of the boss's marks are covered.
const held=s=>(s.aims||[]).filter(a=>a.blocked).length;
// The difference between two boards, as far as the goals go.
const some=(n,one,more=one+'s')=>words(n+' '+(n===1?one:more));
const OTHER={seams:n=>'cut '+some(n,'stitch','stitches'),restore:n=>'mended '+some(n,'space'),cargo:n=>'delivered '+some(n,'parcel'),unfold:()=>'opened the gate',concept:()=>'moved the goal along'};
function gains(s,end){
 const broke={},hit={};
 s.obstacles.forEach((o,i)=>{if(!o?.goal&&o?.type!=='permit')return;const now=end.obstacles[i];if(!now)broke[o.type]=(broke[o.type]||0)+1;else if(now.type===o.type&&now.hp<o.hp)hit[o.type]=(hit[o.type]||0)+1});
 const colors=s.goals.flatMap((g,k)=>g.kind==='color'&&end.goals[k].done>g.done&&g.done<g.total?[[g.c,Math.min(g.total,end.goals[k].done)-g.done]]:[]);
 const other=s.goals.flatMap((g,k)=>OTHER[g.kind]&&end.goals[k].done>g.done&&g.done<g.total?[OTHER[g.kind](Math.min(g.total,end.goals[k].done)-g.done)]:[]);
 return {broke,hit,colors,other,damage:s.boss===null?0:s.bossHP-Math.max(0,end.bossHP),
  wins:s.boss===null?end.goals.length>0&&end.goals.every(g=>g.done>=g.total):end.bossHP<=0};
}
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0),pieces=e=>e.colors.reduce((n,[,k])=>n+k,0);
const broken=o=>'taken '+list(most(o).map(([t,n])=>words(manyOf(t,n)))),picked=c=>'collected '+list(c.slice(0,2).map(([c,n])=>words(n+' '+COLORS[c]+' piece'+(n===1?'':'s'))));
// Only what this move does better than the one that was played is a reason to name it.
export function sayOf(s,x,played=null){
 const e=effectOf(s,x),was=played&&effectOf(s,played)||{broke:{},hit:{},colors:[],other:[],damage:0,marks:0,kept:[],power:''},plain=NO_REASON;
 if(!e)return 'Here! This move '+plain;
 const who=e.power==='both'?'These two powers together':e.power?'This '+POWERS[e.power]:'This swap';
 if(e.wins)return 'Here! '+who+' would have finished it.';
 const did=[];
 if(e.foiled&&!was.foiled)did.push('blocked the strike');
 else if(e.marks>was.marks)did.push('blocked a mark');
 if(e.damage>was.damage+2)did.push('hit the boss for '+e.damage);
 if(sum(e.broke)>sum(was.broke))did.push(broken(e.broke));
 else if(sum(e.hit)>sum(was.hit))did.push('weakened '+list(most(e.hit).map(([t,n])=>words(manyOf(t,n)))));
 if(e.other.length>was.other.length)did.push(e.other[0]);
 if(!did.length&&pieces(e)>pieces(was))did.push(picked(e.colors));
 if(e.made&&!was.made&&did.length<2)did.push('folded a '+POWERS[e.made]);
 // What was spent and did not need to be.
 const spent=was.power&&was.power!=='both'&&!e.power&&e.kept.includes(was.power);
 if(!did.length&&spent)return 'Here! This swap would have saved your '+POWERS[was.power]+' for later.';
 return did.length?'Here! '+who+' would have '+list(did.slice(0,2))+'.':'Here! '+who+' '+plain;
}
// Some moves are good for what comes after. Then the board shows it: the same pieces that fell in this game would
// have fallen here. Only if that really did more than what was played, or there is nothing to look at.
export function followOf(s,x,next){
 const r=act(s,x);if(!r||share(s,r.state)<=share(s,next)+.005)return null;
 const t=didText(s,r.state);return 'See? It '+t[0].toLowerCase()+t.slice(1)+'.';
}
// The same numbers, said as they are.
export const triedText=t=>'Out of '+t.n+' tries, yours won '+t.yours+', this '+t.better+'.';

/* ---- Counting ---- */
// The share of the whole job one move did. A fact, not a guess.
function share(s,next){
 if(s.boss!==null)return Math.max(0,s.bossHP-Math.max(0,next.bossHP))/s.maxHP;
 const all=s.goals.filter(g=>g.total>0);
 return all.reduce((n,g,k)=>n+(Math.min(g.total,next.goals[s.goals.indexOf(g)].done)-Math.min(g.total,g.done))/g.total,0)/Math.max(1,all.length);
}
function didText(s,next){
 const e=gains(s,next);
 if(s.payday)return 'Collected '+some(next.loot-s.loot,'coin');
 if(e.damage)return 'Hit the boss for '+e.damage;
 if(sum(e.broke)){const t=broken(e.broke);return 'Took'+t.slice(5)}
 if(e.colors.length){const t=picked(e.colors);return t[0].toUpperCase()+t.slice(1)}
 if(e.other.length)return e.other[0][0].toUpperCase()+e.other[0].slice(1);
 return 'Moved the goal along';
}

// The line ends at the move after which it stayed on the floor: from there on the game was decided, and a flat line
// tells nobody anything. Counted in moves, like everything else on that card. null when it runs to the last move.
export const FLOOR=.05;
export function lineEnd(chance){
 const last=chance.length-1,end=chance.map(v=>v>=FLOOR).lastIndexOf(true)+1;
 return end>1&&last-end>=2?end:null;
}
// The moves that helped most, in the order they were played. Only as far as the line goes, so that the card tells one
// story. There is always something that went well, if only a big clear.
export function helpedMost(did,end=null){
 const inside=end===null?did:did.filter(x=>x.at<end),from=inside.length?inside:did;
 const best=from.filter(x=>x.share>0).sort((a,b)=>b.share-a.share).slice(0,3),big=[...from].sort((a,b)=>b.size-a.size)[0];
 if(!best.length&&big?.size)best.push({...big,say:'Cleared '+big.size+' pieces'});
 return best.sort((a,b)=>a.at-b.at);
}

/* ---- The work, in small pieces ---- */
export function createCoach(game,{seed=0x2f6e2b1,line=LINE,probe=PROBE,proof=PROOF,tips=TIPS}={}){
 const {actions,states}=game;
 const c={chance:null,tips:[],count:null,did:null,done:false,games:0,part:0,step:null},raw=[];
 const near=i=>{
  const s=states[i];if(s.status!=='playing')return s.status==='won'?1:0;
  // Between two boards that were tried, and a little of the neighbors: a line, not a saw.
  const pts=raw.filter(r=>Math.abs(r.i-i)<=2).map(r=>[r.v,1/(1+Math.abs(r.i-i))**2]);
  return pts.reduce((n,[v,w])=>n+v*w,0)/pts.reduce((n,[,w])=>n+w,0);
 };
 function* work(){
  const end=states.at(-1);
  const facts=function*(){
  // What certainly happened.
  const did=[];let made=0;
  for(const [i,x] of actions.entries()){
   const r=act(states[i],x,{record:true});yield;if(!r)continue;
   for(const f of r.frames)made+=(f.created||[]).filter(j=>f.state?.tiles[j]?.p).length;
   if(['swap','tool','skill','fold'].includes(x.k))did.push({at:i,share:share(states[i],states[i+1]),size:r.frames.reduce((n,f)=>n+(f.kind==='clear'?f.indices.length:0),0),say:didText(states[i],states[i+1])});
  }
  c.count={made,left:end.tiles.filter(t=>t?.p).length,won:end.status==='won'};
  c.did=did;yield;
  };
  // A Payday and Pip's first bonus stage can not be lost, so there is nothing to work out.
  if(end.payday||end.bonus===OPENING){yield* facts();c.sure=true;c.done=true;return}
  // The line, roughly: half the games at every second board. That is enough to know where to look, and the tips
  // should be there while the game is still being watched. The rest of the line comes last.
  const open=states.flatMap((s,i)=>s.status==='playing'?[i]:[]),rough=line>>1;
  const draw=function*(list,from,to){
   for(const i of list){
    let n=0;for(let j=from;j<to;j++){n+=yield* playOn(states[i],mix(seed+j,i));c.games++}
    const r=raw.find(r=>r.i===i);if(r){r.won+=n;r.n+=to-from;r.v=r.won/r.n}else raw.push({i,won:n,n:to-from,v:n/(to-from)});
   }
   c.chance=states.map((_,i)=>near(i));
  };
  const some=open.filter((i,k)=>k%2===0||k===open.length-1);
  yield* draw(some,0,rough);yield* facts();
  // The moments where something else might have done better, the biggest drops first.
  const ch=c.chance,drop=i=>ch[i]-ch[i+1],at=actions.flatMap((x,i)=>turn(states[i],x)&&ch[i]>=.08&&ch[i+1]<.97?[i]:[]).sort((i,j)=>drop(j)-drop(i)).slice(0,10),blind=[];
  // Plays both moves again with pieces nobody has looked at: the best of a few tries is often just luck.
  const prove=function*(i,x,margin){
   let yours=0,better=0,n=0;
   while(n<proof){
    const s=mix(seed+50021+n,i);yours+=yield* playOn(states[i],s,actions[i]);better+=yield* playOn(states[i],s,x);n++;c.games+=2;
    // No need to go on with what will not be told.
    if(n===proof/3&&better-yours<n*.05)return null;
    // And none to go on with what is plain already. Sooner means surer: more than three times the noise.
    if(n%10===0&&n>=30&&n<proof&&clear(yours,better,n,3.3,margin))break;
   }
   return clear(yours,better,n,n===proof?2:3.3,margin)?{at:i,x,yours,better,n}:null;
  };
  // Two tips about one moment would be nagging.
  const tell=t=>{c.tips.push(t);c.tips.sort((a,b)=>a.at-b.at)},taken=i=>c.tips.some(t=>Math.abs(t.at-i)<2);
  for(const [done,i] of at.entries()){
   if(c.tips.length>=tips)break;
   c.part=.2+.7*done/at.length;if(taken(i))continue;
   const tries=[];for(const x of yield* others(states[i],actions[i])){tries.push({x,say:sayOf(states[i],x,actions[i])});yield}
   const rate=function*(x){let n=0;for(let k=0;k<probe;k++){n+=yield* playOn(states[i],mix(seed+901+k,i),x);c.games++}return n/probe};
   const mine=yield* rate(actions[i]);for(const y of tries)y.v=yield* rate(y.x);
   tries.sort((a,b)=>b.v-a.v);
   // A move that shows why it is better comes first, even if another one did a little better still.
   const seen=tries.find(y=>!y.say.includes(NO_REASON)&&y.v-mine>=.08),best=tries[0];
   const t=seen&&(yield* prove(i,seen.x,MARGIN));
   if(t)tell({...t,say:seen.say,then:followOf(states[i],seen.x,states[i+1])});
   else if(best&&best!==seen&&best.v-mine>=.12&&best.say.includes(NO_REASON))blind.push({i,...best,gain:best.v-mine});
  }
  // Nothing of that kind in the whole game: then one without, and the board shows what follows.
  blind.sort((a,b)=>b.gain-a.gain);
  for(const {i,x,say} of blind.slice(0,4)){
   if(c.tips.length)break;
   const t=yield* prove(i,x,BLIND);if(!t)continue;
   const then=followOf(states[i],x,states[i+1]);
   tell({...t,say:then?say.replace('Here! This','Watch what happens with this').replace('Here! These','Watch what happens with these').replace(' '+NO_REASON,'!'):say,then});
  }
  yield* draw(some,rough,line);if(open.length<=18)yield* draw(open.filter(i=>!some.includes(i)),0,line);
  c.part=1;c.done=true;
 }
 const run=work();
 c.step=()=>{if(!c.done)run.next();return c.done};
 return c;
}

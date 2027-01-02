import {BOSSES} from './office.mjs';
import {bossPlan} from './curriculum.mjs';
import {beatOf,throwsOf,marksOf} from './big-bosses.mjs';
// Where each boss aims, and the words for it. Pure: the engine owns the rules.
//
// One move before a strike the boss marks its target spaces. Clearing a piece on a marked space
// blocks that hit and hurts the boss. Every boss follows that one rule. Only WHERE they aim differs.
//
// Nothing here draws from the board's random stream. A choice between equal targets comes from the
// level and the turn, so refills stay the same and a saved board always shows the same marks.
// `worth` is the share of full health one blocked hit takes. Marks that one match can cover are worth
// less each than marks that sit far apart.
export const STYLES={
 near:{says:'at spaces side by side',worth:.05},
 row:{says:'along one row',worth:.045},
 column:{says:'down one column',worth:.04},
 corners:{says:'for the corners',worth:.06},
 opposite:{says:'for two opposite corners',worth:.06},
 inner:{says:'for two opposite corners',worth:.12},
 color:{says:'for the color you have most of',worth:.045},
 powers:{says:'for your power-ups',worth:.065},
 diagonal:{says:'in a slanted line',worth:.065}
};
// By figure, so a boss who returns under another title aims the same way. The pronouns are the
// ones the stories use. Pep and Dusty never get one there.
const he=['him','his','he'],she=['her','her','she'],it=['it','its','it'],they=['them','their','they'];
const BOSS={
 24:['diagonal',he],1:['near',he],2:['row',he],3:['column',he],4:['powers',he],6:['near',he],7:['color',she],8:['column',he],
 9:['corners',he],10:['color',they],12:['powers',she],14:['corners',they],15:['column',he],16:['row',he],18:['column',it],
 19:['row',he],20:['corners',he],21:['near',he],23:['powers',he]
};
export const styleOf=sprite=>BOSS[sprite]?.[0]||'near';
// How this fight's next strike aims. The big bosses have ways of their own.
export const styleFor=s=>marksOf(s)||styleOf(BOSSES[s.boss]?.sprite);
export const wordsFor=sprite=>{const [them,their,name]=BOSS[sprite]?.[1]||they;return {them,their,they:name}};
// What lands, in the plural and for one.
const ITEM={crate:['crates','crate'],slime:['slime','slime'],ink:['ink','ink'],glue:['glue','glue'],ribbon:['ribbons','ribbon'],wax:['wax','wax'],
 bubble:['bubble wrap','bubble wrap'],staple:['staples','staple'],scorch:['embers','ember'],frost:['frost','frost'],tape:['red tape','tape'],
 paperwork:['paperwork','paperwork'],blackout:['black bars','black bar'],overtime:['overtime','overtime']};
export const itemName=(type,one=false)=>ITEM[type]?.[one?1:0]||'strikes';

// How much one blocked hit hurts. It grows with the boss, so blocking matters as much at 3,000 as at 10.
export const blockDamage=s=>Math.max(5,Math.round(s.maxHP*STYLES[styleFor(s)].worth));
export const openMarks=s=>(s.aims||[]).filter(a=>!a.blocked);

// Spaces a plain swap can clear right now, plus power-ups, which clear with a tap.
export function reachable(s,moves){
 const {n,tiles:t}=s,hits=new Set();
 const run=(i,c,skip)=>{
  const eq=j=>j!==skip&&s.mask[j]&&t[j]?.c===c&&t[j].p!=='prism',x=i%n;
  let l=i,r=i,u=i,d=i;
  while(l%n&&eq(l-1))l--;
  while(r%n<n-1&&eq(r+1))r++;
  while(u>=n&&eq(u-n))u-=n;
  while(d+n<t.length&&eq(d+n))d+=n;
  if(r-l>=2)for(let j=l;j<=r;j++)hits.add(j);
  if(d-u>=2*n)for(let j=u;j<=d;j+=n)hits.add(j);
  for(const h of [1,-1])if((h>0?x<n-1:x>0)&&eq(i+h))for(const v of [n,-n])if(eq(i+v)&&eq(i+h+v))for(const j of [i,i+h,i+v,i+h+v])hits.add(j);
 };
 for(const {a,b} of moves){
  if(a===b||t[a].p||t[b].p){if(t[a].p)hits.add(a);if(t[b].p)hits.add(b);continue}
  run(a,t[b].c,b);run(b,t[a].c,a);
 }
 return hits;
}
// Up to `count` spaces in this boss's style. `free` can be hit and `open` can be cleared this move.
// Every set of marks has at least one the player can answer, unless nothing on the board can be.
export function chooseMarks(s,style,count,free,open,line=0){
 if(!free.length||count<1)return [];
 const {n}=s,row=i=>Math.floor(i/n),col=i=>i%n,gap=(a,b)=>Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b));
 let h=(Math.imul(s.level,0x9e3779b1)^Math.imul(s.turn+1,0x85ebca6b)^Math.imul((s.variant||0)+1,0xc2b2ae35))>>>0;
 h=Math.imul(h^(h>>>15),0x2c1b3c6d)>>>0;h=(h^(h>>>13))>>>0;
 const turn=list=>{const k=h%list.length;return [...list.slice(k),...list.slice(0,k)]};
 const can=i=>open.has(i)?0:1,easy=free.filter(i=>open.has(i));
 // A tidy group around one space the player can reach.
 const around=(list,far)=>{const first=turn(list.some(i=>open.has(i))?list.filter(i=>open.has(i)):list)[0];return list.slice().sort((a,b)=>far(a,first)-far(b,first)||can(a)-can(b)||a-b).slice(0,count)};
 const everywhere=()=>around(free,gap);
 if(style==='row'||style==='column'){
  const at=style==='row'?row:col,lines=Array.from({length:n},(_,k)=>free.filter(i=>at(i)===k)).filter(l=>l.length>=count);
  const good=lines.filter(l=>l.some(i=>open.has(i)));
  return lines.length?around(turn(good.length?good:lines)[0],gap):everywhere();
 }
 if(style==='corners'||style==='opposite'||style==='inner'){
  // `inner`: a step away from the edge both ways, where a match is easier to find.
  const step=style==='inner'?1:0;
  const rows=free.map(row),cols=free.map(col),ends=[[Math.min(...rows),Math.min(...cols)],[Math.max(...rows),Math.max(...cols)],[Math.min(...rows),Math.max(...cols)],[Math.max(...rows),Math.min(...cols)]];
  const picked=[];
  // Opposite corners first. Each takes its nearest space, or one within a step that can be answered.
  const spots=ends.map(([r,c])=>{
   const off=i=>Math.abs(Math.abs(row(i)-r)-step)+Math.abs(Math.abs(col(i)-c)-step),least=Math.min(...free.map(off));
   return free.filter(i=>off(i)<=least+2).sort((a,b)=>can(a)-can(b)||off(a)-off(b)||a-b);
  });
  const easier=(a,b)=>can(spots[a][0])-can(spots[b][0]),pairs=turn([[0,1],[2,3]]).sort((a,b)=>Math.min(...a.map(k=>can(spots[k][0])))-Math.min(...b.map(k=>can(spots[k][0]))));
  const order=style!=='corners'?pairs.flat():turn([0,1,2,3]).sort(easier);
  for(const k of order){const i=spots[k].find(i=>!picked.includes(i));if(i!=null&&picked.length<count)picked.push(i)}
  // Nothing near a corner can be answered. The last mark moves to the nearest space that can.
  if(easy.length&&picked.length&&!picked.some(i=>open.has(i))){const last=picked.pop();picked.push(easy.slice().sort((a,b)=>gap(a,last)-gap(b,last)||a-b)[0])}
  return picked;
 }
 if(style==='diagonal'){
  // He works across the sheet one diagonal at a time, and skips any that is nearly full.
  const sums=[...new Set(s.mask.flatMap((ok,i)=>ok?[row(i)+col(i)]:[]))].filter(d=>s.mask.filter((ok,i)=>ok&&row(i)+col(i)===d).length>=4).sort((a,b)=>a-b);
  for(let k=0;k<sums.length;k++){
   const list=free.filter(i=>row(i)+col(i)===sums[(line+(sums.length>>1)+k)%sums.length]);
   if(list.length>=count&&(list.some(i=>open.has(i))||!easy.length))return around(list,gap);
  }
  return everywhere();
 }
 if(style==='color'||style==='powers'){
  // One power-up and the pieces around it. Without one on the board, the fullest color will do.
  // Crates cannot land on a power-up, so those box it in.
  const powers=style==='powers'?s.tiles.flatMap((t,i)=>t?.p?[i]:[]):[];
  if(powers.length){
   const p=turn(powers)[0],beside=free.filter(i=>i!==p&&!s.tiles[i].p).sort((a,b)=>gap(a,p)-gap(b,p)||can(a)-can(b)||a-b);
   const list=[...(free.includes(p)?[p]:[]),...beside].slice(0,count);
   if(list.some(i=>open.has(i))||!easy.length)return list;
  }
  const plain=free.filter(i=>!s.tiles[i].p),amount=c=>plain.filter(i=>s.tiles[i].c===c).length;
  // The fullest color with a piece the player can clear this move.
  const clear=c=>plain.some(i=>s.tiles[i].c===c&&open.has(i))?0:1;
  const colors=[...new Set(plain.map(i=>s.tiles[i].c))].sort((a,b)=>clear(a)-clear(b)||amount(b)-amount(a)||a-b);
  const list=colors.flatMap(c=>{const same=plain.filter(i=>s.tiles[i].c===c);return same.length?turn(same).sort((a,b)=>can(a)-can(b)):[]});
  return list.slice(0,count);
 }
 return everywhere();
}
// Marks in a saved game: at most three different open spaces, with what this boss really throws, and
// only on the move before a strike.
export function validAims(b){
 const a=b.aims;if(!Array.isArray(a)||a.length>(throwsOf(b)?.length??(b.phase===2?3:2)))return false;
 if(!a.length)return true;
 const period=beatOf(b),boss=BOSSES[b.boss],{hazard,late}=bossPlan(b.boss,b.finale,b.tactic),kinds=throwsOf(b)||(boss.rival?['tape']:b.phase===2?[hazard,late]:[hazard]);
 return b.bossHP>0&&(b.turn-(b.phaseTurn||0))%period===period-1&&new Set(a.map(x=>x?.i)).size===a.length&&a.every(x=>
  x!==null&&typeof x==='object'&&Object.keys(x).every(k=>['i','type','blocked'].includes(k))&&Number.isInteger(x.i)&&x.i>=0&&x.i<b.n*b.n&&b.mask[x.i]===true&&
  kinds.includes(x.type)&&(!('blocked' in x)||x.blocked===true));
}

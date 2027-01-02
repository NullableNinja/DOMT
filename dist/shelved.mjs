// Boards from a later version of the game. A phone can go back to this version, or get a backup or a cloud copy
// from one that is ahead, and find a board in it with a rule, a shape or a mode nobody here has heard of.
// Such a board is never drawn or judged here. It lies in `save.shelved`, just as it was, by the name of its mode.
// The level is dealt again as this version knows it. When a version that knows the board opens the save, it is
// put back where it was, unless the player has moved on.
// A damaged board is something else: nothing in it is new, it is only wrong, and it is refused as ever.
import {isRushHour,isLaterPractice} from './from-later.mjs';
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const count=(x,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
const word=x=>typeof x==='string'&&/^[\w-]{1,40}$/.test(x)&&!(x in {}),NAME=/^[a-z][A-Za-z]{0,23}$/;
const MANY=12,LARGE=60000;
// What every board has had since the first one, whatever its rule. Enough to know it for a board.
export const isBoard=b=>plain(b)&&count(b.schema,2,99)&&count(b.level,1,1e9)&&count(b.n,3,20)&&count(b.moves,0,10000)&&count(b.score)&&count(b.turn)&&
 ['playing','won','lost'].includes(b.status)&&[b.tiles,b.obstacles,b.mask].every(x=>Array.isArray(x)&&x.length===b.n*b.n)&&b.mask.every(x=>typeof x==='boolean')&&
 b.tiles.every(t=>t===null||plain(t)&&count(t.c,-1,99)&&(t.p==null||word(t.p)))&&b.obstacles.every(o=>o===null||plain(o)&&word(o.type)&&count(o.hp,1,99))&&
 Array.isArray(b.goals)&&b.goals.length<=12&&b.goals.every(g=>plain(g)&&word(g.kind)&&count(g.total,1,1e6)&&count(g.done,0,g.total));
// Is there anything in it this version has no word for? `words` are its own, see WORDS in transfer.mjs.
export function isNews(b,w){
 const odd=(x,list)=>word(x)&&!(list instanceof Set?list.has(x):Object.hasOwn(list,x)),more=(x,list)=>plain(x)&&Object.keys(x).some(k=>NAME.test(k)&&!list.has(k));
 return b.schema>2||isRushHour(b)||more(b,w.board)||odd(b.shape,w.shapes)||odd(b.recipe,w.recipes)||b.tiles.some(t=>more(t,w.tile)||odd(t?.p,w.powers))||b.obstacles.some(o=>more(o,w.obstacle)||odd(o?.type,w.obstacles))||
  b.goals.some(g=>odd(g.kind,w.goals))||b.concept!=null&&(odd(b.concept.id,w.rules)||b.level>w.length&&w.beyond(b))||
  b.bonus>w.bonus||b.partner>=w.staff||b.boss>=w.bosses||odd(b.foldKind,w.folds)||plain(b.tactic)&&['hazard','late','twist'].every(k=>typeof b.tactic[k]==='string')&&(more(b.tactic,w.tactic)||['hazard','late'].some(k=>odd(b.tactic[k],w.obstacles))||odd(b.tactic.twist,w.twists))||plain(b.gravity)&&odd(b.gravity.dir,w.ways);
}
const small=b=>JSON.stringify(b).length<=LARGE;
export const validShelved=s=>!('shelved' in s)||plain(s.shelved)&&Object.keys(s.shelved).length<=MANY&&Object.entries(s.shelved).every(([k,b])=>NAME.test(k)&&isBoard(b)&&small(b));
// Runs over a save before it is used or checked. `modes`: where this version keeps boards. `keys`: everything
// else it knows. `fits(board,mode)`: true if this version can play it. `ready(board)`: false while the rules of its
// volume are still on their way, and nobody can say what is new.
export function shelve(s,{modes,keys,words,fits,ready}){
 if(!plain(s))return s;
 // The mode is only unknown if there was a place for it. A bad word there is damage.
 const strange=s.mode!=='trial'&&typeof s.mode==='string'&&NAME.test(s.mode)&&!keys.has(s.mode)&&Object.hasOwn(s,s.mode)&&(s[s.mode]===null||isBoard(s[s.mode]));
 const shelf=plain(s.shelved)?s.shelved:{},news=b=>isBoard(b)&&ready(b)&&isNews(b,words);
 // A board that has found its version again.
 for(const [k,b] of Object.entries(shelf)){
  if(k==='journey'&&b?.level<s.highest){delete shelf[k];continue}
  if(!modes.includes(k)||!isBoard(b)||!ready(b)||news(b)||!fits(b,k))continue;
  const now=s[k];if(now&&now.status==='playing'&&now.turn>0)continue;
  s[k]=b;delete shelf[k];
 }
 const put=(k,b)=>{if(small(b)&&(shelf[k]||Object.keys(shelf).length<MANY))shelf[k]=b};
 for(const k of modes)if(news(s[k])){if(!s[k].rewarded)put(k,s[k]);s[k]=null}
 // Practice is thrown away when it ends, so nothing of it is kept. It has names of its own that no file knows, and goals
 // of its own: races and mixes. Without those a race half run would be gone after every start. A level somebody drew and
 // a moment of an old game are only known to a later version.
 if(isBoard(s.trial)&&ready(s.trial)&&(isLaterPractice(s.trial)||isNews(s.trial,{...words,goals:new Set([...words.goals,...words.practice||[]]),board:new Set(Object.keys(s.trial))})))s.trial=null;
 // A mode that does not exist here. An empty place for one holds nothing.
 for(const k of Object.keys(s))if(!keys.has(k)&&k!=='trial'&&k!=='shelved'&&NAME.test(k)){
  if(isBoard(s[k])){if(!s[k].rewarded)put(k,s[k]);delete s[k]}else if(s[k]===null)delete s[k];
 }
 if(strange||s.mode==='trial'&&!s.trial||modes.includes(s.mode)&&!s[s.mode]&&shelf[s.mode])s.mode='journey';
 if(Object.keys(shelf).length)s.shelved=shelf;else delete s.shelved;
 return s;
}
// For the cloud: would `b` lose a board that `a` still has on the shelf? Passing its level is no loss, nor is a
// version that has a place of its own for it.
export const keepsShelf=(a,b)=>Object.entries(a.shelved||{}).every(([k,x])=>b.shelved?.[k]||(k==='journey'?b.highest>x.level||b.journey:k in b&&!(k in a)||!!b[k]));

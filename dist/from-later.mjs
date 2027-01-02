// The way back from 3.0. What that version writes into a save and this one has no use for. Nothing here shows
// any of it. It only lets these names pass, so that a backup or a cloud copy made here still has everything when
// the newer version opens it again. Boards it does not know are on a shelf, see shelved.mjs.
//
// Notes in save.seen: three cards, and the hearts on favorite levels, at most 200.
const NOTES=new Set(['star-gems','star-line','spare']),MOST=200,isHeart=k=>k.startsWith('fav-');
const okHeart=(s,k)=>/^fav-[1-9]\d{0,8}$/.test(k)&&!!s.stars?.[k.slice(4)];
export const laterNote=(s,k)=>NOTES.has(k)||okHeart(s,k);
export const isLaterNote=k=>NOTES.has(k)||isHeart(k);
export function tidyHearts(seen){let n=0;for(const k of Object.keys(seen))if(isHeart(k)&&++n>MOST)delete seen[k]}
// A sync may take single hearts away. It may not lose all of them without asking.
const hearts=s=>Object.keys(s.seen||{}).some(k=>okHeart(s,k));
export const keepsLater=(a,b)=>(!hearts(a)||hearts(b))&&keepsCards(a,b);
// Something a later version has introduced and nobody here knows, like the scrapbook. It stays written down. Any short
// word may stand there: it opens nothing here, and refusing one would cost a player the whole backup.
export const isLaterFeature=id=>/^[a-z]{3,16}$/.test(id);
// Card packs: save.cards = {at, base, opened, scraps:[got,spent], books:{id:{have,paid}}}, one digit for each card and
// each prize. This version has no list of the cards, so it only checks that the record has its shape.
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype,int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
const exact=(x,keys)=>plain(x)&&Object.keys(x).sort().join()===keys,digits=(x,most)=>typeof x==='string'&&x.length>0&&x.length<=most&&/^[01]+$/.test(x);
export function validCards(s){
 const c=s.cards;if(c===undefined)return true;
 return exact(c,'at,base,books,opened,scraps')&&int(c.base,0,1e9)&&int(c.opened,0,1e6)&&int(c.at,1,1e9)&&Array.isArray(c.scraps)&&c.scraps.length===2&&int(c.scraps[0],0,1e8)&&int(c.scraps[1],0,c.scraps[0])&&
  plain(c.books)&&Object.keys(c.books).length<=60&&Object.entries(c.books).every(([id,b])=>/^[a-z][a-z0-9-]{0,23}$/.test(id)&&exact(b,'have,paid')&&digits(b.have,400)&&digits(b.paid,100));
}
// Another device may only have more: no card, prize or pack is lost, and no spent scraps come back.
const covers=(a,b)=>[...a].every((v,i)=>v==='0'||b?.[i]==='1');
function keepsCards({cards:x},{cards:y}){
 return !x||!!y&&y.opened>=x.opened&&y.base>=x.base&&y.scraps.every((n,i)=>n>=x.scraps[i])&&Object.entries(x.books).every(([id,own])=>covers(own.have,y.books[id]?.have)&&covers(own.paid,y.books[id]?.paid));
}
// Rush Hour and Rescue use a bonus board with a clock for its moves, or a number that says there is none. Half played
// they wait on the shelf, and the quiet stage is dealt instead. A finished one is only a result and stays.
const CLOCKS=[600,9020,1800,9036];
export const isRushHour=b=>b.bonus>0&&b.status==='playing'&&CLOCKS.includes(b.initialMoves);
// What a finished collection leaves on the map. Nobody can draw it here, so the next treasure stands in its place.
export const isLaterTreasure=id=>typeof id==='string'&&/^c-[a-z]{1,20}$/.test(id);
// 3.0 counts a week's items several times for winning in a row, and asks for more at many ranks in return. This version
// does not, so those extra items must not count here: 16 for each lie in `n`, from the week on in which 3.0 writes
// them down. What was paid stays paid.
export const bareCount=(week,w)=>week>=2975?Math.max(0,w.k-Math.floor((w.n||0)/16)):w.k;
// 3.0 asks for an age group and keeps the answer beside the save: {group:'child'|'teen'|'grown', ok:['cloud','share'], ...}.
// This version does not ask. It only reads that record, never changes it, and does no more than 3.0 would: nobody
// is counted without an answer or as a child, and a child without a grown-up's yes starts no cloud save and sends no
// link. Whoever was never asked plays as before.
export function ageRules(key,storage=globalThis.localStorage){
 let raw=null,d=null;try{raw=storage.getItem(key+'-age-v1');d=JSON.parse(raw)}catch{}
 const asked=raw!==null&&raw!==undefined,group=['child','teen','grown'].includes(d?.group)?d.group:null,may=what=>!asked||!!group&&(group!=='child'||Array.isArray(d.ok)&&d.ok.includes(what));
 return {mayCount:()=>!asked||group==='teen'||group==='grown',mayUseCloud:()=>may('cloud'),mayShare:()=>may('share')};
}
// From 310 to 980 other people stand at most of the ordinary tens in 3.0, and the board still plays as it was tuned for
// the one who stands there in this version. So a fight that was begun there asks who it was made for.
export const actsAs=(s,bosses)=>s.tactic&&s.level%10===0&&!bosses[s.boss].rival?Math.max(0,Math.floor(s.level/10)-1)%bosses.length:s.boss;
export const isLaterPractice=b=>'made' in b||'fromGame' in b;

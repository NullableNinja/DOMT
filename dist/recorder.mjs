// Writes down every game while it is played. A few letters per move, kept on this device only and outside the
// save: if it is lost, nothing else is. The last 20 games stay, and the ones the player keeps.
import {slot} from './people.mjs';
import {kindAt} from './stage-kinds.mjs';
import {headOf,textOf,packActions,printOf,readGame} from './replay.mjs';
// Everybody who plays on this device has a list of their own, see people.mjs.
export const KEY=slot('unfolded-games-v1'),RECENT=20,KEPT=20;
const HEAD=1200,MODES=['journey','replay','challenge','bonus','payday','trial'];
const whole=n=>Number.isSafeInteger(n)&&n>=0;
// Practice, lessons and samples are not written down. Of the bonus stages only the
// quiet ones: a clock or rising paper changes the board between moves, and a list of moves can not tell that. A friend's board is.
export const records=(mode,s)=>MODES.includes(mode)&&!!s&&(mode!=='trial'||!!s.pass)&&!s.lesson&&!s.testId&&!s.combinationDemo&&!s.lab&&!s.shift&&!s.weekEvent&&!s.rival&&!s.benefitDemo&&!s.fromGame&&!s.made&&(!s.bonus||kindAt(s.bonus)==='quiet')&&(!s.custom||!!s.payday);
// The same board as before? Two games never share all four.
const mark=s=>[s.rng,s.turn,s.moves,s.score].join('.');
const okGame=g=>g&&typeof g==='object'&&whole(g.id)&&whole(g.at)&&whole(g.level)&&MODES.includes(g.mode)&&typeof g.won==='boolean'&&!!readGame(g.text);
const okDraft=d=>d&&typeof d==='object'&&whole(d.id)&&typeof d.head==='string'&&d.head.length<=HEAD&&typeof d.a==='string'&&d.a.length<1200&&typeof d.mark==='string';
export function createRecorder({version,storage,key=KEY,now=Date.now}){
 const disk=()=>storage||globalThis.localStorage;
 let games=[],drafts={},on=true;
 try{
  const x=JSON.parse(disk().getItem(key));
  if(Array.isArray(x?.games))games=x.games.filter(okGame).slice(0,RECENT+KEPT);
  for(const m of MODES)if(okDraft(x?.drafts?.[m]))drafts[m]=x.drafts[m];
 }catch{}
 const write=()=>{try{disk().setItem(key,JSON.stringify({games,drafts}))}catch{
  // No room. The save comes first, so the recordings make themselves small.
  games=games.filter(g=>g.kept);try{disk().setItem(key,JSON.stringify({games,drafts}))}catch{on=false}}};
 const trim=()=>{let n=0;games=games.filter(g=>g.kept||++n<=RECENT)};
 return {
  // After every action: the board before, the board after, and what was done. See act() in replay.mjs.
  note(mode,before,next,x){
   if(!on||!records(mode,before))return;
   try{
    let d=drafts[mode];
    if(!d||d.mark!==mark(before)){
     delete drafts[mode];if(before.turn||before.status!=='playing')return;
     const head=headOf(before,version);if(head.length>HEAD)return;
     d=drafts[mode]={id:Math.max(now(),...games.map(g=>g.id+1)),head,a:'',mark:''};
    }
    // Five more moves after the last one: the game is not over yet.
    if(x.k==='on')games=games.filter(g=>g.id!==d.id||g.kept);
    d.a+=packActions([x],before.n);d.mark=mark(next);
    if(next.status!=='playing'){
     const text=textOf(d.head,d.a,printOf(next));
     // Also a second look: a game that can not be read back is not worth a row.
     if(readGame(text)){games=games.filter(g=>g.id!==d.id);games.unshift({id:d.id,at:now(),level:next.level,mode,won:next.status==='won',text});trim()}
    }
    write();
   }catch{delete drafts[mode]}
  },
  list:()=>games,
  find:id=>games.find(g=>g.id===+id)||null,
  // The game this board belongs to, if it was written down to the end.
  of(mode,s){const d=drafts[mode];return d&&s&&s.status!=='playing'&&d.a&&d.mark===mark(s)?games.find(g=>g.id===d.id)||null:null},
  keep(id,yes){const g=games.find(g=>g.id===+id);if(!g)return false;
   if(yes&&!g.kept&&games.filter(g=>g.kept).length>=KEPT)return false;
   if(yes)g.kept=true;else delete g.kept;trim();write();return true},
  drop(id){games=games.filter(g=>g.id!==+id);write()},
  clear(){games=[];drafts={};on=true;try{disk().removeItem(key)}catch{}},
 };
}

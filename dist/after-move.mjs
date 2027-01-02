// Pause and Home, tapped while the pieces still move. The tap is kept, no further swipe is taken, a clock stands
// still, and what was asked for happens as soon as the board is at rest.
// host: {busy, ready, hurry, acts}. `ready` says whether there is still a board to leave or to stop: a move that
// ended the level brings its own card, and nothing may open over that.
export function createAfterMove({busy,ready,hurry=()=>{},acts,every=40,start=setInterval,stop=clearInterval}){
 let wish=null,timer=null;
 function look(){
  if(busy())return;
  stop(timer);timer=null;
  const act=acts[wish];wish=null;
  if(ready())act();
 }
 return {
  // The last tap counts, so somebody who pauses and then goes home gets home.
  ask(what){
   if(!Object.hasOwn(acts,what))return false;
   wish=what;hurry();timer??=start(look,every);return true;
  },
  get waiting(){return wish!==null}
 };
}

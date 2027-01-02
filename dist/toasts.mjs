// Small messages. While a result is on screen they wait, and at most one is shown afterwards.
export function createToasts({show,hide,covered,wait=(f,ms)=>setTimeout(f,ms)}){
 let holding=false,kept='',timer=null,watching=false;
 const say=msg=>{kept='';show(msg);clearTimeout(timer);timer=wait(hide,Math.max(2100,msg.length*48))};
 // Looks again until the way is clear. The newest message is the one worth reading.
 function watch(){
  if(watching)return;watching=true;
  const look=()=>{
   if(covered()){wait(look,250);return}
   watching=holding=false;const msg=kept;kept='';if(msg)say(msg);
  };
  wait(look,350);
 }
 return {
  toast(msg){if(!msg)return;if(holding)kept=msg;else say(msg)},
  // An answer to a tap on the result itself cannot wait.
  now(msg){clearTimeout(timer);show(msg);timer=wait(hide,Math.max(2100,msg.length*48))},
  // From the last move of a board until its result has been put away.
  hold(){if(!holding){holding=true;kept='';clearTimeout(timer);hide()}watch()},
  // The player has moved on, so the message is done.
  drop(){clearTimeout(timer);hide()},
  get holding(){return holding}
 };
}

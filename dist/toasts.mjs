// A message stands just above the buttons at the bottom: over the line with the score on a board, and
// over Play and what waits beside it on the map. Elsewhere the stylesheet says where.
export function clearSpot(el,root=document){
 const first=[...root.querySelectorAll('.dk-mate,.dk-special button,.dk-tool,.hm-front>:not(.mp-back)')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.height).reduce((top,r)=>Math.min(top,r.top),Infinity);
 if(innerWidth<innerHeight&&first<innerHeight)el.style.setProperty('--clear',Math.round(innerHeight-first+10)+'px');else el.style.removeProperty('--clear');
}
// Small messages. While a result is on screen they wait, and at most one is shown afterwards.
export function createToasts({show,hide,covered,free=()=>true,clear=()=>{},wait=(f,ms)=>setTimeout(f,ms)}){
 let holding=false,kept='',timer=null,watching=false,up=false;
 // Something else is being said under the board. This is next, unless something newer comes up.
 let turn=0;
 const lasts=msg=>Math.max(2100,msg.length*48);
 const put=msg=>{up=true;show(msg)},gone=()=>{up=false;hide()};
 // Some news is heard out, like what a boss does from half health on. What comes up meanwhile is said after it,
 // and small slips that are in its way go.
 let firm=false,after='';
 const calm=()=>{firm=false;after=''};
 const say=msg=>{kept='';clearTimeout(timer);const mine=++turn,go=()=>{if(mine!==turn)return;if(firm)clear();else if(!free()){wait(go,90);return}put(msg);timer=wait(()=>{gone();firm=false;const m=after;after='';if(m)say(m)},lasts(msg))};go()};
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
  toast(msg,first=false){if(!msg)return;if(holding)kept=msg;else if(firm&&!first)after=msg;else{firm=first;say(msg)}},
  // An answer to a tap on the result itself cannot wait.
  now(msg){calm();turn++;clearTimeout(timer);put(msg);timer=wait(gone,lasts(msg))},
  // From the last move of a board until its result has been put away.
  hold(){if(!holding){holding=true;kept='';calm();turn++;clearTimeout(timer);gone()}watch()},
  // The player has moved on, so the message is done.
  drop(){calm();turn++;clearTimeout(timer);gone()},
  get holding(){return holding},
  lasts,
  get up(){return up||!!kept||!!after}
 };
}

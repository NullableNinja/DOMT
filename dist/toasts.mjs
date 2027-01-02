// A message stands just above the buttons at the bottom: over the line with the score on a board, and
// over Play and what waits beside it on the map. Elsewhere the stylesheet says where.
export function clearSpot(el,root=document){
 const first=[...root.querySelectorAll('.dk-mate,.dk-special button,.dk-tool,.hm-front>:not(.mp-back)')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.height).reduce((top,r)=>Math.min(top,r.top),Infinity);
 if(innerWidth<innerHeight&&first<innerHeight)el.style.setProperty('--clear',Math.round(innerHeight-first+10)+'px');else el.style.removeProperty('--clear');
}
// Small messages, one at a time. While a result is on screen they wait, and at most one is shown afterwards.
// rank: 2 counts for the next move and goes first, 1 is an answer or an offer, 0 is only nice to know. A message that
// has to wait remembers its move (`now`) and is left out once the player has made another: it would be old news.
export function createToasts({show,hide,covered,free=()=>true,clear=()=>{},now=()=>'',wait=(f,ms)=>setTimeout(f,ms)}){
 let holding=false,kept='',timer=null,watching=false,up=false,rank=0;
 // Something else is being said under the board. This is next, unless something newer comes up.
 let turn=0,waiting=false;
 const lasts=msg=>Math.max(2100,msg.length*48);
 const put=msg=>{up=true;waiting=false;show(msg)},gone=()=>{up=false;rank=0;hide()};
 // Some news is heard out, like what a boss does from half health on. What comes up meanwhile is said after it,
 // and small slips that are in its way go.
 let firm=false,after=null;
 const calm=()=>{firm=false;after=null;waiting=false};
 const say=(msg,level=1,said=now())=>{
  kept='';clearTimeout(timer);rank=level;const mine=++turn,go=()=>{
   if(mine!==turn)return;
   if(firm)clear();
   else if(said!==now()){waiting=false;gone();return}
   else if(!free()){if(up)gone();rank=level;waiting=true;wait(go,90);return}
   put(msg);timer=wait(()=>{gone();firm=false;const m=after;after=null;if(m&&m.said===now())say(m.msg,m.level,m.said)},lasts(msg))};go()};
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
  toast(msg,first=false,level=first?2:1){
   if(!msg)return;if(holding){kept=msg;return}
   if(!first&&(firm||(up||waiting)&&level<rank)){if(!after||level>=after.level)after={msg,level,said:now()};return}
   firm=first;say(msg,level);
  },
  // An answer to a tap on the result itself cannot wait.
  now(msg){calm();turn++;clearTimeout(timer);put(msg);timer=wait(gone,lasts(msg))},
  // From the last move of a board until its result has been put away.
  hold(){if(!holding){holding=true;kept='';calm();turn++;clearTimeout(timer);gone()}watch()},
  // The player has moved on, so the message is done.
  drop(){calm();turn++;clearTimeout(timer);gone()},
  get holding(){return holding},
  lasts,
  get up(){return up||waiting||!!kept||!!after}
 };
}

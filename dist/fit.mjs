// Dialogs and the screen they are on. A dialog that scrolls carries .cut for as long as more follows
// below, and fit.css draws the soft edge. `again` lays out what was measured for the old screen.
export function watchFit(root,again=()=>{}){
 if(typeof MutationObserver==='undefined'||!root)return;
 let due=0;
 const look=()=>{due=0;
  // A card only a little too tall for a tall phone closes its ranks first.
  const card=root.querySelector('.dk-card');
  if(card){card.classList.remove('snug');card.classList.toggle('snug',card.getBoundingClientRect().height>innerHeight)}
  const all=[root,...root.children],more=all.map(e=>e.scrollHeight-e.clientHeight-e.scrollTop>6&&/auto|scroll/.test(getComputedStyle(e).overflowY));
  all.forEach((e,i)=>e.classList.toggle('cut',more[i]));
 },later=()=>{due||=requestAnimationFrame(look)};
 new MutationObserver(later).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open']});
 root.addEventListener('scroll',later,{capture:true,passive:true});
 addEventListener('resize',()=>{again();later()});
 later();
}

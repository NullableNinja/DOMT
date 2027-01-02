// What is being said on the level screen right now, as classes on it: has-call, has-callout,
// has-label, has-fold. Asking the page with .dk:has(...) instead made the browser look at every
// piece and button again whenever anything was added to the board, many times in one blast.
export const notice=(el,name,on)=>{el?.closest?.('.dk')?.classList.toggle('has-'+name,!!on)};
// Starts an animation class over. Two frames apart, so that nothing has to be laid out on the spot.
export function again(el,name){if(!el.classList.contains(name)){el.classList.add(name);return}el.classList.remove(name);requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add(name)))}

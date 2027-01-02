// Coins never go to habit. A page or a card that has just come up takes no tap that pays for its first
// half second, so a finger that is still tapping its way on buys nothing.
export const WAIT=550;
const PAYS=new Set(['ft-fit','buy','buy-ware','buy-helper','buy-kit','add-floor','buy-moves','continue','save-streak','bring-go']);
// What waits also looks it: `.purse-wait` lets those buttons fade in, see payoff.css.
const looks=()=>{
 const c=globalThis.document?.documentElement.classList;if(!c)return;
 c.remove('purse-wait');clearTimeout(looks.timer);c.add('purse-wait');looks.timer=setTimeout(()=>c.remove('purse-wait'),WAIT);
};
export function createGuard(clock=()=>performance.now()){
 let since=-Infinity,all=false;
 // `still`: nothing at all takes a tap in that time, where the next screen has other buttons in the same place.
 return {shown(still=false){since=clock();all=still;looks()},holds:action=>(all||PAYS.has(action))&&clock()-since<WAIT};
}

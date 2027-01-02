// Five more moves are only for sale when they can help. Worked out from this very game: what one move brought on
// average, for each goal that is still open. Twice that, over the moves a player would then have, must be able to
// finish every one of them. One missing piece is always within reach. Nothing here reads a purse or changes a board.
const LUCK=2;
// What is still open: how much is done and how much is left. A boss counts his health.
export const openGoals=b=>(b.boss!=null?[{done:b.maxHP-b.bossHP,left:b.bossHP}]:(b.goals||[]).map(g=>{const done=Math.min(g.total,Math.max(0,g.done||0));return {done,left:g.total-done}})).filter(g=>g.left>0);
export function canFinish(b,more){
 const turns=b.turn||0,moves=Math.max(0,b.moves||0)+more;
 // Nobody can run out of moves without having made one. Without a game to judge by nothing is held back.
 if(!turns)return true;
 return openGoals(b).every(({done,left})=>left<=1||LUCK*done*moves>=left*turns);
}

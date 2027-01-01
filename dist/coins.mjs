// Coin pieces. On a new campaign level a few pieces carry a paper coin. Clear one and
// the coin goes in the purse, win the level and the purse is paid. They are marks only:
// nothing in the engine reads them, no random number is drawn for them, and a board
// plays out the same with or without them. See coins-test.mjs.
export const FIRST_COINS=26; // Four levels after coworkers, two before Payday.
export const COIN_PIECES=4,COIN_WORTH=3,PURSE_CAP=COIN_PIECES*COIN_WORTH;

// Spread over the board, away from powers, parcels, obstacles and marked spaces.
export function markCoins(b){
 if(b.level<FIRST_COINS||b.turn||b.tiles.some(t=>t?.coin))return 0;
 const taken=new Set([...(b.concept?.spots||[]),...(b.reserved||[]),b.opening?.a,b.opening?.b]);
 const free=b.tiles.map((_,i)=>i).filter(i=>{const t=b.tiles[i];return t&&t.c>=0&&!t.p&&!t.cargo&&!t.gilded&&!b.obstacles[i]&&!taken.has(i)});
 let n=(b.rng^Math.imul(b.level,0x9e3779b1))>>>0;
 const roll=k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*k)};
 const spots=[],near=(i,j)=>Math.max(Math.abs(i%b.n-j%b.n),Math.abs(Math.floor(i/b.n)-Math.floor(j/b.n)));
 for(const gap of [3,2,1])for(let tries=0;tries<40&&spots.length<COIN_PIECES&&free.length;tries++){
  const i=free[roll(free.length)];
  if(spots.every(j=>near(i,j)>=gap))spots.push(i);
 }
 for(const i of spots)b.tiles[i].coin=true;
 return spots.length;
}
// Adds what these frames cleared to the purse and tells each frame where its coins were.
export function collectCoins(b,frames){
 let got=0;
 for(const f of frames)if(f.coins?.length){
  const worth=Math.min(PURSE_CAP-(b.purse||0),f.coins.length*COIN_WORTH);
  if(!worth){delete f.coins;continue}
  b.purse=(b.purse||0)+worth;got+=worth;f.purse=b.purse;
 }
 return got;
}
export const hasCoins=b=>!!b.purse||b.tiles.some(t=>t?.coin);
// A purse is paid once, with the first win of its level. finishBoard() calls this.
export const pursePay=b=>Math.min(PURSE_CAP,b.purse||0);

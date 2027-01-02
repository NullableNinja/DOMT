// What the free Rocket of a streak does to a deal, for every tool that chooses deals.
// A tuner keeps the deal that suits a plain player best, and some of those win by luck. One changed piece
// spoils the luck, and the gift of a streak then loses the level. So each candidate is played both ways.
import {copy} from './dist/engine.mjs';
import {placePowers} from './dist/ladder.mjs';

// Points of win rate a Rocket may cost before it counts against a deal. Less than this is noise.
export const ROOM=5;
// The board as a player on a streak meets it, or null when it has no room. A new deal has no named space yet.
export function withRocket(board){
 const b=copy(board);
 return placePowers(b,['row'],null)?b:null;
}
// Win rates from 0 to 1. Returns points, the unit the tuners use for a win rate outside its range.
export const rocketMiss=(plain,rocket)=>Math.max(0,100*(plain-rocket)-ROOM);
// rate(board,plain) plays a board and returns its win rate. A board without room costs nothing.
export function rocketSpoils(board,rate){
 const b=withRocket(board);
 return b?rocketMiss(rate(board,true),rate(b,false)):0;
}

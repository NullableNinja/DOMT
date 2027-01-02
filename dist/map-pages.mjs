// Which painted storey belongs to which world. The map, the world pictures and HQ all ask here.
import {PAGES} from './map-art.mjs';
import {FLOOR,WORLDS} from './stops.mjs';
// A world's own painting first. Later laps of the building deal the thirty floors again in a
// new order. Each half of a lap keeps its own fifteen, so a floor never returns within fifteen.
export const LAP=30;
const SPLIT=15,STRIDE=[1,2,7,4,11,8,13,14];
export function floorFor(w){
 const lap=Math.floor(w/LAP),i=w%LAP,half=i<SPLIT?0:SPLIT;
 return half+((i%SPLIT)*STRIDE[lap%STRIDE.length]+lap*4)%SPLIT;
}
// Later campaign volumes have a building of their own: five pages, one for each world of a floor,
// numbered from the first world. 301 to 305 are the Print Shop.
export const suite=(w,pages)=>w>=300&&w<WORLDS?pages[Math.floor(w/100)*100+w%FLOOR+1]:null;
export function pageFor(w,pages=PAGES){
 const house=pages[w+1]||suite(w,pages);if(house)return house;
 if(pages[w+1]||pages[floorFor(w)+1])return pages[w+1]||pages[floorFor(w)+1];
 const all=Object.keys(pages).map(Number),floor=Math.floor(w%LAP/FLOOR),near=all.filter(n=>Math.floor((n-1)%LAP/FLOOR)===floor);
 return near.length?pages[near[w%near.length]]:null;
}

// Levels rebuilt with Pip's red pencil. See docs/red-pencil.md.
// After a repair, set `release` to the new version and list the level numbers. Home then says
// so once on each device. An empty list says nothing.
export const REPAIRS={release:'',levels:[]};
const SLOT='-repairs-v1';
// The note for this release, or ''. It counts as shown only when Home was free to show it.
// A player who has not started needs no news about levels getting better.
export function repairNote(key,highest,free,{repairs=REPAIRS,storage=globalThis.localStorage}={}){
 const n=new Set(repairs.levels).size;
 if(!n||!repairs.release||highest<2||!free)return '';
 try{
  if(storage.getItem(key+SLOT)===repairs.release)return '';
  storage.setItem(key+SLOT,repairs.release);
  return storage.getItem(key+SLOT)===repairs.release?'Pip sharpened '+n+' file'+(n===1?'':'s')+'. '+(n===1?'It plays':'They play')+' fairer now.':'';
 }catch{return ''}
}

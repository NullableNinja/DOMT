// The age group and the agreed version, for one player on this device. The only place that knows either.
// The age itself is turned into a group here and forgotten: it is never stored, logged or sent.
// What is kept, next to the save and never inside it (so an exported or cloud save does not carry it):
//   {group:'child'|'teen'|'grown', terms:'2027-01', by:'self'|'adult', ok:['cloud','share'], met:'2027-01'}
//   by     who agreed. A child cannot, so for a child it is only ever 'adult'.
//   ok     what a grown-up has opened for a child, one thing at a time.
//   met    the last version this player has been shown. It does not come up by itself twice.
// Sources for the ages: docs/legal-open-questions.md.
export const TERMS='2027-01';
// The first age of each later group. COPPA and the UK say 13, and 16 is the highest age in the EU.
// Nobody is asked for a country, so the strictest answer holds everywhere.
export const TEEN=13,GROWN=16;
export const GROUPS=['child','teen','grown'];
export const groupOf=age=>age<TEEN?'child':age<GROWN?'teen':'grown';
export const validAge=n=>Number.isInteger(n)&&n>=1&&n<=120;
const OPENS=['cloud','share'];
// `who` is a profile on a shared device. The first player has none, so nothing has to move later.
export function createAge({key,who='',storage=globalThis.localStorage,terms=TERMS}={}){
 const slot=key+'-age-v1'+(who?'-'+who:'');
 let held=null; // For a browser that stores nothing: good until the tab closes.
 function read(){
  let d=held;
  try{d=JSON.parse(storage.getItem(slot))||held}catch{}
  if(!d||typeof d!=='object'||Array.isArray(d))d={};
  const group=GROUPS.includes(d.group)?d.group:null,by=group&&(d.by==='adult'||d.by==='self'&&group!=='child')?d.by:null;
  return {group,by,terms:by&&typeof d.terms==='string'?d.terms:null,ok:group==='child'&&Array.isArray(d.ok)?OPENS.filter(x=>d.ok.includes(x)):[],met:typeof d.met==='string'?d.met:null}
 }
 function keep(d){held=d;try{storage.setItem(slot,JSON.stringify(d));return true}catch{return false}}
 const child=()=>read().group==='child',may=what=>{const d=read();return !!d.group&&(d.group!=='child'||d.ok.includes(what))};
 return {
  slot,
  // null until somebody has answered.
  ageGroup:()=>read().group,
  // The version this player, or a grown-up for a child, agreed to. null: nobody has.
  agreed:()=>read().terms,
  current:()=>read().terms===terms,
  // Links to a friend, and a save code. A child needs a grown-up for each.
  mayShare:()=>may('share'),
  mayUseCloud:()=>may('cloud'),
  // Signing in with an email address. Not built yet. Nobody under 16 may.
  mayUseEmail:()=>read().group==='grown',
  // Anonymous totals. Never for a child, and no grown-up is asked to change that.
  mayCount:()=>['teen','grown'].includes(read().group),
  // Whether the totals start switched on. Under 16 they wait until somebody turns them on.
  countsAtFirst:()=>read().group==='grown',
  met:()=>read().met===terms,
  meet(){return keep({...read(),met:terms})},
  // A new answer starts over: nothing agreed, nothing opened.
  answer(age){if(!validAge(age))return null;const group=groupOf(age);keep({...read(),group,by:null,terms:null,ok:[]});return group},
  agree(by='self'){const d=read();if(!d.group||d.group==='child'&&by!=='adult')return false;return keep({...d,by,terms})},
  open(what){const d=read();if(!child()||!OPENS.includes(what))return false;return keep({...d,ok:[...new Set([...d.ok,what])]})}
 }
}

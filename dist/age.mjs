// The age group and the agreed version, for one player on this device. The only place that knows either.
// The age itself is turned into a group here and forgotten: it is never stored, logged or sent.
// What is kept, next to the save and never inside it (so an exported or cloud save does not carry it):
//   {group:'child'|'teen'|'grown', terms:'2027-01', by:'self'|'adult', ok:['cloud','share'], met:'2027-01', day:20820}
//   by     who agreed. A child cannot, so for a child it is only ever 'adult'.
//   ok     what a grown-up has opened for a child, one thing at a time.
//   met    the last version this player has been shown. It does not come up by itself twice.
//   day    when a child was last asked to fetch a grown-up. That comes back after a week, never sooner.
// Sources for the ages: docs/legal-open-questions.md.
export const TERMS='2027-01';
// THE RELEASE SWITCH. false: the age question and all it protects work, one page says what the game keeps, and
// nobody is asked to agree, because nobody should agree to a draft. true: the privacy policy and the terms are
// published and agreed to. make-worker.mjs then refuses to build while either still has a gap or says DRAFT.
export const APPROVED=false;
// true if children turn out to be the main audience: no question, and everybody is treated as under 13.
export const ALL_CHILDREN=false;
const KEEPS='keeps-1',WEEK=7;
// The first age of each later group. COPPA and the UK say 13, and 16 is the highest age in the EU.
// Nobody is asked for a country, so the strictest answer holds everywhere.
export const TEEN=13,GROWN=16;
// Under this age the totals start switched off. It is used at the answer and then forgotten: what stays is the
// switch in Settings, not that somebody is 16 or 17.
export const ADULT=18;
export const GROUPS=['child','teen','grown'];
export const groupOf=age=>age<TEEN?'child':age<GROWN?'teen':'grown';
export const validAge=n=>Number.isInteger(n)&&n>=1&&n<=120;
const OPENS=['cloud','share'];
// `who` is a profile on a shared device. The first player has none, so nothing has to move later.
export function createAge({key,who='',storage=globalThis.localStorage,terms=TERMS,approved=APPROVED,allChildren=ALL_CHILDREN,today=()=>Math.floor(Date.now()/864e5)}={}){
 const shown=approved?terms:KEEPS;
 const slot=key+'-age-v1'+(who?'-'+who:'');
 let minor=false; // The answer just given was under 18.
 let held=null; // For a browser that stores nothing: good until the tab closes.
 function read(){
  let d=held;
  try{d=JSON.parse(storage.getItem(slot))||held}catch{}
  if(!d||typeof d!=='object'||Array.isArray(d))d={};
  const group=allChildren?'child':GROUPS.includes(d.group)?d.group:null,by=group&&(d.by==='adult'||d.by==='self'&&group!=='child')?d.by:null;
  return {group,by,terms:by&&typeof d.terms==='string'?d.terms:null,ok:group==='child'&&Array.isArray(d.ok)?OPENS.filter(x=>d.ok.includes(x)):[],met:typeof d.met==='string'?d.met:null,...(Number.isSafeInteger(d.day)?{day:d.day}:{})}
 }
 function keep(d){held=d;try{storage.setItem(slot,JSON.stringify(d));return true}catch{return false}}
 const child=()=>read().group==='child',may=what=>{const d=read();return !!d.group&&(d.group!=='child'||d.ok.includes(what))};
 return {
  slot,
  // null until somebody has answered.
  ageGroup:()=>read().group,
  // The version this player, or a grown-up for a child, agreed to. null: nobody has.
  agreed:()=>read().terms,
  current:()=>!approved||read().terms===terms,
  approved,fixed:allChildren,
  // Links to a friend, and a save code. A child needs a grown-up for each.
  mayShare:()=>may('share'),
  mayUseCloud:()=>may('cloud'),
  // Signing in with an email address. Not built yet. Nobody under 16 may.
  mayUseEmail:()=>read().group==='grown',
  // Anonymous totals. Never for a child, and no grown-up is asked to change that.
  mayCount:()=>['teen','grown'].includes(read().group),
  // Right after an answer: whether the totals start switched on. Under 18 they wait until somebody turns them on.
  countsAtFirst:()=>read().group==='grown'&&!minor,
  // What has to come up by itself now, if anything: 'age', 'agree', 'grownup'. `fresh` is somebody before the
  // first level, who has to answer. Everybody else sees it once and may close it.
  due({fresh=false}={}){
   const d=read(),once=fresh||d.met!==shown;
   if(!d.group)return once?'age':null;
   if(!approved||d.terms===terms)return null;
   if(d.group!=='child')return once?'agree':null;
   return d.day===undefined||today()-d.day>=WEEK||today()<d.day?'grownup':null
  },
  meet(){const d=read();return keep({...d,met:shown,...(approved&&d.group==='child'?{day:today()}:{})})},
  // A new answer starts over: nothing agreed, nothing opened.
  answer(age){if(!validAge(age))return null;const group=groupOf(age);minor=age<ADULT;const {day,...d}=read();keep({...d,group,by:null,terms:null,ok:[]});return group},
  agree(by='self'){const d=read();if(!approved||!d.group||d.group==='child'&&by!=='adult')return false;return keep({...d,by,terms})},
  open(what){const d=read();if(!child()||!OPENS.includes(what))return false;return keep({...d,ok:[...new Set([...d.ok,what])]})}
 }
}
const link=(file,name)=>'<a href="./'+file+'" data-age-page="'+file+'" target="_blank" rel="noopener">'+name+'</a>';
export const pages=APPROVED?link('terms.html','Terms of use')+' and '+link('privacy.html','Privacy policy'):link('keeps.html','What the game keeps');
export const pageLinks='<p class="ag-links">'+pages.replace(' and ','')+'</p>';
// The two pages are files of their own. A downloaded single file carries them inside.
export function openPacked(e){
 const a=e.target.closest?.('a[data-age-page]');if(!a||!globalThis.DOMTText)return;
 e.preventDefault();globalThis.open(URL.createObjectURL(new Blob([globalThis.DOMTText(a.dataset.agePage).replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+globalThis.DOMTText('legal.css')+'</style>')],{type:'text/html'})),'_blank')
}
// The questions live in a file of their own, read when somebody needs them: see age-door.mjs for what these do.
export function lazyDoor({load,...o}){
 let door=null;const ready=async()=>door??=(await load()).createDoor(o),later=f=>door?f():ready().then(f).catch(()=>o.say?.('That needs the internet once. Try again in a moment.'));
 return {ready,offer:x=>!!door?.offer(x),act:id=>door?.act(id),dismiss:()=>!!door?.dismiss(),key:e=>!!door?.key(e),about:()=>later(()=>door.about()),known:then=>o.age.ageGroup()?then():later(()=>door.known(then)),
  // `guarded`: the game belongs to a child, or a grown-up has locked it.
  erase:(then,guarded)=>guarded?later(()=>door.erase(then)):then(),
  need:(what,then)=>(what==='cloud'?o.age.mayUseCloud():o.age.mayShare())?then():later(()=>door.need(what,then))}
}

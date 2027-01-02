// Several people on one device. Each has a whole save of their own, and nothing here ever moves one.
//
// The save that was always there keeps its key and is simply the first person. Everybody else's keys are
// the same names with '~' and an id behind: unfolded-save-v1~k3f09xqa, unfolded-save-v1~k3f09xqa-recovery.
// An older game does not know these names and leaves them alone. See docs/profiles.md.
//
// The list is {v:1, on: who plays, seen: when somebody last did, people:[{id, face, name, at, gone?}]}.
// It holds no progress. If it is lost, everybody is found again by the saves themselves.
export const FIRST='unfolded-save-v1',LIST='unfolded-people-v1',MOST=6,KEEP=30*864e5,AGAIN=20*60000;
const ID=/^[a-z0-9]{8}$/,BASE='first';
export const FACES=[0,1,2,3,5,6,8,10,11,13,16,20];
const tail=id=>id===BASE?'':'~'+id;
export const keyOf=id=>FIRST+tail(id);
// What lies beside a save. The two totals belong to the device, not to a person, so they are not listed.
const BESIDE=['','-recovery','-backup','-notes','-sync-v1','-code-v1','-safe-v1','-place-v1','-repairs-v1','-age-v1','-clock-v1','-slow-v1'];
const LOOSE=['unfolded-news-v1','unfolded-page-v1','unfolded-season-v1','unfolded-shape-v1','unfolded-visit-v1','unfolded-makes-v1','unfolded-games-v1','unfolded-playtime-v1'];
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const time=n=>Number.isSafeInteger(n)&&n>0?n:0;
// Letters of every language and emoji. No line breaks and nothing that turns the text around.
export const cleanName=text=>{
 const s=String(text??'').normalize('NFC').replace(/[\p{Cc}\p{Zl}\p{Zp}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069<>]/gu,'').replace(/\s+/g,' ').trim();
 const signs=globalThis.Intl?.Segmenter?Array.from(new Intl.Segmenter().segment(s),x=>x.segment):Array.from(s);
 let out='';for(const c of signs.slice(0,12))if(out.length+c.length<=40)out+=c;
 return out.trim()
};
export const makeId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'0123456789abcdefghijklmnopqrstuv'[n&31]).join('');
const person=p=>plain(p)&&(p.id===BASE||ID.test(p.id))?{id:p.id,face:FACES.includes(p.face)?p.face:0,name:cleanName(typeof p.name==='string'?p.name:''),at:time(p.at),...(time(p.gone)?{gone:p.gone}:{})}:null;

export function createPeople({storage,now=Date.now}={}){
 try{storage??=globalThis.localStorage}catch{}
 const names=()=>{const out=[];try{for(let i=0;i<storage.length;i++)out.push(storage.key(i))}catch{}return out};
 const has=id=>{try{return storage.getItem(keyOf(id))!==null||storage.getItem(keyOf(id)+'-recovery')!==null}catch{return false}};
 // Always from the disk: another tab may have added somebody.
 function read(){
  let d;try{d=JSON.parse(storage.getItem(LIST))}catch{}
  const people=[];
  for(const x of plain(d)&&Array.isArray(d.people)?d.people:[]){const p=person(x);if(p&&!people.some(o=>o.id===p.id))people.push(p)}
  // A save without a name on the list still belongs to somebody.
  const lost=new Set(names().map(k=>k?.startsWith(FIRST+'~')?/^~([a-z0-9]{8})(?:-recovery)?$/.exec(k.slice(FIRST.length))?.[1]:null).filter(Boolean));
  if(!people.some(p=>p.id===BASE)&&(!people.length&&!lost.size||has(BASE)))lost.add(BASE);
  for(const id of lost)if(!people.some(p=>p.id===id)){
   const p={id,face:FACES.find(f=>!people.some(o=>!o.gone&&o.face===f))??0,name:'',at:0};
   id===BASE?people.unshift(p):people.push(p)
  }
  // Somebody has to be able to play.
  if(people.every(p=>p.gone))delete people[0].gone;
  const here=people.filter(p=>!p.gone);
  return {v:1,on:here.some(p=>p.id===d?.on)?d.on:here[0].id,seen:time(d?.seen),people}
 }
 function write(d){const text=JSON.stringify(d);try{storage.setItem(LIST,text);return storage.getItem(LIST)===text}catch{return false}}
 const change=f=>{const d=read(),r=f(d);return r!==false&&write(d)?r??true:false};
 const here=d=>d.people.filter(p=>!p.gone);
 // Who this page plays for is settled once. Another tab can switch, this one stays with its save.
 const on=read().on;
 const free=(face,d,but)=>FACES.includes(face)&&!here(d).some(p=>p.id!==but&&p.face===face);
 // A grown save and its recovery copies need about this much.
 function room(){const k=LIST+'-room';try{storage.setItem(k,'0'.repeat(400000));return true}catch{return false}finally{try{storage.removeItem(k)}catch{}}}
 function wipe(id){
  const t=tail(id),mine=t?names().filter(k=>{const i=k?.indexOf(t)??-1;return i>0&&[undefined,'-'].includes(k[i+t.length])}):[...BESIDE.map(x=>FIRST+x),...LOOSE];
  try{for(const k of mine)storage.removeItem(k);return true}catch{return false}
 }
 return {
  on,key:keyOf(on),slot:name=>name+tail(on),
  get me(){return read().people.find(p=>p.id===on)||{id:on,face:0,name:''}},
  get list(){return here(read())},
  // Those who were removed but are still kept, too.
  get everybody(){return read().people},
  get gone(){return read().people.filter(p=>p.gone&&p.gone+KEEP>now())},
  get several(){return here(read()).length>1},
  // Everybody here and what `look` finds in their save on disk. Reads only. null where a save is missing or broken.
  family:look=>here(read()).map(p=>{let got=null;try{const s=JSON.parse(storage.getItem(keyOf(p.id)));if(plain(s))got=look(s)??null}catch{}return {id:p.id,face:p.face,name:p.name,on:p.id===on,got}}),
  faceFree:(face,but)=>free(face,read(),but),
  room,
  // The new one is on the list and plays next. Returns the id.
  add({face,name}){return change(d=>{
   if(here(d).length>=MOST||!free(face,d))return false;
   let id;do id=makeId();while(d.people.some(p=>p.id===id));
   d.people.push({id,face,name:cleanName(name),at:now()});d.seen=now();
   return id
  })},
  // Somebody from the grown-up's account arrives on this device. Nobody is switched.
  adopt({id,face,name}){return change(d=>{
   if(here(d).length>=MOST)return false;
   while(!ID.test(id)||d.people.some(p=>p.id===id)||has(id))id=makeId();
   d.people.push({id,face:free(face,d)?face:FACES.find(f=>free(f,d)),name:cleanName(name),at:now()});
   return id
  })},
  knows:id=>read().people.some(p=>p.id===id),
  edit:(id,{face,name})=>change(d=>{const p=d.people.find(p=>p.id===id);if(!p||!free(face,d,id))return false;p.face=face;p.name=cleanName(name)}),
  turn:id=>change(d=>{if(!here(d).some(p=>p.id===id))return false;d.on=id;d.seen=now()}),
  // Out of the list, not off the disk. Everything stays for 30 days.
  remove:id=>change(d=>{const p=here(d).find(p=>p.id===id);if(!p||here(d).length<2)return false;p.gone=now();if(d.on===id)d.on=here(d)[0].id}),
  restore:id=>change(d=>{
   const p=d.people.find(p=>p.id===id&&p.gone);if(!p||here(d).length>=MOST)return false;
   delete p.gone;if(!free(p.face,d,id))p.face=FACES.find(f=>free(f,d,id))
  }),
  // At the start of the game: whoever was removed a month ago leaves for good.
  tidy(){
   if(!read().people.some(p=>p.gone))return;
   change(d=>{d.people=d.people.filter(p=>!(p.gone&&p.gone+KEEP<=now()&&p.id!==on&&wipe(p.id)))})
  },
  // One player alone never gets a list, so nothing is written for them.
  rest(){if(read().people.length>1)change(d=>{d.seen=now()})},
  get asks(){const d=read();return here(d).length>1&&(now()<d.seen||now()-d.seen>AGAIN)}
 }
}
// The one this page runs with. Modules with a small memory of their own ask it for their key.
export const people=createPeople();
// With an id: the same memory of somebody in particular.
export const slot=(name,id)=>id?name+tail(id):people.slot(name);

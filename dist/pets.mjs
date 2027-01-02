// Pets. Staff help you, pets keep you company. A pet has a name, looks and habits. It has no job,
// it never stands in for a coworker, and nothing in here touches moves, charge, coins or skills.
// save.pets = {own:{id: gems paid, 0 for a deed}, looks:{id:[paper, pattern, charm, tag]}, wins:{id:n}, on:id, day:n, next:id}
// on: the one that comes along to levels. wins: levels won together, which is all that friendship is.
// day: the last day a pet moved in for a deed. next: who the player wants at the door after that.
import {PAPERS,PATTERNS} from './recolour.mjs';
import {CHARMS} from './pet-art.mjs';
import {counts,gems,keepsGems} from './gems.mjs';
import {isOpen} from './schedule.mjs';
import {storyDone} from './caseweek.mjs';
import {dayIndex} from './progress.mjs';

const stars=s=>Object.values(s.stars||{}).reduce((a,b)=>a+b,0);
const perfect=s=>Object.values(s.stars||{}).filter(n=>n===3).length;
const stories=s=>Object.values(s.benefits?.case?.weeks||{}).filter(storyDone).length;
// Every trip ever finished, by any coworker. Kept since trips began and never cleared.
const trips=s=>Object.values(s.benefits?.staff?.field||{}).reduce((a,b)=>a+b,0);
export const PETS=[
 {id:'crumple',name:'Crumple',price:200,kind:'Hedgehog of rejected drafts',habit:'Finds an old joke after a win.',deed:{text:'Clear 5,000 pieces',unit:'pieces',of:5000,at:s=>s.stats?.clears||0}},
 {id:'snippet',name:'Snippet',price:200,kind:'Duckling of paper offcuts',habit:'Waddles after every move you make.',deed:{text:'Finish 4 weekly stories',unit:'weekly stories',of:4,at:stories}},
 {id:'tack',name:'Tack',price:200,kind:'Gecko of sticky notes',habit:'Walks along the edge of the board.',deed:{text:'Make 400 powers',unit:'powers',of:400,at:s=>s.stats?.made||0}},
 {id:'inkling',name:'Inkling',price:200,kind:'Baby octopus of spilled ink',habit:'Leaves a tiny print when you win.',deed:{text:'Finish 10 courier trips',unit:'courier trips',of:10,at:trips}},
 {id:'quire',name:'Quire',price:400,kind:'Stag of fine writing paper',habit:'Reads you a line from an old chapter when you win.',deed:{text:'Beat 25 bosses',unit:'bosses',of:25,at:s=>counts(s).bosses}},
 {id:'glimmer',name:'Glimmer',price:400,kind:'Anglerfish with a desk lamp',habit:'Leaves a light on beside the board.',deed:{text:'Get 3 stars on 250 levels',unit:'levels with 3 stars',of:250,at:perfect}},
 {id:'tome',name:'Tome',price:400,kind:'Tortoise with a book for a shell',habit:'Marks the last piece of your picture.',deed:{text:'Mix 150 pairs of powers',unit:'pairs',of:150,at:s=>s.stats?.paired||0}},
 {id:'mochi',name:'Mochi',price:400,kind:'Small yeti in a tissue box',habit:'Brings a tissue after every boss.',deed:{text:'Use coworker skills 300 times',unit:'skills',of:300,at:s=>s.stats?.skills||0}},
 {id:'vellum',name:'Vellum',price:700,kind:'Sky whale of tracing paper',habit:'Drifts over the map and knows one note.',deed:{text:'Beat level 500',unit:'levels',of:500,at:s=>s.stars?.[500]?500:Math.min(499,Math.max(0,(s.highest||1)-1))}},
 {id:'thunderclip',name:'Thunderclip',price:700,kind:'Storm dragon of paper clips',habit:'Rumbles when a long chain goes off.',deed:{text:'Finish 30 weekly stories',unit:'weekly stories',of:30,at:stories}},
 {id:'greg',name:'Greg',price:900,kind:'Kraken in a coffee mug',habit:'Stamps your wins without being asked.',deed:{text:'Earn 1,500 stars',unit:'stars',of:1500,at:stars}},
 {id:'ninethirty',name:'The Nine-Thirty',price:900,kind:'One meeting with three heads',habit:'Votes on every win. It is always two to one.',deed:{text:'Adopt 10 other pets',unit:'pets',of:10,at:s=>Object.keys(s.pets?.own||{}).filter(id=>id!=='ninethirty').length}}
];
export const TAGS=['Quite Busy','On Break','Out of Office','Employee of the Day','Do Not Bend','First Draft','Reply All','Fully Booked','Handle With Care','Back in Five','Mostly Glue','Very Important'];
const BY_ID=Object.fromEntries(PETS.map(p=>[p.id,p]));
export const petOf=id=>Object.hasOwn(BY_ID,id)?BY_ID[id]:null;
export const WINS_PER_CHARM=10;
export const owns=(s,id)=>Object.hasOwn(s.pets?.own||{},id);
export const winsWith=(s,id)=>s.pets?.wins?.[id]||0;
export const charmsOpen=(s,id)=>Math.min(CHARMS.length,Math.floor(winsWith(s,id)/WINS_PER_CHARM));
export const deedOf=(s,p)=>{const n=Math.min(p.deed.of,p.deed.at(s));return {n,of:p.deed.of,done:n>=p.deed.of}};
// The pet that comes along, or null.
export const company=s=>{const id=s.pets?.on;return id&&owns(s,id)?petOf(id):null};
// What ten, forty and a hundred wins together make of you.
const FRIENDS=[[100,'Best friend'],[40,'Close friend'],[10,'Good friend'],[0,'New friend']];
export const friendship=(s,id)=>FRIENDS.find(([n])=>winsWith(s,id)>=n)[1];

// The first time a pet is shown, its look is picked and kept. Papers and patterns can be changed
// for nothing from then on, so the pick never costs or wins anything.
export function lookOf(s,id,dice=Math.random){
 const looks=(s.pets||prepPets(s)).looks,roll=n=>Math.min(n-1,Math.floor(dice()*n));
 return looks[id]??=[roll(PAPERS.length),roll(PATTERNS.length),0,roll(TAGS.length)];
}
const LIMITS=(s,id)=>[PAPERS.length,PATTERNS.length,charmsOpen(s,id)+1,TAGS.length];
export function setLook(s,id,part,value){
 if(!petOf(id)||!Number.isInteger(part)||part<0||part>3||!Number.isInteger(value)||value<0||value>=LIMITS(s,id)[part])return false;
 lookOf(s,id)[part]=value;return true;
}
/* ---- Moving in ---- */
// A pet earned by a deed moves in on its own day, one a day, so each one gets a welcome. Whoever waits
// keeps waiting for as long as it takes: days away cost nothing, and a clock that was wrong locks nobody out.
export const waiting=s=>PETS.filter(p=>!owns(s,p.id)&&deedOf(s,p).done);
export const doorOpen=(s,day=dayIndex())=>s.pets?.day!==day;
// Who stands at the door, or comes tomorrow: the player's pick, or else the one that has been on the list longest.
export const nextUp=s=>{const list=waiting(s);return list.find(p=>p.id===s.pets?.next)||list[0]||null};
export function pickNext(s,id){
 if(!s.pets||!waiting(s).some(p=>p.id===id))return false;
 s.pets.next=id;return true;
}
// Why a pet can or cannot be adopted: 'owned', 'deed' (free, today), 'soon' (free, another day), 'gems' or 'short'.
export const offer=(s,p,day=dayIndex())=>owns(s,p.id)?'owned':deedOf(s,p).done?doorOpen(s,day)?'deed':'soon':gems(s)>=p.price?'gems':'short';
// Adopts the pet once. A second tap finds it owned and takes nothing. Whoever can move in today for a
// deed is free, whatever the button said. Gems never wait for a day, but then the caller has to say `pay`.
export function adopt(s,id,{day=dayIndex(),pay=false}={}){
 const p=petOf(id);if(!p||!s.pets)return null;
 let how=offer(s,p,day);if(how==='soon'&&pay&&gems(s)>=p.price)how='gems';
 if(how!=='deed'&&how!=='gems')return null;
 s.pets.own[id]=how==='gems'?p.price:0;
 // A favourite is not sent home because somebody moved in.
 if(how==='deed'){s.pets.day=day;if(!company(s))s.pets.on=id}else s.pets.on=id;
 if(s.pets.next===id)delete s.pets.next;
 return how;
}
// One comes along, and one adopted with gems does so at once.
export function bring(s,id){
 if(!owns(s,id))return false;
 s.pets.on=id;return true;
}
export const stayHome=s=>{const was=!!s.pets?.on;if(was)delete s.pets.on;return was};
// One more win together. Returns the charm it opened, if any.
export function countWin(s){
 const p=company(s);if(!p)return null;
 const before=charmsOpen(s,p.id);s.pets.wins[p.id]=Math.min(1e9,winsWith(s,p.id)+1);
 const now=charmsOpen(s,p.id);return now>before?now:null;
}

/* ---- The save ---- */
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const okOwn=(id,v)=>!!petOf(id)&&(v===0||v===petOf(id).price);
const okLook=(s,id,v)=>!!petOf(id)&&Array.isArray(v)&&v.length===4&&LIMITS(s,id).every((n,i)=>whole(v[i],n-1));
const okDay=n=>whole(n,1e6),okNext=(p,id)=>!!petOf(id)&&!Object.hasOwn(p.own,id);
const okWins=(p,id,v)=>Object.hasOwn(p.own,id)&&whole(v,1e9)&&v>0;
export function validPets(s){
 const p=s.pets;
 if(p===undefined)return true;
 return plain(p)&&Object.keys(p).every(k=>['own','looks','wins','on','day','next'].includes(k))&&plain(p.own)&&plain(p.looks)&&plain(p.wins)&&
  Object.entries(p.own).every(([id,v])=>okOwn(id,v))&&Object.entries(p.wins).every(([id,v])=>okWins(p,id,v))&&
  Object.entries(p.looks).every(([id,v])=>okLook(s,id,v))&&(p.on===undefined||Object.hasOwn(p.own,p.on))&&
  (p.day===undefined||okDay(p.day))&&(p.next===undefined||okNext(p,p.next));
}
// Counters a deed or the balance reads are not checked here: if one ever fell short, the balance
// would show 0. It never costs a pet or the whole save.
// Called at startup. A damaged entry is dropped by itself, so one bad number never costs a pet.
export function prepPets(s){
 if(!validPets(s)||!s.pets)mend(s);
 // Whoever has a pet can always reach it, whatever happened to the schedule.
 if(Object.keys(s.pets.own).length&&s.schedule)s.schedule.open.pets??=0;
 return s.pets;
}
function mend(s){
 const old=plain(s.pets)?s.pets:{},part=k=>Object.entries(plain(old[k])?old[k]:{}),p=s.pets={own:{},looks:{},wins:{}};
 for(const [id,v] of part('own'))if(okOwn(id,v))p.own[id]=v;
 for(const [id,v] of part('wins'))if(okWins(p,id,v))p.wins[id]=v;
 for(const [id,v] of part('looks'))if(okLook(s,id,v))p.looks[id]=v;
 if(Object.hasOwn(p.own,old.on))p.on=old.on;
 if(okDay(old.day))p.day=old.day;
 if(okNext(p,old.next))p.next=old.next;
}
// An automatic update from another device may add pets. It may not lose one, change what was paid
// for it, forget a look or a win, or arrive with fewer gems earned. Anything else asks the player.
// The day and the pick go with the pets: neither is worth a question, and no pet can be lost through them.
export function keepsPets(a,b){
 if(!keepsGems(a,b)||a.schedule?.open?.pets!==undefined&&b.schedule&&b.schedule.open?.pets===undefined)return false;
 const x=a.pets,y=b.pets;if(!x)return true;
 if(!y)return !Object.keys(x.own).length&&!Object.keys(x.looks).length;
 return Object.entries(x.own).every(([id,v])=>y.own[id]===v)&&Object.keys(x.looks).every(id=>!!y.looks[id])&&Object.entries(x.wins).every(([id,n])=>(y.wins[id]||0)>=n);
}
export const petsOpen=s=>isOpen(s,'pets');
// A dot on the tab: nobody has looked inside yet, or somebody is at the door today. Every pet seen has a look.
export const petsNew=s=>petsOpen(s)&&(Object.keys(s.pets?.looks||{}).length<2||doorOpen(s)&&waiting(s).length>0);

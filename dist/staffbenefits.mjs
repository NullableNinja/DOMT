// Employee Benefits · The field office, uniform room and staff ID desk.
// Only stable numeric IDs, timestamps and earned progress enter the save.
import {DEPARTMENTS,COMP} from './office.mjs';
import {worldStyle} from './book.mjs';
import {MEDALS,medalCount} from './medals.mjs';
import {stickerCount} from './events.mjs';
import {STICKERS} from './stamps.mjs';
import {tinyBall} from './ball.mjs';
import {longestStreak} from './ladder.mjs';
import {earnedTitle,nextTitle} from './badge-titles.mjs';
import {OUTFITS,ownsLook,hasUpgrade} from './spend.mjs';
import {MONTHS} from './catalog.mjs';
import {MONTH_SUITS,MONTH_GARMENTS,MONTH_HATS,monthDetail} from './monthly.mjs';

const routes=[
 ['Find the spare key',5,12,null,0,1,
  'The key opened a drawer full of spare offices.','A sock claimed the key. It had the matching pocket.','The front door was in Lost & Found again.'],
 ['Count the beans',20,24,'cut',1,6,
  'One bean had sprouted interest.','The beans hired a counter of their own.','We found the missing decimal under a pea.'],
 ['Rescue lunch',60,50,'cross',3,11,
  'The sandwich had booked the whole hour.','The fridge promoted a yogurt to culture officer.','The fork filed for tine off.'],
 ['Trace a footnote',120,80,'prism',6,21,
  'A tiny bootprint led straight to page twelve.','The appendix had taken a leave of absence.','The index filed a complaint under C.'],
 ['Walk the mouse',240,125,'cross',10,31,
  'The mouse took the cursor for a drag.','We brought a leash. It brought a cable.','The password had expired in dog years.'],
 ['Wake the CEO',480,200,'prism',15,51,
  'The cat approved another eight hours of sleep.','The briefcase purred. We left the minutes inside.','The board voted to let the sunbeam stay.']
].map(([name,minutes,coins,tool,trips,level,...stories])=>({name,minutes,coins,tool,trips,level,stories}));
const tools={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
const ranks=['Runner','Courier','Envoy','Chief envoy'], steps=[0,2,5,10];
const field=(p,id)=>p.field[id]||0;
const rank=(p,id)=>steps.filter(n=>field(p,id)>=n).length-1;
const total=p=>Object.values(p.field).reduce((n,v)=>n+v,0);
const earned=(s,p,r)=>s.highest>=r.level||total(p)>=r.trips;
const reward=(r,p,id)=>Math.round(r.coins*(1+rank(p,id)*.125));
const payout=(r,p,id)=>reward(r,p,id)+' coins'+(r.tool?' + 1 '+tools[r.tool]:'');
const incident=(p,id,i,n=0)=>routes[i].stories[(field(p,id)+id+n)%3];
const seasonNames=['Spring','Summer','Autumn','Winter'];
const season=ms=>Math.floor((new Date(ms).getMonth()+10)%12/3);
// Express stamps from the shop take a quarter off every trip, including one already under way.
const pace=s=>hasUpgrade(s,'express')?.75:1;
const duration=(s,route,demo)=>demo?5000:routes[route].minutes*60000*pace(s);
const remaining=(s,p,demo)=>p.trip?Math.max(0,p.trip.start+duration(s,p.trip.route,demo)-Date.now()):0;
function clock(ms){
 const sec=Math.ceil(ms/1000),pad=n=>String(n).padStart(2,'0');
 return (sec>=3600?Math.floor(sec/3600)+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)
}
const wait=(s,r,demo)=>{const m=r.minutes*pace(s);return demo?'5 sec':m>=60?m/60+' hr':Math.ceil(m)+' min'};
const colors=[
 ['Pine','#154949','#367876'],['Cranberry','#762332','#bf4243'],['Iris','#473268','#8258a0'],['Midnight','#202a4b','#355580']
];
// The first one is earned by playing and changes by itself: see badge-titles.mjs.
const titles=[
 ['New hire','First day',()=>true],['Filing ninja','First day',()=>true],
 ['Field agent','Finish 1 trip',(_,p)=>total(p)>0],
 ['Matchmaker','Mix 5 pairs',s=>s.stats?.paired>=5],
 ['Confetti chief','Make 5 Confetti',s=>s.stats?.prisms>=5],
 ['Chief envoy','Promote a chief envoy',(_,p)=>Object.values(p.field).some(v=>v>=10)],
 ['Branch manager','Clear level 50',s=>!!s.stars?.[50]],
 ['Top cat','Clear level 300',s=>!!s.stars?.[300]]
];
const titleOf=(s,p)=>p.title?titles[p.title][0]:earnedTitle(s).name;
const MONTH_LOOK=MONTHS[0].outfit.look;
// Costume and hat are separate layers. The four sets earned by season stay
// wearable all year, even if the local calendar or timezone changes.
const uniforms=[
 ['Office tie','Bare ears','First day',()=>true],
 ['Gala jacket','Paper cap','First day',()=>true],
 ['Field coat','Explorer','Finish 1 trip',(_,p)=>total(p)>0],
 ['Silk robe','Gold crown','Clear level 10',s=>!!s.stars?.[10]],
 ...[['Petal pink','Blossom'],['Sailor','Sun visor'],['Harvest','Maple leaf'],['Snow coat','Woolly hat']]
  .map(([suit,hat],i)=>[suit,hat,seasonNames[i]+' trip',(_,p)=>!!(p.seasons&(1<<i))]),
 // Bought with coins in the shop window. The order matches `look` in spend.mjs.
 ...[['Chef’s whites','Chef’s hat'],['Trench coat','Fedora'],['Captain’s coat','Tricorne'],['Star robe','Wizard hat'],['Space suit','Helmet'],['Mirror suit','Mirror ball']]
  .map(([suit,hat],i)=>[suit,hat,'In the shop',s=>ownsLook(s,8+i)]),
 ...MONTH_SUITS.map(([suit,hat],i)=>[suit,hat,'In the shop',s=>ownsLook(s,MONTH_LOOK+i)])
];
// Monthly outfits stay out of the wardrobe until they are bought. The shop is where they wait.
const shown=(s,p)=>uniforms.map((u,i)=>[u,i]).filter(([u,i])=>i<MONTH_LOOK||u[3](s,p));
function blank(){return {crew:0,route:0,trip:null,last:null,field:{},seasons:0,suit:0,hat:0,badge:0,title:0,color:0}}
export function prepStaff(s){
 s.benefits??={};
 return s.benefits.staff??=blank();
}
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const exact=(x,keys)=>object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const index=(v,n)=>Number.isSafeInteger(v)&&v>=0&&v<n;
export function validStaff(s){
 const p=s?.benefits?.staff;
 if(!exact(p,Object.keys(blank()))||!object(p.field)||!index(p.seasons,16))return false;
 const owned=id=>index(id,COMP.length)&&!!s.companions?.[id];
 if(!Object.entries(p.field).every(([k,v])=>String(+k)===k&&owned(+k)&&index(v,1e9)&&v>0))return false;
 const allowed=i=>index(i,routes.length)&&earned(s,p,routes[i]);
 if(!owned(p.crew)||!owned(p.badge)||!allowed(p.route)||!index(p.color,colors.length)||
  !index(p.title,titles.length)||!titles[p.title][2](s,p))return false;
 for(const i of [p.suit,p.hat])if(!index(i,uniforms.length)||!uniforms[i][3](s,p))return false;
 if(p.trip!==null&&(!exact(p.trip,['route','crew','start'])||p.trip.crew!==p.crew||p.trip.route!==p.route||!index(p.trip.start,8640000000000000)))return false;
 if(p.last===null)return !total(p)&&!p.seasons;
 return exact(p.last,['crew','route'])&&owned(p.last.crew)&&field(p,p.last.crew)>0&&allowed(p.last.route)&&p.seasons>0;
}

let sample;
export function resetStaffDemo(){
 sample={highest:301,stars:Object.fromEntries(Array.from({length:300},(_,i)=>[i+1,i%3+1])),
  companions:Object.fromEntries(COMP.map(c=>[c.sprite,1])),equipped:0,coins:0,boosts:{cut:0,cross:0,prism:0},
  stats:{paired:28,prisms:11,clears:19307,made:128,bestChain:8,skills:27,dailies:7},medals:{0:true,1:true,2:true,3:true,4:true,5:true,6:true,7:true},streak:4};
 sample.rewards={outfits:Object.fromEntries(OUTFITS.map(o=>[o.id,true]))};
 Object.assign(prepStaff(sample),{seasons:15,field:{0:1,2:10},last:{crew:2,route:0},hat:2,suit:2,title:2});
}
resetStaffDemo();
const tripCount=n=>n+' trip'+(n===1?'':'s')+' filed';
export function staffSummary(s){
 const p=prepStaff(s),ms=remaining(s,p,false);
 return {
  expeditions:p.trip?ms?COMP[p.crew].name+' · '+clock(ms):'Collect your prize':total(p)?tripCount(total(p)):'Send a courier',
  wardrobe:uniforms.filter(u=>u[3](s,p)).length+' of '+shown(s,p).length+' sets',
  profile:titleOf(s,p)
 };
}
const unchanged={changed:false,toast:''};
export function staffAction(source,view,demo,dataset){
 const s=demo?sample:source,p=prepStaff(s),a=dataset.action;
 const id=/^(0|[1-9]\d*)$/.test(dataset.id??'')?Number(dataset.id):-1;
 const done=toast=>({changed:!demo,toast});
 if(view==='expeditions'){
  if((a==='staff-claim'||a==='staff-again'&&hasUpgrade(s,'again'))&&p.trip&&!remaining(s,p,demo)){
   // Recompute the prize from authored data, never from the DOM or a save.
   const {crew,route,start}=p.trip,r=routes[route],before=rank(p,crew),message=payout(r,p,crew);
   const sets=(1<<season(start))|(1<<season(Date.now())),newSet=(sets&~p.seasons)!==0;
   s.coins+=reward(r,p,crew);
   if(r.tool)s.boosts[r.tool]++;
   p.field[crew]=field(p,crew)+1;
   p.last={crew,route};p.trip=a==='staff-again'?{crew,route,start:Date.now()}:null;p.seasons|=sets;
   return done(message+(rank(p,crew)>before?' · Promoted to '+ranks[before+1]:'')+(newSet?' · New outfit!':''))
  }
  if(p.trip)return unchanged;
  if(a==='staff-send'){
   if(!earned(s,p,routes[p.route])||!s.companions[p.crew])return unchanged;
   p.trip={crew:p.crew,route:p.route,start:Date.now()};
   return done(COMP[p.crew].name+' is on the way')
  }
  if(a==='staff-route'&&routes[id]&&earned(s,p,routes[id])){p.route=id;return done('')}
  if(a==='staff-crew'&&COMP[id]&&s.companions[id]){p.crew=id;return done('')}
 }
 if(view==='wardrobe'&&['staff-suit','staff-hat'].includes(a)&&uniforms[id]?.[3](s,p)){
  p[a.slice(6)]=id;return done('')
 }
 if(view==='profile'){
  if(a==='staff-title'&&titles[id]?.[2](s,p)){p.title=id;return done('')}
  if(a==='staff-color'&&colors[id]){p.color=id;return done('')}
  if(a==='staff-badge'&&COMP[id]&&s.companions[id]){p.badge=id;return done('')}
 }
 return unchanged;
}

// The cutouts use Pip’s sprite bounds as a 100 × 100 pattern. No SVG IDs or
// shared paint servers, so trying on a hat never repaints another portrait.
const cut=(fill,d)=>'<path fill="'+fill+'" d="M'+d+'Z"/>';
const fold=(...cuts)=>cuts.map(([fill,d])=>cut(fill,d)).join('');
const stud=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const white='#fff2ca',gold='#ffd260',shade='#9a521e';
const star=(x,y,r)=>'<path fill="'+gold+'" d="M'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,q=i%2?r*.45:r;return (x+q*Math.sin(a)).toFixed(1)+' '+(y-q*Math.cos(a)).toFixed(1)}).join('L')+'Z"/>';
const garment=[
 null,
 ['#26163c','#532e62','#ee3552','#ff8794'],
 ['#225143','#599466','#efa23e','#ffcf60'],
 ['#982145','#e54443','#ffcf44','#ffff9e'],
 ['#a42e6c','#e46892','#87f2cd','#edffdf'],
 ['#254288','#3272c9','#d83134','#fa6971'],
 ['#753422','#9d6032','#76a74a','#abc83e'],
 ['#2f4676','#4a9ccb','#d1303f','#ff5c55'],
 ['#cbbd9c','#fffaf0','#d8343c','#ff7a70'],
 ['#4b3322','#a57a4c','#2e5f6b','#4f98a5'],
 ['#1d2547','#33408a','#d8343c','#ff6b5e'],
 ['#2c1f6b','#5a46c4','#ffc531','#ffe79a'],
 ['#93a6bd','#f2f6fb','#ff7a2e','#ffb45c'],
 ['#7b1f6e','#e0489c','#25c2b0','#a4fff0']
];
function jacket(id){
 if(!id)return '';
 const [dark,light,accent,tip]=garment[id]||MONTH_GARMENTS[id-MONTH_LOOK];
 const coat=fold(
  [dark,'39 68 49 66 66 66 71 68 69 75 66 92 55 91 38 91 41 81 38 84 32 79'],
  [light,'39 68 50 67 57 73 51 90 39 89 42 80 38 83 33 79'],
  [light,'57 72 66 66 71 68 65 90 58 89'],
  [dark,'42 81 46 73 44 88 39 89'],
  [white,'42 67 56 68 67 65 55 84'],
  [accent,'42 67 47 67 56 83 49 78 51 76'],
  [tip,'66 66 60 67 56 83 65 74 62 74'],
  [accent,'56 73 49 69 49 76 56 74 62 76 63 69'],
  [tip,'49 69 56 73 49 74'],[tip,'56 73 63 69 62 73'],
  [gold,'54 72 57 71 58 74 55 75']
 )+stud(55,85,1.2,gold)+stud(54,89,1,gold);
 switch(id){
  case 2:return coat+fold(['#804824','43 68 46 67 68 87 66 91'],[gold,'52 77 56 75 58 78 55 80'],[dark,'47 82 44 87 49 87 51 82']);
  case 3:return coat+fold([gold,'42 67 46 68 57 82 56 86'],[tip,'66 66 62 66 45 87 48 89'],[shade,'40 84 67 83 66 87 40 88'],[gold,'40 83 66 82 67 86 40 87'])+stud(54,85,3,shade)+stud(54,85,2,gold);
  case 4:return coat+fold([accent,'40 84 67 82 66 86 40 88'],[tip,'54 84 47 81 46 87 54 85 60 87 61 80']);
  case 5:return coat+fold([white,'40 86 66 85 66 88 40 89'],[accent,'42 69 56 72 68 67 61 75 54 77 47 74'],[tip,'55 74 59 84 55 82 50 86']);
  case 6:return coat+fold([dark,'41 85 66 83 66 89 40 90'],[gold,'50 83 57 82 58 88 50 88'],[dark,'52 84 56 84 56 86 52 86']);
  case 7:return coat+fold([white,'40 87 66 86 66 91 39 91'],[accent,'39 67 55 68 70 65 68 72 49 75 45 87 38 85 45 74'],[tip,'39 67 55 68 70 65 51 72 45 72'],[white,'40 81 46 83 46 85 39 83']);
  case 8:return coat+stud(50,80,1.5,accent)+stud(49,86,1.5,accent)+stud(59,79,1.5,accent)+stud(59,85,1.5,accent)+fold([dark,'39 88 66 86 66 88 39 90']);
  case 9:return coat+fold([dark,'40 82 67 80 67 84 40 86'],[gold,'51 81 57 80.5 57 84 51 84.5'],[light,'42 67 36 73 46 78 50 70'],[light,'66 66 72 72 63 77 58 70']);
  case 10:return coat+fold([gold,'42 67 46 67 52 90 49 90'],[gold,'66 66 63 66 57 90 60 90'],[gold,'32 78 39 83 38 85 31 80'],[white,'47 68 60 67 57 74 54 71 51 75'])+stud(47,80,1.3,gold)+stud(61,79,1.3,gold)+stud(49,86,1.3,gold)+stud(60,85,1.3,gold);
  case 11:return coat+star(45,81,3.4)+star(61,86,3)+star(62,76,2.2)+star(47,89,2.2)+fold([gold,'39 89 66 88 66 91 38 91']);
  case 12:return coat+fold(['#c9d5e3','44 75 64 74 63 84 45 85'],['#2a3550','46 76.5 55 76 55 79.5 46 80'],[accent,'36 79 41 82 40 85 34 82'])+stud(58.5,78,1.6,'#d8343c')+stud(58.5,82,1.6,gold)+stud(48.5,82.5,1.3,'#25c2b0')+fold(['#dfe7f0','39 66 68 64 70 69 54 74 39 71'],['#aebccd','39 69 54 72 70 67 70 69 54 74 39 71']);
  case 13:return coat+Array.from({length:21},(_,i)=>{const x=41+(i%7)*4,y=77+Math.floor(i/7)*4.6;return '<rect x="'+x+'" y="'+y+'" width="2.8" height="3" rx=".5" fill="'+['#ffdf7c','#a4fff0','#fff','#ff9fd0'][(i*3+Math.floor(i/7))%4]+'"/>'}).join('')+star(64,71,3.4);
  default:return coat+(monthDetail(id-MONTH_LOOK)||'')
 }
}
const leaf=(dark,light)=>fold([dark,'51 22 37 17 32 5 48 7 53 13 64 6 72 5 69 16 56 22'],[light,'33 5 48 7 53 13 51 21'],[light,'72 5 69 16 56 22']);
const hats=[
 '',
 fold(['#a63834','27 33 39 14 54 5 72 16 84 29 50 28'],['#f9c777','27 33 54 5 57 28'],['#fff2cd','54 5 84 29 57 28'],['#e23a39','26 27 83 22 82 30 28 35'],['#ab2830','27 28 57 30 28 35']),
 fold(['#7b482d','20 31 35 22 70 17 90 26 77 31 32 36'],['#ffdb77','20 29 37 22 68 18 90 25 66 28 33 34'],['#e0a142','31 29 36 12 52 5 68 8 77 25'],['#ffcf61','36 12 52 5 50 28 31 29'],['#306444','32 23 74 19 77 25 31 30'],[gold,'52 22 58 19 60 24 54 27']),
 fold([shade,'33 12 43 17 53 2 65 16 76 7 72 27 38 31'],[gold,'33 11 44 17 53 1 65 15 76 6 70 25 39 29'],['#ff9b22','53 1 64 16 72 12 67 24 55 26'],[white,'35 24 73 20 72 26 37 30'],['#cd1845','50 21 55 15 60 20 55 26'],['#ff6975','50 21 55 15 55 26']),
 leaf('#22865c','#67c677')+Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+' 51 17)">'+fold(['#cf346e','51 17 43 9 45 3 50 1 57 4 57 11'],['#ff9fb3','51 17 43 9 45 3 50 1'])+'</g>').join('')+stud(51,17,5,gold)+stud(50,16,2,white),
 fold(['#256f71','20 31 35 18 70 16 85 28 67 32 35 36'],['#68d8ca','25 28 39 13 69 12 82 25'],['#f7f2c4','36 22 71 18 74 22 34 26'],['#099384','24 29 80 23 92 27 67 33 42 32'],['#54e4cc','27 28 80 23 92 26 57 30'])+stud(57,16,5,gold),
 leaf('#863d22','#dd6c1c')+fold(['#ca3426','56 29 34 20 38 14 32 4 47 11 52 0 59 10 71 4 68 12 75 16'],['#f55827','52 0 58 26 34 20 38 14 32 4 47 11'],['#ffbc3c','52 0 56 27 60 11'],['#ff8130','38 14 56 27 34 20']),
 fold(['#b71e3c','27 30 32 16 43 8 65 6 77 15 81 25'],['#ec3842','27 30 32 16 43 8 49 7 52 24'],['#dd2c2e','44 7 62 5 70 0 74 5 66 13'],[white,'26 25 81 19 84 28 27 34'],['#ffd795','27 25 56 27 84 20 84 28 27 34'])+stud(72,4,6,white),
 '<path d="M33 25C19 22 20 3 36 5C39 -9 60 -12 65 1C82 -4 90 15 76 23L74 31L35 34Z" fill="#d9cdb4"/><path d="M33 22C21 19 23 4 37 7C41 -7 59 -9 63 4C78 0 85 14 73 20L71 24L36 27Z" fill="#fffaf0"/>'+fold(['#e9dfc9','43 8 46 23 48 23 46 7'],['#e9dfc9','60 6 60 21 62 21 64 6'],['#c9bb9b','34 25 74 21 74 30 35 34'],['#fffaf0','34 25 74 21 74 24 34 28']),
 fold(['#33241a','14 31 36 22 72 18 92 24 82 31 54 35 30 36'],['#8a6238','14 29 36 21 72 17 92 22 74 27 34 31'],['#5f4226','31 27 35 7 52 3 72 4 77 21 56 27'],['#a57a4c','31 27 35 7 53 9 57 26'],['#c99a63','35 7 52 3 72 4 53 9'],['#1c3f49','31 21 56 20 76 15 77 21 57 27 31 28'],['#4f98a5','31 21 56 20 57 26 31 28']),
 fold(['#141a33','13 25 28 9 50 1 74 7 92 20 76 31 52 26 32 34'],['#33408a','13 25 28 9 50 1 52 22'],['#232c5e','50 1 74 7 92 20 52 22'],[gold,'13 25 52 22 92 20 76 31 74 29 87 21 52 25 19 26 32 32 32 34'])+stud(51,13,5.4,'#fff2ca')+stud(49,12,1.3,'#141a33')+stud(53,12,1.3,'#141a33')+fold(['#fff2ca','48 16 54 16 53 20 49 20'],['#d8343c','74 8 86 -6 94 -4 82 10'],['#ff6b5e','74 8 86 -6 83 3']),
 fold(['#1e1550','16 31 40 23 72 19 90 25 76 32 42 37'],['#5a46c4','16 30 40 22 72 18 90 24 54 30'],['#3c2d96','33 26 47 5 58 -16 66 -12 62 -4 75 22 56 27'],['#6d58dd','33 26 47 5 58 -16 56 27'],[gold,'32 22 56 22 74 17 75 22 56 27 33 28'])+star(48,14,4)+star(63,8,3)+star(57,-2,2.4),
 '<path d="M32 30C40 13 66 13 76 28L54 24Z" fill="#2a3550"/><path d="M23 50C14 4 42 -6 56 -5C78 -4 92 12 82 48L77 46C82 24 73 12 54 12C36 12 27 26 29 50Z" fill="#aebccd"/><path d="M23 47C16 6 40 -5 55 -4C70 -4 80 4 83 16C74 4 64 3 53 4C38 5 27 16 29 47Z" fill="#fff"/><path d="M31 21C38 6 66 4 76 18L73 25C64 15 42 16 34 28Z" fill="#e59f1c"/><path d="M32 20C39 7 60 5 70 12C55 10 42 13 34 25Z" fill="#ffe79a"/>'+stud(26,49,5,'#ff7a2e')+stud(80,46,5,'#ff7a2e')+stud(25,48,2.4,'#ffd08a')+stud(79,45,2.4,'#ffd08a'),
 fold(['#7b1f6e','29 28 52 24 78 21 78 27 53 31 30 34'],['#ff7cc0','29 28 52 24 78 21 78 24 53 28 29 31'])+'<path d="M54 24V18" stroke="#ffc531" stroke-width="5"/><g transform="translate(32.5 -17) scale(.43)">'+tinyBall+'</g>'+star(70,-8,6),
 ...MONTH_HATS
];
function art(content,box='0 0 100 100'){
 return '<svg aria-hidden="true" focusable="false" viewBox="'+box+'">'+content+'</svg>'
}
function avatar(draw,p){
 return '<span class="sb-pip">'+draw(0)+art(jacket(p.suit)+hats[p.hat])+'</span>'
}
// Pip in a shop outfit, whatever he is wearing today.
export const pipIn=(look,draw)=>avatar(draw,{suit:look,hat:look});
export const wears=(s,look)=>{const p=prepStaff(s);return p.suit===look&&p.hat===look};
export function wear(s,look){const p=prepStaff(s);if(look&&!uniforms[look]?.[3](s,p))return false;p.suit=p.hat=look;return true}
export function dressedPip(s,draw){
 const p=prepStaff(s);
 return (p.suit||p.hat)?avatar(draw,p):draw(0)
}
const people=(p,draw,id)=>id?draw(id):avatar(draw,p);
const label=(id,action)=>'data-action="staff-'+action+'" data-id="'+id+'"';
function choice(id,action,active,open,main,name,sub){
 return '<button class="sb-choice" '+label(id,action)+' aria-pressed="'+active+'" '+(open?'':'disabled')+'>'+main+
 '<b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</button>'
}
function portraits(s,p,draw,badge=false){
 const selected=badge?p.badge:p.crew,crew=COMP.filter(c=>s.companions[c.sprite]);
 // Rebuilding the view resets a horizontal scroller. Place the selected
 // employee first, including staff hired beyond the first screenful.
 const offset=crew.findIndex(c=>c.sprite===selected);
 if(offset>0)crew.unshift(...crew.splice(offset,1));
 return '<div class="sb-strip">'+crew.map(({sprite:id,name})=>
  choice(id,badge?'badge':'crew',id===selected,true,people(p,draw,id),name,badge?'':ranks[rank(p,id)])).join('')+
  (crew.length<COMP.length?'<div class="sb-hire">Beat bosses to hire more staff.</div>':'')+'</div>'
}

function wardrobe(s,p,draw){
 const which=season(Date.now());
 const row=hat=>'<h2>'+(hat?'Accessories':'Costumes')+'</h2><div class="sb-grid">'+shown(s,p).map(([u,i])=>{
  const open=u[3](s,p),part=hat?'hat':'suit',active=i===p[part];
  const preview=i?art(hat?hats[i]:jacket(i),hat?'15 -5 80 47':'28 63 51 31'):'<span class="sb-original" aria-hidden="true">↺</span>';
  return choice(i,part,active,open,preview,u[+hat],active?'Wearing':open?'Wear':u[2])
 }).join('')+'</div>';
 return '<div class="sb-tailor"><div class="sb-mirror">'+avatar(draw,p)+'</div><div><small>Pip’s look</small><h2>'+uniforms[p.suit][0]+'</h2>'+
 '<strong>'+uniforms[p.hat][1]+'</strong><p>Pip wears this on the map.</p></div></div>'+
 '<p class="sb-note"><b>'+seasonNames[which]+' set</b> · '+(p.seasons&1<<which?'Yours to wear all year.':'Finish a trip this season to keep both pieces.')+'</p>'+
 row(false)+row(true)+'<button class="sb-gold" data-action="window" data-id="outfits">Buy more outfits</button>'
}

// A full sheet of stickers leaves its stamp on the badge for good.
const SHEET='<span class="sb-sheet" role="img" aria-label="Stamp for a full sheet of stickers"><svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="#b3212c"><circle cx="30" cy="30" r="27" stroke-width="3"/><circle cx="30" cy="30" r="21.5" stroke-width="1.5"/></g><path d="M30 12l5 10.500 11.500 1.500-8.400 8 2.100 11.500L30 38l-10.200 5.500 2.100-11.500-8.400-8L25 22.500z" fill="#b3212c"/></svg></span>';
function profile(s,p,draw,demo,pin){
 const soon=nextTitle(s),c=colors[p.color],stats=s.stats||{};
 const numbers=[
  [Object.values(s.stars).filter(Boolean).length,'Levels won'],
  [Object.values(s.stars).reduce((a,b)=>a+b,0),'Stars'],
  [s.streak,'Win streak'],[longestStreak(s),'Longest streak'],[stats.made,'Powers made'],[stats.bestChain,'Best chain'],[stats.clears,'Tiles cleared'],
  [Object.keys(s.companions).length,'Coworkers'],[total(p),'Trips']
 ];
 // The list of medals is in one place, with their pictures. Here is only how many.
 const won=medalCount(s),count='<b>'+won+' of '+MEDALS.length+' medals</b>';
 return '<div class="sb-id" style="--sb-dark:'+c[1]+';--sb-light:'+c[2]+'"><div class="sb-idline">Dept. of Matching Things</div>'+
 '<div class="sb-idbody"><div class="sb-photo">'+people(p,draw,p.badge)+pin+'</div><div><small>'+(p.title?'Employee badge':earnedTitle(s).why)+'</small><strong>'+titleOf(s,p)+'</strong>'+
 '<b>Level '+s.highest+' · '+won+' medals</b><div class="sb-code" aria-hidden="true"></div></div>'+(!demo&&stickerCount(s)>=STICKERS?SHEET:'')+'</div></div>'+
 '<div class="sb-paints" role="group" aria-label="Badge color">'+colors.map(([name,dark,light],i)=>
 '<button '+label(i,'color')+' aria-label="'+name+'" aria-pressed="'+(p.color===i)+'" style="--sb-dark:'+dark+';--sb-light:'+light+'">'+(p.color===i?'✓':'')+'</button>').join('')+'</div>'+
 '<h2>Portrait</h2>'+portraits(s,p,draw,true)+'<h2>Job title</h2><div class="sb-grid sb-titles">'+titles.map(([name,goal,met],i)=>
 i?choice(i,'title',i===p.title,met(s,p),'',name,met(s,p)?'':goal):choice(0,'title',!p.title,true,'',earnedTitle(s).name,soon?'Next: '+soon.name+', '+soon.want:'')).join('')+'</div>'+
 '<h2>Career stats</h2><div class="sb-ledger">'+numbers.map(([n,k])=>'<div><b>'+(n||0).toLocaleString()+'</b><small>'+k+'</small></div>').join('')+'</div>'+
 '<h2>Medals</h2>'+(demo?'<p class="sb-medals">'+count+'</p>':'<button class="sb-medals" data-action="medals">'+count+'<span>See them ›</span></button>')
}

function updateButton(s,p,demo,ms){
 const r=routes[p.route];
 if(!p.trip)return '<button class="sb-gold" data-action="staff-send">Send '+COMP[p.crew].name+' · '+wait(s,r,demo)+'</button>';
 return '<div class="sb-watch"><div><div class="sb-meter"><i style="width:'+Math.max(0,100-ms/duration(s,p.route,demo)*100)+'%"></i></div>'+
 '<strong role="timer">'+(ms?clock(ms):'Back at HQ')+'</strong></div>'+
 '<p class="sb-report" '+(ms?'hidden':'')+'>'+incident(p,p.crew,p.route)+'</p>'+
 '<button class="sb-gold" data-action="staff-claim" '+(ms?'hidden':'')+'>Collect '+payout(r,p,p.crew)+'</button>'+
 (hasUpgrade(s,'again')?'<button class="sb-gold sb-again" data-action="staff-again" '+(ms?'hidden':'')+'>Collect and send again · '+wait(s,r,demo)+'</button>':'')+'</div>'
}
// Returning from sleep is immediate. Ticking updates the display only. Rewards
// require a manual claim against the still-active trip and its own clock.
export function tickStaff(source,demo){
 const watch=globalThis.document?.querySelector('.sb-watch');
 if(!watch)return;
 const s=demo?sample:source,p=s.benefits.staff;
 if(!p.trip)return;
 const ms=remaining(s,p,demo);
 watch.querySelector('i').style.width=Math.max(0,100-ms/duration(s,p.route,demo)*100)+'%';
 watch.querySelector('strong').textContent=ms?clock(ms):'Back at HQ';
 watch.querySelector('button').hidden=watch.querySelector('p').hidden=!!ms;
 const again=watch.querySelector('.sb-again');if(again)again.hidden=!!ms;
}
function expeditions(s,p,draw,demo){
 const id=p.crew,r=routes[p.route],tier=rank(p,id),count=field(p,id),ms=remaining(s,p,demo);
 const gains=tier?' · +'+(tier*12.5)+'% pay':'';
 const last=p.last;
 return '<article class="sb-postcard"><div class="sb-scene"><div class="world" style="'+worldStyle(p.route*5)+'"></div>'+
 '<div class="sb-address"><small>'+DEPARTMENTS[p.route].name+'</small><h2>'+r.name+'</h2><strong>'+payout(r,p,id)+'</strong></div>'+
 '<div class="sb-messenger">'+people(p,draw,id)+'</div></div><div class="sb-dispatch"><b>'+COMP[id].name+' · '+ranks[tier]+gains+'</b>'+
 '<small>'+tripCount(count)+(tier===3?' · Top rank':' · '+(steps[tier+1]-count)+' more to '+ranks[tier+1])+'</small>'+
 updateButton(s,p,demo,ms)+'</div></article>'+
 (p.trip?'<p class="sb-note">The clock runs offline. Your courier can still join you in puzzles. Come back here to collect your prize.</p>':
 '<p class="sb-note">Send one courier at a time. Trips run offline. Promotions boost coin pay by 12.5% each.</p>'+
 '<h2>Pick a courier</h2>'+portraits(s,p,draw)+
 '<h2>Destination</h2><div class="sb-grid sb-routes">'+routes.map((route,i)=>{
  const open=earned(s,p,route);
  return choice(i,'route',i===p.route,open,'<span class="world" style="'+worldStyle(i*5)+'"></span>',DEPARTMENTS[i].name,
   open?wait(s,route,demo)+' · '+reward(route,p,id)+' coins'+(route.tool?'<br>+ 1 '+tools[route.tool]:''):
    route.trips+' '+(route.trips===1?'trip':'trips')+' or level '+route.level)
 }).join('')+'</div>')+
 (last?'<aside class="sb-log"><small>Last report · '+COMP[last.crew].name+' · '+DEPARTMENTS[last.route].name+'</small>'+
 '<p>'+incident(p,last.crew,last.route,-1)+'</p></aside>':'')
}
export function staffPage(source,draw,view,demo,pin=''){
 const s=demo?sample:source,p=prepStaff(s);
 const [heading,page]={expeditions:['Trips',expeditions],wardrobe:['Pip’s wardrobe',wardrobe],profile:['My badge',profile]}[view];
 return '<section class="sectionwrap sb-staff"><div class="sb-head"><button data-action="benefits" aria-label="Back">‹</button>'+
 '<div><h1>'+heading+'</h1></div></div>'+page(s,p,draw,demo,pin)+'</section>'
}
